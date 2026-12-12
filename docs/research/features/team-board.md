# The Team Board: board items on room threads, a dispatcher and three bot tools

This file is for the feature row "The Team Board" of
[`../reference-features.md`](../reference-features.md) (line 544, in "Rows
added on 2026-11-26"). The row cites `team-board.md` and
`verification/team-board.md`. Its "Part" column says 15 and 18. These are
part numbers of [`../README.md`](../README.md) (work between bots, and
automations), not plan steps. The board has no step of
[`../../plan/README.md`](../../plan/README.md) yet. Its neighbours are step
13 (the assignment runtime) and step 14 (several bots). A port goes to
`bot-core` (store, dispatcher) and `bot-engine` (the three tools).

- **Reference commit:** six commits.
  - `26a102f16` (2026-12-04, the tag v0.1.195): the section "Changes up to
    `26a102f16` (v0.1.195)" and each statement marked "(changed in
    v0.1.194)". Updated on 2026-12-05 to commit `26a102f16`, the tag
    v0.1.195. That update covers only the range `eb9059671..26a102f16`.
  - `eb9059671` (2026-12-03, the tag v0.1.193): the section "Changes up to
    `eb9059671` (v0.1.193)" and each statement marked "(changed in
    v0.1.193)".
  - `54a74441f` (2026-12-01, the tag v0.1.190): the section "Changes up to
    `54a74441f` (v0.1.190)" and each statement marked "(changed in
    v0.1.190)".
  - `fa1a92378` (2026-11-30, upstream main, after v0.1.187): the section
    "Changes up to `fa1a92378` (after v0.1.187)" and each statement marked
    "(changed after v0.1.187)".
  - `238f2c67e` (2026-11-29, the version commit of v0.1.187, and later the same
    day its tag (changed after v0.1.187)): the section "Changes up to `238f2c67e` (v0.1.187)" and each
    statement marked "(changed in v0.1.187)". The main change, `c01144826`
    (2026-11-27), is in the release v0.1.186 (tag `70eb44c1a`). The update to
    v0.1.186 did not cover this file, so this update reads from `140172d88`.
  - `140172d88` (2026-11-26, version 0.1.182): all the other parts. Each
    other line number is at that commit. The board came in two commits:
    `05384419c` (2026-11-24) and `07e6de9c6` (2026-11-25). Both are in the
    tags v0.1.181 and v0.1.182. Neither release note has a line about the
    board.
  - Batch 23 (2026-12-07) read no new range. It applied the notes of
    batches 20, 21 and 22 for this file, each checked at `68e42e6e61` (the
    tag v0.1.198). It is the section "Changes up to `68e42e6e61`
    (v0.1.198), batch 23". A line that it corrected in an older section
    has the mark "(corrected in batch 23)".
  - `741b0e8684` (2026-12-07, upstream `main` after the tag v0.1.198):
    batch 24 read `68e42e6e61..741b0e8684`. It is the section "Changes up
    to `741b0e8684` (after v0.1.198)". A line that it corrected in an
    older section has the mark "(changed after v0.1.198)".
  - `551b3a887f` (2026-12-08, upstream `main` after the tag v0.1.199):
    batch 25 read `741b0e8684..551b3a887f`. It is the section "Changes up
    to `551b3a887f` (v0.1.199 and after)". The board files did not
    change. A line that it corrected in an older section has a pointer to
    that section.
  - `3597bf62b6` (2026-12-10, the release v0.1.201): batch 26 read
    `551b3a887f..3597bf62b6`, which contains the release v0.1.200. It is
    the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)". The
    board files did not change. A line that it corrected in an older
    section has a pointer to that section.
- **Method:** six readers read six groups of files completely or in recorded
  ranges. Two verifiers tried to refute the key claims against the code. The
  server verifier confirmed 43 of 46 claims. The tools and UI verifier
  confirmed 29 claims, found 2 partly wrong and 1 mixed. The lead read the key
  code again (section 2.7). Where a reader and a verifier disagreed, this
  file uses the code. For v0.1.187, three readers read the commits from
  `140172d88` to `238f2c67e` (section 2.8), and the lead checked the key
  claims against the code (section 2.8).
- **Scope:** the item, its store and its states, and the person routes. The
  bot tools and their routes, the dispatcher, the lease and the tries.
  `later`, questions to a person, the restart and the Team Cloud gate. The
  tool list, the UI, the tests and the history. The switch of the board was
  removed in `c01144826` (section 3.1). Rooms, room turns, the runtime,
  unattended work and the tool bridge are in other files. This file cites
  them and says how the board uses each one.
- **Names:** "the reference project" is the other project. Paths are
  relative to its root. Quoted strings keep their text.

## 1. In short

The **Team Board** is a work layer over the rooms of a Team Cloud. A person
or a bot puts work on the board. The server then gives each piece of work to
a free bot of the room, and starts that bot's turn by itself. Nobody needs
to send a message. The board works on each Team Cloud, with no switch, and
nowhere else (changed in v0.1.187). People do not see the word "board": a
bot splits work into room threads when a person asks, and each work thread
shows one status (section "Changes up to `238f2c67e`").

The special terms of this file:

- **Team Cloud:** a server that is the home of a team of people
  (`CLOUD_TEAM`, `server/index.ts:688`). Our plan has no Team Cloud
  (decision D10).
- **Room:** a group chat of people and bots (`GroupRecord`). A **room
  thread** is one conversation of a room. See
  [`bot-coordination.md`](bot-coordination.md) section 1.
- **Board item:** one piece of work. Each item is one room thread, and its id
  is the thread id (`packages/phone-protocol/src/board.ts:38-63`). A thread
  has at most one item.
- **State:** one of `waiting`, `ready`, `working`, `needs_person`, `done`,
  `failed`, `cancelled` (`board.ts:6`). The first four are **open**. The last
  three are **settled** (`board.ts:8-9`).
- **Needs:** the items that must be `done` before this item can start. Up to
  10 items of the same room, with no loop (`server/board/state.ts:89-101`).
- **Labels:** up to 12 tags, key and value (`state.ts:50-64`). The dispatcher
  does not read them.
- **`forBotId`:** only this bot of the room may take the item.
- **Holder:** the bot that took the item, and the time when it took it
  (`board.ts:11-15`). An item has a holder while it is `working` or
  `needs_person`.
- **Dispatcher:** the server part that gives each `ready` item to a free bot
  (`server/board/dispatcher.ts`).
- **Brief:** the text that opens the bot's turn on an item. The server writes
  it in the thread from a template (`server/board/wiring.ts:67-76`).
- **Lease:** the claim of a bot on an item. In the reference project, "the
  'lease' is the turn itself" (`dispatcher.ts:4`). The item stays the bot's
  while its thread has a turn. There is no expiry time.
- **Try:** one time that a bot took the item. `attempts` counts them
  (`state.ts:144`). The third turn that ends without a result fails the item.
- **Later:** the bot sets the item aside for 1 to 1,440 minutes with a note.
  The same bot gets the item again at that time. An item can be set aside at
  most 20 times (`board.ts:65-84`).
- **Unattended work:** a turn that no person started. The board starts its
  turns with `trigger: { kind: "bot" }` (`server/index.ts:11371`).

The main facts:

1. The board is one JSON file, `board.json`, for all rooms. The server reads
   it one time and keeps it in memory. Each change writes the whole file
   again (`server/board/host.ts:62-70`).
2. A file that the server cannot read gives an empty board. The next change
   then writes over the old file. A test asserts this
   (`server/board/store.ts:37-49`, `server/board/host.test.ts:178-185`).
3. A pass of the dispatcher runs on each board change, each bot change and
   each runtime node change. While work waits, it runs again each 15 s
   (`dispatcher.ts:20`, `:63`, `wiring.ts:104`, `server/index.ts:3873-3874`).
4. A bot is free when it is idle everywhere and holds no other item that it
   works on (`server/index.ts:11371`, `dispatcher.ts:140`). The oldest
   `ready` item goes to the first free bot in room order.
5. The server starts the turn as a room turn in the item's thread, with
   `@Bot` and a brief (`server/index.ts:11371`, `:10576-10822`). The brief
   includes text that a model wrote.
6. The dispatcher gets no result from the turn. Only the bot's own
   `board_update` settles the item. When the thread is idle 20 s or more after
   the take, the item goes back to `ready`. At the third try it is `failed`
   (`dispatcher.ts:80-83`, `:106-112`).
7. Nothing starts in the first 2 minutes after the board is built. Then a
   `working` item on an idle thread is taken again, and the try counts
   (`dispatcher.ts:12`, `:52`, `:159`).
8. A spend or usage cap on one bot stops the dispatch of every room
   (`dispatcher.ts:85-92`, `:141`).
9. There is no board page. A person sees an item only as its room thread,
   as "waiting on you", or as an inbox entry (`docs/team-board.md:11-13`).
   At `238f2c67e` there is still no board page, but each work thread also
   shows one status on its row of the room feed and under its title
   (`src/lib/room-work.ts:24-47`) (changed in v0.1.187).
10. The three tools add 2,055 bytes to each turn of an engine that lists all
    tools. At `238f2c67e` they add 1,992 bytes, on each turn of a Team Cloud
    (`server/drivers/agents-catalog-goldens/profiles.json:1908-1909`)
    (changed in v0.1.187). At `fa1a92378` they add 2,040 bytes, because
    `board_update` has the move `resume` (`profiles.json:1908-1909`)
    (changed after v0.1.187). They are core tools: a person cannot turn them
    off for one bot (`server/drivers/agents-tool-groups.ts:35`).

What this file adds to earlier research:

- The Team Board was not in any research file. The batch 6 files
  ([`assignment-runtime.md`](assignment-runtime.md),
  [`bot-coordination.md`](bot-coordination.md), [`threads.md`](threads.md),
  [`agent-tools.md`](agent-tools.md), [`automations.md`](automations.md)) are
  at `eee23ebbe`. That commit is older than the board.
- Two statements in done files are about a different thing:
  `team-structure.md:764-765` ("No board in `src/components/TeamMapPage.tsx`")
  and `bot-coordination.md:1159-1160` ("The task board of 2026-08-31 was
  planned and never built"). Both are about the delegation plan of
  2026-08-31. They stay true for that plan. The Team Board is a later,
  separate design (section 3.18).
- [`recovery-and-pausing.md`](recovery-and-pausing.md) line 963 says "The team
  board does not count it as free (`:11371`)". This file explains that check
  (section 3.7).
- The part numbers "15, 18" of `reference-features.md:544` are not steps.
  There is no step 18 in our plan.

## Changes up to `238f2c67e` (v0.1.187)

From `140172d88` to `238f2c67e`, the commits of the table change this
feature. Each line number in this section is at `238f2c67e`. "Tag" says if
the commit is in the release v0.1.186 (`git merge-base --is-ancestor <commit>
70eb44c1a`). The main commit is `c01144826` (2026-11-27, #7719): "Team
rooms: bots split work into threads when asked, and each work thread shows
one status". The release note of v0.1.186 has no line about it
(`announcements/releases.json` at `238f2c67e`), and neither has its row in
section 8 of [`../changelog.md`](../changelog.md).

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The switch `features.teamBoard` is gone. The board is on for each Team Cloud and off everywhere else. An old `config.json` with the key loads, and the key is dropped | `c01144826` | in | `server/board/wiring.ts:21-22`, `:49`; `server/index.ts:11374`; `server/config.ts:199-200`; tests `server/config.test.ts:60-63`, `server/cloud-team-board.e2e.test.ts:93-104` | 1, 3.1, 3.16, 7, 8 (point 15) |
| Each bot of a Team Cloud whose engine has the agents integration gets the three tools, in rooms and in one-to-one chats. `GET /api/config` has no `teamBoard` key | `c01144826` | in | `server/index.ts:1804`, `:11616`; `server/agents-turn.ts:48`; `server/drivers/agents-catalog.ts:885`; test `server/cloud-team-board-dispatch.e2e.test.ts:84-91` | 3.1, 3.17 |
| Each room turn of a Team Cloud (not a one-bot room) gets a new line, `ROOM_SPLIT_PROMPT`: split work with `board_add` only when a person asks, and show the work with `board_list` and `show_html` only when asked | `c01144826` | in | `server/system-prompt.ts:313-316`; `server/index.ts:9952`; tests `server/cloud-team-board-dispatch.e2e.test.ts:93-103`, `server/room-bot-close.e2e.test.ts:44` | 1, 3.5, 3.17 |
| `board_add` from a thread that is already an item gets 409 | `c01144826` | in | `server/routes/board-tools.ts:108-109`; test `server/cloud-team-board-dispatch.e2e.test.ts:226-230` | 3.5, 6 |
| The three tool descriptions are shorter. The schemas do not change. The tools add 1,992 bytes (was 2,055). A new test keeps the fullest Team Cloud list, with the board tools, under the list budget of Gemini | `c01144826` | in | `server/drivers/agents-board-tools.ts:20`, `:49`, `:61`; `server/drivers/agents-catalog-goldens/profiles.json:1908-1909`, `:1983-1984`; test `server/drivers/agents-catalog-wire.test.ts:299-306` | 1 (point 10), 3.17, 8 (point 14), 8.1 |
| An `ask` keeps the name of the asked person on the item (`question.name`). `GET /api/board` also returns `you`, the person key of the caller | `c01144826` | in | `packages/phone-protocol/src/board.ts:22-23`, `:120-121`; `server/board/state.ts:155`; `server/board/store.ts:22`; `server/routes/board.ts:75`; `server/routes/board-tools.ts:205`; `server/host/team-messages.ts:215`, `:226`; tests `server/cloud-team-board.e2e.test.ts:95-97`, `server/cloud-team-board-dispatch.e2e.test.ts:143` | 3.11, 3.13, 4.1, 4.6 |
| Each work thread shows one status on its row of the room feed and under its title: "Up next", "{name} working", "Needs you", "Needs {name}", "Done" or "Stopped". The client reads `GET /api/board?groupId=` and follows `board.item` frames, only on a Team Cloud | `c01144826` | in | `src/lib/room-work.ts:24-47`; `src/components/room-feed/use-room-work.ts:20-39`; `src/components/room-feed/RoomFeedRow.tsx:127-129`, `:155-157`; `src/components/room-feed/ThreadPanelHeading.tsx:76-84`; `src/components/ForkPanel.tsx:56`; `src/locales/en.json:12239-12246`; test `src/lib/room-work.test.ts:13-37` | 1 (point 9), 5 |
| The "waiting" mark of a feed row is hidden when the item waits on another person. The sidebar list of room threads does not change | `c01144826` | in | `src/components/room-feed/RoomFeedView.tsx:47-48`; `server/board/wiring.ts:89-95`; `src/components/SidebarGroupThreadList.tsx:26` | 3.11, 5 |
| An empty room feed on a Team Cloud says "Ask a bot to split big work into threads." | `c01144826` | in | `src/components/room-feed/RoomFeedView.tsx:90`, `:188`; `src/locales/en.json:12238` | 5 |
| The client has no switch: no Board row in Settings → Features, no `useFeature("teamBoard")`, no `teamBoardEnabled`, and no strings for them | `c01144826` | in | `src/lib/use-feature.ts:6`; `src/components/settings/pages/FeaturesPage.tsx:49-51`; `src/lib/feature-flags.ts:4`, `:118-120`; `src/state/config-status.ts:172`; test `src/components/settings/SettingsWindow.test.ts:320-323` | 3.1, 5, 6 |
| The names that people see: the sender of the brief is "Handoff", not "Board". The brief says "This piece of work is yours". A tool route off a Team Cloud says "Work items exist only on a Team Cloud." | `c01144826` | in | `src/locales/en.json:454-457`; `server/routes/board-tools.ts:237`; `docs/team-board.md:10`, `:13` | 3.1, 3.8, 4.7, 5 |
| The launcher writes no switch. The two documents of the reference describe the board with no switch | `c01144826` | in | `scripts/launch-team-board.ts:31-33`; `docs/team-board.md:7-8`, `:33-40`; `docs/verification/team-board.md:14-15`, `:52-53` | 6 |
| A board turn hands no skill shares to the bots that it names, because its trigger is a bot | `b0399509e` | in | `server/agents-turn.ts:117-121`; `server/index.ts:9599`, `:10738` | 3.8 |
| A new core tool, `chat_folders`, adds one tool to the team profiles, so the counts of the cost table go up by one | `b01e838f0` | after v0.1.186 | `server/drivers/agents-catalog-goldens/profiles.json:1195-1196`, `:1908-1909` | 3.17 |

The readers checked these commits and found no change to this feature:
`7101f691a` (a keyboard shortcut for Start fresh in the chat of one bot,
`src/locales/en.json:9389`), `7852a1ef5` (the thread panel remembers the
last room thread), `d04ff348b` (the width of the thread panel), `89e5a1426`
(a short feed starts at the top) and `01142da97` (the team map hides the
bots of a place). The merge `585b7850d` brings only `c01144826` for the
files of the board. Many other commits change the cited files for other
features. For this feature, they only move lines. The reports of section
2.8 list them.

**The gate.** At `140172d88` the board was on when `deps.team &&
deps.enabled()`, and `enabled` read `cfg.features?.teamBoard === true`. At
`238f2c67e`, `TeamBoardDeps` has `team` ("A Team Cloud: the board exists
only there.") and no `enabled` (`server/board/wiring.ts:21-22`). `on` is
`() => deps.team` (`:49`), and the server gives `team: Boolean(CLOUD_TEAM)`
(`server/index.ts:11374`). The tool list has `board: Boolean(CLOUD_TEAM)`
(`server/index.ts:1804`). So on a Team Cloud no setting and no tool group
turns the board off. The tools are still core tools
(`server/drivers/agents-tool-groups.ts:35`). Two comments of the reference
still name the switch (`server/drivers/agents-catalog-profile.ts:27`,
`server/request-auth.ts:528-529`).

**The split line.** It is a line of the system prompt, not a new tool
(`server/system-prompt.ts:315-316`):

> "When a person here asks you to split up or share out work, or hands you a
> goal with clearly separate parts, put the parts on board_add: each gets its
> own thread and a free bot of the room takes it. Otherwise just answer.
> Never split a small request or a piece you were handed. When someone asks
> to see the work or where it stands, call board_list and show it here with
> show_html as one compact page grouped as Up next, <Bot> working, Needs
> <name>, Done and Stopped; asked again, replace that page by its app_id.
> Never show it unasked."

1. The room member turn adds it when `integrations.agents &&
   !readyGroup.dm && CLOUD_TEAM` (`server/index.ts:9952`).
2. A one-to-one chat lists the board tools but does not get the line (test
   `server/cloud-team-board-dispatch.e2e.test.ts:91-94`).
3. A board turn is a room member turn, so it also gets the line, with
   "Never split ... a piece you were handed".
4. No code checks that a person asked for the split. Only the prompt says
   it.
5. The same room turn also gets one of two older texts about work between
   bots (`server/index.ts:9950-9951`). One tells the bot to give work to a
   named teammate with `coordinate_bots`. The other, `THREADS_PROMPT`, names
   `burst`, which rooms refuse (`server/system-prompt.ts:309-310`,
   `server/drivers/agents-catalog.ts:846`). Thus a room turn on a Team Cloud
   has two ways to give out work, and no text says which one to use.
6. The line names `show_html`, but it does not check if the person turned
   off the Pages group of the bot (`server/drivers/agents-tool-groups.ts:15`).

**The refusal inside an item.** `add()` starts with `if
(deps.board.get(threadId)) return { status: 409, text: "This thread is
already one piece of work: do it and finish with board_update instead of
splitting it." }` (`server/routes/board-tools.ts:108-109`). The comment
says: "a bot handed one cannot turn it into more billed turns".

- `threadId` comes from the capability of the turn, not from the body
  (`server/routes/board-tools.ts:240`).
- The check finds an item in each state, also a settled one. It runs before
  the room check.
- It checks the thread, not the chain of work. A turn of the same bot in a
  thread that is not an item can still add items.

**The new tool descriptions** (`server/drivers/agents-board-tools.ts`):

| Tool | Description at `238f2c67e` |
|---|---|
| `board_add` | "Split work into items, each on a new room thread; free bots of the room take the ready ones." (`:20`) |
| `board_list` | "Your rooms' work items: state, holder, needs." (`:49`) |
| `board_update` | "Settle the item you hold (default: this thread's): done or failed (text = result), ask a person (text = question), later (minutes; text = note) or release." (`:61`) |

The commit message says that the descriptions were cut "so a Team Cloud's
real fullest tool list, board tools included, fits Gemini's list budget".
The test checks that `fitToolListForBudget` keeps each name of the fullest
list (`server/drivers/agents-catalog-wire.test.ts:299-306`).

**One status for each work thread.** `workStatus(item, viewer, botName)`
(`src/lib/room-work.ts:24-47`) reads only the state, `holder.botId`,
`question.person` and `question.name` of the item:

| State of the item | Status (`src/locales/en.json`) |
|---|---|
| `waiting`, `ready` | "Up next" (`:12239`) |
| `working` | "{name} working" (`:12241`), or "In progress" when the bot is not known (`:12240`) |
| `needs_person`, asked person is the viewer or nobody | "Needs you" (`:12242`) |
| `needs_person`, another person | "Needs {name}" (`:12243`), or "Needs an answer" with no name (`:12244`) |
| `done` | "Done" (`:12245`) |
| `failed` | "Stopped" (`:12246`) |
| `cancelled` | no status |

1. The feed row shows the status where "Closed" would be. It shows no
   status on an archived row, and no `working` status while the thread has
   a live turn (`src/components/room-feed/RoomFeedRow.tsx:127-128`,
   `:155-157`). The status is also in the label for a screen reader
   (`:129`).
2. The heading of an open room thread shows "{room} · {status}" or "Closed
   by ... · {status}" (`src/components/room-feed/ThreadPanelHeading.tsx:76-84`).
   A one-bot room has no status (`src/components/ForkPanel.tsx:56`).
3. The feed and the thread panel each load the list and each follow the
   frames (`src/components/room-feed/RoomFeedView.tsx:89`,
   `src/components/ForkPanel.tsx:56`). A load error is dropped with no sign
   (`src/components/room-feed/use-room-work.ts:27`). A load answer replaces
   the whole map (`:26`), so an answer older than a frame can hide that
   frame.
4. `waiting` and `ready` show the same "Up next". An item whose need failed,
   or whose `forBotId` bot left the room, also shows "Up next" for ever.
5. The reference document says: "People never see the word \"board\"" and
   "There is no Board page and nothing to fill in" (`docs/team-board.md:10`,
   `:13`). An end-to-end test checks that the feed has no "Board"
   (`scripts/testing/work-status-ui.e2e.test.ts:191`).

**What did not change.** The moves of the state machine, the limits, the
store (a failed read still gives an empty board, `server/board/store.ts:37-49`),
the host, the dispatcher (only a comment), the due timer, the lease, the
tries, `later`, the free-bot check, and the person routes except `you`.
The verification page of the reference still says "whose line from Board"
in step 6 (`docs/verification/team-board.md:67`).

**Lines that moved.** The other sections cite lines at `140172d88`. The
most cited ones are at these lines at `238f2c67e`, with the same code:
`server/index.ts:11371` → `:11374`, `:1802` → `:1804`, `:11619` →
`:11616`, `:9468` → `:9473`, `:10695-10712` → `:10698-10715`.
`server/board/wiring.ts` moves by −2 after line 24 (`:51` → `:49`,
`:154-159` → `:152-157`). `server/routes/board-tools.ts` moves by +2 from
line 108. `packages/phone-protocol/src/board.ts` has two new fields
(`:38-63` → `:40-65`, `:65-84` → `:67-86`, `:126-131` → `:130-135`). The `server.board.*` lines of `src/locales/en.json`
move by +8 (`:446-452` → `:454-460`). `server/board/state.ts`,
`store.ts`, `dispatcher.ts`, `host.ts` and `server/routes/board.ts` keep
their line numbers.

## Changes up to `fa1a92378` (after v0.1.187)

Each line number in this section is at `fa1a92378` (2026-11-30, upstream
main). This file was read before at `238f2c67e` (the tag v0.1.187). The
next version, v0.1.188, has no tag and no release. So the Tag column says
"after v0.1.187" for each row.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The bot that holds an item can withdraw its own question. From `needs_person`, the holder may `resume` (back to `working`, and it keeps the item) or `release` (back to `ready`). Before, only the dispatcher could resume, and only a person or the dispatcher could release. Another bot still gets 409 `board_bad_move` | `8b5e98b60` | after v0.1.187 | `server/board/state.ts:126-127`, `:170-177`; tests `server/board/state.test.ts:39-40`, `:97-109` | 1, 3.3, 3.11 |
| `board_update` takes the move `resume`. Its answer is "Your question is withdrawn and the item is yours again. Carry on and settle it." The two 400 texts list `resume` | `8b5e98b60` | after v0.1.187 | `server/routes/board-tools.ts:198`, `:223`, `:226`, `:231`; header comment `:6`, `:8` | 3.12 |
| The description of `board_update` adds "resume a question you no longer need", and the `move` enum has six values. Each of the two board profiles grows by 48 bytes: 39 bytes of description and 9 bytes for `,"resume"`. The board part of a list is now 2,040 bytes (was 1,992) | `8b5e98b60`; goldens `49e2e90b2`, `75743e657` | after v0.1.187 | `server/drivers/agents-board-tools.ts:61`, `:67`; `server/drivers/agents-catalog-goldens/profiles.json:1908-1909`, `:1983-1984` | 1 (point 10), 3.17, 8 (point 14), 8.1 |
| The reference document names the two new moves of the holder | `8b5e98b60` | after v0.1.187 | `docs/team-board.md:71-72`, `:74-75`, `:125-127` | 3.3, 3.12 |

The commit `e8925985e` (a Chief's change to a bot that fewer people see)
changes no fact of this file. It is in
[`team-structure.md`](team-structure.md) and
[`agent-tools.md`](agent-tools.md). The two goldens commits `49e2e90b2` and
`75743e657` only follow `8b5e98b60` (see "The goldens" below).

**Withdraw a question.** The commit message has only its title. The flow:

1. The holder calls `board_update` with `move: "resume"` or
   `move: "release"`. The item is `item` from the body, or the item of the
   thread of the turn (`server/routes/board-tools.ts:191`). The item must be
   in a room of the bot, else 404 (`:192-195`).
2. The state machine checks the move (`server/board/state.ts:126-127`):
   - `resume` needs `needs_person`, and the dispatcher or the holder.
   - `release` from `needs_person` needs a person, the dispatcher or the
     holder.
   - The holder check uses only the bot id (`state.ts:111`).
3. `resume` removes the question and the `later`. It keeps the holder and
   sets `holder.since` to now (`state.ts:170-173`). `release` removes the
   holder, the question and the `later` (`:174-177`). Neither move changes
   `attempts`.
4. Each board change runs `showWaiting`, so the thread loses its mark
   "waiting on you" (`server/board/wiring.ts:90-97`).

Edge cases:

- **The question stays in the inbox.** The ask put the question in the
  inbox of the person (`server/host/team-messages.ts:224`). The board code
  does not change the inbox: in `server/board/` and
  `server/routes/board-tools.ts` the word "inbox" is only in comments. An
  answer from the inbox lands in the thread as a relay line and starts no
  turn (`server/board/wiring.ts:103`). The board moves the item from that
  line only while the item is `needs_person` (`:107-108`). So an answer
  that comes after a withdrawal reaches the thread, but no turn and no move
  follow. Whether the inbox closes the entry in another way is not
  verified.
- **A withdrawal from another thread.** The holder can name `item` in a
  turn of another thread. Then the item is `working` and its own thread has
  no turn. After the lease of 20,000 ms (`server/board/dispatcher.ts:14`),
  `reconcile` counts the turn as lost. It releases the item, or fails it
  after the last try (`dispatcher.ts:79-82`, `:104-111`). But the tool
  told the bot "Carry on and settle it."
- **No free check.** A holder `resume` does not check if the bot is free.
  The bot can hold another active item already, the same as step 7 of
  section 3.11.
- **Old texts.** The brief and the wake line still name only done, failed,
  ask, later and release (`src/locales/en.json:455`, `:457`). The answer to
  `ask` still says "end your turn now" (`server/routes/board-tools.ts:206`).
  So the model learns of `resume` only from the tool description.

**The goldens.** At `238f2c67e` the two board profiles had 74,945 and
59,430 bytes. At `fa1a92378` they have 74,993 and 59,478 bytes
(`profiles.json:1909`, `:1984`). The profiles without the board do not
change (72,953 and 57,438 bytes). So the board part is 2,040 bytes in both.
The three commits each add 48 bytes to both profiles, on three different
bases:

| Commit | Team profile | Room profile |
|---|---|---|
| `8b5e98b60` (its parent is `e1cc6a290`) | 74,360 → 74,408 | 59,460 → 59,508 |
| `49e2e90b2` (after the merge `df75d0dbe`) | 74,975 → 75,023 | 59,460 → 59,508 |
| `75743e657` (after the merge `66311b4f5`) | 74,945 → 74,993 | 59,430 → 59,478 |

The branch of these commits merged main two times. The bases moved because
of commits of main that are already in v0.1.187, for example `49bf2560c`
(the limits of a hand-off brief, −30 bytes in both profiles). No other
commit from `238f2c67e` to `fa1a92378` changes `profiles.json`. So the net
change is only the change of `board_update`. The pull request #7980
(`839369a08`) brought the three commits to main after the tag.

**Lines that moved.** `server/routes/board-tools.ts` moves by +1 after line
222 and by +2 after line 228 (`:226` → `:227`, `:237` → `:239`, `:240` →
`:242`). `docs/team-board.md` moves by +1 after line 70 and by +2 after
line 125. `server/board/state.ts`, `wiring.ts`, `dispatcher.ts`, `host.ts`,
`store.ts` and `server/routes/board.ts` keep their line numbers.
`server/index.ts` moves by −11 between lines 7035 and 15022, because of
other commits (`:11374` → `:11363`, `:9952` → `:9941`, `:9950-9951` →
`:9939-9940`, `:11616` → `:11605`, `:9473` → `:9462`, `:10698-10715` →
`:10687-10704`, `:9599` → `:9588`, `:10738` → `:10727`). `:1804` does not
move. `src/locales/en.json` moves by +7 after line 10310, because of other
commits (`:12238-12246` → `:12245-12253`). The `server.board.*` lines
(`:454-460`) do not move.

## Changes up to `54a74441f` (v0.1.190)

Each line number in this section is at `54a74441f` (2026-12-01, the tag
v0.1.190), unless it names another commit. This file was read before at
`fa1a92378`. The version commits of 0.1.188 (`a81454074`) and 0.1.189
(`65a5e2070`) have no tag and no release. So the Tag column says
"v0.1.190" for each row. `announcements/releases.json` has no entry after
0.1.187, so no release note names these changes.

No file of the board changed: `server/board/`, `server/routes/board.ts`,
`server/routes/board-tools.ts`, `server/drivers/agents-board-tools.ts`,
`docs/team-board.md` and `docs/verification/team-board.md` have no net
diff from `fa1a92378` to `54a74441f`. The changes come from the rooms,
the tool list and the Settings.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A room can now run one bot in several room threads at the same time, up to the thread limit of the bot. `botFree` does not change: the board still needs a bot with no busy thread, no member lock in another room thread and no room turn in any thread. `activeGroupTurnForBot` now takes an optional thread and is built on the new `groupTurnsForBot`. `botFree` calls it with no thread | `8c0b3a33d`, `97b8a29b3` | v0.1.190 | `server/index.ts:4151-4153`, `:4422-4433`, `:11353`; `server/room-member-lock.ts:14-16`; `server/store.ts:1625` | 3.6, 3.7, 3.11 |
| Each tool list grows by 42 bytes, from a longer description of `publish_page` (a page for the owner only, or for each person with the link). The board part does not change: 2,040 bytes in each list, and 37 bytes in the bridged list | `91a845e9d`, `bf04fad26` | v0.1.190 | `server/drivers/agents-catalog-goldens/profiles.json:1195-1196`, `:1601-1602`, `:1908-1909`, `:1983-1984`; `bridged.profiles.json:469-470`, `:736-737` | 3.17, 8 (point 14) |
| The budget test of the bridged lists has new numbers for each profile, about 500 bytes more each. Its band of 2% does not change | `bf04fad26` | v0.1.190 | `server/drivers/agents-bridge-wire.test.ts:86-125` | 6 |
| Settings → Features has five rows: Skill Burger, Thread tabs, Suggested replies, "Skills library" (Advanced mode only) and "Promotional messages". It still has no Board row | `6638665dc`, `b0dc175c1`, `58fc2e23e` | v0.1.190 | `src/components/settings/pages/FeaturesPage.tsx:54-58`; `src/lib/use-feature.ts:6`; test `src/components/settings/SettingsWindow.test.ts:348-351` | 5 |

**The free bot and the room threads.** At `54a74441f` the room and the
board use two rules for one bot:

1. A room turn in thread T waits only when the bot is busy in T, busy in a
   one-to-one chat or a task, or holds its limit of other room threads
   (`roomTurnBlocked`, `server/index.ts:4151-4153`). See
   [`team-structure.md`](team-structure.md), section "Changes up to
   `54a74441f`".
2. `botFree` reads `!bot.busy`, `!roomMemberLock.heldElsewhere(botId,
   threadId)` and `!activeGroupTurnForBot(botId)` with no thread
   (`server/index.ts:11353`). The bot-level `busy` is true while any room
   thread or task of the bot is busy (`server/store.ts:1625`). With no
   thread, `activeGroupTurnForBot` gives the first room turn of the bot in
   any room (`:4433`).

So:

- The dispatcher still gives an item only to a bot with no work anywhere.
  It does not use the new room limit.
- A bot that holds a `working` item can now take a room turn in another
  room thread at the same time, for example when a person names it there.
  Before, that turn waited with "{bot} is finishing another conversation."
  (`server/index.ts:4170`).
- An item that waits on a person or is set aside does not count as active
  (`server/board/dispatcher.ts:67-68`). Its bot can be in room turns of
  other threads. That was true before, and it does not change.

**The goldens.** At `54a74441f` the board profiles have 75,035 and 59,520
bytes, and the profiles without the board have 72,995 and 57,480 bytes
(`profiles.json:1908-1909`, `:1983-1984`, `:1195-1196`, `:1601-1602`). The
bridged profiles have 19,279 and 19,242 bytes
(`bridged.profiles.json:736-737`, `:469-470`). Each number is 42 bytes more
than at `fa1a92378`. The commits that change the goldens in the range are
`91a845e9d`, the merge `e4e7fa315` and `bf04fad26` (report of the reader
"tools-and-remote"). The tool names do not change: the net diff of both
goldens changes only the lines `bytes` and `sha256`.

**Lines that moved.**

- `server/index.ts`, from `fa1a92378`: `:11363` → `:11353`, `:9941` →
  `:9935`, `:9939-9940` → `:9933-9934`, `:11605` → `:11595`, `:9462` →
  `:9456`, `:10687-10704` → `:10680-10697`, `:9588` → `:9582`, `:10727` →
  `:10716`, `:1804` → `:1806`. `activeGroupTurnForBot` is at `:4433` and
  `groupTurnsForBot` at `:4422-4431`.
- `src/locales/en.json`, from `fa1a92378`: the `server.board.*` lines
  `:454-460` → `:460-466`, and `:12245-12253` → `:12380-12388`. The English
  texts of the board do not change. Only the Italian texts changed
  (`f6fb45de4`).
- `src/components/room-feed/RoomFeedRow.tsx`, from `238f2c67e`:
  `:127-129` → `:130-132`, `:155-157` → `:158-160`. The file has 198 lines.
- `src/components/room-feed/RoomFeedView.tsx`, from `238f2c67e`: `:89` →
  `:90`, `:90` → `:91`, `:188` → `:189`. `:47-48` does not move. The file
  has 216 lines.
- `src/components/settings/SettingsWindow.test.ts`, from `238f2c67e`:
  `:320-323` → `:348-351`, `:330-332` → `:358-360`. The file has 362
  lines.
- `src/lib/feature-flags.ts:118-120` → `:123-125` (125 lines).
  `src/lib/use-feature.ts` has 19 lines, `FeaturesPage.tsx` 62.
- `server/routes/own-mcp-http.ts:22-31` (`agentsEnv`) → `:23-32`.

The commits `5e5b016bb` (your photo on your own lines of the room feed)
and `af71d3169` (shared heartbeats) change no fact of this file. They only
move lines.

## Changes up to `eb9059671` (v0.1.193)

Each line number in this section is at `eb9059671` (2026-12-03, the tag
v0.1.193), unless it names another commit. This file was read before at
`54a74441f`. One reader read the backend part of the owned commits in
`b73c43d5e..eb9059671`. The commits from `54a74441f` to `b73c43d5e`
(batch 18) were not read for this file. Only the line moves below
include them. Each commit is first in the tag v0.1.193.

No file of the board changed: `server/board/`, `server/routes/board.ts`,
`server/routes/board-tools.ts` and `server/drivers/agents-board-tools.ts`
have no diff from `b73c43d5e` to `eb9059671`. The changes come from the
access rules of departments and rooms, which the board routes read.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The level of a person for a bot is now the higher of the bot's sharing and its department. A person on the people list of a department gets "chat", and a Lead gets "edit". So such a person passes the write check of the board for the bots of that department | `81bd2fee98` | v0.1.193 | `server/bot-visibility.ts:249`, `server/department-access.ts:64-69`, `server/routes/board.ts:55-60` | 3.16 |
| The people of a department see its department group even when the older floor of the room is narrower. So they see and change the items of that room | `81bd2fee98` | v0.1.193 | `server/bot-visibility.ts:291`, `server/routes/board.ts:71`, `:82` | 3.16 |
| A room can hold bots of two linked departments with different audiences. For such a room the member check needs one visible member, but the floor still limits it to the people in each member audience. So no new person sees the items of such a room | `a2a929da57` | v0.1.193 | `server/bot-visibility.ts:288-291`, `server/host/visibility-host.ts:145-151`, `server/index.ts:1183-1196`, `:4498` | 3.16 |
| A room line that tags only people starts no round. A person's reply to an item that waits on a person still reaches the bot of the item: `boardReply` adds that bot to the mentions, and a mention of a bot by id is never people-only | `6a6b2e588c`, `1ac2220a4c` | v0.1.193 | `server/routes/channels.ts:537-538`, `server/team-mentions.ts:19`, `server/index.ts:10672-10673` | 3.11 |

**The board in a room of linked departments.** The dispatcher gives an
item to any free member of the room, or to `forBotId`
(`server/board/dispatcher.ts:136-138`). (Changed in v0.1.194: an item can
also be for a department or a person, see the section "Changes up to
`26a102f16`".) `forBotId` must be a member of the
room (`server/board/host.ts:101-106`). Thus, in a room that the
inter-department policy allows, an item of one department can run on a bot
of the other department. Its result is a reply in the room thread. Only
people in each member audience read that thread (the floor above).

**A line that tags only people.** In a thread whose item is `working`, a
person's line that tags only teammates starts no round. The item keeps its
state.

**Lines that moved.**

- `server/index.ts`, from `54a74441f`: `:11353` (`botFree`, the board
  wiring) → `:11348`, `:4151-4153` → `:4148-4150`, `:4422-4433` →
  `:4419-4430`, `:4170` → `:4167`. The rule for the other lines is in
  [`bot-coordination.md`](bot-coordination.md), section "Changes up to
  `eb9059671`", item 7.
- `server/store.ts:1625` → `:1620`.
- `server/request-auth.ts`: the board entries of the client list are at
  `:544-548`.

## Changes up to `26a102f16` (v0.1.195)

Each line number in this section is at `26a102f16` (2026-12-04, the tag
v0.1.195). This update reads only the range `eb9059671..26a102f16`, and
the backend only (`MEMORY.md`, 2026-12-02). One reader read the owned
commits in full. Each change below is first in the tag v0.1.194. The
release note of v0.1.194 says: "a board piece can be meant for a
department or a person ("Needs Mira")". No board change is in v0.1.195.

The main commit is `f14e7def1e` ("Team mode: fixes from the company
simulations"). Its board part has three changes: a piece for a department,
a piece for a person, and a line to a teammate in a working thread.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| An item has two new optional fields: `forPerson` (`{ key, name }`) and `forDepartment` (a department name). The store reads both. The create keeps only one of `forBotId`, `forPerson` and `forDepartment`, in that order, and cuts a name to 200 characters | `f14e7def1e` | v0.1.194 | `packages/phone-protocol/src/board.ts:52`, `:54`; `server/board/store.ts:20-21`; `server/board/host.ts:169-170` | 3.4, 3.5, 4.1 |
| The dispatcher picks the takers of an item with `takers()`. A `forBotId` item keeps that bot. A `forPerson` item has no taker. A `forDepartment` item keeps the room members whose department is that name, with no case difference. Every other item keeps all members | `f14e7def1e` | v0.1.194 | `server/board/dispatcher.ts:135-141`; `server/board/wiring.ts:93` | 3.6, 3.7 |
| The next time of the dispatcher leaves out a `ready` item for a person. A `ready` item for a department with no free bot still counts | `f14e7def1e` | v0.1.194 | `server/board/dispatcher.ts:183` | 3.6 |
| `board_add` reads `for` in this order: one bot of the room (by id or name), else a department of the team, else a teammate who can see the room. A teammate who cannot see the room gives 400 with a reason. Off a Team Cloud a person cannot own a piece | `f14e7def1e` | v0.1.194 | `server/routes/board-tools.ts:116-127`; `server/host/team-messages.ts:476-482`; `server/index.ts:11343` | 3.5, 3.17 |
| A piece for a person sends one line to that person's inbox: "server.board.yours", with the item title | `f14e7def1e` | v0.1.194 | `server/routes/board-tools.ts:180`; `server/board/wiring.ts:185-188` | 3.5, 3.11 |
| A piece for a person goes to `done` when a person closes its room thread. The close route calls `teamBoard.closed` with the person who closed it | `f14e7def1e` | v0.1.194 | `server/board/wiring.ts:201-204`; `server/index.ts:12041` | 3.12, 3.13 |
| `board_list` shows "for {name} (a person)" or "for {department} (a department)". The result of `board_add` says that a person's piece waits on them | `f14e7def1e` | v0.1.194 | `server/routes/board-tools.ts:105-106`, `:188` | 3.12, 3.17 |
| The tool description of `for` is now "A bot of the room, a department (only its bots take it), or a person (no bot takes it)." The room prompt tells the bot to name another department or a person in `for` | `f14e7def1e` | v0.1.194 | `server/drivers/agents-board-tools.ts:38`; `server/system-prompt.ts:322` | 3.17 |
| A person's line in a thread whose item a bot holds goes to that bot only when it names the bot, or when it tags no teammate. A line that tags a teammate and not the bot is not given to the bot, and it starts no round | `f14e7def1e` | v0.1.194 | `server/board/wiring.ts:56-59`, `:132`; `server/team-mentions.ts:12-14`; `server/index.ts:11343` | 3.11 |

**A piece for a department with no bot in the room.** `board_add` checks
the department name against the departments of the team, not against the
bots of the room (`server/routes/board-tools.ts:122-123`). The dispatcher
then finds no taker (`server/board/dispatcher.ts:139-140`). The item stays
`ready` with no message. The item still counts as open
(`dispatcher.ts:183`), so the due timer runs the pass again each 15 s
(`dispatcher.ts:20`; `server/due-timer.ts:89`). This is the same kind of
wait as an item for a bot that left the room (section 8, point 6).

**The text that opens a turn.** The `for` field is model output, but the
server resolves it to a stored bot, department or person before it keeps
it. The brief of the turn still holds the model's `brief` (P495). The line
to the person's inbox holds the model's title. That line is a notice to a
person, not the text of a bot's turn.

**Other changes of the range that touch the board.**

- The people who may own a room thread are the people who can see it. The
  owner route refuses a person who cannot see the thread, and a change of
  owner or a close sends a line to each person that it concerns
  (`server/routes/channels.ts:249-254`, `:318-319`, `:344`;
  `server/host/team-messages.ts:330-364`). The facts are in
  [`threads.md`](threads.md), section "Changes up to `26a102f16`".
- Under department coordination, a Chief of Staff can now reach a bot of
  its own department that is shared with other people
  (`packages/phone-protocol/src/departments.ts:200-202`).
- Only an owner, an admin or a person on the list of a department opens
  its own group (`server/department-access.ts:87-91`;
  `server/routes/groups.ts:73`).

**Lines that moved** (from `eb9059671`):

- `server/board/dispatcher.ts:136-138`: the members and the candidates
  are now the call `const candidates = takers(item)` and its loop at
  `:147-148`. The filter is now in `takers()` at `:135-141`.
  `server/board/host.ts:101-106` → `:103-108`.
- `server/bot-visibility.ts:291` → `:292`. `server/index.ts:1183-1196` →
  `:1184-1197`, `:4498` → `:4496`, `:10672-10673` → `:10665-10666`,
  `:11348` (`botFree`, the board wiring) → `:11343`, `:4148-4150` →
  `:4146-4148`, `:4419-4430` → `:4417-4428`, `:4167` → `:4165`.
- `server/routes/channels.ts:537-538` → `:550-551`.
  `server/team-mentions.ts:19` → `:24`. `server/request-auth.ts:544-548` →
  `:567-571`, `:515-519` → `:538-542`.

**Lines that moved in the engine and settings files.** The reader of
the engine files mapped each line of these files that this file cites,
from `eb9059671` to `26a102f16`. It used `git diff` and checked each
line that did not change by its text. Use the new line only where the
citation was at `eb9059671`. A citation at an older commit stays
correct for that commit.

| File | At `eb9059671` | At `26a102f16` |
|---|---|---|
| `server/drivers/agents-catalog.ts` | `:885` | `:894` |
| `server/drivers/agents-catalog.ts` | `:846` | `:855` |
| `server/drivers/agents-catalog.ts` | `:864` (at `140172d88`) | `:894` (corrected in batch 23: it said `:873`, a comment) |
| `server/drivers/agents-catalog-wire.test.ts` | `:299-306` (at `238f2c67e`) | `:309-316` (corrected in batch 23: it said `:305-312`) |
| `server/drivers/agents-catalog-profile.ts` | `:27` (at `238f2c67e`) | `:31` (corrected in batch 23: `:29` is the comment of `message_person`) |

The text of these cited lines changed in this range: `server/drivers/agents-bridge-wire.test.ts:86-125`. Batch 23 checked it (section "Changes up to `68e42e6e61` (v0.1.198), batch 23").


## Changes up to `68e42e6e61` (v0.1.198), batch 23

Each line number in this section is at `68e42e6e61` (the tag v0.1.198),
unless it names another commit. Batch 23 read no new range for this file.
It applied the notes of batches 20, 21 and 22 that name this file, and it
checked each one against the code at `68e42e6e61`. The board files
(`server/board/`, `server/routes/board.ts`, `server/routes/board-tools.ts`,
`server/drivers/agents-board-tools.ts` and
`packages/phone-protocol/src/board.ts`) have no diff from `26a102f16` to
`68e42e6e61`. So the lines of the section "Changes up to `26a102f16`"
for these files hold.

1. **The notes of `f14e7def1e` are in this file.** The piece for a
   department or a person, `board_add` `for`, the tool text of `for`
   (`server/drivers/agents-board-tools.ts:38`), the line to a teammate in
   a working thread, the same-department Chief and the department group
   are in the section "Changes up to `26a102f16`". Batch 23 found no other
   fact for the board.
2. **Three rows of the map of the engine files were wrong.** The map read
   each cite as a cite at `eb9059671`, but these cites are older. Batch 23
   corrected the rows in the section "Changes up to `26a102f16`":
   - The filter that lists the board tools only when `profile.board` is
     true is `server/drivers/agents-catalog.ts:894` (`:864` at
     `140172d88`, `:885` at `238f2c67e`). Line `:873` is a comment.
   - The test that keeps the fullest Team Cloud list under the list
     budget of Gemini is `server/drivers/agents-catalog-wire.test.ts:309-316`
     (`:299-306` at `238f2c67e`, `:303-310` at `eb9059671`).
   - The comment "A Team Cloud with its board on ... Absent means off" is
     `server/drivers/agents-catalog-profile.ts:31` (`:27` at `238f2c67e`).
     The profile reads `OMB_TEAM_BOARD` at `:70` (`:62` at `140172d88`).
3. **The budget test of the bridged lists** (the cite that nobody checked
   at `26a102f16`). The table `BUDGET_BASELINE` keeps one byte count for
   each profile (`server/drivers/agents-bridge-wire.test.ts:91-132`). The
   test fails when a list grows or shrinks by more than 2%
   (`:407-415`). At `54a74441f` the table was in `:86-125` and the test
   started at `:399`. The band of 2% does not
   change, so point 14 of section 8 and plan P1164 hold.
4. **Rooms refuse `burst`.** `ROOM_REFUSED_TOOL_NAMES` is
   `server/drivers/agents-catalog.ts:855` (`:846` at `238f2c67e` and at
   `eb9059671`). The map of `26a102f16` gave this line correctly.

## Changes up to `741b0e8684` (after v0.1.198)

This section covers `68e42e6e61` (the tag v0.1.198) to `741b0e8684`
(upstream `main`, 2026-12-07). The range has no release. Each line in this
section is at `741b0e8684`. The board files (`server/board/`,
`server/routes/board.ts`, `server/routes/board-tools.ts`,
`server/drivers/agents-board-tools.ts`, `shared/board.ts` and
`packages/phone-protocol/src/board.ts`) have no diff in this range. So the
board itself did not change. Other worktrees own the commits below. This
file records only what they change at the border of the board.

1. **A malformed success reply of the harness is now an error.** Commit
   `cc7ee66a61` changes the client of the agents tools. A reply with a 2xx
   status and a body that is not a JSON object (empty, cut, `null` or an
   array) now throws "Harness returned an invalid JSON object (HTTP
   <status>)." (`server/drivers/agents-client.ts:44-49`). A refusal with
   such a body still gives `{}` (`:49`). The three board tools call
   `apiResponse` (`server/drivers/agents-board-tools.ts:11-12`). Before
   this commit, such a reply gave `ok` and an empty text to the bot. Now
   the throw reaches the catch of the tool call, and the bot gets an error
   result (`server/drivers/agents-mcp.ts:67-75`). The new test uses
   `attach_file` only (`server/drivers/agents-client-response.test.ts:32-38`).
   No test sends a malformed reply to a board tool.
2. **The tool lists are shorter, and the board part does not change.** Commit `442707e6ad` changes three tool descriptions
   (`ask_teammates`, the job tool and `attach_file`,
   `server/drivers/agents-catalog.ts:185`, `:270`, `:330`) and one line of
   `WIDGET_PROMPT` (`server/system-prompt.ts:323-324`). `ROOM_SPLIT_PROMPT`
   (`:321-322`) did not change. In
   `profiles.json`, the board profiles have 77,088 and 60,388 bytes
   (`server/drivers/agents-catalog-goldens/profiles.json:2098`, `:2175`),
   and the same profiles with no board have 74,999 and 58,299 bytes
   (`:1226`, `:1641`). 35 of the 36 profiles of `profiles.json` are 32
   bytes shorter, and `default+tools-off` is 225 bytes shorter. Each
   profile of `bridged.profiles.json` is 20 bytes shorter. So the board
   part is 2,089 bytes, the same as at
   `68e42e6e61`. It is 2,089 bytes from `f14e7def1e` (v0.1.194, the text
   of `for`) on: 2,040 at `eb9059671`, 2,089 at `26a102f16`. Some older
   lines of this file still give 2,040 bytes. Each one now points here. In the bridged lists the board part is 37 bytes
   (`bridged.profiles.json:803` against `:481`).
3. **No board cite of `server/drivers/agents-catalog.ts` moves.** The
   three changed descriptions keep their line counts. The filter of
   `profile.board` stays at `:894`, and `ROOM_REFUSED_TOOL_NAMES` stays at
   `:855`. `server/drivers/agents-catalog-wire.test.ts` changes only
   numbers of the voice profiles, so `:309-316` holds.
4. **Line moves.**
   - `server/request-auth.ts`: the board entries of the client list
     `:567-571` (at `26a102f16` and `68e42e6e61`) are `:573-577`. Commits
     `258bb4dfda` and `482be8c488` add lines above them. The check that
     refuses a local request with no session outside `SERVICE_ALLOW` is
     `:818-821` (`:747-750` at `140172d88`). The map of `26a102f16` gives
     `:515-519` → `:538-542`. At `68e42e6e61`, `:538-542` are rules of
     the sidebar sections, not of the board. That row is wrong. The board
     entries are the rows above.
   - `server/index.ts`, for the lines that the section "Changes up to
     `26a102f16`" gives at `26a102f16`: `:11343` (the board wiring,
     `createTeamBoard`) is `:11342`, `:4496` is `:4495`, `:10665` is
     `:10664`, `:4146` is `:4145`, `:4417` is `:4416`, and `:4165` is
     `:4164`. No board line of `server/index.ts` changed in this range.
   - `server/config.ts`: lines 33 to 510 move by +1, and lines 511 to 669
     move by -1. Commit `ae6bcd3537` changes only the read of
     `config.json`. The board switch is gone since v0.1.187.
5. **Not about the board.** Commit `5fba4afc6a` archives a teammate's
   standing work thread when its handed work is done. Its commit message
   keeps a room's lane out of this. `server/host/finished-work.ts` has no
   board code (`git grep -i board`).

Problems of `changelog.md` section 5: item 1 is at the border of "The same
work done or delivered two times, or lost". Before, a board call with a
malformed 2xx reply looked like a success with no text. Now it is an error,
and the bot can call `board_add` again although the route made the items:
the route opens each thread and saves each item before it answers 201
(`server/routes/board-tools.ts:171-188`), and the `key` of an entry is
local to one call (`:140-145`). This is a reading of the code. No test
shows it. Plan: a new case for P484 c (decision D17).

## Changes up to `551b3a887f` (v0.1.199 and after)

This section covers `741b0e8684` to `551b3a887f` (upstream `main`,
2026-12-08). The tag v0.1.199 (`e096d48b4c`) is inside this range. Each
line in this section is at `551b3a887f`, unless it names another commit.

1. **The board itself did not change.** `git log --oneline --no-merges
   --full-history 741b0e8684..551b3a887f -- server/board
   server/routes/board.ts server/routes/board-tools.ts
   server/drivers/agents-board-tools.ts shared/board.ts
   packages/phone-protocol/src/board.ts server/due-timer.ts
   server/drivers/agents-catalog.ts server/drivers/agents-catalog-goldens
   server/drivers/agents-client.ts server/drivers/agents-mcp.ts
   server/drivers/agents-tool-groups.ts server/agents-turn.ts
   server/host/team-messages.ts server/routes/channels.ts server/store.ts
   docs/team-board.md docs/verification/team-board.md` gives no commit. So
   the goldens did not change, and the board part of a tool list is still
   2,089 bytes. The release note of v0.1.199 has no item about the board
   (`announcements/releases.json:7-72`).
2. **`board_list` can run beside other reads on a Chat Completions
   engine.** Commit `37e62952ef` (v0.1.199) runs two or more read-only
   tool calls of one round at the same time
   (`server/drivers/chat-parallel-tools.ts:69-92`). A call is read-only
   when its MCP tool has `readOnlyHint: true`
   (`server/drivers/chat-mcp-tools.ts:869-877`). `board_list` is one of
   the reviewed read-only agents tools (`server/agent-tool-policy.ts:19`),
   and the catalog gives it that hint (`server/drivers/agents-catalog.ts:839-840`).
   `board_add` and `board_update` are not read-only, so they still run one
   at a time, in order. A read does not change the board, so this changes
   no board state.
3. **The agents tools of a Chat Completions engine run in the server
   process.** The same commit calls the handler of the agents MCP in
   process, with no child process for each turn
   (`server/drivers/chat-direct-mcp.ts:1-4`). The board tools use the same
   handler and the same capability check as before, so the routes of the
   board see the same calls. A Stop now cancels a call that runs in
   process. The commit message says that the endpoint sees this cancel as
   it saw a killed proxy process before. An interrupted read gets the text "Tool interrupted; an
   operation already dispatched may have taken effect. Verify its state
   before retrying." (`server/drivers/chat-parallel-tools.ts:114-116`).
4. **Line moves.** For a line at `741b0e8684`:

   | Cite at `741b0e8684` | Line at `551b3a887f` |
   |---|---|
   | `server/index.ts:11342` (`createTeamBoard`, the board wiring) | `:11341` |
   | `server/index.ts:4495` (`settleRoomFloor` on a room change) | `:4494` |
   | `server/index.ts:4416` (`groupTurnsForBot`), `:4427` (`activeGroupTurnForBot`) | `:4415`, `:4426` |
   | `server/index.ts:4145`, `:4164`, `:10664` | `:4144`, `:4163`, `:10663` |
   | `server/request-auth.ts:818-821` (the refusal outside `SERVICE_ALLOW`) | `:820-823` |
   | `server/request-auth.ts:573-577` (the board entries), `:43-68` (`SERVICE_ALLOW`) | no move (moved at `3597bf62b6`: see "Changes up to `3597bf62b6`", item 3) |
   | `server/system-prompt.ts:321-322` (`ROOM_SPLIT_PROMPT`), `:323-324` | no move |

   Older cites of `server/index.ts` in the start-up part of the file move
   by a larger step. Commit `2501e7f04d` moved the routes of routines,
   connectors and the soul and history of a bot to `server/routes/`. At
   `551b3a887f` the board starts inside the move freeze at
   `server/index.ts:14795` (`:15030` at `741b0e8684`), the wake time of a
   sleeping Cloud is at `:14776` (`:15011`), and the stop at shutdown is
   at `:14862` (`:15097`). The maintenance check of idle timers is at
   `:11860`, and its stop and start are at `:11867-11868`. Section 3.14
   has a note at its cites of the start, the wake time and the
   maintenance. Section 3.14 does not cite the stop at shutdown. The
   board code in those lines did not change.

Problems of `changelog.md` section 5: no fact of this range adds a wait
that does not end, work done two times, state lost at a restart, or a
reversal for the board. Item 3 keeps the case of batch 24: a board call
that is cut can still have saved its items, and the bot can call
`board_add` again (P484 c, D17).

### Notes from other groups and worktrees (checked at `551b3a887f`)

- The notes of batch 24 for this file (`board_add` `for`, the moves of the
  catalog lines, the client of the agents tools) are in the sections
  before. They hold: the files that they cite have no commit in this
  range.
- No report of batch 25 has a note for this file.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section covers `551b3a887f` to `3597bf62b6` (the release v0.1.201,
2026-12-10). The release v0.1.200 (`a475ee0999`) is inside this range.
Each line in this section is at `3597bf62b6`, unless it names another
commit. Batch 26 read the range for this file, backend only. No commit of
the range is owned by this file.

1. **The board itself did not change.** `git log
   551b3a887f..3597bf62b6` on the cited board files gives commits only for
   `server/drivers/agents-catalog.ts`, the goldens and `server/store.ts`. `server/board/`, `server/routes/board.ts`,
   `server/routes/board-tools.ts`, `server/drivers/agents-board-tools.ts`,
   `packages/phone-protocol/src/board.ts`, `server/due-timer.ts`,
   `server/host/team-messages.ts`, `server/routes/channels.ts`,
   `server/agents-turn.ts`, `server/drivers/agents-tool-groups.ts`,
   `server/drivers/agents-client.ts`, `server/drivers/agents-mcp.ts`,
   `server/drivers/agents-catalog-profile.ts` and `server/team-mentions.ts`
   have no commit. So the state machine, the store, the dispatcher, the
   lease, the tries, `later`, the routes and the tools are as before.
   - **The goldens.** Three commits of other groups make each tool list
     longer: a script of a schedule (`8f23bf6eab`), a batch of skills
     behind one card (`33b48293fd`, both v0.1.200) and the text of live
     pages (`76bee28698`, v0.1.201). The team profiles have 76,647 bytes
     with no board and 78,736 with it
     (`server/drivers/agents-catalog-goldens/profiles.json:1226`, `:2098`).
     The room profiles have 58,869 and 60,958 (`:1641`, `:2175`). So the
     board part is still 2,089 bytes. In the bridged lists the team
     profiles have 23,336 and 23,373 bytes
     (`bridged.profiles.json:481`, `:803`), so the board part is still 37
     bytes. The lines of these numbers do not move.
   - **`server/store.ts`** (`fc7eb31a5b`, `3e5879251c`): the load of
     `bots.json` uses `rosterOrEmpty` (`:291-294`), and `thread.deleted`
     can name its bot (`:132`). The board reads neither. `bot.busy` is
     still reset at load, at `:302-303` (`:316-317` at `140172d88`).
2. **A confined turn cannot call the board tools** (an old open question
   of section 9, checked at `3597bf62b6`). The board tool routes are
   inside the block of `/api/internal/` routes (`server/index.ts:12694`,
   the board routes at `:13253`). Before them, a turn where
   `cloudGuestDriven` is true gets 403 with `OUTSIDE_REFUSAL` for each
   route that is not in the fence list (`server/index.ts:12707`). That
   list has no `/api/internal/board/*` route
   (`server/host/outside-fence.ts:7-72`, the check at `:77-79`). So the
   run of an outside event on a Team Cloud cannot add, list or settle a
   board item. `fc917b752e` (v0.1.201) changes which turns are confined:
   on a Team Cloud, the run of an outside event, a run of a routine that
   outside work wrote, and the work that such a run hands on, but no
   longer a person's later line in that conversation
   (`server/host/outside-lineage.ts:86-92`, `:102-103`). A board turn
   starts with the trigger of a bot, not from an outside event, so the
   board turns do not change. The details are in
   [`team-structure.md`](team-structure.md), "Changes up to
   `3597bf62b6`", item 2.
3. **Line moves.** For a line at `551b3a887f`:

   | Cite at `551b3a887f` | Line at `3597bf62b6` |
   |---|---|
   | `server/index.ts:11341` (`createTeamBoard`, the board wiring) | `:11321` |
   | `server/index.ts:4494` (`settleRoomFloor` on a room change) | `:4514` |
   | `server/index.ts:4415` (`groupTurnsForBot`), `:4426` (`activeGroupTurnForBot`) | `:4426`, `:4437` |
   | `server/index.ts:4144` (`roomTurnBlocked`), `:4163` ("is finishing another conversation"), `:10663` (`peopleOnlyMention`) | `:4155`, `:4174`, `:10659` |
   | `server/index.ts:14795` (the start in the move freeze), `:14776` (the wake time), `:14862` (the stop at shutdown) | `:14768`, `:14749`, `:14835` |
   | `server/index.ts:11860` (the check of idle timers), `:11867-11868` (stop and start) | `:11840`, `:11847-11848` |
   | `server/request-auth.ts:573-577` (the board entries) | `:589-593` |
   | `server/request-auth.ts:43-68` (`SERVICE_ALLOW` with its comment) | `:52-77` |
   | `server/request-auth.ts:820-823` (the refusal outside `SERVICE_ALLOW`) | `:890-893` |
   | `server/system-prompt.ts:321-322` (`ROOM_SPLIT_PROMPT`), `:323-324` (`WIDGET_PROMPT`) | `:338-339`, `:340-341` |
   | `server/drivers/chat-mcp-tools.ts:869-877` (`isReadOnly`) | `:879-887` |
   | `server/drivers/agents-catalog.ts:839-840` (the annotations of the agents tools) | `:872-873` |
   | `server/drivers/agents-catalog.ts:855` (`ROOM_REFUSED_TOOL_NAMES`), `:894` (the `profile.board` filter) | `:888`, `:927` |
   | `server/drivers/agents-catalog-wire.test.ts:309-316` (the list budget of Gemini) | no move |

   Each line was found by its text. The text of `ROOM_SPLIT_PROMPT` and of
   `SERVICE_ALLOW` does not change. The commits that move them are
   `8f23bf6eab` and `d60a95ba58` (`server/system-prompt.ts`), and
   `15d2d6af85`, `372ee8c9fb` and `4af3a242ed`
   (`server/request-auth.ts`).

Problems of `changelog.md` section 5: no fact of this range adds a wait
that does not end, work done two times, state lost at a restart, or a
reversal for the board. The case of batch 24 stays: a board call that is
cut can still have saved its items, and the bot can call `board_add` again
(P484 c, D17).

### Notes from other groups and worktrees (checked at `3597bf62b6`)

- No note of batch 25 or batch 26 names this file. The note of the
  security worktree on `fc917b752e` is applied as item 2, only where it
  touches the board.

## 2. Files read completely

| Group | Report | Files |
|---|---|---|
| 1. State and store | `.research/board-core.md` | the item, the states, the store, the host |
| 2. Dispatcher and wiring | `.research/board-dispatch.md` | the dispatcher, the wiring, the launcher, the board lines of `server/index.ts` and `server/config.ts` |
| 3. Routes and wire | `.research/board-routes.md` | the person routes, the tool routes, the wire types, the access rules, the two end-to-end tests |
| 4. The three tools | `.research/board-tools.md` | the tool file, the tool groups, the catalog, the environment, the goldens |
| 5. Documents, switch, UI, history | `.research/board-docs-ui.md` | the two documents, the switch, the Settings page, the history, the release notes |
| 6. Ours and the borders | `.research/board-ours.md` | our documents, our crates, the done research files |
| Verify | `.research/verify-server.md`, `.research/verify-tools-ui.md` | the key claims of groups 1 to 6 |

### 2.1 State and store

Read completely: `shared/board.ts` (1), `packages/phone-protocol/src/board.ts`
(131), `server/board/state.ts` (195), `server/board/state.test.ts` (230),
`server/board/store.ts` (54), `server/board/store.test.ts` (57),
`server/board/host.ts` (195), `server/board/host.test.ts` (194).

Read in ranges: `server/atomic.ts` lines 1-120 of 142.

### 2.2 Dispatcher and wiring

Read completely: `server/board/dispatcher.ts` (225),
`server/board/dispatcher.test.ts` (308), `server/board/wiring.ts` (193),
`scripts/launch-team-board.ts` (85), `server/due-timer.ts` (104).

Read in ranges:

- `server/index.ts` (15,253): 688, 1796-1808, 3470-3500, 3825-3880,
  4076-4135, 4195-4210, 4302-4370, 4400-4425, 10560-10870, 11371,
  11619, 11885-11905, 12048-12058, 13262-13272, 15108-15136, 15190-15205.
- `server/config.ts` (1,227): 205-229, 470, 875-905.
- `server/store.ts`: 316-317, 1060-1069, 1596-1630, 1770-1790.
- `server/spend.ts`: 20-60.

### 2.3 Routes and wire

Read completely: `server/routes/board.ts` (129),
`server/routes/board-tools.ts` (261), `packages/phone-protocol/src/wire.ts`
(1,000, notes on the board only), `server/request-auth.ts` (763, notes on
the board only), `server/cloud-team-board.e2e.test.ts` (199),
`server/cloud-team-board-dispatch.e2e.test.ts` (237).

Read in ranges: `server/index.ts` 1755-1785 and 12715-12775.
`server/host/late-tool-results.ts` 55-85, `server/host/internal-body-ids.ts`
1-13.

### 2.4 The three tools

Read completely: `server/drivers/agents-board-tools.ts` (75),
`server/agent-tool-policy.ts` (35), `server/agent-tool-policy.test.ts` (50),
`server/agents-turn.ts` (101), `server/drivers/agents-tool-groups.ts` (53),
`server/drivers/agents-tool-groups.test.ts` (87),
`server/drivers/agents-catalog-profile.ts` (72),
`server/drivers/agents-mcp-env.ts` (13), `server/bot-box/env.ts` (94),
`server/testing/fake-stdio-app-server.ts` (128),
`server/drivers/agents-schema.test.ts` (168),
`server/drivers/agents-claude-defer.test.ts` (102),
`server/drivers/agents-client.ts` (57).

Read in ranges:

- `server/drivers/agents-call.ts` (998): 1-82, 214-300.
- `server/drivers/agents-catalog.ts` (888): 640-665, 814-888.
- `server/drivers/agents-catalog-goldens/profiles.json` (2,069): 1-12,
  1800-2069, and the size of each profile by a script.
- `server/drivers/agents-catalog-goldens/bridged.profiles.json` (806):
  705-806, and sizes by a script.
- `server/drivers/agents-catalog-wire.test.ts` (488): 40-130, 210-240,
  280-296, 470-488.
- `server/drivers/agents-bridge-wire.test.ts` (408): 1-20, 60-127.
- `server/drivers/agents-schema.ts` (116): 1-60. The verifier read 62-102.
- `server/drivers/agents-claude-defer.ts`: 1-50.
- `server/chat-apps-mcp.test.ts`, `server/chat-apps-mcp.e2e.test.ts`,
  `server/mcp-app-observer.test.ts`: the grep lines only. Their "board" is a
  fake MCP app, not the Team Board.

### 2.5 Documents, switch, UI and history

Read completely: `docs/team-board.md` (125),
`docs/verification/team-board.md` (73), `docs/verification/README.md`
(386), `src/lib/feature-flags.ts` (124), `src/lib/use-feature.ts` (18),
`src/components/settings/pages/FeaturesPage.tsx` (57),
`src/state/config-status.ts` (254),
`src/components/settings/SettingsWindow.test.ts` (334),
`src/components/WebPanelPage.test.ts` (189),
`scripts/testing/room-pages-ui.e2e.test.ts` (235).

Read in ranges: `src/locales/en.json` 440-455 and 12120-12140.
`scripts/ci-scope.mjs` 1-130, `scripts/ci-scope.test.ts` 182-260.
`server/routes/config.ts` 140-175, the headings, lines 1-12, 38-51, 56-83
and 161-170 of `docs/superpowers/plans/2026-08-31-07-delegation-task-board.md`.

Also read: the release notes of v0.1.181 and v0.1.182 (complete). The
messages and statistics of the commits `05384419c`, `07e6de9c6`,
`134cc5f8c` and `67a32f672`. A search of `src/`, the apps, the packages and
the desktop shell for a board UI.

### 2.6 Ours and the borders

Read completely: `MEMORY.md`, `docs/research/README.md`,
`docs/research/progress.md`, `docs/decisions.md`, `docs/comparison.md`,
`docs/plan/README.md`, and each Rust file of `crates/`.

Read in ranges: sections 5, 6 and 7 of `docs/research/changelog.md`, and
the board rows of `docs/research/reference-features.md`. Also the sections
of nine research files about leases, recovery, rooms, threads, unattended
work and tool groups. `.research/board-ours.md` records each range.

### 2.7 Claims that the lead checked against the code

The lead read these lines again after the verifiers:

1. `store.ts:1-3`, `:37-54` and `host.ts:56-93`: an empty board after a
   failed read, one read for each process, the whole-file write, `live()`.
2. `host.test.ts:178-185`: the test of the overwrite.
3. `dispatcher.ts:1-20`, `:60-225`: the constants, `lost()`, the cap,
   `startTurn`, `reconcile`, `wake`, `dispatch`, `next()`, `personReplied`,
   `answered`.
4. `wiring.ts:64-120`, `:145-193`: the brief, `threadWorking`, the tool
   routes, `ask`, `reply`.
5. `routes/board-tools.ts:107-231`: `board_add`, `board_list`,
   `board_update`.
6. `state.ts:115-131`: who may make each move.
7. `routes/board.ts:100-108`: DELETE in any state.
8. `server/routes/channels.ts:505-528`: a person's reply starts the holder's
   turn and resumes the item.
9. `server/store.ts:217-240` and `shared/room-mentions.ts:18-39`: who
   answers a line with `@` names.
10. `server/index.ts:9460-9468`, `:9776-9792`, `:10080-10090`: a board turn
    is a room member turn. It writes a runtime root row and has the room
    turn timeout.

### 2.8 The update to v0.1.187

Three readers read the commits from `140172d88` to `238f2c67e`. Each read
the full diff of each commit for its files.

| Group | Report | Files |
|---|---|---|
| 1. Board server and gate | `.research/board-server.md` | the board folder, the person and tool routes, the wire types, the config, the board lines of `server/index.ts`, the launcher, the two documents |
| 2. Tools and bot text | `.research/board-tools.md` | the tool file, the catalog, the tool groups, the turn host, the system prompt, team messages, the access rules, the goldens |
| 3. UI | `.research/board-ui.md` | the room feed, the work status, the thread panel, the Features page, the feature flags, the config status, the team map, the strings |

Read completely at `238f2c67e`: `server/board/wiring.ts` (191),
`server/board/dispatcher.ts` (225), `server/board/state.ts` (195),
`server/board/store.ts` (54), `server/routes/board.ts` (129),
`server/routes/board-tools.ts` (263), `packages/phone-protocol/src/board.ts`
(135), `scripts/launch-team-board.ts` (84), `docs/team-board.md` (154),
`docs/verification/team-board.md` (73), `server/drivers/agents-board-tools.ts`
(75), `server/agent-tool-policy.ts` (35), `server/drivers/agents-tool-groups.ts`
(53), `server/agents-turn.ts` (135), `server/system-prompt.ts` (352),
`src/lib/room-work.ts` (47), `src/components/room-feed/use-room-work.ts`
(58), `src/components/room-feed/RoomFeedRow.tsx` (195),
`src/components/room-feed/RoomFeedView.tsx` (215),
`src/components/room-feed/ThreadPanelHeading.tsx` (94),
`src/components/ForkPanel.tsx` (132),
`src/components/settings/pages/FeaturesPage.tsx` (55),
`src/lib/use-feature.ts` (17), `src/lib/feature-flags.ts` (120),
`src/state/config-status.ts` (254), `src/components/TeamMapPage.tsx` (445).
`server/board/host.ts` and `server/due-timer.ts` have no diff.

Read in ranges (partial):

- `server/index.ts` (15,210): the whole diff of `c01144826`, and 1795-1812,
  3474-3504, 3829-3896, 4092-4151, 4318-4386, 4416-4441, 9465-10302 (as a
  diff against `140172d88`), 10563-10873, 11374, 11616, 11882-11902,
  12045-12055, 12712-12772, 13260-13270, 15065-15093. Each range was
  compared with the same range at `140172d88`.
- `server/config.ts` (1,227): 196-206, 229, 470, and its whole diff.
- `server/store.ts` (2,254), `server/routes/config.ts` (744),
  `server/bot-box/env.ts` (95), `scripts/ci-scope.mjs` (568): their whole
  diffs in the range.
- `server/drivers/agents-catalog.ts` (914): 640-668, 870-914, and the diffs.
  `server/drivers/agents-call.ts` (1,000), `server/request-auth.ts` (781),
  `server/host/team-messages.ts` (466): the diffs, and the lines that this
  file cites.
- The goldens: the entries of the team and room profiles.
  `src/locales/en.json`: 454-460, 9389, 12237-12246.
- Tests as evidence: the diffs of `c01144826`, and the lines that this file
  cites.

The lead checked these claims against the code at `238f2c67e`. All agree
with the reports.

- the gate: `server/board/wiring.ts:21-22`, `:49`, `server/index.ts:1804`,
  `:11374`, `server/config.ts:199-200`, `server/config.test.ts:60-63`.
- the split line and the refusal: `server/system-prompt.ts:313-316`,
  `server/index.ts:9950-9952`, `:10738`,
  `server/routes/board-tools.ts:108-109`, `:237`.
- the wire: `packages/phone-protocol/src/board.ts:17-24`, `:118-122`, and
  the moved ranges of that file.
- the texts: `src/locales/en.json:454-460`, `:12238-12246`, and the three
  tool descriptions.
- the sizes of the goldens and of the deferred list.
- the UI: `src/lib/room-work.ts:24-47`, `RoomFeedRow.tsx:127-129`,
  `:155-157`, `ThreadPanelHeading.tsx:76-84`, `ForkPanel.tsx:56`,
  `RoomFeedView.tsx:47-48`, `:89-90`, `:188`, `use-room-work.ts:20-27`.
- the tests that this file cites in section 6.
- the Tag of `c01144826` and `b0399509e`.

## 3. How it works

### 3.1 The Team Cloud gate (changed in v0.1.187)

At `140172d88` a switch, `features.teamBoard`, turned the board on, and an
Owner or Admin set it in Settings → Features. Commit `c01144826` (in
v0.1.186) removed the switch. Each line number in this section is at
`238f2c67e`.

1. The board exists on each Team Cloud, and only there. No setting turns it
   on or off. `on` is `() => deps.team` (`server/board/wiring.ts:49`), and
   the server gives `team: Boolean(CLOUD_TEAM)` (`server/index.ts:11374`).
   Thus `on()` does not change while the process runs.
2. The server reads `on()` in the same places as before: the person routes
   (`server/routes/board.ts:67`), the tool routes
   (`server/routes/board-tools.ts:237`), each pass of the dispatcher and
   `next()` (`server/board/dispatcher.ts:155`, `:171`, `:202`), each store
   change (`wiring.ts:100`) and `addressedTo` (`wiring.ts:113`).
3. The tool list of each turn has `board: Boolean(CLOUD_TEAM)`
   (`server/index.ts:1804`). Each bot of a Team Cloud whose engine has the
   agents integration gets the three tools, in rooms and in one-to-one chats
   (test
   `server/cloud-team-board-dispatch.e2e.test.ts:84-91`).
4. `GET /api/config` has no `teamBoard` key (`server/index.ts:11616`).
5. An old `config.json` with `features.teamBoard` loads, and the loader
   drops the key. The comment of the schema says: "Not strict: a stale
   client's unknown flag must be dropped, not fail the whole config."
   (`server/config.ts:199`). A PATCH with the key answers 200 and keeps
   nothing (`server/config.test.ts:60-63`,
   `server/cloud-team-board.e2e.test.ts:99-102`).
6. Off a Team Cloud, a person route falls through to the general 404
   (`routes/board.ts:67`). A tool route answers 404 with "Work items exist
   only on a Team Cloud." (`routes/board-tools.ts:237`).
7. The board no longer changes the tool list in the middle of a
   conversation. This agrees with the design of one list for the whole
   conversation, for the prompt cache (`server/agents-turn.ts:1-4`).
8. Thus a Team Cloud starts unattended turns, which cost money, with no
   choice of an Owner or Admin. Two guards come before a bot makes an item:
   the split line of each room turn and the refusal of a split inside an
   item (section 3.5). A person can still make items with `POST
   /api/board/items` (`server/routes/board.ts:77-97`).

### 3.2 The store

1. The file is `board.json` in the data folder (`store.ts:10`,
   `host.ts:56`). Its form is `{ version: 1, items, repeats }`, two-space
   JSON, mode `0o600` (`store.ts:53`). `repeats` is kept as read. No code
   uses it yet (`store.ts:33-34`).
2. The host reads the file on the first use and never again:
   `board ??= readBoardFile(file)` (`host.ts:62`).
3. `readBoardFile` returns an empty board for each failure: a missing file,
   a read error, bad JSON, a wrong shape, or `version` not 1
   (`store.ts:37-49`). It does not log, and it keeps no copy.
4. An item that fails the schema is left out (`store.ts:41-44`). The item
   schema keeps unknown keys (`z.looseObject`, `store.ts:13-28`).
5. Each change goes through `commit` (`host.ts:66-83`):
   1. It computes the new items.
   2. It writes the whole file with `writeFileAtomic`: a temporary file,
      `fsync`, then a rename (`store.ts:51-54`, `server/atomic.ts:53-81`).
   3. It replaces the cache.
   4. It tells each listener about each changed item. A listener that throws
      is logged and does not stop the others (`host.ts:78-82`).
6. A failed write throws before step 3. The cache does not change, and the
   caller gets the error.
7. The write is synchronous on the one event loop. It runs on every change,
   also a change with no effect.
8. `live()` runs on each `list`, `get`, `create`, `patch` and `remove`
   (`host.ts:86-93`). It calls `alive(groupId, threadId)` for each item of
   the file. An item whose room or thread is gone is removed from the file.
   `alive` is "the room thread exists in the store" (`wiring.ts:57-61`).
9. Settled items stay in the file for ever. Only a person's DELETE or the
   removal of the thread or the room removes one. The limit of 200 counts
   only open items of one room (`host.ts:155`).

### 3.3 The states and the moves

The moves are in `state.ts:115-131`. Each refused move gives 409
`board_bad_move` with "This item is {state}: it cannot be moved to {move}
now." (`state.ts:140`).

| Move | From | To | Who | Effect | Lines |
|---|---|---|---|---|---|
| `take` | `ready` | `working` | dispatcher | Holder = bot and now. `attempts` + 1. Clears question, result and later. Keeps `laterCount`. | `state.ts:120`, `:142-145` |
| `done` | `working` | `done` | person, dispatcher, holder bot | Clears holder, question and later. Sets the result. | `:121`, `:146-149` |
| `done` | `waiting`, `ready`, `needs_person` | `done` | person | the same | `:121` |
| `failed` | `working` | `failed` | dispatcher, holder bot | the same as `done` | `:122` |
| `ask` | `working` | `needs_person` | holder bot | Keeps the holder. Sets the question (1 to 2,000 characters). Clears later. | `:123`, `:150-156` |
| `later` | `working` | `working` | holder bot | Needs a note and a time ahead. Refused at `laterCount` 20. `laterCount` + 1. | `:124`, `:157-165` |
| `wake` | `working` with a later | `working` | dispatcher | Clears later. Holder time = now. No try counted. | `:125`, `:166-169` |
| `resume` | `needs_person` | `working` | dispatcher; at `fa1a92378` also the holder bot (changed after v0.1.187) | Clears question and later. Holder time = now. Can set a new later. | `:126`, `:170-173` |
| `release` | `working` | `ready` | dispatcher, holder bot | Clears holder, question and later. Keeps `attempts` and `forBotId`. | `:127`, `:174-177` |
| `release` | `needs_person` | `ready` | person, dispatcher; at `fa1a92378` also the holder bot (changed after v0.1.187) | the same | `:127` |
| `cancel` | each open state | `cancelled` | person, or the bot that made it | settles | `:128` |
| `reopen` | each settled state | `waiting` or `ready` | person | Clears holder, question, result, later and `laterCount`. `attempts` = 0. | `:129`, `:178-181` |

Two automatic changes:

1. **Promote:** on each commit, a `waiting` item whose needs are all `done`
   becomes `ready` (`state.ts:186-188`, `host.ts:133`).
2. **A need that failed or was cancelled readies nothing** (`state.ts:185`).
   Its dependants wait until a person reopens it, changes the needs, or
   removes it. `withoutItems` drops a removed item from each list of needs
   (`state.ts:191-195`).

The holder check is by bot id only:
`holds = actor.kind === "bot" && item.holder.botId === actor.botId`
(`state.ts:111`).

### 3.4 A person makes an item

`POST /api/board/items` (`routes/board.ts:77-97`):

1. The body must be a JSON object, else 400 "Send a JSON object."
2. The room must exist, must not be a private chat (DM), and the caller must
   see it. Else 404 "No such room." `board_not_found`.
3. A `threadId` that is not given means a new thread. A given thread must be
   a thread of that room, else 404 "No such thread in that room."
4. A member who writes needs at least "chat" access to each bot of the room
   whose level is not "none" (`routes/board.ts:55-62`). Else 403.
5. A room that is saving a credential refuses a new thread: 403 "This room is
   securely saving a credential. Try again when it finishes."
6. The first line is at most 20,000 characters, else 400.
7. `board.create` checks these, in this order (`host.ts:150-171`):
   - the room (404) and the thread (404).
   - one item for each thread (409 `board_exists` "That thread is already a
     board item.").
   - fewer than 200 open items in the room (409 `board_full`).
   - the title (one line, 1 to 120 characters), the labels and `forBotId` (a
     bot of the room).
   - the needs, with no loop (409 `board_cycle` "Those needs would make items
     wait for each other forever.").
8. Then it opens the thread, and only then writes the file
   (`host.ts:162-169`). If the write fails, the thread stays with no item.
9. The new thread has one line: the text, or the title. "no bot answers it"
   (`docs/team-board.md:105-107`). The answer is 201 `{ item }`.

There is no client id. The same POST sent two times makes two threads and two
items.

### 3.5 A bot makes items: `board_add`

`POST /api/internal/board/add` (`routes/board-tools.ts:107-168`):

1. The room is the room of the caller's thread, or a room named by id or name
   among the bot's own rooms (`routes/board-tools.ts:85-93`). Else 404 with
   the list of its rooms.
2. The bot must be a member of the room, else 403 "You can add items only in a
   room you are in." (`:110`).
3. The open items plus the new ones must be 200 or fewer, else 409
   (`:111-114`).
4. The route checks each entry before a thread opens (`:115-143`):
   - a key used two times gives 400.
   - the title and the labels.
   - `for` must name exactly one bot of the room, by id or name. (Changed
     in v0.1.194: else a department of the team, else a teammate who can
     see the room, `server/routes/board-tools.ts:116-127` at `26a102f16`.)
   - each need must be a key of this call or an item of this room.
5. The keys are put in order of their needs. A loop gives 409 (`:145-151`).
6. The items are made one at a time (`:152-165`). The first line of each
   thread is the brief or the title, written as the bot's own line
   (`wiring.ts:154-159`).
7. The answer is 201 with one line for each item: key, thread id, state,
   title.

A bad entry from the model gives no thread, because step 4 checks all
entries first. A save that fails in step 6 returns "Already added: ...", and
the items made before it stay (`:160-163`). The `key` is not stored, so a
retry of a call whose answer was lost makes a second set of items.

**When a bot splits work (changed in v0.1.187).** At `238f2c67e` the route
has a new first check, before step 1. A call from a thread that is already
an item, in any state, gets 409 "This thread is already one piece of work:
do it and finish with board_update instead of splitting it."
(`server/routes/board-tools.ts:108-109`). The check uses the thread of the
turn, not the chain of work. Each room turn of a Team Cloud also gets the
split line: split work only when a person asks, and "Never split a small
request or a piece you were handed" (`server/system-prompt.ts:315-316`,
`server/index.ts:9952`). No code checks that a person asked. The section
"Changes up to `238f2c67e`" has the full text.

### 3.6 A pass of the dispatcher

When a pass runs:

1. The dispatcher uses the shared due timer (`server/due-timer.ts`). Its
   `next()` gives the time of the next pass (`dispatcher.ts:170-183`):
   - now, while a `ready` item exists and no cap or hold applies.
   - the time of a `later`, for an item set aside.
   - the holder time plus 20 s, for a `working` item.
2. Each board change, each `bot` change of the store and each runtime node
   change pokes the timer (`dispatcher.ts:63`, `wiring.ts:104`,
   `server/index.ts:3873-3874`). A poke runs a pass at once when `next()` is
   already past (`due-timer.ts:72`).
3. When a pass ends and `next()` is still past, the timer runs again after
   15 s (`BOARD_RETRY_MS`, `due-timer.ts:88-90`). A shared 60 s clock also
   pokes each due timer (`due-timer.ts:21`, `:28`).
4. Thus, while one `ready` item cannot go to a bot, a pass runs each 15 s
   for ever.

One pass, `tick()` (`dispatcher.ts:154-167`):

1. Stop if a pass runs now or the board is off (`:155`).
2. Stop before `quietUntil`: 2 minutes after the dispatcher was built
   (`:52`, `:159`). The server builds it once at start
   (`server/index.ts:11371`). A `stop()` and `start()` for maintenance do not
   apply the quiet time again.
3. `reconcile`: the lease check (section 3.9). It runs also under a cap.
4. Stop while a cap holds (`:161`).
5. `wake`: items set aside whose time came (section 3.10).
6. `dispatch`: each `ready` item, oldest first, all rooms in one list
   (`:133-152`, `host.ts:141`):
   1. Skip the item if its start was refused less than 60 s ago, or if its
      thread works (`:135`).
   2. The candidates are the bots of the room in room order. `forBotId`
      keeps only that bot (`:136-137`). (Changed in v0.1.194: `takers()`
      also keeps only the bots of a `forDepartment`, and none for a
      `forPerson`, `server/board/dispatcher.ts:135-141` at `26a102f16`.)
   3. Skip each candidate that has no model (for 10 minutes), that is not
      free, or that holds an active item anywhere (`:139-146`).
   4. A cap on the bot stops the whole pass (`:141`).
   5. `take` the item, then start the turn, then go to the next item
      (`:147-149`).

The pass has no `await`. In one process, a second pass cannot run in the
middle of the first, and `take` works only from `ready` (`state.ts:120`).
Two bots cannot take one item in one process. Nothing locks `board.json`
against a second process.

The cost of one pass:

- Each `board.list()` runs `live()` over each item of the file.
- `holdsActive(deps.board.list({ state: "working" }), botId)` runs for each
  pair of a ready item and a candidate bot (`dispatcher.ts:121`, `:140`).
- `activeGroupTurnForBot` loops over each room and each speaker
  (`server/index.ts:4407-4425`).

### 3.7 A free bot

`botFree(botId, groupId, threadId)` is true when all of these are true
(`server/index.ts:11371`):

1. The bot and the room exist, and the bot is not hidden (archived).
2. The bot is not busy in any thread (`bot.busy`).
3. The bot has no approval grant that waits.
4. The bot is not paused, and its starter plan does not stop it.
5. The bot is not held in this room.
6. The account of its engine is not being changed.
7. The room member lock does not hold the bot in another room thread.
8. The bot has no room turn and is no room speaker
   (`activeGroupTurnForBot`, `server/index.ts:4407-4425`). At `54a74441f`
   it is built on `groupTurnsForBot`, which also reads the live room
   operations, and `botFree` calls it with no thread, so a room turn in
   any thread still counts (`server/index.ts:4422-4433`, `:11353`). The
   rule of `botFree` does not change, but a room can now run the bot in
   several room threads at once (changed in v0.1.190).

The dispatcher adds one more rule: the bot holds no active item. An item is
active when it is `working` and not set aside (`dispatcher.ts:67-68`). An
item that waits on a person, or is set aside, does not count. Thus the bot
can take other work meanwhile.

All of these values are in memory. The threads research has "the thread is
the unit of busy" for direct turns ([`threads.md`](threads.md) section 1).
The board uses the older rule, "busy as a flag of the bot".

### 3.8 How the turn starts

1. The dispatcher builds the brief (`wiring.ts:67-76`):
   - **take:** "server.board.brief" with the bot name, the title and the
     first text line of the thread, cut to 2,000 characters
     (`BRIEF_TEXT_MAX`, `wiring.ts:17`). For each need, "- {title}: {result
     or state}" under "server.board.briefNeeds".
   - **wake:** "server.board.wake" with the bot name, the title and the note.
2. The template starts with "@{bot}" (`src/locales/en.json:447`, `:449`).
3. `startTurn` calls `startGroupTurn(groupId, text, ..., "chat", ...,
   { threadId, mentions: [botId], trigger: { kind: "bot", botId }, sender })`
   (`server/index.ts:11371`). The sender is "Board"
   (`en.json:446`). At `238f2c67e` the sender is "Handoff", and the brief
   says "This piece of work is yours" (`src/locales/en.json:454-455`)
   (changed in v0.1.187).
4. `startGroupTurn` appends the brief to the thread as a `role: "user"` line
   (`server/index.ts:10645-10656`). Each take and each wake adds one line.
5. It finds who answers with `roomResponders` (`server/index.ts:10674`).
   That function reads each `@` name in the text (`server/store.ts:217-240`).
   `mentions: [botId]` only settles a name that two bots share
   (`shared/room-mentions.ts:34-36`).
6. It registers the room turn operation at once
   (`server/index.ts:4076-4095`). The thread is "working" before the pass
   ends.
7. The run waits on the promise chain of the thread
   (`server/index.ts:10746-10817`). The member turn
   (`runClaimedGroupMemberTurn`, `server/index.ts:9468`) writes a runtime
   root row with `coordinator.beginTurn` (`:9781-9786`). It has the room
   turn timeout by progress (`:10084-10089`). The room research file has
   these limits ([`bot-coordination.md`](bot-coordination.md) sections 3.4
   and 3.7).
8. A board turn has the trigger of a bot. So it hands no skill shares to
   the bots that it names. It can still write its own skills
   (`server/agents-turn.ts:117-121`, `server/index.ts:10738` at
   `238f2c67e`) (changed in v0.1.187, `b0399509e`).

The brief is a template filled with stored fields. Some of those fields are
model output:

- the first line of a thread that `board_add` opened is the bot's brief
  (`wiring.ts:154-159`).
- `need.result` is the text of another bot's `board_update`.
- the wake note is the bot's own `later` note, or a person's inbox answer.

If that text has "@everyone" or "@OtherBot", `roomResponders` adds those bots
to the turn (`server/store.ts:225-234`).

### 3.9 The lease and the three tries

1. `take` writes `working`, the holder and `attempts + 1` to the file
   (`state.ts:142-145`). Then the turn starts.
2. A start that throws (for example, the thread is gone) is logged. The item
   is held 60 s, and `lost()` runs (`dispatcher.ts:94-103`).
3. `reconcile` runs at the start of each pass (`dispatcher.ts:106-112`). For
   each active `working` item whose holder took it 20 s ago or more
   (`BOARD_LEASE_MS`), it asks `threadWorking`.
4. `threadWorking` is true while the thread has a room speaker, a room turn
   operation, or a queued line of a person
   (`server/index.ts:3480-3489`, `wiring.ts:83`).
5. When the thread is idle, `lost()` runs (`dispatcher.ts:80-83`):
   - `attempts >= 3`: `failed`, with the result "Stopped after 3 tries: each
     turn ended without finishing the item." (`en.json:450`).
   - else `release`: back to `ready`, `attempts` kept.
6. The same pass then runs `dispatch`. The item can go to a different bot at
   once.

What the dispatcher does not know:

- It gets no result and no event from the turn. A good end, an error, a
  stop, a timeout and a turn that never started all look the same. In each
  case the item is `working`, and the thread is idle.
- `startGroupTurn` can return without a throw and without a turn, when no
  bot answers (`server/index.ts:10695-10712`). A member wait can also skip
  the bot (`server/index.ts:4302-4347`). Each case spends a try.
- A refused start spends a try, because `take` counted it first.
- Talk of a person in the thread keeps it "working". The lease then has no
  limit (`wiring.ts:83`, `dispatcher.ts:135`).
- A `working` item with no holder is skipped by `reconcile`
  (`dispatcher.ts:108`) and stays stuck. Only a damaged file can make one.

### 3.10 Set aside: `later` and `wake`

1. The holder calls `board_update` with `move: "later"`, `minutes` and a note
   (`routes/board-tools.ts:206-217`).
2. The route rounds `minutes`. It must be 1 to 1,440, else 400. The note must
   not be empty, else 400.
3. If `laterCount >= 20`, the route moves the item to `failed` with "Set aside
   20 times without finishing, so it stopped." (`en.json:451`). It answers 409
   "This item was set aside 20 times, the most it may be, so it is now
   failed. Say so in one line and stop." (`:210-213`). The state machine has
   the same limit as a second check (`state.ts:162-163`).
4. Else the item stays `working` with its holder. It gets `later = { at,
   note }`, and `laterCount + 1` (`state.ts:157-165`). One minute is
   `60,000 × timeScale` ms (`wiring.ts:147`).
5. An item set aside is not active. Its bot can take other items.
6. In each pass, `wake` looks at each item whose time came
   (`dispatcher.ts:115-130`):
   - If its bot left the room, `release` (any bot of the room can take it).
   - Else wait until the bot is free, holds no active item, and the thread is
     idle. A cap stops the pass. A bot with no model is skipped.
   - Then `wake` (holder time = now, no try counted) and start the turn with
     the note.
7. `laterCount` is kept by `release` and `take`. Only `reopen` clears it. The
   limit of 20 is for the life of the item, not for each try.
8. A wake turn that ends with no move is lost 20 s later, like a take. It
   then counts one more try (`state.ts:168`, `dispatcher.ts:106-112`).

### 3.11 A question to a person

1. The holder calls `board_update` with `move: "ask"` and the question
   (`routes/board-tools.ts:198-205`). The item must be `working` and held by
   this bot, else 409.
2. The person is `person` (a name or an email), else the person who made the
   item. A bot-made item with no `person` asks nobody.
3. The route first posts the question in the thread as the bot's line, and
   sends it to the inbox of that person (`wiring.ts:161-168`).
4. Then it moves the item to `needs_person`. If that move fails, the question
   is already sent, and the item stays `working`. At `238f2c67e` the move
   also keeps the name of the asked person, `question.name`
   (`server/routes/board-tools.ts:205`, `server/board/state.ts:155`)
   (changed in v0.1.187).
5. The room thread shows "waiting on you" while the item is `needs_person`
   (`wiring.ts:91-99`). The sidebar shows it through
   `src/lib/room-threads.ts:33-34`. At `238f2c67e` the server still marks
   the thread for each viewer, but the room feed hides the mark when the
   question is for another person
   (`src/components/room-feed/RoomFeedView.tsx:47-48`). The sidebar list of
   room threads still shows it (`src/components/SidebarGroupThreadList.tsx:26`)
   (changed in v0.1.187).
6. The bot is free again. It can take other items.
7. A person's chat line in that thread goes to the holder. The server puts
   "@Bot " in front unless the line names the bot (`wiring.ts:114-120`). The
   line starts the holder's turn, and `personReplied` resumes the item
   (`server/routes/channels.ts:509-527`, `dispatcher.ts:209-212`).
8. An answer from the inbox comes as the bot's relay line and starts no turn.
   `answered` resumes the item with a later at "now" and the answer as the
   note (`wiring.ts:105-110`, `dispatcher.ts:215-221`). `wake` starts the
   holder when it is free.
9. An item that waits on a person has no time limit. The state machine lets
   the dispatcher release it, but the dispatcher never does
   (`state.ts:127`). At `fa1a92378` the holder bot can withdraw the
   question with `resume` or `release` (`state.ts:126-127`). Nothing else
   ends the wait (changed after v0.1.187).

Step 7 does not check `botFree` or `holdsActive`. The bot can then hold two
active items. `dispatcher.test.ts:238-249` shows this state.

### 3.12 Settle, release, labels and the list

`board_update` with `done`, `failed` or `release`
(`routes/board-tools.ts:218-230`):

1. The item is `item` from the body, or the caller's thread
   (`:189`). The item must be in a room of the bot, else 404 (`:190-193`).
2. The state machine checks the move. `done` and `failed` need the holder
   and `working`. Else 409 (`state.ts:121-122`).
3. The text of `done` or `failed` is the result, up to 2,000 characters.
   Empty text gives no result.
4. The answers: "Marked done; items waiting on it are ready now. End your turn
   with a short summary.", "Marked failed. End your turn with one line on
   why.", "Handed back; another free bot of the room may take it. End your
   turn." At `fa1a92378` the move `resume` answers "Your question is
   withdrawn and the item is yours again. Carry on and settle it.", and the
   labels call is at `:227` (`server/routes/board-tools.ts:223`, `:231`)
   (changed after v0.1.187).
5. A call with only `labels` replaces all labels of the item. It has no
   holder check and no state check (`:224`, `host.ts:115`). Any bot of the
   room can change the labels of any item of the room.

The holder check is by bot id. The holder bot can settle the item from a
turn in a different thread, if it names `item`.

The bot cannot cancel through the tool. The tool has no `cancel` move, but
the state machine lets the bot that made an item cancel it (`state.ts:128`).

`board_list` (`routes/board-tools.ts:170-186`):

1. It reads all items, then keeps the items of the bot's rooms (`:179`).
2. It shows the newest 60 with "The newest 60 of N:" (`:51`, `:181-185`).
   Settled items are in the list. An old open item can be hidden behind newer
   settled items.
3. Each line: thread id, state, title, holder, `for`, needs, labels, the
   question (160 characters) and the result (200 characters)
   (`:95-105`).

### 3.13 A person changes or removes an item

1. `GET /api/board[?groupId=]` returns each item that the caller can see,
   all states, oldest first. It has no paging (`routes/board.ts:73-76`). At
   `238f2c67e` it also returns `you`, the person key of the caller
   (`server/routes/board.ts:75`) (changed in v0.1.187).
2. `PATCH /api/board/items/:threadId` (`routes/board.ts:98-123`) takes
   `move` (`cancel`, `reopen`, `release`, `done`), `title`, `labels`,
   `needs`, `forBotId` and `result`. The move comes first, then the fields,
   in one commit (`host.ts:109-135`).
   - `needs` changes only in `waiting` or `ready`. Else 409 "Change what an
     item needs only before a bot takes it."
   - `result` changes only on a settled item.
3. A person may mark an item `done` or `cancelled` while its turn runs. The
   bot's next `board_update` then gets 409, and what the bot found is not
   saved.
4. `DELETE /api/board/items/:threadId` removes the item in each state, also
   `working` (`routes/board.ts:104-107`). The thread stays. The running
   turn's next `board_update` gets 404.

### 3.14 Restart, crash, maintenance and sleep

1. At start, the board starts after the engines are read, inside the move
   freeze (`server/index.ts:15131-15133`; `:14795` at `551b3a887f`, see
   "Changes up to `551b3a887f`", item 4; `:14768` at `3597bf62b6`, see
   "Changes up to `3597bf62b6`", item 3).
2. The file keeps each item with its state, holder, `attempts`, `later` and
   `laterCount`. The memory of the dispatcher is lost: `skipBot`,
   `holdItem`, `cappedUntil` (`dispatcher.ts:52-61`).
3. The room turn maps are in memory, so each thread is idle after a restart
   (`server/index.ts:3471-3472`). `bot.busy` is reset at load
   (`server/store.ts:316-317`).
4. For 2 minutes nothing starts and no lease is checked. "the runtime re-runs
   a room turn a restart cut, and owns those minutes" (`dispatcher.ts:5-6`).
5. After that time:
   - If the runtime ran the cut turn again, the thread works and the item
     stays with its bot (`dispatcher.test.ts:171-184`).
   - Else `reconcile` releases the item, or fails it at the third try. The
     next `dispatch` gives it to a free bot.
6. A crash between `take` and the start of the turn leaves `working` with no
   turn. It spends one try after the quiet time.
7. `start()` shows "waiting on you" again for each `needs_person` item
   (`wiring.ts:181-185`).
8. An item set aside keeps its time. A sleeping Cloud wakes for it through
   `nextDueAt` (`dispatcher.ts:201-207`, `server/index.ts:15114`; `:14776`
   at `551b3a887f`; `:14749` at `3597bf62b6`). A `ready`
   item gives no wake time unless a cap holds.
9. Maintenance stops the board with the other timers, and starts it again
   (`server/index.ts:11893-11901`; `:11860-11868` at `551b3a887f`, see
   "Changes up to `551b3a887f`", item 4; `:11840-11848` at `3597bf62b6`,
   see "Changes up to `3597bf62b6`", item 3).

### 3.15 Caps and models

1. `capped(botId)` checks the monthly spend limit, then the usage cap of the
   bot (`server/index.ts:11371`). A cap error gives `{ resetsAt }`. Each other
   error counts as "not capped".
2. When one bot is capped, `cappedUntil` holds the whole board until the reset
   time, at least 15 s (`dispatcher.ts:86-92`). No try is counted, because
   the check comes before `take`. "the pause is the whole board's"
   (`dispatcher.ts:85`).
3. The spend limit is one limit for all bots. A usage cap is for one bot. The
   reference project pauses all rooms for both.
4. `modelReady(botId)` needs the model instance, a policy that allows it, and
   an engine that is not signed out. A bot with no model is passed over for 10
   minutes in `dispatch` (`dispatcher.ts:142-145`). In `wake` it is only
   skipped for that pass.

### 3.16 Who may do what

1. **Person routes:** only a signed-in team person with an email
   (`auth.kind === "session" && auth.session.email`,
   `server/index.ts:11371`). Else 403 "Sign in to the team to use its board."
   (`routes/board.ts:69`). The routes are in the client list
   (`server/request-auth.ts:515-519`, at `:544-548` at `eb9059671`). A local request with no session gets
   403 on a Team Cloud (`server/request-auth.ts:42-60`, `:747-750`).
   (Lines changed after v0.1.198: at `741b0e8684` the board entries are
   `:573-577`, the list `SERVICE_ALLOW` is `:43-68` with its comment, and the
   check is `:818-821`. See item 4 of "Changes up to `741b0e8684`".)
2. A person sees an item only when they see its room and its thread
   (`routes/board.ts:70-71`). A hidden item gives the same 404 as a missing
   one. Since v0.1.193 the people list of a department gives its people
   "chat" (a Lead "edit") on the bots of that department, and the sight of
   its department group (`server/bot-visibility.ts:249`, `:291` at
   `eb9059671`). The write check of the board reads that level
   (`server/routes/board.ts:55-60`) (changed in v0.1.193).
3. **Tool routes:** the bearer of the turn says which bot and which thread
   call (`server/index.ts:12716-12747`, `:13272`). The capability must be of
   kind "agents" and the current turn of that thread
   (`server/index.ts:1762-1784`, `:12760-12774`). A token of an ended turn
   gets 401. Body ids that disagree get 403.
4. The MCP server refuses a tool that the turn does not list with "Unknown
   tool" (`server/drivers/agents-mcp.ts:60-64`). On the HTTP form, the
   `OMB_TEAM_BOARD` value comes in a request header
   (`server/routes/own-mcp-http.ts:22-31`). Thus the route's `on()` is the
   real lock. At `238f2c67e`, `on()` is only "a Team Cloud"
   (`server/board/wiring.ts:49`) (changed in v0.1.187).
5. A bot reaches only the items of its rooms (`routes/board-tools.ts:190-193`).
   It can add items, list items, and change labels of each item there.

### 3.17 The three tools

The tool file is `server/drivers/agents-board-tools.ts`. Each tool is a POST
to `/api/internal/board/{add|list|update}` with the arguments of the model
(`:8-13`). A good answer gives `{ text }`. A bad one gives the route's
`error`, or "The board did not answer. Try again shortly.", as an error
(`:12`).

| Tool | Description (exact) | Schema |
|---|---|---|
| `board_add` | "Add work items to a room's board, each on a new thread; the server gives ready ones to free bots of the room." | `room?`, `items` (at most 15) of `{ key, title (≤ 120), brief?, needs?, labels?, for? }` |
| `board_list` | "The board items of your rooms, with state, holder and needs." | `room?`, `state?` (the seven states) |
| `board_update` | "Settle the board item you hold (default: this thread's): done or failed with text as the result, ask a person (text = question), later (look again in minutes; text = note) or release it." | `item?`, `move?` (5 moves; 6 with `resume` at `fa1a92378`, changed after v0.1.187), `text?` (≤ 2,000), `person?`, `minutes?` (1 to 1,440), `labels?` |

At `238f2c67e` the three descriptions are shorter, and the schemas do not
change. The section "Changes up to `238f2c67e`" has the new text
(`server/drivers/agents-board-tools.ts:20`, `:49`, `:61`) (changed in
v0.1.187). At `fa1a92378` the description of `board_update` ends with
"later (minutes; text = note), resume a question you no longer need, or
release." (`:61`, `:67`) (changed after v0.1.187).

1. The proxy checks only the length, number and count limits of the schema
   (`server/drivers/agents-schema.ts:99-102`). It does not check `required`,
   `enum` or types. The route checks them with zod `.strict()` schemas
   (`routes/board-tools.ts:54-73`).
2. The route has limits that the tool schema does not show:
   - `key`: 1 to 40 characters.
   - `brief`: up to 20,000 characters.
   - `needs`: up to 10.
   - `room`, `for` and `item`: up to 200 characters.
   - `person`: up to 254 characters.
3. No description tells the model about the 3 tries or the limit of 20.
4. Only `board_list` is a reviewed read-only tool
   (`server/agent-tool-policy.ts:19`).
5. The tools are listed when `profile.board` is true
   (`server/drivers/agents-catalog.ts:864`). That comes from `OMB_TEAM_BOARD`
   (`server/agents-turn.ts:48`, `agents-catalog-profile.ts:62`). They are in
   rooms and in one-to-one chats, for a Chief and for each other bot. At
   `238f2c67e`, `OMB_TEAM_BOARD` is "1" on each turn of a Team Cloud
   (`server/index.ts:1804`, `server/drivers/agents-catalog.ts:885`)
   (changed in v0.1.187).
6. They are in `CORE_TOOLS` (`agents-tool-groups.ts:35`). The tool groups of
   a bot cannot remove them.
7. They sit after `check_back`, in the middle of the catalog
   (`agents-catalog.ts:655`). With a provider limit on the tool count, the
   list is cut by order, so the board tools can be cut while calls still work
   (`server/tool-count-limit.ts:21-23`).
8. A board call has no client time limit (`agents-client.ts:17-29`). A
   connection error comes back as an error result
   (`server/drivers/agents-mcp.ts:72-75`). (Changed after v0.1.198: a
   reply with a 2xx status and a body that is not a JSON object is now an
   error result too. See item 1 of "Changes up to `741b0e8684`".)

The cost on the tool list:

| Engine form | Without the board | With the board | Source |
|---|---|---|---|
| Each tool listed (team profile) | 65 tools, 71,959 bytes | 68 tools, 74,014 bytes | `agents-catalog-goldens/profiles.json:1880` |
| Each tool listed (room profile) | 48 tools, 57,447 bytes | 51 tools, 59,502 bytes | `profiles.json:1954` |
| Claude, tools deferred | 1,721 deferred bytes | 1,794 deferred bytes (names only) | `agents-claude-defer.test.ts:30-31` |
| Bridged engine | 19,171 bytes | 19,208 bytes, no new entry | `bridged.profiles.json:736` |

At `238f2c67e` the board part is 1,992 bytes. The tool `chat_folders`
(`b01e838f0`) adds one tool to the team profiles (changed in v0.1.187):

| Engine form | Without the board | With the board | Source at `238f2c67e` |
|---|---|---|---|
| Each tool listed (team profile) | 66 tools, 72,953 bytes | 69 tools, 74,945 bytes | `profiles.json:1195-1196`, `:1908-1909` |
| Each tool listed (room profile) | 48 tools, 57,438 bytes | 51 tools, 59,430 bytes | `profiles.json:1601-1602`, `:1983-1984` |
| Claude, tools deferred | 1,747 deferred bytes | 1,820 deferred bytes | `agents-claude-defer.test.ts:30-31` |
| Bridged engine | 19,200 bytes | 19,237 bytes | `bridged.profiles.json:469-470`, `:736-737` |

At `fa1a92378` the two board profiles have 74,993 and 59,478 bytes, and the
board part is 2,040 bytes (`profiles.json:1908-1909`, `:1983-1984`). The
other rows do not change (changed after v0.1.187). At `54a74441f` each
profile is 42 bytes larger, because of the description of `publish_page`:
75,035 and 59,520 with the board, 72,995 and 57,480 without it, 19,242
and 19,279 in the bridged lists. The board part is still 2,040 bytes and
37 bytes (changed in v0.1.190). (Changed in v0.1.194: the board part is
2,089 bytes from `f14e7def1e` on, and still at `741b0e8684`. See item 2 of
"Changes up to `741b0e8684`".)

### 3.18 History

1. `05384419c` (2026-11-24, merged as #7355): the items, `board.json`, the
   state machine, the person routes, the live frame and the switch. 28 files,
   1,498 lines added.
2. `07e6de9c6` (2026-11-25, #7411): the dispatcher, `later`, the three tools,
   the end-to-end test, the launcher and the verification document. 40 files,
   1,836 lines added. It squashes ten commits. Three of them fix the lease:
   - an item set aside whose bot left the room is handed back.
   - bots whose engine is refused or signed out are skipped.
   - a person's line queued behind a turn keeps the thread "working"
     (`wiring.ts:83`).
3. The first document said "Bots taking items, the bot tools, the Board page
   and repeating items come later." The second commit removed the Board
   page from that promise. The text now is "There is no Board page"
   (`docs/team-board.md:11-13`).
4. No later commit changes the logic of the board. The release notes of
   v0.1.181 and v0.1.182 do not name it. At `238f2c67e` this is no longer
   true: `c01144826` (2026-11-27, #7719, in v0.1.186) removes the switch,
   adds the split line, refuses a split inside an item, keeps the name of
   the asked person, and shows one status for each work thread (changed in
   v0.1.187).

**How it differs from the plan of 2026-08-31.**
[`team-structure.md`](team-structure.md) section 3.12 analyzed that plan.
None of it was built, and the board does not cite it.

| Part | Plan of 2026-08-31 | Team Board |
|---|---|---|
| Unit | a work item for each delegation, with an id, a parent and a depth | one item for each room thread, keyed by the thread id |
| Owner | `ownerBotId` at creation | None at creation. The first free bot, or `forBotId`. |
| States | queued, running, blocked, done, failed, cancelled | waiting, ready, working, needs_person, done, failed, cancelled |
| Order | a tree by `parentId` | `needs` between items of one room |
| Deadline | `dueAt` | None. Only `later`. |
| Artifacts | files, links, threads | a result text of up to 2,000 characters |
| Supervisor, reviewer | a supervisor flag and a reviewer stage | None. A review is another item that needs the draft. |
| Limit | 3 delegations at the same time | One active item for each bot. 200 open items for each room. |
| Who starts the work | the bot that delegates | the server, as unattended work |
| Data | `work-items.json` | `board.json`, the same file pattern |
| UI | a board tab with columns | none. At `238f2c67e`, one status on each work thread (changed in v0.1.187) |
| Where | each install | a Team Cloud only |

What replaced the delegation plan was the job runtime of v0.1.108
([`bot-coordination.md`](bot-coordination.md) section 3.25). The board does
not build on the runtime for its own state. Its turns are room turns, and a
room turn writes a runtime root row (`server/index.ts:9781-9786`).

## 4. The data

### 4.1 The item

`BoardItem` (`packages/phone-protocol/src/board.ts:38-63`). `shared/board.ts`
only exports this file again.

| Field | Type | Meaning |
|---|---|---|
| `threadId` | string | the id of the item and of its room thread |
| `groupId` | string | the room |
| `title` | string | one line, 1 to 120 characters |
| `state` | one of seven | section 3.3 |
| `needs` | string[] | thread ids of items of the same room, up to 10 |
| `labels` | map of string to string | up to 12 |
| `forBotId` | string? | only this bot may take it |
| `forPerson` | `{ key, name }`? | a person's piece: no bot takes it (changed in v0.1.194, `packages/phone-protocol/src/board.ts:52` at `26a102f16`) |
| `forDepartment` | string? | only a bot of this department takes it (changed in v0.1.194, `:54` at `26a102f16`) |
| `holder` | `{ botId, since }`? | set while `working` or `needs_person` |
| `attempts` | number | "Times a bot took it since it was made or last reopened" |
| `question` | `{ text, askedAt, person? }`? | while `needs_person`. At `238f2c67e` it also has `name?`: "That person's name when they were asked, for showing whom the item waits on." (`packages/phone-protocol/src/board.ts:22-23`) (changed in v0.1.187) |
| `later` | `{ at, note }`? | while set aside |
| `laterCount` | number? | the times it was set aside |
| `result` | string? | up to 2,000 characters, on a settled item |
| `createdBy` | `{ kind: "person" \| "bot", id, name }` | who made it |
| `createdAt`, `updatedAt` | number | times |

There is no lease id, no turn id, no expiry and no version on the item.

### 4.2 The limits

`BOARD_LIMITS` (`board.ts:65-84`) and the route limits
(`routes/board-tools.ts:51-73`):

| Limit | Value |
|---|---|
| `titleMax` | 120 |
| `textMax` (first line, brief) | 20,000 |
| `needsMax` | 10 |
| `labelsMax` | 12 |
| `labelKeyMax` | 32, pattern `/^[a-z0-9_-]{1,32}$/` (`board.ts:87`) |
| `labelValueMax` | 80 |
| `resultMax` | 2,000 |
| `questionMax` (also the `later` note) | 2,000 |
| `openPerRoom` | 200 |
| `itemsPerCall` | 15 |
| `laterMinutesMax` | 1,440 |
| `latersMax` | 20 |
| `triesMax` | 3 |
| `LIST_MAX` of `board_list` | 60 |
| `BRIEF_TEXT_MAX` | 2,000 (`wiring.ts:17`) |

### 4.3 The times

| Constant | Value | Source |
|---|---|---|
| `BOARD_QUIET_MS` | 2 minutes | `dispatcher.ts:12` |
| `BOARD_LEASE_MS` | 20 s | `dispatcher.ts:14` |
| `BOARD_MODEL_SKIP_MS` | 10 minutes | `dispatcher.ts:16` |
| `BOARD_START_RETRY_MS` | 60 s | `dispatcher.ts:18` |
| `BOARD_RETRY_MS` | 15 s | `dispatcher.ts:20` |
| A cap with no reset time | 1 hour | `server/index.ts:11371` |
| A `later` minute | 60 s | `wiring.ts:147` |

`OMB_BOARD_TIME_SCALE` multiplies each time. The wiring accepts a value above
0 and up to 1,000 (`wiring.ts:45`, `:52`). A comment says "only tests set
it", but it is an environment variable that the server reads
(`server/index.ts:11371`).

### 4.4 The file

`board.json` in the data folder: `{ "version": 1, "items": [...], "repeats":
[...] }` (`store.ts:29`, `:53`). One file for all rooms. Written whole on each
change, owner-only. Section 3.2 has the read and write rules.

### 4.5 The memory

Kept only in memory, and lost at a restart:

- the cache of the file (`host.ts:59`).
- `skipBot`, `holdItem`, `cappedUntil`, `quietUntil`, `running`
  (`dispatcher.ts:52-61`). The two maps are never pruned.
- the room turn maps that `threadWorking` reads
  (`server/index.ts:3471-3472`).
- each value that `botFree` reads (section 3.7).

### 4.6 The wire

- `BoardItemCreateBody`, `BoardItemPatchBody`, `BoardListResponse`,
  `BoardItemResponse` (`board.ts:93-122`). At `238f2c67e`
  `BoardListResponse` also has `you?`: "The caller's person key, as an
  item's `question.person` names whoever was asked."
  (`packages/phone-protocol/src/board.ts:120-121`) (changed in v0.1.187).
- At `238f2c67e` a client reads the list and the frame: the room feed of a
  Team Cloud (`src/components/room-feed/use-room-work.ts:20-39`) (changed
  in v0.1.187).
- The live frame `{ kind: "board.item", groupId, threadId, item | null }`
  (`board.ts:126-131`). `null` means removed. It goes only to people who see
  the thread (`wiring.ts:62`).
- `wire.ts` has types only. It has no schema check and no protocol version.
  The frame is one member of `ServerFrame` (`wire.ts:4`, `:998`).

### 4.7 The server lines

From `src/locales/en.json:446-452`:

| Key | Text |
|---|---|
| `server.board.sender` | "Board" |
| `server.board.brief` | "@{bot} This board item is yours: \"{title}\".\n\n{text}\n\nIt is done when the work above is finished and you can say what came of it. Finish with board_update: done or failed (text: what came of it), ask (text: your question for a person), later (minutes and a note, to look again then) or release (to hand it back)." |
| `server.board.briefNeeds` | "What it waited on:\n{results}" |
| `server.board.wake` | "@{bot} Back to the board item \"{title}\": {note}\n\nFinish with board_update: done, failed, ask, later or release." |
| `server.board.stopped` | "Stopped after {count} tries: each turn ended without finishing the item." |
| `server.board.tooManyLaters` | "Set aside {count} times without finishing, so it stopped." |
| `server.board.askTitle` | "{bot} asks you about \"{title}\"" |

At `238f2c67e` these lines are at `src/locales/en.json:454-460`. Three of
them change (changed in v0.1.187):

| Key | Text at `238f2c67e` |
|---|---|
| `server.board.sender` | "Handoff" |
| `server.board.brief` | "@{bot} This piece of work is yours: \"{title}\". ..." (the rest is the same) |
| `server.board.wake` | "@{bot} Back to \"{title}\": {note}\n\nFinish with board_update: done, failed, ask, later or release." |

The new strings of the room feed are `room.feed.splitHint` and the eight
`room.work.*` statuses (`src/locales/en.json:12238-12246`).

## 5. The UI

The points below are at `140172d88`. Commit `c01144826` changed this
section, and the part "The UI at `238f2c67e`" after the list gives the UI
now.

1. There is no board page, list, column view or panel. A search of `src/`,
   the apps, the packages and the desktop shell finds no client that calls
   `/api/board` or reads the `board.item` frame. The document says so: "There
   is no Board page" (`docs/team-board.md:11`). At `238f2c67e` there is
   still no page, but the room feed calls `GET /api/board?groupId=` and
   reads the `board.item` frames
   (`src/components/room-feed/use-room-work.ts:25`, `:31`) (changed in
   v0.1.187).
2. **Settings → Features** had a "Board" row (`FeaturesPage.tsx:12`, `:53`).
   The label was "Board" (`en.json:12132`). The line under it was "Track
   work in group chats as items with a state, labels and what each one
   waits for" (`en.json:12133`). At `238f2c67e` the row, its strings and
   the `teamBoard` feature are gone. The page has three rows
   (`src/components/settings/pages/FeaturesPage.tsx:49-51`), and `Feature`
   is `"skillBurger" | "threadTabs" | "suggestedReplies"`
   (`src/lib/use-feature.ts:6`). At `54a74441f` the page has five rows: the
   new ones are "Skills library" (Advanced mode only) and "Promotional
   messages" (`FeaturesPage.tsx:54-58`, `use-feature.ts:6`). It still has
   no Board row (changed in v0.1.190). A server that still sends the key shows no
   row (`src/components/settings/SettingsWindow.test.ts:320-323`) (changed
   in v0.1.187).
   - At `140172d88` the row showed only when `GET /api/config` had the
     key, which was only on a Team Cloud (`FeaturesPage.tsx:19`, `:23`).
   - The Features page is only for an Owner or Admin
     (`SettingsWindow.test.ts:330-332`).
   - At `140172d88` the switch saved with `PATCH /api/config`
     (`FeaturesPage.tsx:29-30`).
   - At `140172d88`, `useFeature("teamBoard")` gave the state of the row
     (`FeaturesPage.tsx:18`, `use-feature.ts:11`). Nothing else in the
     client read the switch. At `238f2c67e` nothing replaces it. The UI
     reads only "is this a Team Cloud" (`config.team`,
     `src/components/room-feed/use-room-work.ts:20`) (changed in v0.1.187).
3. The line under the switch did not say that the server will start bots
   by itself, which costs money. At `238f2c67e` there is no switch and no
   line, and the board is on with no choice of a person (section 3.1)
   (changed in v0.1.187).
4. A person sees an item only in three places:
   - as an ordinary room thread, with the Board line in it.
   - as "waiting on you" on the room thread (`wiring.ts:91-99`.
     `src/lib/room-threads.ts:33-34`.
     `src/components/SidebarGroupThreadList.tsx:26`).
   - as an inbox entry titled "{bot} asks you about \"{title}\""
     (`en.json:452`).

   At `238f2c67e` a person also sees the status on the feed row, the
   status in the heading of the open thread, the hint of an empty feed, and
   a page that a bot draws with `show_html` when a person asks (changed in
   v0.1.187).
5. The state, `attempts`, the needs and the result are visible only through
   the API. A failed item shows only in its thread. At `238f2c67e` the
   state shows as one status, and a failed item shows "Stopped" on its row.
   `attempts`, the needs, the result and the labels are still visible only
   through the API (`src/lib/room-work.ts:24-47`) (changed in v0.1.187).
6. The phone app's source is not in the clone (section 9).

**The UI at `238f2c67e`.** The entry points to the board for a person:

1. The status on the row of the room feed
   (`src/components/room-feed/RoomFeedRow.tsx:155-157`).
2. The status in the heading of the open room thread
   (`src/components/room-feed/ThreadPanelHeading.tsx:76-84`).
3. The hint of an empty room feed on a Team Cloud: "Ask a bot to split big
   work into threads." (`src/components/room-feed/RoomFeedView.tsx:188`,
   `src/locales/en.json:12238`).
4. The room thread, with the "Handoff" line of the brief
   (`src/locales/en.json:454`).
5. The inbox entry "{bot} asks you about \"{title}\""
   (`src/locales/en.json:460`).
6. The "waiting" mark on the feed row and on the sidebar row of the thread
   (section 3.11).
7. When a person asks, a page that a bot draws with `show_html` from
   `board_list` (`server/system-prompt.ts:316`). This is model output, not
   a view of the client. An end-to-end test shows it
   (`scripts/testing/work-status-ui.e2e.test.ts:218-234`).

The feed exists only where `roomFeedEnabled` is true and the window is wide
(`src/lib/room-feed.ts:12-13`). The section "Changes up to `238f2c67e`" has
the table of statuses.

## 6. The tests

| Test | What it proves | Lines |
|---|---|---|
| `server/board/state.test.ts` | Each actor, state and move outside the allowed table gives 409. It tests each move, the needs and promote, and the limits of title, labels and result. It tests `later` up to 20, and `wake`. | 34-229 |
| `server/board/store.test.ts` | A round trip keeps the data. The mode is `0o600`. No temporary file stays. A missing, bad or newer file reads as empty. A bad item is left out. | 24-56 |
| `server/board/host.test.ts` | It tests create, the limit of 200, promote and field patches. A refused change writes nothing. It tests remove, and the drop of items of a deleted thread. The next change replaces a corrupt file. | 47-193 |
| `server/board/dispatcher.test.ts` | It tests the quiet time, one item for each bot, `forBotId`, a cap that pauses all, and a bot with no model. Three tries end in `failed`. It tests a restart with a re-run turn, the switch off, needs, a refused start, a person's reply, an inbox answer, `later`, and a bot that left the room. | 68-307 |
| `server/cloud-team-board.e2e.test.ts` | the switch, who sees what, needs and loops, person moves, DELETE, an idle restart, a personal Cloud gets 404 | 92-199 |
| `server/cloud-team-board-dispatch.e2e.test.ts` | the tools only with the switch on, dispatch to Writer as unattended work, a result reaches the dependant, ask and the inbox, a queued reply, `board_add`, `later` | 84-237 |
| `server/drivers/agents-catalog-wire.test.ts` | the board adds exactly three tools and changes nothing else | 287-294 |
| `server/drivers/agents-schema.test.ts` | each length and count limit of the board schemas is refused before the route | 113-134 |
| `server/drivers/agents-claude-defer.test.ts` | the board tools are deferred for Claude | 22-32 |
| `src/components/settings/SettingsWindow.test.ts` | the Board row shows only on a Team Cloud, not for a member | 320-332 |

At `238f2c67e` the tests of the switch test that there is no switch
(changed in v0.1.187):

| Test at `238f2c67e` | What it proves | Lines |
|---|---|---|
| `server/board/dispatcher.test.ts` | "looks at nothing off a Team Cloud", in place of the test of the switch | 186 |
| `server/cloud-team-board.e2e.test.ts` | a board from the start with no switch, the key of each caller in `you`, and an old switch that is ignored. A personal Cloud has no board | 93-104, 198 |
| `server/cloud-team-board-dispatch.e2e.test.ts` | the tools for each bot of a Team Cloud with no switch, the split line only in rooms, a name on an asked item, and 409 for `board_add` inside an item | 84-106, 143, 226-230 |
| `server/config.test.ts` | an old `features.teamBoard` loads, and the key is dropped | 60-63 |
| `server/drivers/agents-catalog-wire.test.ts` | the fullest Team Cloud list, with the board tools, fits the list budget of Gemini | 299-306 |
| `src/lib/room-work.test.ts` | the status of each state | 13-37 |
| `src/components/room-feed/use-room-work.dom.test.ts` | no load off a Team Cloud, frames of other rooms ignored, a new load after missed frames | 39-61 |
| `src/components/settings/SettingsWindow.test.ts` | no Board row on a Team Cloud, also from an older server that still sends the key | 320-323 |
| `scripts/testing/work-status-ui.e2e.test.ts` | the statuses in the real app, no word "Board" for people, a question for another person does not wait on the viewer | 191, 193, 206-210 |

The manual check (`docs/verification/team-board.md:50-73`) has seven steps
with a real model. The launcher (`scripts/launch-team-board.ts`) makes a
temporary Team Cloud with the switch on. At `238f2c67e` it sets no switch
(`scripts/launch-team-board.ts:31-33`), and step 1 of the manual check asks
a bot to "Split it up." (`docs/verification/team-board.md:52-53`) (changed
in v0.1.187).

No test covers:

- two bots and one item, or two server processes.
- three tries in an end-to-end test, or the 21st `later`.
- a restart while an item is `working` or set aside.
- a crash between `take` and the start of the turn.
- a need that failed, or `forBotId` of a bot that left (the test at
  `dispatcher.test.ts:295-307` leaves such an item and asserts nothing about
  it).
- a `board_add` sent two times, or the "Already added" path.
- a change of labels only, a DELETE or `done` during a turn.
- a bot that holds two active items after a person's reply.
- a save of the Board switch in Settings. At `238f2c67e` there is no switch
  to save (changed in v0.1.187).
- at `238f2c67e`: a split from a thread that is not an item, by a bot that
  holds an item. A load answer that comes after a newer frame in
  `use-room-work.ts`.

## 7. Ours compared

**What we have now.** No part of a board exists in code. `bot-core` has only
`echo_reply` (`crates/bot-core/src/lib.rs`). `bot-engine` has only its doc
line. `bot-protocol` has the ids, `Event`, `EventKind::{TurnStarted,
TurnCompleted}`, `Outcome::{Completed, Failed, Interrupted}` and `Message`.
The workspace has no SQLite and no async runtime yet.

**What our documents already say about this feature.**

- **P220** ([`../../plan/bot-coordination.md`](../../plan/bot-coordination.md)):
  "One tool, one route and one record for work between bots ... No ask tool,
  no mailbox, no task board". A board with its own record and three tools is
  against this open proposal.
- **P285** ([`../../plan/team-structure.md`](../../plan/team-structure.md)):
  "A read-only board can come later from the assignment rows."
- **P286:** the rooms of a team have no step
  ([`../../plan/README.md`](../../plan/README.md), "Gaps that have no step").
  A board item is a room thread, so the board waits for rooms.
- **D8** (proposed): the runtime owns work state, and the opening of a
  delegated turn comes from stored data. **D14:** SQLite from the first
  store, and no stage with JSON files. **D10:** no Team Cloud. **D22:** a
  capability flag only when a step reads it. **D20:** `turn.completed` is
  always the last event of a turn.
- [`threads.md`](threads.md) section 8, point 1: the thread is the unit of
  busy (P3, open). D8 still says "One turn per bot at a time".

**Where each part goes.**

| Part | Reference files | Our crate and module | State |
|---|---|---|---|
| Item, states, moves, limits | `packages/phone-protocol/src/board.ts`, `server/board/state.ts` | `bot-protocol::board` (types, pure moves) | absent |
| Store of items | `server/board/store.ts`, `server/board/host.ts` | `bot-core::runtime` store tables (step 13), not a file | planned as the runtime store only |
| Dispatcher, lease, tries, `later` | `server/board/dispatcher.ts`, `server/due-timer.ts` | `bot-core::runtime` tick and claim (step 13) | planned for assignments, not for a board |
| Wiring, brief | `server/board/wiring.ts` | `bot-core::runtime::envelope` (step 13) | planned |
| Person routes | `server/routes/board.ts` | `bot-desktop` commands (no HTTP server, D10) | absent |
| Bot tools | `server/drivers/agents-board-tools.ts`, `server/routes/board-tools.ts` | `bot-engine::tools` (step 12) | absent |
| Room thread | `server/store.ts` rooms, `server/index.ts` room turns | `bot-core` rooms | no step (P286) |
| Switch | `server/config.ts:229`, `server/index.ts:1802`, `:11619`. At `238f2c67e` there is no switch: the gate is the Team Cloud (`server/board/wiring.ts:49`, `server/index.ts:1804`) (changed in v0.1.187) | a setting in `bot-core::settings`, or none (the plan of `../../plan/team-board.md` asks) | absent |
| Work status | `src/lib/room-work.ts`, `src/components/room-feed/use-room-work.ts` (at `238f2c67e`) | `bot-desktop`, the room view | absent |

**Where we differ on purpose.** We have no Team Cloud and no HTTP server
(D10). A board for us would be local, for the rooms of one person's bots, and
only after rooms have a step.

## 8. Where we can be better

Each point gives what the reference project does, what we can do, and the
reason. The author decides each one (`MEMORY.md`, "Follow the reference, and
raise each improvement"). Where no point is given, we follow the reference.

The board came in v0.1.181 with no release note. Thus the releases that each
point names are the releases of its theme in section 5 of
[`../changelog.md`](../changelog.md), not releases of the board.

**Where the board lives**

1. **No second store of work.** The reference project keeps board state in
   `board.json` and the turn in the runtime (`server/index.ts:9781-9786`). The
   two are written at different times. A crash between `take` and the start
   leaves a `working` item with no turn, and a try is spent
   (`dispatcher.ts:147-148`, `:106-112`). We can make a board item a row of the
   step 13 runtime store, with the claim and the turn in one transaction.
   Reason: our rule "The runtime in `bot-core` owns all work state". Also the
   known problems "The same work done two times, or lost" and "State lost at a
   restart".
2. **A failed read is an error, not an empty board.** `readBoardFile` returns
   an empty board for each failure. The next change writes over all items
   (`store.ts:37-49`, `host.ts:66-70`, `host.test.ts:178-185`). A file of a
   newer version is also erased. We use SQLite (D14), and a store that does
   not open gives a typed error. Reason: the known problem "A file written
   over after a failed read" (v0.1.103, v0.1.107, v0.1.151).

**The lease and the tries**

3. **The lease ends on the turn's last event.** The reference project guesses
   the end of a turn: the thread is idle 20 s after the take
   (`dispatcher.ts:106-112`). A turn that never started, a skipped member and
   a turn with no answering bot each spend a try
   (`server/index.ts:10695-10712`, `:4302-4347`). Talk of a person in the
   thread keeps the lease with no limit (`wiring.ts:83`). We can end the
   claim on `turn.completed` (D20), with its `Outcome`, in the same
   transaction. A turn that did not start is a typed refusal and counts no
   try. Reason: the known problem "Busy and races between bots" (v0.1.21,
   "a renewable lease with an expiry rather than a flag").
4. **One active item for each bot, checked in one place.** A person's reply
   resumes an item with no `botFree` check (`server/routes/channels.ts:509-527`.
   `dispatcher.ts:209-212`). The bot then holds two active items
   (`dispatcher.test.ts:238-249`). We can put the claim in one admission
   function that each entry point calls. Reason: "Busy and races between
   bots".
5. **A restart applies the same rule as a turn end.** The reference project
   waits 2 minutes, then guesses again from an idle thread
   (`dispatcher.ts:5-6`, `:159`). The quiet time is set once, when the board
   is built (`dispatcher.ts:52`). We can decide each claim at start from
   stored rows, with the restart policy of step 13. Reason: "State lost at a
   restart" (v0.1.24, v0.1.165).

**Waits that end**

6. **Each wait has a limit and a reason.** These waits never end in the
   reference project:
   - a `ready` item whose `forBotId` bot left the room, or a room with no bot
     (`dispatcher.ts:136-137`). The pass then runs each 15 s for ever
     (`dispatcher.ts:178`). Since v0.1.194 also a `ready` item for a
     department that has no bot in the room
     (`server/routes/board-tools.ts:122-123`,
     `server/board/dispatcher.ts:139-140`, `:183` at `26a102f16`).
   - a `waiting` item whose need failed or was cancelled (`state.ts:185`).
   - a `needs_person` item with no answer (`state.ts:127`, never used).

   We can give each of them a typed state that a person sees, and a deadline.
   Reason: "A turn or a wait that does not end" (v0.1.153: work waiting on you
   "closes after three, instead of waiting forever"). At `238f2c67e` a person
   sees a status, but the first two waits show "Up next", the same as an item
   that a bot can take now (`src/lib/room-work.ts:27-29`). They still have
   no end (changed in v0.1.187).
7. **The model knows the limits.** No tool description names the 3 tries or
   the 20 `later` moves (`agents-board-tools.ts:18-74`). We can put the limits
   in the descriptions. Reason: less wasted work. This is a judgment call.

**The text that opens a turn**

8. **No `@` routing from model text.** The brief includes the first line that
   `board_add` wrote, the results of the needs, and the `later` note
   (`wiring.ts:67-76`, `:154-159`). `roomResponders` reads each `@` name in it
   (`server/store.ts:225-234`). A bot that writes "@everyone" in a brief
   starts each bot of the room. We can build the opening from stored fields,
   send it to the holder only, and quote model text as data. Reason: our rule
   "Text that opens a delegated turn is built from stored data, never from
   model output". This is a judgment call: no release names it.

**Work done two times, or lost**

9. **Caller-made ids make a retry safe.** `board_add` and the person POST
   have no id from the caller (`routes/board-tools.ts:54-64`.
   `routes/board.ts:92-95`). A retry after a lost answer makes a second set of
   threads. A failed save after `openThread` leaves a thread with no item
   (`host.ts:162-169`). We can give each item a caller-made id (D17), and
   write the thread and the item in one transaction. Reason: "The same work
   done two times, or lost" (v0.1.83, v0.1.108).
10. **A question is sent once.** `ask` posts the question and fills the inbox
    before it moves the item (`routes/board-tools.ts:202-203`). If the move
    fails, the bot can ask again, and the person gets the question two times.
    We can save the move first and send after the commit. Reason: "The same
    work done two times, or lost".
11. **A settle comes from the turn that holds the item.** The holder check is
    by bot id (`state.ts:111`). A turn of the same bot in another thread can
    settle the item. A change of labels has no check at all
    (`routes/board-tools.ts:224`). A person's `done`, `cancel` or DELETE during
    a turn throws away what the bot found (`routes/board.ts:104-107`). We can
    check the claim of the calling turn, and keep a late result as a note on
    the item. Reason: "The same work done two times, or lost".

**One stuck part, the scan, the tool list**

12. **A cap holds its own bot.** One bot's usage cap stops each room
    (`dispatcher.ts:85-92`, `:141`). We can hold all rooms only for the shared
    spend limit, and skip only the capped bot for its own cap. Reason: "One
    slow or stuck part blocks the others" (v0.1.114, v0.1.153).
13. **Read only open items.** Each `list` runs `alive()` on each item of the
    file (`host.ts:86-93`). The pass lists the board again for each pair of
    an item and a bot (`dispatcher.ts:121`, `:140`). Settled items are never
    pruned, and `board_list` can hide an old open item behind newer settled
    ones (`routes/board-tools.ts:179-185`). We can read open items through an
    index, and page the list. Reason: section 7 of the changelog, "The runtime
    scans all ended work" (fixed in v0.1.109 and v0.1.165, see
    [`assignment-runtime.md`](assignment-runtime.md) section 3.13). It is not
    a theme of section 5.
14. **The tools are a group that a person can switch off.** The three tools
    are core tools (`agents-tool-groups.ts:35`). They add 2,055 bytes to each
    turn of an engine that lists all tools (`profiles.json:1880`, `:1954`).
    They sit in the middle of the catalog, so the switch changes the cached
    part of each tool after them (`agents-catalog.ts:655`). We can put them in
    a tool group, at the end of the list, and measure them in the golden test.
    Reason: "The size of the tool list of one turn" (v0.1.101, v0.1.111,
    v0.1.120, v0.1.141). At `238f2c67e` they add 1,992 bytes, on each turn of
    a Team Cloud (`profiles.json:1908-1909`, `:1983-1984`). At `fa1a92378`
    they add 2,040 bytes (changed after v0.1.187). From `f14e7def1e`
    (v0.1.194) to `741b0e8684` they add 2,089 bytes (changed after
    v0.1.198, item 2 of "Changes up to `741b0e8684`"). With no switch,
    the board no longer changes the list in a conversation, so the reason of
    the cache is gone. The reason of the size stays, and a person on a Team
    Cloud cannot remove the tools at all (changed in v0.1.187).

**The switch**

15. **A setting, not a capability flag.** The reference project reads a
    config switch and the Team Cloud kind (`server/index.ts:1802`, `:11371`).
    At `238f2c67e` it reads only the Team Cloud kind
    (`server/index.ts:1804`, `:11374`), so "We follow the reference with one
    setting" is no longer true (changed in v0.1.187). The plan file asks
    again if we keep a setting. No driver capability is involved. We have no
    Team Cloud (D10). Reason: D22.

**The split of work and the status (v0.1.187)**

16. **The rule to split comes from data, not only from a prompt.** At
    `238f2c67e` the rule "split only when a person asks" is a prompt line
    (`server/system-prompt.ts:315-316`). The route checks only that the
    calling thread is not an item (`server/routes/board-tools.ts:108-109`).
    The server knows if a person started the turn (`server/index.ts:10738`),
    but it does not use this for `board_add`. We can check the stored claim
    and the trigger of the turn in the runtime, and refuse with a type. This
    is a judgment call: no release names it.
17. **The status comes from the stored row, not from a page of the model.**
    The reference computes the status of a row from the item
    (`src/lib/room-work.ts:24-47`), but it tells the bot to draw the view of
    all work with `show_html` (`server/system-prompt.ts:316`). We can show
    each view from the stored rows. This is a judgment call.

**The update to `26a102f16` (v0.1.195)**

18. **`for` is one typed choice, and `board_add` refuses a choice that no
    bot of the room can take.** The reference accepts a department with no
    bot in the room (`server/routes/board-tools.ts:122-123`). Such an item
    waits with no end and no message (`server/board/dispatcher.ts:139-140`,
    `:183`). We can have one enum (a bot, a department or a person) and
    refuse a department with no bot in the room at the time of the call.
    The reason: "A turn or a wait that does not end". This is P1450 of
    [`../../plan/team-board.md`](../../plan/team-board.md).

### 8.1 The problems of `changelog.md` section 5 in this code

| Problem | In the reference project here |
|---|---|
| A turn or a wait that does not end | Present: a `ready` item no bot can take, a need that failed, a question with no answer, a lease kept by talk in the thread (sections 3.9, 3.11). Guarded: 3 tries, 20 `later` moves, 1,440 minutes at most. |
| The same work done two times, or lost | Present: a retake after a crash or a lost lease redoes work. No idempotency for `board_add`. A thread with no item after a failed save. A question sent before the move. A result thrown away by `done`, `cancel` or DELETE during a turn. Guarded: two bots cannot take one item in one process. |
| A feature added, then removed | Present in part: the promise of a Board page was dropped. No board code was reverted. The plan of 2026-08-31 was never built. At `238f2c67e`: the switch came in v0.1.181 and `c01144826` removed it (in v0.1.186), with its Settings row and the name "Board" for people (changed in v0.1.187). |
| "Busy" and races between bots | Present: "free" is a set of flags in memory. A person's reply makes a bot hold two active items. The lease guesses the end of a turn. Three lease fixes came inside #7411. |
| The size of the tool list | Present: +3 core tools, +2,055 bytes for each turn. Guarded: deferred for Claude, hidden behind the bridge. At `238f2c67e`: +1,992 bytes on each turn of a Team Cloud, with no switch. At `fa1a92378`: +2,040 bytes (changed after v0.1.187). From v0.1.194 to `741b0e8684`: +2,089 bytes (changed after v0.1.198, see "Changes up to `741b0e8684`"). Also guarded by a test of the list budget of Gemini (`server/drivers/agents-catalog-wire.test.ts:299-306`) (changed in v0.1.187). |
| State lost at a restart | Present: the dispatcher's memory is lost, the thread maps are lost, and a cut take spends a try. Guarded: the items, tries and `later` times are in the file. |
| A file written over after a failed read | Present: an unreadable or newer `board.json` becomes an empty board, then the next change erases it. |
| Sign-in to an engine, engine CLIs that change | Present in part: a fix inside #7411 skips bots whose engine is refused or signed out (`modelReady`, `server/index.ts:11371`). Before it, the dispatcher could give an item to a bot that could not run it. |
| Tests that fail by chance | Present in part: two commits inside #7411 fix the timing of the dispatch end-to-end test. The test runs the waits 20 times faster (`OMB_BOARD_TIME_SCALE=0.05`). |
| One slow or stuck part blocks the others | Present: one bot's cap stops each room. The synchronous write with `fsync` runs on the one event loop for each change. A board call has no client time limit. |

## 9. Not verified

No reader ran a test or a server.

**Batch 26 (`3597bf62b6`)**

- The diff of `server/index.ts` was not read line by line. The board lines
  were found by their text (item 3 of "Changes up to `3597bf62b6`").
- That a board turn never starts confined comes from its trigger (a bot)
  and from `server/host/outside-lineage.ts:86-92`. The origin that the
  board turn records was not traced through `requestWorkOrigin`
  (`server/peer-provenance.ts:40-52`).

**Batch 25 (`551b3a887f`)**

- Whether a model on a Chat Completions engine calls `board_list` two
  times in one round in practice, and so uses the parallel path of item 2
  of "Changes up to `551b3a887f`". Only the code was read.
- The diff of `server/index.ts` was searched for "board" and read at the
  moved cites. It was not read line by line. The cites of the request
  handler at `140172d88` (`server/index.ts:12716-12747`, `:12760-12774`,
  `:13272`) were not mapped to `551b3a887f`. (Batch 26 gives the parts of
  that handler at `3597bf62b6`: see "Changes up to `3597bf62b6`", item 2.)

**Batch 23 (`68e42e6e61`)**

- The lines of `server/drivers/agents-catalog-goldens/profiles.json` that
  section 6 and plan P1164 cite were not mapped. The file has 2,358 lines
  at `68e42e6e61` (2,099 at `54a74441f`).

**The update to `26a102f16` (v0.1.195)**

- The window side of a piece for a person ("Needs Mira") is not read.
- A department that two names match after the case fold: `forWhom` takes
  the first match (`server/routes/board-tools.ts:122`). No test was read
  for this.
- What happens to a piece for a person when that person leaves the team
  is not read. The item has no taker, so it stays open until a person
  closes the thread (`server/board/wiring.ts:201-204`).
- A person who settles a piece for a person through the board route, and
  not through a close, is not traced.

**The update to `eb9059671` (v0.1.193)**

- That a room of linked departments gets its floor before any person
  reads its board items. `settleRoomFloor` runs on each change of a room
  (`server/index.ts:4498`). The order of this call and the first read was
  not traced.
- The commits from `54a74441f` to `b73c43d5e` (batch 18) were not read for
  this file.

**Reference behaviour traced in code only**

- Whether the `bot` change of the store comes before or after the end of the
  room turn operation. If it comes before, the dispatcher sees the end up to
  15 s later.
- Whether the unattended-turn limits (4 hours, 400 requests, 5 denials) apply
  to a board turn. The room member path (`server/index.ts:9460-10300`) has no
  `markUnattended` call. Only the room turn timeout was found.
- Whether the runtime re-runs a cut board turn after a restart, for each kind
  of cut turn.
- Whether `alive()` can be false for a thread that still exists, for example
  before the room store loads. If it can, the items are deleted for good.
- What `messageTextRefusal` checks in the person POST.
- How the outer HTTP handler turns a 401 from `requireActive` into an answer.
- Whether a turn with no outside access ("a confined turn",
  `docs/team-board.md:85-86`) can call the board tools. The tool routes have
  no such check, and the route list of such a turn was not read. (Closed in
  batch 26: it cannot. See "Changes up to `3597bf62b6`", item 2.)
- Whether the bot-written brief is redacted for secrets. No redaction was
  seen in `wiring.ts:154-159`.

**Not read**

- `server/atomic.ts` lines 121-142.
- The phone app. Its source is not in the clone, so a phone UI of the board
  could not be checked.
- Whether a Team Cloud phone session has an email, and so can use the person
  routes.
- How an older client treats the unknown `board.item` frame.
- `docs/research/changelog-check.md` section 6.

**The update to v0.1.187**

- Whether `show_html` works in a room thread. A comment says "rooms refuse
  widgets, pages" (`server/agents-turn.ts:13`), but `show_html` is in the
  golden of a room with the board, and the split line asks for it. The
  handler of its card route was not read.
- Whether each kind of engine with the agents integration gets the split
  line. Only the path of a room member turn was read
  (`server/index.ts:9952`).
- Whether a room turn of a Team Cloud gets the text about `coordinate_bots`
  and the split line at the same time in practice. The conditions were
  read, not run.
- The race between a load answer and a newer frame in
  `src/components/room-feed/use-room-work.ts:26`, and the "waiting" mark of
  the sidebar for a person who was not asked. Both were read in the code,
  not run.
- Whether the phone app shows the statuses. Its source is not in the clone.
- Whether people meet the word "Handoff" with another sense in other
  places.
- The files of over 1,500 lines and four smaller files were read in ranges
  (section 2.8). The numbers of the goldens were read, not computed again.
- After v0.1.187 (`fa1a92378`):
  - Whether the inbox entry of a withdrawn question closes in some way.
    The board code does not touch the inbox. The inbox module was not
    read.
  - The case of a `resume` from another thread, which the lease then
    releases, was read in the code, not run.
  - The tests of the reference were not run. The 48 bytes were computed
    from the text of the change (39 + 9) and agree with the goldens.

**Our side**

- The research files of batch 6 are at `eee23ebbe`. This file cites their
  sections, not their reference lines, because those lines can differ at
  `140172d88`.
- The highest P-number in `docs/plan/` was P470 at the time of reading.
  Other open branches can hold later numbers.
