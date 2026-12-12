# Plan: Custom MCP servers

The proposals from the research file
[`../research/features/custom-mcp-servers.md`](../research/features/custom-mcp-servers.md)
(batch 7, reference commit `96ff84455`). Updated on 2026-11-28 to the
reference commit `e1cc6a290` (after the release v0.1.186): each proposal
that a change of the reference affects has a line "Update (`e1cc6a290`)",
and the new proposals are P755 to P764. Updated on 2026-11-30 to the
reference commit `238f2c67e` (the version commit of v0.1.187, which has no
tag and no release): each proposal that a change affects has a line "Update
(`238f2c67e`)", and the new proposals are P884 to P888. Updated on
2026-12-01 to the reference commit `54a74441f` (the tag v0.1.190): each
proposal that a change affects has a line "Update (`54a74441f`)", and the
new proposals are P1046 to P1052. Updated on 2026-12-03 to the reference
commit `eb9059671` (the tag v0.1.193; the range `54a74441f..b73c43d5e` is
not read): the new proposals are P1298 to P1305, and the new facts are in the
section of that update. Updated on 2026-12-05 to commit
`26a102f16`, the tag v0.1.195. Only what the range `eb9059671..26a102f16`
changes was updated. The new proposals are P1488 to P1490, and the new facts
are in the section of that update. Updated on 2026-12-07 to commit
`68e42e6e61`, the tag v0.1.198 (batch 23). The section of that update has
new facts for P763 and P237, and the lines that moved. Updated on
2026-12-07 to commit `741b0e8684` (upstream `main` after the tag v0.1.198,
no release yet, batch 24). The section of that update has new facts for
P763, P237 and P238, and no new proposal. Updated on 2026-12-09 to
commit `551b3a887f` (upstream `main` after the tag v0.1.199, batch 25).
The section of that update has new facts for P244, P245, P232 and P1488,
and the new proposals P1779 and P1780. Updated on 2026-12-11 to commit
`3597bf62b6` (v0.1.200 and v0.1.201, batch 26). The section of that
update has new facts for P230, P232 and P757, and the new proposals P1838
and P1839. The catch-up after batch 26 added new facts for P243, P757 and
P762 to the same section. The line numbers of a
Source are at `96ff84455`, and the line at `e1cc6a290` follows in brackets
where it moved. The `server/mcp-health.ts` lines are the same at
`e1cc6a290` and `238f2c67e`. The steps, the pull requests and the order are in
[`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 9, 12 and 16, and a later step for OAuth sign-in.
- **State:** all open.
- **The main finding:** a person's server goes through a small gate process
  that removes excluded tools and refuses their calls. A URL server goes
  through a local stdio proxy. Claude Code is the exception: it connects to a
  URL server itself when no gate is necessary
  (`server/drivers/claude.ts:1064-1068` [`:999-1003`]). Since v0.1.182, on
  Gemini CLI and Antigravity, each command server goes through the gate,
  also with no scope (research, change 13).

## Proposals

- **P230 (decision). Correct the references of D12.** `server/connector-proxy.ts`
  is the Composio connector, not the proxy of custom servers. For custom
  servers, name `server/mcp-gate.ts` (it filters and checks) and
  `server/mcp-remote-proxy.ts` (it talks to a URL server). Also correct
  `docs/comparison.md:138-139`: 20 MB is the Composio limit; custom servers
  have 32 MiB.
  - Why: D12 mixes the two paths.
  - Source: `server/connector-proxy.ts:1-2`, `:37` [`:38`];
    `server/mcp-gate.ts:310-323` [`:317-330`]; `server/mcp-http.ts:37-38`.
  - Update (`e1cc6a290`): still correct. The gate and the remote proxy now
    also fit the tool list in bytes on some engines (research, changes 13
    and 14), but they keep the roles that P230 gives them.
- **P231 (decision). Is our proxy always between the engine and the server?**
  Option a: always (better than the reference: each call goes through one
  check). Option b: follow the reference: no gate when no scope and no result
  budget, and Claude Code connects to a URL server itself.
  - Why: D12 says "a proxy of ours stands between the engine and the tool
    server", and the reference does not always do this.
  - Source: `server/drivers/claude.ts:1064-1068` [`:999-1003`];
    `server/mcp-gate-config.ts:47`, `:190`.
  - Update (`e1cc6a290`):
    - Correction of the first read: option b is not exact. In the
      reference, a command server with no scope also gets a gate for an MCP
      apps mount or a schema profile (`server/drivers/turn-mcp.ts:47-50`).
    - Since v0.1.182 Gemini CLI and Antigravity have a schema profile, so
      on these engines the reference already puts each command server
      behind the gate (`server/tool-schema-profile.ts:55`). Option a is
      closer to the reference than before.
    - A new reason for option a: since v0.1.186 the reference strips images
      from tool results for a text-only model in the gate and the proxies
      only. A command server with no gate gets the variable
      `OMB_MCP_TEXT_ONLY`, but no process reads it, so its images still
      reach the model (`server/drivers/turn-mcp.ts:47-50`, `:121-123`;
      derived, not run). With a proxy always in front, one place can apply
      the scope, the image rule and a list fit (P759).
- **P232 (decision, step 16). The store of tokens and server secrets.** A
  failed read of the token store gives a typed error, and no write follows it.
  Tokens and server secrets are encrypted or in the system keychain, not in
  clear text in the settings file and its backups. A secret field takes only
  a reference to a stored secret; a literal value from a bot is refused.
  - **Problem in the reference:** A damaged `mcp-oauth.json` reads as empty.
    The next sign-in then writes over it, and the tokens of all the other
    servers are lost (`server/mcp-oauth-store.ts:63-66`, `:107-113`). Keys
    stay in clear text in 10 dated copies of the settings file
    (`server/config-backup.ts:13-16`). The release problem: "A file written
    over after a failed read" (v0.1.103, v0.1.151) and "A secret or an
    access right in the wrong place" (v0.1.86).
  - Why: better than the reference. A corrupt `mcp-oauth.json` reads as empty,
    and the next sign-in deletes the other records ("a file written over after
    a failed read"). Tokens and keys are in clear text in 10 backups, and a
    key that a bot types is saved ("a secret in the wrong place").
  - Source: `server/mcp-oauth-store.ts:63-66`, `:106-118`;
    `server/config-backup.ts:13-16`; `server/secret-vault.ts:165-175`.
  - Update (`e1cc6a290`): the problem is still in the reference. These
    files did not change. A related fix came in v0.1.184: a header value
    is trimmed, and a value that cannot be sent is refused on save (P758).
  - Update (`238f2c67e`): the problem grows. After v0.1.186 a sign-in asks
    for a client secret when the server allows no public client, and the
    token store keeps that secret in clear text with the tokens
    (`server/mcp-oauth.ts:556`, `:813`; research, change 18). P884 follows
    this, so the store of P232 holds more client secrets.
- **P233 (decision, steps 4 and 16). The MCP call timeout is a capability of
  the driver.** Each driver states if it takes a deadline for each MCP call.
  The remote proxy has a deadline for `tools/call`. A timeout sends
  `notifications/cancelled` before the process stops.
  - **Problem in the reference:** The MCP call timeout works only in the
    chat driver, but the UI says that it applies to each tool. The proxy of
    a URL server sets no deadline for `tools/call` outside directory mode,
    so the proxy itself never ends a stuck call. When the chat driver times
    out a call, it stops the server and sends no `notifications/cancelled`
    (`server/drivers/openai-chat.ts:614`; `server/mcp-remote-proxy.ts:339`;
    `server/drivers/chat-mcp-tools.ts:280`, `:288`). The release problem: "A
    turn or a wait that does not end" (v0.1.15, v0.1.98).
  - Why: better than the reference. Only the chat driver reads the setting,
    but the UI says it applies to each tool. The proxy has no `tools/call`
    deadline outside directory mode. A timeout sends no cancel ("a wait that
    does not end").
  - Source: `server/drivers/openai-chat.ts:614` [`:613`];
    `server/contracts.ts:234-235` [`:235-236`];
    `server/mcp-remote-proxy.ts:339` [`:342`];
    `server/drivers/chat-mcp-tools.ts:275-289`.
  - Update (`e1cc6a290`): the problem is still in the reference. Only
    the line numbers moved.
  - Update (`238f2c67e`): one part is now in the reference. After v0.1.186
    the chat driver sends `notifications/cancelled` when its time limit
    ends, then it stops the server. It never cancels `initialize`
    (`server/drivers/chat-mcp-tools.ts:287-294`; research, changes 19 and
    20). So "a timeout sends `notifications/cancelled`" follows the
    reference now, and P885 has its rules. The other two parts stay better
    than the reference: only the chat driver reads the setting
    (`server/drivers/openai-chat.ts:613`), and the proxy sets no deadline
    for `tools/call` outside directory mode
    (`server/mcp-remote-proxy.ts:342`).
- **P234 (plan, step 16). Split step 16 into pull requests.** Each one has 200
  lines or fewer and builds alone: the spec types, the name rule and the
  limits (`bot-protocol`); the tool scope parse and match (`bot-protocol`);
  the stored list (`bot-core`); the stdio client and the server test
  (`bot-engine`); the gate; the URL client, Streamable HTTP first; the grants
  of each bot (`bot-core`); the "MCP servers" panel (`bot-desktop`). OAuth
  sign-in is later (P244).
  - Why: follows the modules of the reference.
  - Source: `server/mcp-registry.ts:110-169` [`:111-170`];
    `packages/phone-protocol/src/tool-scope.ts:45-92`;
    `server/host/mcp-config.ts:144-241`;
    `server/mcp-gate.ts:291-426` [`:298-439`].
  - Update (`e1cc6a290`): the split is still correct. The stdio client
    pull request gets the line rule of P757. The stored list and the URL
    client get the header rule of P758.
- **P235 (plan, step 16). Add, change and remove are one transaction.** A
  change to a server, its secret grants and its sign-in is one transaction. A
  refused save leaves no grant. A remove always forgets the sign-in.
  - Why: our rule in `AGENTS.md`. In the reference, `add` and `replace` grant
    secrets before the save, and `remove` has no `finally`.
  - Source: `server/host/mcp-config.ts:151-152`, `:188-189`, `:234-238`.
- **P236 (plan, steps 12 and 16). The step of `mcp_server`, and the
  self-grant rule.** `mcp_server` is a tool of our own MCP server (step 12),
  and it needs the stored list of step 16, so it comes with step 16. Below
  Full access, a server that a bot adds is always saved off, and a card turns
  it on.
  - **Problem in the reference:** Below Full access, a bot can add a server
    at a public https address. The server turns on and joins the bot's list
    with no card, so the bot gives itself new tools with no yes from the
    person (`server/routes/internal-mcp.ts:237`, `:243-248`). The release
    problem: "A secret or an access right in the wrong place" (v0.1.128) and
    "The approval model changed" (v0.1.115).
  - Why: better than the reference, and follows its own design spec. Below
    Full access, a bot can add a public https server, and it turns on and
    joins the bot's list with no card ("an access right in the wrong place").
  - Source: `server/drivers/agents-tool-groups.ts:36`;
    `server/routes/internal-mcp.ts:235-248`;
    `docs/superpowers/specs/2026-11-01-mcp-in-chat-design.md:91`.
  - Update (`e1cc6a290`): the problem is still in the reference. These
    files did not change. Since v0.1.184 a page that a bot wrote can also
    call the tools of the person's servers outside a turn, with the grant
    check of a turn but another approval rule (P762).
- **P237 (decision, with P199). Tool selection support is a driver
  capability.** None, MCP only, or native and MCP: a flag on the driver, not a
  table keyed by the driver kind.
  - Why: our rule in `AGENTS.md`.
  - Source: `shared/tool-scope-support.ts:4-9`;
    `server/drivers/turn-mcp.ts:112-115` [`:115-119`].
  - Update (`e1cc6a290`): the reference now keys more MCP behaviour by
    driver kind or by name:
    - the `gemini` schema profile (`server/tool-schema-profile.ts:55`);
    - the engines with their own MCP config
      (`server/provider-tool-allow.ts:13`);
    - the session tool budget, chosen by the agent name of `initialize`
      (`server/drivers/antigravity-acp.ts:786-797`).

    P759 and P763 propose capabilities for two of them.
  - Update (`238f2c67e`): no new key by driver kind. The schema profile by
    driver kind is at `server/drivers/turn-mcp.ts:120-124`. The mount
    order of the connected-apps bridges now differs from driver to driver,
    in the code of each driver, with no flag (P887).
- **P238 (plan, steps 9 and 16). The person's own Codex servers do not reach
  the bots.** A bot gets only the servers of our stored list. Link this to the
  proposal of `changelog.md` section 7.
  - Why: outside a company Codex home, Codex runs the servers of the person's
    `config.toml` on each turn, and no setting stops it.
  - Source: `server/drivers/codex-shared-home.ts:1-5`, `:84-118`;
    `server/drivers/codex.ts:441-443`.
  - Update (`e1cc6a290`): Codex is not changed. The same problem is
    probably in Hermes, which the first read missed. Hermes runs the
    servers of its own `config.yaml`, in `HERMES_HOME` or else `~/.hermes`
    of the person (`server/drivers/acp/hermes.ts:76-78`,
    `server/env-path.ts:217-219`; Hermes's own code was not read). Since
    v0.1.182 an "Always allow" on such a server is saved, and its key
    hashes only the engine and the server name, so an edit of the server
    keeps the grant (`server/provider-tool-allow.ts:12-21`). P238 can name
    each engine that runs servers from its own config, not only Codex.
  - Update (`54a74441f`): the problem grows a little. On Windows with no
    Developer Mode, when the login cannot be linked, a Codex turn runs
    wholly in the person's own Codex home, chats included
    (`server/drivers/codex-shared-home.ts:155-160`; research, change 31).
    The person's `config.toml` servers ran on such a turn before too.
- **P239 (plan, step 16). An address check for each remote request.** The URL
  client does not follow a redirect. A loopback or private address needs the
  person's choice in the settings.
  - Why: the client of the reference allows both, so a header can go to a new
    address. Its discovery code and URL check already refuse redirects.
  - Source: `server/mcp-http.ts:66-69`, `:312`;
    `server/mcp-oauth-discovery.ts:45-74` [`:47-76`].
  - Update (`e1cc6a290`): the problem is still in the reference.
    `server/mcp-http.ts` did not change.
  - Update (`54a74441f`): one part is now in the reference. Since v0.1.190
    the old SSE transport refuses an `endpoint` event on another origin
    (`server/mcp-http.ts:387-394`, commit `eb5eabc5f`; research, change
    23). That part follows the reference now, and P375 of
    `hosted-app-connections.md` moves with it. The rest of P239 stays
    better than the reference: a POST still follows an HTTP redirect
    (`server/mcp-http.ts:312`), and `remoteMcpSpec` has no filter of
    private addresses (`:65-75`). Release problem: "A secret or an access
    right in the wrong place" (v0.1.190 fixes only the SSE case).
- **P240 (plan, step 16). One rule for a dead server on each engine.** When
  one server does not start or stops, the turn continues on each engine, and
  the person and the bot hear its name one time. The start check of one
  server does not hold a slot of other bots.
  - Why: v0.1.153 is only in the chat driver. Codex holds its launch slot for
    30 s, and all bots share 2 check slots ("one slow part blocks the others").
  - Source: `server/drivers/chat-mcp-tools.ts:884-895`;
    `server/drivers/codex.ts:549-551`; `server/mcp-health.ts:15` [`:21`].
  - Update (`e1cc6a290`): the reference changed its rule in three places.
    The reason for P240 stays.
    - v0.1.186: a start check that only times out is no verdict. The
      server stays in turns and is checked again after 1 minute. At 3
      timeouts in a row it is off (`server/mcp-health.ts:18-20`, `:83-86`,
      `:92-97`). P755 follows this.
    - After the tag v0.1.186: Claude Code closes a session whose custom
      server did not connect, so the next turn connects it again
      (`server/drivers/claude.ts:1293`, `:1375`). Codex already did this
      (`server/drivers/codex.ts:679`, `:910`). P756 follows this. P240 does
      not say what the next turn does. P756 adds it.
    - After the tag v0.1.186: Pi gives the `agents` server 20 s (30 s on a
      Cloud) to start, as the other engines do
      (`server/drivers/pi-mcp-servers.ts:47-49`).
    - A new cost for the slots (derived, not run). A package-runner server
      (`npx`, `uvx`) that hangs can hold one of the 2 shared check slots
      for 120 s, three times, before it is off. During that time it stays
      in the turns of each bot. The two shared slots are still in the
      reference (`server/mcp-health.ts:21`).
  - Update (`238f2c67e`): the reason for P240 stays. Two changes after
    v0.1.186 touch it. The chat driver keeps the short reason of a server
    that did not start for the person and the model, and puts the start
    phase on its log line (research, change 21; P886). ACP engines and Muse
    Code mount the person's servers before the connected-apps bridges
    (research, change 22; P887). `server/mcp-health.ts` did not change.
  - Update (`54a74441f`): the reason for P240 stays. In v0.1.190 the chat
    driver gives a person's package-runner server 120 s to start when it
    joins the turn in the background (research, change 26). So one server
    now has three start limits in the reference: P1050.
- **P241 (plan, step 16). Keep the "off" state of a URL server on disk.** A
  URL that is not an MCP endpoint stays off after a restart until a check
  proves it.
  - Why: the reference keeps it in memory, so a 405 server is mounted after a
    restart until the check ends (v0.1.178: "named once").
  - Source: `server/host/mcp-url-checks.ts:100-114`, `:135-141`.
- **P242 (plan, step 16). One mask for an address in each view.** Each
  listing shows a URL without its query and hides the arguments after a
  secret flag. The bot view and the settings view use the same mask.
  - Why: the settings listing returns `url` and `args` in full, and the
    route's own comment says that they can hold secrets.
  - Source: `server/mcp-registry.ts:204-214` [`:209-219`];
    `server/routes/mcp-servers.ts:18-19`; `server/mcp-bot-rules.ts:111-128`.
  - Update (`e1cc6a290`): the problem is still in the reference. Only the
    line numbers moved.
- **P243 (plan, step 16, with D10). Only the person widens the grants of a
  bot.** A change that widens `mcpServers` or `toolScope` needs a token of the
  desktop process, not a request header.
  - Why: outside the packaged desktop, any loopback caller is the owner, and
    "A shell can forge an Origin header". A bot shell can widen its grants.
  - Source: `server/routes/bot-patch.ts:619-620`, `:636`, `:650-657`
    [`:637-638`, `:654`, `:668-675`].
  - Update (`e1cc6a290`): the problem is still in the reference. Only the
    line numbers moved.
- **P244 (gap, after step 16). OAuth sign-in to a URL server.** The first
  version of step 16 uses headers only. Sign-in comes later, with the
  loopback listener first (D10), then the paste of the address from another
  computer.
  - Why: the sign-in code is large: discovery, registration, PKCE, refresh.
  - Source: `server/mcp-oauth.ts:301-321`, `:356-371`, `:569-615`
    [`:571-617`].
  - Update (`e1cc6a290`): still a gap. In v0.1.186 the reference changed
    what a failed start of a sign-in does on the Sign in card, and it reads
    one more discovery field. The sign-in pull request must choose these
    rules too: P760 and P761.
  - Update (`238f2c67e`): still a gap. After v0.1.186 the registration
    asks for a client secret when the server allows no public client
    (`server/mcp-oauth.ts:150-154`, `:556`). The sign-in pull request
    takes this rule too: P884.
  - Update (`54a74441f`): still a gap. In v0.1.190 an `oauth` block can
    hold scopes with no client ID, and the person can set the return
    address of a sign-in app in the editor (research, changes 24 and 25).
    The sign-in pull request chooses these rules too: P1046, P1047 and P1048.
- **P245 (gap, with P244). Stop cancels a sign-in.** A Sign in card does not
  open an address after the flow ended.
  - Why: in the reference, a sign-in can finish after Stop. The card keeps an
    address for 10 minutes, but the flow ends after 5.
  - Source: `server/index.ts:2013-2025` [`:2014-2026`];
    `server/host/mcp-sign-in-cards.ts:73-76` [`:75-78`];
    `server/mcp-oauth.ts:51`.
  - Update (`e1cc6a290`): the problem is still in the reference. Only the
    line numbers moved.

## Proposals from the update to `e1cc6a290` (v0.1.186)

The main session gives these proposals their P-numbers. Each Source is at
`e1cc6a290`. "Change n" is a row of the section "Changes up to
`e1cc6a290` (v0.1.186)" of the research file.

- **P755 (plan, step 16). A start check that only times out is no
  verdict, three times.** A start check gives a typed result: started,
  failed with a reason, or timed out. A timeout keeps the server in turns,
  says nothing, and checks again after 1 minute. The stored check record
  counts the timeouts in a row. At 3, the server is off, as after a failure,
  and the next check is after 30 minutes. A pass, a failure of another kind,
  an edit, a restart or a new start key ends the count. The record and its
  event go in one transaction.
  - Why: follows the reference (v0.1.186, change 1): "A server whose start
    check only timed out stays on, unless that happens three times in a
    row." Before, one slow check of a working server took it out of turns
    for 30 minutes. `e375e704e` kept a timed-out server on with no limit.
    `c887e11ab` added the limit of 3, so a server that hangs at each start
    is not checked each minute with no end.
  - Source: `server/mcp-health.ts:18-20`, `:83-86`, `:92-97`, `:165-170`;
    `server/host/mcp-servers-host.ts:130`; tests
    `server/mcp-health.test.ts:65`, `:89`.
  - Note: the reference has no timer. Its checks run before a turn, at boot
    and after an engine reports a failed server. So the time to the third
    timeout depends on how often the bot is used (derived, not run). The
    author can choose a fixed schedule instead (a judgment call).
- **P756 (plan, steps 4 and 16). An engine that connects MCP servers only
  at start gets a new process after a failed server.** A driver capability
  says that the engine connects MCP servers only when its process starts.
  When such an engine reports a custom server as failed, the driver closes
  the process after the turn. The next turn starts a new process and
  resumes the conversation.
  - Why: follows the reference (after the tag v0.1.186, change 5, no
    release yet). Before, a warm Claude Code process kept a failed server
    for the whole thread. The server's tools did not come back, also after
    a reconnect in Settings. Codex already refused to keep such a session.
    The capability flag, not the driver name, is our rule in `AGENTS.md`.
  - Source: `server/drivers/claude.ts:734`, `:1293`, `:1375`;
    `server/drivers/team-tools.ts:12-19`; `server/drivers/codex.ts:679`,
    `:910`; test `server/drivers/claude.test.ts:3848`.
  - Cost: each turn after a failed connect is a cold start of the engine.
  - A stop rule, a judgment call that the reference does not have: the
    retire stops when the host has the server off, because then the server
    is not in the launch any more. In the reference, the start check
    covers command servers only (`server/mcp-health.ts:28`, `:33`), and
    the URL check turns a server off only on a 405
    (`server/host/mcp-url-checks.ts:20`). So a URL server that fails to
    connect at each turn makes each Claude Code turn a cold start, with no
    end (derived, not run). Our stop rule needs an "off" state for a URL
    server too (with P241).
- **P757 (plan, step 16, the stdio client pull request). The line rule of
  stdio JSON-RPC.** The reader splits frames on `\n` only and drops one
  trailing `\r`. It decodes UTF-8 across the edges of chunks. At the end of
  the input it delivers a last frame with no `\n`. A handler that fails
  never drops or merges frames that are already in the buffer. A test sends
  U+2028 and U+2029 inside a string.
  - Why: follows the reference (v0.1.182, change 11, no line in the release
    note). Before, the reader also split at U+2028 and U+2029, which
    `JSON.stringify` leaves raw. A request with such a character got no
    answer, so the engine waited for its own timeout, or a scoped gate
    exited and the server was gone for the turn.
  - Source: `server/stdio-lines.ts:7-41`; `server/mcp-gate.ts:298`,
    `:363`; `server/mcp-remote-proxy.ts:367-375`; tests
    `server/stdio-lines.test.ts:14`, `:47-57`.
  - Option, a judgment call: our writer also escapes U+2028 and U+2029, so
    an engine that reads with a line reader of its own cannot cut our
    frames. The reference does not do this (`server/mcp-remote-proxy.ts:45`,
    `server/mcp-gate.ts:438`), and no release problem names it.
- **P758 (plan, step 16, the stored list and the URL client). A header value
  that cannot be sent.** The stored list trims each header value on save
  and on read. A save refuses a value that is not a valid HTTP header value,
  with a typed refusal that names the header, never the value. A stored bad
  value fails only the request of its server, with a typed refusal that
  names the server and the header.
  - Why: follows the reference (v0.1.184, change 15): "One saved key with a
    stray character can no longer take a Cloud down." Before, a curly quote
    in a saved key made the request code throw, and the start check of URL
    servers did it again at each start.
  - Source: `server/mcp-registry.ts:204-206`, `:393-397`;
    `server/bot-box/broker-headers.ts:10-37`; tests
    `server/bot-box/broker-headers.test.ts:46`, `:131`, `:139`.
- **P759 (decision, steps 4 and 16, with P231 and P237). Images in tool
  results for a model that reads text only.** "Reads images" is a declared
  capability of the model or the driver. When it is false, our proxy in
  front of each server replaces each image of a tool result with a short
  text note. If we also learn it from a refusal, we store it.
  - **Problem in the reference:** A text-only model fails each later
    message after one image. The reference learns "text only" from the text
    of one vendor's refusal, in the ACP driver only, and keeps it in memory,
    so after a restart the first image fails again
    (`server/drivers/engine-errors.ts:40`, `server/mcp-text-only.ts:41-56`).
    A person's command server with no gate gets the variable
    `OMB_MCP_TEXT_ONLY`, but no process reads it, so its images still reach
    the model (`server/drivers/turn-mcp.ts:47-50`, `:121-123`; derived, not
    run). The release problem: "an image in the conversation no longer
    makes every later message fail." (v0.1.186). No theme of
    `changelog.md` section 5 names it, so this is a judgment call.
  - Why: better than the reference. A capability flag is our rule in
    `AGENTS.md`, and one proxy in front of each server (P231 option a)
    leaves no server out.
  - Source: `server/mcp-text-only.ts:13`, `:22-56`;
    `server/drivers/acp/core.ts:891-893`, `:1353`;
    `server/mcp-gate.ts:424-426`; `server/mcp-remote-proxy.ts:347-349`;
    `server/bot-box/env.ts:30`.
- **P760 (plan, with P244). Discovery keeps "no OAuth" apart from "failed
  for now".** The discovery of the sign-in returns one of three results:
  the metadata, "this server has no OAuth", or a typed error for a fetch
  that failed. "No OAuth" is final for the card. A failed fetch leaves the
  card for another tap.
  - **Problem in the reference:** `getJson` returns null for a non-2xx
    reply and for a thrown error, and `begin` turns each null into
    `not-oauth` (`server/mcp-oauth-discovery.ts:112-115`, `:134-136`;
    `server/mcp-oauth.ts:574-575`). v0.1.186 therefore keeps `not-oauth`
    retryable (`server/host/mcp-sign-in-cards.ts:174-177`). So a server
    with no OAuth stays retryable with no end, and the bot waits until the
    person presses "Not now" (derived, not run). The release problem: "A
    turn or a wait that does not end" (v0.1.15, v0.1.153, v0.1.182).
  - Why: better than the reference. The person and the bot hear a final
    answer for a server that can never sign in, and a network error does
    not end the card.
  - Source: as in the problem line.
- **P761 (plan, with P244). The Sign in card says why a start failed.** A
  start failure is a typed refusal with a "final" property. A final
  failure (no registration endpoint and no pre-registered app) makes the
  card `failed` with a fixed reason, and the bot hears it one time. A turn
  that parks later hears it from the stored card row. Discovery reads
  `client_id_metadata_document_supported`, and such a server gets its own
  text: we do not support a client ID metadata document.
  - Why: follows the reference (v0.1.186, changes 7 to 10): "Servers that
    can't sign in apps say why on the Sign in card."
    (`announcements/releases.json:63`). Before, the card stayed on "Sign
    in", and the bot waited until "Not now". Text from the stored row is
    our rule in `AGENTS.md`.
  - Source: `server/host/mcp-sign-in-cards.ts:60`, `:174-178`, `:194-200`,
    `:296`; `server/mcp-oauth.ts:537-541`;
    `server/mcp-oauth-discovery.ts:13-14`, `:217`; tests
    `server/mcp-sign-in-card.test.ts:387-446`.
  - Two details, each a judgment call:
    - The reference stores the reason in the language of the chat, but a
      turn that is already parked hears English. A turn that parks later
      can hear the translated text (`:195-197`, `:296`; derived, not run).
      We store the reason as a code and make the text of the person and the
      text of the bot from it.
    - A final failure still shows "Try again" in the reference
      (`src/components/ConnectorCard.tsx:210-211`). We can show "Edit the
      server" instead.
- **P762 (plan, a later step of pages). A call from a page uses the
  approval rule of a turn.** A page that calls a tool of the person's
  server outside a turn gets the same approval as a turn. The page does not
  trust the server's own `readOnlyHint`. A read-only mark comes only from
  the person, in the tool selection.
  - **Problem in the reference:** Since v0.1.184 a bot page can call a
    tool of the person's server. A tool that the server marks
    `readOnlyHint: true` runs with no approval and no click, at each access
    level (`server/connector-gate.ts:310-315`). The mark is the server's
    own claim, so a server can mark a write as read-only. The test
    `server/connector-gate.test.ts:266-275` runs a tool named `wipe` at
    below Full access. The release problem: "A secret or an access right in
    the wrong place" (v0.1.113: "Web pages no longer get owner access";
    v0.1.128).
  - Why: better than the reference. The person decides what runs with no
    card, not the server.
  - Source: `server/connector-gate.ts:293-322`;
    `server/chat-apps-mcp.ts:348-376`;
    `packages/phone-protocol/src/app.ts:45-54`.
- **P763 (decision, step 16, with P237). The size of the tool list is a
  driver capability, and no tool goes away with no word.** A driver states
  its limit for one tool and for the whole list of a session. Our proxy
  fits each server's list into its share. When a tool still does not fit,
  it stays in the list with a minimal schema, or the bot and the person
  hear its name one time. If a share comes from an earlier session, its
  record is a row of our store and goes with the server.
  - **Problem in the reference:** Since v0.1.182, on Gemini CLI and
    Antigravity, the gate leaves out a tool of the person's server that is
    over 2,000 bytes at its shortest, with only a stderr line
    (`server/mcp-tool-schema.ts:116-120`,
    `server/tool-schema-profile.ts:30`, `:55`). The limits are keyed by
    driver kind and by the agent name
    (`server/drivers/antigravity-acp.ts:786-797`). The full tool lists of
    each bot stay in `<data>/tool-list-records/` after the server goes: a
    search of `server/` found no code that removes them
    (`server/drivers/session-tool-budget.ts:38-40`, `:70`;
    `server/tool-list-share.ts:35-46`). The release problem: "The size of
    the tool list of one turn" (v0.1.120: "41 of its 49 tools were being
    skipped"; v0.1.182; v0.1.184).
  - Why: better than the reference. The reference fixed the session budget
    in v0.1.184 ("connected apps no longer lose tools"), but its per-tool
    step can still remove a tool with no word to the bot.
  - Source: `server/drivers/session-tool-budget.ts:66-106`;
    `server/tool-list-budget.ts:167-188`; `server/mcp-gate.ts:229-233`,
    `:420-422`; `server/mcp-remote-proxy.ts:350`.
  - Update (`54a74441f`): the problem is still in the reference.
    `server/tool-list-budget.ts:167-188` is `:186-207` now. In v0.1.190 the
    Local VM and VPS computer bridges also take a share of the session
    budget (`server/drivers/session-tool-budget.ts:24`), and the share path
    gives each array an `items` (`server/tool-list-budget.ts:98-111`;
    research, change 28). A tool can now also be lost for its schema shape,
    not only its size: P1051.
- **P764 (plan, step 16, with P240). Tell the person each time a server
  goes off.** The notice "the server is off" comes one time for each
  change from on to off, not one time for each start key.
  - **Problem in the reference:** `told` is set to the start key and is not
    cleared after a pass. A server that comes back and then fails again
    with the same key gives the person no second notice, but the bot still
    sees the line in its system prompt (`server/mcp-health.ts:96-97`). No
    theme of `changelog.md` section 5 names it, so this is a judgment call.
  - Why: better than the reference. The person knows why the bot lost the
    tools.
  - Source: `server/mcp-health.ts:57-59`, `:96-101`.

## Proposals from the update to `238f2c67e` (v0.1.187)

The main session gives these proposals their P-numbers. Each Source is at
`238f2c67e`. "Change n" is a row of the section "Changes up to
`238f2c67e` (v0.1.187)" of the research file. No release has these
changes yet.

- **P884 (plan, with P244, the gap after step 16). The sign-in registers a
  confidential client when the server allows no public client.** The
  registration asks to be public when the server lists no
  `token_endpoint_auth_methods_supported`, or lists `none`. Else it asks
  for `client_secret_basic`, or for `client_secret_post` when the list has
  only that. A client secret in the answer goes to the token store with
  its method, and each refresh sends it. An answer with no secret gives a
  public client.
  - Why: follows the reference (after v0.1.186, change 18). Before, the
    reference always asked to be public. A server that accepts only a
    client secret took the registration and the consent, then refused the
    code exchange, and the sign-in ended at "Needs sign-in".
  - Source: `server/mcp-oauth.ts:141-154`, `:556`, `:571-574`, `:813-814`;
    `server/mcp-oauth-discovery.ts:209`, `:220`; tests
    `server/mcp-oauth.test.ts:357-377`.
  - Option, a judgment call: when the list has none of the three methods
    that we support (for example only `private_key_jwt`), the reference
    still asks for `client_secret_basic` (`server/mcp-oauth.ts:145-147`,
    `:153`). We can end the start with a typed final failure that names
    the methods of the server, as P761 does for `no-registration`. No
    release problem names this.
  - Note: the secret is a key, so it goes to the store of P232, not to a
    clear-text file.
- **P885 (plan, step 16, the stdio client and the URL client pull requests,
  with P233). The cancel rules of an MCP request.** Stop and the time limit
  of a request send `notifications/cancelled` for that request, then the
  call ends. A close of the client cancels each pending request before it
  stops the server. Nothing cancels `initialize`. No cancel goes for a
  request whose write failed or did not start. A stop that is not
  confirmed makes the outcome uncertain only when a `tools/call` was
  pending.
  - Why: follows the reference (after v0.1.186, changes 19 and 20). The
    code comment says: "MCP cancellation excludes initialize, including
    when its wait times out or the transport closes." Before, a timeout
    sent no cancel, so a remote server kept the work running after its
    proxy stopped.
  - Source: `server/drivers/chat-mcp-tools.ts:206-229`, `:287-294`,
    `:301-307`; `server/mcp-http.ts:261-264`; tests
    `server/drivers/chat-mcp-tools.test.ts:495-509`, `:798`, `:806-820`,
    `server/mcp-http.test.ts:14-32`.
  - What it changes: the cancel part of P233 follows the reference now.
    P233 keeps the deadline as a driver capability and the `tools/call`
    deadline of the proxy.
  - Option, a judgment call: the reference writes the cancel and stops the
    process tree at once (`:294`, `:313`). Our client can wait until the
    cancel frame is written, with a short limit, before the stop. Nothing
    shows that a server needs this, and no release problem names it.
- **P886 (plan, step 16, with P240). A server that does not start: one short
  reason for the person and the model, the start phase in the log.** The
  start error is a typed refusal with a short reason. The person and the
  model see the reason in one line. The log event of the skip has the
  start phase as fields: the method, the request id, the start budget, the
  budget of the request, the state of the pipe write, if a matching answer
  came, the time used and the result of the stop. The phase holds no text
  of the server and no key. A start call with no time left fails before it
  writes.
  - Why: follows the reference (after v0.1.186, change 21). The commit
    `9f9a8cf95` says: "A server that fails to start is still named in one
    plain line to the person and the model, with the reason it gave
    before. The method, request id, budgets, pipe and cleanup state go to
    the server log". `0888baa43` first put the phase in the text of the
    person, and the next two commits took it back on the same day. No
    secret in a log is our rule in `AGENTS.md`.
  - Source: `server/drivers/chat-mcp-tools.ts:160-161`, `:279`,
    `:309-319`, `:323-325`, `:408-410`, `:687-692`, `:777-779`; tests
    `server/drivers/chat-mcp-tools.test.ts:495-509`, `:829-845`.
- **P887 (decision, step 16, with P237 and P240). One mount order on each
  engine: the person's servers before the connected-apps bridges.** One
  function in `bot-engine` makes the ordered list of a turn's MCP servers
  for each driver: our own required servers, the other built-ins, the
  person's servers, then the connected-apps bridges. A driver changes only
  the form of the list (a config file, arguments, an ACP list), never the
  order. The tool budget of P763 shares in the same order.
  - **Problem in the reference:** the model picked a `composio_*` tool for
    a call that the person's own server covers, and the tool budget gave
    its remainder to the bridge first (commit `eb4538713`, issue #4119;
    `server/tool-count-limit.ts:39-53`). The fix is only in
    `turnStdioMcpServers`, which the ACP engines and Muse Code use
    (`server/drivers/turn-mcp.ts:40-58`). Claude Code, Codex, Pi and the
    chat driver still mount the bridges first
    (`server/drivers/claude.ts:958-962`, `server/drivers/codex.ts:484-485`,
    `server/drivers/pi-mcp-servers.ts:16`,
    `server/drivers/chat-mcp-tools.ts:584-585`).
    - The budget part: Claude Code, Codex and Pi share no tool budget (a
      search for `shareToolBudget` and `TOOL_LIMIT_ENV` in their drivers
      finds nothing). So it stays open only in the chat driver, which gives
      the built-ins, the bridges included, their room before the person's
      servers (`server/drivers/chat-mcp-tools.ts:705-719`). The release
      problem: "The size of the tool list of one turn" (v0.1.120: "41 of
      its 49 tools were being skipped"; v0.1.182; v0.1.184).
    - The order part, for Claude Code, Codex and Pi: only the commit
      message says that the order changes which tool the model picks. So
      that part is a judgment call.
  - Why: better than the reference. One function sets the order, so no
    engine keeps the old order.
  - Source: as in the problem line; tests
    `server/drivers/turn-mcp.test.ts:141-153`.
- **P888 (plan, step 16, the name rule in `bot-protocol`). Each name of our
  own servers is reserved.** The reserved names come from the one list of
  our own servers, the connected-apps bridges included. So a new built-in
  is reserved when it is added. The stored list refuses such a name with a
  typed refusal. A stored entry with a reserved name is skipped with one
  notice, as the reference does for each bad entry
  (`server/config.ts:1216-1219`).
  - **Problem in the reference:** `composio` is reserved, but `own_apps`
    is not (`shared/mcp-name.ts:2-15`), so a person can save a server named
    `own_apps` in `config.json`. Two other sources fill the servers of a
    turn (`server/index.ts:7791-7792`), and this update did not check
    their names. Each engine then treats it in a different way. The ACP
    engines, Muse Code and Claude Code leave it out with no word when the
    own-apps bridge is in the turn. Codex mounts both. Pi replaces the
    bridge with it (`server/drivers/turn-mcp.ts:44-46`,
    `server/drivers/claude.ts:1006`, `server/drivers/codex.ts:485`,
    `:501`, `server/drivers/pi-mcp-servers.ts:16`, `:38`; derived, not
    run). No theme of `changelog.md` section 5 names it, so this is a
    judgment call.
  - Why: better than the reference. A person's server is never dropped or
    swapped with no word.
  - Source: `shared/mcp-name.ts:2-15`; `server/mcp-registry.ts:319-324`,
    `:431-433`; `shared/own-apps.ts` (from
    `packages/phone-protocol/src/own-apps.ts:3`).

## Proposals from the update to `54a74441f` (v0.1.190)

The main session gives these proposals their P-numbers. Each Source is at
`54a74441f`, the tag v0.1.190. "Change n" is an item of the section
"Changes up to `54a74441f` (v0.1.190)" of the research file.

- **P1046 (plan, with P244, the gap after step 16). Sign-in scopes with no
  client ID.** The `oauth` block of a URL server can hold only scopes. Then
  the sign-in registers a new client, as with no block, and asks for the
  typed scopes. The scopes are made unique. A block with no client ID and
  no scopes, or with a client secret or a return address, is refused with
  a typed refusal. A pre-registered app needs a client ID. The typed scopes
  win over the scopes of discovery on each return path.
  - Why: follows the reference (v0.1.190, change 24): "sign-in uses the
    scopes you typed." Before, the save could not keep scopes with no
    client ID, so a sign-in with dynamic registration asked for all the
    scopes that discovery gave, also when the person typed fewer.
  - Source: `server/mcp-registry.ts:33-42`, `:256-257`, `:285-296`;
    `server/mcp-oauth.ts:582-584`, `:594`, `:605`, `:614`;
    `src/components/mcp-draft.ts:169`;
    `src/components/McpServersPanel.tsx:737`.
- **P1047 (plan, with P244). The return address of a sign-in app.** The
  person can set the https return address of a pre-registered app, and
  clear it. An empty value gives the loopback address again. A value must be
  https, with no user, no query and no fragment, at the path
  `/mcp-oauth/callback`. The listing says whether the address is the
  default, so the editor shows only an address that the person set. The
  editor has a Copy button for the address to register.
  - Why: follows the reference (v0.1.190, change 25): "set an MCP sign-in
    app's return address." In the reference the field and the button show
    in Advanced mode only.
  - Source: `server/mcp-registry.ts:44-58`, `:306-312`;
    `server/host/mcp-chat.ts:135`; `src/components/mcp-draft.ts:95`,
    `:177`; `src/components/McpServerEditor.tsx:168-175`, `:200-205`;
    `src/locales/en.json:6380-6384`.
  - Option, a judgment call: accept only the public origin that our server
    knows for itself, or show a warning when the host is another one.
    - **Problem in the reference:** the doc comment says "this server's
      https address" (`server/mcp-registry.ts:44`), but the check accepts
      any https host (`:54`). A typo in the host sends the authorization
      code to that host. The sign-in then never completes, and the person
      sees no reason. PKCE stops the other host from using the code
      (`server/mcp-oauth.ts:706-707`). No theme of `changelog.md` section 5
      names it, so this is a judgment call.
- **P1048 (plan, step 16, the "MCP servers" panel pull request, with
  P1046). One check of the `oauth` block for the window and the store.** One
  function in `bot-protocol` checks the block. The window shows its typed
  refusal at the field, before the save. The store uses the same function.
  - **Problem in the reference:** the editor drops a client secret or a
    return address that the person typed with no client ID, and shows no
    message (`src/components/mcp-draft.ts:169`). The store refuses the same
    block only when the API gets it directly (`server/mcp-registry.ts:291-294`).
    So the person saves, sees no error, and the typed value is gone. This
    was also true before v0.1.190, when a block with no client ID was
    dropped whole. No theme of `changelog.md` section 5 names it, so this
    is a judgment call.
  - Why: better than the reference. The person sees each value that is not
    saved.
  - Source: as in the problem line.
- **P1049 (decision, step 16 and the later step of team connections). The
  core decides where a typed key goes.** When a person edits a shared
  server for which they have a personal connection, the core decides from
  the stored records if a typed key goes to the person's own connection or
  to the shared server. The window sends only the key and the server name.
  - **Problem in the reference:** the window decides it from the shape of
    the request body: it moves the key to the person's own connection
    unless the body has an OAuth client ID
    (`src/components/McpServersPanel.tsx:282`). `8f0a3e130` changed the
    shape of the body (a block with scopes only). For a short time a
    person's own key went into the shared server, so each member's bots
    used that person's key. `77c60ec6e` corrected it on the same day, before
    the tag v0.1.190. The release problem: "A secret or an access right in
    the wrong place" (v0.1.19, v0.1.181, v0.1.182; again in the train of
    v0.1.190, caught before the release).
  - Why: better than the reference. A change of a window form cannot move a
    secret to another owner.
  - Source: `src/components/McpServersPanel.tsx:279-290`; commits
    `8f0a3e130`, `77c60ec6e`; test `src/components/McpServersPanel.add.test.ts`
    ("keeps a replacement personal key private when scopes are typed
    without a client ID").
- **P1050 (plan, step 16, with P240). One start budget for each server.** One
  function of the server spec gives its start budget: 120 s for a package
  runner (`uvx`, `npx`, `bunx`, `pipx`, `pnpm`, `uv`), else 8 s, or 30 s on
  a slow home. The Test of the settings, the start check and each driver
  use it. A driver capability says if the engine waits for all servers
  before its first request. Such a driver starts the turn after the normal
  budget and adds a slow server when it is ready, or it tells the person
  one time that the server joins on the next turn.
  - **Problem in the reference:** one server has three start limits. The
    Test gives 8 s (`server/host/mcp-config.ts:285`, `server/mcp-probe.ts:59`).
    The start check gives 120 s (`server/mcp-start-time.ts:5`,
    `server/host/mcp-servers-host.ts:124`). A chat turn gives 8 s or 120 s
    by the model and the conversation
    (`server/drivers/chat-mcp-tools.ts:826-829`,
    `server/drivers/openai-chat.ts:557`). So a server can pass its start
    check and still be skipped in each turn of a local model, or fail the
    Test of the person and pass the check (derived, not run). The nearest
    theme of `changelog.md` section 5 is "One slow or stuck part blocks all
    the others" (v0.1.178, v0.1.190), but the fit is loose, so this is a
    judgment call.
  - Why: better than the reference for the one budget. The 120 s for a
    package runner follows the reference (v0.1.190, change 26): "npx and
    uvx MCP servers that start slowly work".
  - Source: as in the problem line; `server/drivers/chat-mcp-tools.ts:805-810`.
- **P1051 (decision, step 16, with P237, P759 and P763). The schema subset of
  an engine is a capability.** A driver states the schema subset that its
  engine accepts, as an allow-list of keywords. Our proxy converts each
  tool schema to that subset, also a schema that already fits. A tool that
  cannot be converted (a cyclic or remote `$ref`, an unknown keyword) is
  left out, and the bot and the person hear its name one time. A tool is
  never sent half valid.
  - **Problem in the reference:** in v0.1.190 the reference removes a fixed
    list of keys and each `x-*` key, and inlines local `$ref`s, for the
    `gemini` profile only (`server/tool-schema-profile.ts:150-156`,
    `:348-353`, `:357`). A schema whose refs do not all inline is still
    sent with its refs (`:352`). The code comment says that the engine then
    drops the tool "with no refusal": the model reads the tool, and each
    call fails as an unknown tool (`:342-347`). Nothing logs it. The
    release problem: "The size of the tool list of one turn" (v0.1.182,
    v0.1.186, v0.1.190: "**Gemini and Antigravity** keep MCP tools with
    unusual schemas").
  - Why: better than the reference. An allow-list covers each new keyword,
    and no tool goes away with no word (as P763 asks for size).
  - Source: as in the problem line; `server/tool-schema-profile.ts:276-287`;
    `server/mcp-tool-schema.ts:114-124`.
  - Option, a judgment call: the reference gives an array with no `items`
    the type `string` (`server/tool-schema-profile.ts:276-287`). That can
    tell the model a narrower type than the server accepts. We can take the
    item type from the schema when it has one, and else leave the tool out
    with the notice above. No release problem names this.
- **P1052 (plan, step 16 and the tool loop of the chat driver). One
  conversion of MCP result content.** One function converts each content
  block of a `tools/call` result for the model: text and images pass,
  embedded text and images are inlined, audio and a binary resource become
  one placeholder line, and a result with only `structuredContent` shows
  that JSON as text. Each driver that shows a result to a model uses it.
  - Why: follows the reference (v0.1.190, change 29): "**Pi** keeps MCP
    results with audio, files or data". The file comment says that a new
    adapter "imports this instead of copying a per-driver switch". In the
    reference only Pi uses it now.
  - Source: `server/mcp-tool-content.ts:18-51`;
    `server/drivers/pi-mcp-extension.ts:12`, `:305-307`.

## New proposals from the update to `eb9059671` (v0.1.193)

The update read the reference from `b73c43d5e` (the tag v0.1.192) to
`eb9059671` (the tag v0.1.193). The research file has the section "Changes
up to `eb9059671` (v0.1.193)", and each change number below is a change of
that section. Each line of the reference here is at `eb9059671`. The range
`54a74441f..b73c43d5e` is not read yet for this feature. The main session
gives the P-numbers. The proposals P1306 to P1308 are in
[`approval-cards.md`](approval-cards.md) and
[`approval-levels.md`](approval-levels.md).

- **P1298 (plan, step 16, with P755 and P1050). A turn waits a short time for
  the recheck of a server that is off after timeouts.** When a server is off
  only because its last 3 checks timed out, and its recheck is due, the turn
  waits for that recheck for at most 20 s. The wait includes the wait for a
  free check slot. A slower recheck continues and counts from the next
  turn. A recheck after a timeout gets a longer start budget than the first
  check.
  - Why: follows the reference (changes 32 and 33): "a busy computer, not a
    broken server" (`server/mcp-health.ts:139-140`). Without the wait, a
    working server stays out of turns for 30 minutes at a time. The limit
    keeps the turn from a wait of 120 s for a package runner. The release
    problems: "One slow or stuck part blocks all the others", and the
    limit prevents a repeat of "A turn or a wait that does not end".
  - Source: `server/mcp-health.ts:22-24`, `:86-89`, `:113`, `:122-126`,
    `:141-152`; `server/mcp-start-time.ts:7`, `:11-12`;
    `server/host/mcp-servers-host.ts:120-126`. Commits `ebff763fcf` and
    `359cfa3540` (v0.1.193).
  - With P1050 the budgets are one table: 8 s, 20 s after a timeout, 120 s
    for a package runner.
- **P1299 (plan, step 16, with P1047). A bot update that names a new client
  ID does not keep the old return address.** When an update changes the
  client ID, the saved return address is dropped unless the update sends
  one. The change card names the dropped address, as it names a dropped
  secret.
  - **Problem in the reference:** `mergeBotUpdate` sends the saved
    `redirectUri` again also for a new client ID
    (`server/mcp-bot-rules.ts:92`). The client secret does not move in that
    case (`:86-88`), and the save path of Settings keeps an absent address
    only for the same client ID (`server/mcp-registry.ts:313-315`). So the
    bot path and the Settings path give two results for one change
    (derived, not run; commit `32f84331bd`, v0.1.193). A wrong return
    address can send the authorization code to an address that the new app
    did not register. No release problem of section 5 names this. The
    nearest is "A secret or an access right in the wrong place", so this is
    a judgment call.
  - Why: one rule for both paths: a value that belongs to an app moves
    only with that app.
- **P1300 (plan, step 16, with P1047). A loopback return address names the
  address that the listener binds.** A configured loopback return address
  is `http://127.0.0.1:<port>/mcp-oauth/callback` or
  `http://[::1]:<port>/mcp-oauth/callback`, with a port from 1024 to
  65,535. The listener binds exactly that address and port. A busy port is
  a typed error that names the port. A browser on another computer gets the
  paste-back path.
  - Follows the reference for the fixed port and the busy port (change 37,
    "Refs #4108"; `server/mcp-registry.ts:44-61`;
    `server/mcp-oauth.ts:109-121`, `:614-626`, `:660-676`).
  - **Problem in the reference:** the registry accepts `localhost` and
    refuses `[::1]` (`server/mcp-registry.ts:55`). The sign-in accepts all
    three (`server/mcp-oauth.ts:115`). The listener binds only `127.0.0.1`
    (`:173-180`). A browser that resolves `localhost` to `::1` first may not
    reach the listener (derived, not run). The doc comment of the field
    still says "an https address rather than this computer's loopback"
    (`server/mcp-registry.ts:39-41`). No release problem of section 5 names
    this, so this is a judgment call.
  - Option: accept `localhost` too, and bind both `127.0.0.1` and `::1`.
- **P1301 (plan, a later step of OAuth sign-in). The rules of one sign-in
  provider are data.** A table of known issuers states each exception: "the
  PKCE method list can be missing" and "do not send the RFC 8707
  `resource` field". Discovery and the token requests read the table. A
  list of PKCE methods without `S256` is still refused, and the sign-in
  still sends an `S256` challenge.
  - Follows the reference for Microsoft Entra ID (change 34, commit
    `b5889d48c1`): `server/mcp-oauth-discovery.ts:173`, `:177-185`,
    `:211-212`; `server/mcp-oauth.ts:187-190`, `:513`, `:742`, `:830`.
  - Judgment call: the reference keys the exception by the host of the
    issuer in code. Data keeps each vendor fact in one place, with its
    date, as `AGENTS.md` asks for a fact forced by a vendor. No release
    problem of section 5 names this.
- **P1302 (plan, step 16). One result budget for the whole result.** The
  budget of a tool result covers all text blocks together. Each block gets
  its part of what is left. 0 means no trim. A value that is not a whole
  number from 1 up is refused on save, not changed in silence. A cut result
  always says that it is cut.
  - Follows the reference for the total (change 38, commit `52e796a492`,
    "Enforce the aggregate MCP result text budget";
    `server/mcp-gate.ts:191-200`; `server/mcp-trim.ts:3-6`).
  - **Problem in the reference:** when the banners do not fit in the
    budget, the result is a plain cut with "…" and no banner
    (`server/mcp-trim.ts:232-235`). Since v0.1.193 a budget below 512 is no
    longer raised to 512 (`:173-174`). So with a small budget the model
    gets a cut text and no word that it is cut. A value that is not finite
    or is below 0 becomes 8,000 with no word (`:4`). No release problem of
    section 5 names this, so this is a judgment call.
- **P1303 (merged into P1313 of [`agent-tools.md`](agent-tools.md)). A
  protected tool is protected by its origin, not by its name.** P1313 has
  the proposal: the protected set holds pairs of server and tool name, so
  a tool of the person's server with the same name gets no protection.
  - **Problem in the reference:** `fitToolList` checks the name only
    (`server/mcp-tool-schema.ts:116-117`; `server/tool-list-budget.ts:44-47`;
    commit `fae1b3d895`). See P1313.
- **P1304 (merged into P1314 of [`agent-tools.md`](agent-tools.md), with
  P762). A timeout keeps a server only for a tool that we or the person
  marked read-only.** P1314 has the proposal. The server's own
  `readOnlyHint` never keeps the server after a timeout.
  - **Problem in the reference:** the chat driver keeps a server after a
    timed-out call when the server marks the tool `readOnlyHint: true`
    (`server/drivers/chat-mcp-tools.ts:676`, `:926-929`, commit
    `fae1b3d895`). P762 has the same problem for pages. See P1314.
- **P1305 (plan, step 16). A command server gets no key of the app.** The
  environment of a command server that our proxy starts has no workspace
  key, no engine provider key and no control-plane secret. The env of the
  entry comes last, so the person can still give a key to one server.
  - Follows the reference (change 41, commit `52e796a492`, "Chat engines:
    keep workspace credentials out of MCP servers";
    `server/drivers/chat-mcp-tools.ts:148-153`;
    `server/credential-env.ts:58-68`, `:85-106`). The release problem: it
    fixes a case of "A secret or an access right in the wrong place".
  - Our proxy starts each command server for each engine, so the rule is
    in one place.

**New facts for proposals that exist:**

- **P1047.** The rule of the return address now also accepts a loopback
  address with a fixed port (change 37; `server/mcp-registry.ts:44-61`).
  `resolveOAuthClient` is `:287-325`, and the absent address keeps the
  saved one only for the same client ID at `:313-315`. A bot can now set
  and clear the address (change 36), so the Problem line "any https host"
  now also covers an address that a bot sets. A bot listing shows the
  saved address or the default loopback address
  (`server/mcp-bot-rules.ts:187-188`).
- **P1050.** The reference now has a fourth start budget: 20 s for a check
  after a timeout (`server/mcp-start-time.ts:7`, `:11-12`). P1298 adds it to
  the one table.
- **P755.** The note "the reference has no timer" stays true at
  `eb9059671`. A turn now waits up to 20 s for the due recheck of a server
  that is off after timeouts (P1298).

**Corrections of our documents.** The research file corrects section 3.3
item 4, section 3.7 item 5, the `oauth` row of section 4, section 3.10
item 5 and the row of change 13 (see its section "Changes up to
`eb9059671`"). No proposal of this file is now wrong.

## New proposals from the update to `26a102f16` (v0.1.195)

The update read the reference from `eb9059671` (the tag v0.1.193) to
`26a102f16` (the tag v0.1.195). The research file has the section "Changes
up to `26a102f16` (v0.1.195)", and each change number below is a change of
that section. Each line of the reference here is at `26a102f16`. The main
session gives the P-numbers. The P-numbers are one sequence with
[`tool-selection.md`](tool-selection.md) and [`agent-tools.md`](agent-tools.md).

- **P1488 (plan, step 16, with P237). One count of the servers of a turn,
  with a typed refusal.** The limit of 100 servers is one constant in
  `bot-protocol`. Each save and each bot selection reads it, as in the
  reference. The runtime counts the servers of a turn from all sources
  (the registry, the team connections and the lent mounts) before any
  server starts. Above the limit, it gives a typed refusal that names the
  servers it leaves out, and the turn starts with the rest.
  - **Problem in the reference:** the chat driver throws an untyped
    `Error` when the configured servers of a turn are more than 100
    (`server/drivers/chat-mcp-tools.ts:556`), so the whole turn fails. The
    registry limit counts only `config.json`
    (`server/mcp-registry.ts:120-121`). The team connections and the lent
    mounts also join a turn, so a turn can pass 100 (derived, not run).
    The other engines have no count. A judgment call: no release names
    this problem. The nearest is "The size of the tool list of one turn"
    (section 5 of `changelog.md`: v0.1.101, v0.1.111, v0.1.182, v0.1.195).
  - Why: a person who adds a team server does not lose the whole turn.
  - Options:
    - (a) Follow the reference: one constant, and the chat driver throws.
    - (b) This proposal: one count in the runtime, and a typed refusal.
- **P1489 (decision, steps 5 and 16, with P237). No per-server config on
  the command line of an engine.** The driver contract has a capability
  flag: the engine reads its MCP servers from a config channel (a session
  config, a file of mode 0600 or a pipe). A driver with the flag never
  puts a server on the command line, with or without a tool selection. A
  driver without the flag gets a file.
  - **Problem in the reference:** Codex put each server of a bot on the
    command line, and about 40 web servers passed the Windows limit, so
    Codex did not start (`server/drivers/codex-mcp-mount.ts:11-14`, the
    message of `b13a408317`). The fix covers only a turn with no tool
    selection. A turn with a tool selection still puts each server on the
    command line (`server/drivers/codex.ts:502`), so the same failure can
    come again (derived, not run). The release problem is "Process control
    on Windows" (section 5 of `changelog.md`: v0.1.57, v0.1.83, v0.1.109,
    v0.1.129, v0.1.140, and the fix in v0.1.195).
  - Why: one rule for each engine, and no limit of the operating system
    on the number of servers.
  - Options:
    - (a) Follow the reference: config keys for a turn with no selection,
      and arguments for a turn with one.
    - (b) This proposal: a config channel for each turn.
- **P1490 (plan, step 16, with P1050). A slow start does not hold a start
  slot.** We follow the reference: at most 8 servers start at one time,
  and the servers that the turn waits for start first. A start that is
  still running after the normal start budget (8 s) gives its slot to the
  next server and goes on in the background, up to its own budget.
  - **Problem in the reference:** the chat driver starts 8 configured
    servers at a time (`server/drivers/chat-mcp-tools.ts:88`, `:742-744`,
    `:773-775`). A package runner gets 120 s to start
    (`server/mcp-start-time.ts:4-8`). So 8 slow package runners hold each
    slot, and each other server waits behind them (derived, not run). The
    release problem is "One slow or stuck part blocks all the others"
    (section 5 of `changelog.md`: v0.1.114, v0.1.136). A judgment call:
    no release names this case yet.
  - Why: a fast server is not late because of a slow one.
  - Options:
    - (a) Follow the reference: a slot stays taken until its start ends.
    - (b) This proposal: a slot is free after the normal start budget.

**New facts for proposals that exist (`26a102f16`):**

- **P237.** The support table drops `grokAgent` and `cursorAgent` and adds
  the SDK coding engine as `mcp` (`shared/tool-scope-support.ts:4-9`). It
  is still keyed by driver kind. Changed in v0.1.196 (`9364a21d41`):
  `grokAgent` is back as `native-and-mcp` (`shared/tool-scope-support.ts:5`
  at `68e42e6e61`). `cursorAgent` is still absent.
- **P763.** The record files in `<data>/tool-list-records/` now also plan
  which servers of a Codex turn search from the start
  (`server/drivers/codex-tool-search.ts:22-37`). A search of `server/` at
  `26a102f16` still finds no code that removes them. The problem of P763
  now also changes the tool list of a turn.
- **P1050.** The start budgets do not change. The chat driver now starts
  at most 8 configured servers at a time (change 45). P1490 adds this to
  the one table.
- **P887.** The chat driver still lists the built-ins first. Its tool menu
  now ranks the person's servers by recent use, then by size, smallest
  first (`server/mcp-tool-menu.ts:59-62`). The mount order decides only
  between two servers of the same rank and size.

**Corrections of our documents.** The research file corrects section 1,
section 3.1 item 3, section 3.4 (the chat driver row), section 3.6 item 1,
section 4.2 and the test row of section 6. No proposal of this file is
now wrong or not needed.

## Update to `68e42e6e61` (v0.1.198), batch 23

The research file has the changes in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line of the reference below is
at `68e42e6e61`. This update makes no new proposal. The two changes of the
range are new facts for P763 and P237.

### New facts for the proposals that exist

- **P763** (no tool goes away with no word). Since v0.1.196
  (`d127b14d0d`) the reference removes tools on purpose. A list that
  is still over its share at its shortest removes its largest tools,
  never a protected one (`server/tool-list-budget.ts:239-258`). When the
  session cannot fit, a relayed server of the person yields first. A
  server of the reference keeps its size (`server/drivers/session-tool-budget.ts:90-93`;
  `server/drivers/own-mcp-session-budget.ts:41-59`). The names of the
  tools that a list removes go only to the server log
  (`server/tool-list-budget.ts:260-264`, `server/tool-list-share.ts:57-58`).
  The bot and the person hear nothing. So the problem of P763 is now a
  rule of the reference, and it hits the person's own servers first. The
  release problem stays "The size of the tool list of one turn".
- **P237** (the support table). `grokAgent` is back as `native-and-mcp`
  (`shared/tool-scope-support.ts:5`). The ACP engine of
  `server/drivers/acp/grok.ts` again waits up to `REMOTE_MCP_STARTUP_MS`
  for its selected catalog (`:589`, `:608`). The table is still keyed by
  driver kind, so the return of one engine changed the table again.

### Lines that moved

From `26a102f16` to `68e42e6e61`, for the cites of the update to
`26a102f16`:

- `server/routes/bot-patch.ts:400-401` is `:424-425`.
- `server/routes/bots-create.ts:175` is `:179`.
- `server/drivers/agents-call.ts:821-825` is `:820-824`.
- `server/tool-list-budget.ts:44-47` (`PROTECTED_TOOLS`) is `:51-54`.
- `server/index.ts:7767` and `:9639` are `:7766` and `:9638`. The lines
  were edited (a lent computer primes its memory), and the claims stay.
- `server/drivers/codex.ts`, `server/index.ts:6392`,
  `server/drivers/grok-build/driver.ts:62-74` and
  `shared/tool-scope-support.ts:4-9` do not move.
- `server/drivers/session-tool-budget.ts` (110 lines): lines up to 77 do
  not move. Lines from 78 move by +1, and lines from 92 by +4. So
  `:66-106` (P763) is `:66-110`. `:24`, `:38-40` and `:70` do not move.

## Update to `741b0e8684` (after v0.1.198), batch 24

The research file has the changes in its section "Changes up to
`741b0e8684` (after v0.1.198)" (changes 53 to 55). Each line of the
reference below is at `741b0e8684`. No release has these commits yet. This
update makes no new proposal: each change of the range is a new fact for a
proposal that exists. No proposal of this file is now wrong.

### New facts for the proposals that exist

- **P763** (no tool goes away with no word). After v0.1.198
  (`eff5af5beb`, change 53) the native Antigravity CLI first moves the
  person's relayed servers to a tool search, largest first, until the
  session fits (`server/drivers/session-tool-budget.ts:112-123`). A list
  leaves out tools only when the session still does not fit (`:124-126`).
  So the rule of v0.1.196 lasted one day. Each tool stays reachable through
  `search_tools`, `describe_tool` and `call_tool`, so this part of P763
  now follows the reference. Two parts stay better than the reference:
  - the move and each removed tool are told only in the server log
    (`:122`, `:125`). The bot and the person are not told;
  - the record files in `<data>/tool-list-records/` now also decide which
    servers search on this engine (`:92`, `:164-171`). A search of
    `server/` still finds no code that removes them.
  The release problem stays "The size of the tool list of one turn".
- **P237** (selection support is a driver capability). The table gets a
  third value, `none`, for the new MiniMax Code ACP engine, because that
  engine "also loads its own mcp.json and .mcp.json servers, which a scope
  cannot filter" (`shared/tool-scope-support.ts:8-9`; `38138f8d0e`). The
  ACP turn refuses a saved selection for such an engine
  (`server/drivers/acp/core.ts:852`). The table is still keyed by the
  driver kind, so a new engine changed it again. With P237, "loads its own
  MCP config" is one more capability of the driver.
- **P238** (the person's own servers do not reach the bots). MiniMax Code is
  a probable new engine that runs the servers of its own config: its user
  `mcp.json` and the project's `.mcp.json` (the comment at
  `shared/tool-scope-support.ts:8`). Its data folder is `$MINIMAX_DATA_DIR`,
  else `~/.minimax` (`server/drivers/acp/minimax-code.ts:10`, `:35-36`).
  Whether that is the person's own folder on a bot turn is not verified.
  P238 can name it with Codex and Hermes. The release problem stays "The
  person's own engine config reaches the bots" (v0.1.104, v0.1.170,
  v0.1.175).

Two changes follow the reference and need no proposal:

- A reload of `config.json` revokes the broker tokens of each changed URL
  server, as a save does, and a change of `resultBudget` alone revokes
  nothing (`server/config-reload.ts:138`, `:153`;
  `server/bot-box/broker-mcp.ts:34-49`; `4632e41b01`, change 54). Our bot
  box seam takes the same rule.
- A schema-invalid `config.json` keeps its valid values, `mcpServers`
  included (`server/stored-config.ts:130-144`; `ae6bcd3537`). P232 is about
  the token store, so it does not change.

### Lines that moved

From `68e42e6e61` to `741b0e8684`, for the cites of this file:

- `server/routes/bot-patch.ts:424-425` is `:425-426`.
- `server/index.ts:7766` is `:7765`. `:6392` is `:6391`. `:9638` does not
  move.
- `shared/tool-scope-support.ts:4-9` is `:4-11`. `:5` does not move.
- `server/drivers/grok-build/driver.ts:62-74` is `:72-84`.
- `server/drivers/own-mcp-session-budget.ts:41-59` is `:45-63`.
- `server/drivers/session-tool-budget.ts` (181 lines): `:24` is `:31`, and
  `:90-93` is `:104-109`. The file changed after line 75 (change 53), so
  `:66-110` (P763) is now `:80-141`. `:38-40` and `:70` are `:52-54` and
  `:84`.
- `server/mcp-trim.ts:173-174`, `:232-235` (P1302, at `eb9059671`) are
  `:176-177`, `:235-238`. `:3-6` does not move.
- `server/drivers/acp/hermes.ts:76-78` (P238, at `96ff84455`) is `:73`.
- `server/routes/bots-create.ts:179`, `server/drivers/agents-call.ts:820-824`,
  `server/tool-list-budget.ts:51-54`, `server/drivers/codex.ts` and
  `server/drivers/chat-mcp-tools.ts` do not move.


## Update to `551b3a887f` (v0.1.199 and after), batch 25

The research file has the changes in its section "Changes up to
`551b3a887f` (v0.1.199 and after)" (changes 56 and 57). Each line of the
reference below is at `551b3a887f`. Both changes are in v0.1.199. No
proposal of this file is now wrong.

### New facts for the proposals that exist

- **P244** (OAuth sign-in, a gap after step 16). Since v0.1.199 the Test
  of a URL server does not end a sign-in at the first 401
  (`6dc967dce3`, change 56). A refused Bearer gets one refresh through
  `tokenRefused`, at most once in 60 s, and one more probe with the
  renewed token. Only a renewed token that the server refuses again marks
  "needs sign-in" (`server/host/mcp-config.ts:289-297`,
  `server/mcp-oauth.ts:450-458`). The sign-in pull request follows the
  reference here: a Test is one more caller of the same refusal rule as a
  real call. P1780 is about what the Test then shows.
- **P245** (Stop cancels a sign-in). The problem is still in the
  reference. `stopCards` is now `server/index.ts:2011-2023`, and
  `isCardOwnerLive` is `server/host/mcp-sign-in-cards.ts:75-78`.
- **P232** (the store of tokens and server secrets). Since v0.1.199, on a
  packaged desktop, `GET /api/mcp/servers` needs the desktop capability
  from a loopback caller, because it gives "each server's URL and
  arguments as saved" with their keys (`server/request-auth.ts:711-714`;
  `016ad5873d`, change 57). The list itself still carries the literal
  keys. With P232 a secret field holds only a reference, so the list has
  no key to give. P1779 makes this a rule.
- **P1488** (one count of the servers of a turn). The throw of the chat
  driver is now `server/drivers/chat-mcp-tools.ts:576`. The problem is
  still in the reference.

### New proposals

- **P1779 (plan, step 16, with P232). The list of servers carries no secret
  value.** The list that Settings reads gives, for each field that can
  hold a key (an address, an argument, a header, an environment value),
  only a reference to the stored secret or a redacted form. The edit view
  reads one server, and only the owner can read it.
  - **Problem in the reference:** `GET /api/mcp/servers` gives the saved
    entries of all servers, with the keys in their addresses and arguments
    (`server/routes/mcp-servers.ts:81-83`). v0.1.199 closes the route only
    for a loopback caller with no session on a packaged desktop
    (`server/request-auth.ts:711-714`, `:805-807`). A paired session that
    may read the route, and a loopback caller on a headless server with
    `owner` trust, still get each key (derived from the code, not run). The route for one bot
    already gives names only, "built field by field, never spread"
    (`server/routes/mcp-servers.ts:17-26`). The release problem: "A secret
    or an access right in the wrong place" (changelog section 5, now in
    v0.1.199 too).
  - Why: better than the reference. The rule closes the leak for each
    caller, not for one kind of caller.
  - Options:
    - (a) This proposal: no secret value in the list, with P232.
    - (b) Follow the reference: the full list, and a guard on the route.
  - Source: `server/routes/mcp-servers.ts:17-26`, `:81-96`;
    `server/request-auth.ts:711-714`; `server/request-auth.e2e.test.ts:68-88`.
- **P1780 (plan, with P244). The Test tells why a sign-in was refused.** The
  result of a Test of a URL server names one of these: "signed in again",
  "the sign-in ended", "refused again soon after a renewal" or "the
  renewal failed for now". The window shows the same state as the list.
  - **Problem in the reference:** the Test gives only "auth required"
    after a refused Bearer. On `"again"` and `"unknown"` it changes nothing,
    so the sign-in stays "signed in" while the Test says that the server
    needs a sign-in (`server/host/mcp-config.ts:292-297`,
    `server/mcp-oauth.ts:452-457`; derived from the code, not run). The
    bot hears "Test: needs sign-in. Call mcp_server with action sign_in"
    (`server/routes/internal-mcp.ts:465`), so it can ask the person to
    sign in again when the sign-in still works. The release problem:
    "Sign-in to an engine …" (a brief refusal is not a sign-out, v0.1.177,
    v0.1.178).
  - Why: better than the reference. The person and the bot act on the
    real state of the sign-in.
  - Options:
    - (a) This proposal: a typed outcome in the Test result.
    - (b) Follow the reference: "auth required" only.
  - Source: `server/mcp-oauth.ts:46`, `:450-458`;
    `server/host/mcp-config.ts:289-297`; `server/routes/internal-mcp.ts:447-465`.

### Lines that moved

From `741b0e8684` to `551b3a887f`, for the cites of this file:

- `server/index.ts:2013-2025` (P245) is `:2011-2023`. `:7765` (the
  prepare of the turn) is `:7764`. `:6391` is `:6390`. `:9638` is
  `:9637`. `:7791-7792` is `:7764-7765`.
- `server/host/mcp-sign-in-cards.ts` and `server/mcp-oauth.ts` did not
  change in the range. The cites below were already old at `741b0e8684`.
- `server/host/mcp-sign-in-cards.ts:73-76` (P245) is `:75-78`.
- `server/drivers/chat-mcp-tools.ts:556` (P1488) is `:576`. The other cited
  lines of the file move by the table in the research file.
- `server/mcp-oauth.ts:416-426` is `:450-458`.
- `server/mcp-gate.ts` and `server/mcp-tool-menu.ts` changed
  (`37e62952ef`). Their lines move by the table in the research file.
- `server/config-backup.ts:13-16` (P232), `server/routes/bot-patch.ts`,
  `server/mcp-registry.ts` and `server/drivers/claude.ts` (the cited
  lines) do not move.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201), batch 26

The research file has the changes in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)" (changes 58 and 59). Each line of
the reference below is at `3597bf62b6`. Both changes are in v0.1.200 and
v0.1.201. No proposal of this file is now wrong.

### New facts for the proposals that exist

- **P230** (correct the references of D12). Still correct. The Composio
  limit is now `server/connector-proxy.ts:40`. Since v0.1.200 the Composio
  bridge cancels each answer body after use, also a refused one
  (`server/connector-proxy.ts:144-151`; `0db1c787b2`, change 58). The
  client of URL servers already did this (`server/mcp-http.ts:205-213`,
  `:325-327`). P1839 makes it one rule for us.
- **P232** (the store of tokens and server secrets). Each save of
  `config.json` writes a dated copy of the old file first, and keeps 10
  (`server/config.ts:953`, `server/config-backup.ts:16`, `:141-153`). So
  a key that the person removes from a server stays in clear text in up
  to 10 copies. With P232 the settings file holds only references, so a
  copy holds no key. This is one more reason for P232.
- **P757** (the line rule of stdio JSON-RPC). The reference now decodes
  with `TextDecoder`, because `node:string_decoder` aborted the process on
  Node 24.22 (`server/stdio-lines.ts:3-4`, `:8`; `b0b1bb2148`). Our reader
  reads bytes and splits on `\n` before it decodes, so a broken UTF-8
  sequence must give an error frame, never a crash. Add a test with a
  sequence cut between two reads.
- **P757, from the catch-up.** The shared reader of the reference has no
  frame limit. It adds each chunk to the text after the last `\n`
  (`server/stdio-lines.ts:9`, `:13-21`). The gate reads the person's
  server with it (`server/mcp-gate.ts:416`). So a server that writes a
  long output with no `\n` grows the memory of its gate with no limit
  (derived, not run). The chat client of the reference has a limit: 2 MiB,
  or 32 MiB for a computer-use server
  (`server/drivers/chat-mcp-tools.ts:155`, `:206`).
  - Option, a judgment call: our line reader takes a frame limit, and a
    frame over it is a typed refusal that stops that server only. The
    gate and the client then use one limit. No release problem names
    this.
- **P243** (only the person widens the grants of a bot). From the
  catch-up. Since v0.1.201 the owner's paired phone may set `mcpServers`
  through the companion of the desktop app (`server/request-auth.ts:678-684`,
  `server/routes/bot-patch.ts:131-136`; `372ee8c9fb`). It may not set
  `toolScope` (test `server/routes/bot-patch.test.ts:954`). The phone
  path is chosen by a header that only narrows loopback owner trust
  (`server/routes/bot-patch.ts:131`, `:135`;
  `server/request-auth.ts:92-94`). A loopback owner with no such header
  can still widen the list. So the gap of P243 does not change. The guard
  of a loosening is still only for a loopback request with no `Origin`
  header while a bot is busy, and never in the desktop app
  (`server/routes/bot-patch.ts:742-750`).
- **P762** (a call from a page uses the approval rule of a turn). From the
  catch-up. Since v0.1.201 a bot can import a skill that a person's remote
  server serves (`abb4627265`, research change 60). That import waits for
  a card at each level, Full access included, because "the server wrote
  it, and nothing else vouches for it" (`server/direct-apply.ts:30-34`).
  The page call still trusts the server's own `readOnlyHint`
  (`server/connector-gate.ts:310-315`). So the reference itself now has
  two rules for text that a server wrote. This supports the problem line
  of P762.

### New proposals

- **P1838 (plan, step 16, the URL client pull request). Proxy settings are
  read one time, with a typed refusal.** The core reads `HTTP_PROXY`,
  `HTTPS_PROXY` and `NO_PROXY` one time, before it starts a server. A value
  that it cannot use gives a typed refusal that names the variable and
  never shows the password. A URL server that does not need that proxy
  still connects. The user name and the password are decoded with one rule
  for each escape, and the rule is in the doc comment of the config type.
  - **Problem in the reference:** from v0.1.101 (`ddab4356bb`) to v0.1.200
    a `%` that starts no escape in the proxy password threw `URIError`
    while the remote proxy child loaded (`server/mcp-remote-proxy.ts:170`).
    The child exited. Because the descriptor copies `HTTP_PROXY` for each
    URL server (`server/mcp-gate-config.ts:113`, `:165`), each URL server
    behind the remote proxy failed, also an `https://` one (derived from
    the code, not run). The fix keeps a part as typed when it cannot be
    decoded (`server/mcp-http.ts:524`, `:535-537`). That rule is all or
    nothing for each part, so "a%z%20b" stays with "%20" (change 59).
    The same fault was in the mail sign-in (`server/sign-in-mail.ts:33`).
    The release problem: "One slow or stuck part blocks all the others"
    (changelog section 5). v0.1.184 fixed the same kind of fault: "One
    saved key with a stray character can no longer take a Cloud down".
  - Why: better than the reference. A bad setting is a refusal that the
    person can read, at one place, not a child process that exits at
    load.
  - Options:
    - (a) This proposal: one parse, a typed refusal, one decode rule.
    - (b) Follow the reference: parse in each child, keep a part as typed
      when it cannot be decoded.
  - Source: `server/mcp-http.ts:487-579`,
    `server/mcp-gate-config.ts:102-124`, `:165`,
    `server/mcp-remote-proxy.ts:170`, `server/mcp-http.test.ts:177-192`.
- **P1839 (plan, step 16, the URL client pull request). One bounded read for
  each HTTP client of MCP.** One function reads an answer body up to a
  limit. It releases the body on each path out: a status that is not OK,
  a declared length over the limit, a body that grows over the limit, a
  parse error and a good read. Each HTTP client of MCP (the URL client, a
  bridge of connected apps if we add one) uses it. A judgment call.
  - **Problem in the reference:** two clients in one product had two
    rules. The client of URL servers drained a refused body
    (`server/mcp-http.ts:205-213`, `:325-327`). The Composio bridge left
    the body of an HTTP error and of a declared oversize open until
    v0.1.200 (`0db1c787b2`, change 58; now
    `server/connector-proxy.ts:90-110`, `:144-151`). An open body can keep
    its socket until the abort of the request, 10 minutes for a call
    (`:42`, `:142`, derived from the code, not run). The nearest release
    problem is "One slow or stuck part blocks all the others" (changelog
    section 5).
  - Why: better than the reference. In Rust the body is dropped at the
    end of its scope, so one function with one owner of the body gives the
    rule to each client.
  - Options:
    - (a) This proposal: one function, used by each client, with a test
      for each path out.
    - (b) Follow the reference: each client has its own read.
  - Source: `server/connector-proxy.ts:90-110`, `:131-152`,
    `server/connector-response-lifetime.test.ts`,
    `server/mcp-http.ts:191-213`.

### Lines that moved

From `551b3a887f` to `3597bf62b6`:

- `server/connector-proxy.ts:39-40` is `:40`. P230 cites `:37` [`:38`]:
  the limit is now `:40`.
- `server/request-auth.ts:711-714` is `:775-778`. `:805-807` is
  `:875-877` (P1779).
- `server/index.ts:2011-2023` (`stopCards`) is `:2017-2029` (P245).
- `server/drivers/chat-mcp-tools.ts:576` is `:586` (P1488).
- Catch-up: `server/routes/bot-patch.ts:619-620`, `:636`, `:650-657`
  (P243, at `96ff84455`) are `:729`, `:742` and `:743-750`.
  `server/mcp-gate.ts:298`, `:363` (P757, at `e1cc6a290`) are `:409`,
  `:416`.
- `server/mcp-gate.ts`, `server/mcp-remote-proxy.ts`,
  `server/mcp-oauth.ts`, `server/routes/mcp-servers.ts` and
  `server/host/mcp-config.ts` did not change.
