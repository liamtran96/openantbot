# Plan: Bot box

The proposals from the research file
[`../research/features/bot-box.md`](../research/features/bot-box.md)
(batch 11, reference commit `42f86aefd`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** step 6 (P580), step 9 (P577, P578, P582) and decision D10
  (P576). P579 goes with the broker. P581 and P583 to P588 wait for a box,
  which has no step: P576 option b adds one after step 16.
- **State:** all open. Decide P576 first. It refines D10, and it tells if
  P581 and P583 to P588 have a step at all.
- **Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.** New
  proposals P1547 and P1548, new facts and the lines that moved are in the
  part "New proposals from the update to `26a102f16` (v0.1.195)" at the
  end. The lines of the parts at `eb9059671` are now at `26a102f16`.
- **Updated on 2026-12-07 to commit `68e42e6e61`, the tag v0.1.198
  (batch 23).** No new proposal. New facts for P70, P61, P508, P577, P504
  and P1548, and the lines that moved, are in the part "Update to
  `68e42e6e61` (v0.1.198), batch 23" at the end.
- **Updated on 2026-12-07 to commit `741b0e8684` (after v0.1.198, batch
  24).** One new proposal, P1697 (the main session gives its P-number). New
  facts for P868 (its predicted failure came), P582, P583, P584, P585,
  P1547 and P61, and the lines that moved, are in the part "Update to
  `741b0e8684` (after v0.1.198)" at the end.
- **Updated on 2026-12-09 to commit `551b3a887f` (v0.1.199 and after,
  batch 25).** One new proposal, P1778 (the main session gives its
  P-number). New facts for P576, P581, P869, P61 and P508, and the lines
  that moved, are in the part "Update to `551b3a887f` (v0.1.199 and
  after)" at the end.
- **Updated on 2026-12-11 to commit `3597bf62b6` (v0.1.200 and v0.1.201,
  batch 26).** Two new proposals, P1829 and P1830. New facts for P581, P869, P1778 and P61, and the lines
  that moved, are in the part "Update to `3597bf62b6` (v0.1.200 and
  v0.1.201)" at the end.
- **Updated on 2026-12-12 (the catch-up after batch 26).** No new
  proposal. New facts for P61, P508, P577 and P504 from the notes of the
  engines and store worktrees are in the same part, under "New facts from
  the catch-up after batch 26".
- **Updated on 2026-11-29 to reference commit `238f2c67e`** (the version
  commit of v0.1.187. When this update ran, it had no tag and no release,
  and the newest release was v0.1.186, tag `70eb44c1a`. It is now the tag
  of the release v0.1.187, changed after v0.1.187). The reference added a part of P579: a
  `CONNECT` of the box gate ends after 20 s, and a name lookup has limits
  on a Cloud host. It removed `/opt` and `/var/lib` from the box, which is
  a part of the problem of P588. It repaired no other "Problem in the
  reference" of this file. New proposals: P866 to P869, at the end of this
  file. A line number at `238f2c67e` says so. The other line numbers are
  at `42f86aefd`.
- **Updated on 2026-11-30 to reference commit `fa1a92378`** (the upstream
  main, 112 commits after the tag v0.1.187, `238f2c67e`; v0.1.188 has no
  tag and no release). The reference fixed the x32 part of P587. It
  also kept a broker grant inside the path of its upstream, and gave the
  filter file `0600` in all cases. New proposals: P977 and P978, at the end
  of this file. A line number at `fa1a92378` says so. `fa1a92378` is now
  in the tag v0.1.190.
- **Updated on 2026-12-02 to reference commit `54a74441f`** (2026-12-01,
  the tag v0.1.190). The box did not change: the net diff of
  `server/bot-box/` is two names in a test. The browser gate of a
  self-hosted server no longer opens the server's own ports through an
  allow entry. New proposals: P1181 and P1193, at the
  end of this file. A line number at `54a74441f` says so.
- **Updated on 2026-12-03 to reference commit `eb9059671`** (2026-12-03,
  the tag v0.1.193). The self-hosted server image tries the box by
  default, and `OMB_BOT_BOX=required` refuses each bot spawn when the box
  cannot start or a check that must pass fails. That is a part of P581.
  The server's own Codex and background Claude reads leave out a planted
  config on a self-hosted box. New proposals: P1256 to P1258, at the end of
  this file. A line number at `eb9059671` says so.
- **The main finding:** the box is a sandbox for each engine process:
  `bwrap` with its own mounts, a seccomp filter, no network of its own, an
  egress gate for the public internet and a credential broker that keeps
  the keys out of the box. The reference runs the box only on a Linux Cloud
  server, never on the desktop (`server/bot-box/detect.ts:63-73`). On the
  desktop every engine gets the raw keys and the raw MCP headers
  (`server/bot-box/box.ts:194-196`, `server/bot-box/broker-mcp.ts:40`).
  When the box cannot start, turns run without it
  (`server/bot-box/box.ts:329-330`).

## Proposals

- **P576 (decision, refines D10, decide first). What our desktop does about
  the box.** The reference has no box on macOS, on Windows or on a Linux
  desktop (`server/bot-box/detect.ts:66-67`). There every engine gets the
  raw keys and MCP headers (`server/bot-box/box.ts:194-196`,
  `server/bot-box/broker-mcp.ts:40`).
  - Options:
    - a. Follow the reference: no sandbox on the desktop. `bot-engine` has
      one process runner that takes a sandbox request as data. Now it has
      one kind, "no sandbox", so a Linux box can come later with no change
      to the drivers. The desktop gets the allow list of environment
      variables (P61) and an own home for each engine (P103) instead.
    - b. Option a, and a Linux box later, in its own step after step 16.
      The box is off by default on the desktop.
  - Kind: follows the reference. The research recommends a.
- **P577 (plan, step 9, with P61). The needs of a driver for its process are
  a typed capability, and a spawn requires an engine identity.** The
  capability names the sign-in files, the extra read-only and writable
  paths, the relay, and whether the process is shared.
  - **Problem in the reference:** a driver-name string chooses the sign-in
    files of a process. A spawn with no `engine` silently keeps no sign-in,
    so its bot loses its login (`server/bot-box/sign-in-masks.ts:4`, `:37`,
    `server/engine-homes/layout.ts:57-68`). The only guard is a text scan
    of ten driver source files (`server/bot-box/sign-in-masks.test.ts:193-212`).
    The release problem: "A secret or an access right in the wrong place"
    (v0.1.181, "each bot reaches only its own AI account's sign-in").
- **P578 (plan, step 9 and later). A grant ends with its owner.** A process
  grant is a value that revokes itself when it is dropped. So every end path
  revokes it: a failed spawn, an error with no process id, and the exit. A
  conversation grant ends when the turn ends, when the conversation is
  deleted, and when its headers change.
  - **Problem in the reference:** the token stays valid when `spawn` throws
    or reports an error with no process id (`server/procs.ts:441-454`).
    After a header change, the MCP token of the old secret stays valid, and
    each turn extends it (`server/bot-box/broker-mcp.ts:42`, `:57-60`).
    `revokeThread` has one production caller, the settings check
    (`server/bot-box/broker-probe.ts:44`), but `server/bot-box/broker.ts:5`
    says that tokens die when the turn ends. The release problem: "A secret
    or an access right in the wrong place" (v0.1.92, v0.1.101, v0.1.181).
    No release note names these cases.
- **P579 (plan, with the broker). Every connection of a gate or of the
  broker has time limits:** connect, first byte and idle, each a named
  constant, and a DNS look-up with a limit.
  - **Problem in the reference:** the broker has no time limit on the
    upstream (`server/bot-box/broker.ts:196`). The egress gate has none on
    DNS, on the connect or on a tunnel (`server/bot-box/egress-gate.ts:63-69`,
    `:108`). A stuck MCP server holds the turn until the engine stops. The
    release problem: "One slow or stuck part blocks all the others"
    (v0.1.114, v0.1.153, v0.1.177).
- **P580 (plan, step 6, with P480). A header value is a type, and a saved
  key must pass it when it is saved and when it is read.** Then the send
  path cannot fail on a bad byte.
  - **Problem in the reference:** one saved key with a control character
    made the broker throw. The server stopped, and the check at start sent
    the same request again: "a crash loop" (commit `88a285945`,
    `server/bot-box/broker-headers.ts:1-6`). The fix trims the key and
    fails one request (`server/bot-box/broker.ts:173-181`). But a stored
    MCP header that cannot be sent still loads
    (`server/bot-box/broker-headers.test.ts:46-55`). The release problem:
    "One slow or stuck part blocks all the others" (v0.1.184, "One saved
    key with a stray character can no longer take a Cloud down.",
    `announcements/releases.json:27`).
- **P581 (plan, with P576 b). A box that is wanted but off is a typed
  refusal and a visible state.** The runtime refuses a turn when the
  settings ask for a box and the box cannot start, or when a required check
  fails. The window shows the state, its reason and the result of the check.
  - Judgment call: no release of section 5 names this. The reference fails
    open (`server/bot-box/detect.ts:1-4`, `:70-71`,
    `server/bot-box/box.ts:329-330`). The result of the self-check goes
    only to the log (`server/bot-box/boot.ts:41-44`), and the person sees
    nothing. The first release note of the box said that bots "can't see
    ... any keys" (GitHub release v0.1.122, line 22). That was not true for
    sign-ins until v0.1.181.
- **P582 (plan, step 9). Settings checks, model lists and the self-check
  start their process through the same path as a turn.**
  - Judgment call, with release evidence. Many fixes of the box were "it
    works outside the box and fails inside", while Settings said Ready or
    connected:
    - Engines not found in the box, exit 127 (v0.1.126, commit `0011279cb`).
    - An MCP 404 (v0.1.132, commit `1fee5d86b`).
    - The permission socket (v0.1.135, commit `8537559a9`).
    - Uploads (v0.1.141, commit `352313dff`).
    - A shared process (v0.1.147, commit `90102ee90`).
  - This pattern is not a theme of section 5. The author can add it.
- **P583 (later, with the box). The self-check has one total deadline,
  writes each result when it ends, runs the network checks in parallel,
  cleans up with a guard, and runs in CI with every mutation.**
  - Judgment call. The steps run one after the other and can take about
    90 s. The limit is 60 s, and when it ends, all results are lost
    (`server/bot-box/box-probe.ts:161-191`, `server/bot-box/self-check.ts:156`,
    `:171`). An early throw leaves the canary process and its files
    (`server/bot-box/self-check.ts:95-169`). The test leaves out
    `bind-otherws`, its `share-net` row cannot pass, and CI skips it
    (`server/bot-box/self-check.linux.test.ts:35-50`,
    `.github/workflows/ci.yml:211-218`).
- **P584 (later, with the box). One helper process for each box, and a
  bridge that does not come up refuses the turn.**
  - Judgment call. For each box the reference starts three `socat`
    processes and one more for each connection, or one Node process
    (`server/bot-box/bridge.ts:22-30`). When the first bridge does not
    answer, the engine starts anyway (`server/bot-box/bridge.ts:26`). The
    count of helper processes goes to P70.
- **P585 (later, with the box). The egress gate knows which box asks, and
  logs each refusal with the bot.** An optional list of hosts and ports for
  each bot comes later.
  - Judgment call. One socket serves all boxes, and the gate only counts a
    refusal (`server/bot-box/box.ts:287-292`,
    `server/bot-box/egress-gate.ts:59-62`). Any public host on any port
    passes (`server/bot-box/egress-gate.ts:28-34`), so a raw key in a box
    can go to any public host.
- **P586 (later, with the box). A socket is made in a private folder before
  it is bound, not changed with `chmod` after `listen`.** The relay gives a
  secret value to the waiting connection, so another process in the box
  cannot take the callback.
  - Judgment call. For a short time the permission socket has its default
    mode (`server/drivers/claude.ts:441-446`). (Not true since v0.1.195:
    the permission socket is deleted, see "New facts at `26a102f16`". The
    relay part below stays true at `68e42e6e61`.) The fallback in `/tmp` is the
    worst case. Any process in the box can take a relay connection and get
    the OAuth code (`server/bot-box/relay.ts:24-29`, `:46`).
- **P587 (later, with the box). The filter checks the x32 bit, has a table
  for aarch64, and comes from a maintained crate,** with a simulator test
  as `server/bot-box/seccomp.ts:64-74` has. Check the license of the crate
  first (`AGENTS.md`).
  - Judgment call. The filter does not check the x32 bit
    (`server/bot-box/seccomp.ts:33-42`), and it is off on arm64 (`:59-61`).
- **P588 (later, with the box). The plan has `--clearenv` with explicit
  variables, a short list of `/etc` files, and a property test.** The
  property: no path of the data folder is visible unless a line grants it.
  - Judgment call. The reference keeps the environment out of the plan
    (`server/bot-box/box.ts:160-162`, `:183`) and binds all of `/etc`
    (`server/bot-box/plan.ts:234`). It tests the plan with examples
    (`server/bot-box/plan.test.ts:46-66`), and `visibleInBox` is the model
    (`server/bot-box/plan.ts:421-432`).

## New facts for open proposals

- **P61 and P508 (step 9, the allow list of environment variables,
  `changelog.md` section 7).**
  - The reference has an allow list, but only at the box boundary, as the
    "second gate" (`server/bot-box/env.ts:1-3`). On the desktop only the
    strip of each driver applies (`server/drivers/acp/core.ts:332-345`).
  - 35 prefixes let unknown names through, for example `GOOGLE_*` or
    `CLAUDE_*` (`server/bot-box/env.ts:46-51`). The never list had to add
    the CLI session token, which one prefix let through
    (`server/bot-box/env.ts:53-55`).
  - The `OMB_` part costs upkeep: 61 commits in 16 days changed
    `server/bot-box/env.ts` or its test, and 14 of them changed `env.ts`.
    The test keeps about 306 server-only names
    (`server/bot-box/env.test.ts:9-66`; about 308 at `54a74441f`). A decision next to each variable
    costs less.
  - `allow` lifts the deny set too (`server/bot-box/env.ts:68`). Codex
    allows all names of the person's MCP servers for the whole engine
    process (`server/drivers/codex-mcp-mount.ts:44-53`). The tool-cache step
    puts back names that the list removed (`server/bot-box/tool-caches.ts:123`).
    `ALL_PROXY` passes, and the box does not overwrite it
    (`server/bot-box/env.ts:10`, `server/bot-box/box.ts:31`).
  - The box compares names with case, and the strip of the drivers compares
    them without case (`server/bot-box/env.ts:67-71`,
    `server/credential-env.ts:49-54`). Proposal: one function for both,
    with case on Linux and macOS and without case on Windows.
- **The row "The person's own engine config reaches the bots" of
  `changelog.md` section 7 (step 9: each driver states the instruction
  files of the person that it blocks, and a test checks the list). It goes
  with P61 and P504.**
  - Four drivers block the files in four ways: a settings field for Claude
    (`server/drivers/claude.ts:1064`), an environment flag for OpenCode
    (`server/drivers/acp/opencode-go.ts:715-718`), a home swap for Codex
    (`server/drivers/codex-shared-home.ts:24`) and a folder swap for Pi
    (`server/drivers/pi-agent-dir.ts:1-6`). No shared test checks them.
  - Codex keeps the person's own home in five cases: a Team Cloud, a home
    in the data folder, no `auth.json`, a login in the keyring, or a failed
    link (`server/drivers/codex-shared-home.ts:144-154`; at `54a74441f` the
    first four are at `:152`, and a failed link or home is at `:155-163`).
  - The path `~/.claude/rules/**` stayed open for six weeks after v0.1.104,
    until v0.1.177 (commit `73f90abe8`).
  - The OpenCode leak came from an engine update: OpenCode 2.3.1 started to
    read `CLAUDE.md` again (commit `c29e9bf51`, v0.1.170).
  - One escape switch stays: `OMB_CLAUDE_INHERIT_USER_CONFIG`
    (`server/drivers/claude.ts:138-142`). The reference removed the Codex
    switch because "hidden env flags count as settings" (commit `17a3f5af3`).
  - The box masks sign-in files, not instruction files. The person's
    `~/.codex/config.toml` stays read-write in the box of a Codex bot
    (`server/engine-homes/layout.ts:57-68`,
    `server/bot-box/sign-in-masks.test.ts:87`).
- **P103 and P504 (step 9, the engine home).**
  - On a My Cloud every box had the HOME of the server. So from v0.1.122 to
    v0.1.180 every bot could read the sign-in of every engine (commit
    `b5a333128`, v0.1.181). The fix masks files
    (`server/bot-box/sign-in-masks.ts:29-70`), and the masks are fixed when
    a box starts (`docs/bot-box.md:188-190`).
  - The writable HOME caused the reverse problem: a bot writes HOME and the
    server reads it. v0.1.152 fixed it in three places
    (`server/bot-box/program-trust.ts`, `server/engine-install.ts:144-162`,
    `server/lent-clone.ts:30`). An own home for each engine from the start
    prevents both problems.
  - On a Team Cloud the "shared sign-in" list also has `config.toml`,
    `settings.json` and a `.env`, bound read-write into each audience home
    (`server/engine-homes/layout.ts:59-66`,
    `server/engine-homes/box.linux.test.ts:62-66`). P504 must list only
    credential files.
- **P70 (steps 9 and 11, one gate for memory and processes,
  `changelog.md` section 7).**
  - The box sets no limit (`server/bot-box/plan.ts:379-388`). The reference
    probes the kernel limits for each bot and does not use them
    (`server/bot-memory-cap.ts:9-11`, `:85-96`).
  - The reference has ten separate limits (research section 3.13), four
    estimates of one engine that do not agree, and four readers of the
    memory facts.
  - The box adds helper processes for each spawn
    (`server/bot-box/bridge.ts:22-30`), and the idle policy does not count
    them (`server/drivers/session-idle.ts:110-120`).
  - Proposal: one read of the limits (CPU count, memory limit, process
    limit), given to every gate and to the report. This removes the drift.
- **P41 and P68 (step 9, Windows).** The box does nothing on Windows or
  macOS (`server/bot-box/detect.ts:67`), and its tests skip there. No
  Windows problem of section 5 changes.
- **P95 (the threat model before step 9).** The layer table of the
  reference (`docs/bot-box.md:235-244`) is a good form: each layer, what it
  stops and what it does not stop.
- **P472 to P474 (step 16, the git broker).** The GitHub grant is in the
  same process token as the provider keys (`server/bot-box/box.ts:206`).
  Git uses the header form of the broker, so the token is not in the files
  of git (`server/github/git-env.ts:28-40`).

## Update to `238f2c67e` (v0.1.187)

The research file has the changes in its section "Changes up to
`238f2c67e` (v0.1.187)". Each line number in this part is at `238f2c67e`.
P866 and P867 are the most important.

### Proposals

- **P866 (P576 b in "Gaps that have no step" of `docs/plan/README.md`, with the box; refines P588). The box binds a
  fixed list of system paths that a test checks, and no whole folder that
  other services of the host use.** The list names each path and why the
  engine needs it. The test fails when a path is added without a reason.
  Then the box does not show the files of other services on a
  self-hosted host.
  - **Problem in the reference:** from v0.1.122 to v0.1.186 every box
    bound all of `/opt` and all of `/var/lib`, read-only. Both lines came
    with the first commit of the box, `73d1a4383` (first tag v0.1.122). The
    commit text of `7af1a66f3` says that on a self-hosted host `/opt`
    holds the app folders and `.env` files of other services, and that a
    real box listed 35 app folders under `/opt` and had `/var/lib`. A
    boxed bot "could read whatever its user could". The test now checks that
    `/opt/other-service/.env` and `/var/lib/docker/volumes/one/_data` are
    not visible (`server/bot-box/plan.test.ts:68-76`). The fix lists two
    browser folders (`server/bot-box/plan.ts:211-215`, `:242`). `/etc`
    stays whole (`plan.ts:241`). The release problem: "A secret or an
    access right in the wrong place". v0.1.187 has no release note yet, so
    no release names it.
  - Our design: a const list of mounts in the plan function of
    `bot-engine`, each with a doc comment of its reason. The property test
    of P588 also checks that no path outside the list and outside the
    granted folders is visible.
- **P867 (P579 in "Gaps that have no step" of `docs/plan/README.md`, with the broker; a gate of the desktop browser has
  no step yet). Every name lookup of a gate has a time limit on every host,
  and it does not run on the blocking thread pool.** One resolver for the
  process asks the name servers directly, with a limit for each family, a
  short cache and a stale answer while the name servers are silent. The
  hosts file is read only after "no such record".
  - **Problem in the reference:** the reference states that `dns.lookup`
    runs on the four-thread pool that file writes share, so a slow name
    server holds every thread and the event log backs up behind it
    (`server/browser/egress/names.ts:1-4`). The fix applies only when a
    Cloud variable is set (`server/browser/egress/gate.ts:84`,
    `server/cloud-home.ts:56-58`). A self-hosted Linux server with
    `OMB_BOT_BOX=1`, and the browser gate of the desktop, keep `dns.lookup`
    with no limit. The plain HTTP path and an idle tunnel of the box gate
    have no limit (`server/bot-box/egress-gate.ts:93-101`, `:120-126`).
    The release problem: "One slow or stuck part blocks the others"
    (v0.1.114, v0.1.153, v0.1.177).
  - The reference keeps the system lookup on the person's computer on
    purpose: it follows a VPN's name servers, split DNS and the hosts file
    (`server/browser/egress/gate.ts:82-83`). So on the desktop the option
    is a time limit around the system lookup, on its own small pool, not a
    direct resolver. The author decides between the two for the desktop.
  - Our design: in Rust, `tokio::net::lookup_host` also calls
    `getaddrinfo` on the blocking pool of `tokio`. So the gate uses an
    async resolver (`hickory-resolver`, as `docs/comparison.md:169` maps
    it) with `tokio::time::timeout` for each family, and a named constant
    for each limit. Check the license of the crate first (`AGENTS.md`).
    The cache is one value for the process, given to each gate by
    `bot-cli`.
- **P868 (step 9, refines P577). The need of an engine for a proxy switch
  is a capability flag of its driver, not a check of its name.** For
  example, a flag that says the engine ignores `HTTPS_PROXY` unless a
  runtime switch is set. The process runner then sets the switch.
  - **Problem in the reference:** the box sets `NODE_USE_ENV_PROXY=1` only
    when the `engine` string is `commandCodeAgent`
    (`server/bot-box/box.ts:172`, test
    `server/bot-box/box.test.ts:69-76`). Before `e2b5e5f9e`, the `fetch` of
    that engine did not use the egress proxy in an isolated box. A new
    engine with the same need fails in the box until someone adds its name.
    This is the pattern of P582: it works outside the box and fails inside.
    No release names it. `AGENTS.md` forbids a gate by a driver's name.
- **P869 (P576 in "Gaps that have no step" of `docs/plan/README.md`, with the box). A helper that a boxed engine needs, but
  that must reach a target the box cannot reach, is a host service behind
  the harness gate. It starts through the same process runner, with the
  allow list of environment variables.**
  - **Problem in the reference:** with the box on, a bot whose computer is
    a VPS could never use it. Its stdio proxy dials the VPS with SSH, and
    in the box there are no routes. Every turn answered "Connection closed"
    (commit text of `197d6e589`). The fix runs the proxy on the host with
    `spawn` and `env: { ...process.env, ... }`
    (`server/vps-computer-rpc.ts:170-173`), not through `spawnCli`. So the
    helper has the full environment of the server, and none of the allow
    list of the box. Four more commits on the same day fixed its queue,
    cancel and time limits (`c0e06e60e`, `31997e2e8`, `535c41dab`,
    `aa87f1018`), and `d781994b3` added a check that the turn mounted it
    (`server/index.ts:12930`). This is a judgment call with the evidence of
    P582: the feature worked outside the box and failed inside. No
    release names it.
  - Our design: the host service is a type in `bot-engine` with one queue
    for each bot and named limits for start (30 s in the reference,
    `server/vps-computer-rpc.ts:18`), idle (10 minutes, `:16`) and one
    call (545 s, `:97`). The route checks the turn, as
    `server/index.ts:12930` does.

### New facts for open proposals

- **P579.** At `238f2c67e` the box gate tries each checked address of a
  `CONNECT` in turn and answers 502 after 20 s
  (`server/bot-box/egress-gate.ts:23`, `:112-119`). The broker upstream
  still has no time limit (`server/bot-box/broker.ts`, not changed since
  `42f86aefd`). P867 is the DNS part.
- **P581.** With the box on, a turn on a Local VM first makes the
  container ready and can wait up to 90 s for its desktop
  (`server/index.ts:7897`, `server/local-vm-availability.ts:3`,
  `:16-24`). Only then does the mount throw 409 `bot_box`
  (`server/local-vm-box.ts:21-28`, `server/index.ts:8018`). A typed
  refusal at the start of the turn would give the same answer before this
  work. We have no Local VM (P308), so this is a fact for later.
- **P582.** One more case of "it works outside the box and fails inside":
  the VPS computer, fixed in `197d6e589` (P869).
- **P585.** At `238f2c67e` one cache of names serves all gates and all bots
  of the process (`server/browser/egress/names.ts:134-135`). A refusal is
  still only counted (`server/bot-box/egress-gate.ts:63-66`).
- **P588.** The box no longer binds `/opt` and `/var/lib`
  (`server/bot-box/plan.ts:211-215`, `:242`). `/etc` is still bound whole
  (`plan.ts:241`). P866 is the general rule.

## Update to `fa1a92378` (after v0.1.187)

The research file has the changes in its section "Changes up to
`fa1a92378` (after v0.1.187)". Each line number in this part is at
`fa1a92378` (2026-11-30, the upstream main, 112 commits after the tag
v0.1.187). v0.1.188 has no tag and no release, so no release note names
these fixes yet. These commits are now in the tag v0.1.190. Three commits change the box: `57837c9aa` (the path of a
broker grant), `a1b649aea` (the x32 numbers in the filter) and `ae8c7cbde`
(the mode of the filter file). The reference fixed the x32 part of P587.
The main session gives the P-numbers of P977 and P978.

### Proposals

- **P977 (the box step of P576 b in "Gaps that have no step" of
  `docs/plan/README.md`, with the broker of P579). The upstream of a grant is a typed prefix, and the broker
  joins the client path segment by segment.** The broker refuses a `.` or
  `..` segment, raw or in a `%2e` form, and a `%2f` in a segment, before it
  makes the URL. It does not resolve such a path and check it after. Each
  default grant names the path prefix of its API, not only a host.
  - **Problem in the reference:** until `57837c9aa`, a client path with
    `..` or `%2e%2e` left the path of the grant. A grant to
    `https://api.example/v1` reached `https://api.example/organization/admins`
    with the real key (commit text of `57837c9aa`). The fix resolves the
    path and then checks the prefix (`server/bot-box/broker.ts:119-125`).
    But the default grants of `anthropic`, `anthropic-token`, `gemini` and
    `google` name only a host, so they still reach each path of that host
    with the real key (`server/bot-box/broker-env.ts:23-27`, test
    `server/bot-box/broker.test.ts:169-170`). A refused path is also not
    in the count of refusals (`server/bot-box/broker.ts:165`, `:178-179`).
    The release problem: "A secret or an access right in the wrong place"
    (v0.1.92, v0.1.101, v0.1.181). No release names this case yet. The
    part "each default grant names its API prefix" is a judgment call:
    no release names a key that reached another API path of its host.
  - The GitHub grant answers by itself with `serve` and does not use
    `upstreamUrl` (`server/bot-box/broker.ts:174-177`). Its own checks are
    in `server/bot-box/broker-github.ts`, which this update did not read.
  - Options:
    - a. Follow the reference: resolve the path, then refuse a path that
      leaves the prefix. Grants with only a host stay.
    - b. Option a, and refuse each dot segment before the URL is made, and
      give each default grant its API prefix.
  - Our design for b: a `GrantUpstream` type in `bot-engine` with the
    scheme, the host and the prefix as a list of segments. A constructor
    returns a typed error for a bad segment. A refused path is a typed
    refusal that the broker counts and logs. The `url` crate follows the
    WHATWG URL standard as the Node parser does, so a set of the path can
    resolve dot segments in the same way. That is not verified here.
- **P978 (the box step of P576 b, refines P587 and P586). The filter reaches
  each box from memory, not from a file that the server opens again for
  each spawn.** The server builds the filter bytes one time at start and
  writes them into a new pipe for each spawn. Then `bwrap` reads that
  descriptor. No file on disk holds the filter.
  - **Problem in the reference:** until `ae8c7cbde`, an old `seccomp.bpf`
    kept its looser mode, because `writeFileSync` sets the mode only when
    it makes the file (commit text of `ae8c7cbde`). The fix writes a new
    file with mode `0600` and renames it (`server/bot-box/box.ts:239`,
    `server/atomic.ts:57-67`). But each boxed spawn still opens the path
    again with no check of the content (`server/bot-box/box.ts:184`). The
    commit text says that "a writer to the data folder could substitute a
    filter that allows everything". So a process that can write
    `<data folder>/box` after the start changes the filter of each later
    box. This is a judgment call. No release names it, and the box folder
    has mode `0700` (`server/bot-box/box.ts:293`).
  - Our design: the program is small. With 34 calls it has 42
    instructions of 8 bytes (`server/bot-box/seccomp.ts:33-53`), so one
    write to a pipe holds it. Rust has `std::io::pipe` in the standard
    library (check the Rust version of the workspace first). The spawn
    passes the read end as the filter descriptor and closes the write end.
    A test reads the descriptor of a fake spawn and compares the bytes, as
    `server/bot-box/box.test.ts:115` does.

### New facts for open proposals

- **P587.** At `fa1a92378` the filter stops each call number at or above
  the x32 bit `0x40000000` with `KILL_PROCESS`, before the deny list
  (`server/bot-box/seccomp.ts:11-12`, `:41-51`, test
  `server/bot-box/seccomp.test.ts:17-26`). This is the x32 part of P587.
  Still open:
  - There is no table for aarch64. The filter is on only on Linux x86-64
    (`server/bot-box/seccomp.ts:67-70`).
  - The jump of the x32 guard is the number of denied calls plus 2, in one
    byte (`server/bot-box/seccomp.ts:51`, `:60`). More than 253 calls
    overflow, and nothing checks it. Our builder returns a typed error for
    a jump that does not fit.
  - The commit text says that libseccomp stops the same x32 range. A
    maintained crate can give this. Check its license first (`AGENTS.md`).
- **P586.** `ae8c7cbde` is the same pattern as P586: the mode goes on a
  new file before the rename, never on an old file after it
  (`server/atomic.ts:61-62`). P978 removes the file of the filter.
- **P583.** The self-check still tests one denied call, `add_key`. It tests
  no x32 number and does not read the mode of the filter file
  (`server/bot-box/box-probe.ts`, no commit from `42f86aefd` to
  `fa1a92378`). Our
  self-check runs one x32 call in a real box.
- **P585.** A path that leaves its grant gets 502 `bad_upstream`, and the
  broker does not count it (`server/bot-box/broker.ts:165`, `:178-179`).
  The log of refusals of P585 also lists these.
- **P578.** No change. `57837c9aa` limits where a grant goes, not how long
  it lives. `revokeThread` did not change (`server/bot-box/broker.ts:243-246`).

## Update to `54a74441f` (v0.1.190)

The research file has the changes in its section "Changes up to
`54a74441f` (v0.1.190)". Each line number in this part is at `54a74441f`
(2026-12-01, the tag v0.1.190). `fa1a92378` and the commits after it are
first in that tag, because v0.1.188 and v0.1.189 have no tag. The box did
not change: the net diff of `server/bot-box/` is two names in
`server/bot-box/env.test.ts`. No older proposal of this file became wrong
or not needed. The main session gives the P-numbers
for the labels P1181 and P1193.

### Proposals

- **P1181 (with P867: a gate of the desktop browser has no step yet; with
  the box of P576 b). Each egress gate refuses the server's own listeners
  by address and port, before any allow entry, and an allow entry cannot
  name them.** `bot-cli` gives each gate the set of socket addresses that
  the server listens on. The gate refuses a connection to one of them as
  "own" before it reads the allow list. A port of another address is not
  refused for that reason.
  - Kind: better than the reference.
  - **Problem in the reference:** on a self-hosted server, an allow entry
    of the owner that covered a private range opened the server's own
    ports to a bot's browser. The commit text of `f2aae4a25` gives a Docker
    network such as `172.18.0.0/16`, which holds the address of the host,
    so the bot's browser reached the API of the server. The fix is in
    v0.1.190 (`server/browser/egress/policy.ts:145-148`; test
    `server/browser/egress/policy.test.ts:169-174`). But `ownPort(port)`
    checks only the port number (`policy.ts:110-111`, `:146`). So the gate
    refuses a service of another private host when its port number is one
    that the server uses. A server
    port that is published under another host port number is not caught.
    That second point is an inference, and no test covers it. The release
    problem: "A secret or an access right in the wrong place"
    (`changelog.md` section 5; v0.1.113 "Web pages no longer get owner
    access", v0.1.181). This update did not read the release note of
    v0.1.190.
  - The box gate uses the rules of `host: "cloud"` (research section 3.5),
    so this fix does not change the box.
  - Our design: a type `OwnListeners` (a set of `SocketAddr`, with each
    address of a listener on `0.0.0.0` or `::` expanded to the addresses of
    the host). The gate checks it first. Our gate also keeps the rule that
    a request from a bot's process carries no owner credential, so a
    reached port still refuses it.
- **P1193 (step 9, with P103 and P504). A turn that cannot isolate the
  home of its engine is a typed state on the turn, and the window shows
  it.** The driver returns where the home of the turn is: isolated, the
  person's by design, or the person's because the isolation failed. The
  runtime writes it on the turn row with its event. The window shows a
  notice for the third case.
  - Kind: better than the reference. This is a judgment call.
  - **Problem in the reference:** when the link of the login fails (for
    example a Windows file link refused without Developer Mode), a Codex
    turn on the person's sign-in runs in the person's own Codex home, and
    its chats reach the person's Codex history. Only a log line says so
    (`server/drivers/codex-shared-home.ts:141-143`, `:155-163`). `9a8edf9b2`
    also said it in the chat, and `19250eabb` removed that notice in the
    same range. The near theme of `changelog.md` section 5 is "The person's
    own engine config reaches the bots" (v0.1.104, v0.1.170, v0.1.175
    "Codex bots no longer load your own `AGENTS.md`."). It is a judgment
    call because this update did not verify that Codex reads the person's
    `AGENTS.md` in that home. What is verified is that the chats reach the
    person's history.
  - Follow the reference: never copy a login file that its owner rotates
    by a rename. Link it, or do not use it. The comment says: "Codex saves
    a login by renaming a new file over it, so the copies would split
    refresh tokens" (`:156-157`).

### New facts for open proposals

- **P61 and P508.** The test of the environment has about 308
  server-only names. Two new names came by hand in the range
  (`server/bot-box/env.test.ts:14`, `:17`). The box passes names from an
  allow list, so the new names never reached a box.
- **P61.** On a Cloud home, the server child now gets
  `OMB_SERVER_COMPILE_CACHE`, not `NODE_COMPILE_CACHE`, so that child Node
  processes "never inherit it" (`server/cloud-home-start.ts:272-275`). The
  reference keeps a value for the server only out of the inherited
  environment by a new name. In our design a child gets only the names of
  its allow list, so no rename is needed.
- **P581.** A new Local VM on Linux Docker gets
  `--add-host host.docker.internal:host-gateway`
  (`server/container-computer.ts:783`). It is a name for an address that
  the desktop could reach before. The box still refuses the Local VM
  (`server/local-vm-box.ts`, no diff). We have no Local VM (P308).
- **The row "The person's own engine config reaches the bots".** The
  cases where Codex keeps the person's home are now four by design
  (`server/drivers/codex-shared-home.ts:152`) and one failure state,
  `"unlinked"` (`:155-163`). P1193 is the proposal.

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the changes in its section "Changes up to
`eb9059671` (v0.1.193)". Each line number in this part is at `eb9059671`
(2026-12-03, the tag v0.1.193) (moved to `26a102f16` in batch 20). The clone has no release note of v0.1.193,
so no release text is quoted.

- **P1256 (the box step of P576 b, refines P581). A required box holds each
  bot spawn until its first self-check passes.** The state of the box is a
  typed value: not checked yet, passed, or refusing with a reason. While it
  is "not checked yet", a spawn waits for the check, with a deadline. At
  the deadline the spawn gets the typed refusal of P581.
  - Kind: better than the reference. This is a judgment call.
  - **Problem in the reference:** the self-check starts 5 s after the
    start and can take up to 60 s (`server/bot-box/boot.ts:27`,
    research section 3.11). The feature page says: "Turns in the seconds
    before the check has run are not held back" (`docs/bot-box.md:77`). So
    a turn in that time runs in a box that may not hold. When the check
    then fails, the server sends `SIGKILL` to each box that runs
    (`server/bot-box/box.ts:515-517`, `:301-325`), and the turn stops in
    the middle of its work. The near theme of `changelog.md` section 5 is
    "A secret or an access right in the wrong place" (v0.1.92, v0.1.101,
    v0.1.181). No release names this case, so it is a judgment call.
  - Options:
    - a. Follow the reference: run turns at once, and stop them when the
      check fails.
    - b. Hold each spawn until the first check ends, with a deadline.
  - Our design for b: `bot-engine` keeps the state of the box in one value
    behind a watch channel. The process runner reads it before each spawn.
    A test with a fake check proves that a spawn waits, then runs or gets
    the refusal.
- **P1257 (step 9, with P103, P504 and P582). The server's own reads of an
  engine run with a home that no box can write, on every host.** A read of
  the account or of the model list uses the engine home of P103 or a
  scratch home, never a folder that a box binds read-write.
  - Kind: better than the reference.
  - **Problem in the reference:** the commit text of `3ef5c5b61e` says
    that a provider with an `auth.command` in `~/.codex/config.toml` ran
    when the server listed the Codex models, "seen with codex-cli 0.160.1"
    (`server/drivers/codex-identity.ts:18-24`). These reads run outside the
    box (`codex-identity.ts:43`, `server/drivers/codex-catalog.ts:125`).
    The fix names OpenAI's provider only on a self-hosted box
    (`codex-identity.ts:28-30`, `server/bot-box/box.ts:448`). On a Cloud
    home the reads stay as they were (test
    `server/bot-box/box.test.ts:357-368`), and each box with no home of
    its own has the server's HOME read-write
    (`server/bot-box/plan.ts:268`). So a Codex bot on a Cloud home can
    probably plant a provider that runs as the server. That is an
    inference: this update did not verify which `CODEX_HOME` the reads of
    a Cloud home use. The release problems: "The person's own engine
    config reaches the bots" (v0.1.104, v0.1.170, v0.1.175), here in the
    reverse direction, and "A secret or an access right in the wrong
    place" (v0.1.101, v0.1.181). No release names this case.
  - This matters only with a box (P576 b). With no box, a bot already runs
    as the person, so a planted file gives it no new right.
  - Our design: each driver states the home of its reads as data of its
    capability (P577). The process runner refuses a read whose home is a
    folder that a box binds read-write. A test with a planted
    `config.toml` proves that the read does not run its command, as
    `server/drivers/planted-home-config.test.ts:66-77` does.
- **P1258 (the Team Cloud step, which does not exist yet. It refines P577
  and P504). On a shared server, a box gets the team sign-ins of its own
  engine only.** The plan binds the sign-in files and folders of the
  engine that the spawn names, and no other.
  - Kind: better than the reference.
  - **Problem in the reference:** `homedSpawn` reads every engine of
    `ENGINE_FOLDERS`, not only the engine of the spawn
    (`server/engine-homes/layout.ts:133-150`), and the plan binds each
    result read-write (`server/bot-box/plan.ts:323-328`). Since
    `cd3cb098f4` this includes the team's Kimi `credentials` and `oauth`
    folders (`layout.ts:65-68`). So a bot of any engine on a Team Cloud
    can change or remove the Kimi sign-in of the whole team. A Team Cloud
    audience home gets no sign-in masks (research section 3.9). The
    release problem: "A secret or an access right in the wrong place"
    (v0.1.181: "each bot reaches only its own AI account's sign-in, not
    other engines' or accounts' logins").
  - Follow the reference for a sign-in that the engine rotates by a
    rename: link or bind the folder, never copy the file. The comment says
    that a copy "would keep a refresh token the team's has since spent"
    (`layout.ts:50-53`). P1193 has the same rule.
  - Our design: the capability of P577 names the sign-in files and
    folders of the engine. The plan function takes only the entry of the
    spawn's engine. A test plans a Claude spawn on a shared server and
    checks that no Kimi path is in its mounts.

## New facts at `eb9059671` (v0.1.193) for proposals that exist

- **P581 (a box that is wanted but off is a typed refusal).** The
  reference now does a part of P581. With `OMB_BOT_BOX=required`, a box
  that cannot start, a failed check that must pass, or a check with no
  answer refuses each spawn with `BoxRequiredError`, code `EBOXREQUIRED`
  (`server/bot-box/box.ts:235-245`, `:431-435`, `:508-518`). A
  self-hosted admin sees `botSandbox` in `GET /api/config`
  (`server/index.ts:11531`, `shared/bot-sandbox.ts:18-28`).
  `/api/health/engines` counts no engine while the box refuses, so the
  updater rolls back (`server/routes/instances.ts:166-170`). Still open in
  the reference:
  - The server image with no `required` runs turns after a failed check
    (`box.ts:509`).
  - The server image whose detection gives off runs bots with no box and
    a log line (`box.ts:381`).
  - A Cloud home did not change: a failed check does not refuse.
  - Turns run before the first check ends (`docs/bot-box.md:77`). P1256 is
    the proposal.
  - The P581 line "The reference fails open" is now true only for these
    cases.
- **P582 (checks and lists start through the path of a turn).** One more
  case, with the commit text as evidence: a planted Codex provider ran in
  the server's own model list, outside the box
  (`server/drivers/codex-identity.ts:18-24`). The reference answers with
  a flag on the read, not with the path of a turn. It also adds
  `box-check.js --exec -- COMMAND`, which runs one command in a box that
  is planned as a bot's turn (`server/bot-box/box-check.ts:4-6`,
  `:25-63`). P1257 is the proposal.
- **P583 (the self-check).**
  - The probe now settles on `close`, or 2 s after `exit`, and reads
    UTF-8. The comment says that on `exit` the last line can be missing,
    and then a required box "would refuse every bot over a self-check that
    passed" (`server/bot-box/self-check.ts:160-171`).
  - A self-check that cannot run now reaches `noteChecks` with an `error`
    (`server/bot-box/boot.ts:53`, `:57`).
  - Six checks only warn, in one list that the installer shares
    (`shared/bot-sandbox.ts:30-35`). `keyring-denied` is in it, and it is
    the only check that proves the seccomp filter is on. So a required box
    with a filter that does not load still runs turns. This is an
    inference from the list. Our self-check makes the filter check one
    that must pass where the filter is supported.
  - The keyring check now runs `python3` or `perl`, and fails with
    neither (`server/bot-box/box-probe.ts:54-75`).
- **P576 (what our desktop does about the box).** The reference still has
  no box on the desktop. `sandboxStatus()` is `null` there, so the window
  shows nothing new (`server/bot-box/box.ts:454-457`, test
  `server/bot-box/box.test.ts:330`). The self-hosted server image now
  tries the box by default, except under Podman
  (`server/bot-box/detect.ts:86-87`). This supports option a for the
  desktop and option b for a later server.
- **P577 and P504 (sign-in files of an engine).** `EngineFolder` gets
  `folders`, for engines that replace a sign-in by a rename
  (`server/engine-homes/layout.ts:54-57`, `:70-73`). P1258 is the proposal.
- **P1193 (a turn that cannot isolate the home of its engine).** The
  reference uses the same rule on a Team Cloud: it links the folder of a
  sign-in that the engine rotates, because a copy would split the refresh
  token (`server/engine-homes/layout.ts:54-57`).
- **The row "The person's own engine config reaches the bots".** On a
  self-hosted box, a background Claude call ignores
  `OMB_CLAUDE_INHERIT_USER_CONFIG` and is always isolated
  (`server/drivers/claude-background.ts:29-37`, at `68e42e6e61`
  `:30-38`,
  `server/drivers/claude.ts:1650-1655`). A Claude turn still follows the
  switch.

## Corrections at `eb9059671` (v0.1.193) for this file

- The main finding at the top says: "When the box cannot start, turns run
  without it (`server/bot-box/box.ts:329-330`)". At `eb9059671` this is
  true only when the box is not `required`, and not after `start-failed`
  in the server image (`box.ts:367-372`, `:429-433`).
- P576 says that the reference has no box on a Linux desktop
  (`server/bot-box/detect.ts:66-67`). That is still true. At `eb9059671`
  the lines are `detect.ts:86-88`.

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the changes in its section "Changes up to
`26a102f16` (v0.1.195)". Each line number in this part is at `26a102f16`
(the tag v0.1.195). The release note of v0.1.194 says: "on Cloud homes, a
bot's old access to an MCP server stops as soon as you change or remove
it".

- **P1547 (the broker step, with P579 and P480). Each store that holds a
  credential sends one change event, and the broker revokes each grant
  that carried it.** The config store and the store of each person's own
  connections send the same typed event: which server changed, and its new
  version. The broker revokes every grant of that server at once. A grant
  that a turn marks stale ends at a deadline, not at the next turn.
  - Kind: better than the reference.
  - **Problem in the reference:** v0.1.194 revokes old MCP tokens, but only
    a save of `config.json` fires it (`onConfigSaved`,
    `server/bot-box/broker-mcp.ts:34-39`). On a Team Cloud the own MCP
    keys and sign-ins of a member are in `people-connections/`
    (`server/team-connections.ts:7-8`, `:216-221`), and a change there
    revokes nothing. The old token stays valid until the next turn of
    that conversation, or for 24 h (`server/bot-box/broker.ts:19`). A
    token marked stale by a reconnect also lives until the next turn
    (`broker-mcp.ts:95`). Release problem: "A secret or an access right in
    the wrong place" (`changelog.md` section 5; this case was fixed in
    part in v0.1.194: "a bot's old access to an MCP server stops as soon
    as you change or remove it").
  - Options:
    - a. Follow the reference: revoke on a save of the config, on a new
      token and on the next turn.
    - b. One change event from each credential store, and a deadline for a
      stale grant. (Recommended.)
  - Our design for b: the stores of step 6 send `CredentialChanged {
    server, version }` on a channel. The broker keeps, for each grant, the
    versions it was made from, and revokes on a mismatch. A test changes a
    person's key and expects the next lookup of the old token to fail.
- **P1548 (step 9, with P586). Follow the reference: an ask of the engine
  comes over the engine's own control channel, not over a socket that the
  box can reach.** For Claude, the Agent SDK sends each permission ask to
  `canUseTool`, and the question tool is an MCP server inside the server
  process (`server/drivers/claude.ts:1013-1014`). The box binds only the
  folder of the hook token, read-only (`:1020`).
  - Kind: follow the reference. It came in v0.1.195 (`963b643762`); the
    permission socket and `server/permission-proxy.ts` are deleted.
  - Our design: `bot-engine` reads the asks of an engine from its stdio
    protocol and gives them to `bot-core` as typed requests. No engine
    gets a socket path for asks.

## New facts at `26a102f16` (v0.1.195) for proposals that exist

- **P586 (a socket is made in a private folder before it is bound).** The
  permission socket part is overtaken by v0.1.195: the socket does not
  exist at `26a102f16` (`963b643762`, `8b015a5728`). The relay part stays:
  any process in the box can still take a relay connection
  (`server/bot-box/relay.ts:24-29`, `:46`; not changed in the range).
- **P61 and P508 (the allow list of environment variables).** The drivers
  now strip the provider keys in every letter case with one helper
  (`server/credential-env.ts:69-75`, `29c1044b86`). The box list still
  compares with case (`server/bot-box/env.ts:69-73`). The proposal of one
  function for both stays. Four more `OMB_` names are on the list
  (`env.ts:30-31`, `:38`).
- **P585 (the gate knows which box asks).** The new connector path of the
  gate does not count or report a refusal (`server/bot-box/egress-gate.ts:77-80`,
  `:101-117`, `:140-152`). P1546 of `guarded-requests.md` adds it.
- **P577 and P504 (sign-in files of an engine).** `EngineFolder.personal`
  keeps a Claude subscription sign-in in its person's home only, "never
  the team's file, copied to another home or bound into another person's
  box" (`server/engine-homes/layout.ts:49-51`, `:66`).
- **P582 (checks and lists start through the path of a turn).** The server
  now also runs an Antigravity CLI that it finds on PATH, to read its
  version, with `outsideBoxOptions`
  (`server/drivers/antigravity-runtime.ts:189`). It takes only a compiled
  program outside an app bundle (`server/drivers/antigravity-found-cli.ts:17-33`).
  Not verified: how `outsideBoxOptions` (`server/procs.ts:394`) refuses a
  program that a bot wrote.

### Lines that moved

From `eb9059671` to `26a102f16`, for the cites of this file outside the
parts at `eb9059671` (which are corrected in place). The map starts from
the line at `eb9059671`. A cite written at an older commit can already
point elsewhere at `eb9059671`.

- `server/bot-box/box.ts`: `:31` is `:32`, `:160-162` is `:162-164`, `:172` is `:174`, `:184` is `:186`, `:194-196` is `:196-198`, `:206` is `:208`, `:239` is `:241`, `:287-292` is `:289-294`, `:293` is `:295`, `:329-330` is `:331-332`.
- `server/bot-box/broker-mcp.ts`: `:40` is `:57`, `:42` is `:59`.
- `server/bot-box/egress-gate.ts`: `:23` is `:30`, `:28-34` is `:35-41`, `:59-62` is `:73-76`, `:63-66` is `:77-80`, `:63-69` is `:77-83`, `:93-101` is `:125-133`.
- `server/bot-box/env.ts`: `:46-51` is `:48-53`, `:53-55` is `:55-57`, `:67-71` is `:69-73`, `:68` is `:70`.
- `server/bot-box/plan.test.ts`: `:46-66` is `:49-69`, `:68-76` is `:71-79`.
- `server/bot-box/sign-in-masks.test.ts`: `:193-212` is `:193-213`.
- `server/credential-env.ts`: `:49-54` is `:50-55`.
- `server/drivers/acp/core.ts`: `:332-345` is `:332-343`.
- `server/drivers/claude.ts`: `:138-142` is `:133-137`, `:1064` is `:838`.
- `server/drivers/codex-mcp-mount.ts`: `:44-53` is `:53-62`.
- `server/engine-homes/layout.ts`: `:57-68` is `:61-73`, `:59-66` is `:63-71`.
- `server/index.ts`: `:7897` is `:7890`, `:8018` is `:8011`, `:12930` is `:12929`.
- Removed at the tag: `server/drivers/claude.ts:441-446` (P586, the chmod
  of the permission socket). Not mapped:
  `server/engine-homes/box.linux.test.ts:62-66`.


## New proposals from the update to `68e42e6e61` (v0.1.198)

The research file has the section "Changes up to `68e42e6e61`
(v0.1.198)". Each line of the reference here is at `68e42e6e61`. The bot
box has no step yet (P576), and we have no cloud computer. These proposals
apply to a computer of a bot that runs a long command for a program of the
Skill Burger ([`chat-ui.md`](chat-ui.md), P1612). The main session gives the
P-numbers.

- **P1615 (plan, with P1612 of [`chat-ui.md`](chat-ui.md)). A job gets its
  inputs from a file, and its folder is removed.** The job folder holds a
  0600 file with the inputs, and the command reads it. No input goes into
  the command text. When the outcome is in the store, or after a stated
  age, the runtime removes the folder.
  - **Problem in the reference:** the run's args are exported as shell
    variables in the command text that goes to the vendor
    (`server/skill-burger/executors.ts:245-248`). So they are in the
    process list of the computer and in the request to the vendor. The full
    output stays in `$HOME/.skill-burger-jobs/<dir>/` and nothing removes
    it (`executors.ts:230`, `:248`). The release problem: "A secret or an
    access right in the wrong place" (v0.1.19, credentials in "process
    arguments").
- **P1616 (plan, with P1612). The list of commands that keep a computer awake
  is in the store.** The power check asks the store for the running job
  rows of that computer.
  - **Problem in the reference:** the list is a `Map` in memory with at
    most 20 commands for each computer, and a 21st command removes the
    oldest (`server/boat-command.ts:55-64`). The idle-sleep check reads it
    (`server/host/cloud-computer-power.ts:104`). After a restart, or past
    20 commands, the computer does not wait for a job that still runs.
    Whether the computer then stops the job is not verified. The release
    problem: "State lost at a restart or a crash" (v0.1.180, a task that
    used the browser "is not started again by itself").
  - This is not a repeat of P1065 or P92. They choose which computer a run
    keeps awake, not where the list is kept.

## Update to `68e42e6e61` (v0.1.198), batch 23

The research file has the section "Changes up to `68e42e6e61` (v0.1.198),
batch 23". Each line of the reference here is at `68e42e6e61`. This update
adds no proposal. The facts below go to proposals that exist.

### New facts for open proposals

- **P70 (one gate for memory and processes).** The process budget of an
  engine depends on the driver name again. `engineTasks` gives 60 tasks to
  each engine, and 60 + 16 + the CPU count to `grokAgent`
  (`server/process-room.ts:13-21`). The memory estimate calls it for each
  engine (`server/engine-memory.ts:889`). The engine came back in v0.1.196
  (`9364a21d41`) after its removal in v0.1.194 (`cf593b08db`). The 16
  threads are "not measured" (`server/process-room.ts:14-16`). For P70,
  the count of tasks of an engine is a capability that the driver gives,
  not a branch on its name. P250 and P1269 of [`context.md`](context.md)
  cover the rule against lists of driver names. This is new evidence for
  them, not a new proposal.
- **P61 and P508 (the allow list of environment variables).**
  `server/bot-box/env.ts` has no change from `26a102f16` to `68e42e6e61`.
  The prefix `GROK_` (`env.ts:50`) again serves an engine that the server
  runs, and also a second engine that uses the same prefix. The check is
  still by prefix and with case (`env.ts:73`). The proposal of one
  function for both lists stays.
- **P577 and P504 (sign-in files of an engine).** The engine that came back
  has its home in `GROK_HOME`, with the shared files `auth.json` and
  `config.toml` and no `personal` list
  (`server/engine-homes/layout.ts:68`). Only Claude has a `personal` list
  (`layout.ts:66`). So on a Team Cloud, the sign-in of this engine is a
  team file. P1258 stays as it is.
- **P1548 (asks come over the control channel of the engine).** Still true
  at `68e42e6e61`. The Agent SDK gets the asks through `canUseTool` and an
  MCP server in the server process (`server/drivers/claude.ts:1013-1014`).
  The box binds only the folder of the hook token, read-only (`:1020`).
- **P586 (a socket is made in a private folder).** The relay part is still
  true: `server/bot-box/relay.ts` has no change from `26a102f16` to
  `68e42e6e61` (`relay.ts:24-29`, `:46`).

### Lines that moved

From `26a102f16` to `68e42e6e61`, for the cites in the part "New facts at
`26a102f16` (v0.1.195)". The other cites of that part have no change.

- `server/drivers/acp/core.ts`: `:332-343` is `:334-345` (the strip of
  the provider keys).
- `server/drivers/claude-background.ts:29-37` (the part at `eb9059671`) is
  `:30-38`. It is corrected in place.

## Update to `741b0e8684` (after v0.1.198)

The research file has the section "Changes up to `741b0e8684` (after
v0.1.198)". Each line of the reference here is at `741b0e8684`. No
release has these commits yet.

### New proposal

The main session gives the P-number.

- **P1697 (with P576 b and P1257, and a note for any text that asks a person to
  run a command as root). A command that the product asks root to run names
  a program that only root can change.** The text gives the absolute path of
  a program in a folder that root owns, or a step of the system package
  manager. It never passes the `PATH` of the user to root.
  - Kind: better than the reference. A judgment call.
  - **Problem in the reference:** the hint for the missing libraries of the
    browser is now `sudo env "PATH=$PATH" <product> browser install
    --with-deps` (`server/browser/chrome/host-setup.ts:20`, `:102`;
    `server/cli.ts:596`; `0d72f9bb76`). Its target case is a program
    installed in `~/.local` for the user that runs the server. The
    reference itself says that a bot can write the HOME of the server, and
    that the server must never run a program from `~/.local/bin`
    (`server/bot-box/program-trust.ts:1-4`). With the box off, the default
    outside a Cloud (`server/bot-box/detect.ts:86`), each bot runs as that
    user. So root can run a program that a bot wrote. The bot also reads
    the hint in the error of its browser tool
    (`server/browser-tool-shape.ts:201`), and can repeat it to the person.
    The release problem nearest to it is "A secret or an access right in
    the wrong place" (v0.1.152 fixed the server's own reads from a HOME
    that a bot can write, `program-trust.ts`). No release names a root
    command, so this is a judgment call.
  - Options:
    - a. Follow the reference: keep the `PATH` of the user under `sudo`.
    - b. Name the program by an absolute path that root owns, or give the
      package step. (Recommended.)
  - Our design for b: the text of each command that needs root is a
    constant next to the code that needs it. A test reads each such
    constant and fails on `PATH=` or on a path under HOME. Our desktop
    does not install system libraries today, so this applies first to a
    server (P576 b).
  - Not verified: the place of `~/.local/bin` in a real login `PATH`.

### New facts for open proposals

- **P868 (a proxy switch is a capability flag).** The failure that P868
  predicted came. The SDK coding engine runs its vendor SDK over `fetch`,
  and in a box `session/new` failed with "Network request failed" while the
  gate passed (commit text of `6e6417413f`). The fix adds a second driver
  name to the condition (`server/bot-box/box.ts:180`, test
  `server/bot-box/box.test.ts:70-79`). The proposal stays as it is, with
  this as release evidence of the pattern. No release note names it yet.
- **P582 (checks and lists start through the path of a turn).** One more
  case: when the server process is Electron, the probe of the self-check
  and the Node bridge started as the desktop app, not as Node. The probe
  answered nothing, the bridge exited 1, and a required box refused every
  bot with `checks: 0/0` (commit text of `4ff873bdc5`). The fix sets
  `ELECTRON_RUN_AS_NODE=1` in two places by hand
  (`server/bot-box/box.ts:186-187`, `server/bot-box/self-check.ts:146`).
  The case needs a Linux server that runs on the app's executable
  (`server/service-unit.ts:151`, `:231`) with the box on.
- **P583 (the self-check).** The case above shows that the self-check ran
  only under plain Node in its tests. The fix adds a test that runs
  `box-check.ts` under the Electron program
  (`server/bot-box/self-check.linux.test.ts:41-53`). CI still skips the
  real-box tests (research section 3.11).
- **P584 (one helper process, and a bridge that does not come up refuses
  the turn).** The lines moved: the `socat` branch is
  `server/bot-box/bridge.ts:24-33`, the wait loop `:31`, the Node bridge
  `:35`. `usesNodeBridge` (`:15-19`) now names the choice. Under Electron
  the Node bridge exited 1 before the engine started (commit text of
  `4ff873bdc5`). How a turn showed that exit is not verified.
- **P61 and P508 (the allow list of environment variables).**
  `ELECTRON_RUN_AS_NODE` is on the allow list (`server/bot-box/env.ts:12`),
  and the Node bridge starts the engine with its own environment
  (`server/bot-box/box-bridge.ts:50`). So under Electron the shell of a bot
  gets the flag too. Our allow list names the variables of each child, so a
  flag for a helper does not reach the engine.
- **P585 and P1546 of `guarded-requests.md` (the gate knows which box
  asks, and logs).** The connector path of the gate is now
  `server/bot-box/egress-gate.ts:108-124` and `:147-159`. It still does not
  call `refuse` (`:84-87`). A `CONNECT` host is now read as a URL reads it
  before the router sees it (`:58-71`).
- **P1547 (one change event from each credential store).** The reference
  now revokes on a reload too: `reloadConfig` calls
  `revokeChangedMcpGrants` when it applies `mcpServers`
  (`server/config-reload.ts:138`, `:153`; `server/bot-box/broker-mcp.ts:40-44`;
  `4632e41b01`). This is one more caller of the same compare, not one
  event. A change in `people-connections/` still revokes nothing. A change
  of only `resultBudget` no longer revokes (`broker-mcp.ts:34-38`). The
  proposal stays.

### Lines that moved

From `68e42e6e61` to `741b0e8684`, for the cites of this file:

- `server/bot-box/box.ts`: lines up to 177 do not move. Lines 179 to 183
  move by 2. Each line from 184 moves by 4: `:186` is `:190`, `:196-198`
  is `:200-202`, `:208` is `:212`, `:241` is `:245`, `:289-294` is
  `:293-298`, `:295` is `:299`, `:331-332` is `:335-336`.
- `server/bot-box/bridge.ts`: `:22-30` is `:27-35`, `:26` is `:31`.
- `server/bot-box/egress-gate.ts`: lines up to 62 do not move. `:73-76`
  is `:80-83`, `:77-80` is `:84-87`, `:77-83` is `:84-90`, `:101` is
  `:108`, `:101-117` is `:108-124`, `:118-134` is `:125-141`, `:120-126`
  is `:127-133`, `:125-133` is `:132-140`, `:140-152` is `:147-159`.
- `server/bot-box/broker-mcp.ts`: `:34-39` is `:46-49`. `:57` is `:67`,
  `:59` is `:69`, `:95` is `:105`.

## Update to `551b3a887f` (v0.1.199 and after)

The research file has the section "Changes up to `551b3a887f` (v0.1.199
and after)". Each line of the reference here is at `551b3a887f`. The
release v0.1.199 (`e096d48b4c`) is inside the range. `affd470475` came
after it, so no release has it yet.

### New proposal

The main session gives the P-number.

- **P1778 (the box step of P576 b, refines P869; it applies to a server, and
  we have no Local VM: P308). The socket of a container engine is held by
  a host service behind the harness gate. No bot process reaches it,
  boxed or not.** The server starts a desktop through that service. A bot
  process gets no socket path, no client program and no
  `CONTAINER_HOST`. Then a Local VM and the box can be on at the same
  time.
  - Kind: better than the reference. A judgment call.
  - **Problem in the reference:** the Podman installer's `--local-vm`
    binds the socket folder of the user's Podman into the service
    container at `/run/omb-podman`, with a Podman client at
    `/usr/local/bin/podman` (`deploy/podman/install.sh:397-399`). Under
    that service the box is off by default
    (`server/bot-box/detect.ts:87`, `install.sh:490`), and the unit says
    that bots run unboxed (`install.sh:479-483`). So each bot process can
    reach the socket. The unit itself says: "That socket controls every
    container of this user" (`install.sh:394-395`). By inference, a bot
    can then start a container that binds the user's home on the host. The
    reference refuses a Local VM inside the box, because such a socket
    "would be root-equivalent" (`server/local-vm-box.ts:1-3`, `:28-29`).
    So it refuses the socket where the box could hide it (`/run` is a
    `tmpfs` in the box, `server/bot-box/plan.ts:258`), and gives it where
    no box runs. The release problem: "A secret or an access right in the
    wrong place" (`changelog.md` section 5; v0.1.113 "Web pages no longer
    get owner access", v0.1.181). No release names this case, because the
    commit is after v0.1.199.
  - Options:
    - a. Follow the reference: the socket is in the server's container,
      and the person runs the service as a user that runs nothing else.
    - b. A host service holds the socket. It takes only the requests of
      the server: start, stop and inspect one desktop with a fixed image
      and a fixed set of mounts. (Recommended for a server.)
  - Our design for b: the pattern of P869. A type in `bot-engine` owns the
    connection to the container engine. The process runner of step 9 never
    passes its path or its variables to a child: a test spawns a fake bot
    process and checks that its environment has no `CONTAINER_HOST` or
    `DOCKER_HOST`, and that the plan of a box has no line for the socket
    folder. The refusal of a desktop when this cannot hold is a typed
    refusal (P581), and its text names the engine that it found (Podman or
    Docker), not always "Docker".

### New facts for open proposals

- **P576 (what our desktop does about the box).** The reference now has
  one more server with no box: the Podman service. The box stays off there
  unless `OMB_BOT_BOX` is set (`server/bot-box/detect.ts:47-49`, `:87`).
  With `--local-vm`, that server gets a container engine too. This
  supports option b for a server: a server that runs a Local VM needs the
  rule of P1778, with or without a box.
- **P581 (a box that is wanted but off is a typed refusal).** The Local VM
  in the box is still refused with 409 `bot_box` when the mount is made
  (`server/local-vm-box.ts:22-32`, the throw at `:29`). Its text names
  "the Docker socket" also on Podman (`:11-12`).
- **P869 (a helper that a boxed engine needs is a host service).** The
  Local VM is a second case. The server drives the container engine
  itself (`server/container-computer.ts:801-802`), but the socket is in
  reach of the bots because the box is off. P1778 asks for the same host
  service.
- **P61 and P508 (the allow list of environment variables).**
  - Main was red for 14 commits: `d4b921748a` read
    `OMB_TEST_LOOPBACK_CLOUD` in production code
    (`server/routes/bot-link.ts:69`) with no box decision, until
    `66d931cf01` put it on the server-only list
    (`server/bot-box/env.test.ts:58`). Both are in v0.1.199. The release
    problem "Tests that fail by chance, and a red main branch"
    (`changelog.md` section 5) has this as a new example. The guard is a
    test that reads the source (`env.test.ts:72-78`, `:152-159`), not a
    type, so a new name breaks main after its merge, not at its build.
  - `affd470475` put its new name `OMB_LOCAL_VM_PATH_MAP` on the
    server-only list in the same pull request (`env.test.ts:47`).
  - The server-only list has 333 entries at `551b3a887f`
    (`env.test.ts:9-67`), and `OMB_COMPOSIO_WEB` is in it two times
    (`:13`, `:36`). Nothing refuses a second entry. A decision next to each
    variable, as P61 proposes, has no list to keep.
  - The test asks only about `OMB_` names. `CONTAINER_HOST` (P1778) is not
    one, and it is not on the allow list of the box
    (`server/bot-box/env.ts:6-19`, `:48-53`). An unboxed spawn starts from
    the environment of the server (`server/procs.ts:405-406`), and no strip
    list names it (`server/credential-env.ts:5-48`). This is more evidence
    for an allow list on each process, boxed or not.
  - `bfefcb28e6` (owned by another worktree) adds `OMB_MCP_CLOCK_DIR` to
    the names that pass the box (`server/bot-box/env.ts:32`).

### Lines that moved

From `741b0e8684` to `551b3a887f`, for the cites of this file:

- `server/container-computer.ts`: `:783` is `:781`. Lines 35 to 571 move
  by 1, and each line from 577 moves by -2.
- `server/local-vm-box.ts`: `:21-28` (P581 at `238f2c67e`) is `:22-32`,
  with the throw at `:29`.
- `server/bot-box/env.test.ts`: `:9-66` is `:9-67`. Each line
  from 10 moves by 3, so `:14` and `:17` (P61 at `54a74441f`) are `:17`
  and `:20`.
- `server/bot-box/env.ts`, `plan.ts`, `box.ts`, `bridge.ts`,
  `egress-gate.ts` and `broker-mcp.ts`: no line moves in the range.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the section "Changes up to `3597bf62b6` (v0.1.200
and v0.1.201)". Each line of the reference here is at `3597bf62b6`. The
release v0.1.200 (`a475ee0999`) is inside the range. The commit of this
part, `4af3a242ed`, is first in the tag v0.1.201.

We have no Local VM (P308) and one person on each install (D10, P351). So
both proposals apply only when a server with members and a desktop for
each bot is a step. They give the design for that step now, because the
access rules are difficult to add later (D10, the rules for step 2 on).

### New proposals

The main session gives the P-numbers.

- **P1829 (a later server step, with P308 and P1778). One typed access
  decision and one member view for every route of a bot's computer.** A
  function takes the session, the bot and the action and returns an enum:
  allowed as owner, allowed as member, or a typed refusal. Each route of
  the computer (status, wake, screenshot, join, control, viewer, close)
  calls it. Its answer to a member is one type, `MemberComputerView`, made
  from fields that the type names. It has no folder path, port, container
  name, image, error log or raw problem text of the host. A refusal to a
  member is a fixed text.
  - Kind: better than the reference.
  - **Problem in the reference:** `4af3a242ed` opens a bot's per-bot Local
    VM to each member who may chat with it. Four guards decide it, and
    they do not check the same things. Only the control guard checks VPS,
    a team computer and the place
    (`server/desktop-viewer-targets.ts:114-122`). The guard of the status,
    wake, screenshot and join routes checks no Cloud home and relies on the
    feature flag of the request (`server/routes/computers.ts:366-368`,
    `server/index.ts:12515`). Each guard counts a missing level as allowed
    (`server/desktop-viewer-targets.ts:119`, `:129`,
    `server/routes/computers.ts:368`). The redaction replaces only some
    fields (`server/desktop-viewer-targets.ts:14-41`). Three paths still
    give the raw problem text of the host to a member: the 409 of `join`
    (`server/routes/computers.ts:482`), a thrown `start`
    (`server/container-computer.ts:865-866`, sent as it is by
    `server/index.ts:14665-14670`), and `desktop_error` in the status
    (`server/container-computer.ts:280`, `:630-639`). The release problem:
    "A secret or an access right in the wrong place" (`changelog.md`
    section 5; v0.1.113 "Web pages no longer get owner access", v0.1.181).
    The release note of v0.1.201 names the commit only in its list of pull
    requests.
  - Our design: a `ComputerAccess` enum in the crate that owns the
    computer, and a `MemberComputerView` struct with no field of the host.
    A test calls each route as a member, with a fake runtime that fails
    with a path of the host, and checks that no answer has the path.

- **P1830 (a later server step, with P1829). A hold of a bot's computer is
  owned by one person, has a deadline, and ends when that person's access
  ends.** A take names the person and gets a lease with a deadline. A
  release must name the lease of the person who holds it, or come from the
  owner. When a session is revoked, or the audience of the bot changes,
  the holds of that person end in the same step as their viewers.
  - Kind: better than the reference.
  - **Problem in the reference:** a member's release with no lease drops
    the hold on the bot's key, whoever took it
    (`server/index.ts:14513`, `server/computer-control.ts:141-147`). A
    hold entry has a lease id but no person (`:32-39`). A take with no
    lease never expires: "A hold that never beats never expires" (`:126-130`).
    A web take of a member gets no expiry clock
    (`server/host/shared-vm-control.ts:156-160`). A revoked session and a
    change of audience close only the viewers
    (`server/index.ts:4590-4596`, `:4618-4631`). While a person holds the
    computer, the bot's actions are refused (`server/computer-control.ts:1-2`).
    So a member who lost the access can leave the bot unable to act, and
    another member can end the hold of an admin. The release problems: "A
    secret or an access right in the wrong place" and "A turn or a wait that
    does not end" (`changelog.md` section 5). The row "Busy and races
    between bots" quotes an earlier fix of the reference (v0.1.21): "a renewable lease with an expiry rather than a
    flag". A hold of a person with no lease is such a flag. It is
    not verified that a turn waits on the hold.
  - Our design: the hold is a row with the person and a deadline, written
    with its event in one transaction (the runtime rule). The revoke of a
    session ends its holds in the same transaction. A test with a fake
    clock takes a hold, revokes the session and checks that the bot can act.

### New facts for older proposals

- **P581 and P869.** The member routes of a per-bot VM do not check the
  box. The box still refuses only the MCP mount of a turn
  (`server/local-vm-box.ts:28-29`). So a member can wake and drive the
  desktop of a bot with the box on. The process of a boxed bot cannot
  call these routes, because it reaches only `/api/internal/`.
- **P1778.** A member also gets the VNC password of a bot's desktop with
  no control lease (`server/routes/desktop-viewer.ts:85`, `:116`), and the
  proxy pipes both ways (`:170`). The comment of `join` says that the
  password is "Granted only to the control lease"
  (`server/routes/computers.ts:455`). The design of P1778 b must give the
  password only to a lease.
- **P61.** `c241ac559c` adds a set of keys that a prefix lets in but that
  belong to one engine (`server/bot-box/env.ts:65-67`). Such a key passes
  only into a spawn that names it (`:76`, `:104-108`). It is more evidence
  for an allow list on each process: the list of the reference now has an
  exception for each engine. (Lines corrected in the catch-up after batch
  26.)

### New facts from the catch-up after batch 26

The research file has them in item 12 of its section "Changes up to
`3597bf62b6`". Each line is at `3597bf62b6`. The two proposals named below
are in the open pull request of the batch 26 engines worktree.

- **P61 and P508 (the allow list of environment variables).**
  - The box refuses the Qoder token unless the spawn names it
    (`server/bot-box/env.ts:65-67`, `:76`). The ACP core also strips it
    (`server/credential-env.ts:113`, `server/drivers/acp/core.ts:341-344`).
    The Codex and Claude drivers strip only their own key
    (`server/drivers/codex.ts:228`, `server/drivers/claude.ts:130`), so for
    them the box is the only gate. Inside Qoder's own box the token stays
    raw (`server/bot-box/broker-env.ts:34`).
  - The commit text of `c241ac559c` says that an earlier state of its pull
    request let the prefix `QODER_` pass the token into each box, so a
    boxed Codex turn got it. It was fixed before the merge. No release had
    it. This is what a wide prefix does with a new key of an engine.
  - The prefix still lets `QODER_CONFIG_DIR` and `QODER_CLI_HOME` into
    every box (`server/bot-box/env.test.ts:123-126`). The prefixes are 36
    (`env.ts:48-53`).
  - Six more `OMB_` names are server-only (`env.test.ts:14`, `:17`, `:18`,
    `:33`, `:40`, `:42`). The list has 339 entries, 338 different names
    (`env.test.ts:9-67`).
  - P1790 of [`acp-core.md`](acp-core.md) proposes one table of the secret
    keys of each engine, which the strip and the box both read. It covers
    this exception. P61 stays the general rule for each process.
- **P577 and P504 (sign-in files of an engine).**
  - The box masks only the files of `ENGINE_FOLDERS`
    (`server/bot-box/sign-in-masks.ts:34`, `:52-57`). The table has ten rows
    (`server/engine-homes/layout.ts:66-78`). Qoder keeps its login in
    `<config dir>/.auth/user` (`server/drivers/acp/qoder.ts:7-9`, `:33-38`)
    and has no row.
  - So on a My Cloud the box of another engine is not kept away from that
    file (inference). Only the token form of the Qoder sign-in is kept to
    Qoder's box.
  - Older examples of engines with no row: Hermes
    (`server/drivers/acp/hermes.ts:181-189`), MiniMax Code
    (`server/drivers/acp/minimax-code.ts:33-36`), Kiro
    (`server/drivers/acp/kiro.ts:33-49`), Cline
    (`server/drivers/acp/cline.ts:29`, `:43-59`) and Devin
    (`server/drivers/acp/devin.ts:35-44`). The list is not complete.
  - P1805 of [`engines-and-accounts.md`](engines-and-accounts.md) proposes
    that each driver names its sign-in places, with a contract test. It is
    the same rule as P577 for the sign-in part.

### Lines that moved

From `551b3a887f` to `3597bf62b6`, for the cites of this file:

- `server/bot-box/env.ts`: lines up to 64 do not move, and each line from
  65 moves by 5.
- `server/local-vm-box.ts`, `server/container-computer.ts`,
  `server/procs.ts`, `server/bot-box/plan.ts`, `box.ts`, `detect.ts` and
  `egress-gate.ts`: no change.
- `deploy/podman/install.sh`: two lines added at `:505-506`. The cites
  `:394-399`, `:479-483` and `:490` do not move.
- `server/credential-env.ts`: `c241ac559c` adds one line at `:113`. The
  cite `:5-48` (P1778) does not move.
- `server/bot-box/env.test.ts` (added in the catch-up after batch 26):
  lines up to 122 do not move, and each line from 123 moves by 12. So
  `:152-159` (P61 at `551b3a887f`) is `:164-171`. `:9-67` and `:72-78`
  stay.
