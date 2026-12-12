# Queue and steer: a message sent while a turn runs

Feature row of [`../reference-features.md`](../reference-features.md): "Enter queues a message,
and a second Enter steers it into the running turn". Document of the
reference: `docs/specs/steer-vs-queue.md`. Parts 1 and 23 of
[`../README.md`](../README.md).

Read on 2026-11-23, at commit `3aec210` of the reference project (the
lengths of section 2 agree with that commit, and batches 1 and 2 read it).
All paths are in the reference project (`../OpenMausBot`) unless a line
says "ours". The `enterprise/` directory was
not opened. This file adds to
[`../turn-flow-comparison.md`](../turn-flow-comparison.md) (section 4) and
[`driver-contract.md`](driver-contract.md) (section 5, "Steer"). It
does not repeat them.

This file is correct at `54a74441f` (v0.1.190, 2026-12-01) only for the
changes that the section "Changes up to `54a74441f` (v0.1.190)" names. The
commits from `3aec210` to `fa1a92378` are not read yet for this file. They
belong to the catch-up batch. A line number with no commit is at `3aec210`.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. This update
read only the commits of `eb9059671..26a102f16` (v0.1.193 to v0.1.195).
The ranges `54a74441f..b73c43d5e` and `b73c43d5e..eb9059671` are not read
for this file: batch 19 had this file in its worktree, but did not change
it. The section "Changes up to `26a102f16` (v0.1.195)" has the facts. It
adds a fourth answer to a message during a turn: the `/btw` side question.

Updated on 2026-12-07 to commit `741b0e8684` (upstream `main` after
v0.1.198). A press on a widget card is now always queued, never steered.
The section "Changes up to `741b0e8684` (after v0.1.198)" has the facts.

Updated on 2026-12-11 (batch 26) to commit `3597bf62b6`, the tag
v0.1.201. The update read `a02dbd270e`: the client now gets
`steerImages`. The section "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)" has the facts. The statements that it corrects end with
"(changed in v0.1.200)".

## 1. In short

A person can type a message while a bot is still working on the previous
one. The reference project has three answers for that message:

- **Steer.** The server gives the message to the engine inside the turn that
  runs now. The engine reads it at its next step (after a tool call, or
  before its next model call). The turn does not stop and does not restart.
- **Queue.** The server keeps the message and starts a new turn with it when
  the running turn ends.
- **Restart.** The server queues the message at the front, then stops the
  running turn, so the message runs next.

Special terms, explained one time:

- **Turn**: one run of the engine, from one message of the person to the
  reply. See [`../turn-flow-comparison.md`](../turn-flow-comparison.md).
- **Driver**: the server code for one kind of engine. See
  [`driver-contract.md`](driver-contract.md).
- **Steer outcome**: what a driver says after a steer. `steered` (the engine
  has it), `refused` (proved not delivered, so it is safe to queue it), or
  `indeterminate` (maybe delivered, so the server must never send it again).
- **Follow-up**: the stored name of a queued message (table
  `chat_followups`). The same word also names the choice
  `steer | queue | restart` that a send carries.
- **Drain**: the server takes queued messages out of the queue and starts a
  turn with them.
- **Coalesce**: a drain joins near messages of one sender into one turn.
- **Room**: a conversation with more than one bot. In the code, "room",
  "group" and "channel" are the same object.

The name of the feature is not exact. In a 1:1 chat, **Enter steers by
default**, not queues (`shared/follow-up.ts:9`). Enter queues only in a room,
when the person changes a device setting, or when the engine cannot steer.
The "second Enter" gesture steers the first queued message when it comes
within 1.5 s.

Why the feature exists: a person often sees that the bot goes the wrong way,
or remembers a detail, while the turn runs. Without steer, the person must
wait or stop the turn and lose its work. The code comment says: "the queue
survives Stop: stop-then-steer is the feature" (`server/steer-queue.ts:1`).

## Changes up to `54a74441f` (v0.1.190)

This section reads the commits from `fa1a92378` to `54a74441f`
(2026-12-01). `54a74441f` is the tag of the release v0.1.190. Lines are at
`54a74441f`. Each change is the net `git diff fa1a92378 54a74441f`, so a
change and its revert are not recorded. The rest of this file reads
`3aec210`. The commits from `3aec210` to `fa1a92378` are not read yet for this file. They
belong to the catch-up batch. A statement that this range changes has the
mark "(changed in v0.1.190)" in its section.

1. **The order of the queue stays the same after a restart.** Commits
   `c639a6fa2` and `ee822b57e`. The release note says: "A message you queue
   first stays first after a restart".
   - The queue row now keeps two hints in its JSON payload: `first` and
     `aheadOfOthers` (`server/steer-queue.ts:61-62`, `:155-160`). The table
     has no new column.
   - One function puts an item in the memory queue, for a live send and for
     a restore (`insertQueuedItem`, `server/steer-queue.ts:67-72`, called at
     `:82` and `:161`).
   - The rule of `insertQueuedItem`: an item with no `first` goes at the
     end. An item with `first` goes in front of the first item that is one
     of these (`:68-69`):
     1. A teammate ask (`peerAsk`).
     2. Unattended work.
     3. An item queued later (`queuedAt` is larger).
     4. When `aheadOfOthers` names a person, an item of another sender.
     If no item agrees, it goes at the end.
   - A restore reads the rows in `rowid` order
     (`server/message-db.ts:353`). A row from an older build has no hints,
     so it keeps its `rowid` place.
   - A row with no `queuedAt` now gets the time 0, not the time of the
     restore (`server/steer-queue.ts:88-90`). Before, the time changed at each
     restart, and a later `first` item went in front of the older row.
   - New tests: `server/steer-queue.test.ts:298`, `:313`, `:327`, `:344`. The
     tests at `:327` and `:344` give different orders for a row with no
     hints. The rule above gives both orders. At `:327` the older row is a
     teammate ask, so the `first` item goes in front of it. At `:344` the
     older row is a plain line of the person with the time 0, so the `first`
     item stays behind it.
   - Problem of `changelog.md` section 5: "State lost at a restart or a
     crash". This change repairs it for the order of the 1:1 queue.
   - Sections that it changes: 3.6, 4.3, 6 and 8 (point 4).

2. **Person first does not queue an uncertain steer again.** Commits
   `86e0a270f` and `257a42ac6`. The release note says: "a steer that may
   already have landed isn't sent twice".
   - After a steer on arrival, the server registers a person-first wait. Now
     the wait gets the `requeue` function only for a `steered` result. An
     `indeterminate` result gets a wait with no `requeue`
     (`server/index.ts:7210`). The comment on that line says: "An
     indeterminate steer may already be in the turn: watched, never queued
     again."
   - Person first still watches that message. When a tool call runs
     60,000 ms and the message has no answer, it still stops the turn. It
     calls `requeue` only for a wait that has one
     (`server/host/person-first.ts:98-104`).
   - So an uncertain steer that did not reach the engine is lost after this
     stop. Its user row stays with `steered: true`
     (`server/index.ts:7196-7206`). No notice tells the person. This is an
     inference from the code. The new end-to-end test checks only that the
     words do not run two times (`server/person-first.e2e.test.ts:76`).
   - `257a42ac6` changes only that test file. A fixture that does not start
     no longer leaves the patched `fetch` for the next test.
   - Problems of section 5:
     - "The same work done two times or lost": it repairs the second run of
       an uncertain steer. It adds a case where the words are lost.
     - "Flaky tests and a red main": `257a42ac6`.
   - Sections that it changes: 3.4, 4.2 and 6.

3. **Pi refuses a steer until the engine accepts the prompt of the
   turn.** Commit `54588180f`. No release line names it.
   - The driver sets `promptAccepted` when Pi answers the `prompt` command
     (`server/drivers/pi.ts:442`, `:872`). Before that, `steer` gives
     `refused` (`:538`). So the server keeps the words in the queue for the
     next turn.
   - The commit message says why: a steer that came before the prompt
     started its own run in Pi. Pi then refused the prompt with "Agent is
     already processing", and the queued turn was lost.
   - Test: "refuses a steer that arrives before the turn's own prompt is
     accepted" (`server/drivers/pi.test.ts:1524`).
   - Problem of section 5: "The same work done two times or lost". This
     change repairs a lost turn.
   - Sections that it changes: 3.12 and 4.4.

4. **A Stop of a room turn names its room thread.** Commit `8c0b3a33d`.
   The main facts are in `chat-turns.md`, point 1 of its section "Changes up
   to `54a74441f`".
   - One bot can now run room turns in several room threads at once. The
     Stop route gives the thread to `activeGroupTurnForBot`
     (`server/routes/bot-messages.ts:874`). This function takes the room turn
     of that thread first, else the first room turn of the bot
     (`server/index.ts:4432-4433`).
   - The drain of the 1:1 queue gives the thread to the same function
     (`server/index.ts:7047`, the `isBlocked` argument). For a 1:1
     thread there is no room turn of that thread, so the result is the same
     as before.
   - Problem of section 5: "Busy and races between bots".
   - Section that it changes: 3.9.

5. **The message database waits for a lock.** Commit `b9bc3f6b4`.
   - `messages.db` now opens with `busy_timeout = 5000`,
     `journal_size_limit` and `temp_store = MEMORY`
     (`server/message-db.ts:51`). A write to `chat_followups` that finds a
     lock waits up to 5,000 ms, and does not fail at once.
   - `DatabaseSync` is synchronous. So a lock wait can also stop the other
     work of the server for that time. This is an inference. Nobody
     measured it.
   - Problem of section 5: "One slow or stuck part blocks all the others".
   - Section that it changes: 4.3.

6. **Lengths of files.** Section 2 shows the length at `54a74441f` beside
   the old length of each file that this range changed. Some of those
   files changed also between `3aec210` and `fa1a92378`.

Other commits of this range change a file that this file cites, but no
statement of this file:

- `e7d05507d`, `b59f722bc`, `646196e21` and `c4d55f773` add the command
  `/new` to the composer (`src/components/Composer.tsx:580-631`). The
  facts belong to `chat-ui.md`.
- `556b87855` gives the end buttons of the composer an order
  (`data-composer-end`, `data-composer-send`,
  `src/components/ComposerSendButton.tsx:36`). `ef1152cc3` lets the person
  close the warning about dictation.
- `8eacd701e` keeps the full gap before a boundary caption
  (`src/components/chat-bubble.ts:110`).
- `2f8dffd9b` moves the import of `SEND_KEYS` in `src/lib/send-key.ts`.
- `7c2ed6857` and `02451863a` keep the screenshots of the own computer and
  browser tools out of the reply (`server/drivers/acp/turn-state.ts`).
- `b9bc3f6b4` and `5f976c5bf` move the goal indexes and
  `workingGoalRunMessages` out of `server/message-db.ts`.
- `9801af3dc` adds six lines to
  `apps/docs/content/docs/features/chat-and-teams.mdx` after line 12. Line
  11 stays the same.
- `05f3a389a` changes how the chat API driver builds its requests. The
  asides still go in between rounds (`server/drivers/openai-chat.ts:567-572`).

## Changes up to `26a102f16` (v0.1.195)

This section reads the backend commits of `eb9059671..26a102f16` that
change this feature. `26a102f16` is the tag v0.1.195 (2026-12-05). Lines
are at `26a102f16`. A statement that this range changes has the mark
"(changed in v0.1.194)" or "(changed in v0.1.195)" in its section.

1. **`/btw` side questions: a fourth answer to a message while a turn
   runs** (changed in v0.1.194). Commits `88c94a39eb` (it came in by the
   merge `86771c443c`), `5ad6223a86`, `ceadfa012a` and `bc3309d428`. The
   release note says: "Type `/btw` and a question in a bot's chat to ask it
   something on the side, even while it works. It isn't added to the chat,
   and you can keep it as a fork."
   1. **The route.** `POST /api/side-question` takes `botId`, `threadId`,
      `text` and an optional `sideId`, and returns `{ sideId, text }`.
      `DELETE /api/side-question/<id>` with `botId` and `threadId` ends a
      side conversation (`server/routes/side-question.ts:31-60`,
      `shared/side-question.ts:1-4`). A client may call both
      (`server/request-auth.ts:402-404`). `btw` and its alias `byb` are
      reserved, so a skill with that name cannot hide them
      (`shared/skill-command.ts:12`).
   2. **Who may ask.** The thread must be the bot's main thread or one of
      its tasks. The person must see the thread and have the level "chat"
      or "edit". Else the answer is 404 (`server/routes/side-question.ts:61-62`,
      wiring at `server/index.ts:11886`). A side question is not possible
      in a room.
   3. **What the model reads.** The server takes the active path of the
      thread, keeps the `text` rows that have text, and keeps the last 10,
      each cut to 2,000 characters (`shared/side-question.ts:29-30`,
      `:42-54`). The newest of those rows is the anchor. A follow-up reads
      the same rows up to the anchor. If an edit took the anchor off the
      path, the side conversation ends (`shared/side-question.ts:44-45`,
      `server/routes/side-question.ts:69-70`). The prompt says that the
      bot cannot use tools here and must not continue the work of the main
      conversation (`shared/side-question.ts:67-84`). The text goes inside
      tags such as `<recent-conversation>` with no escape.
   4. **Which call answers.** The call runs on the engine of that
      conversation, never on a helper (`ownOnly: true`, `server/index.ts:11886`,
      `server/side-jobs.ts:352`). On Claude and on the chat API engine it
      is the one-off text call. On Codex and on ACP engines it is the
      background call, which starts a process with no MCP servers in an
      empty folder (`server/side-jobs.ts:43-44`, `:111-116`;
      `server/drivers/codex.ts:1418`; `server/drivers/acp/core.ts:1423`).
      An engine with neither call gives
      `serverError.sideQuestion.unavailable` (`server/routes/side-question.ts:73-74`).
      The job "side-question" never waits for a background slot
      (`server/side-jobs.ts:119`).
   5. **Where it is kept.** In memory only, in a map, with the bot, the
      thread and the person as owner (`server/side-conversations.ts:7-11`,
      `:38-78`). The person is `session:<key>` or `loopback` (`:34-36`). A
      side conversation ends after one hour with no use, at a dismissal, at
      a restart, or when its bot is deleted (`:31`, `:71-76`; the delete
      hook is at `server/index.ts:11886`). At 500 side conversations the
      oldest goes (`server/side-conversations.ts:32`, `:63-66`).
   6. **The main thread never sees it.** No row goes into `messages.db`.
      `sideConversations` is used in `server/index.ts` only for the route,
      the delete hook and the fork (`:323`, `:11886`, `:12065`). The Claude
      one-off call starts a new process in an empty folder, with no session
      of the thread (`server/drivers/claude.ts:1643-1660`).
   7. **Keep it as a fork.** `{ side: <id> }` to the forks route of the bot
      makes a new task at the anchor. Then the server appends each side
      turn as a `text` row of the new thread, from its own record, not from
      the client (`server/routes/fork-request.ts:4-9`,
      `server/routes/tasks.ts:185-198`). A fork is refused while the thread
      is busy (`server/routes/tasks.ts:184`). The appends are one write
      each, not one transaction. If one throws, the server deletes the fork
      (`:192-197`). The fork thread is the only place where a model reads
      a side answer. `chat-turns.md` has the fork in its section "Changes
      up to `26a102f16`".
   8. **The cost bound** (`5ad6223a86`).
      1. A side conversation holds 20 questions and 20 answers
         (`shared/side-question.ts:28`, `server/side-conversations.ts:29`).
         The route refuses a full one before the call, so no answer is paid
         for and then dropped (`server/routes/side-question.ts:66-67`).
      2. The input is bounded: 10 rows of 2,000 characters, at most 19
         earlier pairs with each turn cut to 2,000 characters, and a
         question of at most 4,000 characters (`shared/side-question.ts:26-33`,
         `:80`). That is about 100,000 characters at most. This is a
         calculation from the constants.
      3. The output is bounded by `maxOutputTokens: 4_000`
         (`shared/side-question.ts:35`, `server/routes/side-question.ts:83`).
         Only the Claude one-off call and the chat API engine read this
         option (`server/drivers/claude.ts:1648`, `:1762`;
         `server/drivers/openai-chat.ts:245`, `:968-977`). The Codex and
         ACP background calls do not read it.
      4. The answer is cut to 20,000 characters after the call
         (`shared/side-question.ts:31`, `:56-58`). This cut does not limit
         the cost.
      5. The call stops when the request closes or after 120 s
         (`server/routes/side-question.ts:13`, `:76-83`).
      6. The usage is booked on the bot, with a new thread id
         `side-question-<uuid>` for each call
         (`server/side-jobs.ts:181`, `:191-205`).
   9. **The same checks as a chat turn** (`ceadfa012a`). Before the call
      the route asks `refusal`: the hold of the bot, the Starter pause, the
      usage caps with a person waiting, and the model policy of the
      workspace (`server/routes/side-question.ts:26-27`, `:71-72`;
      `server/index.ts:11886`). The global spend limit is checked when the
      call starts (`server/side-jobs.ts:179-180`, `server/index.ts:5056`).
      A refusal is `409 { error: <text> }` with no code. `chat-turns.md`
      compares these checks with `beginTurn`.
   10. **One follow-up at a time** (`bc3309d428`). A follow-up is answered
       from the turns before it. So while one follow-up of a side
       conversation is answered, a second one gets
       `409 serverError.sideQuestion.busy`, "Wait for the answer before you
       ask again." (`server/routes/side-question.ts:41-42`, `:68`, `:75`,
       `:90`; `server/user-errors.ts:48`). The lock is only for a request
       with a `sideId`. A new side question has no lock and no count limit.
   11. **Errors.** The texts are at `server/user-errors.ts:43-48`: no text
       yet, no call on this engine, failed, ended, full, busy. A side
       conversation that ended while its answer was written gives "ended",
       not "full" (`server/side-conversations.ts:52-62`,
       `server/routes/side-question.ts:95-97`).
   12. Problems of section 5 of `changelog.md`:
       - "Usage and cost numbers corrected": the output cap is not real on
         Codex and ACP engines (point 8.3).
       - "Memory and the number of processes": each side question on Codex
         or an ACP engine starts a process and never waits for a slot. No
         limit counts new side questions (point 10).
       - "The same work done or delivered two times, or lost": the fork is
         many writes. A crash between them leaves half a fork. This is an
         inference.
       - "State lost at a restart or a crash": a restart ends each side
         conversation. The reference does this on purpose ("in memory
         only").
   13. Sections that it changes: 1 (a fourth answer), 7 and 8.

2. **How `/btw` compares with steer and queue.** Lines are at `26a102f16`.

   | Question | Steer | Queue | Restart | `/btw` side question |
   |---|---|---|---|---|
   | Goes into the transcript | Yes, a user row with `steered: true` | Yes, when its turn starts | Yes, at the front of the queue | No. Only a fork copies it |
   | The model of the main thread reads it | Yes, in the running turn | Yes, in the next turn | Yes, in the next turn | Never |
   | Possible while the bot works | Only then | Yes | Only then | Yes. No busy check (`server/routes/side-question.ts:43-98`) |
   | Checks before it runs | Admission of the 1:1 send | The checks of `beginTurn` when the drain starts it | The checks of `beginTurn` | Hold, Starter pause, usage caps, model policy (`server/index.ts:11886`) |
   | Tools | The tools of the turn | The tools of the turn | The tools of the turn | None |
   | Cost bound | The limits of the turn | The limits of the turn | The limits of the turn | 20 pairs, a bounded input, 4,000 output tokens on two engines only |
   | At the same time | One running turn for each thread | One queue for each thread | One queue for each thread | One follow-up for each side conversation. New side questions have no limit |
   | Where it is kept | `messages.db` | `chat_followups` table and a memory map | The same as queue | Memory only (`server/side-conversations.ts:38-40`) |
   | After a restart | The row stays | Restored in order | Restored in order | Gone |

3. **The queued receipt has the time of the queue** (changed in
   v0.1.194). Commit `8c372723c1`, the train line "fix(cli): preserve
   queued send wait cursor".
   - `queueSteeredMessage` and `queueChannelMessage` now return
     `queuedAt` (`server/steer-queue.ts:120-123`, `:165`;
     `server/channel-queue.ts:55-57`, `:94`). `queuedSteeredMessage`
     returns it too (`server/steer-queue.ts:288-292`).
   - The queued receipt of a send has `at?: number`
     (`server/direct-send.ts:31`). The server fills it for a 1:1 send
     (`server/index.ts:7061`, `:7123`, `:7218`) and for a room send
     (`server/routes/channels.ts:524`, `:566`). A program that waits for
     the reply of a queued send can start its wait at that time.
   - Problem of section 5: "The same work done or delivered two times, or
     lost". A wait that starts late can miss the reply. This is an
     inference from the train line.
   - Section that it changes: 4.1.

4. **Claude takes a steer through the Agent SDK** (changed in v0.1.195).
   Commits `963b643762` and `8b015a5728`. The release note says: "Claude
   bots now run on Anthropic's official Claude Agent SDK" and "Stop pauses
   Claude Code instead of closing it". The engines group owns the driver
   facts. The steer and Stop parts:
   - `steer` writes one user message into the input of the long query of
     the thread (`server/drivers/claude.ts:1592-1618`).
   - New: `steer` gives `refused` after a Stop was asked
     (`server/drivers/claude.ts:1594`).
   - New: while the process starts, `steer` gives `steered` before the
     write ends. The words wait behind the prompt of the turn. A process
     that never starts fails the turn (`server/drivers/claude.ts:1604-1611`).
     This is the opposite of the Pi rule of point 3 of the section
     "Changes up to `54a74441f`".
   - Stop now calls `query.interrupt()`. The process stops only when the
     turn does not end in 10,000 ms (`INTERRUPT_SETTLE_MS`,
     `server/drivers/claude.ts:296`, `:1561-1584`). A Stop before the
     message went out ends the turn and keeps the process (`:1571`). A
     held result with a steer still queued stops the process at once
     (`:1577-1578`).
   - The grace values of a held result did not change: 2,000 ms and
     30,000 ms (`server/drivers/claude.ts:286`, `:290`).
   - Problem of section 5: "Sign-in to an engine, and engine CLIs that
     change", and section 6, row "One engine driver": the Claude driver is
     replaced again.
   - Sections that it changes: 3.9 and 3.12.

5. **A late tool result of a retired turn stays interrupted** (changed in
   v0.1.194). Commit `5ffaf742b3`. `RetiredTurnRegistry` takes an
   `onRetire` hook (`server/turn-dispatch-guard.ts:23-41`). The server
   gives it `toolTurnMessages.retire` (`server/index.ts:2267-2268`), which
   forgets the open tool rows of that turn
   (`server/host/tool-turn-messages.ts:36-38`). The release note says:
   "interrupted tool steps stay marked as interrupted, even if a late
   result arrives". `chat-turns.md` owns the turn guard.

Other commits of this range change a file that this file cites, but no
statement of this file: `a4f3367465` (`server/agents-turn.ts`,
`server/turn-images.ts`), `758a9e8988` (`server/main-thread.ts`),
`c2145a5773` (`server/message-db.ts:904-910`, a tie order of a query of
the brief), and the other parts of `8c372723c1` and `5ffaf742b3`.

**Facts from other worktrees of batch 20.** Each line in this list is at
`26a102f16`.

- **Files of section 2 that are gone.** Commit `08555d2757` (v0.1.194)
  removes two ACP engines. It deletes `server/drivers/acp/grok.ts`,
  `grok-follow-up.ts` with its test, and `grok-steer.test.ts`. Commit
  `d2f9594dd1` deletes `docs/verification/grok-steering.md`. The shared
  steer of the other ACP engines stays in `server/drivers/acp/steer.ts`.
  (Changed in v0.1.196: see the section of batch 23, item 1.)

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section applies notes from other worktrees of batches 20 and 21. Each
line number in this section is at `68e42e6e61`. The commits of
`26a102f16..68e42e6e61` were not read in full for this file.

1. **The xAI CLI engine and its steer files are back** (`9364a21d41`,
   v0.1.196). This makes the list "Files of section 2 that are gone" of
   the section of v0.1.195 out of date. These files exist again in
   `server/drivers/acp/`: `grok.ts` (667 lines), `grok-follow-up.ts`
   (113), `grok-follow-up.test.ts` (60) and `grok-steer.test.ts` (200).
   New beside them: `grok-sign-in.ts` (63), `grok-signals.ts` (69) and
   `grok-media.ts` (100). `docs/verification/grok-steering.md` is still
   gone.
   - The comment names the CLI version: with
     `follow_up_behavior = "steer"` in its `config.toml`, version 1.0.89
     injects a second `session/prompt` into the running turn
     (`server/drivers/acp/grok.ts:374`). The driver turns this on for a
     signed-in account, unless the file already sets the key
     (`:381`, `:393-406`).
   - The steer itself uses the shared type of `steer.ts`
     (`server/drivers/acp/grok.ts:19`). The steer rules of section 3 for
     this engine were not checked again.
2. **The `queuedAt` of a queued receipt** (item 3 of the section of
   v0.1.195). The cited lines are correct at `68e42e6e61`:
   `server/steer-queue.ts:120-123`, `:165`, `:288-292`, `:88-90`;
   `server/channel-queue.ts:55-57`, `:94`. `steer-queue.ts` and
   `channel-queue.ts` have no diff in `26a102f16..68e42e6e61`.
3. **The Claude steer row** (item 4 of the section of v0.1.195, and the
   row of the table of section 3). The facts hold at `68e42e6e61`. The
   lines are: `steer` at `server/drivers/claude.ts:1592-1618`, the refusal
   after a Stop at `:1594`, the early `steered` while the CLI starts at
   `:1606-1611`. The write is a pushed `SDKUserMessage` (`:629`).
4. **A room thread can be renamed during a turn** (`9991432796`,
   v0.1.194). The route that changes a room thread takes a new title while
   the thread is busy. The comment: "A rename may land mid-turn: the
   turn's automatic titles skip a title a person chose"
   (`server/routes/channels.ts:335`). The rename does not go through the
   queue of the room.
5. **A side question does not check the restart hold** (a note of
   another group, checked at `68e42e6e61`). The restart hold came with
   `5cb1bf1b0d` (v0.1.198).
   - The refusal of the side route checks the bot holds, the pause of a
     starter, the usage cap and the hosted models. It has no check of the
     restart hold (`server/index.ts:11885`, a very long line, inside
     `createSideQuestionRoutes`).
   - `beginTurn` calls `restartHold.assertTurns()` first
     (`server/index.ts:7435`). So a turn is refused during a restart
     hold, but a side question can still start.
   - The busy count of the hold counts live turns, bots with an active
     turn, rooms at work and routine runs. It does not count side
     questions (`createRestartHold`, `server/index.ts:673`). So a restart
     does not wait for a side call. Inferred from the code, not run.
   - This adds one more check to point 11 of section 8 (one `admit`
     function). The side wiring of section 3 is now at `:11885`, not
     `:11886`. The hold check of `beginTurn` is at `:7435`, not `:7438`.

## Changes up to `741b0e8684` (after v0.1.198)

This section reads the commit `81a5674fea` (#8934) of the range
`68e42e6e61..741b0e8684` (upstream `main` on 2026-12-07, no tag yet). Each
line number in this section is at `741b0e8684`. `server/admission.ts`,
`server/host/person-first.ts` and `server/channel-queue.ts` have no diff
in the range.

1. **A press on a widget card is always queued as its own turn.**
   1. A widget press is a send with `widgetAction` and no typed text. A
      client still cannot give `followUp` with a press: 400 "only a typed
      message can choose how it meets the running turn"
      (`server/routes/bot-messages.ts:252`).
   2. New: the route itself gives every press `followUp: "queue"`
      (`server/routes/bot-messages.ts:426`). Before, a press had no
      `followUp`. On a busy 1:1 thread whose engine can steer, `admit`
      then chose steer (rule 5 of section 3.2), and the press went into
      the running turn.
   3. The commit message gives the fault. The steer prompt had the whole
      block of the press (`pressed`, `action`, `payload`). But the current
      message of the turn stayed the earlier one, so a replay or a later
      turn kept only the summary "[answering ... widget: ...]".
   4. Now, on an engine that can steer, `admit("direct-busy")` gives
      `queue` with `chose: "queue"` (`server/admission.ts:106`). On an
      engine that cannot steer, the press was already queued, and it still
      gets `queue` with no `chose` (`:107`).
   5. The press goes in front of teammate asks and unattended work only
      when it is the person's own message: `first: personsOwn`
      (`server/index.ts:7213`). `personsOwn` needs `personPresent`
      (`:7145`), and the route sets `personPresent` only for a paired
      session or the desktop app (`server/routes/bot-messages.ts:414`). So
      a press through the loopback of a server with no desktop goes to the
      end of the queue. Inferred from the code, not run.
   6. Person first: a chosen queue registers no wait
      (`server/index.ts:7214`). So on an engine that can steer, a press
      never stops the running turn. It waits for the end of the turn. On
      an engine that cannot steer, `chose` is empty, and person first
      watches the press. It can stop the turn after 60 s of a running tool
      call (section 3.4). Inferred from the code, not run. Changed in
      v0.1.199: Antigravity is now an engine that can steer, so a press
      there is a chosen queue (see "Changes up to `551b3a887f`", item 2).
   7. The answer is `202 { ok, queued: true, queueId, threadId, at }`. The
      route settles the press with the `queueId`
      (`server/routes/bot-messages.ts:430`). A delete of the queued press
      opens the card again (`reopenCancelledPress`, `:457`).
   8. The test holds a turn, presses a card, checks the answer `queued`
      with no `steered`, and checks that the next turn has
      `pressed: "Create routine"`, the payload and "Current message:" with
      the press (`server/chat-widgets.e2e.test.ts:158-221`).
   - Problems of `changelog.md` section 5: 2 "The same work done or
     delivered two times, or lost" (the block of a press was lost to a
     summary).
   - Sections that it changes: 3.2, 3.3 (item 1), 3.4.
2. **A steer of the queue can still take a queued press.** The route
   `POST /api/bots/:id/queue/:queueId/steer` takes the whole queue of the
   thread for any queued id (`holdSteeredQueue`,
   `server/steer-queue.ts:321-327`). It joins all prompts and steers them
   into the running turn (`server/routes/bot-messages.ts:461-539`). It has
   no check for a press. So "Steer all", or the second Enter after a new
   typed message, sends a queued press into the running turn. That is the
   case that point 1 removed. Inferred from the code, not run. No test
   covers it.
   - Problem of section 5: 2 "The same work done or delivered two times,
     or lost". Section 8, point 16, has the answer.
3. **Lines that moved.** The queued receipt of a room send is at
   `server/routes/channels.ts:528` and `:570` (`:524`, `:566` at
   `26a102f16`). `3f823c0fb7` (#8786, another group) adds `pointedRefs`
   to a queue item, so the lines of `server/steer-queue.ts` after line 40
   move by 2 or 3: `queuedAt` of a restored row is `:92`, the return of
   `queueSteeredMessage` is `:168`, `queuedSteeredMessage` is `:292-296`,
   and `holdSteeredQueue` is `:321-327`. In `server/index.ts` the side
   wiring stays at `:11885`. The restart hold and its busy count are at
   `:672` (`:673` at `68e42e6e61`), and the hold check of `beginTurn` is
   at `:7434` (`:7435` at `68e42e6e61`).

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads `db1507639c` (in v0.1.199, `e096d48b4c`) and checks
one old note and the line moves. All lines are at `551b3a887f`.
[`engine-turn-lifecycle.md`](engine-turn-lifecycle.md), "Changes up to
`551b3a887f`", item 1, has the driver details.

1. **Antigravity now takes a steer** (`db1507639c`).
   - The steer is a second `session/prompt`. Only Antigravity 1.5 or
     later with the name "Antigravity ACP Server" gets it
     (`server/drivers/acp/antigravity-acp.ts:834-845`). Its `initialize`
     result decides, through the `supported` gate
     (`server/drivers/acp/steer.ts:189-192`).
   - `queueing` is static and true for each Antigravity instance
     (`server/drivers/acp/capabilities.ts:20`,
     `server/drivers/antigravity.ts:231`). So `admit("direct-busy")` sees
     an engine that can steer (`server/index.ts:7155`).
   - On the packaged `agy_acp_server` or a CLI older than 1.5, the steer
     is `refused`. The server then queues the text
     (`server/index.ts:7173`, `:7202-7212`). It goes to the head only when
     it is the person's own message (`first: personsOwn`, `:7212`). (Changed in
     v0.1.200: a message with pointed items now counts as the person's own.
     See "Changes up to `3597bf62b6`", item 2.) This is the same case as "a
     queue that looks like a steer" in section 3.
   - The prompt steer refuses when the running prompt has already
     answered (`steer.ts:152`, `:160-163`). Inferred, not run: after the
     first steer of a run, each later steer is refused and queued.
   - A refused steer has no `chose`, so person first watches it
     (`server/index.ts:7159`, `:7214`). Inferred, not run: a second
     correction in one Antigravity run can stop the run after 60 s of a
     running tool call (section 3.4).
   - The steer refuses images (`server/drivers/acp/core.ts:1475-1476`).
     The adapter sets no `steerImages`, so a message with images is
     queued.
   - `server/drivers/acp/hermes-steer.test.ts:196-199` now lists 10
     drivers that do not steer, and `:206` checks Antigravity.
2. **A widget press on Antigravity is now a chosen queue**
   (`db1507639c` with `81a5674fea`). `admit` sets `chose: "queue"` when
   the engine can steer (`server/admission.ts:106-107`). Antigravity is
   now such an engine, also where its steer is refused. So person first
   never watches a press on Antigravity (`server/index.ts:7214`). Before
   v0.1.199, a press on Antigravity could stop the running turn. This
   changes item 6 of the section "Changes up to `741b0e8684`".
3. **A drained line with chips can answer a question** (an old note
   from `3f823c0fb7`, checked at `551b3a887f`).
   - A queue item keeps `pointedRefs` (`server/steer-queue.ts:41-42`).
     The send saves the item and then inserts it (`:164-165`). A restore
     reads it back (`:76-96`). The snapshot to the client leaves it out
     (`:105-115`). The drained row gets `pointed` (`:248`,
     `server/message-db.ts:221`).
   - The drain starts the turn with no `app` (`server/index.ts:7015-7020`).
     The guard that keeps a line with chips from answering a parked
     question reads only `opts.app.pointed` (`:7552`).
   - Inferred, not run: a queued line with chips can count as the answer
     to a parked question or a sign-in ask when it drains.
4. **Lines that moved in `server/index.ts`** since `741b0e8684`.
   `first: personsOwn` is at `:7212` (`:7213`). The restart hold is at
   `:671` (`:672`). The hold check of `beginTurn` is at `:7433`
   (`:7434`). The side wiring is at `:11884` (`:11885`). `:7145` and
   `:7214` did not move. `server/routes/bot-messages.ts:426` did not
   move.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads the backend part of `a02dbd270e` (v0.1.200). It
checks one old note, one line of `e6447a8aed` (v0.1.200) and the line
moves. A catch-up of batch 26 added the notes of other readers to items
2, 3 and 5. All lines are at `3597bf62b6`. `3ae5232968` (subagents) does not
change the queue or the steer. Its facts are in
[`engine-turn-lifecycle.md`](engine-turn-lifecycle.md), "Changes up to
`3597bf62b6`".

In short: the client now knows if an engine takes pictures in a steer.
The server did not change its rule. A queued message with a picture on
an engine that cannot steer pictures still goes back to the queue with
`blockedBy: "images"`. The client now offers "Stop and send" for it. That
client part was not read.

1. **`steerImages` is in the instance list** (`a02dbd270e`).
   - `server/harness/registry.ts:738` adds `steerImages` to the
     capabilities of each instance. A member gets the same capabilities
     (`server/routes/instances.ts:99`). The test is
     `server/steer-e2e.test.ts:169`.
   - The server gate did not change. A steer with pictures needs
     `queueing`, `steerImages`, `nativeImageInput` and `adapter.steer`
     (`engineSteersImages`, `server/index.ts:6065-6068`). Only Claude sets
     `steerImages` (`server/drivers/claude.ts:1714`).
   - The queue-steer route still does this:
     1. It holds the whole queue (`server/routes/bot-messages.ts:481`).
     2. It calls `admit("direct-busy")` with the picture flags
        (`:491-495`).
     3. For pictures that the engine cannot take, it puts the queue back
        and answers `200 { ok, queued, threadId, blockedBy: "images" }`
        (`:497-499`, `server/admission.ts:86-88`, `:108`, `:127`).
   - Not verified (UI): when the head of the queue has a picture and the
     engine has no `steerImages`, the queued action is "Stop and send".
     The commit text says that before, "Send now" got `blockedBy:
     "images"` and did nothing. The client reads the flag. The server
     answer does not say "stop and send".
2. **A message that points at something now goes first**
   (`e6447a8aed`, one line read).
   - `personsOwn` was `personPresent && !app && ...`. It is now
     `personPresent && !app?.fromApp && ...` (`server/index.ts:7135`).
   - Inferred, not run: a person's own message with pointed items or an
     attached page now goes to the head of the queue (`first:
     personsOwn`, `:7202`). Person first now watches it (`:7204`). Before,
     such a message went to the end. This changes item 1 of the section
     "Changes up to `551b3a887f`" for messages that carry `app`.
   - The typed stop uses a different rule (`72ec5f7865`, v0.1.201). The
     server gives `stopOnTypedCommand` the flag `fromApp: Boolean(app) &&
     !app?.onlyTab` (`server/index.ts:7132`). A message with that flag is
     never a stop (`server/host/person-stop.ts:71`). The route sets
     `onlyTab` only when the context is the bare block of the open tab
     (`server/routes/bot-messages.ts:359`).
   - At `551b3a887f` the two rules agreed: `personsOwn` used `!app`, and
     the typed stop used `Boolean(app)`. `e6447a8aed` (v0.1.200) widened
     `personsOwn`. `72ec5f7865` added only the `onlyTab` exception to the
     stop.
   - So the two rules now disagree for a message with pointed items or an
     attached page. Inferred, not run: a "stop" with a pick or a page does
     not stop the turn. It is steered into the turn, or it goes to the
     head of the queue, and person first watches it (`:7204`).
3. **The queued line with chips** (old note, applied in batch 25).
   - The drain still starts the turn with no `app`
     (`server/index.ts:7005-7010`).
   - The answer guard is now at `:7542`. Since `e6447a8aed`, it also
     reads `opts.app.attachedPage`.
   - The queue options carry `pointedRefs` but no `attachedPage`
     (`server/steer-queue.ts:136`). `steer-queue.ts` changed in the range
     only at `queuedPointed` (`:66-69`) and the `pointed` field of a
     drained row (`:253`).
   - Inferred, not run: the gap of item 3 of the section "Changes up to
     `551b3a887f`" still exists. A drained line with an attached page has
     the same gap.
   - The memory queue item has no field for the attached page, and no
     field for the connected apps that the person tagged
     (`QueueEntry`, `server/steer-queue.ts:20-50`). It keeps `fromApp`
     and `pointedRefs` only.
   - The page block and the note about the tagged apps stay only as text
     in the stored prompt. The send builds `lead` from `app.context` and
     the tagged apps (`server/index.ts:7081`). The queued prompt starts
     with `lead` (`:7135`). So the engine still reads the page after a
     drain. Only the flags that the answer guard reads are lost.
4. **Lines that moved in `server/index.ts`** since `551b3a887f`.
   `engineCanSteer` `:7155` is now `:7145`. The `chose` line `:7159` is
   `:7149`. `delivered` `:7173` is `:7163`. The queue of a refused steer
   `:7202-7212` is `:7193-7202`, with `first: personsOwn` at `:7202`.
   `personFirst.wait` `:7214` is `:7204`. The drain `:7015-7020` is
   `:7005-7010`. The guard `:7552` is `:7542`. The restart hold `:671` is
   `:676`. The hold check of `beginTurn` `:7433` is `:7423`. The side
   wiring `:11884` is `:11864`. The queue-steer route of
   `server/routes/bot-messages.ts` is at `:480-502`.
5. **A queued send that a restart cut short gets its pointed items back**
   (`e6447a8aed`, a catch-up note of batch 26).
   - At start-up, the server writes the user row of a `dispatching` or
     `interrupted` queue row (section 3.10). For a 1:1 row it now adds
     `pointed` through `queuedPointed` (`server/index.ts:14721`,
     `server/steer-queue.ts:66-69`). At `551b3a887f` it added only the
     fields of a spoken line.
   - The recovered row still has no `fromApp`, `dataContext`, `peerAsk`,
     `relay` or `reaction` (`server/index.ts:14717-14722`). A normal drain
     copies each of them into the row (`server/steer-queue.ts:247-255`).
     These gaps are older than the range.
   - Inferred, not run: a recovered line that an app sent does not show
     that an app sent it. The UI was not read.

## 2. Files read completely

Five subagents read the files in groups. I checked the key findings against
the code myself (the lines in section 3 marked "checked").

Server, decision and queue:
`server/admission.ts` (163), `server/admission-golden.test.ts` (146),
`server/steer-queue.ts` (325, 340 at `54a74441f`), `server/steer-queue.test.ts` (1083, 1152 at `54a74441f`),
`server/queue-dispatch-failure.test.ts` (63), `server/channel-queue.ts`
(225), `server/channel-queue.test.ts` (320), `server/room-queue.ts` (56),
`server/room-queue.test.ts` (80), `server/room-queue.e2e.test.ts` (210),
`server/room-steer-addressee.ts` (19), its two tests (35, 57),
`server/host/queued-reason.ts` (34) and its test (37),
`server/host/person-first.ts` (178) and its test (167),
`server/person-first.e2e.test.ts` (68, 128 at `54a74441f`), `server/person-stops.ts` (70) and its
test (135), `server/host/person-stop.ts` (94), `server/host/idle-threads.ts`
(50), `server/live-turns.ts` (30), `server/live-call-record.ts` (56),
`server/drain-coalescing-golden.test.ts` (279), `server/steer-e2e.test.ts`
(1079), `server/steer-unattended.e2e.test.ts` (180), `shared/follow-up.ts`
(37), `server/message-text.ts` (6).

Server, routes and storage:
`server/routes/bot-messages.ts` (872, 902 at `54a74441f`) and its test (809),
`server/chat-followups.test.ts` (223), `server/chat-followups-restart.test.ts`
(251), `server/message-db.ts` (999, 991 at `54a74441f`).

Drivers:
`server/drivers/acp/steer.ts` (190), `steer.test.ts` (161),
`devin-steer.test.ts` (149), `grok-steer.test.ts` (200),
`hermes-steer.test.ts` (248), `opencode-steer.test.ts` (132),
`grok-follow-up.ts` (113) and its test (60), `turn-state.ts` (138, 179 at `54a74441f`),
`capabilities.ts` (23), `custom.ts` (55), `grok.ts` (652), `hermes.ts` (465),
`devin.ts` (140), `kiro.ts` (130), `opencode-go.ts` (855), `rpc-error.ts`
(46), all in `server/drivers/acp/`; `server/drivers/codex-questions.ts` (58),
`server/drivers/codex-process.ts` (132).

UI:
`src/components/Composer.tsx` (987, 997 at `54a74441f`), `ComposerQueuedMessages.tsx` (173) and
its test (280), `ComposerSendButton.tsx` (79), `SharedQueueLine.tsx` (90) and
its test (63), `RoomQueueList.tsx` (40), `composer-simple.ts` (87),
`Composer.room-steer.test.ts` (87), `GroupView.queue.test.ts` (70),
`Composer.advanced.test.ts` (248), `Composer.ime.test.ts` (121),
`chat-bubble.ts` (139, 140 at `54a74441f`), `ChatView.user-bubble.test.ts` (86),
`ChatErrorBanner.tsx` (47), `bot-access/RoomComposer.tsx` (12), all in
`src/components/`; `src/state/queue-receipts.ts` (68) and its test (28),
`held-tails.ts` (92), `tail-review.test.ts` (139), `optimistic-send.ts` (54),
`app-store.ts` (118), `chat-snapshot.ts` (38), `message-history.ts` (147), all
in `src/state/`; `src/lib/stop-turn.ts` (106), `keyboard-shortcuts.ts` (264),
`follow-up.ts` (72), `send-key.ts` (95), `room-threads.ts` (79).

Documents:
`docs/specs/steer-vs-queue.md` (111), `docs/specs/steer-sigterm-audit.md`
(93), `docs/specs/aside-injection-seams.md` (62),
`docs/verification/chat-turns.md` (340), `docs/verification/chat-ui.md`
(359), `docs/verification/claude-tool-lifecycle.md` (144),
`docs/verification/grok-steering.md` (126),
`apps/docs/content/docs/features/chat-and-teams.mdx` (137, 143 at `54a74441f`).

Large files read in ranges are listed in section 9.

The update to `741b0e8684` (after v0.1.198): the diff of `81a5674fea`
completely. In ranges: `server/routes/bot-messages.ts` 240-260, 405-540;
`server/admission.ts` 96-112; `server/index.ts` 7140-7220;
`server/steer-queue.ts` 318-330; `server/chat-widgets.e2e.test.ts`
158-221.

## 3. How it works

### 3.1 The choice in the composer (1:1 chat)

1. The person types and presses the send key. The send key is Enter by
   default, Ctrl/⌘+Enter for a Japanese locale (`src/lib/send-key.ts:13-33`).
2. During IME composition, the key handler does nothing
   (`Composer.tsx:843`).
3. If the bot is idle, the send has no `followUp`. It is a normal send
   (`shared/follow-up.ts:25`).
4. If the bot is busy, the composer resolves a choice
   (`shared/follow-up.ts:18-30`, `Composer.tsx:519`, checked):
   - the engine cannot steer: always `queue`;
   - else the device setting, default `steer`;
   - Ctrl/⌘ with the send key (or with a click on Send): the other one of
     `steer` and `queue`.
5. A menu at the Send button also offers "Restart turn" (`restart`)
   (`shared/follow-up.ts:33-37`).
6. The UI sends `POST /api/bots/:id/messages` with `followUp`
   (`src/state/store.tsx:2368-2371`).

The engine "can steer" when the instance that runs the turn has
`capabilities.queueing` and a `steer` method (`Composer.tsx:150-154`,
`server/index.ts:7191`). The instance is the one of the running turn, not the
current setting of the bot (`index.ts:6087-6091`).

### 3.2 The decision on the server (checked)

`admit` in `server/admission.ts:96-163` is a pure function: "no IO, no store
reads, no adapter calls" (`:1`). For a send to a busy 1:1 thread
(`direct-busy`, `:102-110`), the rules in order:

1. `followUp` is `restart`: queue, with `chose: "restart"`.
2. The engine can steer and `followUp` is `queue`: queue, `chose: "queue"`.
3. The engine cannot steer, or a choice of computer is open: queue.
4. The message has pictures and the engine cannot steer pictures: queue,
   `blockedBy: "images"`.
5. In all other cases: steer.

(Changed after v0.1.198: a press on a widget card now always comes with
`followUp: "queue"`, so rule 2 or rule 3 queues it and rule 5 never steers
it (`server/routes/bot-messages.ts:426`). See item 1 of the section
"Changes up to `741b0e8684` (after v0.1.198)".)

Other surfaces of the same function: `direct` (idle thread: start, or queue
with the reason `capacity` or `group-turn`), `room` (queue when the room
works, never steer), `room-steer` (the manual steer of a queued room
message), and five that are not this feature (`guarded`, `unattended`,
`peer`, `opened-thread`, `incident`).

### 3.3 The send flow on the server (checked: `index.ts:7180-7253`)

1. The route checks the body. `followUp` must be `steer`, `queue` or
   `restart`, else 400. Only a typed message can carry it
   (`routes/bot-messages.ts:215-219`). (Changed after v0.1.198: the route
   itself gives a widget press `followUp: "queue"`,
   `server/routes/bot-messages.ts:426`. See item 1 of the section "Changes
   up to `741b0e8684`".)
2. A send with a known `sendId` gets the earlier result again: the stored
   message, or the same `queueId`. A `sendId` of a removed message gets 409
   (`index.ts:7134-7159`).
3. In a shared team chat, a message of a person who did not start the
   running turn always queues (`index.ts:7181`).
4. `admit("direct-busy")` decides (`:7187-7193`).
5. Steer: the server builds the prompt (with reply context and data context)
   and calls `adapter.steer`. An exception becomes `indeterminate`
   (`:7196-7202`).
6. The server reads the bot and the task again. 404 or 409 if one is gone
   (`:7203-7208`).
7. `steered` or `indeterminate`:
   - `steered`, but the turn ended: 409 "the running turn ended before the
     steered message could be recorded". Nothing is stored (`:7211-7216`).
   - else the server stores a user message with `steered: true`. It writes no
     queue row. Answer: `202 { ok, steered: true, threadId, message }`
     (`:7217-7234`).
8. `refused`, and the turn ended meanwhile: the server starts a turn or
   queues it by the idle-thread rules (`:7236-7238`).
9. Queue: the server writes a queue row, then answers
   `202 { ok, queued: true, queueId, threadId, blockedBy? }`. With `restart`,
   it then stops the turn (`:7239-7252`).

A queued message is **not** in the transcript. "Mid-turn sends wait here off
the transcript (else they become the active leaf mid-turn)"
(`steer-queue.ts:1`). The user row is written at drain time.

### 3.4 Person first (an automatic stop)

A steered message waits until the engine reads it, which is often only when a
tool call returns. `server/host/person-first.ts` watches this:

1. After a steer or a queue of the person's own message (not a room, a
   routine, a teammate or an app), the server registers a wait
   (`index.ts:7233`, `:7250`. At `54a74441f`: `server/index.ts:7210`,
   `:7227`).
2. If the oldest running tool call has run for `PERSON_FIRST_MS = 60_000` ms
   and the message is not answered, the server stops the turn
   (`person-first.ts:12`, `:98-126`). Override: `OMB_PERSON_FIRST_MS`.
3. A turn that waits on the person or on a computer is not stopped. It is
   checked again after 10 s (`:14`, `:116`).
4. Text that the engine wrote before it read the message does not count as
   an answer (`:128-133`).
5. The steered message goes back into the queue at the front, as the same
   transcript row (`rowId`), with a note for the model that says why the
   turn stopped (`index.ts:7233`). (Changed in v0.1.190: this is true only
   for a `steered` result. Person first watches an `indeterminate` steer and can
   still stop the turn, but it never goes back into the queue
   (`server/index.ts:7210`, `server/host/person-first.ts:98-104` at
   `54a74441f`). See point 2 of the section "Changes up to `54a74441f`".)

A queued message that the person chose (`queue`, `restart`) never triggers
this (`index.ts:7194-7195`). (After v0.1.198 a widget press is a chosen
queue on an engine that can steer, so it never triggers person first
either, `server/index.ts:7214`. See item 1.6 of the section "Changes up to
`741b0e8684`".)

### 3.5 The drain (checked: `steer-queue.ts:179-257`, `:194-272` at `54a74441f`)

1. The server calls `drainQueuedSends()` on each `turn.completed`, also a
   failed one, and from about 20 other places: Stop, a provider reload, a
   room turn end, the start-up (`index.ts:7031-7036`). One drain runs at a
   time. A nested call runs again after it (`:7040-7048`).
2. For each thread queue: if the bot or the task is gone, all rows become
   `cancelled` (`steer-queue.ts:197-202`, `:212-217` at `54a74441f`).
3. If the bot is busy, or the thread is blocked (capacity, a room turn,
   coordination), the queue waits (`:203`, `index.ts:7070-7071`. At
   `54a74441f`: `steer-queue.ts:218`).
4. The server takes one coalesced group from the head (`:206`, `:221` at
   `54a74441f`). See 3.6.
5. The rows of the group become `dispatching`. The group leaves the memory
   queue before the turn starts (`:208-212`, `:223-227` at `54a74441f`).
6. Each item becomes its own user row with `queueId`. An item with `rowId`
   uses its existing row (`:213-233`, `:228-248` at `54a74441f`).
7. The prompts are joined with a blank line (`:237`, `:252` at
   `54a74441f`). The server starts one
   turn with the last row as the user message (`index.ts:7049-7056`).
8. The turn ends: the rows are deleted. The start fails: the rows become
   `interrupted` and never run again (`:252-255`, `:267-270` at
   `54a74441f`).
9. A paused bot, a move or a provider change refuses the start. The server
   appends "queued message could not start — <reason>" and deletes the row
   (`index.ts:7056-7066`).

### 3.6 Coalesce rules (checked: `admission.ts:20-49`, `steer-queue.ts:260-266`, `:275-281` at `54a74441f`)

- The first item always drains. The next item joins when its sender identity
  is the same and the gap to the previous item is 0 to 120,000 ms
  (`DRAIN_COALESCE_WINDOW_MS`). The window is between adjacent items.
- Identity: an incident, a teammate bot (with origin and attended state),
  unattended work, or a person (`sender.id`, else the name, else `local`). A
  spoken line has its own identity for each call.
- A person's text never joins a teammate's work.
- A room also splits by reply target, keeps API, goal and pointed sends
  apart, and caps a group at 30 items (`DRAIN_COALESCE_MAX_ITEMS`,
  `channel-queue.ts:194-195`, `:214-219`). The 1:1 queue has no cap.

Order: first in, first out, with one exception. A person's own message on a
busy 1:1 thread goes in front of teammate work and unattended work
(`first`), and in a shared chat in front of other people (`aheadOfOthers`)
(`steer-queue.ts:141-146`, `index.ts:7248`). (Changed in v0.1.190: one
function makes this order for a live send and for a restore, so the order
stays after a restart (`server/steer-queue.ts:67-72`, `:82`, `:161` at
`54a74441f`). See point 1 of the section "Changes up to `54a74441f`".)

### 3.7 Steer a queued message (checked: `routes/bot-messages.ts:389-467`)

`POST /api/bots/:id/queue/:queueId/steer` with `{ threadId }`. The "Steer"
button and the second Enter both call it.

1. The server takes the **whole** queue of the thread out of memory, for any
   item id (`holdSteeredQueue`, `steer-queue.ts:301-307`, `:316-322` at
   `54a74441f`). The rows stay
   `pending`. A drain at the same time cannot take them.
2. In a shared chat, a person cannot steer the messages of another person:
   403 `waits_its_turn` (`:398-402`).
3. `admit("direct-busy")` with the picture flags. Pictures block: the queue
   goes back, `200 { queued: true, blockedBy: "images" }` (`:407-415`).
   (Changed in v0.1.200) Still true, now at
   `server/routes/bot-messages.ts:497-499`. The client now has
   `steerImages` and offers "Stop and send" for such a queue. See
   "Changes up to `3597bf62b6`", item 1.
4. All prompts are joined with a blank line and sent in one `adapter.steer`
   (`:416-425`).
5. `steered` with the turn still busy, or `indeterminate` with the bot still
   there: one user row for each item with `steered: true` and `queueId`, the
   rows are deleted, `200 { steered: true, messages, queueIds }`
   (`:429-455`).
6. `indeterminate` and the bot or task is gone: the rows are deleted and
   nothing is written to the transcript, then 404 or 409 (`:456-463`).
7. `refused`, or `steered` when the turn ended during the call: the queue
   goes back in front of new items, a drain starts if the thread is idle,
   `200 { queued: true }` (`:464-466`).

Case 7 with `steered` is a fault: the engine took the words, and the queue
also runs them again as a new turn. See section 8, point 3.

### 3.8 Remove and edit

- Remove: `DELETE /api/bots/:id/queue/:queueId` with `{ threadId }`. 403
  `queued_not_yours`, 404 "no such queued message", 200 `{ ok: true }`. The
  row stays as a `cancelled` row with empty text, so a resend with the same
  `sendId` gets 409 (`routes/bot-messages.ts:373-387`, `message-db.ts:333-347`).
- Edit: the server has **no** edit route. The UI does an edit as a remove,
  then puts the text into the composer. The text comes back only after the
  server confirms the remove, so a message that already started never runs
  two times (`Composer.tsx:443-462`, checked). The edited text is a new send
  at the end of the queue. Its old place is lost.

### 3.9 Stop

- Stop does not empty the queue. After the stopped turn ends, the drain
  starts the queued messages (`steer-queue.ts:1`, `host/person-stop.ts:85-87`,
  test `steer-queue.test.ts:993`).
- The Stop request names the running `turnId`. A Stop for a turn that already
  ended answers `already-stopped` and does not stop the queued message that
  started next (`routes/bot-messages.ts:813-825`, `src/lib/stop-turn.ts:1-4`).
- "Stop and send" (the UI for an engine that cannot steer) sends only the
  Stop. The drain then runs the queue (`Composer.tsx:438-440`).
  (Changed in v0.1.200) The queued action is also "Stop and send" when
  the head of the queue has a picture and the engine has no
  `steerImages` (commit text of `a02dbd270e`, UI not read).
- (Changed in v0.1.190) A bot can run room turns in several room threads
  at once. A Stop that names a room thread stops the room turn of that
  thread (`server/routes/bot-messages.ts:874`, `server/index.ts:4432-4433`
  at `54a74441f`). See point 4 of the section "Changes up to
  `54a74441f`".
- (Changed in v0.1.195) A Stop of a Claude turn first interrupts the turn
  and keeps the process. The process stops after 10,000 ms if the turn
  does not end (`server/drivers/claude.ts:296`, `:1561-1584` at
  `26a102f16`). See point 4 of the section "Changes up to `26a102f16`".

### 3.10 Restart recovery (`index.ts:15095-15149`)

1. At start-up, the server reads each row of `chat_followups`.
2. `dispatching` or `interrupted` rows (a turn may have started):
   - the owner is gone: the row becomes `cancelled`;
   - else the server writes the user row from the payload if it is not in the
     transcript, adds the notice `chat.notice.followupInterrupted`, and
     deletes the row. **It never sends these words to a model again.**
     (Changed in v0.1.200) The user row now gets the pointed items of a
     1:1 row, but not `fromApp`. See "Changes up to `3597bf62b6`", item 5.
3. `pending` rows load into the memory queues (`restoreSteeredMessages`,
   `restoreChannelMessages`).
4. After the server listens, it runs the first drain. The pending messages
   then run one time (test `chat-followups-restart.test.ts:204-209`).
5. A message steered on arrival has no row. Its transcript row with
   `steered: true` stays, and nothing runs again.
6. A backup import turns each pending row into `interrupted` and removes its
   prompt, so a copy never runs the work of its source
   (`workspace-backup.ts:830-838`).

### 3.11 Rooms

- A room send never steers on arrival: `admit("room")` queues while the room
  thread works (`admission.ts:120-121`).
- The person steers the head of the room queue with the "Steer next" button
  or the second Enter: `POST /api/groups/:id/queue/:queueId/steer`
  (`routes/channels.ts:493-624`).
- `admit("room-steer")` (`admission.ts:122-132`): the speaker bot must be
  present and able to steer; a line for another bot gives
  `blockedBy: "addressee"`; pictures give `blockedBy: "images"`; an item that
  is not the head gives 409.
- A line that names bots is for those bots. An unnamed line is not for a
  member that does a job from another bot, unless that member leads the room
  (`room-steer-addressee.ts:11-19`).
- The room steer takes the head group (one person's near messages) and puts
  the tail back (`channel-queue.ts:169-180`, `:210-212`).
- A room whose speaker cannot steer keeps the queue. Nothing stops the turn.
- The room queue sends no live event to the UI. Its chips are local to the
  client (`src/state/queue-receipts.ts:57-62`).

### 3.12 How each driver takes a steer

The contract (`server/contracts.ts:286-289`, `:324-329`, `:382`, checked):

```ts
/** The driver keeps a live session and can take a user message mid-turn (steer). */
queueing?: boolean;
/** steer() delivers `images` as structured input; requires queueing and nativeImageInput. */
steerImages?: boolean;
steer?(threadId: ThreadId, text: string, images?: readonly TurnImageInput[]): Promise<SteerOutcome>;
export type SteerOutcome = "steered" | "refused" | "indeterminate";
```

No driver emits an event for a steer. The turn id never changes, and each
turn has one `turn.completed`. No steer path stops or kills the engine
process.

| Driver | What `steer` sends | `steered` when | `refused` when | `indeterminate` when |
|---|---|---|---|---|
| Claude CLI (`claude.ts:1849-1868`, checked. (Changed in v0.1.195) The Agent SDK: `claude.ts:1592-1618` at `26a102f16`) | One stream-json line on stdin: `{ type: "user", message, uuid }`. Pictures as image blocks (`steerImages: true`). (Changed in v0.1.195) One user message into the input of the query | The stdin write succeeds. (Changed in v0.1.195) Also at once while the process starts (`:1604-1611`) | No turn, the turn closes, the write fails, a picture cannot be read. (Changed in v0.1.195) Also after a Stop was asked (`:1594`) | Never |
| Codex (`codex.ts:705-721`, checked) | JSON-RPC `turn/steer` with `threadId`, `input`, `expectedTurnId`; 10 s timeout | The request resolves | No turn, Stop asked, process gone, any RPC error | Timeout, or the turn settled during the call |
| Pi (`pi.ts:572-588`, checked. `:537-553` at `54a74441f`) | Frame `{ type: "steer", id, message }`; 20 s timeout for the answer | `success: true` | No turn, a synchronous write error, `success: false`. (Changed in v0.1.190: also before Pi accepts the prompt of the turn, `pi.ts:538`) | Timeout, process exit, async stdin error |
| Muse Code (`muse-code.ts:727-738`) | SDK command `turn/steer` with `expectedTurnId` | The command resolves | No turn, an `MspError` | Any other error |
| Chat API (`openai-chat.ts:969-974`, checked) | Nothing. The text goes into an in-memory list `asides` of the turn | Always, while the turn takes rounds | No turn, or the turn has stopped taking rounds (`ending`) | Never |
| ACP, command (Hermes, custom with `steer: true`) | A second `session/prompt` with `/steer <text>` | The agent's answer line accepts it | Empty text, turn not open, command not offered, the answer refuses, an RPC error while open | The prompt ends before a verdict, or the turn's own prompt is answered first |
| ACP, request (OpenCode) | Extension request `_session/steering`; 15 s timeout | The request resolves | `promptRequired`, an RPC error with a numeric code | Timeout, transport closed |
| ACP, prompt (Devin, the xAI CLI. Since v0.1.199 also Antigravity 1.5 or later, gated by `supported` on its `initialize` (see "Changes up to `551b3a887f`", item 1)) | A second `session/prompt` with the text | Once sent | Turn not open, capability absent, prompt already answered. Since v0.1.199 also `supported` says no | Never |

Details that matter for our design:

- **Chat API.** At the top of each round of its tool loop, the driver moves
  all parked asides into one `user` message, joined with a blank line, after
  the last `tool` message (`openai-chat.ts:623-630`). The steer never goes
  inside a tool batch. If the model gives its final answer while asides wait,
  the driver keeps the answer and runs one more round (`:783-786`). If the
  turn fails before it reads an accepted aside, the driver emits a
  `runtime.notice` `chat.notice.unreadMessage`. The words are lost to the
  engine (`:903`).
- **Claude CLI.** A steer that the CLI does not fold into the current step
  runs as the next native turn. The driver keeps one logical turn: it holds
  the `result` for 2 s (`STEERED_CONTINUATION_GRACE_MS`), and adds the usage
  of both native turns (`claude.ts:396`, `:1590-1667`). From CLI 2.1.282, the
  flag `--replay-user-messages` makes the CLI echo each steer, so the driver
  knows that the CLI took it (`:230`, `:1567-1572`).
- **Codex.** The driver does not name any error variant of `turn/steer`. Each
  RPC error that is not a timeout is `refused` (`codex.ts:716-719`).
- **ACP.** ACP has no steer method. Each agent has its own way
  (`acp/steer.ts:1-3`). A steer with pictures is always refused
  (`acp/core.ts:1573-1574`). In the prompt strategy, `steered` means "sent",
  and a later failure of that prompt fails the whole turn
  (`acp/core.ts:1397`).
- **Stop** is different for each driver. Codex sends `turn/interrupt`, waits
  750 ms, then kills the process tree (`codex.ts:637-666`). The Claude CLI
  closes stdin and kills at once, with no protocol interrupt
  (`claude.ts:1829-1836`). The chat API aborts the HTTP request
  (`openai-chat.ts:961-966`).

## 4. The data

### 4.1 Wire types (`packages/phone-protocol/src/wire.ts`)

- `FollowUp = "steer" | "queue" | "restart"`, default `steer`
  (`shared/follow-up.ts:4-9`).
- `SteerQueueReason = "capacity" | "group-turn"` (`:924`).
- `BotQueuedMessages` (`:926-928`): a map from thread id to a list of
  `{ queueId, text, reason?, why?, sender? }`. The server never sends the
  prompt or the reply context in it (`steer-queue.ts:88-98`, `:103-113` at
  `54a74441f`).
- Event frame `{ kind: "bot.queued", queues: BotQueuedMessages }` (`:960`). It
  is a full snapshot of all threads on each change, not a delta.
- On a stored message: `steered?: boolean` ("user messages sent INTO a
  running turn", `:504-505`), `queueId?: string` (the queue entry that a
  drained row came from, `:601-602`), `sendId`. `queued?: boolean` exists
  (`:599-600`), but no code sets it.

### 4.2 The memory queue (checked: `steer-queue.ts:20-53`)

`Map<threadId, { botId, items }>`. One item:

| Field | Required | Meaning |
|---|---|---|
| `messageId` | yes | The `queueId`, and the row id in the table |
| `text` | yes | The words that the person sees |
| `prompt` | yes | The text for the engine, with reply and data context |
| `queuedAt` | yes | Time, for the coalesce window |
| `replyToId`, `sendId`, `dataContext`, `mentions` | no | From the send |
| `reason`, `blockedBy` | no | Why it waits: `capacity`, `group-turn`, `images` |
| `sender`, `trigger`, `origin`, `peerAsk`, `unattended`, `relay`, `fromApp` | no | Who sent it and how it is billed |
| `via`, `callId` | no | A spoken line of a call |
| `rowId` | no | The transcript row of a steered message that person-first put back. (Changed in v0.1.190: only a `steered` result, never an `indeterminate` one, `server/index.ts:7210`) |

### 4.3 The table (checked: `message-db.ts:78-87`, `:199-237`, `:327-363`. At `54a74441f`: `:80-89`, `:230-239`, `:329-359`)

```sql
CREATE TABLE IF NOT EXISTS chat_followups (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,        -- "bot" | "channel" | "aside"
  owner_id TEXT NOT NULL,    -- bot id, or group id
  thread_id TEXT NOT NULL,
  send_id TEXT,
  status TEXT NOT NULL,      -- "pending" | "dispatching" | "interrupted" | "cancelled"
  payload TEXT NOT NULL      -- JSON of the item
);
CREATE INDEX IF NOT EXISTS chat_followups_receipt
  ON chat_followups(kind, owner_id, thread_id, send_id);
```

- The table is in `messages.db` of the data folder, in WAL mode. (Changed
  in v0.1.190: the database also has `busy_timeout = 5000`, so a write
  waits up to 5 s for a lock, `server/message-db.ts:51` at `54a74441f`.)
- Each write sets `PRAGMA synchronous = FULL` and runs in `BEGIN IMMEDIATE`,
  so the row is on disk before the server answers (`:228-237`).
- The server writes the row first, then changes memory. If the write fails,
  the queue does not change (test `chat-followups.test.ts:149`).
- The states of one row:

  | From | To | When |
  |---|---|---|
  | (none) | `pending` | A message is queued |
  | `pending` | (deleted) | A steer of the queue succeeds |
  | `pending` | `cancelled` | The person removes it, or the bot is gone at drain |
  | `pending` | `dispatching` | The drain starts its turn |
  | `dispatching` | (deleted) | The turn ends |
  | `dispatching` | `interrupted` | The start fails |
  | `dispatching`, `interrupted` | (deleted) | Start-up writes the user row and a notice |

- The table has no position column. A restart reads `ORDER BY rowid`, so an
  item that was put in front (`first`) can lose its place (not tested).
  (Changed in v0.1.190: the table still has no position column. The payload
  keeps the hints `first` and `aheadOfOthers`, and a restore puts each item
  in place with the same function as a live send
  (`server/steer-queue.ts:61-94`, `:155-161` at `54a74441f`). Tests cover it
  (`server/steer-queue.test.ts:298-365`). A row from an older build has no
  hints and keeps its `rowid` place. See point 1 of the section "Changes up
  to `54a74441f`".)
- Deleting a thread deletes its rows, `cancelled` rows included
  (`message-db.ts:653-665`).

### 4.4 Limits

| Name | Value | Place |
|---|---|---|
| Double-Enter window | 1,500 ms | `src/components/ComposerQueuedMessages.tsx:27` |
| Coalesce window | 120,000 ms | `server/admission.ts:20` |
| Room coalesce cap | 30 items | `server/admission.ts:23` |
| Person first | 60,000 ms, minimum 500, recheck 10,000 ms | `server/host/person-first.ts:12-14`, `:72` |
| Codex steer timeout | 10,000 ms | `server/drivers/codex.ts:709` |
| Pi steer timeout | 20,000 ms | `server/drivers/pi.ts:577` (`:542` at `54a74441f`) |
| ACP request steer timeout | 15,000 ms | `server/drivers/acp/core.ts:275` |
| Claude held result | 2,000 ms grace, 30,000 ms silence | `server/drivers/claude.ts:396`, `:400` |
| Codex Stop grace | 750 ms, then kill | `server/drivers/codex.ts:653` |
| UI steer busy state | 20,000 ms | `src/components/Composer.tsx:481` |
| UI receipts | 64 ids | `src/state/queue-receipts.ts:5-18` |
| Stop repeat guard | 1,000 ms | `src/lib/stop-turn.ts:12` |
| Queue length, text size, age of an item | none found | |

## 5. The UI

### 5.1 The keys (`Composer.tsx:841-910`)

| Key | Bot idle | Bot busy, 1:1 | Bot busy, room |
|---|---|---|---|
| Enter | Send | The setting: steer (default) or queue | Queue |
| Ctrl/⌘+Enter | Send | The other choice | Queue |
| Enter again within 1.5 s, empty composer | — | Steer the queue | Steer the queue head |
| Shift+Enter | New line | New line | New line |
| ArrowUp, empty composer | Edit the last sent message | Nothing | Nothing |
| Escape | Closes menus, cancels a reply, stops dictation | The same; no queue action | The same |

The second Enter steers only when all of these are true
(`ComposerQueuedMessages.tsx:29-47`, checked):

1. the engine can steer (in a room: the busy bot can steer, or no bot is
   marked busy);
2. the number of queued messages went up while the thread was busy. The
   window starts when the chip **arrives** from the server, not at the first
   Enter;
3. the composer is empty (attachments count);
4. at least one message is queued;
5. the time is inside the window.

The gesture steers `queuedMessages[0]`, the head (`Composer.tsx:428-441`).
With two or more queued messages, that is not the message that the person
just sent. In a 1:1 chat the server then steers the whole queue anyway (3.7).

### 5.2 The queued messages box (`ComposerQueuedMessages.tsx:49-173`)

- Place: directly above the composer, joined to it: rounded top corners, no
  bottom border, scroll after `max-h-36`. `aria-live="polite"`.
- One row for each message: an arrow icon (`CornerDownRight`), the text on one
  line with the full text as the tooltip, then the buttons. A message with a
  picture or a citation shows a short form, for example "Use this mockup
  [image]".
- Buttons:
  - **Steer**, on the first row only. Text: "Steer" (one message), "Steer
    all" (more, 1:1), "Steer next" (room). The tooltip says "Steer queued
    message now". While it works: "Steering…", disabled, the icon pulses.
  - **Edit** (pencil) on each row: "Edit: move this message back into the
    composer". Not shown when the composer is locked.
  - **Delete** (trash) on each row: "Delete this queued message".
- Region label: "1 queued message" or "{count} queued messages". No count is
  visible, and the box has no collapse.
- Engine cannot steer, 1:1: the button says "Stop and send" ("Stop the
  running turn and any work it handed to other bots, then send this message
  now").
- Engine cannot steer, room: no button, and the line "Queued. Sends when the
  room's current turn finishes."
- Reasons: "Queued. Starts when this bot has a free thread slot." and
  "Queued. This bot's room turn runs one at a time; it starts when that
  finishes."
- Empty queue: nothing is drawn.

### 5.3 The send button and the placeholder

- Busy and the send steers: the Send button label is "Send into the running
  turn". Busy and the send queues: a grey button with a clock icon, "Queue
  message", "Sends when the current turn finishes" (`composer-simple.ts:76-87`).
- A chevron next to Send opens "Choose how to send this message": "Steer now",
  "Queue" ("Run after the current turn"), "Restart turn" ("Start the turn over
  with this message. Also stops work it handed to other bots")
  (`ComposerSendButton.tsx`).
- Placeholder: "{name} is working. {key} sends this into the running turn",
  and with a queue "{name} is working. Press {key} again to steer the queued
  message into the running turn" (`composer-simple.ts:25-73`). This is the
  only place that tells the person about the double-Enter gesture.
- Stop: a square icon, "Stop this turn", next to Send while the bot is busy
  (`Composer.tsx:935-951`).

### 5.4 In the transcript

- A queued message is **not** in the transcript. The optimistic bubble goes
  away when the server answers `queued` (`store.tsx:2379-2388`).
- A steered message is a normal user bubble with one small grey line under
  the text: "sent mid-turn" (`ChatView.tsx:486-490`).
- A drained message is a normal user bubble with no label.
- After an interrupted drain at a restart: the user bubble and a notice row.

### 5.5 The UI state (`src/state/store.tsx:568-569`)

- `pendingQueued`: thread id to a list of `{ queueId, text, reason?, sender? }`.
  The chip is not optimistic: it shows after the server answers `queued`.
- `consumedQueueIds`: "receipts", at most 64 ids. A receipt stops a slow
  answer from adding a chip again after the message already left the queue
  (`queue-receipts.ts:1-18`).
- Sources: the send answer, the `bot.queued` frame (replaces all 1:1 queues),
  the snapshot `botQueuedMessages`, a `message` frame with a `queueId`
  (consumes the chip), the steer answer, a confirmed delete.
- Remove waits for the server. The chip stays until the server confirms.

### 5.6 Settings and other places

- "Sending while a bot works": "Steer it into the running turn" (default) or
  "Queue it for after the turn". Stored in `localStorage` on this device only
  (`AppSettingsRows.tsx:250-266`, key `omb-follow-up`).
- "Send messages with": Enter, Shift+Enter, or Ctrl/⌘+Enter (key
  `omb-send-key`).
- No setting for the gesture or its window.
- Shared team chat: the box is hidden. A line shows "Next: {name}'s request,
  then {count} more" and, for the writer only, "Yours: {text}" with a remove
  button (`SharedQueueLine.tsx`).
- `RoomQueueList` and `room-queue.ts` show **bots** that wait for a turn in a
  room, not queued messages.

## 6. The tests

What the reference guarantees, by area. The line numbers are the test start.

- **Decision** (`admission-golden.test.ts`): `direct-busy` steers plain text
  into a capable engine; pictures, an open computer choice and an incapable
  engine queue; `queue` and `restart` give `chose` (`:8`); pictures steer
  when the engine can (`:24`); a room never steers on send (`:64`); a room
  steer takes only the head (`:71`); a line for another bot is blocked
  (`:80`).
- **Coalesce** (`drain-coalescing-golden.test.ts`): a burst of three is one
  turn (`:70`); window + 1 ms splits (`:87`); senders never join (`:122`); a
  person's text never joins a teammate's (`:140`); the room cap is 30
  (`:243`).
- **Queue** (`steer-queue.test.ts`): the prompt is the same byte for byte
  through queue, hold, restore and drain (`:74`); a held queue cannot drain
  (`:391`); a restored queue goes before new items (`:418`); a queued message
  is not in the transcript until the drain (`:500`); two notes drain as one
  turn `"first note\n\nsecond note"` (`:561`); a cancelled message does not
  drain (`:608`); the queue drains after a Stop (`:993`); the row stays
  `dispatching` until its own turn ends (`:918`). (New in v0.1.190, lines
  at `54a74441f`. A `first` item stays in front of an unattended report
  after a restore (`:298`). The asker's own addition stays in front of
  another person's line (`:313`). Rows with no hints keep their `rowid`
  order (`:327`). A row with no time stays in front of a later `first`
  item across restarts (`:344`).)
- **Durability** (`chat-followups.test.ts`, `chat-followups-restart.test.ts`):
  a failed write changes nothing in memory (`:149`); a failed dispatch is
  never run again (`:170`); a `dispatching` row is never restored (`:189`);
  after a killed server, a pending message runs one time with its fields
  (`restart:204`), an uncertain one gives the user row and one notice with no
  second prompt (`restart:232`), a removed `sendId` still gets 409
  (`restart:220`), and a second restart replays nothing (`restart:239`).
- **Dispatch failure** (`queue-dispatch-failure.test.ts`): a thrown or
  rejected start sets `interrupted`, does not stop the other threads, and
  does not run again after a restore.
- **Person first** (`host/person-first.test.ts`): a tool call that ran 9 min
  is stopped at once (`:54`); a young one gets the rest of its minute (`:66`);
  text before the read does not count (`:94`); a wait on the person is never
  stopped (`:116`). (New in v0.1.190: person first never queues an
  `indeterminate` steer again, `server/person-first.e2e.test.ts:76` at
  `54a74441f`. Pi refuses a steer before its prompt is accepted,
  `server/drivers/pi.test.ts:1524`.)
- **End to end, POSIX only** (`steer-e2e.test.ts`): a plain message during a
  Claude CLI turn is steered with one reply (`:162`); `queue` runs as its own
  turn (`:203`); `restart` stops and runs next (`:236`); a steer that the CLI
  runs as its next native turn keeps one turn (`:320`); Codex steers through
  `turn/steer` and Stop reports no SIGTERM (`:702`); the queue steer route
  works (`:740`); an incapable engine keeps the queue, then drains after Stop
  (`:777`); a room steer folds the head into the Codex turn (`:802`).
- **Drivers**: each driver test checks `refused` with no turn, `steered` in a
  turn, and `refused` after the turn. Codex: an RPC error is `refused`, a
  timeout is `indeterminate`, and the process stays alive
  (`codex.test.ts:3718-3827`). Chat API: an aside parked during a tool round
  goes after the last `tool` message (`openai-chat.test.ts:661`), and a
  failure before the read gives a notice (`:607`). ACP: each strategy has its
  three outcomes (`acp/steer.test.ts`), and twelve agents have no
  `queueing` (`hermes-steer.test.ts:197`). Since v0.1.199 the list has
  10 drivers (`server/drivers/acp/hermes-steer.test.ts:196-199`)
  (see "Changes up to `551b3a887f`", item 1).
- **UI** (`ComposerQueuedMessages.test.ts`): the window opens only when the
  count goes up on a busy capable thread (`:57`); the second Enter needs an
  empty composer, a chip and an open window (`:66`); "Stop and send" when
  the engine cannot steer (`:155`). `store.test.ts`: a chip goes away when its
  user row arrives (`:1826`), only the matching id is consumed when two
  texts are equal (`:1910`), and no chip shows when the drain arrives before
  the send answer (`:1938`).

Not tested: the order of a `first` item after a restart (changed in
v0.1.190: tested now, see above); a crash during a queue steer; the `steered`-but-ended case of the queue steer route; the room
queue after a UI reload; the `chat_followups` rows in `message-db.test.ts:161`
(its title names them, but no assertion reads them).

## 7. Ours compared

Our code has nothing for this feature now.

- `crates/bot-protocol/src/lib.rs` has the identifier types only.
  `crates/bot-engine/src/lib.rs` is empty. `crates/bot-core/src/lib.rs` has
  `echo_reply` only.
- Our composer (`crates/bot-desktop/ui/src/features/chat/Composer.tsx:12-22`,
  ours) refuses a send while `sending` is true (`ChatPane.tsx:37`, ours). A
  message during a turn is lost, not queued.

What we plan:

| Topic | The reference | Our plan |
|---|---|---|
| Turn end | `turn.completed` with `ok` and `stopReason` | `turn.completed` with one `outcome` (D20, step 2.4) |
| Capability flags | `queueing`, `steerImages`, about 30 others | `Capabilities` with streaming, interrupt, approvals, tools (step 3.2). No steer flag |
| Driver methods | `sendTurn`, `interruptTurn`, `steer?` | `send_turn`, `interrupt` (step 3.3). No steer |
| Chat API driver | Parks asides, adds them at the next round | Step 5 streams one reply. No tool loop yet, so no round boundary |
| Store | `chat_followups` in SQLite, four states | Step 8 store has threads and messages. No queue table |
| One turn at a time | One turn for each thread | D8: one turn for each bot |
| Rooms | A room queue and a room steer | Step 14 and later |
| UI while busy | Queue box, steer, edit, Stop and send | Not planned. Step 7 shows the streamed reply only |

Where we differ: the plan has no answer for "the person sends while the bot
works". Steps 3 and 7 need one, because the first turn that streams makes the
question real.

(Changed in v0.1.194) The reference has a fourth answer, the `/btw` side
question (point 1 of the section "Changes up to `26a102f16`"). We have
nothing for it, and no plan step names it:

| Topic | The reference at `26a102f16` | Ours |
|---|---|---|
| A question beside a running turn | `POST /api/side-question`, a tool-free call on the engine of the thread, never queued (`server/routes/side-question.ts:40-100`) | Nothing. The composer refuses a send while a turn runs |
| Where a side conversation is kept | A memory map, gone at a restart (`server/side-conversations.ts:38-78`) | No store for it. Step 8 has threads and messages only |
| The checks before the call | Four checks, written again in the wiring (`server/index.ts:11886`) | No `admit` function yet (P34) |
| A one-off text call of a driver | `generateText` or the background call, chosen by which method the driver has (`server/side-jobs.ts:111-116`) | The driver contract of step 3 has `send_turn` and `interrupt` only |

## 8. Where we can be better

1. **One state type for a queued message, not four strings and a flag.** The
   reference keeps the state as a text column, a `rowId` field that means
   "already in the transcript", and a memory map that must agree with the
   table. A Rust enum (`Pending`, `Dispatching`, `Interrupted`, `Cancelled`)
   with the move rules in one function makes a wrong move (for example
   `Cancelled` to `Dispatching`) a compile error. Reason: a wrong state that
   the compiler refuses.
2. **The table is the queue.** The reference keeps a memory map and a table,
   and needs hold, restore and receipts to keep them the same. We can read
   the queue from SQLite each time, in one transaction with the turn start
   (the `AGENTS.md` rule: "Every state change in the runtime writes the row
   and its event in one transaction"). Reason: less code, and no two copies.
3. **Do not copy the double run in the queue steer route.** When the engine
   answers `steered` but the turn ended during the call, the route puts the
   messages back in the queue and drains them (`bot-messages.ts:429-430`,
   `:464-465`). The engine already has the words, so they can run two times.
   The arrival path does the opposite: it returns 409 and stores nothing
   (`index.ts:7211-7216`). Treat a late `steered` like `indeterminate`: store
   it once, never queue it. Reason: a known problem of the reference.
4. **Store a position.** The table has no order column, so a restart loses
   the "person first" order (`ORDER BY rowid`). An integer position column
   fixes it. Reason: a known problem of the reference. (Changed in
   v0.1.190: the reference repaired the order with hints in the payload and
   one insert function (`server/steer-queue.ts:61-94` at `54a74441f`). It
   needed two commits, and a row with no time gets the time 0. A position
   column is still less code. The reason is now "a problem that the
   reference had", not a problem that it has.)
5. **Say what `steered` means for each driver.** In the reference, `steered`
   means "accepted" for Codex and Pi, "written to stdin" for the Claude CLI,
   "parked in memory" for the chat API, and "sent" for the ACP prompt
   strategy. The chat API can then lose an accepted aside when the turn fails
   (`openai-chat.ts:903`). We can make the chat driver give unread asides back
   to the runtime at the turn end, so the runtime queues them. Reason: a known
   problem of the reference (accepted words are lost).
6. **One rule for which messages a steer takes.** The 1:1 route steers the
   whole queue for any id. The room route steers only the head group and
   refuses another id. The UI sends the head id and labels the button "Steer
   all". A steer request that names the ids it takes, and the same rule for 1:1
   and rooms, is less code and has no surprise. Reason: less code.
7. **Keep `admit` as a pure function.** This is the best part of the design.
   In Rust it is a function that takes plain values and returns an enum
   `Admission { Steer, Queue { reason }, Start, Refuse(code) }`. A table test
   covers it with no driver and no store, like `admission-golden.test.ts`.
   Reason: a wrong state the compiler refuses (each match must handle each
   case).
8. **The default for Enter.** The reference steers by default, and its own
   specification says "Enter queues". Our first engine is the chat API, where
   a steer waits for the next round of a tool loop that step 5 does not have.
   Queue by default until a driver can steer, then decide. Reason: the
   reference documents disagree, and steer needs a round boundary that we do
   not have yet.
9. **Do not copy the per-device setting.** The reference stores the follow-up
   choice in `localStorage`, and its own `DESIGN.md:54-56` says "No new
   settings". Ctrl/⌘+Enter and the menu give the other choice for one
   message. Reason: less code, and the reference breaks its own rule.
10. **Edit as a real operation.** The reference edit is a delete plus a new
    send at the end of the queue, so the message loses its place. An edit
    route that changes the text of a `Pending` row keeps the place. Reason: a
    known problem of the reference. This is optional, and costs one route.

From the update to `26a102f16` (v0.1.195), for the `/btw` side question.
These are open points for the plan, not decisions:

11. **One `admit` function for a turn and a side question.** The side route
    asks four checks that the wiring writes again
    (`server/index.ts:11886`), and it answers with text and no code
    (`server/routes/side-question.ts:71-72`). `beginTurn` sets a code for a
    hold or a pause (`server/index.ts:7438`). One pure function with a
    typed refusal gives the same checks and the same codes to both.
    Reason: one place for the rules, and a client that can tell a hold
    from a cap.
12. **The output cap is a capability of the driver.** Only two engines read
    `maxOutputTokens` (point 8.3 of the section "Changes up to
    `26a102f16`"). A driver flag says if the one-off call can cap its
    output. The runtime refuses a side question, or uses a smaller input,
    on a driver that cannot. Reason: a known problem of the reference.
13. **A limit for side questions that run at the same time.** The lock of
    the reference covers only follow-ups
    (`server/routes/side-question.ts:68`, `:75`). A count for each person
    and bot covers new ones too. Reason: a known problem of the reference.
14. **The fork copies the side turns in one transaction.** The reference
    makes the fork, appends each turn, and deletes the fork only when a
    write throws (`server/routes/tasks.ts:188-198`). One transaction with
    its event makes a half fork impossible. Reason: our rule in
    `AGENTS.md`, and a known problem of the reference.
15. **Follow the reference: the fork text comes from the server's own
    record.** The client sends only the id of the side conversation
    (`server/routes/fork-request.ts:9`, `server/routes/tasks.ts:185-193`).
    This agrees with the `AGENTS.md` rule for the text that opens a
    delegated turn.

From the update to `741b0e8684` (after v0.1.198), for a press on a widget
card:

16. **A press is never steered, by any path.** The reference now queues a
    press at the send route (`server/routes/bot-messages.ts:426`). But the
    steer route of the queue takes the whole queue of the thread and has
    no check for a press (`server/steer-queue.ts:321-327`,
    `server/routes/bot-messages.ts:461-539`). A queue item has no field
    that marks a press (`server/steer-queue.ts` has no `press` or
    `widget` field). So "Steer all" can still send a press into the
    running turn. Then the current message of that turn stays the earlier
    one, which is the fault that the commit names. Inferred from the code,
    not run. In our runtime
    the kind of a queued message is a field of the row (a press, a typed
    message, a teammate ask). `admit` refuses a steer for a press on each
    path, and a steer request that names its ids (point 6) cannot take a
    press. Reason: a known problem of the reference (item 2 of the section
    "Changes up to `741b0e8684`").

## 9. Not verified

Files read only in ranges:

- `server/index.ts` (15,276 lines): 800-809, 930-941, 1884-1891, 2020-2049,
  2174-2253, 2752-2791, 3446-3455, 3812-3896, 4008-4119, 4436-4485,
  4716-4727, 4940-5039, 6055-6104, 6700-6715, 6990-7309, 7455-7524,
  7560-7714, 8355-8524, 8985-9059, 10262-10325, 10462-10479, 10835-10904,
  11740-11904, 12326-12349, 15080-15219.
- `server/routes/channels.ts`: 360-695. `server/routes/threads.ts`: 100-129.
  `server/routes/tasks.ts`: 95-134. `server/workspace-backup.ts`: 755-854.
- `server/contracts.ts`: 205-389. `server/store.ts`: 852-865.
- `server/drivers/acp/core.ts`: 60-239, 268-281, 396-455, 556-605, 735-809,
  872-911, 1030-1119, 1270-1611. `acp/host.ts`: 100-129, 184-213, 250-373.
- `server/drivers/claude.ts`: 220-239, 355-409, 698-733, 830-1019,
  1040-1055, 1196-1241, 1380-1878, 1990-2029.
- `server/drivers/codex.ts`: 560-829, 926-955, 1000-1019, 1076-1171,
  1525-1591. `pi.ts`: 380-610, 700-794, 960-1013. `muse-code.ts`: 190-249,
  395-549, 640-782. `openai-chat.ts`: 198-213, 610-679, 735-979.
- The driver tests and the fake engines: only the parts about steer and Stop.
- `src/state/store.tsx` (3,285 lines): 112-173, 440-459, 555-594, 655-684,
  760-779, 880-931, 1100-1249, 1570-1690, 1715-1749, 2225-2464, 2560-2674,
  2732-2741, 2822-2835, 2965-3089. `src/state/store.test.ts`: 186-207,
  334-347, 1314-1343, 1806-2097, 2985-3149.
- `src/components/ChatView.tsx`: 395-504, 1100-1226. `GroupView.tsx`:
  700-729, 905-988. `AppSettingsRows.tsx`: 225-269. `DESIGN.md`: 40-59,
  228-239, 360-369. `src/locales/en.json`: search only.
- `packages/phone-protocol/src/wire.ts`: 330-344, 480-609, 880-999.

Claims not confirmed:

- What a real Codex app-server does after `turn/steer`. The driver has no
  code for it, and the fake engine emits nothing.
- The real error codes of the engines for a refused steer.
- Whether `@muse-code/sdk` has a timeout, and its error class at a process
  exit.
- Whether the room transcript shows "sent mid-turn".
- Where the UI keeps room chips after a reload. No server source was found.
- Who writes rows of kind `aside`. Start-up deletes them.
- The body size limit of the HTTP server, which can limit the text size.
- What `server/routes/tasks.ts` does with the queue of an archived thread.
- The e2e tests were read, not run. Two of them are skipped on Windows.

Where the documents disagree with the code:

1. `docs/specs/steer-vs-queue.md:58-60` says Enter on a busy 1:1 thread
   queues. The code steers by default (`shared/follow-up.ts:9`). The
   specification has no `followUp`, no setting and no "Restart turn".
2. The same file, `:75-77`: a room whose engine cannot steer gets the same
   "honest interrupt" as 1:1. The code never stops a room turn for this
   (`Composer.tsx:434-435`, test `Composer.room-steer.test.ts:80`).
3. The same file, `:73-74`: the second Enter steers "the just-queued"
   message. The code steers the head, and in 1:1 the server steers the whole
   queue.
4. The same file, `:62-65`: steer never interrupts. Person first stops the
   turn after 60 s of an unread message (`host/person-first.ts:1-8`).
5. The same file, `:111`: "Phase 1 adds this SPEC only". The feature is
   built.
6. `docs/specs/aside-injection-seams.md:34-46` says an ACP driver must not
   declare `queueing` or implement `steer`. Five ACP adapters do it
   (`acp/capabilities.ts:20`, `acp/core.ts:1573-1574`).
7. `server/contracts.ts:328` says a driver that cannot read a picture refuses
   the whole steer. Only the Claude CLI driver looks at pictures. The others
   ignore the argument, and the caller blocks pictures with `steerImages`.
8. `docs/specs/steer-sigterm-audit.md` gives line numbers in `codex.ts` and
   `codex.test.ts` that no longer match, and says `steerActiveTurn` returns a
   boolean. It returns the three outcomes.
9. `server/admission.ts:59` says room queues drain one item for each turn.
   The room drain takes a group of up to 30.
10. `apps/docs/content/docs/features/chat-and-teams.mdx:11` has one sentence
    on the feature. `DESIGN.md` has no part about the queue, steer or Stop.

Not verified for the range `fa1a92378..54a74441f`:

- Whether an `indeterminate` steer that person first stops ever gets an
  answer. The code gives no `requeue` and no notice
  (`server/index.ts:7210`, `server/host/person-first.ts:98-104`). The test
  checks only that the words do not run two times.
- Whether other drivers can take a steer before the engine accepts the
  prompt of the turn, as Pi did before `54588180f`. Only the Pi driver was
  read for this.
- Whether a lock wait of up to 5 s in `messages.db` stops the other work of
  the server. Nobody measured it.
- What `/new <text>` sends as `followUp` when the old thread is busy. The
  composer computes the choice for the old thread
  (`src/components/Composer.tsx:546`, `:580`) and sends to a new thread
  (`:599`).
- The lines of the other driver files in 3.12 and 4.4 are at `3aec210`.
  This batch did not move them, except for Pi.
11. Locale: `composer.followUp.steerHint` is "Interrupt what {name} is
    doing", but a steer does not interrupt. No use of it was found.

Not verified for the range `eb9059671..26a102f16`:

- The ranges `54a74441f..b73c43d5e` and `b73c43d5e..eb9059671` are not
  read for this file. Lines of this file at `54a74441f` can be wrong at
  `26a102f16`, except the lines that the section "Changes up to
  `26a102f16`" names.
- How the fork thread replays its transcript to the engine in its first
  turn. The side turns are plain `text` rows (`server/routes/tasks.ts:193`),
  so a model reads them as earlier turns of that thread. The replay code
  was not read.
- What a `steer` that the Claude driver accepted during start-up does when
  the process starts and the write then fails. The pending id is removed
  (`server/drivers/claude.ts:1607-1609`), but the server already has
  `steered`. No test of that case was read.
- Whether the background calls of Codex and ACP engines respect the abort
  signal of a side question. The route aborts it
  (`server/routes/side-question.ts:76-83`). The two driver functions were
  read only at their start.
- The UI drawer of `/btw` (`src/`), by the rule of the batch.

**Not verified in batch 23:**

- The steer rules of the xAI CLI engine that `9364a21d41` brings back.
  Only the lines that item 1 of the section of batch 23 cites were read.
- Whether a room thread rename returned 409 while busy before
  `9991432796`. The diff of that commit was not read.

**Not verified in the update to `741b0e8684` (after v0.1.198):**

- That "Steer all" in the UI sends a queued press into the running turn
  (item 2 of the section "Changes up to `741b0e8684`"). It is inferred
  from the route and the queue code. The UI was not read, and no test
  covers it.
- That a press through the loopback of a server with no desktop goes to
  the end of the queue (item 1.5). Inferred from `personPresent`
  (`server/routes/bot-messages.ts:414`), not run.
- What a steer of a queued press does to its card. The card is settled
  with the `queueId` at the send (`server/routes/bot-messages.ts:430`).
  The steer route settles the held queue
  (`settleHeldSteeredQueue`), but the card code of that path was not read.
- What text the engine gets when a queued press drains with other queued
  messages of the same thread. The coalesce rules of section 3.6 were not
  read again at `741b0e8684`.
- The update to `551b3a887f` (v0.1.199 and after): nobody ran a real
  Antigravity CLI. The refusal of a second steer in one run and the
  person-first stop of the queued text are inferred from the code. The
  drain of a line with chips as an answer is inferred, not run.

**Not verified in the catch-up of batch 26 (`3597bf62b6`):**

- That a typed "stop" with a pick or a page does not stop the turn
  (item 2 of "Changes up to `3597bf62b6`"). Inferred from the code, not
  run.
- How often `appContextBlock` is not empty. When it is not empty, the
  send has an `app`, so a plain typed "stop" is also not a stop
  (`server/routes/bot-messages.ts:351-360`). This rule is older than the
  range.
- What the UI shows for a recovered row with no `fromApp` (item 5).
