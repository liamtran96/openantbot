# Plan: The composition root

The proposals from the research file
[`../research/features/composition-root.md`](../research/features/composition-root.md)
(batch 4, reference commit `ed8cb7278`; updated on 2026-12-02 with the
commits from `fa1a92378` to `54a74441f`, the tag v0.1.190, and on
2026-12-03 with the commits from `54a74441f` to `b73c43d5e`, the tag
v0.1.192; updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195,
with the commits from `eb9059671` only. The commits from `b73c43d5e` to
`eb9059671` are not read for this file. The commits from
`ed8cb7278` to `fa1a92378` are not read). Checked on 2026-12-06 at
commit `68e42e6e61`, the tag v0.1.198, for the notes of batches 20 to 22
(batch 23): see "New facts at `68e42e6e61` (v0.1.198), batch 23". Updated on 2026-12-07 to commit
`741b0e8684` (after v0.1.198), batch 24: see "New proposals from the update
to `741b0e8684` (after v0.1.198)" (P1676 and a new fact for P87). Updated on
2026-12-08 to commit `551b3a887f` (after the tag v0.1.199), batch 25: see
"New proposals from the update to `551b3a887f` (v0.1.199 and after)" (P1744
and new facts for P26, P87 and P89). Updated on 2026-12-12 to commit
`3597bf62b6` (the release v0.1.201; v0.1.200 is in the range), batch 26:
see "New proposals and facts from the update to `3597bf62b6` (v0.1.200
and v0.1.201)" (P1857, P1858 and new facts for P26, P87, P89 and P1744).
The steps, the pull requests
and the order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file.

- **Steps:** 4, 6, 7, 15, later.
- **State:** all open. P26 (in [`README.md`](README.md)) is still the open
  choice that blocks PR 7.3.
- **The main finding:** the reference has two roots in practice. The
  Electron main process builds the desktop parts, and `server/index.ts`
  (15,276 lines) builds the server parts. No host module or route module
  imports `server/index.ts`. Start-up and shutdown are still in that file.

## Proposals

- **P86 (step 6). Take the data-folder lock first.** `DataDir` takes a lock
  before it reads any file. A second open gets a typed refusal. Use a lock
  that the operating system holds, for example `std::fs::File::lock`.
  Check that toolchain 1.94.1 (D5) has it on each platform.
  - Kind: follows the order of the reference. The lock type is better than
    the reference: it needs no process id and no reaper.
  - **Problem in the reference:** The lease decides by process id. On
    Windows a reused id reads as the owner unless `wmic` or a slow
    PowerShell call finds its start time. Without that time the lease can
    never be recovered (`electron/data-dir-lease.mjs:145-152`, `:410-426`).
    The release problem: "Process control on Windows" (v0.1.83, v0.1.138).
  - Why: `bot-cli` and `bot-desktop` can open one folder. The process-id
    checks of the reference failed on Windows in v0.1.83 and v0.1.138.
  - Source: `server/index.ts:655-658`, `electron/data-dir-lease.mjs:391-474`,
    `:659-713`.
  - Changes: PR 6.1, and a decision for the lock.
- **P87 (step 7). One shutdown with an order and one time limit.** Install
  the stop handler before the build. Stop the turns and the engines, then
  flush the bus and the stores. Log each step that fails. Close each
  listener and task.
  - Kind: better than the reference.
  - **Problem in the reference:** The stop handler is set in the last lines,
    so a stop during the start runs no cleanup. All cleanup jobs run at the
    same time, so the bus flush runs while the engines stop, and a job that
    fails is not logged (`server/index.ts:15177-15252`;
    `server/graceful-shutdown.ts:29-35`). The release problem: "State lost
    at a restart or a crash" (v0.1.74, v0.1.165).
  - Why: the reference installs the handler in its last line. It runs all
    cleanup jobs at the same time and logs no failure. It never closes its
    main HTTP server.
  - Source: `server/index.ts:15227-15276`, `server/graceful-shutdown.ts:10`,
    `:29-35`.
  - Changes: PR 7.3, or a new PR of step 7.
- **P88 (step 4). Time limits in the registry.** A limit on the build and
  on the stop of an entry. A failed or timed-out read counts as "down" for
  a fixed time. At the limit, stop the probe, not only the wait.
  - Kind: better than the reference.
  - **Problem in the reference:** The start waits for the `create()` of each
    engine with no time limit, so one stuck engine stops the whole start
    (`server/harness/registry.ts:209-216`, `:254`; `server/index.ts:1394`).
    `dispose()` has no limit too, and the 60 s status limit stops only the
    wait, not the read (`server/harness/registry.ts:105-114`, `:750-760`).
    The release problem: "One slow or stuck part blocks all the others"
    (v0.1.114, v0.1.177).
  - Why: the reference has no limit on `load()`, `createEntry()` or
    `dispose()`, and its 60 s limit stops only the wait. Its hold-down rule
    is in the container probe, not in the registry.
  - Source: `server/harness/registry.ts:71-87`, `:153-198`, `:456-474`,
    `:587-594`, `server/container-runtime-probe.ts:3-6`, `:28-29`.
  - Changes: step 4. Related: P6, P62.
- **P89 (step 7). Build all parts before the first command.** The root gives
  the state to the Tauri builder only when each part exists.
  - Kind: better than the reference, which holds work back with flags such
    as `followupsReady` and late getters.
  - **Problem in the reference:** Parts get late values through getters.
    `routines` is `null` until far into the start, so an early call finds no
    routines (`server/index.ts:5539`, `:8645`). The queued sends wait for a
    flag that is set by hand at the end of the start (`:2788`, `:7015`,
    `:15123`). The release problem: none; this is a judgment call.
  - Source: `server/index.ts:5546`, `:7041`, `:8671`, `:15147`.
  - Changes: PR 7.3.
- **P90 (step 7). Catch a panic on each turn task.** Each turn runs in its
  own `tokio` task. A `JoinError` ends the turn with `turn.completed` and
  `failed` (D20). Add this cost of one process to D10.
  - Kind: better than the reference for our design.
  - Why: with D10, a panic that is not caught closes the window. The
    reference keeps the window alive because a supervisor starts its
    server again.
  - Source: `server/crash-guard.ts:12-14`, `:63-70`, `server/index.ts:15276`,
    `electron/server-supervisor.mjs:70-83`.
  - Changes: PR 7.2.
- **P91 (steps 6 and 7). Settings as a value that the root replaces.** The
  root holds `Arc<Settings>`. A save makes a new value. A reader gets a
  whole old value or a whole new value.
  - Kind: better than the reference, which changes one object in place.
  - **Problem in the reference:** Each save changes the one shared settings
    object in place. A turn that reads the settings at two times can get a
    mix of old and new values (`server/index.ts:772`, `:5101`, `:12025`).
    The release problem: none; this is a judgment call.
  - Source: `server/index.ts:771`, `:5108`.
  - Changes: PR 6.2, PR 7.6.
- **P92 (step 15). A routine waits only for its own engine.**
  - Kind: better than the reference, where timed work waits for each engine
    read with no limit. A turn already waits only for its own engine.
  - **Problem in the reference:** Routines and waits start only after the
    start-up read of each engine ends. One slow engine holds back each
    routine, also a routine on another engine
    (`server/index.ts:15128-15133`; `server/harness/registry.ts:386`). The
    release problem: "One slow or stuck part blocks all the others"
    (v0.1.114, v0.1.126).
  - Source: `server/index.ts:7683-7686`, `:15152-15157`.
- **P93 (step 7 or later). Allow one copy of the desktop app.** A second
  start focuses the first window and exits. Check the license of the Tauri
  single-instance plugin first.
  - Kind: follows the reference.
  - Source: `electron/main.mjs:186-189`, `:250-263`.
- **P94 (later). Updater rules.**
  1. At most 3 quiet tries for each version.
  2. Release the single-instance lock before the quit.
  3. After a quiet install, keep the window hidden only for 5 minutes.
  4. Wait for the core to stop before the new version opens the folder.
  - Kind: follows the reference, and closes its gap of the 9.5 s stop.
  - Source: `electron/update-when-quiet.mjs:13-16`, `:78-92`,
    `electron/main.mjs:191-193`, `:293`, `:342-358`.

## New facts for P26

- The command line of the reference builds a second registry of its own
  (`server/cli-setup.ts:29`). Two ratchet tests only slow the growth of the
  one server root (`scripts/testing/file-size-ratchet.test.ts:15-19`).
- The module rules give four notes for our root:
  1. A module takes the narrow trait that it needs.
  2. A module returns typed errors, not an HTTP status.
  3. A module builds only itself.
  4. The model file that `server/routes/README.md:8` names does not have the
     model shape.
- The decision of P26 names each root and the order of start-up. The
  order is the lock, the settings, the registry, the bus, the store, the
  runtime, then the commands. Shutdown is the reverse (P87). D4, D7 and the
  rule of `AGENTS.md` then change to match.

## New proposals from the update to `54a74441f` (v0.1.190)

The source is the section "Changes up to `54a74441f` (v0.1.190)" of
[`../research/features/composition-root.md`](../research/features/composition-root.md).
It covers the commits from `fa1a92378` to `54a74441f`. Each line of the
reference here is at `54a74441f`. The main session gives the P-numbers.

- **P1227 (step 9, with P86). The identity of a process is a number, never
  formatted text.** When the core records an engine process for the sweep
  after a crash, it stores the process id and a start time as a number: the
  start ticks on Linux, the creation time on Windows, and a start time
  that the system gives as a number on macOS (not verified which call).
  The sweep compares numbers. A test records a
  process on each day 1 to 31 of a month, with a fake clock, and checks
  that the sweep finds it.
  - Kind: better than the reference.
  - **Problem in the reference:** on macOS the engine records stored the
    start time as the text of `ps`, and `ps` puts two spaces before a day of
    one digit ("Dec  1"). The listing dropped one space, so on days 1 to 9
    of each month a recorded engine never matched, and the sweep after an
    unclean stop left those engines running. v0.1.190 now compares the
    words of the two texts (`server/engine-records.ts:104-108`,
    `81c25e30c`). On Linux the reference already stores a number, the
    start tick (`:104`), and the records are off on Windows (`:149`). The
    release problems: "State lost at a restart or a crash" (v0.1.74
    "recover the embedded server after a crash", v0.1.165 "a crash restarts
    cleanly"), because the sweep after a crash missed engines, and "Memory
    and the number of processes", because those engines kept running. The
    fix came in v0.1.190.
  - Why: a number has one form. A text that the operating system formats
    can change with the locale, the date or the version of the tool.
  - Source: `server/engine-records.ts:104-111`, `:148-162`, `:263-275`.
  - Changes: step 9, where the core starts engine processes. The data
    folder lock of P86 uses no process id, so it does not need this.

## New facts at `54a74441f` for proposals that exist

- **P26:** `server/index.ts` is 15,157 lines at `54a74441f` (15,200 at
  `fa1a92378`). The cap of the ratchet is the same number
  (`scripts/testing/file-size-ratchet.test.ts:19`). Three commits of the
  range keep the file under its cap only by folding lines (`d0f3174be`,
  `02df6d441`, `e5b5b101f`), so they make long lines that are hard to
  review. Two commits move code out (`97b8a29b3` to
  `server/room-activities.ts`, `f8bc11d08` to
  `server/claude-endpoints.ts:74-82`). A cap on lines does not stop logic
  in the root. This is a reason for a root with no logic (option of P26),
  not for a line ratchet of our own.
- **P26:** the route contract of the reference moved to a leaf file,
  `server/routes/pass.ts:7-30` (`19f7c6d43`). A cycle of ES module imports
  between the routes and `server/routes/table.ts` became a problem when
  the bundler started to split code (`pass.ts:1-2`). In Rust the order of
  module load does not exist, so this problem does not come to our root.
  Tauri commands (D10) need no route table.
- **P87:** the order of shutdown did not change in the range. The anchors
  of `server/index.ts` moved (`createGracefulShutdown(` at `:15081`,
  `bus.flushWithin(1_000)` at `:15146`, the signal handlers at `:15156`).
  The research file has the table.
- **P92:** a routine now uses one rule for its computer, for the start
  check and for the keep-awake check (`runCloudComputerOwner`,
  `server/routine-computer.ts:31-45`, `server/index.ts:5605-5607`,
  `a74d3921b`). Before v0.1.190 the two checks did not agree. Our routine
  step can call one function for each decision from each place.
- **The desktop start (P90, D10):** the desktop of the reference posts the
  grant of this computer to its server child again when the child reports
  ready (`electron/main.mjs:1181`, `845a68d28`), because the first post at
  `spawn` can be lost. The token got the same fix before `fa1a92378`. With
  D10 our core runs in the process of the window, so there is no port and
  no such race.

## New facts at `b73c43d5e` (v0.1.192) for proposals that exist

The source is the section "Changes up to `b73c43d5e` (v0.1.192)" of
[`../research/features/composition-root.md`](../research/features/composition-root.md).
Each line of the reference here is at `b73c43d5e` (2026-12-02, the tag
v0.1.192). This update has no new proposal for this file.

- **P89 (build all parts before the first command):** a new case in the
  reference supports P89. A receiver of the private port that started when
  its module loaded took the start-time messages. The main receiver started
  after two top-level awaits (`server/index.ts:724`, `:1397`), so it lost
  the owner token, and the server refused the app's own window. Commit
  `0e546223d` fixes this with one dispatcher that keeps each message until
  the server listens (`server/parent-port.ts:28-69`,
  `server/index.ts:15019`). P89 gives our root the same rule from the
  start: no input reaches a part before the root has built all parts.
- **The desktop start (P90, D10):** the server side of the race of the
  private port is now fixed too (`server/parent-port.ts`). With D10 our
  core runs in the process of the window, so there is no port and no such
  race. The conclusion stays.
- **P87:** the order of shutdown did not change. The anchors moved:
  `createGracefulShutdown(` is at `:15077`, `bus.flushWithin(1_000)` at
  `:15142` and the signal handlers at `:15152`.
- **The size of `server/index.ts`:** 15,153 lines at `b73c43d5e`.

## New proposals from the update to `26a102f16` (v0.1.195)

The source is the section "Changes up to `26a102f16` (v0.1.195)" of
[`../research/features/composition-root.md`](../research/features/composition-root.md).
Each line of the reference here is at `26a102f16`. The new proposals are P1537 and P1538.

- **P1537 (step 4). A saved engine that this version does not have stays as an
  unavailable instance with a reason.** The registry keeps the entry of the
  settings as it is. It lists the instance as unavailable, with a reason
  from a table of retired driver ids in `bot-engine`, and with the generic
  reason for an id that it never knew. It never deletes the entry. A test
  loads settings with a retired id and an unknown id.
  - Kind: follows the reference.
  - Source: `server/harness/registry.ts:140-143`, `:244-251`.
  - Why: v0.1.194 removed two engines, and the release note says that "your
    old conversations stay readable". Section 6 of `changelog.md` shows that
    engines are replaced often ("One engine driver": replaced in v0.1.14 and
    v0.1.51). The table is data keyed by an id, not engine behaviour, so the
    rule of `AGENTS.md` on capability flags still holds.
- **P1538 (with P26, judgment call). A feature module never imports a route
  module.** Shared logic, such as the read of a job and its long poll, goes
  into a module of `bot-core` that both the command layer and the feature
  use.
  - Kind: better than the reference.
  - **Problem in the reference:** `server/host/grok-handoff.ts:20` imports
    `createJobReader` and `holdJob` from `server/routes/jobs.ts`. The two
    functions were added, removed and added again in this range
    (`463f7fe1fe`, `32c9432277`, `3a1718652b`), and each time the host module
    had to follow the route file. The module rules forbid only an import of
    `server/index.ts` (`server/host/README.md:11`). No release problem names
    this, so it is a judgment call. The nearest theme is "A feature added,
    then removed or reversed".
  - Why: with Tauri commands (D10) we have no route layer, so the rule costs
    nothing. It keeps the command layer a thin edge.

## New facts at `26a102f16` (v0.1.195) for proposals that exist

- **P26:** `server/index.ts` is 15,151 lines, and the cap of the ratchet is
  the same number (`scripts/testing/file-size-ratchet.test.ts:19`).
  `b5d1968ae3` only puts two imports on one line to stay under it
  (`server/index.ts:234`). This is one more case for a root with no logic,
  not for a line ratchet of our own (the conclusion at `54a74441f` stays).
- **P26:** for one day the store chose its own back-end from an environment
  variable inside a field of `Store`, not from the root
  (`60b2dfbb04:server/registry-sqlite.ts:24-31`). It is gone at the tag
  (`server/store.ts:269`). Our root passes each back-end as a constructor
  argument.
- **P87:** the order of shutdown did not change. The anchors moved:
  `createGracefulShutdown(` is at `:15075`, `bus.flushWithin(1_000)` at
  `:15140` and the signal handlers at `:15150`.
- **P88:** the registry wraps each new engine in seven layers in one
  expression (`server/harness/registry.ts:260`). `680813cc4b` adds
  `withOwnSignIns`. The order of the layers is a fact of that one line, and
  no test of the order was found (not searched in the tests).

## New facts at `68e42e6e61` (v0.1.198), batch 23, for proposals that exist

The source is the section "Changes up to `68e42e6e61` (v0.1.198), batch
23" of
[`../research/features/composition-root.md`](../research/features/composition-root.md).
Each line of the reference here is at `68e42e6e61`. This update adds no
proposal.

- **P26: correction.** The fact above "It is gone at the tag
  (`server/store.ts:269`)" is wrong at `68e42e6e61`. The store chooses its
  registry itself again, from `OMB_THREAD_ROWS`, a remote flag and a
  release default (`server/store.ts:269`,
  `server/registry-dual.ts:248-255`, `server/thread-rows-switch.ts:17-25`).
  The root starts and stops that registry through a module variable
  (`server/index.ts:15017`, `:15133`; `server/registry-dual.ts:244`,
  `:258-266`, `:283-285`), and the health report reads the same variable
  (`server/cloud-health.ts:371-372`). This is one more case for our rule:
  the root passes each back-end as a constructor argument.
- **P26:** `server/index.ts` is 15,150 lines, and the cap of the ratchet is
  the same number (`scripts/testing/file-size-ratchet.test.ts:19`).
- **P87:** the order of shutdown did not change. The anchors moved:
  `createGracefulShutdown({` is at `:15074`, `closeThreadRows()` is new at
  `:15133`, `bus.flushWithin(1_000)` is at `:15139` and the signal
  handlers are at `:15149`.
- **P88:** the registry now wraps each new engine in eight layers.
  `5cb1bf1b0d` adds `withEngineGate` (`server/harness/registry.ts:261`).
- **P89 (build all parts before the first command):** the reference now
  gives a part a hook for "after listen" as an argument:
  `doctorAtStart(..., { listening: whenListening })`
  (`server/index.ts:672`, `server/perf/launch-probe.ts:31-34`). The work
  waits for the listener, not for a flag that the start sets by hand.
- **P1537 (a saved engine that this version does not have):** the source
  moved to `server/harness/registry.ts:142-144`, `:249`, `:252`.
  `9364a21d41` (v0.1.196) brought `grokAgent` back, so the table now holds
  only `cursorAgent`. The test of P1537 also loads settings with an id
  that left and came back, and expects a live instance.

## New proposals from the update to `741b0e8684` (after v0.1.198)

The source is the section "Changes up to `741b0e8684` (after v0.1.198)"
of
[`../research/features/composition-root.md`](../research/features/composition-root.md).
Each line of the reference here is at `741b0e8684`.

- **P1676 (step 7, if an HTTP server comes; P836). Decode a path one time,
  in the router, and check access on the decoded parts.**
  - Kind: better than the reference.
  - **Problem in the reference:** each route decodes its own path segment.
    Three routes and the trace route did it with no guard, so a bad escape
    threw into the last catch, which answers 500 with the raw error message
    (`server/index.ts:14927-14933`; fixed one route at a time in
    `235ac17c1a` and `bbec754195`). The access check reads the path with
    its escapes, while the Skill Burger route decodes it and then branches
    on the decoded text. So `<name>%2Fruns` passed as a client call
    (`258bb4dfda`, `server/request-auth.ts:339-341`,
    `server/skill-burger/routes.ts:204-206`). The fix changed the allow
    rows only. The release theme is "A secret or an access right in the
    wrong place".
  - What:
    1. The router splits the path at `/`, then decodes each part one time.
       A part that does not decode, or that holds `/` after the decode, gets
       a typed 404 before any route runs.
    2. The access rules and the routes both match the list of decoded
       parts. No route calls a decode function.
    3. The last catch answers a fixed text and a code. It logs the error
       with redaction. It never echoes an error message to the caller.
    4. Tests: a bad escape and an encoded `/` in each kind of path give
       404 and never reach a handler.

## New facts at `741b0e8684` (after v0.1.198) for proposals that exist

- **P87 (one shutdown):** the stop signals did not change
  (`server/index.ts:15149`). A third signal, SIGHUP, now reloads the
  settings and does not stop (`server/index.ts:12182`). See P1674 in
  [`headless-server.md`](headless-server.md).

## New proposals from the update to `551b3a887f` (v0.1.199 and after)

The source is the section "Changes up to `551b3a887f` (v0.1.199 and
after)" of
[`../research/features/composition-root.md`](../research/features/composition-root.md).
Each line of the reference here is at `551b3a887f`. The new
proposal: P1744.

- **P1744 (step 7, with P87). A pause of a store for maintenance is a
  different call from its final close. Only the stop of the root marks
  "clean stop".**
  - Kind: better than the reference.
  - **Problem in the reference:** the store of thread rows marks a clean
    stop in `close()` (`server/registry-dual.ts:168`,
    `server/registry-history.ts:228`). The root calls that close in the
    stop (`server/index.ts:14898`) and also in the maintenance flush of a
    backup, while the server keeps running (`:11873`). The start record
    that sets the mark back to "not clean" runs one time for each registry
    object (`server/registry-rows.ts:531-552`,
    `server/registry-dual.ts:74-76`). So after a backup, a crash of the
    same run is recorded as a clean stop at the next start
    (`server/registry-history.ts:163-170`). The record decides how the next
    start reads a "behind" compare (`:227`). This is an inference from
    the code; it was not run. The release problem: "State lost at a
    restart or a crash" (v0.1.74, v0.1.165).
  - What:
    1. A store in `bot-core` has two calls: `pause()` for maintenance
       (it lets go of the file and keeps the run state) and `close()` for
       the stop.
    2. Only the stop path of the root (P87) writes the clean-stop mark,
       after every store has closed, as the last write before the lock is
       released.
    3. The mark is a typed state of the run (`Running`, `Stopping`,
       `Stopped`) in one place. No store writes it.
    4. A test: pause for a backup, then end the run with no stop. The next
       start reads "not clean".
  - Why: the mark is a fact about the whole process. Only the root knows
    that the process stops.

## New facts at `551b3a887f` (v0.1.199 and after) for proposals that exist

- **P26 (the root):** `server/index.ts` is 14,915 lines, 235 fewer than
  at `741b0e8684`, and the ratchet cap is the same number
  (`scripts/testing/file-size-ratchet.test.ts:19`). Most of the lines
  went because 23 routes moved to three route modules
  (`server/routes/routines.ts`, `server/routes/connectors.ts`,
  `server/routes/bot-soul-history.ts`, pushed at
  `server/index.ts:12342-12396`, `2501e7f04d`). One commit of the range
  still folded lines to stay under the cap: `a9229c37c4` put its import
  and its call on existing lines (`server/index.ts:516`, `:14782`), and
  its message says so. This is one more case for the older P26 fact: a
  cap on lines makes code fold, not leave. The route ratchet now allows 73 `path === "/` and 8
  `path.match(` (`scripts/testing/index-route-ratchet.test.ts:11-12`).
  The moved code runs at the same place relative to the sign-in check.
  The routines handler does work for each request before it matches a
  path (`server/routes/routines.ts:56-57`), and uses `as never` casts
  (`:71`, `:78`, `:110`). With Tauri commands (D10) each command has its
  own function, so a handler that reads every request does not exist.
- **P26:** the store still chooses its registry itself, and now from the
  state of the data folder first (`server/registry-dual.ts:285-293`,
  `server/thread-rows-switch.ts:29-32`). The root starts it after the
  listen and closes it in the stop and in a backup flush
  (`server/index.ts:14782`, `:14898`, `:11873`). P1744 is the case of the
  backup flush.
- **P87 (one shutdown):** the order did not change. The anchors are now
  `createGracefulShutdown({` at `server/index.ts:14839`,
  `closeThreadRows()` at `:14898`, `bus.flushWithin(1_000)` at `:14904`
  and the signal handlers at `:14914`. The SIGHUP install of the fact at
  `741b0e8684` (`server/index.ts:12182`) is now at `:12181`. The last
  catch that P1676 cites (`server/index.ts:14927-14933`) is now at
  `:14692-14698`. Two new parts end outside the stop
  jobs: the port record goes in a `process.once("exit")` hook
  (`server/listen-url.ts:32`), and the 60 s sweep of prepared
  conversations is an `unref` timer with no stop
  (`server/index.ts:12097`). In our root each such part is a task that
  the stop ends, in order.
- **P89 (build all parts before the first command):** the listen line
  now writes the port record before the launch hooks and the thread rows
  (`server/index.ts:14782`). The rows start 5 s later on a timer
  (`server/registry-dual.ts:303`, `:307`). Both are work that waits for
  the listener, as the doctor does at `:670`.

## New proposals and facts from the update to `3597bf62b6` (v0.1.200 and v0.1.201)

The source is the section "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)" of
[`../research/features/composition-root.md`](../research/features/composition-root.md)
and of
[`../research/features/headless-server.md`](../research/features/headless-server.md)
(item 1). Each line of the reference here is at `3597bf62b6`. The agent
new proposals are P1857 and P1858.

- **P1857 (step 4, with P88 and P505). A busy machine can make the wait
  for "down" longer, but it does not set the count back to 0.**
  - Kind: better than the reference.
  - **Problem in the reference:** a status check of an engine that does
    not finish is taken as "down" only after 3 such checks in a row on a
    calm machine (`server/harness/probe-hold.ts:16`,
    `server/harness/registry.ts:629`). Until then the engine keeps its
    last status (`:637-640`). `57feef2329` sets the count to 0 after each
    check that ran while the machine was pressed (`:610`, `:619`, `:628`),
    and adds low memory to "pressed": free memory under 320 MB or 10 % of
    the total (`server/machine-pressure.ts:65-66`,
    `server/engine-memory.ts:31`). This applies on Linux when the memory
    gate is on (`server/machine-pressure.ts:53`). So while the free memory
    stays low, an engine that never answers is never taken as down by
    the status check, and
    the window shows it as available. This is the status check only;
    whether a failed turn marks the engine down by another path was not
    read. This is from reading the code, not run. The test of the commit
    covers one pressed check between calm ones
    (`server/harness/registry-probe-hold.test.ts:183`), not a
    long time of pressure. An older test states "on a pressed machine it
    is never taken as broken" as the rule (`:143`); the new part is that
    low memory, which can last, now counts as pressed. The release problem: "One slow or stuck part
    blocks all the others" (v0.1.114, v0.1.177).
  - What:
    1. A check that does not finish on a busy machine does not count, but
       it does not set the count to 0 either.
    2. A limit of time stops the hold: after a fixed time with no answer
       (for example 5 minutes), the engine shows "not answering", even on
       a busy machine. The window says that the machine is busy.
    3. A test with a fake clock and a fake pressure that stays on checks
       that the engine leaves "available" at the limit.
  - Why: pressure is a reason to wait longer, not a reason to wait for
    ever.
- **P1858 (step 7, with P26). A test changes a time of the root through
  the typed config of the root, not by a rewrite of `index.ts`.**
  - Kind: better than the reference.
  - **Problem in the reference:** a loader hook replaces exact texts of
    `server/index.ts` for a test: `const SCREEN_POLL_MS = 6000;`
    (`server/index.ts:7272`) and a 6 s timer that must be there exactly
    two times (`:4990`, `:10245`). It throws when a count changes
    (`server/testing/group-local-vm-hooks.mjs:120-128`). The file is at
    its line cap (14,888 lines,
    `scripts/testing/file-size-ratchet.test.ts:19`), so commits fold
    lines, and a fold that touches one of these texts breaks the hook.
    The release problem: "Tests that fail by chance, and a red main
    branch" (v0.1.77, v0.1.99).
  - What: each time that the root uses is a field of one `RootTimings`
    struct with the product values as its default. `bot-cli` builds it
    and gives it to the parts. An end-to-end test gives short values
    through the test config of P1745 (in
    [`environments-and-flags.md`](environments-and-flags.md)). No test
    reads or changes the source of the root.
  - Why: a type cannot go out of step with the code, and the test checks
    the same root that a person runs.

### New facts for proposals that exist

- **P26 (the root):** `server/index.ts` is 14,888 lines, 27 fewer than
  at `551b3a887f`, and the cap of the ratchet is the same number
  (`scripts/testing/file-size-ratchet.test.ts:19`). The route ratchet
  still allows 73 and 8 (`scripts/testing/index-route-ratchet.test.ts:11-12`).
  The root gives one new late-bound value to a route module:
  `streamCursor` (`server/index.ts:11906`, `server/routes/threads.ts:83`).
- **P26:** two limits of background jobs are module values that read the
  environment when the module loads (`server/job-slots.ts:94-98`), and
  four modules import them. Our root gives the job queue its limits as
  constructor arguments.
- **P87 (one shutdown):** the order did not change. The anchors are now
  `createGracefulShutdown({` at `server/index.ts:14812`,
  `closeThreadRows()` at `:14871`, `markEngineRunClean()` at `:14873`,
  `bus.flushWithin(1_000)` at `:14877`, the signal handlers at `:14887`
  and the crash guard at `:14888`. The SIGHUP install is at `:12162`.
  The last catch that P1676 cites is at `:14665-14671`.
- **P89 (build all parts before the first command):** the listen line
  is at `server/index.ts:14755` and the doctor at `:675`.
- **P1744 (a pause of a store is not its close):** the backup flush
  calls `closeThreadRows()` at `server/index.ts:11853`, and the stop at
  `:14871`. The problem holds for the shadow registry: its `close()`
  still marks a clean stop (`server/registry-dual.ts:162-169`), and the
  backup path calls the same close. `fc7eb31a5b` adds a second registry
  for a flipped folder, and `closeThreadRows()` closes it too
  (`server/registry-dual.ts:330-334`). Its `close()` lets go of the
  database and writes no clean-stop mark
  (`server/registry-flipped.ts:590-603`). So the two registries of one
  store have two meanings of "close". This supports P1744: a pause and a
  final close are two calls.
