# The life of an engine process: start, stop, kill, and late requests

Feature rows of [`../reference-features.md`](../reference-features.md):

- `specs/steer-sigterm-audit.md`: "A graceful Stop for one engine; steer and
  queue never kill".
- `plans/2026-08-18-001-fix-claude-turn-teardown...` and the two other fix
  plans of that date: "Kill the process tree of an engine when a turn ends;
  refuse a permission request that arrives after the turn ended; a guard for
  two requests with the same identifier".

Part 8 of [`../README.md`](../README.md), for step 9 of
[`../../plan/README.md`](../../plan/README.md) (crate `bot-engine`, child
processes of an engine).

Read on 2026-11-24. The reference project was at commit `ed8cb7278`. All
paths are in the reference project unless a line says "ours". Nobody opened
its `enterprise/` directory. Five subagents read the files. The main session
checked the key lines of each report against the code, and read
`server/engine-records.ts` itself.

Updated on 2026-12-02 to commit `54a74441f`, the tag v0.1.190 (2026-12-01).
The section "Changes up to `54a74441f` (v0.1.190)" lists the changes of this
feature from `fa1a92378` to `54a74441f`. The statements that those changes
correct give the lines at `54a74441f` and end with "(changed in v0.1.190)".
The other line numbers stay at `ed8cb7278`. The commits from `ed8cb7278` to
`fa1a92378` are not read for this file yet. They belong to the catch-up
batch.

Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198. This update
reads only the owned commits of batch 22 in `2bd09a761d..68e42e6e61`: the
idle engines, the caches and the start-time checks sized to a small Cloud
(`8520873f20`), and the data engine of a Cloud's wake (`c84d30bc90`). The
section "Changes up to `68e42e6e61` (v0.1.198)" has the changes, with lines
at `68e42e6e61`.

Updated on 2026-12-07 to commit `741b0e8684` (the `main` of the reference
after v0.1.198), in batch 24. This update reads the whole range
`26a102f16..741b0e8684`. Batch 23 did not check this file against
v0.1.196 and v0.1.197, and batch 22 read only two commits of v0.1.198 for
it. Two new sections have the facts, with lines at `741b0e8684`:
"Changes in v0.1.196 to v0.1.198 (gap of batch 23)" and "Changes up to
`741b0e8684` (after v0.1.198)". The statements that they make wrong end
with "(changed in v0.1.196)", "(changed in v0.1.198)" or "(changed after
v0.1.198)".

Updated on 2026-12-08 to commit `551b3a887f` (the `main` of the reference
after v0.1.199), in batch 25. This update reads only the owned commits of
the process group: the early start of the first message's engine and its
timing (`bfefcb28e6`), the kept launches (`d29f7bbd14`), the title of a
new Claude session (`3da8392808`) and the in-process tool servers of Pi
(`37e62952ef`). The section "Changes up to `551b3a887f` (v0.1.199 and
after)" has the facts, with lines at `551b3a887f`.

Updated on 2026-12-11 to commit `3597bf62b6` (the tag v0.1.201,
2026-12-10), in batch 26. This update reads only the owned commits of the
process group: the kept pi process, its prestart and its launch contract
(`ccc00ac386`), and three commits of the SDK coding engine. The section
"Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" has the facts, with
lines at `3597bf62b6`. The statements that it makes wrong end with
"(changed in v0.1.201)".

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. This update
covers only `eb9059671..26a102f16`. The Claude driver now runs the CLI
through the official Claude Agent SDK: Stop asks the CLI to interrupt and
waits 10 s before it kills the tree, and the permission broker and its
socket are gone. Two engines are retired. One of them, the signed-in CLI engine
`grokAgent`, came back in v0.1.196 (`9364a21d41`, section "Changes in
v0.1.196 to v0.1.198 (gap of batch 23)") (changed in v0.1.196). The section "Changes up to
`26a102f16` (v0.1.195)" lists the changes. The statements that they make
wrong end with "(changed in v0.1.195)".

Other research files already cover parts of this feature. This file does not
repeat them:

| File | What it covers | What this file adds |
|---|---|---|
| [`driver-contract.md`](driver-contract.md) §3.4, §3.5 | What `interruptTurn` does in each driver, and the outcome of a stop | The process part: how the tree is found and killed, the time limits, Windows, the restart sweep |
| [`queue-and-steer.md`](queue-and-steer.md) §3.4, §3.9, §3.12 | Stop and the queue, the `turnId` fence, how each driver takes a steer | The proof that steer and queue call no kill, and the path from the Stop route to the process |
| [`../turn-flow-comparison.md`](../turn-flow-comparison.md) | The events of one turn | Nothing on processes. No overlap |
| [`../changelog.md`](../changelog.md) §7 | The row "Memory and the number of processes" cites three lines | The five gates behind those three lines, and how they work together |

Changes since the earlier files read the reference:

- `server/procs.ts`, `server/engine-stop.ts`, the four `kill-tree` tests,
  `process-room.ts`, `process-limits.ts`, `bot-thread-limits.ts`,
  `codex-process.ts`, `bot-memory-cap.ts`, `permission-proxy.ts`,
  `person-stop.ts`, `person-stops.ts`, `stop-turn.ts` and
  `routes/bot-messages.ts` have no diff from `3aec210` or from `d6660e2d7` to
  `ed8cb7278`. Every line that the earlier files cite in them is still
  correct.
- `server/drivers/claude.ts`: from `3aec210`, one import line came in and 54
  lines of cost helpers moved out after line 640. The behaviour is the same.
  The broker moved one line down (`createPermissionBroker` `:440-592` is now
  `:441-593`). The lines after 640 moved 53 up (the `stop` body `:1829-1836`
  is now `:1776-1783`). There is no diff from `d6660e2d7`.
- `server/drivers/acp/core.ts`: changed after `d6660e2d7`. The stop and
  teardown behaviour is the same, but the lines moved. In
  `driver-contract.md`, `:427-445` is now `:434-451`, `:1091-1104` is now
  `:1042-1055`, `:1442-1445` is now `:1398-1407`, `:1572` is now `:1534`, and
  `:1595-1607` is now `:1557-1568`.
- `server/engine-memory.ts`: 25 lines more (929 to 954). A new
  `stopForBrowser` (`:690-711`) stops the engine of a turn when the memory
  limit of the browser closes its browser. The lines after `:690` moved 25
  down. For example, "stopped while waiting for memory" `:893` is now `:918`,
  and `engineAdmission` `:898` is now `:923`.
- `server/drivers/permission-command.ts`: 83 lines became 134, and its test
  58 became 102 (ACP command helpers). `chat-driver-tool-calls.md:106, 119`
  has the old counts.
- `src/components/Composer.tsx`: since `3aec210`, the stop code moved 8 lines
  down. "Stop and send" `:438-440` is now `:446-448`.

## 1. In short

An engine is a program on the computer, for example the Claude CLI or
Codex. The reference project starts it as a child process for a bot, sends
it a turn, and must stop it again. An engine starts its own children: MCP
servers, shells and tools. When the reference stops an engine, it must stop
all these children too. If it does not, they stay alive and use memory and
process slots.

This feature is about four things:

1. **Stop.** The person presses Stop. The engine must stop the turn and
   report it as stopped, not as a crash.
2. **Steer and queue never kill.** A message sent during a turn must never
   kill the engine.
3. **Teardown.** When a turn ends or a session closes, the whole tree of
   processes goes, on Linux, macOS and Windows.
4. **Late requests.** An engine can ask for permission after its turn ended.
   The reference answers such a request at once and never shows a card. A
   second request with the same identifier is refused. At `26a102f16`,
   Claude gives the second request a new identifier instead
   (`server/drivers/claude-asks.ts:52`) (changed in v0.1.195).

Two more parts protect the machine. A restart sweep stops what a crashed
server left running. Gates limit how many engine processes run at once.

Special terms, explained one time:

- **Process tree**: a process, its children, their children, and so on.
- **Process group** and **session** (Linux and macOS): the system puts
  processes into groups. One signal to a group reaches all of its members.
  The reference starts each engine as the leader of a new session and group
  (`detached: true`, `server/procs.ts:429-430`).
- **SIGTERM** and **SIGKILL**: two signals. SIGTERM asks a process to exit,
  and the process can clean up or ignore it. SIGKILL ends the process at
  once.
- **taskkill /T /F**: the Windows command that ends a process and its tree
  with force. Windows has no process groups.
- **Graceful stop**: the engine gets a chance to end the turn by itself (a
  protocol message, or the end of its input) before any signal.
- **Retained process**: an engine process that stays alive between turns of
  one thread, so the next turn starts faster.
- **Permission broker**: a small socket server inside the Claude driver. A
  helper process that the engine starts sends permission requests to it.
  At `26a102f16` the broker is gone: the asks of Claude come through
  callbacks of the SDK inside the server process (changed in v0.1.195).
- **Ask**: one permission request or question from the engine. Its **ask id**
  is the identifier that the helper puts on it. At `26a102f16` it is the
  tool call id of the CLI, or a new UUID (changed in v0.1.195).
- **pids.max**: the limit on processes and threads of a Linux container.
  **EAGAIN** is the error when a new process cannot start because of a limit
  like this.
- **Run tag**: a random value that a server run puts in the environment of
  each engine. The next server uses it to find what a crashed run left.

## Changes up to `54a74441f` (v0.1.190)

This section covers the range `fa1a92378..54a74441f`. The tag v0.1.190 is
commit `54a74441f`, dated 2026-12-01. This file was read before at
`ed8cb7278` (2026-11-24). That commit is older than `238f2c67e`, so the
commits from `ed8cb7278` to `fa1a92378` are not read for this file yet.
They belong to the catch-up batch. Some cites of this file were already
wrong at `fa1a92378` because of those commits. Each line number in this
section is at `54a74441f`. The problems are the rows of section 5 of
[`../changelog.md`](../changelog.md), counted 1 to 17 in the order of its
table: 1 a turn or a wait that does not end, 2 work done two times or lost,
3 process control on Windows, 4 sign-in and engine CLIs that change, 5 a
secret or an access right in the wrong place, 6 a feature added then
reversed, 7 "busy" and races, 8 state lost at a restart, 9 the approval
model, 10 tests that fail by chance, 11 the size of the tool list, 12
memory and processes, 13 usage and cost numbers, 14 a file written over
after a failed read, 15 the person's own engine config, 16 one stuck part
blocks the others, 17 the updater.

`server/procs.ts`, `server/engine-stop.ts`, `server/process-room.ts`,
`server/engine-memory.ts`, `server/bot-thread-limits.ts`,
`server/drivers/session-idle.ts`, `server/drivers/codex-warm.ts`,
`server/drivers/codex-process.ts`, `server/permission-proxy.ts`,
`server/host/person-stop.ts`, `server/person-stops.ts`,
`server/host/idle-threads.ts` and `src/lib/stop-turn.ts` did not change in
the range.

1. **The restart sweep compares a macOS start time word by word**
   (`81c25e30c`). The comment: "ps pads a one-digit day with a second space
   ("Dec  1"); the listing's split drops it, so compare words, not
   spacing" (`server/engine-records.ts:107-108`).
   - The listing of all processes splits each `ps` line on white space and
     joins the five words of `lstart` with one space (`:73-80`). The
     recorded start of a leader keeps the padding of `ps`.
   - So before this commit, on macOS on days 1 to 9 of a month, no
     recorded leader matched (`sameStart`, `:105-112`). `leftBehind` then
     skipped a leader that still ran, and the tagged processes of its group
     or session too (`:124-143`). The engines of a crashed server stayed
     alive after the restart. This is inferred from the code and the commit
     text, not run. Linux compares the kernel tick and was not affected.
   - Sections: 3.10 (point 5), 8 (item 10). Problems: 8 (processes left
     after a crash). It is the theme of 3 on macOS: a process identity read
     from the text of a system tool.
2. **Antigravity now stops a leaving process on the retire path**
   (`be32e53f6`). Antigravity sets `restartOnMcpChange`
   (`server/drivers/antigravity.ts:204`). For a driver with that flag, the
   last session that leaves a process does not call
   `stopEngineTree(child, 5000, 5000)`. It calls `retireChild`
   (`server/drivers/acp/core.ts:421-423`):
   - `retireChild` calls `stopEngineTree(child, 0, 5_000)`: no end-of-input
     grace, then 5 s after SIGTERM, then SIGKILL. It keeps the child in the
     set `retiring` of its thread until the tree is gone (`:387-397`).
   - The next turn of that thread first waits for each retiring child. If
     one is not confirmed gone, the turn fails with "<engine> could not
     close its previous tool session. Try again." (`:1058-1064`).
   - `stopAll` retires each child that is still in the set (`:1512-1514`).
   - The retire path existed at `ed8cb7278` for seven other ACP drivers.
     This file did not describe it, so the catch-up batch must check its
     history. The range adds Antigravity to it.
   - Sections: 3.4 (the callers of `stopEngineTree`), 3.7 (the ACP row).
     Problems: it fixes a case of 4 and of 5 (an old MCP bearer that a live
     process kept gave HTTP 401). It can add a case of 12: Antigravity has
     an expensive cold start (`antigravity.ts:205-206`), and a bot with a
     computer gets a new bearer each turn (`server/index.ts:1676`). Then
     each turn starts a new process. Inferred, not run.
3. **One bot runs room turns in several room threads at the same time**
   (`8c0b3a33d`). Before, a bot that was busy in one room thread made each
   other room thread wait. Now the bot is busy only for the same room
   thread, and the other room threads count in its limit of threads for
   each bot (`roomTurnBlocked`, `server/index.ts:4150-4153`). The commit
   text: "Starter stays one at a time". Two stop paths now interrupt each
   room turn of the bot, not only one:
   - the interrupt route of the local computer
     (`POST /api/local-computer/interrupt`,
     `server/routes/bot-lifecycle.ts:31-58`);
   - the stop for an emergency downgrade of the approval level
     (`server/index.ts:8599`, `groupTurnsForBot` at `:4422`).

   The Stop of the person for one thread does not change (3.5). Sections:
   3.11 (point 1), 3.5 (system stops). Problems: 7 (busy state now for each
   room thread) and 12 (more engine processes of one bot at the same time,
   up to its thread limit).
4. **A Codex thread that another Codex process holds** (`9a8edf9b2`).
   codex-cli 0.167.0 takes "a cross-process writer lock on a loaded
   thread". A resume that meets the lock now rebuilds the conversation in a
   new native thread. The driver does not stop the other process: "<product>
   did not stop the other run." (`server/drivers/codex-errors.ts:15-17`,
   `:142-144`; `server/drivers/codex.ts:1280-1290`).
   [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md) has the rebuild.
   Sections: 3.12 (the row of 2). Problems: 7. Not verified: if the holder
   can be a Codex app server that a crashed server left, for example on
   macOS before item 1.

**Lines that moved.** Each new line was checked by its text at
`54a74441f`. Most of these cites were already off at `fa1a92378`.

| File | Cite in this file (at `ed8cb7278`) | At `54a74441f` |
|---|---|---|
| `server/engine-records.ts` (284 lines) | `:126-144`, `:136-143`, `:149-163`, `:158`, `:173-175` | `:124-143`, `:135-142`, `:148-162`, `:157`, `:172-174` |
| | `:183-228`, `:216-226`, `:236-254`, `:240`, `:241-245`, `:257-260`, `:264-281`, `:277` | `:182-227`, `:211-221`, `:235-253`, `:239`, `:240-244`, `:256-259`, `:263-280`, `:276` |
| `server/drivers/codex.ts` | `:1369`, `:1552` | `:1359`, `:1540` |
| `server/drivers/codex.test.ts` (4,883 lines) | `:2691-2727`, `:3495-3885`, `:3698`, `:3729`, `:3755`, `:3771` | `:2916-2952`, `:3720-4110`, `:3923`, `:3954`, `:3980`, `:3996` |
| | `:3805`, `:3822`, `:3838`, `:3854`, `:4406-4524` | `:4030`, `:4047`, `:4063`, `:4079`, `:4634-4752` |
| `src/locales/en.json` | `:10435`, `:355-363`, `:391` | `:10819`, `:373-380`, `:409` |
| `src/components/Composer.tsx` | `:524-526`, `:928-943` | `:539-541`, `:944-959` |
| `src/components/ChatView.tsx` | `:1014-1026` | `:994-1006` |
| `src/state/store.tsx` | `:2730-2732` | `:2710-2712` |

The writer checked these commits too. They touch a file that this file
cites, but they change no statement of this file: `7c2ed6857` and
`02451863a` (tool screenshots, `claude.ts` and `codex.ts` in place),
`6e082e4cb` and `a52947e7b` (the text of an ACP permission card), `54588180f`
(a Pi steer before the prompt), `0897f8978` and `197661372` (`claude.ts` in
place), `556b87855`, `ef1152cc3`, `e7d05507d`, `b59f722bc`, `646196e21`,
`c4d55f773` (the composer: `/new`, dictation and the usage display; the Stop
button only gets `data-composer-end="stop"`), and `b57f40e4d` (the fake
Claude CLI, one line in place).

## Changes up to `eb9059671` (v0.1.193)

This section reads the range `b73c43d5e..eb9059671` (batch 19). The tag
v0.1.193 is commit `eb9059671`. Each line number in this section is at
`eb9059671`. The commits from `54a74441f` to `b73c43d5e` are not read for
this file. But `git diff 54a74441f b73c43d5e` is empty for
`server/engine-memory.ts` and `server/procs.ts`, so the lines at
`54a74441f` are the base of this section. The problem numbers are the rows
of section 5 of [`../changelog.md`](../changelog.md), counted 1 to 17 as in
the section above.

1. **The memory wrapper keeps one owner for each thread** (train Z1,
   `52e796a492`, v0.1.193). `withEngineMemory` acts only when the memory
   gate is on (`memory.enabled`, `server/engine-memory.ts:884`; its doc
   comment names a Cloud home, `:878-882`).
   - It keeps one `Owner { turnId?, controller?, terminal }` for each
     thread (`:887-888`), in place of a map of abort controllers.
   - One `onEvent` subscription to the driver sends each event to the
     listeners of the wrapper (`:912-920`, `:925-928`). Before, each
     `onEvent` call added its own subscription, and a separate listener
     ended the place at each `turn.completed`.
   - The owner gets its turn id from `turn.started` (`:914`) or from the
     result of `sendTurn` (`:958`).
   - A `turn.completed` ends the owner only when it names the turn of the
     owner, names no turn, or the owner has no id yet (`:916-918`). Then
     `finish` runs on a microtask (`:893-897`). `finish` does nothing when
     the thread has a new owner.
   - A newer `sendTurn` on the thread ends the earlier owner at once
     (`:932-934`). The code comment: "an end the wrapper missed must never
     hold it, and the driver refuses a real overlap".
   - A wait for memory that stops throws `TurnNotStartedError` with the
     turn id of the owner, or a new id when the owner has none (`:937`).
   - `memory.limited()` is read inside the `try` (`:953`), so a failed
     admission of a turn also reaches `finish` (`:965`).
   - `interruptTurn` aborts the wait only for the turn of the owner, an
     unknown id, or no id (`:969-972`).
   - Tests: `server/engine-memory-turn-ownership.test.ts:38`, `:68`, `:86`,
     `:105`.
   - The commit text: a completion with no turn id could leave the thread
     refused for good. Problems: 1 and 7.
   - Sections: 3.11 (the turn gate), 9 (a driver that never emits
     `turn.completed`).
2. **A boxed spawn carries the shared sign-in folders** (`cd3cb098f4`,
   v0.1.193). `boxedSpawn` gives the box `homed.signInFolders` next to
   `home` and `shared` (`server/procs.ts:348`). The commit text says that
   the box binds these folders at their own path, so all bots of a team
   share one sign-in of an engine whose tokens rotate (Kimi). The box side
   (`server/bot-box/`) is not in this group and was not read. No line of
   `procs.ts` moved. Sections: 3.1 (no statement changes). Problem: 4.

**Lines that moved.**

| File | Cite in this file | At `eb9059671` |
|---|---|---|
| `server/engine-memory.ts` (980 lines) | "stopped while waiting for memory" `:918`; `engineAdmission` `:923` | `:937`; `:951` |

The other files of train Z1 change no statement of this file.

## Changes up to `26a102f16` (v0.1.195)

This section reads the range `eb9059671..26a102f16` (batch 20). The tag
v0.1.194 is commit `3e72ebf792`. The tag v0.1.195 is commit `26a102f16`.
Each line number in this section is at `26a102f16`. The problem numbers
are the rows of section 5 of [`../changelog.md`](../changelog.md), counted
1 to 17 as in the section "Changes up to `54a74441f` (v0.1.190)".

The main change: the Claude driver now runs the CLI through the official
Claude Agent SDK (`963b643762`, v0.1.195). Stop now asks the CLI to
interrupt and keeps the process. The permission broker, its socket and
the helper `permission-proxy.ts` are gone. Asks now go through callbacks
inside the server process.

1. **The SDK starts the installed CLI** (`963b643762`, v0.1.195). The SDK
   gets the path of the installed CLI (`pathToClaudeCodeExecutable`) and a
   spawn function, so the bot box, the engine home and the process group
   of `spawnCli` still apply (`server/drivers/claude-sdk.ts:1-5`,
   `claudeSpawner` `:56-74`, `server/drivers/claude.ts:1017-1023`).
   - The SDK module loads on first use. A failed load is not cached, so the
     next call tries again (`claude-sdk.ts:24-37`).
   - One query, so one CLI process, stays for each thread (`claude.ts:1-2`).
     The prompt goes on the input stream of the query, never on argv
     (`:1546-1547`). The input stays open for steers and the next turn.
   - If the SDK starts no process, the driver throws "claude: the Claude
     Agent SDK did not start the CLI" (`:1032-1037`).
   - New start-up limit: a CLI that does not finish its start-up in
     5 minutes (`CLAUDE_START_MS`, `:293`) is closed and stopped. Its close
     then settles or retries the turn (`:1039-1049`).
   - The first write of a turn waits until the CLI has started
     (`writeNow`, `:626-634`). The driver emits `turn.started` before it
     (`:1544`). A write that fails gives `stdin_write_failed` only if the
     process is still alive (`:1549-1554`).
   - If the message loop of the query throws, the driver closes and stops
     a live process, "its messages could not be read" (`:1385-1395`).
   - Sections: 3.1, 3.7, 3.8. Problems: 1 and 4.
2. **Stop first asks the CLI to interrupt** (`963b643762`, v0.1.195). The
   release text: "Stop pauses Claude Code instead of closing it, and nothing
   it sends after you press Stop is shown. If it doesn't stop within 10
   seconds, it's closed as before." `interrupt` (`claude.ts:1559-1584`)
   does these steps:
   1. It cancels a waiting retry and sets `stopRequested`.
   2. It finishes the open asks (`asks.pause()`) and closes the open MCP
      elicitations.
   3. If the message of the turn did not go out yet, it settles the turn
      `interrupted` and keeps the process (`:1571`).
   4. If the process exited, closes, or holds a result for a queued steer,
      it closes the session and calls `killCliTree` at once (`:1572-1578`).
   5. Else it sends `query.interrupt()` and starts a timer of 10 s
      (`INTERRUPT_SETTLE_MS`, `:296`). At the timer, or if the interrupt
      call fails, it closes the session and stops the tree (`:1579-1581`).
      When the start-up fails or passes its limit, the CLI is stopped
      too (`:1583`).
   - The `result` that comes after a Stop settles the turn `interrupted`
     and books its cost (`:1308-1312`).
   - The next turn on the thread waits for the stopped turn to end
     (`waitForSettle`, `:673`, `:1586-1590`). The wait is at most 10 s plus
     15 s, then at most 15 s more for a process that closes.
   - A steer after a Stop is refused (`:1594`).
   - The release with the warning "Claude could not be confirmed stopped;
     its helper processes may still be running." stays (`:1125-1126`,
     `:1413-1417`).
   - Sections: 3.5 (the Claude row), 4.1. Problems: 1 and 2.
3. **Nothing that the CLI sends after a Stop is shown** (`8b015a5728`,
   v0.1.195). After `stopRequested`, the driver drops each `assistant` and
   `stream_event` message, and keeps the ids of their tool calls
   (`claude.ts:1146`, `:1157-1161`). The result of such a tool call emits
   no `item.completed` (`:1282`). The code comment: "nothing the CLI says
   before it reads the interrupt is shown, as a stopped process said
   nothing more". Inferred: a tool call that the CLI started before it
   read the interrupt can still run to its end, and the person does not
   see it. Section: 3.5. Problem: 2.
4. **The broker and its socket are gone** (`963b643762`, `8b015a5728`,
   v0.1.195). These files are deleted: `server/permission-proxy.ts`,
   `server/permission-proxy.test.ts` and
   `server/bot-box/ask-socket.linux.test.ts`. `brokerSocketPath` is deleted
   from `server/procs.ts` (it was at `:736-743` at `eb9059671`). The new
   file `server/drivers/claude-asks.ts` (161 lines) keeps the open asks of
   one process in memory:
   - A permission comes from the SDK callback `canUseTool`, which the
     driver always passes (`claude.ts:1014`, `claude-asks.ts:117-127`). A
     question comes from an MCP server that runs inside the server process
     (`claudeAskServer`, `claude-asks.ts:140-160`, `claude.ts:1013`).
   - A late ask: when the set is closed, or `isActive` is false, the ask
     gets the system reply at once (`claude-asks.ts:51`). `isActive` is
     false when no turn runs or when a Stop was asked (`claude.ts:961`).
   - A repeated id: the ask takes the tool call id of the CLI when it
     matches `/^[\w-]{1,128}$/` and no open ask has it. Else it gets a new
     UUID (`claude-asks.ts:37`, `:52`). So a repeated id is no longer
     denied. The question tool passes no id, so it always gets a UUID
     (`:153`).
   - An abort signal from the SDK withdraws an open ask with the system
     reply (`:57-64`).
   - Time limits: a permission has 15 minutes (`:46`, `:62`). A question
     has no limit (`:62`).
   - An answer of the wrong kind returns `false` (`:74-80`). `pause()` and
     `close()` answer each open ask as ended (`:84-91`).
   - The release text: "Claude's questions now reach you in Full access
     too." The comment at `claude.ts:814`: "Questions (ask_user) work in
     every mode; Full access skips approvals, not questions".
   - Sections: 3.9, 4.2, 4.3, 7, 8. Problems: 2 and 5.
5. **Close and dispose** (`963b643762`, v0.1.195). `closeSession` closes
   the asks, the elicitations and the tools, ends the input of the query,
   and calls `killCliTree` after 5 s (`claude.ts:591-606`). `finalizeClose`
   calls `killCliTree(child, 0)` and then closes the query (`:1410-1420`).
   The dispose order changed: it closes each session first, then stops
   the running turns, then calls `stopEngineTrees` (`:1764-1773`). At
   `eb9059671` it stopped the turns first. The 0600 files `settings.json`
   and `mcp.json` are in one private folder `<tmp>/omb-claude-*`
   (`:924-934`). `removePrivateTempDir` deletes the whole folder at the
   turn end (`:1108-1110`), so both files go. Sections: 3.4, 3.7, 8.
   Problem: 5.
6. **One-off Claude calls** (`963b643762`, v0.1.195). `runClaudeOnce`
   (`claude-sdk.ts:128-219`) runs one query for a background call. Its
   timer and its abort signal kill the tree (`:159-168`). After the query,
   it waits up to 3 s for the close, then calls `killCliTree` (`:214-217`).
   The background options are SDK options now
   (`server/drivers/claude-background.ts:13-28`). Section: 3.4. Problem: 1.
7. **Two engines retired** (`08555d2757`, `cf593b08db`, v0.1.194). The
   release text says the two engines become one SDK engine with no
   approval cards, and the old setups are not moved to it.
   - `server/process-room.ts` loses the extra task count of the retired
     native engine (a constant of 16 runtime threads, and `engineTasks`).
     Each engine now counts `ENGINE_TASKS` = 60 (`process-room.ts:12`,
     `server/engine-memory.ts:889`).
   - `ENGINE_PROCESS_KINDS` drops the two retired kinds and adds the SDK
     coding engine (`engine-memory.ts:57-58`).
   - `server/env-path.ts` drops the folders of the two retired installers
     from the search path.
   - Sections: 3.11, 4.1. Problem: 12.
   - All three bullets are wrong for the signed-in CLI engine (`grokAgent`) at `741b0e8684`.
     It came back in v0.1.196 with its extra task count, its kind and its
     installer folder (`9364a21d41`). Item 1 of the section "Changes in
     v0.1.196 to v0.1.198 (gap of batch 23)" has the lines (changed in
     v0.1.196).
8. **ACP read-write roots** (`8c372723c1`, v0.1.194). An ACP engine now
   starts with the read-write roots of its launch (`rw: launch.rw`,
   `server/drivers/acp/core.ts:528`). The process contract includes them,
   so a change of the roots starts a new process (`:923-925`). Section:
   3.4. Problem: 5.
9. **Credential strip in every letter case** (`29c1044b86`, v0.1.194).
   `stripCredentialEnv` drops each letter case of a credential name
   (`server/credential-env.ts:72-75`). ACP calls it for the engine
   environment (`acp/core.ts:342`). Claude strips `ANTHROPIC_API_KEY`
   with it (`claude.ts:130`). Section: 7 (the environment row). Problem: 5.
10. **Codex: a bot's MCP servers in the thread config** (`b13a408317`,
    v0.1.195). The comment: "Windows caps a command line at 32,767
    characters, about 40 proxied URL servers, so a bot's own servers go in
    the thread's config" (`server/drivers/codex-mcp-mount.ts:12-14`). The
    release text: "Codex on Windows starts with many MCP servers". The
    30,000-character check of `procs.ts` stays. Section: 3.1. Problem: 3.

**Lines that moved.** `server/process-room.ts` has no diff from
`ed8cb7278` to `eb9059671`, and `server/env-path.ts` has only a change in
place in that range. So their cites in this file move with the diff
`eb9059671..26a102f16`.

| File | Cite in this file | At `26a102f16` |
|---|---|---|
| `server/process-room.ts` (224 lines) | `:13-27`, `:29`, `:32` | `:12-18`, `:20`, `:23` |
| | `:43-45`, `:43`, `:65`, `:101` | `:34-36`, `:34`, `:56`, `:92` |
| | `:107-111`, `:134-150`, `:153-167`, `:162` | `:98-102`, `:125-141`, `:144-158`, `:153` |
| | `:175`, `:226-233`, `:228` | `:166`, `:217-224`, `:219` |
| `server/env-path.ts` | `:240-243` | `:236-239` |
| `server/drivers/acp/quiet-status.ts` | `DEFAULT_NO_SIGNS_STOP_MS` `:325` (at `ed8cb7278`) | `:332` (`:330` at `eb9059671`) |

The cites of `server/procs.ts` stay at `ed8cb7278`. The range deletes
only `brokerSocketPath`, after line 735. The cites of
`server/drivers/claude.ts` before this section stay at their old commits.
The statements that the range makes wrong give the new lines here and end
with "(changed in v0.1.195)".

The writer checked these commits too. They touch a file that this file
cites, but they change no statement of this file: `d860cd7ece` (driver
file sizes), `5ffaf742b3` (the hooks of the person reach a Claude turn
when `OMB_CLAUDE_USER_HOOKS=1`), `b9f47c2692` (the SDK coding engine on
the ACP core), `688e846e1d` (the update notice of the Claude CLI),
`6d3cc08439` (the plan checklist of a tool call in chat), `cb9919184f` (a bot moves mail),
`48ded2b7d6` (Antigravity hints), `2e921f6962` (ACP quiet status text),
`1e6e057382` (engine images), and `430f49b319` (privacy settings).

## Changes up to `68e42e6e61` (v0.1.198)

This section reads two commits of the range `2bd09a761d..68e42e6e61`
(batch 22): `8520873f20` (idle engines, caches and start-time checks sized
to a small Cloud) and `c84d30bc90` (a Cloud's wake). Each line number in
this section is at `68e42e6e61`. The problem numbers are the rows of
section 5 of [`../changelog.md`](../changelog.md), counted 1 to 17 as in
the section "Changes up to `54a74441f` (v0.1.190)".

A **small box** is a server whose memory is 2.5 GiB or less. The commit
text names the 2 GB Starter Cloud, which has no swap.

1. **One line for a small box, now 2.5 GiB** (`8520873f20`).
   - The line moved from `server/drivers/session-idle.ts`, where it was
     `1.5 * 1024 ** 3`, to `server/box-memory.ts:21-22`:
     `SMALL_BOX_BYTES = 2.5 * 1024 ** 3` and `isSmallBox(bytes)`, true at
     or below the line. `session-idle.ts` imports it and exports it again
     (`:17`, `:53`).
   - The comment (`box-memory.ts:19-20`): such a box "holds one engine
     working and little else". One warm engine with its MCP servers takes
     250 to 450 MB, and a browser 300 to 400 MB.
   - How the memory is measured (`box-memory.ts:12-17`, `:24-28`): the
     cgroup limit from `process.constrainedMemory()` when it is above 0
     and below `os.totalmem()`, else `os.totalmem()`. The value is read one
     time and kept. With no cgroup limit, a desktop computer of 2.5 GiB or
     less also counts as small (from reading).
   - The commit text: a 2 GB Starter Cloud was above the old line of
     1.5 GB, so "up to four idle engines stayed warm with no room limit".
   - Readers of the line at `68e42e6e61`: `session-idle.ts:48`, `:82`,
     `:85`, `:92`, `:118`, `:137`, `:253`; `server/data/engine.ts:103`;
     `server/drivers/claude-sign-in.ts:119`;
     `server/startup-model-catalog.ts:157`, `:228`;
     `server/thread-cache.ts:16`. At `2bd09a761d` only `session-idle.ts`
     read it.
2. **Idle engines on a small box** (`8520873f20`).
   - `SMALL_BOX_IDLE_ENGINES` is 1 (`session-idle.ts:109`), not 2. So the
     idle-engine cap is `OMB_IDLE_ENGINES_MAX` (1 or more), else 1 on a
     small box, else one for each 2 GiB from 4 to 8 (`:112-120`).
   - The idle time stays `SMALL_BOX_IDLE_MS`, 150,000 ms (`:54`), with no
     setting (`:82`). It now applies up to 2.5 GiB.
   - `idleEnginesAllowed` (`:88-93`): on a small box with less than half
     of its memory free, one idle engine. `keepWarm` applies it (`:137`)
     and then the cap (`:143`). So the one idle engine also closes "when
     room runs short" (commit text).
   - Engines that start before a message are never on a small box
     (`prestartAllowed`, `:251-255`). The longer idle time of an expensive
     engine is never on a small box (`:85`), nor the room beside an idle
     one (`roomBesideIdle`, `:47-49`). Its comment still says "a box under
     3 GB" (`:44-46`).
   - Tests: `server/drivers/session-idle.test.ts`, "keeps an idle engine
     two and a half minutes on a box of 2.5 GB or less, unless configured",
     "keeps one idle engine on a 2 GB box with room to spare, and several
     just above the small line", "is one idle engine per 2 GB between four
     and eight, one on a small box, or OMB_IDLE_ENGINES_MAX".
   - Sections: 3.7 (the idle column), 3.11 (the idle-engine cap), 7, 8
     (point 9). Problem: 12.
3. **Model lists at start, one at a time on a small box**
   (`8520873f20`). At start, each engine whose saved model list is older
   than 6 hours or from another build reads it again, and each such read
   starts the engine CLI (`server/startup-model-catalog.ts:13-15`,
   `:224`). The comment says that one read takes 190 to 300 MB for
   several seconds (`:154-155`). The list is read again also when the
   model config file of the engine is newer than the saved list (OpenCode
   only, `cb418fb010`, v0.1.196). Item 2 of the section "Changes in
   v0.1.196 to v0.1.198 (gap of batch 23)" has it (changed in v0.1.196).
   1. A larger box: as before, each refresh starts after the first engine
      read (`:158`).
   2. A small box: each refresh waits for the one before it in one queue
      (`smallBoxQueue`, `:133`, `:160-161`).
   3. The first refresh also waits for the start-up status read of all
      engines (`readAtStart`), at most `SMALL_BOX_CATALOG_WAIT_MS`,
      15,000 ms (`:132`, `:143-149`). The registry holds that read
      through `holdUntilStartupRead` (`server/harness/registry.ts:376-379`,
      `server/first-engine-read.ts:16-27`).
   4. The next refresh starts when this one ends, or after 15 s
      (`settledOrAfter`, `:136-140`, `:167`). So a slow refresh does not
      hold the queue for longer than 15 s.
   5. A turn that needs the list of its own engine calls
      `startupRefreshNow` (`:184-187`). That refresh then jumps the queue,
      and it also does not wait for the start gate of points 2 and 3
      (`Promise.race`, `:163`). Jumps run one at a time in their own
      chain, with the same 15 s release (`:151-152`, `:168`, `:171-176`).
   6. Only a refresh with a saved list goes through the queue. With no
      saved list the refresh starts at once, because the engine would
      offer no model until it ends (`:227-229`).
   - The four drivers call it in `sendTurn`: `server/drivers/claude.ts:656`,
     `server/drivers/codex.ts:346`, `server/drivers/pi.ts:373`, and
     `server/drivers/acp/core.ts:847` (only when no saved list offers the
     model of the turn).
   - Problems: 12 and 16. A turn on a small box can wait up to 15 s behind
     the jump of another turn (`:168`, `:173-175`, from reading).
4. **The Claude account read starts no engine on a small box**
   (`8520873f20`). `readClaudeAccount` takes `small`, by default
   `isSmallBox(boxMemory().bytes)` (`server/drivers/claude-sign-in.ts:116`).
   On a small box it skips `readClaudeInitializeAccount`, which starts a
   whole engine, 200 to 300 MB, "for the plan's name only" (`:117`, `:119`).
   Only `claude auth status` runs (`:120`). So the plan name of the account
   is not read on a small box. The caller is `server/drivers/claude.ts:1636`.
   Test: `server/drivers/claude-account-read.test.ts`, "reads only `auth
   status` on a small box, starting no engine for the initialize answer".
   Problems: 4 and 12.
5. **An Admin can tune the memory limits of one Cloud** (`8520873f20`). The
   allow-list of the Cloud supervisor now passes `OMB_BROWSER_MAX_RUNNING`,
   `OMB_IDLE_ENGINES_MAX`, `OMB_BACKGROUND_TEXT_MAX`, `OMB_THREAD_CACHE_MB`
   and `OMB_BOT_MEMORY_MAX_MB` to the server
   (`server/cloud-home-start.ts:78-82`). Each is unset by default. The
   commit text: the browser lever, the size of the browser cgroup and
   `OMB_TURNS_MAX_RUNNING` stay out. Test: `server/cloud-home.test.ts`.
6. **The start-up check of `messages.db` runs on its own thread**
   (`c84d30bc90`). It is not an engine process, but it is the first worker
   thread of the doctor. [`headless-server.md`](headless-server.md) section
   "Changes up to `68e42e6e61`" has it.

**Lines that moved** in `server/drivers/session-idle.ts` (280 lines). The
cites of section 3.11 were at `ed8cb7278`. At `68e42e6e61`, the doc comment
and the body of `idleEngineCap` are `:112-120`, the list and `keepWarm` are
`:122-144`, the call from `armIdleClose` is `:189`, the 10-minute default is
`:51`, and `UNWATCHED_IDLE_MS` (30 s) is `:233-234`. The header lines
`:15-16` do not move.

The writer checked these commits of the range too. They touch a file that
this file cites, but they are not part of this update: `5cb1bf1b0d` wraps
each engine in `withEngineGate` (`server/harness/registry.ts:20`, `:261`),
and `b376a3cea9` adds the capability `nativeImageInput` (`:732`). Other
readers own them. Batch 24 read `5cb1bf1b0d` for this file: item 3 of the
section "Changes in v0.1.196 to v0.1.198 (gap of batch 23)".

## Changes in v0.1.196 to v0.1.198 (gap of batch 23)

This section reads the range `26a102f16..68e42e6e61` (batch 24). The tags
v0.1.195 and v0.1.197 are on release branches, so some commits of the
range are main-branch copies of older commits (`progress.md`, batches 21
and 22). Each line number in this section is at `741b0e8684`. The problem
numbers are the rows of section 5 of [`../changelog.md`](../changelog.md),
counted 1 to 17 as in the section "Changes up to `54a74441f` (v0.1.190)".

`server/procs.ts`, `server/engine-stop.ts`, `server/engine-records.ts`,
`server/drivers/claude-asks.ts`, `server/drivers/claude-sdk.ts`,
`server/drivers/codex-warm.ts`, `server/drivers/codex-process.ts`,
`server/drivers/claude-keepwarm.ts` and `server/drivers/acp/host.ts` did
not change in this range.

1. **The signed-in CLI engine `grokAgent` is back, with a task count
   of its own**
   (`9364a21d41`, v0.1.196). The engine `grokAgent` that v0.1.194 retired
   is live again next to the SDK coding engine.
   - `engineTasks(driverKind)` gives `grokAgent` 60 + 16 + the number of
     CPUs, and each other engine 60 (`server/process-room.ts:14-21`). The
     comment says the 16 threads are "counted on top of the generic
     estimate, not measured" (`:14-16`). Test:
     `server/process-room.test.ts`, "counts [the engine's] runtime threads, a
     pre-warmed pool of 16 and a worker per CPU, beside every other
     engine's usual size".
   - Only the memory wrapper reads it, for the room of a new process
     (`server/engine-memory.ts:889`). The number of turns that a pids
     limit allows still divides by a flat 60 (`turnsUnder`,
     `process-room.ts:45`). Two other checks also use the flat 60: the
     first-frame watch (`engine-memory.ts:400`) and `shortOfRoom`
     (`:698`). The wrapper passes its own count to `admit` (`:943-945`). So on a 16-CPU server, one `grokAgent`
     turn holds 92 tasks in the room check, but the turn limit counts it
     as 60 (from reading).
   - The count is chosen by the name of the driver, not by a capability
     of the driver.
   - `ENGINE_PROCESS_KINDS` has `grokAgent` again
     (`engine-memory.ts:57`). The search path has `~/.grok/bin` again, on
     Linux and macOS and on Windows (`server/env-path.ts:32`, `:63`).
   - The table of retired drivers keeps only Cursor
     (`server/harness/registry.ts:142-143`). A saved `grokAgent` instance
     loads as a live engine again.
   - `grokAgent` does not use the retire path of item 2 of the v0.1.190 section.
     At `741b0e8684` seven ACP drivers set `restartOnMcpChange`:
     Antigravity, Cline, DeepSeek, Qwen, Hermes, Copilot and Command Code
     (`server/drivers/antigravity.ts:204`,
     `server/drivers/acp/cline.ts:120` and five more). The retire call is
     at `server/drivers/acp/core.ts:416`. At `54a74441f` there were eight:
     the Cursor driver, retired in v0.1.194 (`08555d2757`), was the eighth.
   - Sections: 3.11 (point 3), 4.1. Problems: 6 (a removal reversed after
     one release) and 12.
2. **A newer model config reads the model list again** (`cb418fb010`,
   v0.1.196). At a later start, a saved model list that is fresh and of
   this build is used with no read only when the model config file of the
   engine is not newer than the time of the list
   (`server/startup-model-catalog.ts:222-226`). Only OpenCode gives that
   time: the mtime of its `opencode.json`
   (`server/drivers/acp/opencode-go.ts:791-797`, through
   `acp/core.ts:363`). The saved list now carries the time when its read
   began, so an edit during the read still counts as newer at the next
   start (`startup-model-catalog.ts:118-126`, `:214-218`). Each such read
   starts the engine CLI (item 3 of the v0.1.198 section). Test:
   `server/startup-model-catalog.test.ts`, "stamps the saved list with the
   time its refresh began, so a config edit during the refresh still
   counts as newer". Problems: 4 and 15 (the config of the person changes
   what the bots get).
3. **A turn waits at the gate of its engine while the updater switches the
   engine copy** (`5cb1bf1b0d`, v0.1.198). The release text: "A coding
   engine's new copy takes over only while no turn on that engine is
   starting."
   - The registry wraps each instance in `withEngineGate`, inside the
     memory wrapper (`server/harness/registry.ts:261`). The gate
     (`server/engine-gate.ts`, 107 lines) has one turnstile for each
     driver kind.
   - A turn and an early start (`prestart`) pass `admit`
     (`engine-gate.ts:89-92`, `:104`). While a switch holds the gate shut,
     `admit` waits with no time limit of its own (`:43`). The switch opens
     the gate when it is done or failed (`server/engine-updates.ts:291-292`,
     `:330-331`). The step after the shut is local file work with no time
     limit: renames of the new copy, and for npm the removal of the staging
     folder (`server/engine-npm-update.ts:173-178`,
     `server/engine-standalone.ts:845-877`). So the wait usually lasts
     seconds (from reading, not measured).
   - The updater shuts the gate only when no turn runs on any bot and no
     process runs the engine copy (`engine-updates.ts:224-233`,
     `:248-260`, `server/index.ts:809`). It tries each 15 s for up to 10
     minutes (`engine-updates.ts:32-33`). A shut waits up to 60 s for the
     starts already let in, then opens again and gives up
     (`ENGINE_GATE_DRAIN_MS`, `engine-gate.ts:21`, `:57-61`).
   - A Stop of a turn that waits at the gate is recorded and does not end
     the wait (`:100-102`). The turn starts its engine on the new copy,
     and then gets the interrupt (`:93`). So a stopped turn still starts
     a process (from reading).
   - The memory wrapper admits the turn before the gate
     (`engine-memory.ts:951-956`). Where the turn gate is on, a turn that
     waits at the engine gate keeps its place in the turn gate (from
     reading).
   - The gate wraps only `sendTurn`, `interruptTurn` and `prestart`
     (`engine-gate.ts:84-105`). A keep-warm ping and a one-off background
     call of the same engine do not pass it (from reading).
   - Tests: `server/engine-gate.test.ts`, "holds a start while the
     engine's copy switches, and lets it go once the switch is done",
     "gives up a switch whose starts never settle by the drain deadline,
     and lets new turns start again", "stops a turn the person stopped
     while it waited at the gate, as soon as it starts".
   - Sections: 3.5 (the Stop path), 3.11 (a new wait before the driver).
     Problems: 1 (a wait with no limit of its own), 16 and 17 (the
     updater holds the turns).

The commits `9f2894e7fb` (the `versionCommand` probe of a custom ACP
engine), `b1eed9b1cb` (This computer for the SDK coding engine only at
Full access) and `61c2ebf2ef` (tests) touch a file that this file cites.
They change no statement of this file.

**Lines that moved** in `server/process-room.ts` (233 lines). The range
adds 1 line at `:4` and 8 lines after `ENGINE_TASKS`. The file has its
`ed8cb7278` numbers again, so the cites at `ed8cb7278` in sections 3, 4
and 7 are correct at `741b0e8684`. The cites "at `26a102f16`" in the
v0.1.195 section move like this:

| Cite at `26a102f16` | At `741b0e8684` |
|---|---|
| `:12` (`ENGINE_TASKS`), `:12-18` | `:13`, `:13-27` |
| `:20`, `:23` | `:29`, `:32` |
| `:34-36`, `:34`, `:56`, `:92` | `:43-45`, `:43`, `:65`, `:101` |
| `:98-102`, `:125-141`, `:144-158`, `:153` | `:107-111`, `:134-150`, `:153-167`, `:162` |
| `:166`, `:217-224`, `:219` | `:175`, `:226-233`, `:228` |

The cites of `server/procs.ts` (one line more after `:33`, `1257c5152e`)
and of `server/drivers/acp/core.ts` stay at the commits that they name.

## Changes up to `741b0e8684` (after v0.1.198)

This section reads the range `68e42e6e61..741b0e8684` (141 commits, not
merges, no tag yet). Each line number is at `741b0e8684`.
`server/procs.ts` changes only its version texts (`1257c5152e`), and
`server/engine-stop.ts`, `server/engine-records.ts`,
`server/process-room.ts`, `server/drivers/session-idle.ts`,
`server/drivers/codex.ts` and `server/drivers/claude-sdk.ts` do not
change.

1. **One more engine kind with its own processes** (`38138f8d0e`).
   MiniMax Code (`mcode acp`) is an ACP engine, and
   `ENGINE_PROCESS_KINDS` has `minimaxCodeAgent`
   (`server/engine-memory.ts:58`). It counts 60 tasks. Section: 3.11.
2. **A Claude ask that the SDK already withdrew opens no card**
   (`b31aa2c54f`). An ask whose abort signal fired before it came gets the
   system reply at once, as a late ask (`server/drivers/claude-asks.ts:51`).
   Before, such an ask opened a card. Its abort listener never ran,
   because the signal had fired already (`:61`, `:64`). So the card
   waited for the person, the 15-minute limit of a permission, or the end
   of the turn (from reading). Tests:
   `server/drivers/claude-asks.test.ts`, "does not open a permission card
   for an SDK callback whose signal already aborted", "settles an already
   cancelled native question without opening a card or inventing an
   answer". Sections: 3.9, 8 (point 6). Problems: 1 and 2.
3. **Keep-warm pings start more processes beside a busy bot**
   (`7724310fa8`, `e0c9e88c80`, `8a08cc1cba`). A keep-warm ping of Claude
   runs a forked CLI with the MCP servers of the bot, in the box of the
   bot, for up to 120 s (`server/drivers/claude-keepwarm.ts:9-16`, `:29`,
   `:168-175`). The window of a ping holds the idle engine of its thread
   (`server/cache-keepwarm.ts:214`, and 3.11 point 3 of the idle cap).
   - A turn in another thread of the same bot no longer delays a ping
     (`keepWarmBusy`, `cache-keepwarm.ts:66-72`, `server/index.ts:5166`).
     So a ping can start its process tree while the bot works in another
     thread.
   - A ping that read and wrote no tokens runs once more after 60 s
     (`cache-keepwarm.ts:146-149`, `:158-164`).
   - A turn that a person did not start, or a routine run, ends the
     window of its thread and releases the hold (`server/index.ts:5200`,
     `cancelThread`, `cache-keepwarm.ts:218-224`).
   - Sections: 3.11. Problem: 12.

Commits that touch a cited file and change no statement here:
`1257c5152e` (a reason code beside each English text of a version check,
and the Devin folder on Windows), `3cb7826dba` (a model name),
`da5d00b65c` (the Droid model list), `6e4b15e01c` (more than one turn at
a time for a local model server), `4632e41b01` (SIGHUP reloads
`config.json` on a headless POSIX server, and no longer ends it: for
[`headless-server.md`](headless-server.md)).

### Facts from the other readers of batch 24

The lead added these facts from the report of the reader of the engines
gap, and checked each cited line at `741b0e8684`. `server/procs.ts`
moved since the cites of 3.1 and 3.3 were written.

1. **Spawn options** (3.1 point 3): `windowsHide: true` on Windows and
   `detached: true` on all other systems are now at
   `server/procs.ts:435-436`. The run tag is at `:429-430`.
2. **The Windows tree kill** (3.3): the branch is now
   `server/procs.ts:681-716`. `taskkill /PID <pid> /T /F` is at `:699`,
   the timer at `:697`, the success path at `:700-705`, and the fallback
   to `child.kill()` at `:707-714`.
3. **The device-code sign-in stops the whole tree on Windows.**
   `stopChild` calls `killCliTree` first
   (`server/drivers/device-auth.ts:380-381`). So on Windows the sign-in
   CLI and its children stop with `taskkill /T`. Only when that fails does
   the code call `child.kill("SIGKILL")` on the root (`:385`).

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads the owned commits of batch 25 in the range
`741b0e8684..551b3a887f` (upstream main on 2026-12-08). The tag v0.1.199
(`e096d48b4c`) is in the range. Each line number is at `551b3a887f`.
Commit `2501e7f04d` moves about 300 lines of `server/index.ts` into
`server/routes/`. Each `index.ts` line here was found again at
`551b3a887f` by its text. These are partial reads of `index.ts`.
`server/procs.ts`, `server/engine-stop.ts`, `server/engine-records.ts`,
`server/process-room.ts`, `server/engine-memory.ts`,
`server/engine-gate.ts`, `server/drivers/session-idle.ts`,
`server/drivers/claude-keepwarm.ts` and `server/cache-keepwarm.ts` do not
change in the range.

1. **An engine starts while the person types the first message**
   (`bfefcb28e6`, v0.1.199).
   - The app can ask for a conversation before the first message:
     `POST /api/bots/:id/tasks` with `prepare: true`. The request must have
     `select: false`, no `cwd`, no `approvalMode` and a `sendId`
     (`server/routes/tasks.ts:213-216`, `:237`). The reply is
     `{prepared: <thread id>}` or `{prepared: null}` when the early start
     is not allowed (`:216`, `:271`).
   - The send of the first message uses the same `sendId`. It finds the
     conversation and switches to it (`land`, `:246-252`).
   - A closed blank chat removes its conversation:
     `DELETE /api/bots/:id/prepared-tasks/:tid` (`:207-208`).
   - The list of these conversations is `prepared-threads.ts`. A
     conversation stays out of each list while it has no message
     (`server/prepared-threads.ts:52-54`, `server/index.ts:2864`). It goes
     after 15 minutes (`PREPARED_TTL_MS`, `:9`), when there are more than
     8 (`:11`, `:48`), or at the next start of the server (`restore`,
     `:73-82`). A sweep runs each 60 s (`server/index.ts:12097`).
   - Before it removes a conversation, `retire` checks again that it has
     no message and no turn (`server/prepared-threads.ts:32-41`).
   - The list is in `prepared-threads.json`, mode 0600, with no fsync
     (`:30`, `server/index.ts:1655`).
   - Sections: 3.11. Problems: 1 and 2 (see the checks below).
2. **A conversation made ahead serves only the same folder**
   (`897e11112c`, not an owned commit, read for item 1). When the send
   has another project or a `cwd`, the route removes the conversation made
   ahead and makes a new one (`server/routes/tasks.ts:239-245`). Bots do
   not see a conversation made ahead (`server/index.ts:12209`, `:13043`,
   `:13706`).
3. **The early start now starts the slow tool servers too**
   (`bfefcb28e6`). The set of mounts that may start ahead adds the
   browser, the connected apps (`composio`) and this computer when its
   scope is `local-computer` (`STARTS_AHEAD`,
   `server/engine-prestart.ts:81-82`, `startsAhead`, `:84-88`).
   - The file comment lists what does not start ahead. This is a bot's
     first conversation, a launch that mounts another computer, a team
     member's own apps, the person's own Claude Code setup, a guest or
     tool-scoped turn, and a host with short memory (`:20-22`). The check
     of the person's own setup is `!input.mcpFromUserConfig` (`:87`).
   - The host refuses an early start for a bot that waits for an approval
     grant, over budget, at its thread limit, or on a closed engine
     (`server/index.ts:1655`). `prestartAllowed` does not change
     (`server/drivers/session-idle.ts:251`).
   - Sections: 3.11. Problem: 12.
4. **The last launch of each bot is kept across restarts**
   (`bfefcb28e6`, `d29f7bbd14`, both in v0.1.199).
   - The file is `engine-launches.json` (`server/index.ts:1652`). It holds
     at most 32 launches (`server/engine-prestart.ts:105`). It loads at
     start (`:109-110`) and saves on each change (`:184`, `:195`).
   - `redactLaunch` changes each bearer to a placeholder. It refuses a
     launch when a text still looks like a secret: a long hex value, an
     `sk-` key, a `Bearer` value, or a field whose name looks like a
     secret (`server/engine-prestart-saved.ts:21-25`, `:44-53`).
   - `d29f7bbd14` refuses each launch that mounts the bot's own MCP
     servers (`KEYED_SERVERS`, `:30`, `:45`). Its commit text says that
     their keys have names and shapes that no pattern can know. On load,
     such a launch is removed and the file is written again with fsync at
     once (`:79`, `:85`). A save waits 1 s, has no fsync and never throws
     (`:66`, `:99`).
   - Both commits are first in v0.1.199. So the keys reached the disk only
     on builds of `main` between the two commits, for about 7 hours.
   - Sections: 3.10 (what a restart reads), 4.3.
5. **Each Claude start is timed** (`bfefcb28e6`).
   - `turn.started` has `engineStart`: `"prestarted"`, `"warm"` or
     `"cold"` (`server/drivers/claude.ts:897`, `:900`, `:1544`,
     `packages/phone-protocol/src/runtime-events.ts:57`).
   - The first `init` of a process that did not start ahead sends
     `session.started.startup` with `initMs` and the time of each tool
     server (`server/drivers/claude.ts:1198`,
     `server/drivers/claude-startup.ts:15-20`,
     `packages/phone-protocol/src/runtime-events.ts:50`). The clock starts
     at the spawn (`server/drivers/claude.ts:1007`, `:1022`).
   - The tool servers write their first list time to a folder that the
     environment name `OMB_MCP_CLOCK_DIR` gives
     (`server/drivers/claude-startup.ts:8-13`,
     `server/drivers/claude.ts:935`). The bot box passes that name
     (`server/bot-box/env.ts:32`). The folder works because Claude Code
     2.1.337 passes its environment to its stdio servers
     (`server/mcp-start-clock.ts:2`).
   - A person's own server is counted as `custom`, never by its name
     (`server/perf/engine-start.ts:2`, `:20-24`).
   - `ensureCliVersion` now reads `claude --help` also at the first check
     (`server/drivers/claude.ts:460`).
6. **Pi and the chat driver call the built-in tool servers in process**
   (`37e62952ef`, v0.1.199).
   - Before, each built-in proxy (`agents-proxy`, `harness-mcp-proxy`)
     was a stdio child process. The commit comment says: up to six child
     processes for each turn (`server/drivers/pi-direct-mcp.ts:1-3`,
     `server/drivers/chat-direct-mcp.ts:1-4`).
   - Pi's MCP extension runs inside the Pi engine process
     (`server/drivers/pi-mcp-extension.ts:1-3`). It tries the in-process
     client first, else it starts a stdio child (`:715`).
   - The in-process client is not used for a person's own server, for
     this computer, or when `OMB_HARNESS_URL` is not set
     (`server/drivers/pi-direct-mcp.ts:177-180`). Its start limit is 8 s
     (`:50`).
   - `dispose` aborts each call that still runs (`:161-164`). The
     extension disposes each client at `session_shutdown`
     (`server/drivers/pi-mcp-extension.ts:850-852`). A harness request now
     ends at its time limit or at the abort of the call, which comes
     first (`server/harness-mcp-request.ts:66`, `:99`).
   - Sections: 3.1, 3.7. Problem: 12.
7. **A new Claude session has a title** (`3da8392808`, after v0.1.199).
   The driver gives the SDK a `title` for a new session only. A resume has
   no title (`server/drivers/claude.ts:1016`). The constant comment says
   that, with no title, Claude Code 2.1.337 makes a model call of its own
   (`generate_session_title`) from each message
   (`server/drivers/claude-sdk.ts:21-23`). The title is the product name.

Commits that touch a cited file and change no statement here: the
`server/index.ts` commits of the range other than those above (for
example `2501e7f04d`, which moves routes).

### The problems of the brief in these commits

| Problem | What the code does | Lines |
|---|---|---|
| A turn or a wait that does not end | Not found. A conversation made ahead goes after 15 minutes or at restart. An in-process call ends at its limit or at Stop | `server/prepared-threads.ts:9`, `:73-82`, `server/harness-mcp-request.ts:66` |
| The same work done or delivered two times, or lost | Not found. The `sendId` makes the prepare and the send one task. `retire` checks for a message and a turn before it removes | `server/routes/tasks.ts:237-253`, `server/prepared-threads.ts:32-41` |
| Sign-in to an engine, and engine CLIs that change | Two facts of Claude Code 2.1.337: it passes its environment to stdio servers, and it makes a title call when no title is given | `server/mcp-start-clock.ts:2`, `server/drivers/claude-sdk.ts:21-23` |
| The size of the tool list | Not in this file. See [`driver-contract.md`](driver-contract.md), "Changes up to `551b3a887f`" | |
| Usage and cost numbers corrected | A title call for each turn is gone for new sessions. A resumed old session was not checked (section 9) | `server/drivers/claude.ts:1016` |
| The person's own engine config reaches the bots | Not found. A launch with the person's own Claude Code setup never starts ahead | `server/engine-prestart.ts:87` |
| One slow or stuck part blocks all the others | The slow servers now start before the message. Whether the in-process agents handler blocks the Pi or server loop was not read (section 9) | `server/engine-prestart.ts:16-18` |
| The approval model changed | A prepare request takes no `approvalMode`. A later send with the same `sendId` gets the conversation made ahead, and its `approvalMode` is not applied | `server/routes/tasks.ts:213`, `:246-252`, `:264-265` |

The last row is a finding for the author. A send that asks for Ask on a
bot at Full access can get a conversation at the level of the bot. Whether
the app sends `approvalMode` after a prepare was not read (section 9).

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads the owned commits of batch 26 in the range
`551b3a887f..3597bf62b6`. The tags v0.1.200 (`a475ee0999`) and v0.1.201
(`3597bf62b6`, 2026-12-10) are in the range. Each line number is at
`3597bf62b6`. The main commit is `ccc00ac386` (v0.1.201 only). The three
commits of the SDK coding engine (`4110a54ce2`, `b0b1bb2148`,
`42a90fbdc0`, all in v0.1.200) are in
[`driver-contract.md`](driver-contract.md), "Changes up to `3597bf62b6`".
`server/procs.ts`, `server/engine-stop.ts`, `server/engine-records.ts`,
`server/process-room.ts`, `server/engine-gate.ts`,
`server/drivers/session-idle.ts`, `server/engine-prestart.ts`,
`server/engine-prestart-saved.ts`, `server/mcp-start-clock.ts`,
`server/drivers/claude-keepwarm.ts` and `server/cache-keepwarm.ts` do not
change in the range. `4110a54ce2`, `b0b1bb2148` and `42a90fbdc0` change
no older statement in this file. Item 7 adds the process facts of
`b0b1bb2148` and `42a90fbdc0`. The process fact of `4110a54ce2` is the
lock of the session store, which works across bridge processes
(`server/drivers/grok-build/agent-store.ts:163-218`). In its tests,
two Node child processes write to the folder of one agent at the same
time, and all 20 blobs are there
(`server/drivers/grok-build/agent-store.test.ts:159-184`, `:220-235`).
Four child processes that write four agents get four separate folders
under one store folder (`:130-157`). Each child ends with exit code 0
and no stderr.
Its facts are in [`driver-contract.md`](driver-contract.md), "Changes
up to `3597bf62b6`", item 2. No owned commit changes `src/` or
`electron/`. The UI was not read. `server/engine-memory.ts` changes in `706bcccac4`
and `f711f7bbf6`. Those commits are not owned here. Item 8 has the gate
facts of `706bcccac4` from another reader of this batch. `f711f7bbf6` was
not read (section 9).

In short: the pi driver now keeps one engine process for each
conversation between its turns, as the Codex driver does. A turn takes the
kept process only when its launch contract and its session match. The
driver can also start the process before the first message (prestart).
Kept pi processes join the shared idle-engine cap. A Stop still ends the
process. An end that is not confirmed now completes the turn when the
process exits after all. But a kept process whose end is not confirmed is
forgotten, and the next turn can start a second process on the same
session file.

1. **A kept pi process for each conversation** (`ccc00ac386`).
   - Before, each turn started its own process, and the turn end killed
     the tree (`pi.ts:525-541` at `551b3a887f`).
   - The flow of a turn now:
     1. `sendTurn` plans the launch (`launchFor`,
        `server/drivers/pi.ts:161-164`, `planPiLaunch`,
        `server/drivers/pi-launch.ts:73-131`).
     2. It waits for a prestart of the same conversation that still runs
        (`pi.ts:211`).
     3. A reset closes the kept process with the reason "context reset".
        Else `warm.take` asks for the kept process (`pi.ts:212`).
     4. `take` gives the process only when it is alive, not late, has the
        same contract and has the same session
        (`server/drivers/pi-warm.ts:89-100`, `sessionMatches`, `:61-62`).
        Else it closes the process. The reason is "exited", "never used",
        "launch contract changed" or "another session" (`:101-103`).
     5. The driver checks the busy slot again (`pi.ts:213-216`). Then it
        uses the kept process or spawns a new one (`:218`).
     6. A new process gets one `get_state` before the prompt. The driver
        checks that pi opened the session and the model of the launch
        (`openSession`, `pi.ts:168-180`). This wait has no time limit
        (`:168`, `:520`). After 20 s the chat gets a notice (`:50`,
        `:517`).
     7. At the turn end, `settle` keeps the process only after a good
        `end_turn` that pi itself ended, with no Stop and no dispose
        (`pi.ts:249`). `warm.keep` refuses when keeping is off, the
        process is dead, an MCP mount failed, or the conversation has a
        kept process already (`pi-warm.ts:67`). A process that is not
        kept is ended before `turn.completed` (`pi.ts:252`).
     8. A kept process gets an idle timer from the policy "PI"
        (`OMB_PI_SESSION_IDLE_MS`, `pi-warm.ts:34`, `:72`). The timer
        enters the shared idle-engine list (`armIdleClose`,
        `server/drivers/session-idle.ts:178-191`). The process closes
        with the reason "idle".
     9. A kept process that exits while idle is forgotten and ended
        (`pi-warm.ts:81-83`, `server/drivers/pi-process.ts:97-101`).
     10. A kept process that exits as a turn reaches it is started again
         one time on the same session (`pi.ts:509-513`, `:583-594`).
   - `OMB_PI_SESSION_KEEP=0` ends each process with its turn
     (`pi-warm.ts:10-11`). Only the server reads it, and a bot box does
     not get it (`server/bot-box/env.test.ts:33`).
   - Stop sets `stopRequested`, sends `abort` and settles the turn as
     `cancelled` at once (`pi.ts:285-291`). The process is not kept, so
     the turn end stops the tree as before.
   - `stopAll` closes each kept process and waits for each end that
     runs (`pi.ts:142-147`, `pi-warm.ts:111-113`). `dispose` sets
     `disposing` first (`pi.ts:740-747`).
   - The native log of the conversation records each close reason and
     the names of the contract fields that changed, never their values
     (`contractDiff`, `pi-warm.ts:15-31`, `:52`).
   - The file comment states a security invariant: a kept process never
     serves another conversation, another contract or another session
     (`pi-warm.ts:4-5`).
   - Sections: 3.5, 3.7, 3.11. Problems: 1, 2, 12.
2. **The launch contract** (`ccc00ac386`).
   - The contract is a JSON text of hashed fields. The fields are the CLI copy (path,
     change time and size), the arguments (model and thinking level), the
     folder, the MCP config without the server rank, the standing prompt
     without the team roster, the files of the agent folder and the
     environment (`pi-launch.ts:22-31`, `:79-98`).
   - The agent files are `settings.json`, `models.json` and `mcp.json`.
     The comment says that pi reads `auth.json` again on each request,
     so it is not in the contract (`:34-44`). Not verified against pi.
   - The model, the thinking level and the session go on the command
     line (`:79-82`, `:110-111`). The MCP config and the standing prompt
     are 0600 files in a private temporary folder (`:102-109`). The box
     may write only the session folder and that private folder (`:115`).
   - The comment of the commit says that pi 1.8.0 matches `--model`
     loosely. So `openSession` refuses a process that opened another
     model or another session (`pi.ts:176-178`). Test:
     `server/drivers/pi-lifecycle.test.ts:191-196`.
   - A new team roster does not change the contract. The kept process
     gets the roster as a note in the message (`pi-launch.ts:94-95`,
     test `server/drivers/pi-warm.test.ts:88-96`).
   - The standing prompt facts (`server/drivers/pi-prompt.ts`) belong to
     the context reader of this batch.
3. **Prestart for pi** (`ccc00ac386`).
   - The pi adapter now has `prestart` with `start`, `held`, `running`,
     `ready` and `drop` (`pi.ts:719-733`). Its only caller is
     `server/engine-prestart.ts:170`.
   - `prestartTurn` refuses during dispose, during a turn, when a kept
     process exists, for a tool selection, and for a mount that only the
     harness lists during a turn (`pi.ts:611-614`). That set is
     `OWN_LISTED_BY_HARNESS`: the browser, this computer, the data, the
     mail and the device servers
     (`server/drivers/claude-prestart.ts:14`). So the connected apps and
     the bot's own servers can start ahead on pi.
   - It spawns the process and opens the session with a limit of 30 s
     (`PRESTART_OPEN_MS`, `pi.ts:52`, `:621`). Then it keeps the process
     as a spare with its wait (`:616`, `:626`). The wait is 30 s for a
     new conversation and 3 minutes for an opened one
     (`session-idle.ts:238`, `:241`, `engine-prestart.ts:161`).
   - A spare that waited 5 s past its wait by the wall clock is not taken
     (`pi-warm.ts:13`, `:93`). `drop` closes a spare only while it has no
     turn (`pi.ts:632-634`, `:728-731`).
   - The idle-engine list closes spares before used engines
     (`session-idle.ts:104-105`, `:126-129`, `:214`).
   - Sections: 3.11. Problem: 12.
4. **A session cursor needs its file.** `piSessionPath` now returns null
   when the cursor file does not exist (`server/drivers/pi-session.ts:22-30`).
   The comment says that pi 1.8.0, given `--session` for a missing file,
   starts an empty session there. The turn then sends the conversation
   that the harness rebuilt (`recoveryText`, `pi.ts:209-210`). Test:
   `server/drivers/pi-session-recovery.test.ts:47-62`.
5. **The split of `pi.ts`.** The commit moves code to
   `pi-models.ts`, `pi-process.ts`, `pi-launch.ts`, `pi-prompt.ts` and
   `pi-warm.ts`. `pi.ts` has 750 lines now. The scan of sign-in masks
   reads the moved spawns in `pi-launch.ts` and `pi-models.ts`
   (`server/bot-box/sign-in-masks.test.ts`, diff of `ccc00ac386`).
6. **Old note checked: the MCP start clock in the bot box.** Item 5 of
   "Changes up to `551b3a887f`" holds. `OMB_MCP_CLOCK_DIR` is in the
   allow-list of the box (`server/bot-box/env.ts:32`). The two keys
   `OMB_MCP_LIST_CACHE` and `OMB_MCP_LIST_WAIT_MS` are server-only,
   because their saved answers are in the data folder of the server,
   which a box does not show (`server/bot-box/env.test.ts:10-12`). The
   clock file says that Claude Code 2.1.337 passes its environment to its
   stdio servers (`server/mcp-start-clock.ts:1-5`).
7. **The bridge process of the SDK coding engine** (`42a90fbdc0`,
   `b0b1bb2148`, both in v0.1.200).
   - The bridge now declares `sessionCapabilities.close`
     (`server/drivers/grok-build/bridge.ts:89-92`). The ACP core sends
     `session/close` only to an engine that declares it
     (`server/drivers/acp/core.ts:409-410`). The comment of the bridge
     says that a shared bridge gives the memory of a closed session back
     only at a close or at its exit. Before, closed sessions stayed in
     the process until it ran out of heap.
   - The bridge reads its stdin with `readStdioLines`, not with
     `node:readline` (`bridge.ts:120`). The end of stdin still closes all
     sessions and then exits the process (the `onClose` argument,
     `bridge.ts:137`).
   - `readStdioLines` splits only on `\n` (`server/stdio-lines.ts:1-41`).
     It decodes with `TextDecoder`, not with `node:string_decoder`
     (`:8`, `:23-25`). The comment says that `DecodeData` of
     `node:string_decoder` aborts the process (SIGABRT) on Node 24.22
     (`:3-4`).
   - The other facts of these commits are in
     [`acp-core.md`](acp-core.md), "Changes up to `3597bf62b6`", item 6.
8. **The engine-memory gate under a strict Cloud turn limit**
   (`706bcccac4`, not owned here, from the limits reader of this batch).
   - `strict` is true when the Cloud turn limit has the mode "on"
     (`server/host/cloud-turn-cap.ts:263`, `:272`). The two other modes
     are "off" and "report" (`:22`).
   - With `strict`, three rules of the gate change:
     1. `capped` and `laneHasRoom` count the turns of a lane like any
        other turn (`server/engine-memory.ts:356-366`, `:370-382`).
     2. Turns that are not the person's own hold at most N-1 places of
        a limit of N (`:363`, `:379`).
     3. `order` does not move a bot turn to the front after 5 minutes of
        waiting (`ages`, `:866-869`, `BOT_TURN_GIVES_WAY_MS`, `:47`).
   - `wake` is now public (`:875`). The Cloud limit calls it when the
     limit changes (`cloud-turn-cap.ts:313`).
   - `turnStarted` and `turnEnded` now tell a turn watch
     (`engine-memory.ts:467`, `:489`, `useTurnWatch` `:328`).
   - `useCloudTurnCap` gives the gate the Cloud limit on a Cloud home, and
     the plan's limit on a desktop app or a self-hosted server
     (`cloud-turn-cap.ts:311-316`). The server calls it once
     (`server/index.ts:2795`).
   - No change, lines moved by +3: the wrapper still picks engines by the
     driver-kind lists `ENGINE_PROCESS_KINDS` and `CHAT_RUNTIME_KINDS`
     (`engine-memory.ts:60-64`, `:900`). `ENGINE_DEFAULT_BYTES` is still
     700 MB (`:23`).

### The three cases of the brief

1. **A kept process that never ends.**
   - The bounds: the idle timer (`pi-warm.ts:72`), the shared cap and the
     sweep (`session-idle.ts:205-221`), the close at exit
     (`pi-warm.ts:81-83`), the late check after a sleep (`:93`), and
     `closeAll` at `stopAll` and `dispose` (`:111-113`).
   - The gap: `close` ignores the result of `end` (`pi-warm.ts:56-59`).
     When `killCliTree` cannot confirm the stop, `end` resets its promise
     so that a later call tries again (`pi-process.ts:152-157`). But
     `forget` already removed the entry and its idle timer
     (`pi-warm.ts:46-53`). Nothing calls `end` again. So the process can
     continue with no owner. Its private folder with the MCP config stays
     on disk, because only a confirmed end removes it
     (`pi-process.ts:152-156`). From reading, not run. Whether the
     restart sweep finds such a process was not checked (section 9).
2. **Two processes for one conversation.**
   - `take` closes a kept process that does not match and waits for the
     end (`pi-warm.ts:102`). It ignores the result. Then `sendTurn`
     spawns a new process (`pi.ts:218`). The new process gets
     `--session` on the same file only when the session still matches.
     This is the case for a changed contract, and for a late spare that
     was opened with a cursor (`pi-launch.ts:110`). For "another
     session" or a reset the new process opens another file, and for
     "exited" the old process is dead. So in those two cases, when the
     end was not confirmed, two pi processes can hold one session file. The comment says that
     "two never share the session" (`pi-warm.ts:88`). From reading, not
     run. How often it happens depends on how often `killCliTree`
     returns false.
   - `begin` starts a new process when the kept one is not `alive`
     (`pi.ts:509-512`). `alive` is false also while the child still runs
     with its stdin closed or its end begun (`pi-process.ts:104-106`).
     The old end is not awaited. Inferred, a narrow window.
   - Two prestarts of one conversation: `prestartTurn` does not check
     `spares` (`pi.ts:614`). But its only caller refuses when the
     conversation is reserved or `running` (`engine-prestart.ts:149`),
     and `running` includes the spares (`pi.ts:727`). So the only caller
     guards it.
   - Two turns of one conversation: the busy check at `pi.ts:189` comes
     before the awaits at `:184` (the model refresh), `:211` and `:212`.
     The check at `:213` runs again after them, and no await comes
     between it and `active.set` (`:311`). So a second turn gets the
     busy text and starts no process.
3. **A prestart with stale config.**
   - The contract finds each change in the fields above. A spare from a
     stale saved launch is closed with "launch contract changed", and
     the turn spawns its own process (test `pi-warm.test.ts:151-156`).
     The cost is one process that nobody used.
   - The agent folder of the instance is shared by its conversations.
     For a pick of a local host model, `ensurePiInjectModel` writes that
     host into `models.json` on each plan, also for a prestart
     (`pi-launch.ts:75`, `server/drivers/pi-models.ts:65-137`). The
     contract hashes `models.json` (`pi-launch.ts:34-44`, `:96`). So the
     first pick of a new local model, or a new address of the host,
     changes the contract of every launch of the instance. Each kept
     process of the instance then closes at its next turn with the field
     `agent:models.json`. Inferred, not run.

### Other facts of `ccc00ac386`

- **A stop that is not confirmed.** The turn emits a `runtime.error`.
  Then it attaches a new link that settles the turn when the process
  closes (`pi.ts:262-267`). The outcome stays the first one (`:234`).
  So `turn.completed` now comes when the process exits after all. If it
  never exits, the turn stays active, because only the completion
  deletes it (`:253-254`). A second Stop tries the end again, because
  `completion` is null again (`:263`).
- **Time limits.** A new process of a turn opens with no limit
  (`pi.ts:168`, `:520`). A prestart opens within 30 s (`:52`, `:621`).
  The prompt has 120 s (`:552`). A steer has 20 s (`:300`). An RPC
  request has 20 s by default (`pi-process.ts:123`).
- **The start kind.** pi sends no `engineStart` on `turn.started`
  (`pi.ts:603`). Only the native log records `took: "prestarted"` or
  `"kept"` (`pi-warm.ts:98`). So item 2 of "Changes up to `551b3a887f`"
  holds: only the Claude driver sends it.
- **What the host sees.** `hasSession` and `enginePid` read only the
  running turns (`pi.ts:717-718`). A kept idle pi process has no pid for
  the host. What the host does with that was not read.
- **Between turns**, the kept process cancels each select, confirm and
  input dialog of the extension (`pi-process.ts:164-187`).

### The problems of the brief in these commits

| Problem | What the code does | Lines |
|---|---|---|
| A turn or a wait that does not end | The open of a new turn process has no limit, as before. A prestart has 30 s. A stop that is not confirmed now ends the turn when the process exits | `pi.ts:168`, `:520`, `:52`, `:262-267` |
| The same work done or delivered two times, or lost | A kept process is never given to another conversation. After an end that is not confirmed, a second process can open the same session file | `pi-warm.ts:4-5`, `:102`, `pi.ts:218` |
| A secret or an access right in the wrong place | The MCP config and the prompt are 0600 files. A kept process that cannot be stopped keeps its folder after it is forgotten | `pi-launch.ts:102-109`, `pi-process.ts:152-156`, `pi-warm.ts:56-59` |
| Memory and the number of processes | Kept pi processes and spares join the idle-engine cap. A new local model on one conversation can close every kept process of the instance | `pi-warm.ts:72`, `session-idle.ts:178-191`, `pi-models.ts:65-137` |
| Sign-in to an engine, and engine CLIs that change | Two facts of pi 1.8.0: a loose match of `--model` and an empty session for a missing `--session` file | `pi.ts:176-178`, `pi-session.ts:22-30` |

### Lines that moved since `551b3a887f`

| Cited at `551b3a887f` | At `3597bf62b6` |
|---|---|
| `server/prepared-threads.ts:32-41` (`retire`) | `:33-45` |
| `server/prepared-threads.ts:52-54` (`hidden`) | `:56-58` |
| `server/prepared-threads.ts:73-82` (`restore`) | `:81-90` |
| `server/prepared-threads.ts:9`, `:30` | no move |
| `server/drivers/claude.ts:1198` (`session.started`) | `:1211` |
| `server/drivers/claude.ts:1544` (`engineStart: "cold"`) | `:1543` |
| `server/drivers/claude.ts:460`, `:897`, `:900`, `:935`, `:1007`, `:1016`, `:1022` | no move |
| `packages/phone-protocol/src/runtime-events.ts:50`, `:57` | `:52`, `:59` |
| `server/index.ts:1652`, `:1655` | `:1656`, `:1659` |
| `server/index.ts:2864`, `:12097` | `:2875`, `:12078` |
| `server/index.ts:12209`, `:13043`, `:13706` | `:12190`, `:13000`, `:13672` |

The `index.ts` lines were found again by their text (partial reads).
`3e5879251c` (not owned) adds `unlisted` to `prepared-threads.ts`
(`:59-62`). `retire` now marks the conversations that it removes, so a
list does not show them during the removal (`:32`, `:41-44`). The write
is still `durable: false` (`:30`).

Commits that touch a cited file and change no statement here:
`3ae5232968`, `c699f80144`, `03a0dc19fc` and `55e166825a`
(`server/drivers/claude.ts`), `c241ac559c` (`server/bot-box/env.ts`), and
the other `server/index.ts` commits of the range.

## 2. Files read completely

Kill the process tree, and Windows (subagent 1):

- `server/procs.ts` (735)
- `server/engine-stop.ts` (21)
- `server/kill-tree.test.ts` (326), `server/kill-tree-linux.test.ts` (248),
  `server/kill-tree-windows.test.ts` (73), `server/kill-tree-escaped.test.ts`
  (39)
- `server/procs-spawn-refused.test.ts` (40), `server/cli-lifecycle.test.ts`
  (339), `server/engine-handshake-pipe.test.ts` (56),
  `server/engine-handshake.ts` (62)
- `docs/plans/2026-08-18-002-fix-windows-pipe-name-collision-in-collision-tests-plan.md`
  (114)
- `docs/specs/steer-sigterm-audit.md` (93)

The process budget and memory (subagent 2):

- `server/process-room.ts` (233), `server/process-room.test.ts` (870)
- `server/process-limits.ts` (141), `server/process-shortage.ts` (35),
  `server/bot-thread-limits.ts` (36)
- `server/drivers/codex-process.ts` (132), its test (55)
- `server/idle-and-cap.test.ts` (216)
- `server/bot-memory-cap.ts` (460), `server/host/bot-memory-cap-host.ts` (35)
- `server/perf/process-health.ts` (181), its test (162)
- `server/engine-memory.ts` (954; 980 at `eb9059671`, where only `:440-480` and `:878-980` were read again)

The Stop path (subagent 3):

- `docs/specs/steer-vs-queue.md` (111)
- `server/host/person-stop.ts` (94), its test (75)
- `server/person-stops.ts` (70), `server/person-stops.test.ts` (135),
  `server/live-turns.ts` (30)
- `server/host/idle-threads.ts` (50), its test (124)
- `src/lib/stop-turn.ts` (106), `src/state/stop-turn-store.test.ts` (106)
- `shared/client-cancel.ts` (79), `src/components/CancelledTurnRow.tsx` (31)
- `server/person-stop.e2e.test.ts` (103),
  `server/stop-stops-helpers.e2e.test.ts` (50)
- `docs/plans/2026-08-18-001-fix-claude-turn-teardown-zombie-cards-plan.md`
  (135)

Teardown in each driver (subagent 4):

- `server/drivers/claude-keepwarm.ts` (240), `server/drivers/codex-warm.ts`
  (426)

The permission broker (subagent 5):

- `docs/plans/2026-08-18-001-fix-permission-broker-ask-id-collision-plan.md`
  (124)
- `server/permission-proxy.ts` (263), its test (445)
- `server/drivers/permission-command.ts` (134), its test (102)
- `server/drivers/claude-spawn-contract.ts` (35)

The main session:

- `server/engine-records.ts` (285)

The update to `68e42e6e61` (v0.1.198), one reader, read completely at
`68e42e6e61`: `server/box-memory.ts` (44), `server/drivers/session-idle.ts`
(280), `server/startup-model-catalog.ts` (232),
`server/first-engine-read.ts` (27). Read as diffs, with the changed lines:
`server/harness/registry.ts` (`:369-381`), `server/drivers/claude-sign-in.ts`
(`:112-128`), `server/drivers/claude.ts`, `codex.ts`, `pi.ts` and
`acp/core.ts` (one line each), `server/cloud-home-start.ts` (`:50-86`), and
the test diffs of `8520873f20`.

The update to `741b0e8684` (batch 24), read completely at `741b0e8684`:
`server/engine-gate.ts` (107), `server/startup-model-catalog.ts` (232),
`server/drivers/claude-asks.ts` (161). Read completely as diffs, with the
changed functions and their callers: `9364a21d41` (backend part:
`process-room.ts`, `engine-memory.ts`, `env-path.ts`, `harness/registry.ts`,
`runtime/capabilities.ts`, `index.ts`; the restored `acp/grok*.ts` files by
search only), `cb418fb010`, `5cb1bf1b0d` (`engine-gate.ts`,
`engine-updates.ts`, `harness/registry.ts`; `index.ts` by its changed
lines), `38138f8d0e`, `1257c5152e`, `b31aa2c54f`, `7724310fa8`,
`e0c9e88c80`, `8a08cc1cba`, `4632e41b01`, `9f2894e7fb`. Ranges at
`741b0e8684`: `server/process-room.ts` 1-45 and 226-233,
`server/engine-memory.ts` 55-58, 398-401, 535-538, 695-699, 875-975,
`server/engine-updates.ts` 20-35, 220-335, `server/cache-keepwarm.ts`
1-20, 60-72, 80-230, `server/drivers/claude-keepwarm.ts` 1-30, 110-180,
`server/index.ts` 809, 5160-5205, `server/harness/registry.ts` 136-145,
245-262, `server/drivers/acp/opencode-go.ts` 785-798.

Read in ranges (the large files):

- `server/drivers/claude.ts` (2,016): 1-60, 300-600, 760-1000, 1085-1100,
  1150-1836, 1935-2016
- `server/drivers/codex.ts` (1,585): 1-20, 400-440, 530-724, 1075-1210,
  1340-1375, 1545-1585
- `server/drivers/acp/core.ts` (1,573): 276-292, 385-560, 553-690, 806-860,
  1030-1060, 1300-1320, 1395-1440, 1530-1573
- `server/index.ts` (15,276): 2185-2270, 2336-2350, 4700-4870, 4915-4952,
  6085-6100, 6325-6380, 6438-6640, 7008-7023, 7500-7512, 14725-14760
- `server/routes/bot-messages.ts` (872): 100-200, 668-872
- `server/drivers/claude.test.ts` (5,117): 225-433, 676-766, 3093-3302,
  3810-4150, 4255-4590
- `server/drivers/codex.test.ts` (4,630): 2691-2727, 3495-3885, 4406-4524
- `server/drivers/acp/acp.test.ts`: 2203-2240, 2439-2462, 3227, 3505-3536
- `server/drivers/pi.ts`: 230-252, 500-572, 915-935
- `server/testing/fake-claude-cli.ts`: 1-12, 80-95, 150-172, 850-1072,
  1360-1415
- Smaller ranges:
  - `server/drivers/session-idle.ts`: 1-21, 108-200
  - `server/contracts.ts`: 253-382
  - `server/env-path.ts`: 240-451 (only the lines that a search found)
  - `src/components/Composer.tsx`: 425-455, 515-530, 920-946
  - `src/components/ChatView.tsx`: 650-660, 808-816, 1010-1028
  - `src/state/store.tsx`: 2022-2028, 2726-2734, 3194-3205
  - `src/locales/en.json`: the keys in section 5

The update to `551b3a887f` (2026-12-08, batch 25) read these files
completely at `551b3a887f`: `server/engine-prestart-saved.ts` (104),
`server/prepared-threads.ts` (86), `server/drivers/claude-startup.ts`
(20), `server/drivers/pi-direct-mcp.ts` (200),
`server/drivers/chat-direct-mcp.ts` (198) and `server/perf/engine-start.ts`
(85). It read the diffs of `bfefcb28e6`, `d29f7bbd14`, `3da8392808` and
`37e62952ef`, and these ranges at `551b3a887f`:
`server/engine-prestart.ts` 1-30 and 78-92 (and the lines that a search
found), `server/routes/tasks.ts` 179-272, `server/drivers/claude-sdk.ts`
18-23, `server/drivers/pi-mcp-extension.ts` 1-14 and 845-853,
`server/bot-cwd.ts` 45-56, and the `server/index.ts` lines that a search
found (1652, 1655, 2864, 12082, 12097, 12209, 13043, 13706).

The update to `3597bf62b6` (2026-12-11, batch 26) read these files
completely at `3597bf62b6`: `server/drivers/pi-warm.ts` (116),
`server/drivers/pi-process.ts` (188), `server/drivers/pi-launch.ts`
(134), `server/drivers/pi-models.ts` (197), `server/drivers/pi-prompt.ts`
(26), `server/drivers/pi-session.ts` (30), `server/drivers/pi.ts` (750),
`server/drivers/claude-prestart.ts` (64), `server/engine-prestart.ts`
(236), `server/drivers/pi-warm.test.ts` (172) and `server/stdio-lines.ts`
(41). It read the whole diff of `ccc00ac386`, with its tests and fakes,
and these ranges at `3597bf62b6`: `server/drivers/session-idle.ts` 60-275,
`server/prepared-threads.ts` 25-94, `server/bot-box/env.test.ts` 1-14,
`server/mcp-start-clock.ts` 1-10, and the `server/index.ts` lines that a
search found (1656, 1657, 1659, 2875, 12078, 12190, 13000, 13672).

## 3. How it works

### 3.1 Start an engine process (`spawnCli`, `procs.ts:406-468`)

1. The program name is resolved first (`resolveCli`, `procs.ts:32-34`). On
   Windows, `server/env-path.ts:240-243` turns a `.cmd` or `.bat` shim into
   the program that it wraps. Node refuses a `.cmd` without `shell: true`
   since CVE-2024-27980, and the reference never uses `shell: true`, because
   `cmd` would break the JSON in the arguments.
2. On Windows, a command line longer than 30,000 characters throws
   `ENAMETOOLONG` before the start (`procs.ts:37-57`, `:413`). The Windows
   limit is 32,767 (`procs.ts:1-3`).
3. Options: `windowsHide: true` on Windows. `detached: true` on all other
   systems, so the engine leads its own session and group (`procs.ts:429-430`; at `741b0e8684` `:435-436`, see "Facts from the other readers of batch 24").
4. On Linux and macOS, the environment gets `OMB_ENGINE_TAG` with the run tag
   of this server (`procs.ts:423-428`). Windows gets no tag.
5. On Linux and macOS:
   - the child goes into the set `cliGroups`. Only a child in this set ever
     gets a signal to its group (`procs.ts:448`, comment at `:59`: "a plain
     child may share ours, so never signal its group").
   - its start time is read at once and kept with its pid (`procs.ts:449-456`).
     Linux reads field 22 of `/proc/<pid>/stat` (`:102-107`). macOS runs `ps`
     with a 2 s limit (`:68-84`).
   - `recordEngine` writes a record file for the restart sweep (`:457`, see
     3.10).
6. A stdin error is ignored (`procs.ts:465-466`). On Windows, a write between
   `taskkill` and the close of the pipe errors later and would crash the
   server.
7. A start that the system refuses (EAGAIN, EMFILE, ENFILE, ENOMEM) goes to
   the process budget (`procs.ts:433-445`, see 3.11).
   `describeSpawnFailure` (`procs.ts:583-602`) gives the text for the person:
   no room, a working folder that is gone, not installed, not executable, or
   too much launch data for Windows.

`execCli` (`procs.ts:512-553`) is for short commands. It starts no group.
When it has a time limit, it records the root and kills the tree with
`killCliTree(child, 0)` at the limit plus 2 s (`:546`).

### 3.2 Kill a process tree on Linux and macOS (`killCliTree`, `procs.ts:604-668`)

1. A second call for the same child gets the same promise (`procs.ts:606-607`).
2. A child with no pid counts as stopped: `true` (`:609`). A pid of 1 or
   less, or the pid of the server, gives `false` (`:610`).
3. `captureCliTree` (`procs.ts:174-187`) finds the descendants and keeps each
   pid with its start time:
   - Linux walks `/proc/<pid>/task/<tid>/children` (`:189-209`). If the walk
     can have missed a process, it reads all processes instead (`:211-238`).
     The walk can miss a process when a task list is hidden, a thread is a
     zombie, a parent changed, or a parent pid was reused.
   - macOS always reads all processes with `ps -A`.
   - A gateway daemon that left on purpose is skipped (`:134-158`, Linux only).
4. If the tree is already gone, return `true` (`:661`).
5. Send SIGTERM (`signal`, `:636-647`):
   1. capture the tree again.
   2. send the signal to each tracked descendant, the deepest first. Before
      each signal, read the process again. Its start time must be the same.
      A reused pid gets no signal (`:281-291`).
   3. send the signal to the group (`process.kill(-pid)`) when the root still
      runs, or when its start time matches exactly (`:640`).
   4. if the group signal fails and the root still runs, signal the root only.
6. Wait up to `timeoutMs` (default 5,000 ms). Check each 25 ms or on `exit`
   (`:657`, `:708-718`). At the end, one extra check, because a timer can run
   before Node reads the exit (`:652-656`).
7. Send SIGKILL in the same way, and wait 1,000 ms more (`:663-667`).
8. "Gone" means all of these (`settled`, `:624-635`):
   - the root exited.
   - each tracked descendant is gone, is a zombie, or has a new start time.
   - the group answers `ESRCH` to `kill(-pid, 0)`, or its leader pid now has a
     new start time. On Linux only, a group whose only members are zombies
     also counts (`linuxGroupOnlyExited`, `:253-269`). This is for a server
     that runs as process 1 in a container, where nobody collects zombies.
9. The result:
   - `true`: the whole tree is gone. The promise stays cached, so a late call
     cannot signal a reused pid. The record file is deleted (`:615-616`).
   - `false`: the stop is not confirmed. The cache entry goes, so a retry can
     run.

The longest time is `timeoutMs` + 1 s. A process that left the group (for
example with `setsid`) is stopped only if a capture saw it while it was still
a descendant.

### 3.3 Kill a process tree on Windows (`procs.ts:670-705`; at `741b0e8684` `:681-716`, see "Facts from the other readers of batch 24")

1. If the root already exited, return `true` at once (`:670`). The
   descendants are not checked.
2. Run `taskkill /PID <pid> /T /F` (`:688`). There is no graceful step.
3. One timer of `timeoutMs` gives `false` (`:685`). A `close` event gives
   `true`.
4. When `taskkill` succeeds, wait for the `exit` of the root, not for its
   pipes. A caller can rename the executable at once (`:690-694`).
5. When `taskkill` fails, call `child.kill()` and wait for `exit` too
   (`:696-703`). `taskkill /T` also fails when one process of the tree could
   not be stopped. That process can hold the pipes, so `close` never comes.
   This is the fix for "taskkill /T fails" (v0.1.140, commit `2bd074d3a`).
   Before it, Codex reported "did not shut down after termination was
   requested" on each turn.

Windows has no tree capture, no record file, no restart sweep and no pid
reuse check (`procs.ts:424`, `:448-463`).

### 3.4 The graceful helper (`stopEngineTree`, `engine-stop.ts:11-21`)

1. End the stdin of the engine. For a stream-JSON engine, the end of input
   is the signal to exit.
2. Wait up to 500 ms for the exit (`ENGINE_EOF_GRACE_MS`).
3. Call `killCliTree` with 1,500 ms (`ENGINE_TERM_GRACE_MS`).
4. The longest time is about 3 s. The comment gives the reason for step 3:
   "the MCP servers and tools it started lead no group of their own and stay
   behind otherwise" (`:8-10`).

`stopEngineTrees` stops several trees at the same time and returns `true`
only if all are gone (`:18-21`).

Callers: Claude when its spawn settings change or at dispose
(`claude.ts:1192`, `:2011`), and ACP when a session closes or at dispose
(`acp/core.ts:398`, `:430`, `:1568`). At `54a74441f`, an ACP driver with
`restartOnMcpChange` (eight drivers, now with Antigravity, and seven at
`741b0e8684`, without Cursor) retires the
child instead, with `stopEngineTree(child, 0, 5_000)`, and the next turn
waits for it (`acp/core.ts:387-397`, `:421-423`, `:1058-1064`, commit
`be32e53f6`) (changed in v0.1.190). The retire call is at `acp/core.ts:416`
at `741b0e8684`. Claude Stop and Codex call
`killCliTree` directly. `docs/comparison.md:85` (ours) says "Stop: close
stdin, then terminate the group, then kill". That is true only for these
callers. At `26a102f16`, Claude calls `stopEngineTree` when its spawn
settings change and at dispose (`server/drivers/claude.ts:912`, `:1772`).
Its one-off calls kill the tree with `killCliTree` (`claude-sdk.ts:159-168`,
`:214-217`) (changed in v0.1.195).

### 3.5 Stop, from the button to the process

`queue-and-steer.md` §3.9 has the queue side. `driver-contract.md` §3.5 has
the outcome of each driver.

1. The person presses the Stop button of the composer
   (`Composer.tsx:928-943`) or of the chat head (`ChatView.tsx:1014-1026`).
   The store calls `sendStop` (`store.tsx:2730-2732`).
2. The client drops a second press within 1 s (`stop-turn.ts:12`, `:65-69`).
   It sends `POST /api/bots/:id/interrupt` with `{threadId, turnId?}`
   (`:72-75`). `turnId` is the running turn that the client learned from
   `turn.started` (`:26-35`).
3. The route checks the body (`bot-messages.ts:801-818`). A Stop for a turn
   that is not the live turn answers `200 {ok: true, outcome:
   "already-stopped"}` and stops nothing (`:824-825`, fence
   `person-stops.ts:53-55`).
4. `stopThreadForPerson` (`host/person-stop.ts:52-64`):
   1. reads `idleThreads.stopping` before anything else (see the error paths
      below).
   2. marks the stop with the person who pressed it, stops the goal and the
      hand-offs.
   3. awaits `interruptDirectThread`.
   4. frees the thread if no engine held the turn.
5. `interruptDirectThread` (`index.ts:2229-2245`) marks the request message
   `requestCancelled`, cancels a dispatch that has not started, and awaits
   `adapter.interruptTurn(threadId)` of the engine that runs the turn
   (`:2243`). The route has no time limit around this await.
6. The driver acts on the process:

   | Driver | Graceful step | Then | Time before the kill |
   |---|---|---|---|
   | Codex | `turn/interrupt` (`codex.ts:653-656`) | Polls 15 ms for the end, then always `killCliTree(child)` (`:657-664`) | 750 ms for the request, up to 750 ms of polls, then 5 s after SIGTERM, then 1 s |
   | Claude (until v0.1.194) | None | `closeSession` ends stdin, and `stopSession` calls `killCliTree` at once (`claude.ts:1776-1783`, `:835-841`) | 5 s after SIGTERM, then 1 s |
   | Claude (changed in v0.1.195) | `query.interrupt()` of the SDK (`claude.ts:1581`) | After 10 s, or when the interrupt call fails, `closeSession` and `stopSession` (`killCliTree`) (`:1572-1579`) | 10 s for the interrupt, then 5 s after SIGTERM, then 1 s |
   | ACP | `session/cancel` (`acp/core.ts:1042-1055`) | After 5 s, `endUncancelled` closes the session (`stopEngineTree(child, 5000, 5000)`, `:430`). If the process still has other sessions and the close is not confirmed, it fails their turns and calls `killCliTree(host.child)` (`:434-451`) | 5 s for the cancel. Then 5 s of end-of-input grace, 5 s after SIGTERM and 1 s. Or the default 5 s after SIGTERM and 1 s for a shared process |
   | pi | `abort` (`pi.ts:563-568`; at `3597bf62b6` `:285-291`, which also sets `stopRequested`) | The turn end kills the tree (`pi.ts:525-541`; at `3597bf62b6` a stopped turn never keeps its process, `:249`, `:252`) (changed in v0.1.201) | 5 s after SIGTERM, then 1 s |

7. Codex sets `stopRequested` before its first `await` (`codex.ts:647-649`).
   So the close handler settles the turn as `interrupted`, not as a crash
   (`:1145-1148`). The comment gives the reason: "killing first surfaced
   routine stops as 'codex exited null (signal SIGTERM) before
   turn/completed'" (`:643-644`).
8. When the turn ends, the server writes one row "You stopped this."
   (`index.ts:6338-6344`, `person-stops.ts:58-70`). The turn is filed as
   `cancelled`, not failed (`index.ts:6651`, `:6677`).

The reference has no capability flag that chooses a graceful or a hard stop.
Each driver decides inside `interruptTurn`. ACP reads its agent profile
(`support.cancelMeta`, `acp/core.ts:1045`), not the name of the driver.

Error paths:

- **No turn runs.** The driver does nothing (`codex.ts:1552`). `PersonStops`
  records nothing (`person-stops.ts:15`).
- **Stop two times.** The client drops the second press. Codex keeps a flag
  `interruptRequested` (`codex.ts:645`, `:650-652`). `killCliTree` returns the
  same promise.
- **A chat marked busy with nothing running** (v0.1.151, commit `1d72099d5`).
  `idleThreads.stopping` is read before the interrupt. If no engine held the
  turn, it frees the thread after the interrupt, unless a newer turn started
  meanwhile (`host/idle-threads.ts:42-48`). Freeing settles the turn, sets
  the thread idle and drains the queue (`:26-32`). The watchdog frees such
  threads each 60 s (`index.ts:4939`).
- **The kill is not confirmed.** Codex retries 12 times, each 5 s
  (`codex-process.ts:80-87`), then completes the turn (`codex.ts:681-686`). It
  keeps the ownership of the thread while the stop is uncertain (test
  `codex.test.ts:3854`). Claude emits "Claude could not be confirmed stopped;
  its helper processes may still be running." one time and releases the turn
  (`claude.ts:1645-1650`, at `26a102f16` `:1125-1126` and `:1413-1417`). pi emits a `runtime.error` and sends no
  `turn.completed` (`pi.ts:528-546`). At `3597bf62b6` pi still emits the error, then settles the turn when the process exits after all (`pi.ts:262-267`) (see "Changes up to `3597bf62b6`") (changed in v0.1.201).
- **A system stop** (watchdog, limits) goes through `turnStops`, not
  `personStops`, so it is not shown as the stop of the person
  (`index.ts:7016`, `:7023`).
- **A Stop of a turn that waits at the engine gate** (from v0.1.198). The
  gate records the Stop and passes it to the driver, which has no turn yet.
  The turn waits until the updater ends its switch, starts its engine, and
  then gets the interrupt (`server/engine-gate.ts:93`, `:100-102`, at
  `741b0e8684`) (changed in v0.1.198).

### 3.6 Steer and queue never kill (`docs/specs/steer-sigterm-audit.md`)

1. `steer-vs-queue.md:62-65` (criterion b): no steer or queue path may call
   `killCliTree` during a turn. `:66-71` (criterion c): the SIGTERM error must
   not be reachable from steer, queue or Stop.
2. The audit lists three Codex kill sites: the catalog probe, the identity
   probe, and the turn funnel `terminate()` (`audit:14-27`). The callers of
   `terminate()` are `stop()`, the teardown after `settle()`, and two
   relaunches before `turn/start` was accepted.
3. Its "static proof" (`audit:61-78`) says that `steerActiveTurn`, the steer
   route, the drain and `steer-queue.ts` call no kill and no interrupt.
4. Now: `steerActiveTurn` (`codex.ts:705-721`) refuses when the turn settled,
   was abandoned, has a stop requested, or its child exited. Else it sends one
   `turn/steer` with a 10 s limit. The steer route calls only
   `adapter.steer` (`bot-messages.ts:389`, `:422-423`). A search of
   `steer-queue.ts` finds no kill.
5. One path from a steer can still stop a turn (not kill it): "person first".
   A steered message with no answer after 60 s of tool time stops the turn
   and queues the message again (`index.ts:7022-7023`, `:7233`,
   `queue-and-steer.md` §3.4).

The audit's line numbers are out of date. For example, it cites
`index.ts:17028`, and the file now has 15,276 lines. The facts still hold.

### 3.7 Teardown when a turn ends

| Driver | Process life | Normal turn end | Error or Stop | Idle |
|---|---|---|---|---|
| Claude | One for each thread, kept between turns (`claude.ts:1-2`) | No kill. The broker pauses, temp files go, `turn.completed`, the idle timer starts (`:1348-1365`) | Sign-in or update needed, or team tools failed: `closeSession` (`:1359-1360`). Stop: 3.5 | `closeSession`: end stdin, then `killCliTree` after 5 s (`:861-879`). The time is 10 min by default, 30 s for a chat nobody looks at (`session-idle.ts:51-56`, `:229-235`). At `68e42e6e61`, 150 s on a box of 2.5 GiB or less (`session-idle.ts:54`, `:82`) (changed in v0.1.198) |
| Codex | One `app-server` for each conversation. Kept only after a good turn (`codex.ts:679-680`) | Kept: no kill. Not kept: `stop()` without `turn/interrupt`, then `killCliTree`, and `turn.completed` waits for it (`:638-686`) | Same as not kept | `armIdleClose`, then `killCliTree` (`codex-warm.ts:288-297`, `:324-342`). `OMB_CODEX_SESSION_KEEP=0` ends each process with its turn (`:261`) |
| ACP | One for each conversation, or shared by up to 6 sessions (`acp/core.ts:285`, `:533-537`) | No kill. The idle timer starts (`:500-522`) | Stop: 3.5 | Last session on the process: `stopEngineTree(child, 5000, 5000)` (`:430`). Shared: `session/close`, and the process is recycled 60 s later (`:456-466`). At `54a74441f`, a driver with `restartOnMcpChange`, now with Antigravity, retires the last process with `stopEngineTree(child, 0, 5_000)` (`acp/core.ts:421-423`) (changed in v0.1.190) |
| pi | One for each turn. At `3597bf62b6`, one for each conversation, kept only after a good turn (`pi.ts:249`, `pi-warm.ts:66-85`) (changed in v0.1.201) | End stdin, `killCliTree`, and `turn.completed` only after the kill is confirmed (`pi.ts:525-541`). At `3597bf62b6`, kept: no kill. Not kept: the same end (`pi.ts:252`) | Same | None. At `3597bf62b6`, `armIdleClose` with the policy "PI", then the end (`pi-warm.ts:72-73`). `OMB_PI_SESSION_KEEP=0` ends each process with its turn (`:11`) (see "Changes up to `3597bf62b6`") |

Order of events at a normal Claude turn end (`claude.ts:1537`, then
`:1341-1365`):

1. The `result` frame comes (`:1537`). If steers wait, the result is held for
   2 s, or until 30 s of silence (`:1593-1611`).
2. `settle` sets `settled` and clears the timers (`:1341-1349`).
3. `broker.pause()` answers each waiting ask with a system reply
   (`:1350`, see 3.9).
4. The MCP config and the system prompt file are deleted (`:1351-1354`).
5. `session.turn = null` and `active.delete` (`:1355-1357`). From now, a new
   ask gets "the turn ended".
6. `turn.completed` is emitted (`:1363`).
7. The idle timer starts if the process is alive (`:1364`).

At `26a102f16` the order is the same, but `asks.pause()` takes the place of
`broker.pause()`, and the turn end removes the private folder with the
settings and the MCP config (`claude.ts:1107-1110`). The input of the query
takes the place of stdin, and an idle close still kills the tree 5 s after
the end of input (`:603-605`) (changed in v0.1.195).

The drivers write no rows. They keep memory maps and emit events. The server
writes the rows (not traced here, see section 9).

The zombie-cards plan (`docs/plans/2026-08-18-001-fix-claude-turn-teardown...`)
no longer describes the code:

- **The bug** (plan lines 24-26): `settle()` closed the broker but did not
  kill the child. `net.Server.close()` keeps open connections, so a late ask
  became a card for a turn that had ended. The answer then returned
  "unavailable".
- **The plan**: kill the child in `settle` (U1) and add a `closed` flag to the
  broker (U2).
- **The code now**: U1 was replaced by the retained process, so `settle` does
  not kill. U2 is there, and a second guard was added: `isActive()`
  (`claude.ts:482-487`, see 3.9). The test mode `result-then-hang` no longer
  exists in `fake-claude-cli.ts`.
- The plan says `killCliTree` sends SIGTERM only, with no SIGKILL
  (`plan:35`, `:52`). The code now sends SIGKILL after the grace (3.2).

### 3.8 The engine exits by itself during a turn

- **Claude** (`finalizeClose`, `claude.ts:1642-1769`):
  1. kill what is left of the tree with `killCliTree(child, 0)`. The MCP
     helpers can outlive the root (`:1644-1650`).
  2. a stop was requested: settle `interrupted`.
  3. a result was held: settle it.
  4. else retry only if `mayResendTurn` allows it (`:1673-1674`). It refuses
     when the engine already answered or streamed text. This is "A Claude
     turn is never sent twice" (v0.1.150). An assistant frame sets
     `answered` (`:1487`).
  5. else emit "claude exited N before result" with the last 300 characters
     of stderr, and settle `exit_before_result` (`:1754-1760`).
  At `26a102f16`, `finalizeClose` is at `claude.ts:1410-1528`. It also
  closes the query after the kill, and a failed kill closes the asks
  (`:1413-1418`). A relaunch emits `turn.started` again (`:1544`) (changed
  in v0.1.195).
- **Codex** (`codex.ts:1139-1166`): an exit by a signal (out of memory,
  SIGKILL) is final. A relaunch happens only before `turn/start` was
  accepted (`:1159-1162`).
- **ACP** (`acp/core.ts:835-848`): `exit_before_result`, with no retry. A
  prompt that the engine accepted is never sent again (`:1422`).

### 3.9 The permission broker: one ask, a late ask, a repeated id

This subsection describes the broker up to v0.1.194. At `26a102f16` the
broker, `permission-proxy.ts` and the socket are gone. The asks of Claude
go through `server/drivers/claude-asks.ts` inside the server process.
Item 4 of the section "Changes up to `26a102f16` (v0.1.195)" gives the new rules (changed in v0.1.195).

The broker is `createPermissionBroker` (`claude.ts:441-593`). Only the Claude
driver has it. Codex and ACP get requests on their own JSON-RPC stream.

1. **Connect.** The engine starts the helper `permission-proxy.ts` as an MCP
   server from `--mcp-config` (`claude.ts:1098`). The helper connects one time
   to the socket of its session (`permission-proxy.ts:101-102`).
   - The socket path digests `botId\0threadId` (`claude.ts:414-421`).
     POSIX: `<data>/perm-<tag>.sock`. Windows: the named pipe
     `\\.\pipe\<name>-perm-<server pid>-<tag>` (`procs.ts:729-735`).
   - On POSIX the socket gets mode 0600. If `chmod` fails, the broker refuses
     that path (`claude.ts:528-542`). If no path binds, the broker throws
     (`:562-563`).
2. **Ask.** The helper sends one JSON line `{t: "ask", id, kind?, tool,
   input}` with `id = randomUUID()` (`permission-proxy.ts:141`, `:212`,
   `:224`).
3. **Three guards**, in this order (`claude.ts:475-497`):
   1. the broker is closed: answer with `systemEndedReply` at once.
   2. no turn is active (`isActive()` is `Boolean(sessions.get(threadId)?.turn)`,
      `:1224`): the same answer. The comment: "A retained process keeps its
      proxy connection between turns; late asks fail closed."
   3. the id is already waiting: log it with `JSON.stringify` (the id comes
      from the client), and deny with "<name>: duplicate ask id —
      skipping this request." (`:346`, `:489-497`). The first ask stays as it
      was.
   
   The broker always answers, and never drops a line. The reason
   (`:476`): "permission-proxy.ts resolves only on an answer, so a drop hangs
   the tool".
4. **Wait.** The ask goes into `pending` with a `finish` function
   (`:498-514`). A permission ask gets a 15-minute timer, and the time-out
   denies it (`:448`, `:511`). A question has no timer.
5. **Show.** `onAsk` emits `request.opened` (`claude.ts:1224-1253`). The
   server answers it alone (a grant, full access, the safety floor) or shows
   a card (`index.ts:6438-6575`).
6. **Answer.** The person answers through
   `POST /api/threads/:id/respond` (`bot-messages.ts:672-796`), then
   `answerRequest` (`index.ts:4742-4818`), then `broker.answer`
   (`claude.ts:571-577`). An unknown id, or an answer of the wrong kind,
   returns `false`. The card then says "Couldn't deliver that answer"
   (`index.ts:4800-4815`).
7. **Once only.** `finish` runs only if `pending.delete(askId)` succeeds
   (`claude.ts:500`). A second answer does nothing.
8. **Turn end.** `drain()` finishes each waiting ask with
   `systemEndedReply` and source `system` (`claude.ts:564-569`):
   - a permission: `deny`, "<name>: the turn ended".
   - a question: `answer`, "<name>: the turn is ending — wrap up."
     (`:348-352`).
   
   `drain()` runs from `pause()` at the turn end, and from `close()` at a
   Stop, an idle close or a failed start.
9. **The helper side.** It takes an answer only on the connection that sent
   the ask (`permission-proxy.ts:63-66`). A system answer to a question is
   not taken as words of the person (`:146-149`). If the connection drops,
   each waiting ask is denied (`:74-81`).

The repeated-id plan (`docs/plans/2026-08-18-001-fix-permission-broker-ask-id-collision-plan.md`):
`pending` belongs to the broker, not to one connection. A second
`pending.set` replaced the first ask, and the answer to one ask then deleted
the other. That left a card that nobody could answer (`plan:15`, `:21`). The
cause can be a UUID collision or a bad client on the socket (`plan:27-34`).

The Windows pipe plan (`docs/plans/2026-08-18-002-...`): four tests had thread
ids that gave the same 8-character tag. Windows keeps a pipe name for a short
time after `close()`, so the next `listen()` failed with `EADDRINUSE`. The plan
changed only the tests. Later, commit `927d91c1e` put a digest of the thread
id into the name. Now the broker also tries two names with random suffixes
(`claude.ts:423-438`).

Codex and ACP make the request id on the server (`codex.ts:806`,
`acp/core.ts:619`), so they need no repeated-id guard. Both finish their
open asks at the turn end (`codex.ts:671`, `acp/core.ts:500-508`). Between
turns, ACP answers a request with `cancelled` (`acp/core.ts:524-531`), and a
kept Codex process refuses a request with JSON-RPC error -32601
(`codex-warm.ts:129-133`).

### 3.10 The restart sweep (`server/engine-records.ts`)

Engines lead sessions of their own, so nothing stops them when the server
dies (`engine-records.ts:1-2`).

1. At start, a server makes a random tag of 32 hex characters, and a folder
   `<data>/engine-runs/<tag>/` with mode 0700. It writes `server.json` with
   its pid, start time, boot id and pid namespace (`:149-163`).
2. Each engine that `spawnCli` starts gets the tag in its environment
   (3.1). Its children inherit it. A record file `<pid>.json` with the pid
   and start time is written (`:236-254`).
3. The record goes when `killCliTree` confirms the tree gone (`:257-260`), or
   when the child exits and its group is gone (`:241-245`).
4. At a clean exit, if no recorded group still runs, the server writes the
   file `clean` (`:264-281`).
5. The next server reads each earlier folder (`sweepRun`, `:183-228`):
   - `clean` exists: delete the folder.
   - the earlier server was on another boot or in another container: delete
     the folder (`:173-175`).
   - the earlier server still runs, or its state is unknown: leave it.
   - the earlier server is dead: find what it left (`leftBehind`,
     `:126-144`). It takes a recorded leader with the same start time. It
     also takes a process with the earlier tag in the group or session of a
     recorded leader. At `54a74441f`, a macOS start time is compared word by
     word, because `ps` pads a day of one digit. Before, on days 1 to 9 of
     a month, no leader matched, and the sweep left the engines of a
     crashed server alive (`engine-records.ts:105-112`, `leftBehind` at
     `:124-143`, commit `81c25e30c`; the effect is inferred) (changed in
     v0.1.190).
6. Send SIGTERM, wait up to 1.5 s, read again, send SIGKILL, wait up to 1 s
   (`:216-226`).
7. The sweep never touches these (`:136-143`):
   - a process with the tag of this server.
   - a process that started after this server.
   - an agent-browser daemon.
   - a daemon that moved to a session of its own.

   Nothing is found by name.
8. Windows: off (`:10`, `:150`).

### 3.11 How many engine processes can run

The reference has five separate gates and one watchdog. A turn must pass
each gate, in this order. At `68e42e6e61` a sixth wait comes after the
turn gate and the room check: the gate of the engine copy, which holds a
turn while the updater switches the copy (`server/engine-gate.ts:43`,
item 3 of the section "Changes in v0.1.196 to v0.1.198 (gap of batch
23)") (changed in v0.1.198).

1. **Threads for each bot** (`bot-thread-limits.ts:5-30`). A thread here is a
   conversation, not an OS thread. The limit is 16 where the memory gate is
   on. Else it is one for each 2 GiB of memory, from 3 to 16. The Starter
   plan has 1. A direct send at the limit gets HTTP 409 `thread_limit`
   (`index.ts:7508-7509`). Other paths queue it. At `54a74441f`, room turns
   of one bot in different room threads also run at the same time, and
   they count in this limit (`roomTurnBlocked`, `index.ts:4150-4153`,
   commit `8c0b3a33d`) (changed in v0.1.190).
2. **The turn gate** (`engine-memory.ts:317-344`, `admit` `:533-567`). The
   limit is the lower of the plan limit and the server limit. The server
   limit is the lower of memory / 700 MB and the pids limit / 60 tasks
   (`process-room.ts:43-45`). A turn over the limit waits in a queue with
   **no time limit**. It ends only on abort. At `eb9059671` a newer turn
   on the same thread also ends the place of the earlier turn in the
   memory wrapper (`server/engine-memory.ts:932-934`) (changed in
   v0.1.193). The person gets a notice at once
   and each 10 minutes (`engine-memory.ts:40`, `:547-558`). The queue puts
   the work of the person first, and bot work that waited 5 minutes
   (`:836-845`). The gate is on only for a Cloud host, a container with a
   limit, or a set `OMB_TURNS_MAX_RUNNING`. It is off in the desktop app
   (`process-room.ts:226-233`).
3. **Room for a new process** (`engine-memory.ts:738-783`).
   - Memory: one engine counts as the average PSS of engines that ran 30 s,
     from 300 MB to 1,500 MB, and 700 MB before the first measure.
   - Processes: `ProcessBudget.short()` (`process-room.ts:107-111`). One
     engine counts 60 tasks, a browser 170, one more session 40, the server
     40 (`:13-27`). A margin of 10 % (at least 32) stays free (`:43`). At
     `741b0e8684` the engine `grokAgent` counts 60 + 16 + the number of CPUs
     in this check, but the turn limit still counts it as 60
     (`process-room.ts:14-21`, `:45`, `engine-memory.ts:889`) (changed in
     v0.1.196).
   - When there is no room, the gate stops the engine that was idle longest,
     or waits. The only task is never held back (`engine-memory.ts:772`).
4. **Codex start slots** (`codex-process.ts:6-67`). At most `max(2, CPUs)`
   Codex processes start at the same time. The reason (`:6-7`): each one
   starts its MCP servers, and many at once push those calls past their
   time limits. The wait has no time limit and ends only on Stop. The slot
   goes back when `turn/start` is accepted (`codex.ts:1369`).
5. **Browser room** (`process-room.ts:134-150`). A browser waits up to 20 s,
   then the tool gets the text `BROWSER_NO_ROOM`.

One more limit is for engines that wait between turns, not for new turns.
**The idle-engine cap** (`session-idle.ts:113-151`) runs "On every host"
(`:15`), so also in the desktop app:

1. Each retained engine that goes idle (a Claude session, a kept Codex
   process, an ACP session, and at `3597bf62b6` a kept pi process, `pi-warm.ts:72`, changed in v0.1.201) enters one list, the least recently used first
   (`:125-139`, called from `armIdleClose`, `:186`).
2. The cap is `OMB_IDLE_ENGINES_MAX` when it is 1 or more. Else it is one for
   each 2 GB of memory, from 4 to 8, and 2 on a computer with 1.5 GB or less
   (`:116-121`). The comment says each idle engine "holds 250 to 450 MB with
   its MCP servers" (`:114-115`). At `68e42e6e61` the cap is 1 on a box of
   2.5 GiB or less (`session-idle.ts:109`, `:118`, `server/box-memory.ts:21`),
   so a 2 GB Starter Cloud now keeps one idle engine, not four (section
   "Changes up to `68e42e6e61`", item 2) (changed in v0.1.198).
3. Over the cap, the engines whose conversation nobody looks at close first,
   then the least recently used (`:138`). An engine with a turn or a
   keep-warm hold is never closed (`:134`).
4. Where the turn gate is on, the room for memory and processes can close
   more idle engines first, spares before used ones (`:135-137`).
5. The next turn of a closed conversation starts a new process and resumes
   the session by its id (`:15-16`).

Test: `session-idle.test.ts:238` "closes the least recently used idle engines
past the cap, on a box with room to spare".

How the budget learns from EAGAIN (`process-room.ts:153-167`):

1. Each refused start counts by its code.
2. EAGAIN, EMFILE, ENFILE or ENOMEM: nothing new starts for 30 s
   (`SHORTAGE_HOLD_MS`, `:29`).
3. EAGAIN when the container shows no number for `pids.max`: the limit
   becomes the lower of the old learned limit and the current count, at
   least 64 (`:162`).
4. 30 minutes after the last refusal, the learned limit is dropped
   (`LEARNED_FOR_MS`, `:32`, `:101`). It does not grow back in steps.
5. The state is in memory only.

An ACP engine that writes a thread-start failure on stderr before its first
answer counts as EAGAIN too (`acp/host.ts:206-209`, `host-fault.ts:16-27`).

The watchdog (`engine-memory.ts:609-664`) runs each 2 s while an engine
runs. When free memory is low, it stops these, in this order:

1. the engine that was idle longest.
2. browsers that no turn uses.
3. one busy engine, with SIGKILL. The work of a bot goes before the work of
   the person, and the newest first.

A new engine that wrote nothing in 90 s while
the server is short of room gets SIGKILL (`:388-411`). The memory cap for
one bot (`bot-memory-cap.ts`) only logs, unless `OMB_BOT_MEMORY_MAX_MB` is
set.

### 3.12 The problems of `changelog.md` section 5 in this code

| Problem | What the code does | Where |
|---|---|---|
| Process control on Windows | `taskkill /T /F` with a fallback that counts the exit of the root. `.cmd` shims resolved without a shell. A command-line limit of 30,000. Pipe names with the server pid and random suffixes (no pipe at `26a102f16`, changed in v0.1.195). No tree capture, no pid reuse check, no sweep. Codex puts a bot's MCP servers in the thread config, under the 32,767 cap (v0.1.195) | `procs.ts:670-705`, `env-path.ts:240-243`, `procs.ts:37-57`, `claude.ts:423-438`, `codex-mcp-mount.ts:12-14` |
| Memory and the number of processes | Five gates and a watchdog (3.11). The three lines of `changelog.md` §7 are still correct | `codex-process.ts:11`, `bot-thread-limits.ts:5-18`, `process-room.ts:13-45` |
| A turn or a wait that does not end | The turn gate and the Codex slot wait with no limit. From v0.1.198, the engine gate waits with no limit while the updater switches a copy, and a Stop does not end that wait (`engine-gate.ts:43`, `:93`, `:100-102`). A question ask has no limit (also at `26a102f16`, `claude-asks.ts:62`). The Stop route awaits `interruptTurn` with no limit. A stop that is not confirmed: Codex retries for 60 s, pi sends no `turn.completed` (at `3597bf62b6` pi sends it when the process exits after all, `pi.ts:262-267`, changed in v0.1.201). At `26a102f16`, a Claude start-up has a limit of 5 minutes (`claude.ts:293`) | `engine-memory.ts:533-567`, `codex-process.ts:35-54`, `claude.ts:511`, `index.ts:2243`, `pi.ts:528-546` |
| The same work done two times, or lost | An ask is finished once. A repeated id is denied (at `26a102f16` it gets a new UUID, `claude-asks.ts:52`, changed in v0.1.195). A late ask is answered, never dropped. A turn is not sent again after an answer. The `turnId` fence keeps a second Stop off the next turn. At `26a102f16`, nothing that Claude sends after a Stop is shown (`claude.ts:1157-1161`) | `claude.ts:500`, `:489-497`, `:475-488`, `:1673-1674`, `person-stops.ts:53-55` |

Items of the release notes that this code does not have: "EPERM unlink"
(v0.1.57, the Antigravity installer) and the data folder lease after a
reused pid (v0.1.83, v0.1.138, `electron/data-dir-lease.mjs`). Nobody read
them (section 9).

## 4. The data

### 4.1 Time limits and sizes

| Name | Value | Where |
|---|---|---|
| Grace after SIGTERM (`killCliTree` default) | 5,000 ms | `procs.ts:605` |
| Wait after SIGKILL | 1,000 ms | `procs.ts:667` |
| Poll while waiting | 25 ms | `procs.ts:657` |
| End-of-input grace (`stopEngineTree`) | 500 ms | `engine-stop.ts:5` |
| SIGTERM grace (`stopEngineTree`) | 1,500 ms | `engine-stop.ts:6` |
| Kill after a short command's limit | limit + 2,000 ms | `procs.ts:510`, `:546` |
| Handshake of an ACP probe | 30,000 ms | `engine-handshake.ts:6` |
| Codex `turn/interrupt` grace | 750 ms (twice) | `codex.ts:653-660` |
| Codex retries of an unconfirmed kill | 12 × 5,000 ms | `codex-process.ts:80-87` |
| ACP time before a forced end | 5,000 ms | `acp/core.ts:1047-1050` |
| Claude close: stdin end, then kill | 5,000 ms | `claude.ts:878` (`:605` at `26a102f16`) |
| Permission ask time-out | 15 min | `claude.ts:448` (`claude-asks.ts:46` at `26a102f16`) |
| Claude wait for an interrupt before the kill (from v0.1.195) | 10,000 ms | `claude.ts:296` |
| Claude start-up limit (from v0.1.195) | 5 min | `claude.ts:293` |
| Next Claude turn waits for a stopped turn (from v0.1.195) | up to 10 s + 15 s, then up to 15 s for a close | `claude.ts:1586-1590` |
| Claude one-off call: wait for the close before the kill (from v0.1.195) | 3,000 ms | `claude-sdk.ts:214-217` |
| Restart sweep: SIGTERM wait, SIGKILL wait | 1,500 ms, 1,000 ms | `engine-records.ts:216-226` (`:211-221` at `54a74441f`) |
| ACP retire of a `restartOnMcpChange` driver (at `54a74441f`): end-of-input grace, SIGTERM grace | 0 ms, 5,000 ms | `acp/core.ts:391` |
| Windows command-line limit | 30,000 characters | `procs.ts:37` |
| Hold after a refused start | 30 s | `process-room.ts:29` |
| Life of a learned pids limit | 30 min | `process-room.ts:32` |
| Tasks for one engine, browser, session, server | 60, 170, 40, 40 | `process-room.ts:13-27` |
| Tasks for one `grokAgent` engine (from v0.1.196) | 60 + 16 + CPUs, in the room check only | `process-room.ts:14-21` (at `741b0e8684`) |
| Drain of the engine gate before a switch (from v0.1.198) | 60,000 ms | `engine-gate.ts:21` |
| Updater: wait for a free engine before a switch (from v0.1.198) | each 15 s, up to 10 min | `engine-updates.ts:32-33` |
| Codex start slots | `max(2, CPUs)` | `codex-process.ts:8-12` |
| Threads for each bot | 3 to 16, Starter 1 | `bot-thread-limits.ts:5-30` |

### 4.2 The broker wire format (one JSON object for each line)

This format is history: the broker is gone at `26a102f16`. The asks of
Claude now stay in the server process and have no wire format of their
own (changed in v0.1.195).

```json
{"t": "ask", "id": "<uuid from the helper>", "kind": "question", "tool": "ask_user", "input": {}}
{"t": "answer", "id": "<same id>", "behavior": "allow", "message": "...", "source": "user", "always": true}
```

- `kind` is absent for a permission (`permission-proxy.ts:224`).
- `behavior` is `allow`, `deny` or `answer`. `source` is `user`, `timeout`
  or `system` (`claude.ts:341-342`). `always` is sent only with `allow`
  (`:506`, `:575`).
- The late-ask reply and the repeated-id reply have no `source`
  (`:478`, `:485`, `:494`).

### 4.3 What is stored

- `<data>/engine-runs/<tag>/server.json`: `{pid, start, boot, ns}`, mode 0600
  (`engine-records.ts:158`; `:157` at `54a74441f`).
- `<data>/engine-runs/<tag>/<pid>.json`: `{pid, start, at}`, mode 0600
  (`:240`).
- `<data>/engine-runs/<tag>/clean`: an empty file (`:277`).
- `<data>/perm-<tag>.sock`: the socket, mode 0600, deleted at close
  (`claude.ts:529-542`, `:587-589`). Gone at `26a102f16` (changed in
  v0.1.195).
- `<tmp>/omb-claude-*/settings.json` and `mcp.json`: mode 0600, the folder
  deleted at the turn end (`claude.ts:924-934`, `:1108-1110`, from
  v0.1.195).
- Everything else is in memory: the tracked trees (`linuxTrees`), the cached
  stop promises (`stopping`), the broker map `pending`, the process budget,
  the turn gate queue and the Codex slots.
  (changed in v0.1.199: two more files are on disk,
  `<data>/engine-launches.json` and `<data>/prepared-threads.json`, both
  mode 0600. See "Changes up to `551b3a887f`", items 1 and 4.)

## 5. The UI

- **Stop button**: a square button in the composer while the thread is busy
  (`Composer.tsx:524-526`, `:928-943`). Label key `chat.stopTurn` "Stop this
  turn", title `chat.stop` "Stop". A second button is in the chat head, but
  not in the simple head (`ChatView.tsx:1014-1026`).
- **Stopped row**: `CancelledTurnRow` shows "You stopped this."
  (`chat.turnStoppedByYou`), "{name} stopped this." or "Stopped"
  (`CancelledTurnRow.tsx:9-12`). The client shows it before the server row
  comes, if its own Stop reached a turn (`stop-turn.ts:95-106`).
- **No room**: `chat.notice.outOfProcesses` "There is no room to start
  another program ({code}), so this task could not run. Nothing was sent to
  the AI. It starts again by itself when there is room." (`en.json:10435`).
- **Waiting for room**: `server.room.wait`, `server.room.turns` and
  `server.memory.wait`, with the number running and the number ahead
  (`en.json:355-363`). `server.queued.capacity` for the thread limit
  (`:391`).
- **Codex slot**: "Waiting for a free Codex slot: N Codex runs are starting
  on this computer." This text is in the code, not in a locale file
  (`codex.ts:423`).
- **Approval card after the turn ended**: a late ask opens no card. A card
  that was open when the turn ended is settled with source `system`. A
  question card is settled only by an answer of the person
  (`packages/phone-protocol/src/ask-question.ts:62-65`).

## 6. The tests

Process tree (real processes):

- `kill-tree.test.ts:49`: the root and a grandchild die (all systems).
- `kill-tree.test.ts:92`: a detached helper that ignores SIGTERM dies after
  the root exits (Linux).
- `kill-tree.test.ts:227`: a root that ignores SIGTERM gets SIGKILL. A second
  call gets the same promise (not Windows).
- `kill-tree.test.ts:289`: a plain child that is not in `cliGroups` never gets
  a group signal.
- `kill-tree.test.ts:305`: when signals are denied, the result is `false` in
  less than 1.5 s, and a later retry gives `true`.
- `kill-tree-escaped.test.ts:25`: a grandchild that left the group and
  ignores SIGTERM dies within 3 s (POSIX).

Process tree (mocked system):

- `kill-tree-linux.test.ts:97-170`: signals go to the deepest first. A reused
  pid or a reused root group gets no signal. An unreadable process gives
  `false`. Each case runs with and without the children files.
- `kill-tree-linux.test.ts:181-231`: the fallback to a read of all processes
  when the children files can be incomplete.
- `kill-tree-windows.test.ts:26-73`: `taskkill` before and after the exit, no
  exit, and no callback. **No test covers the `taskkill` failure path**
  (`procs.ts:696-703`).

Stop and steer:

- `codex.test.ts:3729`, `:3755`, `:3771`, `:3805`: a steer, a refused steer
  and a steer that times out keep the child alive. A `killCliTree` spy sees
  no call.
- `codex.test.ts:3822`, `:3838`: Stop goes through the protocol with no
  signal error. The kill after the grace still settles `interrupted`.
- `steer-e2e.test.ts:702-843`: a Codex steer, a room steer and a room Stop
  leave no "SIGTERM" in messages or stderr.
- `cli-stop.e2e.test.ts:12`: the task stays busy until a helper that ignores
  SIGTERM is gone. All pids die within 10 s. The next send works.
- `person-stop.e2e.test.ts:13`: one stopped row, no failure row, the queued
  message runs and is not cancelled.
- `idle-threads.test.ts:50-106`: Stop frees a busy chat that no engine
  holds, and never frees a newer turn.
- `person-stops.test.ts:97-106`: the `turnId` fence.
- `stop-turn.test.ts:37`: a double click sends one Stop.

Teardown:

- `claude.test.ts:3093`: a turn after Stop waits for the old process.
- `claude.test.ts:3218-3302`: a tree that is not confirmed gone still
  settles once as `interrupted`, warns once, and frees the session.
- `claude.test.ts:3917`: dispose stops the whole tree of a retained engine,
  with a grandchild (POSIX).
- `claude.test.ts:4045`: a turn is never sent again after an answer.
- `codex.test.ts:3698`: no child survives `stopAll`, or a SIGKILL of the root
  while idle.
- `codex.test.ts:2691-2727`: an unconfirmed exit still completes after the
  retries.

Permission broker:

- `claude.test.ts:4403-4512`: a repeated id on the same connection or on a
  second connection is denied. One `request.opened`. The first ask can
  still be answered. An id is accepted again after it was answered.
- `claude.test.ts:3165-3209`, `:3829-3851`, `:4514-4578`: after Stop, between
  retained turns and after close, a late ask gets "the turn ended" or "wrap
  up", opens no card, and its answer returns `unavailable`.
- `claude.test.ts:239-278`: thread ids with the same start, and two bots with
  the same thread id, get different sockets.
- `permission-proxy.test.ts:393`, `:407`: when the broker dies or the
  connection drops, each waiting ask is denied.

Restart sweep:

- `engine-records.test.ts:56-220`: an unclean run is swept, with the child in
  its group. A clean run is not. A run whose server still runs, or from
  another boot, is left. A process in a session of its own, a process that
  only took a recorded pid, and a process newer than the server are never
  taken.

Budget:

- `process-room.test.ts:138`: the limit is learned from the first EAGAIN.
- `process-room.test.ts:446`: the learned limit holds turns, and is dropped
  after 31 minutes.
- `process-room.test.ts:398`: a turn waits with a notice when each engine is
  busy.
- `process-room.test.ts:829`: a browser waits 20 s, then gets
  `BROWSER_NO_ROOM`.
- `codex-process.test.ts:16`: slots go in order. An aborted waiter is
  skipped. A release works once.

## 7. Ours compared

Our code has nothing for this feature now. `crates/bot-engine/src/lib.rs`
(ours) has one line, a doc comment. `docs/threat-model.md` (ours) does not
exist yet, and the plan asks for it before step 9.

| Topic | The reference | Our plan |
|---|---|---|
| Start a process | `spawnCli` in `procs.ts:406-468`: own group on POSIX, `windowsHide`, run tag | Step 9, `bot-engine`. `comparison.md:85` (ours) names `tokio::process` and `process-wrap` 10 |
| Kill a tree | `killCliTree` in `procs.ts:604-706`. Returns a boolean | Step 9. No module named yet |
| Graceful stop | `stopEngineTree` in `engine-stop.ts:11-21` for some callers. Each driver chooses in `interruptTurn` | D22: `interrupt` is mandatory and not a flag. No time limit and no outcome type yet |
| Windows | `taskkill /T /F` (`procs.ts:670-705`) | P41: a test that starts and stops a fake engine with a tree on Windows |
| Restart sweep | `engine-records.ts`, POSIX only | Not planned |
| Permission broker | Unix socket or named pipe for the Claude CLI (`claude.ts:441-593`). At `26a102f16`, SDK callbacks inside the server process (`claude-asks.ts:117-160`) (changed in v0.1.195) | Step 10. Our first engine with requests is ACP (step 9), which sends them on JSON-RPC. No socket |
| Late ask, repeated id | Answered at once, denied (`claude.ts:475-497`). At `26a102f16`: answered at once, a new UUID (`claude-asks.ts:51-52`) (changed in v0.1.195) | Not planned |
| Process gates | Five gates (3.11). From v0.1.198 also the gate of the engine copy (`engine-gate.ts`) | `changelog.md` §7: a proposal for one gate. `plan/README.md:377` says "None. It comes with step 9" |
| Environment of the engine | All of `process.env` less a list (`acp/core.ts:333-346`) | P61: an allow-list |
| Fake engine | Many environment variables (`fake-claude-cli.ts:2-102`) | P63: one typed script file |

Where we differ: D10 makes the core run inside the desktop process. In the
reference, the turn gate is off in the desktop app (`process-room.ts:226-233`).
So for our first target, these limits of the reference apply:

- the threads for each bot (`bot-thread-limits.ts:5-30`).
- the idle-engine cap, 4 to 8 retained engines (`session-idle.ts:113-139`).
  At `68e42e6e61`, 1 on a computer of 2.5 GiB or less, because the line
  reads `os.totalmem()` when there is no cgroup limit
  (`server/box-memory.ts:14-16`, `:21`) (changed in v0.1.198).
- the Codex start slots (`codex-process.ts:6-12`), which do not matter for
  an ACP engine.

## 8. Where we can be better

1. **A stop returns a type, not a boolean.** `killCliTree` returns `true` for
   "gone" and `false` for "not confirmed". It also returns `true` for a child
   that never started (`procs.ts:609`) and for a Windows root that exited
   while its children run (`procs.ts:670`). An enum
   `TreeStop { Gone, NotConfirmed { survivors }, NeverStarted }` makes the
   caller handle each case. Reason: a wrong state that the compiler refuses.
2. **Each stop has a limit, and `turn.completed` is always sent.** pi sends no
   `turn.completed` when its kill is not confirmed (`pi.ts:528-546`). At
   `3597bf62b6` pi sends it only when the process exits after all
   (`pi.ts:262-267`) (see "Changes up to `3597bf62b6`") (changed in v0.1.201). Claude
   releases the turn (`claude.ts:1645-1650`). Codex retries for 60 s, then
   completes (`codex.ts:681-686`). The Stop route awaits `interruptTurn` with
   no limit (`index.ts:2243`). Our `interrupt` ends within a fixed time and
   the turn ends with an outcome such as `stop_failed`. D20 says
   `turn.completed` is always the last event. Reason: a known problem of the
   reference ("A turn or a wait that does not end").
3. **One stop ladder for all drivers, with values as data.** The reference
   has four ladders (3.5 table): Codex interrupts and waits 1.5 s, Claude
   kills at once, ACP waits 5 s, pi aborts. One function in `bot-engine`
   takes the steps: protocol interrupt (when the engine has one), end of
   input, SIGTERM, SIGKILL, each with a time. A driver gives only its
   protocol message and its times. Reason: less code, and the same stop on
   each engine.
4. **A Windows Job Object instead of `taskkill /T`.** `taskkill /T` fails when
   one process cannot be stopped (v0.1.140). A root that already exited
   gives `true` while its children run (`procs.ts:670`). There is no pid
   reuse check. A Job Object holds the whole tree from the start, and
   closing it ends each member, also a grandchild whose parent exited. The
   crate `process-wrap` has a Job Object wrapper for Windows and a process
   group wrapper for Unix. Check its version and license before we add it.
   Reason: a known problem of the reference (three Windows bugs in one
   function).
5. **Our side makes the request id.** The Claude broker trusts the id of the
   helper and needs a guard for a repeated id (`claude.ts:489-497`). At
   `26a102f16` it takes the tool call id of the CLI, and a new UUID when
   that id is odd or taken (`claude-asks.ts:52`) (changed in v0.1.195). Codex
   and ACP already make the id on the server (`codex.ts:806`,
   `acp/core.ts:619`). Our runtime gives each request its own id (D17) and
   keeps the JSON-RPC id of the engine only to send the answer. A repeated id
   from the engine then cannot replace a waiting request. Reason: a wrong
   state that the compiler refuses.
6. **A late request always gets a typed answer.** Follow the reference: never
   drop a request, because the engine then hangs (`claude.ts:476`). At
   `26a102f16` a request after a Stop is refused too
   (`claude.ts:961`) (changed in v0.1.195). A request
   after the turn end gets a refusal at once, and opens no card
   (`claude.ts:475-488`, `acp/core.ts:524-531`). In Rust, the driver answers
   from an enum `RequestRefusal { TurnEnded, DuplicateId, TimedOut }`.
   Reason: follows the reference, and the `AGENTS.md` rule on typed refusals.
7. **One rule for the time of a request.** A Claude permission has 15 minutes,
   a Claude or Codex question has no limit, and an ACP question has 15 minutes
   (`claude.ts:511`, `codex.ts:838`, `acp/core.ts:672-675`). At
   `26a102f16` the Claude rules are the same (`claude-asks.ts:46`, `:62`).
   We use one
   limit for each kind, in one place. Reason: a known problem of the
   reference (a wait with no end, and three rules for one thing).
8. **Each wait for room has a limit and a reason.** The turn gate and the
   Codex slot wait until abort (`engine-memory.ts:533-567`,
   `codex-process.ts:35-54`). `changelog.md` §7 already says "A wait is a type
   that cannot be made without a limit and a reason". Reason: a known problem
   of the reference.
9. **Follow the idle-engine cap at step 9. Keep the other gates for later.**
   In the desktop (D10), the reference uses only two process limits: the
   threads for each bot, and the idle-engine cap (3.11). The cap is the one
   that step 9 needs, because our ACP driver keeps one process for each
   thread. Follow it: one list of idle engines across all drivers, a cap from
   the memory of the computer, and the least recently used closes first
   (`session-idle.ts:113-139`). The turn gate, the process budget and the
   memory watchdog are for servers in containers (`process-room.ts:226-233`).
   Their learned limit can come from a stderr line, not from a real refused
   start (`acp/host.ts:206-209`). It also drops to nothing after 30 minutes
   instead of growing back in steps (`process-room.ts:101`). When we need a
   server gate, one gate that counts memory and processes replaces the
   reference's three (the proposal of `changelog.md` §7). Reason: follows
   the reference for the desktop, and less code for the server. At
   `68e42e6e61` the reference reads one small-box line, 2.5 GiB, in five
   modules: the idle engines, the start-time model lists, the Claude account
   read, the transcript cache and the data engine (section "Changes up to
   `68e42e6e61`", item 1). Before, the line was 1.5 GiB in
   `session-idle.ts` only, and a 2 GB Cloud was above it (changed in
   v0.1.198).
10. **Keep the restart sweep.** The design of `engine-records.ts` is good: a
    random tag, a record with the start time, and a "clean" mark. It never
    finds a process by name. Follow it in `bot-engine` from step 9, because
    D10 runs the core inside the desktop, and a crash of the desktop leaves
    the engines running. Reason: follows the reference ("State lost at a
    restart or a crash" leaves processes). At `54a74441f` the reference
    fixed a sweep that missed every leader on macOS on days 1 to 9 of a
    month, because it compared two text forms of one start time
    (`engine-records.ts:107-108`, commit `81c25e30c`). So our record keeps
    the start time as a parsed value, not as text (changed in v0.1.190).
11. **A test that steer never kills, from the first driver that steers.** The
    reference added the audit after the bug (`steer-sigterm-audit.md`). A
    test with a fake engine that checks the pid is alive after a steer, like
    `codex.test.ts:3729`, costs little. Reason: a known problem of the
    reference.
12. **Keep the research documents current.** The zombie-cards plan and the
    audit describe code that changed (3.6, 3.7). D19 keeps one page for each
    feature in `docs/`. Our page for step 9 says what the code does now.
    Reason: a known problem of the reference (old plans that a reader can
    take as true).

The problems of `changelog.md` section 5 that the reference has in this
feature:

- **Process control on Windows**: `taskkill` failures, the early `true`, no
  pid reuse check, pipe names (points 4, 1).
- **A turn or a wait that does not end**: the turn gate, the Codex slot, the
  question asks, the Stop route, pi with no `turn.completed` (points 2, 7, 8).
- **The same work done two times, or lost**: the repeated ask id, the late
  ask (points 5, 6). The reference handles both now.
- **Memory and the number of processes**: five gates (point 9).
- **"Busy" and races between bots**: a chat marked busy with nothing
  running (v0.1.151, fixed by `idle-threads.ts`). The broker socket path
  takes the bot id too (`claude.ts:414-421`, "scope broker socket by bot id",
  v0.1.76). The socket is gone at `26a102f16` (changed in v0.1.195).
- **State lost at a restart or a crash**: engines left running after a crash
  (point 10). The reference handles it on POSIX only.
- **A secret or an access right in the wrong place**: the MCP config "carries
  credentials and argv is readable via `ps`" and is deleted at the turn end
  (`claude.ts:842-849`, `:1351`). The socket has mode 0600 and the broker
  refuses a path it cannot protect (`claude.ts:528-542`). Follow both. At
  `26a102f16` the settings and the MCP config are 0600 files in one
  private folder, deleted at the turn end, and only their path is on argv
  (`claude.ts:924-934`, `:1012`, `:1108-1110`). There is no socket (changed
  in v0.1.195).
- **One slow or stuck part blocks the others**: a Stop on a shared ACP
  process that times out ends the turns of the other threads too
  (`acp/core.ts:434-451`).

## 9. Not verified

- Batch 26 (at `3597bf62b6`): whether the restart sweep records and
  finds a kept pi process that `warm.close` forgot after an end that was
  not confirmed (`pi-warm.ts:56-59`). Nobody read the record path of
  `spawnCli` for this case.
- Batch 26: whether pi reads `auth.json` on each request, as the comment
  says (`pi-launch.ts:34`). This is a fact of pi, not of the reference.
- Batch 26: how often `killCliTree` returns false for a pi tree in
  practice. The two-process case of "Changes up to `3597bf62b6`" depends
  on it.
- Batch 26: the changes of `server/engine-memory.ts` in `f711f7bbf6`
  (an upgrade card at a Cloud plan's limits). It is not owned here. The
  gate part of `706bcccac4` is now in "Changes up to `3597bf62b6`",
  item 8.
- Batch 26: what the host does with `hasSession` and `enginePid` when a
  kept pi process is idle (`pi.ts:717-718`).
- Whether the server writes the stopped row and its event in one
  transaction. Nobody found the store code for it.
- What the Stop route answers when `interruptTurn` throws. The route has no
  `try` at `bot-messages.ts:827`.
- Whether Codex reports a failed kill on the Stop path. `interruptTurn`
  ignores the result of `stop()` (`codex.ts:1552`).
- Whether a steered message that the engine had not read is lost on a plain
  Stop, for engines other than the chat API.
- The fixes for "EPERM unlink" (v0.1.57) and for the data folder lease after
  a reused pid (v0.1.83, v0.1.138). The lease is in
  `electron/data-dir-lease.mjs` and `server/data-dir-lease.ts`, which nobody
  read.
- The `.cmd` shim code of `server/env-path.ts` beyond the lines that a search
  found.
- How the bot sandbox limits the socket to its own bot (`claude.ts:1297`,
  `box: { rw: [socketPath] }`). Overtaken at `26a102f16`: there is no
  socket (changed in v0.1.195).
- Whether every error path of the Codex start gives the start slot back
  before the child exits.
- Whether a driver that never emits `turn.completed` and never throws holds a
  place in the turn gate for ever (`engine-memory.ts:538`, `:883`, `:940`).
  Partly answered at `eb9059671`: the memory wrapper now ends that place at
  the next `sendTurn` on the same thread (`server/engine-memory.ts:932-934`,
  `52e796a492`). A thread that gets no next turn still holds it. Not run.
- That "A stuck engine stops in minutes, not 15" (v0.1.132) is the 5-minute
  `DEFAULT_NO_SIGNS_STOP_MS` of ACP (`quiet-status.ts:325`, `:332` at
  `26a102f16`). It is likely,
  but the release text is not in the clone.
- What makes a bot browser use fewer processes (v0.1.176), and the code for
  "about 3 GB to 1.6 GB" (v0.1.118).
- That Node's `detached: true` makes a new session on POSIX. The code
  depends on it (`procs.ts:296-297`). This is Node behaviour, not code that
  was read.
- That `process-wrap` has the Job Object and process group wrappers that
  point 4 names, and its current version and license.
- The update to `54a74441f` (2026-12-02):
  - The commits from `ed8cb7278` to `fa1a92378` are not read for this file.
    Only the cites in the table "Lines that moved" were mapped to
    `54a74441f`, by their text. The other cites stay at `ed8cb7278`, and
    some of them can be wrong at `fa1a92378`.
  - The sweep miss on macOS before `81c25e30c` is inferred from the code and
    the commit text. Nobody ran it.
  - That an Antigravity bot with a computer starts a new process each turn
    is inferred. Nobody ran it.
  - Nobody read the history of `retireChild` before `fa1a92378`.
  - `server/index.ts` changed by 260 lines added and 303 removed in the
    range. Only `:1676`, `:4150-4153`, `:4422` and `:8599` were checked.
  - The `asd-ste100` skill was not in the skill list of the writer. The
    writer applied its rules by hand.
- The update to `26a102f16` (2026-12-05):
  - That a tool call which the CLI started before it read the interrupt
    still runs after a Stop is inferred from `claude.ts:1157-1161` and
    `:1282`. Nobody ran it.
  - What the Claude Agent SDK does inside `query.interrupt()`, and whether
    the CLI always sends a `result` after it. The SDK is a dependency, not
    code of the reference.
  - Whether the in-process MCP server of the question tool keeps working
    when the CLI runs inside the bot box. Only the options at
    `claude.ts:1013-1023` were read.
  - The folder of the SDK coding engine under `server/drivers/` was not
    read for its process life. Only its kind in `engine-memory.ts:57-58` was
    checked.
  - The bot box changes in the range (`server/bot-box/box.ts`,
    `broker-mcp.ts`, `egress-gate.ts`) were not read.
- The update to `741b0e8684` (2026-12-07, batch 24):
  - The effects of the engine gate are from reading: a stopped turn still
    starts its engine after the switch, a turn at the gate keeps its place
    in the turn gate, and a keep-warm ping or a one-off call does not pass
    the gate (`withEngineGate` spreads `...adapter`,
    `server/engine-gate.ts:84-105`). Nobody ran them.
  - That a Claude ask with an aborted signal opened a card that stayed
    open before `b31aa2c54f` is from reading `claude-asks.ts:51-66`.
  - The extra 16 threads of the engine `grokAgent` are "not measured" in the
    reference itself (`server/process-room.ts:14-16`).
  - The restored files `server/drivers/acp/grok*.ts` (about 1,000 lines)
    were read only by a search for spawn, kill and stop calls. Only
    `grok-sign-in.ts:20` starts a program (`execCli` with a time limit).
  - The UI parts of `9364a21d41` and `5cb1bf1b0d` were not read.
  - 67 commits of `26a102f16..741b0e8684` change a process path
    (`server/drivers`, `server/harness`, `server/runtime`,
    `server/engine-*.ts`, `server/cli-*.ts` and each cited file). Their
    diffs were scanned for the words of a process life (kill, spawn,
    SIGTERM, interrupt, retire, idle, tasks). The commits with no hit were
    not read for this file. Three commits with one or two hits
    (`464a8dcacc`, `37ad3184ba`, `9165ea9c54`) hit those words outside a
    process life. The commits that change no such path were not read.
  - The length of the switch step after the engine gate shuts is from
    reading, not measured.
  - What the server-side free of a busy thread (`host/idle-threads.ts`)
    does to a turn that still waits at the engine gate.
- The update to `68e42e6e61` (2026-12-06):
  - The numbers of the commit text (4 idle engines on a 2 GB Cloud before,
    the lab times) were not measured. Only the code was read.
  - That a turn on a small box can wait up to 15 s behind the queue jump of
    another turn comes from reading `startup-model-catalog.ts:168` and
    `:171-176`. Nobody ran it.
  - Whether the plan name of a Claude account shows anywhere when only
    `auth status` runs. The window code was not read.
  - The commit `5cb1bf1b0d` (`withEngineGate`) was not read for this file.
- The update to `551b3a887f` (2026-12-08):
  - Whether the app sends `approvalMode` on a send that follows a prepare.
    The UI (`src/`) was not read.
  - Whether the `agentsMcp` handler that now runs in the Pi process or in
    the server can block that event loop. Its code was not read.
  - Whether a Claude session from before `3da8392808`, resumed with no
    title, still makes a title call for each turn.
  - Which keys reached `engine-launches.json` on `main` builds between
    `bfefcb28e6` and `d29f7bbd14`. This comes from the commit text only.
  - The tests `server/engine-prestart.test.ts`,
    `server/engine-prestart-opened.e2e.test.ts`,
    `server/prepared-threads.test.ts`,
    `server/prepared-threads.e2e.test.ts` and
    `server/drivers/pi-direct-mcp.test.ts` exist at `551b3a887f`. They were
    not read.
  - The other `server/index.ts` commits of the range were not read for
    this file.
