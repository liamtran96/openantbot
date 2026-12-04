# Plan: The engine process lifecycle

The proposals from the research file
[`../research/features/engine-process-lifecycle.md`](../research/features/engine-process-lifecycle.md)
(batch 4, reference commit `ed8cb7278`; updated on 2026-12-02 for the range
`fa1a92378..54a74441f`, the tag v0.1.190, and on 2026-12-03 for the range
`b73c43d5e..eb9059671`, the tag v0.1.193). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file.

- **Steps:** 3, 9, 10.
- **State:** all open. Decide P65, P66 and P67 before step 3 is typed,
  because they change the `interrupt` method of the `Driver` trait.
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
  1. a request socket with mode 0600 that fails closed,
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
