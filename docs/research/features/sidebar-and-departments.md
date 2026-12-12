# The sidebar rows and departments

The reference project at commit `95f3c9f16` (2026-11-27, after the tag
v0.1.184). The parts that the range `fa1a92378..54a74441f` changes are
correct at `54a74441f` (v0.1.190, 2026-12-01). See the section "Changes up
to `54a74441f` (v0.1.190)". The commits from `95f3c9f16` to `fa1a92378`
are not read yet. Updated on 2026-12-05 to commit `26a102f16`, the tag
v0.1.195: see "Changes up to `26a102f16` (v0.1.195)". Updated on
2026-12-09 to commit `551b3a887f` (upstream main, after v0.1.199): see
"Changes up to `551b3a887f` (v0.1.199 and after)". Updated on 2026-12-12
to commit `3597bf62b6` (v0.1.201): see "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)". This record covers two rows of
[`reference-features.md`](../reference-features.md):

- "The sidebar: confirmations, mark all as read, notification sounds"
  (`docs/verification/sidebar.md`).
- "Departments: groups of bots in the sidebar, by drag"
  (`docs/verification/sidebar.md`, `docs/verification/teams.md`, the
  sidebar part only).
- The items of the docs page `features/bots-and-tasks.mdx` that no other
  record covers. Section 3.12 shows that each item already has a record.

Our group for this feature is "later". It has no plan step yet. Its crates
are `bot-desktop` and `bot-core`.

### What this file adds to earlier research

- [`team-structure.md`](team-structure.md) 3.13 has the server rules of
  create, move, rename and delete of a department. Its section 1, item 1,
  and its git history (section 2.2) have "not walls". This file adds:
  - the drag flow and the name-in-place flow of a new department (3.4,
    3.5).
  - the menu of a department row and its confirmation (3.6, 5.3).
  - the shared department order, with `ordered`, `first`, the save queue and
    the undo (3.3).
  - the department file `section-contexts.json` as the owner of the list
    and the order (4.2).
  - the local lists of collapsed departments and their failure modes (3.7).
  - new line numbers. The route file grew from 100 to 121 lines.
- [`notifications.md`](notifications.md) has read-while-visible (3.12),
  read-on-open (3.8), the badge (3.14), the sound, feed and finished
  switches (3.15) and the unread motion (5.4). This file adds:
  - the three "mark all as read" actions: of a bot, of a department and of
    a folder (3.8, 3.9).
  - the mismatch between the rule of the unread dot and the rule of "mark
    all as read", and the test that makes it intended (3.8).
  - one correction. The "Unread" group of notifications.md 5.4 never shows
    at this commit (3.1 and section 2.4).
- [`threads.md`](threads.md) has the thread rows, folders and their order.
  This file adds only the folder "mark as read" (3.9). Folder order stays
  in threads.md.
- [`chat-and-teams-site.md`](chat-and-teams-site.md) has the Inbox row and
  people in the sidebar. This file adds nothing to them.
- [`recovery-and-pausing.md`](recovery-and-pausing.md) has the pause of a
  bot and of a department. This file adds only where the menu items are
  (5.2, 5.3).
- [`bot-settings-ui.md`](bot-settings-ui.md) 3.3 has "New bot" and its
  defaults. This file adds only the department of a new bot (3.12).
- All new: the bot order and the room order (3.2), the rules that keep rows
  in place (3.1), and the left-over code of the reversals (8.2).

The feature "look-and-design" owns the layout of the three places, the
command palette, the modes, skins, themes, right-to-left text and the places
rail. This file names those parts only where a row or a department uses
them.

## 1. In short

The **sidebar** is the left column of the desktop app. Each bot has one
**row**: its avatar, its name, a line of preview text and small **marks**
(dots and icons for working, waiting, failed, queued and unread). A right
click or the "⋯" button opens the **bot menu**.

A **department** is a named group of bots and group chats in the sidebar.
The data calls it a **section**: one string field `section` on each bot and
each room. Some code calls it a **team**. The text that the person reads
says "department". Bots in no department are in **General** (an empty
`section`). Since v0.1.128 a department does not limit which bots talk to
each other: "Departments are folders now, not walls". It still decides
which **Chief of Staff** (the lead bot of a department) is in charge.

The person arranges the sidebar in four ways:

1. **Drag a row.** The top or bottom quarter of a row puts the bot above or
   below. The middle half of a row of a bot in no department makes a **new
   department** with both bots. Its name field opens in place.
2. **Alt+Up and Alt+Down** move the focused row one place in its own list.
3. **Move to department** in the bot menu.
4. **Drag a department heading**, or Alt+Up and Alt+Down on it.

The server keeps three orders: the **bot order** (one list of all bots), the
**room order** and the **department order**. Each order change is a
**stable partial reorder**: the request names only the moved items, and
every other item keeps its place. The **collapsed** state of a department
and the order of the built-in sections stay in the browser storage of each
device.

Rows never move by themselves. Unread, work and a wait on the person show
as marks on the row, not as a move to the top. This is the result of a
reversal in v0.1.182. The old code is still in the files (8.2). Since
v0.1.190, Advanced mode also has a separate "Recent conversations" list,
in the order of the newest message (changed in v0.1.190, see the section "Changes up to `54a74441f`").

**Mark all as read** exists for one bot, for one department and for one
folder. Each one is a loop in the window that sends one read request for
each unread thread. **Notification sounds** is one switch for each device.
The app plays no audio file. The switch only sets the `silent` flag of the
operating system notice.

The **confirmations** of the sidebar are dialogs with Cancel focused first:
archive a bot, delete a bot, delete a department, delete a group chat and
delete all conversations of a bot.

## Changes up to `54a74441f` (v0.1.190)

This section records the range `fa1a92378..54a74441f`. The commit
`54a74441f` (2026-12-01) is the tag of the release v0.1.190. Each line
number in this section is at `54a74441f`. The section describes the net
change of the range (`git diff fa1a92378 54a74441f`), not each commit.

The readers of this file read it before at `95f3c9f16` (2026-11-27). That commit is
older than `238f2c67e` (v0.1.187). The 250 commits from `95f3c9f16` to
`fa1a92378` (not merges, without `enterprise/`) are not read for this
file yet. They belong to the catch-up batch. In that gap, three cited
files changed: `server/app-settings/registry.ts`, `server/store.ts` and
`src/components/Sidebar.tsx` (24 lines added, 29 removed). This update
corrects the line numbers that moved in those files, because the text at
each line is the same. It does not record what the commits of the gap
changed.

The release note of v0.1.190 has these lines for this file:

- Under "Advanced mode:": "a "Recent conversations" list at the top of
  the sidebar, and each thread's latest line under its title;"
- Under "Advanced mode:": "fold the Tools icons; resize the pinned
  circles, and only one circle's threads open at a time;"
- "A bot's long thread list shows ten threads, with "Show N more"."

### The changes

1. **A "Recent conversations" block in Advanced mode** (`defe7413a`,
   `b83e14bc2`, `209e2620d`, `156d556bf`).
   1. The block shows only in Advanced mode, with no search, and not in
      the column of avatars. It is below the unsectioned Chief and above
      the sections (`src/components/Sidebar.tsx:1353`).
   2. It lists the 6 newest conversations of all bots and rooms in the
      sidebar lists. The order is `lastThreadOrderAt`, else
      `threadRecency` (`src/components/SidebarRecentConversations.tsx:34-38`).
   3. It leaves out hidden bots, place bots, the bot that the app welcomes
      now and bots hidden from the sidebar for this person (`:29`). It
      also leaves out routine-run threads and archived threads (`:28`,
      `:31`, `:35`). The rooms get only the last two filters (`:32-35`).
   4. A row shows the title, or "Untitled chat", and the name of the
      owner. A click opens that thread, and on a phone it closes the
      sidebar (`:51-57`, `Sidebar.tsx:1353`).
   5. A row is current only when the chat view shows it. While the person
      writes a new chat for the selected bot, no row is current
      (`Sidebar.tsx:1353`). For a room, the current thread is the room
      thread in the fork panel (`SidebarRecentConversations.tsx:25`,
      `:50`).
   6. A chevron folds the block. The open state is React state, open by
      default, and it is not saved (`:26`, `:44-48`). With no entry, the
      block is not drawn (`:40`).
   7. The rows use `text-start`, so they align right in right-to-left
      text (`:14`).

   Problems of section 5: "A feature added, then removed or reversed".
   v0.1.182 took the order by recency out of the bot rows (3.1). This
   block brings a list in recency order back, as a separate list, in
   Advanced mode only. The bot rows still keep their place.

2. **A preview line under each thread row in Advanced mode** (`d32b70fb6`,
   `5aebc6688`, `468e92941`, `209e2620d`).
   1. A thread row of a bot's thread list is now a
      `SidebarConversationRow` (`src/components/Sidebar.tsx:515`). In
      Advanced mode it shows a second line: the last visible line of the
      thread. In Simple mode it draws the plain row and reads nothing
      (`src/components/SidebarConversationRow.tsx:11-23`).
   2. A row with no title, or with the title "New thread", shows the
      preview as its title (`src/components/SidebarThreadRow.tsx:318`,
      `:344`).
   3. The row reads `GET /api/threads/<id>/messages?limit=8` only when it
      is on the screen (`src/components/bot-panel/Conversations.tsx:18`,
      `:45`, `:133`). The open thread uses the messages that the window
      has (`:145`).
   4. The key of a read is the thread id, its recency and its transcript
      generation (`:26`). A new message or a change of branch makes a new
      read. A thread that works in the background bumps its generation
      (`src/state/store.tsx:873`).
   5. One cache in the module keeps at most 200 results, and it drops the
      oldest (`Conversations.tsx:19`, `:50`). The bot panel keeps its own
      map of the previews that it shows (`:59-83`).
   6. At most 4 sidebar reads run at the same time (`:95`). Each one
      stops after 15 s (`:109`). While the window is hidden, the reads
      wait for the next `visibilitychange` (`:90-93`).
   7. A failed read shows no preview, and the code drops the error (`:120`).
      The row asks again only when its key changes, or when it leaves the
      screen and comes back (`:144`).

   Problems of section 5:
   - "One slow or stuck part blocks all the others": the reference
     prevents it here. The limit of 4 reads and the 15 s stop bound the
     work (`:95`, `:109`).
   - "Memory and the number of processes": the cache has a limit of 200
     (`:19`). Simple mode makes no read.
   - "The same work done two times, or lost": the panel and the sidebar
     keep two copies of one preview (`:61`, `:82`). They share one
     request (`:28-56`).

3. **A bot's long list of threads that are in no folder shows ten rows,
   with "Show N more"** (`1445045b3`, `ed672494b`, `22100ed51`,
   `ff74968b8`).
   1. `UngroupedThreadList` draws the threads of a bot that are in no
      folder (`src/components/SidebarThreadRow.tsx:136-164`,
      `src/components/Sidebar.tsx:627`).
   2. The short list keeps 10 ordinary open threads when the bot has more
      than 10 such threads, else 6 (`Sidebar.tsx:519-521`,
      `SidebarThreadRow.tsx:173`, `:198`). Threads in folders keep the
      limit of 6.
   3. When the list has more than 10 rows, it shows 10 rows and a button
      "Show N more" or "Show less" below them
      (`SidebarThreadRow.tsx:134`, `:148-161`).
   4. Then the list sorts the 10 rows: the current thread first, then the
      pinned threads, then the others in list order (`:146-149`). The
      sort does not rank a row that works, waits or is unread. The test
      has 13 unread threads, and it shows 10 and "Show 3 more"
      (`src/components/Sidebar.pinned-show-all.dom.test.ts:29-35`,
      `:118-129`).
   5. "Show all N threads" of the bot, bulk select and a search turn the
      disclosure off (`Sidebar.tsx:627`). The open state is React state
      only (`SidebarThreadRow.tsx:144-145`).

   Problems of section 5: "A feature added, then removed or reversed".
   The short list now has three limits (6 in folders, 6 or 10 for the
   other threads, and 10 rows on the screen). The change adds a risk: a
   row that needs the person can be behind "Show N more". The short list
   keeps such a row past its limit (`demandsAttention`, `:103-104`,
   `:198`), but the disclosure then cuts the list at 10 rows. The thread
   list is the subject of [`threads.md`](threads.md) 3.6, and another
   update owns that file.

4. **The area of pinned circles can change its height** (`41efb8663`).
   1. The area of pinned bots at the top is now `SidebarPinnedArea`
      (`src/components/Sidebar.tsx:1306-1321`). It can change its height
      only when pinned bots show as circles, not in the column of avatars
      and not on a phone (`:1307`). Else it keeps the old limit,
      `min(40vh, 280px)` (`src/components/SidebarPinnedArea.tsx:21`).
   2. A separator below the area has the label "Pinned". A drag with the
      primary button changes the height. The window saves the height when
      the drag ends (`:56-74`). ArrowUp and ArrowDown change the height by
      16 px and save it at once (`:75-79`). There is no Home key or End
      key.
   3. The height is at least 64 px. It leaves 96 px for the list below
      it (`:5-6`, `:37-41`, `:47-49`). A `ResizeObserver` measures again
      when the window changes (`:43-45`).
   4. The browser storage of each device keeps the height under
      `<product>.sidebarPinnedHeight` (`:4`, `:9-18`). A missing or bad
      value gives the old limit (`:12`, `:55`). Storage errors are
      dropped (`:13`, `:17`). There is no `storage` listener, so the last
      window to write wins, as in 3.7.

   Problems of section 5: none.

5. **Only one circle shows its threads at a time** (`0e3d92dcd`,
   `dbbbb830f`). No reader report of this batch has these two commits.
   This update read their net diff.
   1. Before, each circle had its own open state. Now `PinnedBotRoster`
      keeps one open id for all circles (`openId`,
      `src/components/PinnedCircleThreads.tsx:341`). A click on a
      chevron opens that circle and closes the open one (`:373`).
   2. The thread panel shows below the row of circles that has the open
      circle (`:278`, `:288`).
   3. During a search, the first circle with a matching thread opens. A
      choice of the person during the search wins, and the choice clears
      when the search changes (`:342-344`, `:370-372`).
   4. A jump to a thread opens the circle of that bot (`:347-350`).
   5. The toggle is one stable function, so a circle with the same props
      skips its render (`:274-275`, `:345-346`).
   6. The open state is React state only. A restart closes all circles.
      Two tests show the behaviour
      (`src/components/PinnedCircleThreads.dom.test.ts:46`, `:57`).

   Problems of section 5: none.

6. **Tools folds in the column of avatars** (`26a42f505`, `6c8b344c9`).
   1. In the column of avatars, the footer has a chevron that folds the
      Tools icons (`src/components/SidebarFooter.tsx:55-74`, `:91-92`).
      A folded Tools button shows a red dot when an automation needs the
      person (`:71`, `:91`).
   2. The phone button and the update indicator stay when Tools is
      folded (`:93-99`). The first version hid them, and `6c8b344c9` put
      them back.
   3. The Tools section (`builtin:tools`) keeps its collapsed flag in the
      column of avatars and during a search. Every other section is
      still open there (`src/components/SidebarSections.tsx:82-86`).
   4. A toggle of Tools works also when the layout is not interactive
      (`:87-88`). The sidebar now always passes `onToggleTools`
      (`src/components/Sidebar.tsx:1482`).
   5. The wide sidebar and the column of avatars share one flag. It is
      the same entry of `<product>.sidebarCollapsedSections.v1`.

   Problems of section 5: "A feature added, then removed or reversed".
   The first version hid two buttons, and `6c8b344c9` in the same
   release put them back.

7. **The window checks the local lists of the sidebar without zod**
   (`2f8dffd9b`). `parseStringList` now checks by hand an array of
   strings of 1 to 240 characters. It removes the copies and keeps 100
   (`src/lib/sidebar-preferences.ts:382-393`). The rule is the same as
   before. Each line of the file from line 3 is one line higher. The
   update of [`look-and-design.md`](look-and-design.md) records the
   commit. Problems of section 5: none.

### Commits of the range that change no fact of this file

- `939630d02`: three tests now render in Advanced mode, because the
  controls that they test show only there
  (`src/components/Sidebar.recent-conversations.dom.test.ts:34-35`).
  Problems of section 5: "Tests that fail by chance, and a red main
  branch".
- `506a70307`: four preview pages for developers mark the sponsor card as
  seen, so that the card does not cover the foot of the sidebar
  (`scripts/testing/sidebar-groups-preview.tsx`). Problems of section 5:
  "Tests that fail by chance, and a red main branch".
- `abd418910`: the test of the relative clock of a thread row now follows
  the shared clock of `2f8dffd9b`. Its assertions do not change
  (`src/components/SidebarThreadRow.relative-now.test.ts:49-60`).

Other commits of the range change the cited files, but other files
record them. This file gets only their line moves:

- `e09ce784a` (thread titles): the unpin of a room thread no longer sends
  the title (`src/components/SidebarBotActivity.tsx:123-128`). The
  updates of [`chat-turns.md`](chat-turns.md) and
  [`threads.md`](threads.md) own the title rules.
- `04eeb54b6` (layout settings from a bot): Simple mode now lists the
  threads under each bot row when the person turned threads on
  (`src/lib/window-prefs.ts:48`). This file does not say that Simple
  mode never shows threads. [`look-and-design.md`](look-and-design.md)
  records the commit.
- `556b87855`, `d132b09a6`, `7c2b58ca9` and the commits of the titles and
  room activities in `server/store.ts`: only the line numbers of this file
  move.

### Lines that moved

The older sections now give the lines at `54a74441f`. Each corrected
block has the mark "lines at v0.1.190". A move of "-2" means that the
line number at `54a74441f` is the old number minus 2. The text at each
new line is the same as the text at the old line.

| File (lines then, now) | Cited lines at `95f3c9f16` | Move |
|---|---|---|
| `src/components/Sidebar.tsx` (1654, 1651) | 152-520 | -2 |
| | 522-626 | 0 |
| | 629-1030 | -1 |
| | 1032-1092 | -2 |
| | 1094-1307 | -1 |
| | 1313-1357 | -5 |
| | 1358-1433 | -4 |
| | 1434 to the end | -3 |
| `src/components/SidebarSections.tsx` (155, 160) | 45-81 | +1 |
| | 82 to the end | +5 |
| `src/lib/sidebar-preferences.ts` (511, 510) | 3 to the end | -1 |
| `server/store.ts` (2254, 2251) | 296-1597 (the cited parts) | -8 |
| | 1938-1950 | -2 |
| `server/app-settings/registry.ts` (402, 412) | 178-182, 386 | 183-187, 396 |
| `src/state/bot-patch-queue.ts` (333, 338) | 160 | 165 |
| `src/lib/window-prefs.ts` (125, 128) | no line cited | none |

The cited lines of `src/state/store.tsx`, `server/routes/channels.ts` and
`packages/phone-protocol/src/wire.ts` hold the same text at `54a74441f`.

## Changes up to `eb9059671` (v0.1.193)

This section records the server part of the range `b73c43d5e..eb9059671`
for this file. Each line number in this section is at `eb9059671` (the tag
v0.1.193). `git tag --contains` gives v0.1.193 for each commit named here.

This file was read last at `54a74441f` (v0.1.190). The range
`54a74441f..b73c43d5e` is not read for this file. In that gap
`server/section-context.ts`, `server/routes/sidebar-sections.ts`,
`server/peer-roster.ts` and `server/store.ts` did not change
(`git diff --stat 54a74441f b73c43d5e` gives nothing for them). So the
corrections of lines below compare `54a74441f` with `eb9059671`. The
window (`src/`) was not read. Who may manage a department, and how a
department's people change reach, are in
[`team-structure.md`](team-structure.md) "Changes up to `eb9059671`".

### The changes

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| `section-contexts.json` also holds `members` (the people of each department), `coordination` and `defaults`. A department name in `members` or `defaults` becomes a department | `a2a929da57`, `6a6b2e588c` | v0.1.193 | `server/section-context.ts:34-48`, `:63-72`, `:139-144` | 4.1, 4.2 |
| A rename or a delete of a department carries its people, its defaults and its coordination links | `a2a929da57` | v0.1.193 | `server/section-context.ts:199-245` | 3.6 |
| A rename also renames the department's default room when the room has the department's name, and keeps the default rooms in step | `a2a929da57` | v0.1.193 | `server/store.ts:678`; `server/routes/sidebar-sections.ts:169-171` | 3.5, 3.6 |
| `GET /api/sidebar-sections/meta` gives `{members, coordination, defaults}` only for the departments that the caller sees. A frame `departmentMeta` sends it again after a change | `a2a929da57` | v0.1.193 | `server/routes/sidebar-sections.ts:80-85`, `:102-104`; `server/request-auth.ts:512` | 4.5 |
| New routes: `PUT /api/sidebar-sections/members?section=`, `/defaults?section=`, `/bots?section=` (client-allowed, for the owner, an admin or a Lead of that department; 404 for anyone else) and `/coordination` (admin scope) | `a2a929da57`, `81bd2fee98`, `6a6b2e588c` | v0.1.193 | `server/routes/sidebar-sections.ts:105-141`, `:174-199`; `server/request-auth.ts:515`, `:564-571` | 4.5 |
| `POST /api/sidebar-sections` takes an optional people list for the new department | `a2a929da57` | v0.1.193 | `server/routes/sidebar-sections.ts:224-228` | 4.5 |
| Default rooms appear in the room list: one for each department (`defaultKind` "department"), the team room "Everyone" and rooms across departments (`crossDepartment`) | `a2a929da57` | v0.1.193 | `packages/phone-protocol/src/wire.ts:872`; `server/default-groups.ts:59-235`; `server/routes/groups.ts:62-110` | 3.1 |

### Commits of the range that change no fact of this file

- `de085d4a4c`: the name of a room thread owner, and the order of the @
  list. The server part is in `server/team-mentions.ts` only.
- `6f31ee137f`: when a shared bot chat counts as one person's own, for
  the people-only skip (`server/index.ts:11900`).
- `d374e7956f`: a person tag does not match a department's name
  (`server/host/team-messages.ts:255-258`).
- `1ac2220a4c`: review fixes of mentions, room thread owners and the
  `departmentPlusPeople` mark. Its fixes are in
  [`team-structure.md`](team-structure.md). No fact of this file changes.

### Lines that moved

The older sections give lines at `54a74441f` or before. These are the
same text at `eb9059671`:

| What | Before | At `eb9059671` |
|---|---|---|
| File shape, `version`, `ordered?` | `server/section-context.ts:14`, `:21-29` | `:34-48` (`ordered` at `:41`) |
| Load, a bad file reads as no departments | `server/section-context.ts:53-83` | `:97-151` |
| A write refuses after a failed read | `server/section-context.ts:74-77` | `:147-150` |
| The shared order | `server/section-context.ts:117-124` (`:121`, `:122`) | `:190-197` (`:194`, `:195`) |
| `GET /api/sidebar-sections` | `server/routes/sidebar-sections.ts:42-44` | `:99-101` |
| `PUT /api/sidebar-sections/order` | `:48-59` | `:145-156` |
| `PATCH` and `DELETE` | `:60-74` (`:63` the team computer) | `:157-173` (`:160`) |
| `PUT /api/sidebar-sections?section=` | `:75-92` | `:174-199` |
| `POST /api/sidebar-sections` | `:93-118` | `:200-231` |

`server/section-context.ts` now has 463 lines and
`server/routes/sidebar-sections.ts` 234.

**Who may call the old routes.** Only `meta`, `members`, `bots`,
`defaults` and `/api/section-context` are in `CLIENT_ALLOW`
(`server/request-auth.ts:512-516`). Any other path needs the admin scope
(`server/request-auth.ts:564-571`), and a session without it gets 403
(`:735-737`). So `GET /api/sidebar-sections`, the order, rename, delete,
create and the plain move are an admin's on a server with sessions. This
answers the first item of section 9 (changed in v0.1.193).

**Gaps (read from the code, not run).**

- The meta route filters the departments by what the caller sees, but
  `GET /api/sidebar-sections` gives the whole list
  (`server/routes/sidebar-sections.ts:80-85`, `:99-101`). Only the admin
  scope guards the second one.
- The default rooms make a room and then set its floor in a second write
  (`server/default-groups.ts:90-103`).

## Changes up to `26a102f16` (v0.1.195)

This section records the server part of the range
`eb9059671..26a102f16` for this file. Each line number in this section is
at `26a102f16` (the tag v0.1.195). The reader read `c781add36b` and
`7f492baf24` in full (v0.1.194), and only the range change of the other
cited files. The window (`src/`) was not read. How the department rule
changes reach is in [`team-structure.md`](team-structure.md) "Changes up
to `26a102f16`".

### The changes

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The coordination record of `section-contexts.json` has a new optional field `reach`: "open", "chiefs" or "closed". An absent field reads as "open" | `c781add36b` | v0.1.194 | `server/section-context.ts:63`; `packages/phone-protocol/src/departments.ts` (`DepartmentCoordination`, `normalizeDepartmentCoordination`) | 4.1, 4.2 |
| `PUT /api/sidebar-sections/coordination` takes `reach`. A body without it keeps the stored value. The route is still admin only | `c781add36b` | v0.1.194 | `server/routes/sidebar-sections.ts:34-38`, `:135-142`; `server/request-auth.ts:535-539` | 4.5 |
| On a Team Cloud with no stored rule, the server writes one at start: "open" when departments exist, "chiefs" when none do | `c781add36b` | v0.1.194 | `server/department-wall.ts:95-98`, `:101-111` | 4.2 |
| `GET /api/sidebar-sections/meta` and the frame `departmentMeta` carry `ruleFloor`, the floor of the admin portal of a Team Cloud. The filter of the departments that a caller sees keeps `reach` and `ruleFloor` | `7f492baf24` | v0.1.194 | `server/section-context.ts:390-391`; `packages/phone-protocol/src/departments.ts` (`filterDepartmentMeta`) | 4.5 |
| A department default holds up to 100 MCP servers (was 50) | `b13a408317` | v0.1.195 | `server/mcp-registry.ts:117` | 4.1 |
| Only the owner, an admin or a person on the department's list may open the department's own group | `f14e7def1e` | v0.1.194 | `server/department-access.ts:87` | 3.1 |

### Commits of the range that change no fact of this file

- `351b0d1471`: the bridge between audiences; its facts are in
  [`bot-coordination.md`](bot-coordination.md).
- `97d335bfb6`: the model list of the roster of a Team Cloud; its facts
  are in [`team-structure.md`](team-structure.md).

### Lines that moved

The section "Changes up to `eb9059671`" gives lines at `eb9059671`. These
are the same text at `26a102f16`:

| What | At `eb9059671` | At `26a102f16` |
|---|---|---|
| File shape, `ordered?` | `server/section-context.ts:34-48`, `:41` | `:38-52`, `:45` |
| Defaults schema | `server/section-context.ts:63-72` | `:68-77` |
| Members and defaults make departments | `server/section-context.ts:139-144` | `:144-149` |
| Load, a bad file | `server/section-context.ts:97-151`, `:147-150` | `:102-156`, `:152-155` |
| The shared order | `server/section-context.ts:190-197` (`:194`, `:195`) | `:195-202` (`:199`, `:200`) |
| Rename and delete carry people and links | `server/section-context.ts:199-245` | `:204-250` |
| Meta and its filter | `server/routes/sidebar-sections.ts:80-85`, `:102-104` | `:82-87`, `:104-106` |
| The people, defaults, bots and coordination routes | `server/routes/sidebar-sections.ts:105-141`, `:174-199` | `:107-143` (changed: `reach`), `:176-201` |
| Rename of the default room | `server/routes/sidebar-sections.ts:169-171` | `:171-173` |
| `POST /api/sidebar-sections` with people | `server/routes/sidebar-sections.ts:224-228` | `:226-230` |
| `GET /api/sidebar-sections` | `server/routes/sidebar-sections.ts:99-101` | `:101-103` |
| `CLIENT_ALLOW` of the sidebar | `server/request-auth.ts:512-516` (`:515`) | `:535-539` (`:538`) |
| `requiredScope` | `server/request-auth.ts:564-571` | `:587-594` |
| Default groups | `server/default-groups.ts:59-235` | `:59-236` (changed: "Everyone") |
| Default groups routes | `server/routes/groups.ts:62-110` | `:64-112` |
| A tag that matches a department | `server/host/team-messages.ts:255-258` | `:281-284` |
| The people-only skip | `server/index.ts:11900` | `:11898` |

`server/section-context.ts` now has 472 lines.

**Lines that moved in the engine and settings files.** The reader of
the engine files mapped each line of these files that this file cites,
from `eb9059671` to `26a102f16`. It used `git diff` and checked each
line that did not change by its text. Use the new line only where the
citation was at `eb9059671`. A citation at an older commit stays
correct for that commit.

| File | At `eb9059671` | At `26a102f16` |
|---|---|---|
| `server/section-context.ts` | `:34-48` | `:38-52` |
| `server/section-context.ts` | `:63-72` | `:68-77` |
| `server/section-context.ts` | `:139-144` | `:144-149` |
| `server/section-context.ts` | `:199-245` | `:204-250` |
| `server/section-context.ts` | `:14` | `:16` |
| `server/section-context.ts` | `:21-29` | `:24-33` |
| `server/section-context.ts` | `:41` | `:45` |
| `server/section-context.ts` | `:53-83` | `:57-88` |
| `server/section-context.ts` | `:97-151` | `:102-156` |
| `server/section-context.ts` | `:74-77` | `:79-82` |
| `server/section-context.ts` | `:147-150` | `:152-155` |
| `server/section-context.ts` | `:117-124` | `:122-129` |
| `server/section-context.ts` | `:121` | `:126` |
| `server/section-context.ts` | `:122` | `:127` |
| `server/section-context.ts` | `:190-197` | `:195-202` |
| `server/section-context.ts` | `:194` | `:199` |
| `server/section-context.ts` | `:195` | `:200` |
| `server/section-context.ts` | `:53-78` | `:57-83` |
| `server/section-context.ts` | `:14-29` | `:16-33` |
| `server/routes/sidebar-sections.ts` | `:169-171` | `:171-173` |
| `server/routes/sidebar-sections.ts` | `:80-85` | `:82-87` |
| `server/routes/sidebar-sections.ts` | `:102-104` | `:104-106` |
| `server/routes/sidebar-sections.ts` | `:105-141` | `:107-143` |
| `server/routes/sidebar-sections.ts` | `:174-199` | `:176-201` |
| `server/routes/sidebar-sections.ts` | `:224-228` | `:226-230` |
| `server/routes/sidebar-sections.ts` | `:42-44` | `:44-46` |
| `server/routes/sidebar-sections.ts` | `:99-101` | `:101-103` |
| `server/routes/sidebar-sections.ts` | `:48-57` | `:50-59` |
| `server/routes/sidebar-sections.ts` | `:63` | `:65` |

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section checks the section before against `68e42e6e61`. These files
have no change from `26a102f16` to `68e42e6e61`:
`server/section-context.ts`, `server/routes/sidebar-sections.ts`,
`server/default-groups.ts`, `server/department-access.ts`,
`server/routes/groups.ts` and `server/host/team-messages.ts`. So their
lines in the tables above stay correct at `68e42e6e61`.

1. **The rules of "Everyone" and of a department group.** The section
   before says only "changed: Everyone" and gives one line of the access
   rule. These are the rules at `68e42e6e61`:
   - "Everyone" seats only the bots with the audience "everyone"
     (`server/default-groups.ts:109-112`). The reason in the doc comment:
     one restricted bot would narrow the room for each person.
   - Past 8 such bots, it seats the Chiefs of each department. A
     department with no Chief gives its first two bots (`:113-119`).
   - With no such bot, "Everyone" is a room for people alone
     (`server/bot-visibility.ts:289-290`).
   - `narrowedEarlier` finds a group that an older server narrowed. That
     is a group with an audience floor other than "everyone", or a cross
     group with no bot that everyone sees (`server/default-groups.ts:122-126`).
   - Security invariant: such a group is never widened. The server gives
     it the name "<name> (earlier)", takes away its `defaultKind`, and
     makes a new "Everyone" (`:131-143`). Its threads were written for the
     narrower audience.
   - `mayOpenDepartmentGroup` lets in the owner, an admin and a team
     person on the department's list. A person who only sees a bot of the
     department may not open its group. A service loopback may not open it
     (`server/department-access.ts:85-91`).
   - A refused caller gets 404 "No such department"
     (`server/routes/groups.ts:73-74`). The server uses this check only on
     a Team Cloud (`server/index.ts:12020`).
2. **Lines that moved.** The people-only skip `server/index.ts:11898` is
   now `:11897`. This is the only cited line of this file that moves in
   the range.

Files read for this section: `server/default-groups.ts` `:109-143`,
`server/department-access.ts` `:85-91`, `server/routes/groups.ts`
`:70-76`, `server/bot-visibility.ts` `:286-291`, and `server/index.ts`
`:11897`, `:12020`, all at `68e42e6e61`.

## Changes up to `741b0e8684` (after v0.1.198)

Each line number in this section is at `741b0e8684` (upstream main,
2026-12-07, after the tag v0.1.198). Batch 24 read the range
`68e42e6e61..741b0e8684` for this file, backend only.

1. **The places in one list (UI, behind a flag).** Three commits of the
   range change the sidebar for the flag `allPlaces` (Off): `2f31579d17`
   ("Sidebar: every place that's yours in one list"), `e67019b0e6` (a
   Settings switch for each own place) and the sidebar part of
   `c39e2af3fd`. Their backend part is one row of `docs/feature-flags.md`
   (`:63`): with two or more own places, the sidebar groups the bots
   under a header for each place, with a pill that narrows the list to
   one place, and the rail of places steps aside. The app asks each own
   server for its bots once a minute while its window is in use, and
   keeps their names in `places-seen.json`. The code is in `src/` and
   `electron/` and was not read (backend only). The server part of
   `c39e2af3fd` is the place proxy, recorded in
   [`remote-bots.md`](remote-bots.md) "Changes up to `741b0e8684`".
2. **No change of the department rules.** `server/default-groups.ts`,
   `server/department-access.ts`, `server/routes/groups.ts`,
   `server/bot-visibility.ts`, `server/routes/sidebar-sections.ts`,
   `server/department-grants.ts`, `server/host/team-messages.ts` and the
   order routes have no change in the range. `server/index.ts:11897` and
   `:12020` do not move. (At `551b3a887f` they are `:11896` and `:12019`:
   see "Changes up to `551b3a887f`".)
3. **Lines that moved** (each checked by its text; the lines at
   `26a102f16` in the section "Changes up to `26a102f16`" were the same at
   `68e42e6e61`):
   - `server/section-context.ts` gets 8 lines at `:172-179`
     (`departmentKeys`, from `2d13d4193d`, a skill for a department: see
     the skills research file). It now has 480 lines. Lines after 171 move
     by +8: the shared order `:195-202` → `:203-210` (`:199` → `:207`,
     `:200` → `:208`), rename and delete `:204-250` → `:212-258`, and
     `ruleFloor` of the meta `:390-391` → `:398-399`. Lines up to 171 do
     not move.
   - `server/request-auth.ts` gets 5 lines at `:338-342` and 1 line at
     `:419` (other features). So `CLIENT_ALLOW` of the sidebar
     `:535-539` → `:541-545` (`:538` → `:544`), and `requiredScope`
     `:587-594` → `:596-603`.

Files read for this section: the diff of `server/section-context.ts` and
`server/request-auth.ts` from `68e42e6e61` to `741b0e8684`, and the moved
lines by their text; `git diff --stat` of the other cited server files.

## Changes up to `551b3a887f` (v0.1.199 and after)

Each line number in this section is at `551b3a887f` (upstream main,
2026-12-08). The range `741b0e8684..551b3a887f` has 37 backend commits,
and the tag v0.1.199 (`e096d48b4c`) is inside it. Batch 25 read the range
for this file, backend only. No commit of the range is owned by this file.

1. **No change of the departments, the orders or the reads.** This
   command gives no commit:

   ```
   git log --oneline --no-merges --full-history 741b0e8684..551b3a887f -- \
     server/section-context.ts server/routes/sidebar-sections.ts \
     server/default-groups.ts server/department-access.ts server/routes/groups.ts \
     server/bot-visibility.ts server/department-grants.ts server/host/team-messages.ts \
     server/routes/bot-order.ts server/routes/group-order.ts \
     server/host/person-bot-order.ts server/store.ts server/peer-roster.ts \
     server/department-wall.ts packages/phone-protocol/src/departments.ts \
     server/routes/bot-settings.ts server/routes/channels.ts server/routes/inbox.ts
   ```

   So the facts and the lines of the sections "Changes up to `26a102f16`"
   and "Changes up to `741b0e8684`" for these files hold at `551b3a887f`.
   The server parts of the problems of section 5 of
   [`../changelog.md`](../changelog.md) that this file records (8.2) do
   not change. The window cites (`src/`) were not checked, because a batch
   reads the backend only.
2. **Lines that moved** (each checked by its text):
   - `server/index.ts`: the people-only skip `:11897` → `:11896`, and the
     department group check `:12020` → `:12019`. The diff removes one line
     net at `:475-476`, so each line from `:477` to `:12342` moves by -1. `2501e7f04d` moves the
     routes of routines, connectors and a bot's soul and history out of
     `server/index.ts` into `server/routes/`. No route of this file moves.
   - `server/request-auth.ts`: two lines come in at `:711-714`
     (`016ad5873d`, `74723688cc`). `CLIENT_ALLOW` of the sidebar
     `:541-545` and `requiredScope` `:596-603` do not move.
### Notes from other groups and worktrees (checked at `551b3a887f`)

- No note of batches 24 and 25 changes a fact of this file. The note on
  `departmentKeys` (`server/section-context.ts:172-178`) is in item 3 of
  the section "Changes up to `741b0e8684`" already, and that file has no
  diff in this range.

Files read for this section: the diffs of `server/request-auth.ts` and
`server/index.ts` from `741b0e8684` to `551b3a887f` (the hunks only), the
moved lines by their text.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

Each line number in this section is at `3597bf62b6` (2026-12-10). The
range `551b3a887f..3597bf62b6` holds the releases v0.1.200 (`a475ee0999`)
and v0.1.201. Batch 26 read the range for this file, backend only. No
commit of the range is owned by this file.

1. **No change of the departments, the orders or the reads.** The command
   of item 1 of "Changes up to `551b3a887f`", run for the range
   `551b3a887f..3597bf62b6`, gives only two files:
   - `server/store.ts` (`fc7eb31a5b`, `3e5879251c`, v0.1.200). The load
     reads the bots and the groups through `rosterOrEmpty` (`:291`,
     `:294`). A `thread.deleted` event now names its bot (`:132`, `:862`).
     The department and order methods did not change: `renameSection`
     `:654`, `deleteSection` `:717`, `reorderBots` `:1927-1932`,
     `reorderGroups` `:1934-1936`. `reorderBots` still changes the list in
     memory before the save, and `reorderGroups` still saves first.
   - `server/bot-visibility.ts` (`3e5879251c`): a member gets a
     `thread.deleted` frame only for a bot that the member sees, and only
     with the threads that are not hidden from the member (`:630-635`). The
     lines before `:627` do not move, so `:289-290` holds.
   So the facts of the earlier sections for these files hold at
   `3597bf62b6`. The window cites (`src/`) were not checked, because a
   batch reads the backend only.
2. **Who may call a route** (`server/request-auth.ts`):
   - `requiredScope` is now `:619-632`. It takes a fourth argument
     `member` (a session with an email), and a rule of `CLIENT_ALLOW` with
     `memberOnly` counts only for a member (`:628`, `4af3a242ed`,
     v0.1.201). The memberOnly rules are the per-bot computer routes
     (`:612-616`). No sidebar rule is memberOnly, so the sidebar routes
     have the same scope as before.
   - A session of the browser extension of the reference is never admin
     (`15d2d6af85`, v0.1.201, the comment at `:634-637`). It reaches only
     the client routes and its own routes (the reach check of that session, `:653-656`;
     the check at `:837-839`). So such a session can read the department
     meta, but it cannot reorder, rename or delete a department.
   - The 403 for a missing scope is now at `:843`.
   - A phone paired to the owner's computer may now set `hidden` of a bot,
     which archives it (`372ee8c9fb`, v0.1.201, `:681-686`). The fields
     `sidebarHidden`, `pinned` and `unread` were already allowed.
3. **Three UI commits, one line each, not read** (backend only): a drag
   of a bot onto the pinned tiles pins it (`d3a80901c0`, in the v0.1.200
   note "Drag a bot onto the sidebar's tiles to pin it."), the bottom row
   of the Simple sidebar comes back (`b1f2f838a2`, v0.1.200), and the
   "+N" chip of a group stack is tighter (`3ea8a06f15`, v0.1.201).
4. **Lines that moved** (each checked by its text):

   | Cited in this file | At `3597bf62b6` |
   |---|---|
   | `server/index.ts:11896` (at `551b3a887f`, the people-only skip) | `:11876` |
   | `server/index.ts:12019` (at `551b3a887f`, the department group check) | `:12000` |
   | `server/index.ts:4039-4042` (at `95f3c9f16`, `readCursor`) | `:4051-4054` |
   | `server/index.ts:953` (at `95f3c9f16`, `createPersonBotOrder`) | `:957` |
   | `server/request-auth.ts:541-545` (`:544`) (the sidebar rules of `CLIENT_ALLOW`) | `:557-561` (`:560`) |
   | `server/request-auth.ts:596-603` (`requiredScope`) | `:619-632` |
   | `server/request-auth.ts:735-737` (at `eb9059671`, the 403) | `:839`, `:843` |
   | `server/store.ts:1936-1948` (at `54a74441f`, the bot and group order) | `:1927-1936` |
   | `packages/phone-protocol/src/wire.ts:872` (`section` and `defaultKind` of a room) | `:854`. The `section` of a bot is `:352` |

### Notes from other groups and worktrees (checked at `3597bf62b6`)

- No note of batch 25 or batch 26 changes a fact of this file.
- The batch 24 note on `allPlaces` stays refused (UI only, see
  "Changes up to `741b0e8684`").

Files read for this section: the diffs of `server/store.ts`,
`server/bot-visibility.ts` and `server/request-auth.ts` from `551b3a887f`
to `3597bf62b6` (the hunks only), and the moved lines by their text.


## 2. Files read completely

Eight readers read the files. Each reader read each file of its group from
the first line to the last. A file marked "ranges" was read only in the
ranges given.

### 2.1 Read completely

| Group | Files (lines) |
|---|---|
| Documents | `docs/verification/sidebar.md` (133), `docs/verification/teams.md` (160), `docs/verification/sidebar-attention.md` (49), `docs/verification/team-access.md` (47), `apps/docs/content/docs/features/bots-and-tasks.mdx` (73), `src/lib/new-bot.ts` (107), `src/lib/default-bot.ts` (165) |
| The sidebar | `src/components/Sidebar.tsx` (1654, in four ranges that cover all lines, 1651 at v0.1.190) |
| Rows and menus | `src/components/SidebarBotMenu.tsx` (484), `src/components/SidebarTeamMenu.tsx` (90), `src/components/SidebarRowMarkers.tsx` (68), `src/components/SidebarBotActivity.tsx` (286), `src/components/SidebarPopoverMenu.tsx` (492), `src/components/bot-panel/bot-actions.ts` (102) |
| Departments, window | `src/components/SidebarSections.tsx` (155, 160 at v0.1.190), `src/components/SidebarSectionHeader.tsx` (292), `src/components/SidebarSectionPicker.tsx` (123), `src/components/bot-sections.ts` (104), `src/lib/sidebar-layout.ts` (360), `src/lib/sidebar-fold.ts` (56), `src/lib/one-list.ts` (149), `src/components/one-list-sidebar.ts` (108), `src/components/sidebar-state.ts` (37), `src/lib/sidebar-preferences.ts` (511, 510 at v0.1.190) |
| Drag and order | `src/components/SidebarBotDrag.tsx` (243), `src/lib/sidebar-bot-drop.ts` (93), `src/components/SidebarRoomDrag.tsx` (163), `src/lib/sidebar-room-drop.ts` (28), `src/lib/sidebar-shortcut-order.ts` (30), `shared/bot-order.ts` (39), `server/routes/bot-order.ts` (41), `server/routes/group-order.ts` (35), `server/host/person-bot-order.ts` (69) |
| Departments, server | `server/section-context.ts` (187; 463 at `eb9059671`, changed in v0.1.193), `server/department-grants.ts` (58), `server/routes/sidebar-sections.ts` (121; 234 at `eb9059671`, changed in v0.1.193), `server/routes/teams.ts` (238), `server/bot-folder.ts` (87) |
| Read marks and sounds | `src/lib/notify.ts` (66), `src/lib/notification-preferences.ts` (171), `src/components/NotificationSettingsRows.tsx` (126), `src/lib/window-prefs.ts` (125, 128 at v0.1.190), `src/lib/window-pref-changes.ts` (17), `src/lib/bot-unread.ts` (34), `src/lib/folder-read.ts` (77), `src/state/bot-read.ts` (18), `shared/bot-read.ts` (3), `src/state/read-visible.ts` (173), `src/state/inbox.ts` (167), `server/routes/inbox.ts` (46), `server/held-unread.ts` (14), `src/components/unread-notice.ts` (48) |
| Tests | `src/components/Sidebar.departments.test.ts` (524), `src/components/Sidebar.bot-reorder.dom.test.ts` (148), `src/components/SidebarTeamMenu.test.ts` (110), `src/components/SidebarBotRead.test.ts` (241), `src/components/SidebarSections.test.ts` (72), `src/components/SidebarSectionHeader.test.ts` (238), `src/components/SidebarSectionHeader.naming.dom.test.ts` (78), `src/lib/sidebar-layout.test.ts` (473), `src/lib/sidebar-bot-drop.test.ts` (91), `server/host/person-bot-order.test.ts` (43), `server/routes/sidebar-sections.test.ts` (30), `src/lib/notify.test.ts` (277), `src/lib/notification-preferences.test.ts` (226), `server/routes/inbox.test.ts` (100) |

### 2.2 Read in ranges

| File (lines) | Ranges |
|---|---|
| `server/store.ts` (2254, 2251 at v0.1.190, ranges at `95f3c9f16`) | 1-9, 120-140, 154-157, 180-186, 270-320, 400-428, 545-552, 640-800, 834-842, 1530-1600, 1915-1965, 2006-2030 |
| `server/index.ts` (15,217) | 196, 631, 952-953, 1250-1295, 4035-4048, 4435-4490, 4695-4715, 11955, 11985, 12035-12037 |
| `src/state/store.tsx` (3258) | 14, 585-600, 718, 885-960, 1060-1075, 1108-1135, 1805, 2478-2560, 2805-2820, 2945-2960, 3000-3100, 3156 |
| `server/peer-roster.ts` (484) | 1-160, 298-415 |
| `server/routes/bot-settings.ts` | 165-230 |
| `server/routes/channels.ts` | 330-375 |
| `server/routes/app-settings.ts` | 1-50 |
| `server/host/place-inbox.ts` (327), `server/host/person-inbox.ts` (578) | 25-27, 90-125, 280-315; 33-34, 130-160, 530-560 |
| `server/registry-store.ts`, `server/atomic.ts`, `server/registry-save.ts` | 60-160; 100-145; 45-75 |
| `apps/docs/content/docs/features/chat-and-teams.mdx` (137), `docs/team-cloud.md` (1143) | 40-75; 410-420, 688-742 |
| `electron/places-together.mjs` | 560-585 |

The test files `src/components/bot-sections.test.ts`,
`src/lib/bot-read.test.ts` and `src/lib/sidebar-preferences.test.ts` were
read by their test names only. `scripts/testing/team-lifecycle-ui.e2e.test.ts`
was read by grep only (section 6).

### 2.3 Claims that the lead checked against the code

| Claim | Lines | Result |
|---|---|---|
| Rows never move for unread or work: `floats` is always false, and the Unread list is off | `src/components/Sidebar.tsx:1094-1098`; `src/lib/sidebar-layout.ts:198-224` (lines at v0.1.190) | Agrees |
| A role that is not known yet allows a bot drag. The department order waits for a known role | `src/components/bot-sections.ts:10-12`, `:48-52` | Agrees |
| A bot order save has no queue and rolls back to the order from before this move | `src/components/bot-sections.ts:36-45` | Agrees |
| A department order save has a queue, a 10 s limit and an undo that checks for a newer move | `src/components/bot-sections.ts:66-99` | Agrees |
| A cross-list drag sends two writes: the department, then the order | `src/components/SidebarBotDrag.tsx:84-85` | Agrees |
| `reorderBots` changes memory before the save. `reorderGroups` saves first | `server/store.ts:1936-1948` (lines at v0.1.190) | Agrees |
| A broken `bot-orders.json` loads as empty, and the next save writes over it. A failed save only logs | `server/host/person-bot-order.ts:16-31` | Agrees |
| A broken `section-contexts.json` refuses each write and reads as no departments | `server/section-context.ts:53-78` | Agrees |
| The first offer of a department order applies only while `ordered` is not set | `server/section-context.ts:117-124` | Agrees |
| A broken local list loads as empty, and a list keeps at most 100 items | `src/lib/sidebar-preferences.ts:382-421`, `:434-436` (lines at v0.1.190) | Agrees |
| The read sender drops `updatedAt` and every error | `src/state/read-visible.ts:10-13` | Agrees |
| The dot skips routine runs and archived threads. "Mark all as read" does not | `src/lib/bot-unread.ts:6-9`; `src/lib/folder-read.ts:9-14` | Agrees |
| The department "Mark all as read" has no in-flight ref, only `disabled` | `src/components/SidebarTeamMenu.tsx:15-35`; `src/lib/folder-read.ts:54-77` | Agrees |
| A department delete emits a `bot` event for every bot of the store | `server/store.ts:730-752` (lines at v0.1.190) | Agrees |
| `GET /api/sidebar-sections` has no visibility filter in the route | `server/routes/sidebar-sections.ts:42-44` | Agrees, but see section 9 |
| `useBotActions` has no caller outside a test | grep of `src/` | Agrees |
| `useUnreadHold` has no caller | grep of `src/` | Agrees |
| The per-bot peers list is gone. The store deletes the old fields at load | `server/peer-roster.ts:124-128`; `server/store.ts:414-419`, lines at v0.1.190; commit `5819d22d6` (v0.1.152) | Agrees |

### 2.4 Changes since the commits of the earlier research

The border records read older commits: `96ff84455` (2026-11-25) for
team-structure, notifications and chat-and-teams-site. Between `96ff84455`
and `95f3c9f16`, 11 files of this feature changed (418 lines added, 164
removed). Do not copy line numbers of these files from the border records.

| Change | Commit | Release |
|---|---|---|
| Rows keep their place. Unread and work show as marks (#7552) | `b8cf45d55` | v0.1.182. The row of v0.1.182 in `changelog.md` does not have it |
| One department order on the server, shown by every client | `13a7a61be` | after v0.1.184, no tag yet |
| Department order saves go one after the other | `ececd019d` | after v0.1.184 |
| Each department order save stops after 10 s | `4eb7a30da` | after v0.1.184 |
| After a save with no answer, show the order the server holds | `ff18c38eb` | after v0.1.184 |
| Move up and Move down in the department menu (phone) | `f02e1e39d` | v0.1.182 |
| A cleaner department menu | `8fad75e65` | after v0.1.184 |
| Cloud bots land in a place department in the one list (#7681) | `7227e1367` | after v0.1.184 |
| Room order: save one at a time, never restore an old order | `0e4a0ccbe` | v0.1.155 |

The release history of the base parts, from `git tag --contains`:

| Part | Commit | First release |
|---|---|---|
| Shared instructions for each section | `077f186fd` | v0.1.46 |
| The department routes leave `server/index.ts` | `9ebb0c3fd` | v0.1.123 |
| The fleet bot order, `PUT /api/bots/order` | `e68b20db2` | v0.1.125 |
| "Every bot can reach every bot" | `78c79a440` | v0.1.128 |
| Drag bots to reorder them and into departments (#3906) | `e6cc9b5c6` | v0.1.135 |
| The peers list is removed (#5188) | `5819d22d6` | v0.1.152 |
| On a team, unread marks, notices and the bot order are each person's own (#5168) | `f55d45c6e` | v0.1.152 |

## 3. How it works

### 3.1 The rows and their order on screen

1. The window gets the bots in the server order (`state.bots`). The layout
   splits them into lists (`src/lib/sidebar-layout.ts:113-135`):
   1. Hidden bots, bots hidden from the sidebar and the bot that the app
      welcomes now are left out (`:119-120`).
   2. Pinned bots go to "Pinned" (`:121-123`).
   3. One Chief with no department goes above all sections. On a phone it
      is a large tile (`src/components/Sidebar.tsx:1346-1352`) (lines at v0.1.190).
   4. Then the Chiefs of departments, the bots in departments, and the bots
      in no department (`src/lib/sidebar-layout.ts:125-133`).
2. Each list keeps the server order. The test says: "The server owns this
   order (PUT /api/bots/order); a reorder made on a phone must show up here
   unchanged." (`src/lib/sidebar-layout.test.ts:77`).
3. Rows never move by themselves. The comment says: "Rows keep their place
   while the app is in use: unread, work and a wait on the person show as
   marks on the row, never as a move to the top or into an Unread list. Only
   a pin, a drag, Alt+Up/Down or a move to a department moves a row."
   (`src/components/Sidebar.tsx:1094-1095`). The code passes
   `floats = () => false` and `unreadApart = false` (`:1096-1098`) (lines at v0.1.190). So
   `activeBotsFirst` changes nothing, and `unreadBotsApart` returns an empty
   Unread list (`src/lib/sidebar-layout.ts:201-202`, `:214-224`). The
   "Recent conversations" block of v0.1.190 is a separate list in the
   order of the newest message. It does not move a bot row (changed in
   v0.1.190, see the section "Changes up to `54a74441f`").
4. The sections show in this natural order: Pinned (only with pins), Group
   chats, Bot threads, Bots, then each department
   (`src/components/Sidebar.tsx:1103-1109`) (lines at v0.1.190). In Advanced mode, with
   no search and not in the column of avatars, the "Recent conversations"
   block shows above the sections (`:1353`) (changed in v0.1.190, see the section "Changes up to `54a74441f`"). The saved order of this device
   can change it (3.7). The department order of the server fills the places
   of the departments (3.3).
5. A department exists in the list when the server lists it, or when a shown
   bot or room names it (`sectionsInUse`, `src/lib/sidebar-layout.ts:157-162`).
6. Inside a section, the rows are: the drop slot (Bots only), the Chiefs of
   the department, its group chats, then its bots
   (`src/components/Sidebar.tsx:1422-1444`) (lines at v0.1.190).
7. ⌘1 to ⌘9 and ⌘⇧[ / ⌘⇧] use the rows as drawn on screen, read from the
   page, not `state.bots`. A bot in a collapsed department is not in that
   list (`src/lib/sidebar-shortcut-order.ts:1-30`).

### 3.2 Save the bot order and the room order

The bot order:

1. A drop or Alt+Up/Down gives the new order of one list
   (`src/components/SidebarBotDrag.tsx:78`).
2. `saveBotOrder` stops if the order of those ids did not change
   (`src/components/bot-sections.ts:38-39`).
3. It shows the new order at once (`botsOrdered`), then sends
   `PUT /api/bots/order {botIds}` with no wait (`:40-41`).
4. The server checks the body (`server/routes/bot-order.ts:24-33`):
   - The only key is `botIds`: a non-empty list of distinct, non-empty ids.
     Else 400 "botIds must be a non-empty array of distinct bot ids".
   - Each id exists and the caller can see it. Else 400
     "unknown bot: <id>". A hidden bot gets the same answer as a missing
     one, so the ids cannot probe the fleet.
5. The store reorders the list in place, saves `bots.json`, then emits
   `bots.order` (`server/store.ts:1938-1943`) (lines at v0.1.190). The list changes before the
   save. If the save throws, memory has the new order, the disk has the old
   one, and no event goes out.
6. The server sends `{kind: "bots.order", botIds}` with every bot id to each
   window (`server/index.ts:4484`). Each window applies a stable partial
   reorder. A frame that changes nothing keeps the state object
   (`src/state/store.tsx:925-926`, `:3032-3033`).
7. The answer is 200 `{botIds}` with only the bots the caller can see
   (`server/routes/bot-order.ts:37-39`).
8. If the request fails, the window shows the order from before this move,
   and an error (`src/components/bot-sections.ts:41-44`).

The error paths and the limits of the bot order:

- The saves of one window have no queue. Two fast moves send two requests
  at the same time. The server keeps the last one that it handles.
- The rollback has no check for a newer move. If the first of two moves
  fails, its rollback can undo the second move on screen while the server
  holds the second move (`src/components/bot-sections.ts:38-44`).
- The server has no version check. The last write wins for two windows or
  two people (`server/routes/bot-order.ts:35`).
- A bot can also reorder the fleet. The app setting `bots.order` ("Bot
  order") takes 1 to 100 ids and calls the same route
  (`server/app-settings/registry.ts:183-187`, `:396`) (lines at v0.1.190).
- On a Team Cloud, a User who is not an admin has an own order in
  `bot-orders.json`. An Owner or an Admin sets the team order
  (`server/host/person-bot-order.ts:1-2`, `:56`;
  `server/routes/bot-order.ts:34-35`). This part is for Team Cloud only
  (`server/index.ts:953`).

The room order has a queue and a safe rollback:

1. `saveRoomOrder` stops if nothing changed
   (`src/components/SidebarRoomDrag.tsx:20-21`).
2. The first save of a batch keeps the confirmed order of all rooms
   (`:22`).
3. It shows the new order at once, then chains
   `PUT /api/groups/order {groupIds}` after the save before it (`:25-27`).
4. The store saves a copy first, then changes the live list, then emits
   `groups.order` (`server/store.ts:1945-1948`) (lines at v0.1.190). The comment says "saved
   before the live list changes".
5. The last save of a batch can end with a failure. Then the window puts
   back the confirmed order of the rooms that the batch moved. It shows the
   last error (`src/components/SidebarRoomDrag.tsx:32-40`).
6. A room moves only up or down in its own list. It never moves to another
   department by drag (`src/lib/sidebar-room-drop.ts:12-15`).

### 3.3 The shared department order

1. The department list and its order are in `section-contexts.json`
   (`server/section-context.ts:14`, `:21-29`).
2. On mount, a person who is owner or admin offers the order that this
   device showed before. It sends `PUT /api/sidebar-sections/order
   {sections, first: true}` one time for each mount, when there are 2 or
   more departments (`src/components/SidebarSections.tsx:57-65`, lines at v0.1.190;
   `src/components/bot-sections.ts:62-65`). Errors are dropped on purpose,
   for an older server.
3. The server takes a `first` offer only while the flag `ordered` is not
   set (`server/section-context.ts:121`). The first device to update keeps
   its departments where they were (`src/components/SidebarSections.test.ts:48`).
4. A move of a heading calls `saveDepartmentOrder`
   (`src/components/SidebarSections.tsx:112`, lines at v0.1.190;
   `src/components/bot-sections.ts:73-88`):
   1. Stop if nothing moved.
   2. Keep `before` and take a request number.
   3. Show the new order at once (`sectionsOrdered`).
   4. Chain the PUT after the save before it, with a 10 s limit. "Moves
      reach the server in the order they were made: the server keeps the
      last order it gets." (`:68-69`).
5. The server checks the body: a non-empty list of distinct names, each a
   department that the caller can see. Else 400 "sections must be a
   non-empty array of distinct department names" or "unknown department:
   <name>" (`server/routes/sidebar-sections.ts:48-57`). It saves with
   `ordered: true` and emits `sections` (`server/section-context.ts:122`;
   `server/store.ts:649`, lines at v0.1.190).
6. After a failure, `undoMove` runs only if no newer move was made
   (`src/components/bot-sections.ts:89-99`):
   - A 4xx changed nothing, so the order from before comes back.
   - No answer or a 5xx may have been kept, so the window reads
     `GET /api/sidebar-sections` and shows the order that the server holds.
     If that read fails too, it shows the order from before.
7. A person who is not owner or admin, or whose role is not known yet, keeps
   the order of this device (`src/components/bot-sections.ts:48-52`).

### 3.4 Drag a bot

1. A drag is on when the sections are interactive or the sidebar is the
   column of avatars, never on a phone
   (`src/components/Sidebar.tsx:1102`, lines at v0.1.190). Sections are not interactive while
   a search query is set (`src/lib/sidebar-layout.ts:92-94`). The room drag
   is also off during a search (`src/components/Sidebar.tsx:1076`, lines at v0.1.190).
2. The person must be owner or admin, or the role is not known yet
   (`useMayMoveBots`, `src/components/bot-sections.ts:10-12`;
   `src/components/SidebarBotDrag.tsx:57`, `:177`).
3. `onDragStart` puts the bot id in the drag data under the type
   `application/x-<product>-sidebar-bot` (`src/lib/sidebar-bot-drop.ts:1`;
   `src/components/SidebarBotDrag.tsx:120-127`). `<product>` is the
   product name of the reference.
4. Over a row, the place comes from the pointer height
   (`src/lib/sidebar-bot-drop.ts:21-25`):
   - the middle half (25% to 75%) is "group", only when the target bot is
     in no department and the drag is not in the column of avatars.
   - else the upper half is "before" and the lower half is "after".
5. Over a whole section, a drop between rows or below the last row goes to
   the nearest row. A drop on the heading of a department puts the bot at
   its end (`src/components/SidebarBotDrag.tsx:189-224`).
6. When every bot is in a department, a dashed slot "Remove from
   department" shows at the top while a drag runs (`:225-228`).
7. `planBotDrop` returns nothing for a drop that changes nothing, a bot
   that is in no list, a drop on itself or an unknown target
   (`src/lib/sidebar-bot-drop.ts:47-55`). A "group" drop on a bot that is
   already in a department returns nothing. So departments cannot nest.
8. A move ("before", "after" or "end") does these writes
   (`src/components/SidebarBotDrag.tsx:78-89`):
   1. If the list changed, `moveBotsToSection` sets the department of the
      bot. In a local window it dispatches `updateBot {section}`, which goes
      through the patch queue of the bot to `PATCH /api/bots/<id>`
      (`src/components/bot-sections.ts:25-34`;
      `src/state/store.tsx:2809-2812`). A remote client sends
      `POST /api/sidebar-sections {name, botIds}`.
   2. `saveBotOrder` saves the order of the target list (3.2).
   These are two separate writes. One can fail and the other can succeed.
9. A drag that the column of avatars cannot show is refused: a move to
   another list, or a "group" (`:95-101`).
10. A drag begun while the role was not known drops nothing if the role
    turns out to be a member (`src/components/Sidebar.departments.test.ts:396`).
11. The drop uses the lists of the last render. A bot that another window
    removed during the drag is ignored (`src/lib/sidebar-bot-drop.ts:48-49`).

Alt+Up and Alt+Down:

1. Only Alt with ArrowUp or ArrowDown moves a row. Ctrl, Meta or Shift
   gives nothing (`src/lib/sidebar-bot-drop.ts:82-85`).
2. A row moves one place in its own list, and not past an end (`:73-80`).
3. The window says "{name} moved to position {position} of {count}" in a
   polite live region, and focuses the row on the next frame
   (`src/components/SidebarBotDrag.tsx:90-93`).

### 3.5 Make or rename a department in place

1. A "group" drop opens a name field in a new heading at the end of the
   list. The two bots show in it, the target bot first
   (`src/components/SidebarBotDrag.tsx:74-76`, `:166-167`;
   `src/lib/sidebar-bot-drop.ts:53`).
2. The default name is "New department", then "New department 2" and so
   on, the first free number (`src/lib/sidebar-bot-drop.ts:87-93`).
3. The field takes focus with all text selected. Its limit is 60
   characters (`src/components/SidebarSectionHeader.tsx:210-247`).
4. Enter or a blur commits. Escape cancels. A `settled` ref makes sure that
   only one of them runs, so Enter and then a blur commit one time
   (`:213`, `:219-241`).
5. On commit, a blank name gives the default name. Each visible bot that
   this server owns gets `updateBot {section: name}`
   (`src/components/SidebarBotDrag.tsx:154-157`). The department comes into
   being when a bot save names it (`server/store.ts:650-657`, lines at v0.1.190).
6. On cancel, the bots go back and nothing is saved (`:237`). Another drag
   over a heading that is being named is refused
   (`src/components/Sidebar.departments.test.ts:248-252`).
7. Rename in place (Simple mode): the department menu opens the same field
   with the old name. Commit sends `PATCH /api/sidebar-sections?section=<old>
   {name}`, then sets the list from the answer
   (`src/components/bot-sections.ts:101-104`). A failure shows the error
   (`src/components/SidebarBotDrag.tsx:160-162`). Advanced mode keeps a
   rename dialog (`src/components/Sidebar.tsx:1521`, lines at v0.1.190).
8. The server rules of rename (1 to 60 characters, no control characters,
   no merge, refused while a member is busy) are in
   [`team-structure.md`](team-structure.md) 3.13.

### 3.6 The department menu and delete

1. The menu opens from the "⋯" of a heading in Simple mode, or a right
   click in Advanced mode. A remote client and a department that cannot be
   changed get no menu (`src/components/Sidebar.tsx:1403-1411`, `:1355`, lines at v0.1.190).
2. The items are in 5.3.
3. Delete opens a confirmation (`src/components/Sidebar.tsx:1528-1540`, lines at v0.1.190):
   1. A ref stops a second confirm while one runs. Cancel is ignored while
      it runs (`:1531-1533`).
   2. It sends `DELETE /api/sidebar-sections?section=<name>`
      (`:1536`).
   3. The server refuses 409 when a team computer is assigned
      (`server/routes/sidebar-sections.ts:63`). The store refuses during
      active work, and when General would get two Chiefs
      (`server/store.ts:727-736`, lines at v0.1.190).
   4. The store moves the bots and rooms of the department to General. It
      removes the name from the grants of each Chief. It saves the bots, the
      rooms and the list file, and rolls back on an error (`:730-746`).
   5. It emits a `bot` event for every bot of the store, not only the moved
      ones, then a `group` event for each moved room, then `sections`
      (`:749-751`).
   6. The window gets the answer `{sections}` and dispatches
      `sectionDeleted`. This clears `section` on each bot and room of that
      name (`src/state/store.tsx:917-922`). The frames of step 5 then set
      the same state again.
   7. On an error, the message shows in the notice of the sidebar
      (`src/components/Sidebar.tsx:1538`, lines at v0.1.190).
4. A delete does not clear the collapsed state or the saved place of the
   department on this device (3.7).

### 3.7 Collapse and the order of this device

1. Three lists are in the browser storage of each device
   (`src/lib/sidebar-preferences.ts:14-16`, lines at v0.1.190): the collapsed sections, the
   section order of Advanced mode and the section order of Simple mode.
   Their keys are `<product>.sidebarCollapsedSections.v1`,
   `<product>.sidebarSectionOrder.v1` and
   `<product>.sidebarSectionOrder.simple.v1`.
2. A department in these lists is `section:<name>`
   (`src/lib/sidebar-layout.ts:18`, `:53-55`). The id is the name.
3. The hook reads the three lists one time at mount
   (`src/components/SidebarSections.tsx:46-48`, lines at v0.1.190).
4. A click on a heading flips its id and saves the whole list at once
   (`:87-92`). A collapse is off during a search and in the column of
   avatars (`src/lib/sidebar-layout.ts:92-103`). Tools is the exception:
   it keeps its collapsed flag in the column of avatars and during a
   search, and a click there flips it (`SidebarSections.tsx:82-88`)
   (changed in v0.1.190, see the section "Changes up to `54a74441f`").
5. A rename rewrites the old id in all three lists (`:93-100`). A delete
   does not. A new department with the old name comes back collapsed and in
   the old place.
6. A list holds strings of 1 to 240 characters, at most 100
   (`src/lib/sidebar-preferences.ts:382-421`, lines at v0.1.190). These are the error paths:
   - Bad JSON or one bad item makes the whole list empty (`:382-393`). The
     next click saves a list built from empty. This writes over the old
     list.
   - A new collapsed id goes at the end (`:434-436`), and a save keeps the
     first 100 (`:414`). With 100 ids stored, a new collapse shows on
     screen but is not saved. After a restart the department is open
     again.
   - Storage errors are swallowed (`:415-419`).
   - These lists have no `storage` listener (`:423-458`). Each window keeps
     its own copy from mount and saves its whole list. The last window to
     write wins.
7. `mergeSectionOrder` keeps the saved place of a section that does not
   show now (`src/lib/sidebar-layout.ts:311-345`). So old ids stay in the
   saved order.

### 3.8 "Mark all conversations as read" for one bot

1. The bot menu has the item. Advanced: "Mark all conversations as read".
   Simple: "Mark as read" while the bot shows unread, else "Mark as unread"
   (`src/components/SidebarBotMenu.tsx:334-341`, `:454-457`).
2. A ref `readInFlight` stops a second start (`:91`, `:96-97`).
3. `markBotRead` sends one `POST /api/bots/<id>/read {threadId}` for each
   unread thread, one after another, and dispatches `botPatched` after each
   (`src/lib/folder-read.ts:31-52`).
4. The list of unread threads is the list at the start. A thread that turns
   unread later is not read (`src/lib/bot-read.test.ts:72`).
5. On success the menu closes, but only if it is still the same menu
   (`src/components/SidebarBotMenu.tsx:103`).
6. On a failure, the menu stays open with "Could not mark all conversations
   as read. Completed reads were kept. Try again." and the error. A second
   click reads only the rest (`:104-106`;
   `src/components/SidebarBotRead.test.ts:80`).
7. The item is off while any read runs. In Advanced mode it is also off
   when `botUnreadThreadIds` is empty (`:457`). A remote client that is
   pinned to one thread does not get it (`docs/verification/sidebar.md:42-44`).

Two rules of "unread" differ:

- The dot of a row skips routine runs and archived threads
  (`src/lib/bot-unread.ts:6-9`).
- "Mark all as read" reads every unread thread, archived ones too
  (`src/lib/folder-read.ts:9-14`). A test makes this intended: "includes
  unfiled, filed, working, waiting and archived threads"
  (`src/lib/bot-read.test.ts:19`).
- So the Advanced item can be on for a row that shows no dot.

The server side of a read, `POST /api/bots/<id>/read`, is in
[`notifications.md`](notifications.md) 3.8. This file adds one fact. The
read cursor is the newest message at the time of the request
(`server/index.ts:4039-4042`). The window does not send the time it saw
(`src/state/read-visible.ts:10-13`). So a reply that arrives between
the view and the request is marked read.

### 3.9 "Mark all as read" for a department and for a folder

The department:

1. The item shows only while a bot or a group chat of the department is
   unread (`src/components/SidebarTeamMenu.tsx:19-20`).
2. `departmentUnread` takes two lists (`src/lib/folder-read.ts:54-60`):
   - the shown bots with unread threads whose trimmed `section` is the name.
   - the unread group chats (not direct chats) whose `section` is the name.

   Bots compare a trimmed name. Rooms compare the exact name.
3. A click sets `reading` and turns the button off (`:22`, `:32`).
4. `markDepartmentRead` reads each bot (3.8), then each unread thread of
   each group chat with `POST /api/groups/<id>/read {threadId}`, one at a
   time. "One request at a time, so a failure keeps every read before it."
   (`src/lib/folder-read.ts:62-77`). It does not use the batch form of the
   room route (`server/routes/channels.ts:343-357`).
5. On success the menu closes. On a failure a global error shows with the
   same text as 3.8, and the menu stays open
   (`src/components/SidebarTeamMenu.tsx:24-27`).
6. There is no in-flight ref, only the `disabled` button. The bot menu, the
   department menu and the unused hook `useBotActions` each have their own
   guard (`src/components/SidebarBotMenu.tsx:91`;
   `src/components/SidebarTeamMenu.tsx:18`;
   `src/components/bot-panel/bot-actions.ts:33-47`). A bot read and its
   department read can run at the same time and post the same thread two
   times. The server read is idempotent, so the second post changes
   nothing.
7. The list is the one at the click. A bot moved into the department during
   the loop is not read.

The folder of one bot:

1. The folder menu offers "mark as read" only when the folder has unread
   threads (`src/components/Sidebar.tsx:609`).
2. A click is refused while a read runs. The status says "Marking folder as
   read…", then "Folder marked as read", or an alert with the error
   (`:535-546`).
3. `markFolderRead` reads the unread threads of the folder with the same
   helper (`src/lib/folder-read.ts:16-29`).

### 3.10 Notification sounds

1. The switch "Notification sounds" is in Settings → Appearance, one for
   each device (`docs/verification/sidebar.md:92-94`). Its key is
   `omb-notification-sounds`. It is on unless the value is `"0"`
   (`src/lib/notification-preferences.ts:4`, `:27`).
2. There is no audio file. A notice gets `silent: true` when the switch is
   off. Else the operating system plays its own sound
   (`src/lib/notify.ts:53`; `src/lib/notify.test.ts:242-248`).
3. In the desktop app the notice goes to the bridge of the main process. If
   the bridge says no or fails, the page shows its own notice
   (`src/lib/notify.ts:61-65`).
4. A notice for a bot has the tag `<product>:<botId>`. A new notice for the
   same bot replaces the old one in one browser or in the bridge
   (`src/lib/notify.ts:31`; `electron/desktop-notifications.mjs:69-74`).
5. Each open window that gets a `notify` frame shows its own notice
   (`src/state/store.tsx:3083`). Two windows without focus each show a
   notice and each play the sound. No test covers this.
6. The other switches, the focus rule and the window preference report are
   in [`notifications.md`](notifications.md) 3.10 and 3.15.

### 3.11 The confirmations of the sidebar

1. **Archive a bot.** `requestArchive` checks `currentArchivableBot` before
   it shows the dialog, and again at confirm. The comment says: "A
   confirmation may span live fleet updates; never authorize from its
   snapshot." (`src/components/Sidebar.tsx:442-447`, `:1030-1038`, lines at v0.1.190). The
   check refuses the last active bot, a Chief and the default bot. After
   the archive, a notice with Undo shows for 5,000 ms
   (`:1024-1028`, `:1624-1648`).
2. **Delete a bot.** The menu sets the dialog with no check
   (`:1490`). Confirm dispatches `deleteBot` (`:1504`). For a Chief, the
   dialog offers "Archive instead", which sends `PATCH /api/bots/<id>
   {hidden: true, chiefOfStaff: false}`
   (`src/components/Sidebar.departments.test.ts:502-512`).
3. **Delete a department** (3.6).
4. **Delete a group chat.** Confirm reads the room from live state, because
   "it may have been removed while the dialog was open"
   (`src/components/Sidebar.tsx:1562-1574`, lines at v0.1.190).
5. **Delete all conversations of a bot.** The More menu has the item only
   with two or more threads. The dialog says "Delete all conversations
   (3)?" with the count (`src/components/SidebarBotRead.test.ts:183-195`).
6. The dialog puts focus on Cancel first, traps Tab, and gives focus back to
   the trigger on Escape (`docs/verification/sidebar.md:10-17`).

No confirmation guards these: move to a department, "mark all as read",
"Pin" and a drag.

### 3.12 The items of `bots-and-tasks.mdx`

Each item has a record. This file adds only the department of a new bot.

| Item (line of the page) | Record |
|---|---|
| A new bot from saved defaults (16) | [`bot-settings-ui.md`](bot-settings-ui.md) 3.3; [`bot-profile.md`](bot-profile.md) 3.9 |
| Review of a template draft, then Create bot (16) | `bot-settings-ui.md` 3.4; `bot-profile.md` 3.9 |
| Three direct threads at a time (22) | [`threads.md`](threads.md) 3.14 |
| Groups (50, 54) | [`bot-coordination.md`](bot-coordination.md) 3.2 to 3.8 |
| Hold a bot in a group (52) | `bot-coordination.md` 3.6 |
| Appoint or replace a Chief (58-60) | [`team-structure.md`](team-structure.md) 3.4 and 3.6 |
| Delegation (64) | `bot-coordination.md` 3.9 to 3.14 |

The department of a new bot:

1. A team User who is not an admin sends no `section`. The server applies
   its own default (`src/lib/new-bot.ts:54-62`).
2. A paired remote device sends `section` if one is given (`:63-66`).
3. Otherwise the window reads `GET /api/bot-defaults` and sets `section` in
   the draft (`:67-72`).
4. "New bot" in the department dialog makes the bot in that department at
   once (`apps/docs/content/docs/features/chat-and-teams.mdx:69`).

The page has one left-over. It says: "Existing sections keep their Chief
of Staff assignments and bot communication rules."
(`apps/docs/content/docs/features/bots-and-tasks.mdx:56`). The rules of
communication by section were removed in v0.1.128, and the per-bot peers
list in v0.1.152 (section 2.4).

## 4. The data

### 4.1 Types

| Type | Fields | Lines |
|---|---|---|
| Bot (the parts of this feature) | `section?: string` ("Optional labeled divider used to organize this bot in the sidebar"); `chiefOfStaff?`; `managedSections?`; `pinned?`; `unread?`; `tasks[].unread`; `tasks[].heldUnread` | `packages/phone-protocol/src/wire.ts:349-356` |
| Room | `section?: string`; `dm?` | `server/store.ts:784`, `:826-830` (lines at v0.1.190) |
| `BotLists` | a map from department name to bot ids. The key `""` is the bots in no department | `src/lib/sidebar-bot-drop.test.ts:5-9` |
| `BotDrop` | `{kind: "row", botId, place: "before" \| "after" \| "group"}` or `{kind: "end", list}` | `src/lib/sidebar-bot-drop.ts:4-12` |
| `BotMove` | `{kind: "move", section, order}` or `{kind: "group", botIds}` | `:14-18` |
| `Naming` | `{kind: "new", botIds, name}` or `{kind: "rename", section}` | `src/components/SidebarBotDrag.tsx:23` |
| `DepartmentOrder` | `{order, save(names), offer(names)}` | `src/components/bot-sections.ts:55-60` |
| Section id | built-in: `builtin:pinned`, `builtin:unread`, `builtin:channels`, `builtin:bot-chats`, `builtin:bots`, `builtin:attention`, `builtin:tools`. A department: `section:<name>` | `src/lib/sidebar-layout.ts:10-18`, `:53-60` |
| `NEW_DEPARTMENT` | `"\u0000new"`, the id of a department that has no name yet | `src/components/SidebarBotDrag.tsx:12` |

### 4.2 Files on disk

| File | Shape | After a failed read | Lines |
|---|---|---|---|
| `bots.json` | the bots, in the fleet order, each with `section` | loads as no bots. P76 has the overwrite | `server/store.ts:288-295` (lines at v0.1.190) |
| `groups.json` | the rooms, in the room order | loads as no rooms. P76 | `server/store.ts:296-300` (lines at v0.1.190) |
| `section-contexts.json` | `{version: 1, sections, contexts, memoryKeys, ordered?}`, and at `eb9059671` also `members?`, `coordination?`, `defaults?` (`server/section-context.ts:34-48`, changed in v0.1.193), mode 0600, atomic | a write refuses with `serverError.department.readFailed`. A read gives no departments | `server/section-context.ts:14`, `:21-29`, `:53-83` |
| `bot-orders.json` (Team Cloud only) | `{version: 1, orders: {personKey: botIds}}`, mode 0600, atomic | loads as empty. The next save writes over the orders of every person. A failed save only logs | `server/host/person-bot-order.ts:12-31` |

So a department lives in two places: the list file and the `section` field
of each bot and room. The department of a bot is not in the list file.

### 4.3 Browser storage (one copy for each device)

| Key | Value | Default | Lines |
|---|---|---|---|
| `<product>.sidebarCollapsedSections.v1` | JSON list of section ids | empty | `src/lib/sidebar-preferences.ts:14` (lines at v0.1.190) |
| `<product>.sidebarSectionOrder.v1` | JSON list of section ids (Advanced) | natural order | `:15` |
| `<product>.sidebarSectionOrder.simple.v1` | JSON list of section ids (Simple) | Pinned, Bots, Group chats, Bot threads first | `:16`; `src/lib/sidebar-layout.ts:270-281` |
| `<product>.sidebarDensity` | `"avatars"` for the column, else comfortable | comfortable | `src/lib/sidebar-preferences.ts:9`, `:21-34` |
| `<product>.sidebarPinnedHeight` (new in v0.1.190) | the height in px of the area of pinned circles | none: the old limit `min(40vh, 280px)` | `src/components/SidebarPinnedArea.tsx:4`, `:9-18`, `:21` |
| `omb-notification-sounds` | `"0"` or `"1"` | on | `src/lib/notification-preferences.ts:4`, `:27` |

### 4.4 State in memory only (lost at a restart)

- The drag state and a department that is still being named
  (`src/components/SidebarBotDrag.tsx:54-56`).
- The open state of a bot's thread list (`src/lib/search-disclosure.ts:3`)
  and the collapsed folders inside a bot (`src/components/Sidebar.tsx:460`, lines at v0.1.190).
- The batch state of the room order (`src/components/SidebarRoomDrag.tsx:16`).
- The queue and the request number of the department order
  (`src/components/bot-sections.ts:66-69`).
- The grant of a new department to a Chief waits in a microtask queue
  (`server/department-grants.ts:21`, `:35`). See P278.
- The per-person "mark as unread" holds of the window
  (`src/state/read-visible.ts:15-27`).
- New in v0.1.190 (see the section "Changes up to `54a74441f`"):
  - the cache of 200 thread previews, the queue of the sidebar reads and
    the map of the previews of the bot panel
    (`src/components/bot-panel/Conversations.tsx:19-23`, `:61`, `:85-87`).
  - the open state of the "Recent conversations" block
    (`src/components/SidebarRecentConversations.tsx:26`).
  - the open state of "Show N more" of a bot's thread list
    (`src/components/SidebarThreadRow.tsx:144`).
  - the one circle that shows its threads
    (`src/components/PinnedCircleThreads.tsx:341-342`).

### 4.5 HTTP routes of this feature

| Route | Body | Answer | Lines |
|---|---|---|---|
| `PUT /api/bots/order` | `{botIds}` | `{botIds}` | `server/routes/bot-order.ts:22-39` |
| `PUT /api/groups/order` | `{groupIds}` | `{groupIds}` | `server/routes/group-order.ts:19-33` |
| `GET /api/sidebar-sections` | none | `{sections}` | `server/routes/sidebar-sections.ts:42-44` (`:99-101` at `eb9059671`, changed in v0.1.193) |
| `PUT /api/sidebar-sections/order` | `{sections, first?}` | `{sections}` | `:48-59` (`:145-156` at `eb9059671`) |
| `POST /api/sidebar-sections` | `{name, botIds?}` (and `people?` at `eb9059671`) | `{section, sections, bots}` | `:93-118` (`:200-231` at `eb9059671`, changed in v0.1.193) |
| `PUT /api/sidebar-sections?section=` | `{addBotIds, removeBotIds}` | `{sections, bots}` | `:75-92` (`:174-199` at `eb9059671`, also as `/bots` for a Lead, changed in v0.1.193) |
| `PATCH /api/sidebar-sections?section=` | `{name}` | `{sections}` | `:60-74` (`:157-173` at `eb9059671`) |
| `DELETE /api/sidebar-sections?section=` | none | `{sections}` | `:60-74` (`:157-173` at `eb9059671`) |
| `GET /api/sidebar-sections/meta` (new in v0.1.193) | none | `{members, coordination, defaults}` for the departments the caller sees | `server/routes/sidebar-sections.ts:102-104` at `eb9059671` |
| `PUT /api/sidebar-sections/members`, `/defaults` `?section=` (new in v0.1.193) | the people list, or the defaults | the meta | `:105-132` at `eb9059671` |
| `PUT /api/sidebar-sections/coordination` (new in v0.1.193, admin scope) | `{enabled, mode, links?}` | the coordination | `:133-141` at `eb9059671` |
| `POST /api/bots/<id>/read` | `{threadId, reason?}` | `{bot}` | `server/routes/bot-settings.ts:173-197` |
| `POST /api/groups/<id>/read` | `{threadId}` or `{threadIds}` (at most 500) | `{group}` | `server/routes/channels.ts:338-363` |

The frames: `bots.order`, `groups.order` and `sections` each carry the whole
list (`server/index.ts:4446-4452`, `:4484-4485`).

## 5. The UI

### 5.1 A bot row

- Avatar size: 44 by default, 36 in a Simple row, 32 when the thread list
  shows (`src/components/Sidebar.tsx:714`, lines at v0.1.190).
- The marks (`src/components/SidebarRowMarkers.tsx:17-52`):
  - working: a green dot, "Working".
  - failed: a red dot, "Ran into a problem".
  - teammate: an accent dot, "Waiting on a teammate…".
  - queued: a grey dot, "Queued".
  - waiting: a yellow dot at the top right, "Waiting for you…". Waiting wins
    over unread.
  - unread: an accent dot, "Unread".
  - On a desktop the dot sits where the "⋯" button shows, and fades on
    hover. On a touch screen both show.
- A Chief has a crown. A live call has a phone icon. A pinned bot has a pin
  icon (`src/components/Sidebar.tsx:759-777`, lines at v0.1.190).
- The second line, in order: the waiting text, "waiting on teammate",
  "Queued", the last line of a failed turn, the place line, else the
  preview. A working bot shows its current step (`:828-831`).
- A bot being deleted shows a spinner and "Deleting the bot and any desktop
  it owns…", and no hover actions (`:821-825`, `:896`).
- A thread row under a bot has a second line in Advanced mode: the last
  visible line of the thread. A row with no title shows that line as its
  title (changed in v0.1.190, see the section "Changes up to `54a74441f`").
- A bot that turns unread plays a motion of its avatar for 8,400 ms
  (`src/components/unread-notice.ts:10-26`). There is no sound in the row.

### 5.2 The bot menu

Simple mode, top to bottom (`src/components/SidebarBotRead.test.ts:174`):
"Pin", "Move to department", "Mark as read", "New thread", "View threads",
"Rename", "Publish", "Copy conversation ID", "More", "Archive", "Delete".

- "Move to department" is a flyout: one row for each department (the
  current one has a check and is off), "New department…" and "Remove from
  department" (`src/components/SidebarBotMenu.tsx:310-320`).
- "More" holds "Edit profile", "Pause bot", "Pause every bot", "Make Chief
  of Staff", "Duplicate" and "Delete all conversations…"
  (`src/components/SidebarBotRead.test.ts:233`).

Advanced mode (`src/components/SidebarBotMenu.tsx:417-479`): the thread
items, "Pin", the Chief item, "Move to department" (it opens a separate
picker), "Mark as Unread", "Mark all conversations as read", "Edit Profile",
"Duplicate", the pause items, "Publish", "Copy conversation ID", the move
items and the leave items.

The picker of Advanced mode (`src/components/SidebarSectionPicker.tsx:64-120`):
the heading "Move to department", one row for each department, a field
"New department…" (60 characters) with "Add", and "Move to General" in red
when the bot has a department.

### 5.3 A department heading and its menu

- Simple mode draws a quiet line with the name. The "⋯" button, "Actions
  for {name} department", shows on hover. The chevron shows on hover or
  focus. The whole line is the drag source
  (`src/components/SidebarSectionHeader.tsx:84-139`).
- Advanced mode draws a heading with "Share {name}", "Delete {name}
  department" (a trash icon) and a grip "Drag to reorder" (`:141-207`).
- A collapsed heading shows marks: a dot for waiting, a dot for unread, and
  a green pulse for working only when neither dot shows. A number gives the
  rows that need the person (`:249-292`). Example: "1 waiting for you, 2
  unread, 2 working".
- Alt+Up and Alt+Down move the heading (`:62-71`).
- The menu items, in order (`src/components/SidebarTeamMenu.test.ts:85`):
  "Add bots", "Rename department", "Settings for all bots…", "Pause
  department", "Mark all as read", "Share", a separator, "Delete department"
  in red. "Move up" and "Move down" show only on a phone (`:94`).
- An empty department has an "Add bots" button. With members it says "Add
  or remove bots" (`src/components/Sidebar.tsx:1445-1449`, lines at v0.1.190).
- The delete dialog: title "Delete {name} department?", button "Delete
  department". Advanced text: "Bots and group chats move to General with
  their conversations intact. The department and its shared instructions
  are deleted. This cannot be undone." Simple text: "Its bots and group
  chats stay, with their conversations, outside any department. The
  department and its shared instructions are deleted. This cannot be
  undone." (`src/components/Sidebar.tsx:1528-1540`, lines at v0.1.190).

### 5.4 The drag

- The dragged row is at 40% opacity. A "group" target gets an accent
  outline. "Before" and "after" draw a 2 px accent line
  (`src/components/SidebarBotDrag.tsx:33-40`).
- A heading that a bot would go into gets an accent outline
  (`src/components/SidebarSectionHeader.tsx:56-57`, `:82`).
- The name field of a new department has the label "New department name"
  (`src/components/SidebarBotDrag.tsx:235`).

### 5.5 Settings

The row "Notification sounds" says: "Play this computer's alert sound when
an agent finishes or needs you. Turn it off to keep the banners but lose
the chime (handy on a call, where the agent is already talking to you)."
Simple mode: "Plays a sound when a bot finishes or needs you."
(`src/components/NotificationSettingsRows.tsx:109`). The switch does not
need the notice permission.

## 6. The tests

| Test file | What it shows |
|---|---|
| `src/components/Sidebar.departments.test.ts` (524) | A drag saves only the bots of the target list. A middle drop opens the name field with "New department", and a blank commit keeps the default name. The first free name. Escape puts the bots back. A drop on a heading or between rows. A drop out of a department. The "Remove from department" slot. Alt+Up/Down and its announcement. Busy and waiting bots keep their place. A member without the admin scope cannot drag, also from a handler of an old render. A drag begun before the role was known drops nothing. Rename in place sends the PATCH. The delete text. Move up and Move down only on a phone. The move flyout. "Archive instead" for a Chief |
| `src/components/Sidebar.bot-reorder.dom.test.ts` (148) | A real render in Simple and Advanced mode: drop below, a working bot keeps its place, Alt+arrow past a working bot, a waiting bot keeps its place, an unread bot keeps its place |
| `src/lib/sidebar-bot-drop.test.ts` (91) | The middle half groups. A drop that changes nothing plans nothing. Unknown ids plan nothing. Only Alt+ArrowUp and Alt+ArrowDown. The first free name. The float cases, which the app does not use now |
| `src/lib/sidebar-layout.test.ts` (473) | Built-in ids do not clash with department names. `section:<name>` round-trips. Lists keep the server order. Collapse is off during a search. The saved section order and the place of an empty section. Simple order. The department order of the workspace. Also `activeBotsFirst` and the Unread list, which the app does not use now |
| `src/components/SidebarSections.test.ts` (72) | The workspace order fills the places of departments. A move saves it. The offer runs one time. A person who may not change it keeps the device order |
| `src/components/bot-sections.test.ts` (names only) | Two quick moves go one after the other. Each save stops after a limit. After no answer or a 5xx, the window shows the order of the server. After a refusal, the order from before |
| `src/components/SidebarSectionHeader.test.ts` (238), `.naming.dom.test.ts` (78) | The two looks. Delete is separate from collapse. The attention marks and the count. Enter then blur commits one time. Escape cancels |
| `src/components/SidebarTeamMenu.test.ts` (110) | "Mark all as read" only while something is unread. It reads bots, then rooms, and closes the menu. A failure shows an error and keeps the menu. The order of the items |
| `src/components/SidebarBotRead.test.ts` (241) | Two quick clicks start one read. Progress. The menu closes after the last read. A failure keeps the done reads, and a retry reads only the rest. A reopened menu is not closed by an old read. The Simple toggle. The item order of the Simple menu |
| `src/lib/bot-read.test.ts` (names only) | Archived and working threads are read too. Reads go in order. A partial failure keeps the done reads. New threads that arrive during a read are not read. Hundreds of threads with no parallel requests. No write when all are read |
| `server/host/person-bot-order.test.ts` (43) | The own order of a person survives a restart. A new bot takes its team place. The frame is rewritten for each person |
| `server/routes/sidebar-sections.test.ts` (30) | Only the mapping of store refusals to error keys |
| `src/lib/notify.test.ts` (277), `src/lib/notification-preferences.test.ts` (226) | Sounds on by default, `silent: true` when off. One banner with the bridge, the page banner when the bridge says no. The switch survives a reload and follows other windows |
| `server/routes/inbox.test.ts` (100) | The Inbox read-all of a Team Cloud, which is idempotent. Not the sidebar |
| `scripts/testing/team-lifecycle-ui.e2e.test.ts` (359, by grep only) | A rename keeps the collapsed list and the section order in browser storage (`:90-106`). The delete confirm: focus, Cancel, Escape, and a confirm that removes the department and its shared instructions (`:178-251`) |
| `src/lib/sidebar-preferences.test.ts` (names only) | The collapsed list and the orders round-trip. Bad storage is ignored. Arrays are capped. Blocked storage is tolerated (`:100-149`) |
| `src/components/Sidebar.conversation-preview.dom.test.ts` (new in v0.1.190, names only) | Same titles show their preview lines. A branch change reads the preview again. At most 4 sidebar reads, and a hidden row drops its read. The panel shares the sidebar request. A failed read does not run again on a render. No read while the window is hidden. The panel keeps each preview past the cache of 200 (`:61-224`) |
| `src/components/Sidebar.recent-conversations.dom.test.ts` (new in v0.1.190, names only) | The list shows work of all departments and opens the exact conversation, on a desktop and on a phone (`:63`). The room thread in the fork panel is current, and no row is current while the person writes a new chat (`:106`) |
| `src/components/Sidebar.pinned-show-all.dom.test.ts` (names and `:29-35`, `:118-140`) | Ten ungrouped threads before "Show all". 13 unread threads show 10 rows and "Show 3 more". "Show all", a search and bulk select show every row |
| `src/components/SidebarPinnedArea.dom.test.ts` (new in v0.1.190, names only) | A drag changes the height and the window keeps it. The area leaves room for the list and follows a smaller window (`:42`, `:57`) |
| `src/components/PinnedCircleThreads.dom.test.ts` (new in v0.1.190, names only) | One circle at a time shows its threads, in one row or across rows. A search opens one match, and a jump to a thread opens its circle (`:46`, `:57`) |

No test in the files read covers these:

- the server side of `PUT /api/bots/order` (its checks, its broadcast).
- a failed bot order save and its rollback.
- the collapsed state after a delete, and a collapse past 100 entries.
- a corrupt `bot-orders.json`.
- a drag while another window changes the list, and two writers of one
  order.
- a double click on the department "Mark all as read".
- one notice from two windows.

## 7. Ours compared

Our crates have no part of this feature yet. Our sidebar
(`crates/bot-desktop/ui/src/features/sidebar/Sidebar.tsx`, 385 lines) has a
search field, an Inbox row, one Chief row above a "Bots" group, and a
"Tools" group. The open state of each group is React state. Our `Bot` type
(`crates/bot-desktop/ui/src/features/bots/types.ts`) has `id`, `name`,
`color`, `model`, `isChief`, `lastActive` and `messages`. It has no
department, no position and no unread field.

| Part | The reference | Ours |
|---|---|---|
| The rows and the marks | `src/components/Sidebar.tsx:697-918` (lines at v0.1.190), `SidebarRowMarkers.tsx`, `SidebarBotActivity.tsx` | `bot-desktop/ui/features/sidebar`. The marks need the thread state of step 11 and the unread state of P314 |
| The bot order | `server/routes/bot-order.ts`, `server/store.ts:1936-1943` (lines at v0.1.190), `src/components/bot-sections.ts:36-45` | `bot-core`: a position column of the bot table in the store of step 8. No step yet (T1) |
| Departments | `server/section-context.ts`, `server/routes/sidebar-sections.ts`, `server/store.ts:648-753`, `:1532-1589` (lines at v0.1.190) | `bot-core`: a department table with an id (P278), a department id on the bot and the room. No step yet (T1) |
| The department order | `server/section-context.ts:117-124`, `src/components/bot-sections.ts:66-99` | a position column of the department table (T1) |
| Drag and the name field | `src/components/SidebarBotDrag.tsx`, `src/lib/sidebar-bot-drop.ts`, `SidebarSectionHeader.tsx` | `bot-desktop/ui/features/sidebar`. The plan logic of a drop is pure, so it can move to `bot-core` as one function with tests |
| Collapse | `src/lib/sidebar-preferences.ts:14-16` (lines at v0.1.190), `SidebarSections.tsx` | `bot-desktop`, a setting of the window (T4) |
| Mark all as read | `src/lib/folder-read.ts`, `SidebarBotMenu.tsx:91-111`, `SidebarTeamMenu.tsx:15-35` | `bot-core`: one read command (T5, T6, P324) |
| Notification sound | `src/lib/notify.ts:53`, `notification-preferences.ts` | `bot-desktop`, the Rust banner of P321 |
| The confirmations | `src/components/Sidebar.tsx:1030-1055`, `:1504-1574` (lines at v0.1.190) | `bot-desktop`, the Astryx `Dialog` (D16) |
| The per-person order of a Team Cloud | `server/host/person-bot-order.ts` | not planned while P351 keeps one person |

## 8. Where we can be better

### 8.1 Proposals

**T1. Two plan parts for this feature.**

1. With step 11: a position for each bot and each room in the store of
   step 8, the bot rows with their marks, the drag and Alt+Up/Down, and the
   confirmations in `bot-desktop`.
2. With step 14, after P278 and P279: the department table (an id, a name,
   a position), the department of a bot and a room, the name field, the
   department menu and the department "mark all as read". The unread marks
   also need the step of P314.

- Gap. The feature is in the group "later" and has no step.
- Why: the order and the department are work state, so they belong to the
  store, not to the window. Departments need the id of P278 and the Chief
  rule of P279, which are in step 14.
- Source: `server/store.ts:1936-1948`, lines at v0.1.190; `server/section-context.ts:14-29`.

**T2. A move to a department and a new position are one command and one
transaction.**

- Problem in the reference: a drag across lists sends two writes. The
  department goes through the patch queue of the bot, which waits up to
  400 ms in memory. The order goes in a separate `PUT /api/bots/order`. One
  can fail while the other succeeds, and a crash in the 400 ms loses the
  department (`src/components/SidebarBotDrag.tsx:84-85`;
  `src/components/bot-sections.ts:25-45`; `src/state/bot-patch-queue.ts:165`, lines at v0.1.190).
  The release problems: "The same work done two times, or lost" and "State
  lost at a restart or a crash". The reference fixed the same problem for
  threads: "Thread changes are saved before they're shown" (v0.1.115).
- Why: the `AGENTS.md` rule "the row and its event in one transaction". A
  drag gives one event with the department and the position. The 400 ms
  wait is already in P682. This proposal adds the two writes of one drag,
  as new facts for P682.
- Source: as above.

**T3. Each order change carries the revision that the window saw, and the
window has one queue for each order.**

- Problem in the reference: the saves of the bot order have no queue and no
  check for a newer move. The rollback of a failed first move can undo a
  second move on screen while the server keeps the second move
  (`src/components/bot-sections.ts:36-45`). The server has no version
  check, so the last write wins (`server/routes/bot-order.ts:35`). The
  reference fixed this for rooms (`src/components/SidebarRoomDrag.tsx:13-41`)
  and, after v0.1.184, for departments (`ececd019d`, `4eb7a30da`,
  `ff18c38eb`), but not for bots. The release problem: "Busy and races
  between bots". The reference fixed it for rooms in v0.1.155
  ("Room order: save one at a time, never restore an old order",
  `0e4a0ccbe`) and for departments in commits after v0.1.184. The bot order
  never got the same fix.
- Why: one rule for the three orders. A stale move gets a typed refusal,
  and the window shows the order of the store.
- Source: `src/components/bot-sections.ts:36-99`;
  `src/components/SidebarRoomDrag.tsx:13-41`.

**T4. The collapsed state is keyed by the department id, and a failed read
of the window settings never leads to a write.**

- Problem in the reference: the collapsed list and the section orders are
  keyed by the name, `section:<name>`. Bad JSON makes a list empty, and the
  next click writes over it. A list keeps 100 items, so the 101st collapse
  is not saved. A deleted department keeps its entries, so a new department
  with the same name comes back collapsed. Two windows write over each
  other (`src/lib/sidebar-preferences.ts:382-436`;
  `src/components/SidebarSections.tsx:46-48`, `:87-100`, lines at v0.1.190). The return of a
  collapsed department and the lost 101st entry come from the code. No
  test runs them. The release problem: "A file written over after a failed
  read" (v0.1.103, v0.1.107, v0.1.151).
- Why: with an id, a rename changes nothing in the window settings, and a
  delete removes the entry. This adds new facts to P278 and P76.
- Source: as above.

**T5. One read command for a bot, a department or a folder.** It reads all
the threads of the scope in one transaction and gives one event.

- Problem in the reference: the window sends one request for each thread,
  in three copies of the loop with three separate guards
  (`src/components/SidebarBotMenu.tsx:91-111`;
  `src/components/SidebarTeamMenu.tsx:15-35`;
  `src/components/bot-panel/bot-actions.ts:33-47`). A bot read and its
  department read can post the same thread two times. Two hundred unread
  threads are two hundred requests.
- The release problem: none that the reference shows. The server read is
  idempotent, and the reference keeps the done reads by design. This is a
  judgment call. The author can keep the reference.
- Why: less code, and the scope is a typed value (bot, department, folder).
  This adds new facts to P324.
- Source: `src/lib/folder-read.ts:9-77`.

**T6. A read takes the last message that the person saw.** The store marks
read up to that message, not up to the newest one.

- Problem in the reference: the window drops the time it saw
  (`src/state/read-visible.ts:10-13`). The server marks read up to the
  newest message at the time of the request (`server/index.ts:4039-4042`).
  A reply that arrives between the view and the request is marked read and
  the person never sees its dot. The release problem: "The same work done
  two times, or lost". No release note names this case, so it is a
  judgment call inside that problem.
- Why: the person loses no new message. P324 has the dropped errors of a
  read. This proposal adds the race, as new facts for P324.
- Source: as above.

**T7. Port the end state of the reversals, not their left-over code.**

- Problem in the reference: v0.1.182 (`b8cf45d55`) turned off two
  behaviours: busy bots first, and the Unread list. The code and its tests
  stay:
  `activeBotsFirst`, `unreadBotsApart`, `withUnreadSection`, `nextUnreadHold`,
  `useUnreadHold` (no caller), and the float logic of `savedPlacement`
  (`src/components/Sidebar.tsx:1096-1098`, lines at v0.1.190;
  `src/lib/sidebar-layout.ts:147-230`; `src/lib/sidebar-bot-drop.ts:57-71`;
  `src/components/unread-notice.ts:40`). The hook `useBotActions` has no
  caller (`src/components/bot-panel/bot-actions.ts:14`). The release
  problem: "A feature added, then removed or reversed" (v0.1.125 to
  v0.1.128 for departments, v0.1.182 for the rows).
- Why: rows that keep their place are the end state. We build only that.
- Source: as above.

**T8. One name in code, wire and text: `department`.**

- Problem in the reference: one thing has three names. The data and the
  routes say `section` (`/api/sidebar-sections`), components say `team`
  (`TeamMenuItems`, `team.*` keys), i18n keys say `Context`, and the text
  says "department" (`src/components/SidebarSectionPicker.tsx:65`, `:97`,
  `:117`; `src/components/SidebarTeamMenu.tsx:60`). A test still uses the
  old text "A team with that name already exists"
  (`server/routes/sidebar-sections.test.ts:28`). The two delete texts say
  two things: "move to General" and "outside any department"
  (`src/components/Sidebar.tsx:1529`, lines at v0.1.190). The release problem: "A feature
  added, then removed or reversed" (v0.1.125, v0.1.128).
- Why: a reader and the compiler see one concept.
- Source: as above.

**T9. Follow the reference for the UI of rows, menus, drag and
confirmations.** These parts follow the reference:

- the drop zones: a quarter above and below, and the middle half groups.
- the name field in place, with the first free name.
- Alt+Up/Down, with its announcement.
- the menu items and their order.
- Cancel focused first, and the archive check at confirm time.

- Follows the reference.
- Why: these are the end state after several fixes, and tests show them.
- Source: sections 3.4 to 3.6, 3.11, 5.2 to 5.4.

### 8.2 The problems of `changelog.md` section 5 that the reference has here

| Problem | Here | Lines |
|---|---|---|
| A feature added, then removed or reversed | Yes. Sections with shared instructions (v0.1.46) became departments (v0.1.125). Reach by section ended in v0.1.128 ("folders, not walls"), and the per-bot peers list in v0.1.152. Busy-first rows and the Unread list ended in v0.1.182, but their code stays. The department order moved from each device to the server after v0.1.184, with a one-time offer of the old order. v0.1.190 brings back a list in the order of the newest message, as a separate block in Advanced mode. The fold of Tools first hid two buttons, and the same release put them back (changed in v0.1.190) | `src/components/Sidebar.tsx:1094-1098`; `src/lib/sidebar-layout.ts:147-230`; `src/components/SidebarSections.tsx:57-65`; `server/section-context.ts:117-124` (lines at v0.1.190) |
| The same work done two times, or lost | Yes. Two writes for one drag. A read marks a reply that the person did not see. Two windows each show a notice and play the sound. A department delete emits a `bot` event for every bot, and the window also applies the HTTP answer | `src/components/SidebarBotDrag.tsx:84-85`; `server/index.ts:4039-4042`; `src/state/store.tsx:3083`; `server/store.ts:749` (lines at v0.1.190) |
| State lost at a restart or a crash | Partly. The bot order changes memory before the save. The department of a dragged bot waits up to 400 ms. A collapse past 100 entries is not saved. The grant of a new department waits in memory (P278) | `server/store.ts:1939-1940`; `src/state/bot-patch-queue.ts:165`; `src/lib/sidebar-preferences.ts:414`, `:435` (lines at v0.1.190) |
| A file written over after a failed read | Yes. The local lists of the window. `bot-orders.json` on a Team Cloud. `bots.json` and `groups.json` (P76). `section-contexts.json` is guarded: a write refuses | `src/lib/sidebar-preferences.ts:382-393`, lines at v0.1.190; `server/host/person-bot-order.ts:16-31`; `server/section-context.ts:74-77` |
| "Busy" and races between bots | Yes. The bot order has no queue and an unsafe rollback. No order has a version. The local lists have no listener for other windows. A drag uses the lists of the last render. A rename and a delete are refused while a member is busy | `src/components/bot-sections.ts:36-45`; `src/lib/sidebar-preferences.ts:423-458`; `server/store.ts:666-671`, `:727-729` (lines at v0.1.190) |

## 9. Not verified

- Batch 25 (`551b3a887f`): the window cites (`src/`) were not checked.
  The cites of this file at commits older than `741b0e8684` in
  `server/index.ts` were not mapped to `551b3a887f`.
- Batch 24 (`741b0e8684`): the sidebar code of the places in one list
  (`2f31579d17`, `e67019b0e6`, `c39e2af3fd`, behind `allPlaces`) was not
  read. Only `docs/feature-flags.md:63` was read.
- Batch 24: the cites of this file at older commits in
  `server/store.ts`, `server/harness/registry.ts` and
  `packages/phone-protocol/src/wire.ts`, which other commits of the range
  change, were not mapped to `741b0e8684`.

- The update of 2026-12-05 (`26a102f16`): the window of the Coordination
  dialog and the department headings (`src/`) was not read. No test was
  run.

- `GET /api/sidebar-sections` returns all departments with no visibility
  filter in the route (`server/routes/sidebar-sections.ts:42-44`). The
  privacy test of a Team Cloud lists this route
  (`server/cloud-team-privacy-holes.e2e.test.ts:217`), so another layer may
  filter it. This was not traced. At `eb9059671` the path is not in
  `CLIENT_ALLOW`, so `requiredScope` gives "admin"
  (`server/request-auth.ts:512-516`, `:564-571`): a session without the
  admin scope gets 403 (`:735-737`) (changed in v0.1.193).
- What happens when `saveBots` throws inside `reorderBots`: whether a
  handler turns it into a 500.
- Whether two bot order requests of one window can reach the server out of
  order.
- Whether the bridge of the desktop can fail after it showed a notice. Then
  the page would show a second one (`src/lib/notify.ts:65`).
- Whether a browser plays the sound again when a notice with the same tag
  replaces an older one. No `renotify` is set (`src/lib/notify.ts:49-54`).
- Which document is right about a face on a bot row:
  `apps/docs/content/docs/features/chat-and-teams.mdx:75` (a face shows) or
  `docs/team-cloud.md:694-695` (no face).
- `apps/docs/content/docs/features/chat-and-teams.mdx:55` still names a
  per-bot list and "Let it talk to every bot". The code removed that list
  in v0.1.152 (`server/store.ts:414-419`, lines at v0.1.190). The page was not checked for a
  newer edit.
- The check of `docs/verification/sidebar.md` seeds twelve unread threads
  (`:30`) and reports 14 (`:53`). The file does not explain this.
- The tests of `src/components/bot-sections.test.ts`,
  `src/lib/bot-read.test.ts` and `src/lib/sidebar-preferences.test.ts` were
  read by their names only, and the e2e test of the team lifecycle by grep
  only.
- The one list of two places (`src/lib/one-list.ts`,
  `src/components/one-list-sidebar.ts`) was read for its effect on
  departments only. The places rail belongs to the feature
  "look-and-design".
- From v0.1.190 (see the section "Changes up to `54a74441f`"):
  - No test has a working row or a row that waits on the person past the
    tenth place of a bot's ungrouped threads. The code does not rank
    such a row (`src/components/SidebarThreadRow.tsx:146`). The test
    shows only unread rows behind "Show 3 more"
    (`src/components/Sidebar.pinned-show-all.dom.test.ts:29-35`, `:125`).
  - No reader report has `0e3d92dcd` and `dbbbb830f` (one open circle).
    This update read only their net diff and the test names, not the
    whole of `src/components/PinnedCircleThreads.tsx`.
  - `209e2620d` deletes 8 screenshots under `screenshots/issue-6929/`.
    Nobody opened them.
  - The commits from `95f3c9f16` to `fa1a92378` are not read. This update
    corrected only the line numbers that they moved.
