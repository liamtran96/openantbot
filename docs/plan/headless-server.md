# Plan: The server with no desktop

The proposals from the research file
[`../research/features/headless-server.md`](../research/features/headless-server.md)
(batch 15, reference commit `238f2c67e`, the version commit of v0.1.187).
The steps, the pull requests and the order are in [`README.md`](README.md).
The author decides each proposal. Then it becomes a decision, a pull request
or a choice, and its text leaves this file. A path that starts with
`crates/`, `docs/plan/`, `docs/research/`, `docs/decisions.md` or
`docs/comparison.md` is ours. All other paths are in the reference project.

- **Updated:** Updated on 2026-12-12 to commit `3597bf62b6` (the release
  v0.1.201; v0.1.200 is in the range), batch 26. The section "New
  proposals and facts from the update to `3597bf62b6` (v0.1.200 and
  v0.1.201)" adds P1866 and new facts for P839, P841 and P1641, and the
  lines that moved.
- **Updated:** Updated on 2026-12-08 to commit `551b3a887f` (upstream
  `main`, after the tag v0.1.199), batch 25. The section "New facts at
  `551b3a887f` (v0.1.199 and after) for proposals that exist" has new
  facts for P840, P843, P837, P839 and P1641, and the lines that moved.
  This update adds no proposal.
- **Updated:** Updated on 2026-12-07 to commit `741b0e8684` (upstream
  `main`, after v0.1.198), batch 24. The section "New proposals from the
  update to `741b0e8684` (after v0.1.198)" has P1674, P1675 and new facts
  for P837, P1539, P1541 and P1542.
- **Updated:** Checked on 2026-12-06 at commit `68e42e6e61`, the tag
  v0.1.198, for the notes of batches 20 to 22 (batch 23). The section
  "New facts at `68e42e6e61` (v0.1.198), batch 23, for proposals that
  exist" has the result.
- **Updated:** Updated on 2026-12-06 to commit `2bd09a761d`, the tag
  v0.1.197. The section "New proposals from the update to `2bd09a761d`
  (v0.1.197)" has P1595 to P1599 and the new facts.
- **Updated:** Updated on 2026-12-05 to commit `26a102f16`, the tag
  v0.1.195. The section "New proposals from the update to `26a102f16`
  (v0.1.195)" has P1555 and the new facts.
- **Steps:** step 7 for P837 and P838. The rest waits on P836, a decision
  of scope: the plan has no server with no desktop.
- **State:** all open. Decide P836 first. P837 applies to step 7 whatever
  P836 decides.
- **The main finding:** only SIGINT and SIGTERM stop the reference server
  cleanly (`server/index.ts:15209`). A self-hosted server trusts a loopback
  caller as the owner (`server/request-auth.ts:117-120`), and the machine
  roster was never built.

## Order of importance

1. P837 (step 7, PR 7.3): stop on every signal that ends the session.
2. New facts for P87 and P90 (step 7): one shutdown state for a stop and a
   fatal error.
3. P836 (decision, D10 note): the scope of a server with no desktop.
4. New facts for P668 and P660: the restart defect of `serve` and the
   service that restarts after every exit.
5. P838 (step 7 for the process exit): one exit status type.
6. P839: a safe service file (only if `bot-cli` gets a service).
7. P840: a saved sign-in that fails closed (with a CLI client).
8. P843: a team file cannot grant what the window asks to confirm.
9. P844: an export writes only inside its folder.
10. P842: a CI step that runs again does not send again.
11. P841: every wait of the CLI has a limit.
12. P845: a stable id for each installation (judgment call).
13. The other new facts: P661, P86, P99, P101, P94, P632, P514, P66, P68.

## Proposals P836 to P845

Each proposal that is better than the reference starts with "Problem in
the reference". A proposal that answers no release problem says so: it is
a judgment call, and the author can keep the reference.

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
  off Windows. See "New facts at `741b0e8684`" and P1674 below.) No stop job runs. The deferred saves of the last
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
- New fact (changed in v0.1.190, lines at `54a74441f`): the plist now puts
  `<home>/.local/bin` first in its `PATH` (`server/service-unit.ts:90-91`),
  and the unit still sets no `PATH` (`:48-50`). P1226 below is about this.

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

## New facts for open proposals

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
  child (`server/cli.ts:270-275`).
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
  message database (section 3.20). At `54a74441f` the list has 13 names,
  not 8, and still misses those two files
  (`server/doctor/checks/secret-modes.ts:10-18`, changed after v0.1.187 and
  in v0.1.190). Each new secret file was added to the list by hand, in the
  commit that added the file (`9439adb87`, `2576853d6`).
- **P66 and P68 (process trees):** `serve` stops only its direct child
  (`server/cli.ts:793-794`). The engines lead their own sessions and live
  on after a SIGKILL of the server (`server/engine-records.ts:1-10`).

## Proposed changes to `docs/plan/README.md` and `docs/decisions.md`

, and the
author decides. None of these files was changed.

1. **`docs/plan/README.md:360`, the "Proposals:" line of step 7.** Add P837
   (stop on SIGHUP, Ctrl+Break and the console close, and a second signal
   makes the stop short). Reference: `server/index.ts:15209`,
   `server/graceful-shutdown.ts:21`, `server/save-batch.ts:87-95`.
2. **`docs/plan/README.md:360`, the same line.** Add P838 (one exit status
   type) for the exit of the desktop process. Reference:
   `server/restart.ts:2-5`, `server/headless/args.ts:6-23`.
3. **`docs/decisions.md`, D10 (`:218-256`), after the line "A server that a
   person hosts on a remote machine is not planned now" (`:231`).** Add P836:
   a server with no desktop (`serve`, service files, CLI client, machine
   roster) is not planned. When a decision adds it, the work starts from
   `docs/research/features/headless-server.md`, P839 to P845, P668 and P101.
   Reference: `server/headless/client.ts:67-123` (every verb needs an HTTP
   server), `docs/superpowers/plans/2026-08-31-05-headless-harness.md:170-181`
   (the roster that was never built).
4. **`docs/plan/README.md:431-447`, the table "The problems of the
   reference, and the proposals".**
   - Row "State lost at a restart" (`:439`): add P837. Reference:
     `server/index.ts:15209`.
   - Row "Process control on Windows" (`:433`): add P837. Reference:
     `server/engine-records.ts:1-10`.
   - Row "A secret in the wrong place" (`:435`): add P839, P840, P843, P844.
     References: `server/request-auth.ts:119`,
     `server/headless/client.ts:116-117`,
     `server/headless/team-apply.ts:85-88`,
     `server/headless/export.ts:210`, `:247`.
   - Row "A turn or a wait that does not end" (`:431`): add P841. Reference:
     `server/headless/events.ts:89-122`.
   - Row "The same work done two times, or lost" (`:432`): add P842.
     Reference: `server/headless/context.ts:134`.
5. **`docs/plan/README.md:449-458`, the paragraph of judgment calls.** Add
   P838 (`server/headless/args.ts:6-23`) and P845 (`src/lib/devices.ts:121-124`).
   Add P836 as a decision of scope.
6. **`docs/plan/README.md:47-114`, the "Open proposals" table.** Add a row
   for `headless-server.md`, with its proposals and the steps "7, D10,
   later". Also add a sentence to `:41` for the reference commit
   `238f2c67e`.
7. **`docs/plan/README.md:412`, "Gaps that have no step".** Add: the server
   with no desktop has no step. P839 to P845 wait for the decision of P836.

Outside these two files (the main session writes them with the plan of this
feature):

- `docs/plan/desktop-shell.md`, P668: the new fact (restarts after exit 0, 1
  and 2, and `serve` restarts after a stop). Keep "not verified" for the
  defaults of systemd and launchd. Reference: `server/service-unit.ts:52-53`,
  `:97-98`, `server/cli.ts:901`, `:779`, `:794`.
- `docs/plan/desktop-shell.md`, P660 and P661, `docs/plan/composition-root.md`,
  P86, P87, P90 and P94, `docs/plan/security-model.md`, P99 and P101,
  `docs/plan/onboarding.md`, P632, `docs/plan/engines-and-accounts.md`,
  P514, `docs/plan/engine-process-lifecycle.md`, P66 and P68: the new facts
  of section 8.4 of the research file.
- Corrections to earlier research files (the main session decides):
  `engines-and-accounts.md:1200` (a 403 is exit 4 or 5),
  `security-model.md` (`server/request-auth.ts:649-650`, `:755-756`,
  `server/index.ts:758-769`, and the client rule `server/headless/client.ts:110-131`),
  `bot-profile.md` (`server/index.ts:7721`, not `:7713`).

## Proposals of the update after v0.1.187

The update to `fa1a92378` (after v0.1.187) gives
these proposals. The research file has the facts in its section "Changes up
to `fa1a92378` (after v0.1.187)". Each line of the reference here is at
`fa1a92378`. The main session gives the P-numbers. The steps are those of
[`README.md`](README.md). Both proposals have no step: they wait for the
decision of P836. Each commit of this update is in the tag v0.1.190 (changed
in v0.1.190: this section first said "not in a release yet").

- **P984 (later, with a CLI client, with P841). A flag pair that cannot
  work is refused before the CLI sends anything.**
  - Kind: follow the reference.
  - The reference: `run --export DIR --wait none` is a usage error, exit 2,
    before the folder check and before any request: "--export needs --wait
    job or --wait turn" (`server/headless/run.ts:172-173`, test
    `server/headless/run.test.ts:110-117`). Before `4facb41d2`, `run`
    sent the message, exited 0 and exported nothing, although the help
    says that the job is written "once it ends"
    (`server/headless/main.ts:94`).
  - What: in `bot-cli`, the wait mode and the export folder are one
    argument type, so that the export exists only with a wait that ends
    (for example `Wait::Job { export }`, `Wait::Turn { export }`,
    `Wait::None`). The parser refuses the pair with exit 2 (P838).
- **P985 (later, only if a phone pairs with a server, with P836). The rule
  that says which link the phone app accepts is one function in
  `bot-protocol`, and each part that shows a phone QR uses it.**
  - Kind: follow the reference.
  - The reference: until `7479711c3`, the server judged a phone link by the
    wider rule of the desktop app. It showed a phone QR for plain http to
    a Tailscale address, a bare machine name or a `.home.arpa` name, and
    the phone app refused it with "That's not a MausBot code" (the commit
    message). Now `phoneAppAcceptsLink` in the shared phone package is the
    rule (`packages/phone-protocol/src/pairing-code.ts:111-135`). The
    terminal block keeps the QR for the camera and names `serve --lan` or
    `serve --tailscale` (`server/cli-pairing.ts:52`, `:56`, `:59-62`). The
    desktop dialogs show no QR and the text `phone.code.appRefusesAddress`
    (`src/components/ServerPairingCard.tsx:76-85`, `:218-220`;
    `src/components/devices/PairCodePanel.tsx:183`, `:197-201`).
  - What: a pure function in `bot-protocol` (no I/O, as `AGENTS.md`
    says), with the same accepted hosts. The CLI and the desktop call it
    before they show a phone QR. A test lists the same addresses as
    `src/components/ServerPairingCard.test.ts:120-131`.
  - Not verified: the phone app's own check (`serverTransportAllowed` of
    phone-core) is not in the clone. Only the comment at
    `packages/phone-protocol/src/pairing-code.ts:113-115` names it.

## Proposals of the update to `54a74441f` (v0.1.190)

The update to `54a74441f` (2026-12-01, the tag v0.1.190) gives these
proposals. The research file has the facts in its section "Changes up to
`54a74441f` (v0.1.190)". Each line of the reference here is at
`54a74441f`. The main session gives the P-numbers. The three proposals have
no step: they wait for the decision of P836. The range also adds new facts
to P839 and P514 (above).

- **P1226 (later, only if `bot-cli` gets a service, with P839 and P666 of
  `desktop-shell.md`). One `PATH` rule for the service, the same for each
  service manager.**
  - Kind: better than the reference.
  - **Problem in the reference:** the launchd plist had a fixed `PATH` with
    no `~/.local/bin`. Under the service, the engines showed as unavailable
    when the Claude CLI came from its native installer (upstream issue
    #4935). `5ff42b7bc` adds the folder to the plist only
    (`server/service-unit.ts:90-91`). The systemd unit still sets no `PATH`
    (`:48-50`), so the server gets the default `PATH` of systemd (not
    verified, research section 9, item 6). Each new install folder of an
    engine CLI needs a change of the code for one manager. The release
    problem: "Sign-in to an engine, and engine CLIs that change"
    ("recover after upgrading", v0.1.54; "failed on Codex 0.160",
    v0.1.101).
  - What:
    1. At `service install`, `bot-cli` finds each engine CLI with the same
       search as the engine check (P666: the login-shell `PATH`, then the
       known folders). It writes one `PATH` for the unit and the plist, made
       from the folders where it found the CLIs.
    2. `service status` (P839) runs each engine CLI with `--version` in the
       environment of the service, and says which one it cannot find.
    3. A golden test renders the unit and the plist, and checks that both
       have the same `PATH`.
- **P1232 (later, with a CLI client, judgment call). A verb that changes
  many threads sends one request, and the core applies it in one
  transaction.**
  - Kind: better than the reference. No problem of `changelog.md` section
    5 matches, so this is a judgment call. The author can keep the
    reference.
  - **Problem in the reference:** `threads archive BOT A B C` sends one
    PATCH for each id, one after the other, with no rollback
    (`server/headless/fleet.ts:314-316`). When a PATCH fails in the middle,
    the ids before it stay archived, and the error does not name them
    (inference from the loop). The verb also skips the rule "name the
    server it is for" that `threads delete` has (`fleet.ts:153-155`). Only
    `control-omb` refuses a server that the port probe found, for a verb
    that changes something (`server/headless/client.ts:95-97`).
  - What:
    1. One request carries the list of ids. The core applies it in one
       store transaction, with its event (`AGENTS.md`: the row and its
       event in one transaction). The answer gives a typed result for each
       id.
    2. Each verb that changes something needs a named server, as
       `threads delete` does. Archive needs no `--yes`, because unarchive
       undoes it.
- **P1229 (later, only if a browser reaches the core over a network, with
  P836). One access check before each frame of the event feed, on each
  transport.**
  - Kind: better than the reference.
  - **Problem in the reference:**
    - A revoked session closes its streams at once
      (`server/index.ts:4617-4630`). An expired session does not. The socket
      checks the expiry at each send (`server/routes/event-feed.ts:48`), but
      an SSE stream checks no expiry at a send (`event-feed.ts:24-28`). It
      finds the expiry only at the next shared heartbeat
      (`server/sse-fanout.ts:109-110`, `server/sessions.ts:706-708`). The
      heartbeat is 15 s by default (`server/index.ts:4650-4654`). So an
      expired browser can get frames for up to 15 s on SSE, and none on the
      socket.
    - A heartbeat tick that throws is dropped by an empty `catch {}`
      (`server/sse-fanout.ts:66-68`).
    - The page chooses its transport by a guess from the host name
      (`src/lib/websocket-events.ts:4-8`). The server decides by its own
      rule (`event-feed.ts:31`). The verification page already disagrees
      with the code (`docs/verification/websocket-browser.md:9-12`).
    - The release problems: "A secret or an access right in the wrong
      place" ("Web pages no longer get owner access", v0.1.113), and "A
      feature added, then removed or reversed" (the feed changed three
      times between `fa1a92378` and `54a74441f`).
  - What:
    1. One function checks the session (revoked or expired) before each
       frame, for each transport. The revocation stays an event that ends
       each stream of the session at once, as in the reference.
    2. The server tells the page which transport it may use, in an answer
       that the page already reads.
    3. A failed heartbeat ends its own stream and writes one log line.
  - Under D10 our window gets its events in the same process, so this
    waits for P836. [`event-bus-fold.md`](event-bus-fold.md) owns the bus.

## New facts of the update to `b73c43d5e` (v0.1.192)

The research file has the facts in its section "Changes up to
`b73c43d5e` (v0.1.192)". Each line of the reference here is at
`b73c43d5e` (2026-12-02, the tag v0.1.192). This update has no new
proposal for this file.

- **P1229 (one session check for each transport):** the WebSocket library
  of the reference went from `ws` 8.22.0 to 8.23.0 in the server and the
  relay (`package.json:152`, `relay/package.json:11`, `fca6bf9f7`). The
  commit message says "memory exhaustion via unbounded automatic pong
  responses (GHSA-37g9-w4hg-h9qr)". The advisory itself was not read. No
  server file turns off the automatic pong. The event feed takes at most
  128 bytes in one message (`server/routes/event-feed.ts:14`), and the
  relay 70,000 (`relay/src/config.ts:50`).
- **Our WebSocket crate:** our plan names none. `Cargo.toml`,
  `docs/decisions.md` and `docs/plan/README.md` have no WebSocket crate,
  and the plan sets no limit of a message, a frame or a control frame. So
  the plan cannot have this problem now. If P836 brings a server, the
  choice of a crate must check that it bounds its replies to control
  frames, and must set a message limit for each socket, as the reference
  does.
- **Lines that moved:** `server/index.ts:4617-4630` and `:4650-4654` (P1229)
  are now `:4613-4626` and `:4646-4650`.

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the facts in its section "Changes up to
`eb9059671` (v0.1.193)". Each line of the reference here is at
`eb9059671` (2026-12-03, the tag v0.1.193). The proposal waits for the decision of P836, as the other
proposals of the CLI do.

- **P1259 (later, with a CLI client, with P841 and P842). Each send gives
  back the server time of the stored message, and each wait hint uses it.**
  - Kind: better than the reference.
  - **Problem in the reference:** until `093bde4dd`, `send` printed a
    wait hint with no `--since`. A wait with no `--since` sees only the
    work that is open at that time, so a fast turn was reported as `idle`
    and not as its real outcome. The e2e test of thread titles failed 8
    times of 8 on the main branch (the commit message). The fix reads
    `since` from the field `at` of the receipt. That field is optional.
    With no `at`, the hint has no `--since`, and the old fault comes back
    (`server/headless/commands.ts:146`, `:151`). `run` takes its own
    `since` from a second read of the job before the send
    (`server/headless/run.ts:180`, `:194`). So the two verbs use two rules.
    The release problem: "Tests that fail by chance, and a red main
    branch" (v0.1.77, v0.1.99).
  - What:
    1. The receipt of a send in `bot-protocol` has a field
       `accepted_at`. The field is not optional. The core writes it in
       the transaction that stores the message.
    2. `send` and `run` take `since` from that field only. Both put it in
       their JSON and in their hint.
    3. A test: a turn that ends before the wait starts gives its real
       outcome, not `idle`.
  - Why: one rule for both verbs, and the type makes the missing time
    impossible.

## New facts at `eb9059671` (v0.1.193) for proposals that exist

- **P842 (a CI step that runs again does not send again):** the reference
  now does half of this proposal.
  - With `--send-id`, `send --task new` and `run` give the id to
    `create_task`. The server finds the thread that the first call made,
    and the send finds the first message
    (`server/headless/context.ts:96-105`,
    `server/routes/tasks.ts:212-218`, `server/send-idempotency.ts:16-24`).
    Two parallel calls give one thread and one message
    (`server/headless-cli.e2e.test.ts:46-63`). The bullet "The id also
    names the conversation" now follows the reference.
  - The key of the create is the SHA-256 of the owner, the caller and the
    send id. So the same send id from another credential (a token, then
    loopback) makes a second conversation.
  - An older server ignores the id. The CLI then stops before it sends and
    names the thread to use (`scripts/mcp-server.ts:998`,
    `server/headless/context.ts:101-102`).
  - With no `--send-id`, the CLI still makes a random id at each call
    (`server/headless/context.ts:142`, `server/headless/run.ts:181`). The
    part of P842 that is better than the reference stays: in a script,
    require the id or make it from a key of the caller.
  - The "Problem in the reference" of P842 must say "with no `--send-id`"
    in each sentence. The release line of the key search is not in a
    release text yet. The tag v0.1.193 has the commit.
  - The create in the core must make the thread and keep the key in one
    transaction. [`threads.md`](threads.md), P1260, has the rule.

## Corrections of our documents

The lines of this file that a range moved, or that this update found to
point at the wrong line. Each new place is at `eb9059671`.

1. The main finding at the top and P837 cite `server/index.ts:15209` (at
   `238f2c67e`). The signal line is now at `:15151`.
2. The main finding cites `server/request-auth.ts:117-120`. The owner
   default is now at `:120-123`. P839 and the section "New facts for open
   proposals" (P99 and P101) cite `server/request-auth.ts:119`. At
   `eb9059671` that line is a warning of the `service` trust. The line
   `return { trust: "owner", reason: "self-hosted default" }` is at `:122`.
3. P842 cites `server/headless/context.ts:134` and
   `server/headless/run.ts:173`. The random id is at `:142`. The new
   conversation of `run` is at `server/headless/run.ts:175-179`, and it
   is no longer new when the caller gives `--send-id`.
4. The section "New facts of the update to `b73c43d5e`" gives
   `server/index.ts:4613-4626` and `:4646-4650` for P1229. They are now at
   `:4614-4627` and `:4647-4651`.
5. For `docs/plan/README.md` (the main session decides, this update did
   not change it): the row "The same work done two times, or lost" of the
   table "The problems of the reference, and the proposals" can name
   P1259 with P842.

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the facts in its section "Changes up to
`26a102f16` (v0.1.195)". Each line of the reference here is at
`26a102f16` (2026-12-05, the tag v0.1.195). The proposal waits for the
decision of P836, as the other proposals of a server do. The proposals of
"share this computer" are P1552 to P1554 in
[`security-model.md`](security-model.md).

- **P1555 (later, with P836). No free HTTPS port is its own failure, with
  the ports that were tried.**
  - Kind: better than the reference. A judgment call: no release problem
    of section 5 fits, so the author can keep the reference.
  - **Problem in the reference:** `serve --tailscale` tries 443, 8443 and
    10000 (`server/cli.ts:747`). When none is free, `tailscaleServe`
    returns `other-server` (`server/tailscale.ts:215`). That code also
    means "another server already fronts this name" (`:219`). So the
    person looks for a second server that does not exist, and the text
    does not say which ports were taken.
  - What: a failure type of the Tailscale step has one variant for each
    cause. `NoFreePort { tried: Vec<u16> }` is separate from
    `OtherServer { origin }`. The text of each variant names its fix.
  - Why: one cause, one text. The match on the enum shows a missing
    text at compile time.

## New proposals from the update to `26a102f16` (v0.1.195): the Rust relay

The source is the section "Changes up to `26a102f16` (v0.1.195): the Rust relay binary" of the research file. Each
line of the reference here is at `26a102f16`. Each proposal waits on a decision that brings a phone relay into the
plan (D8 leaves it out). P836 does not decide it.

- **P1539 (later, only if a phone relay comes). Adapt the Rust relay of the reference.** A new crate adapts
  `relay/rust/src/` with the same wire, the same limits and the shared test vectors. The black-box tests of the
  reference run against our binary too, as `RELAY_BIN` allows (`relay/test/helpers.ts:188-192`).
  - Kind: follows the reference.
  - Source: `relay/rust/src/wire.rs:8-152`, `relay/rust/src/config.rs:43-75`, `relay/rust/src/token.rs:96-180`,
    `relay/package.json:20-23`.
  - Changes: a new crate and its decision. Each file that ports a file of `relay/rust/src/` gets a line in the
    "Adapted components" section of `NOTICE`.
- **P1540 (with P1539). No `unsafe` for the process numbers.** The memory and CPU numbers of `/metrics` come from a safe
  crate whose license `deny.toml` allows, or the page leaves them out.
  - Kind: needed by our rules. `AGENTS.md` and the workspace lint forbid `unsafe`.
  - **Problem in the reference:** the relay reads the memory and CPU of its process with three `unsafe` blocks over
    `libc` (`relay/rust/src/metrics.rs:366`, `:386`, `:394`). This answers no release problem. It is our rule, and
    the author can choose to leave out the numbers.
- **P1541 (with P1539, judgment call). The binary keeps its own limits on plain HTTP.** One deadline for the whole
  request head, as the TypeScript relay has (5 s), a short idle limit between keep-alive requests, and a count of
  plain HTTP connections inside the socket limit. A test runs on the paused clock of tokio, sends one byte each 4 s, and expects the close at 5 s.
  - Kind: better than the reference.
  - **Problem in the reference:** the Rust relay waits at most 10 s for each read, but it has no limit for the whole
    head and keeps a keep-alive connection with no count (`relay/rust/src/server.rs:547`, `:741-751`, `:794`). The
    TypeScript relay has these limits (`relay/src/server.ts:111-119`). A client that sends one byte each 9 s holds a
    connection and a task for hours (inferred, not run). In the shipped deployment Caddy in front closes such a client
    (`relay/deploy/Caddyfile`, `read_header 10s`). So this is a judgment call. The nearest release theme is "One
    slow or stuck part blocks all the others".
- **P1542 (with P1539). A panic ends one session, not the relay.** The release build keeps the default `panic =
  "unwind"`. Each session task is a `JoinHandle`, and a panic in it closes that session with 1011 and a log line. No
  lock can poison: a lock is held only around a map change, and the code returns a typed error instead of `unwrap`.
  - Kind: better than the reference.
  - **Problem in the reference:** the release build sets `panic = "abort"` (`relay/rust/Cargo.toml:32`), and the
    shared state is behind `std::sync::Mutex` with about 32 calls of `.lock().unwrap()` (for example
    `relay/rust/src/server.rs:132`, `relay/rust/src/hosts.rs:277`, `relay/rust/src/splice.rs:90`). So one panic in
    one session ends every session on the node, and the phones and hosts all reconnect at once. The release problem:
    "One slow or stuck part blocks all the others" (v0.1.184: "One saved key with a stray character can no longer take
    a Cloud down."). The Rust relay is not in a release note, so this is a risk, not a seen failure.

## New facts at `26a102f16` (v0.1.195) for proposals that exist

- **P1259 (each send gives back the server time):** the reference closes
  one more case. A room send that waits in the queue now returns
  `at: queued.queuedAt` (`server/routes/channels.ts:524`, `:566`, train
  W1 `8c372723c1`). So `send` to a busy room prints `--since` too
  (`server/headless/send.test.ts:76-78`). `send` still reads the optional
  field `at` (`server/headless/commands.ts:146`, `:151`). So the "Problem
  in the reference" now holds only for an older server or a tool that
  drops `at`. The proposal stands: a field that is not optional removes
  that case.
- **P836 (the scope of a server with no desktop):** the reference now
  installs a server from the desktop app over ssh (`shared/server-setup.ts`,
  `electron/server-install.mjs`). The unit sets
  `OMB_INSTALLED_BY=desktop-ssh`, and the server then shows no update
  command (`server/update-check.ts:64`, `:41-50`). If P836 takes a server
  into the plan, the install from the app is one more way to start it.
- **P839 (a safe service file):** a server set up over ssh has a note
  `linger`. On Linux it runs only while someone is signed in there
  (`shared/server-setup.ts:10-11`). A service file that we write must say
  the same, or turn on linger with the consent of the person.
- **P99 of [`security-model.md`](security-model.md):** on a server with
  the default loopback trust `owner` (`server/request-auth.ts:126`) and
  the box off, a bot's shell can open the new listener on the home
  network (`server/routes/share-computer.ts:48-50`, `:94`). It could
  already make an admin pairing code through `POST /api/auth/pairing`
  (`server/index.ts:12560-12592`). P1553 has the rule.

## Corrections at `26a102f16`

1. The main finding cites `server/request-auth.ts:117-120` (at
   `238f2c67e`). "Corrections of our documents" item 2 gives `:120-123`
   and `:122` at `eb9059671`. At `26a102f16` the owner default is
   `server/request-auth.ts:124-127`, and the line
   `return { trust: "owner", reason: "self-hosted default" }` is at
   `:126`.
2. The new fact of P842 cites `server/routes/tasks.ts:212-218` (at
   `eb9059671`). It is now `:227-233`.
3. The main finding cites `server/index.ts:15209` (at `238f2c67e`), and
   item 1 of "Corrections of our documents" gives `:15151` at
   `eb9059671`. At `26a102f16` the signal line is `:15150`.

## New proposals from the update to `2bd09a761d` (v0.1.197)

The research file has the facts in its section "Changes up to
`2bd09a761d` (v0.1.197)". Each line of the reference here is at
`2bd09a761d` (the tag v0.1.197). The setup over SSH is code of the desktop
main process, read for its rules only. The agent numbered the proposals of
this update P1587 to P1600. The main session gives the P-numbers. Each
proposal waits for the decision of P836, as the other proposals of a
server do.

- **P1595 (later, with P836). A version on the machine that cannot be read
  stops the update.**
  - Kind: better than the reference. A judgment call: section 5 has no
    theme for a downgrade. The commits `e2453c0b6f` and `553b074059` say
    "never downgrades" in the git history, not in a release note.
  - **Problem in the reference:** the version there is read with `sed`
    from the `package.json` of `current`
    (`electron/server-install-plan.mjs:258-260`). When it is not a valid
    version (for example `1.2`), there is no floor
    (`electron/server-install.mjs:147`), and the version of the app goes
    over it. A test shows it (`electron/server-install.node-test.mjs:265-275`).
    So a server that a newer app installed can go back to an older
    version, and an older server reads a data folder that a newer one
    wrote.
  - What: the version there is a type with three cases: none, a version,
    and not readable. Not readable stops the run with its own failure code
    and the text that it read.
- **P1596 (later, with P836). A setup lock that the kernel releases.**
  - Kind: better than the reference.
  - **Problem in the reference:** the lock is a folder made by `mkdir`,
    with a staleness rule by pid and start time
    (`electron/server-install-plan.mjs:192-217`). A live run whose start
    time cannot be read is taken after 30 minutes (test
    `electron/server-install-plan.node-test.mjs:298-300`). Between the
    stale check and the `mv` (`:201-211`), another run can make a new
    lock, and the `mv` then moves that live lock (from reading only). The
    release problem: "Busy and races between bots" (section 5), as in
    v0.1.21 "a renewable lease with an expiry rather than a flag".
  - What: `flock` on a file in the install folder, held for the whole
    run. The kernel releases it when the process stops, so there is no
    rule for staleness.
- **P1597 (later, with P836). Pin the server package by hash, as Node.js
  is pinned.**
  - Kind: better than the reference. A judgment call: no release problem.
  - **Problem in the reference:** Node.js is pinned by SHA-256
    (`electron/server-install-plan.mjs:9-17`, `:349-350`), but the server
    package comes from npm by version only (`:363-377`). When npm does not
    have the version of the app yet, the install takes the newest version
    on npm (`:364-366`), which this app was never tested with.
  - What: the app knows the version and the hash of the package that it
    installs, checks the hash, and never takes another version.
- **P1598 (later, with P836). Know a saved server by the id that the server
  gives, not by a file that a copy keeps.**
  - Kind: better than the reference. A judgment call: no release problem.
  - **Problem in the reference:** the row key is a hash of
    `$ROOT/install-id` and the user (`electron/server-install-plan.mjs:78-86`,
    `:339-344`). An image of the machine made after the setup copies that
    file, so two clones have the same key, and the app merges them into
    one row (`electron/server-install.mjs:100`). From reading only. The key
    scheme changed three times on 2026-12-04 (`e2453c0b6f`, `0fa3d7d07c`,
    `553b074059`).
  - What: after the first pairing, the row is matched by the environment
    id of the server (`/.well-known/openmausbot/environment`). A server
    whose install id is the same but whose environment id is new is a new
    row.
- **P1599 (later, with P836 and P101). One rule for the desktop and the
  headless server for a serve on a port other than 443.**
  - Kind: better than the reference. A judgment call: no release problem.
  - **Problem in the reference:** the desktop keeps the plain tailnet
    listener beside a serve on 8443 (`electron/tailnet-share.mjs:197`),
    but `serve --tailscale` does not (`server/cli.ts:747-755`). The doc
    comment names `OMB_TAILNET_SERVED` and `OMB_TAILNET_ADDRESSES`
    (`server/tailnet-listener.ts:66-68`), which no code sets. So the saved
    `http://<name>:8799` addresses of a headless server stop when its serve
    lands on 8443.
  - What: one function in our server decides the listeners for a served
    share, and the CLI and the desktop both call it.

## New facts at `2bd09a761d` (v0.1.197) for proposals that exist

- **P836** (the scope of a server with no desktop): the setup from the
  app now has a lock for one run at a time, no downgrade on either side
  (with the gap of P1595), an install id, a prune that fails closed and a
  stop with no switch when nobody is there
  (`electron/server-install-plan.mjs:153-219`, `:332`, `:339-344`,
  `:361-370`, `:380-381`).
- **P839** (a safe service file): the setup from the app runs
  `loginctl enable-linger` and does not ask
  (`electron/server-install-plan.mjs:509`). This line was there at
  `26a102f16` too. The citation `shared/server-setup.ts:10-11` is now
  `:11-13`.
- **P99** (in [`security-model.md`](security-model.md)): the setup over SSH
  pairs only through the loopback owner trust of the remote server
  (`electron/server-install.mjs:118`, `electron/server-install-plan.mjs:428`).

## New proposals from the update to `68e42e6e61` (v0.1.198)

The update read the owned commits of batch 22 in `2bd09a761d..68e42e6e61`
(v0.1.198). The research file has the facts in its section "Changes up to `68e42e6e61` (v0.1.198): a small Cloud's start". Each
line of the reference here is at `68e42e6e61` (the tag v0.1.198), unless a
line names another commit. The agent numbered the proposals with the
prefix ZA. The main session gives the P-numbers.

- **P1632 (step 7, with P661 and P514). The integrity check of a store runs
  after the listener, and the version is recorded after the check.** The
  start runs the integrity check of each SQLite store on a blocking thread
  after the listener opens. The health answer says "checking" until the
  check ends. The start records the version only after a clean check, so
  a stop before the end gives a new check at the next start. A store with
  a large log gets its check before the start folds the log back.
  - Kind: follows the reference. The reference runs
    `PRAGMA quick_check(20)` on `messages.db` in a worker thread 10 s after
    the listener, when the file and its log are 256 MiB or less and the
    log is 64 MiB or less (`server/doctor/checks/messages-db.ts:15`, `:17`,
    `:99-104`, `server/doctor/start.ts:58`, `:101-121`,
    `server/doctor/quick-check-thread.ts:16-38`). It tries a held file 4
    times, 30 s apart (`server/doctor/start.ts:60`, `:84-91`). It records
    the version only after the check (`:106-116`).
  - Done when: a test stops the server before the check ends, and the next
    start runs the check again.
  - Why: a large store does not hold the start, and no start skips the
    check.

### The bot link and the restart hold (worktree `update-link-apps-198`)

The research file has the facts in its section "Changes up to
`68e42e6e61` (v0.1.198): the bot link, the tailnet and the restart hold". Each line of the reference
here is at `68e42e6e61` (the tag v0.1.198). This update has one new
proposal for this file, P1641. The two proposals of the bot link on a server
(P1636 and P1640) are in
[`remote-bots.md`](remote-bots.md), because the bot link is researched
there.

### P1641. The restart hold counts all work and stays up until the restart (later, with P836)

- **Problem in the reference:** the hold of an update has three gaps.
  - The two installs of the desktop take the hold one time and do not
    renew it (`electron/update-all-run.mjs:360-362`;
    `electron/update-when-quiet.mjs:106-111`). The hold ends by itself
    after 10 minutes (`server/restart-hold.ts:6`, `:47-53`). So an install
    that takes longer lets new chats start, and the restart then cuts
    them.
  - The count of work does not name hand-offs or live calls
    (`server/index.ts:673`), but the power check of a Cloud counts them
    (`:15010-15011`).
  - `onRestart` has no listener (`server/restart-hold.ts:34`, `:82-85`),
    so no other part of the server learns about the restart.
  - The release problems: "State lost at a restart or a crash" (section
    5 of `changelog.md`, as in v0.1.165 and v0.1.180) and "The updater
    loops, sticks or breaks the window" (as in v0.1.27 and v0.1.61, "stop
    premature restarts"). The hold came in v0.1.198 (`5cb1bf1b0d`).
- **Ours:**
  1. The runtime in `bot-core` owns the hold as a state, with its event
     written in the same transaction. The deadline uses the monotonic
     clock.
  2. The count of work is the count of open work in the runtime: turns,
     hand-offs and calls.
  3. The updater renews the hold on a timer until its process exits.
  4. A scheduled start (a routine or a check-back) during the hold waits
     for the end of the hold. It is not refused. This update did not
     check what the reference does with such a start.
  5. The refusal is a typed refusal with the code `restarting`, and the
     text goes through the language of the thread.
- **Options:**
  - (a) As above. Recommended.
  - (b) Follow the reference, and add only the renewal timer to the two
    installs.
- **Source:** `server/restart-hold.ts:6`, `:34`, `:47-70`, `:82-85`;
  `server/index.ts:673`, `:7435`, `:15010-15011`;
  `electron/update-all-run.mjs:224`, `:360-362`;
  `electron/update-when-quiet.mjs:106-111`; commit `5cb1bf1b0d`.

### Notes from v0.1.198 for proposals that exist

- **P1599 (one rule for a serve on a port other than 443).** The reference
  fixed the problem in `e504dafb80`. `serve --tailscale` now sets
  `OMB_TAILNET_NAME` and `OMB_TAILNET_SERVED` when its serve lands on 8443
  or 10000 (`server/cli.ts:751`), and the server then listens on the
  tailnet interface too (`server/tailnet-listener.ts:55`, `:75`). So the
  saved `http://<name>:8799` addresses of a headless server answer again.
  The desktop and the CLI still make the same choice in two places
  (`electron/tailnet-share.mjs:196-197` and `server/cli.ts:751`). What
  stays of P1599 is only "one function for both", a judgment call with no
  release problem. The author can drop it and follow the reference.
- **P836 (the scope of a server with no desktop).** Two new facts. The
  owner of a self-hosted server now reacts as one person ("user") on every
  device, and the chat names the lines of other people as soon as a guest
  or a device paired to chat only has signed in
  (`server/workspace-people.ts:14-16`, `:31-44`;
  `server/sessions.ts:464-467`). A headless server is a `"server"` place of
  the bot link: it runs the work of the person's computer at the bot's
  own level, and confines the work of another server or a Cloud
  (`server/bot-link/far-side.ts:141-147`; `server/index.ts:1403`).
- **P99 (in [`security-model.md`](security-model.md)).** The switch of the
  bot link on a headless server can now let a far place run work at the
  bot's own level, when a loopback caller links it as `kind: "computer"`.
  See P1636 in [`remote-bots.md`](remote-bots.md).

## New facts at `68e42e6e61` (v0.1.198), batch 23, for proposals that exist

The source is the section "Changes up to `68e42e6e61` (v0.1.198), batch
23" of
[`../research/features/headless-server.md`](../research/features/headless-server.md).
Each line of the reference here is at `68e42e6e61`. This update adds no
proposal.

- **P1259 (each send gives back the server time).** A one-to-one send
  that waits in the queue also returns `at`
  (`server/direct-send.ts:29-31`; set at `server/index.ts:7061`,
  `:7123`, `:7147`, `:7218`). The room lines moved to
  `server/routes/channels.ts:528`, `:570`. `send` still reads an optional
  `at` (`server/headless/commands.ts:146`, `:151`). The proposal stands
  for the same reason as at `26a102f16`.
- **P836 (the scope of a server with no desktop).** Three facts:
  1. The npm package lists the two engine SDKs only since v0.1.197
     (`scripts/build-npm-package.mjs:58-64`). From v0.1.194 to v0.1.196 a
     server installed from npm could not start those engines (message of
     `bd02156557`). If P836 takes a server into the plan, P1605 of
     [`engines-and-accounts.md`](engines-and-accounts.md) (a release test
     that installs the published package) covers it. This file adds no
     copy of P1605.
  2. A desktop cannot open a bot of an own server in place. The places
     proxy accepts only the Cloud key (`server/places/place-proxy.ts:28-30`,
     `:459`).
  3. Every loopback caller of a self-hosted server is one owner of a side
     conversation (`server/side-conversations.ts:34-36`). This is one
     more case of the loopback trust in the main finding above.

## New proposals from the update to `741b0e8684` (after v0.1.198)

The source is the section "Changes up to `741b0e8684` (after v0.1.198)"
of
[`../research/features/headless-server.md`](../research/features/headless-server.md).
Each line of the reference here is at `741b0e8684`.

- **P1674 (step 7, with P837). A hangup means "stop" under a terminal and
  "reload" under a service manager.**
  - Kind: better than the reference.
  - **Problem in the reference:** since `4632e41b01`, SIGHUP reloads
    `config.json` in every place off Windows: the server, `serve` and the
    container launcher each listen for it (`server/config-reload.ts:202`,
    `server/cli.ts:805`, `server/server-launcher.ts:50`). A hangup of a
    terminal sends the same signal. So the default action of the system no
    longer ends `serve` and its server when its terminal closes. This is
    an inference, not run. The release theme is "State lost at a restart
    or a crash" (a server that runs on with no terminal and no owner, or
    ends with no stop job). For Windows, which has no reload signal, the
    theme is "Process control on Windows". Also a SIGHUP before the server
    adds its listener (`server/index.ts:12182`) ends the process with no
    stop job, and Windows has no reload signal (`:190`).
  - What:
    1. `bot-cli` checks at start whether standard input is a terminal.
       With a terminal, SIGHUP starts the graceful stop of P837. Under a
       service manager (no terminal), SIGHUP asks for a reload.
    2. The listener is installed before any other start step, so no
       signal meets the default action.
    3. A second way to reload that works on each system: a local command
       (`bot reload`) over the same channel as the other commands of the
       CLI. It works on Windows.
    4. A test sends SIGHUP to a server with and without a terminal and
       expects a stop or a reload.
  - Changes: P837 item 1 says "stop on SIGHUP" for every case. P1674
    keeps that for a terminal only.

- **P1675 (later, only if a phone relay comes, with P1539). The relay
  guide names only checks that exist, and a test proves it.**
  - Kind: a judgment call. No release problem matches: the guide is new
    and not in a release note.
  - **Problem in the reference:** the cutover guide of `db4cb9d9ba`
    (`relay/rust/README.md`) tells the operator to check `/readyz` and four
    metrics with the prefix `omb_relay_`. Neither relay has that route or
    those names (`relay/rust/src/server.rs:693`, `:725-760`,
    `relay/rust/src/metrics.rs:304-314`, `relay/src/server.ts:83-89`). The
    guide also names an image under the account of one person, with a
    moving tag and no digest. A canary check that follows it fails or
    checks nothing.
  - What: each route and metric that a guide names is a constant in the
    relay crate. A test reads the guide and fails on a name that is not
    one of the constants. The guide names an image by digest, under the
    account of the project.

## New facts at `741b0e8684` (after v0.1.198) for proposals that exist

- **P837 (stop on every signal).** The reference no longer has "no
  handler for SIGHUP". Since `4632e41b01`, off Windows, SIGHUP reloads
  `config.json` and does not stop the server
  (`server/config-reload.ts:182-204`, `server/index.ts:12182`). The
  systemd unit sends it on `systemctl reload`
  (`server/service-unit.ts:52`). The problem text of P837 is still right
  for SIGQUIT, for a SIGHUP that comes before the listener, and for
  Windows (no handler for SIGBREAK or the console close,
  `server/index.ts:15149`). The meaning of SIGHUP is now a design choice:
  see P1674.
- **P1541 (limits on plain HTTP).** `c726416471` adds the 5 s limit for
  the whole request head to the Rust relay
  (`relay/rust/src/server.rs:33`, `:564`). The problem text of P1541 is
  now right only for the idle limit between keep-alive requests and the
  count of plain connections. Those were not checked at `741b0e8684`.
- **P1542 (a panic ends one session).** The new code adds more
  `.lock().unwrap()` calls on a standard mutex
  (`relay/rust/src/server.rs:752`, `relay/rust/src/splice.rs:804`).
  `panic = "abort"` is unchanged (`relay/rust/Cargo.toml`).
- **P1539 (adapt the Rust relay).** Two more behaviours to port with the
  wire: the relay lingers after its close frame so that a peer that still
  sends gets the code, and it sends the frames in a queue before the close
  frame (`relay/rust/src/server.rs:195-224`,
  `relay/rust/src/splice.rs:800-811`). The new black-box tests of
  `relay/test/blackbox.test.ts` cover both. The direct crates and their
  licences are in the research section, item 4. Seven are not verified.

## New facts at `551b3a887f` (v0.1.199 and after) for proposals that exist

The source is the section "Changes up to `551b3a887f` (v0.1.199 and
after)" of
[`../research/features/headless-server.md`](../research/features/headless-server.md).
Each line of the reference here is at `551b3a887f`. No file of the CLI
client, `serve`, the service files or the relay changes in the range, so
the proposals above keep their problem texts. This update adds no
proposal.

- **P840 (a saved sign-in goes only to a server that proves the same
  identity).** The MCP client of the reference now has a third rule for
  where a token goes. With a token and no address, it reads the port from
  `listen-url.json` in the person's data folder, then asks `/api/health`
  with no token, and sends the token only when the answer gives the app
  name of the reference (`server/listen-url.ts:19-33`,
  `scripts/mcp-base-url.ts:86-96`, `:122-135`). It fails closed when the
  record is missing or another program answers (`:119-120`). It does not
  compare the environment id, as the CLI client does. So the reference
  now has three rules for one question. P840 item 1 ("one rule for both
  paths") covers the MCP client too: the rule compares the environment
  id, and each client calls it.
- **P843 (a team file cannot grant what the window asks to confirm).**
  `team apply` now checks the model and the effort of each bot before it
  writes any bot, and lists every refusal in one error
  (`server/headless/team-apply.ts:181-196`, `8ca8c84cb8`). The plan pass
  runs the same check (`:368`). A failure during the real apply still
  stops part way (`:380-382`). The three grants of P843 did not change.
- **P837 (stop on every signal).** The signal line moved to
  `server/index.ts:14914`. The SIGHUP listener is at `:12181`. The
  problem text holds.
- **P839 (a safe service file).** `Restart=always` is now at
  `server/service-unit.ts:53`, after the `ExecReload` line (`:52`).
- **P1641 (the restart hold counts all work).** The count of work of the
  hold is at `server/index.ts:671`. The power check that counts hand-offs
  and live calls is at `:14775-14776`. `beginTurn` is at `:7433`, and the
  send refusal at `:7075`, `:7092-7093`. The gaps of P1641 hold:
  `server/restart-hold.ts` has no diff in the range.

### Lines that moved

From `741b0e8684` to `551b3a887f`:

- `server/index.ts:12182` (P1674, P837) is now `:12181`.
- `server/index.ts:15149` (P837 at `741b0e8684`) is now `:14914`.
- `server/index.ts:673`, `:7435`, `:15010-15011` (P1641, at
  `68e42e6e61`) are now `:671`, `:7433`, `:14775-14776`.
- `server/index.ts:7061`, `:7123`, `:7147` (P1259, at `68e42e6e61`) are
  now `:7059`, `:7121`, `:7145`.
- `server/service-unit.ts:52-53` (the list of proposed changes, the item
  for P668, at `238f2c67e`) is now `:53-54`: `Restart=always` and
  `RestartSec=3`. `:52` is the `ExecReload` line.

The other cites of `server/index.ts` in this file (at `238f2c67e` and
`eb9059671`) are not mapped to `551b3a887f`.

## New proposals and facts from the update to `3597bf62b6` (v0.1.200 and v0.1.201)

The source is the section "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)" of
[`../research/features/headless-server.md`](../research/features/headless-server.md).
Each line of the reference here is at `3597bf62b6`. The new
proposal: P1866.

- **P1866 (later, with P839 and P836). One table of exit codes, and each
  launcher and service file made from it.**
  - Kind: better than the reference.
  - **Problem in the reference:** `fc7eb31a5b` adds two exit codes for a
    start that cannot load the thread rows: 74 "start again" and 78 "a
    person must choose" (`server/registry-stop.ts:18-21`). Only some
    launchers know them:
    - The systemd unit of `service install` does not restart 78
      (`server/service-unit.ts:55`), and the Podman unit of the install
      script does the same (`deploy/podman/install.sh:504-507`).
    - The launchd file has `KeepAlive` true with no exit rule
      (`server/service-unit.ts:100-101`), so launchd starts a server that
      stopped with 78 again.
    - The Compose files restart with `unless-stopped`
      (`deploy/docker-compose.yml:25`, `deploy/podman/compose.yaml:16`),
      so they start it again too.
    - The launcher of `serve` restarts only on 75 and the crash codes, and
      ends on 74 (`server/restart.ts:20-23`, `:32`). Its comment says
      "One rule for every launcher" (`:20`).
    So a stop that needs a person loops on macOS and in Compose, and a
    stop that only needs a new start ends `serve`. This is from reading
    the code, not run. The release problem: "State lost at a restart or
    a crash" (v0.1.74, v0.1.165).
  - What:
    1. `bot-cli` has one enum of exit codes with a meaning for each: done,
       restart now, start again later, needs a person, crash.
    2. The launcher of `serve`, the systemd unit and the launchd file are
       made from that enum. For launchd, `KeepAlive` is a dictionary with
       `SuccessfulExit` false, and the code "needs a person" is an exit
       that counts as done; a test reads the file text.
    3. The docs of a container install say which exit codes must not
       restart, from the same enum.
  - Why: a new exit code then changes every launcher in one pull request.

### New facts for proposals that exist

- **P839 (a safe service file):** the unit now has
  `RestartPreventExitStatus=78` (`server/service-unit.ts:55`), after
  `Restart=always` (`:53`), and `RestartSec=3` moved to `:56`. The
  owner default of loopback trust is now `server/request-auth.ts:135`.
  The other problems of P839 hold: `server/service-cli.ts` has no diff
  in the range.
- **P841 (every wait of the CLI has a limit):** the first list of bots
  now gives the cursor of the event stream (`server/routes/threads.ts:132-134`,
  `server/index.ts:11906`, `a884cb77c3`). A page opens the stream with
  it and reads a new snapshot on `resumed: false`
  (`server/index.ts:14353-14356`). The CLI `events` does not use it
  (`server/headless/` changes only `args.ts` and `main.ts`). Our client:
  the first read and the stream use the same cursor, and `resumed:
  false` makes the CLI print a warning and read the list again.
- **P1641 (the restart hold counts all work):** the background jobs of
  the job slots are not in the count of work of the hold
  (`server/index.ts:676`; `server/job-slots.ts:94-98`). A title or a
  memory job that a restart stops now stops before it starts, if its
  signal was aborted while it waited (`server/job-slots.ts:75`). Whether
  a restart aborts these signals was not read.
- **The CLI `doctor`:** `doctor --data --recover CHOICE` is new
  (`server/headless/args.ts:101`, `server/headless/main.ts:31-39`). It
  applies one recovery choice of the thread rows. It is for
  [`store-and-data-format.md`](store-and-data-format.md), not a
  proposal of this file.

### Lines that moved

From `551b3a887f` to `3597bf62b6`:

- `server/index.ts:14914` (P837) is now `:14887`. `:12181` (P1674, P837)
  is now `:12162`.
- `server/index.ts:671`, `:7433`, `:14775-14776` (P1641) are now `:676`,
  `:7423`, `:14748-14749`.
- `server/service-unit.ts:54` (`RestartSec=3`) is now `:56`.
- `server/request-auth.ts:119` (P839, at `238f2c67e`) is now `:135`.
- `server/index.ts:7075`, `:7092-7093` (P1641, the send refusal) are now
  `:7065`, `:7082-7083`.
- `server/index.ts:7059`, `:7121`, `:7145` (P1259) are now `:7049`,
  `:7111`, `:7135`.
