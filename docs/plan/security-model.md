# Plan: The security model

The proposals from the research file
[`../research/features/security-model.md`](../research/features/security-model.md)
(batch 4, reference commit `ed8cb7278`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file.

- **Updated:** Updated on 2026-12-11 to commit `3597bf62b6`, the tag
  v0.1.201 (v0.1.200 is in the range), batch 26. The section "Update to
  `3597bf62b6` (v0.1.200 and v0.1.201)" has the new proposals P1845 to P1850
  (agent numbers) and the new facts. The catch-up after batch 26
  (2026-12-12) adds "New facts from the catch-up after batch 26" to that
  section, with no new proposal.
- **Updated:** Updated on 2026-12-09 to commit `551b3a887f` (after
  v0.1.199, no tag), batch 25. The section "Update to `551b3a887f`
  (v0.1.199 and after)" has the new proposals P1783 and P1784 (agent numbers)
  and the new facts.
- **Updated:** Updated on 2026-12-07 to commit `741b0e8684` (after
  v0.1.198, no tag), batch 24. The section "Update to `741b0e8684` (after
  v0.1.198)" has the new proposals P1700 and P1701 and the new facts.
- **Updated:** Updated on 2026-12-07 to commit `68e42e6e61`, the tag
  v0.1.198 (batch 23). The section "Update to `68e42e6e61` (v0.1.198),
  batch 23" has the new facts. It makes no new proposal.
- **Updated:** Updated on 2026-12-06 to commit `2bd09a761d`, the tag
  v0.1.197. The section "Update to `2bd09a761d` (v0.1.197)" has P1592 to
  P1594 and the new facts.
- **Updated:** Updated on 2026-12-05 to commit `26a102f16`, the tag
  v0.1.195. The section "Update to `26a102f16` (v0.1.195)" has the new
  proposals P1552 to P1554 and the new facts.
- **Steps:** 6, before 9, 10, 12.
- **State:** all open. Decide P95 before step 9.
- **The main finding:** the reference trusts a loopback caller as the owner
  on a server with no hosted setup. A bot shell is a loopback caller. At
  Full access, the engines run in their own no-ask mode, and no safety
  floor sees their commands (`server/request-auth.ts:33-39`, `:110`,
  `server/safety-floor-gate.ts:3-4`).

## Proposals

- **P95 (before step 9). What `docs/threat-model.md` must cover.**
  1. The bot shell runs as the same user as the app. It can read the data
     folder, the settings and each key file in it.
  2. Each process of the same user can send requests on the permission
     channel (P96).
  3. At Full, the engines run in their own no-ask mode, and no floor sees
     their commands (P97).
  4. Each turn needs an explicit folder. The driver never uses the home
     folder of the person as the default. The client file system and the
     terminal of ACP stay off. When the file system is on, writes stay in
     the folder of the turn.
  5. The four items of the process research (in
     [`engine-process-lifecycle.md`](engine-process-lifecycle.md)).
  - Kind: a known problem of the reference.
  - Source: `server/vault-store.ts:206-217`, `SECURITY.md:32-34`,
    `server/drivers/claude.ts:519-563`, `:1297`,
    `server/safety-floor-gate.ts:3-39`, `server/drivers/acp/core.ts:880`,
    `:1084`, `server/drivers/acp/client-path.ts:9-36`.
  - Changes: the note under part 2 of [`README.md`](README.md).
- **P96 (step 10). A permission channel that checks the caller.** A request
  reaches the core only on a channel that proves the turn. Option a: the
  stdio pipe of the child. Option b: a token for each turn on a local
  socket. A request with no proof is refused.
  - Kind: better than the reference.
  - **Problem in the reference:** The permission socket does not check who
    connects. A process of the same user, also a command in the bot box, can
    send asks that show as cards. On Windows the socket is a named pipe in
    the global namespace with no access list
    (`server/drivers/claude.ts:425-489`, `:1267`;
    `server/procs.ts:740-742`). The release problem: "A secret or an access
    right in the wrong place" (v0.1.113, v0.1.130) and "Busy" and races
    between bots (v0.1.76).
  - Why: the socket of the reference has mode 0600 but no caller check. On
    Windows it is a named pipe in the global namespace with no access list.
  - Source: `server/drivers/claude.ts:519-577`, `:1297`, `server/procs.ts:729-735`.
  - **Overtaken by v0.1.195.** Commit `963b643762` deletes
    `server/permission-proxy.ts` and `brokerSocketPath` (the Windows named
    pipe). Each Claude ask now comes through the SDK callback `canUseTool`
    in the server process (`server/drivers/claude.ts:1014`,
    `server/drivers/claude-asks.ts:117-128` at `26a102f16`). That is
    option a: the pipe of the child. So the "Problem in the reference"
    no longer holds at the tag, and the proposal now follows the
    reference. Keep the rule for each engine that we add: an ask comes
    only on a channel that proves the turn.
- **P97 (step 10). A safety floor that a no-ask mode cannot skip.** Option
  a: run each engine with its asks on, and send each request to our verdict
  function (P112). Option b: keep the no-ask modes, and the threat model
  states that Full has no floor. Keep the rule of the reference: a command
  that the floor cannot read is never "clear".
  - Kind: a is better than the reference. b follows it.
  - **Problem in the reference:** At Full, Claude Code and Codex run in
    their own no-ask modes. So the floor never sees a command, and a command
    on its list, for example a recursive delete of the home folder, runs
    with no check (`server/safety-floor-gate.ts:3-4`;
    `server/full-access-default.e2e.test.ts:74-76`). The release problem:
    "The approval model changed" (v0.1.78, v0.1.109).
  - Source: `server/safety-floor-gate.ts:3-39`,
    `server/full-access-default.e2e.test.ts:73-78`, `server/safety-floor.ts:3`,
    `:699`.
  - Related: P49.
- **P98 (step 12). A capability for each turn, bound to its thread and its
  turn.** The identity comes from the record in the core, never from the
  caller. The mint takes a guard of an active turn, so the compiler refuses
  a mint outside a turn. The core checks the turn again before each side
  effect, and revokes the capabilities at the turn end.
  - Kind: follows the reference, with the guard type added.
  - Source: `server/index.ts:1573`, `:1667-1670`, `:1695-1784`,
    `:12757-12795`.
- **P99 (all steps). A rule in D10: a loopback address alone gives a bot
  nothing.** A request from a bot shell carries the capability of its turn.
  - Kind: better than the reference, which names this as an open risk. While
    the shared Full policy is on, any loopback caller can open a Full thread.
  - **Problem in the reference:** A bot's shell is a loopback caller. So a
    bot can post into the thread of any bot, also a Full-access thread.
    While the shared Full policy is on, it can also open a new Full thread
    (`server/request-auth.ts:38-41`; `server/routes/tasks.ts:204-207`). The
    release problem: "A secret or an access right in the wrong place"
    (v0.1.113, v0.1.141).
  - Source: `server/request-auth.ts:33-58`, `server/routes/tasks.ts:204-207`,
    `server/routes/bot-messages.ts:315-338`.
  - Changes: D10, "Rules that apply to code from step 2 on".
- **P100 (step 6). One function says if the keychain of the system is safe.**
  On Linux, a store with a fixed key is not safe. The core then refuses to
  save the key and says why.
  - Kind: better than the reference, where one store of three does not
    refuse the Linux `basic_text` back end.
  - **Problem in the reference:** On a Linux desktop with no secret store,
    the main credential store saves the provider keys with only Electron's
    fixed-key obfuscation, and it does not tell the person. The two other
    stores refuse that back end (`electron/main.mjs:390-394`, against
    `:797`, `:882-883`). The release problem: "A secret or an access right
    in the wrong place" (v0.1.27, v0.1.152).
  - Source: `electron/main.mjs:390`, `:797`, `:881-886`,
    `docs/cli-onboarding.md:82`.
  - Changes: the choice "Where the API key lives" of step 6.
- **P101 (no step). Record what we do not port:** the loopback gate and the
  trust modes, the service routes, sessions and pairing, the tailnet
  listener, and hosted sign-in. When a server comes into the plan, read
  sections 3.1 to 3.7 of the research file first.
  - Changes: a note in D10.

## New facts for proposals that exist

- **P19 and P22** also apply to each later secret store. The Vault of the
  reference keeps its key as a plain file beside it. An unreadable Vault
  reads as empty, and the next save replaces it (`server/vault-store.ts:206-233`,
  `:255-266`). At `fa1a92378` the Vault store refuses each write while it
  cannot open its file, and reads the file again on the next call
  (`server/vault-store.ts:242`, `:265-267`, commits `82cfc6526` and
  `62da583f1`, changed after v0.1.187). The email store still replaces its
  file (`server/email/store.ts:80-105`). A key from a paired phone now goes into `config.json` as
  plain text (`server/routes/config.ts:574-575`).
- **P61:** three more places copy the environment and remove only some
  names (`server/drivers/claude.ts:119`, `server/drivers/chat-mcp-tools.ts:143-144`,
  `server/engine-standalone.ts:624`, `server/credential-env.ts:57-60`). The default level and what Full
  never does are in P120.

## Proposals from the changes up to `238f2c67e` (v0.1.187)

The research file was read again from `ed8cb7278` to `238f2c67e` (the
version commit of v0.1.187, which has no tag and no release). Each line
number below is at `238f2c67e`. The main session gives the P-numbers.

- **P893 (no step). Record the licence model of the reference in the list of
  what we do not port.** Follow the reference in one point only: our product
  has one edition, so no part of the licence model comes into the plan.
  - What the reference added: licence files (`<data>/license.key` and its
    own copy `license.last-good`), the licence issued last wins, a re-read
    each hour and a stat each minute, and 14 days of grace
    (`server/enterprise.ts:49-52`, `:238-291`;
    `server/license-source.ts:13-41`, `:125-173`; commit `b2286fcc7`, in
    v0.1.186).
  - The vendor connector writes `license.key` from inside the server
    container. "It is not a job: pausing remote management and the
    server's policy file do not stop it."
    (`connector/src/customer-run.ts:353-413`, `:367`; commit `c92fe0490`,
    after v0.1.186).
  - The connector reads the licence state through `service` trust with a
    digest of the licence (`server/request-auth.ts:63-67`, `:760-764`;
    `server/routes/license.ts:48-60`).
  - Soft seats refuse only a save of the sign-in list that adds people past
    the seats. Nobody who is already in loses access
    (`server/license-seats.ts:49-59`, `server/routes/config.ts:180-181`).
  - Kind: a note. No theme of `changelog.md` section 5 has this, and the
    author can choose to keep it out of the plan without a note.
  - Changes: P101 and its note in D10. When a server or an edition comes into
    the plan, read the section "Changes up to `238f2c67e`" of the research
    file first.

### New facts for proposals that exist, from v0.1.187

- **P95** (the threat model) gets two facts:
  - On this computer with no bot box, each bot process gets a git credential
    helper. It asks an owner-trust loopback route for the GitHub token of
    the person, with a secret for that process that ends with it
    (`server/procs.ts:424-425`, `:454`;
    `server/github/git-credential.ts:1-6`, `:47-62`; commit `fbdd6d96f`, in
    v0.1.180). So the threat model must name each credential that the core
    gives to a child process, and how long it lives.
    [`github-sign-in.md`](github-sign-in.md) has the proposals of this path.
  - In the bot box, the sign-in of the running engine account is in the box,
    and any program that the bot runs there can read it
    (`docs/bot-box.md:185-192`; commit `b5a333128`, in v0.1.181). The box
    no longer binds all of `/opt` and `/var/lib`, because on a self-hosted
    host they held the files of other services
    (`server/bot-box/plan.ts:5-6`, `:211-215`; commit `7af1a66f3`, after
    v0.1.186).
- **P96** (a permission channel that checks the caller): the test
  `server/bot-box/ask-socket.linux.test.ts:1-3` (69 lines, already there at
  `ed8cb7278`) proves that the permission proxy reaches the broker socket
  from inside a real box on Linux. So a command in the box can reach it too.
  The broker still checks no caller, and the Claude driver still binds the
  socket read-write into the box. This makes the problem of P96 a tested
  path, not only a reading of the code.
- **P99** (a loopback address alone gives a bot nothing): the reference
  added one more special case to the `service` branch of its gate, for the
  licence-state read of the vendor connector
  (`server/request-auth.ts:760-764`; commit `c92fe0490`). The proof is a
  digest of a licence that sits in the data folder
  (`server/license-proof.ts:11-15`). The open risk of the reference is
  unchanged (`server/request-auth.ts:36-42`). Each new local program of
  the reference adds one more exception to trust by address. With P99, a
  local program carries its own capability, and the gate needs no list.
- **P97 and P120** (what Full never does): the reference has a third answer
  to a question at Full, already there at `ed8cb7278`. A question in
  handed-on work gets the reply "Not asked: …", which tells the bot to
  choose a default (`server/host/question-routing.ts:60-69`). The plan files
  [`approval-levels.md`](approval-levels.md) and
  [`question-cards.md`](question-cards.md) already have it. The research
  file of this feature now says so in section 3.9.

## Update to `fa1a92378` (after v0.1.187)

One reader read the research file again from `238f2c67e` (the tag
v0.1.187) to `fa1a92378` (2026-11-30, after v0.1.187). `fa1a92378` has no
tag and no release; it is now in the tag v0.1.190. The reader read only
the commits that the main session gave to this file. Each line number below
is at `fa1a92378`. This update has no new proposal. The new proposal of
this group, P979, is in
[`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md).

### New facts for proposals that exist

- **P101** (what we do not port, with the tailnet listener): the reference
  has a new case with `OMB_LAN=1`. Then its tailnet share opens no own
  listener on a tailnet IPv4 address of this computer. The main listener on
  `0.0.0.0` takes those peers (`server/tailnet-listener.ts:149-178`;
  `server/index.ts:773`; commit `83e3a7848`). There, the 421 check of the
  `Host` and the Tailscale-range check of the tailnet listener do not apply
  (`server/tailnet-listener.ts:110-117`, `:130-135`). Only the LAN rule
  applies: both ends of the connection must be private
  (`server/lan-address.ts:47-49`, `:55-57`). The request gate still needs a
  session for a caller that is not loopback
  (`server/request-auth.ts:735-781`). When a server comes into the plan,
  read the section "Changes up to `fa1a92378`" of the research file with
  sections 3.1 and 3.6.
- **P19, P22 and P95** (the key of a secret store): the doctor of the
  reference now repairs the Vault key `logins-key` and the two sealed Vault
  files. It sets `0600` again when others can read them
  (`server/doctor/checks/secret-modes.ts:13`; commit `9439adb87`). It does
  this only on the first start of each version
  (`server/doctor/start.ts:57-62`). The key is still a plain file beside
  the Vault, and a bot shell runs as the same user. So point 1 of P95 does
  not change, and the reason of P19 for the keychain stays.

## Update to `54a74441f` (v0.1.190)

From the section "Changes up to `54a74441f` (v0.1.190)" of
[`../research/features/security-model.md`](../research/features/security-model.md).
It reads the commits from `fa1a92378` to `54a74441f` (2026-12-01, the tag
v0.1.190). `fa1a92378` and the commits after it are first in the tag
v0.1.190, because v0.1.188 and v0.1.189 have no tag. Each line number in
this section is at `54a74441f`. This section has no new
proposal of its own: P1181 is in the bot-box plan.

### New proposals

- **P1181 (the egress check refuses our own listeners before any allow
  entry) is in [`bot-box.md`](bot-box.md).** The update of this file found
  the same problem (`server/browser/egress/policy.ts:110-111`, `:145-148`;
  commit `f2aae4a25`). The proposal and its "Problem in the reference" are
  in the bot-box plan only, so that the author decides it one time. It
  also changes the threat model of P95: a bot's browser must never reach
  the API of our own server.

### New facts for the proposals that exist

- **P95** (the threat model) gets three facts:
  - The packaged desktop app gives the token set of a "Sign in with Boat"
    connection to the server one time, in the variable `OMB_BOAT_SIGN_IN`
    (`electron/main.mjs:1122`). The server deletes the variable at once
    (`server/boat-sign-in-store.ts:41-43`). The child lists of the
    reference also remove it (`server/credential-env.ts:22`). An app run
    from source keeps the tokens in `boat-sign-in.json`, mode `0600`, in
    the data folder (`server/boat-sign-in-store.ts:101-104`). A bot shell
    runs as the same user, so it can read that file. The threat model must
    name it with the other key files of point 1.
  - A DevTools address of a My Chrome profile gives full control of that
    browser and of its sign-ins. The reference sends it to the browser
    tool in an environment variable, and gives the window only
    `attachedChrome: true` (`server/host/browser.ts:562-564`, test
    `server/host/browser.test.ts:530-531`).
  - A Live call on the Codex sign-in confines its voice thread: the CLI
    starts with the guest flags, the effective config must have the shell,
    web search and each MCP server off, and the sandbox is `read-only`
    (`server/live-codex.ts:93-99`, `:167-182`). When we use an engine CLI
    for a narrow job, the threat model can require the same check of the
    effective config before the session starts.
- **P61** (places that copy the environment and remove some names): the
  Codex Live child is one more. It copies `process.env`, then removes the
  workspace credential names and three key variables of the Codex driver
  (`server/live-codex.ts:56-58`). It then checks that the CLI reports a
  ChatGPT account, so a key in the environment never pays for the call
  (`:179-180`).
- **P101** (what we do not port) gets three facts for the day a server
  comes into the plan:
  - The event feed `/api/events` also takes a WebSocket. Only a paired
    browser with a cookie and a same-origin `Origin` gets it, and a
    message from the client closes it (`server/remote-sessions.test.ts:132-154`).
    A revoked hosted session loses the socket in 15 s
    (`server/hosted-access.test.ts:207-225`). The desktop app and a page on
    a loopback address keep the event stream
    (`src/lib/websocket-events.ts:3-9`). The title of `0b5948099` says
    that a browser on `localhost` must pair, but that part is not in
    v0.1.190 (the net diff of `src/main.tsx` is empty).
  - The routes `/api/boat/sign-in/*` are only for a loopback owner on the
    own server of the desktop app. The OAuth callback is public and runs
    before the gate: "the state is the credential, checked once"
    (`server/boat-sign-in-host.ts:58-62`, `:95-107`;
    `server/index.ts:12391-12392`).
  - A Live call on the Codex sign-in is only for a loopback caller with
    `admin`, on the `desktop` client of the local macOS app
    (`server/live-access.ts:42-44`, `server/live-codex.ts:27-33`).
- **P893** (the licence model is not ported): the connector of the
  reference now starts the 5-minute wait only for a failure of the licence
  that is still wanted, and records a late write of an older licence as
  the licence on disk (`connector/src/licence.ts:77-88`, `:125-128`;
  commits `154643233`, `ca422763d`). Nothing changes for us.
- **P19, P22 and P95** (secret files): the doctor list of private files of
  the reference has 13 names (`server/doctor/checks/secret-modes.ts:10-18`).
  It is still a list of names, and each new token file must be added to it
  by hand. (Changed at `741b0e8684`, see "Update to `741b0e8684`": the list
  has 16 names at `server/doctor/checks/secret-modes.ts:11-21`. The
  mailbox key and its blob came by hand in `acc5b71bd6`.) An unreadable `boat-sign-in.json` reads as "no connection", and
  the next sign-in writes over it (`server/boat-sign-in-store.ts:88-100`,
  `server/boat-sign-in.ts:198-210`).

### Lines that moved

From the commit of each section to `54a74441f`:

- `server/routes/config.ts:574-575` (a phone's key goes into
  `config.json`, section "New facts for proposals that exist", at
  `ed8cb7278`) is now `:608-609`.
- `server/credential-env.ts:57-60` (P61) is now `:58-61`.
- `server/routes/config.ts:180-181` (P893, at `238f2c67e`) is now
  `:194-195`.
- `electron/main.mjs:390`, `:390-394`, `:797` and `:881-886` (P100, at
  `ed8cb7278`) are now `:391`, `:391-395`, `:798` and `:882-887`.
- Not checked at `54a74441f`: the cites of `server/drivers/claude.ts`,
  `server/drivers/acp/core.ts`, `server/drivers/chat-mcp-tools.ts`,
  `server/routes/tasks.ts`, `server/routes/bot-messages.ts` and
  `server/request-auth.ts` in P95, P101, P893,
  P96, P99 and P61. The range changes these files, and no reader read
  them.

## Update to `b73c43d5e` (v0.1.192)

The research file has the changes in its section "Changes up to
`b73c43d5e` (v0.1.192)". Each line number below is at `b73c43d5e`
(2026-12-02, the tag v0.1.192). This update has no new proposal for this
file.

### New facts for the proposals that exist

- **P101** (what we do not port) gets two facts for the day a server comes
  into the plan:
  - The event feed socket takes at most 128 bytes in one message
    (`server/routes/event-feed.ts:14`). The other sockets of the reference
    have their own limits (4 KiB to 512 KiB), and the relay 70,000 bytes
    (`relay/src/config.ts:50`).
  - The reference pins `ws` 8.23.0 in the server and the relay for
    "memory exhaustion via unbounded automatic pong responses
    (GHSA-37g9-w4hg-h9qr)" (`package.json:152`, `relay/package.json:11`,
    `fca6bf9f7`). The advisory itself was not read. Our plan names no
    WebSocket crate and sets no message, frame or control-frame limit, so
    it cannot have this problem now. When a crate is chosen, check that it
    bounds its replies to control frames, and set a message limit for each
    socket.
- **The owner token of the desktop:** the server now gets the token at
  each start through one dispatcher of the private port
  (`server/parent-port.ts:28-69`, `server/index.ts:15019`). Before, it
  could miss the token and refuse the app's own window. Under D10 there is
  no port and no token.
- **Per-turn capabilities:** a new kind, `replay?: true`, for a Skill
  Burger replay of a computer (`server/index.ts:1484`, `:1588`, commit
  `9c1c3062a` of another worktree). Whether it keeps the rule "only for the
  active generation" is not verified.
- **The reload of the settings file** is for the desktop main process only
  (`server/routes/config-reload.ts:24`, `server/move-back.ts:65-68`). (Changed at `741b0e8684`, see "Update to `741b0e8684`": the route
  stays for the main process only, and `SIGHUP` now also reloads the file
  on a server that is not a Cloud, not a hosted workspace and not on
  Windows, `server/config-reload.ts:190-203`, `server/index.ts:12182`.)

### Lines that moved

From `54a74441f` to `b73c43d5e`:

- `server/request-auth.ts:760-764` (two places) and `:735-781` are now
  `:761-765` and `:736-782`. These three plan lines say they are at
  `ed8cb7278`, but their text fits `54a74441f`. This mapping takes them as
  at `54a74441f`.
- `server/index.ts:12391-12392` (P101) is now `:12387-12388`.

## New facts at `eb9059671` (v0.1.193) for proposals that exist

The research file has the changes in its section "Changes up to
`eb9059671` (v0.1.193)". Each line number below is at `eb9059671`
(2026-12-03, the tag v0.1.193). This update has no new proposal for this
file. The new proposals of the box are P1256 to P1258 in `bot-box.md`.

- **P95** (the threat model) gets three facts:
  - The reference now writes the limits of its box for a self-hosted
    customer (`docs/bot-box.md:211-220`). Off a Team Cloud, the HOME of
    the server is bound read-write into each box. So a bot can read the
    engine history of other bots and plant settings that their engines
    load. Point 1 of P95 must name the same risk for our engine homes.
  - The server's own engine reads run outside the box with the HOME of
    the server. The reference says that they must never load a planted
    file (`docs/bot-box.md:222-226`). Our threat model must state the
    same rule for each read that the server does with an engine CLI.
  - With `OMB_BOT_BOX=required`, the reference refuses each spawn when
    the box cannot start or its self-check fails
    (`server/bot-box/box.ts:429-433`, `:506-516`). The server image
    without `required` also refuses when it finds the box but cannot
    start it (`:369-372`, `:450`). Its failed self-check does not refuse
    (`:509`). This is fail-closed. Before, it was only fail-open.
- **P99** (a loopback address alone gives a bot nothing) gets two facts:
  - `GET /api/health/engines` stays open to a local caller without a
    session (`SERVICE_ALLOW`). It now tells that caller when the box
    refuses: `engines: 0, sandbox: "refusing"`
    (`server/routes/instances.ts:153-157`). This is one bit of state, and
    the reference accepts it for `deploy/update.sh`.
  - The reference says that loopback on a server "is a bot's shell or a
    process beside it" (`server/routes/update-check.ts:20`). The request
    file of an update is under `/run`, which a box does not have
    (`:21-23`). With the box off, a bot can leave that file. This agrees
    with P99: a test by address alone is not a test of who calls.
  - A paired phone may now also change the owner's profile photo through
    `PATCH /api/config` (`server/routes/config.ts:130-137`, `:161-162`,
    commit `564862dfad`). The check takes only a body that is exactly
    `{ profile: { avatarUrl } }`. When we add phone pairing, list each
    setting that a phone may write, as the reference does here.
- **P61** (places that copy the environment): a background Claude call
  on a self-hosted box ignores `OMB_CLAUDE_INHERIT_USER_CONFIG` and is
  always isolated (`server/drivers/claude-background.ts:25-39`). A call
  that loads the settings of the person runs their `apiKeyHelper` and
  hooks (`docs/bot-box.md:224-225`). P61 must keep the same rule: a
  switch that loads the setup of a person never applies to a call that
  the server makes for itself.

### Lines that moved

From `b73c43d5e` to `eb9059671`:

- `server/index.ts:15019` (the owner token) is now `:15018`.
- `server/index.ts:1484` and `:1588` (the replay kind) are now `:1485`
  and `:1589`.
- `server/index.ts:12387-12388` (P101) is now `:12386-12387`.

## Update to `26a102f16` (v0.1.195)

The research file has the changes in its section "Changes up to
`26a102f16` (v0.1.195)". Each line of the reference below is at
`26a102f16` (2026-12-05, the tag v0.1.195). The proposals of the secret
scrubs, the MCP broker tokens and the Rust relay of this range are in other
blocks of this update.

### New proposals

- **P1552 (when a server comes into the plan, with P101). The kind of a
  pairing link is a type, and a stored kind that does not parse fails
  closed.**
  - Kind: better than the reference.
  - **Problem in the reference:** the rule "a guest never holds admin"
    is in one route only (`server/routes/share-computer.ts:96-97`).
    `openPairing` takes any scopes with any audience
    (`server/sessions.ts:400`, `:418`). So a second caller of
    `openPairing` can make a guest session with `admin`. Also, a stored
    `audience` that does not parse reads as none (`server/sessions.ts:101`,
    `.catch(undefined)`). Then `hasGuests()` is false (`:431-434`), and
    the server of one person's own takes moves and uses a lent computer
    again while a guest can sign in (`server/own-home.ts:51-52`). One case:
    an older version reads a `sessions.json` that a newer version wrote
    with a new value of `audience`. The same day, the values changed from
    `computer|browser` to `own|guest` (`666c8540cc`), but no release had
    the old values. So this half is a judgment call. The
    release problem: "A secret or an access right in the wrong place"
    (v0.1.113 "Web pages no longer get owner access", v0.1.192 "account
    checks always follow the signed-in user").
  - What:
    1. In `bot-protocol`, a pairing grant is an enum: `Own { scopes }` or
       `Guest`. `Guest` has no field for scopes. The core gives a guest
       the client scope only.
    2. The store keeps the variant as a tagged value. A row whose variant
       does not parse is refused at load, with a typed error. It never
       reads as "no guest".
    3. The check "a guest can sign in" reads the same enum. A test: a
       damaged guest row stops the moves and the lending, as a guest does.
  - Why: the compiler refuses a guest with admin, and a damaged row cannot
    open a door.
- **P1553 (D10 note, with P99). A link that works from another machine
  needs a person at this computer, never a loopback address alone.**
  - Kind: better than the reference.
  - **Problem in the reference:** on a self-hosted server with the
    default loopback trust `owner` (`server/request-auth.ts:126`), no
    desktop token and the box off, a bot's shell passes `ownerOrAdmin`
    (`:83-85`) and `fromThisComputer`
    (`server/routes/share-computer.ts:50`). So it can open the listener
    on the home network (`:94`, `server/lan-share.ts:91-118`). The
    comment says that only this computer's own app may do it (`:48`).
    That is true on the desktop only, where a POST needs the desktop token
    (`server/request-auth.ts:790-792`). The same shell can make an admin
    link, but that door is older: `POST /api/auth/pairing` already gives
    owner-trust loopback a pairing code (`server/request-auth.ts:40`,
    `server/index.ts:12560-12592`). The same release already has the
    right test for the Terminal sign-in: `desktopViewer` needs the desktop
    token or a trusted local browser (`server/request-auth.ts:811-819`,
    `server/claude-sign-in-viewer.ts:15-18`). The release problem: "A
    secret or an access right in the wrong place" (v0.1.113, v0.1.141).
  - What:
    1. A rule in D10: an action that makes a credential for another
       machine (a pairing code), or opens a listener, needs proof of a
       person: the window
       of the app with its own capability, or an admin session. A bot's
       process never has that proof.
    2. When a server comes into the plan, the core takes this proof as a
       type (for example `PersonAtThisComputer`) that only the window
       adapter can make.
    3. A test: a request from a bot's process with the loopback address
       cannot make a link and cannot open a listener.
  - Why: P99 says that a loopback address gives a bot nothing. This
    proposal names the actions that reach past this machine: the pairing
    route that exists, and the new listener on the home network.
- **P1554 (when a server comes into the plan). A guest link never ends an
  admin session in silence.**
  - Kind: better than the reference. A judgment call: no release problem
    of section 5 fits exactly, so the author can keep the reference.
  - **Problem in the reference:** a pairing with `cookie: true` revokes
    any earlier session whose cookie the browser sent, for each kind of
    pairing (`server/index.ts:12434-12435`, `server/sessions.ts:444-449`).
    So an owner who opens a guest link in their own browser, to try it,
    loses the admin session of that browser. The new session is a guest.
    The record only gets `pairedAgainAt`.
  - What: when the earlier session has `admin` and the new link is a
    guest link, the exchange keeps the earlier session and refuses with a
    typed refusal: "This browser is signed in as the owner. Open the link
    in another browser." Another kind of pairing again replaces the
    session, as the reference does.
  - Why: a test of a link must not take away the owner's access.

- **P1550 (step 9, with P586 of `bot-box.md`). Follow the reference: the
  asks of an engine come over its own control channel.** The reference
  moved Claude's asks from a socket in the data folder to the SDK's
  `canUseTool` (`server/drivers/claude.ts:1013-1014`, `963b643762`). Our
  engines give asks to `bot-core` as typed requests read from the stdio
  protocol; no box gets a socket for asks. Kind: follow the reference.
  Same as P1548 of `bot-box.md`; give both one P-number.
- **P1551 (step 9). The ask path is the same in every approval level.**
  The reference now sends Claude's questions in Full access too (release
  note v0.1.195). The driver adds the question server and `canUseTool`
  to every turn, whatever the mode (`server/drivers/claude.ts:1013-1014`).
  Not verified: that the SDK calls `canUseTool` under
  `bypassPermissions`. Kind: follow the reference. A test runs a question
  in each level and expects one question card.

### New facts for the proposals that exist

- **P95** (the threat model):
  - Point 2 ("each process of the same user can send requests on the
    permission channel") no longer holds for Claude at the tag. The
    asks come through the SDK callback in the server process
    (`server/drivers/claude-asks.ts:117-128`). Keep the point for each
    engine whose asks still come on a socket.
  - Add: a guest session of "share this computer" keeps a listener open
    on the home network for the life of that session
    (`server/sessions.ts:437-440`, `server/lan-share.ts:1-3`). The
    threat model of a server must name each listener and what keeps it
    open.
  - An "Always" allow of a Claude ask now goes into the CLI's own rules,
    "so Claude, not [the reference project], remembers the allow"
    (`server/drivers/claude-asks.ts:122-124`). A saved allow then lives
    outside the store of the app. Not verified: whether the server
    filters it for an action that sends.
- **P97** (a floor that a no-ask mode cannot skip): at Full, a Claude turn
  still runs with `bypassPermissions`
  (`server/drivers/claude.ts:676-678`). The proposal stands.
- **P99** (a loopback address alone gives a bot nothing):
  - P1553 adds the case of a link and a listener.
  - A link for the home network refuses a phone that the companion
    forwards (`server/routes/share-computer.ts:48-50`, `:94`,
    `fromPairedDevice`). This is a test by the companion header, not by
    the turn. A link for the tailnet has no such test.
  - The route `GET /api/health/engines` and its answer did not change.
    Its lines are now `server/routes/instances.ts:166-170`.
- **P101** (what we do not port): add to the list "share this computer"
  (`server/routes/share-computer.ts`), the listener on the home network
  (`server/lan-share.ts`), guests and the own home
  (`server/own-home.ts`), and the custom MagicDNS name of the tailnet
  listener (`OMB_TAILNET_CUSTOM_DOMAIN`,
  `server/tailnet-listener.ts:64-72`).

### Lines that moved

From `eb9059671` to `26a102f16`:

- `server/routes/instances.ts:153-157` (P99) is now `:166-170`.
- `server/bot-box/box.ts:369-372`, `:429-433`, `:450`, `:506-516`, `:509`
  (P95) are now `:371-374`, `:431-435`, `:452`, `:508-518`, `:511`.
- `server/routes/config.ts:130-137`, `:161-162` (P99) are now `:132-139`,
  `:164-165`.
- `server/drivers/claude-background.ts:25-39` (P61) is now `:30-38`
  (`backgroundIsolated`). The file was written again for the SDK.
- `server/index.ts:15018` (the listen callback) is now `:15017`.
- `docs/bot-box.md:211-226` did not move.

## Update to `2bd09a761d` (v0.1.197)

The research file has the changes in its section "Changes up to
`2bd09a761d` (v0.1.197)". Each line of the reference below is at
`2bd09a761d` (the tag v0.1.197). The agent numbered the proposals of this
update P1587 to P1600. The main session gives the P-numbers. The proposals
of the bot link are P1587 to P1591 in [`remote-bots.md`](remote-bots.md).

### New proposals

- **P1592 (when a server comes into the plan). One rule for a display name
  that also refuses format characters.**
  - Kind: better than the reference. A judgment call: section 5 has no
    theme for names, so the author can keep the reference.
  - **Problem in the reference:** `cleanDisplayName` refuses control
    characters only (`/\p{Cc}/u`, `server/host/person-names.ts:19`). The
    terminal sign-in removes bidi marks (`server/routes/cli-login.ts:55`),
    and the rosters remove format characters, but a display name keeps
    them. Since v0.1.196 the label of a pairing code becomes the name of
    the person that redeems it (`person-names.ts:35-44`,
    `server/index.ts:814`). So a label with a bidi override shows a name
    in the transcript of a turn that reads in another order.
  - What: one name type in `bot-protocol` that refuses `Cc` and `Cf`
    characters, for every source of a name.
- **P1593 (later, with the desktop). A destructive Uninstall needs a
  confirmation that the main process checks.**
  - Kind: better than the reference. A judgment call: no release problem
    of section 5 fits.
  - **Problem in the reference:** the IPC `server-install:uninstall` takes
    `removeData` with only the guard
    (`electron/server-install.mjs:221-225`). The confirmation of
    `31a2ba8653` is only in the window. So a page that passes the guard
    deletes the data of a remote server with no question.
  - What: the main process shows the question, or takes a one-time token
    that only a confirmed dialog gives.
- **P1594 (with P101). A failure of a tailnet listener shows also beside a
  served origin.**
  - Kind: better than the reference. A judgment call: no release names it.
  - **Problem in the reference:** `state()` gives `error: null` when the
    config has `served` (`server/tailnet-listener.ts:235`). Since v0.1.196
    a served config can also want listeners (`:55`, `:174`). So a failed
    bind on 8799 is only logged (`:200`), and the saved `http://<name>:8799`
    addresses stop with no sign in the app
    (`electron/tailnet-share.mjs:199-200`).
  - What: the share state keeps one error for each listener and gives it
    whatever the origin is.

### New facts for the proposals that exist

- **P99** (a loopback address alone gives a bot nothing) gets three facts:
  - The switch of the bot link admits each loopback caller whose trust is
    not `service` (`server/index.ts:3845`). The check
    `environmentId === peer.id` compares two fields of the same body
    (`server/routes/bot-link.ts:188`). So a bot's shell on a self-hosted
    server can link up to 10 places that it chooses
    (`server/bot-link/link.ts:713`), and each one gets the bot roster
    (`:188`).
  - The setup over SSH pairs only through the loopback owner trust of the
    remote server: a plain `POST /api/auth/pairing` through the tunnel
    (`electron/server-install.mjs:118`), and a unit with no
    `OMB_LOOPBACK_TRUST` (`electron/server-install-plan.mjs:428`). So the
    reference cannot move such a server to `service` trust. When we take
    P99, our setup over SSH needs another way to pair, for example a
    one-time secret that the install writes with mode 0600 and the app
    reads over SSH.
  - The desktop knows that "Through an ssh tunnel a request without this
    window's sign-in can be answered as the server's own loopback"
    (`electron/own-places.mjs:204-205`).
- **P1553** (a link that works from another machine needs a person at
  this computer) gets the bot-link switch as one more case of the same
  door (`server/routes/bot-link.ts:74-75`, `:188`).
- **P1552** (the kind of a pairing link is a type) gets two facts:
  - The bot link now ends every place that asks this one when
    `ownHome.takesMove()` becomes false (`server/index.ts:3845`,
    `server/routes/bot-link.ts:94-98`). `takesMove` reads `guests`
    (`server/own-home.ts:51`). So a stored `audience` that reads as none
    (`server/sessions.ts:101`) also keeps the bot link open while a guest
    can sign in. On a personal Cloud the gate does not read guests.
  - The list of own places of the desktop trusts `own: true` from
    `GET /api/auth/session` (`server/index.ts:12546`), which does not read
    guests (`server/own-home.ts:30-34`). A server with a guest link is
    still listed as the person's own. No data of another person reaches a
    new place. (Changed at `741b0e8684`, see "Update to `741b0e8684`": the
    places proxy now forwards the key of an own server while the desktop
    has given a session for it, `server/places/place-proxy.ts:19-22`,
    `:489-491`, `c39e2af3fd`. So that list now also decides where the
    proxy sends requests of the app's own window.)
- **P101** (what we do not port) gets two facts for the day a server comes
  into the plan:
  - A share that `tailscale serve` fronts on a port other than 443 also
    binds the interface listener on 8799, when the desktop asks for it
    (`server/tailnet-listener.ts:55`, `:174`;
    `electron/tailnet-share.mjs:196-197`). At `2bd09a761d` the headless
    CLI did not (`server/cli.ts:747-755`). Changed in v0.1.198
    (`e504dafb80`): the CLI sets `OMB_TAILNET_SERVED` for a serve on 8443
    or 10000 (`server/cli.ts:751` at `68e42e6e61`), so it binds the
    listener too.
  - A tailnet request on that listener comes from a 100.x peer, so it is
    remote and needs a session (`server/request-auth.ts:206-209`,
    `:217-223`).

### Lines that moved

- `server/sessions.ts`: lines 170 to 366 move by +4, lines from 369 by
  +5. So `:400`, `:418` and `:431-434` (P1552) are now `:405`, `:423` and
  `:436-439`. `:101` does not move.
- `server/tailnet-listener.ts:64-72` (P101) is now `:68-76`. The older
  `:149-178` (bind) is now `:170-201`, and `:110-117` (the 421 guard) is
  now `:131-138`.
- `server/index.ts`: lines 717 to 916 and lines from 7669 move by +1.

## Update to `68e42e6e61` (v0.1.198)

The research file has the changes in its section "Changes up to
`68e42e6e61` (v0.1.198)". Each line of the reference below is at
`68e42e6e61`. The agent numbered the proposals of this update P1620 to P1625.
The main session gives the P-numbers. They are in
[`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md)
(P1620) and [`vault-bitwarden.md`](vault-bitwarden.md) (P1621 to P1625).

### New facts for the proposals that exist

- For `docs/threat-model.md` (before step 9): since v0.1.198 a saved
  secret of the reference is masked only in the text of the bots that may
  use it (`server/vault-store.ts:639`, `shared/redact.ts:151-157`). A
  value of a login that a bot may not use can now reach the message
  database, the log, a notification and a backup as written
  (`server/store.ts:1122`, `server/index.ts:8168`, `:7910`,
  `server/workspace.ts:200-201`). P1620 answers it.
- The frame rule of a login fill is a new guard of the reference: the top
  page, the frame and each ancestor must match the login, an opaque origin
  gets nothing, and the frame document must stay bound
  (`server/login-fill.ts:477-479`, `:567-568`, `:620`,
  `server/browser/login-frames.ts:53-58`). P1623 and P1624 are for the day the
  bot browser comes into the plan.

### Lines that moved

- `server/secret-vault.ts`: from line 12, +2. From 271, +4. From 273, +5.
- `server/vault-store.ts`: from 14, +1. From 590, +3. From 600, +8. From
  676, +23.
- `server/index.ts`: from 869, -2. From 7489, -1. From 7502, -2.

## Update to `68e42e6e61` (v0.1.198), batch 23

The research file has the changes in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line of the reference below is
at `68e42e6e61`.

### New facts for the proposals that exist

- **P99** (a loopback address alone gives a bot nothing):
  - Since v0.1.198 (`2bd1249da9`) a server or a Cloud runs work from the
    person's computer at the bot's own level. Work from another server is
    confined unless the person granted it
    (`server/bot-link/far-side.ts:142-146`). The loopback switch names the
    kind of the far place as `server` or `computer`
    (`server/routes/bot-link.ts:38`). The switch still admits each
    loopback caller that is not `service` (`server/index.ts:3845`). So a
    bot's shell on a self-hosted server can link a place as a `computer`.
    Work from that place then runs at the bot's own level. Derived, not
    tested.
  - Since v0.1.198 (`4dd22cbbb6`), `GET /api/connectors/composio-sign-in`
    gives the personal key of the connected-apps provider one time, after
    the person approves the sign-in (`server/routes/composio-users.ts:7`,
    `:59-64`; `server/composio-sign-in.ts:51-52`, `:73-75`). On the
    packaged desktop a loopback request needs the header of the window
    only for a route in `mutatingPublicRoute`
    (`server/request-auth.ts:794-796`). This route is not in that list
    (`:693-720`). So a local process, also a bot's shell, that polls first
    gets the key. The window then gets `none`
    (`server/composio-sign-in.ts:53`). Derived, not tested. The release
    problem of section 5 is "A secret or an access right in the wrong
    place". P99 and P1385 (`docs/plan/mcp-server.md`) already close this
    path: no loopback request gets an answer without a token, whatever
    its method. So this update makes no new proposal.
- **P96** (a permission channel that checks the caller): already
  overtaken by v0.1.195. At `68e42e6e61` no file of `server/` names
  `brokerSocketPath` or `permission-proxy`. A `perm-*.sock` name is left
  only in the backup filter (`server/workspace-backup.ts:108`).
- **P1594** (a failure of a tailnet listener shows also beside a served
  origin): since v0.1.198 (`e504dafb80`) the headless CLI also binds the
  listener beside a serve on 8443 or 10000 (`server/cli.ts:751`). The
  state still gives `error: null` for a served config
  (`server/tailnet-listener.ts:241`). So the problem now also hides a
  failure of the CLI.
- **P1552** (the pairing kind of a guest): `single()` counts only guests
  (`server/own-home.ts:51`, `server/sessions.ts:436-439`).
  `hasOtherPeople()` also counts a device that is paired only to chat
  (`server/sessions.ts:464-467`). The two rules of "other people" differ.

### Lines that moved

From `2bd09a761d` to `68e42e6e61`:

- `server/tailnet-listener.ts` (267 lines): from 68, +1. From 73, +3.
  From 118, +5. From 201, +6. From 256, +7. So `:235` (P1594) is now
  `:241`, `:174` is `:179`, `:200` is `:205`, and `:68-76` (P101) is
  `:70-81` (`tailnetShareFromEnv`, with its doc comment from `:66`).
  `:55` does not move.
- `server/sessions.ts`: from 462, +7. `:436-439` (P1552) does not move.
- `server/index.ts`: from 869, -2. From 7489, -1. From 7502, -2. So
  `:12546` (P1552) is now `:12544`. `:3845` and `:814` do not move.
- `server/request-auth.ts`: from 706, +4. The cites of P99 before line 706
  do not move.
- `server/bot-link/far-side.ts` is rewritten (`2bd1249da9`). Find a line
  by its text.

## Update to `741b0e8684` (after v0.1.198)

The research file has the changes in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line of the reference below is at
`741b0e8684` (2026-12-07, the `main` of the reference after the tag
v0.1.198, with no tag). The main session gives the P-numbers. The agent
numbered the new proposals P1700 and P1701. P1702 is in
[`write-only-secrets.md`](write-only-secrets.md).

### New proposals

- **P1700 (step 6, before the first code that writes a file of the data
  folder). One function says if a path is inside a folder, and it
  compares path parts, not text.**
  - Kind: better than the reference.
  - **Problem in the reference:** the rule "inside a folder" is copied in
    many files, and the copies differ. Until `3ecad1cabe` (2026-12-07)
    Sentinel took a child named `..notes` as outside its folder. So it
    could write its issues into the data folder that it must only read
    (`server/sentinel/paths.ts:56`). The fix changed one copy. At
    `741b0e8684`, 29 lines in 26 files of `server/` still use the old test
    `startsWith("..")`. In three of them "outside" is the branch that
    allows the work (direction only, not tested): a turn folder in
    `<data folder>/..x` passes as a project folder
    (`server/bot-cwd.ts:49-53`), and two cleanups of engine sessions skip
    a check for such a root
    (`server/host/engine-session-sweep.ts:294-296`,
    `server/host/delete-leftovers.ts:309`). The release problem: "A secret
    or an access right in the wrong place", for example a saved file step
    "can no longer write through a link out of the conversation's folder"
    (v0.1.182).
  - What: one function in `bot-core`, for example
    `fn is_inside(child: &Path, root: &Path) -> bool`. It first gives each
    path the real form of its deepest existing part, as
    `resolveThroughLinks` does (`server/sentinel/paths.ts:22-35`). Then it
    uses `Path::starts_with`, which compares whole parts. `Path` does not
    remove `..` by itself, so the real form comes first. Each module calls
    this function. No module compares the text of two paths.
  - Test: one table for every platform, with the cases of the reference
    (`server/sentinel/paths.test.ts:23-33`): `..notes` inside, `..`
    outside, `../other/x` outside, the folder itself inside, and the
    Windows forms.
  - Options:
    - a. Follow the reference: each module has its own test.
    - b. This proposal: one function and one test table.
- **P1701 (when a server comes into the plan, with P101). The scope of a
  route comes from the same match that chooses its handler.**
  - Kind: better than the reference.
  - **Problem in the reference:** the gate checks the scope on the path
    with its percent escapes (`server/request-auth.ts:740`, `:771`). The
    Skill Burger handler decodes the name and then chooses a branch by the
    decoded end (`server/skill-burger/routes.ts:204`, `:246`). Until
    `258bb4dfda` (2026-12-07) a client row with `[^/]+` let
    `<name>%2Fruns` pass as `client`, while the plain `/runs` path needs
    `admin`. The fix narrows the two rows to the shape of a skill name
    (`server/request-auth.ts:338-341`). The gate and the handler still
    read the path in two ways. The release problem: "A secret or an access
    right in the wrong place", for example "account checks always follow
    the signed-in user, even when sharing changes mid-request" (v0.1.192).
  - What: each route of our server is one row with its method, its typed
    path parts, its scope and its handler. The router decodes the path
    one time. The gate reads the scope of the row that the router chose.
    A path that no row matches gets 404 before any handler.
  - Options:
    - a. Follow the reference: a list of allowed paths beside the
      handlers, default deny.
    - b. This proposal: the scope is a field of the route.

### New facts for the proposals that exist

- **P99** (a loopback address alone gives a bot nothing): the cites of
  the batch 23 facts move. The window check of the packaged desktop is
  now `server/request-auth.ts:803-805`, and `mutatingPublicRoute` is
  `:702-729`. It still has no entry for
  `GET /api/connectors/composio-sign-in`. The loopback switch of the bot
  link is `server/index.ts:3844`. The facts stay true.
- **P95** (what `docs/threat-model.md` must cover): add the secret card.
  Only the person of the conversation may answer it, also not an admin
  (`server/routes/secret-cards.ts:25-33`). Until `3da2f0278f` the
  `provided`, `resume` and `dismiss` verbs did not check this
  (`:116-123`). P1702 of [`write-only-secrets.md`](write-only-secrets.md)
  proposes one check for each card.
- **P101** (what we do not port): two facts for the server, when it comes
  into the plan. A `client` phone cannot reach `PUT /api/push/presence`,
  because no row allows it (`server/request-auth.ts:370-375`,
  `:596-603`). The department bridge passes `listed` with no check of a
  person, and carries nothing of the sender's people
  (`server/host/personal-reach.ts:6-10`, `:65-66`;
  `packages/phone-protocol/src/departments.ts:193-207`).
- **P101** gets one more fact from the complete read (pass 2): the places
  proxy of the reference no longer refuses an own server (`c39e2af3fd`,
  "behind a flag"). It forwards a request of the app's own window to an
  own server while the desktop main process has given a session for that
  key over the private port. A key with no session gets 404
  (`server/places/place-proxy.ts:19-22`, `:294-296`, `:489-491`,
  `:501-503`). A 401 from that server drops the session
  (`:286-292`). The server trusts the desktop list of own places for this
  (`:20`). When a server comes into the plan, the rule "which place is
  the person's own" needs a proof from that place, not a list of the
  window.
- **P99** gets one more fact from pass 2: `SIGHUP` now reloads
  `config.json` on a server that is not a Cloud and not a hosted workspace
  (`server/config-reload.ts:190-203`, `server/index.ts:12182`,
  `4632e41b01`). A process that can send the signal runs as the same user
  and can already write the file, so this adds no door. A reload now also
  revokes the broker tokens of each changed MCP server
  (`server/config-reload.ts:153`). Before, only a save did.
- **P19, P22 and P95** (secret files): the doctor list of private files
  has 16 names. The mailbox key `email-key` and its blob
  `email.json.enc` came by hand in `acc5b71bd6`
  (`server/doctor/checks/secret-modes.ts:11-21`). The key stays beside
  the blob. This is one more case for the keychain of P19.

### Lines that moved

From `68e42e6e61` to `741b0e8684`:

- `server/request-auth.ts`: from 338, +5. From 414, +6. From 579, +9. So
  `:706-709` is `:715-718`, `:794-796` is `:803-805`, and `:693-720` is
  `:702-729`. The cites before line 338 do not move (`:33-58`, `:83-85`,
  `:126`).
- `server/index.ts`: from 453, -1. From 5301, -2. From 5311, -1. From
  8079, 0. So `:3845` is `:3844`. `:12507` and `:12544` do not move.
- `server/routes/bot-patch.ts`: from 48, +1. From 654, +22.
- From pass 2: `server/doctor/checks/secret-modes.ts` from 8, +1, from
  14, +3. So `:10-18` (P19, P22 and P95, at `54a74441f`) is now
  `:11-21`. `server/places/place-proxy.ts` has many hunks
  (`c39e2af3fd`): see the research file, section "Changes up to
  `741b0e8684`", part 7. `server/drivers/claude-asks.ts` changes in
  place, so `:117-128` and `:122-124` stay.

## Update to `551b3a887f` (v0.1.199 and after)

The research file has the changes in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference below is
at `551b3a887f` (2026-12-08, the `main` of the reference after the tag
v0.1.199 = `e096d48b4c`). The main session gives the P-numbers. The agent
numbered the new proposals P1783 and P1784. P1781 and P1782 are in
[`guarded-requests.md`](guarded-requests.md).

### New proposals

- **P1783 (when a server comes into the plan, with P99 and P1701). A route
  that gives a stored secret is marked as such in its route row, and a
  list never carries a secret.** Each route row (P1701) has a field
  "gives a secret". Such a route needs a proof of the person (a session,
  or the token of our own window) on every kind of server, never trust by
  address. A list route gives names and flags only ("has a key"). One
  route for one item gives the value, and only to a caller with the proof.
  - Kind: better than the reference.
  - **Problem in the reference:** until `016ad5873d` (in v0.1.199),
    `GET /api/mcp/servers` gave the URL and the arguments of each MCP
    server as saved, keys included, to any local process
    (`server/routes/mcp-servers.ts:81-83`;
    `server/host/mcp-chat.ts:130-142`). The fix adds the path to
    `mutatingPublicRoute` (`server/request-auth.ts:711-714`), a hand-kept
    list that acts only on the packaged desktop (`:805-807`). On a
    self-hosted server the owner trust by address is still the default
    (`:126`), so there the list still goes to each local process.
    `GET /api/connectors/composio-sign-in` gives a personal key and is
    still not in the list. The list route of one bot is already built
    field by field with no secret (`server/routes/mcp-servers.ts:18-27`),
    so the reference has both shapes side by side. Release problem: "A
    secret or an access right in the wrong place" ("Security fixes for
    ... tool listings", v0.1.199; "Web pages no longer get owner access",
    v0.1.113).
  - What: the route table of P1701 gets a field `secret: bool`. A test
    walks the table and checks that each `secret` route refuses a caller
    with no proof. A list type has no field that can hold a key: the type
    of a saved MCP server for a list has `has_key: bool`, not the URL
    with its query.
  - Options:
    - a. Follow the reference: a hand-kept list of paths beside the
      handlers.
    - b. This proposal: the field in the route row, and lists with no
      secret by type. (Recommended.)

- **P1784 (step 9, with the engine start ahead of time, if it comes). A
  saved launch keeps only typed fields that hold no secret. It never
  keeps a launch to scrub it later.** A cache of launches stores the
  engine, the folder, the model and the names of the tools. It never
  stores the environment, the arguments or the headers of a launch. The
  server builds those again, from the key store, when it uses the launch.
  - Kind: better than the reference.
  - **Problem in the reference:** `bfefcb28e6` keeps the last launch of
    each bot in `engine-launches.json` and removes secrets by pattern
    (`server/engine-prestart-saved.ts:19-24`, `:43-55`). The launch of the
    bot's own MCP servers holds keys in names no pattern knows, so such a
    launch was written to disk until `d29f7bbd14` added a list of server
    kinds that are never kept (`KEYED_SERVERS`, `:27-41`) and a clean-up
    at load (`:77-86`). Both are in v0.1.199. A key of a shape that no
    pattern knows, in a server of another kind, can still be written.
    Release problem: "A secret or an access right in the wrong place" (a
    full workspace backup "no longer carries the mailbox passwords",
    v0.1.193), and "A feature added, then removed or reversed" (the same
    release added the saved launch and took part of it back).
  - What: the type of a saved launch in `bot-core` has no field of type
    `String` for the environment or the arguments. The test writes a
    launch with a key in each place that a launch can hold one, and reads
    the file: the key is not there.
  - Options:
    - a. Follow the reference: save the launch, then scrub by pattern and
      by server kind.
    - b. This proposal: save typed fields only. (Recommended.)

### New facts for the proposals that exist

- **P99** (a loopback address alone gives a bot nothing):
  - `mutatingPublicRoute` now lists `GET /api/mcp/servers`
    (`server/request-auth.ts:711-714`, `016ad5873d`) and
    `/api/updates/clis` (`:718`, `74723688cc`). The function is
    `:702-731`, and the window check is `:805-807`. Both act only on the
    packaged desktop. On a self-hosted server with owner trust, a local
    process still gets the list of MCP servers with its keys. P1783 is the
    general form.
  - `GET /api/connectors/composio-sign-in` is still not in the list. The
    batch 23 fact stays.
  - The MCP command now sends its token only to the port that the app
    recorded in the data folder, after a health check with no token and a
    check that the recorded process is alive
    (`scripts/mcp-base-url.ts:86-97`, `:122-135`;
    `server/listen-url.ts:40-68`; `a9229c37c4`). A program that holds the
    port and answers the public health check can still get the token
    when the process id is reused. Our MCP command must not send a token
    on a check that any program can pass.
- **P95** (what `docs/threat-model.md` must cover): add the office network
  connector, if it comes. It runs on a machine of the office, it keeps
  the only list that a hostile Cloud cannot widen, and an old copy keeps
  old rules (`announcements/releases.json:58`). P1781 in
  [`guarded-requests.md`](guarded-requests.md) is the fix.
- **P101** (what we do not port): the places proxy of the reference now
  also makes a new bot on an own server (`b84219e765`, "behind a flag").
  The body may hold only `name`, at most 80 characters, and nothing of
  this computer goes with it (`server/places/place-proxy.ts:19-25`,
  `:89-94`, `:434-441`). My Cloud never takes this route (`:510-511`).
  The other rules stay: the app's own window only (`:303-305`), 404 for a
  key with no session (`:512-515`), a 401 drops the session
  (`:295-300`).
- **P19, P22 and P95** (secret files): a code file that a bot attaches is
  stored and served as plain text, and downloads with its own name only
  when no installed interpreter runs it (`server/bot-attachment.ts:33`;
  `server/code-files.ts:11-18`; `server/message-file.ts:690`). Our file
  route needs the same rule when it serves a file that a bot wrote.

### Lines that moved

From `741b0e8684` to `551b3a887f`:

- `server/request-auth.ts`: from 713, +2. So `:702-729` is `:702-731`,
  `:803-805` is `:805-807`, and `:715-718` is `:717-720`. `:126`,
  `:83-85`, `:338-341`, `:370-375` and `:596-603` do not move.
- `server/places/place-proxy.ts` (`b84219e765`): from 20, +2. From 87,
  +9. From 357, +10. From 423, +21. From 485, +22. From 488, +24. From
  495, +25. So `:19-22` is `:19-25`, `:294-296` is `:303-305`, `:286-292`
  is `:295-300`, `:489-491` is `:512-515`, and `:501-503` is `:526-529`.
- `server/index.ts`: each line from 477 to 12342 moves by -1. So `:3844`
  is `:3843`, `:12182` is `:12181`. The routine routes moved out of the
  file (`2501e7f04d`): `:14331` is `server/routes/routines.ts:66-72`.
- `server/routine-input.ts`: from 114, +3. So `:118` is `:121`.
- `server/routes/secret-cards.ts`, `server/sentinel/paths.ts`,
  `server/config-reload.ts`, `server/doctor/checks/secret-modes.ts`,
  `server/host/personal-reach.ts` and
  `packages/phone-protocol/src/departments.ts`: no change.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the changes in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference below
is at `3597bf62b6` (2026-12-10, the tag v0.1.201). The main session gives
the P-numbers. The new proposals are P1845 to P1850. The
proposal for the public-only fetch is in
[`guarded-requests.md`](guarded-requests.md).

### New proposals

- **P1845 (with P1701, when a session store comes into the plan). A narrow
  session is its own kind, and it records only the scopes it uses.** A
  session row has a required field `kind` (owner device, chat device,
  browser extension, and so on). The scopes in the row are the scopes
  that the gate gives. The gate never widens or narrows them by an
  optional field. A row with a kind that this build does not know is
  refused at load, and the person must sign that device in again.
  - Kind: better than the reference.
  - **Problem in the reference:** the session of the browser extension
    records the scopes `admin` and `client`
    (`server/routes/extension-login.ts:233`). Only the optional field
    `installation` limits it to chat device rights
    (`server/request-auth.ts:838-847`). The field is
    `.optional().catch(undefined)` (`server/sessions.ts:110`), so a value
    that does not parse removes the limit. v0.1.200 has no such field and
    drops it, and the data format does not change
    (`server/data-format-released.json`), so after a downgrade each such
    session is a full owner session. Release problem: "A secret or an
    access right in the wrong place".
  - What: in `bot-core` (or the crate of the session store), an enum
    `SessionKind` with no default, and a test that loads a row with an
    unknown kind and gets a refusal, not a wider session. A test for each
    kind that checks the stored scopes equal the scopes that the gate
    gives.
  - Options:
    - a. Follow the reference: store a wide scope and narrow it by an
      optional field.
    - b. This proposal: one kind per session, and stored scopes are the
      real scopes. (Recommended.)

- **P1846 (with P1700). A list that blocks access is never dropped by a
  failed read, and an older build cannot write it away.** A list of
  removed devices or ended tokens is its own file, or a required part of
  the store. One bad row makes the store refuse to start with a typed
  error. It never makes an empty list. A new list that blocks access
  raises the data format, so an older build refuses the folder.
  - Kind: better than the reference.
  - **Problem in the reference:** `ended` and `removedInstallations` are
    `.optional().catch(undefined)` (`server/sessions.ts:115`). One bad row
    drops the list, and the next save writes the file without it (`:342`).
    v0.1.200 opens the same folder and its schema drops both lists on the
    next save. A copy of the browser extension that the person removed
    can then pair again. The old case also stays: a file that is not JSON
    loads as an empty store (`:315-324`). Release problem: "A file written
    over after a failed read".
  - What: the store type has the list as a required field. A test writes
    one bad row and checks that the start fails and the file is the same.
    A test checks that the data format goes up when such a list is added.
  - Options:
    - a. Follow the reference: an optional list that falls back to none.
    - b. This proposal: a required list, fail closed, and a format bump.
      (Recommended.)

- **P1847 (with the approval levels, if webhooks come into the
  plan). A conversation that outside words reached keeps a mark, and a
  turn there runs at the lower level.** The mark is on the conversation
  and stays. A person's later line there runs at the lower of the person's
  level and the level for outside work, because the engine reads the
  outside words as context. A level never goes down a hand-off from such
  a conversation, on any kind of server. The person can start a new
  conversation to work at their own level.
  - Kind: better than the reference.
  - **Problem in the reference:** `fc917b752e` removes the permanent mark.
    On a Team Cloud a person's line in a conversation that a webhook wrote
    into now runs at the person's level, with the payload still in the
    history (`server/host/outside-lineage.ts:1-6`, `:91`). On a solo Cloud
    and a desktop nothing an outside event starts is confined (`:78`,
    `:92`). On a desktop and a solo Cloud a webhook turn can now hand its
    level down, because `handsNoLevel` needs a Cloud home that is not
    solo (`:136`). The earlier
    releases added the mark for this risk. Release problems: "The approval
    model changed" and "A feature added, then reversed".
  - What: the conversation row gets `outside_reached: bool`, set in the
    same transaction as the outside line. The level function takes it as
    an input. A test sends a webhook line, then a person's line, and
    checks the lower level and that no level goes down a hand-off.
  - Options:
    - a. Follow the reference: confine only the turn that the event
      starts, and only on a Team Cloud.
    - b. This proposal: a mark that stays, the lower level, on every kind
      of server. (Recommended.)

- **P1848 (with P99, if a phone or other remote device comes into the plan).
  A remote device cannot raise the approval level of a bot.** A paired
  device may lower a level. A raise, an MCP server added to a bot, a
  saved command permission and a skill switched on all go to the desktop
  as a request, and the person confirms there. The confirmation is a
  proof from our own window (P99), never a field of the request body.
  - Kind: better than the reference.
  - **Problem in the reference:** the owner's phone may now set
    `approvalMode`, `fallback`, `mcpServers` and `acknowledgeLocalAuto` on
    a bot (`server/request-auth.ts:678-687`). The handler asks for
    `acknowledgeLocalAuto` before Auto on This computer, and the comment
    says that only the desktop's warning sends it
    (`server/routes/bot-patch.ts:643-653`). The phone may now send that
    field itself. The phone may also import a skill from a link, write
    bot memory and add a command permission (`companion/src/routes.ts`).
    Release problem: "The approval model changed".
  - What: the route table (P1701) marks each route that can raise what a
    bot may do. Such a route refuses a caller that is not our window. A
    test sends a raise from a device session and gets a typed refusal.
  - Options:
    - a. Follow the reference: the owner's phone may raise, and the
      warning is a body field.
    - b. This proposal: a remote device lowers only, and a raise needs
      the desktop. (Recommended.)

- **P1849 (with P1783). A credential that a browser or a phone holds cannot
  approve a tool call unless the person chose that for it.** A session
  has the right `approve` only when it is a person's own app session or
  the person turned it on for that device. A browser extension session
  starts without it.
  - Kind: better than the reference.
  - **Problem in the reference:** a session of the browser extension
    reaches each `client` route except five
    (`server/request-auth.ts:647-656`). That includes
    `POST /api/bots/<id>/respond` and `POST /api/threads/<id>/respond`,
    the answers to approval cards (`:453-454`). On a personal Cloud the
    owner's extension session also answers the cards that only the owner
    may answer, because `cloudCardRefusal` reads the recorded `admin`
    scope (`server/index.ts:1048-1050`, `:1062`). The token lives in the
    browser and renews with no click (`server/routes/extension-login.ts:311`).
    The same session can also confirm the card of a routine script below
    Full access, and so the code that the routine then runs
    (`server/routes/bot-messages.ts:786`, `:814-828`;
    `server/index.ts:9139-9143`; `server/routine-request-script.ts:1-3`).
    On a server with one owner, only a card for team memory or an outside
    write refuses it (`server/index.ts:1059-1060`, `:1063`).
    Release problem: "A secret or an access right in the wrong place".
  - What: a scope `approve`, separate from `client`. The respond routes
    need it. A test answers a card with an extension session and gets a
    refusal.
  - Options:
    - a. Follow the reference: each chat device answers cards.
    - b. This proposal: the right to approve is its own scope.
      (Recommended.)

- **P1850 (with P1848). One rule for what a device may send, in one place.**
  The check of a phone's key patch (fields, types, the address) is one
  function in `bot-protocol`. The desktop path and the server path both
  call it.
  - Kind: better than the reference.
  - **Problem in the reference:** the desktop save of a phone key reaches
    the server as the desktop, so the server check does not run on it.
    `electron/credential-patch.mjs` keeps its own copy of
    `isPhoneProviderUrl` and `PHONE_KEY_FIELDS`. Its comments say that it
    "mirrors" `isPhoneKeyPatch` and uses "the same rule" as
    `isPhoneProviderUrl` (`server/provider-key-check.ts:24-26`, `:31-43`). Two copies
    of an access rule can drift. Release problem: "A secret or an access
    right in the wrong place".
  - What: a pure function in `bot-protocol` with a table test. No second
    copy in another language: our desktop is TypeScript, so it calls the
    server route, and the server checks.
  - Options:
    - a. Follow the reference: a copy of the rule in each process.
    - b. This proposal: one function, one test. (Recommended.)

### New facts for the proposals that exist

- **P99** (a loopback address alone gives a bot nothing):
  - The sign-in of the browser extension starts from any local program
    with a trusted extension origin. The defence is the code that the
    person types, and only Electron main may confirm it
    (`server/routes/extension-login.ts:1-5`, `:146-154`, `:287`). The
    origin "proves nothing about the caller" (`:5`).
  - `mutatingPublicRoute` is now `server/request-auth.ts:766-795`, the
    window check `:875-877`, and the owner default of a self-hosted
    server `:135`. No rule of it changed.
- **P1701** (the scope of a route in its row): `CLIENT_ALLOW` rows now
  have `feature` and `memberOnly` (`server/request-auth.ts:353-358`). Five
  rows give a member the Local VM of a bot (`:610-616`). A second list
  for the browser extension (`:640-651`) sits beside them. Our route row
  needs a field for each kind of session (P1845).
- **P1783** (a route that gives a secret): the refusal of a dead
  credential now names why it ended (`server/request-auth.ts:43-47`,
  `:851-857`). Only the holder of the old token learns it. The server
  keeps only the SHA-256 of the token (`server/session-ends.ts:38-52`).
- **P95** (the threat model): add the browser extension, its renewal
  with no click, and the fan-out of codes to up to 64 places in one
  answer (`server/routes/extension-login.ts:27`;
  `shared/extension-login.ts:70-94`).

### New facts from the catch-up after batch 26

The notes of the engines, store and team worktrees of batch 26, checked
at `3597bf62b6`. The research file has them in part 13 of its section
"Changes up to `3597bf62b6`". No new proposal.

- **P1847** (a conversation that outside words reached keeps a mark):
  - The mark is still in the schemas, but no rule reads it
    (`packages/phone-protocol/src/wire.ts:133`,
    `shared/team-backup.ts:51-52`). A fork and a team backup still copy
    it (`server/store-forks.ts:60`, `server/team-backup.ts:65`, `:213`).
  - `handsNoLevel` gates two paths. A Chief of Staff's level comes down
    a hand-off, checked on the thread of the sender and on the thread of
    the Chief (`server/host/delegated-level.ts:49-51`). A thread that a
    bot opens takes the level that the person chose in the sending
    conversation, and a raise above the bot's own needs `mayRaise`
    (`server/host/spawn-level.ts:43-52`, `server/index.ts:3853`). With
    option b, both paths read the mark.
  - On a Team Cloud, `confinedWork` keeps the work of an outside event
    out of memory, the skill review and the daily log after its turn
    ends (`server/host/outside-lineage.ts:124-133`; `server/index.ts:5065`,
    `:5274`, `:5342`). Off a Team Cloud it is false for such work, unless
    the work is confined for another reason (`outside-lineage.ts:127-128`).
  - When a Cloud first becomes shared, a routine made in a conversation
    that a webhook reached now stays the owner's. Only a conversation
    where a Bot API key wrote is left out
    (`server/cloud-routine-level.ts:58-66`,
    `server/cloud-home-settle.ts:49`). The effect on lending was not
    traced. With option b, a routine made in a marked conversation runs
    at the lower level.
- **P1848** (a remote device cannot raise the level of a bot):
  - `approvalMode` is not in the list `loosened` of the bot patch
    (`server/routes/bot-patch.ts:714-741`). That list waits for idle bots
    and logs a warning only for a loopback caller off the desktop
    (`:742-750`). The companion path needs the desktop token
    (`server/request-auth.ts:863`). So a raise to Full, a new fallback
    engine or a new MCP server from the owner's phone writes no log line.
    Off the desktop, a local script with no session can also raise a
    busy bot to Full with no 409 and no warning, because the idle check
    reads only `loosened`. The test of P1848 can also check that a raise
    leaves a record.
  - The phone now also reads and marks the inbox of the owner
    (`companion/src/routes.ts:288-291`, `c8201856b2`), because
    `placeInboxViewer` gives the owner's inbox to each loopback caller
    that is not `service` (`server/host/place-inbox.ts:63-66`). This is a
    read, not a raise.
- **P95** (the threat model): words from a web page reach the model only
  inside a records block. That holds for a page that the browser
  extension attaches (`server/browser-page.ts:26-45`, `http` and `https`
  only at `:8-12`) and for a pick in the bot's own browser
  (`server/pointed-browser.ts:1-2`, `:50-56`). The note of the person
  stays outside the block. The threat model names each source of outside
  words and the block that carries it.

### Lines that moved

From `551b3a887f` to `3597bf62b6`:

- `server/request-auth.ts`: from 40, +9. From 345, +14. From 625, +64.
  From 787, +70. So `:126` is `:135`, `:83-85` is `:92-94`, `:702-731` is
  `:766-795`, `:711-714` is `:775-778`, `:717-720` is `:781-784`, and
  `:805-807` is `:875-877`.
- `server/index.ts`: from 2333, +8. From 2776, +11. From
  12323, -18. From 12479, -14. So `:3843` is `:3854`. `:12181` changed in
  place (the config reload now also rechecks the desktop viewer). The
  pairing route moved to `server/routes/pairing-code.ts`.
- `server/routine-input.ts`: `:121` is `:132` (`cb448ef3c0`).
- `server/sessions.ts` (`15d2d6af85` and others, mapped by content in the
  catch-up after batch 26): `:101` (P1552, the `audience` field) is
  `:106`. `:405` and `:423` (P1552, `openPairing`) are `:435` and `:454`.
  `:436-439` (`hasGuests`, P1552) is `:470-473`. `:442-445`
  (`homeAddresses`, P95) is `:476-479`. `:449-454` (`pairedAgain`, P1554)
  is `:483-488`. `:464-467` (`hasOtherPeople`, P1552) is `:498-501`.
- `server/routes/routines.ts`, `server/places/place-proxy.ts`,
  `server/routes/mcp-servers.ts`, `server/host/mcp-chat.ts`,
  `scripts/mcp-base-url.ts`, `server/listen-url.ts`,
  `server/engine-prestart-saved.ts`, `server/bot-attachment.ts` and
  `server/code-files.ts`: no change.
