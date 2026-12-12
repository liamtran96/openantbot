# The server with no desktop

The record of how the reference project runs its bot server without the
desktop app. It covers the `serve` command and what restarts the server
when it stops. It covers the service files for systemd and launchd. It
also covers the command line client that drives a running server from a
script. It also records what the
plan of the reference promised and did not build: a shared supervisor, a
host adapter, a machine roster and `GET /api/machine`.

- Updated on 2026-12-12 to commit `3597bf62b6` (the release v0.1.201;
  v0.1.200 is in the range), for batch 26. The section "Changes up to
  `3597bf62b6` (v0.1.200 and v0.1.201)" has the machine pressure of the
  engine checks, the stream cursor of the first list of bots, the job
  slots, the MCP frame read, the exit codes 74 and 78 of the service
  unit, the notes of batches 25 and 26 and the lines that moved, with
  lines at `3597bf62b6`.
- Updated on 2026-12-08 to commit `551b3a887f` (upstream `main`, after
  the tag v0.1.199), for batch 25. The section "Changes up to
  `551b3a887f` (v0.1.199 and after)" has the port record for the MCP
  client, the routes that left `server/index.ts`, a Windows test fix,
  the notes of batch 24 and the lines that moved, with lines at
  `551b3a887f`.
- Updated on 2026-12-07 to commit `741b0e8684` (upstream `main`, after
  v0.1.198), for batch 24. The section "Changes up to `741b0e8684`
  (after v0.1.198)" has the SIGHUP reload, the Rust relay changes, the
  relay licences and the notes of batch 23, with lines at `741b0e8684`.
- Checked on 2026-12-06 at commit `68e42e6e61`, the tag v0.1.198, for
  the notes of batches 20 to 22 (batch 23). The section "Changes up to
  `68e42e6e61` (v0.1.198), batch 23" has the result, with lines at
  `68e42e6e61`.
- Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198. The
  sections "Changes up to `68e42e6e61` (v0.1.198): the thread rows at
  start and stop" and "Changes up to `68e42e6e61` (v0.1.198): a small
  Cloud's start" list the changes, with lines at `68e42e6e61`. This update
  reads only the owned commits of batch 22 in `2bd09a761d..68e42e6e61`.
  The section "Changes up to `68e42e6e61` (v0.1.198): the bot link, the tailnet and the restart hold" lists the
  changes, with lines at `68e42e6e61`. This update reads only the commits
  of the range `2bd09a761d..68e42e6e61` that worktree
  `update-link-apps-198` owns: the
  tailnet port of `serve --tailscale`, the speaker labels of a shared
  self-hosted server, the bot link on a server, and the restart hold of
  an update (part 4 of that section).
- Updated on 2026-12-06 to commit `2bd09a761d`, the tag v0.1.197. The
  section "Changes up to `2bd09a761d` (v0.1.197)" lists the changes, with
  lines at `2bd09a761d`. This update reads only the commits of the range
  `26a102f16..2bd09a761d` that worktree `update-link-server-197` owns. It
  also reads the rules of the setup over SSH in `electron/`, because the
  prompt of batch 21 asks for them.
- Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The
  section "Changes up to `26a102f16` (v0.1.195)" lists the changes, with
  lines at `26a102f16`. This update reads only the backend commits of the
  range `eb9059671..26a102f16` that change this feature. It does not read
  older commits.
- Reference: the reference project at commit `238f2c67e` (2026-11-29, the
  version commit of v0.1.187, with no release yet). Each path below is
  relative to its clone. The section "Changes up to `fa1a92378` (after
  v0.1.187)" adds the commits up to `fa1a92378` (2026-11-30, upstream
  `main`). The lines of that section are at `fa1a92378`. The section
  "Changes up to `54a74441f` (v0.1.190)" adds the commits up to
  `54a74441f` (2026-12-01, the tag v0.1.190). The lines of that section, and
  each statement marked "(changed in v0.1.190)", are at `54a74441f`. The
  section "Changes up to `b73c43d5e` (v0.1.192)" adds the commits up to
  `b73c43d5e` (2026-12-02, the tag v0.1.192), with lines at `b73c43d5e`.
- Rows of [`reference-features.md`](../reference-features.md):
  - 169: `serve` and the supervisor of its processes.
  - 170: the machine roster.
  - 172: the service files for systemd and launchd.
  - the two rows of `headless-cli.md`: the CLI, and the CLI checked.

  These rows are in the group "no" (not in our plan). The author chose to analyze them on
  2026-11-29.
- Row 171 (the server listens on the loopback address and refuses another
  `Host` header) is already covered. Sections 3.1 and 3.3 of
  [`security-model.md`](security-model.md) record the bind, the `Host` and
  `Origin` test and the 403 answers. This file does not analyze it again.
- Step of [`../../plan/README.md`](../../plan/README.md): 7 for the start and
  the stop of the server. No step for the rest.
- Method: eight subagents read eight groups of files. The lead checked 31
  key claims against the code at `238f2c67e`. All 31 agree. Section 9 lists
  what is not verified.

**What this file adds to earlier research, and what it corrects.**

- [`desktop-shell.md`](desktop-shell.md) read the host adapter of the plan
  of the reference (row 159). Its section 3.12 has 11 short points on
  `serve`, the restart policy, the service unit and the saved servers of
  the CLI. This file does not analyze the host adapter again. It gives each
  of those 11 points in full, with the error paths and the tests. It adds a
  defect that section 3.12 did not see. `serve` starts the server again
  after a person stops it, when the stop takes more than 10 s (section 3.8).
- [`composition-root.md`](composition-root.md) has the start order of the
  server, graceful shutdown, the crash path and the data folder lease. This
  file adds only what touches a server with no desktop. The 14 stop jobs
  start in order. A fatal error during a stop skips the last saves. No
  handler catches `SIGHUP` (corrected: since `4632e41b01` SIGHUP reloads
  `config.json` off Windows; see "Changes up to `741b0e8684`
  (after v0.1.198)", item 1). composition-root.md cites `server/index.ts`
  lines of an older commit. At `238f2c67e` graceful shutdown is
  `server/index.ts:15134-15210`.
- [`security-model.md`](security-model.md) has loopback trust, pairing and
  the terminal sign-in card. Corrections:
  - The owner token of the CLI opens only `/api/auth/pairing`
    (`server/request-auth.ts:649-650`, `:755-756`). security-model.md cites
    `:730-735`.
  - The server reads that token from its standard input at
    `server/index.ts:758-769`. security-model.md cites `:755-766`.
  - security-model.md cites `server/headless/saved-servers.ts:176-191` for
    the rule "a sign-in goes only to the exact address". That code is the
    helper of the older commands (`pair`, `devices`). The rule of the CLI
    client itself is `server/headless/client.ts:110-131`, and it differs
    (section 3.13).
- [`engines-and-accounts.md`](engines-and-accounts.md) has the `engine`
  commands, the exit codes, the sign-in route and both doctors. Correction:
  its line 1200 says that a 403 answer is exit 5. A 403 answer is exit 4
  when the caller has no sign-in and is not in a bot's shell, else exit 5
  (`server/headless/client.ts:187-188`).
- [`bot-profile.md`](bot-profile.md) cites `server/index.ts:7713` for the
  `/setup` gate. At `238f2c67e` the line is `:7721`.
- New in this file, in no earlier research:
  - the command table of the CLI, and the order that chooses the target
    server.
  - the bot-shell rule, access tokens and `connect`.
  - `run`, `wait`, the tree stop, `export`, the team file and `team apply`.
  - the container launcher and the server update button.
  - the service files in full.
  - the proof that the machine roster does not exist.

## 1. In short

The reference project is a desktop app first. Its bot server is a Node
program, `server/index.ts`. The desktop app starts it as a child. The same
server can also run with no desktop: on a server machine, in a container
or in a terminal. This file is about that second way.

Special terms, each explained one time:

- **The CLI.** The command `openmausbot` (or `npx openmausbot`). One
  program has two halves. The **classic commands** (`serve`, `start`,
  `setup`, `pair`, `service`, ...) start and manage a server on this
  computer (`server/cli.ts`). The **headless verbs** (`login`, `run`,
  `wait`, `send`, `team apply`, ...) talk to a running server over HTTP
  (`server/headless/`). "Headless" means "with no window".
- **`serve`.** The classic command that starts the server as a child
  process and waits until it answers. It prints how to reach the server,
  and it stays in the foreground until the server ends
  (`server/cli.ts:669-893`).
- **`start`.** The guided form of `serve`. It asks the setup questions the
  first time and then runs `serve` (`server/cli.ts:908-972`).
- **Supervisor.** The program that starts the server again when it stops.
  The plan of the reference wanted one shared supervisor,
  `server/supervisor.ts`. It does not exist. Four programs do the job, each
  in its own way (section 3.5).
- **Restart policy.** The rule that says when a supervisor starts the
  server again (`server/restart.ts:25-45`). Exit code 75 asks for a new
  start at once. Exit code 70 and the crash signals start the server again
  after a pause that grows.
- **Service.** A program that the operating system starts at boot or at
  login and starts again when it stops. On Linux the manager is
  **systemd** and the file is a **unit**. On macOS the manager is
  **launchd** and the file is a **plist**. `openmausbot service install`
  writes one of these files and prints the commands to install it
  (`server/service-cli.ts:59-101`).
- **Loopback trust.** How much the server trusts a request from this
  computer with no sign-in: `owner` or `service`
  (`server/request-auth.ts:88-119`). security-model.md section 3.2 has the
  rules.
- **Bot shell.** A shell that an engine opens for a bot. The CLI finds out
  that it runs in one from 7 environment markers. There it acts as the bot
  and never uses the person's saved sign-in
  (`server/headless/bot-shell.ts:8-12`).
- **Job.** The work that one message starts: the turn of the bot, and each
  hand-off to a teammate that the bot waits for. `run` waits until the job
  ends (`server/job-view.ts:91-141`).
- **Machine roster.** In the plan, a list of all installations of one
  person, each "online", "stale" or "unreachable"
  (`docs/superpowers/plans/2026-08-31-05-headless-harness.md:170-181`). It
  was never built (section 3.21).

What the reference does, in six points:

1. **`serve` runs the server as a child.** It is not an import in the same
   process. The CLI polls `/api/health` each 250 ms for at most 60 s, and
   it accepts only an answer with the process id of its own child
   (`server/cli.ts:270-275`, `:808-821`).
2. **Four supervisors with two policies.** `serve` in a terminal, the
   container launcher and the Cloud home use `server/restart.ts`. The
   desktop app uses its own policy and ignores the exit code
   (`electron/server-supervisor.mjs:73-82`). Under a service, the service
   manager is a second layer above `serve`.
3. **The service file is a draft.** `service install` writes the unit or
   plist next to the data and prints the `sudo` or `launchctl` lines. It
   runs none of them (`server/service-cli.ts:91-101`). The unit restarts the
   server after every exit (`Restart=always`, `server/service-unit.ts:52`;
   `:53` at `551b3a887f`, see "Changes up to `551b3a887f`", item 5.4),
   and it sets no loopback trust, so the server trusts each local program
   as the owner (`server/request-auth.ts:119`).
4. **The CLI client chooses a server in a fixed order.** A token file or
   `OPENMAUSBOT_TOKEN` first, then `--url`, `--port`, `OPENMAUSBOT_URL` and
   `OMB_PORT`, then the saved current server, then a probe of three local
   ports (`server/headless/client.ts:52-123`). A saved sign-in goes only to
   the address where it was made.
5. **`run` waits for a whole job.** It sends one message with a send id.
   Then it long-polls the job view of the server. It stops when the job
   ends, when the job needs a person, or at the time limit (30 minutes by
   default) (`server/headless/run.ts:87-129`, `server/headless/main.ts:203`).
6. **What the plan promised and did not build.** `server/supervisor.ts`,
   `server/host-adapter.ts`, `server/serve.ts`, `GET /api/machine`, the
   machine roster, `build/openmausbot.service`,
   `build/com.openmausbot.serve.plist` and `docs/headless.md` never existed
   in any branch of the clone (`git log --all` is empty for each).

For our plan: decision D10 makes the product a desktop app, and
`docs/plan/README.md:407-408` says that no HTTP server is in the steps. So
the CLI client and the service files have no place in the plan now. Three
parts touch step 7:

- the signals that stop the core.
- one shutdown state for a stop and a fatal error.
- the exit status with one meaning for each code.
 Section 8 gives the proposals.

## Changes up to `fa1a92378` (after v0.1.187)

From `238f2c67e` (the tag v0.1.187) to `fa1a92378` (2026-11-30, upstream
`main`), the commits of the table change this feature. This file was read
at `238f2c67e`, so no commit before the tag is missing. Each line number in
this section is at `fa1a92378`. Each commit of the table is in the tag
v0.1.190 (`git describe --contains`). v0.1.188 and v0.1.189 have version
commits (`a81454074`, `65a5e2070`) but no tag in the clone or in the
upstream project (changed in v0.1.190: this section first said that no
commit of the table was in a release). The table gives the net change
(`git diff 238f2c67e fa1a92378`). For each commit, the net diff of its files
is the same as the commit, with one exception. The base text of `67fe88bcc`
is older ("get a new one with openmausbot connect"). Its merge keeps the
text of `238f2c67e`, so only the plural changes.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The terminal pairing block checks the link against the rule of the phone app. The app refuses, for example, plain http to a Tailscale address in 100.64/10, a bare machine name, a `.home.arpa` name or a public name (`src/components/ServerPairingCard.test.ts:122-125`). For such a link the QR stays, because a phone camera opens it in the browser. The phone line says "scan with your camera to open it in the browser". Two new lines say "The MausBot app can't connect to <host>. It needs HTTPS, a home Wi-Fi address or a .ts.net name:" and name `<prefix> serve --lan` and `<prefix> serve --tailscale`. `pair`, `serve` and the phone step of the wizard print this block | `7479711c3`, test `750541796` | v0.1.190 | `server/cli-pairing.ts:5`, `:52`, `:56`, `:59-62`; caller `server/cli.ts:350-361`; test `server/cli.test.ts:132-141` | 3.2 (step 15), 5 (point 1), 6 |
| The rule of the phone app is a new function of the shared phone package, `phoneAppAcceptsLink`. It accepts each `https:` link. Over plain `http:` it accepts only `localhost`, `*.local`, `*.ts.net`, the IPv4 ranges 127/8, 10/8, 169.254/16, 172.16/12 and 192.168/16, `::1`, and the IPv6 ranges fe80::/10, fec0::/10 and fc00::/7. A link that does not parse is refused. The rule of the desktop app (`isPrivateHost`) stays wider. It also accepts 100.64/10, `*.home.arpa` and a bare machine name | `7479711c3` | v0.1.190 | `packages/phone-protocol/src/pairing-code.ts:111-135`; `electron/server-address.mjs:32-44`; `apps/docs/content/docs/self-hosting/networking.mdx:26` | 3.2 (step 15), 5 |
| The desktop app uses the same rule. Before, the dialog showed a phone QR for each link with no check. In the dialog "Pair a phone" and in Settings → Devices → Add a phone, a link that the phone app refuses gets no QR. The dialog shows the typed code and the text `phone.code.appRefusesAddress`: "The {app} app can't connect to {host}. It needs an HTTPS address, a home Wi-Fi address like 192.168.1.20, or a Tailscale name ending in .ts.net. Open this page at one of those, then make a new code." The subtitle and the same-Wi-Fi note are hidden then. A code for another computer does not change | `7479711c3`, test `750541796` | v0.1.190 | `src/components/ServerPairingCard.tsx:76-85`, `:218-220`, `:232-234`, `:242`, `:256`; `src/components/devices/PairCodePanel.tsx:183`, `:193`, `:195`, `:197-201`; `src/locales/en.json:5175`; test `src/components/ServerPairingCard.test.ts:120-131` | 5 (point 6) |
| `run --export DIR --wait none` is a usage error (exit 2): "--export needs --wait job or --wait turn", with the hint "run openmausbot help run". The check comes before the folder check and before any request. Before, `run` checked the folder, sent the message, exited 0 and exported nothing, although the help says that `--export` writes the job "once it ends" (`server/headless/main.ts:94`) | `4facb41d2`, test `f231f54fe` | v0.1.190 | `server/headless/run.ts:3`, `:172-174`; `server/headless/args.ts:9`, `:36`; test `server/headless/run.test.ts:110-117` | 3.15 (steps 1.2 and 1.6), 6 |
| The headless `doctor` says "expires in 1 day", not "1 days", when a saved session has one day left. The rest of the warning does not change: "sign in again with openmausbot login (a script: openmausbot token create)" | `67fe88bcc` | v0.1.190 | `server/headless/commands.ts:44-47` | 3.20 (a new fact, point 9) |
| `computers sleep BOT` for a bot with a VPS computer now stops a container that this server made, also when it fails the usable check: no image, an image that does not match, a network that is not private, mounts, or security that is not hardened. A container that this server did not make still gets 409. A container that does not run still gets 409 "The VPS container is not running". Before, the stop also called `assertUsableContainer`, so such a container could not be stopped. The same change applies to the idle stop of the server, and the commit also logs a failed idle stop and retries the start-up recovery of idle timers. Those parts are in no research file (see below) | `cc323f76d` | v0.1.190 | `server/vps-computer.ts:764-772`, `:992-1004`; the route `server/index.ts:14892`, `:14919-14920`; the verb `server/headless/fleet.ts:71`, `:312-313`, `:348-352`; test `server/vps-computer.test.ts:1111` | none: this file does not describe `computers sleep`. A new fact for section 3 |

**Lines that moved.** The commits above move lines that older sections of
this file cite at `238f2c67e`. The facts do not change.

- `server/headless/run.ts`: each line after `:171` moves down by 2.
  `:165-223` is `:165-225`. `:173` is `:175`. `:177` is `:179`.
  `:182-190` is `:184-192`. `:208-210` is `:210-212`. `:225-243` is
  `:227-245`. The lines before `:172` do not move.
- `server/headless/commands.ts`: each line after `:45` moves down by 1.
  `:134-140` (section 4.7) is `:135-141`.

**The phone step of the wizard.** It prints the same pairing block. Its
three routes give an HTTPS address, or, when `tailscale serve` cannot
front the server, `http://<MagicDNS name>:<port>`
(`server/cli.ts:746-751`, `server/tailscale.ts:123-135`,
`electron/tailnet.mjs:88-91`). The phone app accepts both
(`packages/phone-protocol/src/pairing-code.ts:123`, `:126`). So the new
lines do not show there when the name ends in `.ts.net`.
[`onboarding.md`](onboarding.md) owns the wizard.

**An Android invite skips the check.** When the phone is Android and an
invite link exists, the block shows the invite QR and does not call the new
rule (`server/cli-pairing.ts:51-52`). The test covers only the path without
an invite (`server/cli.test.ts:132-141`). Whether the Android app refuses
the same addresses is not in the clone.

**Other features of these commits.**

- [`security-model.md`](security-model.md) owns pairing in general. Its
  section 9 lists `ServerPairingCard.tsx` as not read. This file records
  the desktop part of `7479711c3` only because it applies the same rule as
  the terminal.
- [`localization.md`](localization.md) owns `src/locales/en.json`. The
  commit adds one string, `phone.code.appRefusesAddress` (`:5175`).
- [`engines-and-accounts.md`](engines-and-accounts.md) owns both doctors
  (section 3.20). `67fe88bcc` changes one warning of the headless
  `doctor`.
- VPS desktops (a remote SSH server as the computer of a bot) have no
  research file. The rows `byo-vps.md` and `vps-recovery.md` of
  [`reference-features.md`](../reference-features.md) are open.
  [`bot-box.md`](bot-box.md) reads only `server/vps-computer-rpc.ts`.
  `cc323f76d` also does these things:
  1. A failed idle stop writes a warning with the bot, the SSH alias, the
     retry delay and the error (`server/host/vps-idle.ts:84-91`).
  2. At start, the recovery of idle timers logs `inventory.problem` when the
     VPS list is not available. When the VPS is not reachable, it tries
     again 5 times, after 30, 60, 120, 240 and 480 s
     (`server/host/vps-idle.ts:20-21`, `:113-147`). `recover()` and
     `cancelAll()` cancel a retry that waits (`:149-157`). Tests
     `server/host/vps-idle.test.ts:83-200`.

## Changes up to `54a74441f` (v0.1.190)

This file was read at `238f2c67e`, and the section before adds the commits
up to `fa1a92378`. This section covers the commits from `fa1a92378` to
`54a74441f` (2026-12-01, the tag v0.1.190) that the main session gave to
this file. It also gives two facts of commits between `238f2c67e` and
`fa1a92378` that the section before did not have (items 6 and 7). Each line
number in this section is at `54a74441f`. Each commit of the range is in
the tag v0.1.190.

**The owned commits of this file in the range:**

- `79fe19001`: item 1. `5ff42b7bc`: item 2. `82e5a4ea3`: item 3.
- `087b3a950`, `ac8d1760c`, `1b2125007` and `cd06102e6`: item 4. Their
  reader also owned [`event-bus-fold.md`](event-bus-fold.md), which has the
  server side of the bus.
- `8cba0e195`: a test line only. It moves lines of
  `src/components/ServerPairingCard.test.ts` (below).
- These commits change no statement of this file:
  - `3bd372ce5`: the companion (the sidecar that the phone app reaches)
    reads `OMB_COMPANION_EXTRA_URL`, a list of HTTPS origins split by
    commas or new lines. It shows each origin to a phone after the managed
    hosted route, with priority 50 and up, and at most 8 addresses in all
    (`companion/src/endpoints.ts:16`, `:52-59`, `:80-83`). A bad value stops
    the companion at start (`companion/src/index.ts:97`). No research file
    covers the companion.
  - `f42402d85`: the companion lets a paired phone read
    `GET /api/threads/<id>/goals` (`companion/src/routes.ts:186`).
  - `921f92144`, `81d0d08df`: the companion cuts a long mDNS name at whole
    code points, so an emoji at the 63-byte limit stays valid
    (`companion/src/mdns.ts:330-354`).
  - `aa2b6ab68`, `42f613ed9`: the connector records no body in its audit
    when a pairing request body is over 64 KiB
    (`connector/src/home-requests.ts:9-12`, `:77-93`). Before, it could
    record a body with a gap.
  - `6fc6ce586`: a "time ago" text of a paired device says "1 d ago", not
    "24 h ago" (`src/lib/pairing-time.ts:13-15`).
  - `d0f3174be`, `02df6d441`, `e5b5b101f`, `a74d3921b`, `cf47c6cb8`,
    `cba579094`: changes inside `server/index.ts` that this file does not
    describe. Three of them only fold lines, so that the file stays at its
    size cap of 15,157 lines (`scripts/testing/file-size-ratchet.test.ts:19`).

**The changes:**

1. **`threads archive` and `threads unarchive`** (`79fe19001`).
   1. Two new verbs: `threads archive BOT THREAD…` and `threads unarchive
      BOT THREAD…` (`server/headless/args.ts:96-97`, `:174`,
      `server/headless/main.ts:67`, `:74-75`, `:177`). The verb table now
      has 46 keys (`server/headless/args.ts:79-155`).
   2. For each id, the CLI sends one `PATCH
      /api/bots/<bot>/tasks/<thread>` with `{archivedAt: Date.now()}` or
      `{archivedAt: null}`, one after the other
      (`server/headless/fleet.ts:312-316`). The JSON answer is `{ok,
      action, bot, archived | unarchived: [ids]}` (`:317-321`).
   3. An unknown id is exit 7, and no id is exit 2 (`:305-310`). A repeated
      id is sent one time (`:306`).
   4. There is no rollback. When a PATCH fails in the middle, the ids before
      it stay archived (`:314-316`).
   5. The two verbs take no `--dry-run` and no `--yes` (`args.ts:96-97`).
      They do not call `confirmPlan`, so they skip its rule "name the
      server it is for" (`fleet.ts:153-155`). So `threads archive` runs on a
      server that only the port probe found, but `threads delete` does not.
      The client refuses a probe-found server for a verb that changes
      something only under `control-omb` (`server/headless/client.ts:95-97`,
      `scripts/control-omb.ts:119`). The two verbs are in `MUTATING_VERBS`
      (`args.ts:162`).
   6. `threads list` now marks an archived thread: `archived: true` in the
      JSON, and the state "archived" in the table (`fleet.ts:292`, `:295`).
   7. The server takes `archivedAt: null` (unarchive), or a finite number
      of 0 or more. Any other value is 400
      (`server/routes/tasks.ts:347-350`).
   8. Test: `server/headless/login.e2e.test.ts:132-142` (archive, unarchive,
      exit 7 and exit 2).
   9. No problem of `changelog.md` section 5. The verbs give the CLI the
      Archive of the app (`docs/headless-cli.md:147`). The release of the
      first Archive of a thread is not checked here.
2. **The launchd plist finds `~/.local/bin`** (`5ff42b7bc`).
   1. The `PATH` of the plist is now `<home>/.local/bin:/usr/local/bin:
      /opt/homebrew/bin:/usr/bin:/bin` (`server/service-unit.ts:90-91`).
      Section 4.4 changes.
   2. The reason: the native installer of the Claude CLI puts `claude` in
      `~/.local/bin`. Under the service the engines showed as unavailable
      (commit message, upstream issue #4935).
   3. The systemd unit still sets no `PATH`. Its `Environment=` lines are
      only `HOME`, `OMB_DATA_DIR` and the optional `OMB_CLI_PREFIX`
      (`server/service-unit.ts:48-50`).
   4. The test now checks the full `PATH` (`server/service-unit.test.ts:47-48`).
   5. The problem of `changelog.md` section 5: "Sign-in to an engine, and
      engine CLIs that change". An engine CLI that moved to a new folder
      made the engines unavailable under a service. The fix is for macOS
      only.
3. **The phone step says 10 minutes** (`82e5a4ea3`). The phone step of the
   terminal setup said that the code "expires after five minutes". It now
   says "10 minutes" (`server/cli-phone-setup.ts:130`). The code did not
   change: a pairing code lives `PAIRING_CODE_TTL_MS`, 10 minutes, unless
   the caller gives `ttlMs` (`server/sessions.ts:25`, `:385`). The text is
   still typed by hand next to the constant. [`onboarding.md`](onboarding.md)
   owns the wizard.
4. **A direct browser gets live updates over a WebSocket** (`087b3a950`,
   `ac8d1760c`, `1b2125007`, `cd06102e6`). A **direct browser** is a web
   page that reaches the server over the network, not through the desktop
   app or the phone relay.
   1. One function serves both transports on `/api/events`
      (`server/routes/event-feed.ts:12-13`). The server writes to one
      interface, `EventWriter {send(kind, json, id?), close()}` (`:7-10`).
   2. A request with no upgrade gets SSE, as before (`:17-29`). The CLI verb
      `events` sends a plain GET with `accept: text/event-stream`
      (`server/headless/events.ts:93`). So the CLI stays on SSE. Section
      3.17 does not change.
   3. The server refuses the socket with 403 unless the caller has a
      session from a cookie, the request has an `Origin` header of the same
      origin, and the session is live (`event-feed.ts:31-33`). The check of
      the header is needed: `isSameOrigin` says yes when there is no
      `Origin` (`server/request-auth.ts:236`). A loopback caller that the
      server trusts as the owner never gets a socket.
   4. The socket only receives. A message from the browser closes it
      (`event-feed.ts:61`), and a message has at most 128 bytes (`:14`).
      Commands stay on HTTP.
   5. Each send closes the socket when it is not open, when more than
      4 MiB wait in its buffer, or when the session has expired
      (`:47-51`). A `screen` frame is dropped while anything waits in the
      buffer. A frame goes as `{"id":"STREAM:SEQ","frame":{...}}`, or with
      no `id` for a frame outside the sequence (`:52`).
   6. All streams share one heartbeat timer for each interval
      (`server/sse-fanout.ts:59-86`). The interval is 15 s, or
      `OMB_SSE_HEARTBEAT_MS` (`server/index.ts:4650-4654`). At each beat,
      a session that is no longer live closes its socket and its SSE stream
      (`event-feed.ts:55-58`, `sse-fanout.ts:109-110`). A tick that throws
      is dropped by an empty `catch {}` (`sse-fanout.ts:66-68`).
   7. A revoked session closes each of its streams at once, on both
      transports (`closeSessionStreams`, `server/index.ts:4617-4630`). An
      expired session is different. The socket checks the expiry at each
      send (`event-feed.ts:48`). An SSE stream finds it only at the next
      beat, through `sessions.isLive` (`server/sessions.ts:706-708`). So an
      expired SSE stream can get frames for up to 15 s.
   8. A replay after a reconnect now goes through `client.send`, the same
      path as a live frame. So it gets the 4 MiB check, and it stops at a
      closed stream (`server/index.ts:14417-14423`). The `hello` frame has
      no id (`:14416`).
   9. The browser side: a direct browser tries the socket first. The
      desktop window, a link through the phone relay, and a page on
      `localhost`, `127.0.0.1` or `[::1]` never try it
      (`src/lib/websocket-events.ts:4-8`). The socket counts as open only
      after a valid `hello`, within 3 s while the page is visible and
      online (`src/lib/live-events.ts:253`). A page falls back to SSE for
      the rest of its life after one miss when no socket worked there
      before, else after three misses in a row (`:239-251`).
   10. The verification page `docs/verification/websocket-browser.md` (20
      lines) says the same (`:3-14`). Its check is
      `OMB_CDP_CHROME=/usr/bin/chromium node scripts/verify-websocket-feed.ts`.
      It covers the authorization, the heartbeat and the revocation
      (`:16-20`).
   11. **A document and a comment disagree with the code.**
       `docs/verification/websocket-browser.md:9-12` and the comment at
       `src/lib/live-events.ts:236-238` give "one on this computer that is
       not paired" as a browser that tries the socket and misses. Since
       `ac8d1760c`, a page on a loopback host never tries it. A page of this
       computer that uses a LAN address still tries, misses one time and
       uses SSE (inference from `:247`, not run).
   12. Inside this range the feature changed three times. `087b3a950` added
       the socket with SSE as the fallback. `0b5948099`, on the same day,
       made it the only transport and showed the pairing page to a loopback
       browser. The merge `7a6d13c2b` brought the fallback back with the
       rule of point 9, and `ac8d1760c` left out the loopback pages. The net
       diff has none of the lines of `0b5948099`.
   13. Tests: `server/routes/event-feed.test.ts:11` (a stalled socket is cut,
       and a healthy SSE stream keeps its frames) and `:52` (the shared
       heartbeat, `1b2125007`). `cd06102e6` makes the fallback test step the
       fake clock to each reconnect (`src/lib/live-events.test.ts:671`).
   14. The problems of `changelog.md` section 5: "A feature added, then
       removed or reversed" (point 12), "One slow or stuck part blocks all
       the others" (a stalled socket is cut, and a replay is bounded), and
       "Tests that fail by chance" (`cd06102e6`).
5. **The list of private files has 13 names** (`2576853d6`). The doctor
   checks the mode of these files (`server/doctor/checks/secret-modes.ts:10-18`).
   `2576853d6` adds `boat-sign-in.json` (`:17`). Section 3.20 changes. It
   still has no `messages.db-wal` and no `messages.db-shm`, and Windows is
   not checked (`:28`).
6. **Four more private files, before this range** (`9439adb87`, between
   `238f2c67e` and `fa1a92378`). That commit added the three files of the
   Vault (`logins-key`, `logins.json.enc`, `member-secrets.json.enc`) and
   `mcp-oauth.json` (`secret-modes.ts:13`, `:15`). The section before did
   not have it. So the list had 12 names at `fa1a92378`.
7. **The Tailscale share uses the LAN listener** (`83e3a7848`, between
   `238f2c67e` and `fa1a92378`). The rule of `OMB_LAN` did not change: the
   server listens on `0.0.0.0` and closes a connection unless both ends are
   private, else on `127.0.0.1` (`server/lan-address.ts:53-59`). But the
   Tailscale share now gets the address of the main listener
   (`server/index.ts:774`). When that listener is on `0.0.0.0` with the same
   port, each tailnet IPv4 address of a local interface is "covered". The
   share opens no listener of its own for it, and closes one that it had
   (`server/tailnet-listener.ts:150-160`). So with LAN mode on, tailnet IPv4
   traffic goes through the LAN listener and its check of private ends.
   Section 4.2 changes.

**Lines that moved.** The older sections cite these lines. A fact changes
only where an item above or a mark "(changed in v0.1.190)" says so.

- The sections at `238f2c67e`, now at `54a74441f`. Each line was checked by
  its text:
  - `server/index.ts` (15,210 lines, now 15,157): `:669` is `:670`.
    `:758-769` is `:759-770`. `:7603` is `:7589`. `:7721` is `:7708`.
    `:8173-8175` is `:8156-8158`. `:8739` is `:8723`. `:9355` is `:9338`.
    `:11905` and `:11908` are `:11884` and `:11887`. `:15075` is `:15022`.
    `:15196` is `:15143`. `:15209` is `:15156`. `:15210` is `:15157`.
    `:4660-4680` (the stream id) is `:4647-4649`. The handler of
    `/api/events` is `:14402-14425`.
  - `server/request-auth.ts`: `:649-650` is `:653-654`. `:755-756` is
    `:759-760`. `:88-119` does not move.
  - `server/headless/args.ts` (274 lines, now 276): `:79-153` is `:79-155`.
    `:227-236` is `:229-238`. `:266-274` is `:268-276`.
  - `server/headless/main.ts` (242 lines, now 245): `:203` is `:206`.
    `:222-229` is `:225-232`.
  - `server/headless/fleet.ts` (358 lines, now 370): `:313-316` is
    `:325-328`.
  - `server/headless/login.e2e.test.ts` (172 lines, now 181): `:161` is
    `:170`.
  - `docs/headless-cli.md` (569 lines, now 570): `:230` is `:231`.
  - `server/routes/bot-patch.ts`: `:589-590` is `:617-618`.
  - `server/routes/bot-skills.ts`: `:33` is `:43`.
  - `server/service-unit.test.ts`: 148 lines, now 150.
  - `server/engine-records.ts`: 283 lines, now 284. `:1-10` does not move.
  - `scripts/bundle-server.mjs`: 183 lines, now 217.
- The section "Changes up to `fa1a92378`" (lines at `fa1a92378`):
  - `server/headless/main.ts:94` is `:97`.
  - `server/headless/fleet.ts:312-313` is `:324-325`. `:348-352` is
    `:360-364`. `:71` does not move.
  - `server/index.ts:14892` is `:14849`. `:14919-14920` is
    `:14876-14877`.
  - `src/components/ServerPairingCard.test.ts:120-131` is `:121-132`.
    `:122-125` is `:123-126`.
  - `src/locales/en.json:5175` is `:5212`.

## Changes up to `b73c43d5e` (v0.1.192)

This section reads the backend commits from `54a74441f` to `b73c43d5e`
(2026-12-02, the tag v0.1.192) that change the server with no desktop.
The clone has no tag v0.1.191. Each line number in this section is at
`b73c43d5e`.

1. **`ws` 8.23.0 in the server and the relay** (`fca6bf9f7`). The version
   goes from 8.22.0 to 8.23.0 (`package.json:152`, `relay/package.json:11`).
   The commit message is the only source for the reason: "memory
   exhaustion via unbounded automatic pong responses
   (GHSA-37g9-w4hg-h9qr)". The advisory itself was not read. No source
   file changed. No server or relay file sets `autoPong`, so each socket
   answers a ping by itself. Only a relay test turns it off
   (`relay/test/splice.test.ts:123`).
   - The servers of `ws` and their `maxPayload`: the event feed `/api/events`
     128 bytes (`server/routes/event-feed.ts:14`); the phone screen 4 KiB
     (`server/routes/phone-screen.ts:17`, `:98`); the desktop views 512 KiB
     (`server/browser/desktop/views.ts:39`, `:162`); the browser viewers
     64 KiB (`server/browser/viewers/stream-v2.ts:39`, `:257`); the device
     links `MAX_CHUNK + 4` (`server/device-links.ts:37`, value not read);
     the relay 70,000 bytes (`relay/src/server.ts:68-75`,
     `relay/src/config.ts:50`). Each sets `perMessageDeflate: false`.
   - Ours: no crate of our plan is a WebSocket server, and the plan sets no
     limit of a message, a frame or a control frame. P836 decides if a
     server comes. When a crate is chosen, check that it bounds the replies
     to control frames, and set a message limit as the reference does.
2. **The private port of the desktop** (`0e546223d`). A server with no
   desktop has no `process.parentPort`, so `desktopParent` is `undefined`
   and nothing is kept (`server/parent-port.ts:71-74`; test
   `server/parent-port.test.ts:161-163`).
   [`composition-root.md`](composition-root.md) has the dispatcher.
3. **The long poll of jobs no longer holds the process open**
   (`09cc1bf48`, another worktree). The interval of the recheck gets
   `unref` (`server/routes/jobs.ts:146`). `JOB_WAIT_MAX_MS` does not move
   (`:13`).
4. **Lines that moved.** `server/index.ts` has 4 fewer lines from
   `54a74441f:1402` (15,153 lines). `server/request-auth.ts` has one more
   line after `54a74441f:523`, a comment of `66687f49f` (786 lines).

| Cite at `54a74441f` | Line at `b73c43d5e` |
|---|---|
| `server/index.ts:4650-4654`, `:4617-4630`, `:4647-4649`, `:4660-4680` | `:4646-4650`, `:4613-4626`, `:4643-4645`, `:4656-4676` |
| `server/index.ts:14417-14423`, `:14416`, `:14402-14425`, `:14849` | `:14413-14419`, `:14412`, `:14398-14421`, `:14845` |
| `server/index.ts:7589`, `:7708`, `:8156-8158`, `:8723`, `:9338` | `:7585`, `:7704`, `:8152-8154`, `:8719`, `:9334` |
| `server/index.ts:11908`, `:11887`, `:15022`, `:15143`, `:15156`, `:15157` | `:11904`, `:11883`, `:15018`, `:15139`, `:15152`, `:15153` |
| `server/index.ts:670`, `:759-770`, `:774` | same lines |
| `server/request-auth.ts:653-654`, `:759-760` | `:654-655`, `:760-761` |
| `server/request-auth.ts:88-119`, `:236` | same lines |
| `server/routes/jobs.ts` (161 lines) | 162 lines |

## Changes up to `eb9059671` (v0.1.193)

This section reads the backend commits from `b73c43d5e` to `eb9059671`
(2026-12-03, the tag v0.1.193) that change the server with no desktop. Each
line number in this section is at `eb9059671`. Each commit here is in the
tag v0.1.193. The commits are `093bde4dd` and `c08ab31bb` (2026-12-02).
The version commit `178c9c647` changes no cited fact.

1. **`send` tells where to wait from** (`093bde4dd`).
   1. Before this commit, `send` printed `wait --thread X` with no
      `--since`. A wait with no `--since` sees only the work that is open
      at that time. So a turn that ended before the wait began was
      reported as `idle`, not as its real outcome (the commit message).
   2. Now `send` keeps the receipt of the send. When the receipt has the
      server time `at` of the stored message, the result gets `since` with
      that value (`server/headless/commands.ts:146-147`).
   3. The hint line is `Follow it with: openmausbot wait --thread <id>
      --since <at>` (`:151`). A receipt with no `at` gives the old hint
      with no `--since`.
   4. The test: `server/headless/send.test.ts:62-70`. The commit message
      says that the e2e test of thread titles failed 8 times of 8 on the
      main branch before this commit.
   5. Release problem: "Tests that fail by chance, and a red main branch"
      of section 5 of `changelog.md` (v0.1.77, v0.1.99). The effect for a
      person is a wait that reports the wrong outcome. The commit fixes the
      problem. It does not repeat or reverse an older fix.
2. **A new conversation with a send id is made one time only**
   (`c08ab31bb`).
   1. `send --task new --send-id X` and `run --send-id X` now give the
      send id to the tool `create_task`
      (`server/headless/commands.ts:139`, `:144`;
      `server/headless/run.ts:178-179`;
      `server/headless/context.ts:96-105`).
   2. The tool takes an optional `send_id` of 16 to 80 characters
      (`scripts/mcp-server.ts:338`). It posts `{title, sendId}`
      (`:987-988`).
   3. The server makes a key for the create. The key is the SHA-256 of
      `[owner id, caller, send id]`, in base64url
      (`server/send-idempotency.ts:16-24`). The caller is the session of
      the person, or the loopback trust and the companion device. A bad
      send id gives 400 (`:8-14`).
   4. `POST /api/bots/:id/tasks` looks for a thread of the bot with the
      same key (`server/routes/tasks.ts:212-213`). When it finds one, it
      answers 200 with that thread, or 403 for a Cloud thread that the
      caller may not see (`:214-218`). This check comes before the check of
      the folder (`:219-225`). So a retry still finds its thread after the
      folder moved. A new thread stores the key and answers 201
      (`:232-236`). Rooms do the same
      (`server/routes/channels.ts:200-211`).
   5. No `await` runs between the search and the create. So two parallel
      calls get one thread and one message. The e2e test runs two `send`
      calls at the same time (`server/headless-cli.e2e.test.ts:46-63`).
   6. An older server ignores `sendId`. The tool then sees no
      `creationKey` in the answer and adds a warning: "The server created
      the task without applying send_id. Retrying create_task may create
      another conversation." (`scripts/mcp-server.ts:998`). The CLI stops
      before it sends, with the hint "Use --task <id> with the same
      --send-id to send your message" (`server/headless/context.ts:101-102`).
   7. `run --send-id X` also waits from the first send. It takes
      `since` as the smaller of the job time before the send and the
      server time of the stored message (`server/headless/run.ts:180`,
      `:194`). Test: `server/headless/run.test.ts:74`, "reuses a keyed
      conversation and waits from the original send on retry".
   8. With no `--send-id`, the CLI still makes a random id at each call
      (`server/headless/context.ts:142`, `server/headless/run.ts:181`). So
      a second run still opens a new conversation and sends again.
   9. The guide says: choose one `--send-id` for each work item. The CLI
      reuses the conversation "even after a server restart" while that
      conversation exists (`docs/headless-cli.md:166-170`).
   10. Release problem: "The same work done or delivered two times, or
       lost" (v0.1.74, v0.1.83). The commit fixes it for a retry with a
       send id. It does not fix it for a retry with no send id.
   11. Sections that it changes: 3.15, 4.7 and 8.1. P842 of
       [`../../plan/headless-server.md`](../../plan/headless-server.md)
       gets new facts.
3. **The long poll of jobs** (`04f2f824b`, read only because this file
   cites `server/routes/jobs.ts`). A session that ended during the hold
   now gets its 401 text from the shared error list
   (`userError("serverError.auth.sessionRevoked")`, `:154-157`). One import line
   moves the lines below line 9. `JOB_WAIT_MAX_MS` is at `:14`, and the
   `unref` of the recheck is at `:147`. The file has 164 lines.
4. **Commits outside this update change section 3.12.** The default of the
   bots' sandbox for a self-hosted server changed in the same range. It
   changes the comment of `server/routes/update-check.ts` and the answer of
   `GET /api/health/engines`. Another group reads that commit. This file
   keeps its old text in section 3.12 until that update.
5. **Lines that moved.** `server/index.ts` has 15,152 lines (15,153 at
   `b73c43d5e`). `server/request-auth.ts` has 798 lines (786 at
   `b73c43d5e`). Commits of other groups moved these lines. The table
   gives the new places of the cites of the section "Changes up to
   `b73c43d5e`".

| Cite at `b73c43d5e` | Line at `eb9059671` |
|---|---|
| `server/index.ts:670`, `:759-770`, `:774` | `:671`, `:760-771`, `:775` |
| `server/index.ts:4613-4626`, `:4643-4645`, `:4646-4650`, `:4656-4676` | `:4614-4627`, `:4644-4646`, `:4647-4651`, `:4657-4677` |
| `server/index.ts:7105-7140`, `:7585`, `:7704`, `:8152-8154` | same lines |
| `server/index.ts:8719`, `:9334`, `:11883`, `:11904` | `:8717`, `:9331`, `:11882`, `:11903` |
| `server/index.ts:14398-14421`, `:14412`, `:14413-14419`, `:14845` | `:14397-14420`, `:14411`, `:14412-14418`, `:14844` |
| `server/index.ts:15018`, `:15139`, `:15152`, `:15153` | `:15017`, `:15138`, `:15151`, `:15152` |
| `server/request-auth.ts:88-119`, `:119` (the owner default) | `:91-122`, `:122` |
| `server/request-auth.ts:236`, `:654-655`, `:760-761` | `:239`, `:665-666`, `:772-773` |
| `server/headless/context.ts:134` (the random send id) | `:142` |
| `server/headless/run.ts:165-223` (`run`), `:182-190`, `:208-210` (the `idle` reason), `:225-243` (`wait`). These are cites of an older commit, not of `b73c43d5e` | `:165-227`, `:183-191`, `:212-214`, `:229-247` |
| `server/routes/jobs.ts:13`, `:146` | `:14`, `:147` |

## Changes up to `26a102f16` (v0.1.195)

This section reads the backend commits from `eb9059671` (the tag v0.1.193)
to `26a102f16` (2026-12-05, the tag v0.1.195) that change the server with
no desktop. Each line number in this section is at `26a102f16`. The
release v0.1.194 has `40d92c8e76`. The release v0.1.195 has the others.
[`security-model.md`](security-model.md) has the trust rules of the same
commits.

1. **`serve --tailscale` uses another HTTPS port when 443 is taken**
   (`40d92c8e76`).
   1. `serve` gives the list `DEFAULT_HTTPS_SERVE_PORTS` to
      `tailscaleServe` (`server/cli.ts:747`). The release note gives the
      list: 443, then 8443, then 10000.
   2. `tailscaleServe` reads `tailscale serve status --json`. It takes
      the first port of the list that is free (`server/tailscale.ts:208-217`).
   3. When no port is free, the failure is `other-server`
      (`server/tailscale.ts:215`). That is the same code as "another
      server already fronts this name". So the text names the wrong cause.
   4. The banner prints the real origin, with its port
      (`server/cli.ts:752`). Before, it always printed
      `https://<name>`.
   5. A machine that waits for the approval of the tailnet admin gets
      its own failure, `needs-approval` (`server/tailscale.ts:60`,
      `:74-75`, `:134`). Before, it was `not-running`.
   6. `tailscaleNetwork()` reads the tailnet, its peers and the profiles
      of `tailscale switch --list` (`server/tailscale.ts:144-155`). No
      server route calls it at the tag. The Devices window of the desktop
      uses the peers (electron, not read).
2. **A custom MagicDNS name (Headscale)** (`40d92c8e76`). With
   `OMB_TAILNET_CUSTOM_DOMAIN=1` or `true`, the tailnet share accepts a
   node name that does not end in `.ts.net`
   (`server/tailnet-listener.ts:47-49`, `:64-72`). The addresses must
   still be in the range of Tailscale (`:55-59`). The default is off.
3. **A server set up from the desktop app over ssh** (`71894e855a`,
   `e2372c018d`).
   1. The desktop app now installs a server on a machine of the ssh
      config of the person. The install code is in
      `electron/server-install.mjs`, which this file does not read. The
      wire types are in `shared/server-setup.ts`.
   2. The types give five steps: `connect`, `check`, `install`, `start`,
      `pair` (`shared/server-setup.ts:6`). The defaults are the folder
      `.openmausbot-server` and the port 8799 (`:4`).
   3. A note `linger` says that on Linux the server runs only while
      someone is signed in there (`:10-11`). A failure has a code, for
      example `ssh-auth`, `machine-musl`, `download` or `tunnel`. Its
      text is the machine's own words "with codes and tokens taken out"
      (`:31-33`).
   4. The service unit of such a server sets
      `OMB_INSTALLED_BY=desktop-ssh`. The server then reports the install
      kind `desktop-ssh` (`server/update-check.ts:16-18`, `:64`).
      `updateCommand` has no case for it, so the window shows no command
      (`:41-50`). The desktop app updates it from its row.
   5. The release note: "Set up your own server from the app, with no
      terminal. ... [The app] checks the machine, installs the server, keeps
      it running and pairs with it. You can update or uninstall it from its
      row."
4. **Share this computer with a one-time link** (`884335fc17`,
   `d9b7054e54`, `666c8540cc`, `354574410f`, `b058989368`).
   1. Two new routes make a pairing link for this server:
      `GET /api/share/addresses` and `POST /api/share/link`
      (`server/routes/share-computer.ts:116-124`). Only the owner or an
      admin may call them (`:119`).
   2. A link is "own" (admin and client) or "guest" (client only)
      (`:95-97`). A guest can chat and approve. A guest never owns the
      server.
   3. A link for a home address opens a second listener on that address
      while the link or its device lives (`server/lan-share.ts:1-3`,
      `:91-118`). The listener follows the addresses every 15 s (`:11`,
      `:128`). With `OMB_LAN=1` it opens nothing (`:92-97`).
   4. While a guest session can sign in, a server of one person's own does
      not take a move of bots and does not use a lent computer
      (`server/own-home.ts:51-52`). Its owner stays the owner (`:30-34`).
   5. [`security-model.md`](security-model.md) has the full rules.
5. **A send to a busy room tells where to wait from** (W1 `8c372723c1`,
   v0.1.194). A room send that waits in the queue now returns
   `at: queued.queuedAt` (`server/routes/channels.ts:524`, `:566`). So
   `send` prints `--since` for it too (test
   `server/headless/send.test.ts:76-78`). `send` itself did not change
   (`server/headless/commands.ts:146`, `:151`). This narrows P1259 of
   [`../../plan/headless-server.md`](../../plan/headless-server.md).
6. **Release problems of section 5 of `changelog.md`.**
   - "The same work done or delivered two times, or lost" (v0.1.74,
     v0.1.193): item 5 closes one more case of a wait that reports
     `idle`.
   - "A secret or an access right in the wrong place" (v0.1.19 to
     v0.1.193): items 2 and 4 open new doors to the server. The trust
     rules are in `security-model.md`.
   - No commit of this range reverses a change of section 6 in this
     feature. Inside the range, the share feature changed its own names
     three times on one day (`reach` to `homeAddress`, `computer|browser`
     to `own|guest`, `shared` to `guests`). No such value was released.
7. **Lines that moved.** `server/index.ts` has 15,151 lines (15,152 at
   `eb9059671`). `server/request-auth.ts` has 830 lines (798). Commits of
   other groups moved these lines. The table gives the new places of the
   cites of the section "Changes up to `eb9059671`".

| Cite at `eb9059671` | Line at `26a102f16` |
|---|---|
| `server/index.ts:671`, `:760-771`, `:775` | `:672`, `:761-772`, `:776` (the line now also builds the LAN share) |
| `server/index.ts:4614-4627`, `:4644-4646`, `:4647-4651`, `:4657-4677` | `:4612-4625`, `:4642-4644`, `:4645-4649`, `:4655-4675` |
| `server/index.ts:7105-7140`, `:7585`, `:7704`, `:8152-8154` | `:7098-7133`, `:7578`, `:7697`, `:8145-8147` |
| `server/index.ts:8717`, `:9331`, `:11882`, `:11903` | `:8710`, `:9324`, `:11880`, `:11901` |
| `server/index.ts:14397-14420`, `:14411`, `:14412-14418`, `:14844` | `:14396-14419`, `:14410`, `:14411-14417`, `:14843` |
| `server/index.ts:15017`, `:15018`, `:15138`, `:15151`, `:15152` | `:15016`, `:15017` (the line now also starts the LAN share), `:15137`, `:15150`, `:15151` |
| `server/request-auth.ts:91-122`, `:122` (the owner default) | `:95-126`, `:126` |
| `server/request-auth.ts:239`, `:665-666`, `:772-773` | `:243`, `:688-689`, `:795-796` |
| `server/routes/tasks.ts:212-213`, `:214-218`, `:219-225`, `:232-236` | `:227-228`, `:229-233`, `:234-240`, `:247-251` |
| `server/routes/channels.ts:200-211` | `:204-215` |
| `server/routes/jobs.ts:14`, `:147` (the `unref` of the recheck), `:154-157` | `:14`, `:99`, `:172-175`. The file has 182 lines |

## Changes up to `26a102f16` (v0.1.195): the Rust relay binary

This section reads the commits from `eb9059671` to `26a102f16` (2026-12-05, the tag v0.1.195) that add the Rust relay:
`6b6bc5ba67` (the binary), `e81a414a77` (the health check in each image), `a01de7b35c` (CI and the image) and the
clippy part of `8e8a96ea8e`. Each line in this section is at `26a102f16`. No release note of v0.1.194 or v0.1.195
names the relay. The relay links a phone to a host that it cannot reach directly. It is not the server with no
desktop, but it is the one server part of the reference that is written in Rust.

1. **What it is.** A second implementation of the phone relay, beside the TypeScript one in `relay/src/`. The crate is
   version 0.1.0, edition 2024, not published, one binary (`relay/rust/Cargo.toml:1-9`). The release build uses
   thin LTO, one codegen unit, stripped symbols and `panic = "abort"` (`:28-32`). It has nine modules: config, hosts,
   limits, log, metrics, server, splice, token and wire (`relay/rust/src/lib.rs:1-9`), about 4,000 lines with tests.
   The TypeScript relay has about 1,460 lines in 13 files.
2. **The crates.** Direct dependencies (`relay/rust/Cargo.toml:11-26`): `base64` 0.22, `bytes` 1, `ed25519-dalek` 2
   (no default features, `fast`), `futures-util` 0.3, `httparse` 1, `libc` 0.2, `rand` 0.9, `serde` 1, `serde_json` 1,
   `sha1` 0.10, `sha2` 0.10, `subtle` 2, `tokio` 1, `tokio-tungstenite` 0.26 and `url` 2. `Cargo.lock` has 100 packages (corrected: 99, see "Changes up to `741b0e8684`", item 4).
   - The licenses in the local Cargo cache are all permissive: MIT, Apache-2.0, "MIT OR Apache-2.0", "Unlicense OR
     MIT", Unicode-3.0, and expressions with "Apache-2.0 WITH LLVM-exception". Our `deny.toml` allows each of them, or
     one choice of each expression.
   - One crate offers LGPL only as one choice of three: `r-efi` 5.3.0, "MIT OR Apache-2.0 OR LGPL-2.1-or-later", a
     crate for UEFI targets. No crate forces a copyleft license. No crate is MPL-2.0.
   - 26 crates are not in the local cache, so their licenses are not verified (see "Not verified").
   - `Cargo.lock` pins `url` 2.5.9, the version that corrects RUSTSEC-2026-0592. The relay calls `Url::origin()`
     only on the operator's `RELAY_PHONE_ORIGINS` (`relay/rust/src/config.rs:122-136`).
3. **Start and stop.** The binary with `--healthcheck` sends `GET /healthz` to `127.0.0.1:$RELAY_PORT` (default 8080) and
   exits 0 or 1 (`relay/rust/src/main.rs:7-17`, `relay/rust/src/server.rs:842-861`). Otherwise the binary reads its
   settings from the environment, starts, waits for SIGTERM or SIGINT and drains (`main.rs:19-49`).
4. **Settings** (`relay/rust/src/config.rs`). `RELAY_NODE` must be `relay1` to `relay99` (`:88-98`, `:155-158`).
   `RELAY_TOKEN_KEYS` is required (`:159-162`). `RELAY_METRICS_TOKEN` is optional and has at least 32 characters
   (`:163-170`). `RELAY_PORT` defaults to 8080 (`:171-176`). `RELAY_PHONE_ORIGINS` has at most 8 exact `https://`
   origins (`:138-149`). `RELAY_HOST` defaults to `127.0.0.1` (`:179`). An error text never repeats the value that it
   read (test `:234`). The limits are constants in the code, not settings (`:43-75`, `:187`).
5. **The wire** (`relay/rust/src/wire.rs`).
   - Every path needs the WebSocket subprotocol `omb-relay.v1` (`:8`).
   - Close codes: 4400 malformed, 4401 token, 4404 not found, 4408 no data socket, 4409 replaced, 4429 limited,
     4503 unavailable (`:11-19`). The codes 1000, 1001, 4000, 4001 and 4002 pass from one end of a session to the
     other (`:22-24`).
   - base64url is strict: no padding, the text must encode back to itself, and the length is exact (`:27-47`).
   - The messages: the phone hello `{"t":"phone","v":1,"hid","adm"}` with a 16-byte host id and a 32-byte admission
     secret (`:82-100`); `{"t":"auth","v":1,"token"}` (`:102-108`); the data claim `{"t":"data","v":1,"sid","token"}`
     (`:116-128`); `{"t":"admit","set":[...]}`, the SHA-256 of each admitted secret, at most 32 (`:130-152`). `v` must
     be the number 1 (`:68-73`).
6. **Routes** (`relay/rust/src/server.rs:270-277`): `/v1/host` (the control socket of a host), `/v1/host/data` (a data
   socket of a host) and `/v1/phone`. Plain HTTP: `/healthz` answers 200 `{"ok":true,"node"}`, and 503 while it drains
   (`:664-677`; since `c726416471` the 503 has `{"ok":false}` and each answer has `no-store` and `nosniff`: see
   "Changes up to `741b0e8684` (after v0.1.198)", item 3.6); `/metrics` needs the bearer token, else 401, and answers 404 when no token is set (`:678-729`).
7. **The host token** (`relay/rust/src/token.rs`). The form is `b64u(payload).b64u(signature)`, an Ed25519 signature
   over the ASCII of the first part (`:96-102`), at most 2,048 characters (`:8`). The payload needs `v` 1, a `kid` from
   `k0` to `k999` (`:44-50`), a 16-byte `hid`, an `iid` of 1 to 64 characters, and `iat` and `exp` as positive safe
   integers (`:79-94`). `exp` must be after `iat` and at most 12 hours later (`:7`, `:160-162`). The signature is
   checked before the claims (`:134-140`). `RELAY_TOKEN_KEYS` holds one or two public keys, so that a key can be
   rotated (`:9`, `:52-77`). The test vectors are shared with the TypeScript relay
   (`relay/test/vectors/e2e-v1.json`, test `token.rs:187-216`).
8. **The limits** (`relay/rust/src/config.rs:43-75`), the same values as the TypeScript relay
   (`relay/src/config.ts:48-76`):

   | Limit | Value |
   |---|---|
   | First message: deadline, size | 5 s, 4 KiB |
   | Largest message and frame | 70,000 bytes |
   | Admission set: deadline after `hello`, size | 5 s, 32 |
   | A data socket after `open` | 10 s |
   | Control messages after auth | a burst of 20, then 2 each second |
   | Ping, pong | each 20 s, 10 s to answer |
   | Each IP address | 60 new sockets each minute, 256 open |
   | Each host | 16 sessions, 50 GB each UTC day |
   | All sockets | 30,000, then "retry in 5 s" |
   | Backpressure | pause above 1 MiB queued, resume below 256 KiB, close after 60 s with no progress |
   | Heavy session | above 50 Mbit/s for 30 min, then held to 20 Mbit/s |
   | Drain | hosts reconnect at once and try for 15 s; phones retry in 1 s; the process ends within 5 s |
   | Close handshake | 2 s |

9. **The client address** (`relay/rust/src/limits.rs:4-62`). Only a peer at `127.0.0.1` or `::ffff:127.0.0.1` is a
   trusted proxy. Then the last `X-Forwarded-For` entry is the client. A last entry that is not an IP address refuses
   the upgrade with 400 (`server.rs:645-650`). IPv6 clients count by their /64.
10. **The order of the checks at an upgrade** (`server.rs:612-661`, `:786-817`): the path (404); the `Origin` header
    (only one, only on `/v1/phone`, only an allowed origin, else 403); the subprotocol (400); the client address (400);
    `Sec-WebSocket-Key` (400); then 101; then the drain (4503), the socket limit (4503) and the limits of the IP address
    (4429). The TypeScript relay has the same order (`relay/src/server.ts:121-163`).
11. **The HTTP part is written by hand** on `httparse` (`server.rs:531-610`, `:763-770`). Headers are at most 16 KiB
    and 64 (`:29`, `:542-545`). Each read waits at most 10 s (`:547`; since `c726416471` the whole head has 5 s:
    "Changes up to `741b0e8684` (after v0.1.198)", item 3.6). The TypeScript relay sets `headersTimeout` 5 s,
    `requestTimeout` 10 s, `keepAliveTimeout` 5 s and a connection limit (`relay/src/server.ts:111-119`). The Rust
    loop has only the 10 s for each read, and it keeps a plain HTTP keep-alive connection with no count
    (`server.rs:741-751`; `sockets_open` counts only upgraded sockets, `:794`). In the shipped deployment Caddy is in
    front, with `read_header 10s` and `idle 2m` (`relay/deploy/Caddyfile`), and the relay listens on `127.0.0.1`
    (`relay/deploy/compose.yaml`).
12. **A host** (`relay/rust/src/hosts.rs:228-492`). The first message is `auth`, within 5 s. A new control socket for
    the same host id closes the old one with 4409 and clears its admission set (`:275-294`). The relay sends
    `{"t":"hello","v":1,"node","sessionsMax"}` (`:296-302`). The host must send `admit` within 5 s (`:337-341`). When
    the token expires, the socket closes with 4401 (`:342-346`). A later `auth` with the same host id renews it
    (`:399-428`). A new admission set closes each session whose secret is not in it, with 4404 (`:429-452`).
13. **A phone** (`relay/rust/src/hosts.rs:526-700`). The relay keeps only the SHA-256 of the admission secret (`:556`).
    The membership check takes the same time for all 32 slots, also when the host is not there (`:114-131`). Not
    admitted, or the host is offline: 4404. 16 sessions or the daily budget used: 4429 (`:571-614`). The relay makes a
    random 16-byte session id (`:557-559`) and sends `{"t":"open","sid"}` on the control socket (`:611-612`). With no
    data socket within 10 s: 4408 (`:627-631`). Then `{"t":"ready"}` goes to the phone (`:687`), and the two sockets
    are spliced.
14. **The splice** (`relay/rust/src/splice.rs`). Only binary frames pass. A text frame closes both sockets with 4400
    (`:512-521`). The relay never reads the payload. Each direction has its own queue with the backpressure of the
    table (`:461-510`). A heavy session is measured over 30 slots (`:16-60`, `:196-217`). When a host uses its daily
    budget, each session of that host closes with 4429 (`:180-194`).
15. **The drain** (`server.rs:389-467`). Accept stops. Each host gets `{"t":"restarting","reconnectInMs":0,
    "tryForMs":15000}` and then 1001. Each session and each idle socket gets 4503 with `{"retryInMs":1000}`. The
    process waits at most 5 s for the sockets to close.
16. **Logs and metrics** (`c726416471` adds three gauges and stops the double count of `relay_closes_total`: "Changes
    up to `741b0e8684` (after v0.1.198)", items 3.3 and 3.6). One JSON line for each event on stdout: start, session, host, throttle, budget, drain and
    stop (`relay/rust/src/log.rs:6-35`). A host id is logged only as the first 8 hex characters of its SHA-256
    (`:45-52`). Ten counters, three peaks for each UTC day, and the delay of the scheduler, sampled each 100 ms
    (`relay/rust/src/metrics.rs:13-24`, `:97-126`, `:228-236`).
17. **Code facts for a Rust port.**
    - Three `unsafe` blocks read the memory and CPU of the process through `libc` (`metrics.rs:366`, `:386`, `:394`).
      Our workspace forbids `unsafe`.
    - About 32 calls of `.lock().unwrap()` on `std::sync::Mutex` outside the tests, and two `expect` calls on the
      signal handlers (`main.rs:43-44`). With `panic = "abort"`, any panic stops the whole relay and every session
      on it.
18. **The images and CI.**
    - `relay/Dockerfile.rust` builds with `cargo build --release --locked` and runs on distroless `cc-debian12:nonroot`
      as user 65532. Its health check runs the binary with `--healthcheck` each 15 s (`relay/Dockerfile.rust:1-15`).
    - `e81a414a77` moves the health check from the compose file into each image, because "the compose file checked
      health with Node, which the Rust image does not have". The Node image now has the same check
      (`relay/Dockerfile:18`). A node can run either image (`relay/deploy/compose.yaml:27`).
    - `pnpm lint:rust` runs `cargo fmt --check` and clippy with `-D warnings`. `pnpm test:rust` runs the Rust tests,
      then the TypeScript black-box tests against the binary (`relay/package.json:20-23`). The same test files run
      against both relays (`relay/test/helpers.ts:188-192`).
    - `.github/workflows/relay-image.yml` runs the image read-only, with no capabilities and a limit of 256
      processes, checks the health check and a clean `docker stop`, and publishes an image for several CPU types.
    - The source changes of `a01de7b35c` and `8e8a96ea8e` are format and clippy only.
19. **What we can adapt.** Our plan has no phone relay: the relay is in the group "no", and decision D8 leaves the
    phone relay out. If a later step brings a relay, `relay/rust/` is the base to adapt, because it is in Rust and
    Apache-2.0. A file of ours that ports it needs a line in the "Adapted components" section of `NOTICE`
    (`AGENTS.md`). The proposals are P1539 to P1542 in `docs/plan/headless-server.md` (block of group A).

Not verified for this section: the licenses of base64 0.22.1, curve25519-dalek 4.1.3, curve25519-dalek-derive 0.1.1,
data-encoding 2.11.1, ed25519 2.2.3, ed25519-dalek 2.2.0, errno 0.3.15, fiat-crypto 0.2.9, form_urlencoded 1.2.3,
http 1.6.0, pin-project-lite 0.2.19, ppv-lite86 0.2.21, rand 0.9.5, rand_chacha 0.9.0, rand_core 0.9.5, sha1 0.10.7,
signal-hook-registry 1.4.8, signature 2.2.0, subtle 2.6.1, tokio-macros 2.7.2, tokio-tungstenite 0.26.2,
tungstenite 0.26.2, url 2.5.9, utf-8 0.7.6, zerocopy 0.8.66 and zerocopy-derive 0.8.66 (not in the local Cargo cache).
The slow-client case of point 11 was not run. `metrics.rs:260-355` (the text of the metrics page) was read only in part.

## Changes up to `2bd09a761d` (v0.1.197)

Each line number in this section is at `2bd09a761d` (the tag v0.1.197),
unless it names another commit. This update read only the commits of the
range `26a102f16..2bd09a761d` that this worktree owns. `git tag --contains`
gives v0.1.196 as the first tag of each of them.

The setup over SSH is code of the desktop main process (`electron/`). The
backend rule of 2026-12-02 in `MEMORY.md` leaves `electron/` out. This
update reads it because the prompt of batch 21 asks for the backend rules
and the security rules of this setup. It reads no screen and no locale.
One reader read `electron/server-install-plan.mjs` (596 lines),
`electron/server-install.mjs` (227), `shared/server-setup.ts` (54) and
`electron/ssh-launch.mjs` (203) completely. The lead checked the key rules
against the code. This closes item 38 of section 9.

### 1. The setup of a server over SSH

Six commits: `e2453c0b6f` (old versions removed, never a downgrade, one
machine by any name), `0fa3d7d07c` (cloned machines told apart by host
name), `553b074059` (prune only what is proven unused, an install id, one
run at a time), `9141efd4c1` (never take the lock of a live run, reuse the
row after a wipe, never switch with nobody there), `02c3721a2d` (start
times that do not depend on the locale, npm must answer with a version) and
`31a2ba8653` (PR #8659, fixes from the live test, and a confirmation).

1. **How a script runs.** The remote login shell gets only the fixed
   command `sh -s`. Each script goes on stdin
   (`electron/server-install-plan.mjs:4-5`). The scripts are: connect
   (`electron/server-install.mjs:138`), preflight
   (`electron/server-install-plan.mjs:223-265`), install (`:316-396`),
   start (`:498-540`) and uninstall (`:544-566`). Each value is checked and
   single-quoted (`:26-53`). The SSH rules are in
   [`security-model.md`](security-model.md), "Changes up to
   `2bd09a761d`".
2. **No downgrade from the desktop side.** When the version on the machine
   is newer than the app, the app keeps it and repairs it as it is
   (`electron/server-install.mjs:146-149`). It sends the note and the
   detail `kept` (`shared/server-setup.ts:10-13`).
3. **No downgrade on the remote side.** The install script gets `floor`,
   the version that is there now (`electron/server-install.mjs:147`,
   `:152`). When npm does not have the version of the app yet (a release
   that still publishes), the script takes the newest version on npm only
   if it is at least `floor`. Else it repairs `floor` when that is on disk.
   Else it stops with `newerMissing`
   (`electron/server-install-plan.mjs:361-370`). `atleast` runs the same
   `compareVersions` in the remote Node.js (`:359-360`). The newest version
   from npm must be strictly `x.y.z` (`isversion`, `:364-365`). A test
   refuses `0.1`, `1..2` and `0.1.2.3`
   (`electron/server-install-plan.node-test.mjs:446-452`).
4. **A downgrade is still possible in two cases.** The version that is
   there is read with `sed` from the `package.json` of `current`
   (`electron/server-install-plan.mjs:258-260`). When it fails
   `validVersion` (for example `1.2`), there is no floor
   (`electron/server-install.mjs:147`), and the version of the app goes
   over it. A test shows this: "1.2" gives the floor ""
   (`electron/server-install.node-test.mjs:265-275`). From reading only:
   a missing or broken `current` link with a newer `app/<v>` on disk also
   gives no floor. Plan P1595.
5. **Pre-releases.** `VERSION` takes `x.y.z-pre` (`:31`).
   `compareVersions` puts a pre-release before its release (`:59-76`). The
   shell `isversion` takes only `x.y.z` (`:168`). So a pre-release folder
   is never pruned, and npm never gives a pre-release.
6. **Old versions are removed, and the prune fails closed**
   (`:153-180`). It lists nothing unless `current` is a link to a folder
   directly in `$ROOT/app` (`inapp`, `:161-167`, `:170`). `previous` must
   be absent, broken or also in `app` (`:171`). It lists only real folders,
   not links (`:173`), and only names that are strictly `x.y.z` or
   `x.y.z.partial` (`:168`, `:174-175`). It keeps `current`, `previous` and
   the version that it installs (`:176`). A real folder at `current` or
   `previous` stops the run with `folder` (`:338`). The npm cache is in the
   install folder (`:355-356`), never `~/.npm`, and the prune deletes it
   (`:179`).
7. **Disk and mounts.** The disk check counts old versions and the npm
   cache as free room (`:239-241`, `:297-301`). An update needs 512 MB and
   a new install 1024 MB (`:24`, `:301`). A home folder mounted `noexec` is
   refused at the check (`:242-244`, `:296`). A download stops when it is
   slower than 50 KB/s for 30 s, or after 15 min, and is tried 3 times
   (`:143-144`).
8. **One machine by any name.** The install script writes 16 random bytes
   as hex to `$ROOT/install-id` one time (`:339-344`). Updates and repairs
   keep it. An uninstall that keeps the data deletes it (`:563`). The key of
   a row is `sha256(id + "\n" + user)`, 32 hex characters (`:78-86`). The
   machine id and the host keys are never read (`:80`). A saved row is
   found first by the same folder and the same install key under any
   target, then by the same target (`electron/server-install.mjs:94-103`).
   So the same target and folder reuses the row after a wipe, whatever the
   id (`:96-97`, `:100`; test `electron/server-install.node-test.mjs:306-311`).
   An image of the machine made after the setup copies `install-id`, so
   two clones share one row (from reading only). Plan P1598.
9. **Reversed inside one release.** The key of a machine changed three
   times on 2026-12-04, all in v0.1.196: the machine id and the host key
   (`e2453c0b6f`), then also the host name (`0fa3d7d07c`), then a random
   install id (`553b074059`). Nothing of the first two is at the tag. This
   is a case for section 6 of `changelog.md`, "Reversed inside one
   release".
10. **One run at a time: the lock** (`electron/server-install-plan.mjs:182-219`).
    1. The lock is the folder `$ROOT/.lock`, made by `mkdir`, which is
       atomic (`:199-200`). It holds `pid`, `start` and `time`. `pid` is
       written last (`:216`).
    2. A lock is stale when its pid is dead (`:204`), or when its start
       time is not the start time of that pid now (`:206-207`).
    3. With no pid, or with a start time that cannot be read, a lock is
       stale 30 minutes after the mtime of the folder (`:202`, `:207`,
       `:209`). So a live run whose start time cannot be read is taken
       after 30 minutes (test
       `electron/server-install-plan.node-test.mjs:298-300`). On Linux,
       `pstart` reads `/proc`, so this needs a system with no `/proc`.
    4. A stale lock is renamed, then deleted (`:211`). A live lock makes
       the run try again `ceil(wait/2)` times, 2 s apart (30 s by default),
       then stop with `busy` (`:212-213`, `:319`).
    5. The exit trap deletes the lock only if `pid` is still this shell's
       (`:215`).
    6. `pstart` reads field 22 of `/proc/<pid>/stat`. With no `/proc` it
       runs `LC_ALL=C TZ=UTC0 ps -o lstart=` (`:192-197`). The reason in
       `02c3721a2d`: SSH forwards the `LANG` and `LC_*` of the client, so
       one process read in two locales gave two start times (test
       `electron/server-install-plan.node-test.mjs:319-332`).
    7. From reading only: between the stale check (`:201-210`) and the
       `mv` (`:211`), another run can delete the stale lock and make its
       own. Then the `mv` moves that new live lock. Plan P1596.
    8. Uninstall takes the same lock (`:550`). With the default wait it
       stops with `busy`, and then the app forgets nothing
       (`electron/server-install.mjs:194-200`).
11. **No switch when nobody is there.** A hang-up sets `GONE`
    (`electron/server-install-plan.mjs:332`). The downloads ignore HUP and
    finish (`:348`, `:377`). Then `gone` (`:218`) stops the run with exit 3
    before `current` changes (`:380-381`). The next run does the switch,
    the start, the health check and the rollback (test
    `electron/server-install-plan.node-test.mjs:379`). A dropped SSH
    connection after the first contact is `ssh-dropped`, not a failure of
    the sign-in (`electron/server-install.mjs:58-83`). The e2e test cuts the
    session during `npm install` (`deploy/e2e/ssh-install.mjs:162`).
12. **The package is not pinned.** Node.js is pinned by SHA-256 for each
    platform (`electron/server-install-plan.mjs:9-17`, `:349-350`). The
    server package comes from npm by version only (`:363-377`). Plan P1597.
13. **Pairing.** The app mints a pairing code through the tunnel with no
    session (`electron/server-install.mjs:118`). This needs the loopback
    owner trust of the remote server (`server/request-auth.ts:126`). The
    unit sets `OMB_INSTALLED_BY=desktop-ssh` and no `OMB_LOOPBACK_TRUST`
    (`electron/server-install-plan.mjs:428`). A server set up again where
    the app is still signed in gets no new sign-in
    (`electron/server-install.mjs:116-117`).
14. **Linger.** On Linux, `startScript` runs `loginctl enable-linger` and
    does not ask (`electron/server-install-plan.mjs:509`). This line was
    there at `26a102f16` too.
15. **Opening an SSH server at launch** (`31a2ba8653`). The window waits
    up to 15 s for the tunnel (`electron/ssh-launch.mjs:7`, `:180-185`).
    When the tunnel does not open, the app switches to This computer
    (`:109-123`) and writes `{id, chose, at}` to
    `userData/ssh-servers/launch-fallback.json` (`:50-66`). It switches back
    with no question when the server answers within 10 minutes in the same
    run and the person did not choose Stay (`:8-9`, `:137-143`). Later, or
    after a quit, it asks one time (`:144-165`). Before the switch it checks
    again that the tunnel is up (`:155`).
16. **What needs a confirmation.** Only Uninstall and "Make ... my home",
    and only in the window. The IPC `server-install:uninstall` takes
    `removeData` with only the guard (`electron/server-install.mjs:221-225`).
    The install, the update, linger and the switch back within 10 minutes
    need no confirmation.
17. **The wire types** (`shared/server-setup.ts`). A new detail `kept`
    (`:10`) and a new note `kept` (`:13`). The note `linger` moves to
    `:11-13`. The failure type moves to `:33-35`. The defaults stay at `:4`
    and the steps at `:6`.

### 2. The tailnet listener beside a serve on 8443 (`09d26a85ef`)

1. The desktop app now keeps the plain tailnet listener on 8799 beside a
   serve on 8443 or 10000. It sends `{name, served, addresses:
   "interface"}` for a serve on a port other than 443
   (`electron/tailnet-share.mjs:196-197`). The server keeps `addresses`
   only beside a served origin with an explicit port
   (`server/tailnet-listener.ts:55`) and binds the interface addresses
   (`:174`). The commit says that "saved http://<name>:8799 addresses
   stopped answering" after the fallback of v0.1.195 to 8443 and 10000.
2. **The headless CLI does not do this** (wrong since `e504dafb80`,
   v0.1.198: see "Changes up to `741b0e8684` (after v0.1.198)", item 7.1).
   On a good serve, `serve
   --tailscale` sets only `OMB_PUBLIC_URL` (`server/cli.ts:747-755`). No
   code sets `OMB_TAILNET_SERVED` or `OMB_TAILNET_ADDRESSES`. Only the doc
   comment names them (`server/tailnet-listener.ts:66-68`). Also
   `tailnetShareFromEnv` gives an address array (`:71`, `:74`), which
   `readTailnetShare` drops beside `served` (`:55`). So a headless server
   served on 8443 has no listener on 8799, before and after this commit.
   Plan P1599.
3. A failed bind of the extra listener does not show in the app
   (`server/tailnet-listener.ts:235`). See
   [`security-model.md`](security-model.md).

### 3. A server of one's own and the bot link (`9165ea9c54`)

1. The well-known descriptor says `botLink: 3` when the place takes links
   and is not a Team Cloud (`server/environment.ts:145`;
   `server/index.ts:12398`, `:12433`).
2. A self-hosted server that gets a second person (a member, a guest or
   another admin) ends every link that asks it, at the next pair or
   exchange (`server/routes/bot-link.ts:94-98`, `:210`, `:226`, `:272`;
   e2e `server/bot-link-own.e2e.test.ts:30-36`).
3. The rows of the bot link are in [`remote-bots.md`](remote-bots.md).

### 4. The terminal sign-in names a person (`216b1bfee8`)

On a self-hosted server the label of a terminal sign-in now becomes the
display name of a new client session
(`server/routes/cli-login.ts:108-109`, `:155`;
`server/host/person-names.ts:35-44`; `server/index.ts:814`). The session
label was already that text, so this adds no power. The details are in
[`security-model.md`](security-model.md).

### 5. Problems of section 5 of `changelog.md`

1. **An update that downgrades:** fixed on both sides (items 1.2 and
   1.3). It stays open when the version there cannot be read (item 1.4).
2. **A secret or an access right in the wrong place:** the setup stores
   no secret. Pairing needs loopback owner trust, which every local account
   of the remote machine has (item 1.13).
3. **Busy and races:** the lock (item 1.10).
4. **A server that stops on one bad event:** not seen. A bad line from a
   script is ignored (`parseLine` gives null,
   `electron/server-install-plan.mjs:569-578`).
5. **A feature added, then removed or reversed:** the machine key (item
   1.9).

### 6. Lines that moved

From `26a102f16` to `2bd09a761d`: `shared/server-setup.ts:10-11` is now
`:11-13`, and `:31-33` is now `:33-35`. `server/tailnet-listener.ts:47-49`,
`:55-59` and `:64-72` are now `:49-51`, `:59-63` and `:68-76`. The citations
of this file at `54a74441f` (`:150-160`, `bind`: the wildcard, covered and
close) are now `:171-183`. `server/sessions.ts`: lines 170 to 366 move by
+4, lines from 369 by +5. `server/index.ts`: lines 717 to 916 and lines
from 7669 move by +1. `server/environment.ts`: lines from 145 move by +1.
`server/update-check.ts` does not change. `server/config.ts:214` changes
in place (the flag `allPlaces`).

## Changes up to `68e42e6e61` (v0.1.198): the thread rows at start and stop

This part reads only the server wiring of stage (b) of Threads in SQLite
(`37ad3184ba`, #8810). Lines are at `68e42e6e61`. The rows themselves are
in [`store-and-data-format.md`](store-and-data-format.md), section
"Changes up to `68e42e6e61` (v0.1.198): the thread rows".

1. **Start.** The listen callback calls `startThreadRows()` after
   `launchListening()` (`server/index.ts:15017`). It starts the timer of
   the remote flag, and it starts the rows 5 s later with an `unref`
   timer, so the rows never delay the listener or the ready wait of
   `serve` (`server/registry-dual.ts:257-269`). The comment gives the
   reason: the start "misses the health probes of a fresh boot"
   (`:264`). With `OMB_THREAD_ROWS=off` nothing starts
   (`server/thread-rows-switch.ts:27-28`, `server/registry-dual.ts:252`).
2. **Stop.** `finish` now calls `closeThreadRows()` after
   `flushLaterSaves()` and `closeMessageDb()` (`server/index.ts:15133`).
   The close commits the rows that are owed, then runs a PASSIVE
   checkpoint, which does not wait for a reader
   (`server/registry-dual.ts:143-150`,
   `server/registry-rows.ts:337-353`). A stop with no `finish` (SIGHUP
   before `4632e41b01`, SIGKILL, exit 1 before `finish`) loses nothing of the rows: the JSON is the truth,
   and the next start compares the rows with the files
   (`server/registry-rows.ts:509-513`).
3. **The maintenance flush of a backup** also closes the rows
   (`server/index.ts:11874`).
4. **`doctor --data`** names the check of the thread rows in its help
   (`server/headless/main.ts:31-34`). The check is the tenth of
   `defaultChecks` (`server/doctor/run.ts:25`). At the start of the server
   it does not read the file (`server/doctor/checks/registry-db.ts:41`).
   With `doctor --data --fix` a damaged `registry.db` is copied to the
   doctor backup and removed (`:51-56`).
5. **An outgoing request.** While the rows are on, the server asks for
   `announcements/thread-rows.json` on the main branch of the reference
   at a random time in the first minute, then each hour plus or minus 5
   minutes (`server/thread-rows/flag.ts:19`, `:75-95`).
   `OMB_DISABLE_ANNOUNCEMENTS` stops it (`server/registry-dual.ts:263`).
6. **The Cloud health report** has `threadRows` with the mode, its source
   and counts (`server/cloud-health.ts:371-372`). Since `13808e49bb` it
   also has the layout and a summary of the history: see section
   "Changes up to `551b3a887f`", part 7 (the table of problems).

## Changes up to `68e42e6e61` (v0.1.198): a small Cloud's start

This part reads `c84d30bc90` (a Cloud's wake reads less and stalls less in
its first minute) and the supervisor part of `8520873f20`. Lines are at
`68e42e6e61`. `git tag --contains` was not run: v0.1.198 is the tag of the
batch. The engine part of `8520873f20` is in
[`engine-process-lifecycle.md`](engine-process-lifecycle.md), section
"Changes up to `68e42e6e61`". The message database part is in
[`store-and-data-format.md`](store-and-data-format.md).

1. **SQLite's check of `messages.db` runs after the server listens**
   (`c84d30bc90`). The call is
   `doctorAtStart(DATA_DIR, serverVersion(), { listening: whenListening })`
   (`server/index.ts:672`).
   1. The doctor still runs its checks and safe fixes before anything reads
      the data (`server/doctor/start.ts:101-105`).
   2. For the check of `messages.db` only, the first look leaves
      `PRAGMA quick_check` for later when the file and its log are at most
      256 MiB and the log is at most 64 MiB. The finding until then is ok:
      "SQLite checks it once the server listens."
      (`server/doctor/checks/messages-db.ts:15`, `:17`, `:99-104`).
   3. A log above 64 MiB still gets the check at once, before the server
      listens, because the fix folds the log back and "a damaged file is
      never folded back" (`messages-db.ts:59-61`, `:101`).
   4. 10,000 ms after the server listens (`MESSAGES_DB_CHECK_AFTER_MS`,
      `start.ts:58`, `:121`), the check runs on a worker thread
      (`server/doctor/quick-check-thread.ts:16-38`,
      `server/doctor-quick-check.worker.ts:1-7`). The thread has
      `execArgv: []` and `unref` (`quick-check-thread.ts:26`, `:32`).
   5. With no worker file, or a thread that does not start, the check runs
      on the main thread and logs `[doctor] checking messages.db on the
      server's own thread: <why>` (`:17-21`, `:28`). An error or an exit of
      the thread gives "not checked" (`:35-36`).
   6. A file that another connection holds (SQLite codes 5 and 6) is tried
      again: 4 tries, 30 s apart (`start.ts:60`, `:84-91`;
      `messages-db.ts:27-28`, `:43`). Then it is reported as "not checked",
      never as damaged.
   7. The version goes into `doctor-state.json`, and the summary line goes
      into the log, only after this check (`start.ts:109-116`, `finish`
      `:72-82`). The summary for `/api/health` is set at once, before the
      check (`:108`). A server that stops before the check records nothing,
      so the whole doctor runs again at the next start (`:5-6`,
      `quick-check-thread.ts:31`).
   8. `scripts/bundle-server.mjs:56-57` adds the worker as an entry point
      of the bundle.
   9. The commit text gives one measure: on a 2 GB lab box at half a CPU,
      the check took 1.8-1.9 s on the main thread before the server
      listened.
   10. Tests: `server/doctor/start.test.ts`, "reports a damaged file after
       listening as it did before, and records the version only then",
       "tries a file held by another connection again before reporting it",
       "records nothing for a server that never listens, so the next start
       runs it again".
2. **`whenListening` for every server** (`c84d30bc90`). The launch probe
   now runs work when the server listens, or at once if it listens already,
   under any server, not only the desktop app
   (`server/perf/launch-probe.ts:31-34`). `launchListening` runs that list
   one time (`:24-29`). The listen callback calls it
   (`server/index.ts:15017`).
3. **The health report counts start-time stalls apart** (`c84d30bc90`).
   `speed.loop` gets `boot`: how many of the stalls `n` came while the
   server was starting. A stall is one delay of the event loop of 1,000 ms
   or more. The start lasts until 30 s after the server listens
   (`BOOT_TAIL_MS`, `server/perf/loop-stalls.ts:127`, `:131-136`;
   `server/perf/perf-host.ts:137`). `n` and `worstMs` do not change. The
   document example is `"loop": { "n": 2, "boot": 1, "worstMs": 1800 }`,
   and older homes do not send `boot` (`docs/cloud-pro.md`, diff).
4. **The Cloud supervisor passes five more settings** (`8520873f20`):
   `OMB_BROWSER_MAX_RUNNING`, `OMB_IDLE_ENGINES_MAX`,
   `OMB_BACKGROUND_TEXT_MAX`, `OMB_THREAD_CACHE_MB` and
   `OMB_BOT_MEMORY_MAX_MB` (`server/cloud-home-start.ts:78-82`). Each is
   unset by default. A self-hosted `serve` passes its whole environment to
   the child already (section 3.2, step 6), so this changes only a Cloud
   home.
5. **`server/box-memory.ts` grows** (`8520873f20`). It has 44 lines, and
   the small-box line of 2.5 GiB at `:19-22`. The heap size of the
   container launcher (section 3.11, step 3) is now `heapSizeArgs` at
   `:35-44`, with the same rule: 60 % of the cgroup limit, from 128 to
   4,096 MiB.
6. **Problems of section 5 of `changelog.md`.**
   - "One slow or stuck part blocks all the others" (v0.1.114 to
     v0.1.197): item 1 takes the longest start check off the main thread
     and after the listener. The other checks still run before it.
   - "State lost at a restart or a crash" (v0.1.24 to v0.1.180): item 1
     fails safe. A stop before the late check leaves the version not
     recorded, and the next start checks again.
   - "A file written over after a failed read" (v0.1.103 to v0.1.190): not
     added. A `doctor-state.json` that does not parse means "run again"
     (`start.ts:38-45`), and the file holds only a cache of the last run.
7. **Lines that moved.** `server/index.ts:669` (section 3.20) is now
   `:672`, and the listener `:15075` is now `server.listen` at `:15015`.
   `server/doctor/start.ts` has 127 lines (78 at `238f2c67e`). Its "one
   time for each version" `:58-61` is now `:96-100`.
   `server/doctor/run.ts` has 168 lines (172 at `238f2c67e`).
   `server/box-memory.ts:30-39` (section 3.11) is now `:35-44`.
## Changes up to `68e42e6e61` (v0.1.198): the bot link, the tailnet and the restart hold

Each line number in this section is at `68e42e6e61` (the tag v0.1.198),
unless it names another commit. This update read only the commits of the
range `2bd09a761d..68e42e6e61` that worktree `update-link-apps-198` owns.
`git tag --contains` gives v0.1.198 as the first tag of each of them.

### 1. `serve --tailscale` keeps its port on the tailnet beside a serve on 8443 (`e504dafb80`)

1. When `tailscale serve` lands on a port other than 443 (8443 or 10000,
   because something holds 443), `serve --tailscale` now sets
   `OMB_TAILNET_NAME` and `OMB_TAILNET_SERVED` for the server
   (`server/cli.ts:751`). The test is `server/cli-lifecycle.test.ts:161-181`,
   "a serve on another HTTPS port because 443 is taken".
2. `tailnetShareFromEnv` asks for the interface addresses beside a served
   origin (`server/tailnet-listener.ts:75`). `readTailnetShare` keeps them
   only when the served origin has a port of its own (`:55`). So a serve on
   443 stays HTTPS only, as before. A serve on 8443 also listens on
   `http://<name>:<port>`, so the addresses saved before still answer. This
   closes item 2 of part 2 of the section "Changes up to `2bd09a761d`"
   (plan P1599).
3. `OMB_TAILNET_ADDRESSES` beside a served origin is still dropped: `:55`
   takes only `"interface"`. No code of the CLI sets that variable.
4. The share follows the interface and binds again every 15 s. A failed
   bind was logged at each pass. Now the same error is logged one time,
   and again when it changes or comes back after a recovery
   (`server/tailnet-listener.ts:121-122`, `:202-206`; reset at stop,
   `:262`). The loop of 15 s does not change. The commit says that most
   containers and hosts with userspace networking have no interface
   address, so the extra listener does not bind there.
5. `docs/self-hosting.md:431-437` says this, and says that the extra
   listener needs an interface address of the private network.

### 2. Speaker labels on a self-hosted server that several people use (`b560c267e2`)

The commit is a fix of the chat labels. This file records only its
backend rule, because it changes who counts as "another person" on a
server of one's own. Read completely: `server/workspace-people.ts` (44
lines). Read in part: `server/sessions.ts:436-467`,
`server/index.ts:860-866`, `:12532`, `:12546`. The UI files
(`src/lib/cloud-guest.ts`, `src/lib/session.ts`, `src/lib/session-reuse.ts`,
`src/components/RoomTextMessage.tsx`) were read as a diff only, for the
field `speaker`.

1. **Several people.** `isMultiPersonWorkspace` is true when one of three
   facts holds (`server/workspace-people.ts:14-16`):
   - `shared`: a team's Cloud, a hosted workspace or a member on the
     sign-in list (`sharedMembership()`).
   - `signIn`: the sign-in list lets more than one address in: a member, a
     second admin or an `@domain` (`server/admin-activity.ts:280-282`).
   - `others`: someone other than the owner has signed in: a guest, or a
     device paired to chat only that is not shared to the owner's own
     devices (`server/sessions.ts:464-467`). A code or a link that nobody
     used counts for nobody.
2. **Whose reaction.** The owner reacts as `"user"` wherever they are, unless
   the server is a team's (`shared` or `signIn`). Anyone else gets the
   person key of their session (`server/workspace-people.ts:31-35`). The
   owner is the Cloud's owner on a Cloud, and on a server of one's own a
   session with the `admin` scope or the audience `own`
   (`server/index.ts:863`). Before, every session on a self-hosted server
   with no sign-in list reacted as `"user"`. The commit says why the key
   must not change: earlier reactions "read as someone else's and could not
   be taken back".
3. **The speaker id.** `GET /api/auth/session` now sends `speaker`, the id
   on the viewer's own lines, only while several people use the server
   (`server/index.ts:866`, `:12532`, `:12546`;
   `packages/phone-protocol/src/responses.ts:175`, `:204`). The person at this computer
   (loopback) gets `"loopback"` (`server/workspace-people.ts:26`,
   `:43`). A loopback caller with the trust `service` (a bot's shell) gets
   none (`:40`).
4. **A second test of "someone else signs in".** The bot link and the move
   of a computer into a server of one's own use `ownHome.takesMove()`,
   which counts only guests (`server/own-home.ts:51`;
   `server/sessions.ts:436-439`). The labels count a device paired to chat
   only too. The details and the risk are in
   [`remote-bots.md`](remote-bots.md), section "Changes up to
   `68e42e6e61`", item 3 of its problems.

### 3. The bot link on a server of one's own (`2bd1249da9`)

1. A headless server has the self kind `"server"`: it is not a Cloud home
   and the desktop did not start it (`server/index.ts:753`, `:1403`).
2. A server runs the work of the person's computer at the bot's own level,
   and confines the work of another server or a Cloud unless that place has
   a grant in `bot-link-commands.json` (`server/bot-link/far-side.ts:141-147`;
   `server/bot-link/link-grants.ts:1-9`). No route writes that file yet.
3. The kind of a linked place is what the switch body or the pair body
   said, and a pair with no kind is a computer. The rows and the risk are
   in [`remote-bots.md`](remote-bots.md).

### 4. The restart hold of an update (`5cb1bf1b0d`)

An update can now hold the restart of a server. While the hold is up, the
server starts no new turn, so the restart cuts no chat. The engine gate of
the same commit is in [`turn-limits.md`](turn-limits.md).

1. The hold lasts 10 minutes unless its updater renews it
   (`RESTART_HOLD_MS`, `server/restart-hold.ts:6`). Two updaters can hold
   it: `"update-all"` and `"quiet-install"` (`:11`).
2. `take(by)` (`server/restart-hold.ts:56-70`):
   1. When the other updater holds it, the answer is `heldBy` (`:58`).
   2. When the same updater holds it, the hold is renewed for 10 minutes,
      also while work runs (`:59-62`).
   3. When work runs, the answer is `busy` with the count (`:63-64`).
   4. Otherwise the server takes the hold and calls each `onRestart`
      listener. A listener that fails is only logged (`:65-68`).
3. A hold past its time ends at the next read, with the log line
   "Restart hold: <by> did not restart this server in time; new turns
   start again." (`server/restart-hold.ts:47-53`). `release(by)` lets go
   only the hold of that updater (`:72-76`).
4. No production code registers an `onRestart` listener. Only
   `server/restart-hold.test.ts:59-63` calls it. The doc comment calls it
   "the one place a decided restart announces itself" (`:34`).
5. The work that counts is the larger of the live turns and the sum of
   the bots with an active turn, the working rooms and 1 for routine runs
   (`server/index.ts:673`). The expression does not name hand-offs or
   live calls. The power check of a Cloud counts them
   (`server/index.ts:15010-15011`). This update did not check whether
   they show in `liveTurnByThread` or `botHasActiveTurn`.
6. While the hold is up, the server refuses with status 409, the code
   `restarting` and the English text "<product> is restarting to update.
   Send this again in a few minutes." (`server/restart-hold.ts:8`,
   `:79-81`). It refuses:
   1. a one-to-one send, on the first line of `acceptDirectSend`, before
      any store write (`server/index.ts:7077`, `:7094-7095`).
   2. each bot turn (`beginTurn`, `server/index.ts:7435`).
   3. a member turn of a room round (`server/index.ts:9458-9461`).
   4. a room line and a new room thread (`server/index.ts:10557`;
      `server/routes/channels.ts:213-214`). The room line is not stored
      and not queued (`server/room-restart-hold.e2e.test.ts:36-44`).
7. Routes (`server/routes/update-check.ts`):
   1. POST `/api/updates/hold` takes or renews the hold. It answers 200
      `{held: true, until}` or 409 `{held: false, busy | heldBy}`
      (`:65-75`). DELETE lets it go. The body is `{by}`, at most 1,024
      bytes (`:67-68`).
   2. GET and POST `/api/updates/engines` give the engine rows. POST also
      starts a forced pass of the engine updater (`:76-81`).
   3. Only an admin session, or a loopback caller of a desktop-managed
      server whose trust is not `service`, may call them (`:53-55`, `:66`,
      `:77`). Both paths are in `mutatingPublicRoute`, so a local program
      with no desktop owner header gets 403
      (`server/request-auth.ts:706-709`; `:717-720` at `551b3a887f`, with
      `/api/updates/clis` added, see "Changes up to `551b3a887f`",
      item 4).
8. The updaters of the desktop (read only for the hold):
   1. Update all waits at most 2 hours for the chats of a machine, then
      fails that machine with "chats" (`electron/update-all-run.mjs:8`,
      `:294-310`, `:332`). A server that has no hold route updates only
      after "Update anyway" (`:63`, `:303`, `:331`).
   2. During a server update, Update all renews the hold at each poll
      (`electron/update-all-run.mjs:224`) and lets it go after the update
      (`:334`). It lets go the hold of a failed machine (`:319-322`).
   3. For the app's own install, Update all takes the hold one time in
      `chatsDone` and then calls `app.install()`. It does not renew it
      (`electron/update-all-run.mjs:360-362`). The quiet install also
      takes the hold one time and does not renew it
      (`electron/update-when-quiet.mjs:106-111`). So an install that takes
      more than 10 minutes lets the hold end, and new chats can start
      before the restart. This is inferred. Nobody measured install times.

### 5. Problems of section 5 of `changelog.md`

1. **A secret or an access right in the wrong place:** the bot link on a
   server (part 3 and `remote-bots.md`). The speaker labels add no access:
   `speaker` and `reactor` are made by the server from the session
   (`server/index.ts:863-866`), not from what the client sends.
2. **A turn or a wait that does not end:** the restart hold has a
   deadline of 10 minutes, and Update all waits at most 2 hours for chats
   (part 4). The risk is the other way: the two installs do not renew the
   hold, so it can end before the restart (part 4, item 8.3). A refused
   send is not kept. The person must send it again (part 4, item 6). The
   tailnet share binds again every 15 s for as long as it runs, but now
   logs one line (part 1.4).
4. **State lost at a restart or a crash:** the hold closes the gap
   between the count of work and the restart
   (`server/restart-hold.test.ts:24-31`). The count can leave out
   hand-offs and live calls (part 4, item 5).
3. **One slow or stuck part blocks the others:** not seen.

### 6. Lines that moved

From `2bd09a761d` to `68e42e6e61`: `server/tailnet-listener.ts` has 267
lines (260). `:49-63` do not move. `:66-68` is now `:66-69`, `:71` is
`:72`, `:76` is `:79`. `bind` and its parts `:171-183` are now `:176-188`.
The error line `:235` is now `:241`. `server/cli.ts` keeps 1052 lines, and
`:747-755` do not move. `server/sessions.ts` has 900 lines: 7 lines are
added after `:461`. `server/index.ts`: lines 862 to about 2650 move by -2,
and lines from about 7494 move by -1 or -2.
`server/environment.ts:145` does not move.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section checks the notes of batches 20 to 22 for this file against
`68e42e6e61` (the tag v0.1.198). Each line number in this section is at
`68e42e6e61`. This update does not read the whole range. It reads only
the files that the notes name.

### 1. The npm package ships the two engine SDKs (`bd02156557`, v0.1.197)

1. The build script writes the `package.json` of the npm package
   (`scripts/build-npm-package.mjs:42-74`). Its `dependencies` list only
   the packages that are never bundled (`:52-64`):
   - Two native addons, `@duckdb/node-api` and `@resvg/resvg-js`.
   - `@1password/sdk`, which reads its WebAssembly core from beside
     itself.
   - Since v0.1.197, the two engine SDKs that the server loads by name at
     run time: `@anthropic-ai/claude-agent-sdk` (`:60`) and `@cursor/sdk`
     (`:61`).
2. The loaders. `loadClaudeSdk` resolves the package in the native module
   folder of the packaged app, else beside the file, and imports it
   (`server/drivers/claude-sdk.ts:25-37`). A failed load is not kept, so
   the next turn tries again (`:35`). The bridge of the SDK coding engine
   loads `@cursor/sdk` from an anchor file in the native module folder,
   else beside the file (`server/drivers/grok-build/bridge.ts:22-28`).
3. From v0.1.194 to v0.1.196 the package listed neither SDK. The commit
   message says that "servers installed from npm could not start Claude
   or Grok Build bots" (`bd02156557`, issue #8762). `46b2ffbdcd` is the
   same patch (the same `git patch-id`) on the branch of v0.1.198.
4. The script has 170 lines (166 at `26a102f16`). The bin `cli.js` is
   written at `:40`.
5. Section 5 problem: "Sign-in to an engine, and engine CLIs that change"
   (v0.1.14: an engine "could never come online"). A list by hand in a
   build script missed two names that the server loads at run time. The
   proposal is P1605 in [`../../plan/engines-and-accounts.md`](../../plan/engines-and-accounts.md).

### 2. The kind of a paired device (`44a070fd18`, v0.1.194)

1. A session record has an optional `deviceKind`: `phone`, `laptop` or
   `desktop` (`server/sessions.ts:95`). An unknown value reads as none
   (`.catch(undefined)`), so the sessions file still loads and no device
   is signed out. The kind is for display only: the icon and the group in
   the device list (`:93-94`).
2. The exchange of a pairing sets it (`server/sessions.ts:560-571`) with
   `inferSessionDeviceKind` (`shared/session-device.ts:40-64`). The order:
   the `platform` that a companion app sends, then the user agent, then
   words in the label (`:47-63`, `:19-31`).
3. `pairingWireFromRequest` keeps only a known platform from the body,
   with the source and the user agent of the request
   (`server/request-auth.ts:291-297`; `shared/session-device.ts:9-11`).
4. `GET /api/auth/sessions` shows the kind
   (`server/sessions.ts:124`, `:224`).
5. For a server with no desktop this adds no access. A client can send a
   false platform and gets only a different icon.

### 3. The side question on a shared server (`88c94a39eb`, v0.1.194)

1. `CLIENT_ALLOW` has `POST /api/side-question` and
   `DELETE /api/side-question/<id>` (`server/request-auth.ts:402-404`). So
   a paired device with the client scope can ask a side question.
2. The owner of a side conversation is `session:<actorKey>` for a session
   and `loopback` for every other caller
   (`server/side-conversations.ts:34-36`). A side conversation matches its
   owner by bot, thread and owner (`:44-45`). So on a self-hosted server
   the check cannot tell two loopback callers apart (each local account,
   each script): each one passes the owner check of the side
   conversations of the others. The side conversations are in memory
   only and end after one hour untouched (`:31`, `:38`).

### 4. Each queued send gives back its server time (`8c372723c1`, v0.1.194)

1. The receipt of a one-to-one send that waits in the queue has `at`
   (`server/direct-send.ts:29-31`). The four places that queue it set
   `at: queued.queuedAt` (`server/index.ts:7061`, `:7123`, `:7147`,
   `:7218`). A room send does the same (`server/routes/channels.ts:528`,
   `:570`; `:524` and `:566` at `26a102f16`).
2. `send` takes `since` from `at` and prints
   `openmausbot wait --thread <id> --since <at>`
   (`server/headless/commands.ts:145-151`). The commit text is "fix(cli):
   preserve queued send wait cursor", and the test expects the `--since`
   of a queued room send (`8c372723c1`, `server/headless/send.test.ts`).
3. The queue keeps `queuedAt` in each item (`server/steer-queue.ts:122`,
   `:148`, `:165`). An item written by an older build reads as 0 (`:88-90`).

### 5. The places proxy takes no own server yet (`799411de9d`, v0.1.195)

1. A place key is `cloud` or `s<8 hex>`. `s` names an own server by the
   key that the bot link knows it by (`shared/place-ids.ts:10-19`).
2. The proxy accepts only `cloud` (`server/places/place-proxy.ts:30`). The
   comment: "an own server's key is refused until this server can tell
   that server is the person's own; whatever names one is answered here
   and never forwarded" (`:28-29`).
3. A request for another key gets 404 `place_unsupported` and is not
   forwarded (`:459`). A session for such a key is not kept (`:471-472`).
4. So a desktop cannot yet open a bot of a server with no desktop in
   place. The person opens that server's own page.

### 6. Notes that this update checked and found in the file

- The Rust relay (section "Changes up to `26a102f16`"): `relay/` has no
  change from `26a102f16` to `68e42e6e61` (`git diff --stat` is empty), so
  its lines hold.
- `botLink: 3` and the end of the links (section "Changes up to
  `2bd09a761d`", part 3). `server/routes/bot-link.ts` and
  `server/bot-link-own.e2e.test.ts` do not change. The test starts at
  `:7`, and its checks of the end of the links are at `:30-36`. The two
  calls of `environmentDescriptor` moved from `server/index.ts:12398`,
  `:12433` to `:12396`, `:12431`.
- The terminal sign-in label (same section, part 4):
  `server/routes/cli-login.ts:108`, `:155` and `server/index.ts:814` do
  not move.
- `serve --tailscale` with no tailnet listener: true at `2bd09a761d`,
  fixed by `e504dafb80` (v0.1.198, `server/cli.ts:751`). The section
  "Changes up to `68e42e6e61` (v0.1.198): the bot link, the tailnet and
  the restart hold", part 1, has the fix.
- The restart hold: in the same section, part 4.
- The help of `doctor --data` names the thread rows
  (`server/headless/main.ts:31-34`): in the section "the thread rows at
  start and stop", item 4.

### 7. Lines that moved

- `server/save-batch.ts` has 123 lines (120). `37ad3184ba` adds
  `savesOpen` at `:25-26`, so each line after `:24` moves by +3. In
  section 3: `:94-95` is now `:97-98`, `:51-57` is `:54-60`, `:87-93` is
  `:90-96`, `:91-92` is `:94-95`, and `:87-95` is `:90-98`.
- `server/request-auth.ts` has 834 lines (830 at `26a102f16`).
- Section 3.1, item 1: `scripts/build-npm-package.mjs:39-66` is now
  `:39-74`.

## Changes up to `741b0e8684` (after v0.1.198)

This section reads the backend commits of the range
`68e42e6e61..741b0e8684` (2026-12-07, upstream `main`) that change this
subject. Each line number in this section is at `741b0e8684`. Five commits
are read: `4632e41b01`, `235ac17c1a`, `c726416471`, `db4cb9d9ba` and
`bbec754195`. Their backend diffs are read completely. Of their tests,
only the added lines are read, and `relay/test/blackbox.test.ts` is not
read. The other commits of the range that touch
the cited files are listed in item 6, without a full read.

### 1. A hangup signal reloads `config.json` (`4632e41b01`)

1. **The server.** `installConfigReloadSignal`
   (`server/config-reload.ts:182-204`) adds a SIGHUP listener. The
   listener runs `reloadConfig` (`:113-155`), the same function as the
   desktop route `POST /api/config/reload`. It reads the file with a
   synchronous read (`:195`). It calls `changed()` only when the result is
   good and at least one key was applied (`:196`). It writes one log line
   (`:197`). An error logs only the name of the error (`:198-199`).
2. **Where it is on.** `server/index.ts:12182` (`:12181` at
   `551b3a887f`) installs it only when the
   server is not a Cloud home and not a hosted workspace. The route and the
   signal share one set of inputs (`configReloadDeps`, same line). The
   route lets only the desktop main process call it (`desktopMainMover`,
   `server/move-back.ts:65`). The signal has no such check, so a server
   that the desktop manages also reloads on SIGHUP. A signal needs the
   rights of the same system user or of root.
3. **Not on Windows.** The function returns a no-op on `win32`
   (`server/config-reload.ts:190`). Windows has no reload signal. The only
   reload there is the desktop route.
4. **`serve` passes the signal on.** `runServe` adds a SIGHUP listener
   off Windows (`server/cli.ts:805`). It sends SIGHUP to the child only
   when the child is ready, has not exited, and no stop has started
   (`:803`, `ready = true` at `:822`). It removes the listener at the end
   (`:891`). A SIGHUP before the server is ready is dropped.
5. **The container launcher passes the signal on.**
   `superviseServer` sends SIGHUP to the child unless it waits for a
   restart or stops (`server/server-launcher.ts:31`). The listener is off
   Windows (`:50`) and `finish` removes it (`:32`).
6. **The systemd unit.** The unit now has
   `ExecReload=/bin/kill -HUP $MAINPID` (`server/service-unit.ts:52`).
   `ExecStart` runs `<script> serve` (`:33-35`, `:51`), so `$MAINPID` is
   the `serve` process, and item 4 passes the signal to the server. A
   `systemctl reload` during start is dropped by the ready gate
   (`server/cli.ts:803`). The launchd file has no reload entry: the file
   has only this one `ExecReload` line.
7. **The log never quotes the file.** `formatConfigReloadLog`
   (`server/config-reload.ts:167-180`) writes fixed words for a missing,
   unreadable or invalid file (`:169-173`). A JSON error gives only the
   line, the column and a reason (`:88-100`). A good reload names the keys
   it applied and the keys that need a restart (`:176-179`).
8. **A reload now revokes MCP tokens.** When `mcpServers` is applied,
   `reloadConfig` revokes the remembered broker tokens of each changed or
   removed server (`server/config-reload.ts:138`, `:153`,
   `server/bot-box/broker-mcp.ts:41-44`). This covers the route too.
   Before this commit a reload that changed the headers of a URL MCP server
   left the old token usable through the broker until the next turn of
   that conversation, which revokes a token whose grants changed
   (`server/bot-box/broker-mcp.ts:83-85`). The
   compare leaves out `resultBudget` (`server/bot-box/broker-mcp.ts:34-38`).
   The save path uses the same compare (`:47-49`), so a save that changes
   only `resultBudget` no longer revokes tokens.
9. **Nothing is written.** A missing, unreadable, bad-JSON or invalid file
   leaves the running settings as they are (`server/config-reload.ts:115-133`).
   The function reads the file a second time and refuses when the text
   changed (`:136`). The save path of Settings patches the file on disk,
   not the live settings. It refuses a file that it cannot read or that is
   not a JSON object (`server/config.ts:846-849`,
   `server/config-backup.ts:43-59`). So a save after a reload does not write
   over a hand edit of a section that waits for a restart.
10. **The cache is not stale.** `loadConfig` reads through
    `settledFileCache` (`server/config.ts:662`). The cache parses again
    when the inode, size or change times differ, and it never trusts a
    file written in the last 2 s (`server/settled-file.ts:5-12`, `:16-26`).
11. **The shutdown signals did not change.** Only SIGINT and SIGTERM start
    the graceful stop (`server/index.ts:15149`; `:14914` at `551b3a887f`,
    see "Changes up to `551b3a887f`", item 6).
12. **The tests.** `server/config-reload.test.ts` (SIGHUP on POSIX, a
    restart-only or broken file, no listener on `win32`, the MCP revoke),
    `server/config-reload.e2e.test.ts` (the same process id after a
    SIGHUP, skipped on Windows), `server/restart.test.ts` (the launcher
    passes SIGHUP on and ignores it on `win32`),
    `server/service-unit.test.ts` (the `ExecReload` line).

This item corrects older text of this file: the list at the top (SIGHUP),
section "Changes up to `68e42e6e61` (v0.1.198): the thread rows at start
and stop" item 2, section 3.5 item 4, section 3.6 item 1, section 4.4,
the rows "State lost" and "Process control on Windows" of section 8.1,
and P837. Each has a pointer to this item.

### 2. A bad escape in a path segment answers 404 (`235ac17c1a`, `bbec754195`)

1. Three routes decoded a path segment with no guard: phones, team
   connections and Skill Burgers. A bad percent escape, for example
   `%E0%A4%A`, threw a `URIError`. The error reached the last catch of the
   request handler, which answers 500 with the raw error message
   (`server/index.ts:14927-14933`; `:14692-14698` at `551b3a887f`). Now each route answers its own 404
   (`server/routes/phones.ts:95`, `server/routes/team-connections.ts:138`,
   `server/skill-burger/routes.ts:204`).
2. `bbec754195` does the same for a trace id
   (`server/usage-trace/service.ts:72-78`). usage-and-budgets owns it.
3. For the CLI client this means a 404 in place of a 500 for such a path.
   [`composition-root.md`](composition-root.md) has the request side.

### 3. The Rust relay (`c726416471`, `db4cb9d9ba`)

The relay is in the section "Changes up to `26a102f16` (v0.1.195): the
Rust relay binary". These two commits change it.

1. **The close code reaches a peer that still sends.** After its close
   frame, the relay stops writing and reads and drops what the peer still
   sends. It stops when the peer closes or when the close grace ends
   (`linger`, `relay/rust/src/server.rs:195-224`). The grace is
   `close_grace_ms`, 2,000 ms by default (`relay/rust/src/config.rs:72`).
   Before, the relay dropped the socket at once. The kernel then sent a
   reset, and the peer saw 1006 in place of the code.
2. **Frames that wait go out before the close.** When one end closes, the
   writer of the other end sends the frames in its queue, then the close
   frame (`relay/rust/src/splice.rs:800-811`). The end that closed gets
   only the echo of its close. The commit gives the reason: a desktop that
   removes a phone sends GoAway, then 4001. Before, the phone could get
   4001 without GoAway.
3. **A close with no code** is echoed with no code (1005). The echo is not
   counted in `relay_closes_total` (`relay/rust/src/splice.rs:812-833`).
   Before, each passed code was counted two times.
4. **No missed wake-up.** The end signal is registered before any task can
   end the session (`relay/rust/src/splice.rs:260-262`, `:468-470`,
   `:686-688`). The wait for queue space registers before it reads the
   queue.
5. **The session ends in order.** The session is removed and logged first
   (`relay/rust/src/splice.rs:403-411`). The readers and writers are
   joined within the grace. At the end of the grace all of them stop
   (`:416-433`). Each side that is not cut hard and whose peer did not
   close lingers (`:439-447`).
6. **HTTP like the Node relay.** A request head must arrive within 5 s in
   total, not 10 s for each read (`relay/rust/src/server.rs:33`, `:564`).
   `/healthz` while the relay drains answers 503 with `{"ok":false}`
   (`:693-711`). Each plain answer has `Cache-Control: no-store` and
   `X-Content-Type-Options: nosniff`. A 401 has
   `WWW-Authenticate: Bearer` (`:780-787`). `/metrics` adds
   `relay_sockets_max`, `relay_ip_entries` and `relay_draining`
   (`:745-760`), the same names as `relay/src/server.ts:87-89`.
7. **The tests.** `relay/test/blackbox.test.ts` (+97 lines) runs against
   both relays (`relay/package.json`, script `test:rust`). The commit says
   that the new tests fail on the old binary.
8. **A load compare and a cutover guide** (`db4cb9d9ba`).
   `relay/load/compare.ts` runs one load against the Node relay and then
   against the Rust binary, and prints a table. With `--gate` it fails
   when the Rust relay has errors or does not use less CPU and less peak
   memory. `relay/rust/README.md` gives one run on one macOS machine:
   0.029 CPU cores against 0.146, peak memory 31 MB against 115 MB, p50
   0.28 ms against 0.72 ms, the same p99. One run is not a benchmark of
   record.
9. **Problem in the reference: the cutover guide names checks that do not
   exist.** The guide tells the operator to check `/readyz` and the
   metrics `omb_relay_hosts`, `omb_relay_sessions`,
   `omb_relay_process_resident_bytes` and
   `omb_relay_event_loop_lag_seconds` (`relay/rust/README.md`). At
   `741b0e8684` no `readyz` route and no `omb_relay_` metric are in
   `relay/rust/src` or `relay/src`. The real names are
   `relay_hosts_connected` (`relay/rust/src/server.rs:725`),
   `process_resident_memory_bytes` (`relay/rust/src/metrics.rs:314`) and
   `relay_event_loop_lag_p99_seconds` (`:304`). The guide also names an
   image under the account of one person, with the moving tag `main` and
   no digest. A canary check that follows the guide fails, or checks
   nothing.
10. **Unsafe locks.** The new code reads a standard mutex with `unwrap()`
    in async code (`relay/rust/src/server.rs:752`,
    `relay/rust/src/splice.rs:804`). Our rules forbid `unwrap()` without a
    stated invariant (`AGENTS.md`).

### 4. The relay crates and their licences

`relay/rust/Cargo.toml` and `Cargo.lock` do not change from `26a102f16`
to `741b0e8684`. The lock has 99 packages: the relay and 98 crates. (The
section "Changes up to `26a102f16`: the Rust relay binary", item 2, says
100. The right count is 99.) The licence below is the `license` field of
the crate's own `Cargo.toml` in the local Cargo registry, for the locked
version. `Cargo.lock` has no licence field.

| Crate | Locked | Licence |
|---|---|---|
| `base64` | 0.22.1 | not verified |
| `bytes` | 1.12.2 | MIT |
| `ed25519-dalek` | 2.2.0 | not verified |
| `futures-util` | 0.3.34 | MIT OR Apache-2.0 |
| `httparse` | 1.10.1 | MIT OR Apache-2.0 |
| `libc` | 0.2.191 | MIT OR Apache-2.0 |
| `rand` | 0.9.5 | not verified |
| `serde` | 1.0.229 | MIT OR Apache-2.0 |
| `serde_json` | 1.0.154 | MIT OR Apache-2.0 |
| `sha1` | 0.10.7 | not verified |
| `sha2` | 0.10.9 | MIT OR Apache-2.0 |
| `subtle` | 2.6.1 | not verified |
| `tokio` | 1.54.1 | MIT |
| `tokio-tungstenite` | 0.26.2 | not verified |
| `url` | 2.5.9 | not verified |

- No verified direct crate has a licence outside MIT, Apache-2.0, BSD or
  MPL-2.0.
- Seven direct crates are not in the local registry at the locked version.
  Their licences are not verified. This update does not guess them.
- The transitive findings of the older section still hold, because the
  lock did not change: Unicode-3.0 and "Unlicense OR MIT" are outside the
  four licences of our rule. Our `deny.toml` allows them. `r-efi` offers
  LGPL as one choice of three.

### 5. Other changes

1. `0d72f9bb76` changes a hint of `browser install` on Linux: the
   command is now `sudo env "PATH=$PATH" ... browser install --with-deps`
   (`server/cli.ts:596`).
2. `258bb4dfda` (security-model): the scope check reads the path with
   its percent escapes, but the Skill Burger route decodes it and then
   reads the end of the path. So `<name>%2Fruns` passed as a client call.
   The allow rows now use the real shape of a name
   (`server/request-auth.ts:339-341`, `:586-587`).
   [`composition-root.md`](composition-root.md) has the request side.

### 6. Other commits of the range on the cited files

Each one changes `server/index.ts` by 1 to 12 lines for another
subject: `3541e318b8`, `2c91b4e170`, `933a6414a6`, `3f823c0fb7`,
`2d13d4193d`, `93a473ee5d`, `482be8c488`, `e0c9e88c80`, `cfb53c5be4`,
`7b94f66a10`, `7724310fa8`, `a45456b805`, `941cbffb64`, `bb49abefd7`,
`442707e6ad`, `6cd9fd92ae`. `ae6bcd3537` changes `server/config.ts`
([`environments-and-flags.md`](environments-and-flags.md) has it).

### 7. Notes of batch 23 for this file

1. `serve --tailscale` sets `OMB_TAILNET_SERVED` when its serve lands on
   a port (`server/cli.ts:751`). The old item "The headless CLI does not
   do this" (section "Changes up to `2bd09a761d`", part 2, item 2) is
   wrong since `e504dafb80` (v0.1.198). It now has a pointer to this item.
2. Loopback trust still defaults to `owner` on a server that is not a
   hosted workspace (`server/request-auth.ts:126`), and `ownerOrAdmin`
   lets such a caller pass (`:83-85`). The update routes are in
   `mutatingPublicRoute` at `:716` and `:718` (`:706-709` at
   `68e42e6e61`; `:718` and `:720` at `551b3a887f`, see "Changes up to
   `551b3a887f`", item 5.5).
3. A room send that waits in the queue returns `at: queued.queuedAt` at
   `server/routes/channels.ts:528` and `:570`. The section "Changes up to
   `eb9059671`" cites `:524` and `:566` at `8c372723c1`.
4. The new room thread refuses with 409 and the code `restarting`
   (`server/routes/channels.ts:213-214`). The create of a bot task has no
   such check: `server/routes/tasks.ts` has no word "restart", and its
   create starts at `:227-233`. What happens to a task made during the
   hold is not verified: `tasks.ts` does not call `beginTurn`
   (`server/index.ts:7434`) by name. See section 9.
5. `beginTurn` is now at `server/index.ts:7434` (`:7435` at
   `68e42e6e61`; `:7433` at `551b3a887f`).

### 8. Problems of section 5 of `changelog.md`

| Problem | In this range | Where |
|---|---|---|
| State lost at a restart or a crash | No new loss. A reload writes nothing | `server/config-reload.ts:113-155` |
| A file written over after a failed read | No. A bad file keeps the running settings; a save refuses a file that is not a JSON object | `server/config-reload.ts:115-136`, `server/config.ts:848`, `server/config-backup.ts:43-59` |
| The same work done two times, or lost | A hangup of a terminal can reach `serve` and the server, so the server can reload two times. The second pass finds no change. The relay no longer loses frames that wait before a close | `server/cli.ts:803`, `relay/rust/src/splice.rs:800-811` |
| One slow part blocks the others | The reload reads and parses on the event loop: one small file. The relay waits at most the close grace for each session, in its own task | `server/config-reload.ts:195`, `relay/rust/src/splice.rs:416-433` |
| Process control on Windows | No reload signal on Windows | `server/config-reload.ts:190`, `server/cli.ts:805` |
| A secret or an access right in the wrong place | Better: a reload revokes changed MCP tokens; the log never quotes the file; three routes no longer answer 500 with a raw message. Open: the last catch still echoes a raw message; the relay cutover guide names an image of one person | `server/config-reload.ts:153`, `:167-180`, `server/index.ts:14927-14933` |

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads the backend commits of the range
`741b0e8684..551b3a887f` (2026-12-08, upstream `main`) that change this
subject. The tag v0.1.199 (`e096d48b4c`) is in the range. Each line
number in this section is at `551b3a887f`, unless a line names another
commit. `server/index.ts` is read only in ranges. The commits read for
this file are `2501e7f04d`, `7d3f2bf407` and `a9229c37c4`, and the
index and route parts of `897e11112c`.

No file of the CLI client, `serve`, the container launcher, the service
files or the relay changes in the range: `git diff 741b0e8684 551b3a887f`
is empty for `server/headless/`, `server/cli.ts`,
`server/server-launcher.ts`, `server/service-unit.ts`,
`server/service-cli.ts`, `server/config-reload.ts` and `relay/`. So
section "Changes up to `741b0e8684`" items 1 to 4 still hold. Only their
cites of `server/index.ts` and `server/request-auth.ts` move (item 6).

### 1. The MCP client finds the port from a file in the data folder (`a9229c37c4`)

1. **The record.** When the server listens, it writes
   `listen-url.json` in its data folder: `{ url, pid }`, with the port
   that the socket really bound, not the configured one
   (`server/listen-url.ts:9`, `:19-26`). The write is a temporary file
   with mode 0600, then a rename (`:23-26`). A failed write logs one line
   and the server still serves (`:27-31`). The call is in the listen line
   (`server/index.ts:14782`).
2. **The removal.** A `process.once("exit")` hook removes the file only
   while the record still names this process (`server/listen-url.ts:32`,
   `:36-39`). So a newer server's record stays. A SIGKILL, or a kill on
   Windows, runs no hook and leaves the file. The reader then checks the
   pid with `kill(pid, 0)` (`:43-46`, `:61-68`).
3. **The reader.** With the token variable set and no address variable
   and no `OMB_PORT`, the MCP client command reads the record again at
   each call. It accepts only `http://127.0.0.1:<port>`
   (`server/listen-url.ts:57-58`). It asks `/api/health` with no token
   and sends the token only when the answer has the app name of the
   reference (`scripts/mcp-base-url.ts:86-96`, `:122-135`). With no
   record, or with another program on the port, it refuses with a text
   that names the address variable and `OMB_PORT` (`:119-120`). Before
   this commit, a token with no address made the client refuse at once
   (`a9229c37c4^:scripts/mcp-server.ts:112-113`).
4. **One data folder only.** The reader looks in the default data folder,
   or in `OMB_DATA_DIR` when it is set (`scripts/mcp-base-url.ts:122`,
   `server/data-dir.ts:45-46`). For a named local environment the person
   must set `OMB_DATA_DIR` or the port (`docs/mcp-server.md:69-72`). The
   commit message speaks of a copy of the record in the account folder,
   but the code at `551b3a887f` writes only to the server's own folder.
5. **Not in a backup.** `server/workspace-backup.ts` leaves
   `listen-url.json` out, with the engine run records
   (`server/workspace-backup.ts:49-50`).
6. **What it proves.** The health check proves only that the program on
   the port gives the app name of the reference. It does not compare the environment id of
   the server, as the CLI client does before it sends a saved token
   (section 3.13). The file is in a folder that only the person can write,
   and the comment makes that the security rule (`server/listen-url.ts:1-4`).
7. **The tests.** `server/listen-url.test.ts` (60 lines) and
   `server/mcp-server.test.ts` (+62 lines). Not read.

### 2. Routes move out of `server/index.ts` (`2501e7f04d`, `e096d48b4c`)

1. Three new route modules take 23 routes that were `if` blocks of the
   request handler: `server/routes/routines.ts` (137 lines),
   `server/routes/connectors.ts` (179) and
   `server/routes/bot-soul-history.ts` (146). One `ROUTES.push` adds the
   three (`server/index.ts:12342-12396`).
2. They run in `dispatchRoutes` (`server/index.ts:12578`), behind the
   sign-in check. Before, the same code ran after the table. Both places
   are after the gate, and no earlier handler takes the same paths, so a
   CLI call gets the same answer. [`composition-root.md`](composition-root.md)
   has the detail.
3. The release commit lowers the caps of the ratchets:
   `server/index.ts` from 15,150 to 14,915 lines
   (`scripts/testing/file-size-ratchet.test.ts:19`), and the counts of
   `path === "/` from 79 to 73 and of `path.match(` from 22 to 8
   (`scripts/testing/index-route-ratchet.test.ts:11-12`).
4. `scripts/mcp-server.ts` goes from a cap of 1,396 to 1,295 lines
   (`scripts/testing/file-size-ratchet.test.ts:37`),
   because `a9229c37c4` moves its address code to
   `scripts/mcp-base-url.ts`.

### 3. A test of the event feed on Windows (`7d3f2bf407`)

The heartbeat tests of `server/sse-fanout.test.ts` need a stream that
keeps bytes in its queue. On Windows the loopback took 16 MiB at once, so
the stream was never full, and two tests failed on each Windows shard
(the commit message). The helper now writes chunks of 16 MiB, up to 16
times, 20 ms apart, until `res.writableLength > 0`, and asserts it
(`server/sse-fanout.test.ts:117-145`). Only the test changes. This is one
case of "Tests that fail by chance, and a red main branch" and "Process
control on Windows" of section 5 of `changelog.md`.

### 4. The update routes (`74723688cc`, `016ad5873d`)

`mutatingPublicRoute` adds two paths. A local program with no desktop
owner header gets 403 for them too:

- `/api/updates/clis`, the updates of the engine CLIs that the person
  installed, beside `/api/updates/engines` (`server/request-auth.ts:718`).
- `GET /api/mcp/servers`, because the URL or the arguments of an MCP
  server can hold keys (`:712-715`).

[`security-model.md`](security-model.md) owns the rule.

### 5. Notes of batch 24 for this file

1. **`team apply` checks each bot first** (`8ca8c84cb8`, in v0.1.199,
   before `741b0e8684`). Before it writes any bot, the apply checks the
   model and the effort of each bot against the engines of the server. It
   collects every refusal and stops with all of them in one error
   (`server/headless/team-apply.ts:181-196`). An engine that is not
   available is not checked. The plan pass (`--dry-run`, `--check`) runs
   the same code with `apply: false` (`:368`). A failure during the real
   apply still stops part way: the text says "apply the file again to
   carry on" (`:380-382`). Section 3.19 and P843 have the apply.
2. **The `sudo` hint of the browser libraries** is one constant,
   `LIBRARIES_COMMAND` (`server/browser/chrome/host-setup.ts:20`), used in
   the error of a host with missing libraries (`:102`). The CLI hint of
   the section "Changes up to `741b0e8684`", item 5.1 (`server/cli.ts:596`)
   holds.
3. **The phone relay uses the companion's stream limits.** The server's
   phone relay passes `RELAY_STREAM_DEADLINES` to the encrypted origin
   (`server/phone-relay.ts:259-260`): 30 s for the headers and 300 s for
   a whole request (`companion/src/e2e/origin.ts:53`). The companion is
   not read for this file (section "Changes up to `fa1a92378`").
4. **`Restart=always`** is now at `server/service-unit.ts:53`, after the
   `ExecReload` line (`:52`), and `RestartSec=3` at `:54`. Section 1
   cites `:52` and section 3.10, item 1, cites `:52-53`, both at
   `238f2c67e`.
5. **The update routes in `mutatingPublicRoute`** are at
   `server/request-auth.ts:717-720` (`:706-709` at `68e42e6e61`, `:716`
   and `:718` at `741b0e8684`). Item 4 has the new path.
6. **Refused:** `PUT /api/push/presence` has no client row. That is an
   access rule of a phone route, and
   [`security-model.md`](security-model.md) owns it.

### 6. Lines that moved

`server/index.ts` has 14,915 lines (15,150 at `741b0e8684`). Lines
before `:12342` move by -1. The route block of item 2 adds lines, so the
lines from the gate to the table move by +53. The removed `if` blocks
move each line after the table by -235.

| Cite | At `551b3a887f` |
|---|---|
| `server/index.ts:12182` (SIGHUP install, at `741b0e8684`) | `:12181` |
| `server/index.ts:15149` (SIGINT and SIGTERM, at `741b0e8684`) | `:14914` |
| `server/index.ts:14927-14933` (the last catch, at `741b0e8684`) | `:14692-14698` (from `catch` to `finally`) |
| `server/index.ts:7434` (`beginTurn`, at `741b0e8684`) | `:7433` |
| `server/index.ts:673` (the count of work of the restart hold, at `68e42e6e61`) | `:671` |
| `server/index.ts:15010-15011` (the power check, at `68e42e6e61`) | `:14775-14776` |
| `server/index.ts:7077`, `:7094-7095` (the send refusal, at `68e42e6e61`) | `:7075`, `:7092-7093` |
| `server/index.ts:7061`, `:7123`, `:7147` (`at: queued.queuedAt`, at `68e42e6e61`) | `:7059`, `:7121`, `:7145` |
| `server/index.ts:672` (`doctorAtStart`, at `68e42e6e61`) | `:670` |
| `server/index.ts:15017`, `:15133` (the listen line and `closeThreadRows()`, at `68e42e6e61`) | `:14782`, `:14898` |
| `server/request-auth.ts:716`, `:718` (at `741b0e8684`) | `:718`, `:720` |

The older cites of section 3 (at `238f2c67e`) are not mapped here. Section
9 says so.

### 7. Problems of section 5 of `changelog.md`

| Problem | In this range | Where |
|---|---|---|
| A secret or an access right in the wrong place | Better: a token goes only to the port that the person's own folder names, after a health check with no token. Open: the check reads only the app name, not the environment id | `server/listen-url.ts:1-4`, `scripts/mcp-base-url.ts:86-96`, `:122-135` |
| Tests that fail by chance, and a red main branch | A Windows test fixed. A new variable went in with no box decision, and the test of the box names failed on main (`66d931cf01`). [`environments-and-flags.md`](environments-and-flags.md) has it | `server/sse-fanout.test.ts:117-145`, `server/bot-box/env.test.ts:58` |
| State lost at a restart or a crash | A stale record after a kill. The reader checks the pid and the health first | `server/listen-url.ts:32`, `:43-46` |
| One slow or stuck part blocks all the others | Each Cloud health report reads the thread-rows layout with `folderState`, which parses all of `bots.json` and `groups.json` synchronously, and it reads `registry-history.json` (`13808e49bb`). [`store-and-data-format.md`](store-and-data-format.md) has the layout and the history | `server/registry-dual.ts:338-342`, `server/registry-state.ts:104-106` (it calls `inspectRegistryFiles`, `:66-100`), `server/cloud-health.ts:372` |

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads the backend commits of the range
`551b3a887f..3597bf62b6` that this worktree owns. `3597bf62b6` is the
release v0.1.201 (2026-12-10). The release v0.1.200 (`a475ee0999`) is in
the range. Each line number in this section is at `3597bf62b6`.
`server/index.ts` is read only in ranges. The commits read are
`57feef2329`, `048a7c9ca9`, the backend part of `a884cb77c3`, and the
files that are not tests of `181d94661c` and `01a2d76d22`. Two commits of
other worktrees change lines that this file cites: `fc7eb31a5b` (the
service unit, item 5) and `3e5879251c` (the stream cursor, item 2).

The CLI client, `serve`, the container launcher, the reload and the relay
do not change: `git diff --stat 551b3a887f 3597bf62b6` is empty for
`server/cli.ts`, `server/server-launcher.ts`, `server/service-cli.ts`,
`server/config-reload.ts`, `server/listen-url.ts`,
`server/restart-hold.ts`, `server/restart.ts`,
`server/graceful-shutdown.ts`, `server/crash-guard.ts`,
`server/sse-fanout.ts`, `server/routes/event-feed.ts`,
`server/routes/jobs.ts`, `server/job-view.ts`, `scripts/mcp-base-url.ts`
and `relay/`. In `server/headless/` only `args.ts` and `main.ts` change
(item 5.4).

### 1. A busy machine keeps the last status of an engine (`57feef2329`)

1. **Low memory now counts as "pressed".** `why()` of the machine
   pressure gives "low memory N MB available" when the free memory is
   less than `memoryFloor` of the total (`server/machine-pressure.ts:65-66`).
   The floor is 320 MB or 10 % of the total, the larger of the two
   (`server/engine-memory.ts:31`). This check comes after the memory
   stall and before the CPU checks. Before, only a memory stall of 5 % or
   more counted for memory.
2. **Where it applies.** The pressure is on only on Linux, and only when
   the memory gate of the engines is on (`server/machine-pressure.ts:53`,
   `server/engine-memory.ts:888`). That is a Cloud home or a self-hosted
   Linux server. The desktop app, macOS and Windows never read as
   pressed (`server/machine-pressure.ts:1-4`).
3. **A read is "pressed" when the machine was pressed at its start or at
   its end.** The registry reads the pressure before the status check
   and again after it (`server/harness/registry.ts:610`, `:619`).
4. **A pressed read sets the count of calm failures to 0.** A status
   check that does not finish counts as an answer ("down") only after 3
   such checks in a row on a calm machine (`CALM_FAILURES_BELIEVED` is 3,
   `server/harness/probe-hold.ts:16`; used at
   `server/harness/registry.ts:628-629`). Before this commit, a pressed
   read kept the count. Now it sets the count to 0
   (`:628`). An inconclusive read that is not believed keeps the last
   status of the engine and tries again later (`:637-640`, `:648-649`).
   Tests: `server/harness/registry-probe-hold.test.ts:161`, `:183`. An
   older test states the rule on purpose: "on a pressed machine it is
   never taken as broken" (`:143`, from `e446cca7de`, before the range).
5. **Effect (from reading the code, not run).** While the free memory
   stays under the floor, each read is pressed, so the count stays at 0.
   Then an engine whose check never finishes is never taken as down by
   the status check. It
   keeps its last status ("available") for as long as the low memory
   lasts. A new turn on that engine then goes to an engine that does not
   answer. What is new is that low memory, which can last a long time,
   now counts as pressed. This is the theme "One slow or stuck part
   blocks all the others" of section 5 of `changelog.md`.

### 2. The first list of bots gives the cursor of the event stream (`a884cb77c3`)

1. `GET /api/bots` now gives `cursor`: the cursor of the live event
   stream at the time of the snapshot (`server/routes/threads.ts:83`,
   `:132-134`; wire type
   `packages/phone-protocol/src/responses.ts:107-109`). The root gives it
   as `streamCursor: () => \`${STREAM_ID}:${lastSeq}\``
   (`server/index.ts:11906`). The read of the cursor and the snapshot are
   in one synchronous pass, so no frame can come between them.
2. A page opens `/api/events` with that cursor as `since`. The server
   replays the frames after it, or answers `resumed: false`
   (`server/index.ts:14353-14356`). Then the page reads a new snapshot.
   `STREAM_ID` is random for each process (`server/index.ts:4650`), so
   after a restart the cursor gives `resumed: false`.
3. The parse of a cursor and of the heartbeat moved out of
   `server/index.ts` into `server/host/event-stream-cursor.ts`
   (`3e5879251c`, another worktree). `streamCursorSeq` gives null for a
   cursor of another run (`:3-12`). `streamHeartbeatMs` gives the value of
   `OMB_SSE_HEARTBEAT_MS` when it is a positive number, else 15 s
   (`:14-18`; called at `server/index.ts:4651`).
4. **For the CLI.** `events` does not use the new field. Section 3.17
   holds: after a restart the old cursor gives `resumed: false`, and the
   CLI prints it and does not warn.
5. Test: `server/first-snapshot-cursor.e2e.test.ts`. The window part of
   the commit (`src/`) was not read.

### 3. A cancelled job does not start after it gets a slot (`048a7c9ca9`)

`createJobSlots` runs background engine jobs (titles, memory upkeep,
skill review, warm summaries) and the git work of checkpoints, with a
limit for each kind (`server/job-slots.ts:94-98`). A job that waited and
then got a slot started even when its signal was aborted in that time.
Now `run` checks the signal after the slot and before the job
(`server/job-slots.ts:75`). The `finally` still frees the slot. Tests:
`server/job-slots.test.ts:74-105`. This closes one case of "The same work
done two times, or lost": work that runs after a stop.

### 4. A large MCP frame no longer holds the event loop (`181d94661c`)

The MCP stdio client of the chat drivers now counts only the bytes of a
chunk that has no line end, and checks the frame limit
(`server/drivers/chat-mcp-tools.ts`, `onData`, `bufferBytes`). Before, it
measured the whole buffer again for each chunk. The commit says that this
took "seconds of this thread for one big screenshot". This is the theme
"One slow or stuck part blocks all the others". The rest of the two test
commits (`181d94661c`, `01a2d76d22`) changes tests and fixtures only. The
test switches are in
[`environments-and-flags.md`](environments-and-flags.md).

### 5. Facts of other commits on lines that this file cites

1. **The systemd unit does not restart exit 78** (`fc7eb31a5b`). The unit
   now has `RestartPreventExitStatus=78` after `Restart=always`
   (`server/service-unit.ts:53-56`). Exit 78 (`REGISTRY_STOP_EXIT_CODE`)
   means that the thread rows cannot load and a person must choose a
   recovery (`server/registry-stop.ts:18-19`). Exit 74
   (`REGISTRY_RETRY_EXIT_CODE`) means "start again" (`:20-21`). An
   unexpected error on 3 starts in a row gives 78 (`:36-41`). This
   corrects section 3.10, item 2.
2. **The other launchers do not know 74 and 78.** The launchd plist still
   has `KeepAlive` true with no exit rule (`server/service-unit.ts:100`).
   So launchd starts a server that stopped with 78 again (from reading
   the code). `server/restart.ts` has no diff in the range. It starts
   again only on 75 and the crash codes, so `serve` and
   `server/server-launcher.ts` end on 74 and on 78
   (`server/restart.ts:20-23`). Both give the exit code of the server to
   their caller: `serve` returns it (`server/cli.ts:779`, `:901`) and
   `server/openmausbot.ts:7` exits with it; the launcher sets
   `process.exitCode` (`server/server-launcher.ts:74`). So the systemd
   unit sees 78, and under that unit `serve` ends with 74 and the unit
   starts it again after 3 s. Which launcher the container image runs
   was not read.
3. **The owner default of loopback trust** is now
   `server/request-auth.ts:135` (`:126` at `68e42e6e61`). The rule did
   not change: a self-hosted server with no `OMB_LOOPBACK_TRUST` trusts a
   loopback caller as the owner.
4. **`doctor --data --recover CHOICE`** is a new option. It applies one
   recovery choice for a start that stopped on its thread rows
   (`server/headless/args.ts:101`, `server/headless/main.ts:31-39`). The
   help says that the choice moves the old data aside and never deletes
   it. The item "the thread rows at start and stop", item 4, cites
   `main.ts:31-34`. [`store-and-data-format.md`](store-and-data-format.md)
   owns the recovery.

### 6. Notes of batches 25 and 26

1. **The container install with `--local-vm`** (note of batch 25). The
   install script for Podman checks three things before it changes
   anything: an x86-64 machine, no SELinux, and an image that knows
   `OMB_LOCAL_VM_PATH_MAP` (`deploy/podman/install.sh:336-341`). A run
   that put a new Podman client in place and stopped before the restart
   leaves a marker file, so the next run restarts the server
   (`:348-350`, `:382`). With no flag, a new run keeps what the unit
   does now (`:141-143`). `--no-local-vm` leaves the desktops that the
   server started, and says so (`:409-415`).
2. **Two rules for an IPv6 /64** (note of batch 25). The TypeScript relay
   cuts the zone suffix and reads an embedded IPv4 form before it takes
   the /64 (`relay/src/limits.ts:20-35`). The broker of the connected
   apps does not: an address with a zone or an embedded IPv4 tail is
   used as it is (`cloudflare/composio-broker/src/common.ts:82-92`). The
   Rust relay is item 9 of the section "Changes up to `26a102f16`: the
   Rust relay binary". The broker is not in this file.
3. **The Cloud health report has `turnCap`** (note of batch 26), next to
   `threadRows` (`server/cloud-health.ts:279`, `:370`, `:375`). A failure
   gives null.
4. Refused: the access of members to the Local VM routes of each bot
   (note of batch 26). [`security-model.md`](security-model.md) owns the
   access rows. Refused: the owner of the announcements feed. No section
   of this file reads it.
5. Already present: `listen-url.json` (section "Changes up to
   `551b3a887f`", item 1), the thread-rows layout in the health report
   (same section, part 7) and the SIGHUP reload (section "Changes up to
   `741b0e8684`", item 1).

### 7. Lines that moved

`server/index.ts` has 14,888 lines (14,915 at `551b3a887f`). The cap of
the ratchet is the same number (`scripts/testing/file-size-ratchet.test.ts:19`).
Each line below was found again by its text.

| Cite | At `3597bf62b6` |
|---|---|
| `server/index.ts:14782` (the listen line, at `551b3a887f`) | `:14755` |
| `server/index.ts:14914` (SIGINT and SIGTERM) | `:14887` |
| `server/index.ts:14692-14698` (the last catch) | `:14665-14671` |
| `server/index.ts:12181` (SIGHUP install) | `:12162` |
| `server/index.ts:12578` (`dispatchRoutes`) | `:12564` |
| `server/index.ts:12342-12396` (the three route modules) | `:12325-12361` |
| `server/index.ts:671` (the count of work of the restart hold) | `:676` |
| `server/index.ts:14775-14776` (the power check) | `:14748-14749` |
| `server/index.ts:7433` (`restartHold.assertTurns()` in `beginTurn`) | `:7423` |
| `server/index.ts:4646-4650` (the heartbeat, at `b73c43d5e`) | `:4651`, with the parse in `server/host/event-stream-cursor.ts:14-18` |
| `server/index.ts:4660-4680` (the stream id, at `238f2c67e`) | `:4650-4658` |
| `server/service-unit.ts:53`, `:54` (`Restart=always`, `RestartSec=3`) | `:53`, `:56` |
| `server/request-auth.ts:126` (the owner default, at `68e42e6e61`) | `:135` |
| `server/headless/main.ts:37-42` (the help of `login`, 30 days) | `:40-45` |
| `server/index.ts:7075`, `:7092-7093` (the send refusal) | `:7065`, `:7082-7083` |
| `server/index.ts:7059`, `:7121`, `:7145` (`at: queued.queuedAt`) | `:7049`, `:7111`, `:7135` |

### 8. Problems of section 5 of `changelog.md`

| Problem | In this range | Where |
|---|---|---|
| One slow or stuck part blocks all the others | Better: a large MCP frame no longer rescans the buffer. Worse: on a pressed machine an engine that never answers keeps "available" | `server/drivers/chat-mcp-tools.ts` (`onData`), `server/harness/registry.ts:628` |
| The same work done two times, or lost | Better: an aborted job does not start after its slot | `server/job-slots.ts:75` |
| State lost at a restart or a crash | A cursor of another run gives `resumed: false` and a new snapshot | `server/host/event-stream-cursor.ts:3-12` |
| Process control on Windows | Not seen. The machine pressure is never on for Windows | `server/machine-pressure.ts:53` |
| A file written over after a failed read | Not seen in these commits | none |
| A secret or an access right in the wrong place | No change of the loopback trust | `server/request-auth.ts:135` |

## 2. Files read completely

Eight subagents read these files. Each one wrote its report to
`.research/<group>.md` in the worktree (not in git). The number after each
file is its line count.

### Group 1: the documents

- `docs/superpowers/plans/2026-08-31-05-headless-harness.md` (220). Tasks 1
  and 5 (the host adapter) are in desktop-shell.md and are not analyzed
  again.
- `docs/superpowers/plans/2026-08-31-00-control-plane-roadmap.md` (117)
- `docs/headless-cli.md` (569), `docs/verification/headless-cli.md` (39)
- `docs/cli-onboarding.md` (86), `docs/sentinel.md` (206)
- `docs/verification/shared-workspace-trust.md` (133)
- `apps/docs/content/docs/self-hosting/index.mdx` (67),
  `apps/docs/content/docs/self-hosting/networking.mdx` (32)
- `apps/docs/content/docs/getting-started/configuration.mdx` (99)

### Group 2: the command entry, `serve` and `start`

- `server/cli.ts` (1,052), `server/cli-usage.ts` (137),
  `server/cli-program.ts` (34), `server/cli-invocation.ts` (15),
  `server/cli-reach.ts` (100), `server/cli-prompts.ts` (193),
  `server/config-cli.ts` (117), `server/cli-pairing.ts` (152),
  `server/pair-cli.ts` (9), `server/lan-address.ts` (66),
  `server/environment.ts` (153), `server/openmausbot.ts` (10),
  `server/exit.ts` (17), `package.json` (182),
  `scripts/build-npm-package.mjs` (166)
- Tests: `server/cli.test.ts` (711), `server/cli-lifecycle.test.ts` (339),
  `server/cli-stop.e2e.test.ts` (84), `server/cli-printed-commands.test.ts`
  (74), `server/cli-program.test.ts` (37), `server/cli-invocation.test.ts`
  (14), `server/cli-reach.test.ts` (63), `server/cli-prompts.test.ts` (282),
  `server/cli-pair.test.ts` (205), `server/lan-address.test.ts` (69)

### Group 3: `setup`

- `server/cli-setup.ts` (332), `server/cli-setup.test.ts` (767)
- `server/setup-mode.ts` (109), `server/setup-mode.test.ts` (224)
- `server/cli-api-setup.ts` (124), `server/cli-api-setup.test.ts` (197)

### Group 4: the supervisor, restart and shutdown

- `server/restart.ts` (50), `server/restart.test.ts` (152)
- `server/server-launcher.ts` (73), `server/graceful-shutdown.ts` (37),
  `server/graceful-shutdown.test.ts` (52)
- `server/container-init.ts` (58), `server/container-init.test.ts` (72),
  `server/box-memory.ts` (39), `server/box-memory.test.ts` (45)
- `server/data-dir.ts` (56), `server/data-dir.test.ts` (46),
  `server/data-dir-entry-points.test.ts` (50), `server/data-dir-lease.ts`
  (33), `server/data-dir-lease.test.ts` (180)
- `server/fresh-start.ts` (42), `server/fresh-start.test.ts` (68),
  `server/fresh-start.e2e.test.ts` (128), `server/start-failure-text.ts`
  (18) and its test (46), `server/server-lines.ts` (59) and its test (23).
  These four are not about the server lifecycle, in spite of their names.
- `server/crash-guard.ts` (128), `server/crash-guard.test.ts` (148)
- `server/server-update.ts` (245), `server/server-update.test.ts` (226),
  `server/routes/update-check.ts` (63) and its test (84)
- `server/save-batch.ts` (120), `electron/server-supervisor.mjs` (130)
- `scripts/desktop-server-entry.mjs` (49), `scripts/bundle-server.mjs`
  (183), `server/dev-server.ts` (4)

### Group 5: the service files

- `server/service-unit.ts` (322), `server/service-unit.test.ts` (148)
- `server/service-cli.ts` (192), `server/service-cli.test.ts` (132)
- `server/cli-service-trust.e2e.test.ts` (82)
- `scripts/server-installer.test.ts` (734),
  `scripts/smoke-packaged-server.mjs` (548)

### Group 6: the CLI client (target, sign-in, tokens, output)

- In `server/headless/`: `main.ts` (242), `main.test.ts` (88), `args.ts`
  (274), `args.test.ts` (93), `commands.ts` (236, 241 at `eb9059671`),
  `context.ts` (141, 149 at `eb9059671`),
  `client.ts` (216), `client.test.ts` (79), `saved-servers.ts` (191),
  `saved-servers.test.ts` (103), `login.ts` (204), `login.e2e.test.ts`
  (172), `token.ts` (74), `token.test.ts` (120), `connect.ts` (114),
  `connect.test.ts` (109), `connect-existing-file.e2e.test.ts` (89),
  `output.ts` (68), `prompt.ts` (39), `bot-shell.ts` (15)
- `server/routes/cli-login.ts` (189) and its test (89),
  `server/cli-login.e2e.test.ts` (94)
- `server/control-client.ts` (126) and its test (171). This file gates the
  tools that control a computer. It is not the CLI client.

### Group 7: the CLI verbs that do work

- In `server/headless/`: `run.ts` (243, 247 at `eb9059671`), `run.test.ts`
  (248, 266 at `eb9059671`),
  `run-export.test.ts` (111), `events.ts` (126), `events.test.ts` (161),
  `events-reconnect.test.ts` (74), `export.ts` (290), `export.test.ts`
  (423), `send.test.ts` (71, 89 at `eb9059671`), `edit.test.ts` (105),
  `engine.ts` (143),
  `engine.test.ts` (150), `team-file.ts` (272), `team-file.test.ts` (154),
  `team-apply.ts` (493), `team-apply.test.ts` (366), `fleet.ts` (358)
- `server/headless-cli.e2e.test.ts` (232, 251 at `eb9059671`)
- `server/routes/jobs.ts` (161, 164 at `eb9059671`), `server/job-view.ts` (180),
  `server/routes/bot-holds.ts` (58)

### Group 8: the doctors, the stop line, and what was not built

- `server/headless/host-doctor.ts` (323) and its test (195),
  `server/headless/doctor.test.ts` (93)
- `server/doctor/`: `types.ts` (73), `files.ts` (56), `command.ts` (34),
  `run.ts` (172), `start.ts` (78), `backup.ts` (147), `run.test.ts` (123),
  `start.test.ts` (95), `doctor.e2e.test.ts` (148), and the 18 files of
  `checks/` (1,113 lines in total)
- `server/routes/stop-line.ts` (20) and its test (47)
- `server/machine-pressure.ts` (108) and its test (74)

### Files read in ranges

A very large file was read in ranges. The author's rule for these files:
read each commit diff of the feature completely, then the changed functions
and their callers. The table says which diffs were read.

| File (lines) | Ranges read | Diffs of the feature |
|---|---|---|
| `server/index.ts` (15,210) | 284, 397, 516-524, 650-669, 718, 756-770, 946, 2418-2432, 2886-2925, 4655-4690, 7105-7140, 7580-7595, 7603, 7712-7730, 8165-8190, 8232-8250, 8739, 8762, 8805-8812, 9355, 11905-11916, 14410-14520, 15040-15210 | Read in full for this file: `acb1159dc` (the update button), `d4108c8b0` (the crash guard), `0bbe6142f` (the start doctor). Group 7 checked `git log` and found no behaviour commit of its verbs in `server/index.ts` |
| `server/cli.ts` (1,052) | Read in full by group 2. Groups 3, 4 and 5 read ranges for their own topic | The lead read the `server/cli.ts` and `server/service-cli.ts` hunks of `0163e1782`: each adds `windowsHide: true` to one spawn |
| `electron/main.mjs` (3,124) | 290-320, and grep hits near 1149-1200, 1566-1637, 2670-2672 | None read. desktop-shell.md covers this file |
| `scripts/mcp-server.ts` (1,403) | 1-160, 380-470, 640-1403 | None read |
| `docs/self-hosting.md` (2,076) | 1-100, 171-185, 296-414, 765-810, 910-1210, 1347-1368, 1829-1852, 1939-2076 | A document: no diff needed. The other parts are Docker, Podman, phone and model text |
| `README.md` (562) | 93, 282-313, 326-363, 448-562 | A document |
| `deploy/install.sh` (1,185) | 1-30, 45-46, 620-665, 790-880, 960-1030, 1140-1185 | Commit messages of `cb4e458b9` and `6ac21809b` only |
| `server/request-auth.ts` | 100-122, 640-650, 755-756 | security-model.md covers this file |
| `server/headless/args.ts` | read in full by group 6 | none needed |
| `src/lib/devices.ts` (345) | 1-140, 246-311 | None read |
| `electron/capabilities.cjs` (276) | 1-60, 127-265 | None read |
| `server/routes/threads.ts`, `tasks.ts`, `bot-messages.ts`, `channels.ts`, `bots-create.ts`, `bot-patch.ts`, `bot-skills.ts`, `config.ts`, `status.ts` | the handler of each route that a CLI verb calls (ranges in `.research/g7-cli-work.md`) | None read |
| `server/engine-records.ts` (283) | 1-40 | None read |
| `apps/docs/content/docs/self-hosting/redundancy.mdx` (248) | 1-46, 205-248 | A document |

Three commits of `setup` were checked with `git show --stat`.
`6d103270c` touches only `server/cli-setup.ts` and its test.
`312933621` touches `server/setup-mode.ts` and its test, and
`server/setup-request.test.ts` (18 added lines). The lead read that hunk:
a test that a Chief that sets itself up stays the Chief. It is about the
`/setup` turn, not about a server with no desktop. `0163e1782` is the
`windowsHide` change above. `server/openmausbot.ts` (10 lines) was read
in full by the lead.

### The update to `54a74441f` (v0.1.190)

Three readers read the whole diff of each owned commit. The lead checked
the cited lines at `54a74441f`. Read completely at `54a74441f`:
`server/routes/event-feed.ts` (65), `server/routes/event-feed.test.ts`
(108), `server/sse-fanout.ts` (120), `src/lib/websocket-events.ts` (40),
`docs/verification/websocket-browser.md` (20),
`scripts/verify-websocket-feed.ts` (70), `src/lib/pairing-time.ts` (17).
Read in ranges at `54a74441f`:

- `server/headless/args.ts` 79-178, 225-276; `server/headless/main.ts`
  60-78, 94-101, 170-180, 200-233; `server/headless/fleet.ts` 147-157,
  283-330, 360-364; `server/headless/client.ts` 76-100;
  `server/headless/login.e2e.test.ts` 132-143, 170.
- `server/service-unit.ts` 1-5, 44-107, 118-138;
  `server/service-unit.test.ts` 44-49; `server/sessions.ts` 25, 383-386;
  `server/cli-phone-setup.ts` 128-131;
  `server/doctor/checks/secret-modes.ts` 1-40.
- `server/index.ts` (15,157) 669-670, 759-770, 774, 4646-4656,
  14400-14426, 15022, 15143-15157, and the anchors of "Lines that moved";
  `src/lib/live-events.ts` 236-253, 354-470; `server/request-auth.ts`
  232-240, 653-654, 759-760; `server/routes/tasks.ts` 273-279, 346-351;
  `server/lan-address.ts` 1-66; `server/tailnet-listener.ts` 74-232.
- `companion/src/endpoints.ts` 16-106, `companion/src/mdns.ts` 326-354,
  `companion/src/routes.ts` 183-190, `connector/src/home-requests.ts` 1-93.

### The update to `eb9059671` (v0.1.193)

One reader read the whole diff of `093bde4dd`, the diff of the cited
backend files of `c08ab31bb`, and the diff of `server/routes/jobs.ts` of
`04f2f824b`. Read completely at `eb9059671`: `server/send-idempotency.ts`
(123), `server/task-record.ts` (59). Read in ranges at `eb9059671`:

- `server/headless/commands.ts` 125-155; `server/headless/context.ts`
  90-110, 142; `server/headless/run.ts` 165-247;
  `server/headless/send.test.ts` 62-70;
  `server/headless-cli.e2e.test.ts` 40-66; `docs/headless-cli.md`
  166-170.
- `scripts/mcp-server.ts` 338, 985-1000; `server/routes/tasks.ts`
  189-237; `server/routes/channels.ts` 196-212;
  `packages/phone-protocol/src/task-provenance.ts` 34-46;
  `server/routes/jobs.ts` 1-20, 147, 150-160.
- `server/index.ts` (15,152) and `server/request-auth.ts` (798): the
  anchors of the table "Lines that moved" of that section.

### The update to `26a102f16` (v0.1.195)

One reader read the whole backend diff of `40d92c8e76`, `884335fc17`,
`d9b7054e54`, `666c8540cc`, `71894e855a`, `354574410f`, `5b4ddefcad`,
`e2372c018d` and `b058989368`. It read the cited files of the trains
`8c372723c1` (W1) and `5ffaf742b3` (W3). It read the change of the cited
files of other commits: `server/request-auth.ts`, `server/peer-roster.ts`,
`server/start-failure-text.ts`, `server/routes/bot-patch.ts` and
`server/routes/bots-create.ts`. Read completely at `26a102f16`:
`server/lan-share.ts` (150), `server/routes/share-computer.ts` (124),
`server/own-home.ts` (54), `shared/server-setup.ts` (52). Read in ranges at
`26a102f16`: `server/tailscale.ts` 1-230, `server/tailnet-listener.ts`
1-75 and 185-195, `server/cli.ts` 712-752, `server/update-check.ts` 1-70,
`server/routes/channels.ts` 520-570, `server/headless/commands.ts`
140-155, and the anchors of the table "Lines that moved".

The Rust relay binary (`6b6bc5ba67`, `e81a414a77`, `a01de7b35c`), read
completely at `26a102f16`: `relay/rust/src/lib.rs`, `main.rs`, `wire.rs`,
`token.rs`, `config.rs`, `limits.rs`, `log.rs`, `server.rs`, `hosts.rs`,
`splice.rs`, `relay/rust/Cargo.toml`, `relay/Dockerfile.rust`,
`relay/Dockerfile`, `relay/package.json`, `relay/deploy/compose.yaml`,
`relay/deploy/Caddyfile`. Read in part: `relay/rust/src/metrics.rs`
(`:1-260`, `:356-400`), `relay/src/config.ts` (`:1-123`),
`relay/src/server.ts` (`:100-175`), `.github/workflows/relay-image.yml`.
`relay/rust/Cargo.lock` was read as a list of packages.

### The update to `2bd09a761d` (v0.1.197)

Read completely, at `2bd09a761d`: `electron/server-install-plan.mjs` (596
lines), `electron/server-install.mjs` (227), `shared/server-setup.ts` (54),
`electron/ssh-launch.mjs` (203) and `server/tailnet-listener.ts` (260).
Read in part: `electron/ssh-client.mjs:40-70`,
`electron/environments.cjs:16-28`, `:369-383`,
`electron/tailnet-share.mjs:180-205`, `server/cli.ts:730-775`, the named
tests of `electron/server-install-plan.node-test.mjs` and
`electron/server-install.node-test.mjs`, and the step list of
`deploy/e2e/ssh-install.mjs`.

### The update to `68e42e6e61` (v0.1.198): the thread rows at start and stop

Read completely, at `68e42e6e61`: `server/registry-dual.ts` (300 lines),
`server/thread-rows-switch.ts` (28), `server/thread-rows/flag.ts` (100),
`server/doctor/checks/registry-db.ts` (58). Read in part: the hunks of
`37ad3184ba` in `server/index.ts` (`:240`, `:11874`, `:15017`, `:15133`),
`server/headless/main.ts:31-34`, `server/doctor/run.ts:22-26`,
`server/registry-rows.ts` (read completely by the same reader, 703 lines).

### The update to `68e42e6e61` (v0.1.198): a small Cloud's start

Read completely, at `68e42e6e61`: `server/doctor/start.ts` (127),
`server/doctor/run.ts` (168), `server/doctor/checks/messages-db.ts` (125),
`server/doctor/quick-check-thread.ts` (38),
`server/doctor-quick-check.worker.ts` (7), `server/perf/launch-probe.ts`
(56), `server/box-memory.ts` (44). Read in part:
`server/perf/loop-stalls.ts:120-241`, `server/cloud-home-start.ts:50-86`,
`server/index.ts` (the diff of `c84d30bc90`, and `:672`, `:15005-15020`),
and the diffs of `server/perf/perf-host.ts`, `scripts/bundle-server.mjs`,
`docs/cloud-pro.md` and `server/doctor/start.test.ts`.
### The update to `68e42e6e61` (v0.1.198): the bot link, the tailnet and the restart hold

Read completely, at `68e42e6e61`: `server/workspace-people.ts` (44
lines), `server/own-home.ts` (54) and `server/bot-link/far-side.ts` (255).
Read in part: `server/tailnet-listener.ts` (267) at `:40-82`, `:118-124`,
`:195-210`, `:258-264` and the diff of `e504dafb80`, `server/cli.ts:735-756`, `server/sessions.ts:436-467`, `server/admin-activity.ts:275-288`,
`server/index.ts:753`, `:860-866`, `:1403`, `:12532`, `:12546`, and the
diffs of `e504dafb80`, `b560c267e2` (backend files) and `2bd1249da9`.
For the restart hold (`5cb1bf1b0d`), the main session read
`server/restart-hold.ts` (87 lines) completely, and
`server/routes/update-check.ts:50-82`, `server/index.ts:673`, `:7077`,
`:7094-7095`, `:7435` and `electron/update-all-run.mjs:294-364`. The
other lines of part 4 come from the report of the agent of the turns,
which read `server/restart-hold.test.ts` (72) and
`server/room-restart-hold.e2e.test.ts` (50) completely.

## 3. How it works

### 3.1 The command entry

1. The npm package has one command, `openmausbot`. Its `cli.js` imports
   `dist-server/openmausbot.js` (`scripts/build-npm-package.mjs:39-66`;
   `:39-74` at `68e42e6e61`, where the `dependencies` of the package also
   list the two engine SDKs, section "Changes up to `68e42e6e61`
   (v0.1.198), batch 23", part 1). The
   root `package.json` has no `bin` key. Its script `omb` is the
   `pnpm omb` form of a checkout (`package.json:34`,
   `server/cli-invocation.ts:3-10`).
2. `main(argv)` sends the arguments in this order
   (`server/cli.ts:974-1052`):
   1. `sentinel ...` to the health scanner (out of scope).
   2. `config backups|restore` to `server/config-cli.ts`.
   3. A headless verb to `server/headless/main.ts`, loaded only then
      (`server/cli.ts:977`). `routeCli` decides which verbs are headless
      (`server/cli-usage.ts:7-11`): bare `login`, `logout`, `status` and
      `stop` are headless. `account login|logout|status`, and `login` with
      `--email` or `--relay`, are classic.
   4. Else the classic parser. A usage error prints the error and
      "All commands and options: <prefix> --help", and exits 2
      (`server/cli.ts:978-982`).
3. The classic commands are `setup`, `start`, `serve`, `pair`, `sessions`
   (alias `devices`), `status`, `login`, `logout`, `access`, `service`,
   `browser`, `fleet`, `help` and `version` (`server/cli.ts:125`). No
   arguments, or a first argument that is a flag, means `start`
   (`server/cli.ts:128-129`).
4. **There is no command that stops the server.** `stop` is not a classic
   command. `openmausbot stop` is a headless verb that stops the turns of
   bots (`server/headless/args.ts:92`). The server stops only on a signal to
   `serve`, or through its service manager. `server/cli-stop.e2e.test.ts`
   tests the stop of a bot's turn, not of the server.
5. Before the classic switch, `main` writes `process.env.OMB_DATA_DIR`
   (`server/cli.ts:983`). The data folder is `--data-dir`, else
   `OMB_DATA_DIR`, else `~/.openmausbot` (`server/data-dir.ts:45-56`). The
   port is `--port`, else `OMB_PORT`, else 8799 (`server/cli.ts:135`).

### 3.2 `serve`: from the command to a server that answers

`serveUntilStopped` (section 3.8) calls `runServe`
(`server/cli.ts:669-893`) one time for each start.

1. **Is a server there already?** When `/api/health` on the port answers
   with `app: "openmausbot"`, `serve` prints "something already answers on
   http://127.0.0.1:<port>; use <prefix> pair against it, or --port for a
   second server" and exits 1 (`server/cli.ts:671-674`). This check looks
   only at the port, not at the data folder. A server of the same data
   folder on another port is found later, by the data folder lease of the
   child.
2. The public address is `--public-url`, else `OMB_PUBLIC_URL` when it is
   valid. `--local` ignores `OMB_PUBLIC_URL` (`server/cli.ts:675`, `:716`).
3. The remote ways in start their helpers: Tailscale, the tunnel, and Caddy
   for `--domain`. Each failure exits 1 (`server/cli.ts:677-707`). These
   are out of scope.
4. **The server is a child process.** A bundled install runs
   `node index.js`. A checkout runs `node --experimental-strip-types
   index.ts` (`server/cli.ts:604-615`). `serve` does not use the bootstrap
   `desktop-entry.mjs`, so it gets no compile cache and no heap size from
   the memory limit. Only the container launcher has those (section 3.11).
5. With no built UI next to the server, `serve` prints "note: no built UI
   found next to the server; the API runs but browsers get no page" and
   starts the server all the same (`server/cli.ts:709`).
6. **The environment of the child** is the whole environment of `serve`,
   plus `OMB_DATA_DIR`, `OMB_PORT`, `OMB_WEBHOOK_PORT` (the port plus 1
   when not set), `OMB_STATIC_DIR`, `OMB_SKILLS_DIR`,
   `OMB_ENVIRONMENT_LABEL` (from `--label`), `OMB_LAN` and `OMB_PUBLIC_URL`
   (`server/cli.ts:710-729`).
7. **The owner token under service trust.** When the loopback trust
   resolves to `service`, `serve` makes 32 random bytes (43 characters in
   base64url) (`server/cli.ts:718-719`). The environment gets only the flag
   `OMB_CLI_OWNER_STDIN=1`. The token goes to the standard input of the
   child, with a new line, and `serve` then closes that input
   (`server/cli.ts:756-761`). The comment says why: every engine that the
   server starts inherits its environment (`server/cli.ts:717`). The server
   reads at most 256 characters, keeps one line that matches
   `^[A-Za-z0-9_-]{43}$`, and deletes the flag
   (`server/index.ts:758-769`). The token opens only GET and POST of
   `/api/auth/pairing` (`server/request-auth.ts:649-650`, `:755-756`).
8. `--lan` on a computer with no private address logs the refusal and
   starts on loopback only. It does not exit (`server/cli.ts:726-729`).
9. **A stop during the start.** SIGINT or SIGTERM before the spawn sets a
   flag. `serve` then prints "Startup cancelled. No server was started;
   your saved work is unchanged." and exits 130 (`server/cli.ts:733-736`,
   `:766-769`).
10. In the guided form (`start`), the child writes to
    `<data>/logs/server-<ms>-<pid>.log`. The folder gets mode 0700, and the
    file is opened with `wx` and mode 0600 (`server/cli.ts:739-745`). In
    plain `serve` the child writes to the terminal of `serve`.
11. **The spawn** (`server/cli.ts:756`): not detached, so the child stays
    in the process group of `serve`. `windowsHide: true` keeps a console
    window from opening on Windows (commit `0163e1782`).
12. **The exit code of the child** (`server/cli.ts:776-780`): a spawn error
    gives 1. A death by SIGTERM or SIGINT gives 0. A death by a crash
    signal (SIGKILL, SIGABRT, SIGSEGV, SIGBUS, SIGILL, SIGFPE) gives 70.
    Another signal gives 1. An exit code passes through.
13. **The ready wait** (`server/cli.ts:808-821`). `serve` polls
    `/api/health` each 250 ms. It accepts the answer only when `pid` equals
    the process id of its child, so another program on the port does not
    count (`server/cli.ts:270-275`). The limit is
    `OMB_SERVE_READY_TIMEOUT_MS`: 60 s by default, from 5 s to 1 hour. A
    bare number is milliseconds. A value that cannot be read keeps 60 s
    with no warning (`server/headless/args.ts:266-274`).
    - The child exits first: "OpenMausBot could not start." with the log
      path, and the exit code of the child.
    - The limit ends first: "OpenMausBot did not become ready within <time>."
      Then `serve` stops the child and exits 1.
14. **The banner** (`server/cli.ts:849-885`). `serve` prints the version
    and the label of the server, the data folder, the browser engine line,
    and how to reach the server.
15. **The pairing code.** `serve` makes a code only in the guided form, or
    when there is a remote way in (or service trust) and its standard
    output is a terminal (`server/cli.ts:866-882`). Plain `serve` with no
    way in prints the list of ways in and no code. Output to a pipe (a
    service, CI) never gets a code. `--no-pair` turns the code off.
    - The help text says that plain `serve` prints a code in a terminal
      (`server/cli-usage.ts:72-74`). The code does not do that.
    - For a link that the phone app refuses, the block keeps the QR for
      the camera and says what the app needs (section "Changes up to
      `fa1a92378`") (changed after v0.1.187).
    - The hint for no way in prints `<prefix> login`
      (`server/cli-reach.ts:88-89`). That is the headless sign-in, not
      `account login`. The test of printed commands does not parse
      headless verbs, so this wrong hint passes
      (`server/cli-printed-commands.test.ts:29`).
16. `serve` then waits for the exit of its child and returns its code
    (`server/cli.ts:886`). The process of `serve` lives exactly as long as
    the server.

### 3.3 `start` and `setup`

`onboarding.md` sections 3.11 and 3.12 have the questions of the setup
wizard. This section adds only what touches a server with no desktop.

1. `start` and `setup` both go to `runOnboardingCommand`. `serve` never asks
   a question (`server/cli.ts:985-989`).
2. `setup` needs a terminal on both the input and the output. Else it
   prints "Setup needs an interactive terminal. Run <prefix> setup in a
   terminal, or start unattended with <prefix> serve." and exits 1
   (`server/cli.ts:914-918`). **There are no flags for a setup with no
   terminal.** A headless server is set up by `openmausbot engine set` and
   `team apply` (section 3.19), or by a `config.json` that a person writes.
3. `start` checks if this workspace runs already: the same port and the
   same `environment-id` file as the descriptor of the server
   (`server/cli.ts:278-286`). The comment says: "Never attach to another
   workspace just because it listens on the requested port"
   (`server/cli.ts:277`).
   - It runs, with no access flag: "Your workspace is already running", the
     browser opens, exit 0 (`server/cli.ts:925-928`).
   - It runs, with `--local`, `--tunnel`, `--tailscale` or `--public-url`:
     "This workspace is already running. Stop it before changing local or
     remote access; the current connection was not changed." Exit 1
     (`server/cli.ts:921-924`).
4. `setup` skips that check (`server/cli.ts:920`). Against a running
   server, the wizard fails at the data folder lease
   (`server/cli-setup.ts:209-210`). That error is not a cancel, so
   `runOnboardingCommand` throws it again (`server/cli.ts:968`). The entry
   prints the message of the error and exits 1 (`server/openmausbot.ts:7-9`).
   So the person sees a raw error, not the friendly text.
5. `setup` starts no server. It prints "All set. Start with: <prefix>"
   (`server/cli.ts:958-963`).
6. `start` with no terminal and a complete setup runs as plain `serve`
   (guided is false) (`server/cli.ts:965-966`).
7. The only write of the wizard is one atomic save of `config.json` with
   mode 0600 (`server/cli-setup.ts:321-322`, `server/config.ts:990`). The
   phone choice is a second, separate write (`server/cli.ts:946-957`).
8. The wizard holds the data folder lease while a person sits at a
   question. A server cannot start on that folder during that time
   (`server/cli-setup.ts:209-210`, `:330`).
9. **There is no server-wide "setup mode".** `server/setup-mode.ts` is a
   block of instructions for one turn. A chat message that starts with
   `/setup` adds it. It gives no access right and ends with that turn
   (`server/setup-mode.ts:1`). The gate is the `agentsMcp` capability flag,
   not a driver name (`server/index.ts:7603`, `:7721`, `:8173-8175`).

### 3.4 The stop of `serve`

1. SIGINT or SIGTERM to `serve` calls `stop()` (`server/cli.ts:803-805`).
   `stop()` runs one time. A second signal does nothing more
   (`server/cli.ts:785`).
2. `stop()` (`server/cli.ts:784-802`), in this order:
   1. It disposes the account service of the tunnel.
   2. It stops the tunnel, Caddy and the Tailscale share, one after the
      other. Each error is ignored. **None of these three waits has a time
      limit** (`server/cli.ts:789-793`).
   3. When the child still runs, it sends SIGTERM. A timer sends SIGKILL
      after 10,000 ms. It waits for the exit of the child.
   4. It removes the socket of the tunnel.
3. It signals only the direct child, never a process tree
   (`server/cli.ts:793-794`). The server stops its engines itself
   (section 3.6).
4. In a terminal, Ctrl+C reaches both `serve` and the server, because they
   are in one process group (inference from the spawn with no `detached`,
   `server/cli.ts:756`).
5. When `serve` is killed with SIGKILL alone, nothing tells the server. No
   code in the server watches its parent. The server keeps the port and
   the data folder lease. The next `serve` refuses the busy port
   (section 3.2, step 1).

### 3.5 Who starts the server again

The plan wanted one supervisor, `server/supervisor.ts`, with `start`,
`stop` and `status`, and no restart policy of its own: systemd was to do
the restarts (`docs/superpowers/plans/2026-08-31-05-headless-harness.md:95-116`,
`:191`). That file was never made. Four programs do its job:

| How the server runs | What starts it again | Policy | Source |
|---|---|---|---|
| `serve` or `start` in a terminal | the CLI process itself, a loop around `runServe` | `server/restart.ts`, called with no stop flag | `server/cli.ts:895-905` |
| a systemd or launchd service | the service manager runs `serve`, so two layers | systemd `Restart=always`, `RestartSec=3`, or launchd `KeepAlive`, above `server/restart.ts` | `server/service-unit.ts:52-53`, `:97-98` |
| the container image | `tini` as process 1, then `server/server-launcher.ts`, then the server | `server/restart.ts`, with the stop flag | `server/server-launcher.ts:24-51` |
| the desktop app | `electron/server-supervisor.mjs` | its own: 1, 2 and 4 s, then a dialog | `electron/server-supervisor.mjs:11-14`, `:73-82` |
| `pnpm dev:server` | nothing | none | `server/dev-server.ts` |

**The restart policy** (`server/restart.ts:2-45`):

1. Exit 75 (`RESTART_EXIT_CODE`) asks for a new start. It starts again at
   once, at most 5 times in a row (`MAX_RESTARTS`).
2. A crash starts again after 1, 2, 5, 15 and 30 s
   (`CRASH_BACKOFF_MS`), then the supervisor gives up with that code. A
   crash is exit 70 (`CRASH_EXIT_CODE`), exit 134, 135, 136, 137 or 139,
   or a death by SIGKILL, SIGABRT, SIGSEGV, SIGBUS, SIGILL or SIGFPE
   (`server/restart.ts:13-17`). Exit 132 (SIGILL as an exit code) is not in
   the list.
3. A run of 60 s (`STABLE_RUN_MS`) sets both counts to zero. The two counts
   are separate, so a mix of 75 and crashes can give up to 10 new starts
   in a row.
4. Any other exit (0, 1, 2, 130, a death by SIGTERM, SIGINT or SIGHUP)
   ends the supervisor. Since `4632e41b01` the container launcher and
   `serve` pass SIGHUP on to the server, which reloads ("Changes up to
   `741b0e8684` (after v0.1.198)", item 1).
5. When the caller passes `stopping = true`, the policy never starts the
   server again (`server/restart.ts:31`).

**What differs in the desktop supervisor** (`desktop-shell.md` has its
detail): it ignores the exit code and the signal. Any exit of a child that
was ready gets the same 3 tries at 1, 2 and 4 s (`electron/server-supervisor.mjs:73-82`).
No file under `electron/` uses `server/restart.ts`.

**Who asks for exit 75.** The server exits 75 only when `restartRequested`
is set and the close was clean (`server/index.ts:15196`). Three places set
it: a reload of a Cloud home (`server/index.ts:8739`), a restore of a Cloud
home (`server/index.ts:11908`), and `POST /api/move/forget` on loopback
after a move to the Cloud (`server/index.ts:9355`,
`server/routes/move-freeze.ts:34-40`). The last one has no Cloud gate, so a
desktop server can also exit 75 this way. No update flow exits 75.

### 3.6 The stop inside the server

composition-root.md section 3.10 has this flow. What this file adds:

1. Only SIGINT and SIGTERM have a handler
   (`server/index.ts:15209`). **No handler catches SIGHUP** (the terminal
   closes), SIGQUIT, or SIGBREAK on Windows. Corrected at `741b0e8684`:
   off Windows, SIGHUP now reloads `config.json` and does not stop the
   server ("Changes up to `741b0e8684` (after v0.1.198)", item 1).
   SIGQUIT and SIGBREAK still have no handler. Node then ends the process at
   once: no stop job runs, nothing is flushed, and the lease file stays.
   The next start finds the lease dead and takes it.
2. A second signal is ignored (`server/graceful-shutdown.ts:21`).
3. The 14 stop jobs start in array order, each through
   `Promise.resolve().then(job)`, and run at the same time after their
   first wait (`server/graceful-shutdown.ts:29`,
   `server/index.ts:15134-15180`). The first job is synchronous and long.
   A throw in it skips the rest of that job.
4. All jobs race one limit of 8 s (`SHUTDOWN_DEADLINE_MS`,
   `server/graceful-shutdown.ts:10`). The comment gives the reason for 8 s.
   It is above the stop of the engines and browsers. It is below the 9.5 s
   wait of the desktop and the 10 s stop of Docker (`:7-9`).
5. Then `bus.flushWithin(1_000)` and `finish`: it closes the sessions,
   writes the deferred saves, closes the message database, marks the
   engine run clean, releases the lease and exits
   (`server/index.ts:15182-15196`). The work in `finish` has no time limit
   of its own.
6. When the 8 s limit ends first, the jobs that still run continue during
   `finish` (`server/index.ts:15181`). So the comment "Release only after
   the concurrent cleanup jobs settle" is true only when they end in 8 s.
7. A failed save of the sessions makes the exit code at least 1
   (`server/index.ts:15187-15192`). A restart that was asked (75) then
   becomes exit 1, and no supervisor starts exit 1 again.
8. The main HTTP server is not in the list of stop jobs. It closes only
   with the process.
9. **The deferred saves** are written at exit only for exit 0 and 75
   (`server/save-batch.ts:94-95`). Exit 1, exit 70, SIGKILL and Windows
   `TerminateProcess` lose up to 1 s of them (`server/save-batch.ts:51-57`,
   `:87-93`). The comment says that the desktop stops its server on Windows
   with `TerminateProcess` (`server/save-batch.ts:91-92`).
10. **The engines.** Each engine leads its own POSIX session, so nothing
    signals it when the server dies. A clean stop stops them
    (`registry.disposeAll()`, `server/index.ts:15165`) and marks the run
    clean. A death leaves no clean mark. Then the next start of the same
    data folder stops what that run left. It finds those processes by a
    random run tag in the environment of each engine. This is off on Windows
    (`server/engine-records.ts:1-10`).

### 3.7 A fatal error during a stop

1. The crash guard handles each error that nothing caught
   (`server/crash-guard.ts:94-128`). An error inside a turn fails only that
   turn. An error outside a turn that is not a closed connection is fatal.
2. The fatal path is not the graceful stop. It marks the cut turns, races
   `registry.disposeAll()` against 5 s, releases the lease and exits 70
   (`server/index.ts:15210`). It flushes nothing from memory: the comment
   lists "ledgers, journals, sessions, bus, registries". A timer of 20 s
   (`FATAL_EXIT_DEADLINE_MS`) exits 70 in any case
   (`server/crash-guard.ts:52`, `:116-119`).
3. **The crash guard has its own `closing` flag and cannot see a graceful
   stop that runs** (`server/crash-guard.ts:98`). A fatal error during the
   8 s of a graceful stop takes the fatal path. It can exit 70 before
   `finish` runs. Then:
   - the sessions stay open, and people must sign in again.
   - the engine run gets no clean mark, so the next start sweeps it.
   - the deferred saves are lost.
4. A throw inside a stop job does not start this, because
   `Promise.allSettled` catches it. Only a timer or an event callback can
   (inference from `server/graceful-shutdown.ts:29`).

### 3.8 `serve` starts the server again after a person stops it

This defect is new in this file. The lead checked each line.

1. `serveUntilStopped` makes one restart policy and loops: it runs the
   server, then calls `policy.again(code)` (`server/cli.ts:896-905`). It
   passes no stop flag and no signal.
2. The container launcher passes both: `policy.again(code, stopping,
   signal)` (`server/server-launcher.ts:31`, `:38`).
3. Case A, a slow stop. A person presses Ctrl+C, or systemd sends SIGTERM.
   `stop()` sends SIGTERM to the child and SIGKILL after 10 s
   (`server/cli.ts:792-797`). The graceful stop of the server can take
   8 s, plus 1 s for the bus, plus the work of `finish` with no limit
   (section 3.6). When the total is more than 10 s, the child dies by
   SIGKILL. That maps to 70 (`server/cli.ts:779`). `policy.again(70)`
   returns true, and `serve` starts the server again 1 s later.
4. Case B, a fatal error during the stop. The server exits 70 (section
   3.7). `serve` starts it again in the same way.
5. In both cases the next run has `pair: false` and `open: false`
   (`server/cli.ts:903`). The signal handlers of the first run were removed
   in its `finally` (`server/cli.ts:890-891`), and the new run adds new
   ones.
6. Under systemd, the unit has `KillMode=mixed` and `TimeoutStopSec=30`
   (`server/service-unit.ts:54-55`). What systemd does with a new child
   that starts during its own stop is not verified (section 9).
7. The tests of `serveUntilStopped` use a fake run that returns codes
   (`server/restart.test.ts:33-51`, `:147`). No test stops it during a run.

### 3.9 Install as a service

1. `openmausbot service install [the options of serve]` and `service
   uninstall` are the only service commands. There is no `status`,
   `start`, `stop`, `restart` or `logs`. `service` with no action is a
   usage error, exit 2 (`server/cli.ts:186-187`, `:217`).
2. `servicePlan` chooses by the operating system
   (`server/service-unit.ts:118-138`):
   - Linux: the draft `<data>/openmausbot.service`, installed in
     `/etc/systemd/system/openmausbot.service`. It is a system unit, not a
     user unit, with `User=` the current user and
     `WantedBy=multi-user.target`. It starts at boot.
   - macOS: the draft `<data>/com.openmausbot.serve.plist`, installed in
     `~/Library/LaunchAgents/`. It is a LaunchAgent in `gui/<uid>`, so it
     starts at login, not at boot.
   - Any other system: no plan. The CLI prints "services are written for
     Linux (systemd) and macOS (launchd); on Windows, use Task Scheduler to
     run `openmausbot serve` at startup" and exits 1
     (`server/service-cli.ts:63-67`). FreeBSD gets the same text that names
     Windows.
3. **The arguments for `serve`** in the file: `--port` and `--data-dir`
   always, then one of `--domain`, `--tunnel` or `--tailscale`, then
   `--public-url`, `--lan`, `--relay` and `--label`. `--no-pair` and
   `--local` are dropped (`server/service-cli.ts:45-57`).
4. **Under npx**, npm can delete its cache. So the CLI puts a copy of this
   exact version in `<data>/app/<version>` (folder mode 0700) with
   `npm install`, and the file runs that copy. It also sets
   `OMB_CLI_PREFIX="npx openmausbot"`. The `npm install` has no time limit
   (`server/service-cli.ts:74-78`, `:105-126`). When the copy fails, the
   CLI exits 1 before it writes anything.
5. **The write.** The CLI makes the data folder with mode 0700, then writes
   the draft with a plain `writeFileSync` and mode 0644. The write is not
   atomic (`server/service-cli.ts:90-92`).
6. **It runs nothing.** It prints the commands to install, and the person
   runs them (`server/service-unit.ts:124-125`, `:133-134`):
   - Linux: `sudo install -m 644 <draft> /etc/systemd/system/openmausbot.service`,
     `sudo systemctl daemon-reload`, `sudo systemctl enable --now openmausbot`.
     The reverse: `disable --now`, `rm`, `daemon-reload`.
   - macOS: `mkdir -p ... && cp <draft> <installed>`, then
     `launchctl bootstrap gui/$(id -u) <installed>`. The reverse:
     `launchctl bootout gui/$(id -u)/com.openmausbot.serve`, then `rm`.
   - No path in these strings is quoted for the shell.
7. `service uninstall` only prints the reverse commands. The draft, the
   `app/` copy and the logs stay (`server/service-cli.ts:68-72`).
8. **Install two times.** The second install writes over the draft. On
   Linux the printed hint to change options is `sudo systemctl
   daemon-reload && sudo systemctl restart openmausbot`
   (`server/service-cli.ts:100`). That hint does not copy the new draft to
   `/etc`, so the restart runs the old unit. On macOS the hint is
   `launchctl bootstrap` alone, with no `cp` and no `bootout`.
9. **Under `sudo`** the CLI writes `User=root` and the home of root. It
   does not read `SUDO_USER` (`server/service-unit.ts:316-322`,
   `server/service-cli.ts:61`).
10. **Logs.** Linux: the journal (`journalctl -u openmausbot -f`). macOS:
    `<data>/logs/service.log` for both outputs, with no rotation
    (`server/service-cli.ts:99`, `server/service-unit.ts:99-102`).
11. **No check that the file is stale.** Nothing reads the installed unit
    back. When Node or the package moves, the unit points at a path that
    is gone, and nothing tells the person. The health scanner (`sentinel`)
    has such a check for its own schedule (`server/service-unit.ts:292-314`).
    Its document says why: "launchd and systemd fail quietly when a
    path is gone" (`docs/sentinel.md:176-180`).
12. The server never finds out that a service manager runs it: no code
    reads `INVOCATION_ID`, `NOTIFY_SOCKET` or `XPC_SERVICE_NAME` (search of
    `server/`).

### 3.10 The restart layers under a service

1. systemd `Restart=always` and launchd `KeepAlive=true` start the process
   again after **every** exit (`server/service-unit.ts:52-53`, `:97-98`).
   That includes:
   - the last 75 or 70 of the restart policy of `serve`, after 5 crashes
     or 5 restarts in a row.
   - a start that `serve` refuses: exit 1 (for example a busy port), or
     exit 2 (a bad option).
   - a clean exit 0.
2. The unit sets no `StartLimitBurst`, no `RestartPreventExitStatus` and no
   `SuccessExitStatus`. (Corrected at `3597bf62b6`: the unit now has
   `RestartPreventExitStatus=78`, see "Changes up to `3597bf62b6`", item
   5.1.) The plist has no `ThrottleInterval` and no
   `KeepAlive` dictionary. So the unit adds no limit of its own to a crash
   loop or to a bad option. If the default start limit of systemd, or the
   throttle of launchd, ends the loop is not verified (section 9, item 2).
   P668 of `docs/plan/desktop-shell.md` said "a crash loop never ends" as an
   inference. The code confirms only the part that is in the files, and it
   is wider than P668 said: exits 0, 1 and 2 also start again.
3. The plan of the reference wanted `Restart=on-failure`, `RestartSec=5`,
   a separate user, `StateDirectory=openmausbot` and `ProtectSystem=strict`
   (`docs/superpowers/plans/2026-08-31-05-headless-harness.md:191`). The
   code has none of these hardening lines.
4. **Loopback trust under a service.** The unit and the plist set no
   `OMB_LOOPBACK_TRUST`. So the server falls back to "self-hosted default",
   which is `owner` (`server/request-auth.ts:119`). Each program on that
   computer, a bot's shell too, counts as the owner. The trust test sets
   the variable by hand (`server/cli-service-trust.e2e.test.ts:37-81`).
5. With `--domain`, the unit adds `AmbientCapabilities=CAP_NET_BIND_SERVICE`
   so that Caddy can bind ports 80 and 443 (`server/service-unit.ts:57-61`).
   An ambient capability passes to each child, so each bot process gets it
   too (inference).

### 3.11 The container launcher

The container image starts `server/server-launcher.ts`. It is the only
supervisor that is a separate program.

1. As process 1 on Linux, it starts itself again under `/usr/bin/tini`, so
   that `tini` reaps orphan processes (`server/container-init.ts:22-35`,
   `server/server-launcher.ts:60-62`).
2. It removes a lease file that its own earlier run left. It prints
   "Removed <path>, left by this container's server (process <pid>) when it
   stopped without closing." A failure prints a warning and the start
   continues (`server/server-launcher.ts:65-70`).
3. It gives the server a heap of 60 % of the memory limit of the
   container, from 128 to 4,096 MiB (`server/box-memory.ts:30-39`). It also
   gives it the compile cache in `<data>/cache/node-compile`
   (`server/server-launcher.ts:14-22`).
4. It passes SIGTERM and SIGINT to the child. A signal during a pause
   between two starts ends the launcher with 0 at once
   (`server/server-launcher.ts:31`). A second signal sends the same signal
   again. It never sends SIGKILL and has no time limit: Docker's own stop
   limit does that.
5. A spawn error ends it with 1 and no new try
   (`server/server-launcher.ts:36`).

### 3.12 The server update button

1. The server never installs an update. For a Docker install, it writes a
   request file in a folder that the host gives it. A root script on the
   host sees the file, runs `update.sh` and replaces the container
   (`server/server-update.ts:1-3`). For any other install, the window only
   shows a command to run.
2. **The open risk is written in the code.** The folder belongs to the
   user of the server. The comment says: "until the bots' sandbox is on for
   self-hosted servers, a bot can leave the same file, and gets that same
   update" (`server/server-update.ts:5-9`). The runner never reads the file, so
   the bot can only start the same update that an admin can. A commit
   outside the update to `eb9059671` changes the sandbox default and the
   comment of `server/routes/update-check.ts`. Another group reads it
   (section "Changes up to `eb9059671`", item 4).
3. The limits (`server/server-update.ts:23-29`):
   - one request in 5 minutes.
   - a request that the host does not take in 2 minutes is withdrawn.
   - a run that says "running" for more than 2 hours counts as failed.
   - the outcome shows for 1 hour.
4. Requests go through one queue, so two presses cannot mix
   (`server/server-update.ts:192`, `:239-243`). A request is not refused
   while turns run (`server/server-update.ts:154`).
5. The pending record `server-update.json` in the data folder is written
   with a temporary file and a rename, mode 0600
   (`server/server-update.ts:113-118`).

### 3.13 The CLI client: which server, and which credential

1. **The verbs.** `server/headless/args.ts:79-153` has a table of 44 verb
   keys with their arguments and flags. This file first said 41: a count of
   the table at `238f2c67e` gives 44. At `54a74441f` the table has 46 keys,
   with `threads archive` and `threads unarchive`
   (`server/headless/args.ts:79-155`, changed in v0.1.190). Each verb also
   takes `--url`,
   `--port`, `--token-file`, `--json`, `--quiet` and `--help`
   (`server/headless/args.ts:38-45`). There is no `--token` flag on
   purpose, because other programs can read a command line
   (`server/headless/args.test.ts:38-39`, `docs/headless-cli.md:88-90`).
2. **The token** comes first: `--token-file`, else `OPENMAUSBOT_TOKEN`
   (`server/headless/client.ts:52-65`). An empty or unreadable file is a
   usage error.
3. **The target server**, in this exact order
   (`server/headless/client.ts:67-108`):
   1. A named server: `--url`, then `--port`, then `OPENMAUSBOT_URL`, then
      `OMB_PORT`.
   2. The saved current server, but only when nothing is named and no token
      was given.
   3. Else, a probe of `http://127.0.0.1` on ports 8799, 18799 and 28799,
      one after the other, 2 s each. None answers: exit 5 "no OpenMausBot
      server answered on 127.0.0.1 ports 8799, 18799, 28799".
   4. A token with no named server is a usage error: "a token needs a named
      server, so it is never sent while looking for one".
4. **The saved sign-in** goes only to the saved current server, or to a
   named server whose URL is the same string as the saved URL
   (`server/headless/client.ts:110-111`). A server found by the probe never
   gets a credential.
5. Before it sends a saved sign-in, the client reads
   `/.well-known/openmausbot/environment` and compares the environment id
   (`server/headless/client.ts:114-120`):
   - Another id: exit 4, "the server at <url> is not "<label>", the one you
     signed in to". Another server can take the same port later.
   - **The read fails: the token is sent all the same** (fail open,
     `server/headless/client.ts:116-117`). The helper of the older commands
     does the opposite: a failed read means no token
     (`server/headless/saved-servers.ts:172-191`).
6. The credential goes as `Authorization: Bearer <token>`, never in a URL
   or a command line (`server/headless/client.ts:125-130`).
7. **The bot shell** (`server/headless/bot-shell.ts:8-12`). When one of 7
   environment markers is set, the CLI acts as the bot:
   - it never uses the saved sign-in.
   - `login`, `logout`, `use` and `servers` exit 5.
   - a 403 answer is exit 5, not 4.
   An explicit token still works. The file says that this is not a
   security boundary (`server/headless/bot-shell.ts:2-3`). A bot with Full
   access runs as the person (`docs/headless-cli.md:57-58`).
8. **The HTTP layer.** The CLI imports `scripts/mcp-server.ts` and uses its
   request and tool functions (`server/headless/client.ts:9-12`, `:113`,
   `:124`, `:143`). So each request has the time limit of the MCP server:
   30 s, or `OPENMAUSBOT_MCP_TIMEOUT_MS` from 1 to 120 s
   (`scripts/mcp-server.ts:45-50`). `raw()` has 60 s, and a stream has no
   limit (`server/headless/client.ts:137-142`). `login` and `connect` use
   their own 15 s limit with `redirect: "error"`. **No request is tried
   again, except the send of `run` (section 3.15).**
9. **The error mapping** `explain` (`server/headless/client.ts:173-203`):
   - 401: exit 4.
   - 403: exit 4 when the caller has no sign-in and is not in a bot shell,
     else exit 5.
   - 404: exit 7 only when the text is "no such ...", else exit 1.
   - 409: exit 6.
   - A network failure: exit 5. An abort: exit 130. Anything else: exit 1.
10. `validateBaseUrl` refuses plain `http` to a public host, a URL with a
    user or a password, and a URL with a path (`scripts/mcp-server.ts:9-30`).
    It runs when the module loads, so a bad `OPENMAUSBOT_URL` breaks every
    verb (`server/headless/client.ts:28-36`).
11. **Ctrl+C** is caught only for `run`, `wait` and `events`
    (`server/headless/main.ts:222-229`). The 130 path of `login`
    (`server/headless/login.ts:99`) never runs in the real process.

### 3.14 Sign-in, tokens and `connect`

security-model.md section 3.6 has the card and its server checks. This
section adds the client side and the limits.

1. **Which server to sign in to** (`server/headless/login.ts:42-61`): the
   argument `SERVER`, then a named server, then the probe of the three
   ports. The saved current server is not a choice here. A host with no
   scheme gets `http` for a loopback name, else `https`.
2. **The direct path.** On a loopback server that the desktop app does not
   run, `login` makes a pairing code and uses it at once. No card shows,
   and the session has the `admin` and `client` scopes
   (`server/headless/login.ts:71-76`, `:125`). The gate is
   `capabilities.selfUpdate !== "desktop-managed"`
   (`server/headless/login.ts:18`). The test says why: "a command here is
   that server's owner" (`server/headless/login.e2e.test.ts:161`).
3. **The card path** (`server/headless/login.ts:78-111`):
   1. The client makes a verifier of 32 random bytes and sends only its
      SHA-256 hash: `POST /api/auth/cli-login {label, scope, verifierHash}`.
   2. The server answers 201 with an id, a code such as `ABCD-EFGH`, an end
      time and `intervalMs: 1000` (`server/routes/cli-login.ts:89-120`).
   3. The client prints the code on stderr. For a remote server it opens
      the page of the server in the browser.
   4. It polls `POST /api/auth/cli-login/<id> {verifier}`. The pause is the
      `intervalMs` of the server, kept from 500 to 5,000 ms. The limit is
      the end time of the server, or 10 minutes.
   5. 202: wait more. 200 with a token: done. `denied`: exit 5, "the
      sign-in was denied in MausBot". The limit: exit 1, "nobody allowed
      the sign-in within ten minutes".
   6. One failed poll (a network error) ends the login at once, with no
      new try.
4. **The server side** (`server/routes/cli-login.ts`):
   - The requests are only in memory (`:70`). Each lives 10 minutes. At
     most 5 wait at one time, and 2 from one source. Above that: 429
     (`:15-19`, `:99-103`).
   - A wrong verifier gets the same 404 `{state: "gone"}` as an unknown id
     (`:128-130`). The token goes out exactly one time.
   - An allowed request that the terminal does not collect in 2 minutes has
     its session revoked. This check runs only when the list is read or a
     poll comes, not on a timer (`:72-83`). After a restart of the server,
     an allowed request that was not collected leaves a session that
     nobody holds.
   - The flag `--scope all|chat` goes on the wire as `admin|client`
     (`server/headless/login.ts:115-124`).
5. **Where the sign-in is kept** (`server/headless/saved-servers.ts`):
   - `servers.json` is in `$XDG_CONFIG_HOME/openmausbot`, else
     `%APPDATA%\openmausbot` on Windows, else `~/.config/openmausbot`
     (`:43-48`). macOS also uses `~/.config`, not `~/Library`. It holds no
     token. It is written with a temporary file, mode 0600 and a rename
     (`:83-86`).
   - On macOS the token is in the Keychain, service `openmausbot-cli`. The
     CLI runs `/usr/bin/security -i` and writes the command on its
     standard input, so the token never shows in a process list. The call
     has a 15 s limit (`:38-41`, `:50-51`, `:154`). When the Keychain write
     fails, the CLI falls back to a file with no message (`:153-163`).
   - Elsewhere the token is in `sessions/<name>`, mode 0600, in a folder
     with mode 0700. The CLI removes the old file and then creates the new
     one with `wx` (`:157-163`). That is not atomic: a crash between the
     two loses the token. But `wx` refuses a link that another program put
     there.
   - On Windows, `chmod` is skipped (`:85`, `:162`). The file then has the
     default access list of the profile folder.
   - No lock protects `servers.json`. Two commands at one time can lose a
     change (`:79-87`).
   - The session lasts 30 days and renews while it is used
     (`server/headless/main.ts:37-42`). The CLI never writes the new end
     date to `servers.json` (`server/headless/saved-servers.ts:109-131`), so
     `servers` shows the date of the login day. `whoami` reads the live
     date.
6. **Access tokens** (`server/headless/token.ts:20-74`): `token create NAME
   --scope client|admin --expires 90d --out FILE` makes a pairing code and
   uses it with the credential of the caller. `--expires` is from 1 hour to
   3,650 days, 90 days by default, and the server can cut it. The file gets
   mode 0600. When the write of the file fails after the server made the
   token, that token stays live on the server. `token list` shows only
   tokens. `token revoke ID` refuses the id of a device session.
7. **`connect URL --code CODE --out FILE`** (`server/headless/connect.ts:64-114`):
   it uses a pairing code to make a token file for another workspace. On
   loopback with no code, it makes a code with no credential and uses it.
   It refuses a file that exists before it spends the one-time code.
   `--force` writes through a link. Output to `-`, `/dev/stdout` or a
   terminal is refused (`:27-39`). It does not save the server in
   `servers.json`.
8. **The life of a pairing code** (a new fact, read at `54a74441f`). A
   pairing code lives 10 minutes, unless the caller gives `ttlMs`
   (`PAIRING_CODE_TTL_MS`, `server/sessions.ts:25`, `:385`). The phone step
   of the terminal setup now says "10 minutes"
   (`server/cli-phone-setup.ts:130`, changed in v0.1.190). It said "five
   minutes" before. The 10 minutes of the sign-in card (point 3) is a
   separate limit in `server/routes/cli-login.ts`.

### 3.15 `run` and `wait`

1. **`run TARGET TEXT`** (`server/headless/run.ts:165-223`):
   1. It reads the message from the argument, `--message-file` or `-`
      (standard input). Exactly one source.
   2. With `--export DIR`, it checks the folder before it sends anything.
      `--export` with `--wait none` is a usage error (exit 2) before the
      folder check and before any request: "--export needs --wait job or
      --wait turn" (`server/headless/run.ts:172-173` at `fa1a92378`)
      (changed after v0.1.187).
   3. It opens a **new** conversation, unless `--task` or `--thread` names
      one (`server/headless/run.ts:173`). (`send` uses the open
      conversation.) Changed in v0.1.193: with `--send-id`, a second run
      finds the conversation of the first run and does not open another
      (`server/headless/run.ts:175-179` at `eb9059671`, section "Changes up
      to `eb9059671`", item 2).
   4. It reads `since` from the clock of the server: `GET
      /api/threads/<id>/job` and its `now` (`server/headless/run.ts:177`).
      So the clocks of the CLI and the server do not need to agree.
   5. It sends with a send id: `--send-id`, else `cli-` and 12 random bytes
      (`server/headless/context.ts:134`; `:142` at `eb9059671`). It tries
      the send 3 times on 502, 503, 504, a network failure or a time-out,
      with a pause of 500 ms times the try. The comment: "The same send id
      makes a retry land on the first send, never beside it"
      (`server/headless/run.ts:182-190`; `:183-191` at `eb9059671`).
      Changed in v0.1.193: with `--send-id`, `since` is the smaller of the
      job time before the send and the server time of the stored message
      (`server/headless/run.ts:194` at `eb9059671`).
   6. `--wait none`: it prints the thread and how to wait, and exits 0.
      With `--export`, step 2 refuses it first (changed after v0.1.187).
   7. Else it waits (step 2). Then, with `--export`, it exports. An export
      failure makes exit 0 into 1.
2. **The wait** (`server/headless/run.ts:87-129`):
   1. The limit is `--timeout`: 30 minutes by default, from 1 s to 1 day
      (`server/headless/main.ts:203`, `server/headless/args.ts:227-236`).
   2. Each tool call waits at most 120 s. Inside it, each held read of the
      server is at most 20 s, and the server holds a read for at most 25 s
      (`server/headless/run.ts:11`, `:95`, `scripts/mcp-server.ts:764-789`,
      `server/routes/jobs.ts:13`; `:14` at `eb9059671`).
   3. The next call passes the version of the job, so the server answers
      only when the job changes.
   4. A passing error (502, 503, 504, a network failure, a time-out) waits
      1, 2, 4, 8, then 10 s and tries again. There is no count limit. The
      `--timeout` limit ends it (`server/headless/run.ts:72-78`,
      `:109-115`). A 4xx answer ends it at once.
3. **What "done" means** (`server/job-view.ts:91-141`). A row of the job
   counts when it is a root of this conversation, or when it has
   `reply != "none"` and its parent has not ended and counts. So a teammate
   that was given work with no reply wanted is never waited for. The state
   is, in this order: `needs-input`, `failed`, `stalled`, `running`,
   `idle` (no root since `since`), `completed`.
4. **The exit code** (`server/headless/run.ts:58-66`): `completed` or
   `idle` gives 0, `needs-input` 3, a time-out 4, anything else 1.
   - A teammate that failed leaves the job `completed`. Only `--strict`
     makes that exit 1.
   - `run` gives 1 for `idle`: "no turn ran for the message: nobody took it
     up" (`server/headless/run.ts:208-210`). `wait` gives 0 for `idle`.
   - `--on-input exit|wait|stop` and `--on-timeout leave|stop` choose what
     happens at 3 and 4. `stop` stops the whole tree
     (`server/headless/run.ts:124-128`).
5. **Ctrl+C** stops only the wait: "stopped waiting; the work keeps
   running", exit 130, with the hint "wait again: openmausbot wait --thread
   ID --since MS" (`server/headless/run.ts:161-163`). SIGTERM is not
   caught.
6. **The send on the server** is idempotent. The server serializes sends by
   bot, thread and send id, and finds a send id that it has stored. The
   same id with other text gets 409 (`server/index.ts:7105-7140`,
   `server/routes/channels.ts:457-470`).
7. **`wait TARGET [--for job|turn] [--since MS]`** (`server/headless/run.ts:225-243`)
   attaches to work that runs. With no `--since`, the server uses its own
   `now`, so only the work that is open now counts. Its JSON is the result
   of the tool as it is, so it has no `ok` or `exitCode` field, unlike
   `run --json`.
   - Changed in v0.1.193: the hint of `send` now gives `--since` with the
     server time of the stored message, and its JSON has `since`. Before,
     a `wait` that followed the hint missed a turn that had ended
     (`server/headless/commands.ts:146-151` at `eb9059671`).

### 3.16 `interrupt --tree`

1. With no task, the CLI finds the open thread of the target.
2. It reads the job (`before`), then calls the interrupt of the
   conversation (`server/headless/run.ts:43-55`).
3. It reads the job again with the old `since` (`after`).
4. For each node of `after` in another thread: a node that the stop
   cancelled and that worked before counts as stopped. A node that still
   runs, waits or needs input gets one `POST .../interrupt` for its thread.
   These calls run one after the other, and their errors are ignored
   (`server/headless/run.ts:18-39`).

### 3.17 `events`

1. It reads the event stream of the server, `GET
   /api/events?screens=off|on&since=CURSOR` (`server/headless/events.ts:89-122`).
   A cursor is `STREAMID:SEQ`. The stream id changes at each restart of the
   server (`server/index.ts:4660-4680`; `:4650-4658` at `3597bf62b6`,
   where the first list of bots also gives a cursor: see "Changes up to
   `3597bf62b6`", item 2). event-bus-fold.md has the server
   side. The CLI sends no upgrade, so it stays on SSE. A direct browser now
   uses a WebSocket on the same path (section "Changes up to `54a74441f`",
   item 4; changed in v0.1.190).
2. `--kind` and `--thread` filter the frames. `--job` adds the threads of
   the nodes of the job. `--until-settled` reads the job again 300 ms after
   each frame or ping, and ends when the job ends.
3. A 4xx answer is final. **Any other failure connects again for ever**,
   at 1, 2, 4, 8, then 10 s (`server/headless/events.ts:118-122`). There is
   no count limit and no time limit.
4. The first frame says `resumed: true` or `false`. The CLI only prints it.
   After a restart of the server the old cursor is not valid, and the CLI
   does not warn that frames were lost.

### 3.18 `export`

1. `export TARGET --out DIR` (and `run --export DIR`) writes the job of a
   conversation to a folder (`server/headless/export.ts:141-260`).
2. The folder must be new or empty, or `--force` is given. A path that is a
   file is exit 2 (`server/headless/export.ts:66-77`).
3. `--force` removes only the files that the old `manifest.json` names, and
   only inside the folder (`server/headless/export.ts:94-113`).
4. It reads the job with `since=0&full=1`, so all the work of the
   conversation is in it, unless `--since` is given.
5. For each thread: the last 2,000 messages, each cut at 50,000 characters,
   as JSON and Markdown, with secrets removed.
6. The files that a bot's reply links to: one request at a time, each with
   the 60 s limit of `raw()`. A folder link gets one level of entries.
7. The limits: 200 files, 100 screen captures and 500 MB by default
   (`server/headless/export.ts:143-145`). The byte limit counts the bytes
   while they stream. It does not trust `Content-Length`
   (`server/headless/export.ts:117`).
8. **Path safety of file names** (`server/headless/export.ts:33-40`):
   - `/` and `\` become `_`.
   - control and reserved characters go, and so do trailing dots and spaces.
   - Windows device names get a `_` in front.
   - a name is at most 120 bytes.

   So `../../etc/passwd` becomes `.._.._etc_passwd`
   (`server/headless/export.test.ts:360`).
9. **Two names are not made safe.** The folder name uses the first 8
   characters of the thread id (`server/headless/export.ts:210`), and the
   name of a screen capture uses the message id
   (`server/headless/export.ts:247`). Both come from the JSON of the
   server. The routes of an honest server accept only `[\w-]+` ids, but the
   CLI does not check. A hostile server could write outside the folder.
10. Files get mode 0600. Folders get the default mode. Skipped items do not
    change the exit code.
11. A crash leaves files and no manifest. Then `--force` cannot remove
    them.

### 3.19 `team apply` and `team export`

1. **The team file** is YAML, or JSON when the name ends in `.json`. A
   strict schema with `version: 1` checks it, and each problem is exit 2
   with its place (`server/headless/team-file.ts:18-80`, `:136`). Section 4
   has the shape.
2. **Checks** (`server/headless/team-file.ts:177-272`):
   - names are compared trimmed and in lower case.
   - `manages` needs `chief: true`, and a team has at most one Chief.
   - `cwd` must be absolute in the rules of the server's system, and `~`
     is refused.
   - two skills with one name are refused.

   A bot with no computer gets a warning: "nobody answers a headless run".
3. **Keys** never go in the file. A key is `{env: NAME}` or `{file:
   PATH}`. The text `«redacted N chars»` leaves that field unchanged on the
   server.
4. **The apply** (`server/headless/team-apply.ts:112-382`) runs the
   reconcile two times: first as a plan with no writes, then to write. It
   is not one transaction and takes no lock. The order: engines, sections
   and briefs, checks of models and tools before any write, bots (POST and
   PATCH), skills, Chiefs, rooms, then the removals.
   - `--check` exits 6 when anything would change. A second apply prints
     "No changes.".
   - A removal needs both `--prune` and `prune: true` on the team.
   - A busy bot is polled each 1 s, at most `--wait-idle` (2 minutes by
     default).
   - A skill change is DELETE then POST (`server/headless/team-apply.ts:261-262`).
5. **Three grants that the desktop asks a person to confirm:**
   - For a bot on Auto approval on this computer, the CLI sends
     `acknowledgeLocalAuto: true` itself
     (`server/headless/team-apply.ts:85-88`). The server comment says that
     only the warning dialog of the desktop sends it
     (`server/routes/bot-patch.ts:589-590`).
   - A skill from the file is on by default
     (`server/headless/team-file.ts:229`). An import through the server
     lands off, "a person enables one after reading SKILL.md"
     (`server/routes/bot-skills.ts:33`).
   - `team apply --prune` deletes with no rule for an explicit server and
     no confirmation (`server/headless/team-apply.ts:316-331`). The other
     verbs that delete refuse a server that was only found by the port
     probe, and need `--yes` in a script (`server/headless/fleet.ts:153-155`).
6. A team file can read any local path into a soul and upload it
   (`server/headless/team-file.ts:167-173`).
7. **`team export --out FILE`** writes the keys as `{env: SET_ME}`, removes
   secrets from souls, briefs and skills, and writes skills to
   `skills/<bot>/<name>/SKILL.md`. It writes over the output file with no
   question and with the default mode (`server/headless/team-apply.ts:400-493`).

### 3.20 The doctors: what this file adds

engines-and-accounts.md and store-and-data-format.md section 3.5 have both
doctors. Additions:

1. **The data doctor at start runs before the listener.** `doctorAtStart`
   runs at the top level of `server/index.ts` (`:669`). The listener opens
   at `:15075`. So a slow check delays the first answer of `/api/health`,
   and the ready wait of `serve` counts that time. At `68e42e6e61`,
   SQLite's check of `messages.db` runs on a worker thread 10 s after the
   listener opens, unless the log is above 64 MiB. The other checks still
   run before it (`server/index.ts:672`, `server/doctor/start.ts:101-121`)
   (changed in v0.1.198).
2. It runs one time for each version (`server/doctor/start.ts:58-61`).
   Damage after the first start of a version waits for the next version or
   for `doctor --data`. At `68e42e6e61` the version is recorded only after
   the late check of `messages.db`, so a server that stops before it runs
   the doctor again at its next start (`start.ts:96-100`, `:109-116`)
   (changed in v0.1.198).
3. The checks that block a repair, in order (`server/doctor/run.ts:88-114`):
   1. a blocking problem.
   2. a missing data folder.
   3. another owner of the folder (command form only).
   4. a live lease.
   5. a bad lease, or a lease of another machine.
   6. a lease that cannot be taken. Each text ends with "Nothing
   was changed."
4. A live server shows as status "ok" in the lease check
   (`server/doctor/checks/lease.ts:18-19`). Only the runner refuses the
   repairs (`server/doctor/run.ts:102`).
5. The data checks have no time limit and run one after the other
   (`server/doctor/run.ts:83`).
6. The list of private files has 8 entries (`server/doctor/checks/secret-modes.ts:10-12`).
   At `54a74441f` it has 13 entries (`:10-18`): `9439adb87` added the three
   files of the Vault and `mcp-oauth.json` before `fa1a92378`, and
   `2576853d6` added `boat-sign-in.json` (changed after v0.1.187 and in
   v0.1.190). It does not have `messages.db-wal`, `messages.db-shm` or the
   dated copies `config.json.bak.*`. On Windows it checks nothing (`:22`,
   `:28` at `54a74441f`).
7. The manifest of a backup is written with a plain `writeFileSync`, not
   atomic (`server/doctor/backup.ts:112`).
8. `doctor --host` checks Linux only. On Windows and macOS it always fails
   with exit 7 (`server/headless/host-doctor.ts:244-247`). Its clock check
   sends a HEAD request to the vendor Cloud (`:292-303`). It also starts a
   box probe through the connector, so it is not only a read
   (`:2-3`, `:106`). Each command it runs has a 10 s limit
   (`:267-273`).
9. The headless `doctor` warns when a saved session ends in less than 14
   days: "this session expires in N days: sign in again with openmausbot
   login (a script: openmausbot token create)". For one day it says "1
   day" (`server/headless/commands.ts:44-47` at `fa1a92378`) (changed
   after v0.1.187).

### 3.21 The machine roster and `GET /api/machine`: not built

1. **The plan** (`docs/superpowers/plans/2026-08-31-05-headless-harness.md`):
   - Task 4 (`:136-151`): `GET /api/machine` answers `{name, platform,
     kind: "desktop"|"headless", capabilities, appVersion, since}`, with no
     credential, no tunnel host name and no secret. `name` is the host
     name, or `OMB_MACHINE_NAME`.
   - Task 6 (`:170-181`): a pure function gives each machine `online` (a
     good answer in the last 60 s), `stale` (older) or `unreachable` (never
     answered). The list comes from the control plane of the Cloud, `GET
     /v1/installations`. A headless row shows "unavailable", never "off".
2. **The search** (group 8): `git grep` over `src/`, `server/` and
   `electron/` finds 0 hits for `/api/machine`, `MachineRoster` and
   "machine roster". The 156 hits of `machineId` are the hash of the lease
   (`electron/data-dir-lease.mjs:162-207`) or the id of a Cloud machine.
   `OMB_MACHINE_NAME` has no hit outside the plan.
3. **What is nearest:**
   - The Devices page model, `src/lib/devices.ts:283-311`. The window
     builds it, not the server. It merges this place, the saved servers of
     the app, lent computers, phones, signed-in sessions and SSH servers
     into one list. Each `Device` has a status `online`, `offline`,
     `attention` or `unknown` (`:7-73`). A session used in the last 5
     minutes counts as online (`:115-116`). **There is no stable id. Two
     rows merge by their name** (`:121-124`, `:258-280`).
   - The server switcher of the desktop. desktop-shell.md section 3.6 has
     it.
   - `servers.json` of the CLI (section 3.14).
   - `electron/capabilities.cjs:127-258` describes the abilities of this
     desktop only, and blanks all of them for the page of a remote server
     (`:216-232`). It is not a list of machines.
   - `server/peer-roster.ts` lists bots of other servers, not machines
     (remote-bots.md).
4. The many workspaces of one Linux server (`server/fleet.ts`, a service
   `openmausbot@<slug>` for each) are out of scope.

### 3.22 What the documents promise and the code does not do

| Promise | Document | Code |
|---|---|---|
| A headless daemon with one supervisor of the server, the companion, the webhook receiver and the tunnel | plan `:5`, `:95-116` | four separate supervisors (section 3.5) |
| The unit has `Restart=on-failure` and hardening | plan `:191` | `Restart=always` and no hardening (section 3.10) |
| Plain `serve` prints a pairing code in a terminal | `server/cli-usage.ts:72-74` | only with a way in (section 3.2, step 15) |
| The sign-in file on Windows is "only you can read" | `docs/headless-cli.md:36-39` | `chmod` is skipped on Windows (section 3.14) |
| `run` has a time limit | `docs/headless-cli.md:230` names no default | 30 minutes (`server/headless/main.ts:203`) |
| The verification of the CLI | `docs/verification/headless-cli.md:4-39` | one end-to-end test. It does not cover `serve`, the service files, the doctors, `login` or Windows |

## 4. The data

### 4.1 Exit codes

The server and the classic commands (`server/cli.ts`, `server/restart.ts`):

| Code | Meaning | Source |
|---|---|---|
| 0 | success, or the server ended by SIGTERM or SIGINT | `server/cli.ts:779` |
| 1 | a refusal or failure, a busy port, not ready in time, another signal | `server/cli.ts:673`, `:779`, `:820` |
| 2 | a usage error | `server/cli.ts:981` |
| 70 | a crash (`CRASH_EXIT_CODE`) | `server/restart.ts:5` |
| 75 | the server asks for a new start (`RESTART_EXIT_CODE`) | `server/restart.ts:2` |
| 130 | the start or the setup was cancelled | `server/cli.ts:768`, `:940`, `:970` |
| 74, 78 | since `fc7eb31a5b`: the thread rows cannot load. 74: start again; 78: a person must choose (see "Changes up to `3597bf62b6`", item 5.1) | `server/registry-stop.ts:18-21` at `3597bf62b6` |

The headless verbs (`server/headless/args.ts:6-23`). **Four numbers have
two meanings each:**

| Code | Meaning |
|---|---|
| 0 | done |
| 1 | failed or stopped |
| 2 | usage |
| 3 | needs you (a card or a question waits) |
| 4 | timed out, **or** needs a sign-in |
| 5 | not reachable, **or** not allowed |
| 6 | the plan has changes (`--check`), **or** a conflict (409) |
| 7 | not found, **or** the host misses something (`doctor --host`) |
| 8 | the data folder has a problem left (`doctor --data`) |
| 130 | Ctrl+C. The work keeps running |

### 4.2 Environment variables

| Variable | Read by | What it does |
|---|---|---|
| `OMB_DATA_DIR` | CLI, server | the data folder. Default `~/.openmausbot` |
| `OMB_PORT` | CLI, server, client | the port. Default 8799 |
| `OMB_WEBHOOK_PORT` | server | the webhook port. `serve` sets the port plus 1 |
| `OMB_PUBLIC_URL` | `serve` | the public address. `--local` ignores it |
| `OMB_LAN` | server | listen on private addresses too. With Tailscale sharing on, this listener also serves the tailnet IPv4 addresses (`server/tailnet-listener.ts:150-160` at `54a74441f`, since `83e3a7848`, changed after v0.1.187) |
| `OMB_SERVE_READY_TIMEOUT_MS` | `serve` | the ready wait. 60 s by default, 5 s to 1 hour |
| `OMB_LOOPBACK_TRUST` | server | `owner` or `service`. The service file does not set it |
| `OMB_CLI_OWNER_STDIN` | server | a flag: read the owner token from standard input |
| `OMB_CLI_PREFIX` | CLI | how printed hints name the command, for example `npx openmausbot` |
| `OPENMAUSBOT_URL` | client | the target server |
| `OPENMAUSBOT_TOKEN` | client | the credential. Never sent while the client looks for a server |
| `OPENMAUSBOT_MCP_TIMEOUT_MS` | client | the request limit, 1 to 120 s, 30 s by default |
| `XDG_CONFIG_HOME`, `APPDATA` | client | where `servers.json` goes |
| `OMB_SERVER_UPDATE_DIR` | server | the request folder of the update button. Default `/run/omb-update` |
| `OMB_TAILNET_NAME`, `OMB_TAILNET_SERVED` | server | set by `serve --tailscale` when its serve lands on a port other than 443: the server then also listens on the tailnet interface (`server/cli.ts:751`, `server/tailnet-listener.ts:70-81` at `68e42e6e61`) |
| `OMB_TAILNET_CUSTOM_DOMAIN` | server | `1` or `true`: the tailnet share accepts a node name that does not end in `.ts.net` (Headscale). Off by default (`server/tailnet-listener.ts:64-72` at `26a102f16`) |
| `OMB_INSTALLED_BY` | server | `desktop-ssh`: the desktop app set up this server over ssh, so the update button shows no command (`server/update-check.ts:64` at `26a102f16`) |

### 4.3 Files on disk

| File | Shape | Mode and write |
|---|---|---|
| `~/.config/openmausbot/servers.json` | `{current?, servers: {<name>: {url, environmentId, label, sessionId, scopes[], expiresAt, store: "keychain"\|"file"}}}` (`server/headless/saved-servers.ts:11-24`) | 0600, temporary file and rename |
| `~/.config/openmausbot/sessions/<name>` | the token and a new line | 0600 in a 0700 folder, remove then `wx`. Not on macOS (Keychain) |
| `<data>/openmausbot.service` or `<data>/com.openmausbot.serve.plist` | the draft service file (section 4.4) | 0644, plain write |
| `<data>/app/<version>/` | a copy of the package for a service run from npx | folder 0700 |
| `<data>/logs/server-<ms>-<pid>.log` | the server output in the guided form | 0600 in a 0700 folder, `wx` |
| `<data>/logs/service.log` | the server output under launchd | no rotation |
| `<data>/server-update.json` | `{at, baseline, from}` (`server/server-update.ts:47-52`) | 0600, temporary file and rename |
| `<request dir>/request` | one random UUID | 0600, `wx` |
| `<data>/.openmausbot/openmausbot-server.lease` | `{version, pid, host, token, createdAt, machine}` (`apps/docs/content/docs/self-hosting/redundancy.mdx:213`) | composition-root.md section 3.12 |
| `<data>/config.json`, key `cliStartup` | `{access: "local"\|"tunnel"\|"tailscale"\|"public-url", publicUrl?, phone?}` (`server/cli.ts:324-333`) | atomic, 0600 |

### 4.4 The service files

The systemd unit (`server/service-unit.ts:36-64`):

```ini
# Written by `openmausbot service install`. Re-run it to change the options.
[Unit]
Description=OpenMausBot (<label>)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=<current user>
WorkingDirectory=<home>
Environment=HOME=<home>
Environment=OMB_DATA_DIR=<data>
Environment="OMB_CLI_PREFIX=npx openmausbot"     # only for an npx copy
ExecStart=<node> [--experimental-strip-types] <script> serve <args>
ExecReload=/bin/kill -HUP $MAINPID                # since 4632e41b01
Restart=always
RestartSec=3
KillMode=mixed
TimeoutStopSec=30
AmbientCapabilities=CAP_NET_BIND_SERVICE          # only with --domain
CapabilityBoundingSet=CAP_NET_BIND_SERVICE        # only with --domain

[Install]
WantedBy=multi-user.target
```

- Only `ExecStart` is quoted, and only for spaces, `"` and `\`
  (`server/service-unit.ts:23-26`). `Description`, `User`,
  `WorkingDirectory` and `Environment` are written raw. A data folder with
  a space breaks `Environment=`. A new line in `--label` can add a line to
  the unit. The renderer of the health scanner in the same file already
  refuses a line break and a NUL, and quotes `%` and `$`
  (`server/service-unit.ts:210-218`).

The launchd plist (`server/service-unit.ts:70-107`): `Label`
`com.openmausbot.serve`, `ProgramArguments` (the same command),
`EnvironmentVariables` (`HOME`, `OMB_DATA_DIR`, optional `OMB_CLI_PREFIX`,
and a fixed `PATH` of `/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin`. At
`54a74441f` the `PATH` starts with `<home>/.local/bin`
(`server/service-unit.ts:90-91`, changed in v0.1.190). The systemd unit
sets no `PATH`),
`WorkingDirectory`, `RunAtLoad` true, `KeepAlive` true, and
`StandardOutPath` and `StandardErrorPath` both `<data>/logs/service.log`.
Each value is XML-escaped.

### 4.5 The team file

```yaml
version: 1                      # required
engines:                        # optional. A key is never written in the file
  claude: { key: {env: NAME} | {file: PATH}, baseUrl?, everyClaudeBot?, install? }
  openai | openrouter | xai | groq | mistral | cerebras | ...: { key: ... }
  openaiCompatible: { key: ..., baseUrl: ... }       # baseUrl required
defaults: <bot fields>          # merged under each bot. The bot's own fields win
teams: [ { name, brief?: text | {file}, prune?: bool } ]
bots:  [ { name, was?: old name, chief?: bool, manages?: [team names], <bot fields> } ]
rooms: [ { name, team?, members: [bot names], brief?, responder?: everyone | mentions | <member> } ]
# bot fields: team, title, description, soul (text or {file}), model ("INSTANCE/MODEL"),
#   effort, approval (ask | edits | auto | full), computer (auto | off | browser | local | vm | cloud),
#   cwd, browser, tools {allow, deny}, skills [ {file, enabled?} ]
```

Source: `server/headless/team-file.ts:18-80`. Each object is strict: an
unknown field is refused. Limits: a team brief 24,000 bytes, a room brief
12,000 characters, a skill 256 KiB (`:14-16`).

### 4.6 The job view and the export manifest

- `JobView` (`server/job-view.ts:40-56`): `{threadId, scope, since, now,
  state, reason, version, conversation {kind, busy, activity?, queued},
  roots[], nodes[], hidden, counts {queued, running, waiting, needsInput,
  completed, failed, cancelled}, needsInput[{id, botId, botName, threadId,
  question}]}`. `version` is the first 16 characters of a SHA-256 over the
  state and the rows (`:152-155`). At most 500 nodes. Results are cut at
  280 characters unless `full=1`. assignment-runtime.md section 5.1 has the
  route.
- `manifest.json` of an export (`server/headless/export.ts:252-256`):
  `{ok, out, exportedAt, server, threadId, state, reason, root?,
  transcripts[{threadId, label, file, messages, truncated?}],
  files[{threadId, messageId, link, entry?, file, bytes}],
  screens[{threadId, messageId, file, bytes}], skipped[{..., reason}],
  bytes}`.
- The export folder: `manifest.json`, `job.json`,
  `transcripts/<slug>-<thread8>.json` and `.md`, `files/<slug>-<thread8>/...`,
  `screens/<slug>-<thread8>/<NNN>-<messageId>.<ext>`.

### 4.7 The JSON output of the CLI

- With `--json`, standard output has exactly one JSON document. A failure
  is `{ok: false, error, hint?, exitCode}`, also on standard output
  (`server/headless/output.ts`, `docs/headless-cli.md:108-114`).
- Progress goes to standard error as JSON lines, unless `--quiet`.
- Every printed string goes through the redaction of secrets.
- There is no version field and no shared shape for a success. `wait
  --json` returns the tool result as it is, and `run --json` adds `ok`,
  `exitCode` and `reply` (section 3.15). `send --json` has `since` when
  the receipt has the server time of the message (changed in v0.1.193,
  `server/headless/commands.ts:146-147` at `eb9059671`).
- `--dry-run` returns `{ok, dryRun, command, tool, arguments}`. `send
  --dry-run` still reads from the server (`server/headless/commands.ts:9-13`,
  `:134-140`).

### 4.8 The doctor report

`DoctorReport` (`server/doctor/types.ts:63-73`): `{dataDir, version, at,
fix {asked, ran, why?}, checks: CheckResult[], backup, counts {checked,
problems, fixed, blocking}}`. `doctor --data --json` adds `ok`
(`server/doctor/command.ts:28`). A `Finding` has `status`, `summary`
("Never a secret, never a file's contents"), and the flags `fixable`,
`keepCopy` and `blocking` (`server/doctor/types.ts:22-36`). These flags can
make combinations that mean nothing, for example `blocking` with `ok`.

## 5. The UI

The reference has no window for a server with no desktop. What a person
sees is text in the terminal, and the existing pages of the web app.

1. **The banner of `serve`** (`server/cli.ts:849-885`): `MausBot <version>
   · server "<label>"`, then `data: <folder>`, the browser engine, the
   ways in, and one of: a pairing code, the list of ways in, or "Get a
   pairing code: <prefix> pair". In a terminal: "New code later
   <prefix> pair" and "Stop with Ctrl+C".
2. **The guided form** prints "Your bots and conversations are saved
   automatically.", the log path, and "Keep this terminal open while using
   your bots. Ctrl+C stops the server, not your saved work."
3. **The texts of failure**: "something already answers on ...", "OpenMausBot
   could not start.", "OpenMausBot did not become ready within ...",
   "Startup cancelled. No server was started; your saved work is
   unchanged.", "OpenMausBot stopped unexpectedly (<code>); starting it
   again in <n> s…" (`server/restart.ts:48-50`).
4. **A service with service trust** prints "This shared server takes no
   pairing commands from this machine. Let people sign in with their email:
   <prefix> access add you@example.com" (`server/cli.ts:883`).
5. **The sign-in card** of the desktop app and of a signed-in browser:
   "A terminal wants to control MausBot", with the same code as the
   terminal (`docs/headless-cli.md:27-31`). security-model.md section 3.6
   has the card.
6. **The Devices page** of the web app uses `src/lib/devices.ts` (section
   3.21). It is the nearest thing to a roster. Its components were not read
   for this file. Only the change of its phone QR was read (section
   "Changes up to `fa1a92378`") (changed after v0.1.187).
7. **The "Update server" button** uses `server/server-update.ts` (section
   3.12). Its component was not read.
8. The CLI prints human text by default, and `--json` gives the JSON of
   section 4.7. The progress lines of `run` are `{event: "started" |
   "job" | "reconnecting", ...}` on standard error.

## 6. The tests

| Test | What it proves | What it does not prove |
|---|---|---|
| `server/restart.test.ts` | 75 starts again at once, at most 5 times. A crash waits 1, 2, 5, 15, 30 s. 60 s of run time resets. `serveUntilStopped` loops with `pair: false` and gives up with the last code | `serveUntilStopped` during a stop: its run is a fake that returns codes (`:33-51`, `:147`) |
| `server/crash-guard.test.ts` | the verdict table, an error inside a turn fails only the turn, the storm limit (10 in 60 s), the fatal path exits 70 once, the 20 s limit, a real `node` process | the real wiring to the graceful stop, and a fatal error during a graceful stop |
| `server/graceful-shutdown.test.ts` | the jobs run, the 8 s limit, a second call does nothing | the real job list of `server/index.ts` |
| `server/cli-lifecycle.test.ts` | the guided log file is opened before any change outside, a cancel gives 130, the "already running" paths | a stop that takes more than 10 s |
| `server/cli.test.ts` | the parser, the refusals of flag pairs, the ready limit from the environment (`:703-704`), the onboarding paths | Windows |
| `server/service-unit.test.ts` | the command, `Restart=always`, the capability lines only with `--domain`, a space in `ExecStart`, the plist label and log path, the XML escape, Windows has no plan. At `54a74441f` also the full plist `PATH` (`:47-48`, changed in v0.1.190) | `RestartSec`, `KillMode`, `TimeoutStopSec`, a space or a new line in other values, that systemd or launchd accepts the file |
| `server/service-cli.test.ts` | the arguments for `serve`, the npx copy (a failed copy writes nothing), Windows exits 1 | install two times, the file modes, uninstall on macOS, that nothing runs |
| `server/cli-service-trust.e2e.test.ts` | `serve` with `OMB_LOOPBACK_TRUST=service`: no pairing code, the loopback pairing route is 403, `pair` and `sessions` exit 1. Skipped on Windows (`:37`) | that a service file gives service trust. It does not: the file sets no trust |
| `server/headless/saved-servers.test.ts` | the config folder for each system, the token in a fake Keychain and never in a command line, mode 0600, the exact-address rule refuses a look-alike host | the environment id check, the Keychain fallback, two writers, Windows |
| `server/headless/login.e2e.test.ts` | the card flow with the same code in both places, the token never on stdout, the bot shell refuses, the direct path on a `serve` server with no card, chat scope refuses `stop --all`. At `54a74441f` also `threads archive` and `unarchive`, with exit 7 for an unknown id and exit 2 for no id (`:132-142`, changed in v0.1.190) | a denial, the 10 minute limit, the browser path, a wrong verifier |
| `server/headless/run.test.ts`, `run-export.test.ts` | the wait states, the exit codes, the reconnect on a passing error, the tree stop, export after a run | SIGTERM |
| `server/headless/events-reconnect.test.ts` | a dropped stream connects again with the cursor | a limit on the tries (there is none) |
| `server/headless/export.test.ts` | the layout, the byte limit while streaming, `safeName` against `../../etc/passwd`, `--force` removes only what the manifest names | a hostile server id in a folder name |
| `server/headless/team-file.test.ts`, `team-apply.test.ts` | the schema, the checks, the plan, `--check` exit 6, a second apply has no changes, prune needs both flags | a failure between the plan and the write |
| `server/headless-cli.e2e.test.ts` | the real CLI against a real server and a scripted engine: a Chief and two teammates, export, an exported team applied back with no changes, a rename by `was:`, a stuck teammate stopped by `--timeout 4s --on-timeout stop` with exit 4 (`:46-231`) | Windows, `serve` itself, the service files |
| `server/doctor/*.test.ts`, `doctor.e2e.test.ts` | each check, the order that blocks a repair, the backup first | a slow database at start |
| `scripts/server-installer.test.ts`, `scripts/smoke-packaged-server.mjs` | the packaged server starts and answers. The smoke sets service trust by hand (`:296-345`) | a real service manager |
| `server/cli-lifecycle.test.ts:161-181` (v0.1.198) | a serve that lands on 8443 sets `OMB_TAILNET_NAME` and `OMB_TAILNET_SERVED`, and a serve on 443 sets neither | a real tailnet |
| `server/tailnet-listener.test.ts:53-57`, `:148-170` (v0.1.198) | a served origin on 8443 keeps the interface listener, and one on 443 does not. A bind failure is logged one time while it lasts | a host with no interface address |
| `server/workspace-people.test.ts`, `server/self-hosted-speaker-labels.e2e.test.ts` (v0.1.198) | one person alone gets no labels. A phone paired to chat only and two admins named in Settings count as other people. The owner keeps the reaction key `"user"` when someone else pairs | a terminal sign-in (script token) |
| `server/sessions.test.ts:902-925` (v0.1.198) | `hasOtherPeople`: an open code or link counts for nobody, the owner's admin device counts for nobody, a device paired to chat only and a guest count | the bot link gate, which still counts only guests |

Windows: the trust test is skipped on Windows. The file mode tests of the
CLI skip `win32`. No test starts `serve` on Windows.

## 7. Ours compared

### 7.1 What we have now

- `bot-cli` is an echo loop of 23 lines (`crates/bot-cli/src/main.rs`). It
  has no server, no command table and no service.
- `bot-desktop` is the product (decision D10). The core runs in the
  process of the desktop app or on `127.0.0.1`. A server on a remote
  machine is not planned. D10 keeps it possible with its rules:
  - settings come from the environment, flags or a file.
  - all data is in one folder.
  - a listener binds to `127.0.0.1` only.
  - each web page and each other machine must sign in.
- `docs/plan/README.md:407-408`: "An HTTP server is not in these steps."

### 7.2 Where each part would go

| Part | Reference files | Our crate and module | In the plan |
|---|---|---|---|
| The command table and the dispatcher | `server/cli.ts:125-228`, `:974-1052`, `server/cli-usage.ts` | `bot-cli`, `src/main.rs` and a `src/commands.rs` (with `clap`) | No. `bot-cli` keeps its echo loop until a server comes |
| `serve`: start the core, wait until it answers | `server/cli.ts:669-893` | `bot-cli`, `src/serve.rs`. With P660 option a the core runs in the process, so there is no child and no ready poll | No |
| The restart policy | `server/restart.ts` | `bot-cli`, `src/supervise.rs`, only with P660 option b or a service (P668) | No (P660, P668 decide) |
| The stop of the core: signals, order, one limit | `server/index.ts:15134-15210`, `server/graceful-shutdown.ts` | the root: `bot-desktop/src/main.rs` in step 7 (P26), and a stop function in `bot-core` (for example `src/shutdown.rs`) that both roots call | **Yes, step 7** (P87, P837) |
| A fatal error, and a panic in a turn | `server/crash-guard.ts`, `server/index.ts:15210` | `bot-core`, the turn runner of step 7 (P90) | **Yes, step 7** (P90, and the new facts for P87) |
| The data folder lease | `server/data-dir-lease.ts`, `server/index.ts:659-661` | `bot-core`, the data folder module of step 6 (P86) | Yes, step 6 |
| The exit status of the process | `server/restart.ts:2-5`, `server/headless/args.ts:6-23` | `bot-cli` and `bot-desktop`, one enum in `bot-core` (P838) | Step 7 for the desktop exit. Later for the CLI codes |
| The service files | `server/service-unit.ts`, `server/service-cli.ts` | `bot-cli`, `src/service.rs` | No (P839 records the rules) |
| The container launcher | `server/server-launcher.ts`, `server/container-init.ts`, `server/box-memory.ts` | none. No container image is planned | No |
| The server update button | `server/server-update.ts` | none. The desktop updater is P94 | No |
| The CLI client: target, sign-in, tokens | `server/headless/client.ts`, `login.ts`, `saved-servers.ts`, `token.ts`, `connect.ts` | `bot-cli`, `src/client/`. It needs an HTTP server and sessions first | No (P840) |
| `run`, `wait`, `events`, `interrupt --tree` | `server/headless/run.ts`, `events.ts`, `server/job-view.ts`, `server/routes/jobs.ts` | the "awaited" rule is in `bot-core`, the runtime of step 13. A `JobView` wire type would go in `bot-protocol`. The verbs go in `bot-cli` | The rule: step 13. The verbs: no (P841, P842) |
| `export` | `server/headless/export.ts` | `bot-cli`, `src/export.rs` | No (P844) |
| The team file and `team apply` | `server/headless/team-file.ts`, `team-apply.ts` | `bot-cli`, `src/team.rs`. The schema types could go in `bot-protocol` | No (P843) |
| The doctors | `server/doctor/`, `server/headless/host-doctor.ts` | `bot-core`, a later doctor module (P514) | Later (P514) |
| The machine roster, `GET /api/machine` | not built. Nearest: `src/lib/devices.ts` | `bot-desktop/ui` and `bot-core` | No (P845) |
| Loopback trust, the `Host` test (row 171) | `server/request-auth.ts` | see security-model.md | No (P99, P101) |

### 7.3 Where we differ now

1. The reference runs the server as a child of `serve` and of the desktop
   app. Our D10 runs the core in the process of the desktop app. P660
   decides if we keep that.
2. The reference has two restart policies (`server/restart.ts` and
   `electron/server-supervisor.mjs`). We have none yet. If we add one, one
   policy is enough (P668).
3. The reference stops on SIGINT and SIGTERM only. Our stop is not written
   yet (P87).
4. The reference CLI reuses four exit codes for two meanings each. Our CLI
   has no exit codes yet.

## 8. Where we can be better

### 8.1 The problems of `changelog.md` section 5 in this feature

| Problem | Found here | Where |
|---|---|---|
| A turn or a wait that does not end | Yes | `events` connects again for ever (`server/headless/events.ts:89-122`). The stops of the tunnel, Caddy and Tailscale in `stop()` have no limit (`server/cli.ts:789-793`). The container launcher waits for ever (`server/server-launcher.ts:31-44`). `npm install` for the service copy has no limit (`server/service-cli.ts:124-125`). The vendor login of `setup` has no limit (`server/cli-setup.ts:42-58`). A stream of `raw()` has no limit (`server/headless/client.ts:139`). `computers start` has no limit (`server/headless/fleet.ts:313-316`) |
| Process control on Windows | Yes | No service on Windows (`server/service-cli.ts:63-67`). `serve` stops only the direct child (`server/cli.ts:793-794`). No handler for SIGBREAK or a console close (`server/index.ts:15209`). The reload signal of `4632e41b01` is off on Windows (`server/config-reload.ts:190` at `741b0e8684`). The sweep of old engines is off on Windows (`server/engine-records.ts:1-10`). `chmod` is skipped for the token files (`server/headless/saved-servers.ts:85`, `:162`). The desktop stops its server with `TerminateProcess`, so no stop job runs (`server/save-batch.ts:91-92`). `doctor --host` has no Windows check (`server/headless/host-doctor.ts:244-247`). The trust test is skipped on Windows |
| State lost at a restart or a crash | Yes | `serve` starts the server again after a stop, and the SIGKILL loses the deferred saves (section 3.8). A fatal error during a stop skips `finish` (section 3.7). No SIGHUP handler (`server/index.ts:15209`); since `4632e41b01` SIGHUP reloads and does not stop ("Changes up to `741b0e8684`", item 1). Pending sign-ins are only in memory (`server/routes/cli-login.ts:70`). The service draft and the token file are not written atomically. A failed session save turns 75 into 1 (`server/index.ts:15187-15192`) |
| One slow or stuck part blocks all the others | Yes | The start doctor runs before the listener (`server/index.ts:669`, `:15075`). At `68e42e6e61` its SQLite check of `messages.db` runs on a worker thread after the listener, unless the log is above 64 MiB (`server/doctor/start.ts:101-121`, changed in v0.1.198). The steps of `stop()` and of the start of `serve` run one after the other. The port probe is one after the other, 2 s each. One busy bot blocks a whole `team apply` (`server/headless/team-apply.ts:335-344`). `export` downloads one file at a time |
| The updater loops, sticks or breaks the window | No, for the server | The update button has a gap of 5 minutes, a 2 hour cap and one queue (`server/server-update.ts:23-29`, `:192`). The service manager restarts with no end, but that is a restart loop, not an update loop (section 3.10) |
| A secret or an access right in the wrong place | Yes | Changed in v0.1.198: on a headless server, a loopback call can link a place as `kind: "computer"`, and that place's work then runs at the bot's own level (`server/bot-link/far-side.ts:146`, `server/routes/bot-link.ts:38`, P1636 in `docs/plan/remote-bots.md`). A service runs with owner trust (`server/request-auth.ts:119`). The environment id check of the client fails open (`server/headless/client.ts:116-117`). The draft unit is 0644 in the data folder, which a bot can write. A person copies it to `/etc` as root (`server/service-cli.ts:90-92`, inference). Any bot can write the update request (`server/server-update.ts:5-9`). `team apply` sends `acknowledgeLocalAuto` and turns skills on (section 3.19). The child of `serve` gets the whole environment (`server/cli.ts:710`). Export folder names use raw server ids (`server/headless/export.ts:210`, `:247`) |
| The same work done two times | Yes | `run` and `send` make a new random send id at each call (`server/headless/context.ts:134`). So a CI step that runs again sends again. `run` also opens a new conversation each time (`server/headless/run.ts:173`). Changed in v0.1.193: with `--send-id`, a retry finds the first conversation and the first message (`server/routes/tasks.ts:212-218` at `eb9059671`). With no `--send-id`, the problem stays (`server/headless/context.ts:142` at `eb9059671`) |
| Sign-in to an engine, and engine CLIs that change | Yes (changed in v0.1.190) | The launchd plist had no `~/.local/bin`, so a `claude` from the native installer was not found under the service (upstream issue #4935). `5ff42b7bc` adds it (`server/service-unit.ts:90-91`). The systemd unit still sets no `PATH` (`:48-50`) |
| A feature added, then removed or reversed | Yes (changed in v0.1.190) | The WebSocket feed for a direct browser changed three times in one range: a fallback to SSE, then the socket only, then the fallback again, then no socket for a loopback page (section "Changes up to `54a74441f`", item 4) |

### 8.2 Should we add this feature to the plan?

**No, not now.** Each part below has its reason.

- The CLI client (sign-in, tokens, `run`, `wait`, `events`, `export`,
  `team apply`) talks to a server over HTTP. Our plan has no HTTP server
  (`docs/plan/README.md:407-408`, D10). Revisit when a decision adds one.
- The service files and the container launcher serve a server on another
  machine. D10 says that such a server is not planned now.
- The machine roster was never built in the reference, so there is nothing
  to follow. It needs a list of installations from a Cloud service (plan
  `:178`), and we operate no service (D10).
- **Three parts do touch step 7.** The desktop app is also a process that
  starts and stops the core. The three parts are:
  - the signals that stop it (P837).
  - one shutdown state for a stop and a fatal error (new facts for P87 and
    P90).
  - one exit status type (P838).

### 8.3 Proposals

Each proposal that is better than the reference starts with "Problem in
the reference". A proposal that answers no release problem says so: it is
a judgment call, and the author can keep the reference. The main session
gives the P-numbers.

**P836 (decision, no step). Record the scope of a server with no desktop in
D10.**

- Kind: a decision of scope. It follows the reference where we build.
- What: add a note to D10. A server with no desktop (`serve`, the service
  files, the CLI client, the machine roster) is not in the plan. When a
  decision adds it, the work starts from this file and from P839 to P845,
  P668 and P101.
- Why: the plan has no HTTP server (`docs/plan/README.md:407-408`), and
  every verb of the CLI client needs one
  (`server/headless/client.ts:67-123`). The machine roster of the
  reference was never built (section 3.21).

**P837 (step 7, PR 7.3, with P87). Stop on every signal that ends the
session, and let a second signal make the stop short.**

- Kind: better than the reference.
- **Problem in the reference:** only SIGINT and SIGTERM have a handler
  (`server/index.ts:15209`). When the terminal of `serve` closes, SIGHUP
  ends the server at once. (Changed at `741b0e8684`: SIGHUP now reloads
  `config.json` off Windows. See "Changes up to `741b0e8684` (after
  v0.1.198)", item 1, and the plan.) No stop job runs. The deferred saves of the last
  second are lost (`server/save-batch.ts:87-95`). The engines keep running
  until the next start sweeps them. On Windows that sweep is off
  (`server/engine-records.ts:1-10`). A second signal is ignored
  (`server/graceful-shutdown.ts:21`). The release problems: "State lost at
  a restart or a crash" (v0.1.74, v0.1.165) and "Process control on
  Windows" (v0.1.140).
- What:
  1. `bot-cli`: handle SIGINT, SIGTERM and SIGHUP on Unix, and Ctrl+C,
     Ctrl+Break and the console close on Windows (`tokio::signal`).
  2. `bot-desktop`: run the same stop on the exit of the Tauri app and on
     the end of the session of the system.
  3. A second signal skips the waits for engines and goes straight to the
     flush of the stores and the release of the lease.
- Changes: PR 7.3 (the stop of the root), with P87.

**P838 (step 7 for the process exit, later for the CLI). One exit status
type with one meaning for each code.**

- Kind: a judgment call. No release problem matches. The author can keep
  the reference.
- What the reference does: the server uses 0, 1, 70 and 75
  (`server/restart.ts:2-5`). The CLI uses 0 to 8 and 130. Four numbers
  have two meanings each (`server/headless/args.ts:6-23`):
  - 4 is a time-out, and a missing sign-in.
  - 5 is not reachable, and not allowed.
  - 6 is a change, and a conflict.
  - 7 is not found, and a missing host part.

  A script cannot tell them apart.
- What: one `enum ExitStatus` in `bot-core` with a fixed code for each
  value, and a test that no two values share a code. The JSON error of the
  CLI also carries a `kind` text.
- Why: less to guess for a script, and the compiler refuses a code with no
  meaning.

**P839 (later, only if `bot-cli` gets a service, with P668). A service file
that is safe to install as root.**

- Kind: better than the reference.
- **Problem in the reference:**
  - The service runs with owner trust, because the unit sets no
    `OMB_LOOPBACK_TRUST` and the default is `owner`
    (`server/service-unit.ts:36-64`, `server/request-auth.ts:119`). Each
    bot's shell on that machine is then the owner.
  - The draft is written with mode 0644 and no atomic write into the data
    folder (`server/service-cli.ts:90-92`). A bot can write to that folder.
    The person then copies the draft into `/etc/systemd/system` as root
    (`server/service-unit.ts:124`). This is an inference. The reference
    writes the same kind of risk for its update request
    (`server/server-update.ts:5-9`).
  - Only `ExecStart` is quoted. Other values are raw, so a new line can
    add a line to the unit (`server/service-unit.ts:23-26`, `:40-49`).
  - Nothing tells the person that the unit points at a path that is gone
    (section 3.9, step 11).
  - The release problem: "A secret or an access right in the wrong place"
    ("Web pages no longer get owner access", v0.1.113, and v0.1.181).
- What:
  1. One renderer for each file kind. It quotes every value, refuses a
     line break and a NUL, and has golden tests.
  2. It writes the draft with a temporary file, a rename and mode 0600, in
     a folder that no bot can write.
  3. The unit sets `service` trust, or the server refuses `owner` trust
     when it finds a service manager.
  4. A `service status` command reads the installed file back and says
     when it is stale.
  5. Under `sudo`, use `SUDO_USER` or refuse (`server/service-unit.ts:316-322`).
- New fact for P668 (one restart policy): `Restart=always` and
  `KeepAlive=true` also start the server again after exit 0, 1 and 2, and
  the unit adds no start limit (section 3.10). If the defaults of systemd
  and launchd end the loop is not verified (section 9, item 2).

**P840 (later, with a CLI client). A saved sign-in goes only to a server that
proves the same identity.**

- Kind: better than the reference.
- **Problem in the reference:** the client compares the environment id of
  the server before it sends a saved token. When that read fails, it sends
  the token all the same (`server/headless/client.ts:116-117`). The helper
  of the older commands refuses in the same case
  (`server/headless/saved-servers.ts:172-191`). Another program that takes
  the port and fails the read gets the token. Also, on Linux and Windows
  the token is a file, and on Windows the file gets no owner-only mode
  (`server/headless/saved-servers.ts:85`, `:162`). The release problem: "A
  secret or an access right in the wrong place" (v0.1.113, v0.1.181).
- What:
  1. One rule for both paths, and it fails closed.
  2. The token goes to the keychain of each system (the `keyring` crate:
     Keychain, Credential Manager, Secret Service). A 0600 file is only a
     fallback, and the CLI tells the person when it uses it.
  3. A token file is written with a temporary file, no link following and
     a rename.
  4. `token create` revokes the new token when its file cannot be written
     (`server/headless/token.ts:20-50`).

**P841 (later, with a CLI client). Every wait of the CLI has a limit.**

- Kind: better than the reference.
- **Problem in the reference:** `events` connects again for ever on any
  error that is not 4xx (`server/headless/events.ts:89-122`). A stream of
  `raw()` has no time limit (`server/headless/client.ts:139`). `computers
  start` has no limit (`server/headless/fleet.ts:313-316`). Ctrl+C is not
  caught during `login` (`server/headless/main.ts:222-229`). After a
  restart of the server, `events` does not say that frames were lost. The
  release problem: "A turn or a wait that does not end" (v0.1.123,
  v0.1.186).
- What: one HTTP client with a limit for each request and an idle limit
  for a stream. `events` stops after a time with no answer and says so,
  and it warns on `resumed: false`. Every verb that waits handles Ctrl+C
  and SIGTERM.

**P842 (later, with a CLI client). A CI step that runs again does not send
again.**

- Kind: better than the reference.
- **Problem in the reference:** with no `--send-id`, `send` and `run` make
  a new random id at each call (`server/headless/context.ts:134`). A CI
  step that runs again sends the message again, and `run` also opens a new
  conversation each time (`server/headless/run.ts:173`). The server can
  find a repeated send, but only by its id
  (`server/index.ts:7105-7140`). The release problem: "The same work done
  or delivered two times" (v0.1.108, v0.1.182).
  - Correction (v0.1.193): with `--send-id`, the reference now finds the
    conversation of the first run (`server/routes/tasks.ts:212-218` at
    `eb9059671`). Only the case with no `--send-id` stays. The plan file
    has the new facts.
- What: in a script (no terminal), `run` and `send` need `--send-id`, or
  make it from a key that the caller gives (for example the job name of
  CI). The id also names the conversation, so a second run finds the
  first.

**P843 (later, with a team file). A team file cannot grant what the window
asks a person to confirm.**

- Kind: better than the reference.
- **Problem in the reference:** `team apply` sends `acknowledgeLocalAuto:
  true` itself for a bot on Auto on this computer
  (`server/headless/team-apply.ts:85-88`), and the server says that only
  the warning dialog sends it (`server/routes/bot-patch.ts:589-590`).
  Skills from the file are on by default (`server/headless/team-file.ts:229`),
  and an import through the server lands off for a review
  (`server/routes/bot-skills.ts:33`). `--prune` deletes with no rule for an
  explicit server (`server/headless/team-apply.ts:316-331`). A shared team
  file can so give a bot the real session of the person. The release
  problem: "A secret or an access right in the wrong place" (v0.1.178,
  "Automations stay within the accounts each bot may use", and v0.1.181).
- What: each of the three needs its own flag on the command line
  (for example `--allow-local-auto`, `--enable-skills`), and `--prune`
  follows the rule of the other verbs that delete.

**P844 (later, with `export`). An export writes only inside its folder.**

- Kind: better than the reference.
- **Problem in the reference:** the CLI makes the names of file links
  safe (`server/headless/export.ts:33-40`). But the folder name uses the
  thread id, and a screen capture name uses the message id. Both come from
  the server, with no check (`server/headless/export.ts:210`, `:247`). A hostile server
  can then write outside the folder. A crash leaves files with no
  manifest, so `--force` cannot remove them. The release problem is "A
  secret or an access right in the wrong place". In v0.1.182, a saved file
  step "can no longer write through a link out of the conversation's
  folder".
- What:
  1. Check each id against `[A-Za-z0-9_-]+` before it goes in a path.
  2. Create each file with `create_new` and no link following.
  3. Write to a temporary folder, and rename it at the end.

**P845 (later, if we list installations). Each installation gets a stable
id that it keeps.**

- Kind: a judgment call. No release problem matches. The reference built
  no roster.
- What the reference has: the Devices page merges rows by their name
  (`src/lib/devices.ts:121-124`, `:258-280`). Two computers with one name
  can merge, and a rename splits one computer into two rows. The plan
  wanted a name from the host name (plan `:149`).
- What: when we list installations, the data folder makes a random id at
  its first start and keeps it. The roster keys rows by that id, and the
  name is only a label. A row shows "online", "stale" or "unreachable" by
  the time of its last answer, as the plan said (plan `:176`).

### 8.4 New facts for open proposals

- **P668 (one restart policy, `desktop-shell.md`):** the files confirm
  part of it, and it is wider. The service restarts after every exit, 0, 1
  and 2 too, and the unit adds no start limit (section 3.10). If the
  defaults of systemd and launchd end the loop is not verified (section 9,
  item 2). The "Problem in the reference" line of P668 must keep that
  limit. Also, `serveUntilStopped` passes no stop flag. So `serve`
  starts the server again after a stop that took more than 10 s, or that
  ended in a fatal error (section 3.8, `server/cli.ts:901`, `:779`, `:794`). A
  Rust policy whose input type carries "a stop was asked" makes that case
  impossible to write. Exit 132 (SIGILL) is missing from the crash codes
  (`server/restart.ts:14`).
- **P660 (how the core recovers):** the desktop supervisor ignores the
  exit code, and `server/restart.ts` uses it. If we choose option b, one
  typed policy serves the desktop and `bot-cli`.
- **P87 (one shutdown):** a fatal error during the graceful stop takes the
  fatal path and can exit before `finish` (section 3.7,
  `server/crash-guard.ts:98`, `server/index.ts:15210`). Our stop needs one
  state that the signal handler and the panic path share, with a reason
  value. Also: the stop jobs start in order and then run together
  (`server/graceful-shutdown.ts:29`), and the main HTTP server is not in
  the list.
- **P90 (catch a panic of a turn task):** the fatal path of the reference
  flushes nothing from memory (`server/index.ts:15210`). Our panic outside
  a turn should still flush the stores before the exit.
- **P661 (a bounded start):** the data doctor of the reference runs before
  the listener (`server/index.ts:669`, `:15075`), so the ready wait counts
  it. `serve` accepts a ready answer only with the process id of its own
  child (`server/cli.ts:270-275`). At `68e42e6e61` the slowest check, SQLite's
  check of `messages.db`, moves to a worker thread 10 s after the listener
  (`server/doctor/start.ts:58`, `:121`). The other checks still count in the
  ready wait (changed in v0.1.198).
- **P86 (the lease):** when `serve` is killed alone, its child keeps the
  lease and the port, and the next `serve` refuses (section 3.4, step 5).
  The container launcher removes a lease of its own earlier run
  (`server/server-launcher.ts:65-70`).
- **P99 and P101 (loopback trust):** the generated service runs with
  owner trust (section 3.10, step 4). The bot shell is found only from
  environment markers (`server/headless/bot-shell.ts:8-12`), and the file
  says that it is not a security boundary.
- **P94 (updater rules):** the update of a server never asks for exit 75.
  The host replaces the container, with a gap of 5 minutes and a cap of 2
  hours (section 3.12).
- **P632 (the terminal wizard):** `setup` has no form with no terminal.
  It skips the "already running" check, so it ends in a raw lease error
  (section 3.3, steps 2 and 4).
- **P514 (the doctor):** the start doctor runs one time for each version.
  The list of private files misses the `-wal` and `-shm` files of the
  message database (section 3.20). At `68e42e6e61` the version is written
  only after the late check of `messages.db`, and a held file is tried 4
  times, 30 s apart, before "not checked" (`server/doctor/start.ts:60`,
  `:84-91`, `:109-116`) (changed in v0.1.198).
- **P66 and P68 (process trees):** `serve` stops only its direct child
  (`server/cli.ts:793-794`). The engines lead their own sessions and live
  on after a SIGKILL of the server (`server/engine-records.ts:1-10`).

## 9. Not verified

Facts from outside the code (the behaviour of a system or a tool):

1. What systemd does when `serve` starts a new server child during a stop
   of the unit (section 3.8, step 6). `KillMode=mixed` and
   `TimeoutStopSec=30` suggest that systemd kills the rest of the group at
   30 s, but nobody ran it.
2. The default start limits of systemd, the 10 s throttle and the exit
   wait of launchd, and if launchd kills the process group by default.
3. That the unit passes `systemd-analyze verify` and the plist passes
   `plutil -lint`.
4. That a new line in `--label` or in a path really adds a line to the
   unit. This was read from the code, not run.
5. That an ambient capability of the unit passes to each bot process
   (section 3.10, step 5).
6. The default `PATH` of a systemd service, and so if the server finds the
   engine CLIs of the user under a service. Since v0.1.190 the launchd
   plist names `~/.local/bin`, and the systemd unit still sets no `PATH`
   (`server/service-unit.ts:48-50`, `:90-91`).
7. How Node's `kill("SIGTERM")` acts on Windows in this code, and if the
   stop jobs of the server run when `serve` stops it on Windows.
8. That the child of `serve` stays on the port after `serve` gets SIGKILL
   (section 3.4, step 5). This is an inference from the spawn with no
   `detached` and the absence of a parent watch.
9. How macOS treats a later read of a Keychain item that was made with no
   `-T` access list.
10. The access list of a token file on Windows, and `CON` as `--out`.

Facts in the code that nobody read:

11. The server side of the session renewal and the cap `OMB_SESSION_MAX_DAYS`
    (`server/sessions.ts` was not read). The documents say 30 days that
    renew, up to 180 days (`docs/headless-cli.md:36`, `:101-106`).
12. If `/api/health` answers a caller from another machine with no session
    (`server/request-auth.ts` was not read for this).
13. How `server/index.ts` handles `EADDRINUSE` at the listen.
14. If `enginesRead` in the listen callback has a time limit.
15. The launcher of a Cloud home. Also, which code outside a Cloud home
    makes the exit 75 behind the text "to finish installing a copy from the
    desktop app" (`server/restart.ts:48-49`).
16. The rerun of cut turns "4 at once, then one per 500 ms". It is in the
    message of commit `d4108c8b0`, not checked in the code.
17. If `GET /api/threads/:id/export` checks who may see the conversation.
18. If the 60 s limit of `raw()` also cuts a long download of a body.
19. If the skill list can give a name outside `[a-z0-9-]`, and if stored
    message ids are always `[\w-]+`.
20. The handlers that some verbs call: `instances/install`, `GET
    /api/instances`, `/api/bot-defaults`, `/api/health/engines`,
    `/api/auth/session`, `/.well-known/openmausbot/environment`, and the
    first part of the send handler of a bot
    (`server/routes/bot-messages.ts:216-375`).
21. `handleToolCall` in `scripts/mcp-server.ts` in full, and if a tool call
    tries again.
22. `scripts/control-omb.ts` (the "explicit instance" rule of the client,
    `server/headless/client.ts:95-97`).
23. If the server enforces the licence key of the many workspaces of one
    server (`enterprise/` was not opened, by the rule).
24. The components of the Devices page and of the "Update server" button
    (section 5).

About the method:

25. The lead checked the key claims of each group against the code (31
    claims). The rows of the test table in section 6 come from the reports
    of the readers. The lead did not read the test files again.
26. No diff was read for `electron/main.mjs`, `scripts/mcp-server.ts`,
    `deploy/install.sh` (only two commit messages), `src/lib/devices.ts`
    and `electron/capabilities.cjs`. Their ranges were read at
    `238f2c67e`, but a change of behaviour in another part of these files
    can be missing.
27. Line numbers of `server/index.ts` in earlier research files can be off
    by some lines from those here, because they read older commits.

From the update to `fa1a92378`:

28. That the phone app makes the same check as `phoneAppAcceptsLink`. The
    only source is the comment at
    `packages/phone-protocol/src/pairing-code.ts:113-115`, which names
    `serverTransportAllowed` of phone-core. That code is not in the clone.
    The claim that iOS treats 100.64/10 as public comes from the same
    comment.
29. Whether the Android app refuses the same addresses. An Android invite
    skips the new check (`server/cli-pairing.ts:51-52`).
30. That each MagicDNS name ends in `.ts.net`. The wizard's fallback
    address over Tailscale is accepted by the phone app only then
    (`packages/phone-protocol/src/pairing-code.ts:126`).
31. The desktop pair dialogs were read only in the lines that
    `7479711c3` changes, not completely. No test of the reference was run.

From the update to `54a74441f`:

32. Whether an archive of a busy thread changes its running turn. The PATCH
    handler (`server/routes/tasks.ts:273-400`) was read only in the lines
    of `archivedAt`, and the CLI does not check `busy` before the PATCH.
33. That a page of this computer at a LAN address tries the socket one time
    and then uses SSE. This comes from `src/lib/live-events.ts:247`, not
    from a run.
34. Whether the "covered" tailnet path (the LAN listener serves the tailnet
    addresses) still applies the Host list of the share. Only the check at
    the socket was read (`server/tailnet-listener.ts:150-160`).
35. Which merge removed `scripts/verify-websocket-browser.ts`, which
    `087b3a950` added. It is not in `54a74441f`.
36. The lines of `server/index.ts` that the older sections cite and that
    are not in "Lines that moved" were not mapped to `54a74441f`. The
    ranges of the table "Files read in ranges" are at `238f2c67e`.
37. How the phone app treats an extra origin of `OMB_COMPANION_EXTRA_URL`.
    Its code is not in the clone.

From the update to `26a102f16`:

38. The install over ssh (`electron/server-install.mjs`), the unit that
    sets `OMB_INSTALLED_BY`, and the uninstall. They are in `electron/`,
    which this update does not read.
39. The Host list of the tailnet listener with a custom domain. It is
    made by `tailnetHosts` in `electron/tailnet.mjs`, which this update
    does not read.
40. Whether the MCP tool of a room send passes the field `at` of a queued
    send to the CLI. The test of the CLI uses a fake tool
    (`server/headless/send.test.ts:76-78`), and `scripts/mcp-server.ts`
    was not read.

- The licenses of 26 crates of `relay/rust/Cargo.lock` are not verified,
  because they are not in the local Cargo cache. The list is at the end of
  the section "Changes up to `26a102f16` (v0.1.195): the Rust relay
  binary". The slow-client case of the Rust relay was not run.

From the update to `2bd09a761d`:

- Item 38 is closed by the section "Changes up to `2bd09a761d`", part 1.
- The race between the stale check and the `mv` of the lock
  (`electron/server-install-plan.mjs:201-211`) comes from reading the code.
  It was not run.
- Machines cloned from an image after setup share `install-id`, so their
  rows merge (`electron/server-install-plan.mjs:339-344`,
  `electron/server-install.mjs:100`). From reading only. No test covers it.
- A downgrade when `current` is broken and a newer `app/<v>` is on disk.
  From reading only.
- Whether `loginctl enable-linger` works with no root. It depends on the
  polkit rules of each distribution.
- `electron/ssh-tunnels.mjs` and most of `electron/ssh-client.mjs` were not
  read. They did not change in the range.

From the update to `68e42e6e61` (a small Cloud's start):

- The time that the late check saves before the listener was not measured.
  The 1.8-1.9 s is from the commit text, on a lab box.
- When the server's own connection holds `messages.db` so that the read-only
  check gets code 5 or 6. The commit text says it can. Nobody ran it.
- Whether a `serve` started with the bundle finds the worker file. Only the
  three paths of `quick-check-thread.ts:8` and the bundle entry
  (`scripts/bundle-server.mjs:56-57`) were read.
From the update to `68e42e6e61`:

- That the listener beside a serve on 8443 binds on a real tailnet. Only
  the tests with a stand-in address show it
  (`server/tailnet-listener.test.ts`, `server/cli-lifecycle.test.ts`).
- Whether the session of a terminal sign-in (a script token) counts as
  another person for the labels (`server/sessions.ts:464-467`). Its
  audience and scopes were not read.
- How the UI uses `speaker`. The UI files were read as a diff only.
- No test of the reference was run.
- What a routine run, a hand-off result, a card continuation or a
  check-back does when `beginTurn` refuses it during a restart hold
  (`server/index.ts:7435`). It can fail, try again or be lost.
- Whether a live call or a hand-off that waits shows in
  `liveTurnByThread` or `botHasActiveTurn`, and so counts as work for the
  hold (`server/index.ts:673`).
- How long an app install takes, and so whether the hold of an install
  ends before the restart in practice.
- Batch 23: that the npm package of v0.1.194 to v0.1.196 failed to
  start the two SDK engines. This comes from the message of
  `bd02156557` and the dates of the commits, not from a run of the
  package.
- Batch 23: whether the side question routes ask for the id of the side
  conversation before they check its owner
  (`server/routes/side-question.ts` was not read). If they do, a loopback
  caller must know that id to reach the side conversation of another.
- Batch 23: what the UI does with `deviceKind`. Only the server files were
  read.
- At `741b0e8684` (batch 24):
  - What a closed terminal does now to `serve` and the server. Both have a
    SIGHUP listener (`server/cli.ts:805`, `server/config-reload.ts:202`),
    so the default action of Node no longer ends them. This is an
    inference. It was not run. What happens at the next write to the
    closed terminal was not checked.
  - A SIGHUP before `server/index.ts:12182` runs, or before `serve` adds
    its listener (`server/cli.ts:805`), meets the default action of Node,
    which ends the process. Not run.
  - The licences of seven direct relay crates: `base64` 0.22.1,
    `ed25519-dalek` 2.2.0, `rand` 0.9.5, `sha1` 0.10.7, `subtle` 2.6.1,
    `tokio-tungstenite` 0.26.2, `url` 2.5.9. They are not in the local
    registry at the locked version.
  - The benchmark of `relay/rust/README.md` was not run.
  - `server/config-reload.test.ts`, `server/restart.test.ts` and
    `relay/test/blackbox.test.ts` were read only in their new lines.
  - Whether a bot task made during the restart hold is refused at its
    first turn, or saved with its first message and then lost. The create
    route has no hold check (`server/routes/tasks.ts:227-233`); the path to
    `beginTurn` (`server/index.ts:7434`) was not read.
- At `551b3a887f` (batch 25):
  - `server/listen-url.test.ts` and the new lines of
    `server/mcp-server.test.ts` were not read.
  - What the MCP client command does when a SIGKILL left a record and a new
    process got the same pid. The pid check then passes, and only the
    health check stays. Not run.
  - Whether the desktop app sets `OMB_DATA_DIR` for the MCP client of a
    named local environment. Only `docs/mcp-server.md:69-72` was read.
  - The cites of `server/index.ts` at `238f2c67e` and other older commits
    in sections 3 to 8 are not mapped to `551b3a887f`. From `741b0e8684`
    the file moves by -1 before line 12342, by +53 from the gate to the
    table, and by -235 after the table.
