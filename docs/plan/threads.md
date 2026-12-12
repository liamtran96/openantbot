# Plan: Threads

Updated on 2026-12-12 to commit `3597bf62b6` (the tag v0.1.201, batch 26). The section "New proposals from batch 26 at `3597bf62b6` (v0.1.200 and v0.1.201)" adds P1872 to P1875, and the section after it has new facts for P186, P187, P189, P909, P1136 and P1585.

Updated on 2026-12-08 to commit `551b3a887f` (upstream main after v0.1.199, batch 25). The section "New proposals from batch 25 at `551b3a887f` (v0.1.199 and after)" adds P1741 and P1742, and the section after it has new facts for P186, P189, P193, P1260, P1585, P1672 and P1673.

Updated on 2026-12-07 to commit `741b0e8684` (upstream main after v0.1.198, batch 24). The section "New proposals from batch 24 at `741b0e8684` (after v0.1.198)" adds P1671 to P1673, and the section after it has new facts for P189, P192, P1585 and P1649.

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
- **Update of 2026-12-05:** updated on 2026-12-05 to commit `26a102f16`,
  the tag v0.1.195. The update covers only the range
  `eb9059671..26a102f16`. The new proposals are P1448 and P1449, at the end
  of this file.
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
    in each room (`server/index.ts:3858`).
    - **Note (v0.1.190):** a room turn is now busy for its room thread
      only, and the bot-level slot is a map for each room thread
      (`server/room-activities.ts:6-18`; `server/store.ts:271` at
      `54a74441f`). A busy one-to-one thread still blocks every room turn
      of the bot (`server/store.ts:1628-1632`). The four sources of busy
      are now the task flag, the claim map, the room `busyBotId` and
      `RoomActivities`. See P1135. The window and `list_threads`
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
    (`server/workspace.ts:16-18` at `26a102f16`; at `68e42e6e61` the list
    is in `shared/recovery-compatibility.ts:2-4`).
- **P193 (step 11). Small rules for the thread record.**
  - One unit for the title length: characters. The reference counts UTF-16
    units at the route (`server/index.ts:13856`) and code points in the
    schema (`server/drivers/agents-schema.ts:58-60`).
  - A flag "named by the person" that a new generated title respects
    (`server/routes/tasks.ts:423-446`).
    - **Note (v0.1.190):** the reference now has this flag, `titleMode`.
      This bullet now follows the reference. See P1131.
  - The `start_thread` reply gives the limit that was used
    (`server/index.ts:13898-13906`, against `:2190`).
  - A named constant for the short list (the literal 6 at
    `src/components/SidebarThreadRow.tsx:165`).
    - **Note (v0.1.190):** the 6 is now a parameter `openLimit = 6`
      (`src/components/SidebarThreadRow.tsx:173` at `54a74441f`). The
      caller passes 10 or 6 as literals (`src/components/Sidebar.tsx:520`).
      The new list of 10 rows has a named constant
      (`UNGROUPED_THREAD_LIMIT`, `src/components/SidebarThreadRow.tsx:134`).
      The bullet still applies. See P1136.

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

## New proposals from the update to `54a74441f` (v0.1.190)

The update read `fa1a92378..54a74441f`. The research file has the facts in
its section "Changes up to `54a74441f` (v0.1.190)". Each line of the
reference here is at `54a74441f`. The main session gives the P-numbers.

- **P1130 (plan, step 11, with P189 and P908). An automatic title from the
  request and the first visible reply.** Follow the reference of v0.1.190:
  the title waits for the outcome of the turn. A successful turn that was
  not stopped gives a title from the request and its first visible reply.
  A failed, stopped or silent turn gives a title from the request alone. A
  first title waits at most 30 s. A room thread waits for the next speaker
  when a member turn fails. The text to the model is redacted and cut to
  300 characters a line and 1,500 in all. The title call has 30 s,
  counted from before the wait for a slot.
  - Better than the reference: the title job is a row, and each wait for
    it has a limit.
  - **Problem in the reference:** the pending title is a map in memory with
    a timer (`server/host/thread-titles.ts:17-23`, `:64`). Six event hooks
    in `server/index.ts` feed it (`:4108`, `:6337`, `:6358`, `:6637`,
    `:8392`, `:8465`). A restart during the turn loses it, and the thread
    keeps its instant title. The release problem: "State lost at a restart
    or a crash" of section 5 of `docs/research/changelog.md` (6 of 6
    periods).
  - **Problem in the reference:** a follow-up title attempt has no timer
    (`server/host/thread-titles.ts:64`). While an attempt is pending,
    `start` returns at once (`:63`). So a turn that never reports its end
    leaves the attempt, and no later automatic title starts for that
    thread until a delete or a Regenerate. This is inferred from the code.
    No test covers it. The release problem: "A turn or a wait that does
    not end" (v0.1.132, v0.1.151, v0.1.153).
  - Ours: the runtime writes a title job row in the same transaction as
    the final event of the turn, with the id of the first reply. The job
    has a deadline. A restart keeps it.
  - Source: `docs/verification/thread-titles.md:9`;
    `server/host/thread-titles.ts:31-81`; `server/thread-title.ts:63-86`;
    `server/thread-title-generate.ts:6-35`; `server/index.ts:7523-7533`,
    `:10700-10707`.
- **P1131 (plan, step 11, follows P193). The owner of a title.** Follow the
  reference of v0.1.190: a thread has `title_mode`, automatic or manual. A
  person's rename sets manual. An automatic title never replaces a manual
  one. Regenerate is an explicit request of the person: it works on a
  manual title and sets manual. The team backup keeps the field.
  Follow-up titles (`threadTitles.followUp`) are off by default and change
  only an automatic title. The model can answer "KEEP".
  - Better than the reference: one "untitled" state.
  - **Problem in the reference:** two untitled strings, "New task" and "New
    thread" (`server/thread-title.ts:6`; `server/task-record.ts:8`). The
    store checks both (`server/store.ts:2201`). The sidebar checks only
    "New thread" before it shows the preview in place of the title
    (`src/components/SidebarThreadRow.tsx:318`). So a thread called "New
    task" shows the words "New task" and not its latest message. The
    release problem: none. This is a judgment call.
  - Ours: the title is an `Option<String>`, and `None` is "untitled".
  - Source: `packages/phone-protocol/src/wire.ts:126`;
    `server/store.ts:988`, `:2012`, `:2199-2214`;
    `server/routes/tasks.ts:442-454`; `shared/team-backup.ts:50`.
- **P1132 (plan, step 11, with P192). The model of a title.** Follow the
  reference of v0.1.190: a setting can name a connected model for titles.
  Else the model of the thread, else the helper when the bot permits it. A
  guest, bot API, linked or voice call thread uses only its own engine. The
  setting is checked when it is saved, with a typed refusal.
  - Better than the reference: a capability flag, and a fallback when the
    chosen title model is off.
  - **Problem in the reference:** the gate refuses a title on one engine by
    the name of its driver (`own.driverKind === "claudeAgent"`,
    `server/side-jobs.ts:325`). Our rule in `AGENTS.md`: engine behaviour
    is gated by capability flags, never by a driver's name.
  - **Problem in the reference:** when the model that `threadTitles.model`
    names is off or refused later, no thread gets a generated title, and
    nothing tells the person (`server/side-jobs.ts:317-320`). The check at
    save time (`server/routes/config.ts:158-168`) does not run again. The
    release problem: none. This is a judgment call.
  - Source: `server/index.ts:7383-7394`; `server/side-jobs.ts:315-355`;
    `server/config.ts:357-360`.
- **P1133 (plan, steps 11 and 14, with P908 and P911). A hand-off thread
  closes when its work ends, done or not.** Follow the reference of
  v0.1.190: a one-shot thread is due to close when its work is done, fails
  or is stopped. After the person's Stop it is due one hour later. It closes
  and goes into the archive only once no bot works there, it is not unread,
  its bot does not wait on the person and no wait of its bot there is
  armed. Any new line from a person or a bot, or new handed work, takes the
  mark off and brings back a thread that its work archived. The standing
  work thread closes only on done work.
  - Better than the reference: a typed cause of a stop, and a stored due
    time that one query reads.
  - **Problem in the reference:** whose stop ended the work is read from
    free-text causes up the line of requests (`server/host/finished-work.ts:69-89`).
    The read works only when the runtime ends the request before the work
    that it handed on. Two commits of v0.1.190 changed that order for this
    reason (`33753589d`, `1f692a276`; `server/runtime/runtime.ts:720-735`,
    `:798-804`). Before them, work that the person stopped closed at once
    and not after the hour. The release problems: "A turn or a wait that
    does not end" (the one-shot thread of failed or stopped work stayed open
    until v0.1.190) and section 6, row "One conversation for each bot"
    (v0.1.180, v0.1.190).
  - **Problem in the reference:** two doc comments say other than the code.
    The wire doc of `closesAt` says it is set "when the person stopped the
    work" (`packages/phone-protocol/src/task-provenance.ts:13-14`), but the
    code sets it for each ended one-shot thread
    (`server/host/finished-work.ts:244`). The doc of `createHandedClose`
    says that the standing work thread closes "an hour after the person's
    Stop" (`:129`), but the code closes it only on done work (`:240-242`).
    The release problem: none. This is a judgment call. Our rule in
    `AGENTS.md` makes the doc comment of a wire type a contract.
  - Ours: a stop has a typed cause, for example `Stop { by: Person |
    Requester | System(reason) }`, written on the root and copied to each
    child in the same transaction, so no order matters. The thread row has
    `close_due_at` with an index. The runtime checks it after each change
    of the thread, with one query. A test checks each doc comment of a wire
    type.
  - Source: `server/host/finished-work.ts:12-257`;
    `packages/phone-protocol/src/task-provenance.ts:13-15`;
    `server/index.ts:3938`.
- **P1134 (plan, step 11). A new thread starts on the last pick, while it
  can run.** Follow the reference of v0.1.190: a pick of a model in a
  thread is kept on the bot. The next thread that a person opens starts on
  it while its engine can run, else on the bot's model. A change of the
  bot's model clears the pick.
  - Better than the reference: the server says which model a new thread
    will use.
  - **Problem in the reference:** the blank chat of the window shows the
    pick (`newThreadModel ?? modelSelection`, `src/state/new-chat.ts:37`)
    with no check of its engine. The server starts the thread on the bot's
    model when the engine of the pick cannot run
    (`server/host/own-threads.ts:77`; `server/thread-model.ts:14-31`). So
    the person can see one model in the blank chat and get another. The
    release problem: "Sign-in to an engine, and engine CLIs that change"
    (v0.1.177, v0.1.178, v0.1.182): the case comes when the engine of the
    pick is signed out or removed.
  - Ours: the bot frame has one computed field, the model of the next new
    thread, and the window shows that field.
  - Source: `packages/phone-protocol/src/wire.ts:304`;
    `server/store.ts:1401`, `:2057-2058`; `server/routes/tasks.ts:221-222`.
- **P1135 (plan, step 11, with P184 and P185). Room threads of one bot run
  at once, and one limit counts every running thread.** Follow the
  reference of v0.1.190: one bot runs turns in several room threads at
  once, up to its thread limit (1 on Starter). One room thread stays serial.
  - Better than the reference: one limit for all kinds of thread.
  - **Problem in the reference:** the limit is not the same in each
    direction. A room turn counts only the other room threads of the bot
    (`server/index.ts:4152`). Any busy one-to-one thread holds every room
    turn of the bot (`server/store.ts:1628-1632`). A one-to-one turn is
    refused while any room turn of the bot runs
    (`server/index.ts:7485-7486`). The team board still reads a bot as not
    free while it has any room turn (`server/index.ts:11353`). The release
    problem: "Busy" and races between bots (v0.1.81, v0.1.180), and section
    6, row "Busy as a flag of the bot".
  - Ours: one table of running turns keyed by bot and thread (P184). The
    limit and "free" read only that table, whatever the kind of the thread.
  - **Note (v0.1.200):** a room hand-off now uses the room gate, but a
    direct hand-off and a lane do not. See "Notes of the team worktree"
    at the end of this file.
  - Source: `server/room-member-lock.ts:7`, `:18-22`;
    `server/room-activities.ts:6-38`; `server/index.ts:4150-4153`.
- **P1136 (plan, step 11, the thread list in `bot-desktop`). The longer
  thread list, previews and `/new`.** Follow the reference of v0.1.190:
  1. More than 10 loose threads: show 10 rows, the open thread and the
     pinned threads first, and "Show N more" below
     (`src/components/SidebarThreadRow.tsx:134-164`). The short list then
     keeps 10 open threads, not 6 (`src/components/Sidebar.tsx:520`).
  2. A thread row shows its latest message on a second line. A row still
     untitled shows that line as its title
     (`src/components/SidebarThreadRow.tsx:318`, `:375-377`).
  3. The composer takes `/new` and `/new <text>` on a thread that has
     started (`src/components/use-composer-thread-command.tsx:11-13`,
     `:59-62`).
  4. A failed first send of a blank chat goes back into the conversation
     that it created (`src/lib/drafts.ts:424-441`).

  Follows the reference. The note of P193 about named constants applies to
  the 10 and the 6.

The most important: P1133, because a hand-off thread now closes in more
cases and the rule depends on the order of writes, and P1130, because a
pending title is state that a restart loses and a wait with no limit.

## New proposals from the update to `b73c43d5e` (v0.1.192)

The update read `54a74441f..b73c43d5e` for the commits that put limits on
server caches (`fed50f025`, `71e14fadd`) and for the cited files of the
other commits. The research file has the facts in its section "Changes up
to `b73c43d5e` (v0.1.192)". Its item 3 gives the new places of the
cited lines of `server/index.ts`. Each line from 1408 on is 4 lower. This
is also true for the section "New proposals from the update to
`54a74441f`" above. Each line of the reference here is at
`b73c43d5e`.

- **P1242 (plan, steps 11 and 13, `bot-core`). A map in memory is a cache
  or it is state. Only a cache has a size limit.**
  - **Problem in the reference:** commit `fed50f025` (in v0.1.192) puts
    the same "remove the oldest" code on maps of two kinds.
    - Some maps are caches. A removed entry costs only one more read: the
      image count of a transcript
      (`server/drivers/claude-transcript-images.ts:115-117`) and the
      metadata of a page (`server/app-docs.ts:121`).
    - Other maps hold a decision. The room post budget keeps a refusal.
      Its comment says: "losing a refusal would let a ring re-form one
      call later" (`server/index.ts:13753`). When 1,000 other rooms have a
      newer post, the budget of the room goes, and its refusal goes with
      it (`:13751`, `:13756`, `:13761`).
    - The set of routine runs that the owner started removes the oldest
      of 2,000 runs (`server/index.ts:700`, `:14353`). A manual run that
      still works after 2,000 newer runs then counts as a run that the
      owner did not start (`server/host/cloud-lending-turns.ts:68`). The
      lent computer then refuses it as "not-owner"
      (`server/cloud-lending.ts:119-120`, `:123`).
    - The release problem: this is a judgment call. The loss of a decision
      when a map is full answers no release problem. The limits themselves
      came for "Memory and the number of processes" of section 5 of
      [`changelog.md`](../research/changelog.md). The release v0.1.192
      says: "**The server keeps less in memory** (its caches are now
      bounded) and reuses database statements."
  - What we do:
    1. `bot-core` has one small cache type with a size limit. It removes
       the entry that it used last a long time ago. A test checks that a
       removed entry gives the same answer after one more read.
    2. A value that decides (a refusal, a grant, the mark of who started a
       run) is state. It goes into the store with the work that it belongs
       to, or into a map whose entry leaves only when that work ends. No
       size limit removes it.
    3. Each map of the runtime says its kind in its type, so a review sees
       which maps can lose an entry.
  - Options:
    - (a) Follow the reference: each map gets its own limit code when it
      grows too large.
    - (b) Do 1 to 3 (recommended).
  - Why (b): a cache that forgets costs time, and state that forgets
    changes what the bot may do. Step 11 already has state in memory of
    this kind: the pending title attempts
    (`server/host/thread-titles.ts:16-23`, P1130) and the room speakers
    (P184).
  - The maps of the examples belong to other features:
    [`bot-coordination.md`](bot-coordination.md) (the room post budget)
    and [`automations.md`](automations.md) (the routine runs).
  - Crate: `bot-core`.

The most important: P1242 (a judgment call), because a full map can remove
a refusal that keeps bots from a loop of posts.

## New proposals from the update to `eb9059671` (v0.1.193)

The update read the backend commits `c08ab31bb` and `62f65afba` of
`b73c43d5e..eb9059671`. The research file has the facts in its section
"Changes up to `eb9059671` (v0.1.193)". Each line of the reference here is
at `eb9059671` (2026-12-03, the tag v0.1.193).

- **P1260 (plan, steps 8 and 11, with P189). A thread create can carry a
  key, and the store makes one thread for each key.**
  - Kind: better than the reference for how the store does it. What a
    caller sees follows the reference of v0.1.193: a create with a send id
    that the bot already has returns that thread. A create with a new key
    makes the thread and keeps the key on it.
  - **Problem in the reference:**
    - The route finds the key by a search of each thread of the bot, one
      by one (`server/routes/tasks.ts:212-213`,
      `server/routes/channels.ts:200-201`). No index holds the key.
    - Two parallel creates give one thread only because no `await` runs
      between the search and the create (`server/routes/tasks.ts:212-233`).
      The route has no other guard. A change that adds an `await` there
      brings back the double create, and no type stops it.
    - The key stays on the record for the life of the thread, in
      `bots.json` (`server/task-record.ts:15-19`).
    - The release problem: "The same work done or delivered two times, or
      lost" (v0.1.74, v0.1.83).
  - What:
    1. The `threads` table of P189 has a column `creation_key`, and a
       unique index on the owner and that column. The key is a hash of the
       owner, the caller and the send id, as in the reference
       (`server/send-idempotency.ts:16-24`).
    2. The core inserts the thread and its event in one transaction. A
       conflict on the unique index returns the thread that has the key,
       with no second row and no second event.
    3. The key search comes before the check of the working folder, as in
       the reference. So a retry after the folder moved gets its thread.
    4. A test runs two creates with one key on two tasks at the same time
       and gets one row.
    5. Option: the key is a row of its own, `creation_receipts(owner,
       key, thread_id, at)`, kept when the thread is deleted. A retry
       after a delete then gets a typed refusal `ThreadDeleted`, not a
       new thread. In the reference the key is a field of the task record
       (`server/store.ts:2123-2128`, `:946-949`), so a retry after a
       delete makes a new thread. This is inferred from the code. The
       prune removes old receipts.
  - Why: our core is `async` and can use a pool of connections. So "no
    `await` between the search and the insert" is not a guarantee there.
    The database gives the guarantee.
  - Not verified: whether the window of the reference sends a send id on
    a create. The update read only the server.
- **P1261 (plan, steps 11 and 14, with P1130 and P1133). A hand-off thread
  with no title model gets its title from the brief at once.**
  - Kind: follow the reference.
  - The reference of v0.1.193 ("Closes #6293"). When the title gate
    refuses and the thread has the prefix "@Sender · ", the title is the
    first line of the brief, with secrets removed. No title job starts
    (`server/host/handed-thread-title.ts:19-24`). A brief that gives the
    default title changes nothing (`:21`).
  - Why: before the fix, each handed work thread with no title model kept
    the title "@Sender · work". So jobs that had no relation looked the
    same in the list (the commit message). The release problem: none.
    This is a small fix of a title.
  - Ours: the rule is one pure function of `bot-core`, from the brief and
    the gate result to `Title | StartJob`. The title job of P1130 starts
    only for `StartJob`.

## New facts at `eb9059671` (v0.1.193) for proposals that exist

- **P189 (a `threads` table):** the record has one more field,
  `creationKey` (`packages/phone-protocol/src/task-provenance.ts:42-43`).
  P1260 gives it a column and a unique index.
- **P193 (small rules for the thread record):** `62f65afba` keeps the
  first keys of a new record in the order `threadId`, `title`,
  `createdAt`, `updatedAt`, because `bots.json` and `groups.json` "have
  always stored them" in that order (`server/task-record.ts:15`). A
  `threads` table (P189) has no such rule. Only a JSON export must keep a
  stable order of keys.
- **P907 (a bot sets its main thread):** the main thread is no longer the
  report thread of each routine that names no thread. A personal routine
  reports to the last thread that it posted in, while that thread is not
  archived, not closed and not a routine run
  (`server/automation-destinations.ts:25-27`, `:76-81`;
  `server/routines.ts:555-556`). [`automations.md`](automations.md) owns
  the rule.
- **P1130 (the automatic title):** the hand-off hook in
  `server/host/handed-thread-title.ts` now starts no attempt when the
  gate refuses (P1261). The six hooks of P1130 in `server/index.ts` are at
  `:4105`, `:6334`, `:6355`, `:6633`, `:8388` and `:8461`.

## Corrections of our documents

1. The research file said in section 9: "Whether the server stops a
   double create from two windows". The server now stops it when the
   client sends a `sendId`. The research file has a correction note.
2. The research file said in section 3.7: "Routines that name no thread
   report to it". That is now true only when the routine has no open
   thread that it posted in. The research file has a correction note.
3. P1130 cites `server/index.ts:4108`, `:6337`, `:6358`, `:6637`, `:8392`,
   `:8465` (at `54a74441f`). At `eb9059671` they are `:4105`, `:6334`,
   `:6355`, `:6633`, `:8388`, `:8461`. P1130 also cites `:10700-10707`. At
   `eb9059671` it is `:10695-10702`.
4. P188 cites `server/routes/tasks.ts:241-264` and `:253` (an older
   commit). At `eb9059671` the select handler is at `:257-279`, and the
   switch of the selected thread is at `:268`.

## New proposals from the update to `26a102f16` (v0.1.195)

The update read `eb9059671..26a102f16`, backend only. The research file
has the facts in its section "Changes up to `26a102f16` (v0.1.195)". Each
line of the reference here is at `26a102f16` (2026-12-04, the tag
v0.1.195). The agent numbered the proposals P1448 and P1449. The main
session gives the P-numbers.

- **P1448 (plan, steps 11 and 13, with P191). The archive of a thread ends
  the parked questions of that thread in the same transaction.**
  - Kind: better than the reference. What the person sees follows the
    reference of v0.1.194: an archive ends a question or a card that waits
    in the thread, and the work that asked ends as stopped with a reason.
  - **Problem in the reference:**
    - Before v0.1.194, a teammate's question parked in a hand-off thread
      kept that thread waiting on the person for up to 72 hours, also after
      the archive (the message of `6315200f50`). The release problem: "A
      turn or a wait that does not end", and the fix is in v0.1.194:
      "Archiving or closing a thread ends a teammate's question still
      waiting in it".
    - The fix is a store listener. Each change of any room sweeps every
      waiting assignment and reads the archive state of its thread
      (`server/host/archived-waits.ts:29-34`, `:23-26`). The store sends a
      room change from 17 places, also for the read state of a thread
      (`server/store.ts:942`). The release problem: "Busy and races
      between bots", "the server could use all its CPU re-checking the
      queue" (v0.1.149).
    - The sweep at boot is for the threads that were archived before
      v0.1.194 (the message of `6315200f50`;
      `server/host/archived-waits.ts:38-41`; `server/index.ts:9374`). The
      archive and the end of the question are separate writes, so a crash
      between the two also leaves the question until the next boot. This
      part is inferred from the code, not from a release note. The release
      problem: "State lost at a restart or a crash" (v0.1.24, v0.1.165).
  - What:
    1. The archive of a thread is a command of `bot-core`. In one
       transaction it writes the archive time, ends each assignment that
       waits on a question or a card in that thread, and writes their
       events. Our rule: "Every state change in the runtime writes the row
       and its event in one transaction".
    2. The reason is a typed value, as the constant of the reference
       (`server/host/archived-waits.ts:5`).
    3. No listener and no boot sweep.
  - Source: `server/host/archived-waits.ts:1-41`;
    `server/runtime-coordinator.ts:444-452`, `:830-832`;
    `server/index.ts:9372-9375`.

- **P1449 (plan, step 11). A bot's `close_thread` does not end a question
  that waits on the person.**
  - Kind: better than the reference, a judgment call. No release names
    this problem.
  - **Problem in the reference:** since v0.1.194 `close_thread` ends a
    question or a card that waits in the thread when no other work runs
    there (`server/routes/internal-threads.ts:200-201`). Before, the close
    gave 409 "is waiting on the person's answer" and the question stayed
    (`:202-204`). So a bot can now end a question that the person did not
    answer.
  - What: a bot's close keeps the 409 while a question waits. Only the
    person (an answer, a dismiss or an archive), or the limit of the wait,
    ends it. The archive of P1448 covers the case of v0.1.194.
  - Option b: follow the reference.
  - Source: `server/routes/internal-threads.ts:180-221`;
    `server/runtime-coordinator.ts:558-561`.

## New facts at `26a102f16` (v0.1.195) for proposals that exist

- **P1130 (the automatic title):** a person may now rename a room thread
  while a bot works in it. The route no longer gives 409, and the
  automatic titles skip a title that a person chose
  (`server/routes/channels.ts:331`; test `server/index.test.ts:7710-7713`).
  The six hooks of P1130 in `server/index.ts` are at `:4103`, `:6332`,
  `:6353`, `:6626`, `:8381` and `:8454`, and the room title at
  `:10688-10695`.
- **P188 (the selected thread):** the select handler is at
  `server/routes/tasks.ts:272-294`. The wire gives the main thread the
  title "Main" until a person names it, and the stored title does not
  change (`server/main-thread.ts:76-79`; `server/index.ts:2866`).
- **P1260 (a create with a key):** the key search is now at
  `server/routes/tasks.ts:227-233` and `server/routes/channels.ts:204-215`.
  No index was added.

## New proposals from the update to `2bd09a761d` (v0.1.197)

The update read the owned commits of batch 21 in `26a102f16..2bd09a761d`
(v0.1.196 and v0.1.197, both published on 2026-12-05). The research file
has the facts in its section "Changes up to `2bd09a761d` (v0.1.197)". Each
line of the reference here is at `2bd09a761d` (the tag v0.1.197), unless a
line names another commit. The agent numbered the proposals with the
prefix YB. The main session gives the P-numbers.

- **P1580 (plan, step 12, with the tools). A filter that depends on the turn,
  not on the thread, is made once for each call.**
  - Kind: better than the reference.
  - **Problem in the reference:** `list_threads` and the folder list asked,
    for each thread, whether the turn may use the lent computer. Each ask
    read the calling conversation again: threads × lines
    (`server/routes/internal-threads.ts:53`, `:58`, `:142` at `26a102f16`).
    The release note of v0.1.197: "It now runs once per list and is quick."
    The fix adds an optional `shownIn()` (`server/routes/internal-threads.ts:37-39`,
    `:55`, `:146`). The form for one thread, `shown`, stays, and the list
    still gives it to `queuedReason` (`:90`). The release problem: "One
    slow or stuck part blocks all the others" (v0.1.195, v0.1.196,
    v0.1.197).
  - What: `bot-core` gives `ThreadFilter::for_turn(&TurnContext)`, which
    reads the turn's conversation once and returns a value. Each tool that
    lists threads takes `&ThreadFilter`. No function reads the turn context
    for one thread id.
  - Done when: a test with 1,000 threads and a conversation of 5,000 lines
    shows one read of the conversation for each `list_threads` call.
  - Source: `server/routes/internal-threads.ts:30-95`.

- **P1585 (plan, steps 11 and 15, judgment call). The ended run threads of a
  routine leave the lists that a turn reads.**
  - Kind: better than the reference.
  - **Problem in the reference:** a bot that routines or webhooks drive
    opens a thread for each run. Nothing removes them. So a bot can hold
    more than 10,000 threads (the message of `f9b3325ee9`). Each path that
    reads the threads of a bot then grows. Three releases in a row fixed one
    such path: the capacity check (v0.1.195), the turn start (v0.1.196:
    "Bots with thousands of conversations no longer freeze the server at
    each turn.") and the list of threads (v0.1.197). No release sets a
    limit. The release problem: "One slow or stuck part blocks all the
    others".
  - Options:
    - a. Follow the reference: keep every run thread, and use indexes
      (P1475, P1536).
    - b. An ended run thread gets the state `run_archive`. Lists, the
      recall of a turn and the capacity count skip that state with an
      index. The newest N run threads of each routine stay visible. The
      data stays.
    - c. Delete the run threads older than a set age. The run row and its
      result stay.
  - Recommendation: b. It keeps the data, and each list query gets one
    indexed condition. P909 deletes closed threads by a command. This
    proposal is for run threads that nobody closes.

### New facts at `2bd09a761d` for proposals that exist

- **P189 (a `threads` table).** The reference now plans the same table:
  one row for each thread in a new file `registry.db`
  (`docs/design/threads-in-sqlite.md:66-71`, `:175-204`). It chose a new
  file over `messages.db`, because `messages.db` runs `synchronous =
  NORMAL` on a connection that every message write shares
  (design:159-171). So a delete stays two commits, and a crash between them
  leaves transcripts with no thread "exactly as today" (design:167-171).
  P189, one database and one transaction, does not have that gap.
- **The fence flags.** A turn start passes every thread id of the bot
  through `botApiThread` (`server/index.ts:1138-1140`, `:1150-1153`,
  `:2749`). With P189 the flags that this filter needs (a Bot API thread,
  the outside mark, the fence) are columns, and the recall list is one
  query on `bot_id`. P1475 has the rest. (Corrected: since v0.1.201 the
  outside mark is read by nothing. See "Notes of the team worktree" at
  the end of this file.)

## New proposals from the update to `68e42e6e61` (v0.1.198)

The update read the owned commits of batch 22 in `2bd09a761d..68e42e6e61`
(v0.1.198). The research file has the facts in its sections "Changes up to `68e42e6e61` (v0.1.198)" (the thread rows) and "Changes up to `68e42e6e61` (v0.1.198): the transcript cache and the room usage". Each
line of the reference here is at `68e42e6e61` (the tag v0.1.198), unless a
line names another commit. The agent numbered the proposals with the
prefix ZA. The main session gives the P-numbers.

- **P1631 (step 11, with P380 of `usage-and-budgets.md`). The usage totals
  of a room thread are kept in the store.** The usage row of a turn and the
  total of its thread are written in one transaction of the store. A read
  of the total of a room is one indexed read. No second file keeps a
  position in a ledger, and the start reads no ledger.
  - Kind: better than the reference.
  - **Problem in the reference:** the totals of each room thread come from
    a new read of the JSONL ledger. Since v0.1.198 the read starts from a
    position saved in a second file, `room-usage.json`
    (`server/group-thread-usage.ts:86-100`, `:102-128`). Each refresh that
    finds a change adds the totals of all months again, on the main thread
    (`:184-192`). A damaged cache file makes the server read each month
    whole (`:115-123`). The release problem: "One slow or stuck part blocks
    all the others" of section 5 (for example v0.1.136: "A message you send
    isn't held up behind a long tool call."). This case is from the commit
    `c84d30bc90` of v0.1.198, not from a release note.
  - Done when: a test books turns in two rooms, restarts the store and
    checks that each total is the sum of its rows.
  - Why: the total is always equal to the rows, and no cache can be
    damaged or carried to another computer.

- **P1635 (step 11). The order of threads is a key with gaps.** Each thread
  row has its owner and an order key. A new thread at the top gets a key
  below the first key, and a new thread at the end gets a key above the
  last key. A delete leaves a gap. The store numbers the threads of an
  owner again only when the order changes in another way.
  - Kind: follows the reference (`server/registry-rows.ts:86-91`,
    `:121-125`, `:134-185`).
  - Done when: a test adds a thread at the top of an owner with 10,000
    threads and counts one written row.
  - Why: a new thread of a bot with thousands of threads changes one row,
    not each row.

## New proposals from batch 23 at `68e42e6e61` (v0.1.198)

The main session gives the P-numbers. The agent numbered the proposals with
the prefix ZF. The facts are in the research file, section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line of the reference here is at
`68e42e6e61`.

- **P1649 (step 11, with the secret masks). The author of a stored bot
  message is a field of the call, not a lookup by thread.** The runtime
  gives the bot id of the author to each write of a bot message and of a
  tool event. The store does not find the bot from the thread id. A write
  of a bot message with no author is a typed refusal.
  - Kind: better than the reference.
  - **Problem in the reference:** the store masks a bot message for the
    bot that `botByThread` finds when the message names no author
    (`server/store.ts:1122`, `:1144`). The live events do the same
    (`server/index.ts:6237`). The mask leaves raw a saved login value that
    only other bots may use (`shared/redact.ts:149-157`). The lookup has a
    known open risk: two bots with one thread id give the wrong bot
    (`server/thread-bot-index.ts:25-26`). Then the mask is for the wrong
    bot. The release problem: "A secret or an access right in the wrong
    place" of section 5 (v0.1.198, `6a5d8a1370`: "mask a login only in the
    text of the bots allowed to use it").
  - Done when: a test writes a bot message in a thread that two bots
    claim, and the mask is for the author that the call names.
  - Why: a security rule does not depend on a lookup with a known open
    risk.

## New facts at `68e42e6e61` (v0.1.198) for proposals that exist, batch 23

- **P192:** the list of nine driver names moved to
  `shared/recovery-compatibility.ts:2-4` in `43859390f0` (v0.1.196).
  `server/workspace.ts:16` exports it again. The check of a backup engine
  that takes over a turn also uses it (`:17-19`). So one capability flag
  in our driver serves both the folder and the takeover check.

## New proposals from batch 24 at `741b0e8684` (after v0.1.198)

The main session gives the P-numbers. The agent numbered the proposals with
the prefix WS-B. The facts are in the research file, section "Changes up to
`741b0e8684` (after v0.1.198)". Each line of the reference here is at
`741b0e8684`, upstream main on 2026-12-07.

- **P1671 (step 8, with P189). The owner of a thread is a key of the
  threads table, with no second cache.** Each thread row has its owner (a
  bot or a room) and an index on the thread id. A write of a message finds
  its owner with one indexed read. The store keeps no cache of owners that
  must check itself, and a second owner of one thread id is a typed refusal
  at the create.
  - Kind: better than the reference.
  - **Problem in the reference:** two caches find the owner of a thread,
    with different rules. `createThreadOwnerIndex`
    (`server/thread-lookup.ts:63-136`, new in `6d20303b69`) holds bots and
    rooms. It clears when a list is replaced or its length changes
    (`:77-83`), and it trusts a cached hit after a check of that one owner
    (`:87-95`). So when a second owner gets the same thread id by a push
    into an existing list, the index does not visit it (inference, no
    test). A miss is not kept and scans all lists (`:131`). `botByThread`
    uses a second cache, for bots only (`server/thread-bot-index.ts:20-50`,
    `server/store.ts:1242`), and the mask of a bot message reads it
    (`server/store.ts:1122`, `:1144`). The release problem: "One slow or
    stuck part blocks all the others" of section 5. This commit is the
    fourth fix of a thread-count path: three releases (v0.1.195 to
    v0.1.197) and main after v0.1.198.
  - Done when: a test with 50 bots of 200 threads each writes 10,000
    messages and reads one row for each. A second test creates a thread
    with an id that another owner holds and gets a typed refusal.
  - Why: one index with the rules of the database, not two caches that
    each check themselves.

- **P1672 (step 11, judgment call). A post to a room whose current thread is
  archived opens the new thread and writes the post in one transaction.**
  The new thread row, its title, the post and its unread mark are one
  transaction. A confined poster (work from another place) gets a typed
  refusal, not a post into a hidden thread.
  - Kind: better than the reference.
  - **Problem in the reference:** `roomPostThread`
    (`server/host/room-post-thread.ts:9-20`, new in `a45456b805`) creates
    the thread, titles it, and then the caller appends the post
    (`server/index.ts:13786`, `:13839` at `551b3a887f`). These are separate writes. If the append
    fails, the room keeps an empty new thread as its current thread
    (inference, no test). A confined poster still posts into the archived
    thread (`server/host/room-post-thread.ts:15`). A post in an archived
    thread is not visible in the room (the test name at
    `server/post-to-room.test.ts:466`). The release problem: "The same work done or delivered two
    times, or lost" of section 5. Judgment call: no release names the
    confined case.
  - Done when: a test archives the current room thread, posts as a bot and
    sees one new thread with the post. A second test makes the append fail
    and sees no new thread.
  - Why: a post is never lost in a hidden thread, and a failed post leaves
    no empty thread.

- **P1673 (step 11 and step 15, judgment call). The sweep of thread folders
  takes the slot of the thread before it deletes.** The sweep claims the
  thread slot (P184) for the delete. A turn that wakes the thread waits for
  the short claim, or the sweep gives the claim back between files. The
  state that the sweep checks is read from the store by key in the same
  step as the claim.
  - Kind: better than the reference.
  - **Problem in the reference:** the sweep checks a copy of the task. Since
    `de4de383cc` it reads the task again before each delete
    (`server/start-upkeep.ts:57-67`,
    `server/task-workspace-retention.ts:64-65`, `:72`, `:76`). But the
    read is a scan with `Array.find` for each candidate, and a delete that
    already runs does not stop when the thread wakes. The sweep also has no
    pause for maintenance or a move, as the other sweeps have
    (`server/index.ts:15024`, `:14789` at `551b3a887f`). The release problem: "The same work done or
    delivered two times, or lost" of section 5 (the fix of `de4de383cc`,
    #8912, "recheck the current task state before a delete").
  - Done when: a test starts a sweep on an idle thread, wakes the thread in
    the middle, and the turn finds its folder whole.
  - Why: one owner of the thread at a time, the same rule as for turns.

## New facts at `741b0e8684` (after v0.1.198) for proposals that exist, batch 24

- **P1585:** the reference fixed a fourth path whose cost grows with the
  number of threads: the write of each message (`6d20303b69`,
  `server/thread-lookup.ts:63-136`). It still sets no limit on the number
  of threads of a bot. This makes option b of P1585 stronger.
- **P189:** the store now has a cache of owners for bots and rooms, and a
  second one for bots only (`server/thread-lookup.ts:63-136`,
  `server/thread-bot-index.ts:20-50`). A threads table with an owner
  column and an index replaces both (P1671).
- **P1649:** `botByThread` gives null for a room thread unless a bot holds
  the same id (`server/store.ts:1242`, `server/thread-bot-index.ts:11-12`).
  Then the mask of a room message with no author masks every held value
  (`shared/redact.ts:149-157`), and a live event takes the room speaker
  (`server/index.ts:6236`, was `:6237`). The mask of a room message thus
  depends on whether a bot claims the thread id. P1649 removes this case.
- **P192:** since `a73a522d85` the list of nine driver names
  (`shared/recovery-compatibility.ts:2-4`) also picks the refusal text
  that a person reads when a backup engine cannot take over
  (`server/automatic-recovery.ts:36-39`). One capability flag in our
  driver serves the folder, the takeover check and the text.

## New proposals from batch 25 at `551b3a887f` (v0.1.199 and after)

The facts are in the research file, section "Changes up to `551b3a887f`
(v0.1.199 and after)". Each line of the reference here is at `551b3a887f`,
upstream main on 2026-12-08. The tag v0.1.199 is `e096d48b4c`.

- **P1741 (step 11, with P1260). A conversation made ahead is a thread row
  with a state, and a send that changes its folder keeps the key.** A
  blank chat can ask for a thread before the first message, so the engine
  can start early. The store keeps that thread as a row with the state
  "prepared" and a deadline. A list query leaves the state out. The first
  send changes the state in the same transaction as its message. A send
  that names another folder deletes the prepared row and inserts the new
  row with the same creation key, in one transaction.
  - Kind: better than the reference.
  - **Problem in the reference:** the list of prepared conversations is in
    memory and in `prepared-threads.json`, written atomic but not durable,
    with a failed write ignored (`server/prepared-threads.ts:27-31`). At
    start, a file that does not parse leaves every prepared conversation of
    the earlier run in the lists, and the next add writes over the file
    (`:73-82`, `:48`). `retire` drops a busy conversation from the list
    before it checks it, so the conversation never goes (`:35-36`). When a
    send with the key of a prepared conversation names another folder, and
    the old conversation got a message meanwhile, the new conversation gets
    no key (`server/routes/tasks.ts:238-245`). A retry of that send then
    returns the old conversation in the old folder (inference, no test).
    The release problems: "State lost at a restart, or a crash" and "The
    same work done two times, or lost" of `changelog.md` section 5.
  - What:
    1. A thread row has `state` (`open`, `prepared`) and `prepared_until`.
       The list index leaves out `prepared`, as `threads_list` leaves out
       deleted and archived rows (`server/registry-db.ts:54-55`).
    2. The upkeep task deletes a prepared row past its deadline only when
       it has no message and no turn, in one transaction with its event.
    3. A start of the server deletes the prepared rows from the store. No
       second file holds them.
    4. The key moves to the new row in the transaction that removes the
       prepared row. When the prepared row got a message, it keeps the key,
       and the core returns a typed refusal "the conversation that this send
       made is in another folder".
  - Why: one owner of the state, the store, and one transaction for each
    change of it (AGENTS.md, architecture rules).

- **P1742 (step 11, judgment call). The room list reads a bounded summary of
  each thread.** The summary of a room thread (first line, reply count, the
  last two replies) is a row that the append of a message updates in the
  same transaction. The room list reads one page of threads with their
  summaries.
  - Kind: better than the reference.
  - **Problem in the reference:** the summary ranks every line of each
    thread with `ROW_NUMBER` at each read
    (`server/message-db-thread-summaries.ts:36-41`). The route summarizes
    every shown thread of the room, with no limit
    (`server/routes/channels.ts:222-230`). The cost grows with the lines and
    the threads of the room (inference, not measured). The release problem:
    "One slow part blocks the others".
  - What: a `room_thread_summary` table keyed by thread, with the clip to
    200 code points done at write (as `clamp` does,
    `server/message-db-thread-summaries.ts:59-63`). The list route takes a
    page size and a cursor. A branched thread keeps the summary of its shown
    branch, as the reference counts it
    (`packages/phone-protocol/src/room-threads.ts:28-32`).
  - Why: the read cost does not grow with the history of the room.

## New facts at `551b3a887f` (v0.1.199 and after) for proposals that exist, batch 25

- **P1260 (a create with a key):** the reference now has an index on the
  creation key, but it is not unique
  (`server/registry-db.ts:57`). The JSON files stay the truth, so the
  index does not stop a second thread with one key. P1260 asks for a
  unique index. Keep it.
- **P189 (a `threads` table):** stage (c1) of the reference adds the
  columns `order_at`, `archived_at`, `closed_at`, `deleted_at`, `pinned`,
  `opened_by` and `creation_key` (`server/registry-db.ts:37-51`). The
  schema version is 2 (`:20`). No code writes a flip marker yet
  (`server/registry-rows.ts:589`), so the table is still a copy.
- **P1585 (ended run threads):** the list index of the reference leaves out
  routine-run threads (`server/registry-db.ts:54-55`). This supports
  option b of P1585: the list of a bot does not show the run threads.
- **P193 (small rules for the thread record):** the room summary now clips
  text by code points, as SQLite `substr` counts
  (`server/message-db-thread-summaries.ts:59-63`, `:100`). Before, the
  first line was a slice of UTF-16 units. Our rule: clip by `char` in
  Rust, which is a code point.
- **P186 (`start_thread`):** the cue is at
  `server/drivers/agents-catalog.ts:270`. It does not change in this range.
- **P1672 and P1673:** the lines of `server/index.ts` that these proposals
  cite moved. `:13786` is now `:13839` (`roomPostThread`), and `:15024` is
  now `:14789` (`startUpkeep`). The P1649 fact cites `:6236`, now `:6235`.
  The lines cited at older commits keep the label of their commit.

## New proposals from batch 26 at `3597bf62b6` (v0.1.200 and v0.1.201)

The facts are in the research file, section "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)". Each line of the reference here is at
`3597bf62b6`, the tag v0.1.201. The tag v0.1.200 is `a475ee0999`.

- **P1872 (step 11, with P187 and P189). A deleted thread leaves a row, and
  its event is written with the delete.** The delete marks the thread row
  deleted (a `deleted_at` time) and writes the event `thread.deleted` in
  the same transaction. A purge job removes the messages later. A fetch of
  a deleted thread answers "deleted" also after a restart. A client
  removes a thread on the event or on that answer, never on "not found".
  - Kind: better than the reference.
  - **Problem in the reference:** the memory of deleted threads is in
    memory only, the newest 10,000 (`server/host/thread-deletions.ts:8-9`,
    `:12`). After a restart, a folder that is not flipped answers 404 for
    a deleted thread, as for one that never existed
    (`server/host/thread-pages-host.ts:31-32`). The frame is sent from a
    microtask after the delete returns, not from a stored event
    (`server/host/thread-deletions.ts:43`). So a crash after the commit
    loses the frame (inference). The release problem: "State lost at a
    restart or a crash" (`changelog.md` section 5; for example v0.1.24,
    v0.1.165).
  - What: `bot-core` deletes in one transaction: the thread row gets
    `deleted_at`, and an event row is added. The event stream reads the
    event rows. The table `thread_purges` of the reference
    (`server/thread-purges.ts:14-21`) is the model for the purge queue.
  - Why: `AGENTS.md`: "Every state change in the runtime writes the row and
    its event in one transaction before anything acts on it." A client can
    then trust "deleted" across a restart.
- **P1873 (step 8, `bot-protocol`). A thread id is a checked type.** A
  `ThreadId` type parses `^[A-Za-z0-9_-]{1,128}$` one time, where an id
  comes in: a route, a file of the store, a restore. Every path join takes
  a `ThreadId`, never a plain string.
  - Kind: better than the reference.
  - **Problem in the reference:** v0.1.200 adds the check to the log
    retention only (`server/thread-retention.ts:17`, `:32`). Other sweeps
    have their own rules: the same rule in
    `server/task-workspace-retention.ts:13`, `/^[\w-]{1,128}$/` in
    `server/host/delete-leftovers.ts:19`, and no length limit in
    `server/thread-events.ts:27-29`. `Store.deleteThreadRecord` joins the
    id into four file paths with no check (`server/store.ts:849-862`). An
    id comes from `bots.json`, which a person or a restore can change
    (inference). The release problem: "A secret or an access right in the
    wrong place" (`changelog.md` section 5).
  - What: `ThreadId::parse` in `bot-protocol`, with a test for `..`,
    `a/b`, `../escape`, an empty id and 129 characters (the cases of
    `server/thread-retention.test.ts:103-120`). Serde reads the type, so a
    bad id in a stored file fails at load and the store reports it.
  - Why: one rule, in one place, that the compiler applies to each path.
- **P1874 (step 11, with P189 and P1136). A page of a thread list is one
  query of the store.** Follow the rule of the reference for the lists:
  the four states open, settled, archived and deleted; "settled" computed
  when read (idle for more than 7 days with no guard, or closed); the
  guards running, waiting and armed; the cursor `<pinned>,<order
  time>,<thread id>` with a tie broken by the id; the first page with the
  open threads, the newest 25 settled and every pinned, unread, guarded,
  selected or main thread; the run threads in no list
  (`packages/phone-protocol/src/thread-list.ts:10`, `:112-120`,
  `:128-163`, `:183-204`; `server/thread-paging.ts:11-13`, `:83-103`).
  Change one thing: the store reads one page with an index on
  `(owner, pinned, order_at, thread_id)`, not all threads.
  - Kind: the rule follows the reference. The query is better than the
    reference.
  - **Problem in the reference:** each page request wires all threads of
    the bot and then cuts the page (`server/routes/thread-pages.ts:50`).
    Its design document gives about 14 ms for each call on a bot with
    10,000 threads, 13 ms of it for the wiring. The `bot` frames still
    carry every thread. The release problem: "One slow or stuck part
    blocks all the others" (`changelog.md` section 5). This is partly a
    judgment call: 14 ms is small, and the cost grows with the threads.
  - What: in `bot-core`, `list_threads(owner, state, cursor, limit)` reads
    rows. "Settled" by time needs the guards, so the query takes the ids
    of guarded threads as an argument. A test pages through threads with
    the same time and checks that no thread repeats or goes missing (as
    `server/thread-paging.test.ts:45`, `:58`, `:63`).
  - Why: the cost of a page does not grow with the history of the bot.
- **P1875 (step 12, with P186). The parent of an opened thread is a field
  that grants nothing.** Follow the reference of v0.1.200: `start_thread`
  stores the source thread in `opened_by.parent_thread_id`. Only
  `opened_by.thread_id` gives a bot the right to steer its own thread, and
  only with `report_back`. The parent field gives no right.
  - Kind: follows the reference.
  - Source: `packages/phone-protocol/src/task-provenance.ts:21-23` (the doc
    comment); `server/index.ts:13863`; `steersOwn`,
    `server/host/own-threads.ts:51-54`. The first version of the pull
    request in the reference put the parent in `openedBy.threadId`, and a
    thread with no `report_back` became steerable. Its end-to-end test
    found it (`server/parallel-threads.e2e.test.ts:450-457`).
  - What: two fields with two names in `bot-protocol`, and a test in
    `bot-core` that a thread with only a parent refuses a steer from the
    bot.
  - Why: the steer right stays in one field, and a link for the display
    cannot widen it.

## New facts at `3597bf62b6` (v0.1.200 and v0.1.201) for proposals that exist, batch 26

- **P187 (thread events):** the reference now has a frame `thread.deleted`
  (`packages/phone-protocol/src/wire.ts:973`). It goes only to a stream
  opened with `?threads=page` (`server/host/thread-pages-host.ts:56`), one
  frame for each bot for what one delete removed
  (`server/host/thread-deletions.ts:38-45`). It is not written with the
  delete. The window still guesses a delete from `bot` frames when it does
  not ask for pages. P187 stays. P1872 adds the durable part.
- **P186 (`start_thread`):** the opening still puts the model's own
  `message` in a frame (`server/index.ts:13876`). The limit of five
  threads for each turn is at `:7220`. The chip row now has `spawn` with
  the turn id (`:13871`). P186 does not change.
- **P909 (delete the closed threads):** a delete is still one
  transaction of four `DELETE` statements (`server/message-db.ts:638-650`).
  A delete leaves the threads that the deleted thread opened on other bots
  (`server/delete-leaves-children.e2e.test.ts`). The reference plans a
  cascade, but did not build it.
- **P189 (a `threads` table):** `messages.db` has a new table
  `thread_purges` with no user yet (`server/thread-purges.ts:14-21`,
  `server/message-db.ts:104`). A flipped folder answers "deleted" from its
  deleted rows (`server/registry-flipped.ts:565`).
- **P1585 (ended run threads):** the paged lists leave out the run
  threads and count them apart (`threadCounts.runs`,
  `server/thread-paging.ts:83-103`). The first page still carries a run
  thread that runs or is selected. This supports option b again.
- **P1136 (the longer thread list):** the server now has a first page of
  the open threads and the newest 25 settled threads
  (`server/thread-paging.ts:11`). No client uses it yet.

### Notes of the team worktree (catch-up after batch 26)

The facts are in items 10 and 11 of the section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)" of the research file. Each line of
the reference here is at `3597bf62b6`.

- **P1135 (one limit for every running thread):** since `116c494a4b`
  (v0.1.200) a hand-off into a room thread waits on `roomTurnBlocked`, the
  gate of room turns (`server/index.ts:3868`, `:4154-4157`). A direct
  hand-off and a lane of a room thread still use `canAdmitDirectTurn`
  (`server/index.ts:3869`, `:2203-2209`). That gate refuses while any room
  turn of the bot runs (`server/admission.ts:145-146`) and counts with the
  child limit, but the room gate counts with the person limit
  (`server/bot-thread-limits.ts:21-29`). The room queue line still starts
  from `bot.busy` (`server/host/room-jobs.ts:30`). So the reference now
  has three gates for one bot, and the problem of P1135 stays. The lines
  of P1135 moved: `busyForRoomThread` is at `server/store.ts:1618-1621`
  (was `:1628-1632`). P1138 is in [`mentions.md`](mentions.md), not in
  this file.
- **P1475 and the fence flags (section "New facts at `2bd09a761d`"):** the
  outside mark is no longer a flag that a filter needs. Since
  `fc917b752e` (v0.1.201) nothing reads it
  (`packages/phone-protocol/src/wire.ts:133`), and the start pass that
  wrote it is gone (`server/host/outside-lineage.ts`, 161 lines, no
  `settle`). The Bot API still writes it (`server/bot-api-host.ts:239`)
  and a fork copies it (`server/store-forks.ts:60`). A `threads` table
  (P189) needs no column for it. The Bot API flag `botApi` stays
  (`wire.ts:134`).
- **P186 (`start_thread`):** the refusal "This work came in from outside"
  (`server/index.ts:13832`) now comes only for confined work on a Cloud
  (`server/host/outside-lineage.ts:87`, `:106`). P186 does not change.
