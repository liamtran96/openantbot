# Threads: a bot has more than one conversation

The feature is the row "Threads: a bot with more than one conversation,
folders, pins, parallel threads, snooze" of
[`../reference-features.md`](../reference-features.md) (part 12), with the rows
`threads.md`, `plans/2026-09-09-independent-threads.md`,
`plans/2026-09-09-thread-aware-bots.md`, issue 1635 and the parallel-turns part
of `plans/2026-09-02-bot-concurrency.md`. It is for step 11 of
[`../../plan/README.md`](../../plan/README.md). The port goes to `bot-core`
(the store and the thread slot) and `bot-desktop` (the thread list).

The reference project is the local clone next to this repository, at commit
`eee23ebbe` (2026-11-24, the merge of the branch `release/v0.1.179`). The
version v0.1.179 has no tag and no release. The next release is v0.1.180
(tag commit `5478065c4`, three commits after `eee23ebbe`). Section 2.5 says
what v0.1.180 and its two thread commits change. Nobody opened its
`enterprise/` directory. The product name is replaced by `<product>` in
strings and keys.

**Updated on 2026-11-30 to commit `238f2c67e`** (2026-11-29, the version
commit of v0.1.187, and the tag of the release v0.1.187, published the same
day (changed after v0.1.187)). This file got no update
to v0.1.186, so the section "Changes up to `238f2c67e` (v0.1.187)" starts
at `eee23ebbe`. That section gives each commit its own release and its line
numbers at `238f2c67e`. The other line numbers stay at `eee23ebbe`. One
reader read the commits of this feature, and a second reader checked the
commits on the shared files. The main session checked each row of the
table against the code.

**Updated on 2026-11-30 to commit `fa1a92378`** (after v0.1.187). The
section "Changes up to `fa1a92378` (after v0.1.187)" and each statement
marked "(changed after v0.1.187)" are at that commit.

**Updated on 2026-12-01 to commit `54a74441f`** (the tag v0.1.190). The
section "Changes up to `54a74441f` (v0.1.190)" and each statement marked
"(changed in v0.1.190)" are at that commit.

**Updated on 2026-12-03 to commit `b73c43d5e`** (the tag v0.1.192). The
section "Changes up to `b73c43d5e` (v0.1.192)" and each statement marked
"(changed in v0.1.192)" are at that commit. That section also gives the
place at `b73c43d5e` of each line of `server/index.ts` that the section
"Changes up to `54a74441f`" cites.

**Updated on 2026-12-12 to commit `3597bf62b6`** (the tag v0.1.201,
batch 26). The tag v0.1.200 is `a475ee0999`. The section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)" holds the paged lists, the shared
list rule, the frame `thread.deleted`, the field `parentThreadId`, the
check of the thread id in the log retention, and the lines that moved.

**Updated on 2026-12-08 to commit `551b3a887f`** (upstream main after
v0.1.199, batch 25). The tag v0.1.199 is `e096d48b4c`. The section "Changes
up to `551b3a887f` (v0.1.199 and after)" holds the new facts, the batch 24
notes and the lines that moved, at that commit.

**Updated on 2026-12-07 to commit `741b0e8684`** (upstream main after
v0.1.198, batch 24). The section "Changes up to `741b0e8684` (after
v0.1.198)" holds the new facts, the batch 23 notes and the lines that moved,
at that commit.

**Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198, batch
23.** This update checks the notes that batches 20, 21 and 22 left for this
file. The section "Changes up to `68e42e6e61` (v0.1.198), batch 23" holds
the new facts, one correction and the lines that moved, at `68e42e6e61`.

**Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198.** The
update reads only the owned commits of batch 22 in
`2bd09a761d..68e42e6e61`. The sections "Changes up to `68e42e6e61` (v0.1.198)"
(the thread rows) and "Changes up to `68e42e6e61` (v0.1.198): the
transcript cache and the room usage", and each statement marked "(changed
in v0.1.198)", are at that commit.

**Updated on 2026-12-06 to commit `2bd09a761d`, the tag v0.1.197.** The
update reads only the owned commits of batch 21 in
`26a102f16..2bd09a761d`. The section "Changes up to `2bd09a761d`
(v0.1.197)" and each statement marked "(changed in v0.1.196)" or "(changed
in v0.1.197)" are at that commit.

**Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.** The
update covers only the range `eb9059671..26a102f16`. The section "Changes
up to `26a102f16` (v0.1.195)" and each statement marked "(changed in
v0.1.194)" or "(changed in v0.1.195)" are at that commit.

Paths: a path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md`, `docs/comparison.md` or `docs/desktop-window.md` is
ours, and so is `AGENTS.md`. Every other path is in the reference project,
relative to its root. This includes `docs/plans/`, `docs/verification/`,
`docs/design/` and `docs/requirements/`. The reference has no `docs/plan/`,
`docs/research/`, `docs/decisions.md` or `docs/comparison.md`.

What this file adds to the earlier research:

- [`chat-turns.md`](chat-turns.md) has the start of a turn, the dispatch
  claim, the watchdog and the limit formula (its sections 3.2, 3.6, 3.9, 4.1
  and 5.1, at commit `3aec210`). This file does not repeat the turn. It adds
  the complete slot (sections 3.13 to 3.18 and 3.23):
  - every place that reads or frees it.
  - the main-thread exemption and the child limit.
  - the second gate on a Cloud.
  - the state machine of one thread.
- [`queue-and-steer.md`](queue-and-steer.md) has the queue of messages, its
  table `chat_followups` and the restart rule of a queued send (its sections
  3.5, 3.10, 4.3 and 5.2). This file does not repeat the queue. It adds how a
  thread is "queued" for the slot, and how the queue order between threads
  works (section 3.15).
- [`store-and-data-format.md`](store-and-data-format.md) has `bots.json`,
  `messages.db`, the save speeds and the repairs at load (its sections 3.6 to
  3.8). This file adds the thread record field by field, the delete of a
  thread, and what is never saved (sections 3.2 to 3.5 and 4.1).
- New in this file:
  - create, switch, rename, folders, pins, order, snooze and archive.
  - the main thread, and the title, the model and the working folder of a
    thread.
  - the tools `list_threads`, `start_thread` and `close_thread`.
  - the thread list of the desktop.
  - the problems of `changelog.md` section 5 in this code.

## 1. In short

In the reference project, a bot has many conversations. Each conversation is a
**thread**. Each thread has its own transcript, its own engine session, its own
model choice, its own working folder and its own busy state. Two threads of
one bot can run at the same time, up to a limit for each bot.

The main facts:

- **A thread is a "task" in the code.** `WireTask` is "One task = one
  conversation with its own context, thread and provider session"
  (`packages/phone-protocol/src/wire.ts:116`). The HTTP API still says
  `/tasks`, and a folder is still a "project" on the wire.
- **The thread records live inside their bot**, in `bots.json`
  (`BotRecord.tasks`, `server/store.ts:154-172`). The transcripts are rows in
  `messages.db`, keyed by the thread id.
- **The unit of busy is the thread.** A thread is busy when its flag
  `task.busy` is true, or when an in-memory dispatch claim exists for it
  (`server/index.ts:2179-2181`). The flag is live state. The store never
  saves it and sets every thread idle at load (`server/registry-store.ts:73-76`,
  `server/store.ts:526-529`).
- **The limit is for each bot.** The default is one thread for each 2 GiB of
  memory, from 3 to 16 (`server/bot-thread-limits.ts:15-18`). A saved
  setting from 1 to 16 wins. The main thread of the person never waits for
  the limit (`server/index.ts:2188-2191`).
- **What waits is a message, not a thread.** A send that finds no free slot
  goes into the same queue as a follow-up, with the reason `capacity`. The
  queue is in SQLite and survives a restart (`server/steer-queue.ts:61-79`,
  `:140`). The plan document says the opposite. The code wins.
- **The order of the list is derived.** Pinned threads first, then the newest
  "order" time (`wire.ts:608-619`). Nobody can drag a thread into an order.
  Only folders can be reordered.
- **Bots manage threads too.** All three tools of the plan are built:
  `list_threads`, `start_thread` and `close_thread`, plus `rename_thread` and
  `post_to_thread`. There is also `set_main_thread` (changed in v0.1.182)
  and `chat_folders` (changed in v0.1.187).
- **Two old designs were reversed and left traces.** "One conversation for
  each bot" left a per-bot "selected thread" on the server. "Busy as a flag
  of the bot" left a bot-level busy slot that rooms still use. In v0.1.190
  the room slot is kept for each room thread, but `bot.busy` stays a
  derived flag (`server/room-activities.ts:6-18`,
  `server/store.ts:1620-1626` at `54a74441f`) (changed in v0.1.190).

Special terms, explained one time:

- **Thread**: one conversation of one bot. The code calls it a task.
- **Main thread**: the one thread of a bot that the bot opens to when the
  thread list is hidden, and where its routines report. A person can choose
  it. Else it is the oldest open thread that a person started
  (`server/main-thread.ts:29-32`).
- **Selected thread**: the thread that the window shows for a bot. The server
  keeps it as `bot.threadId` (`wire.ts:266-267`).
- **Folder**: two different things.
  - A **list folder** (`projectId`) groups threads in the list. It is
    "Organizational grouping only; never a directory or provider context"
    (`wire.ts:131-132`).
  - A **working folder** (`cwd`) is the directory where the engine of the
    thread works. It is "pinned on its first turn" (`wire.ts:188-189`).
- **Slot**: the right of one thread to run a turn now. A bot has a limited
  number of slots.
- **Dispatch claim**: an in-memory record that a turn is being set up or sent
  to the engine for a thread (`directTurnDispatchClaims`,
  `server/index.ts:1876`).
- **Child limit**: the limit for work that a bot started (its own thread, a
  hand-off). It is the same as the person limit, except on the Starter plan
  (`server/bot-thread-limits.ts:28-30`).
- **Drain**: the server takes queued messages and starts their turns when a
  slot is free. See [`queue-and-steer.md`](queue-and-steer.md).
- **Snooze**: hide a thread from the list until a time, or until new
  activity. "Snooze is a display preference, not a pause or cancellation of
  work." (`docs/verification/threads.md:90-95`).
- **Archive**: hide a thread from the list. It deletes nothing.
- **Close**: a bot marks a thread as done (`closedBy`). It deletes nothing and
  stops nothing. A room thread has its own close (`closedAt`, and `closedBy`
  with `kind`), set by a person or by a bot in that thread. Any new line
  reopens it (changed in v0.1.182).
- **Standing work thread**: the one thread that a conversation keeps with a
  teammate for hand-offs (`server/host/work-thread.ts:5-19`).
- **One-shot thread**: a thread that a bot opened for one hand-off
  (`openedBy.oneShot`, `packages/phone-protocol/src/task-provenance.ts:10-12`).
- **Simple mode** and **Advanced mode**: the two levels of the desktop UI. Only
  Advanced mode shows the thread tree (`src/lib/thread-preferences.ts:64-67`).

## Changes up to `238f2c67e` (v0.1.187)

This section covers `eee23ebbe..238f2c67e`. Section 2.5 already covers
`5fec92982` and `7090651c8`. All line numbers in this section are at
`238f2c67e`. "Tag" is the first version that contains the commit
(`git merge-base --is-ancestor`). v0.1.179, v0.1.183 and v0.1.185 have a
version commit and no tag. So "v0.1.185" means "in the version commit
`95f3c9f16`, first released in v0.1.186". "After v0.1.186" means after the
tag `70eb44c1a`, in no release yet.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| New bot tool `set_main_thread`: a bot sets its main thread to one of its own open threads (by default, the thread of the turn), or clears the choice. One helper applies the same rule to the person's "Set as main thread" and to the bot. An automation run's thread or an archived thread gives 409. Rooms refuse the tool | `c7cee3fc0` | v0.1.182 | `server/routes/internal-threads.ts:112-133`; `server/main-thread.ts:35-39`; `server/routes/bot-patch.ts:249`; `server/drivers/agents-catalog.ts:846` | 1, 3.7, 3.21, 4.5 |
| A room thread has its own close state (`closedAt`, and `closedBy` with `kind`, `id`, `name`). A member who may post closes or reopens it from the row menu. The server takes the name from the session | `ddf029569` | v0.1.182 | `packages/phone-protocol/src/room-threads.ts:7-11`; `server/routes/channels.ts:269`, `:277-279`, `:300` | 1, 3.21, 4.1 |
| `close_thread` no longer needs `thread_id`. The default is the thread of the turn. In a room thread (not a DM) the close waits until the turn ends, so the bot's own reply does not reopen it. It has no busy check there. In a bot's own thread, a missing id still gives the 400 "you cannot close the thread you are speaking in" | `ddf029569` | v0.1.182 | `server/drivers/agents-call.ts:436`; `server/drivers/agents-catalog.ts:251-258`; `server/routes/internal-threads.ts:185-191`, `:198`; `server/room-thread-close.ts:10-26`; `server/drivers/agents-list-threads-tool.ts:38-42` | 3.21 |
| A new line from a person, or a reply from a bot, reopens a closed room thread. A person's line also cancels a close that the answering bot asked for. Each room turn (not a DM) is told: "When the work in this thread is finished, close it with your final reply (close_thread with no thread_id)" | `ddf029569` | v0.1.182 | `server/room-thread-close.ts:28-42`; `server/system-prompt.ts:311-312`; `server/index.ts:9952` | 3.21 |
| On a Team Cloud, a bot in a room splits work into room threads, one board item each, when a person asks. Each such thread shows one work status on its feed row and its heading. The Team Board switch is gone | `c01144826` | v0.1.185 | `server/system-prompt.ts:315-316`; `server/index.ts:9952`; `src/lib/room-work.ts:6-46` | 5.4 |
| A bulk delete takes `scope: "closed"`. The server then deletes only the threads that are still closed and not pinned when the request comes, and refuses the others with the reason `not-closed`. The bot menu has "Delete closed conversations" | `725b56141`, `0411d4104` | v0.1.182 | `server/routes/bulk-delete.ts:3-19`; `server/routes/tasks.ts:234`; `server/routes/channels.ts:227`; `src/components/SidebarBotMenu.tsx:331`, `:423` | 3.5, 4.5, 5.3 |
| The composer of a bot's thread takes `/archive` (at once, with Undo) and `/delete` (with a confirmation). Both refuse while the thread is busy. Then the window opens the main thread, or the newest open thread | `731f60d34` | v0.1.182 | `src/components/use-composer-thread-command.tsx:41-48`, `:67-72`; `src/lib/composer-commands.ts:50-53` | 5.3 |
| The instant title skips the note `[From … · … · …]` that the server puts at the start of a delivered line. A line that is only the note leaves the thread untitled, so the next line can name it | `257794a69` | v0.1.182 | `server/thread-title.ts:10-14`; `server/store.ts:1008`, `:2204` | 3.8 |
| The generated title is asked for in the language of the request, at most 48 characters | `22bd7149b` | v0.1.185 | `server/thread-title.ts:49` | 3.8 |
| "Regenerate title" waits 30 s, and the automatic title 10 s. A failed regenerate logs its reason | `6af56ef65` | v0.1.185 | `server/thread-title-generate.ts:5-6`, `:21-22` | 3.8 |
| A switch to a thread that the server no longer has (404) shows "That thread is no longer available", not the raw error | `186505629` | v0.1.182 | `src/state/store.tsx:2742`, `:2774` | 3.3 |
| `list_threads` reads the hand-off state only for the threads of the page, in one pass. The states and their order do not change | `3f6b5a681` | v0.1.185 | `server/routes/internal-threads.ts:77-80`; `server/runtime-coordinator.ts:267-287` | 3.19 |
| An Inbox row finds the newest message of its conversation without a load of the thread. The person sees no change | `07490c70c`, `ac54faf2d` | v0.1.185 | `server/thread-history.ts:37-39`; `server/host/place-inbox.ts:198` | none |
| A direct hand-off to a bot in another thread leaves one quiet line "{bot} asked me: {title}" in the bot's main thread. The line opens the hand-off thread. New hand-offs from the same bot, with no line from the person between them, fold into it with a count. It marks nothing unread, sends no notification and is not model context. There is no line on a Team Cloud, or when the main thread that the person chose is archived | `f14966e7f`, `ec2f6b117`, `9894cccea` | v0.1.182 | `server/host/handed-line.ts:1-13`, `:52-83`; `server/index.ts:3860`, `:13590`; `server/bot-link/link.ts:523-528` (at `26a102f16`: `server/bot-link/link.ts:345-350`, after the split of `1c68b23155`); `packages/phone-protocol/src/wire.ts:588` | 3.7, 4.1 |
| With Thread tabs on, the strip shows for every bot, also for a bot with one thread or none, so "+" is always there. An open thread with no row yet gets a "New thread" tab | `bedefaed4` | v0.1.182 | `src/components/HeaderThreadTabs.tsx:22-26`; `src/components/thread-tabs.ts:70-80` | 5.4 |
| A tab is each thread that is still open, whoever opened it: not a routine run, not a burst thread, not archived, snoozed or closed. The main thread, the pinned threads and the open thread are tabs too. The Simple pill and Ctrl+Tab use the same set | `ec270fc6b` | v0.1.182 | `src/components/thread-tabs.ts:25-29` | 5.4 |
| The tab labels change at once with the language | `f6be3c93d` | v0.1.182 | `src/components/HeaderThreadTabs.tsx:58` | none |
| After a reload, the conversation that the page restores, and the main thread that it opens at launch, stay unread until the person opens a conversation. The automatic switch sends `seen=0`, and the server then does not mark the thread read or clear its notifications | `625740715`, `f69dd4b78`, `835319212` | v0.1.182 | `src/state/read-visible.ts:27-38`, `:93`; `server/routes/tasks.ts:253-257` | 3.3 |
| A room shows a feed of its threads (first line, count of replies, last speakers) with the open thread beside it, for everyone. One request reads up to 500 room threads. The window opens again the last room thread that the viewer saw | `680499b67` (v0.1.181), `ea5500065`, `a84b7aaac` (v0.1.182), `7852a1ef5` (after v0.1.186) | v0.1.181 to after v0.1.186 | `server/routes/channels.ts:205`, `:343-346`; `server/room-feed-since.ts:1-5`; `src/lib/last-room-thread.ts` | 4.5, 5.4 |
| The room feed puts a short list of threads at the top of the pane, not at the bottom under an empty block. A full feed still opens at its foot | `89e5a1426` | after v0.1.186 | `src/components/room-feed/RoomFeedView.tsx:135-148`, `:173` | 5.4 |
| The thread panel beside the chat (a fork, or a room thread) keeps its own width beside the open Inbox, under the key `omb-thread-panel-width-beside-inbox`. It starts at the smaller of 400 px and the width without the Inbox, and follows a drag. Before, it stayed at 400 px, and a drag there changed the other width | `d04ff348b` | after v0.1.186 | `src/components/ForkPanel.tsx:19-21`, `:35-39`; `src/components/computer-panel-resize.ts:35-38` | 5.4 |
| A change of the width key during a drag (the Inbox opens or closes) ends the drag. The drag then does not resize or save under the other key | `fd927a612`, `e7d2fa536` | after v0.1.186 | `src/components/computer-panel-resize.ts:42-46`, `:57-66` | 5.4 |
| New bot tool `chat_folders`: a bot lists its own folders with their threads, creates a folder, or moves one of its own threads into a folder or out of it. A create with the name of a folder that exists (no case difference) gives that folder back with `existed: true`. A move by a name that two folders have gives 409. A teammate's or a room's thread is never moved (404). It cannot rename, delete or reorder a folder. Rooms refuse the tool | `b01e838f0` | after v0.1.186 | `server/routes/internal-threads.ts:134-177`; `server/drivers/agents-catalog.ts:846`; `src/locales/en.json:9781` | 1, 3.21, 4.5 |
| A bot can now file the one-shot hand-off thread that it works in (the default `thread_id` of the move). A one-shot thread that is "filed in a folder" never closes or archives on its result, so such a thread stays open | `b01e838f0` | after v0.1.186 | `server/routes/internal-threads.ts:164`, `:175`; `server/host/finished-work.ts:9-17` | 3.12 |

How a room thread closes (`ddf029569`):

1. A bot in a room thread calls `close_thread` with no id. The route keeps
   the close in a map in memory and answers "#T closes when this reply
   ends. Any new message there opens it again"
   (`server/room-thread-close.ts:10`, `:16-18`).
2. When the turn ends, `settleRoomThreadClose` writes `closedAt` and
   `closedBy`, if the thread is still open (`:20-26`).
3. A person's line before that removes the close from the map (`:33`).
4. Any later line from a person, or reply from a bot, clears `closedAt`
   (`:30-37`).

The other commits of `eee23ebbe..238f2c67e` on the files that this file
cites change no fact of this file. The readers checked these:

- After `e1cc6a290`: `16eabc3ac`, `e910fe3eb` and `35f3b0755` (a bot asks
  back from another conversation while the asker waits). The refusal
  "already waiting on you" now applies only in the conversation that holds
  the request (`server/runtime-coordinator.ts:779-790`). Also `e92cebb5d`
  (a test comment), `2cf09aa76` (the PDF preview), and `41d5e8626`,
  `d781994b3`, `c92fe0490`, `49bf2560c`, `1eeba78a5`, `70b62c8c4`,
  `ed020447b`, `ef128bc16`, `4a6da7d49`, `c0e06e60e` and `197d6e589`.
- Before `e1cc6a290`: about 60 more commits for other features, for
  example the sidebar and its "one list" of places, the per-bot Local VM
  limit, the engine start when a conversation opens, and the Team Board
  items. Section 9 says which of them were read only from their subject
  and their changed lines.

The line numbers of `server/index.ts` in the older sections moved. Most
moved by 0 to 20 lines. For example, the call of `finishHandedThread`
(section 3.12) is now at `:3945`, and the `start_thread` route at `:13835`.

## Changes up to `fa1a92378` (after v0.1.187)

This section covers `238f2c67e..fa1a92378` for the commits of one group:
`b239a0fc6`, `a5e917ba1` and `49b9ec2b5`. All line numbers in this
section are at `fa1a92378` (2026-11-30). No release has these commits yet,
so the Tag column says "after v0.1.187". This file was read before at
`238f2c67e` (the tag v0.1.187), so no commit before it is open.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A room thread that a gone turn held busy is freed. A sweep, each 15 s and before each drain of the queued sends, removes a speaker entry that no engine, live turn, settling turn, queued operation or busy bot holds, 10 s after the claim. Then the queued messages of the room start. The full account is in [`bot-coordination.md`](bot-coordination.md), section "Changes up to `fa1a92378`" | `b239a0fc6`, `a5e917ba1` | after v0.1.187 | `server/host/room-speaker.ts:10`, `:27-38`; `server/index.ts:3477-3486`, `:7020`, `:15009` | 3.18, 8.1 |

`49b9ec2b5` (the "Connected apps" part of the system prompt of a room
member turn) changes no fact of this file.

## Changes up to `54a74441f` (v0.1.190)

This section covers `fa1a92378..54a74441f`. All line numbers in this
section are at `54a74441f`. Each commit here is first in the tag v0.1.190
(`git tag --contains`). v0.1.188 and v0.1.189 have no tag. Each item gives
the net change of `git diff fa1a92378 54a74441f`. Work that the range added
and took back is not an item (see the list after the items).

1. **Automatic titles come from the first visible reply.** The reference
   document `docs/verification/thread-titles.md` is new (13 lines). It says:
   "When the first turn settles with an answer, its generated title uses
   the request and the answer. If the turn fails, ends without an answer or
   takes longer than 30 seconds, the original request is used."
   (`docs/verification/thread-titles.md:9`). The code:
   1. The instant title did not change. It sets the new field
      `titleMode: "automatic"` (`server/store.ts:2199-2208`).
   2. A new module keeps one pending title attempt for each thread, in a
      map in memory (`server/host/thread-titles.ts:16-23`). The server
      starts an attempt at the start of a turn of a person's thread (not one
      that a bot opened) when the instant title was just set
      (`server/index.ts:7524-7533`).
   3. The attempt keeps the first non-empty visible reply of the turn
      (`server/host/thread-titles.ts:76-80`, called at
      `server/index.ts:6337`). A later reply of the same turn and the
      thinking text are not used (`server/thread-title-auto.e2e.test.ts:7-35`).
   4. The attempt ends when the turn ends (`server/index.ts:6637`). It uses
      the reply only when the turn succeeded and was not stopped
      (`server/host/thread-titles.ts:34`). A failed, stopped or silent turn
      gives a title from the request alone. A turn that cannot start ends
      the attempt too (`server/index.ts:8392`, `:8465`).
   5. A first title waits at most 30 s for the turn
      (`TITLE_REPLY_WAIT_MS`, `server/host/thread-titles.ts:4`, `:64`). Then
      it uses the request alone. A reply after that is not used
      (`server/host/handed-thread-title.test.ts:87-103`).
   6. The text to the model is `User: <request>` and `Bot: <reply>`.
      Attachment tags and secrets are removed, each line is cut to 300
      characters, and the whole text to 1,500 (`server/thread-title.ts:63-86`).
      The prompt adds "Use project | concrete task if a project or module is
      clear. Avoid filler such as help, question, chat, 问题, or 会话."
      for each kind of title except a voice call (`:52`).
   7. The title replaces the instant title only while the thread still has
      the title of the start and `titleMode` is still `"automatic"`
      (`server/index.ts:7529`; `server/store.ts:2210-2214`).
   8. Commits: `0897f8978`, `8f95054ef`, `373a2ecd9`, `e09ce784a`,
      `42985cd1c`. Sections: 3.8, 4.1, 4.3, 4.7. Problems of
      `changelog.md` section 5: it adds "State lost at a restart or a crash"
      (the pending attempt is only in memory) and "A turn or a wait that
      does not end" (item 3 below). It fixes a part of "A secret or an
      access right in the wrong place": the excerpt is redacted before it
      leaves (`server/thread-title.ts:63-68`).
2. **The owner of a title: `titleMode`.** A thread record has the new
   field `titleMode?: "automatic" | "manual"`
   (`packages/phone-protocol/src/wire.ts:126`). A rename by a person sets
   `"manual"` (`server/store.ts:2012`, and `:988` for a room thread). An
   automatic title never replaces a manual one (`:2212`). Regenerate is
   explicit: it works on a manual title and sets `"manual"` (`:2213`;
   `server/routes/tasks.ts:454`). The team backup keeps the field
   (`shared/team-backup.ts:50`). The thread-only PATCH of a room thread
   counts a title as a rename when the request has no pin, or when the
   title differs. Before, a title that was the same was never a rename.
   The window no longer sends the title with a pin of a room thread
   (`server/routes/channels.ts:287-288`;
   `src/components/SidebarGroupThreadList.tsx:14`). Commits: `0897f8978`,
   `e09ce784a`. Sections: 3.4, 3.8, 4.1, 8 (item 18). Problems of section
   5: none.
3. **Follow-up titles.** With `threadTitles.followUp: true` in
   `config.json`, each later turn of a thread whose `titleMode` is
   `"automatic"` starts an attempt too (`server/index.ts:7526`). The
   setting is off by default and has no row in the window
   (`docs/verification/thread-titles.md:11`). A follow-up attempt sends
   "Current title: …" first and asks the model to "Reply KEEP if the
   current title still fits." (`server/thread-title.ts:42`, `:82`). "KEEP"
   changes nothing (`server/thread-title-generate.ts:32`). A follow-up uses
   only a successful turn with a reply (`server/host/thread-titles.ts:43`).
   A follow-up attempt has no timer (`:64`). While an attempt is pending,
   `start` returns at once (`:63`). So, when a turn never reports its end,
   the attempt stays, and no later automatic title starts for that thread
   until a delete or a Regenerate drops it (`server/index.ts:4470`;
   `server/routes/tasks.ts:447`). This is inferred from the code. No test
   covers it. Commit: `0897f8978`. Sections: 3.8, 4.7. Problem of section
   5: "A turn or a wait that does not end".
4. **The model of a title.** The gate now finds a model through the side
   jobs (`server/index.ts:7383-7394`; `server/side-jobs.ts:315-355`):
   1. `threadTitles.model` in `config.json` can name another connected
      model (`server/config.ts:357-360`). A config PATCH checks it, with
      the errors "Enable the engine before selecting it for thread
      titles.", "This engine cannot generate thread titles." and "This
      model is unavailable for thread titles."
      (`server/routes/config.ts:158-168`). When that model is off or
      refused, the thread gets no generated title. It does not fall back
      to the bot's engine (`server/side-jobs.ts:317-320`).
   2. Else the engine and the model of the thread. A Claude agent engine
      with a model that is not a one-off model id gives no title
      (`server/side-jobs.ts:325`).
   3. Else the helper model, when the bot permits it
      (`server/side-jobs.ts:350-355`).
   4. A guest thread on a Cloud, a thread of the bot API, a thread of a
      linked bot or a thread with a voice call uses only its own engine
      (`server/index.ts:7389-7392`, `:7530`).
   5. The refusal when no model fits is "No available model can generate a
      title for this thread." (`server/index.ts:7393`). Regenerate returns
      it as 409 (`server/routes/tasks.ts:440-441`).
   6. The workspace backup keeps only `threadTitles.followUp`. A restore
      keeps the model choice of the destination
      (`server/workspace-backup-policy.ts:17`, `:28-31`).

   Commits: `0897f8978`, `42985cd1c`. Sections: 3.8, 4.7. Problems of
   section 5: none.
5. **The time limits of a title call.** Each title call has 30 s, and a
   voice call title 10 s (`server/thread-title-generate.ts:6`, `:16`).
   Before, a first title had 10 s and a Regenerate 30 s. The 30 s now
   starts before the wait for a background slot, so the wait counts
   (`:20-25`). The call asks for at most 512 output tokens and the final
   text only (`:27-28`). A timeout, a rejected output or a provider error
   is logged for each kind of title except a voice call (`:18`, `:21`,
   `:31`, `:34`). Before, only a Regenerate logged. Commit: `0897f8978`.
   Section: 3.8. Problems of section 5: none.
6. **Regenerate and the automatic title.** Regenerate gives 409 "a new
   title is already being generated for this thread" also while an
   automatic title is in progress (`server/routes/tasks.ts:442`). It drops
   a pending automatic attempt before it starts (`:447`). A thread with
   voice call lines uses only its own engine (`:440`). Commits:
   `0897f8978`, `cc4cd8030` (a test that waits for the automatic title).
   Section: 3.8.
7. **Hand-off thread titles.** A thread that a teammate opened now gets its
   title through the same attempt: `User: <brief>` and the first reply of
   a successful turn, or the brief alone after 30 s. The prefix "@Sender ·
   " stays (`server/host/handed-thread-title.ts:9-22`; test
   `server/host/handed-thread-title.test.ts:27-39`). Commits: `0897f8978`,
   `e62a3416c`. Section: 3.8.
8. **Room thread titles.** A room thread uses the same attempt. Its model
   is the goal lead or the first responder (`server/index.ts:10700-10707`).
   A member turn that fails or gives no reply does not end a room attempt.
   The attempt waits for the next speaker (`server/host/thread-titles.ts:35-38`,
   `:68-73`). The end of the room operation ends it with the request alone
   (`server/index.ts:4108`). Commit: `0897f8978`. Section: 3.8.
9. **A new thread starts on the last model pick, while it can run.** A
   model pick in a thread now also sets `newThreadModel` on the bot: "A new
   thread starts on this, not modelSelection: its owner's latest pick in a
   thread, until they pick the bot's model"
   (`packages/phone-protocol/src/wire.ts:304`; `server/store.ts:2057-2058`).
   A thread that a person opens starts on that pick only while the engine
   of the pick can run (`server/host/own-threads.ts:74-80`;
   `server/routes/tasks.ts:221-222`). The pick gives way when its engine is
   missing, off, not confirmed, refused or not offered, or when it is
   signed out and the bot's model can run (`server/thread-model.ts:14-31`).
   The pick stays saved. A change of the bot's model clears it
   (`server/store.ts:1401`). The blank chat of the window shows
   `newThreadModel ?? modelSelection` (`src/state/new-chat.ts:37`), with no
   check of the engine. Commits: `26032f807`, `580ed23e2`. Sections: 3.2,
   3.9, 4.2. Problem of section 5: it fixes a case of "Sign-in to an
   engine, and engine CLIs that change": a signed-out or removed engine no
   longer takes new threads.
10. **A hand-off thread closes also on failure or Stop.** The net rules of
    `server/host/finished-work.ts` (257 lines, 57 before):
    1. A one-shot thread is now due to close when its work ends `completed`,
       `failed` or `cancelled` (`:233-247`). A completed result that its
       requester could not take still closes nothing (`:235`). A room job
       is left alone (`:234`).
    2. The due mark is `openedBy.closesAt` on the thread record, so it is
       saved (`packages/phone-protocol/src/task-provenance.ts:13-15`). Its
       value is now, or one hour later when the work ended on the
       person's Stop (`STOP_GRACE_MS`, `server/host/finished-work.ts:12`,
       `:244`).
    3. A due thread closes and goes into the archive at the same moment,
       only when no bot works there, it is not unread, its bot does not
       wait on the person, and no wait of its bot there is armed or fired
       and not yet posted (`:174`, `:185-197`, `:31-34`). Before, the
       thread closed at once, and an unread thread stayed closed in the
       sidebar. A thread whose bot was still busy at the end never closed.
    4. A person's line, a bot's post or new handed work in the thread takes
       the mark off. On a thread that its ended work archived, it also
       removes the archive and the close (`:53-59`, `:105-107`, `:213-219`).
    5. The person's Stop is found up the line of requests, through the
       causes of a stop that went down with its request
       (`stoppedByPerson`, `:69-89`). A stop that the server makes has its
       own cause and closes at once (`SYSTEM_STOP`, `:91-101`). The
       runtime now ends the request before the work that it handed on, so
       that this read works (`server/runtime/runtime.ts:720-735`,
       `:798-804`).
    6. The standing work thread did not change: it closes only on done
       work, at once, with no archive (`server/host/finished-work.ts:239-242`).
    7. A post_to_thread still keeps a thread open for good. It now also
       removes a due mark (`:61-67`).
    8. The host calls `handedClose.ended` (`server/index.ts:3938`). The due
       threads are in an index in memory that is filled from the saved
       threads at start (`server/host/finished-work.ts:224-230`).

    Commits: `72a70d1e1`, `37f28ab40`, `1fc1e3602`, `33753589d`,
    `1f692a276`, `fcdffba7c`, `a503c4846`. Sections: 1 (terms), 3.12, 4.1,
    8 (item 10). Problems of section 5: it fixes "A turn or a wait that
    does not end" (a one-shot thread of failed, stopped or busy work stayed
    open for good). It adds a step to the row "One conversation for each
    bot" of section 6. Two doc comments now say other than the code: the
    wire doc of `closesAt` says it is set "when the person stopped the
    work" (`packages/phone-protocol/src/task-provenance.ts:13-14`), and the
    doc of `createHandedClose` says the standing work thread closes "an
    hour after the person's Stop" (`server/host/finished-work.ts:129`).
11. **One bot runs room turns in several room threads at once.** The member
    lock keeps a set of room threads for each bot
    (`server/room-member-lock.ts:7`, `:18-22`). A room turn waits only when
    the bot is busy in the same room thread, in a one-to-one thread, or
    when its other room threads reach its thread limit
    (`roomTurnBlocked`, `server/index.ts:4150-4153`). The limit is the
    limit of section 3.14, so it is 1 on Starter
    (`server/bot-thread-limits.ts:22`). The activity of a room turn is kept
    for each room thread (`server/room-activities.ts:6-18`,
    `server/store.ts:271`). `bot.busy` is still derived from all of them
    (`server/store.ts:1620-1626`). A one-to-one turn is still refused while
    the bot has a room turn in another thread (`server/index.ts:7485-7486`).
    Commits: `8c0b3a33d`, `97b8a29b3`. Sections: 1, 3.13, 3.14, 4.3, 8,
    8.1. Problem of section 5: "Busy" and races between bots (a new step
    of "not whole-bot busy" of v0.1.81, now for rooms). Section 6, row
    "Busy as a flag of the bot".
12. **A goal list for each thread.** The new route
    `GET /api/threads/:threadId/goals` gives the goal cards of one thread,
    newest first, 50 by default and at most 200, with a `before` cursor
    (`server/routes/threads.ts:154-167`; `server/message-db-goals.ts:4-26`).
    In Advanced mode, the chat header of a one-to-one chat and of a room
    shows a goal bar and a "Goals" panel (`src/components/ChatView.tsx:1047`;
    `src/components/GroupView.tsx:495`). A jump to a goal on another
    version of a one-to-one chat can switch the version of the chat
    (`src/components/ThreadGoals.tsx:158-166`). The full account is in
    [`goals.md`](goals.md), section "Changes up to `54a74441f`". Commits:
    `05540c4eb`, `c8c4fd3e9`. Sections: 4.5, 5.4.
13. **The thread list in Advanced mode.**
    1. The loose threads of a bot show at most 10 rows when there are more
       than 10. The open thread and the pinned threads come first. "Show N
       more" and "Show less" open and close the rest in place
       (`UNGROUPED_THREAD_LIMIT`, `src/components/SidebarThreadRow.tsx:134-164`).
       "Show all", a bulk select or a search shows all
       (`src/components/Sidebar.tsx:627`).
    2. The short list keeps 10 other open threads, not 6, when the bot has
       more than 10 loose threads (`src/components/Sidebar.tsx:520`;
       `openLimit`, `src/components/SidebarThreadRow.tsx:173`, `:198`).
    3. A thread row shows a second line with its latest message, read when
       the row comes on screen. A row still called "New thread" shows that
       line in place of the title (`src/components/SidebarConversationRow.tsx:11-22`;
       `src/components/SidebarThreadRow.tsx:318`, `:344`, `:375-377`).
    4. In the grid of pinned bots as circles, only one bot's thread list is
       open across all rows. A search opens the first bot that matches
       (`src/components/PinnedCircleThreads.tsx:341-373`).

    Commits: `1445045b3`, `ed672494b`, `ff74968b8`, `d32b70fb6`,
    `0e3d92dcd`, `dbbbb830f`. Sections: 3.6, 5.1, 5.7. Problems of section
    5: none.
14. **`/new` in the composer.** On a thread that has started, the composer
    lists `/new`, "Start a new conversation"
    (`src/components/use-composer-thread-command.tsx:11-13`). A bare `/new`
    opens a blank chat (`:59-62`). `/new <text>` opens a new thread and
    sends the text as its first message, with the attached files
    (`src/lib/composer-commands.ts:53-58`; `src/components/Composer.tsx:595-605`).
    In a room, a bare `/new` clears the box, and `/new <text>` is a normal
    room line (`src/components/use-composer-thread-command.tsx:43-44`).
    Commits: `e7d05507d`, `b59f722bc`. Section: 5.3.
15. **A failed first send of a blank chat.** It now goes back into the
    conversation that it created, not into the blank chat. An untouched new
    conversation takes the prompt back. One that the person already edited
    keeps its text and holds the failure beside it
    (`src/lib/drafts.ts:424-441`). Commit: `646196e21`. Section: 3.2.
16. **The CLI archives threads.** The headless CLI has `threads archive`
    and `threads unarchive` (`docs/headless-cli.md:147`;
    `server/headless/args.ts:97`). Commit: `79fe19001`. Section: 3.4.
17. **Line numbers that moved.** The room feed lines that section 5.4
    cites moved by one: `src/components/room-feed/RoomFeedView.tsx:136-149`,
    `:174` (commit `5e5b016bb`). `server/room-member-lock.ts` has 60 lines.
    `src/components/PinnedCircleThreads.tsx` has 384 lines.

Not recorded as a change, because the range added it and took it back:

- A title that started on the first reply while the turn still ran
  (`8f95054ef`, taken back by `373a2ecd9`).
- Rows on the Features page to choose the title model (`0897f8978`, taken
  back in the range, `42985cd1c`).
- The removal of the rules "a thread that a person wrote in stays open"
  and "a post_to_thread keeps it open" (`72a70d1e1`, brought back by
  `fcdffba7c`). The hour after Stop for the standing work thread
  (`37f28ab40`, taken back by `a503c4846`).
- A refusal of post_to_thread on a closed thread that names the next call
  (`3bbef66ef`, reverted by `5e834000d`). The refusal is still
  `server/host/work-thread.ts:27`.

## Changes up to `b73c43d5e` (v0.1.192)

This section covers `54a74441f..b73c43d5e`. All line numbers in this
section are at `b73c43d5e` (the tag v0.1.192, 2026-12-01). Each item gives
the net change of `git diff 54a74441f b73c43d5e`. The GitHub release
v0.1.192 (published 2026-12-02) has this line for these changes: "**The
server keeps less in memory** (its caches are now bounded) and reuses
database statements." `announcements/releases.json` at `b73c43d5e` has no
entry after v0.1.187. One reader read the commits that
put limits on server caches (`fed50f025`, `71e14fadd`) and the diff of the
cited files of the other commits.

1. **The message database keeps its prepared statements.** The statements
   of `server/message-db.ts` now come from one cache, a map from the SQL
   text to the statement (`:36`, `:162-170`).
   1. About 45 call sites changed from `db().prepare(...)` to `prepared(...)`.
      Inside a transaction they use `preparedOn(connection, ...)`.
   2. `deleteThreads` is at `:642-655`. It is still one transaction with
      `PRAGMA synchronous = FULL` (`:233-241`). Its four `DELETE` lines now
      use cached statements (`:646-651`). `beforeCommit` still runs inside
      the transaction (`:653`). So the file save of a thread delete is
      still inside the SQL transaction (section 3.5).
   3. A connection that is not the open handle prepares its own statement
      and does not keep it. The doc comment says: "a cached one would run
      on the other database" (`:162-165`). The map is new when the handle
      opens again (`:155`) or closes (`:983`).
   4. The map has no size limit. Its keys are fixed SQL texts. A few texts
      have two or more forms, for example `forgetNotificationReader`
      (`:326`).
   5. The connection now has `PRAGMA cache_size = -16384`, a page cache of
      16 MiB (`:51`). `synchronous = NORMAL` stays.
   6. Tests: the cache size (`server/message-db.test.ts:718-719`), a read
      and a write after a close and an open (`:726-739`), and a new
      statement when the database file went (`:741-757`).
   7. Commits `173f6235e`, `665f06f63`. Sections: 3.5, 4.4. Problems of
      `changelog.md` section 5: none. The behaviour does not change.
2. **The stamp of the room feed has a limit in memory.** `roomFeedSince`
   keeps the stamp of each data folder in a map (`server/room-feed-since.ts:10`).
   A new data folder now removes the oldest one when the map has 64
   (`:27`). A removed folder reads its file again on the next call
   (`:17-22`), and the stamp is the same. Only a file that cannot be read
   or written gives a new stamp, which "only spares fewer old marks"
   (`:12-13`). A server has one data folder, so the limit acts only in
   tests. Commit `fed50f025`. Section: 4.5. Problems of section 5: none.
3. **Line numbers of `server/index.ts` that moved.** The file has 15,153
   lines (15,157 at `54a74441f`). Commit `0e546223d` replaced six lines at
   `:1402-1407` with two. So each line from 1408 on has a number that is 4
   lower. All other changes of the range in this file change one line in
   place. The lines that the section "Changes up to `54a74441f`" cites are
   now at these places. The text is the same:

   | At `54a74441f` | At `b73c43d5e` | What |
   |---|---|---|
   | `:3938` | `:3934` | `handedClose.ended` |
   | `:4108` | `:4104` | the end of a room operation ends its title attempt |
   | `:4150-4153` | `:4146-4149` | `roomTurnBlocked` |
   | `:4470` | `:4466` | a delete drops the title attempt |
   | `:6337` | `:6333` | the first visible reply goes to the title attempt |
   | `:6358` | `:6354` | the start of a turn goes to the title attempt |
   | `:6637` | `:6633` | the end of the turn ends the title attempt |
   | `:7383-7394` | `:7379-7390` | `threadTitleGate` |
   | `:7485-7486` | `:7481-7482` | a one-to-one turn waits for a room turn |
   | `:7523-7533` | `:7519-7529` | the start of a title attempt |
   | `:8392`, `:8465` | `:8388`, `:8461` | a turn that cannot start ends the attempt |
   | `:10700-10707` | `:10696-10703` | the title attempt of a room thread |
   | `:11353` | `:11349` | the team board |

   The same rule (4 lower from line 1408 on) applies to each line of
   `server/index.ts` in a statement marked "(changed in v0.1.190)". It
   applies also in the section "New proposals from the update to
   `54a74441f`" of [`../../plan/threads.md`](../../plan/threads.md).

   `server/message-db.ts` has 984 lines (991 at `54a74441f`).
   `server/room-feed-since.ts` has 30 lines. `server/config.ts` and
   `server/routes/config.ts` changed for other settings. Their cited lines
   (`server/config.ts:357-360`, `server/routes/config.ts:158-168`) did not
   move. `server/workspace.ts:16-18` did not move.

The same commit `fed50f025` puts limits on other maps in memory. They are
not facts of this file: the room post budget (`server/index.ts:9416`,
`:13756`, `:13761`, see [`bot-coordination.md`](bot-coordination.md)), the
owner-started routine runs (`server/index.ts:700`, `:14353`, see
[`automations.md`](automations.md)) and the memory index dates
(`server/workspace.ts:233`, `:257`, see
[`session-search.md`](session-search.md)).

## Changes up to `eb9059671` (v0.1.193)

This section reads the backend commits `c08ab31bb` and `62f65afba`
(2026-12-02) of the range `b73c43d5e..eb9059671`. All line numbers in
this section are at `eb9059671` (the tag v0.1.193, 2026-12-03). Each item
gives the net change of `git diff b73c43d5e eb9059671` for the cited
files. A statement that this range changes has the mark "(changed in
v0.1.193)" in its section.

1. **A create with a send id makes one thread only** (`c08ab31bb`).
   1. `POST /api/bots/:id/tasks` and `POST /api/groups/:id/tasks` take an
      optional `sendId`. The server makes a key: the SHA-256 of `[owner
      id, caller, send id]`, in base64url
      (`server/send-idempotency.ts:16-24`). The caller is the session of
      the person (`["session", actorKey]`), or the loopback trust and the
      companion device. A bad send id gives 400 (`:8-14`).
   2. The route searches the threads of the bot for the same key, one by
      one (`server/routes/tasks.ts:212-213`). A thread with the key is the
      answer: 403 for a Cloud thread that the caller may not see, else 200
      with that thread (`:214-218`). A new thread stores the key and the
      answer is 201 (`:232-236`). A room does the same
      (`server/routes/channels.ts:200-211`).
   3. No `await` runs between the search and the create. So two parallel
      creates with one key give one thread. The e2e test runs two CLI
      calls at the same time and gets one thread and one message
      (`server/headless-cli.e2e.test.ts:46-63`).
   4. The key search comes before the check of the folder and of the
      project. So a retry gets its thread after the folder moved (the
      commit line "Recover new-task receipts after the working folder
      moves").
   5. The key stays on the thread record for the life of the thread. A
      deleted thread takes its key with it. The same send id then makes a
      new thread.
   6. Who sends a key: the CLI and the tool `create_task` of the MCP
      server, when the caller gives a send id
      ([`headless-server.md`](headless-server.md), section "Changes up to
      `eb9059671`"). This update did not read the window code, so it does
      not say if the window sends one.
   7. Release problem: "The same work done or delivered two times, or
      lost" (v0.1.74, v0.1.83). The commit fixes it for a client that
      sends a send id. It does not repeat or reverse an older fix.
   8. Sections that it changes: 3.2, 4.1 and section 9.
2. **The record keeps its key order** (`62f65afba`). A new thread gets its
   first keys from `newTaskIdentity`: `threadId`, `title`, `createdAt`,
   `updatedAt`, then `creationKey` when there is one
   (`server/task-record.ts:15-19`). The doc comment says: "A new
   thread's first keys, in the order bots.json and groups.json have always
   stored them". `buildTask` and `createGroupTask` use it
   (`server/task-record.ts:45-48`, `server/store.ts:946-949`). The wire
   type has the field `creationKey`, an "Opaque receipt for a keyed
   conversation creation, scoped to the caller and owner"
   (`packages/phone-protocol/src/task-provenance.ts:38-43`). Section that it
   changes: 4.1.
3. **A hand-off thread gets its title from the brief when no title model
   can run** (`c08ab31bb`, "Closes #6293").
   1. Before, a handed work thread kept the title "@Sender · work" when no
      title model was available. So jobs that had no relation looked the
      same (the commit message).
   2. Now, when the thread has the prefix "@Sender · " and the title gate
      refuses, the title is the first line of the brief at once, with
      secrets removed (`server/host/handed-thread-title.ts:19-24`). A brief
      that gives "New thread" changes nothing (`:21`). No title attempt
      starts.
   3. A thread with no prefix, a blank brief (`:14`) or a gate that allows
      a model keeps the old path: a title attempt (`:26-31`).
   4. Release problem: none of section 5 of `changelog.md`. This is a
      small fix of a title.
   5. Section that it changes: 3.8, item 5.
4. **A routine that names no thread reports to the last thread it posted
   in** (`c08ab31bb`, the commit line "Keep automation reports in their
   last conversation").
   1. A thread that the routine chose is used only when it is available:
      not the thread of a routine run, not archived and not closed
      (`server/automation-destinations.ts:25-27`, `:75`).
   2. A routine is personal when the server has no Cloud, or when the
      owner opened it on a personal Cloud (`:74`). A personal routine that
      names no thread and does not ask for a new thread reports to the
      last thread that it posted in. That thread is
      `routine.lastReportedThreadId`, else the thread of the newest posted
      report. It must be available (`:76-80`, `:29-32`).
   3. Else the report goes to the main thread (`:81`). On a team Cloud the
      server does not keep the last thread (`server/index.ts:8678`).
   4. A new posted report sets `lastReportedThreadId`
      (`server/routines.ts:555-556`). A change of the bot or the target of
      the routine removes it (`:658`).
   5. [`automations.md`](automations.md) owns the full facts.
   6. Section that it changes: 3.7.
5. **A commit outside this update changes section 3.18.** The memory gate
   of the engines changed in the same range. Another group reads it. This
   file keeps its old text in sections 3.18 and 9 until that update.
6. **Lines that moved.** `server/index.ts` has 15,152 lines (15,153 at
   `b73c43d5e`). `server/routes/tasks.ts` has 472 lines and
   `server/store.ts` 2,246 lines.

   | Cite at `b73c43d5e` | Line at `eb9059671` | What |
   |---|---|---|
   | `server/index.ts:3934`, `:4104`, `:4146-4149`, `:4466` | `:3935`, `:4105`, `:4147-4150`, `:4467` | the close of a hand-off, the end of a room operation, `roomTurnBlocked`, a delete |
   | `server/index.ts:6333`, `:6354` | `:6334`, `:6355` | the first reply and the start of a turn go to the title attempt |
   | `server/index.ts:6633`, `:7379-7390`, `:7481-7482`, `:7519-7529`, `:8388`, `:8461` | same lines | |
   | `server/index.ts:10696-10703`, `:11349` | `:10695-10702`, `:11348` | the title of a room thread, the team board |
   | `server/routes/tasks.ts:94-105` | `:95-106` | the delete refusal while busy |
   | `server/routes/tasks.ts:221-222`, `:234`, `:270` | `:229-230`, `:242`, `:278` | the model of a new thread, the bulk delete, the select answer |
   | `server/routes/tasks.ts:440-442`, `:447`, `:454` | `:448-450`, `:455`, `:462` | the Regenerate of a title. The lines after the create handler are 8 lower |
   | `server/task-record.ts:39-57`, `:51` | `:45-58`, `:53` | `buildTask`, the model of a new thread |

## Changes up to `26a102f16` (v0.1.195)

This section reads the range `eb9059671..26a102f16`, backend only
(`MEMORY.md`, 2026-12-02). All line numbers in this section are at
`26a102f16` (the tag v0.1.195, 2026-12-04). One reader read the owned
commits `6315200f50`, `9991432796` and `f14e7def1e` in full, and the
range diff of the other cited files. Each change below is first in the tag
v0.1.194, except item 7 and the label of `update_plan` in item 6, which
are in v0.1.195. A statement that this range
changes has the mark "(changed in v0.1.194)" in its section.

1. **Archive or close ends a question parked in the thread**
   (`6315200f50`). The release note of v0.1.194 says: "Archiving or
   closing a thread ends a teammate's question still waiting in it, so the
   work that asked stops waiting on you."
   1. The problem it fixes, from the commit message: a teammate's question
      parked in a hand-off thread kept that thread waiting on the person
      for up to 72 hours, also after the thread was archived. And
      `close_thread` refused to close it.
   2. A new helper reads whether a thread is archived: a bot's thread, or
      a room's thread (`server/host/archived-waits.ts:15-20`). For each
      archived thread it calls `releaseParkedIn` with the constant reason
      "The thread it waited in was archived or closed" (`:5`, `:23-26`).
   3. `releaseParkedIn` ends each open assignment in the thread that waits
      on a question or a card for the person (`server/runtime-coordinator.ts:449-452`,
      `:830-832`). It uses `releaseParked`, so the work ends as `stopped`
      and its requester hears the reason (`:444-447`). A turn that waits
      only on teammates keeps its thread open.
   4. The trigger is a store listener (`server/host/archived-waits.ts:29-34`).
      A change of a bot's thread checks that thread. A change of any room
      sweeps every waiting assignment. The store sends a room change from
      17 places, also for the read state of a thread and for a new thread (`server/store.ts:942`, `:954`).
   5. At boot, the first tick of the hand-off loop sweeps the archived
      threads once, and then starts the listener
      (`server/host/archived-waits.ts:38-41`; `server/index.ts:9356-9375`).
      The commit message gives the reason for the late start: a store
      change at start opened the coordinator before its restart reconcile.
   6. `close_thread` now first checks for other work: a busy thread, a
      queued send, or a direct hand-off that does not wait on a question
      (`server/routes/internal-threads.ts:200`;
      `server/runtime-coordinator.ts:558-561`). With no other work it ends
      the parked question (`internal-threads.ts:201`). Then the 409 "is
      waiting on the person's answer" comes only if a wait is still there
      (`:202-204`). With other work the question stays, and the close gives
      409.
   7. So a bot can now end a question that the person did not answer, with
      `close_thread`. Before, the close gave 409 and the question stayed.

2. **A room thread can be renamed while a bot works in it**
   (`9991432796`). The route no longer gives 409 "this task is running —
   stop it first" for a rename (`server/routes/channels.ts:331`). The
   automatic titles of a turn skip a title that a person chose. The test
   expects 200 and `titleMode: "manual"` (`server/index.test.ts:7710-7713`).
   The release note of v0.1.194 says: "a room thread you rename keeps its
   name on its feed card, even while a bot answers there". The feed card is
   UI and is not read.

3. **The owner of a room thread, and the close** (`f14e7def1e`, Team Cloud
   only).
   1. Only a person who can see a room thread may own it. A new route
      lists those people: `GET /api/groups/:id/tasks/:thread/owners`, with
      names and addresses only (`server/routes/channels.ts:249-254`;
      `server/host/team-messages.ts:330-333`). The client list allows it
      (`server/request-auth.ts:464`). The owner change refuses a person who
      cannot see the thread with 400 (`server/routes/channels.ts:318-319`).
   2. After a change of the owner or of the closed state, the route calls
      `threadChanged` (`server/routes/channels.ts:341-344`). It sends one
      inbox line to the new owner, one to the old owner, and on a close one
      to the starter and one to the owner. It never sends a line to the
      person who made the change (`server/host/team-messages.ts:335-364`).
   3. A bot's close of a room thread takes effect at the end of its turn.
      Then a listener sends the same lines (`server/room-thread-close.ts:16-20`,
      `:28-35`; `server/index.ts:2765`). The listener is one function in
      a module variable.
   4. A close by a person also settles a board piece for that person
      (`server/index.ts:12041`; [`team-board.md`](team-board.md)).

4. **The main thread is "Main" until a person names it** (`758a9e8988`).
   The wire gives the main thread the title `MAIN_THREAD_TITLE` when its
   title is automatic, also an old title from the first message
   (`server/main-thread.ts:76-79`; `server/index.ts:2866`, `:2880`,
   `:3453`). The stored title does not change.

5. **A fork can take a side conversation** (`88c94a39eb`). The fork route
   takes an optional side id. The side turns become the newest messages of
   the fork. If a write fails, the route deletes the fork, so a retry
   starts clean (`server/routes/tasks.ts:185-199`). The side question is
   the `/btw` feature, and its call is the side job "side-question"
   ([`helper-bot.md`](helper-bot.md)).

6. **Smaller changes.**
   - The latest bot line of each thread breaks a tie of time by row id
     (`server/message-db.ts:907`, `:910`, commit `c2145a5773`).
   - A queued send answers with its queue time `at`
     (`server/steer-queue.ts:165`, `:292`; `server/direct-send.ts:31`;
     `server/routes/channels.ts:524`, `:566`; commit `8c372723c1`).
   - The activity label "Updated its task list" also names the tool
     `update_plan` (`server/activity.ts:44`, commit `6d3cc08439`,
     v0.1.195).
   - A thread that goes back onto its bot's model takes the bot's own
     level on that engine (`botLevelOnItsEngine`). Before, it took Ask.
     Ask stays only when the bot has no level for that engine
     (`server/store.ts:2069`, commit `36b4e3337b`, v0.1.194). The reader
     of the engine files found this fact. The lead checked it.

7. **The link file is split** (`1c68b23155`, v0.1.195). The peers and the
   files of `server/bot-link/link.ts` moved to `link-peers.ts` and
   `link-files.ts`. The hand-off line call that the table of section
   "Changes up to `238f2c67e`" cites is now at
   `server/bot-link/link.ts:345-350`.

8. **The text of a delegated turn.** No change here builds the text of a
   turn for another bot. The reason of a released question is a constant
   (`server/host/archived-waits.ts:5`).

9. **Lines that moved** (from `eb9059671`).

   | Cite at `eb9059671` | Line at `26a102f16` | What |
   |---|---|---|
   | `server/routes/tasks.ts:212-213`, `:214-218`, `:232-236` | `:227-228`, `:229-233`, `:247-251` | the create with a send id |
   | `server/routes/tasks.ts:95-106`, `:229-230`, `:242`, `:278` | `:97-108`, `:244-245`, `:257`, `:293` | the delete refusal, the model of a new thread, the bulk delete, the select answer |
   | `server/routes/tasks.ts:448-450`, `:455`, `:462` | `:463-465`, `:470`, `:477` | the Regenerate of a title |
   | `server/routes/channels.ts:200-211` | `:204-215` | the room create with a send id |
   | `server/index.ts:3935`, `:4105`, `:4147-4150`, `:4467` | `:3933`, `:4103`, `:4145-4148`, `:4465` | the close of a hand-off, the end of a room operation, `roomTurnBlocked`, a delete |
   | `server/index.ts:6334`, `:6355`, `:6633` | `:6332`, `:6353`, `:6626` | the title attempt |
   | `server/index.ts:7379-7390`, `:7481-7482`, `:7519-7529`, `:8388`, `:8461`, `:8678` | `:7372-7383`, `:7474-7475`, `:7512-7522`, `:8381`, `:8454`, `:8671` | |
   | `server/index.ts:10695-10702`, `:11348` | `:10688-10695`, `:11343` | the title of a room thread, the team board |
   | `server/routines.ts:555-556` | `:554-555` | |

**Lines that moved in the engine and settings files.** The reader of
the engine files mapped each line of these files that this file cites,
from `eb9059671` to `26a102f16`. It used `git diff` and checked each
line that did not change by its text. Use the new line only where the
citation was at `eb9059671`. A citation at an older commit stays
correct for that commit.

| File | At `eb9059671` | At `26a102f16` |
|---|---|---|
| `server/drivers/agents-catalog.ts` | `:846` | `:855` |
| `server/drivers/agents-catalog.ts` | `:251-258` | `:254-261` |
| `server/drivers/agents-call.ts` | `:436` | `:401` |
| `server/routines.ts` | `:555-556` | `:554-555` |

**Facts from other worktrees of batch 20.** Each line in this list is at
`26a102f16`.

- **"Main" is only on the wire of a bot** (`758a9e8988`, v0.1.194).
  `withMainThreadTitle` (`server/main-thread.ts:76-79`) runs only in
  `wireBot`, `wireTrustedApprovalBot` and `publicBot`
  (`server/index.ts:2866`, `:2880`, `:3453`). Other places still use the
  stored title of the main thread: the thread chips (`:2098`, `:3926`,
  `:3976`), the inbox card (`:3707`), `threadTitle` (`:9326`) and the
  brief of recent work (`server/recent-work.ts:34`). So the list can show
  "Main" while a chip or the brief shows the generated title.

## Changes up to `2bd09a761d` (v0.1.197)

This section reads the owned commits of batch 21 in the range
`26a102f16..2bd09a761d` (v0.1.196 and v0.1.197, both published on
2026-12-05). Each line in this section is at `2bd09a761d`, unless a line
names another commit. A mark "(changed in v0.1.196)" or "(changed in
v0.1.197)" in sections 1 to 8 points to it.

**A note on the range.** `26a102f16` is on a release branch and is not an
ancestor of `2bd09a761d`. `f9b3325ee9` ("Fix the server stalling on bots
with thousands of threads") is the main-branch copy of the tag commit
`26a102f16a`, which batch 20 recorded. It brings nothing new. The net change
is `git diff 26a102f16 2bd09a761d`.

1. **The capacity count no longer calls `threadBusy`** (already at
   `26a102f16`, the tag commit). `botAtThreadCapacity` counts with
   `busyThreads(store.tasks(botId), directTurnDispatchClaims, ...)`
   (`server/index.ts:2190-2193`, `server/thread-lookup.ts:34-37`). The rule
   is the same as `threadBusy` (`server/index.ts:2181-2183`): busy is read
   from the first task with the id, or a dispatch claim. The count reads
   each thread once, with a lookup by id from a map. Before, it was a scan
   for each thread: threads x threads on each routine tick and each webhook
   call.
2. **A turn start no longer stalls on a bot with thousands of threads**
   (`5ccd26e9ad`, #8738, first in v0.1.196). The release note: "Bots with
   thousands of conversations no longer freeze the server at each turn."
   - At each turn start, `recallThreads` and `recentWorkFilter` pass each
     thread id of the bot through `botApiThread`
     (`server/index.ts:1138-1140`, `:1150-1153`, `:2749`). `botApiThread`
     asks `store.botByThread` (`server/store.ts:1241-1242`).
   - `botByThread` uses a map of remembered answers
     (`server/thread-bot-index.ts:28-50`). It checked a remembered answer
     with `tasks.some`, a scan of the bot's threads (`26a102f16`
     `server/thread-bot-index.ts:7-8`). So each turn start cost threads x
     threads. The commit message gives "10-19 s blocks at 11,000 threads".
   - Now `owns` checks with `taskIn`, a lookup by id
     (`server/thread-bot-index.ts:11-12`).
   - How the map stays correct: nothing tells it of a change. It forgets
     everything when the list of bots is replaced or its length changes
     (`:33-37`). It returns a remembered bot only when that bot is at the
     same position and still owns the thread (`:39`). It clears itself at
     50,000 entries (`:19`, `:45`). Two bots with one thread id are a known
     open risk (`:25-26`).
   - Still open: a lookup that is not remembered, or of a room thread,
     checks each bot (`:40`). For each bot that does not hold the id,
     `taskIn` misses and scans its whole list
     (`server/thread-lookup.ts:23-26`). So that lookup still costs the sum
     of the threads of all bots.
   - The second part of the commit is the start pass of the outside marks.
     It is in [`automations.md`](automations.md), section "Changes up to
     `2bd09a761d`". (Corrected: since `fc917b752e`, v0.1.201, the start
     pass is gone and nothing reads the mark. See item 11 of the section
     "Changes up to `3597bf62b6`".)
3. **Why a bot has thousands of threads.** A bot that routines or webhooks
   drive opens one thread for each run, and nothing removes them (the
   message of `f9b3325ee9`). The range sets no limit on the number of
   threads of a bot. It makes the lookups cheaper.
4. **`list_threads` works out the gate of the lent computer once for each
   list** (`2bd09a761d`, first in v0.1.197). The release note: "It now runs
   once per list and is quick."
   - Before, the tool asked for each thread whether the turn may use the
     lent computer, and each ask read the calling conversation again
     (`26a102f16` `server/routes/internal-threads.ts:53`, `:58`, `:142`).
     That is threads x lines of the conversation.
   - Now a pass gets `shownIn()`, which works out the part that does not
     depend on the thread once (`server/routes/internal-threads.ts:37-39`).
     `list_threads` (`:55`) and the folder list (`:146`) use it. The host
     builds it at `server/index.ts:12991`.
   - The routes for one thread still use `shown` (`:128`, `:171`, `:199`).
     They read the conversation once, so their cost is the lines of one
     conversation.
   - Inside the list, a queued thread of the caller still gives the
     per-thread `deps.shown` to `queuedReason` (`:90`). The cost of that
     call was not measured.
   - The lending itself is not planned. What our threads need: a filter
     that depends on the turn, not on the thread, is made once for each
     list.
5. **Every thread change of the `Store` names its thread** (`eedc095d87`,
   #8728, first in v0.1.196). `commitBotChange` and `commitGroupChange`
   take a required `ThreadChange` (`server/store.ts:629-635`). Create and
   fork name the new thread (`:2129`, `:2144`, `:950`, `:963`). A delete
   names the threads that go (`:2226`, `:1026`). The plan to move threads
   into SQLite is in [`store-and-data-format.md`](store-and-data-format.md),
   section "Changes up to `2bd09a761d`", points 3 and 4. No thread behaviour
   changes.
6. Section 5 of `changelog.md`, "One slow or stuck part blocks all the
   others": a second scan of the same shape came back one release after the
   fix of v0.1.195 (point 2). The cause is the same: a bot with no limit of
   threads, and a lookup that scans.

The lead checked these claims at `2bd09a761d`:

| Claim | Where | Result |
|---|---|---|
| `owns` checks with `taskIn`, and a miss of `taskIn` scans the list | `server/thread-bot-index.ts:11-12`, `server/thread-lookup.ts:18-30` | Correct |
| The map forgets all on a new list and checks a remembered hit | `server/thread-bot-index.ts:33-45` | Correct |
| `list_threads` and the folder list use `shownIn` when the host gives it | `server/routes/internal-threads.ts:37-39`, `:55`, `:146` | Correct |
| `busyThreads` reads each thread once | `server/thread-lookup.ts:34-37` | Correct |

Lines of this file that moved (found with `git diff 26a102f16 2bd09a761d`,
and the text checked at `2bd09a761d`):

| Cite | Line at `2bd09a761d` | What |
|---|---|---|
| `server/index.ts:2188-2191` (in sections 1 and 3.13) | `:2190-2193` | `botAtThreadCapacity`, the same at `26a102f16` |
| `server/routes/internal-threads.ts:42-91` (3.19) | `:45-95` | `list_threads` |
| `server/routes/internal-threads.ts:47-55` | `:50-59` | |
| `server/routes/internal-threads.ts:77-80` | `:81-84` | |
| `server/routes/internal-threads.ts:200`, `:201`, `:202-204` (v0.1.195, item 1.6) | `:204`, `:205`, `:206-208` | `close_thread` |
| `server/thread-bot-index.ts` (46 lines in section 2.1) | 50 lines | |

## Changes up to `68e42e6e61` (v0.1.198)

This part reads stage (b) of Threads in SQLite (`37ad3184ba`, #8810) and
the registry write after a failed rename (`b2881446e3`, #8794). Each line
is at `68e42e6e61`. A mark "(changed in v0.1.198)" in sections 1 to 8
points to it. The full record of the rows is in
[`store-and-data-format.md`](store-and-data-format.md), section "Changes
up to `68e42e6e61` (v0.1.198): the thread rows".

1. **Each thread is also a row in `registry.db`.** After each write of
   `bots.json` or `groups.json`, the threads whose text changed are written
   to a table `threads`, one row for each thread, in a later turn of the
   event loop (`server/registry-dual.ts:171-179`,
   `server/registry-rows.ts:272-311`). The row holds the thread id, the
   owner (a bot or a room), the place in the list (`seq`) and the exact
   text of the thread in the file (`server/registry-db.ts:31-38`). Nothing
   reads the rows. The thread list, the API and the window still use the
   JSON and memory (`server/registry-dual.ts:1-5`).
2. **What the thread list keeps.** The order of the rows is the order of
   the list: new threads at the start get a lower `seq`, new threads at the
   end a higher one (`server/registry-rows.ts:86-91`). A thread id that is
   repeated in one bot has one row, for its first place, as `taskIn`
   answers (`:90`). A thread id in two bots has one row, of the owner that
   was written last. The verifier counts it as a duplicate, not as missing
   (`server/registry-verify.ts:236-238`).
3. **A thread change writes less text.** A save that names its threads
   makes again only the text of those threads of the named bot. The other
   threads keep their text from the last write while they are the same
   objects (`server/bots-text.ts:73-114`, `:168-177`). The commit message
   gives a bot with 11,168 threads as the case. The file is still written
   whole, so the bytes on disk do not get smaller.
4. **A delete of threads names only the owner's record**
   (`server/registry-store.ts:229-233`). A new thread that the delete opens
   is named with `changedInPlace` (`:58-63`). The rows of the deleted
   threads go in the next row commit (`server/registry-rows.ts:130`).
5. **A change in place that no save named.** In tests and fixture
   servers, `OMB_THREAD_ROWS_CHECK=1` checks that a save that names threads
   named every thread it changed, and `trace` prints the line that set the
   field (`server/thread-rows/checks.ts:49-69`,
   `server/thread-rows/trace.ts:1-9`). In production the verifier finds
   such a change within 30 minutes, writes the rows from memory and queues
   a whole save of `bots.json` (`server/registry-verify.ts:259-284`). The
   known open risk stays: a crash before the whole save loses the change
   (`server/bots-text.ts:8-12`).
6. **The column `routine_run_id`** is a virtual column from
   `$.routineRunId` of the record, with a partial index
   (`server/registry-db.ts:37`, `:40`). Stage (b) does not read it.
7. Section 5 of `changelog.md`, "One slow or stuck part blocks all the
   others": a thread change of a bot with thousands of threads no longer
   makes the text of every thread again (point 3). The start of the rows
   and each repair run in slices of 5 ms
   (`server/registry-rows.ts:196-197`). A bot still has no limit of
   threads.
8. **The list of threads for a bot's tool reads the visibility gate one
   time.** `464a8dcacc` (the routine list) makes the route get one gate for
   the whole list, `deps.shownIn?.() ?? deps.shown`
   (`server/routes/internal-threads.ts:55`). Each row passes this gate to
   `queuedReason` (`:90`). Before, each row passed `deps.shown`. A test
   lists 40 threads and checks that `shownIn` runs one time
   (`server/routine-list.test.ts:405-428`).

## Changes up to `68e42e6e61` (v0.1.198): the transcript cache and the room usage

This part reads `8520873f20` (the transcript cache on a small box) and the
room usage part of `c84d30bc90` (a Cloud's wake reads less). Each line is
at `68e42e6e61`. A mark "(changed in v0.1.198)" in sections 3 to 8 that
names this part points to it. The other effects of these commits (idle
engines, the start of the server) are in
[`engine-process-lifecycle.md`](engine-process-lifecycle.md) and
[`headless-server.md`](headless-server.md).

1. **The cache of parsed transcripts is smaller on a small box**
   (`8520873f20`). The cache keeps the parsed messages of a thread in
   memory, so a read does not go to `messages.db` again.
   - The cap is 48 MiB (`48 * 1024 * 1024` bytes) on a box of 2.5 GiB or
     less, else 256 MiB (`server/thread-cache.ts:13-19`). The value of
     `OMB_THREAD_CACHE_MB` still wins, also counted in MiB (`:17-18`). The
     cap is computed once when the module loads (`:20`).
   - The box line is new: `SMALL_BOX_BYTES` is 2.5 GiB
     (`server/box-memory.ts:19-22`). The box memory is the container limit
     when one is set, else the machine memory, read once for each process
     (`:12-17`, `:24-28`).
   - The cap counts string lengths. The comment says that this is "about
     half what V8 holds for them" (`server/thread-cache.ts:13-14`). So the
     real memory is near 96 MiB on a small box and 512 MiB on a larger box.
     This is from the comment, not measured.
   - On a Cloud, `OMB_THREAD_CACHE_MB` is now on the list of settings that
     the supervisor passes to the server. The comment: a limit "the Admin
     may tune per plan", unset by default (`server/cloud-home-start.ts:78-80`).
2. **An idle transcript leaves the cache on a timer** (`8520873f20`, on
   every box). Before, an idle transcript left only when another read came.
   Now the first entry starts a timer of 60 s with `unref`, and the last
   entry that leaves stops it (`server/thread-cache.ts:79`, `:98`,
   `:129-134`). The timer runs the sweep: a transcript that nobody read or
   wrote for 10 min leaves, except a busy thread (`:11-12`, `:136-145`).
3. **The other transcripts keep a quarter of the cap** (`8520873f20`, on
   every box). Past the cap, the least recently used transcripts leave, but
   never a protected one: the one just read, a busy thread, or one read in
   the last 5 s (`server/thread-cache.ts:21`, `:118`). The removal now stops
   when the transcripts that are not protected hold a quarter of the cap or
   less (`:109-111`, `:122`). The comment gives the case: one very large
   conversation in a running turn. Before, that case removed every other
   transcript, and each next read went to `messages.db` again. So the cache
   can now hold the protected transcripts plus a quarter of the cap, and
   more than the cap.
4. **The room usage totals read only what is new** (`c84d30bc90`).
   `GroupUsageReader` adds the usage rows of the room threads from the
   ledger files `usage/<YYYY-MM>.jsonl` (`server/group-thread-usage.ts:155-198`).
   - With no room, nothing is read (`:139-142`, `:156`). The server gives
     `() => store.groups.length > 0` (`server/index.ts:4040`).
   - The reads come at start (`server/index.ts:4041`), after each room turn
     (`:6776-6777`), at each `GET /api/bots`
     (`server/routes/threads.ts:117`), and at the first `forThread`
     (`server/group-thread-usage.ts:200-201`).
   - A month file that only grew is read from where the last read stopped.
     The reader first checks the 64 bytes before that point. A file that
     shrank, has another inode, or other bytes there is read whole again
     (`:58-62`, `:86-100`). A last line with no newline is kept apart and
     read again with what follows (`:64-72`).
   - The totals of each month, as far as read, are saved in
     `room-usage.json` in the data folder (`:102-106`). The save is at once
     after a month was read whole, else at most each 5 min
     (`ROOM_USAGE_SAVE_MS`, `:105`, `:144-153`, `:196`). The write is
     atomic, mode 0600, not durable, and a failed write is ignored
     (`:125-128`). So a start reads only what was added since the last save.
   - A missing or damaged `room-usage.json`, or one with a wrong shape,
     gives no saved state, and every month is read whole (`:115-123`). The
     next save writes over it. It is a cache of the ledger, so no total is
     lost.
   - Still: the reads are synchronous on the main thread. Each refresh that
     finds a change adds the totals of all months again (`:184-192`).
   - The commit text: before, every month file was read whole after every
     turn and every `GET /api/bots`.
5. Section 5 of `changelog.md`:
   - "One slow or stuck part blocks all the others": item 4 removes most of
     the reads of the ledger. Item 3 stops a busy large thread from making
     each other read go to the database.
   - "Work that grows with the number of threads or runs": the room totals
     still grow with the number of months and room threads (item 4).
   - "A file written over after a failed read": `room-usage.json` is
     written over after a failed parse (item 4), but it is a cache that the
     ledger rebuilds.
   - "State lost at a restart or a crash": at most 5 min of read position
     is lost, and the next start reads that part again.
6. **Lines that moved.** `server/thread-cache.ts` has 146 lines (123 in
   section 2.1). `server/box-memory.ts` has 44 lines (39 in section 2.1):
   the five new lines are at `:19-23`. So `server/box-memory.ts:14-23`
   (section 3.14) is now `:12-17` and `:24-28`. `server/group-thread-usage.ts`
   has 205 lines. `server/bot-thread-limits.ts` does not change, so the
   limit of parallel threads does not use the new box line.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This part checks the notes that the readers of batches 20, 21 and 22 left
for this file. Each line is at `68e42e6e61`, unless a line names another
commit. A note that sections 1 to 8 or the sections "Changes up to ..."
above already hold is not repeated here. Only the backend was read.

1. **The thread id decides how the text of a bot is masked**
   (`6a5d8a1370`, first in v0.1.198).
   - The store masks the text of each bot message before it writes the
     row. The mask is for one bot: the author of the message, or else the
     bot that `botByThread` finds for the thread
     (`server/store.ts:1122`, `:1144`; `server/message-redaction.ts:6-10`).
   - The live events of a turn take their bot the same way:
     `store.botByThread(event.threadId)` first, then the speaker of a room
     thread (`server/index.ts:6237`). The assistant text (`:6287`) and the
     output of a tool (`:6391`) are masked for that bot.
   - The rule of the mask: a saved login value that only other bots may
     use, and not a bot that shares the browser of this bot, stays as it
     is. With no bot, every held value is masked
     (`shared/redact.ts:149-157`).
   - So `botByThread` is now on the path of a security rule, not only of
     the routing. Its known open risk (two bots with one thread id, see
     item 2 of the section "Changes up to `2bd09a761d`") can give the
     wrong bot (`server/thread-bot-index.ts:25-26`). Then the mask is for
     the wrong bot.
2. **The lookup of one thread of a bot.** `Store.taskByThread` uses
   `taskIn` (`server/store.ts:1971-1973`), the lookup by id of
   `server/thread-lookup.ts:18-30`. That file does not change in
   `26a102f16..68e42e6e61`. A miss still scans the whole list of the bot.
   After v0.1.198 the file also holds the owner index, and `taskIn` stays
   at `:18-30` (item 1 of the section "Changes up to `741b0e8684`").
3. **Correction: where the list of engines with no folder is.** Section
   3.10 item 5 and section 8 item 15 cite `server/workspace.ts:16-18`. Since
   `43859390f0` (first in v0.1.196) the function `supportsWorkspaceFiles`
   is in `shared/recovery-compatibility.ts:2-4`, and
   `server/workspace.ts:16` only exports it again. The list still has nine
   driver names, the same as at `26a102f16`. The check of a backup engine
   that takes over a turn uses the same function: an engine with a folder
   cannot take over from an engine without one
   (`shared/recovery-compatibility.ts:17-19`). So the reference still
   decides this by the name of a driver.
4. **Lines that moved**, from `26a102f16` or `2bd09a761d` to
   `68e42e6e61` (found with `git diff`, and the text checked at
   `68e42e6e61`). A cite that is not in this table did not move, for
   example `server/store.ts:2069`, `server/main-thread.ts:76-79` and
   `server/index.ts:2866`, `:2880`, `:3453`, `:3707`, `:3926`, `:3976`,
   `:2765`.

   | Cite | Line at `68e42e6e61` | What |
   |---|---|---|
   | `server/routes/channels.ts:204-215` | `:206-219` | the room create with a send id (a 409 "restarting" is new at `:213-214`) |
   | `server/routes/channels.ts:249-254` | `:253-258` | the owners route |
   | `server/routes/channels.ts:318-319` | `:322-323` | the refusal of an owner who cannot see the thread |
   | `server/routes/channels.ts:331` | `:335` | the rename while a bot works |
   | `server/routes/channels.ts:341-344` | `:345-348` | `threadChanged` |
   | `server/routes/channels.ts:524`, `:566` | `:528`, `:570` | the queue time `at` |
   | `server/drivers/agents-call.ts:401` | `:400` | the default thread of `close_thread` |
   | `server/routines.ts:554-555` | `:545-546` | `lastReportedThreadId` |
   | `server/bot-link/link.ts:345-350` | `:396-401` | the hand-off line call (`2bd1249da9` changed the file) |
   | `server/index.ts:2098`, `:9326`, `:12041` | `:2096`, `:9325`, `:12040` | a thread chip, `threadTitle`, the route deps of a room thread close |
   | `server/index.ts:2181-2183`, `:2190-2193` | `:2179-2181`, `:2188-2191` | `threadBusy`, `botAtThreadCapacity` |
   | `server/index.ts:1138-1140`, `:1150-1153`, `:12991` | `:1136-1138`, `:1148-1151`, `:12989` | `recentWorkFilter`, `recallThreads`, the host of `shownIn` |
   | `server/store.ts:1241-1242` | `:1242` | `botByThread` |
   | `server/workspace.ts:16-18` | `shared/recovery-compatibility.ts:2-4` | `supportsWorkspaceFiles` (item 3) |

   `server/routes/internal-threads.ts:204-208` (`close_thread`) is the same
   at `2bd09a761d` and `68e42e6e61`.

## Changes up to `741b0e8684` (after v0.1.198)

This part covers the range `68e42e6e61..741b0e8684` (141 commits, upstream
main on 2026-12-07, no tag after v0.1.198). It reads the four owned commits
of batch 24 and checks the notes that batch 23 left for this file. Each line
is at `741b0e8684`, unless a line names another commit. Only the backend was
read.

1. **One index finds the owner of a thread for each new message**
   (`6d20303b69`, #8850).
   - New: `createThreadOwnerIndex` (`server/thread-lookup.ts:63-136`). The
     file has 136 lines. It maps a thread id to its owners, bots and rooms
     together. It holds at most 50,000 entries (`:53`) and clears all of
     them at that size (`:132`).
   - The whole map clears when the store replaces the list of bots or of
     rooms, or when the length of a list changes (`:77-83`).
   - A hit is checked before use: one owner at `:87-95`, more owners at
     `:96-110`. A stale entry is deleted (`:111`), and then the code scans
     all bots and all rooms (`:114-130`). A miss is not kept (`:131`), so
     each miss scans all lists again.
   - The store uses it in `noteThreadActivity` (`server/store.ts:546`, the
     field at `:266`). The callers are the transcript import (`:1088`), the
     append of a message (`:1134`), the insert after a message (`:1154`),
     the append of a user message (`:1204`) and the patch of a message
     (`:1231`).
   - Before: each new message built an array of all owners and ran
     `taskIn` on each list. On a list that does not hold the thread,
     `taskIn` runs a full `find` (`server/thread-lookup.ts:23-27`, the same
     lines at `68e42e6e61` and `741b0e8684`). `taskIn` itself does not
     change (`:18-30`).
   - Other lookups by id now use `taskIn`: the switch of a room thread
     (`server/store.ts:968-971`), the current task of a bot (`:1966-1969`)
     and the switch of a bot thread (`:2180-2183`). In
     `server/group-task-state.ts`, `activeGroupTask` (`:10-12`) and
     `groupTaskByThread` (`:14-16`) use it too.
   - The test counts the reads of a list: 50 bots with 200 threads each,
     and 10,000 lookups read at most 20,000 lists
     (`server/thread-lookup.test.ts:107-126`).
   - Open risk (from the code, no test covers it): a cached entry stays
     valid when a second owner gets the same thread id by a push into an
     existing list. The index then does not visit the second owner. Before,
     the store visited every owner.
   - The store now has two caches of thread owners with different rules.
     `botByThread` still uses `createThreadBotIndex`
     (`server/thread-bot-index.ts:20-50`, bots only,
     `server/store.ts:1242`). The mask of a bot message (`:1122`, `:1144`)
     and the bot of a live event (`server/index.ts:6236`) still use
     `botByThread`.
   - This is the fourth fix of a path whose cost grows with the number of
     threads: the capacity check (v0.1.195), the turn start (v0.1.196),
     `list_threads` (v0.1.197) and now, on main after v0.1.198, the write of
     a message. The reference still has no limit on the number of threads of
     a bot.
2. **A room post opens a new thread when the current one is archived**
   (`a45456b805`, #8650).
   - New: `roomPostThread` (`server/host/room-post-thread.ts:9-20`, 20
     lines). It returns `room.threadId` when the poster is confined
     (`cloudGuestDriven`) or when the current room thread is not archived
     (`:15`).
   - Else it calls `createGroupTask(room.id)` (`server/store.ts:946-956`).
     The new thread becomes the current one. Then it titles the thread from
     the post (`titleGroupTaskFromFirstMessage`, `:992-1003`). If the
     create gives null, it returns the old thread (`:17`).
   - The call is at `server/index.ts:13786` (`:13839` at `551b3a887f`). The unread mark uses the same
     thread (`:13796`). The archived thread stays archived, and the post
     goes into the new thread (`server/post-to-room.test.ts:466-487`). The
     name of that test says that a post in the archived thread is not
     visible (`:466`).
   - A confined poster still posts into the archived thread
     (`server/host/room-post-thread.ts:15`, the branch `confined`).
   - The check of the outside lineage reads the archived `room.threadId`
     (`server/index.ts:13730`, `:13783` at `551b3a887f`), also when the post then goes into the new
     thread.
   - The create, the title and the append are three separate writes.
     Inference, no test: if the append fails, the room keeps an empty new
     thread as its current thread.
3. **The retention sweep reads the task again before each delete**
   (`de4de383cc`, #8912).
   - The fields of a candidate are now getters
     (`server/start-upkeep.ts:58-67`). `current()` reads the task again by
     bot id and thread id (`:57`) with `Array.find`, not with `taskIn`. A
     task that is gone gets `lastActiveAt` Infinity, so it is not eligible
     (`:62-63`).
   - `eligible()` is checked three times
     (`server/task-workspace-retention.ts:64-65`, `:72`, `:76`). At `:76`
     the sweep stops and keeps the rest of the folder.
   - The sweep is still off unless `OMB_TASK_WORKSPACE_RETENTION` is set
     (`server/start-upkeep.ts:14-19`, `:73`). The idle time is 14 days
     (`:10`). The test is `server/host/workspace-retention-wake.test.ts`
     (112 lines).
   - Still open: the sweep does not stop an `rm` that already runs. The new
     `find` costs about 2N² reads for a bot with N threads (inference, not
     measured).
   - Not from this commit: `startUpkeep` has no pause for maintenance or
     for a move. The other sweeps have one (`server/index.ts:15024`, `:14789` at `551b3a887f`).
4. **The refusal text of a backup engine now names the project folder**
   (`a73a522d85`, #8653, #8791). Section 3.10 is about the same function.
   - `recoveryCapabilityError` (`server/automatic-recovery.ts:34-42`)
     picks its text for the gap "workspace" by
     `supportsWorkspaceFiles(to.driverKind)` (`:36-39`).
   - The function still reads the list of nine driver names
     (`shared/recovery-compatibility.ts:2-4`). The check works in both
     directions (`:18-19`). So the driver name now also picks the text that
     a person reads.
   - The full texts and the other callers are in the report for the page
     of the recovery feature (not this file).
5. **A teammate's standing work thread is archived when its work is done**
   (`5fba4afc6a`, #8835). It changes `server/host/finished-work.ts` and four
   lines of `server/store.ts`. It touches section 3.12 item 2. This update
   did not read it in depth. (Read in the update to `551b3a887f`: item 6
   of that section.)
6. **Batch 23 notes, checked at `741b0e8684`.**
   - `savesOpen()` is at `server/save-batch.ts:26` and `writePending` at
     `:41`. The registry check waits while a batch of saves is open
     (`server/registry-verify.ts:118`).
   - The create of a room thread refuses with 409, code "restarting",
     after the lookup by send id (`server/routes/channels.ts:213-214`). The
     create of a bot thread has no such check (`server/routes/tasks.ts` has
     no "restarting"). A send to a bot refuses with 409 "restarting"
     (`server/index.ts:7076`, `directSendRefusal`). The hold lasts 10
     minutes (`server/restart-hold.ts:6`, the text at `:8`).
   - `botByThread` gives null for a room thread unless a bot holds the
     same id: the store passes only the bots (`server/store.ts:1242`), and
     `owns()` reads only `bot.threadId` and `bot.tasks`
     (`server/thread-bot-index.ts:11-12`). Then a live event takes the room
     speaker (`server/index.ts:6236`). The mask of a stored bot message
     with no `from.botId` then has no bot, and so masks every held value
     (`shared/redact.ts:149-157`, unchanged since `68e42e6e61`). See item 1
     of the batch 23 section. This answers in part the open point about the masks of a
     room thread.
   - The engine lines of batch 20 were checked by content. They are
     correct. `close_thread` is at `server/drivers/agents-catalog.ts:254`,
     the default thread at `server/drivers/agents-call.ts:400`, and
     `lastReportedThreadId` at `server/routines.ts:545-546`.
   - A note said that `taskIn` came in v0.1.196, not v0.1.195. This is
     wrong in part. `server/thread-lookup.ts` exists at the tag `26a102f16`
     (v0.1.195). `f9b3325ee9` is its copy on the main branch, first in the
     tag v0.1.196. The section "Changes up to `2bd09a761d`" already says
     so.
   - Two notes were already in this file: the rename during a turn
     (`server/routes/channels.ts:335`) and the move of
     `supportsWorkspaceFiles` (item 3 of the batch 23 section).
7. **Lines that moved in `server/index.ts`**, from `68e42e6e61` to
   `741b0e8684` (checked by content). `:1136`, `:9325`, `:12040` and
   `:12989` did not move.

   | At `68e42e6e61` | At `741b0e8684` | What |
   |---|---|---|
   | `:1148-1151` | `:1147-1150` | `recallThreads` |
   | `:2096` | `:2095` | a thread chip |
   | `:2179-2181`, `:2188-2191` | `:2178-2180`, `:2187-2190` | `threadBusy`, `botAtThreadCapacity` |
   | `:2765`, `:2866`, `:2880` | `:2764`, `:2865`, `:2879` | |
   | `:3453`, `:3707`, `:3926`, `:3976` | `:3452`, `:3706`, `:3925`, `:3975` | |
   | `:6237` | `:6236` | the bot of a live event |
   | `:7077` | `:7076` | `directSendRefusal` |

**Not verified in this part.** The UI of the backup engines
(`BackupAis.tsx`, `engine-rail.ts`) was not read. The open risk of item 1
(a second owner that the index does not visit) comes from the code, not from
a test. The empty thread of item 2 and the cost of item 3 are inferences.

## Changes up to `551b3a887f` (v0.1.199 and after)

This section covers the range `741b0e8684..551b3a887f` (upstream main on
2026-12-08). The tag v0.1.199 is `e096d48b4c`, inside the range. A mark
"(changed in v0.1.199)" means a commit before that tag. A mark "(changed
after v0.1.199)" means a commit after it. Each line is at `551b3a887f`.
Only the backend and `packages/phone-protocol` were read.

1. **Conversations made ahead (prepared threads)** (changed in v0.1.199,
   `bfefcb28e6`, and changed after v0.1.199, `897e11112c`).
   - A blank chat asks the server for a conversation before the person
     sends the first message. Then the engine can start while the person
     types (`server/prepared-threads.ts:1-3`).
   - The create route takes `prepare: true` with a `sendId`, `select`
     false, no `cwd` and no `approvalMode` (`server/routes/tasks.ts:213-216`,
     `:236`). It returns `{ prepared: <thread id> }` or `{ prepared: null }`
     (`:271`, `:216`).
   - A prepared conversation stays out of every list until it has a
     message (`server/prepared-threads.ts:51-54`). It goes when the blank
     chat closes (`DELETE /api/bots/:id/prepared-tasks/:tid`,
     `server/routes/tasks.ts:207-208`), after 15 minutes
     (`PREPARED_TTL_MS`, `server/prepared-threads.ts:9`), and at the next
     start of the server (`:73-82`).
   - At most 8 wait at once. A ninth retires the oldest (`:11`, `:48`).
   - The first send with the same `sendId` lands in the prepared
     conversation and opens it (`server/routes/tasks.ts:248-251`).
   - The wiring is in `server/index.ts`: the object at `:1655`, the
     sweep each 60 s and the restore at `:12097`, the route deps at
     `:12082`, the hide in `wireBot` at `:2864`.
2. **A prepared conversation is hidden from the bots too, and serves only
   its own folder** (changed after v0.1.199, `897e11112c`).
   - The internal routes of a bot skip a prepared conversation. The rule
     is `prepared`, `shownOne` and `shownNow`
     (`server/routes/internal-threads.ts:40-52`). The users are
     `list_threads` (`:60`), `set_main_thread` (`:133`), the folder list
     (`:151`), the move (`:176`) and `close_thread` (`:204`).
   - `post_to_thread` gives 404 for a prepared conversation
     (`server/host/thread-posts.ts:85-96`). The device map of a bot leaves
     it out (`server/routes/bot-computers.ts:30-31`, `:156`).
   - A send with the key of a prepared conversation, but with another
     `projectId` or with a `cwd`, discards the prepared conversation and
     makes a new one (`server/routes/tasks.ts:238-245`).
   - Open risk (inference from `:241-245` and
     `server/prepared-threads.ts:32-37`): when the prepared conversation
     got a message or is busy, it stays. Then the new conversation gets no
     creation key (`key = undefined`). A retry of the same send finds the
     old conversation by its key and returns it, in the old folder. No test
     covers this case.
3. **State of prepared conversations across a restart** (changed in
   v0.1.199). The list lives in memory and in `prepared-threads.json`
   (`server/prepared-threads.ts:27-31`). The write is atomic but not
   durable, and a failed write is ignored (`:30`).
   - At start `restore()` reads the file and removes each conversation
     that is still blank and not busy (`:73-82`).
   - When the file does not parse, `restore()` returns with no action
     (`:76`). The next `add()` writes over the file (`:48`). So the
     conversations of the earlier run stay as blank conversations that
     every list shows (inference).
   - `retire` drops a conversation from the list before it checks "blank"
     and "busy" (`:35-36`). A busy prepared conversation thus leaves the
     list and is never removed later (inference).
   - This is the theme "State lost at a restart, or a crash" and "a file
     written over after a failed read" of `changelog.md` section 5.
   - A backup leaves the file out (`server/workspace-backup.ts:50`).
4. **A room thread summary carries its last two replies** (changed after
   v0.1.199, `551b3a887f`).
   - The wire type has a new `RoomThreadLine` and an optional `latest`
     (`packages/phone-protocol/src/room-threads.ts:20-26`, `:39`). The
     limits are 2 lines and 200 characters each
     (`ROOM_THREAD_LATEST`, `ROOM_THREAD_LATEST_CHARS`, `:49-50`).
   - The doc comment now says that the reply count is the count on the
     shown branch (`:28-32`).
   - The query ranks all lines of each thread with `ROW_NUMBER`
     (`server/message-db-thread-summaries.ts:36-41`). A branched thread
     uses its own path query (`:48`, `:82`).
   - The text is cut by code points (`clamp`, `:59-63`), as SQLite
     `substr` counts. The first line now uses `clamp` too (`:100`). Before,
     it was a slice of UTF-16 units. `latest` leaves out the first line
     (`:96-97`) and is absent when empty (`:104`).
   - The route summarizes every shown thread of the room, with no limit
     (`server/routes/channels.ts:222-230`). So the cost grows with the
     number of threads and lines in the room (inference, not measured).
     This is the theme "One slow part blocks the others".
5. **Threads in SQLite, stage (c1)** (changed in v0.1.199, `c4ec7ec5c6`,
   `13808e49bb`, `aa5a77820f`).
   - The schema of `registry.db` is version 2
     (`server/registry-db.ts:20`). The ladder is 1 = stage (b), 2 = stage
     (c1), 3 = flipped (`:19`).
   - New columns for the list and the lookups: `order_at`, `archived_at`,
     `closed_at`, `deleted_at`, `pinned`, `opened_by`, `creation_key`
     (`:37-51`). New indexes: `threads_list` (`:54-55`),
     `threads_opened_by` (`:56`) and `threads_creation_key` (`:57`).
   - `threads_list` leaves out deleted, archived and routine-run threads
     (`:54-55`). The `creation_key` index is not unique (`:57`).
   - The busy timeout of `registry.db` is 100 ms, because the rows are
     still a copy in stages (b) and (c1) (`:22-25`).
   - `readRegistryFolder` builds the threads of a record that has no
     `tasks` or has `threadsIn` from `registry.db`, read-only, in `seq`
     order (`server/registry-folder.ts:38-67`, `:93-135`). A DM room is
     exempt (`:42`). A missing database throws (`:49`).
   - The JSON stays the truth while the folder is not flipped (`:118-124`).
     The flip markers are `user_version` 3 or more, a layout other than
     "json", `threadsIn` on a record, and `registry.generation`.
   - At `551b3a887f` no code writes any marker. The only layout write is
     "json" (`server/registry-rows.ts:589`). So no folder is flipped yet,
     and all stage (c1) code is preparation.
   - Three functions decide "flipped": `folderState`
     (`server/registry-state.ts:104`), `dbIsFlipped`
     (`server/registry-folder.ts:70-91`) and `isFlippedForBackup`
     (`server/cloud-backup-stage.ts:151-160`). The second returns false on
     any error (`server/registry-folder.ts:87-88`). Then a record with no
     `tasks` is read as it is, with no threads (`:118-123`, inference).
   - The switch of the rows reads the folder state first. A flipped folder
     ignores `OMB_THREAD_ROWS=off` and the remote `rowsOff`
     (`server/thread-rows-switch.ts:3-4`, `:29-31`).
6. **The standing work thread goes to the archive when its work is done**
   (`5fba4afc6a`, before `741b0e8684`, from the batch 24 notes, now read). The
   file `server/host/finished-work.ts` (288 lines) does not change in this
   range.
   - The close archives the standing thread unless the person pinned it,
     filed it in a folder, or it is a room lane (`workArchives`, `:40-42`).
     It waits while the thread is unread, its bot asks the person
     something, or a wait is armed (`archivesOnResult`, `:32-36`).
   - Such a thread waits with the due mark `openedBy.closesAt`
     (`finishWork`, `:188-195`). A thread with an open card stays in the
     side bar (`:185-187`).
   - "Archived by its result" means that the close time equals the archive
     time (`archivedOnResult`, `:46-49`). Only such a thread leaves the
     archive again (`reopenHandedThread`, `:66-71`).
   - `Store.workThread` finds such a thread (`server/store.ts:1975-1977`).
     The host reopens it for new work (`server/index.ts:13588`). A turn
     start clears the close and keeps `archivedAt` (`:7628`).
   - This corrects item 8 of section 3.12 and item 5 of the section
     "Changes up to `741b0e8684`".
7. **The test of a shared project folder is still a text test** (batch 24
   note). `server/bot-cwd.ts` does not change in this range.
   `sharedProjectFolder` (`:38-57`) takes a folder as inside the data
   folder only when the relative path does not start with ".."
   (`:51`). So a folder `<data>/..x` passes as a project folder outside
   the data folder. This corrects nothing in section 3.10. It adds item 6
   there.
8. **The `start_thread` cue** (batch 24 note). The tool is named at
   `server/drivers/agents-catalog.ts:268`, and its text is at `:270`. The
   file does not change in this range.
9. **Lines that moved in `server/index.ts`**, from `741b0e8684` to
   `551b3a887f` (checked by content). The file has 14915 lines.

   | At `741b0e8684` | At `551b3a887f` | What |
   |---|---|---|
   | `:1136` | `:1135` | `recentWorkFilter` |
   | `:1147-1150` | `:1146` | `recallThreads` |
   | `:2095` | `:2094` | a thread chip |
   | `:2178`, `:2187` | `:2177`, `:2186` | `threadBusy`, `botAtThreadCapacity` |
   | `:2764`, `:2865`, `:2879` | `:2763`, `:2864`, `:2878` | `onBotThreadClose`, `wireBot` (now with the prepared filter) |
   | `:3452`, `:3706`, `:3925`, `:3975` | `:3451`, `:3705`, `:3924`, `:3974` | |
   | `:6236` | `:6235` | the bot of a live event |
   | `:7076` | `:7075` | `directSendRefusal` |
   | `:7629` | `:7628` | the turn start clears the close |
   | `:9325` | `:9324` | `threadTitle` |
   | `:12040` | `:12039` | |
   | `:12989` | `:13042` | the host of `shown` |
   | `:13535` | `:13588` | `reopenHandedThread` |
   | `:13730` | `:13783` | `outsideLineage` |
   | `:13786`, `:13796` | `:13839`, `:13849` | `roomPostThread`, `markGroupThreadUnread` |
   | `:15024` | `:14789` | `startUpkeep` |

   Other files: `lastReportedThreadId` in `server/routines.ts` is at
   `:541-542` (was `:545-546`), and its delete on change at `:645` (was
   `:649`). The hand-off line call in `server/bot-link/link.ts` is at
   `:399`. The wait for open saves in `server/registry-verify.ts` is at
   `:123` (was `:118`).

**Not verified in this part.** The commit `bfefcb28e6` was read only in
`server/prepared-threads.ts` and the routes. Its engine start and its
timings were not read. The two open risks of items 2 and 3 come from the
code, not from a test. The cost of item 4 was not measured.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section covers the range `551b3a887f..3597bf62b6`. The tag v0.1.200
is `a475ee0999`, and the tag v0.1.201 is `3597bf62b6`. All four commits of
this section are in v0.1.200 (`git tag --contains`). The release note of
v0.1.200 has no line for them. Each line is at `3597bf62b6`. Only the
backend and `packages/phone-protocol` were read.

1. **Paged thread lists on the server, opt-in** (`3e5879251c`). No client
   uses them yet. The design is section 13 of
   `docs/design/threads-in-sqlite.md` of the reference.
   - The snapshot `GET /api/bots?threads=page` sends a first page of each
     bot's threads and a new field `threadCounts` (`server/routes/threads.ts:129`,
     `:137-139`; `packages/phone-protocol/src/wire.ts:274`). A client that
     does not ask gets every thread, as before.
   - The first page holds every open thread and the newest 25 settled
     threads (`DEFAULT_SETTLED_PREVIEW`, `server/thread-paging.ts:11`). It
     also holds, at any age: a pinned, unread, running or guarded thread,
     the selected thread and the main thread (`pageBotTasks`, `:83-103`).
     `threadCounts` gives the size of the lists `open`, `settled`,
     `archived`, the count of automation run threads `runs`, and
     `settledMore`, the settled threads that the page leaves out.
   - A new route `GET /api/bots/:id/threads` gives one page of a list
     (`server/routes/thread-pages.ts:45`). It takes `state` (open, settled
     or archived), `before` (a cursor), `limit` and `q`. A page has 50
     threads by default and 200 at most (`server/thread-paging.ts:12-13`,
     `:118`). The answer has `threads`, `nextBefore`, `hasMore` and
     `total` (`:130-135`). With no `state` and no `q`, the list is the
     settled list (`:124`).
   - `GET /api/bots/:id/threads/unread` gives the unread threads
     (`server/routes/thread-pages.ts:53`; `server/thread-paging.ts:139-142`).
     A run thread and an archived thread do not count.
   - `GET /api/bots/:id/threads/:tid` gives one thread, 410 for a thread
     that was deleted, or 404 (`server/routes/thread-pages.ts:57-61`).
   - A bad `state`, cursor or `limit` gives 400 (`:65`, `:68`, `:71`).
   - Who: an owner or an admin only. The routes are not in the client
     allow-list of `server/request-auth.ts`, so a member gets 403
     (`server/routes/thread-pages.ts:4-5`; test
     `server/thread-pages-team.e2e.test.ts:45`). Another person's private
     thread is in no list, search, count or fetch, also for the owner and
     an admin (`:54`).
   - The only other route on this path is `POST .../threads/follow-model`
     (`server/routes/thread-models.ts:26-27`). The paged route takes GET
     only, so they do not clash.
2. **The rule of the lists is shared code** (`2a11ff3dfe`). The file
   `packages/phone-protocol/src/thread-list.ts` (204 lines) holds it.
   - A thread has one of four states: open, settled, archived, deleted
     (`:13`). The order of the checks is: deleted, archived, pinned (open),
     closed (settled), then idle for more than 7 days with no guard
     (settled) (`threadState`, `:112-120`; `SETTLED_AFTER_MS`, `:10`).
     "Settled" is computed when the list is read. Nothing writes it.
   - A guard keeps an idle thread open: a running turn, a wait on a person
     or on teammates, or an armed check-back or wait (`:30-38`,
     `isGuarded`, `:99-102`). The host builds the guards for each request
     (`server/host/thread-pages-host.ts:36-44`; wiring
     `server/index.ts:4457-4463`). The thread fields `busy`,
     `waitingForTeammates` and the activity "waiting-on-you" also count
     (`guardsWith`, `server/thread-paging.ts:49-61`).
   - A thread with no valid time sorts last and never settles by time
     (`threadOrderAt`, `thread-list.ts:56-59`).
   - The cursor is `<pinned>,<order time>,<thread id>` (`:128-163`). A tie
     of time is broken by the thread id, not by the place in the list
     (`compareThreadCursors`, `:140-147`). So a thread made or deleted
     between two pages does not repeat or hide another (tests
     `server/thread-paging.test.ts:58`, `:63`). The parser refuses an id
     outside `[\w-]+` (`thread-list.ts:159`).
   - The order of the side bar (`orderedThreadList`, `:62-73`) still
     breaks a tie by the place in the list. So the two orders differ only
     for threads with the same time.
   - `listedThreads` puts each thread in exactly one of `open`, `settled`,
     `archived` and `runs`. A deleted thread is in none (`:183-204`).
     `nextOpenThread`, `orderedThreadList` and `isSnoozed` moved here from
     `wire.ts` with no change. `inMainList` (`:83-86`) is the old inline
     filter of `nextOpenThread`.
3. **Each page is cut from the whole bot.** Each route wires the whole
   bot, narrows it to what the viewer may see, and then cuts the page
   (`narrowedBot`, `server/routes/thread-pages.ts:22-24`, `:50`). So the
   list, the search, the unread count and the fetch agree with the
   snapshot. The cost: the design document gives about 14 ms for each call
   on a bot with 10,000 threads, and 13 ms of it is the wiring. `total`
   counts the list again on each request, so it can change between two
   pages (`server/thread-paging.ts:134`). This is the theme "One slow or
   stuck part blocks all the others" of `changelog.md` section 5: the cost
   of a page grows with all the threads of the bot (inference from the
   code and the measured number of the reference).
4. **The title search of the lists** (`3e5879251c`). `q` matches the
   title as the viewer sees it, with no case difference, as a part of the
   text (`server/thread-paging.ts:119`, `:125`). With no `state`, it looks
   in the three lists at once (`:123`). `%` and `_` are plain characters
   (test `server/thread-paging.test.ts:156`). It never reads the message
   text. Run threads are in no list, with or without a search.
5. **A frame `thread.deleted`** (`3e5879251c`).
   - The store change `thread.deleted` now names the bot (`botId`,
     `server/store.ts:132`). Only `deleteTasks` sets it (`:2228`). The
     delete of a room (`:872`), of room threads (`:1025`) and of a whole
     bot (`:1424`) set no bot, so they send no frame. The room frame and
     `bot.deleted` tell those.
   - `createThreadDeletions` hears the change (`server/index.ts:4482`).
     It sends one frame for each bot for what one delete removed, after
     the delete returns (`queueMicrotask`,
     `server/host/thread-deletions.ts:38-45`). A thread made ahead and
     never used is told to nobody (`unlisted`,
     `server/prepared-threads.ts:60-61`; the set `going`, `:32`, `:42-43`,
     covers the time of the remove).
   - The frame goes only to a stream opened with `/api/events?threads=page`
     (`server/host/thread-pages-host.ts:51`, `:56`;
     `server/index.ts:4656`, `:14352`). For a member, the frame keeps only
     the ids the member may see (`server/bot-visibility.ts:630-635`). The
     wire type is at `packages/phone-protocol/src/wire.ts:973`. A `bot`
     frame stays whole for every stream. So paging now makes only the
     first load smaller.
   - The memory of deleted threads is in memory only: the newest 10,000
     (`server/host/thread-deletions.ts:12`). After a restart, a deleted
     thread gives 404, as one that never existed (`:8-9`). A flipped
     folder also answers from its deleted rows
     (`server/host/thread-pages-host.ts:31-32`, from `fc7eb31a5b`;
     `server/registry-flipped.ts:565`). At `3597bf62b6` the reference
     tells a paging client to treat 404 as "not known", never as deleted.
     This is the theme "State lost at a restart or a crash", on purpose
     and written down.
6. **The table `thread_purges`, with no user yet** (`2a11ff3dfe`). It is
   in `messages.db`: `thread_id` (key), `requested_at`, `attempts`
   (`server/thread-purges.ts:14-21`). The database opens it at
   `server/message-db.ts:104`. Nothing writes or reads a row. The
   `user_version` does not change. The design document plans a delete as
   cancel, then the threads it opened, then a purge in the background, and
   says that the cascade is not built. The first version of the pull
   request had the cascade, a `closedAt` change and the purge job. Review
   took them out (commit message). A delete still runs one transaction of
   four `DELETE` statements (`deleteThreads`, `server/message-db.ts:638-650`).
   A new end-to-end test shows that the delete of a thread leaves the
   threads that it opened on other bots, and refuses a running thread
   with 409 (`server/delete-leaves-children.e2e.test.ts`).
7. **A row that opens a thread says so** (`6fb542700d`).
   - `start_thread` now stores the source thread in
     `openedBy.parentThreadId` (`server/index.ts:13863`;
     `packages/phone-protocol/src/task-provenance.ts:21-23`). The doc
     comment says that it grants nothing. `steersOwn` reads only
     `openedBy.threadId` (`server/host/own-threads.ts:51-54`). The first
     version of the pull request put the parent in `openedBy.threadId`.
     That made a thread with no `report_back` steerable by the bot. The
     end-to-end test found it, and the same pull request fixed it (commit
     message; test `server/parallel-threads.e2e.test.ts:450-457`). This is
     the theme "A secret or an access right in the wrong place".
   - The chip row gets `spawn: { turnId }` when a turn runs in the source
     thread (`server/index.ts:13871`). The hand-off "sent" row gets it too
     (`server/host/handoff-sent.ts:23`, `:40`; caller
     `server/index.ts:13583`). A room chip sent through the room gets none.
     The turn id comes from `liveTurnByThread`, a map in memory
     (`server/index.ts:5360`). The wire field is
     `packages/phone-protocol/src/wire.ts:593`.
   - New optional fields of `TaskCreation`: `sideOf`, `contextMode:
     "clean"`, `machine` (`task-provenance.ts:49-63`). At `3597bf62b6` no
     server code reads `spawn`, `sideOf`, `contextMode`, `machine` or
     `parentThreadId` (search of `server/`). The commit message says the
     subagent row reads them next.
   - The opening text still puts the model's own `message` in a frame
     (`server/index.ts:13876`). The limit of five threads for each turn is
     at `:7220`.
8. **The log retention checks the thread id** (`b590827622`). A thread id
   must match `^[A-Za-z0-9_-]{1,128}$` (`server/thread-retention.ts:17`).
   A candidate that fails is skipped (`:32`) before the path join (`:38`).
   The test removes nothing for `../escape`, `a/b` and `..`
   (`server/thread-retention.test.ts:103-120`). The candidates come from
   `bot.tasks` (`server/host/start-upkeep.ts:38-51`).
   - Other sweeps check too, each with its own rule:
     `server/task-workspace-retention.ts:13` (the same rule),
     `server/host/delete-leftovers.ts:19` (`/^[\w-]{1,128}$/`) and
     `assertThreadId` in `server/thread-events.ts:27-29` (no length limit).
   - Open risk (inference): `Store.deleteThreadRecord` still joins the id
     into four file paths with no check (`server/store.ts:849-862`). The id
     comes from `bots.json`, which a person can edit or a restore can
     replace. This is the theme "A secret or an access right in the wrong
     place".
9. **Lines that moved**, from `551b3a887f` to `3597bf62b6` (checked by
   content). `server/index.ts` has 14,888 lines.

   | At `551b3a887f` | At `3597bf62b6` | What |
   |---|---|---|
   | `server/index.ts:2177`, `:2186` | `:2184`, `:2193` | `threadBusy`, `botAtThreadCapacity` |
   | `server/index.ts:14789` | `:14762` | `startUpkeep`, which starts the log retention |
   | `server/message-db.ts:652` | `:638` | `deleteThreads` |
   | `packages/phone-protocol/src/wire.ts` (`nextOpenThread`) | `packages/phone-protocol/src/thread-list.ts:91-96`, re-exported at `wire.ts:613` | the next open thread |

**Notes of the team worktree (catch-up after batch 26).** Each line is at
`3597bf62b6`. Only the backend was read.

10. **A room hand-off uses the room gate. A direct hand-off and a lane do
    not** (`116c494a4b`, #9036, first in v0.1.200).
    - The coordinator asks the host if a hand-off must wait
      (`server/index.ts:3866-3872`). A hand-off into a room thread now
      waits on `roomTurnBlocked` (`:3868`). Before, it waited while
      `bot.busy` was true, so a turn of the member in any other room held
      it (the diff of `116c494a4b`).
    - `roomTurnBlocked` (`server/index.ts:4154-4157`) blocks a room turn
      when the bot is busy in this room thread or in any one-to-one thread
      (`busyForRoomThread`, `server/store.ts:1618-1621`). It also blocks
      when the other room threads of the bot reach the person limit
      `maxConcurrentBotThreads` (`server/bot-thread-limits.ts:21-24`). The
      test runs a member in two rooms at once with a limit of 4
      (`server/room-queue.e2e.test.ts:174-205`).
    - Every other hand-off still uses `canAdmitDirectTurn`
      (`server/index.ts:3869`, `:2203-2209`). A lane of a room thread is
      in this group, because a lane has no `groupId`
      (`server/host/room-access.ts:90-94`). `canAdmitDirectTurn` refuses
      while any room turn of the bot runs (`groupTurn`,
      `server/index.ts:2207`, `:4437`, `server/admission.ts:145-146`). It
      counts with the child limit (`startedByABot = true`,
      `server/index.ts:2206`, `server/bot-thread-limits.ts:26-29`).
    - So the two kinds of hand-off use two gates and two limits. On
      Starter, the person limit is 1 and the child limit is 16
      (`server/bot-thread-limits.ts:22`, `:29`).
    - The room queue line still starts from `bot.busy`: `busyElsewhere`
      returns nothing while `bot.busy` is false
      (`server/host/room-jobs.ts:30`). The commit changed only its doc
      comment (`:28-29`).
    - This changes item 11 of the section "Changes up to `54a74441f`" and
      the row "Busy and races between bots" of section 8.1.
11. **The mark `outside` on a thread is read by nothing** (`fc917b752e`,
    #9223, first in v0.1.201).
    - The wire doc now says: "Read by nothing: a conversation keeps no
      mark of the outside work it held, and a saved one stays only so a
      record still loads." (`packages/phone-protocol/src/wire.ts:133`).
    - Code still writes it. The Bot API sets it on a thread that a key
      that does not act as the owner opens
      (`server/bot-api-host.ts:239`). A fork copies it
      (`server/store-forks.ts:60`). The patch list of the store still
      has it (`server/store.ts:118`).
    - The hand-off of an outside agent no longer sets the mark. Its deps
      lost `markOutside`, and its turn starts with the origin
      `OUTSIDE_EVENT` (`server/host/grok-handoff.ts:17`, `:123`).
    - The start pass that marked the thread of each webhook run
      (`outsideLineage.settle`) is gone. `server/host/outside-lineage.ts`
      has 161 lines and no `settle` or `mark` (173 lines at
      `551b3a887f`, with `settle` at `:149-165`). `server/index.ts` has
      no call of either. The test of the pass left
      `server/thread-scaling.test.ts`.
    - The refusal of `start_thread` "This work came in from outside" is
      still at `server/index.ts:13832`. It comes when
      `outsideWorkStaysHere` is true: confined work on a Team Cloud or on
      a Cloud that only its owner used
      (`server/host/outside-lineage.ts:106`). Off a Cloud it never comes
      (`:87`). On a Team Cloud the rule now reads the writer of the
      routine and the event run that is active, not a stored mark
      (`:91`). At `551b3a887f` it also read the marks
      (`outsideDrivenThread`, `:74-75` of that commit).
    - This corrects item 2 of the section "Changes up to `2bd09a761d`"
      and item 2 of section 3.20.
12. **Lines that moved** in the code of these notes: the check of the
    outside lineage of a room post is at `server/index.ts:13749` (was
    `:13783`), `roomPostThread` at `:13805` (was `:13839`) and the unread
    mark at `:13815` (was `:13849`).

**Not verified in this part.** The UI part of `6fb542700d` and the client
of the paged lists were not read. The cost of a page was not measured here.
The four unlink paths of item 8 were not tried with a bad id. Which release
writes the first flip marker was not checked.

## 2. Files read completely

Nine subagents read the files in nine groups. Each one read its files from
the first line to the last, except the ranges in section 2.2. The lead checked
the key claims against the code (section 2.3).

### 2.1 Read completely

For the update to `2bd09a761d` (v0.1.197), the reader read these files
completely at `2bd09a761d`: `server/thread-bot-index.ts` (50 lines) and
`server/thread-lookup.ts` (38 lines).

| Group | File | Lines |
|---|---|---|
| Documents | `docs/verification/threads.md`, `docs/verification/sidebar.md` | 193, 133 |
| | `docs/plans/2026-09-09-independent-threads.md`, `2026-09-09-thread-aware-bots.md`, `2026-09-02-bot-concurrency.md` | 105, 171, 64 |
| | `docs/requirements/issue-1635-requirements.md`, `docs/design/issue-1635-design.md` (in Japanese, translated) | 49, 144 |
| | `apps/docs/content/docs/features/bots-and-tasks.mdx`, `scripts/verify-threads.ts` | 73, 60 |
| Record and storage | `server/store.ts` (in ten ranges that cover every line) | 2256 |
| | `server/task-record.ts`, `task-record.test.ts`, `main-thread.ts`, `main-thread.test.ts`, `main-thread.e2e.test.ts` | 57 (59 at `eb9059671`), 116, 53, 112, 483 |
| | `server/legacy-work-threads.ts`, `legacy-work-threads.test.ts`, `thread-bot-index.ts`, `thread-bot-index.test.ts` | 41, 83, 46, 137 |
| | `server/thread-cache.ts`, `thread-cache.test.ts`, `thread-cache-read-budget.test.ts`, `thread-history.ts` | 123, 159, 143, 72 |
| | `server/thread-events.ts`, `thread-events.test.ts`, `store-deferred-saves.test.ts`, `registry-shape.test.ts` | 274, 251, 132, 95 |
| | `server/registry-store.ts`, `registry-save.ts`, `registry-save.test.ts`, `save-batch.ts`, `atomic.ts`, `bots-text.ts` | 190, 76, 300, 108, 142, 58 |
| | `server/host/thread-maps.ts`, `thread-maps.test.ts`, `server/tasks.test.ts`, `independent-task-store.test.ts` | 43, 23, 440, 674 |
| | `server/store-retired-bot-fields.test.ts`, `store-forks.ts`, `testing/fixtures/registry-format1/bots.json` | 79, 71, 92 |
| HTTP routes | `server/routes/threads.ts`, `tasks.ts`, `thread-models.ts`, `thread-models.test.ts` | 612, 449, 51, 116 |
| | `server/routes/pinned-client-thread.ts`, `bulk-delete.ts`, `fork-request.ts` | 18, 14, 16 |
| | `server/host/message-pages.ts`, `bot-frames.ts`, `snapshot-tail.ts`, `bot-access-gate.ts` | 57, 33, 59, 136 |
| | `server/routes/threads-*.test.ts` (seven files) | 54 to 168 |
| | `server/independent-threads-api.test.ts`, `paired-thread-targets-api.test.ts`, `thread-folder-settings.e2e.test.ts` | 757, 147, 83 |
| | `server/thread-archive.test.ts`, `thread-snooze.test.ts`, `archived-unread.test.ts` | 74, 110, 68 |
| Slot and limit | `server/bot-thread-limits.ts`, `box-memory.ts`, `admission.ts`, `direct-send.ts`, `live-turns.ts`, `restart.ts` | 36, 39, 163, 31, 30, 50 |
| | `server/coordinator.ts`, `activity.ts`, `steer-queue.ts`, `turn-watchdog.ts` | 282, 361, 325, 281 |
| | `server/engine-memory.ts`, `process-room.ts`, `thread-presence.ts`, `thread-presence.test.ts` | 954, 233, 61, 27 |
| | `server/host/idle-threads.ts`, `idle-threads.test.ts`, `dispatch-claims.ts`, `person-stop.ts`, `turn-order.ts` | 50, 124, 46, 94, 23 |
| | `server/host/queued-reason.ts`, `wait-words.ts`, `starter-caps.ts`, `cloud-plan-tier.ts`, `work-thread.ts` | 34, 69, 77, 45, 46 |
| | `server/room-parallel-threads.e2e.test.ts`, `body-thread-guards.e2e.test.ts` | 104, 41 |
| Thread tools | `server/drivers/agents-list-threads-tool.ts`, `agents-thread-title-tool.ts`, `agents-thread-post-tool.ts`, `agents-schema.ts` | 44, 29, 41, 116 |
| | `server/routes/internal-threads.ts`, `internal-threads.test.ts`, `internal-models.ts` | 144, 126, 129 |
| | `server/host/own-threads.ts`, `self-threads.ts`, `self-threads.test.ts`, `thread-person.ts`, `thread-posts.ts`, `thread-posts.test.ts` | 82, 12, 14, 18, 119, 118 |
| | `server/host/work-thread.test.ts`, `finished-work.ts`, `finished-work.test.ts`, `outside-fence.ts` | 110, 57, 137, 79 |
| | `server/too-long.ts`, `thread-starters.ts`, `shared/thread-link.ts`, `shared/thread-link.test.ts`, `server/thread-link.test.ts` | 38, 76, 26, 31, 86 |
| | `server/thread-aware-bots.e2e.test.ts`, `self-threads.e2e.test.ts`, `start-thread-routing.e2e.test.ts`, `outside-work-threads.e2e.test.ts` | 954, 59, 69, 51 |
| | `server/system-prompt.ts` | 341 |
| Thread life | `server/thread-title.ts`, `thread-title-generate.ts`, `thread-title.test.ts`, `thread-title-regenerate.e2e.test.ts` | 91, 34, 168, 146 |
| | `server/host/handed-thread-title.ts`, `handed-thread-title.test.ts` | 24 (33 at `eb9059671`), 52 |
| | `server/thread-model.ts`, `thread-model.test.ts`, `shared/thread-model.ts`, `server/thread-model-follow.e2e.test.ts` | 32, 262, 29, 147 |
| | `shared/thread-folder.ts`, `thread-folder.test.ts`, `server/bot-cwd.ts` | 6, 21, 62 |
| | `server/thread-retention.ts`, `thread-retention.test.ts`, `host/start-upkeep.ts`, `start-upkeep.test.ts` | 48, 128, 99, 124 |
| | `server/task-workspace-retention.ts`, `task-workspace-retention.test.ts`, `thread-log-rotation.ts`, `thread-log-rotation.test.ts` | 85, 101, 77, 122 |
| | `server/host/thread-log-sweep.ts`, `thread-log-sweep.test.ts`, `thread-log-sweep.e2e.test.ts` | 457, 312, 58 |
| | `server/host/conversation-folder-cleanup.ts`, its test, its Linux test | 756, 631, 99 |
| | `server/host/idle-reclaim.ts`, `orphan-sweep.ts` | 478, 318 |
| | `server/bot-thread-frames.e2e.test.ts`, `thread-page-frames.e2e.test.ts` | 80, 231 |
| Sidebar | `src/components/Sidebar.tsx`, `SidebarThreadRow.tsx`, `SidebarThreadRow.test.ts`, `SidebarThreadRow.snooze-expiry.test.ts` | 1669, 469, 864, 133 |
| | `src/components/sidebar-thread-labels.ts`, its test, `SidebarThreadLabels.tsx`, its DOM test | 77, 72, 204, 49 |
| | `src/components/SidebarPinnedThreadsPanel.tsx`, its test, `SidebarBotActivity.tsx`, its test | 55, 138, 273, 324 |
| | `src/components/PinnedCircleThreads.tsx`, `Sidebar.pinned-circle-threads.test.ts`, `Sidebar.pinned-show-all.dom.test.ts` | 370, 265, 172 |
| | `src/components/SidebarNewChatPanel.tsx`, its test, `SidebarBotListItem.test.ts`, `.expansion.test.ts` | 221, 207, 478, 112 |
| | `src/lib/sidebar-preferences.ts`, its test, `sidebar-layout.ts`, `thread-preferences.ts`, `thread-fold-preferences.ts` | 511, 276, 347, 67, 64 |
| | `src/components/BotThreads.test.ts`, `bot-panel/Conversations.tsx`, `sidebar-state.ts`, `SidebarRowMarkers.tsx` | 147, 229, 37, 68 |
| | `src/components/Sidebar.rows.test.ts`, `Sidebar.memo-isolation.dom.test.ts`, `Sidebar.perf-polish.dom.test.ts` | 176, 162, 193 |
| | `src/components/SidebarActiveThreads.tsx`, `SidebarWorkingStep.tsx` | 44, 39 |
| Client state | `src/state/thread-navigation.ts`, its test, `thread-stamps.ts`, `thread-edits.ts`, `bot-thread-frame.ts`, its test | 155, 86, 47, 11, 22, 72 |
| | `src/state/new-chat.ts`, its test, `new-task-once.ts`, its test, `snapshot-navigation.ts`, its test | 122, 362, 26, 69, 106, 192 |
| | `src/state/app-store.ts`, `api.ts`, `saved-state.ts`, `chat-snapshot.ts`, `queue-receipts.ts` | 118, 97, 21, 38, 68 |
| | `src/state/task-write-recovery.test.ts`, `task-folder-navigation.test.ts`, `chat-switch-page.test.ts` | 172, 142, 55 |
| | `src/components/HeaderThreadTabs.tsx`, its DOM test, `thread-tabs.ts`, its test, `thread-tab-motion.ts` | 197, 105, 66, 60, 72 |
| | `src/components/ThreadSwitcherPill.tsx`, its DOM test, `ChatHeadPill.tsx`, `NewThreadHeaderButton.tsx` | 172, 84, 101, 27 |
| | `src/components/ThreadChip.tsx`, its test, `ThreadRefs.tsx`, its test, `ThreadLinkMenu.tsx` | 66, 106, 143, 276, 44 |
| | `src/components/ThreadConcurrencySettings.tsx`, its test, `ThreadCleanupSettings.tsx`, its two tests | 44, 34, 194, 57, 54 |
| | `src/components/ThreadModelsLine.tsx`, its two tests, `TaskPicker.tsx`, `ComposerQueuedMessages.tsx` | 42, 53, 85, 494, 173 |
| | `src/components/inbox/PinnedThreads.tsx`, `FinishedThreads.tsx`, `pinned.dom.test.ts`, `ChatView.missing-thread.test.ts` | 71, 93, 84, 65 |
| | `src/lib/thread-refs.ts`, its test, `thread-target.ts`, `use-feature.ts` | 435, 290, 34, 16 |
| Ours | `crates/bot-core`, `bot-protocol`, `bot-cli`, `bot-engine`, `bot-desktop` (the files that list conversations) | 1 to 385 each |
| | `docs/decisions.md`, `docs/comparison.md`, `docs/plan/README.md` and nine files of `docs/plan/` | 719, 392, 413 |
| | `docs/research/features/chat-turns.md`, `store-and-data-format.md`, `queue-and-steer.md` | 977, 1023, 818 |

### 2.2 Read in ranges

- `server/index.ts` (15,258 lines): 780, 806, 920-960, 1005-1025, 1578-1590,
  1824-1900, 2170-2350, 2610-2690, 2750-2800, 2835-2880, 3445-3456,
  3700-3720, 3815-3900, 3929, 4407-4420, 4440-4560, 4915-5035, 5432-5530,
  6540-6790, 6990-7300, 7385-7830, 8140-8156, 8210-8232, 8300-8530,
  9945-9960, 10705-10745, 11595-11640, 11860-11880, 11940-12185,
  12290-12306, 12535-12560, 13010-13030, 13481-13580, 13690, 13846-13910,
  15060-15137. Found with grep for `threadBusy`, `botAtThreadCapacity`,
  `directTurnDispatchClaims`, `setTaskActivity`, `startTurn`,
  `acceptDirectSend`, `startOrQueueOpenedThread`, `wireTask`, `botMainThread`,
  `healThreadModel`, `followupsReady` and the route registrations. Between
  7700 and 8300 only the lines with `setTaskActivity`, `claim`, `catch`,
  `throw` or `await` were read.
- `src/state/store.tsx` (3,260): 1-76, 190-409, 500-800, 862-1400, 1526-1800,
  1860-2372, 2536-2552, 2638-3260.
- `packages/phone-protocol/src/wire.ts` (1,000): 1-40, 85-330, 590-660,
  890-1000.
- `server/drivers/agents-catalog.ts` (886): 1-60, 115-125, 225-310, 340-355,
  760-886. `agents-call.ts` (996): 30-80, 200-260, 405-500, 765-775,
  810-819. `agents-proxy.test.ts` (2,856): 265-300, 985-1125, 1340-1400.
- `server/config.ts`: 229, 265-290, 590-600, 885-900. `config.test.ts`:
  150-176, 905-920. `server/message-db.ts`: 20-87, 334-345, 640-666.
- `server/store.test.ts` (2,937): 1-40, 459-514, 854-922, 1074-1087,
  1415-1461, 1852-1902, 1959-2008, 2059-2253, 2444-2631.
- `src/components/SidebarBotMenu.tsx` (458): 56-190, 260-458.
- `server/parallel-threads.e2e.test.ts` (547): 1-140, 196-232, 395-433,
  506-547, and the rest by test names. `server/thread-capacity-api.test.ts`
  (654): 122-258, 546-654, and the rest by test names.
  `server/chat-followups-restart.test.ts` (254): 1-110, and the rest by
  `expect` lines.
- About 20 sidebar test files were read by their test names and `expect`
  lines only. `src/locales/en.json` was read by grep for thread keys.
- `DESIGN.md`, `docs/cloud-pro.md` and `chat-and-teams.mdx`: their thread parts
  only, found by grep.
- For the update to `eb9059671` (v0.1.193), at `eb9059671`: read
  completely `server/send-idempotency.ts` (123), `server/task-record.ts`
  (59) and `server/host/handed-thread-title.ts` (33). Read in ranges
  `server/routes/tasks.ts` 189-237, `server/routes/channels.ts` 196-212,
  `server/store.ts` 946-949, 1962-1964, 2123-2128,
  `server/automation-destinations.ts` (99) 20-85, `server/routines.ts`
  88, 555-556, 658, `packages/phone-protocol/src/task-provenance.ts`
  34-46, `server/headless-cli.e2e.test.ts` 40-66, and the anchors of the
  table "Lines that moved".
- For the update to `68e42e6e61` (v0.1.198), the transcript cache and the
  room usage, at `68e42e6e61`: read completely `server/thread-cache.ts`
  (146), `server/group-thread-usage.ts` (205) and `server/box-memory.ts`
  (44). Read in ranges `server/index.ts` 4038-4052, 6774-6779,
  `server/routes/threads.ts` 114-119 and `server/cloud-home-start.ts`
  76-83. The diffs of `8520873f20` and `c84d30bc90` were read for these
  files.

### 2.3 Claims that the lead checked against the code

| Claim | Where |
|---|---|
| The limit formula, the Starter value 1, the child limit 16 on Starter, the refusal text | `server/bot-thread-limits.ts:5-36` |
| Busy is the task flag or a dispatch claim | `server/index.ts:2179-2181` |
| The main thread and burst lanes are never at capacity, and the count uses `threadBusy` | `server/index.ts:2188-2191` |
| `ACTIVITY_BUSY` is working, waiting-on-you and no-signal | `server/store.ts:124` |
| Load sets each thread idle | `server/store.ts:526-529` |
| `setTaskActivity` and the derived `bot.busy` with the bot-level slot | `server/store.ts:1601-1636` |
| `persistedBot` drops busy, activity and the start time | `server/registry-store.ts:73-76` |
| The three refusals of `beginTurn`: `thread_busy`, room turn, `thread_limit` | `server/index.ts:7486-7492` |
| No `await` from the start of `beginTurn` to the slot take, and the first `await` is at `:7667`, inside the detached setup | `server/index.ts:7406-7663` |
| The slot take: claim `setup`, then `working`, then the watchdog | `server/index.ts:7640-7656` |
| The queue saves each item to SQLite and loads the pending rows at start | `server/steer-queue.ts:61-79`, `:140` |
| A queued dispatch cut by a restart comes back as a user line with a notice, and never runs again | `server/index.ts:15077-15106` |
| `maxConcurrentPerBot` is 1 to 16, and the first save of the `threads` section writes the default | `server/config.ts:270`, `:897` |
| `close_thread` refuses while busy, queued, handed off or waiting on the person, and only sets `closedBy` | `server/routes/internal-threads.ts:111-143` |
| `MAX_THREADS_OPENED_PER_TURN = 5`, and `startOrQueueOpenedThread` | `server/index.ts:7248-7284` |
| The opening text of `start_thread` wraps the model's own words | `server/index.ts:13895-13896` |
| The order: pins, then `lastThreadOrderAt ?? createdAt` | `packages/phone-protocol/src/wire.ts:608-619` |
| The short list keeps 6 open threads plus pins, the main thread and attention | `src/components/SidebarThreadRow.tsx:140-167` |
| An expired snooze is dropped on read, not on disk | `server/index.ts:2846-2853` |
| The PATCH allow-list of 16 keys, and the delete refusal while busy | `server/routes/tasks.ts:94-105`, `:270` |
| The v0.1.151 fix: Stop and the watchdog free a thread that nothing holds | `server/host/idle-threads.ts:1-50`, `server/turn-watchdog.ts:269-280` |
| `besideBusy` and the one-shot close and archive rules | `server/host/work-thread.ts:36-46`, `server/host/finished-work.ts:12-57` |
| The client falls back to the bot-level `busy`, and a tab shows working from it | `src/state/store.tsx:372`, `src/components/thread-tabs.ts:36` |
| The client guesses that the open thread was deleted | `src/state/store.tsx:1136-1148` |
| A delete of threads is one SQLite transaction with the `bots.json` save inside | `server/message-db.ts:653-666` |
| The main-thread rule | `server/main-thread.ts:29-45` |
| The model of a thread falls back with a notice | `server/index.ts:2676-2685` |
| The first-message title is cut to 48 characters | `server/thread-title.ts:9-15` |
| The plan says "three ... from one to ten" and "in-memory, not restart-durable" | `docs/plans/2026-09-09-independent-threads.md:41-48` |
| The docs site says "Up to three direct threads can run per bot" | `apps/docs/content/docs/features/bots-and-tasks.mdx:22` |
| The concurrency plan that D8 cites says it is superseded | `docs/plans/2026-09-02-bot-concurrency.md:6-9` |

### 2.4 Changes since the commits of the earlier research

| File | Earlier research | Now at `eee23ebbe` |
|---|---|---|
| `server/store.ts`, the load reset of each thread | `:524-527` (`chat-turns.md`, at `3aec210`) | `:526-529` |
| `server/index.ts`, `botAtThreadCapacity` | `:2189-2191` (`chat-turns.md`) | `:2188-2191` |

Changes between v0.1.178 and `eee23ebbe` that touch threads (from
`git diff v0.1.178 eee23ebbe` of each file):

| File | The change |
|---|---|
| `server/main-thread.ts` | the rule is now: the choice, else the oldest open thread that a person started. A kept choice (`mainThreadKept`, `server/store.ts:1463`) makes the main thread stay put |
| `server/host/finished-work.ts` | new, 57 lines: one-shot hand-off threads close and archive themselves |
| `server/host/work-thread.ts` | new `besideBusy` (`:36-46`) |
| `server/drivers/agents-list-threads-tool.ts` | each archived row says ", archived: no longer in the person's sidebar" (`:13`) |
| `server/held-unread.ts` | new, 14 lines: a person's "mark unread" holds until a bot reply |

### 2.5 v0.1.180 and the commits after `eee23ebbe`

The note of v0.1.180 (2026-11-24, `gh release view v0.1.180`) has these
thread items. The first seven are in the code at `eee23ebbe` already:

| Item of the note | In the code at `eee23ebbe` |
|---|---|
| "A send to a busy standing thread runs beside the busy turn instead of waiting." | Yes. `besideBusy` (`server/host/work-thread.ts:36-46`), called at `server/index.ts:13548` |
| "A bot's main conversation is marked and stays put ... A message to it never waits behind the bot's other threads." | Yes. The "Main" mark (`src/components/SidebarRowMarkers.tsx:62-68`), `mainThreadKept` (`server/store.ts:1463`). The "never waits" part is true for the per-bot slot only, not for the Cloud memory gate (section 3.14) |
| "One-off hand-off threads tidy themselves up ... Standing threads, and threads you pinned, filed or wrote in, stay open." | Yes, `server/host/finished-work.ts`. But the code closes the standing work thread when its result is back (`:15`). It is not archived. The note's "stay open" is not exact |
| "Archived conversations no longer light a bot's unread dot" | Yes. `taskCountsAsBotUnread` (`server/store.ts:259-261`) |
| "Thread tabs ... (off by default)" in Settings → Features | Yes. `features.threadTabs` (`server/config.ts:229`, `server/index.ts:11629`) |
| "Switch threads from the top pill." | Yes. `src/components/ThreadSwitcherPill.tsx` |
| "Mark as unread sticks, on the open chat too, after a reload and in a second window." | Yes. `heldUnread` (`server/held-unread.ts:4-14`, `wire.ts:166`) |
| "Pinned threads show right under their own bot in the sidebar; the separate 'Pinned threads' box at the top is gone." | No. Commit `7090651c8` |
| "Ctrl+Tab and Ctrl+Shift+Tab switch between a bot's threads, pinned ones first." | No. Commit `7090651c8` |
| "Thread tabs look cleaner" | No. Commit `5fec92982` |

**Commit `5fec92982`** ("Thread tabs: one frame with the sidebar, the chat as
a card, every control on one centre line", parent `eee23ebbe`, 4 files):

- The open tab gets one sliding indicator (`useSlidingIndicator`,
  `src/components/thread-tab-motion.ts:80-99`), not its own background.
- The bot button of the tab strip shows the avatar and the bot name
  (`HeaderThreadTabs.tsx:149`).
- The strip carries `data-panel-beside` when a side panel is open (`:54`,
  `:144`).
- The rest is layout in `src/styles.css` (min width 768 px). Switch, archive
  with Undo, rename, keys and filters do not change.

**Commit `7090651c8`** ("Threads: Ctrl+Tab switches a bot's threads; pinned
threads stay under the bot; the sidebar's Pinned threads box goes", parent
`5fec92982`, 16 files, +305 −267):

- It removes `SidebarPinnedThreadsPanel.tsx` and its test, `PinnedThreadRows`
  in `SidebarBotActivity.tsx`, and `PINNED_THREADS_SECTION_ID`.
  `crossBotPinnedThreads` stays defined and tested, but nothing uses it.
- It adds `src/components/thread-cycle.ts` (46 lines). The cycle order is the
  order of the header tabs without the blank tab. It wraps around. It acts
  only in the chat view, with no dialog open, and ignores key repeat.
- It adds the shortcut entry `switch-thread` and `threadCycleStep` in
  `src/lib/keyboard-shortcuts.ts`. The key is Ctrl+Tab on macOS too, because
  "⌘Tab belongs to the system". Shift steps back. IME composition is ignored.
- In Simple mode, `pinnedThreads(bot)` puts the pinned threads of a bot first
  under its row, folded or not (`sidebar-thread-labels.ts:28-35`, `:71-89` in
  the new file). A small pin mark shows by the title.

The Advanced tree does not change. It already put pins first.

## 3. How it works

### 3.1 The parts and who owns what

1. `server/store.ts` owns each thread record, each change and each store
   event. It writes `bots.json` and joins `messages.db` for a delete.
2. `server/index.ts` (the composition root) owns the slot: `threadBusy`,
   `botAtThreadCapacity`, the claims, `beginTurn`, the drains and the
   recovery at start.
3. `server/admission.ts` is a pure decision table: "no IO, no store reads, no
   adapter calls" (`:1`). It answers start, queue, steer or refuse for nine
   kinds of request (`:5-14`).
4. `server/steer-queue.ts` owns the queue and its rows.
5. `server/bot-thread-limits.ts` owns the numbers of the limit.
6. `server/routes/tasks.ts` and `threads.ts` are the HTTP API for the person.
   `server/routes/internal-threads.ts` and the inline route at
   `server/index.ts:13846-13910` are the API for the thread tools.
7. `packages/phone-protocol/src/wire.ts` holds the shared rules for order,
   snooze and the next open thread. The server and the window use the same
   functions.
8. The window keeps a copy of the records in `src/state/store.tsx`.

### 3.2 Create a thread (checked: `server/routes/tasks.ts:183-222`, `server/store.ts:2133-2145`)

1. The person clicks "New thread". The window opens a blank chat with the
   placeholder id `new-chat-<botId>` and creates nothing yet
   (`src/state/new-chat.ts:33-47`).
2. The first send creates the thread: `POST /api/bots/:id/tasks
   {projectId?}`. Later sends of the same blank chat wait for the same
   create (`new-chat.ts:65-78`).
3. The route checks the body:
   - not a JSON object: 400.
   - `select` not a boolean: 400 "select must be a boolean".
   - no such bot: 404.
   - `cwd` without the admin scope: 403 "Choosing a working folder requires
     the admin scope". A bad path: 400 (section 3.10).
   - `projectId` not a folder of this bot: 400.
   - a phone secret is being saved on this bot: 409.
   - (Changed in v0.1.193.) The order at `eb9059671` is: the admin check
     of `cwd` (403, `server/routes/tasks.ts:197-199`), the phone secret
     (409, `:209-211`), the search for a thread with the same creation key
     (`:212-218`), the check of the `cwd` path (400, `:219-225`), then the
     `projectId` check (400, `:226-228`). A thread with the same key gives
     200 with that thread, or 403 for a Cloud thread that the caller may
     not see (section "Changes up to `eb9059671`", item 1).
4. `store.createTask` calls `buildTask` (`server/task-record.ts:39-57`). The
   defaults: a new id, the title "New thread", `createdAt = updatedAt = now`,
   an empty cursor map, `unread: false`, `activity: "idle"`, `busy: false`.
   A model is stored only when it differs from the bot's model (`:51`).
5. The store puts the thread first in `bot.tasks`. With `select` (the
   default), it also makes it the selected thread.
6. The store saves "now". A failed save rolls memory back and throws
   "Couldn't save the new thread: ..." (`server/registry-save.ts:15-25`).
7. The answer is 201 `{bot, task}`.

Limits and edge cases:

- The store has no limit on the number of threads. The parallel limit acts on
  running turns, not on records.
- The create has no busy check. A new thread can start while other threads of
  the bot run.
- A create with a working folder (`cwd`) does not use the blank chat. It is
  guarded by `createNewTaskOnce`: one create in flight for each bot, folder
  and `cwd`. A double click gets the same result
  (`src/state/new-task-once.ts:9-25`). This guard is in one window only.
- (Changed in v0.1.193.) The server finds a repeated create only when the
  client sends a `sendId` (`server/routes/tasks.ts:212-218` at
  `eb9059671`).
- The blank chat gives the message back when the create fails, and stays
  open (`new-chat.test.ts:290-300`).
- A new bot gets its first thread with the same shape (`server/store.ts:1303-1312`).

### 3.3 Select a thread (checked: `server/routes/tasks.ts:241-264`)

1. The window marks the target at once: `switchingTo = threadId`
   (`src/state/store.tsx:1677-1683`).
2. It sends `POST /api/bots/:id/tasks/:threadId?messages=80`.
3. The server saves the new `bot.threadId` ("Navigation only: execution owns
   its thread, never this selected id", `:248`) and answers with the bot and
   80 messages.
4. A per-bot counter drops an answer that a newer switch made stale
   (`store.tsx:2719-2731`).
5. Errors: no such thread gives 404. The window clears `switchingTo` and
   shows the notice "That thread is no longer available" (changed in
   v0.1.182; `src/state/store.tsx:2742` at `238f2c67e`).
6. A switch marks the thread read and clears its notifications, except an
   automatic switch at launch, which sends `seen=0` (changed in v0.1.182;
   `server/routes/tasks.ts:256-257` at `238f2c67e`).

The selected thread is server state, one value for each bot, shared by all
windows and phones of the person. This is a trace of "one conversation for
each bot". The window has much guard code against it (`keepBotNavigation`,
`src/state/snapshot-navigation.ts:52-89`): "A reconnect snapshot does not
preserve navigation, and the server often still names the older thread."
(`:72`).

### 3.4 Change a thread: rename, folder, pin, snooze, archive, model (checked: `server/routes/tasks.ts:265-413`)

One PATCH `/api/bots/:id/tasks/:threadId` does all of these.

1. A key outside the allow-list of 16 keys gives 400 "unsupported thread
   setting" (`:270`). `updatedAt` and `archived` are refused this way.
2. No such thread: 404. A Cloud member who did not start the thread: 403.
3. Each value is checked in order:
   - `projectId`: a folder of this bot, or null to ungroup.
   - `title`: a string. The store trims it, cuts it to 80, and an empty title
     becomes "New thread" (`server/store.ts:2020`).
   - `archivedAt`: a number ≥ 0 or null. "archivedAt must be a timestamp, or
     null to unarchive".
   - `pinned`: a boolean. Only `true` is stored. False removes the key
     (`server/store.ts:2021`, `server/registry-store.ts:66-71`).
   - `snoozedUntil`: a number ≥ 0 or null.
   - `link`: http(s), at most 2,048 characters.
   - `surface`: 409 "Stop this thread before changing its computer
     destination." while busy.
   - `modelSelection`: 409 while busy (section 3.9).
4. The store applies the patch in one change. A model change goes through its
   own path, `switchTaskModel`. A permission change saves "now". The rest
   saves "pass", which keeps the change in memory when the write fails
   (`store-and-data-format.md` section 3.7).
5. The answer is 200 `{task, bot}`. The store sends a `bot` event for the
   thread.

In the window, every one of these except rename uses the action
`updateTask`:

1. The window merges the patch at once (optimistic).
2. Writes for one thread go one at a time (`store.tsx:2141-2156`).
3. When a write fails, the window shows the error and reads the bot again with
   backoff (2, 5, 15, 30 s) until it succeeds. Sends on that thread wait for
   the read, and a waiting send is dropped (`task-write-recovery.test.ts:40-171`).

A rename is optimistic too, but a failure reloads all bots without messages
(`store.tsx:2097-2104`).

### 3.5 Delete a thread (checked: `server/routes/tasks.ts:94-119`, `server/message-db.ts:653-666`)

1. The window sends `DELETE /api/bots/:id/tasks/:threadId`. The window does
   not change its list first.
2. The route refuses:
   - no such thread: 404.
   - not the Cloud member's thread: 403.
   - a phone secret is being saved: 409.
   - `threadBusy`, or a routine runs in it: 409 "this task is running — stop
     it first".
3. The route cancels the direct hand-off of the thread.
4. `store.deleteTasks` runs one SQLite transaction. It deletes the rows of
   `chat_followups`, `messages`, `thread_state` and `notification_log`. The
   `bots.json` save runs inside the transaction. If the save throws, the SQL
   delete rolls back and no event is sent.
5. When the last thread goes, the store makes a fresh "New thread". A bot
   always has one thread.
6. When the selected thread goes, the next one is `nextOpenThread`: listed
   open threads first, then any open thread, then any own thread
   (`wire.ts:627-633`).
7. After the commit, the store removes the event logs of the thread and sends
   `thread.deleted`.
8. The route then clears the in-memory maps of the thread.

Bulk delete (`POST /api/bots/:id/tasks/delete`) takes 1 to 500 ids. It answers
with `deleted` and `refused` (`busy` or `not-found`). It sends one `bot` event.
It also takes an optional `scope`: `all` (the default) or `closed`. With
`closed`, a thread that is not closed or is pinned is refused as
`not-closed` (changed in v0.1.182;
`server/routes/bulk-delete.ts:3-19` at `238f2c67e`).

Edge cases:

- A queued thread can be deleted. Its queued items end as cancelled
  (`server/independent-threads-api.test.ts:346-384`).
- The working folder of the thread stays on disk on the desktop.
- The window guesses that the open thread was deleted. The guess is: the bot
  frame names another `threadId`, and the old thread is not in its list
  (`src/state/store.tsx:1136-1148`). No "thread deleted" frame reaches the
  window as such. (Changed in v0.1.200: a stream opened with
  `?threads=page` gets a frame `thread.deleted`. No client asks for it yet.
  See the section "Changes up to `3597bf62b6`", item 5.)

### 3.6 Order and the short list (checked: `wire.ts:608-619`, `src/components/SidebarThreadRow.tsx:140-167`)

The reference project has **no manual thread order**. No route or store
method reorders threads. Only folders can be reordered.

1. The order is: pinned threads first, then the newest `lastThreadOrderAt`
   (or `createdAt`), then the original index.
2. `lastThreadOrderAt` moves only for a message that `movesThreadToTop`: a
   person's line that is not a bot's request, or a final reply text
   (`wire.ts:605-606`). A tool step does not move the thread.
3. The store changes this time in memory on each message. It saves it with the
   next save, and rebuilds it from `messages.db` at load. It never moves back
   (`server/store.ts:553-587`).
4. In Advanced mode the tree shows the main thread first, then folders, then
   the threads.
5. The short list keeps:
   - every pinned thread and the main thread.
   - the first 6 other open threads (`open++ < 6`). When the bot has more
     than 10 loose threads, the first 10 (changed in v0.1.190;
     `src/components/Sidebar.tsx:520`, `openLimit` in
     `src/components/SidebarThreadRow.tsx:173`, `:198` at `54a74441f`).
   - every thread that needs attention: current, waiting on the person,
     working, waiting on a teammate, queued or unread.
   - an archived thread only when it is open on screen.
   - a closed or snoozed thread only when it needs attention.
   - for a routine, only its newest run.
6. "Show all N threads" shows everything. The choice is kept for each bot in
   the device storage.
7. Simple mode uses other limits: at most 4 active rows from the last 7 days
   and 3 working rows (`sidebar-thread-labels.ts:6-8`). Its unfolded rows sort
   by `updatedAt`, not by the order time.

### 3.7 The main thread (checked: `server/main-thread.ts:29-45`)

1. If the person chose a main thread and it is open, it is the main thread.
   The bot can make the same choice with `set_main_thread` (changed in
   v0.1.182).
2. Else it is the oldest open thread that a person started (no `openedBy`).
3. Else it is the oldest thread.
4. `mainThreadToKeep` saves the result one time, as `mainThreadKept`, so that
   the main thread stays put when other threads change. When the kept thread
   is archived or deleted, the main thread moves to the oldest open thread
   that a person started. Reopening the old one moves nothing back.

What the main thread changes:

- The bot opens to it when the thread list is hidden.
- Routines that name no thread report to it. (Changed in v0.1.193.) A
  personal routine that names no thread reports to the last thread that
  it posted in, while that thread is open. Only with no such thread does
  it report to the main thread (`server/automation-destinations.ts:76-81`
  at `eb9059671`).
- A direct hand-off to the bot in another thread leaves one quiet line in
  it that opens the hand-off thread (changed in v0.1.182;
  `server/host/handed-line.ts:52-70` at `238f2c67e`).
- It never counts as at capacity when the person sends to it (section 3.14).
- It cannot be hidden or closed from a tab.

### 3.8 The title of a thread

1. **Instant title.** The first non-empty message of a turn gives the title
   at once: its first line, cut to 48 characters with "…"
   (`server/thread-title.ts:9-15`). The first line now comes after the
   server's note `[From … · … · …]`, and a message that is only the note
   gives no title (changed in v0.1.182;
   `server/thread-title.ts:10-14` at `238f2c67e`). This happens only while the title is
   "New thread" or "New task" and `titleFromFirstMessage` is not set
   (`server/store.ts:2203-2213`).
2. **Generated title** (changed in v0.1.190; the lines of this item are
   at `54a74441f`). The reference document is
   `docs/verification/thread-titles.md`.
   - For a thread that a person opened, the server starts a title attempt
     at the start of the turn, when the instant title was just set
     (`server/index.ts:7523-7533`). Before v0.1.190, the server asked the
     engine of the bot for a title from the request at once.
   - The attempt waits for the outcome of the turn. It keeps the first
     non-empty visible reply of the turn
     (`server/host/thread-titles.ts:76-80`). A successful turn that was not
     stopped gives a title from the request and that reply. A failed,
     stopped or silent turn gives a title from the request alone (`:34`).
     A first title waits at most 30 s for the turn (`:4`, `:64`).
   - The prompt asks for "a concise phrase of at most 48 characters" in
     the language of the request, and "Use project | concrete task if a
     project or module is clear" (`server/thread-title.ts:51-52`). The
     text is `User: <request>` and `Bot: <reply>`, at most 300 characters
     a line and 1,500 in all, with secrets removed (`:63-86`).
   - The call waits for one of the shared background slots, ahead of
     memory upkeep. It has 30 s, counted from before the slot wait. A
     voice call title has 10 s (`server/thread-title-generate.ts:6`, `:16`,
     `:20-25`). A timeout or an error gives nothing, and is logged.
   - The answer must be 1 to 48 characters after clean-up.
   - It replaces the instant title only if the title did not change
     meanwhile and `titleMode` is still `"automatic"`
     (`server/store.ts:2210-2214`). A rename by the person wins.
   - With `threadTitles.followUp: true`, a later turn can change an
     automatic title. The model can answer "KEEP"
     (`server/thread-title.ts:42`; `server/thread-title-generate.ts:32`).
     A follow-up attempt has no time limit
     (`server/host/thread-titles.ts:64`).
   - The pending attempts are only in memory
     (`server/host/thread-titles.ts:17-23`). A restart loses them.
3. **Gate.** No generated title when the plan does not allow the model, a
   policy refuses, the spend cap or the usage cap is reached, or no model
   fits (`server/index.ts:7383-7394` at `54a74441f`). The model is
   `threadTitles.model` when it is set, else the model of the thread, else
   the helper (`server/side-jobs.ts:315-355` at `54a74441f`). A guest, bot
   API, linked or voice call thread uses only its own engine (changed in
   v0.1.190).
4. **Regenerate.** `POST .../tasks/:threadId/title` makes a title from the
   last 12 lines of the conversation. It replaces any title, also one that the
   person typed, and sets `titleMode: "manual"` (changed in v0.1.190;
   `server/routes/tasks.ts:454` at `54a74441f`). Errors: 409 "a new title
   is already being generated for this thread" (also while an automatic
   title is in progress), 409 "this thread has no messages to take a title
   from yet", 502 "couldn't generate a title — try again, or rename the
   thread". It drops a pending automatic attempt first
   (`server/routes/tasks.ts:442`, `:447` at `54a74441f`).
5. **Hand-off threads** get their title from the brief and the first reply
   of a successful turn, or from the brief alone after 30 s, with the
   prefix "@Sender · " (changed in v0.1.190;
   `server/host/handed-thread-title.ts:9-22` at `54a74441f`). (Changed in
   v0.1.193.) When the title gate refuses, the first line of the brief is
   the title at once, and no attempt starts
   (`server/host/handed-thread-title.ts:19-24` at `eb9059671`).
6. **Room threads** use the same attempt, with the goal lead or the first
   responder as the model. A failed member turn waits for the next speaker.
   The end of the room operation ends the attempt (changed in v0.1.190;
   `server/host/thread-titles.ts:35-38`; `server/index.ts:4108`,
   `:10700-10707` at `54a74441f`).

### 3.9 The model of a thread (checked: `server/index.ts:2676-2685`)

1. A thread stores no model while it follows its bot. It stores one only when
   a person picks another model in that thread (`server/task-record.ts:51`).
2. The wire always sends the model in use and `followsBotModel`
   (`server/store.ts:104-110`).
3. Picking the bot's own model clears the thread's model. The thread follows
   the bot again.
4. When the bot's model changes, the threads that follow move with it. Threads
   with their own model keep it. "Switch them too" (`POST
   /api/bots/:id/threads/follow-model`) clears their own model, and skips busy
   threads.
5. A model change on a busy thread gives 409.
6. At each turn start, `healThreadModel` checks the thread's own model. Its
   engine can be missing, disabled, unavailable or refused. Then the thread
   goes back to the bot's model, with the notice "This thread's model (<name>)
   isn't available, so it now uses <Bot>'s model (<name>)." This is skipped
   while the thread is busy.
7. A pick in a thread also becomes the model of the next thread that a
   person opens on the bot (`newThreadModel`). A new thread starts on it
   only while its engine can run. Else it starts on the bot's model. A
   change of the bot's model clears the pick (changed in v0.1.190;
   `server/host/own-threads.ts:74-80`, `server/thread-model.ts:14-31`,
   `server/store.ts:1401`, `:2057-2058` at `54a74441f`).

### 3.10 The working folder of a thread

1. A create can name a folder (`cwd`, admin only). The path must be
   absolute and must exist (`server/bot-cwd.ts:9-25`).
2. At the first turn, for an engine that works in folders, the server makes
   `<data>/task-workspaces/<bot>/<thread>` (mode 0700) and pins the folder of
   the thread (`server/store.ts:1853-1875`):
   - a folder given at create stays.
   - else the bot's working folder, or the thread's own folder when the bot
     has none.
   - an old thread with a live engine session pins null.
3. The folder is pinned on the first turn and never read again. No route
   changes it later. A PATCH of `cwd` gives 400.
4. The bot can get a working folder later. Then a thread that sits in its own
   folder moves to the bot's folder at its next turn. It gets a new engine
   session and a replay of the transcript (`server/bot-cwd.ts:29-33`). A thread pinned
   to an older bot folder does not move.
5. Which engines get no folder is decided by a list of nine driver names
   (`server/workspace.ts:16-18`), not by a capability flag. After v0.1.198
   the same list also picks the refusal text of a backup engine (item 4 of
   the section "Changes up to `741b0e8684`").
6. A teammate can work in the project folder of the thread that sent the
   work (`inMyFolderCwd`, `server/bot-cwd.ts:59`). The folder must be
   outside the data folder. The test of "outside" is a text test: a
   relative path that starts with ".." (`:51`). So a folder `<data>/..x`
   passes (item 7 of the section "Changes up to `551b3a887f`").

### 3.11 Snooze

1. PATCH `{snoozedUntil}` takes 0 ("until new activity"), a time in ms, or
   null (wake now). There is no upper bound and no check that the time is in
   the future.
2. A timed snooze ends only on read. The server leaves an expired value on
   disk and drops it from the wire (`server/index.ts:2846-2853`). Nothing is
   sent at the end time.
3. The window sets one timer for the soonest snooze end and draws the list
   again then (`SidebarThreadRow.tsx:169-184`).
4. The value 0 ends at the next activity change of the thread, or when the
   thread is marked unread (`server/store.ts:1622-1625`, `:2019`). This is the
   only disk write inside `setTaskActivity`.
5. A snooze survives a restart.
6. The window offers three presets: "Until new activity", "Until 6 PM" and
   "Until 9 AM tomorrow" (`SidebarThreadRow.tsx:457`). After 18:00, "Until 6
   PM" means 18:00 tomorrow, but the label does not say so.

### 3.12 Archive, and the close of hand-off threads

Manual archive:

1. PATCH `{archivedAt: Date.now()}` from the window. The server keeps the
   value that the window sends. Null unarchives.
2. Archive has no effect on disk. It stops nothing: the PATCH has no busy
   check. The window disables the menu item while the thread works.
3. An archived thread does not count for the bot's unread dot. It is never
   the main thread or the next open thread. Hand-offs do not use it again.
4. Closing a header tab archives the thread, with Undo.
5. The plan's automatic archive after "24 hours / 1 week / 1 month" was never
   built (`docs/plans/2026-09-09-independent-threads.md:78-87`).

Automatic close and archive of a hand-off thread (`server/host/finished-work.ts`):

1. A hand-off child ends with a result. The server calls
   `finishHandedThread` (`server/index.ts:3929`). Since v0.1.190 the host
   calls `handedClose.ended` for done, failed and stopped work
   (`server/index.ts:3938`, `server/host/finished-work.ts:233-247` at
   `54a74441f`).
2. The standing work thread closes when its work is done and no direct
   work is live there. A failed or stopped piece of work leaves it open
   (`server/host/finished-work.ts:239-242` at `54a74441f`).
3. A one-shot thread closes only if it is not pinned, not in a folder, and no
   person wrote in it. Threads from `start_thread` never close this way.
   With `chat_folders`, the receiving bot can now file the one-shot thread
   that it works in, and that thread then stays open after its result
   (changed in v0.1.187; `server/routes/internal-threads.ts:164`, `:175`,
   `server/host/finished-work.ts:9-17` at `238f2c67e`).
4. A closed one-shot thread is also archived, unless it is unread or a wait is
   armed on it. Since v0.1.190 a one-shot thread is first marked due
   (`openedBy.closesAt`), also when its work failed or was stopped. It
   closes and goes into the archive at the same moment, only once no bot
   works there, it is not unread, its bot does not wait on the person, and
   no wait of its bot there is armed or fired and not yet posted. After the
   person's Stop, the mark is one hour later
   (`server/host/finished-work.ts:12`, `:31-34`, `:174`, `:185-197`,
   `:244` at `54a74441f`).
5. Close and archive are two separate writes with the same time
   (`server/host/finished-work.ts:196-197` at `54a74441f`).
6. When the opener sends to it again, a thread archived on its result comes
   back. A thread that the person archived stays archived. Since v0.1.190
   any person's line, bot post or new handed work brings it back, and the
   close goes too (`server/host/finished-work.ts:53-59`, `:105-107`,
   `:213-219` at `54a74441f`).
7. A post_to_thread keeps the thread open for good, and removes a due mark
   (`server/host/finished-work.ts:61-67` at `54a74441f`).
8. After v0.1.198 the standing work thread of a teammate is archived when
   its handed work is done (`5fba4afc6a`). It stays out of the archive when
   the person pinned it or filed it, or when it is a room lane. It waits
   while it is unread, asks the person something, or has an armed wait.
   Item 6 of the section "Changes up to `551b3a887f`" has the rules and
   their lines (corrected: earlier, "not read in depth").

### 3.13 The slot: what "busy" means (checked: `server/index.ts:2179-2181`, `server/store.ts:1611-1636`)

1. A thread is busy when `task.busy` is true, or when a dispatch claim exists
   for it.
2. `setTaskActivity` sets `task.busy` from the activity: busy for "working",
   "waiting-on-you" and "no-signal". "dead" and "parked.computer" are not busy.
   A thread that waits for the person's approval holds its slot.
3. `noTurnRunning` lets a thread show "waiting-on-you" without being busy
   (since v0.1.141).
4. `bot.busy` is derived: any busy thread, or the old bot-level slot
   `legacyActivities` (`server/store.ts:278-279`, `:1631-1636`). Room turns
   still set the bot-level slot. Since v0.1.190 a room turn sets the
   activity of its room thread in `RoomActivities`, and `bot.busy` is
   derived from those and from the threads (`server/room-activities.ts:6-18`;
   `server/store.ts:271`, `:1620-1626` at `54a74441f`).
5. The claim covers the time before the flag means anything, and the time
   after an engine that ends early clears the flag. The comment says
   "threadBusy, not the stored flag: a reservation holds its slot after an
   early completion clears the flag" (`server/index.ts:2189`).
6. Claims, generations and watchdog entries are keyed by the thread id only,
   not by the bot id.

### 3.14 The limit of parallel threads (checked: `server/bot-thread-limits.ts:5-36`)

| Limit | Value | Where |
|---|---|---|
| Ceiling | 16 | `bot-thread-limits.ts:5` |
| Default, no memory gate | `min(16, max(3, round(memory / 2 GiB)))` | `:15-18` |
| Default, memory gate on (a Cloud) | 16, and the gate decides | `:16` |
| Memory | the container limit when one is set, else the machine memory, read one time for each process | `server/box-memory.ts:14-23` (changed in v0.1.198: at `68e42e6e61` the lines are `:12-17`, `:24-28`. The limit does not use the new small-box line) |
| Saved setting | `threads.maxConcurrentPerBot`, integer 1 to 16 | `server/config.ts:270` |
| Starter plan, person and routine work | 1 | `bot-thread-limits.ts:22` |
| Starter plan, work that a bot started | 16 | `:28-30` |
| Threads a bot can open in one turn | 5 | `server/index.ts:7248` |
| Room threads of one bot at once (changed in v0.1.190) | the person limit, counted over its other room threads | `server/index.ts:4150-4153` at `54a74441f` |
| Starter plan, turns on the whole Cloud | 2 | `server/host/starter-caps.ts:9` |

Examples from the tests: 2 GB gives 3, 8 GB gives 4, 15.8 GB gives 8, 32 GB
or more gives 16 (`server/config.test.ts:159-160`).

The capacity check (`botAtThreadCapacity`, `server/index.ts:2188-2191`):

1. A send of the person to the main thread is never at capacity. A burst lane
   is never at capacity.
2. Else the server counts the bot's threads that are busy or claimed, except
   burst lanes. Since the tag commit of v0.1.195 the count uses
   `busyThreads` with the same rule as `threadBusy`, and reads each thread
   once (`server/thread-lookup.ts:34-37`, `server/index.ts:2190-2193` at
   `2bd09a761d`) (changed in v0.1.195). On Starter, a person's request does not count the threads
   that run a hand-off.
3. The thread is at capacity when the count reaches the child limit (for work
   that a bot started) or the person limit.

Edge cases:

- The main thread counts when other threads ask, so a bot can run the limit
  plus one (`server/thread-capacity-api.test.ts:229-257`).
- The first save of any `threads` setting writes the default of that moment as
  a saved value (`server/config.ts:897`). After that, the limit no longer
  follows the memory.
- On a Cloud a second gate runs inside the engine call: the engine memory gate
  (`server/engine-memory.ts:525-579`). It counts turns of all bots by free
  memory and room for processes. It has no main-thread exemption. A thread can
  pass the slot, show "working", and still wait for memory.

### 3.15 Admission and the "queued" state

What waits is a message, never a thread record. A thread is "queued" when it
has a waiting message with the reason `capacity` or `group-turn`.

A send of the person (`acceptDirectSend`, `server/index.ts:7105-7239`):

1. Refusals first: a moved bot, the spend cap, no such thread. A known
   `sendId` returns the earlier result.
2. If the thread is busy, `admit("direct-busy")` steers the message into the
   running turn, or queues it. See [`queue-and-steer.md`](queue-and-steer.md).
3. If the thread is not busy, `admit("direct")` with `atCapacity`. At
   capacity, the message is queued with the reason `capacity`. Else the turn
   starts.
4. The answer is 202 in both cases. A queued answer is `{ok, queued: true,
   queueId, threadId, reason, why}`. The `why` is "Queued. Starts when this
   bot has a free thread slot."

The start of a turn (`beginTurn`, `server/index.ts:7406-8502`):

1. It refuses with 409 and a code: `thread_busy` "this thread is already
   working — interrupt it first", `thread_busy` "the bot is already working
   in a channel — wait for it to finish", or `thread_limit` with the limit
   text (`:7486-7492`).
2. It takes the slot: a claim with the phase `setup`, the activity "working",
   and a watch (`:7640-7656`).
3. Steps 1 and 2 run with no `await` between them. In one process, two sends
   to one thread, or two threads near the limit, cannot both pass.
4. The setup and the engine call then run detached (`:7663`). `beginTurn`
   returns the user message before the engine is called.

Other kinds of request:

- A routine or a webhook at capacity is refused "busy". The routine manager
  keeps the run "queued" and tries again.
- A peer request or a resume at capacity is refused. The caller tries again.
- `canAdmitDirectTurn` (`:2194-2200`) is a separate check for the assignment
  runtime. If it passes and the slot is taken before the start, `beginTurn`
  refuses with a typed 409, and the runtime reads that as "not now". The
  bot cannot go over its limit through this path.

The drain (`server/steer-queue.ts:178-257`):

1. It runs after each turn end, a failed start, a Stop, a watchdog release, a
   change of the settings, and at start-up.
2. It walks the threads in the order their queue entry was made (first in,
   first out between threads).
3. It skips a thread that is busy or blocked (capacity, room turn,
   coordination).
4. It takes the head group of one thread, removes it from memory, and starts
   one turn with it.
5. If the start throws, the message is not tried again. Only an activity row
   "queued message could not start — <why>" stays.

Raising the limit starts queued work at once. Lowering it stops no running
work.

### 3.16 Releasing the slot: every exit

| Exit | What frees the thread | Where |
|---|---|---|
| Normal end | `turn.completed`, then settle (at most about 10 s for the digest and the last screen), then idle and a drain | `server/index.ts:6625-6770`, `:7013-7018` |
| Error before the engine call | the setup is cancelled, idle, drain | `:8406-8417` |
| The engine refused to start | a failure row, idle, drain ("A dispatch failure emits no turn.completed") | `:8379-8499` |
| Backup engine retry | idle, then a new start with no `await` between | `:8441-8478` |
| Waiting for a computer | "parked.computer", which is not busy | `:8422-8430` |
| Engine setup error | "dead", which is not busy | `:6617` |
| Stop by the person | frees the thread if no engine turn holds it | `server/host/person-stop.ts:52-64` |
| Watchdog stall | silent 20 min (`OMB_TURN_STALL_MS`), 2 h with a tool, 2 min after the engine process exits. It interrupts, writes a failed row, then idle after 6 s | `server/index.ts:4915-5000` |
| Busy with nothing running | the watchdog frees each thread that nothing holds, after the stall time | `server/turn-watchdog.ts:269-280` |
| Restart | load sets each thread idle | `server/store.ts:526-529` |

### 3.17 A restart (checked: `server/index.ts:15077-15106`)

1. The store loads every thread as idle. Busy, activity and the start time are
   never on disk.
2. All claims, generations, watches, live turns and the memory gate are lost.
3. The queue rows in `chat_followups` stay:
   - a `pending` row loads again and runs after the first drain.
   - a `dispatching` or `interrupted` row comes back as a user line with the
     notice "Queued follow-up interrupted by restart or restore — it may have
     already run…". It never runs again.
   - a row for a thread that no longer exists is cancelled.
4. The server drains the queue when it starts to listen (`:15129-15130`).
5. A direct turn that ran at the crash is dropped. It gets no reply and no
   notice in the code that was read. Its user line keeps `requestPending:
   true`, and no code reads that flag at start.
6. Hand-offs of the assignment runtime are started again by its own restart
   rule (`server/coordinator.ts:236`). A turn that ran through an
   out-of-memory freeze and used the browser ends with a notice instead
   (`server/memory-freeze-restart.ts:46-55`).
7. Snooze, archive, pins, the folder and the model of each thread survive.

### 3.18 A thread that stays busy (the fix of v0.1.151)

The bug: a card answered after its turn ended turned a resting thread back to
"working" with no turn. Nothing cleared it. Every queued message and hand-off
waited behind it, and Stop found nothing (commit `1d72099d5`).

The fix:

1. A card answer returns the thread to "working" only if a running turn waited
   on it (`server/index.ts:6585-6586`).
2. Stop frees a thread that no claim and no engine turn holds
   (`server/host/idle-threads.ts:42-48`).
3. The watchdog lists such threads each minute and frees one that stays
   unheld for the stall time (`server/turn-watchdog.ts:269-280`).
4. A turn parked on a computer whose engine is gone stops after 30 + 20 min.

What can still stay stuck:

- A turn parked on a person while its engine process lives has no time limit
  (`server/turn-watchdog.ts:246`). This is by design.
- The memory gate on a Cloud has no deadline. A thread shows "working" while
  it waits for memory.
- A tool command that keeps using CPU is never stopped.
- If a driver never sends `turn.completed`, the memory gate keeps its place.
  This was not verified.
- A room thread is held by the speaker entry of its member turn, not by the
  thread slot. Before `b239a0fc6`, an entry that a gone turn left kept the
  room busy, and each queued room message waited. Since then a sweep frees
  it 10 s after the claim when nothing live holds it
  (`server/host/room-speaker.ts:10`, `:30-35`; `server/index.ts:15009` at
  `fa1a92378`) (changed after v0.1.187). An entry whose turn started and
  never sent its end may still keep itself: for a room thread the live-turn
  check reads the speaker map (`server/index.ts:4892`,
  `server/live-turns.ts:26-28` at `fa1a92378`). This is an inference.

### 3.19 The tool `list_threads` (checked: `server/routes/internal-threads.ts:42-91`)

Since v0.1.197 the lines are `:45-95`, and the list works out the gate of
the lent computer once for each call (`shownIn`, `:37-39`, `:55`) (changed
in v0.1.197).

1. The tool calls `GET /api/internal/threads`. The bot and the thread of the
   caller come from the turn's capability, not from the request.
2. Rows: the caller's own threads, plus threads that it opened on teammates
   it can reach. A Chief of Staff also sees threads that one teammate opened
   on another.
3. The state of each row, first match wins: waiting-on-you, running,
   waiting-on-you (parked), queued, queued (a hand-off), closed, idle. So
   "closed" shows only when nothing else applies. The code now has four
   steps before idle: waiting-on-you (the card of the thread, or a
   hand-off in it that waits for an answer), running, queued (the thread
   queue or a live direct hand-off), closed. The result is the same
   (changed in v0.1.185; `server/routes/internal-threads.ts:77-80` at
   `238f2c67e`).
4. Rows are newest first, 100 to a page.
5. Archived threads stay in the list with ", archived: no longer in the
   person's sidebar".
6. The text header is "Threads, newest first:". The empty text is "No threads
   yet: you have none of your own beyond this one, and you have not opened any
   on a teammate."

### 3.20 The tool `start_thread` (checked: `server/index.ts:13846-13910`, `:7250-7284`)

1. The proxy checks the arguments: `title` and `message` are mandatory,
   `folder`, `model_selection` and `report_back` are optional. An unknown
   argument stops the call before any request.
2. The route refuses:
   - the source thread is not the caller's: 403.
   - the work came from outside (a webhook): 403 "This work came in from
     outside, so it can't open a new thread. Finish it here." (Changed in
     v0.1.201: only for confined work on a Cloud, never off a Cloud, and
     no stored mark counts. See item 11 of the section "Changes up to
     `3597bf62b6`".)
   - no title or no message: 400. A title over 80 or on two lines: 400.
   - five threads already opened in this turn: 429 "... Do not retry ...".
   - an unknown folder: 400 with the list of folders.
   - a model that cannot run: 400.
   - this turn serves a hand-off, or a thread that the bot opened itself:
     409 "Only a person's own request can open separate threads on yourself
     ...". So a bot cannot fan out from its own threads.
3. The store creates the thread with `openedBy {botId, name, at}`, the
   source's model and level, and the folder. (Changed in v0.1.200:
   `openedBy` also has `parentThreadId`, the source thread. It gives no
   steer right. See the section "Changes up to `3597bf62b6`", item 7.)
4. The source thread gets a chip "Opened thread #Title". The person's selected
   thread does not change.
5. The opening message is the model's own `message`, inside a frame:
   "[Thread you opened yourself from #Source. The request below is your own
   words, not the person's: ...]". It is stored as a bot request.
6. `startOrQueueOpenedThread` uses the child limit. The answer is `running`,
   `queued` with a position, or `failed`. A failed start leaves the thread
   with a failure row.
7. With `report_back`, the thread is a hand-off to the bot itself. It runs
   after the opener's turn, and its result resumes the opener.

Edge cases:

- Nothing checks that titles are unique, so `#Title` can name two threads.
- The reply gives the person limit, but the admission uses the child limit.
  On Starter the number in the reply is wrong.
- The plain `message` has no length limit. The `report_back` brief has 12,000.

### 3.21 The tool `close_thread` (checked: `server/routes/internal-threads.ts:111-143`)

1. The caller names a thread id. The id is now optional, and the default
   is the thread of the turn. In a room thread (not a DM), that
   is the only thread it can close. The close waits until the turn ends and
   has no busy check (changed in v0.1.182;
   `server/drivers/agents-call.ts:436`,
   `server/routes/internal-threads.ts:185-191` at `238f2c67e`).
2. Refusals:
   - not found or not shown: 404.
   - not the owner, not the opener, and not a Chief that may tidy: 403.
   - the caller's own thread: 400 "you cannot close the thread you are
     speaking in — finish your turn instead".
   - the thread waits on the person's answer: 409. (Changed in v0.1.194:
     with no other work in the thread, the close first ends a question or
     a card that waits there, so this 409 comes only for a wait that is
     still there, `server/routes/internal-threads.ts:200-204` at
     `26a102f16`.)
   - the thread is busy, queued or handed off: 409 "#T is still running —
     wait for it to finish (list_threads), or the person can stop it from the
     app".
3. A thread closed already: 200 with `alreadyClosed`. Nothing is written.
4. Else the server writes the row "Closed by @Bot", clears unread and sets
   `closedBy`. These are separate writes.
5. Close stops nothing, cancels nothing, archives nothing and deletes
   nothing. The window moves a closed thread out of the short list.
6. A new message from the person removes `closedBy`. In a room thread, a
   new line from a person or a reply from a bot reopens it (changed in
   v0.1.182; `server/room-thread-close.ts:28-42` at
   `238f2c67e`).

The tool family has two more tools at `eee23ebbe`, and four at
`238f2c67e` (changed in v0.1.182 and v0.1.187):

- `set_main_thread` (v0.1.182): the bot sets or clears its own main thread,
  under the rule of the person's choice
  (`server/routes/internal-threads.ts:112-133` at `238f2c67e`).
- `chat_folders` (after v0.1.186): the bot lists and creates its own
  folders, and moves its own threads into them or out of them
  (`server/routes/internal-threads.ts:134-177` at `238f2c67e`).

- `rename_thread`: the bot renames only the thread it is in, cut to 80.
- `post_to_thread`: a note into another open thread, at most 8,000
  characters, with a delivery id.

### 3.22 Clean-up of old threads

Five mechanisms exist. All skip threads that are busy, unread or handed off.
Only the first is on by default.

| Mechanism | Default | What it does |
|---|---|---|
| Log size cap | on, 256 MiB for each file | keeps the newest half of an event log (`server/thread-log-rotation.ts`) |
| Log retention by days | off | removes the event logs of threads closed or archived longer than N days, once a day (`server/thread-retention.ts`). Since v0.1.200 it skips a thread id that does not match `^[A-Za-z0-9_-]{1,128}$` (section "Changes up to `3597bf62b6`", item 8) |
| Workspace dependency sweep | off (`OMB_TASK_WORKSPACE_RETENTION`) | removes `node_modules` and virtual environments from idle thread folders. After v0.1.198 it reads the task again before each delete (item 3 of the section "Changes up to `741b0e8684`") |
| Cloud log sweep | off, Cloud only | trims idle logs when the volume is full |
| Cloud folder clean-up, idle reclaim, orphan sweep | off, Cloud only | removes installs from the folders of deleted or idle threads |

The transcript in `messages.db` is never trimmed by these.

### 3.23 The state machine of one thread

| From | To | When | Where |
|---|---|---|---|
| idle | running | `beginTurn` passes its checks | `server/index.ts:7486-7492`, `:7654` |
| idle | queued | `admit` answers queue: capacity, room turn, coordination | `server/admission.ts:111-119` |
| running | running with queued items | a send to a busy thread that is not steered | `server/index.ts:7221-7234` |
| queued | running | a drain finds the thread free | `server/steer-queue.ts:203` |
| running | waiting-on-you (still busy) | a card opens | `server/index.ts:6567` |
| waiting-on-you | running | the card is answered and the turn waited on it | `:6585-6586` |
| running | settling (still busy) | `turn.completed` | `:6745` |
| settling | idle | the settle ends | `:6685-6686` |
| running | parked.computer or dead (not busy) | a computer wait, an engine setup error | `:8425`, `:6617` |
| running | idle | a failure, Stop, the watchdog | section 3.16 |
| any | idle | a restart. Queued items stay | `server/store.ts:526-529` |

Archive, snooze, pin, close and folder are separate marks. They do not change
this state.

## 4. The data

### 4.1 The thread record (`TaskRecord`, in `bots.json`)

| Field | Type | Stored | Meaning |
|---|---|---|---|
| `threadId` | string | yes | the id. Also the key of the transcript. Cannot change |
| `creationKey` | string? | yes, and on the wire | the key of a create with a send id. Kept for the life of the thread (changed in v0.1.193, `packages/phone-protocol/src/task-provenance.ts:42-43` at `eb9059671`) |
| `title` | string, at most 80 | yes | "New thread" by default |
| `titleFromFirstMessage` | `true`? | yes | stops a second instant title |
| `createdAt` | ms | yes | fallback order key |
| `updatedAt` | ms | with the next save, rebuilt at load | the newest message. "Clients must not write it" (`wire.ts:150-152`) |
| `lastThreadOrderAt` | ms? | with the next save, rebuilt at load | the order key (section 3.6) |
| `projectId` | string? | yes | the list folder |
| `pinned` | `true`? | only `true` | pinned |
| `snoozedUntil` | ms? | yes | 0 = until new activity |
| `archivedAt` | ms? | yes | archived. Set by the window |
| `closedBy` | `{botId, name, at}`? | yes | set by `close_thread` or a finished hand-off |
| `openedBy` | `{botId, name, at, kind?, oneShot?, burstId?, ...}`? | yes | "Set when a bot, not a person, opened this thread" |
| `modelSelection` | object? | yes | absent = follows the bot |
| `cwd` | string, null or absent | yes | absent = not pinned yet. null = default |
| `resumeCursors` | map | yes, never on the wire | the engine sessions |
| `unread`, `heldUnread`, `lastReadMessageId` | | yes | read state |
| `askedAt` | ms? | yes, never on the wire | the last time a person wrote here |
| `routineRunId` | string? | yes | the thread of a routine run |
| `approvalMode`, `autoApprove`, `alwaysAllow` | | yes | out of scope ([`approval-levels.md`](approval-levels.md)) |
| `activity` | enum | **never** | working, waiting-on-you, idle, no-signal, dead, parked.computer |
| `busy` | boolean | **never** | section 3.13 |
| `turnStartedAt` | ms? | **never** | the start of the busy time |

New fields after `eee23ebbe` (line numbers at `238f2c67e`):

- A room thread has `closedAt`, and `closedBy` with `kind`, `id` and `name`
  (changed in v0.1.182; `packages/phone-protocol/src/room-threads.ts:7-11`).
- A message can have `askedBy`: the quiet line that records hand-offs to the
  bot, with who asked, the count and up to 50 thread ids (changed in
  v0.1.182; `packages/phone-protocol/src/wire.ts:588`,
  `server/host/handed-line.ts:13`).

New fields in v0.1.190 (line numbers at `54a74441f`):

- `titleMode?: "automatic" | "manual"` on a thread record and a room
  thread: who owns the title (`packages/phone-protocol/src/wire.ts:126`,
  `:828`). The team backup keeps it (`shared/team-backup.ts:50`).
- `openedBy.closesAt?`: the time when a one-shot thread closes
  (`packages/phone-protocol/src/task-provenance.ts:13-15`). It is saved.
- `newThreadModel?` on the bot: the model of the next thread that a person
  opens (`packages/phone-protocol/src/wire.ts:304`).

The patch allow-list of the store is `TASK_PATCH_FIELDS`
(`server/store.ts:114-118`). `threadId`, `createdAt`, `updatedAt`,
`lastThreadOrderAt`, `openedBy`, `closedBy`, `busy` and `activity` cannot be
patched.

There is no format version for this record. Migrations are load steps, some
behind marker files (`store-and-data-format.md` section 3.6).

### 4.2 Thread fields on the bot

| Field | Stored | Meaning |
|---|---|---|
| `tasks` | yes | the threads, newest first |
| `threadId` | yes | the selected thread (section 3.3) |
| `resumeCursors`, `rewound`, `pinnedMessageId` | yes | a copy of the selected thread's values (`server/store.ts:2126-2131`). A trace of the old design |
| `mainThreadChoice`, `mainThreadKept` | yes, never on the wire | the main thread. The wire sends `mainThreadId` |
| `projects` | yes | the list folders: `{id, name (1 to 80), emoji?}` |
| `cwd` | yes | the bot's working folder |
| `busy`, `activity` | never | derived (section 3.13) |
| `unread` | yes | any thread unread, archived threads excluded |

### 4.3 State in memory only

| Name | Key | Lost at restart |
|---|---|---|
| `directTurnDispatchClaims` | thread id | yes |
| `directTurnGenerationByThread`, `directRequestOwners` | thread id | yes |
| `settlingTurns`, `LiveTurns`, watchdog entries | thread id | yes |
| memory gate places and its queue | thread id, all bots | yes |
| `legacyActivities` (bot-level slot). Since v0.1.190: `RoomActivities`, keyed by bot and room thread (`server/room-activities.ts:6-18` at `54a74441f`) | bot id | yes |
| pending automatic titles (changed in v0.1.190; `server/host/thread-titles.ts:17-23` at `54a74441f`) | thread id | yes |
| the index of due hand-off threads (changed in v0.1.190; `server/host/finished-work.ts:141`) | bot id | no: rebuilt from `openedBy.closesAt` at start |
| the queue map of `steer-queue.ts` | thread id | no: rebuilt from `chat_followups` |
| `openedThreads` (5 for each turn) | the turn's capability | yes, by design |
| the regenerate guard, the transcript cache (changed in v0.1.198: 48 MiB on a box of 2.5 GiB or less, else 256 MiB, and a 60 s timer. See "Changes up to `68e42e6e61` (v0.1.198): the transcript cache and the room usage", items 1 to 3) | thread id | yes, harmless |

### 4.4 Files

| File | What |
|---|---|
| `bots.json` | all bots and their thread records, one line of JSON, mode 0600 |
| `registry.db` | since v0.1.198, a copy of each thread of `bots.json` and `groups.json` as one row, written after the JSON, read by nothing yet, mode 0600 (`server/registry-db.ts:11`, `:31-38` at `68e42e6e61`) (changed in v0.1.198) |
| `messages.db` | transcripts, `thread_state`, `chat_followups` (the queue) |
| `events/<threadId>.ndjson`, `native/<threadId>.ndjson` | the event logs of a thread |
| `task-workspaces/<bot>/<thread>/` | the own working folder of a thread |
| `thread-starters.json` | who a thread is for, at most 50,000 entries |
| `room-usage.json` | since v0.1.198, the usage totals of the room threads for each month file of the ledger, as far as read. A cache, mode 0600 (`server/group-thread-usage.ts:102-106`, `:125-128` at `68e42e6e61`) (changed in v0.1.198) |

### 4.5 The HTTP API for threads

| Method | Path | What |
|---|---|---|
| GET | `/api/bots` | all bots with all thread records, and the messages of the selected thread |
| POST | `/api/bots/:id/tasks` | create (section 3.2) |
| POST | `/api/bots/:id/tasks/:tid` | select (section 3.3) |
| PATCH | `/api/bots/:id/tasks/:tid` | rename, folder, pin, snooze, archive, model, link (section 3.4) |
| DELETE | `/api/bots/:id/tasks/:tid` | delete (section 3.5) |
| POST | `/api/bots/:id/tasks/delete` | bulk delete, 1 to 500 ids, optional `scope: "closed"` (changed in v0.1.182), admin |
| POST | `/api/bots/:id/tasks/:tid/title` | regenerate the title |
| POST, PATCH, DELETE | `/api/bots/:id/projects[/:pid]` | list folders, admin |
| PATCH | `/api/bots/:id/projects/order` | folder order: each folder exactly once |
| POST | `/api/bots/:id/threads/follow-model` | "Switch them too", admin |
| GET | `/api/threads/:tid/messages` | a page of a transcript, at most 200 |
| GET | `/api/threads/:tid/goals` | a page of the goal cards of a thread, newest first, 50 by default, at most 200, `before` cursor (changed in v0.1.190; `server/routes/threads.ts:154-167` at `54a74441f`) |
| DELETE | `/api/bots/:id/queue/:queueId` | cancel a queued message |
| GET, POST | `/api/internal/threads[...]` | the thread tools |
| POST | `/api/internal/main-thread` | `set_main_thread` (changed in v0.1.182) |
| GET, POST | `/api/internal/folders`, `/api/internal/folders/move` | `chat_folders` (changed in v0.1.187) |
| GET | `/api/groups/:id/threads/summary` | the room feed: the first line, the count of replies, the time of the last reply and the last 5 speakers of each room thread. A DM gives 404 (changed in v0.1.181; `server/routes/channels.ts:205` at `238f2c67e`) |
| POST | `/api/groups/:id/read`, with `threadIds` | marks up to 500 room threads read in one request (changed in v0.1.182, `a84b7aaac`; `server/routes/channels.ts:124`, `:343-346` at `238f2c67e`) |
| GET | `/api/groups/:id/tasks/:tid/owners` | the people who can see a room thread, the only ones who may own it, with names and addresses only (changed in v0.1.194, Team Cloud; `server/routes/channels.ts:249-254` at `26a102f16`) |

The thread list has no server paging. Every write answers with the whole bot,
all its thread records and 50 messages (`server/index.ts:3450-3453`).
(Changed in v0.1.200: `GET /api/bots?threads=page` and
`GET /api/bots/:id/threads[/unread|/:tid]` page the lists, opt-in and used
by no client yet. The writes and the `bot` frames still carry every thread.
See the section "Changes up to `3597bf62b6`", items 1 to 5.)

An old client that sends no thread id to a bot with two or more threads gets
409 "This bot has more than one thread. Update the ... app on this device"
(`server/routes/pinned-client-thread.ts:9-14`).

### 4.6 Events to the window

- `bot`: the whole bot, or, on a stream opened with `?frames=thread`, only the
  changed thread (`tasksPartial: true`).
- `bot.queued`: the full map of queued messages.
- `thread`: the active leaf of a thread.
- `message`, `message.patch`.

No event exists for "thread created", "thread renamed" or "thread deleted".
The window works them out from `bot` frames. (Changed in v0.1.200: a
stream opened with `?threads=page` gets `thread.deleted` for the threads of
a bot. See the section "Changes up to `3597bf62b6`", item 5.)

### 4.7 Settings

| Setting | Values | Default |
|---|---|---|
| `threads.maxConcurrentPerBot` | 1 to 16 | from memory (section 3.14) |
| `threads.eventLogRetentionDays` | 1 to 3,650, or none | none: keep forever |
| `threads.eventLogMaxBytes` | 256 KiB to 4 GiB | 256 MiB |
| `features.threadTabs` | boolean | off |
| `threadTitles.model` (changed in v0.1.190) | a connected model, or null | null: the model of the thread |
| `threadTitles.followUp` (changed in v0.1.190) | boolean | off: no follow-up titles |
| Show threads (device) | on, off | on, Advanced mode only |

## 5. The UI

### 5.1 The thread tree under a bot (Advanced mode)

- The tree opens under a bot row when the bot has two or more threads, or a
  folder, or a search matches (`src/components/Sidebar.tsx:710`).
- The order from the top: the main thread, the folders, the heading
  "Threads", and the loose threads. Last comes a collapsed group "Opened by
  bots" for idle threads that bots opened.
- Footer: "Show all {count} threads", "Show fewer threads", bulk select.
- A closed folder still shows its pinned threads. An empty folder says "No
  threads yet".
- The "+" on the bot row and on a folder makes a new thread there.

Each row shows:

- the title, bold when unread, dim when closed, archived or snoozed.
- a byline: "closed by X", "Archived", "Snoozed" or "opened by X".
- the time: "just now", "N min ago", "N h ago", "yesterday", "N d ago", else
  the date.
- marks: the pin, the star "Main", "Waiting", a clock for a teammate, a
  spinner for working, "Queued", the unread dot.
- a second line with the latest message, read when the row comes on
  screen. A row still called "New thread" shows that line in place of the
  title (changed in v0.1.190; `src/components/SidebarThreadRow.tsx:318`,
  `:375-377` at `54a74441f`).

More than 10 loose threads: the list shows 10 rows, the open thread and the
pinned threads first, and "Show N more" below (changed in v0.1.190;
`src/components/SidebarThreadRow.tsx:134-164` at `54a74441f`). In the grid
of pinned bots as circles, only one thread list is open across the grid
(changed in v0.1.190; `src/components/PinnedCircleThreads.tsx:341-373`).

The bot row shows dots: amber "Waiting for you…", green working, red "Ran into
a problem", then teammate and queued. Waiting wins over working.

### 5.2 The rows under a bot (Simple mode)

- Simple mode has no tree. It shows a few label rows under the bot.
- Folded: the threads that need attention, at most 3 working, then "+N
  running". After `7090651c8`, pinned threads come first.
- Unfolded: also the threads used in the last 7 days, at most 4, then "N
  more".
- F2 or a double click renames. The ✕ or the Delete key hides the thread
  (archive), with "Thread hidden" and Undo. The main thread, a shared chat or
  a working thread cannot be hidden.

### 5.3 The menu of a thread row

Copy link (`<product>://thread/<threadId>?bot=<botId>`), Rename thread,
memory, share, regenerate title, move to folder, Pin, Set as main thread,
remove link, Archive, Snooze (three presets), Stop snoozing, refresh
permissions, Delete thread. Simple mode keeps rename, memory, pin, set as main,
archive and delete.

Archive, snooze and delete are disabled while the thread works. Delete asks
"Delete thread?" with "“{title}” and its conversation will be deleted. This
cannot be undone." and checks the working state again.

Since v0.1.182 (line numbers at `238f2c67e`): a room thread's row menu has
"Close thread" and "Reopen thread" (`src/components/SidebarThreadRow.tsx:488`).
The bot menu has "Delete closed conversations"
(`src/components/SidebarBotMenu.tsx:331`, `:423`). The composer of a bot's
thread takes `/archive` and `/delete`
(`src/components/use-composer-thread-command.tsx:41-90`). Since v0.1.190 it
also takes `/new` (a blank chat) and `/new <text>` (a new thread with that
first message), only on a thread that has started
(`src/components/use-composer-thread-command.tsx:11-13`, `:59-62`;
`src/lib/composer-commands.ts:53-58` at `54a74441f`).

### 5.4 Other thread views

- **Header tabs** (feature off by default): pinned first, then by order. Own
  threads that are not archived, snoozed or closed, plus pinned ones, plus the
  open one. Now a tab is each thread that is still open, whoever
  opened it (not a routine run or a burst thread), plus the main thread.
  The strip shows also for a bot with one thread or none (changed in
  v0.1.182; `src/components/thread-tabs.ts:25-29`,
  `src/components/HeaderThreadTabs.tsx:22-26` at `238f2c67e`). A pulsing dot for working. ✕ archives with Undo. "+" makes a blank
  chat. Double click or F2 renames.
- **Simple pill**: "Bot · <title> ⌄" opens a list of thread chips.
- **"All threads" picker** (`TaskPicker.tsx`): search, folder headings,
  status lines, pin, rename, move, delete. Delete here has no confirm.
- **Inbox**: a "Pinned threads" section and a "Finished" section (the 10
  newest read, idle threads).
- **`#Title` links**: a title in text becomes a link "Open #{title}". Two
  threads with one title give "Open #{title} on {name}".
- **Notice**: "That thread is no longer here. Showing {name} instead."

New views after `eee23ebbe` (line numbers at `238f2c67e`):

- **Room feed** (changed in v0.1.181 and v0.1.182): a room shows its
  threads as a feed, with the open thread beside it. Runs of closed threads
  with nothing new fold into one row "N closed threads". A short feed starts
  at the top of the pane, and a full feed opens at its foot (changed in
  v0.1.187; `src/components/room-feed/RoomFeedView.tsx:135-148`, `:173`,
  now `:136-149`, `:174` at `54a74441f`).
  The window opens again the last room thread that the viewer saw (changed
  in v0.1.187, `7852a1ef5`; `src/lib/last-room-thread.ts`).
- **Work status on a room thread** (changed in v0.1.185, Team Cloud only):
  a room thread that holds a board item shows one status on its feed row
  and its heading: Up next, working, Needs you, Done or Stopped
  (`src/lib/room-work.ts:6-46`).
- **Thread panel width** (changed in v0.1.187): the thread panel beside the
  chat keeps its own width beside the open Inbox, and a change of the width
  key ends a drag (`src/components/ForkPanel.tsx:19-21`, `:35-39`;
  `src/components/computer-panel-resize.ts:42-46`).
- **Goal bar and "Goals" panel** (changed in v0.1.190, Advanced mode
  only): under the header of a one-to-one chat and of a room. It pins the
  newest goal and lists all goals of the thread. A jump to a goal on
  another version of a one-to-one chat can switch the version
  (`src/components/ThreadGoals.tsx:139-170`;
  `src/components/ChatView.tsx:1047`; `src/components/GroupView.tsx:495`
  at `54a74441f`). See [`goals.md`](goals.md).

### 5.5 The queued state on screen

- The window gets `{queued: true, reason}` from a send and shows a chip above
  the composer: "Queued. Starts when this bot has a free thread slot."
- The sidebar shows "Queued" on the row. A collapsed section shows "Queued ·
  N".
- The window has no queued field on a thread. It derives "queued" from the
  queued messages of the thread (`src/components/SidebarBotActivity.tsx:20`).

### 5.6 Settings

- **Parallel threads**: "Maximum running threads per bot", a list from 1 to
  16, on the bots page in Advanced mode. The help: "Threads waiting for
  approval use a slot. Lowering this limit does not stop running work". The
  window shows 3 until the config arrives. Starter shows 1 and is disabled.
- **Event log clean-up**: "Delete old event logs" and "Limit each event log".
  Each says "Threads stay."

### 5.7 Performance

- Memo with custom equality, a store slice for each bot, and one shared 30 s
  clock. A change to one bot draws one row. Since v0.1.190 the clock is one
  shared clock for each interval that stops while the window is hidden
  (`src/lib/shared-clock.ts:13-40`).
- No virtual list. "Show all" draws every row.

## 6. The tests

| Test file | What it guarantees |
|---|---|
| `server/independent-threads-api.test.ts` | two threads of one bot run at once with separate processes and models. A model change is refused while busy. A queued thread and the last thread can be deleted. The title is cut. The limit changes live |
| `server/thread-capacity-api.test.ts` | the saved limit. 10 real processes after a raise. Overflow is queued, with `sendId` and cancel. Another bot is independent. Routines go into a free slot. The main thread runs while every slot is full. First in, first out between threads. A raise drains at once. A lower limit keeps running work |
| `server/parallel-threads.e2e.test.ts` | three threads at once on each engine, on the desktop and on Clouds. The browser and the computer are waited for in each call. The Starter rules |
| `server/chat-followups-restart.test.ts` | a real crash: pending queued sends run after restart, dispatching rows come back as user lines and never run again |
| `server/host/idle-threads.test.ts` | Stop frees a thread with no turn. It never frees a newer turn |
| `server/config.test.ts:156-175`, `:911-919` | the default from memory, the bounds, Starter, the first save writes the default |
| `server/tasks.test.ts`, `independent-task-store.test.ts` | create, select, titles, delete, the last thread, the migration of old bots, busy is never saved |
| `server/registry-save.test.ts` | a failed save rolls back, and a delete is atomic |
| `server/main-thread.test.ts`, `.e2e.test.ts` | the main-thread rule and that it stays put |
| `server/thread-aware-bots.e2e.test.ts` | the three tools end to end: queue order, the cap of 5, folders, models, `report_back`, close refusals |
| `server/routes/internal-threads.test.ts` | list states, paging, rename rules |
| `server/host/finished-work.test.ts`, `work-thread.test.ts` | the close and archive rules, `besideBusy` |
| `server/thread-snooze.test.ts`, `thread-archive.test.ts`, `archived-unread.test.ts` | the values and the healing on read |
| `server/thread-title*.test.ts`, `thread-model*.test.ts`, `thread-folder-settings.e2e.test.ts` | title, model and working folder |
| `src/components/SidebarThreadRow.test.ts` | the short list, the order, the menus |
| `src/components/SidebarThreadRow.snooze-expiry.test.ts` | the window wakes a snoozed thread without a fetch |
| `src/state/task-write-recovery.test.ts`, `new-chat.test.ts`, `new-task-once.test.ts` | the write lane, the blank chat, one create for a double click |
| `src/components/thread-tabs.test.ts`, `HeaderThreadTabs.dom.test.ts` | tab order, filters, close is archive |

No test covers:

- two `startTurn` calls on one thread at the same time (the code is safe, but
  no test pins it).
- a queued message whose start throws and is dropped.
- a thread that stays busy forever on the window side.
- a restart while a thread opened by `start_thread` is queued.
- the snooze preset times, and "Until 6 PM" after 18:00.
- archiving a busy thread.
- the two writes of `finishHandedThread`.
- a second change of the bot's working folder.
- the folder routes and the bulk delete route.

## 7. Ours compared

What we have now (our code at `95a62ee`):

- `bot-core` has `echo_reply` only (`crates/bot-core/src/lib.rs:3-5`). No
  store, no runtime, no slot.
- `ThreadId` exists (`crates/bot-protocol/src/ids.rs:8-11`), and each `Event`
  has a `thread_id` (`crates/bot-protocol/src/event.rs:9-15`). No thread
  event exists.
- The window has the old shape: the UI type `Bot` holds `messages`
  (`crates/bot-desktop/ui/src/features/bots/types.ts:3-11`). The sidebar lists
  bots. "New thread" and "New folder" have no handler
  (`crates/bot-desktop/ui/src/features/sidebar/Sidebar.tsx:68`, `:71`).
- The only busy is a local flag of the chat pane
  (`crates/bot-desktop/ui/src/features/chat/ChatPane.tsx:20`). The pane is
  keyed by the bot (`crates/bot-desktop/ui/src/app/App.tsx:53`), so a switch away and back clears the flag
  while the first call still runs.

Where each part goes:

| Part | Reference files | Ours: crate and module | Step |
|---|---|---|---|
| Thread record and its storage | `server/store.ts`, `task-record.ts`, `registry-store.ts`, `message-db.ts` | `bot-core`, store: a `threads` table beside `messages` | 8, 11 |
| The slot, busy, the limit, the queued state | `server/index.ts:2179-2215`, `:7406-7663`, `bot-thread-limits.ts`, `admission.ts`, `steer-queue.ts` | `bot-core`, runtime | 7, 8, 11 |
| Stuck-thread release | `server/host/idle-threads.ts`, `turn-watchdog.ts` | `bot-core`, runtime | 11 |
| Main thread | `server/main-thread.ts` | `bot-core`, store (a pure function) | 11 |
| Title | `server/thread-title.ts`, `thread-title-generate.ts` | `bot-core`, with the driver for the generated title | 11 |
| Model and working folder of a thread | `server/thread-model.ts`, `bot-cwd.ts`, `workspace.ts` | `bot-core` store fields, `bot-engine` capability flag | 11 |
| Thread events | none (only `bot` frames) | `bot-protocol`, `event.rs` | 11 |
| Thread commands | `server/routes/tasks.ts` | `bot-desktop` Tauri commands, logic in `bot-core` | 11 |
| The thread list | `src/components/Sidebar.tsx`, `SidebarThreadRow.tsx`, `src/state/store.tsx` | `bot-desktop/ui/src/features/sidebar/` | 11 |
| `list_threads`, `start_thread`, `close_thread` | `server/routes/internal-threads.ts`, `server/index.ts:13846-13910` | `bot-engine` tools over MCP, runtime in `bot-core` | 12 |

| Topic | The reference | Our plan now |
|---|---|---|
| Unit of busy | the thread | D8: "One turn per bot at a time" (`docs/decisions.md:175-176`). P3 (thread is the unit) is open |
| Limit | for each bot, 3 to 16 from memory, a setting | none. D10 says no setting is a constant |
| Queued | messages with a reason, in SQLite | P34 is a gap with no step |
| Restart | every thread loads idle, queue rows stay | no rule for chat threads |
| Selected thread | server state for each bot | P31: `send_message` takes a `ThreadId` |
| Step 11 | | "Tasks: a bot has more than one thread", no plan file, no pull request split (`docs/plan/README.md:345`) |

Where the documents of the reference disagree with its code:

| Document | Says | The code |
|---|---|---|
| `docs/plans/2026-09-09-independent-threads.md:43-44` | three threads, a setting "from one to ten" in "Settings → General" | 3 to 16 from memory, setting 1 to 16, on the bots page in Advanced mode |
| `apps/docs/content/docs/features/bots-and-tasks.mdx:22` | "Up to three direct threads can run per bot" | same as above |
| `independent-threads.md:47` | the queue "is in-memory, not restart-durable" | the queue is in SQLite and survives a restart |
| `independent-threads.md:78-87` | inactivity archive after 24 hours, 1 week or 1 month | not built |
| `docs/design/issue-1635-design.md` | the list sorts by `updatedAt` | it sorts by `lastThreadOrderAt` |
| `reference-features.md:410` (ours) | `list_threads` and `close_thread` are planned | all three tools are built |
| The note of v0.1.180 | standing threads "stay open" | the standing work thread closes on its result |

## 8. Where we can be better

1. **Make the thread the unit of busy, and write it as a decision that
   replaces D8.** The reference plan that D8 cites says "the
   direct-conversation decision below is superseded"
   (`docs/plans/2026-09-02-bot-concurrency.md:6-8`), and the code runs one turn
   for each thread (`server/index.ts:2179-2191`). Reason: a known problem of
   the reference. Its busy moved from the bot to the thread in three releases
   (v0.1.81, v0.1.83, v0.1.86), and we can start at the end.
2. **One slot type in the runtime, keyed by bot and thread.** The reference
   has four sources of busy: the task flag, the claim map, the room
   `busyBotId` and the bot-level slot (`server/store.ts:278-279`,
   `server/index.ts:2179-2181`). Some callers still read `bot.busy`
   (`server/index.ts:3858`, `:4988`, `server/routes/tasks.ts:321`). A Rust enum
   `Idle`, `Starting`, `Running { turn }`, `WaitingOnPerson { turn }`,
   `Settling { turn }`, taken by one `try_claim` that returns `Result<Slot,
   Refusal>`, has one owner. Reason: a wrong state that the compiler refuses.
3. **Never store the slot, and load every thread as idle.** The reference
   keeps busy in the record but resets it at load and never saves it
   (`server/store.ts:526-529`). Keep the slot out of the `threads` table. Reason:
   a known problem of the reference (a stored `Running` would stay busy
   forever after a crash).
4. **Add a `Queued` reason to the thread state, and send it to the window.**
   The window derives "queued" from queued messages
   (`src/components/SidebarBotActivity.tsx:20`). Reason: less code in the
   window, and one rule for the list and the tools (`list_threads` has its own
   rule, `server/routes/internal-threads.ts:47-55`).
5. **Keep "no saved limit" as a real state.** The first save of any `threads`
   setting freezes the default (`server/config.ts:897`), so a later memory
   upgrade never raises it. Reason: a known problem of the reference.
6. **Make the main thread a reserved slot, and say it in the setting.** A send
   to the main thread is never at capacity, but it counts for the others, so
   a bot runs the limit plus one (`server/index.ts:2190`,
   `server/thread-capacity-api.test.ts:229-257`). Reason: the setting text
   then says the real number of engine processes.
7. **One gate for the limit and the processes.** The reference has the slot
   of each bot, then a memory gate inside the engine call on a Cloud
   (`server/engine-memory.ts:525-579`). A thread shows "working" while it waits
   for memory. Decide this with P70. Reason: a known problem of the reference.
8. **Keep a queued message when its start is refused for a short-lived
   reason.** The drain drops it with only an activity row
   (`server/index.ts:7038-7048`). Reason: a known problem of the reference (the
   person's words leave the queue).
9. **Build the opening of `start_thread` from stored data.** The reference puts
   the model's `message` word for word into the new thread
   (`server/index.ts:13895-13896`). Our rule says "Text that opens a delegated
   turn is built from stored data, never from model output" (`AGENTS.md`).
   Store the request as a row first, then build the opening from that row.
   Reason: our own rule.
10. **Create, chip and queue in one transaction.** `createTask`, the chip in
    the source thread and the queue row are separate writes
    (`server/index.ts:13883-13896`, `server/steer-queue.ts:140`). So are close
    (`server/routes/internal-threads.ts:134-141`) and the auto close and archive
    (`server/host/finished-work.ts:41-42`). Reason: our rule "the row and its
    event in one transaction". In v0.1.190 the auto close and archive are at
    `server/host/finished-work.ts:196-197`, after a third write that removes
    the due mark (`:195`) (changed in v0.1.190).
11. **Thread events.** Send `thread.created`, `thread.updated` and
    `thread.deleted`, not whole bot frames. The window guesses a deleted open
    thread from two frames (`src/state/store.tsx:1136-1148`). Reason: less code.
12. **Keep the selected thread in the window only.** The reference saves
    `bot.threadId` on the server (`server/routes/tasks.ts:241-264`), and two
    windows fight over it (`src/state/snapshot-navigation.ts:72`). P31 already
    gives the thread to each send. Reason: less code.
13. **A threads table, not threads inside the bot file.** Each thread change
    rewrites `bots.json`, and the narrowed write has a known crash gap
    (`server/bots-text.ts:4-6`). Reason: less code, and one transaction with
    the messages.
14. **The server stamps archive and snooze times.** The reference keeps the
    value that the window sends (`server/routes/tasks.ts:338-351`). An expired
    snooze stays on disk and nothing is sent at its end
    (`server/index.ts:2846-2853`). Reason: a wrong value cannot come in, and a
    timer event replaces the window's own clock.
15. **A capability flag for "works in a folder".** The reference uses a list of
    driver names (`server/workspace.ts:16-18`). Reason: our rule "never by a
    driver's name".
16. **One length unit for titles.** The route counts UTF-16 units
    (`server/index.ts:13856`), the schema counts code points
    (`server/drivers/agents-schema.ts:58-60`). Use `chars().count()` in one
    place. Reason: less code, and no surprise at 80.
17. **The tool reply gives the limit that was used.** `start_thread` answers
    with the person limit, but admits with the child limit
    (`server/index.ts:13898-13906`). Reason: a known problem of the reference.
18. **One title owner flag.** Regenerate replaces a title that the person typed
    (`server/routes/tasks.ts:423-446`), and `rename_thread` only advises against
    it. Reason: a wrong state that the code refuses. In v0.1.190 the reference
    has this flag, `titleMode` (`server/store.ts:2012`, `:2212-2213` at
    `54a74441f`). Regenerate still replaces a manual title on purpose, and
    then sets `"manual"` (changed in v0.1.190).
19. **Server paging of the thread list.** Every snapshot and every write sends
    all thread records of a bot (`server/index.ts:3450-3453`). Reason: a bot
    with many threads makes every answer large. (v0.1.200 of the reference
    adds opt-in paging, but each page is still cut from the whole bot in
    memory. See the section "Changes up to `3597bf62b6`", items 1 and 3.)
20. **Name the short-list numbers.** The 6 is a literal
    (`src/components/SidebarThreadRow.tsx:165`), and Simple mode has other
    numbers. Reason: less code to keep in step.

**The update to `26a102f16` (v0.1.195)**

21. **The archive of a thread ends its parked questions in the same
    transaction.** The reference ends them from a store listener that
    sweeps every waiting assignment on each room change, and from a sweep
    at boot for the threads archived before v0.1.194
    (`server/host/archived-waits.ts:29-41`; `server/index.ts:9374`). Before
    v0.1.194 an archived thread kept its question for up to 72 hours. We
    can write the archive, the end of each parked question and their events
    in one transaction of the store. Then no sweep is necessary. This is
    P1448 of [`../../plan/threads.md`](../../plan/threads.md).
22. **A bot's `close_thread` does not end a question of the person.** Since
    v0.1.194 the close ends a question that the person did not answer
    (`server/routes/internal-threads.ts:200-201`). We can keep the 409 for a
    bot, and let only the person, the archive or the limit of the wait end
    the question. This is P1449, a judgment call.

### 8.1 The problems of `changelog.md` section 5 in this code

| Problem | What the reference does here | Our answer |
|---|---|---|
| "Busy" and races between bots | busy is per thread (`server/index.ts:2179-2181`). No race in one process: the checks and the take are in one tick (`:7406-7663`). Traces remain: the bot-level slot of rooms (`server/store.ts:278-279`), `bot.busy` in three callers, the window's fallback to `bot.busy` (`src/state/store.tsx:372`, `src/components/thread-tabs.ts:36`). In v0.1.190 a room turn is busy for its room thread, and one bot runs several room threads within its limit. A busy one-to-one thread still holds every room turn of the bot, and a room turn still refuses a one-to-one turn (`server/index.ts:4150-4153`, `:7485-7486`, `server/store.ts:1628-1632` at `54a74441f`) (changed in v0.1.190). In v0.1.200 a room hand-off uses the room gate, but a direct hand-off and a lane still wait for any room turn of the bot (item 10 of the section "Changes up to `3597bf62b6`") | points 1 and 2 |
| One conversation for each bot (reversed) | the selected thread on the server, the bot copies its values (`server/store.ts:2126-2131`), the old-client guard (`server/routes/pinned-client-thread.ts:9-14`), the load makes a thread for a bot with none (`server/store.ts:483-494`) | point 12. We skip the one-conversation stage (D14) |
| "Busy" as a flag of the bot (reversed) | `legacyActivities` and `bot.busy` stay (`server/store.ts:1601-1636`) | point 2 |
| Memory and the number of processes | 3 to 16 from memory, 16 and a memory gate on a Cloud, the limit plus one for the main thread, the default frozen by the first save. In v0.1.198 the transcript cache holds 48 MiB on a box of 2.5 GiB or less, else 256 MiB (`server/thread-cache.ts:16-19` at `68e42e6e61`) (changed in v0.1.198) | points 5, 6 and 7 |
| State lost at a restart | busy loads idle, the queue survives, a running direct turn is dropped with no notice, `requestPending` is never read at start. In v0.1.190 a pending automatic title is only in memory (`server/host/thread-titles.ts:17-23` at `54a74441f`). The due close of a hand-off thread is saved on the thread (`packages/phone-protocol/src/task-provenance.ts:13-15`) (changed in v0.1.190) | point 3, and a restart rule for chat threads in step 8 |
| A turn or a wait that does not end | the v0.1.151 fix frees a thread that nothing holds. A turn parked on a person and the memory gate have no deadline. After v0.1.187 a sweep frees a room thread that a gone turn held (`server/host/room-speaker.ts:27-38` at `fa1a92378`) (changed after v0.1.187). In v0.1.190 a one-shot hand-off thread of failed or stopped work closes (`server/host/finished-work.ts:233-247`). A follow-up title attempt has no time limit, and while it is pending no other title starts (`server/host/thread-titles.ts:63-64` at `54a74441f`) (changed in v0.1.190) | the slot is freed by the same step that writes the turn end (P27, P37) |
| The same work done or delivered two times, or lost | a dispatching queue row never runs again. A queued message whose start throws is dropped | point 8 |
| One slow part blocks the others (after v0.1.198) | each new message found the owner of its thread with a full scan of all lists. Since `6d20303b69` a cache finds it (`server/thread-lookup.ts:63-136`). A miss still scans all lists, and the number of threads has no limit (item 1 of the section "Changes up to `741b0e8684`") | point 13 (a threads table keyed by thread id), and P1671 in the plan |
| The same work done two times, or lost (after v0.1.198) | the folder sweep read a copy of the task that could be old, and deleted from a thread that had woken. Since `de4de383cc` it reads the task again before each delete (`server/start-upkeep.ts:57-67`). A running `rm` does not stop (item 3 of the same section) | point 13, and P1673 in the plan |
| State lost at a restart, or a file written over after a failed read (v0.1.199) | the list of prepared conversations is in memory and in a file that is not durable. A file that does not parse at start leaves the earlier conversations in the lists, and the next add writes over the file (`server/prepared-threads.ts:30`, `:73-82`, item 3 of the section "Changes up to `551b3a887f`") | P1741 in the plan: a state on the thread row |
| The same work done two times, or lost (after v0.1.199) | a send that moves a prepared conversation to another folder can make the new thread with no key, so a retry returns the old thread (`server/routes/tasks.ts:238-245`, item 2 of the same section, inference) | P1741 and P1260 in the plan |
| One slow part blocks the others (after v0.1.199) | the room list ranks every line of every shown thread for the last two replies, with no limit (`server/message-db-thread-summaries.ts:36-41`, `server/routes/channels.ts:222-230`) | P1742 in the plan |
| A turn or a wait that does not end (v0.1.194) | a question parked in an archived hand-off thread kept the thread waiting for up to 72 hours. Since v0.1.194 an archive or a `close_thread` ends it, through a store listener and a boot sweep (`server/host/archived-waits.ts:23-41` at `26a102f16`) | points 21 and 22 |

## 9. Not verified

Checked by the lead against the code: the claims of section 2.3.

Not verified in the update to `3597bf62b6` (v0.1.200 and v0.1.201):

- Item 10: whether the room queue line names nothing for a member that
  the member lock holds while `bot.busy` is false
  (`server/host/room-jobs.ts:30`, `server/index.ts:4156`). This is an
  inference. No test was read for it.
- Item 11: the full rules of confinement. They belong to the pages of the
  webhooks and the Bot API.

- The UI part of `6fb542700d` and any client of the paged lists. The UI
  was not read, and the reference says no client uses the lists yet.
- The cost of one page on a bot with many threads. The number (about
  14 ms for 10,000 threads) is from the design document of the reference,
  not measured here.
- That a bad thread id in `bots.json` can reach the four unlink paths of
  `Store.deleteThreadRecord` (`server/store.ts:849-862`). This is an
  inference from the code.

Not verified in the update to `551b3a887f` (v0.1.199 and after):

- What the desktop does with a prepared conversation, and when it asks for
  one. The UI (`src/`) was not read. The engine start of `bfefcb28e6` was
  not read.
- That a retry of a send, after a folder change, returns the old
  conversation in the old folder (`server/routes/tasks.ts:241-245`). This
  is an inference. No test covers it.
- That a prepared conversation that was busy at `retire` stays for good as
  a blank conversation in the lists (`server/prepared-threads.ts:35-36`).
  This is an inference.
- The cost of the room summary with `latest` in a room with many threads
  (`server/message-db-thread-summaries.ts:36-41`). Not measured.
- Which release first writes a flip marker. At `551b3a887f` no code
  writes one (`server/registry-rows.ts:589`).
- Whether `<data>/..x` can be made a project folder through a real route
  (`server/bot-cwd.ts:51`). From reading only.

Not verified in the update to `741b0e8684` (after v0.1.198):

- That a second owner of one thread id is missed by the owner index. The
  code allows it (`server/thread-lookup.ts:87-95`). No test covers it.
- That a failed append after `roomPostThread` leaves an empty current
  thread in the room (`server/index.ts:13786`, `:13839` at `551b3a887f`).
- The real cost of `current()` in the retention sweep
  (`server/start-upkeep.ts:57`). It was not measured.
- The commit `5fba4afc6a` (the archive of a standing work thread). It was
  not read in depth. (Read in the update to `551b3a887f`, item 6 of that
  section. The rules come from the code. No test of them was read.)

Not verified in the update to `26a102f16` (v0.1.195):

- What happens to the question card and to the inbox line of the person
  when an archive ends the question. `releaseParked` cancels the
  assignment (`server/runtime-coordinator.ts:444-447`). No code that
  closes the card was traced.
- That the inbox answer that posts in a room thread starts no bot turn.
  The code calls only `store.appendMessage` (`server/host/person-inbox.ts:396`).
  No listener that starts a turn was found, but not all were read.
- The cost of the sweep of each room change with many waiting
  assignments. No test measures it.

Not verified:

- That thread ids are unique across bots. The claims, the watchdog and the
  memory gate key by thread id only.
- That every driver always sends `turn.completed`. If one does not, the memory
  gate keeps the place of its thread.
- The middle of `beginTurn` (`server/index.ts:7700-8300`) beyond the grep
  hits. The computer setup may have other exit paths.
- The exact call path from `PATCH /api/config` to the drain. The test shows
  that a raise starts queued work at once.
- Whether a direct turn cut by a restart gets a notice from code outside the
  ranges that were read.
- Whether a corrupt `bots.json` is overwritten by the seed at the first start.
- Whether a title call that times out is ever killed. Its slot stays taken
  until the engine call ends.
- Whether `follow-model` can clear the model of a thread that becomes busy
  right after the check.
- Whether the server stops a double create from two windows. The guard
  `createNewTaskOnce` is in one window only. (Changed in v0.1.193.) The
  server now finds a repeated create when the client sends a `sendId`
  (`server/routes/tasks.ts:212-218` at `eb9059671`). Whether the window
  sends one is not verified.
- Where `nextOpenThread` is called in the window.
- The tests of idle reclaim, the orphan sweep and the inbox "Finished" section.
- The strings behind `server.queued.capacityStarter` and
  `server.queued.groupTurn`.
- About 20 sidebar test files were read by test names only.
- The UI race of our chat pane was found by reading. It was not run.

Not verified in the update to `238f2c67e`:

- The reader read about 20 commits of `eee23ebbe..e1cc6a290` from their
  full diff. It read the commits of the thread tabs, the unread marks, the
  sidebar and the room feed from their stat and their changed lines, and
  about 45 more from the subject and the stat only. One of those can still
  change a small fact of this file that its subject does not show.
- `3074da592` (an engine starts when a conversation opens) and
  `05384419c`, `07e6de9c6` (Team Board items on room threads) were read from
  the diff only, not from the files at `238f2c67e`.
- The line numbers of `server/index.ts` in the older sections were checked
  only for nine places. The other places were not checked.
- The pending close of a bot in a room thread is kept only in memory
  (`server/room-thread-close.ts:10`). What happens to it at a restart during
  the turn was not tested. A reading of the code says that it is lost.
- That a bot's move of its one-shot hand-off thread into a folder keeps the
  thread open after its result. This is a reading of
  `server/host/finished-work.ts:17`. No test checks it. In v0.1.190 a test
  checks the rule for a thread that was pinned or filed in a folder
  (`server/host/finished-work.test.ts:31` at `54a74441f`).

Not verified in the update to `54a74441f`:

- A follow-up title attempt with no end of its turn. The code says that it
  stays until a delete or a Regenerate (`server/host/thread-titles.ts:63-64`).
  No test covers it.
- The server part of `e09ce784a` was read only through the files at
  `54a74441f`, not through its diff.
- Whether the background slot of a title call is freed when the 30 s pass
  during the wait for a slot. The call passes the abort signal to the slot
  queue (`server/thread-title-generate.ts:33`). `server/job-slots.ts` was
  not read.
- The `stopTree` order of the runtime was read in the changed ranges only
  (`server/runtime/runtime.ts:709-735`, `:787-804`).
- What `problem` holds in `handedClose.ended(child, parent, problem)`
  (`server/index.ts:3938`).
- That a `bot` change event comes on each read and activity change of a
  thread, so that a due thread closes as soon as nothing holds it.
- The CLI code of `threads archive` and `threads unarchive`. Only the
  document and the argument table were read.

Not verified in the update to `eb9059671`:

- Whether the window sends a `sendId` when it creates a thread. This
  update read only the server.
- Whether `store.tasks(bot.id)` is the right set for the key search on a
  team server, where some threads of a bot belong to other people. The
  route checks only `cloudThreadRefusal` for the thread that it finds
  (`server/routes/tasks.ts:215-216`).
- The test `server/host/handed-thread-title.test.ts` at `eb9059671` was
  not read. Only the commit message names it.

Not verified in the update to `68e42e6e61` (section "Changes up to
`68e42e6e61` (v0.1.198): the transcript cache and the room usage"):

- That the cache uses about twice its counted bytes in V8. This is from
  the comment (`server/thread-cache.ts:13-14`). It was not measured.
- The tests `server/thread-cache.test.ts` and
  `server/group-thread-usage.test.ts` at `68e42e6e61` were not read. The
  facts come from the code.
- The time that a whole read of the ledger took before this change. The
  commit text gives no number.
- A month file that is written again in place with the same inode, a size
  that is not smaller, and the same 64 bytes before the saved point gives
  wrong totals. This is a reading of `server/group-thread-usage.ts:88-95`.
  The ledger only appends (`:59`), so the case was not looked for.
- Whether a workspace backup copies `room-usage.json`. Not searched.
  ([`workspace-backup.md`](workspace-backup.md) answers it: a backup
  carries the file.)

Not verified in the update of batch 23:

- How often two bots hold one thread id in real data. The comment at
  `server/thread-bot-index.ts:25-26` says that it takes a hand edit.
- The masks of a room thread with no speaker. With no bot, every held
  value is masked (`shared/redact.ts:149-157`). The tests were not read.
