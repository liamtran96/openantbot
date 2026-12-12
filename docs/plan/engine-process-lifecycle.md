# Plan: The engine process lifecycle

The proposals from the research file
[`../research/features/engine-process-lifecycle.md`](../research/features/engine-process-lifecycle.md)
(batch 4, reference commit `ed8cb7278`; updated on 2026-12-02 for the range
`fa1a92378..54a74441f`, the tag v0.1.190, and on 2026-12-03 for the range
`b73c43d5e..eb9059671`, the tag v0.1.193). The steps, the pull requests and the
order are in [`README.md`](README.md).

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. This update
covers only `eb9059671..26a102f16`. The Claude driver of the reference now
asks its CLI to interrupt and kills the tree only after 10 s, and its
permission socket is gone. The sections "New proposals from the update to
`26a102f16` (v0.1.195)" and "New facts from the update to `26a102f16`
(v0.1.195)" list what this changes here. The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file.

Updated on 2026-12-07 to commit `741b0e8684` (the `main` of the reference
after v0.1.198), in batch 24. This update reads the whole range
`26a102f16..741b0e8684`, also v0.1.196 and v0.1.197, which batch 23 did
not check for this feature. The sections "New proposals from the update to
`741b0e8684`" and "New facts at `741b0e8684` for proposals that exist"
list what this changes here.

Updated on 2026-12-08 to commit `551b3a887f` (the `main` of the reference
after v0.1.199), in batch 25. This update reads only the owned commits of
the process group. The sections "New proposals from the update to
`551b3a887f`" and "New facts at `551b3a887f` for proposals that exist"
list what this changes here.

Updated on 2026-12-11 to commit `3597bf62b6` (the tag v0.1.201), in
batch 26. This update reads only the owned commits of the process group.
The sections "New proposals from the update to `3597bf62b6`" and "New
facts at `3597bf62b6` for proposals that exist" list what this changes
here.

- **Steps:** 3, 9, 10.
- **State:** P65 is partly decided (D28, 2026-12-12). P66 and P67 are
  deferred to step 9. The others are open.
- **The main finding:** the reference has four different stop sequences
  and no single rule for a stop that it cannot confirm. A stop of a process
  tree returns `true` or `false`, and `true` can mean "never started"
  (`server/procs.ts:604-670`).

## Proposals

- **P65 (step 3). A stop has a time limit, and the turn always ends with
  `turn.completed`.** When the stop is not confirmed, the outcome says so.
  - Kind: better than the reference.
  - **Problem in the reference:** When pi cannot confirm its stop, it sends
    an error and no `turn.completed`, so the turn does not end
    (`server/drivers/pi.ts:494`, `:507-510`). Codex retries the kill for
    about 60 s before it ends the turn (`server/drivers/codex.ts:682-685`,
    `server/drivers/codex-process.ts:80-87`). The Stop route waits for the
    driver with no time limit (`server/index.ts:2243`). The release problem:
    "A turn or a wait that does not end" (v0.1.110, v0.1.151).
  - Why: pi sends no `turn.completed`, Claude releases the turn with a
    warning, Codex retries for about 60 s, and the Stop route waits with no
    limit. D20 says that `turn.completed` is always the last event.
  - Source: `server/drivers/pi.ts:528-546`, `server/drivers/claude.ts:1645-1650`,
    `server/drivers/codex.ts:681-686`, `server/drivers/codex-process.ts:80-87`,
    `server/index.ts:2243`.
  - Changes: D22 (a sentence on the time limit), PR 3.3. Related: P35, P56.
  - **Partly decided on 2026-12-12 (D28): each stop ends with `turn.completed` within a time limit. Open: the wire form of "the stop was not confirmed" (a new outcome, or `failed` with an error). Decide it by step 9.**

- **P66 (steps 3 and 9). A tree stop returns an enum:** `Gone`,
  `NotConfirmed { survivors }`, `NeverStarted`.
  - Kind: better than the reference.
  - **Problem in the reference:** A tree stop returns `true` for a process
    that has no id (`server/procs.ts:617`). On Windows it also returns
    `true` when the root exited, so children that still run count as stopped
    (`server/procs.ts:678`, `:708-711`). The release problem: "Process
    control on Windows" (v0.1.140) and "Memory and the number of processes"
    (v0.1.165).
  - Why: the compiler makes each caller handle each case. The reference
    returns `true` for a process with no id, and on Windows `true` when the
    root exited while its children still run.
  - Source: `server/procs.ts:604-618`, `:609`, `:670`.
  - Changes: step 9. PR 3.3 uses it if P65 needs an outcome from `interrupt`.
  - **Deferred on 2026-12-12 to step 9. `interrupt` only asks (D28), so the result of a tree stop does not cross the trait.**

- **P67 (step 9). One stop sequence for all drivers:** the protocol
  interrupt, the end of input, SIGTERM, then SIGKILL. A driver gives only
  its protocol message and the time of each step.
  - Kind: better than the reference.
  - **Problem in the reference:** A stop is different on each engine. Claude
    gets SIGTERM at once with no protocol interrupt, so it has no time to
    end its turn cleanly (`server/drivers/claude.ts:805-806`, `:1749-1756`).
    Codex gets about 1.5 s and ACP gets 5 s before the kill
    (`server/drivers/codex.ts:646-666`,
    `server/drivers/acp/core.ts:1043-1051`). The release problem: none; this
    is a judgment call.
  - Why: less code, and the same stop on each engine. Codex waits 1.5 s and
    kills, Claude kills at once, ACP waits 5 s, and a helper uses 500 ms
    and 1,500 ms.
  - Source: `server/drivers/codex.ts:646-666`, `server/drivers/claude.ts:1776-1783`,
    `server/drivers/acp/core.ts:1042-1055`, `server/engine-stop.ts:11-15`.
  - Changes: a PR of step 9 before the first adapter. When it is decided,
    correct `../comparison.md:85`: only the callers of `stopEngineTree`
    close stdin first.
  - New fact at `54a74441f` (v0.1.190): the ACP core has a fifth ladder.
    A driver with `restartOnMcpChange` retires a leaving process with no
    end-of-input grace and 5 s after SIGTERM, and the next turn of the
    thread waits for it (`server/drivers/acp/core.ts:387-397`, `:421-423`,
    `:1058-1064`). Antigravity joined this path in `be32e53f6` because of
    an MCP bearer fix, not because of its stop. See P1215.
  - **Deferred on 2026-12-12 to step 9.**

- **P68 (step 9). A process group on Linux and macOS, a Job Object on
  Windows.**
  - Kind: follows the reference on Linux and macOS. Better on Windows.
  - **Problem in the reference:** On Windows, when `taskkill /T` fails, the
    stop kills only the root and reports success when the root exits. A
    child process that did not stop keeps running, and no test covers this
    failure (`server/procs.ts:696-711`,
    `server/kill-tree-windows.test.ts:27-73`). The release problem: "Process
    control on Windows" (v0.1.140) and "Memory and the number of processes"
    (v0.1.165).
  - Why: `taskkill /T` fails when one process cannot stop. The stop does
    not check the children after the root exits. There is no check for a
    reused process id. No test covers the failure of `taskkill`.
  - Source: `server/procs.ts:429-430`, `:670-705`,
    `server/kill-tree-windows.test.ts:26-73`.
  - Changes: step 9. Check the version and the license of `process-wrap`
    first. P41 also tests a root that exits before its children, and a
    failed stop.
- **P69 (step 9). A run tag and a restart sweep.** Each run makes a tag and
  a record file for each engine. At the next start, the program stops what
  a dead run left. It never finds a process by name.
  - Kind: follows the reference.
  - Why: an engine leads its own session, so nothing stops it when our
    process dies. With D10, a crash of the desktop leaves its engines
    running. On Windows, P68 makes the sweep unnecessary.
  - Source: `server/engine-records.ts:1-10`, `:126-163`, `:183-281`,
    `server/procs.ts:423-428`.
  - Changes: a PR of step 9, after the stop function.
  - New fact at `54a74441f` (v0.1.190): the sweep of the reference missed
    each recorded leader on macOS on days 1 to 9 of a month, because it
    compared two text forms of one start time ("Dec  1" and "Dec 1").
    Commit `81c25e30c` compares the words
    (`server/engine-records.ts:105-112`). See P1201. The cited lines
    `:126-163` and `:183-281` are `:124-162` and `:182-280` at
    `54a74441f`.
- **P70 (steps 9 and 11). A limit on engine processes.** Choose one:
  - a: an idle-engine cap, as the reference. One list of idle engines, a
    cap from the memory of the computer, the least recently used closes
    first. An engine with a turn never closes.
  - b: one gate that counts the memory and the processes of each new
    engine process (the proposal in section 7 of
    [`changelog.md`](../research/changelog.md)).
  - Kind: a follows the reference. b is better than the reference.
  - **Problem in the reference:** In the desktop app the turn gate is off
    (`server/process-room.ts:228`). The idle cap never closes an engine with
    a running turn (`server/drivers/session-idle.ts:127-130`). So across
    bots, no limit counts the memory or the processes of running engines.
    The release problem: "Memory and the number of processes" (v0.1.110,
    v0.1.165, v0.1.180).
  - Why: the desktop app of the reference uses only the threads of each bot
    and the idle cap. Its other gates are off there.
  - Source: `server/drivers/session-idle.ts:15`, `:113-141`,
    `server/process-room.ts:226-233`, `:65-175`.
  - Changes: step 9.
  - New fact at `54a74441f` (v0.1.190): one bot now runs room turns in
    several room threads at the same time, within its limit of threads for
    each bot (`roomTurnBlocked`, `server/index.ts:4150-4153`, commit
    `8c0b3a33d`). So one bot can hold more engine processes at the same
    time in the desktop app, where the turn gate is off. The problem of
    this proposal grows.
- **P71 (step 9, or the first step with steer). A test that a steer never
  kills the engine.** The process id is still alive, and no error event
  came.
  - Kind: follows the reference.
  - Source: `server/drivers/codex.test.ts:3729-3820` (`:3954-4045` at
    `54a74441f`),
    `docs/specs/steer-vs-queue.md:62-71`, `docs/specs/steer-sigterm-audit.md`.
  - Changes: the "done when" of the step that adds steer.
- **P72 (steps 9 and 10). Our side makes the id of each engine request.**
  The driver keeps the id of the engine only to send the answer. A request
  after the turn end gets a typed refusal at once and opens no card. At the
  turn end, the driver answers each waiting request. An unknown method gets
  `-32601`.
  - Kind: follows the Codex and ACP drivers. Better than the Claude broker.
  - **Problem in the reference:** In the Claude broker the engine side makes
    the id of each ask. A second ask with an id that is already waiting gets
    a deny that no person gave (`server/drivers/claude.ts:442`, `:458-466`).
    The release problem: "Busy" and races between bots (v0.1.76).
    Overtaken by v0.1.195: the broker is gone, and a repeated id now gets a
    new UUID, not a deny (`server/drivers/claude-asks.ts:52`, commit
    `963b643762`). What is left: the id still comes from the engine when it
    is valid and free. The proposal stays as our design, with no problem
    of the reference behind it.
  - Why: a repeated id from the engine cannot replace a waiting request. An
    engine that gets no answer waits.
  - Source: `server/drivers/codex.ts:671`, `:806`,
    `server/drivers/acp/core.ts:500-508`, `:524-531`, `:572-575`, `:619`,
    `server/drivers/claude.ts:475-497`, `:564-569`.
  - Changes: step 10, "done when": a request after the turn end shows no
    card. Related: P44, P45.
- **P73 (step 10). One time limit for each kind of request**, a permission
  and a question, in one place.
  - Kind: better than the reference.
  - **Problem in the reference:** In Claude and Codex a question has no time
    limit, so a question that nobody answers holds the turn with no end
    (`server/drivers/claude.ts:480`, `server/drivers/codex.ts:838`). Each
    driver sets its own 15-minute limit for a permission
    (`server/drivers/claude.ts:417`, `server/drivers/acp/core.ts:672-675`).
    The release problem: "A turn or a wait that does not end" (v0.1.124,
    v0.1.153) and "The approval model changed" (v0.1.126).
  - Why: a question with no limit is a wait that does not end. Claude and
    Codex give 15 minutes to a permission and no limit to a question. ACP
    gives 15 minutes to each.
  - Source: `server/drivers/claude.ts:448`, `:511`, `server/drivers/codex.ts:838`,
    `server/drivers/acp/core.ts:672-675`.
  - Changes: step 10. Related: P6, P118.

## New facts for proposals that exist

- **P61 and P63 stay.** The reference gives an engine all of `process.env`
  less a list, and its fake Claude engine reads many environment variables
  (`server/drivers/acp/core.ts:339-350`, `server/testing/fake-claude-cli.ts:2-102`).
- **P95** (the threat model) takes four items from this research:
  1. a request socket with mode 0600 that fails closed (Overtaken by
     v0.1.195: the reference has no request socket now. Its Claude asks go
     through callbacks inside the server process,
     `server/drivers/claude-asks.ts:117-160`, commit `963b643762`. The
     item stays for an engine that needs a socket),
  2. the MCP config as a 0600 file that the turn end deletes,
  3. the Windows command line limit of 30,000 characters,
  4. a sweep that never finds a process by name
  (`server/drivers/claude.ts:528-563`, `:842-849`, `server/procs.ts:37-57`).

## New proposals from the update to `54a74441f` (v0.1.190)

The research file has the changes in its section "Changes up to
`54a74441f` (v0.1.190)". Each line of the reference here is at
`54a74441f`, the tag v0.1.190 (2026-12-01). The lead gives these proposals
their P-numbers. The problem numbers count the rows of section 5 of
[`../research/changelog.md`](../research/changelog.md) from 1, in the order
of its table.

- **P1201 (plan, step 9, `bot-engine`, with P69). A process identity is
  a typed value.** One function reads the identity of a process: its id
  and its start time, parsed to a number (the kernel tick on Linux, a time
  on macOS). The record of the run and the restart sweep both call it, and
  they compare the values, never two texts. A unit test feeds the parser a
  fixed `ps` line of macOS with a padded day ("Dec  1").
  - **Problem in the reference:** the record and the listing read the same
    `lstart` text in two shapes. The record kept the padding of `ps`, and
    the listing joined the words with one space. So on macOS, on days 1 to
    9 of each month, the sweep matched no recorded leader, and the engines
    of a crashed server stayed alive (`server/engine-records.ts:73-80`,
    `:105-112`, fixed in `81c25e30c`, v0.1.190). The effect is inferred
    from the code and the commit text. The release problem: 8, "State lost
    at a restart or a crash" (processes left behind; v0.1.165, v0.1.180,
    and this fix in v0.1.190), with the theme of 3 on macOS.
  - Source: research section "Changes up to `54a74441f`", item 1, and
    section 3.10.
- **P1215 (plan, step 9, `bot-engine`, with P67 and P596). A process
  that leaves a session is retired, and the next turn waits for it.**
  Follows the reference in its behaviour. When a thread gives up its
  process, the stop runs in the background, and the process stays in a
  list of that thread until the tree is gone. The next turn of the thread
  first waits for that stop. If the stop is not confirmed, the turn fails
  with a typed refusal, and no second process opens the same native
  session (`server/drivers/acp/core.ts:387-397`, `:1058-1064`). The times
  come from the one stop ladder of P67. A separate capability flag says
  that the engine keeps its first MCP set on a resume, and only that flag
  decides a restart.
  - The reference ties both to one flag: `restartOnMcpChange` decides the
    restart and also the stop ladder (`acp/core.ts:421-423`). When
    `be32e53f6` fixed an MCP bearer of Antigravity, its stop changed too,
    from 5 s of end-of-input grace to none.
  - A judgment call: no release problem names it. The wait itself answers
    2 ("The same work done or delivered two times, or lost"): two
    processes that share one native session.
  - Source: research section "Changes up to `54a74441f`", item 2, and
    sections 3.4 and 3.7.
  - The same idea as P1214 in
    [`acp-engine-details.md`](acp-engine-details.md) and P1216 in
    [`acp-core.md`](acp-core.md). The main session decides if they
    merge.
- **P1211 (plan, steps 11 and 13, `bot-core`). One list of running
  turns for each bot.** The runtime keeps one list of the running turns of
  a bot, of each kind: a direct thread, a routine run, a room thread. "Stop
  every turn of this bot" reads that list, so each stop path stops each
  kind.
  - **Problem in the reference:** the running turns of a bot are in
    separate places, and each stop path walks them itself: the direct
    threads, the routine run and the room turns
    (`server/routes/bot-lifecycle.ts:31-58`, `server/index.ts:8599`). When
    room turns became parallel, two stop paths had to change from one room
    turn to all of them (`groupTurnsForBot`, `server/index.ts:4422`, commit
    `8c0b3a33d`, v0.1.190). A path that a change misses leaves a turn
    running. The release problem: 7, "Busy" and races between bots
    (v0.1.81, v0.1.180, and this change in v0.1.190).
  - Source: research section "Changes up to `54a74441f`", item 3, and
    section 3.11.

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the changes in its section "Changes up to
`eb9059671` (v0.1.193)". Each line of the reference here is at
`eb9059671`, the tag v0.1.193. The lead gives these proposals their
P-numbers. The problem numbers count the rows of section 5 of
[`../research/changelog.md`](../research/changelog.md) from 1, in the order
of its table.

- **P1332 (plan, steps 9 and 11, `bot-core`, with P54, P70 and P1211). A
  place in the turn gate is a typed permit of one turn.** The admission
  gives a `TurnPermit { thread, turn_id }`. The permit ends when it is
  dropped, when `turn.completed` of that `TurnId` comes, when the runtime
  ends the turn, or at a time limit. A `turn.completed` always has a
  `TurnId` (D20), so no event with no id can end or keep a permit.
  - Follows the reference in its behaviour: one owner for each thread, a
    newer turn on the thread ends the earlier place, and a stale id does
    not stop the wait of the current turn
    (`server/engine-memory.ts:887-897`, `:912-920`, `:932-934`, `:969-972`;
    tests `server/engine-memory-turn-ownership.test.ts:38`, `:68`, `:86`,
    `:105`; train Z1 `52e796a492`).
  - **Problem in the reference:** before v0.1.193, "a completion with no
    turn id left the thread refused for good" (the commit text). The fix
    keeps one owner for each thread, but a driver that never emits
    `turn.completed` still holds the place until the next turn on the same
    thread (`:932-934`). A thread that gets no next turn holds it longer.
    Inferred, not run. The place is a map entry that `finish` must delete
    on each path (`:893-897`, `:965`). The release problems: 1 "A turn or a
    wait that does not end" and 7 "'Busy' and races between bots"
    (v0.1.180, v0.1.193).
  - Importance: high where the gate is on: a Cloud host, a container with
    a limit, or a set `OMB_TURNS_MAX_RUNNING` (the wrapper acts only when
    `memory.enabled`, `server/engine-memory.ts:884`). Low for the desktop
    app, where it is off.

## New facts from the update to `eb9059671` (v0.1.193)

- **P70:** the memory wrapper of the reference keeps one owner for each
  thread (`server/engine-memory.ts:887-888`). See P1332. The cited
  "stopped while waiting for memory" is at `:937`, and `engineAdmission`
  is at `:951`.
- **P69 and P95:** a boxed spawn of the reference now gives the box the
  shared sign-in folders of the engine home (`server/procs.ts:348`, commit
  `cd3cb098f4`). The bind itself is in `server/bot-box/`, which this group
  did not read.
- **P73:** a question card can now be declinable. The person declines an
  MCP elicitation form, and its tool call ends at once in place of a wait
  to its time limit (`packages/phone-protocol/src/runtime-events.ts:155-157`,
  `server/request-card.ts:24`, commit `fae1b3d895`). This is one more way
  to end a question wait. It does not give a question of Claude or Codex a
  time limit.

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the changes in its section "Changes up to
`26a102f16` (v0.1.195)". Each line of the reference here is at
`26a102f16`, the tag v0.1.195. The lead gives these proposals their
P-numbers. The problem numbers count the rows of section 5 of
[`../research/changelog.md`](../research/changelog.md) from 1, in the order
of its table.

- **P1409 (plan, steps 9 and 10, `bot-engine` and `bot-core`). Work that
  runs after a Stop is shown as such.** After a Stop, the driver still
  emits each tool call and result that the engine sends before it ends the
  turn. The runtime marks them "after Stop" and files them with the
  stopped turn. It does not drop them.
  - Kind: better than the reference.
  - **Problem in the reference:** after a Stop, the Claude driver drops
    each message of the CLI and keeps only the ids of its tool calls
    (`server/drivers/claude.ts:1157-1161`). The result of such a call
    emits nothing (`:1282`). Inferred: a tool call that the CLI started
    before it read the interrupt can still run to its end, for up to 10 s
    (`:296`), and change files that the person does not see in the chat.
    The release problem: 2 "The same work done two times, or lost"
    (v0.1.150, and this change in v0.1.195: "nothing it sends after you
    press Stop is shown").
  - Why: a person who sees nothing after Stop takes it that nothing ran.
    The transcript must show each tool call that ran, also a late one. Our
    events already carry the `TurnId` (D20), so a late event can go to the
    stopped turn with no new state.
  - Source: research section "Changes up to `26a102f16`", item 3.
  - Importance: medium. It matters for a tool that writes.
  - Changes: the "done when" of the step that adds Stop: a fake engine
    that sends a tool call after the interrupt shows it as "after Stop".
- **P1413 (plan, step 4, `bot-engine`). A table of retired engines.** The
  registry keeps a list of the driver kinds that an earlier version had
  and this version removed. Each entry has the kind, a display name and a
  reason that names the engine that took its place. A saved config entry
  of a retired kind loads as "unavailable" with that name and reason. It
  stays in the settings, and the window shows the reason on the bot.
  - Follows the reference: a table of retired drivers gives a name and a
    reason for each kind that "this version no longer has"
    (`server/harness/registry.ts:139-143`). A saved instance of a kind
    with no driver becomes an unavailable "shadow" entry. It takes the
    name and the reason from that table, or else the text "unknown driver
    ... kept as configured, unavailable here" (`:242-251`). The table came
    with the removal of two ACP engines in commit `08555d2757` (v0.1.194).
    The release problem: 6 "A feature added, then removed or reversed".
    A bot of a removed engine shows a clear reason and the next step, not
    a crash and not a silent loss of its config.
  - Why: step 4 already makes an unknown driver "unavailable". The table
    adds the reason and the replacement for a kind that we removed on
    purpose, so the person knows what to do.
  - Importance: low. It matters at the first removal of a driver.
  - Changes: step 4, the registry, and a test that loads an entry of a
    retired kind and reads its reason.

## New facts from the update to `26a102f16` (v0.1.195)

- **P65:** the Claude driver now gives the next turn a wait with a limit
  for a stopped turn: up to 10 s plus 15 s, then up to 15 s for a close
  (`waitForSettle`, `server/drivers/claude.ts:673`, `:1586-1590`). A stop
  that it cannot confirm still releases the turn with the warning "Claude
  could not be confirmed stopped; its helper processes may still be
  running." (`:1125-1126`, `:1413-1417`). A Claude start-up now has a
  limit of 5 minutes (`:293`, `:1039-1049`). The Stop route still waits
  for the driver with no limit. The problem of P65 holds for the other
  drivers.
- **P67:** Claude now has a graceful step: `query.interrupt()` of the SDK,
  then `closeSession` and `killCliTree` after 10 s or when the interrupt
  call fails (`server/drivers/claude.ts:1559-1584`, `:296`). This removes
  the sentence "Claude gets SIGTERM at once" from the problem of P67. The
  ladders still differ: Codex about 1.5 s, Claude 10 s, ACP 5 s. The
  proposal holds.
- **P70:** each engine now counts the same 60 tasks against `pids.max`.
  The extra count for the retired native engine is gone
  (`server/process-room.ts:12`, `server/engine-memory.ts:889`, commit
  `cf593b08db`). The cite `server/process-room.ts:228` is now `:219`, and
  `:226-233` is `:217-224`. Wrong at `741b0e8684`: the engine came back
  in v0.1.196 with its count, 60 + 16 + CPUs, chosen by the driver name
  (`server/process-room.ts:14-21`, `9364a21d41`). The cites `:228` and
  `:226-233` are correct again. See "New facts at `741b0e8684`" (changed
  in v0.1.196).
- **P72:** the Claude asks of the reference now take the tool call id of
  the CLI when it matches `/^[\w-]{1,128}$/` and no open ask has it. Else
  they get a new UUID. A repeated id no longer gets a deny
  (`server/drivers/claude-asks.ts:37`, `:52`). An ask after a Stop gets the
  system reply at once (`server/drivers/claude.ts:961`,
  `claude-asks.ts:51`). This is closer to the proposal. The id still comes
  from the engine when it is valid. P72 is marked "Overtaken by v0.1.195"
  above.
- **P73:** the reference keeps its rules: a Claude permission has 15
  minutes, and a question has no limit (`server/drivers/claude-asks.ts:46`,
  `:62`). An abort signal from the SDK now withdraws an open ask
  (`:57-64`). The problem of P73 holds.
- **P95:** the settings and the MCP config of Claude are 0600 files in one
  private folder, and the turn end deletes the folder
  (`server/drivers/claude.ts:924-934`, `:1108-1110`). Item 2 holds. Item 1
  is marked "Overtaken by v0.1.195" above.

## New proposals from the update to `68e42e6e61` (v0.1.198)

The update read the owned commits of batch 22 in `2bd09a761d..68e42e6e61`
(v0.1.198). The research file has the facts in its section "Changes up to `68e42e6e61` (v0.1.198)". Each
line of the reference here is at `68e42e6e61` (the tag v0.1.198), unless a
line names another commit. The agent numbered the proposals with the
prefix ZA. The main session gives the P-numbers.

- **P1626 (steps 9 and 11, with P70). One box profile sets each memory
  limit.** The composition root reads the memory of the box one time at
  start: the cgroup limit when there is one, else the memory of the
  computer. From it, `bot-core` makes one `BoxProfile`. The profile holds
  each limit that depends on memory: the number of idle engines, the idle
  time, the memory and threads of the analytics engine, the size of the
  transcript cache and the number of model-list reads at start. A setting
  can change each limit. The status page shows each limit and its source.
  - Kind: better than the reference.
  - **Problem in the reference:** five modules now read one small-box line
    of 2.5 GiB (`server/box-memory.ts:21-22`), but each module keeps its
    own numbers and its own setting: `server/drivers/session-idle.ts:109-120`
    (`OMB_IDLE_ENGINES_MAX`), `server/data/engine.ts:100-110`
    (`OMB_DUCKDB_MEMORY_LIMIT`), `server/thread-cache.ts:16-19`
    (`OMB_THREAD_CACHE_MB`) and `server/startup-model-catalog.ts:132`. The
    numbers already drift: the comment at
    `server/drivers/session-idle.ts:44-46` says "under 3 GB" for a test
    that uses the 2.5 GiB line (`:48`). At `2bd09a761d` the line was
    1.5 GiB in `session-idle.ts:54` only, so a 2 GB Starter Cloud kept up
    to 4 engines idle. The release problem: "Memory and the number of
    processes" of section 5 (for example v0.1.192: "its caches are now
    bounded"). This case is from the commits `8520873f20` and `c84d30bc90`
    of v0.1.198, not from a release note.
  - Done when: a test makes a profile of 2 GiB and a profile of 16 GiB and
    checks each limit. A test sets each setting and checks that the status
    page names the setting as the source.
  - Why: one table of limits cannot drift, and a person can see why the
    server keeps one idle engine.

- **P1634 (step 9). The model-list reads at start go through a queue with a
  limit from the box profile.** On a small box (P1626) the engine host reads
  the model lists at start one at a time. A turn that needs the list of its
  engine moves that read to the front. Each wait has a limit, as in the
  reference.
  - Kind: follows the reference. On a small box the reference runs the
    reads one at a time, after the first engine read and then the status
    read or 15 s (`server/startup-model-catalog.ts:132-187`). A turn skips
    the queue (`:168`, `:171-176`). A read with no saved list starts at
    once (`:227-229`).
  - Done when: a test with a fake driver and three engines checks the
    order of the reads, the move to the front, and the limit of each wait.
  - Why: a small box does not start three engines at the same time only
    to refresh lists.

## New facts at `68e42e6e61` (v0.1.198) for proposals that exist

- **P70 (a limit on engine processes).** On a small box only one engine
  may stay idle, its idle time is 150 s, and no engine is started before a
  turn needs it (`server/drivers/session-idle.ts:54`, `:82`, `:109`,
  `:118`, `:251-255`). On
  a larger box the cap is one engine for each 2 GiB, from 4 to 8 (`:119`).
  On a small box the account read of the CLI engine runs only
  `auth status` and does not start a whole engine
  (`server/drivers/claude-sign-in.ts:116-120`). This supports the single
  gate of P70, with the numbers from P1626.

## New proposals from the update to `741b0e8684`

The research file has the facts in its sections "Changes in v0.1.196 to
v0.1.198 (gap of batch 23)" and "Changes up to `741b0e8684` (after
v0.1.198)". Each line of the reference here is at `741b0e8684`. The agent
numbered the proposal with the prefix WE. The main session gives the
P-numbers. The problem numbers count the rows of section 5 of
[`../research/changelog.md`](../research/changelog.md) from 1, in the
order of its table.

- **P1717 (steps 9 and 11, `bot-engine` and `bot-core`, with P65, P70 and
  P1332). A Stop ends each wait before an engine starts.** Some waits
  come between the admission of a turn and the start of its engine
  process: a room gate, a start slot, a hold while an engine copy changes.
  Each of them is one typed wait with a limit, a reason and the cancel
  token of the turn. A
  Stop during such a wait ends the turn at once with `turn.completed` and
  the outcome `interrupted` (D20), and no engine process starts.
  - Kind: better than the reference.
  - **Problem in the reference:** a turn that comes while the updater
    switches the copy of its engine waits at the engine gate with no time
    limit of its own (`server/engine-gate.ts:43`). The wait lasts as long
    as the switch step, which is local file work with no limit
    (`server/engine-npm-update.ts:173-178`,
    `server/engine-standalone.ts:845-877`), so it is usually short. Only a
    turn that comes during the switch waits, because the updater shuts the
    gate only when no turn runs (`server/engine-updates.ts:226`). A Stop during that wait is only
    recorded (`:100-102`). The turn still starts its engine on the new
    copy, and only then gets the interrupt (`:93`). The turn also keeps
    its place in the turn gate during the wait, because the memory wrapper
    admits it first (`server/engine-memory.ts:951-956`,
    `server/harness/registry.ts:261`). From reading, not run. This came
    in `5cb1bf1b0d` (v0.1.198). The release problems:
    - 1 "A turn or a wait that does not end" (v0.1.151: a chat "marked
      busy with nothing running, and Stop couldn't clear it").
    - 17 "The updater loops, sticks or breaks the window": here the
      updater holds the turns.
  - Why: a person who presses Stop expects that nothing more starts. One
    wait type gives each wait the same limit and the same Stop, also a
    wait that a later feature adds.
  - Done when: a test with a fake driver holds the start of a turn, sends
    a Stop, and checks that the driver starts no process and that the
    last event is `turn.completed` with `interrupted`. A second test checks that a wait
    past its limit ends the turn with a typed refusal that names the
    reason.
  - Importance: low for the gate of the reference, which is short and
    rare. Medium for our design: our first target has no engine updater
    yet, but the room gate of P70 and the start slots are waits of the
    same kind, and they can be long.
  - Source: research section "Changes in v0.1.196 to v0.1.198 (gap of
    batch 23)", item 3, and section 3.5.

## New facts at `741b0e8684` for proposals that exist

- **P70 and P1626.** The signed-in CLI engine `grokAgent` of the reference came back in
  v0.1.196 (`9364a21d41`) with its own count against `pids.max`: 60 + 16
  + the number of CPUs, chosen by the driver name
  (`server/process-room.ts:14-21`). Only the room check of a new process
  reads it (`server/engine-memory.ts:889`). The turn limit from the pids
  limit still counts each engine as 60 (`process-room.ts:45`). So two
  counts of one engine disagree. The comment says the 16 threads are
  "not measured" (`:14-16`). For P1626: the box profile takes the size of
  one engine from a capability of the driver, with one value for each
  check, not from a name. `AGENTS.md` forbids a choice by driver name.
- **P1413.** The table of retired drivers of the reference lost
  `grokAgent` again one release after it came in: at `741b0e8684` it
  holds only Cursor (`server/harness/registry.ts:142-143`, `9364a21d41`,
  v0.1.196). A saved instance of the engine loads as live again. This is
  release problem 6, "A feature added, then removed or reversed", and it
  supports P1413: the entry of a kind leaves the table when the kind
  comes back, and the saved config is still there. The cite
  `server/harness/registry.ts:139-143` is `:141-143` now.
- **P72 and P73.** A Claude ask whose abort signal of the SDK fired before
  the ask came now gets the system reply at once and opens no card
  (`server/drivers/claude-asks.ts:51`, `b31aa2c54f`, after v0.1.198).
  Before, the abort listener never ran for such an ask, so its card
  waited for the person, the 15-minute limit of a permission or the end
  of the turn (from reading). For P72: a request that the engine already
  withdrew is refused at once, as a late request. For P73: the limit of
  each kind does not help when a withdrawn request is not seen as
  withdrawn.
- **P1634.** The start-time model read of the reference runs also when the
  model config file of the engine is newer than the saved list (OpenCode
  `opencode.json`, `server/startup-model-catalog.ts:222-226`,
  `server/drivers/acp/opencode-go.ts:791-797`, `cb418fb010`, v0.1.196).
  The saved list carries the time when its read began (`:214-218`). Our
  queue follows this when an engine has a model config file of the
  person.
- **P70 (keep-warm).** After v0.1.198, a keep-warm ping of the reference
  runs a forked Claude CLI with the MCP servers of the bot even while the
  bot works in another thread (`server/cache-keepwarm.ts:66-72`,
  `server/drivers/claude-keepwarm.ts:168-175`, `7724310fa8`). The ping
  does not pass the turn gate or the engine gate (from reading). A count
  of engine processes must count these forks too.

## New proposals from the update to `551b3a887f`

The research file has the facts in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f`. The agent numbered the proposals with the prefix VE-proc.
The main session gives the P-numbers. The problem numbers count the rows
of section 5 of [`../research/changelog.md`](../research/changelog.md)
from 1, in the order of its table.

- **P1763 (step 9, `bot-engine` and `bot-store`). A kept launch is
  built from named fields, not cleaned by a pattern.** When we keep the
  last launch of a bot across restarts, the record holds only typed
  fields from an allow-list: the engine, the model, the approval level,
  the folder rule and the names of the mounted servers. It holds no
  environment, no header and no argument text. The engine builds the
  launch again from the stored config and the secret store at the early
  start.
  - Kind: better than the reference.
  - **Problem in the reference:** the kept launch is the full launch
    input as JSON. A set of patterns decides if it still holds a secret
    (`server/engine-prestart-saved.ts:21-23`, `:44-53`). The first
    version kept the bot's own MCP servers, whose keys have "names and
    shapes no pattern can know" (commit text of `d29f7bbd14`). The fix
    refuses only those servers (`KEYED_SERVERS`, `:30`). The other
    launches still pass through the patterns. The name pattern accepts
    each value that starts with `/` or a drive letter (`:23`).
    The keys reached the disk only on builds of `main`, for about 7
    hours, and the fix cleans the file at load (`:79`, `:85`). Release
    problem 5: "A secret or an access right in the wrong place".
  - Why: an allow-list fails closed when a new server kind comes. A
    deny-list fails open.
  - Done when: a test builds a launch with a key in an environment
    value, a header and an argument, keeps it, and finds none of the
    three in the file. A second test checks that the early start from
    the kept record gives the same launch as a normal turn.
  - Importance: high if we keep launches on disk. None if we keep them in
    memory only.
  - Source: research "Changes up to `551b3a887f`", item 4.
- **P1764 (steps 3 and 9, `bot-core`). A conversation made ahead keeps
  the request that made it, and the first send checks it.** A
  conversation that the app makes before the first message stores its
  project, its folder and its approval level. The send that takes it
  compares the three values. When one differs, the runtime makes a new
  conversation and removes the one made ahead, in one transaction.
  - Kind: better than the reference.
  - **Problem in the reference:** a prepare request may not carry an
    approval level (`server/routes/tasks.ts:213`). The send with the same
    `sendId` takes the conversation made ahead (`:246-252`) before the
    route reads the level of the send (`:264-265`). `897e11112c` compares
    the project and the folder only (`:239-245`). So a send that asks for
    Ask on a bot at Full access can run at Full access. Whether the app
    sends a level after a prepare was not read. Release problem 9: "The
    approval model changed".
  - Why: a level that the person chose must not depend on the time they
    took to type.
  - Done when: a test with a fake driver prepares a conversation, sends
    with another level, and checks that the turn runs at the level of
    the send.
  - Importance: medium. The case needs a level for each conversation,
    which our first target may not have.
  - Source: research "Changes up to `551b3a887f`", items 1 and 2, and the
    table of problems.
- **P1765 (steps 9 and 11, with P70). An early start is a typed
  claim on the process limit.** An engine that starts before the first
  message takes one place of the P70 limit with the kind `early`. A turn
  can take that place from it. A Stop, the end of the blank chat, or a
  limit of time returns the place. The runtime counts each early start
  in the same gate as the turns.
  - Kind: follows the reference in its form, and adds the count.
  - The reference allows at most 2 early starts (`PRESTART_MOST`,
    `server/drivers/session-idle.ts:243`) and refuses them on a small or
    full host (`:251`, `server/index.ts:1655`). Since `bfefcb28e6` an
    early start also starts the browser server, the connected apps and
    the driver of this computer (`server/engine-prestart.ts:81-82`). So
    one early start can hold more child processes than before. The
    in-process tool servers of `37e62952ef` remove up to six child
    processes of each Pi or chat turn
    (`server/drivers/pi-direct-mcp.ts:1-3`).
  - Done when: a test fills the limit with early starts and checks that a
    real turn takes a place at once.
  - Importance: medium.
  - Source: research "Changes up to `551b3a887f`", items 3 and 6.

## New facts at `551b3a887f` for proposals that exist

- **P70.** The early start of the reference now mounts the slow servers
  of a bot before any message (`server/engine-prestart.ts:16-18`,
  `:81-82`, `bfefcb28e6`, v0.1.199). The count of engine processes must
  count these trees too. See P1765.
- **P1717.** Each in-process tool call of Pi now ends at its time limit
  or at the abort of the call (`server/harness-mcp-request.ts:66`,
  `:99`). `dispose` aborts each call that still runs
  (`server/drivers/pi-direct-mcp.ts:161-164`). This is the form that P1717
  asks for: one wait with a limit and the cancel token of the turn.
- **P1634.** `ensureCliVersion` of the Claude driver now reads
  `claude --help` also at the first check
  (`server/drivers/claude.ts:460`). A launch before that read differs from
  the next one. A start-time read of a CLI must end before the first
  launch uses its result.

## New proposals from the update to `3597bf62b6`

The research file has the facts in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference here
is at `3597bf62b6`. The agent numbered the proposals with the prefix
VE-proc. The main session gives the P-numbers. The problem numbers count
the rows of section 5 of [`../research/changelog.md`](../research/changelog.md)
from 1, in the order of its table.

- **P1811 (step 9, `bot-engine`, extends P1215 and P66). A kept
  engine process whose stop is not confirmed blocks its session.** The
  driver can stop using a kept process for four reasons: a changed
  launch, another session, a reset or the idle timer. Then the stop goes
  through the one stop ladder of P67. It returns the `TreeStop` of P66. On `NotConfirmed`, the process
  stays in the list of leaving processes of its thread (P1215), with its
  private folder. The next turn of that thread gets the typed refusal
  `SessionHeldElsewhere { holder_is_ours: true }` (P1207), and no second
  process opens the same session. A later stop attempt runs at each
  sweep until the tree is gone, and then the private folder goes.
  - Kind: better than the reference.
  - **Problem in the reference:** the pi driver closes a kept process
    and ignores the result of its end (`server/drivers/pi-warm.ts:56-59`).
    Its entry and its idle timer are already gone (`:46-53`). So:
    - in `take`, the turn then spawns a new pi process
      (`pi-warm.ts:102`, `server/drivers/pi.ts:218`). It gets `--session`
      on the same file when the contract changed, or for a late spare
      that was opened with a cursor (`server/drivers/pi-launch.ts:110`).
      The comment says that "two never share the session"
      (`pi-warm.ts:88`).
    - after the idle close, nothing calls the end again. The process
      continues with no owner, and its private folder with the MCP config stays
      on disk, because only a confirmed end removes it
      (`server/drivers/pi-process.ts:152-156`).
    - The turn path handles the same failure: it reports an error and
      settles when the process exits (`pi.ts:262-267`). The kept path
      does not.
    From reading, not run. How often it happens depends on how often
    `killCliTree` returns false. This came in `ccc00ac386` (v0.1.201).
    The release problems: 2 "The same work done or delivered two times,
    or lost" (two processes write one session) and 12 "Memory and the
    number of processes" (a process with no owner).
  - Why: P1215 already holds a leaving process until its tree is gone.
    A kept process is the same case. One rule covers each way that a
    process leaves its session.
  - Options:
    - (a) The leaving list of P1215 for each kept process, as above.
    - (b) Follow the reference: forget the process and spawn again. Less
      code, and the gap stays.
  - Done when: a test with a fake engine that ignores SIGTERM and SIGKILL
    (a fake stop function that returns `NotConfirmed`) changes the launch
    of a kept thread. The next turn gets `SessionHeldElsewhere`, and the
    fake records no second spawn. A second test closes a kept process by
    its idle timer with the same fake and checks that the sweep tries the
    stop again and then removes the private folder.
  - Importance: medium. It matters only when a stop fails, but then it
    can corrupt a session file.
  - Source: research "Changes up to `3597bf62b6`", the three cases, 1
    and 2.
- **P1812 (step 9, `bot-engine`, with P1626 and P70). The launch
  contract of a kept process is a typed value, and planning a launch
  writes no shared file.** The key that decides if a kept process can
  serve a turn is a struct with one field for each input (the engine
  copy, the model, the effort, the folder, the tool servers, the
  standing prompt, the environment). It derives `PartialEq`, and a
  function gives the names of the fields that differ. The plan of a
  launch only reads. A file that the engine needs for one model of one
  conversation goes in the private folder of that launch, or is written
  when the person changes the engine config, not at each plan.
  - Kind: better than the reference. A judgment call.
  - **Problem in the reference:** `planPiLaunch` writes the shared
    `models.json` of the instance on each plan, also for a prestart, when
    the turn picks a local host model (`server/drivers/pi-launch.ts:75`,
    `server/drivers/pi-models.ts:65-137`). The contract of each launch
    hashes that file (`pi-launch.ts:34-44`, `:96`). So the first pick of
    a new local model, or a new address of the host, on one conversation
    changes the contract of every kept process of the instance. Each of
    them closes at its next turn with "launch contract changed", and the
    turn starts a cold process. Inferred, not run. The contract is a JSON
    text, and the field names of a change come from parsing it again
    (`server/drivers/pi-warm.ts:15-31`). The release problem: 12 "Memory
    and the number of processes" (needless cold starts), as a judgment
    call. No release note names it.
  - Why: a typed key cannot drift from the parse that reads it. A plan
    that only reads cannot change another conversation's key.
  - Options:
    - (a) Typed key and a read-only plan, as above.
    - (b) Typed key, but the shared model file stays. Then the field of
      that file must leave the key, and an engine that reads the file
      once at start may run with an old model list.
    - (c) Follow the reference.
  - Done when: a test with a fake engine keeps the processes of two
    threads of one instance, picks a new local model on the first
    thread, and checks that the second thread's next turn takes its kept
    process.
  - Importance: low. It costs a cold start, not a wrong answer.
  - Source: research "Changes up to `3597bf62b6`", the three cases, 3.

The commits `4110a54ce2`, `b0b1bb2148` and `42a90fbdc0` change no
proposal of this file.

## New facts at `3597bf62b6` for proposals that exist

- **P65.** Partly overtaken for pi by v0.1.201. When pi cannot confirm
  its stop, it still reports an error, and now it settles the turn when
  the process exits after all (`server/drivers/pi.ts:262-267`). If the
  process never exits, the thread stays busy, because only the
  completion deletes it (`:253-254`). The cites `pi.ts:494`, `:507-510`
  and `:528-546` of P65 are this code. The problem of P65 holds for a
  process that never exits, and for the Stop route.
- **P67.** pi has a kept process now, and a stopped turn never keeps it
  (`pi.ts:249`). The stop sends `abort` and settles at once
  (`:285-291`). So pi has no graceful wait. The ladders still differ.
- **P70 and P1765.** Kept pi processes and pi spares join the shared
  idle-engine list (`server/drivers/pi-warm.ts:72`,
  `server/drivers/session-idle.ts:178-191`). The policy is "PI"
  (`OMB_PI_SESSION_IDLE_MS`, `pi-warm.ts:34`). A pi early start opens
  within 30 s (`pi.ts:52`, `:621`). It is refused for a mount of the
  browser, this computer, the data, the mail or the device server
  (`server/drivers/claude-prestart.ts:14`, `pi.ts:614`). So an early
  start of pi can hold the connected apps and the bot's own servers. The
  count of P70 must count a pi spare as an engine. `OMB_PI_SESSION_KEEP=0`
  ends each pi process with its turn (`pi-warm.ts:11`).
- **P1215.** The kept pi process is a new case of "a process that
  leaves a session". See P1811.
- **P1717.** A new pi turn process still opens with no time limit
  (`openSession`, `pi.ts:168`, `:520`). A Stop during that wait settles
  the turn at once and ends the new process (`:249-252`, `:285-291`). So
  a Stop does end this wait. The time limit is still
  missing.
- **P1763.** Not changed: `server/engine-prestart-saved.ts` has no
  commit in the range. The pi prestart takes its launch from the same
  kept record (`server/engine-prestart.ts:151-160`, `:170`).
- **P1764.** Not changed: `server/routes/tasks.ts` has no commit in the
  range. A pi spare carries the approval level in its MCP config, and
  the contract hashes it (`server/drivers/pi-launch.ts:84`, `:92`). So a
  turn with another level never takes a pi spare. This guards the pi
  engine, not the stored conversation.
- **Old notes checked.** `server/engine-prestart.ts` still reads no
  `imageModelSelection`. The shape of a conversation is the model of the
  bot, the approval level, the project and the folder
  (`server/index.ts:1657`). The bot box still allows
  `OMB_MCP_CLOCK_DIR` (`server/bot-box/env.ts:32`), and
  `OMB_MCP_LIST_CACHE` and `OMB_MCP_LIST_WAIT_MS` stay server-only
  (`server/bot-box/env.test.ts:10-12`).
