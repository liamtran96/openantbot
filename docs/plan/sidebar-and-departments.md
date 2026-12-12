# Plan: The sidebar and departments

The proposals from the research file
[`../research/features/sidebar-and-departments.md`](../research/features/sidebar-and-departments.md)
(batch 13, reference commit `95f3c9f16`). The steps, the pull requests and
the order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** P701 gives the feature two parts: the bot and room positions,
  the rows, the drag and the confirmations with step 11, and the
  departments with step 14, after P278 and P279. P702, P703, P707, P708 and
  P709 go with those two parts. P704 goes to step 6. P705 and P706 go to the
  step of P314 (notifications).
- **State:** all open. Decide P701 first: it gives the steps. Decide P708
  (the name) before the department part.
- **The update to v0.1.190** (reference commit `54a74441f`): P1097 to P1100
  go with P701 part 1. P1099 also waits for P690. The older proposals stay
  right. Their line numbers are at `54a74441f` where the range moved
  them.
- **Update of 2026-12-05:** Updated on 2026-12-05 to commit `26a102f16`,
  the tag v0.1.195. No new proposal for this file: the department rule
  of v0.1.194 has its proposals in [`team-structure.md`](team-structure.md)
  (P1442 to P1445). The new facts are at `26a102f16`.
- **Batch 25 (2026-12-09):** checked at `551b3a887f`. No change, no new
  proposal: see the section "Changes up to `551b3a887f`" at the end.
- **Batch 26 (2026-12-12):** checked at `3597bf62b6` (v0.1.201). No change,
  no new proposal: see the section "Changes up to `3597bf62b6`" at the
  end.
- **The main finding:** one drag of a bot to another department sends two
  writes, and the first one waits 400 ms in memory
  (`src/components/SidebarBotDrag.tsx:84-85`,
  `src/state/bot-patch-queue.ts:165`, lines at v0.1.190). The saves of the bot order have no
  queue and no version check, so the last write wins
  (`server/routes/bot-order.ts:35`). The reference fixed the same race for
  rooms and departments, but not for bots.

## Proposals

Decide P701 first.

### P701. Two plan parts for the sidebar and departments (with step 11 and step 14)

- Kind: a gap. The feature is in the group "later" and has no step.
- What:
  1. With step 11 (`bot-core`, `bot-desktop`): a position for each bot and
     each room in the store of step 8. The bot rows with their marks, the
     drag, Alt+Up/Down and the confirmations in
     `crates/bot-desktop/ui/src/features/sidebar`.
  2. With step 14, after P278 (a department has an id) and P279 (one Chief
     for each scope): the department table (id, name, position), the
     department of a bot and of a room, the name field in place, the
     department menu and the department "mark all as read". The unread
     marks also need the step of P314 (notifications).
- Options:
  - (a) Two parts, as above (recommended).
  - (b) One step after step 14 for all of it. Simpler, but the rows and the
    bot order wait for the departments.
  - (c) Keep the feature "later" with no step. The sidebar stays a mock
    (D16).
- Why: the order and the department are work state. They belong to the
  store, not to the window. Departments need the id of P278 and the Chief
  rule of P279.
- Reference: `server/store.ts:1936-1948` (the bot and room order in the
  store); `server/section-context.ts:14-29` (the department list file);
  `server/store.ts:648-753`, `:1532-1589` (department changes);
  `src/components/Sidebar.tsx:697-918` (the bot row) (lines at v0.1.190);
  `src/components/SidebarBotDrag.tsx:1-243` (the drag).
- Ours today: `crates/bot-desktop/ui/src/features/sidebar/Sidebar.tsx`
  (385 lines: search, the Inbox row, one Chief, a "Bots" group, a "Tools"
  group). `crates/bot-desktop/ui/src/features/bots/types.ts` has no
  department, position or unread field.

### P702. A move to a department and a new position are one command and one transaction (P701 part 2)

- Kind: a choice. Better than the reference. New facts for P682.
- **Problem in the reference:** one drag across lists sends two writes. The
  department goes through the patch queue of the bot, which waits up to
  400 ms in memory, then `PATCH /api/bots/<id>`. The order goes in a
  separate `PUT /api/bots/order`. One can fail while the other succeeds: the
  bot keeps its old department but the order is saved, or the reverse. A
  crash in the 400 ms loses the department
  (`src/components/SidebarBotDrag.tsx:84-85`;
  `src/components/bot-sections.ts:25-45`; `src/state/store.tsx:2809-2812`;
  `src/state/bot-patch-queue.ts:165`, lines at v0.1.190). The release problems: "The same work
  done two times, or lost" and "State lost at a restart or a crash". The
  reference fixed the same problem for threads ("Thread changes are saved
  before they're shown", v0.1.115), not for a bot move.
- Options:
  - (a) One command `move_bot { bot, department, after }` that writes the
    department and the position in one transaction and emits one event
    (recommended).
  - (b) Two commands, as the reference, but each one saved at once with no
    queue (P682 alone).
- Why: the rule of `AGENTS.md`: "Every state change in the runtime writes
  the row and its event in one transaction before anything acts on it".
  P682 has the 400 ms wait. This proposal adds the two writes of one drag.
- The position part can go with P701 part 1.
- Tests to add: a move whose second write fails leaves the bot in its old
  department and its old place.

### P703. Each order change carries a revision, and the window has one save queue for each order (P701 parts 1 and 2)

- Kind: a choice. Better than the reference.
- **Problem in the reference:** the saves of the bot order have no queue and
  no check for a newer move. Two fast moves send two requests at once, and
  the server keeps the last one that it handles. The rollback of a failed
  first move puts back the order from before that move, so it can undo the
  second move on screen while the server keeps the second move
  (`src/components/bot-sections.ts:36-45`). The server has no version check:
  the last write wins for two windows or two people
  (`server/routes/bot-order.ts:22-39`, `:35`). The store also changes the
  bot list in memory before it saves, so a failed save leaves memory and
  disk different, with no event (`server/store.ts:1938-1943`, lines at v0.1.190). The release
  problem: "Busy and races between bots". The reference fixed the race for
  rooms in v0.1.155 ("Room order: save one at a time, never restore an old
  order", `0e4a0ccbe`, `src/components/SidebarRoomDrag.tsx:13-41`) and for
  departments in commits after v0.1.184 (`13a7a61be`, `ececd019d`,
  `4eb7a30da`, `ff18c38eb`, `src/components/bot-sections.ts:66-99`). The bot
  order never got the same fix.
- Options:
  - (a) The order command carries the revision of the list that the window
    saw. A stale revision gets a typed refusal, and the window shows the
    order of the store (recommended).
  - (b) Follow the reference fix for departments: a queue in the window, a
    time limit, and after no answer, read the order of the server. No
    server revision.
  - (c) Follow the reference for bots (no queue). Not recommended.
- Why: one rule for the three orders (bots, rooms, departments). A save
  first, then the change in memory, as `reorderGroups` does
  (`server/store.ts:1945-1948`, lines at v0.1.190).
- Decision text if option a: "The bot, room and department orders are store
  state with a revision. A stale order change gets a typed refusal."
  Reference: `src/components/bot-sections.ts:36-99`,
  `server/routes/bot-order.ts:35`.
- Tests to add: two moves with the first one failing; two windows with a
  stale revision; a failed write leaves the old order in memory.

### P704. The collapsed state is keyed by the department id, and a failed read of the window settings never leads to a write (step 6)

- Kind: a change of a step. Better than the reference. New facts for P278
  and P76.
- **Problem in the reference:** the collapsed list and the two section
  orders are in browser storage, keyed by the name (`section:<name>`)
  (`src/lib/sidebar-preferences.ts:14-16`, lines at v0.1.190; `src/lib/sidebar-layout.ts:18`,
  `:53-55`). Bad JSON or one bad item makes a list empty, and the next click
  writes a list built from empty over the old one
  (`src/lib/sidebar-preferences.ts:382-393`;
  `src/components/SidebarSections.tsx:46-48`, `:87-92`, lines at v0.1.190). A list keeps 100
  items and a new collapsed id goes at the end, so the 101st collapse shows
  on the screen but is not saved (`src/lib/sidebar-preferences.ts:414`,
  `:434-436`). A rename rewrites the ids
  (`src/components/SidebarSections.tsx:93-100`, lines at v0.1.190), but a delete does not, so a
  new department with the old name comes back collapsed and in the old
  place. The lists have no `storage` listener, so two windows write over
  each other (`src/lib/sidebar-preferences.ts:423-458`, lines at v0.1.190). The return of a
  collapsed department and the lost 101st entry come from the code; no test
  runs them. The release problem: "A file written over after a failed read"
  (v0.1.103, v0.1.107, v0.1.151).
- Options:
  - (a) Keep the collapsed state for each device, keyed by the department
    id, in the window settings of step 6. A failed load gives a typed error
    and no save (recommended).
  - (b) Keep it in the store with the department, the same on each device.
  - (c) Follow the reference (name keys in browser storage).
- Why: with an id, a rename changes nothing in the window settings, and a
  delete removes the entry. P76 already says that a failed load can never
  lead to a save.

### P705. A read takes the last message that the person saw (the step of P314)

- Kind: a choice. Better than the reference. New facts for P324. A judgment
  call inside its release problem: no release note names this case.
- **Problem in the reference:** the window drops the time it saw
  (`src/state/read-visible.ts:10-13`, the `_updatedAt` argument). The
  server sets the read cursor to the newest message at the time of the
  request (`server/index.ts:4039-4042`;
  `server/routes/bot-settings.ts:189-191`). A reply that arrives between the
  view and the request is marked read, and the person never sees its dot.
  The release problem: "The same work done two times, or lost".
- Options:
  - (a) The read command takes the id of the last message on the screen.
    The store marks read up to that message only (recommended).
  - (b) Follow the reference.
- Why: the person loses no new message. P324 has the dropped errors of a
  read and the thread of the read. This adds the race.

### P706. One read command for a bot, a department or a folder (the step of P314; P701 part 2 for the department scope)

- Kind: a choice. Better than the reference. A judgment call: the reference
  shows no release problem here, so the author can keep the reference.
- **Problem in the reference:** the window sends one request for each
  unread thread, in three copies of the loop with three separate guards
  (`src/components/SidebarBotMenu.tsx:91-111`;
  `src/components/SidebarTeamMenu.tsx:15-35`;
  `src/components/bot-panel/bot-actions.ts:33-47`; the loop is
  `src/lib/folder-read.ts:31-77`). A bot read and its department read can
  run at the same time and post the same thread two times. The department
  read has no in-flight ref, only a `disabled` button. Two hundred unread
  threads are two hundred requests. The list is taken at the click, so a
  bot moved into the department during the loop is not read. The server
  read is idempotent, and the reference keeps the done reads on purpose
  ("Completed reads were kept", `src/components/SidebarBotRead.test.ts:80`).
- Options:
  - (a) One command `mark_read { scope: Bot | Department | Folder }` in
    `bot-core`, one transaction, one event (recommended).
  - (b) Follow the reference: a loop in the window that keeps the done
    reads.
- Why: less code, and the scope is a typed value.
- Decide also: "mark all as read" includes archived threads on purpose, but
  the dot does not (`src/lib/folder-read.ts:9-14` against
  `src/lib/bot-unread.ts:6-9`; `src/lib/bot-read.test.ts:19`). Decide which
  rule the command follows.

### P707. Port the end state of the reversals, not their left-over code (P701)

- Kind: a decision. Better than the reference: we do not copy dead code.
- **Problem in the reference:** v0.1.182 (`b8cf45d55`) turned off two
  behaviours: busy bots first, and the Unread list. The code and its tests
  stay: `activeBotsFirst`, `unreadBotsApart`, `withUnreadSection`,
  `nextUnreadHold`, `useUnreadHold` (no caller), and the float logic of
  `savedPlacement` (`src/components/Sidebar.tsx:1094-1098`, lines at v0.1.190;
  `src/lib/sidebar-layout.ts:147-230`; `src/lib/sidebar-bot-drop.ts:57-71`;
  `src/components/unread-notice.ts:40`;
  `src/lib/sidebar-layout.test.ts:333-465`). The hook `useBotActions` has
  no caller outside a test (`src/components/bot-panel/bot-actions.ts:14`;
  `src/components/bot-archive.test.ts:23`). The docs page still says that
  sections keep "bot communication rules"
  (`apps/docs/content/docs/features/bots-and-tasks.mdx:56`), which ended in
  v0.1.128 and v0.1.152. The release problem: "A feature added, then
  removed or reversed" (departments v0.1.125 to v0.1.128, the peers list
  v0.1.152, the rows v0.1.182).
- Options:
  - (a) Build only the end state: rows keep their place, and marks show
    unread, work and a wait (recommended).
  - (b) Build the Unread list as an option. Not recommended: the reference
    removed it.
- Decision text if option a: "Rows keep their place. Unread, work and a
  wait show as marks, never as a move. We port only the end state of a
  reversal." Reference: `src/components/Sidebar.tsx:1094-1098` (lines at v0.1.190).
- Why: less code, and no tests for behaviour that the app does not show.

### P708. One name in code, wire and text: `department` (a decision before P701 part 2)

- Kind: a decision. Better than the reference.
- **Problem in the reference:** one thing has four names. The data and the
  routes say `section` (`/api/sidebar-sections`,
  `packages/phone-protocol/src/wire.ts:349-356`). Components say `team`
  (`TeamMenuItems`, `team.*` keys, `src/components/SidebarTeamMenu.tsx:60`).
  i18n keys say `Context` (`src/components/SidebarSectionPicker.tsx:65`,
  `:97`, `:117`). The text says "department". A test still uses the old
  text "A team with that name already exists"
  (`server/routes/sidebar-sections.test.ts:28`), which no code produces
  (`server/store.ts:665`, lines at v0.1.190). The two delete texts say two things: "move to
  General" and "outside any department"
  (`src/components/Sidebar.tsx:1528-1530`, lines at v0.1.190). The release problem: "A feature
  added, then removed or reversed" (v0.1.125, v0.1.128).
- Options:
  - (a) `department` everywhere, with "General" for no department
    (recommended).
  - (b) `section` in the data and "department" in the text, as the
    reference.
- Decision text if option a: "A department is called `department` in code,
  wire and text. No department is 'General'."
- Why: a reader and the compiler see one concept.
- Also for D16: add the departments and their headings to the list of
  sidebar parts. D16 names only "the chief bot, the 'Bots' group"
  (`src/components/Sidebar.tsx:1103-1109`, lines at v0.1.190).

### P709. Follow the reference for the UI of rows, menus, drag and confirmations (P701)

- Kind: a choice. Follows the reference.
- What:
  - the drop zones: a quarter above and a quarter below, and the middle
    half makes a new department (`src/lib/sidebar-bot-drop.ts:21-25`);
  - no nested departments: "group" only on a bot in no department
    (`src/lib/sidebar-bot-drop.ts:53`);
  - the name field in place, with "New department" and the first free
    number; Enter or a blur commits one time; Escape cancels
    (`src/lib/sidebar-bot-drop.ts:87-93`;
    `src/components/SidebarSectionHeader.tsx:210-247`);
  - Alt+Up/Down with the announcement "{name} moved to position {position}
    of {count}" (`src/components/SidebarBotDrag.tsx:90-93`);
  - the bot menu and the department menu, with their item order
    (`src/components/SidebarBotRead.test.ts:174`;
    `src/components/SidebarTeamMenu.test.ts:85`);
  - the marks of a row and of a collapsed heading
    (`src/components/SidebarRowMarkers.tsx:17-52`;
    `src/components/SidebarSectionHeader.tsx:249-292`);
  - Cancel has the focus first, and the archive check runs at confirm time
    (`docs/verification/sidebar.md:10-17`;
    `src/components/Sidebar.tsx:442-447`, `:1030-1038`, lines at v0.1.190);
  - notification sounds as the `silent` flag of the notice of the operating
    system, one switch for each device (`src/lib/notify.ts:53`;
    `src/lib/notification-preferences.ts:4`, `:27`).
- Options: (a) follow the reference (recommended). (b) our own design.
- Why: these are the end state after several fixes, and tests show them.

## The update to v0.1.190

The research of this update is the section "Changes up to `54a74441f`
(v0.1.190)" of
[`sidebar-and-departments.md`](../research/features/sidebar-and-departments.md).
The labels P1097 to P1100 are labels of batch 17. The main session gives the
P-numbers. The range makes no older proposal wrong. P702, P704, P707 and
P709 get new facts below.

### P1097. A row that needs the person is never behind a limit of a thread list (P701 part 1, step 11)

- Kind: a choice. Option (a) follows the reference. Option (b) is better
  than the reference, as a judgment call.
- Step: step 11 (tasks: a bot has more than one thread), with the bot rows
  of P701 part 1. The short list of threads is also in the plan of
  [`threads.md`](threads.md).
- What the reference does now (`1445045b3`, `ed672494b`, `22100ed51`,
  `ff74968b8`, v0.1.190):
  - The short list of the threads of a bot in no folder has a limit. It
    is 10 ordinary open threads when the bot has more than 10, else 6
    (`src/components/Sidebar.tsx:519-521`,
    `src/components/SidebarThreadRow.tsx:173`, `:198`).
  - When the list has more than 10 rows, it shows 10 rows and the button
    "Show N more" (`SidebarThreadRow.tsx:134`, `:148-161`). The 10 rows
    are the current thread, then the pinned threads, then the others in
    list order (`:146-149`).
  - "Show all N threads", bulk select and a search show every row
    (`src/components/Sidebar.tsx:627`).
- **Problem in the reference:** (for option b) a thread that is unread,
  works or waits on the person can be behind "Show N more". The sort ranks
  only the current thread and the pinned threads
  (`src/components/SidebarThreadRow.tsx:146`). The test has 13 unread
  threads and shows only 10 of them
  (`src/components/Sidebar.pinned-show-all.dom.test.ts:29-35`, `:118-129`).
  The short list of the same file keeps such a row past its own limit
  (`demandsAttention`, `SidebarThreadRow.tsx:103-104`, `:198`), and then
  the disclosure cuts it. No release problem of section 5 of
  [`changelog.md`](../research/changelog.md) names this case. It is a
  judgment call, and the author can keep the reference.
- Options:
  - (a) Follow the reference: 10 rows, current and pinned first, then
    "Show N more".
  - (b) One pure function in `bot-core` gives the rows of a thread list.
    A row that needs the person always shows, past each limit. Such a row
    waits on the person, works, waits on a teammate, is in the queue or
    is unread.
    The limits have names in one module.
- Why (b): the person sees each thread that needs an action without a
  click. One function with tests replaces three limits in two files.
- Crates: `bot-core` (the function of option b), `bot-desktop` (the
  list).

### P1098. The last visible line of each thread comes with the thread list (step 11, with step 8)

- Kind: a choice. Option (a) follows the reference. Option (b) is better
  than the reference, as a judgment call.
- Step: step 11 for the row. Option (b) also adds a field to the thread
  table of the store of step 8.
- What the reference does now (`d32b70fb6`, `5aebc6688`, `468e92941`,
  `209e2620d`, v0.1.190):
  - In Advanced mode a thread row shows the last visible line of the
    thread under its title. Simple mode shows no line and reads nothing
    (`src/components/SidebarConversationRow.tsx:11-23`).
  - Each row on the screen reads
    `GET /api/threads/<id>/messages?limit=8`
    (`src/components/bot-panel/Conversations.tsx:18`, `:45`, `:133`).
  - At most 4 reads run at the same time, each one stops after 15 s, and
    the reads wait while the window is hidden (`:90-95`, `:109`). A cache
    keeps 200 results (`:19`, `:50`).
- **Problem in the reference:** (for option b) each row on the screen
  makes one request for 8 messages to show one line
  (`Conversations.tsx:18`, `:45`). A failed read leaves the line blank,
  and the row does not ask again until it leaves the screen and comes
  back (`:120`, `:144`). The panel and the sidebar keep two copies of one
  preview (`:61`, `:82`). The reference avoids the release problem "One
  slow or stuck part blocks all the others". It has a limit of 4 reads
  and a stop after 15 s. So this is a judgment call, and the author can keep
  the reference.
- Options:
  - (a) Follow the reference: the window reads the last messages of each
    row on the screen, with the limits above.
  - (b) The store keeps the last visible line of each thread. The message
    write changes it in the same transaction, and the thread list carries
    it. The window makes no extra request.
  - (c) No preview line.
- Why (b): no request for each row, no blank line after a failed read,
  and one copy. A change of branch also changes the line in the same
  write.
- Crates: `bot-core` (the field and the write of option b),
  `bot-protocol` (the field on the wire), `bot-desktop` (the row).

### P1099. The "Recent conversations" block (P701 part 1, after P690)

- Kind: a choice. Option (a) follows the reference. Option (b) is better
  than the reference, as a judgment call.
- Step: the bot rows of P701 part 1. The block shows only in Advanced
  mode, so it waits for P690 (one UI mode or two) of
  [`look-and-design.md`](look-and-design.md).
- What the reference does now (`defe7413a`, `b83e14bc2`, `209e2620d`,
  `156d556bf`, v0.1.190):
  - A block above the sections lists the 6 newest conversations of all
    bots and rooms. It shows in Advanced mode, with no search and not in
    the column of avatars (`src/components/Sidebar.tsx:1353`,
    `src/components/SidebarRecentConversations.tsx:27-39`).
  - A row shows the title and the name of the owner, and a click opens
    that thread (`SidebarRecentConversations.tsx:49-58`). A row is current
    only when the chat view shows it (`Sidebar.tsx:1353`).
  - The block folds, and its open state is not saved
    (`SidebarRecentConversations.tsx:26`).
- **Problem in the reference:** (for option b) the window builds the list
  again on each change of the bots or the rooms. It reads each task of each
  bot and room (`SidebarRecentConversations.tsx:27-39`). It repeats the rules of
  the sidebar about which bot shows: hidden, place, welcomed and hidden
  for this person (`:29`). No release problem of section 5 names this. It
  is a judgment call, and the author can keep the reference.
- Options:
  - (a) Follow the reference: the window builds the 6 rows from the lists
    that it has.
  - (b) The store answers "the 6 newest threads that this person can see"
    with one query. The rule of what shows stays in one place.
  - (c) No block.
- Why (b): one rule of what a person sees, and one query in place of a
  pass over all tasks on each change.
- The block does not move a bot row, so it does not change P707. See the
  new facts for P707.
- Crates: `bot-core` (the query of option b), `bot-desktop` (the block).

### P1100. Follow the reference for the pinned area height, the Tools fold and one open circle (P701 part 1)

- Kind: a choice. Follows the reference.
- Step: the window parts of P701 part 1. The saved height goes with the
  window settings of step 6, as P704 says for the collapsed state.
- What:
  - The area of pinned circles can change its height with a separator. A
    drag or ArrowUp and ArrowDown (16 px) change it. It is at least 64 px
    and it leaves 96 px for the list (`41efb8663`,
    `src/components/SidebarPinnedArea.tsx:5-6`, `:37-49`, `:56-79`).
  - In the column of avatars, a chevron folds the Tools icons. The phone
    button and the update indicator stay. A red dot shows when an
    automation needs the person (`26a42f505`, `6c8b344c9`,
    `src/components/SidebarFooter.tsx:55-74`, `:88-99`). Tools keeps its
    collapsed flag there and during a search
    (`src/components/SidebarSections.tsx:82-88`).
  - Only one circle shows its threads at a time. During a search the
    first circle with a match opens, and a jump to a thread opens its
    circle (`0e3d92dcd`, `dbbbb830f`,
    `src/components/PinnedCircleThreads.tsx:341-373`).
- Options: (a) follow the reference (recommended). (b) our own design.
- Why: these are small parts of the window, and tests show them
  (`src/components/SidebarPinnedArea.dom.test.ts:42`, `:57`,
  `src/components/PinnedCircleThreads.dom.test.ts:46`, `:57`). The first
  fold of Tools hid two buttons, and the same release put them back. We
  port the end state.
- Add a Home key and an End key to the separator. The reference has
  neither (`SidebarPinnedArea.tsx:75-79`). This is a small judgment call.

## New facts for open proposals

From the update to v0.1.190 (`54a74441f`):

- **P702**: the 400 ms wait of the patch queue is now at
  `src/state/bot-patch-queue.ts:165`. The rule does not change.
- **P704**:
  - The new height of the pinned area has the same faults as the
    collapsed list. It is a key of each device,
    `<product>.sidebarPinnedHeight`, with no `storage` listener, and the
    code drops storage errors
    (`src/components/SidebarPinnedArea.tsx:4`, `:9-18`). Option (a) of
    P704 can keep it with the other window settings of step 6.
  - Tools now keeps its collapsed flag in the column of avatars and
    during a search (`src/components/SidebarSections.tsx:82-88`).
  - `parseStringList` no longer uses zod. It checks the same rule by hand:
    1 to 240 characters, no copies, at most 100
    (`src/lib/sidebar-preferences.ts:382-393`). A bad list still loads as
    empty.
- **P707**: v0.1.190 brings back a list in the order of the newest
  message, but as a separate block in Advanced mode
  (`src/components/Sidebar.tsx:1353`,
  `src/components/SidebarRecentConversations.tsx:34-38`). The bot rows
  still keep their place (`src/components/Sidebar.tsx:1094-1098`). So
  option (a) of P707 stays right. P1099 decides the block.
- **P709**: P1100 adds the pinned area height, the Tools fold and one open
  circle to the parts that follow the reference.

From the research of batch 13 (`95f3c9f16`):

- **P682** ([`bot-settings-ui.md`](bot-settings-ui.md)): a drag across lists
  also sends a second write, the order, apart from the patch queue
  (`src/components/SidebarBotDrag.tsx:84-85`). See P702.
- **P324** ([`notifications.md`](notifications.md)): the read cursor is the
  newest message at the time of the request (`server/index.ts:4039-4042`).
  See P705.
- **P278** ([`team-structure.md`](team-structure.md)): a department delete
  emits a `bot` event for each bot of the store, not only the moved ones,
  and the window also applies the HTTP answer (`server/store.ts:749-751`, lines at v0.1.190;
  `src/state/store.tsx:917-922`). The collapsed state is keyed by the name
  (P704).
- **P76** ([`store-and-data-format.md`](store-and-data-format.md)):
  `bot-orders.json` loads as empty after a failed read, and the next save
  writes over the order of each person. A failed save only logs
  (`server/host/person-bot-order.ts:16-31`). It exists on a Team Cloud only
  (`server/index.ts:953`), so it is out of scope while P351 keeps one
  person. The browser lists of P704 have the same fault
  (`src/lib/sidebar-preferences.ts:382-393`, lines at v0.1.190).
- **P321** ([`notifications.md`](notifications.md)): each open window shows
  its own notice and plays the sound for one `notify` frame
  (`src/state/store.tsx:3083`). A tag replaces a notice only within one
  browser or the bridge (`src/lib/notify.ts:31`;
  `electron/desktop-notifications.mjs:69-74`).

## The problems of `changelog.md` section 5 in this feature

| Problem | Proposals |
|---|---|
| A feature added, then removed or reversed (departments v0.1.125 to v0.1.128, the peers list v0.1.152, the rows v0.1.182) | P707, P708 |
| The same work done two times, or lost | P702, P705 (a judgment call inside the problem) |
| State lost at a restart or a crash | P702 |
| A file written over after a failed read | P704 |
| "Busy" and races between bots | P703 |
| No release problem: a judgment call | P706, P1097 (option b), P1098 (option b), P1099 (option b) |
| A feature added, then removed or reversed (v0.1.190: a recency list returns as a separate block, and the fold of Tools hid two buttons before the same release put them back) | P707 (new facts), P1099, P1100 |

## New proposals from the update to `eb9059671` (v0.1.193)

The update read the server part of the range `b73c43d5e..eb9059671` (the
tag v0.1.193). The research file has the section "Changes up to
`eb9059671` (v0.1.193)". The range `54a74441f..b73c43d5e` was not read
for this file. Each line of the reference here is at `eb9059671`. The
access rules of departments (people, Leads, coordination, default rooms)
are P1272 to P1278 in [`team-structure.md`](team-structure.md).

### P1279. One department list for a client, filtered by what the caller sees (P701 part 2)

- Kind: a decision.
- What: the core has one read of the departments for a client. It gives
  the name, the position and the people, defaults and links of only the
  departments that the caller sees. No second route gives the whole list.
- **Problem in the reference:** `GET /api/sidebar-sections/meta` filters
  the departments by what the caller sees
  (`server/routes/sidebar-sections.ts:80-85`, `:102-104`), but
  `GET /api/sidebar-sections` gives the whole list (`:99-101`). Only the
  admin scope guards the second route, because it is not in `CLIENT_ALLOW`
  (`server/request-auth.ts:512-516`, `:564-571`). The release problem: none.
  It is a judgment call.
- Why: better than the reference. One read with one filter cannot drift
  into two answers.
- Source: `server/routes/sidebar-sections.ts:80-104`;
  `server/section-context.ts:368-386`.

### P1280. The department rows hold the people, defaults and links, and a rename changes one row (P701 part 2, after P278)

- Kind: a plan, with P278.
- What: the people, the defaults and the coordination links of a
  department are rows keyed by the department id. A rename changes only the
  name field. A default room points to the department id.
- **Problem in the reference:** the people, defaults and links are keyed
  by the department name in `section-contexts.json`. A rename moves each of
  them by hand (`server/section-context.ts:199-245`), and renames the
  default room only when the room has the old name (`server/store.ts:678`).
  The bots and rooms are written in `server/store.ts`, a second file. The
  release problem: "State lost at a restart or a crash" (v0.1.24,
  v0.1.165).
- Why: better than the reference. An id removes the hand-made moves.
- Source: `server/section-context.ts:34-48`, `:199-245`;
  `server/store.ts:660-699`.

## New facts at `eb9059671` for open proposals

- **P701.** Part 2 now also has the people list, the defaults and the
  coordination of a department, and three new routes
  (`server/routes/sidebar-sections.ts:105-141`). The department file has
  463 lines (`server/section-context.ts`). Its shape is at `:34-48` and the
  shared order at `:190-197`.
- **P707.** The reversal of "Departments are folders now, not walls"
  (v0.1.128) is now in part undone on a Team Cloud: a department's people
  list is part of the audience that reach compares
  (`server/department-access.ts:108-116`; `server/peer-roster.ts:134-138`).
  P707 says to port the end state. See P1272 of `team-structure.md` for
  that end state.
- **P708.** The new parts keep the four names. The routes are
  `/api/sidebar-sections/...` with `?section=`, the types are
  `DepartmentPerson` and `DepartmentMetaSnapshot`, and the file is
  `section-contexts.json` (`packages/phone-protocol/src/departments.ts:4-52`;
  `server/routes/sidebar-sections.ts:105-141`). Option "one name" stays right.

## The problems of `changelog.md` section 5 in this feature (v0.1.193)

| Problem | Proposals |
|---|---|
| A feature added, then removed or reversed (v0.1.193: a department's people list changes reach on a Team Cloud) | P707 (new facts), P1272 of `team-structure.md` |
| State lost at a restart or a crash | P1280 |
| No release problem: a judgment call | P1279 |

## New facts at `26a102f16` for open proposals

- **P701.** Part 2 now also stores the department rule `reach` in the
  coordination record (`server/section-context.ts:63`), and the meta
  carries `ruleFloor` on a Team Cloud (`:390-391`). The coordination route
  keeps the stored rule when a body leaves it out
  (`server/routes/sidebar-sections.ts:138`). The department file has 472
  lines. Its shape is at `:38-52` and the shared order at `:195-202`.
- **P707.** The reversal goes one step further in v0.1.194: departments
  are walls again when the rule is "chiefs" or "closed", and a new Team
  Cloud starts with "chiefs" (`server/department-wall.ts:95-98`). The end
  state that P707 ports is now this rule. See P1442 and P1443 of
  `team-structure.md`.
- **P708.** The new field keeps the names: `reach` in
  `DepartmentCoordination`, and `ruleFloor` in `DepartmentMetaSnapshot`
  (`packages/phone-protocol/src/departments.ts`). Option "one name" stays
  right.
- Lines of the v0.1.193 notes that moved: `server/routes/sidebar-sections.ts:105-141`
  → `:107-143`, `:80-85` → `:82-87`; `server/section-context.ts:34-48`
  → `:38-52`, `:199-245` → `:204-250`; `server/department-access.ts:108-116`
  → `:116-124`; `server/request-auth.ts:512-516` → `:535-539`.

## The problems of `changelog.md` section 5 in this feature (v0.1.195)

| Problem | Proposals |
|---|---|
| A feature added, then removed or reversed (v0.1.194: departments are walls again through the Chiefs) | P707 (new facts), P1443 of `team-structure.md` |

## Changes up to `741b0e8684` (after v0.1.198)

From the section of the same name in the research file. Each line of the
reference here is at `741b0e8684`. No new proposal.

- **P701.** No change of the department rules. The lines move:
  `server/section-context.ts` gets 8 lines at `:172-179`
  (`departmentKeys`), so the shared order `:195-202` → `:203-210`,
  rename and delete `:204-250` → `:212-258`, and `ruleFloor` `:390-391` →
  `:398-399`. The shape `:38-52` and `reach` `:63` do not move. The file
  has 480 lines. `server/request-auth.ts:535-539` → `:541-545`.
- **P709 (the UI of rows).** The range adds a list of all the person's
  own places in the sidebar, behind the flag `allPlaces` (Off), with a
  header for each place and a pill that narrows the list
  (`docs/feature-flags.md:63`; `2f31579d17`, `c39e2af3fd`). The code is in
  `src/` and was not read (backend only). Our plan has no other places
  (see `remote-bots.md`), so P709 does not change.

## Changes up to `551b3a887f` (v0.1.199 and after)

From the section of the same name in the research file. Each line of the
reference here is at `551b3a887f` (upstream main, 2026-12-08). No new
proposal, and no proposal changes.

- No commit of the range changes `server/section-context.ts`,
  `server/routes/sidebar-sections.ts`, the order routes, `server/store.ts`
  or the department access files. So the server sources of P701 to P709,
  P1097 to P1100, P1279 and P1280 hold at their last update. Their window
  sources (`src/`) were not checked, because a batch reads the backend
  only.
- `server/request-auth.ts:541-545` (P1279) does not move.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

From the section of the same name in the research file. Each line of the
reference here is at `3597bf62b6`. No new proposal, and no proposal
changes.

- Only `server/store.ts` and `server/bot-visibility.ts` of the department,
  order and read files changed (`fc7eb31a5b`, `3e5879251c`). Neither
  changes a department rule, an order or a read.
- **P703:** `reorderBots` still changes the list in memory before the
  save (`server/store.ts:1927-1932`), and `reorderGroups` still saves
  first (`:1934-1936`). The cites `:1938-1943` and `:1945-1948` (lines at
  v0.1.190) are now these lines.
- **P705:** the read cursor is still the newest message at the time of
  the request (`readCursor`, `server/index.ts:4051-4054`).
- **P1279:** the sidebar rules of `CLIENT_ALLOW` are
  `server/request-auth.ts:557-561`, and `requiredScope` is `:619-632`. It
  now takes a `member` flag for the `memberOnly` rules (`:628`). No
  sidebar rule is `memberOnly`, so `GET /api/sidebar-sections` is still
  an admin's route.
- **P278 (note):** a `thread.deleted` frame to a member now goes only for
  a bot that the member sees (`server/bot-visibility.ts:630-635`). This
  is the same visibility rule as the other bot frames.
