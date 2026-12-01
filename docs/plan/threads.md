# Plan: Threads

The proposals from the research file
[`../research/features/threads.md`](../research/features/threads.md)
(batch 6, reference commit `eee23ebbe`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 8, 11 and 12.
- **State:** all open.
- **The main finding:** the unit of busy is the thread, and what waits for a
  free slot is a message, not a thread. A send that finds no free slot goes
  into the SQLite queue with the reason `capacity`
  (`server/index.ts:2179-2191`; `server/steer-queue.ts:140`, `:155`).

## Proposals

- **P182 (decision, replaces the D8 item "One turn per bot at a time").
  The thread is the unit of busy.** One running turn for each thread. A bot
  runs several threads at once, up to a limit. Busy never belongs to the
  bot. This also decides P3.
  - Why: follows the reference. The plan that D8 cites says "the
    direct-conversation decision below is superseded"
    (`docs/plans/2026-09-02-bot-concurrency.md:6-8`). The code tests busy
    for each thread and counts busy threads for the limit
    (`server/index.ts:2179-2191`). `docs/comparison.md:77-79` records the
    conflict.
- **P183 (plan, step 11). Rename step 11 and split it.** The name becomes
  "Threads: a bot has more than one thread". The pull requests: the
  `threads` table and its commands; the slot and the limit; the queued
  reason and the restart rule; the thread list. The three thread tools go
  in step 12.
  - Why: follows the reference: "The existing direct-bot Tasks become
    Threads" (`docs/plans/2026-09-09-independent-threads.md:3-4`).
- **P184 (step 11). One slot type, a queued reason, and every thread loads
  as idle.** A slot enum for each bot and thread: `Idle`, `Starting`,
  `Running`, `WaitingOnPerson`, `Settling`, taken by one `try_claim` before
  the first `await`. A thread that waits for a slot has `Queued { reason }`,
  and the window gets it. The slot is never stored; the queue rows are.
  - **Problem in the reference:** Busy has four sources that can disagree
    (`server/store.ts:278-279`, `:1630-1635`; `server/index.ts:2179-2181`).
    A room reads the bot-level `bot.busy`, so one busy thread blocks the bot
    in each room (`server/index.ts:3858`). The window and `list_threads`
    find "queued" by different rules, so the person and a bot can see a
    different state for one thread
    (`src/components/SidebarBotActivity.tsx:23`;
    `server/routes/internal-threads.ts:51-56`). The release problem: "Busy"
    and races between bots (v0.1.81, v0.1.180).
  - Why: better than the reference. It has four sources of busy: the task
    flag, the claim map, the room `busyBotId` and the bot-level slot
    (`server/store.ts:278-279`, `:1631-1636`; `server/index.ts:2179-2181`),
    and callers still read `bot.busy` (`server/index.ts:3858`, `:4988`).
    The window and `list_threads` each find "queued" by their own rule
    (`src/components/SidebarBotActivity.tsx:20`;
    `server/routes/internal-threads.ts:47-55`).
- **P185 (step 11). The limit is a setting with a real "not set" state, and
  the main thread has a reserved slot.** The default follows the
  reference: one thread for each 2 GiB of memory, from 3 to 16, and a
  setting from 1 to 16. No saved value means "follow the memory". Decide it
  with P70.
  - **Problem in the reference:** The first save of any `threads` setting
    stores the default of that moment, so more memory later never raises the
    limit (`server/config.ts:897`). The main thread is never at the limit
    but counts against the others, so a bot runs one thread more than its
    limit (`server/index.ts:2190`;
    `server/thread-capacity-api.test.ts:229-257`). The release problem:
    section 6, "One conversation for each bot" (v0.1.128, v0.1.140,
    v0.1.180).
  - Why: better in two points. The first save of any `threads` setting
    writes the default of that moment, so more memory later never raises
    the limit (`server/config.ts:897`). The main thread is never at the
    limit but counts for the others, so a bot runs the limit plus one
    (`server/index.ts:2190`; `server/thread-capacity-api.test.ts:229-257`).
  - Source: `server/bot-thread-limits.ts:5-6`, `:15-18`;
    `server/config.ts:270`.
- **P186 (decision, step 12). `start_thread` opens the thread from stored
  data.** The tool stores the request as its own row first, then builds the
  opening of the new thread from that row. The create, the chip in the
  source thread and the queue row go in one transaction.
  - Why: `AGENTS.md`: "Text that opens a delegated turn is built from
    stored data, never from model output." The reference puts the model's
    `message` into the opening, and the three writes are separate
    (`server/index.ts:13883-13896`; `server/steer-queue.ts:140`).
- **P187 (step 11). Thread events in the protocol.** `thread.created`,
  `thread.updated`, `thread.deleted` and a slot change, each written with
  its row in one transaction.
  - **Problem in the reference:** No frame says that a thread was deleted
    (`packages/phone-protocol/src/wire.ts:964`). The window guesses it from
    two frames that can arrive in either order, so it can show stale
    messages (`src/state/store.tsx:1136-1148`). The release problem: none;
    this is a judgment call.
  - Why: better than the reference. It sends whole or partial `bot` frames
    only (`packages/phone-protocol/src/wire.ts:964`), and the window guesses
    a deleted open thread from two frames (`src/state/store.tsx:1136-1148`).
    D20 has turn events only.
- **P188 (decision). The selected thread stays in the window.** The server
  keeps no selected thread for each bot. Each command names its thread
  (see P31).
  - **Problem in the reference:** Each switch saves `bot.threadId` in the
    bot file (`server/routes/tasks.ts:253`; `server/store.ts:2189-2196`).
    Two windows on one bot change the selected thread of the other window,
    and the window needs guard code to keep its own
    (`src/state/snapshot-navigation.ts:52-89`). The release problem: section
    6, "One conversation for each bot" (v0.1.67, v0.1.180).
  - Why: better than the reference. It saves `bot.threadId` on each switch
    (`server/routes/tasks.ts:241-264`), two windows fight over it, and the
    window has guard code for it (`src/state/snapshot-navigation.ts:52-89`).
- **P189 (step 8). A `threads` table, not threads inside the bot file.** One
  row for each thread, in the same database as the messages. A delete is
  one transaction.
  - **Problem in the reference:** A crash before the next full save of
    `bots.json` loses a thread change that a narrowed save did not name
    (`server/bots-text.ts:4-6`). A delete saves the file inside the SQL
    transaction, so a failed commit after the save leaves the file and the
    database different (`server/message-db.ts:653-666`;
    `server/store.ts:2235-2242`). The release problem: "State lost at a
    restart or a crash" (v0.1.107, v0.1.165).
  - Why: better than the reference. It keeps the threads inside
    `bots.json` and writes the file again on each change, with a known
    crash gap (`server/bots-text.ts:4-6`). Its delete runs a file save inside
    an SQL transaction (`server/message-db.ts:653-666`).
- **P190 (step 8 or 11). A queued message that cannot start for a short-lived
  reason stays queued.** Only a final refusal removes it.
  - Why: the problem "the same work lost". The reference drops it with only
    an activity row (`server/index.ts:7038-7048`).
- **P191 (step 11). The server sets the archive and snooze times, and sends
  an event at the end of a snooze.**
  - **Problem in the reference:** The server stores the archive and snooze
    times that the window sends, so a window with a wrong clock sets a wrong
    time (`server/routes/tasks.ts:339-351`). Nothing is sent when a snooze
    ends, so each window must keep its own timer to show the thread again
    (`server/index.ts:2846-2853`;
    `src/components/SidebarThreadRow.tsx:169-184`). The release problem:
    none; this is a judgment call.
  - Why: better than the reference. It keeps the time that the window sends
    (`server/routes/tasks.ts:338-351`). An ended snooze stays on disk, and
    nothing is sent at its end (`server/index.ts:2846-2853`): each window
    keeps its own timer (`src/components/SidebarThreadRow.tsx:169-184`).
- **P192 (step 11). "Works in a folder" is a capability flag of the
  driver.**
  - Why: `AGENTS.md` gates engine behaviour on capability flags, never on a
    driver's name. The reference uses a list of driver names
    (`server/workspace.ts:16-18`).
- **P193 (step 11). Small rules for the thread record.**
  - One unit for the title length: characters. The reference counts UTF-16
    units at the route (`server/index.ts:13856`) and code points in the
    schema (`server/drivers/agents-schema.ts:58-60`).
  - A flag "named by the person" that a new generated title respects
    (`server/routes/tasks.ts:423-446`).
  - The `start_thread` reply gives the limit that was used
    (`server/index.ts:13898-13906`, against `:2190`).
  - A named constant for the short list (the literal 6 at
    `src/components/SidebarThreadRow.tsx:165`).

## Notes for the changelog

- The quote of v0.1.151 "marked busy with nothing running" is in section 5
  of `../research/changelog.md` but not in the row of v0.1.151.
- The fix of v0.1.161 that frees a turn whose engine process ended is only
  in `../research/changelog-check.md:524`.

## New proposals from the update to `238f2c67e` (v0.1.187)

The main session gives these proposals their P-numbers. Line numbers are at
`238f2c67e`. The research is in the section "Changes up to `238f2c67e`
(v0.1.187)" of
[`../research/features/threads.md`](../research/features/threads.md),
which covers `eee23ebbe..238f2c67e`.

- **P906 (plan, step 12). A bot files its own threads: `chat_folders`.**
  Follow the reference of after v0.1.186: a bot lists its folders with
  their threads, creates a folder, and moves one of its own threads into a
  folder or out of it. The default thread is the thread of the turn. A
  teammate's or a room's thread is never moved. A bot cannot rename,
  delete or reorder a folder. Rooms refuse the tool.
  - Better than the reference: one name rule for the person and the bot,
    and a "kept" mark that only a person sets.
  - **Problem in the reference:** two rules for one folder name. The bot's
    create gives back a folder that has the same name
    (`server/routes/internal-threads.ts:156-157`). The person's create makes
    a second folder with the same name (`server/routes/tasks.ts:153-163`,
    `server/store.ts:1902-1912`). After that, a bot's move by that name
    fails with 409 (`server/routes/internal-threads.ts:173`).
  - **Problem in the reference:** a one-shot hand-off thread that is "filed
    in a folder" never closes on its result
    (`server/host/finished-work.ts:9-17`). That rule was for a thread that
    the person kept. Now the receiving bot can file the thread that it
    works in (`server/routes/internal-threads.ts:164`, `:175`), so a thread
    that the person did not keep stays open in the sidebar.
  - The release problem of both: none. This is a judgment call.
  - Source: `server/routes/internal-threads.ts:134-177`;
    `server/drivers/agents-catalog.ts:846`.
- **P907 (plan, step 12). A bot sets its main thread: `set_main_thread`.**
  Follow the reference of v0.1.182: the bot sets its main thread to one of
  its own open threads, or clears the choice. One helper applies the same
  rule to the person's choice and to the bot's choice, so the two cannot
  drift. An automation run's thread or an archived thread gives a refusal
  with the reason. Rooms refuse the tool. Follows the reference.
  - Source: `server/main-thread.ts:35-39`; `server/routes/bot-patch.ts:249`;
    `server/routes/internal-threads.ts:112-133`.
- **P908 (plan, steps 11 and 12). A room thread can be closed.** Follow the
  reference of v0.1.182: a member who may post closes or reopens a room
  thread. A bot closes only the room thread that it speaks in, with
  `close_thread` and no id, and the close takes effect when its turn ends.
  Any new line from a person, or reply from a bot, reopens the thread. Each
  room turn is told to close its thread when the work is finished.
  - Better than the reference: write the pending close with the turn row,
    one close type for every thread, and a clear refusal of a missing id
    outside a room.
  - **Problem in the reference:** the pending close of a bot is in a map in
    memory (`server/room-thread-close.ts:10`). A restart during the turn
    loses it, and the thread stays open. Our runtime writes the pending
    close with the turn row, in one transaction (AGENTS.md). The release
    problem: "State lost at a restart or a crash" of section 5 of
    `docs/research/changelog.md` (6 of 6 periods).
  - **Problem in the reference:** two close records with two shapes, `{
    botId, name, at }` for a bot's thread and `closedAt` with `{ kind, id,
    name }` for a room thread (`packages/phone-protocol/src/room-threads.ts:7-11`).
    In a bot's own thread, `close_thread` with no id gives the 400 "you
    cannot close the thread you are speaking in"
    (`server/routes/internal-threads.ts:198`;
    `server/drivers/agents-call.ts:436`). The release problem: none. This
    is a judgment call.
  - Source: `server/routes/channels.ts:269-300`;
    `server/routes/internal-threads.ts:185-191`;
    `server/room-thread-close.ts:16-42`; `server/system-prompt.ts:311-312`.
- **P909 (plan, step 11). Delete the closed threads, and `/archive` and
  `/delete` in the composer.** Follow the reference of v0.1.182: the bulk
  delete takes `scope: "closed"`, and the server checks again for each
  thread that it is still closed and not pinned, because the list in the
  window can be old. The refusal is `not-closed`. The composer of a bot's
  thread takes `/archive` (with Undo) and `/delete` (with a confirmation).
  Both refuse while the thread is busy. Follows the reference.
  - Source: `server/routes/bulk-delete.ts:3-19`;
    `server/routes/tasks.ts:234`;
    `src/components/use-composer-thread-command.tsx:41-90`.
- **P910 (plan, step 11). The instant title skips our own note.** Follow the
  reference of v0.1.182: the instant title skips the note at the start of
  a delivered line that says who sent it. A line that is only the note
  leaves the thread untitled. Our turn text is built from stored data
  (AGENTS.md), so our note has a fixed shape, and the strip is exact.
  Follows the reference.
  - Source: `server/thread-title.ts:10-14`; `server/store.ts:1008`, `:2204`.
- **P911 (plan, steps 11 and 14). A record line for a hand-off in the main
  thread.** Follow the reference of v0.1.182: a direct hand-off to a bot in
  another thread leaves one quiet line in the bot's main thread, which opens
  the hand-off thread. New hand-offs from the same sender fold into it with
  a count. The line marks nothing unread and is not model context.
  - Better than the reference: write the line to the main thread that the
    resolver gives at that time, and keep the id of the last record line on
    the thread row.
  - **Problem in the reference:** no line is written when the main thread
    that the person chose is archived
    (`server/host/handed-line.ts:72-78`). A one-shot thread closes on its
    result, so the work can leave no sign in the bot's chat. The fold test
    reads the whole active path of the main thread for each hand-off
    (`handed-line.ts:57-59`). The release problem: none. This is a judgment
    call.
  - Source: `server/host/handed-line.ts:1-83`; `server/index.ts:3860`,
    `:13590`.
- **P912 (decision, step 11, refines P188). The read mark is apart from the
  selection.** Under P188 our server keeps no selected thread. Add: the
  window sends the "read" call only when the person opens a thread, never
  for an automatic open at launch. This follows the intent of the reference
  of v0.1.182, where an automatic switch sends `seen=0`.
  - **Problem in the reference:** one request moves the selection and also
    decides the read state, through a query flag
    (`server/routes/tasks.ts:253-257`). A client that forgets the flag marks
    unseen work as read. The release problem: none. This is a judgment
    call.
  - Source: `src/state/read-visible.ts:27-38`, `:93`;
    `server/routes/tasks.ts:256-257`.
- **P913 (plan, step 11). Thread tabs, the thread panel and the room feed.**
  Follow the reference:
  1. A tab is each thread that is still open, whoever opened it, plus the
     main thread, the pinned threads and the open thread
     (`src/components/thread-tabs.ts:25-29`).
  2. The thread panel beside the chat keeps its own width beside the open
     Inbox. A change of the width key ends a drag
     (`src/components/ForkPanel.tsx:19-21`, `:35-39`;
     `src/components/computer-panel-resize.ts:42-46`).
  3. A short room feed starts at the top of the pane
     (`src/components/room-feed/RoomFeedView.tsx:173`).
  Follows the reference.
- **P914 (plan, step 12). `list_threads` reads the state of a page in one
  pass.** Follow the reference of v0.1.185: pick the rows of the page
  first, then read the hand-off state of only those threads in one pass. In
  our store this is one query with `thread_id IN (...)`. Follows the
  reference.
  - Source: `server/routes/internal-threads.ts:50-90`;
    `server/runtime-coordinator.ts:267-287`.
- **Addition to P193 (step 11).** The folder name is a second place that
  counts UTF-16 units (`server/routes/internal-threads.ts:154`,
  `server/routes/tasks.ts:153`). The store then cuts with `slice(0, 80)`
  (`server/store.ts:1906`). The rule "one unit for the length" covers
  folder names too.

The most important: P908, because its pending close is state that a restart
loses, and P906, because a bot now changes the sidebar of the person.

## New facts after v0.1.187

The update read `238f2c67e..fa1a92378` for the room speaker commits. The
research file has the section "Changes up to `fa1a92378` (after
v0.1.187)".

- **Addition to P184 (step 11).** A room thread is held by a speaker entry
  in memory, not by the thread slot. After v0.1.187 a sweep frees an entry
  that a gone turn left, 10 s after the claim
  (`server/host/room-speaker.ts:10`, `:27-38`; `server/index.ts:15009`;
  commits `b239a0fc6`, `a5e917ba1`). This is a fifth source of busy for
  P184 to replace. P946 in [`bot-coordination.md`](bot-coordination.md)
  proposes that a room member turn takes the same slot.
