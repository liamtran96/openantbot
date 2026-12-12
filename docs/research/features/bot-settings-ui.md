# The bot settings dialog and the creation of a bot

The reference project at commit `42f86aefd` (2026-11-27, after the tag
v0.1.184). This record continues
[`bot-profile.md`](bot-profile.md). That file already has the profile, the
presets, the soul, the history and the rollback routes. It also has the main
sections of the dialog and the Duplicate request. This file does not repeat them. It adds
these parts:

- the save path of the dialog and the panel, with its errors and its races
- the dialog sections that bot-profile.md did not read
- the four `src/lib` files of creation, and the path of "New bot" today
- the simple bot panel: its tabs, its rows and the look editor
- the scope of a model change, and the model picker for a signed-out or an
  absent engine
- the `/setup` entry points, and the text that tells a bot where the files
  of its other threads are
- the answers to the open points of section 9 of bot-profile.md that are in
  scope.

It also adds to two other done files:

- [`threads.md`](threads.md) does not have the keys of the file-location
  text (3.10), or the scope rules of a model change in the picker (3.7).
- [`engines-and-accounts.md`](engines-and-accounts.md) does not have the
  picker side of a signed-out engine (3.8). It also does not say that the
  rail keeps an absent engine only for the current selection
  (`src/lib/engine-rail.ts:7-11`, `:12-17` at `54a74441f`).

Memory, skills, routines, permissions, usage and access have their own
files. For each of them this file gives only the dialog part (the UI, the
states and the save path) and links the file.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.
Updated on 2026-12-09 to commit `551b3a887f` (after the tag v0.1.199):
no fact of the dialog changes, and cited lines move. See the section
"Changes up to `551b3a887f` (v0.1.199 and after)".
Updated on 2026-12-12 to commit `3597bf62b6` (the tag v0.1.201; the range
has v0.1.200): the owner's paired phone may now save five more bot
fields, the level among them, and cited lines move. See the section
"Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)".

- **Reference commit:** four commits.
  - `26a102f16` (2026-12-05, the tag v0.1.195): the section "Changes up to
    `26a102f16` (v0.1.194, v0.1.195)" and each statement that is marked
    "(changed in v0.1.194)" or "(changed in v0.1.195)". That update read
    only the commits from
    `eb9059671` to `26a102f16`.
  - `54a74441f` (2026-12-01, the tag v0.1.190): the section "Changes up to
    `54a74441f` (v0.1.190)" and each statement that is marked "(changed in
    v0.1.190)" or "at `54a74441f`". The update read only the commits from
    `fa1a92378` to `54a74441f`. The commits from `42f86aefd` to
    `fa1a92378` are not read yet: they belong to the catch-up batch.
  - `eb9059671` (2026-12-03, the tag v0.1.193): the section "Changes up to
    `eb9059671` (v0.1.193)" and each statement that is marked "(changed in
    v0.1.193)". That update read only the commits from `b73c43d5e` to
    `eb9059671`. The commits from `54a74441f` to `b73c43d5e` are not read
    yet for this file.
  - `42f86aefd` (2026-11-27, after the tag v0.1.184): all the other parts.
    Each other line number is at this commit.

The person changes a bot in one of two views. The **settings dialog** is a
side panel with sections (identity, soul, model, permissions, memory and
others). The **simple bot panel** has three tabs (Details, Library and
Computer) and opens other pages from rows on those tabs. The **UI mode**
selects the view: **Simple** or **Advanced**. The mode is one value for
each browser, kept in `localStorage`.

Most fields save in the same way. The section changes the bot in the local
state at once. This is an **optimistic save**. The change then waits
400 ms in the **patch queue** of the bot, and the queue sends one
`PATCH /api/bots/:id`. A failed save reads the bot again and puts the server
copy back. The save has no revision check, so the last write wins. Some
fields (visibility, the VPS server, the memory model, the Bot API, written
commands and organization skills) do not use the queue. They send their own
request and show their own error.

**New bot** makes the bot at once from the saved **New-bot template** (the
defaults of a new bot) and opens its chat. It shows no dialog. A
**draft** (an unsaved bot in memory) exists only for "Templates → Add".
**Duplicate** makes a copy with a POST and then a PATCH.

A model change from a thread has a **scope**. "Only this thread" gives the
thread its own model. "Thread + bot default" changes the default model of
the bot. Then every thread that **follows the bot model** (a thread with no
model of its own) changes too. When the new engine cannot keep the current
approval level, the person must confirm a reset to **Ask** (the bot asks
before each action). **Custom** is an approval level that only the packaged
desktop app can leave.

(Changed in v0.1.190: the picker has no scope buttons now. A pick in a
thread changes only that thread. A pick with no thread, in the Model
section, changes the default model of the bot. See the section "Changes up
to `54a74441f`", item 1.)

The model picker has a **rail**: a list of engine instances on its left
side. A **signed-out** engine (installed, but with no sign-in) stays on the
rail with a sign-in card and hides its cloud models. Its local models stay.
An **absent** engine (its CLI is not found) stays only when the current bot
or thread uses it.

Special terms of this file:

- **Bot record**: one object for each bot in `bots.json`. It holds the
  profile, the model, the approval level and the threads.
- **Team User**: a member of a Team Cloud who is not an admin.
- **`toolScope`**: the list of tools that a bot may use. An absent scope
  allows every tool.
- **`connectorScopes`**: the connected apps that a bot may use. An absent
  value means "all connected apps".
- **Engine instance**: one configured engine with one sign-in, for example
  one Claude account.

## Changes up to `54a74441f` (v0.1.190)

This file was read at `42f86aefd` (2026-11-27), which is older than the
tag `238f2c67e`. The commits from `42f86aefd` to `fa1a92378` are not read
yet. They belong to the catch-up batch. For the files that this section
cites, a `git diff --stat` of that span shows changes only in
`server/index.ts`, `server/store.ts` and
`src/components/bot-settings/SkillsSection.tsx`. So a line of those three
files can move for reasons that this update did not read.

This update read the commits from `fa1a92378` to `54a74441f`. `54a74441f`
is the tag v0.1.190, and the release came on 2026-12-01. The update ran on
2026-12-01. Two readers read the commits of the range that touch this
feature, and the main session checked the key lines against the code. Each
line number in this section is at `54a74441f`. The section gives the net
change of the range. A change and its revert inside the range are not
recorded.

1. **A pick in a thread changes only that thread** (`26032f807`,
   `580ed23e2`). The release note says: "**Picking a model in a thread
   changes only that thread.** Your other threads keep theirs, and new
   threads start on the model you picked last. Change the bot's own model
   from its settings."
   - The picker sends `updateBotDefault = !threadId`
     (`src/components/ModelPicker.tsx:453`). The reset of a variant does
     the same (`:478`). This is true for each person and in both modes.
   - The scope buttons "Only this thread" and "Thread + bot default" are
     gone, and so is the `scope` state. The rule "a pick in the Simple list
     writes the bot default for an owner or an admin" is gone too.
   - With no thread (the Model section of the dialog), a pick still writes
     the bot default (`:453`).
   - The Reasoning row of the Details tab changes only the thread now
     (`src/components/bot-panel/DetailsTab.tsx:72-78`).
   - The busy menu has no scope line. It has 19 lines
     (`src/components/ModelPickerBusyMenu.tsx:5-18`).
   - The notice "N threads use their own model" after a change of the bot
     default is gone from the picker. It stays only in the Model section
     (`src/components/bot-settings/ModelSection.tsx:36`).
   - The row "Use <bot>'s model" stays (`ModelPicker.tsx:431-447`). The
     Simple list names the current row "<name>'s model"
     (`src/lib/simple-model-menu.ts:154`).
   - The confirm step for Ask is the same. It is at `ModelPicker.tsx:454-461`
     and `:951-967`.
   - The server refusals are the same in substance, at
     `server/index.ts:2618-2648`. But the bot scope now comes only from a
     pick with no thread, or from the desktop channel
     (`server/index.ts:3389-3390`). So the 409 for the bot scope during a
     group turn (`:2626-2631`) no longer blocks a pick in a thread.
   - The verification text of the reference now gives this rule: "A pick
     in a thread changes only that thread, and the next new thread starts
     on it; the bot's own model, used by groups, changes from its settings."
     (`docs/verification/bot-continuity.md:32-33`).
   - Section 5 problem: "A feature added, then removed or reversed". The
     scope buttons got layout fixes on 2026-11-25 (`23469da11`) and on
     2026-11-30 (`6e7c59a5e`, `23c39f0ed`). They left on 2026-12-01. The
     default scope that depended on the UI mode is gone.
2. **A new bot field: `newThreadModel`** (`26032f807`, `580ed23e2`).
   - The doc comment says: "A new thread starts on this, not
     modelSelection: its owner's latest pick in a thread, until they pick
     the bot's model." (`packages/phone-protocol/src/wire.ts:304`).
   - `switchTaskModel` takes a new argument `picked`. It saves
     `newThreadModel` in the same `saveBots` write as the thread
     (`server/store.ts:2046-2064`, `:2057-2058`). A pick of the bot model
     clears it.
   - The HTTP route passes `picked` only for an owner or an admin, and on a
     Cloud home only for the session of the Cloud owner
     (`server/routes/tasks.ts:287`, `:416-419`). The desktop channel always
     passes `true` (`server/index.ts:3389-3390`).
   - A change of the bot model clears it (`server/store.ts:1351`, `:1401`,
     `:1456`). The rename of an engine carries it to the new id (`:1673`).
     The retirement of an engine clears it (`:1719`).
   - A new thread from `POST /api/bots/:id/tasks` starts on it while its
     engine can run (`server/host/own-threads.ts:74-80`). The thread starts
     at Ask when the level of the bot does not carry to that engine
     (`server/routes/tasks.ts:221-224`).
   - The blank new chat shows `newThreadModel ?? modelSelection`
     (`src/state/new-chat.ts:37`). It makes the thread with the bot id and
     the project id only (`:70`).
   - The Model section shows: "New threads start on {model}, the model last
     picked in a thread. Picking a model here changes that too."
     (`src/components/bot-settings/ModelSection.tsx:37-42`,
     `src/locales/en.json:3685`).
   - Tests: `server/thread-only-model-pick.e2e.test.ts:37`, `:64`, `:90`,
     `:99`, `:111` and `server/store.test.ts:587`.
   - Section 5 problems: "State lost at a restart or a crash": no new loss,
     because the value is in the same write. "Sign-in to an engine, and
     engine CLIs that change": the server skips a pick whose engine cannot
     run (`server/host/own-threads.ts:77`), but the blank chat does not
     (`src/state/new-chat.ts:37`). This is read from the code, and it was
     not run.
3. **A large editor for the standing instructions** (`a241b4022`,
   `8eaea76e2`, `bff1358c8`, `3c8578cd4`). The release note lists "a large
   editor for a bot's standing instructions" under Advanced mode. The soul
   field has an "Open large" button in Advanced mode only
   (`src/components/SoulField.tsx:109-113`, `:140`). The details are in
   [`bot-profile.md`](bot-profile.md), the section "Changes up to
   `54a74441f`", because that file has the soul field.
4. **The switch "Learn facts into About me"** (`d132b09a6`, `d0186928b`).
   The release note lists "turn off learning facts into About me" under
   Advanced mode.
   - The Memory section shows it under Memory upkeep, only while upkeep is
     on, and only in Advanced mode
     (`src/components/bot-settings/MemorySection.tsx:117`, `:362`,
     `:535-543`).
   - The switch sends `{ memoryLearnAboutMe }` through the patch queue
     (`src/state/bot-patch-queue.ts:49`). The route accepts only `true` or
     `false` (test `server/routes/bot-patch.test.ts:668`).
   - The text: "Learn facts into About me" and "Add lasting facts this bot
     notices about you to About me, where every bot reads them. Off, this
     bot still keeps its own notes and tidies them."
     (`src/locales/en.json:1785-1786`).
   - A bot can change the field with `app_settings`
     (`server/app-settings/registry-bots.ts:48`).
5. **The Voice section has a call service and a playback speed**
   (`7c2b58ca9`, `269228826`, `133797902`). The release note says:
   "**Advanced mode:** give a bot its own call service (GPT-Live or Fish
   Audio), and choose how much of the chat a call starts with." and
   "**Choose a playback speed** (0.75× to 2×) for Read aloud, spoken
   replies, voice notes and Take turns."
   - The card "Live call voice" has a call service picker (the workspace
     service, GPT-Live or Fish Audio), a Fish agent id field and the voice
     picker (`src/components/bot-settings/VoiceSection.tsx:37-70`).
   - The service picker shows to an owner or an admin, in Advanced mode or
     when the bot already has a service of its own (`:27-28`). The comment
     says: "Simple mode still shows a choice already made, so it can be
     undone there."
   - The card shows for a saved bot when the service picker or the voice
     picker shows (`:37`). The provider is the bot's own service first
     (`:29-30`).
   - The server lets only an owner or an admin change `liveOverride`. Else
     it answers 403 "Only a workspace admin can change a bot's Live
     provider." (`server/routes/bot-patch.ts:337-342`).
   - The row "Playback speed" shows in Advanced mode, or when the bot
     already has a speed (`src/components/VoiceSettings.tsx:611-620`).
   - A Live call start sends the waiting patches of the bot first
     (`src/components/CallView.tsx:212`).
6. **The Access section has "Keep this bot's desktop always running"**
   (`bf5351f81`, `58fc2e23e`). The release note lists "keep a bot's own
   Local VM desktop running" under Advanced mode.
   - The switch is on the Works on card
     (`src/components/bot-settings/AccessSection.tsx:691`). It shows only in
     Advanced mode, for a saved bot, with the per-bot VM mode and with
     `computer === "vm"`
     (`src/components/bot-settings/KeepDesktopRunning.tsx:15`).
   - The text: "Keep this bot's desktop always running" and "Its Local VM
     never stops when idle, so it keeps using this computer's memory. It
     still counts toward the per-bot desktop limit."
     (`src/locales/en.json:4937-4938`).
   - The route takes `localVm` as an object or null
     (`server/routes/bot-patch.ts:480-489`).
   - Section 5 problem: "Memory and the number of processes". The switch is
     off by default.
7. **GLM setup in the picker** (`1f9de187b`, `c871e6b2d`). An owner or an
   admin in Advanced mode sees a GLM setup button in the rail until a GLM
   provider exists (`src/components/ModelPicker.tsx:508`,
   `src/components/ModelPickerFull.tsx:175-176`). The rail keeps a
   signed-in GLM instance with no models (`src/lib/engine-rail.ts:12-17`).
8. **Lines that moved.** The older sections give these lines at
   `54a74441f` where they cite them:
   - `src/components/ModelPicker.tsx` has 972 lines, not 1,017. The
     citations of section 3.8 are at `42f86aefd`. They are not mapped
     again.
   - `server/store.ts:2049-2066` is now `:2046-2064`.
     `server/index.ts:2615-2645` is now `:2618-2648`, and `:3383-3391` is
     `:3388-3396`. `server/routes/tasks.ts:408-411` is now `:416-419`, and
     `:280-282` is `:288-290`. Part of these moves comes from the span that
     is not read yet.
   - `src/state/bot-patch-queue.ts` has 338 lines, not 333. Each line after
     154 moves by 5. For example `:160` is `:165`, and `:315-333` is
     `:320-338`.
   - `server/routes/bot-patch.ts` has 839 lines. `:35` is `:36`, `:159` is
     `:166`, `:178` is `:185`, `:345-351` is `:358-364`, `:449-457` is
     `:466-474`, `:762-768` is `:791-797` and `:794-796` is `:823-825`.
   - `src/components/bot-settings/AccessSection.tsx:59` is `:60`, and
     `:144` to `:621` is `:145` to `:622`.
     `src/components/bot-settings/MemorySection.tsx:256` is `:259`, and
     `:264-268` is `:267-270`.
   - `src/lib/engine-rail.ts:7-11` is now `:12-17`.

Section 5 problems of the range, in short: "A feature added, then removed
or reversed" (item 1), "Sign-in to an engine, and engine CLIs that change"
(item 2) and "Memory and the number of processes" (item 6). The new
Advanced-only controls (items 3 to 7) add more places where the UI mode
decides what the person sees.

The readers checked these commits and found no change to a claim of this
file: `b14f59343` (an OpenAI-compatible server behind a tunnel can count
as local), `9da6c699e` (the text when Computer sharing is off),
`8c0b3a33d` (room activity for each room thread) and `e09ce784a` (an unpin
no longer sends a title).

## Changes up to `eb9059671` (v0.1.193)

This update read the commits from `b73c43d5e` (the tag v0.1.192) to
`eb9059671` (the tag v0.1.193, 2026-12-03). It ran on 2026-12-03. Each line
number in this section is at `eb9059671`. The file was last brought up to
`54a74441f` (v0.1.190). The commits from `54a74441f` to `b73c43d5e` are not
read for this file. They belong to the catch-up batch.

1. **The Library also lists the files in the conversation folders**
   (`5abe7d744a`, 2026-12-02, v0.1.193). The answer of
   `GET /api/bots/:id/library` has a new optional group `folderFiles`
   (`shared/bot-library.ts:9`). Each item is
   `{ threadId, path, at }` (`shared/bot-library.ts:24`). The doc comment
   says: "names only: none of them is shared by being listed"
   (`shared/bot-library.ts:8`).
   - The route reads only the conversations that the caller may read, as
     before (`server/routes/bot-library.ts:34`). For each of them it reads
     one folder. The default is `task-workspaces/<bot>/<conversation>`
     (`server/routes/bot-library.ts:35`). A test can give another folder
     with the optional `folder` dependency (`:18-19`). The server passes no
     `folder` (`server/index.ts:11917`).
   - `listFolderFiles` (`server/bot-folder-files.ts:22-48`) walks each
     folder to 4 levels below it (`:10`, `:37`). It looks at no more than
     5,000 entries for all folders of the bot together (`:12`, `:32`). It
     skips `node_modules` (`:13`) and each name that starts with a dot
     (`:33`). It lists regular files only and does not follow links
     (`:20`, `:36-40`). The list is newest first, and it keeps at most 200
     files (`:48`; `BOT_LIBRARY_MAX`, `shared/bot-library.ts:27`).
   - `path` is the absolute path of the file on the server
     (`server/bot-folder-files.ts:34`, `:40`).
   - A conversation can work in a folder of its own: the task keeps a
     `cwd` (`server/index.ts:4037`), and the published-apps route reads the
     live folders of each conversation with `liveRoots` (`:12124`). The
     Library does not. So for a conversation that works in another folder,
     the Library lists the files of its default folder, not the files of
     the folder where the bot worked. This is read from the code. No test
     covers this case.
   - The window part (the "not shared" display) is in `src/` and is not
     read in this update (MEMORY.md, 2026-12-02).
2. **A line moved.** `server/request-auth.ts:605-609`
   (`memberBotCreateViolation`, cited at `42f86aefd` in the plan file for
   P445) is now at `:630-634`. The function starts at `:618` at
   `54a74441f`, at `:619` at `b73c43d5e` and at `:630` at `eb9059671`. So
   11 lines of the move come from this range. The range does not change
   the function.

Section 5 problems of the range: none. The 200 cap drops the oldest files,
and the answer has no field that says so (`server/bot-folder-files.ts:48`).

Files read for this section: `server/bot-folder-files.ts` (49 lines,
complete), `server/routes/bot-library.ts` (39 lines, complete),
`shared/bot-library.ts` (27 lines, complete), and `server/index.ts` in
ranges (`:4037`, `:11914-11917`, `:12124`).

## Changes up to `26a102f16` (v0.1.194, v0.1.195)

This update read the commits from `eb9059671` (the tag v0.1.193) to
`26a102f16` (the tag v0.1.195, 2026-12-05). It ran on 2026-12-05. The
releases v0.1.194 (2026-12-04) and v0.1.195 came in this range. One reader
read two commits completely. It also read the change of other commits to
each backend file that this file cites. Each line number in this section is
at `26a102f16`. The section gives the net change of the range.

1. **A thread that goes back to the bot model takes the bot level**
   (`36b4e3337b`, 2026-12-02). The release note of v0.1.194 says: "A
   conversation that goes back to its bot's model keeps the bot's own
   approval level instead of dropping to Ask".
   - `followBotModel` moves a list of threads onto the bot model
     (`server/store.ts:2061-2080`). A moved thread can need Ask on the bot
     engine. Before, it then got Ask. Now it gets the bot level on that
     engine, and Ask only when there is no such level (`:2069`).
   - `botLevelOnItsEngine` gives that level
     (`packages/phone-protocol/src/approval-mode.ts:119-126`). It gives
     no level in these cases:
     - the bot level is Ask
     - a change of the bot level waits for approval (a grant for one
       thread does not count)
     - the engine does not have the level (`supportsApprovalMode`,
       `:22-26`).
   - Three paths call `followBotModel`. None of them asks the person to
     confirm:
     - the route `POST /api/bots/:id/threads/follow-model`
       (`server/routes/thread-models.ts:48`)
     - the repair of a thread whose own model is not available
       (`healThreadModel`, `server/index.ts:2678-2686`)
     - the moves of Cloud credit (`server/cloud-credit-moves.ts:116`,
       `:138`, `:177`).
   - A pick in the picker does not use this path. It uses
     `switchTaskModel` and the confirm step for Ask, as before (3.7).
   - `switchNeedsAsk` tests the level that the thread uses now. That is
     its own level, or else the bot level (`server/store.ts:1377-1381`).
     So a thread can have its own level "Auto-accept edits" on a Claude
     model while the bot is at Full on Codex. Codex has no edits level
     (`approval-mode.ts:24`). The thread then goes to Full with no click.
     Before this commit it went to Ask. This is read from the code, and
     it was not run. The two tests of the commit check only a level that
     does not go up (`server/thread-model.test.ts`).
   - The commit ports an outside pull request (#2955).
   - Section 5 problem: "The approval model changed".
2. **The engine change of v0.1.194 and the levels of the picker.** The
   release removed two ACP engines and added one SDK coding engine. The
   release says that this engine shows no approval cards of the reference.
   At Ask and Auto, the engine's own reviewer checks its actions.
   - The old engine `grokAgent` leaves the list of engines with
     "Auto-accept edits" (`approval-mode.ts:24`). The new engine
     `grokBuild` is not in that list. It is in the list of engines with a
     reviewer of their own (`:41-46`). (Changed in v0.1.196: the old
     engine is back in the list. See "Changes up to `68e42e6e61`", item
     1.)
   - So a thread at "Auto-accept edits" that moves to the SDK coding
     engine needs Ask. The picker asks for the confirm, as 3.7 says.
   - The release says: "Bots that used them ask you to choose an engine,
     and your old conversations stay readable." That part is in `src/`,
     and this update did not read it.
   - The levels are still a list of driver kinds, not a capability.
     [`approval-levels.md`](approval-levels.md) records this problem. This
     file does not repeat it.
   - Section 5 problems: "Sign-in to an engine, and engine CLIs that
     change" and "A feature added, then removed or reversed".
3. **The bot registry: a SQLite store added and dropped on one day.**
   - `947bc286c6` (2026-12-03 13:44) added `server/registry-sqlite.ts`
     (875 lines). The store then used `createRegistryStore()`.
   - `c986ae827f` (15:07) deleted that file and its test.
   - `f1c7c14a8f` (15:10) put back `new JsonRegistry()`
     (`server/store.ts:269`).
   - The three commits are in one pull request (#8491, merge
     `653a0f2a18`). No commit on the first-parent line of main from
     `eb9059671` to `26a102f16` has `registry-sqlite.ts`. No release had
     it.
   - So `bots.json` stays the store of bots. The facts of a failed read
     stay true (3.5, section 8). Their lines are now
     `server/store.ts:289-295`, `:1238` and `:1299`, and the seed is at
     `:2239-2245`. These moves come from the span that this file has not
     read. The range itself moves no line of `store.ts`.
   - One part of `947bc286c6` stays. A failed save restores the record
     and only the one thread that the change names
     (`server/registry-save.ts:15-27`, `:29-38`). Nine callers in
     `store.ts` name a thread, for example the folder of a thread
     (`:1839`) and `patchTask` (`:2015`). The rule that the change touches
     only that thread is a doc comment (`registry-save.ts:16-17`). No code
     checks it. (Changed in v0.1.196: tests and fixture servers check it.
     See "Changes up to `68e42e6e61`", item 2.)
   - Section 5 problem: "A feature added, then removed or reversed". Here
     it stayed inside one pull request.
4. **More MCP servers for one bot** (`b13a408317`). The release note of
   v0.1.195 says: "A bot can use up to 100 MCP servers, up from 20 per
   bot."
   - The dialog save refuses a list of more than 100 with 400 "Select at
     most 100 MCP servers." (`server/routes/bot-patch.ts:400-401`).
   - A create refuses it with 400 "Invalid MCP server selection"
     (`server/routes/bots-create.ts:175-176`). The New-bot template takes
     at most 100 (`server/new-bot-defaults.ts:51`).
   - The limit is `MAX_MCP_SERVERS_TOTAL = 100`
     (`server/mcp-registry.ts:117`). The per-bot limit of 20 is gone.
5. **The Library route** (`26f673797c`, 2026-11-19). The commit adds the
   route of the Library of all conversations, on a side branch. Main
   already had the same route (`6ef53dd808`, `5abe7d744a`). The range does
   not change `server/routes/bot-library.ts`, `shared/bot-library.ts` or
   `server/bot-folder-files.ts`. So item 1 of the section before stays
   true. Only lines move (item 6).
6. **Lines that moved in this range.**
   - `server/index.ts`: the task `cwd` `:4037` is now `:4035`. The
     Library route `:11917` is `:11915`, and its import is at `:583`.
     `liveRoots` `:11910` is `:11908`. The published-apps route `:12124`
     is `:12122`. `checkedTaskModelSwitch` starts at `:2616` (`:2615` at
     `eb9059671`). The call of the desktop channel is at `:3384-3385`
     (`:3386-3387` at `eb9059671`).
   - `server/request-auth.ts`: `memberBotCreateViolation` `:630-634` is
     now `:653-657`, with the same body. The Library row of
     `CLIENT_ALLOW` `:365` is `:384`.
   - `server/routes/tasks.ts` has 15 more lines before the cited lines
     (the `/btw` fork, `88c94a39eb`). The start of a new thread is at
     `:244-247`. `ownsBotModel` is at `:310`, and the 403 for
     `updateBotDefault` is at `:311-313`. The switch with no `try` is at
     `:439-442`.
   - `server/new-bot-defaults.ts` has one more import line. `:144` (at
     `42f86aefd`) is now `:145`.
   - `server/skills.ts` lost the skills prompt (`skillsSystemPrompt`).
     `skillsDir` (`:104-105` at `42f86aefd`) is now `:103-104`.
   - `server/index.ts` at `42f86aefd`: the "File locations" text `:8236`
     is now `:8216`, and `:10020` is `:9986`. Seven lines of each move
     come from this range.
   - These files change only in place, and no cited line moves:
     `server/store.ts`, `server/host/own-threads.ts`,
     `server/routes/bot-patch.ts`, `server/routes/bots-create.ts`.
     `server/workspace.ts` keeps `:138-151` and `:146`. (At `68e42e6e61`
     these lines move. See "Changes up to `68e42e6e61`", item 4.)

Section 5 problems of the range: "The approval model changed" (item 1),
"Sign-in to an engine, and engine CLIs that change" (item 2) and "A
feature added, then removed or reversed" (items 2 and 3).

These commits change a file that this file cites, but not a fact of this
file:

- `8e8a96ea8e` (owned): a page from the other bot product, sent again on
  Windows, no longer gets a second card. It belongs to
  [`chat-apps-and-tables.md`](chat-apps-and-tables.md).
- `88c94a39eb`: a `/btw` side question can become a fork
  (`server/routes/tasks.ts:185-199`).
- `351b0d1471`: work handed across the department bridge
  (`server/host/own-threads.ts:14`).
- `bbf4a57d2d` and `280a64720d`: a routine field added, then removed, in
  `server/new-bot-defaults.ts`. The net change is none.
- `680813cc4b`, `5f7eee71ea`, `f14e7def1e`, `44a070fd18`: new rows and
  fields of `server/request-auth.ts`.
- `26a102f16a`: `taskByThread` finds a thread fast
  (`server/store.ts:1971-1973`).
- `a4f3367465`: `branchMessage` keeps attachments.
- The Claude engine on the Agent SDK (`963b643762` and others) and the
  sign-in of each person on a Team Cloud (`680813cc4b`). The picker side
  of a signed-out engine (3.8) is in `src/`, and it was not read.

Files read for this section: the diffs of `26f673797c` and `8e8a96ea8e`,
the change of each other commit of the range to a file that this file
cites, `server/routes/thread-models.ts` (51 lines, complete),
`server/registry-save.ts` (85 lines, complete) and
`packages/phone-protocol/src/approval-mode.ts` in ranges (`:22-46`,
`:111-126`).

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section checks the facts above against `68e42e6e61`. The commits come
from `26a102f16` to `68e42e6e61`.

1. **The CLI engine is back next to the SDK coding engine** (`9364a21d41`,
   v0.1.196). Item 2 of the section before is wrong at `68e42e6e61`.
   - `grokAgent` is again in the list of engines with "Auto-accept edits"
     (`packages/phone-protocol/src/approval-mode.ts:24`).
   - It is also in the list of engines with a reviewer of their own, next
     to `grokBuild` (`:45`).
   - `grokBuild` is still not in the list of "Auto-accept edits". So a
     thread at that level that moves to the SDK coding engine still needs
     Ask.
   - `botLevelOnItsEngine` is still at `:115-126`.
   - Section 5 problem: "A feature added, then removed or reversed". The
     CLI engine left in v0.1.194 and came back in v0.1.196.
2. **A change of the registry names its threads** (`eedc095d87`,
   v0.1.196). Item 3 of the section before says that no code checks the
   rule. That is now true only in production.
   - `commitRegistryChange` takes an optional list `touched` of the
     threads that the change edits (`server/registry-save.ts:24-25`). The
     doc comment is at `:18-23`.
   - A failed save restores only the record fields and the named threads
     (`:40-57`).
   - In tests (`VITEST`) and in fixture servers
     (`OMB_BOTS_SAVE_CHECK=1`), `checksNaming` turns on a check (`:59`;
     `server/registry-store.ts:104`).
   - The check `untouched` copies each thread that is not named
     (`server/registry-save.ts:62-75`). After the change, it restores an
     edited thread and throws. It also throws when the change edits the
     thread list in place. The caller then rolls back (`:29-32`).
   - A production server does not run the check. A caller that edits a
     thread it does not name loses that edit at a failed save.
3. **An image model route for a bot** (`f655fd89e6`, v0.1.196). The
   dialog save takes `imageModelSelection`
   (`server/routes/bot-patch.ts:247-269`).
   - `null` clears the route (`:248`).
   - The engine must have the capabilities `images` and
     `nativeImageInput`. Otherwise the answer is 400 "This AI cannot
     receive images." (`:254-256`).
   - The route must fit the recovery rules of the main engine (`:259-263`).
   - The engine must support the approval level of the bot. Otherwise the
     answer is 400 "This image AI does not support this bot's approval
     level." (`:264-266`).
   - A route that is the same as the main model is not stored (`:267`).
   - The list of loosened fields does not hold the image route
     (`:691-718`). It holds `fallback` (`:701-702`). So the guard for an
     originless loopback caller does not cover the image route (`:689-690`, `:719-727`).
4. **Lines that moved in this range.**
   - `server/workspace.ts` (`43859390f0`): `workspaceLocationsPrompt`
     `:138-151` is now `:136-149`. `configuredProjectFolder` is at `:141`.
     The text "These paths do not grant additional access." is at `:144`.
     The chat links line is at `:145`. The `attach_file` line is at `:147`.
     The cites of 3.10 and of section 7 are at `42f86aefd`.
   - `server/index.ts`: the "File locations" text `:8216` is now `:8215`,
     and `:9986` is `:9985`. The Library route `:11915` is `:11914`.
     `liveRoots` `:11908` is `:11907`. The published-apps route `:12122`
     is `:12121`. `checkedTaskModelSwitch` `:2616` is `:2614`. The task
     `cwd` `:4035` and the desktop channel `:3384-3385` do not move.
   - `server/routes/bot-patch.ts`: the limit of 100 MCP servers
     `:400-401` is now `:424-425`.
   - `server/routes/bots-create.ts`: "Invalid MCP server selection" is
     now at `:179-180`.
   - `server/request-auth.ts`: the cited lines do not move. Four lines
     come after `:705` only.
   - These files have no change in the range:
     `server/routes/tasks.ts`, `server/routes/thread-models.ts`,
     `server/host/own-threads.ts`, `server/new-bot-defaults.ts`,
     `server/mcp-registry.ts`, `server/routes/bot-library.ts`,
     `shared/bot-library.ts`, `server/bot-folder-files.ts`.
   - `server/store.ts` changes only in place. No cited line moves.

These commits change a file that this file cites, but not a fact of this
file:

- `3d5fd40849`: a server of the owner can hold and receive one bot
  (`server/routes/bots-create.ts`). It belongs to
  [`remote-bots.md`](remote-bots.md).
- `f8d9a1a2b8`: new bots start with the Matte finish. It belongs to
  [`mascot.md`](mascot.md).
- `6a5d8a1370`: the vault masks a login only in the text of the bots that
  may use it (`server/routes/bot-patch.ts`).

Files read for this section: `server/registry-save.ts` (complete at
`68e42e6e61`), `server/routes/bot-patch.ts` `:245-275`, `:424-425` and
`:688-706`, `packages/phone-protocol/src/approval-mode.ts` `:20-48`,
`server/workspace.ts` `:136-149`, and the commit list of the range for each
cited file.

## Changes up to `741b0e8684` (after v0.1.198)

This section reads the range `68e42e6e61..741b0e8684` (batch 24). It is
backend only. Each line number in this section is at `741b0e8684`. No
release has these commits yet. In this range, only `8da3d5f4e1` and
`93a473ee5d` change a fact of this feature. Other commits change
`server/request-auth.ts`, `server/store.ts` and `server/index.ts`, which
this file cites, but they only move lines or change other code (item 3).
Checked with `git log 68e42e6e61..741b0e8684` on each cited server file.
`server/routes/bots-create.ts`, `server/workspace.ts`, `server/bot-api.ts`,
`server/routes/tasks.ts`, `server/routes/thread-models.ts`,
`server/registry-save.ts` and `packages/phone-protocol/src/approval-mode.ts`
have no change.

1. **The settings tool of a bot can change its mascot look**
   (`8da3d5f4e1`, #8802). Before, only the look editor of the panel wrote
   the look fields (section 3.11, item 3, and section 4).
   - The entry `bots.settings` of the settings tool takes four more fields:
     `mascotBody`, `mascotFaceColor`, `mascotBodyColor` and
     `mascotMaterial` (`server/app-settings/registry-bots.ts:60-63`). The
     values are the same schemas as the wire types: the body ids, the face
     colours, `#rrggbb` and the finishes, each also `null` except the body
     (`packages/phone-protocol/src/bot-avatar.ts:3`, `:7-9`, `:13-16`).
   - The tool tells the model the allowed values
     (`registry-bots.ts:288`). The words "look", "avatar", "mascot", "body",
     "shape" and "material" find the entry (`:285`).
   - One call can name one bot (`botId`), a list of up to 200 bots, or
     `"all"` (`botIds`, `:15-19`). So one sentence to the bot can restyle
     the whole team.
   - Undo writes back the look that each bot had. A bot with no body gets
     `cursor`, the default body (`:292`, `:60`;
     `packages/phone-protocol/src/bot-body.ts:20-22`). The restore is at
     `registry-bots.ts:181-194`.
   - The write goes through `PATCH /api/bots/:id` on loopback, with the
     scopes `admin` and `client` (`server/app-settings/registry.ts:384`,
     `:398`). So the checks of the route apply, and a bad value gets 400
     (`server/bot-profile.ts:76-79`, `:133-144`).
   - The tool writes only in a turn of the owner (`server/app-settings/host.ts:100-102`),
     and it shows a card with Undo (`:148-154`). The data for Undo is in
     a map in memory (`host.ts:92`, `:153`). A restart loses the Undo of a
     group restyle. The look stays changed.
   - The look editor of the panel and its "Give this body to the other
     bots" are in `src/`, and they were not read for this range. The tool
     is a second path to the same fields, with Undo. At the last read, the
     editor had no Undo for the group change (section 3.11, item 3).
2. **A change of engine or level can clear "This computer"**
   (`93a473ee5d`, #8792). The full facts are in
   [`bot-profile.md`](bot-profile.md), "Changes up to `741b0e8684`",
   item 1. For this feature:
   - A dialog save of a new model, `approvalMode` or `autoApprove`, with no
     `computer` field, clears the place when the bot is on This computer
     and the new engine may not control it at the requested level
     (`server/routes/bot-patch.ts:655-669`). The check is
     `localComputerAllowed` (`server/local-routing.ts:17-20`).
   - A save of `computer: "local"` for such an engine below Full access
     gets 400 `serverError.computer.aiUnsupported`
     (`bot-patch.ts:670-675`).
   - So section 3.11, item 7 ("A saved place that becomes unusable stays
     saved and checked. The code never changes it.") is now true only of
     the client. The server can clear the place in the same save as the
     model or the level. What the panel shows after this was not read.
   - Section 5 problem: none of the list. The field of one setting now
     changes with no request for it, but the commit fixes a turn that
     failed each time (issue #8702 of the reference, named in the commit).
3. **Lines that moved** (cites of the section "Changes up to
   `68e42e6e61`" and of section 3):

   | Cite | At `741b0e8684` | Why |
   |---|---|---|
   | `server/routes/bot-patch.ts:247-269` (image route) | `:248-270` | one import line added (`93a473ee5d`) |
   | `bot-patch.ts:424-425` (MCP limit) | `:425-426` | the same |
   | `bot-patch.ts:691-718` (loosened list), `:719-727` (guard) | `:713-740` (`fallback` at `:723-724`), `:741-749` | the same, and 21 new lines at `:655-675` |
   | `server/request-auth.ts:653-657` (`memberBotCreateViolation`) | `:662-666` | `482be8c488` and `258bb4dfda` add lines above. The body did not change |
   | `server/request-auth.ts:605-609` (section 3.6, the fields a member may send) | `:606-609` (`CLIENT_BOT_PATCH_FIELDS`) | the same |
   | `server/app-settings/registry-bots.ts:48` (`memoryLearnAboutMe`) | `:50` | `8da3d5f4e1` |
   | `server/routes/bots-create.ts:135-141`, `:146`, `:181`, `:285-288` | no move | no commit in the range |
   | `server/workspace.ts:136-149` | no move | no commit in the range |
   | `server/store.ts` (each cite valid at `68e42e6e61`) | no move | `6d20303b69` and `5fba4afc6a` change lines only in place (each hunk of `git diff -U0` replaces lines one for one) |
   | `server/index.ts:2614` (`checkedTaskModelSwitch`) | `:2613` (`:2612` at `551b3a887f`) | one import line removed at `:452` |
   | `server/index.ts:3384-3385` (`switchTaskModel` of the desktop channel) | `:3383-3384`; the error text is `:3389` (`:3382-3383` and `:3388` at `551b3a887f`) | the same |
   | `server/index.ts:4035` (task `cwd`) | `:4034` (`:4033` at `551b3a887f`) | the same |
   | `server/index.ts:8215`, `:9985` ("File locations") | no move (`:8214`, `:9984` at `551b3a887f`) | a line added at `:8078` makes the shift zero after it |

   The cites of `server/store.ts` and `server/index.ts` that the section
   "Changes up to `68e42e6e61`" did not map stay at their older commits
   (section 9).

Problems of `changelog.md` section 5 in this range:

- **State lost at a restart or a crash:** yes, in a small way. The Undo of
  a look change by the settings tool is in memory (`host.ts:92`). A
  restart between the change and the click on Undo leaves no way back for
  a group restyle of up to 200 bots, or of all bots. A group change is
  also a loop of separate saves, and the card with Undo comes after the
  loop (`registry-bots.ts:131-147`; `host.ts:148-153`). A crash inside
  the loop leaves some bots changed, with no card and no Undo. Read from
  the code, not run.
- No other problem of the list was found in the range for this feature.

Files read for this section: `server/app-settings/registry-bots.ts`
(complete, 314 lines), `server/routes/bot-patch.ts` `:640-680` and
`:705-750`, `server/local-routing.ts` `:1-30`, `server/request-auth.ts`
`:600-670`, `packages/phone-protocol/src/bot-avatar.ts` (complete, 97
lines), and the diffs of `8da3d5f4e1` and `93a473ee5d` outside `src/`.

### Notes from other groups and worktrees (checked at `741b0e8684`)

- The server refuses an effort that `offeredEffortLevels` does not list:
  400 `effort "<level>" is not offered by this bot's engine`
  (`server/index.ts:2599-2602`; `:2598-2601` at `551b3a887f`). The model's own levels come first, then
  the levels of the engine, then the levels of the adapter
  (`packages/phone-protocol/src/effort-levels.ts:9-16`).

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads the range `741b0e8684..551b3a887f` (batch 25, upstream
`main` of 2026-12-08). The release v0.1.199 (`e096d48b4c`) is in the
range. It is backend only. Each line number in this section is at
`551b3a887f`.

No commit of the range changes a fact of the settings dialog. These cited
files have no change: `server/routes/bot-patch.ts`, `server/store.ts`,
`server/routes/bots-create.ts`, `server/new-bot-defaults.ts`,
`server/workspace.ts`, `server/routes/bot-library.ts`,
`server/bot-folder-files.ts`, `shared/bot-library.ts`,
`server/routes/thread-models.ts`, `server/host/own-threads.ts`,
`server/registry-save.ts`, `server/bot-api.ts`,
`server/app-settings/host.ts`, `server/app-settings/registry-bots.ts` and
`packages/phone-protocol/src/approval-mode.ts`. The command that shows it:
`git log --oneline --no-merges --full-history 741b0e8684..551b3a887f --
<each path that this file cites>`. It gives 13 commits. They change only
`server/index.ts`, `server/request-auth.ts`, `server/routes/tasks.ts` and
`server/index.test.ts`.

1. **Lines that moved.**

   | Cite | At `551b3a887f` | Why |
   |---|---|---|
   | `server/index.ts:2599-2602` (the effort refusal, "is not offered by this bot's engine") | `:2598-2601` (the refusal text at `:2600`) | other commits of the range |
   | `server/index.ts:2613` (`checkedTaskModelSwitch`) | `:2612` | the same |
   | `server/index.ts:2662` (`modelGivesWay`, at `54a74441f`) | `:2656` | the same |
   | `server/index.ts:2678-2686` (`healThreadModel`, at `26a102f16`) | starts at `:2676` | the same |
   | `server/index.ts:3383-3384`, `:3389` (the desktop channel and its error text) | `:3382-3383`, `:3388` | the same |
   | `server/index.ts:4034` (the task `cwd`) | `:4033` | the same |
   | `server/index.ts:8215`, `:9985` ("File locations") | `:8214`, `:9984` | the same |
   | `server/index.ts:11914` (the Library route), `:11907` (`liveRoots`), `:12121` (the published-apps route) | `:11913`, `:11906`, `:12120` | the same |
   | `server/routes/tasks.ts:244-247` (the start of a new thread) | `:264-267` | `897e11112c` and `bfefcb28e6` add the threads made ahead (item 2) |
   | `server/routes/tasks.ts:310` (`ownsBotModel`), `:311-313` (the 403 for `updateBotDefault`) | `:331`, `:332-334` | the same |
   | `server/routes/tasks.ts:439-442` (the switch with no `try`) | `:460-463` | the same |
   | `server/request-auth.ts:606-609`, `:662-666` | no move | `016ad5873d` and `74723688cc` add lines only after `:708` |
   | `server/request-auth.ts:384` (the Library row of `CLIENT_ALLOW`, at `26a102f16`) | `:389` (the same at `741b0e8684`) | older commits |

   The cites of `server/routes/tasks.ts` at `54a74441f` (`:221-224`,
   `:287`, `:288-290`, `:416-419`) are older than the `/btw` fork. Their
   code at `551b3a887f`: the start at Ask is `:265`, `ownsBotModel` is
   `:331`, the guest refusal is `:332-334`, and the switch with no `try` is
   `:460-463`.

2. **A new thread can be made before the first message** (`bfefcb28e6`,
   "Start the first message's engine while it is typed", and
   `897e11112c`). These commits belong to the research of threads and of
   the turn lifecycle. One fact touches item 2 of "Changes up to
   `54a74441f`" (`newThreadModel`).
   - A blank chat can now call `POST /api/bots/:id/tasks` with
     `prepare: true` while the person types. The route makes the thread at
     that moment, with the same start as before: `newThreadStart(bot)`
     (`server/routes/tasks.ts:264-267`), so the model is
     `newThreadModel` when its engine can run
     (`server/host/own-threads.ts:74-80`).
   - The send then finds that thread by its creation key and uses it
     (`server/routes/tasks.ts:237-252`). It does not read the start model
     again.
   - So when the owner picks a model in another thread while the blank
     chat waits, `newThreadModel` changes (`server/store.ts:2052-2053`), but
     the thread made ahead keeps the older model. A thread made ahead lives
     at most 15 minutes (`server/prepared-threads.ts:9`). This is derived
     from the code. It was not run, and the window part in `src/` was not
     read.
   - A thread made ahead for another folder is discarded, and the send
     makes a new thread (`server/routes/tasks.ts:239-245`).

### Notes from other groups and worktrees

- Refused again: the `allPlaces` switch of Settings → Plan & billing
  (batch 24, team worktree, reader F). It comes from UI commits, and this
  batch reads the backend only (`MEMORY.md`, 2026-12-02).
- Already present: `memberBotCreateViolation` at `server/request-auth.ts:662`
  (batch 25, engines worktree, reader tools-context, note T8). Checked at
  `551b3a887f`: the function starts at `:662`. The table of item 1 says
  "no move".

Problems of `changelog.md` sections 5 to 7 in this range: none fixed or
added for the dialog. Item 2 is near "The same work done two times, or
lost": the send reuses the thread made ahead through its creation key, so
it does not make a second thread.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads the range `551b3a887f..3597bf62b6` (batch 26). The
range has the releases v0.1.200 (`a475ee0999`, 2026-12-09) and v0.1.201
(`3597bf62b6`, 2026-12-10). It is backend only. Each line number in this
section is at `3597bf62b6`.

These cited files have no change: `server/routes/bots-create.ts`,
`server/new-bot-defaults.ts`, `server/routes/bot-library.ts`,
`server/bot-folder-files.ts`, `shared/bot-library.ts`,
`server/routes/thread-models.ts`, `server/routes/tasks.ts`,
`server/host/own-threads.ts`, `server/registry-save.ts`,
`server/bot-api.ts`, `server/app-settings/host.ts`,
`server/app-settings/registry-bots.ts` and
`packages/phone-protocol/src/approval-mode.ts`. The command
`git log --oneline --no-merges 551b3a887f..3597bf62b6 -- <each path that
this file cites>` gives six commits on the files of this feature:
`372ee8c9fb` (`server/routes/bot-patch.ts`, `server/request-auth.ts`),
`15d2d6af85` and `4af3a242ed` (`server/request-auth.ts`), `fc7eb31a5b`
and `3e5879251c` (`server/store.ts`, `server/prepared-threads.ts`), and
`40a8fdb3ae` (`server/workspace.ts`). Only `372ee8c9fb` changes a fact of
the dialog. `server/index.ts` moves lines only.

1. **The save route takes more fields from the owner's paired phone**
   (`372ee8c9fb`, #9126, "Let a phone paired to the owner's Mac set up AI
   and bot settings"). This changes the server side of the save of 3.1
   for one caller.
   - The route reads the header `x-<product>-companion: 1` as a paired
     device (`server/routes/bot-patch.ts:131`). For the owner or an admin
     (`server/request-auth.ts:92-94`) it checks the body with
     `pairedDeviceBotPatchViolation` (`server/routes/bot-patch.ts:135-136`;
     `server/request-auth.ts:684-687`). Each other paired device, and a
     member session, still goes through `memberBotPatchViolation`
     (`server/request-auth.ts:716`).
   - The phone may now send `hidden`, `approvalMode`,
     `acknowledgeLocalAuto`, `fallback` and `mcpServers` with the client
     fields (`server/request-auth.ts:681-683`, `:659-662`).
   - Any other field gives 403 `Set on the computer: a bot's "<field>".`
     (`server/routes/bot-patch.ts:138-140`). The tests refuse `computer`,
     `cwd`, `toolsOff`, `toolScope`, `reportsTo`, `chiefOfStaff` and
     `alwaysAllow` (`server/routes/bot-patch.test.ts:950-965`).
   - A raise to Full access from the phone answers 200
     (`server/routes/bot-patch.test.ts:930-931`). A move to or from Custom
     still gives 403 (`server/routes/bot-patch.ts:616-623`, test `:947`).
     Auto on This computer still needs `acknowledgeLocalAuto`
     (`server/routes/bot-patch.ts:652-656`, test `:944-945`).
   - The loosened list (`server/routes/bot-patch.ts:712-741`) has no
     `approvalMode`. Its guard runs only for an originless loopback
     caller (`:742-750`). So the route writes no log line for a raise from
     the phone. The commit adds no revision to the save, so the "last
     write wins" of 3.1 now also holds between the phone and the desktop
     for these five fields.
   - The header is not the phone's own. The companion proxy on the host
     adds it to each request that it relays, with the comment "Carries no
     authority; it only narrows behavior at the harness."
     (`companion/src/proxy.ts:315-319`). The proxy sends its own
     credential, not the phone's (`:328-330`). In the tests the phone is a
     loopback caller with the `admin` scope plus the header
     (`server/routes/bot-patch.test.ts:78`, `:923`). So the server tells
     the phone from the desktop only by this header.
   - A raise of the level from the phone writes no history row (the row
     holds only the profile fields, `server/profile-revision.ts:5-17`) and
     no console line (the line at `server/routes/bot-patch.ts:749` is for
     an originless loopback caller only). P1881 of the plan answers it.
   - This is derived from the code and the tests of the reference. The
     phone app was not read (it is UI).
2. **A failed read of `bots.json` at the start** (`fc7eb31a5b`). The
   store now loads the list through `rosterOrEmpty`
   (`server/store.ts:290-294`). The function gives an empty list and
   `loaded: false` for each error, except a `RegistryLoadError` (a flipped
   SQLite folder), which ends the start (`server/registry-stop.ts:60-70`).
   So the facts of 3.5 and section 8 stay true for `bots.json`: an empty
   list after a failed read, and the seed at start when the list is empty
   (`server/store.ts:2233-2238`).
3. **Lines that moved.**

   | Cite at `551b3a887f` | At `3597bf62b6` | Why |
   |---|---|---|
   | `server/index.ts:2598-2601` (the effort refusal; text `:2600`) | `:2606-2609` (text `:2608`) | other commits of the range |
   | `server/index.ts:2612` (`checkedTaskModelSwitch`) | `:2620` | the same |
   | `server/index.ts:2656` (`modelGivesWay`) | `:2664` | the same |
   | `server/index.ts:2676` (`healThreadModel`) | `:2684` | the same |
   | `server/index.ts:3382-3383`, `:3388` (the desktop channel and its error text) | `:3393-3394`, `:3399` | the same |
   | `server/index.ts:4033` (the task `cwd`) | `:4044` | the same |
   | `server/index.ts:8214`, `:9984` ("File locations") | `:8203`, `:9980` | the same |
   | `server/index.ts:11913` (the Library route, on the `publishedPages` line), `:11906` (`liveRoots`), `:12120` | `:11893`, `:11886`, `:12101` | the same |
   | `server/workspace.ts:136-149` (`workspaceLocationsPrompt`; the older cite `:138-151` is at `26a102f16`) | `:146-159` (`configuredProjectFolder` `:151`, "These paths do not grant additional access." `:154`, chat links `:155`) | `40a8fdb3ae` adds `ownMemoryFolder` above it. The text does not change |
   | `server/request-auth.ts:606-609` (`CLIENT_BOT_PATCH_FIELDS`) | `:659-662` | `372ee8c9fb`, `15d2d6af85`, `4af3a242ed` |
   | `server/request-auth.ts:662-666` (`memberBotCreateViolation`) | `:726-730` | the same |
   | `server/request-auth.ts:389` (the Library row of `CLIENT_ALLOW`) | `:405` | the same |
   | `server/store.ts:2052-2053` (`newThreadModel` in the switch) | `:2046-2047` | `fc7eb31a5b`, `3e5879251c` |
   | `server/store.ts:297-303` (the failed read) | `:290-294` | item 2 |
   | `server/routes/bot-patch.ts:655-669`, `:670-675` (the place checks) | `:656-670`, `:671-676` | `372ee8c9fb` |
   | `server/routes/bot-patch.ts:248-270` (the image route), `:711-740` (the loosened list), `:741-749` (its guard) | `:249-271`, `:712-741`, `:742-750` | the same |

   `server/routes/tasks.ts` has no diff, so its cites at `551b3a887f`
   hold. `server/prepared-threads.ts` changes, but `PREPARED_TTL_MS` is
   still 15 minutes at `:9`.

### Notes from other groups and worktrees

- Applied: the paired device patch of `372ee8c9fb`
  (`server/routes/bot-patch.ts:132-140`, `pairedDeviceBotPatchViolation`)
  and `memberBotCreateViolation` at `server/request-auth.ts:726` (batch
  26, engines worktree, `lead.md:80`). Checked at `3597bf62b6`. It is
  item 1 and the table of item 3.

Problems of `changelog.md` sections 5 to 7 in this range: "The approval
model changed" gets one more change. The owner's phone can now raise a
bot to Full access (item 1).

## 2. Files read completely

All paths are in the reference project. The files that bot-profile.md read
completely are not listed again. See its section 2.

### 2.1 Creation and Duplicate

| File | Lines |
|---|---|
| `src/lib/bot-presets.ts` | 101 |
| `src/lib/bot-presets.test.ts` | 89 |
| `src/lib/bot-creation-draft.ts` | 157 |
| `src/lib/bot-creation-draft.test.ts` | 67 |
| `src/lib/create-configured-bot.ts` | 118 |
| `src/lib/create-configured-bot.test.ts` | 182 |
| `src/lib/new-bot.ts` | 107 |
| `src/lib/new-bot.test.ts` | 180 |
| `src/lib/random-bot-name.ts` | 15 |
| `src/lib/random-bot-name.test.ts` | 40 |
| `src/components/SidebarBotMenu.tsx` | 484 |
| `src/lib/own-team-bot.ts` | 13 |

Ranges: `src/state/store.tsx` 710-722, 1720-1735, 2480-2560;
`server/routes/bots-create.ts` 90-316; `server/store.ts` 1405-1465;
`server/new-bot-defaults.ts` 130-156; `server/request-auth.ts` 545-612;
`packages/phone-protocol/src/tool-scope.ts` 1-40, 70-80;
`server/bot-folder.ts` 60-80; `docs/verification/bot-settings.md` 135-155;
`scripts/testing/bot-tools-ui.e2e.test.ts` 66-135.

### 2.2 Dialog sections and the save path

All in `src/components/bot-settings/`, except where the path says otherwise.

| File | Lines |
|---|---|
| `VisibilitySection.tsx` | 181 |
| `VisibilitySection.test.ts` | 50 |
| `VoiceSection.tsx` | 60 |
| `VoiceSection.dom.test.ts` | 80 |
| `BotApiCard.tsx` | 228 |
| `BotApiCard.dom.test.ts` | 183 |
| `RoutinesSection.tsx` | 25 |
| `RoutinesSection.test.ts` | 151 |
| `SoulSection.tsx` | 19 |
| `ReplyStyleField.tsx` | 39 |
| `field.ts` | 13 |
| `CheckWorkSetting.tsx` | 46 |
| `CheckWorkSetting.dom.test.ts` | 58 |
| `MemoryModelSetting.tsx` | 68 |
| `MemoryModelSetting.dom.test.ts` | 70 |
| `ManagedTeamsSettings.tsx` | 40 |
| `PackageProvenance.tsx` | 32 |
| `PhoneAppsCard.tsx` | 30 |
| `VpsAliasField.tsx` | 109 |
| `VpsAliasField.dom.test.ts` | 102 |
| `WriteCommandCard.tsx` | 120 |
| `WriteCommandCard.test.ts` | 21 |
| `SlackSection.tsx` | 19 |
| `SlackSection.test.ts` | 32 |
| `useSlackManagement.ts` | 32 |
| `OrgSkillsCard.tsx` | 99 |
| `src/state/bot-patch-queue.ts` | 333 |
| `src/lib/interface-mode.ts` | 78 |
| `src/lib/simple-only.ts` | 2 |

Ranges: `src/state/store.tsx` 750-762, 1526-1555, 1899-1980, 2055-2090,
2195-2215, 2800-2820; `server/routes/bot-patch.ts` 140-185, 750-810;
`server/store.ts` 290-312, 1251, 1305-1314, 1462-1475, 2245-2256;
`server/registry-store.ts` 100-135; `server/atomic.ts` 95-142;
`server/bot-api.ts` 20-35, 70-80, 115-132, 262;
`src/components/bot-settings/ModelSection.tsx` 82-100.

### 2.3 The simple bot panel

All in `src/components/bot-panel/`, except where the path says otherwise.

| File | Lines |
|---|---|
| `PanelHero.tsx` | 163 |
| `AvatarEditorCard.tsx` | 306 |
| `rows.tsx` | 336 |
| `rows.test.ts` | 18 |
| `side-panel.ts` | 80 |
| `side-panel.dom.test.ts` | 102 |
| `panel-link.ts` | 61 |
| `panel-link.test.ts` | 62 |
| `AdvancedSettingsRow.tsx` | 22 |
| `ComputerTab.tsx` | 194 |
| `LibraryTab.tsx` | 100 |
| `LibraryTab.dom.test.ts` | 127 |
| `library-items.ts` | 96 |
| `library-items.test.ts` | 57 |
| `TryAsking.tsx` | 24 |
| `TryAsking.test.ts` | 50 |
| `Keeps.tsx` | 53 |
| `Conversations.tsx` | 250 |
| `HeavyBotRow.tsx` | 46 |
| `use-bot-library.ts` | 20 |
| `src/lib/bot-app-access.ts` | 61 |
| `src/lib/bot-app-access.test.ts` | 85 |
| `server/routes/bot-library.ts` | 30 |
| `shared/bot-library.ts` | 23 |
| `src/lib/computer-panel-view.ts` | 43 |
| `src/lib/place.ts` | 52 |

Ranges: `src/components/avatar-editing.tsx` 20-32, 134-200;
`src/components/PlaceChip.tsx` 19-40; `src/lib/place-view.ts` 99-102,
171-182; `src/components/bot-settings/AccessSection.tsx` 561-591;
`src/components/BotSettingsDialog.tsx` 125-150;
`src/components/bot-panel/pages.tsx` 1-16, 62-77.

### 2.4 Model scope, the picker, `/setup` and files across threads

| File | Lines |
|---|---|
| `src/components/ModelPicker.tsx` | 1,017 (in three ranges: 1-350, 350-700, 700-1017). At `54a74441f` it has 972 lines, partial: 420-480 |
| `src/components/ModelPickerFull.tsx` | 211 |
| `src/components/ModelPickerTrigger.tsx` | 60 |
| `src/components/ModelPicker.interaction.test.ts` | 304 |
| `src/components/ModelPickerBusyMenu.tsx` | 25 (19 at `54a74441f`, read completely) |
| `src/components/local-model-probe.ts` | 26 |
| `src/lib/model-picker-pane.ts` | 44 |
| `shared/thread-model.ts` | 29 |

Ranges: `server/index.ts` 2544-2665, 3225-3405; `server/store.ts` 112,
646-649, 1340-1420, 2035-2100; `server/routes/tasks.ts` 262-300, 380-435;
`src/state/store.tsx` 375-400, 1330-1360, 1882-1907, 2120-2200, 2620-2665;
`src/components/Composer.tsx` 300-420; `src/lib/engine-rail.ts` 7-26;
`server/workspace.ts` 125-160; `src/lib/ai-switch.ts` 170-200;
`packages/phone-protocol/src/approval-mode.ts` 33-39, 88-98;
`src/components/EngineSetup.tsx` 23-34.

**The update to `54a74441f`** (line counts at `54a74441f`):

| File | Lines |
|---|---|
| `src/components/SoulField.tsx` | 185 |
| `src/components/ModelPickerBusyMenu.tsx` | 19 |
| `src/components/bot-panel/AdvancedSettingsRow.tsx` | 22 |
| `src/lib/simple-only.ts` | 2 |
| `src/components/SoulField.large.dom.test.ts` | partial: 1-95 |
| `src/components/ModelPicker.tsx` | 972, partial: 420-480 and the diffs of the range |
| `src/components/bot-settings/MemorySection.tsx` | 752, partial: 110-120, 252-275, 355-365, 490-545 |

Ranges: `src/components/ModelPickerFull.tsx` 100-182;
`src/components/bot-settings/ModelSection.tsx` 25-45;
`src/components/bot-panel/DetailsTab.tsx` 50-80;
`src/components/bot-panel/SettingsPage.tsx` 100-125;
`src/components/BotSettingsDialog.tsx` 50-80, 140-150, 176-200;
`src/state/new-chat.ts` 1-72; `server/routes/tasks.ts` 215-230, 280-292,
410-422; `server/store.ts` 2044-2066; `server/host/own-threads.ts` 60-82;
`server/index.ts` 2618-2658, 2862-2885, 3376-3396;
`src/lib/engine-rail.ts` 1-30; `docs/verification/bot-continuity.md`
28-40. The diffs of the range were read without `enterprise/`.

### 2.5 Read before, in other research files

- [`engines-and-accounts.md`](engines-and-accounts.md): `src/lib/engine-rail.ts`,
  `server/default-model-selection.ts`, `src/lib/interface-mode.ts` and the
  history of the UI mode.
- [`threads.md`](threads.md): the thread record and
  `server/independent-threads-api.test.ts`.
- [`store-and-data-format.md`](store-and-data-format.md): the load of
  `bots.json` and the seed at start.
- [`memory.md`](memory.md), [`skills.md`](skills.md),
  [`connected-apps.md`](connected-apps.md),
  [`usage-and-budgets.md`](usage-and-budgets.md),
  [`tool-selection.md`](tool-selection.md): the large sections of the
  dialog.

### 2.6 Checks of the main session

| Claim | Lines | Result |
|---|---|---|
| The panel has three tabs: Details, Library, Computer | `src/components/bot-panel/page-registry.ts:4-10` | agrees. The verification text says six tabs (written 2026-10-14, `31218a77e`). The three tabs came on 2026-10-27 (`d8ad64820`). No file in `src/components/bot-panel/` has the word "vault" in any case |
| A failed read of `bots.json` gives an empty list, and the file writer has no guard | `server/store.ts:297-303`, `server/atomic.ts:136-141`, `server/registry-store.ts:107-113` | agrees |
| The seed at start makes a bot when the list is empty | `server/store.ts:2247-2253`, `server/tested-ai.ts:316-319` | agrees. Already in store-and-data-format.md and P76 |
| A team User's Duplicate sends `{}`, and the server forces `useDefaults: false` | `src/lib/bot-duplicate.ts:17`, `server/routes/bots-create.ts:135-141` | agrees |
| A member cannot put `settings.toolScope` in a create | `server/request-auth.ts:605-609` | agrees. `toolScope` is in no member field list |
| An absent scope allows every tool | `packages/phone-protocol/src/tool-scope.ts:72-75` | agrees |
| Duplicate has no guard against a double click and no rollback | `src/state/store.tsx:2483-2517` | agrees. `newBot` has the guard at `:2485` |
| The scope starts at "thread". Simple writes the bot default for an owner or an admin | `src/components/ModelPicker.tsx:230`, `:429`, `:469` | agrees at `42f86aefd`. Changed in v0.1.190: both parts are gone. A pick sends `updateBotDefault = !threadId` (`ModelPicker.tsx:453` at `54a74441f`) |
| `switchTaskModel` saves before it changes memory | `server/store.ts:2049-2066` | agrees. At `54a74441f` the lines are `:2046-2064`, and the same write also holds `newThreadModel` (`:2057-2059`) |
| The first "off" of one app writes all other connected apps | `src/lib/bot-app-access.ts:28-32` | agrees |
| The HTTP model switch has no `try` around the save | `server/routes/tasks.ts:408-411` | agrees. Still true at `54a74441f`, at `:416-419` |

## 3. How it works

### 3.1 The save of a field in the dialog or the panel

1. A section calls `patch({...})`. `useBotSettingsDerived` dispatches
   `updateBot` (`src/components/bot-settings/useBotSettingsDerived.ts:70`).
   Some parts dispatch `updateBot` directly
   (`src/components/bot-settings/CheckWorkSetting.tsx:18`).
2. The reducer changes the bot in the local state at once
   (`src/state/store.tsx:1526-1554`).
3. The store keeps the bot as it was before the change and adds the patch to
   the queue of that bot (`src/state/store.tsx:2199-2203`, `:2809-2812`).
   The queue merges the patches of one bot (`src/state/bot-patch-queue.ts:236`).
4. The queue waits 400 ms (`src/state/bot-patch-queue.ts:160`, `:213-219`).
   Changes to `approvalMode`, `modelSelection` and `connectorTools` go at
   once (`:248-255`).
5. `persistBotUpdate` sends `PATCH /api/bots/:id` with the merged body
   (`src/state/store.tsx:1899-1927`). The approval levels Custom, and Full
   when the desktop bridge is there, go through the desktop bridge and not
   HTTP (`:1915-1977`).
6. The route checks each field and calls `store.patchBot` or
   `store.patchBotProfile` (`server/routes/bot-patch.ts:762-768`). It
   answers `{ bot }` (`:805-806`). The queue puts the answer under the edits
   that still wait (`src/state/bot-patch-queue.ts:179-182`).

Error paths and limits:

- A failed save reads the bot again (`readOneBot`), because a lost answer
  can still have committed. The server copy then replaces the local
  change. The error goes to the global error banner, and the section shows
  nothing (`src/state/bot-patch-queue.ts:183-201`;
  `src/state/store.tsx:2070-2077`).
- A newer approval change replaces an aborted one, and the aborted one gives
  no error (`src/state/bot-patch-queue.ts:185-188`).
- The body has no revision, and the route reads none. The last write wins
  for each field. Each 409 of the route is a "busy" refusal, not a conflict
  check:
  - an approval change still runs (`server/routes/bot-patch.ts:178`)
  - a turn runs during a memory or browser change (`:349`, `:427`, `:708`)
  - the VPS is busy during a server move (`:465-505`)
  - the bots of a department are busy (`:655-656`)
  - "a bot is working right now" (`:715-730`). (At `741b0e8684` these two
    are `:730` and `:744`, `:790`, `:796`, `:805`; see "Changes up to
    `741b0e8684`", item 3.)
- When the page closes (`pagehide` or `beforeunload`), the queue sends the
  waiting edits with `keepalive`. It does this only for a body under
  60,000 bytes (`src/state/bot-patch-queue.ts:315-333`). A crash or a
  larger body loses them.
- `memoryEnabled` is not in the type of the queue
  (`src/state/bot-patch-queue.ts:4-53`). It still reaches the server,
  because the queue sends all the keys that it holds.

### 3.2 The sections that save with their own request

These sections do not use the queue. Each one shows a busy state and its own
error line.

1. **Visibility** (`VisibilitySection.tsx`). Three modes: everyone, admins,
   people (`:13`, `:48-52`). "People" takes emails or `@domain` entries. The
   section splits them on spaces, commas or semicolons, makes them lower
   case and removes copies (`:21-25`). An empty list is refused before a
   request (`:96-100`). Save sends `PATCH /api/bots/:id` with
   `{ visibility }` (`:105`). The section shows only in a browser, not in the
   desktop shell. It shows only to an owner or an admin, and only for a bot
   that is not in a named team (`:54-59`). A change of the stored value from elsewhere resets the
   form and loses the unsaved edits (`:76-81`). The section also lists the
   rooms whose audience is different. Each room has a reset button that
   sends `PATCH /api/groups/:id` with `{ resetAudience: true }` (`:83-93`).
2. **VPS server** (`VpsAliasField.tsx`). The person picks the default
   server, a named server, the current alias or "Other SSH alias"
   (`:21-23`, `:72-96`). A pick is a draft until Save (`:49-54`). Save sends
   `PATCH /api/bots/:id` with `{ vpsAlias }`, and an empty value is `null`
   (`:30-44`). The code does not save at once, because the server refuses a
   move while the computer of the bot is still on the old host (`:14-17`).
   The server accepts only a simple SSH alias or `null`
   (`server/routes/bot-patch.ts:449-457`).
3. **Memory model** (`MemoryModelSetting.tsx`). "Auto" or one model of the
   upkeep engine. A saved model that the engine no longer offers stays as
   an extra option (`:22`, `:58-63`). Save sends `PATCH /api/bots/:id` with
   `{ memoryModel }` and reads the upkeep status again (`:28-43`). The
   setting shows nothing in Simple (`:23-26`). Details are in
   [`memory.md`](memory.md).
4. **Bot API** (`BotApiCard.tsx`). It reads `GET /api/bots/:id/bot-api`
   (`:107-115`). The on/off switch, "New key" and "Acts as owner" each send a
   POST and replace the view with the answer (`:117-133`). A new key needs a
   confirm step (`:191-196`). Only the owner can turn on "Acts as owner".
   Each person who can manage the bot can turn it off (`:183`). The answer
   that makes a key holds the key once. The card keeps it only in React
   state and puts it in a `curl` command (`:42-43`, `:122-124`, `:134`). The
   server keeps only a SHA-256 of the key in `bot-api.json`, not in the bot
   record (`server/bot-api.ts:28`, `:76-78`, `:115-129`). A new key clears
   "Acts as owner" (`server/bot-api.ts:126`). The Cloud Starter plan shows
   one line and an Upgrade button, and the card sends no request (`:74-90`).
5. **Write a command** (`WriteCommandCard.tsx`). A slash name (lower case,
   spaces become dashes, 64 characters at most), a description (1,024 at
   most) and the instructions (`:76-103`). A check before the request gives
   one of these problems: `name`, `reserved`, `taken`, `description`,
   `instructions` (`:12-18`). Save sends `POST /api/bots/:id/skill-template`
   (`:39-49`). Details are in [`skills.md`](skills.md).
6. **Organization skills** (`OrgSkillsCard.tsx`). It reads
   `GET /api/org-library/skills?botId=` (`:19-31`). "Add" sends
   `POST /api/org-library/skills` (`:44-59`). A read error hides the card
   with no message (`:28-29`).

The other sections use the queue of 3.1:

- **Voice** (`VoiceSection.tsx`): the voice settings, the Live call voice
  and the notifications switch (`:28`, `:30-39`, `:41-57`). The Live call
  voice is not shown for a draft, or when Live is not set up, or for the
  providers `fish` and `elevenlabs` (`:22-24`).
- **Soul** (`SoulSection.tsx`): the soul field, the reply style and the
  status of a chief-of-staff proposal (`:10-17`). The reply style is
  `default` or `conversational` (`ReplyStyleField.tsx:6-9`). (Changed in
  v0.1.190: in Advanced mode the soul field has an "Open large" button. It
  opens a large editor of the same text, `src/components/SoulField.tsx:109-113`,
  `:140-185` at `54a74441f`. See [`bot-profile.md`](bot-profile.md), the
  section "Changes up to `54a74441f`".)
- **Check before done** (`CheckWorkSetting.tsx`): `checkWork: {}`,
  `{ checker }` or `null` (`:18-19`, `:25`). The checker is "its own thread
  on another AI" or another visible bot (`:15`, `:21-33`).
- **Phone apps** (`PhoneAppsCard.tsx`): Off, Read, or Read and write, for
  each capability of the paired phone (`:17-27`).

Read-only parts: **Slack** shows one link "Manage in Admin" when the server
gives an `https` address (`SlackSection.tsx:5-18`;
`useSlackManagement.ts:6-31`). **Package provenance** shows where an
organization package came from (`PackageProvenance.tsx:10-31`).

The dialog part of the sections of other files:

| Section | What the dialog does | File |
|---|---|---|
| Memory | `patch({ memoryEnabled })` (`BotSettingsDialog.tsx:138`). Upkeep on/off by `updateBot` (`MemorySection.tsx:256`, `:259` at `54a74441f`). A config change by `PATCH /api/config` (`:264-268`, `:267-270` at `54a74441f`). The server refuses a change with 409 while a turn runs (`server/routes/bot-patch.ts:345-351`). (Changed in v0.1.190: the switch "Learn facts into About me" sends `{ memoryLearnAboutMe }` by `updateBot`. It shows under Memory upkeep, only while upkeep is on and only in Advanced mode, `MemorySection.tsx:117`, `:362`, `:535-543` at `54a74441f`. The 409 lines at `bot-patch.ts:345-351` now hold other fields. The new place of that check is not verified.) | [`memory.md`](memory.md) |
| Skills | Direct requests to the skill routes, not the queue (`SkillsSection.tsx:75`, `:109-110`, `:139-148`, `:162`, `:180`, `:199`, `:377`) | [`skills.md`](skills.md) |
| Routines | A list with a switch for each routine. The switch dispatches `updateRoutine` (`RoutinesSection.tsx:14-23`) | [`automations.md`](automations.md) |
| Access | The working folder by its own `PATCH` (`AccessSection.tsx:59`). The other fields by `patch` (`:144` to `:621`). It holds the Bot API card, the phone apps and the VPS server | [`team-structure.md`](team-structure.md), [`connected-apps.md`](connected-apps.md), [`tool-selection.md`](tool-selection.md) |
| Permissions | Managed teams save by `patch({ managedSections, acknowledgePeerScope: true })` (`PermissionsSection.tsx:108`) | [`approval-levels.md`](approval-levels.md) |
| Usage | No save. A button opens the usage page of the app settings (`UsageSection.tsx:26`) | [`usage-and-budgets.md`](usage-and-budgets.md) |

### 3.3 New bot

1. The person presses New bot or Ctrl+N. The store refuses at the bot
   limit. It refuses a second create while one is pending. The comment
   says: "A double click lands before React paints the pending state"
   (`src/state/store.tsx:2483-2496`).
2. A team User: the client sends a POST with only the name, or with `{}`
   (`src/lib/new-bot.ts:59-62`). The server sets `useDefaults: false`, so
   the bot gets an empty template (`server/routes/bots-create.ts:135-141`;
   `server/new-bot-defaults.ts:144`).
3. A paired device: a POST with the section and the name only
   (`src/lib/new-bot.ts:63-66`). The host applies its own defaults.
4. Other cases: `GET /api/bot-defaults` (`src/lib/new-bot.ts:67`).
   - Name: the saved name of the template, else the `suggestedName` of the
     server. The client makes it unique as "Name 2", "Name 3" and so on,
     with no regard to case (`:24-29`, `:68`). On a team the person types
     the name first. Cancel makes no bot (`:87-93`).
   - Model: the saved model, else the workspace default (`:16-22`). With no
     AI set up, the bot has no model (`src/lib/new-bot.test.ts:122-129`).
   - Approval: the saved level. When the template says Auto on this
     computer, the bot starts on Ask, with this notice: "Pixel will ask
     before acting. To let it act on this computer by itself, choose Approve
     for me in its settings." (`src/lib/new-bot.ts:71-72`;
     `src/lib/new-bot.test.ts:165-171`).
   - Folder: the saved `cwd`. The server checks it with `validateBotCwd`
     (`server/routes/bots-create.ts:181`).
5. The client sends `POST /api/bots` and a PATCH. A failed PATCH deletes the
   bot (`src/lib/new-bot.test.ts:154-163`).
6. A bot-limit refusal gives no message (`src/lib/new-bot.ts:98`). Other
   errors say "Couldn't make a new bot: ..." (`:99`).

The popup with a role choice is gone. Commit `a9d725204` (2026-10-27) made
New bot create the bot at once. The test now presses Ctrl+N two times
during a held create, and checks for one request and no dialog
(`scripts/testing/bot-tools-ui.e2e.test.ts:81-111`). A role is now chosen
only as "Starting role" in Templates → Add (`:71-77`). The role on a draft
goes only to analytics (`src/components/NewBotDialog.tsx:137`). The text of
`docs/verification/bot-settings.md:143-149` still describes the old test.
This answers an open point of bot-profile.md.

### 3.4 A configured create (Templates → Add)

`createConfiguredBot` makes a bot from a draft
(`src/lib/create-configured-bot.ts`).

1. A `blob:` avatar is uploaded first. No file gives
   `newBot.avatar.chooseAgain`. A failed store gives
   `newBot.avatar.storeFailed` (`:9-19`).
2. A name is required (`:32`). `POST /api/bots` sends the name, title,
   description, model, section, `useDefaults: false`, visibility,
   `reportsTo`, `settings.toolScope` (only when the profile has the key)
   and the preset id (`:35-41`). It adds `requireAvailableModel: true` only
   when the instance and the model are both set (`:34`).
3. A PATCH sends the rest of the profile and the consent flags. It never
   sends `chiefOfStaff`, `managedSections`, `toolScope` or `modelSelection`
   (`:31`, `:46-48`).
4. For Full or Custom, the client checks that the bot got the level. Then
   it grants the first thread. A mismatch gives `newBot.approvalNotGranted`
   or `newBot.threadApprovalNotGranted` (`:49-60`).
5. Memory files, skills and routines go in parallel, and each kind goes in
   order. Routines start switched off. The client skips the notes and skills
   that the preset brings (`:64-89`).
6. On an error, the client deletes each new routine and then the bot. When
   that cleanup fails, the message says: "Cleanup failed for ...; remove
   them before retrying." (`:90-100`).
7. After success, a Chief of Staff PATCH and the "on" switch of routines
   run. A failure of either one is only a warning (`:101-117`).

The draft (`src/lib/bot-creation-draft.ts`) is a class in memory. It has no
`localStorage` and no file (`:19-32`). A restart or a close of the dialog
loses it. Its `request` method is a fake API, so the sections can edit the
draft. A request that needs a real bot throws "This operation requires a
created bot" (`:112-156`). An avatar must be PNG, JPEG, GIF or WebP, and at
most 10 MiB (`:85-92`). A preset never sets the model, the computer, the
folder, the approval level or the apps (`src/lib/bot-presets.ts:55-70`).

### 3.5 A failed create on the server

The route deletes the new routines and calls `store.deleteBot`
(`server/routes/bots-create.ts:285-288`). `deleteBot` removes:

- the thread records (`server/store.ts:1442-1444`)
- the workspace folder with the skills (`:1446`; `server/skills.ts:104-105`)
- the journal (`:1449`)
- the memory files and the memory journal (`:1451-1452`)
- `skill-state/<id>` (`:1454`) and the bot folder (`:1456`).

Each `rmSync` drops its error (`server/store.ts:1445-1455`). A file that
the code cannot delete stays, and no log names it. This answers an open
point of bot-profile.md.

### 3.6 Duplicate

1. The menu item dispatches `duplicateBot`
   (`src/components/SidebarBotMenu.tsx:347`, `:464-466`). It has no confirm
   step.
2. The store refuses at the bot limit. It has no guard against a double
   click, so two clicks make two copies (`src/state/store.tsx:2497-2499`).
3. `POST /api/bots` with `restrictedCopyRequest(source)`
   (`src/state/store.tsx:2502-2505`):
   - a team User sends `{}` (`src/lib/bot-duplicate.ts:17`)
   - other people send `settings.toolScope` when the source has the key,
     `settings.helperModel: false` when the source may not use the helper
     model, and `visibility` when it is not "everyone" (`:18-25`).
4. `PATCH /api/bots/:id` with `duplicateBotProfile(source)`: the name
   "<name> copy", the title, the description, the soul, the notifications,
   `modelSelection` and the five avatar fields. Not for a team User:
   `computer`, `cloudBackend`, `autoStartVps` and `vpsAlias`
   (`src/lib/bot-duplicate.ts:29-44`).
5. A failed PATCH leaves the new bot. Nothing deletes it
   (`src/state/store.tsx:2506-2516`).

What a copy does not get from its source: a secret, a token, the approval
level, `alwaysAllow`, an app connection, an MCP server. An admin's copy
gets these from the New-bot template, because its POST has no
`useDefaults: false` (bot-profile.md 3.11).

A team User's copy is less restricted than its source. The server forces
`useDefaults: false` (`server/routes/bots-create.ts:140`). The client sends
no `toolScope`, and a member cannot send one
(`server/request-auth.ts:605-609`; `:606-609` at `741b0e8684`). An absent scope allows every tool
(`packages/phone-protocol/src/tool-scope.ts:72-75`). This answers an open
point of bot-profile.md. P445 of [`tool-selection.md`](../../plan/tool-selection.md)
already names this risk.

Who sees Duplicate:

- A paired device never sees it (`src/components/SidebarBotMenu.tsx:342`,
  `:426-438`).
- A team member sees it only with edit access to a bot that is not a
  default bot (`src/lib/own-team-bot.ts:12`;
  `src/components/SidebarBotMenu.tsx:173`).
- In Simple the item is in the "More" flyout (`:347`). In Advanced it is a
  top-level item (`:464`).

The copy keeps `modelSelection` with no `requireAvailableModel`
(`src/lib/bot-duplicate.ts:36`). So a copy of a bot on a signed-out engine
keeps that engine. What the PATCH checks for a model was not read.

### 3.7 The scope of a model change

(Changed in v0.1.190: items 1 to 4 are gone. The picker has no `scope`
state and no scope buttons. A pick sends `updateBotDefault = !threadId`
for each person and in both modes (`src/components/ModelPicker.tsx:453` at
`54a74441f`). Items 5 to 7 stay true, with new lines. The section "Changes
up to `54a74441f`", items 1 and 2, gives the new rule.)

1. The picker keeps `scope` in component state. It starts at "thread" on
   each mount (`src/components/ModelPicker.tsx:230`). (Changed in
   v0.1.190: gone.)
2. The scope buttons show only in the full pane, for a thread, to an owner
   or an admin (`:682-697`). The labels are "Only this thread" and
   "Thread + bot default" (`src/locales/en.json:3651-3655`). (Changed in
   v0.1.190: gone, with their strings in each locale.)
3. A pick sends `updateBotDefault` by this rule (`:469`):
   - with no thread (the Model section of the dialog): always the bot
     default
   - in the Simple list, for an owner or an admin: always the bot default
   - in the full pane: the value of the scope buttons.

   (Changed in v0.1.190: only the first rule stays. A pick in a thread
   changes only that thread, `ModelPicker.tsx:453` at `54a74441f`.)
4. The full pane opened from the Simple list sets the scope to "bot" for an
   owner or an admin (`:427-432`). In Advanced the full pane starts at
   "thread". (Changed in v0.1.190: gone.)
5. A guest changes only the thread. The picker treats each person as a
   guest until the owner check loads (`:233-234`). The server also refuses
   `updateBotDefault` from a person who is not an owner or an admin
   (`server/routes/tasks.ts:280-282`, `:288-290` at `54a74441f`).
6. Before the dispatch, the picker checks each target (the thread, and the
   bot when the scope is the bot). At `54a74441f` the bot is a target only
   for a pick with no thread (`ModelPicker.tsx:454-461`). It asks for Ask when the new driver
   cannot keep the current level, or when the level is Custom and the driver
   changes (`src/components/ModelPicker.tsx:470-473`;
   `packages/phone-protocol/src/approval-mode.ts:33-39`). Then a confirm
   dialog opens: "Switch model with Ask permissions?" with the button
   "Switch with Ask" (`:474-477`, `:995-1014`; `src/locales/en.json:3426-3429`).
7. The confirm checks again. When the bot is busy now, or the bot or the
   thread changed, it drops the switch (`:1005-1007`). Else it sends
   `resetApprovalToAsk: true` (`:1008-1010`). A switch that needs no Ask
   keeps the level.

The server (`server/index.ts:2615-2645`, `:2618-2648` at `54a74441f`)
refuses the cases below. (Changed in v0.1.190: the refusals are the same.
But the bot scope now comes only from a pick with no thread, or from the
desktop channel. So the 409 for the bot scope during a group turn no
longer blocks a pick in a thread.)

- with 409, while an approval grant is pending (`:2617`)
- with 409 `botBusy`, a new engine or model while the thread is busy. A
  change of effort only is allowed while busy (`:2577-2580`)
- with 409, the bot scope while the bot has an active group turn, even when
  this thread is idle (`:2622-2628`)
- with 403, a request that leaves Custom without the trusted desktop
  channel (`:2629-2633`)
- with 400, a switch that needs Ask without `resetApprovalToAsk`
  (`:2634-2638`)
- with 409, a reset to Ask while the thread or a group turn of the bot runs
  (`:2640-2643`).

The store (`server/store.ts:2049-2066`, `:2046-2064` at `54a74441f`).
(Changed in v0.1.190: item 1 is now "a pick in a thread" and item 2 is "a
pick with no thread". A pick in a thread by an owner or an admin also sets
`newThreadModel` in the same write, `:2057-2059` at `54a74441f`.)

1. "Only this thread": the thread keeps its own model. When the model is
   the same as the bot model, the thread keeps no model and follows the bot
   (`:2056`).
2. "Thread + bot default": the thread follows the bot, and the bot gets the
   new default. `withDefaultModel` writes the current approval level of each
   thread onto its row. A thread that follows the bot and needs Ask gets
   Ask. A thread with its own model does not change (`:1396-1404`,
   `:2059-2061`).
3. The store calls `saveBots` first and changes memory after it
   (`:2062-2065`). So a failed disk write leaves the thread and the bot
   default as they were. The desktop channel answers "The model switch could
   not be saved. No settings were changed." (`server/index.ts:3383-3391`,
   `:3388-3396` at `54a74441f`).
   The HTTP route has no `try` here (`server/routes/tasks.ts:408-411`,
   `:416-419` at `54a74441f`). The
   state is safe, but the error goes to the generic handler.

The client changes only the task in its local state, not the bot default
(`src/state/store.tsx:1343-1348`). A failed save shows the error and reads
the bot again until a read succeeds (`:2161-2173`). A send waits for the
pending model writes, and refuses with `approvalMode.settingsNotSaved` when
the saved model differs (`:2120-2138`).

After a change of the bot default, the picker shows a notice when some
threads keep their own model (`src/components/ModelPicker.tsx:985-994`;
`shared/thread-model.ts:17-22`). The row "Use <bot>'s model" moves a thread
back to the bot model (`src/components/ModelPicker.tsx:449-462`). (Changed
in v0.1.190: the notice is gone from the picker. It stays only as
`ThreadModelsLine` in the Model section,
`src/components/bot-settings/ModelSection.tsx:36` at `54a74441f`. The row
"Use <bot>'s model" stays, at `ModelPicker.tsx:431-447`.)

(Changed in v0.1.194: three server paths move threads back to the bot
model with no confirm step. A moved thread that needs Ask now takes the
bot level on the bot engine, when that engine has it
(`server/store.ts:2069` at `26a102f16`). The section "Changes up to
`26a102f16`", item 1, gives the paths and a case where the level goes up.)

### 3.8 The model picker for a signed-out or an absent engine

1. "Signed out" is `state === "available"` with `authenticated === false`.
   "CLI absent" is `state !== "available"`
   (`src/components/EngineSetup.tsx:23-34`).
2. In the main pane, either state blocks the engine
   (`src/components/ModelPicker.tsx:510-514`). The pane shows the setup card
   (for Claude, "Sign in to Claude") and a count, for example "2 models will
   appear after setup." It hides the model rows, the search and "Show all"
   (`:770-860`). The rail button has a warning dot. The status chip says
   "Sign-in required" or "Setup required"
   (`src/components/ModelPickerFull.tsx:14-18`, `:140-164`).
3. "Use a local model" stays below the card when the engine offers local
   models (`src/components/local-model-probe.ts:23-26`). An engine offers
   them when one or more local models are known. A `claudeAgent` driver
   with its CLI present and no policy also offers them. A CLI that is absent
   disables it (`src/components/ModelPicker.tsx:515`, `:883`).
4. A click opens the local pane and probes the local servers. The probe
   refreshes the models of the engine. It ends after 5,000 ms at most, and
   it never throws (`src/components/local-model-probe.ts:5-21`). The pane
   says "Looking for local models…" with `role="status"`. With no result it
   says "No local models found" and names oMLX, Ollama, Unsloth, LM Studio
   and EXO (`src/components/ModelPicker.tsx:517-523`, `:840-850`).
5. Sign-in does not block the local pane (`:510-513`). So a signed-out
   engine can still run a local model
   (`src/components/ModelPicker.interaction.test.ts:270-282`).
6. An engine with an absent CLI stays on the rail only when it is the
   instance of the current selection (`src/lib/engine-rail.ts:7-11`, `:12-17`
   at `54a74441f`, which also keeps a signed-in GLM instance with no models). Then
   it shows its install card and no local entry
   (`src/components/ModelPicker.interaction.test.ts:181-189`). Otherwise it
   is not on the rail, and the picker points to the settings
   (`:191-197`). The rule looks only at the current selection, not at
   other bots.
7. A ChatGPT plan with an empty catalog stays on the cloud rail and asks
   for sign-in. It never offers local models
   (`src/components/ModelPicker.tsx:312-314`;
   `src/components/ModelPicker.interaction.test.ts:128-140`).
8. On a paired device the sign-in goes to the host: "Set up Claude there"
   (`src/components/ModelPicker.interaction.test.ts:168-179`).
9. The trigger shows an attention line ("Sign-in required", "Setup
   required") only in Simple (`src/components/ModelPicker.tsx:569-580`).
10. While the bot is busy, the menu shows only the effort row and the text
    "Stop this thread's turn before changing its model"
    (`src/components/ModelPickerBusyMenu.tsx:5-24`). (Changed in v0.1.190:
    the menu has no scope line. The file has 19 lines, and the text is at
    `:16`.)

The rules of `engine-rail.ts` and of a signed-out account are in
[`engines-and-accounts.md`](engines-and-accounts.md).

### 3.9 `/setup`

1. The composer offers "/setup" with the hint "Have this bot interview you
   and set itself up" (`src/locales/en.json:3102`). It offers it only at the
   start of a message, not in a room, and only when the engine supports the
   agents bridge (`src/components/Composer.tsx:324`, `:339-344`).
2. The Overview section of the dialog has a "Set up" button. It shows when
   the engine has the `agentsMcp` capability and the bot is not busy. It
   closes the dialog and sends "/setup" to `bot.threadId`, which is the
   current thread of the bot, not the thread on the screen
   (`src/components/BotSettingsDialog.tsx:117-120`).
3. The gate is a capability flag, not a driver name
   (`src/components/bot-settings/useBotSettingsDerived.ts:75`).

What the command does is in bot-profile.md 3.8 (`server/setup-mode.ts`).

### 3.10 Files across threads

When the engine works in a folder, the system prompt gets a section "File
locations" (`server/index.ts:8236`, `:10020`). Its text comes from
`workspaceLocationsPrompt` (`server/workspace.ts:138-151`; `:136-149` at `68e42e6e61`
and at `741b0e8684`, see "Changes up to `741b0e8684`", item 3). The JSON keys:

| Key | Value |
|---|---|
| `currentWorkingFolder` | The folder of the thread, or "Provider default; inspect the working directory before using relative paths" |
| `sharedBotFolder` | `workspaceDir(botId)` |
| `otherThreadFiles` | `<TASK_WORKSPACES_DIR>/<botId>` |
| `configuredProjectFolder` | The `cwd` of the bot, only when it has one |

The text says: "These paths do not grant additional access." and "Do not
move old files, edit another active thread's work, or read another bot's
private folders without authorization." (`:146`). Chat links and inline
images open only files in `currentWorkingFolder` and `sharedBotFolder`
(`:147`). When the agents bridge is on, the bot is also told to attach a
file with `attach_file` (`:148-150`). The text is built from stored data,
not from model output. The limits are only text. This research found no
code that enforces them.

### 3.11 The simple bot panel

1. The panel has three tabs: Details, Library and Computer
   (`src/components/bot-panel/page-registry.ts:4-10`). Memory, Skills,
   Routines, Apps, Folder, Where and the others are pages that open from a
   row (bot-profile.md 5).
2. The hero (`PanelHero.tsx`):
   - The avatar button "Edit avatar" opens the look editor (`:78-105`).
   - The name opens an inline input on a click. The code saves a name that
     is not empty and is different. An empty name is dropped with no
     message (`:66-69`).
   - The job line shows only when the bot already has a title. So the hero
     cannot add a first title (`:150-160`). An empty job is saved and
     clears the title (`:70-73`).
   - Enter commits, Escape cancels, and a blur commits. IME keys are
     ignored (`:16-57`).
3. The look editor (`AvatarEditorCard.tsx`) has three tabs: Bot, Generate,
   Upload (`:25-29`). Each change goes through the queue of 3.1
   (`src/components/bot-panel/PanelShell.tsx:131`).
   - Bot: a body grid saves `{ mascotBody }`, and a color swatch saves
     `{ color }` and clears `mascotBodyColor` (`:81-97`, `:162-177`). A pick
     of a mascot also sets `avatarCrop: "mascot"` when an image shows
     (`:71`).
   - "Give this body to the other bots" writes `mascotBody` to each other
     bot that the person may rename. It has no confirm and no undo
     (`:75-76`, `:148-160`). (After v0.1.198 the settings tool of a bot
     can also change the look of many bots, with Undo, (see "Changes up to `741b0e8684`"", item 1.)
   - Reset writes `color: "green"`, `mascotBody: "cursor"` and clears the
     other look fields. It keeps `avatarUrl` (`:131-139`;
     `src/components/avatar-editing.tsx:24`).
   - Generate sends the waiting patches first, then
     `POST /api/bots/:id/avatar/generate` (`src/components/avatar-editing.tsx:180-200`).
   - Upload takes PNG, JPEG, GIF or WebP up to 10 MB (`:249-275`).
4. Details holds the rows of bot-profile.md 5, plus these:
   - "Keeps" (`Keeps.tsx:27-51`): "What it remembers", "Skills", "Working
     folder" and "Routines", each with a value. A failed memory read shows
     "Nothing yet", the same as an empty memory (`:25`).
   - "Conversations" (`Conversations.tsx`): three rows, the open thread and
     the main thread (`:16`, `:101-105`). Search matches the title first,
     then the last line (`:111-115`). "New conversation" is hidden for view
     access (`:130-133`). Previews come from
     `GET /api/threads/:id/messages?limit=8`, with a cache of 200 entries in
     memory (`:18-50`).
   - "Try asking" shows only in Simple and only for the default helper
     bot. A tap sends the example text at once (`TryAsking.tsx:11-21`).
   - "This bot loads a lot every turn." with "Tidy memory" shows when the
     system prompt is heavy (`HeavyBotRow.tsx:15-44`).
   - "More in Advanced mode" switches the whole app to Advanced and opens
     the permissions section (`AdvancedSettingsRow.tsx:12-19`).
5. Library (`LibraryTab.tsx`) is read only. It lists pages, apps and files
   of the conversations of the bot, 20 for each group with "Show all"
   (`:16-41`). It reads `GET /api/bots/:id/library` (`use-bot-library.ts:9-18`).
   The server limit is 200 for each group (`shared/bot-library.ts:3-23`).
   The route searches only the conversations that the caller may read
   (`server/routes/bot-library.ts:18-28`). (Changed in v0.1.193: the route
   is at `:24-38`, and the tab also lists the files in the conversation
   folders. See "Changes up to `eb9059671`", item 1.)
6. Computer (`ComputerTab.tsx`) shows the last screen of the bot and two
   rows: "Where <name> works" and "Signed-in sites" (`:143-190`).
7. "Where <name> works" (`ComputerTab.tsx:85-130`) is a radio group:
   - "Let it choose" saves `computer: null`
   - "This Mac" or "This PC" saves `computer: "local"`
   - "Browser" saves `computer: "browser", browser: true`
   - "Cloud desktop" saves `computer: "cloud"`
   - "Private desktop" saves `computer: "vm"` (`:96`).
   - "Local" while the approval level is Auto opens "Allow Auto mode on this
     computer?". OK saves `acknowledgeLocalAuto: true` with the place
     (`:92-95`, `:118-127`).
   - A place that the policy or a block makes unusable is disabled, with its
     reason as a hint (`:65-68`; `src/components/PlaceChip.tsx:32-35`). A
     saved place that becomes unusable stays saved and checked. The code
     never changes it (`:72-76`, `:91`). (After v0.1.198 the server can
     clear This computer in a save of the model or the level (see "Changes up to `741b0e8684`"", item 2.) "Off" shows only when it is the
     saved value, and it is disabled.
8. The Apps page switch (`src/components/bot-panel/pages.tsx:64-67`) calls
   `appSwitchPatch` (`src/lib/bot-app-access.ts:46-61`):
   - On a bot with no `connectorScopes` (all apps), the first "off" writes
     every other connected app with `"write"` (`:28-32`). From then on the
     bot has a fixed list. An app that the person connects later is not
     given to this bot.
   - On a bot with a list, "off" deletes that app. The last "off" leaves
     `{ apps: {} }`, not "all" (`:38-41`).
   - "On" while `composio === false` turns `composio` on. When an old list
     exists, the code brings back the whole old list plus the new app
     (`:53-55`). The doc comment at `:45` says "only that app". No test
     covers this case.
9. `openBotSettings` moves the panel to a section, a page and an anchor. It
   keeps the link in memory only (`panel-link.ts:19-35`). In Simple the page
   `mcp` becomes `apps` (`:52`).
10. The panel is 320 px wide in Simple and `min(420px, 42vw)` in Advanced
    (`side-panel.ts:10-17`). A close slides out an inert copy over 240 ms,
    except with reduced motion (`:19-72`).

### 3.12 The UI mode

The mode is the key `omb-advanced-mode` in `localStorage`. With no stored
value, a browser that has a prior run starts in Advanced
(`src/lib/interface-mode.ts:7`, `:20-32`). When storage throws, the choice
stays only in memory and a restart loses it (`:9`, `:65-72`). The build
constant `SIMPLE_ONLY = false` keeps the switch
(`src/lib/simple-only.ts:1-2`).

The mode changes what the person sees and what a click does:

- The dialog hides Overview, Prompt and History in Simple
  (`src/components/BotSettingsDialog.tsx:54-72`).
- The memory model setting shows nothing in Simple
  (`src/components/bot-settings/MemoryModelSetting.tsx:23-26`).
- The bot menu has two full branches
  (`src/components/SidebarBotMenu.tsx:58`, `:308-403`, `:405-484`).
- A model pick of an owner or an admin writes the bot default in Simple,
  but starts on "Only this thread" in Advanced
  (`src/components/ModelPicker.tsx:230`, `:429`, `:469`). The verification
  text says that the header "starts at Only this thread"
  (`docs/verification/bot-continuity.md:32`). That is true only in
  Advanced. (Changed in v0.1.190: a pick is the same in both modes, and
  the verification text now agrees with the code,
  `bot-continuity.md:32-33` at `54a74441f`.)
- (New in v0.1.190.) These controls show only in Advanced mode: the switch
  "Learn facts into About me" (`MemorySection.tsx:117`, `:362`), the
  "Open large" button of the soul field (`SoulField.tsx:109`, `:140`) and
  the GLM setup in the picker (`ModelPicker.tsx:508`). All lines are at
  `54a74441f`. A value set in Advanced stays in force in Simple, where its
  control is hidden.

## 4. The data

The bot record fields that this feature writes (all through
`PATCH /api/bots/:id`, except where the table says otherwise):

| Field | Values | Written by |
|---|---|---|
| `name`, `title`, `description`, `soul` | Text with the limits of `BOT_PROFILE_LIMITS` | Hero, identity, soul |
| `color`, `mascotBody`, `mascotExpression`, `mascotBodyColor`, `mascotFaceColor`, `mascotMaterial` | Look values, or `null` | Look editor. After v0.1.198 also the settings tool of a bot (see "Changes up to `741b0e8684`"", item 1) |
| `avatarUrl`, `avatarCrop`, `avatarZoom`, `avatarFocusX`, `avatarFocusY` | Attachment address, `mascot`/`circle`/`rounded`/`square`, numbers | Look editor |
| `replyStyle` | `default`, `conversational` | Soul |
| `newThreadModel` (new in v0.1.190) | A model selection, or absent | Not by the PATCH. A pick in a thread by an owner or an admin, in the same write as the thread (`server/store.ts:2057-2059` at `54a74441f`). A change of the bot model clears it |
| `memoryLearnAboutMe` (new in v0.1.190) | Boolean. On unless `false` | Memory, Advanced mode only (`MemorySection.tsx:362` at `54a74441f`) |
| `notifications`, `liveVoice` | Boolean, voice id | Voice |
| `visibility` | `everyone`, `admins`, or a list of people | Visibility |
| `checkWork` | `{}`, `{ checker }` or `null` | Model |
| `memoryModel` | `{ instanceId, model }` or `null` | Memory |
| `computer` | `null` (auto), `local`, `browser`, `cloud`, `vm`, `off` | Where page. After v0.1.198 a save of the model or the level can clear `local` (see "Changes up to `741b0e8684`"", item 2) |
| `acknowledgeLocalAuto` | `true`, a consent flag | Where page |
| `vpsAlias`, `cloudBackend`, `autoStartVps` | SSH alias or `null`, `box`/`vps`, boolean | Access, Where page |
| `phoneApps` | Off, Read, or Read and write, for each capability | Phone apps |
| `composio`, `connectorScopes`, `connectorTools` | See 3.11, item 8 | Apps page |
| `modelSelection` | `{ instanceId, model, effort?, variant? }` | Model picker |

A thread row has its own `modelSelection` only when it does not follow the
bot. `ASK_NOW` is `{ approvalMode: "ask", autoApprove: false,
alwaysAllow: [] }` (`server/store.ts:112`).

Other stores:

- `bot-api.json` in the data folder keeps the SHA-256 of each Bot API key
  and the "acts as owner" flag. It refuses writes with 503 after a failed
  read (`server/bot-api.ts:28`, `:76-78`, `:262`).
- The New-bot template is server config (`cfg.newBotDefaults`,
  `server/routes/bots-create.ts:146`).
- Each browser keeps the UI mode in `localStorage` (`omb-advanced-mode`).
  It also keeps the view of the computer panel
  (`omb-computer-panel-view:<botId>`, `src/lib/computer-panel-view.ts:16-43`).
- These are in memory only: the patch queue, the scope of the picker, the
  draft, the panel link, the preview cache and the library answer.
  (Changed in v0.1.190: the scope of the picker is gone.)

The wire type of the library is `BotLibrary { pages, apps, files }`, with at
most 200 items in each group (`shared/bot-library.ts:3-23`). (Changed in v0.1.193: the type also has the optional group
`folderFiles`, `shared/bot-library.ts:3-10`, `:24`.)

## 5. The UI

The layout of the dialog and of the panel is in bot-profile.md 5. This
section adds the visible text and the states that this research read.

- **Busy states.** Sections that save with their own request disable their
  controls and show "saving" or a spinner
  (`VisibilitySection.tsx:125`, `:168-172`; `VpsAliasField.tsx:77`,
  `:99`; `OrgSkillsCard.tsx:85`, `:90`).
- **Errors.** Their errors show in `role="alert"`
  (`VisibilitySection.tsx:178`; `MemoryModelSetting.tsx:50`;
  `WriteCommandCard.tsx:116`; `OrgSkillsCard.tsx:96`;
  `AvatarEditorCard.tsx:302`). A section that uses the queue shows no error.
  The global banner shows it.
- **Bot API.** A status word for each call code: 200 replied, 202
  accepted, 401 wrong key, 403 off, 409 busy, 413 too large, 429 too fast,
  400 and 415 unreadable (`BotApiCard.tsx:53-66`). The key shows one time in
  the `curl` command. After a remount the command shows `YOUR_KEY`
  (`BotApiCard.dom.test.ts:109-124`). "Copy" puts the key on the clipboard
  (`BotApiCard.tsx:135-139`).
- **Accessible names.** Each row button of the panel names its target, for
  example "Edit: Instructions". The verification text also names "Open:
  Vault", but this research found no Vault page in the panel.
  The look editor is `role="dialog"` with the name "Edit avatar"
  (`AvatarEditorCard.tsx:107-113`). The Where page is a `role="radiogroup"`
  (`ComputerTab.tsx:101-115`). The scope buttons are a group with the name
  "Apply model changes to" (`src/locales/en.json:3651`). (Changed in
  v0.1.190: the group is gone.) The large soul editor is
  `role="dialog"` with `aria-modal="true"`, named by its title. Its text
  box is described by the byte count (`SoulField.tsx:143-146`, `:171-173`
  at `54a74441f`).
- **Model picker.** Simple is 324 px wide and Advanced is 420 px
  (`src/components/ModelPicker.tsx:198-200`). Escape goes back in steps:
  the query, the local pane, the Simple list, then close (`:555-566`). The
  rail has three groups: Cloud, API keys and Local
  (`src/components/ModelPickerFull.tsx:104-127`).
- **Sidebar menu.** Simple puts Duplicate under "More". Advanced shows it
  after "Edit profile" (`src/components/SidebarBotMenu.tsx:347`, `:464`).

## 6. The tests

| Test | What it proves |
|---|---|
| `src/lib/new-bot.test.ts` | Server name and model, unique names, no AI, a bare POST for a team User, rollback on a failed PATCH, Auto on this computer starts on Ask (`:75-171`) |
| `src/lib/create-configured-bot.test.ts` | Visibility and `toolScope` only in the POST, the model check, the approval grant, Custom refused without the desktop, rollback of routines then the bot (`:33-180`) |
| `src/lib/bot-creation-draft.test.ts` | Edits stay local, drafts are independent, a cross-bot request throws (`:6-66`) |
| `src/lib/bot-presets.test.ts` | Groups, the patch never sets the model, approval, computer or apps, preset notes and skills are skipped (`:23-88`) |
| `src/lib/random-bot-name.test.ts` | Each list has 1,000 or more names within the name limit (`:10-13`) |
| `VisibilitySection.test.ts` | Modes, case and copies, empty list refused, mixed rooms (`:13-49`) |
| `BotApiCard.dom.test.ts` | Starter sends no read, the key shows one time, a new key needs a confirm, a viewer gets no controls (`:55-177`) |
| `VpsAliasField.dom.test.ts` | No request until Save, `null` for the default (`:51-101`) |
| `MemoryModelSetting.dom.test.ts` | The PATCH body, and nothing in Simple (`:54-70`) |
| `CheckWorkSetting.dom.test.ts` | On, off and the checker list (`:35-57`) |
| `src/lib/bot-app-access.test.ts` | The app scope rules. No test for "on" from `composio: false` with an old list (`:6-84`) |
| `LibraryTab.dom.test.ts`, `library-items.test.ts` | Merge, copies, deleted threads, local wins, a server 500 gives local items (`LibraryTab.dom.test.ts:80-127`) |
| `side-panel.dom.test.ts`, `panel-link.test.ts` | The close copy, the widths, the link targets (`side-panel.dom.test.ts:37-101`) |
| `src/components/ModelPicker.interaction.test.ts` | Signed-out and absent engines, the paired device, the local probe and its 5 s limit (`:128-303`). It runs in Advanced only (`:45-46`) |

The verification texts have drift:

- `docs/verification/bot-settings.md:143-149` describes the removed role
  popup.
- `docs/verification/bot-settings.md` "The Simple panel" lists six tabs.
  The code has three.
- `docs/verification/bot-continuity.md:32` gives the default scope of
  Advanced only. (Changed in v0.1.190: the text now agrees with the code,
  `bot-continuity.md:32-33` at `54a74441f`.)

## 7. Ours compared

Our crates are stubs. The rows give the plan step that will hold each part.

| Part | The reference | Ours |
|---|---|---|
| Settings panel | `src/components/BotSettingsDialog.tsx`, `src/components/bot-panel/` | Step 1 mock settings panel in `bot-desktop`. Layout by D16. P513 proposes no UI mode switch |
| Save of a bot field | `src/state/bot-patch-queue.ts`, `server/routes/bot-patch.ts` | Step 6 (settings and the data folder, `bot-core`). Each state change writes the row and its event in one transaction (`AGENTS.md`) |
| `bots.json` after a failed read | `server/store.ts:297-303`, `:2250-2252` | P76 of [`store-and-data-format.md`](../../plan/store-and-data-format.md), steps 6 and 8 |
| New bot and the template | `src/lib/new-bot.ts`, `server/routes/bots-create.ts` | P406 and P420 of [`bot-profile.md`](../../plan/bot-profile.md), a new step after 16 |
| Duplicate | `src/state/store.tsx:2497-2517`, `src/lib/bot-duplicate.ts` | P411 of `bot-profile.md`. The member copy: P445 of `tool-selection.md` |
| Model scope | `src/components/ModelPicker.tsx`, `server/store.ts:2049-2066`, `server/index.ts:2615-2645` (at `54a74441f`: `ModelPicker.tsx:453`, `store.ts:2046-2064`, `index.ts:2618-2648`, and the new field `newThreadModel`) | Step 11 (threads, `bot-core` and `bot-desktop`). P680 and P681 of [`bot-settings-ui.md`](../../plan/bot-settings-ui.md) |
| Reset to Ask on a switch | `packages/phone-protocol/src/approval-mode.ts:33-39` | Step 10 (approvals) |
| A thread back on the bot model (new in v0.1.194) | `server/store.ts:2061-2080`, `packages/phone-protocol/src/approval-mode.ts:119-126` (at `26a102f16`) | Step 11 with step 10. P1575 of [`bot-settings-ui.md`](../../plan/bot-settings-ui.md) |
| The store of bots (at `26a102f16`) | `bots.json` through `JsonRegistry` (`server/store.ts:269`). The SQLite store of `947bc286c6` was dropped on the same day | Our store is SQLite from the start (`store-and-data-format.md`). One transaction for each change (`AGENTS.md`) |
| Signed-out engine in the picker | `src/components/ModelPicker.tsx:510-895`, `src/lib/engine-rail.ts` | P499 to P502 of [`engines-and-accounts.md`](../../plan/engines-and-accounts.md). The `SignedOut` refusal of `bot-engine` (P500) |
| App scope switch | `src/lib/bot-app-access.ts` | P258 and P259 of [`connected-apps.md`](../../plan/connected-apps.md), step 16 |
| `/setup` | `src/components/Composer.tsx:324-344`, `server/setup-mode.ts` | P418 of `bot-profile.md`, after steps 15 and 16 |
| File locations text | `server/workspace.ts:138-151` (`:136-149` at `741b0e8684`) | Step 11. Text from stored data (`AGENTS.md`) |

## 8. Where we can be better

1. **One scope rule for the model change, the same in each view.** In the
   reference the same click of an owner changes the bot default in Simple
   and only the thread in Advanced (`src/components/ModelPicker.tsx:230`,
   `:429`, `:469`). Its own verification text gives only one default
   (`docs/verification/bot-continuity.md:32`). The reason: a person who
   moves between views cannot know what a click does. (Changed in
   v0.1.190: the reference fixed this. A pick in a thread changes only that
   thread in both views, `ModelPicker.tsx:453` at `54a74441f`.)
2. **Follow the reference for the save order of a model switch.** The
   thread, the bot default and the reset to Ask go in one write, before
   memory changes (`server/store.ts:2049-2066`). The reason: this is our
   rule of one transaction. The reference is already right here.
3. **A save of a field carries the revision that the person saw.** The
   reference has no conflict check, and the last write wins
   (`server/routes/bot-patch.ts`, no revision). Two views, two windows or a
   bot proposal can write over an edit. The reason: P412 does this only for
   Undo.
4. **No 400 ms wait in memory for a save.** In the reference a crash loses
   the edits of the last 400 ms, and a page close loses a body of 60,000
   bytes or more (`src/state/bot-patch-queue.ts:160`, `:315-333`). The
   screen also shows a bot field before the save
   (`src/state/store.tsx:1526-1554`). The reference fixed the same problem
   for threads ("Thread changes are saved before they're shown", v0.1.115)
   and for rooms (v0.1.120), but not for bot fields. The reason: a desktop
   app with a local core can save first and show after.
5. **An app switch keeps the meaning of "all apps".** The first "off" in
   the reference writes the apps that are connected now, so an app connected
   later is not given to the bot (`src/lib/bot-app-access.ts:28-32`). An app
   list that is still loading can drop apps. The reason: the switch changes
   the access of the bot in a way the person did not ask for.
6. **Duplicate refuses a second click.** New bot has the guard
   (`src/state/store.tsx:2485`). Duplicate has none (`:2497-2499`). The
   reason: two copies of a bot with the same name and model confuse the
   person.
7. **The engine warning shows in each view.** The reference shows "Sign-in
   required" on the trigger only in Simple
   (`src/components/ModelPicker.tsx:569-580`). The reason: a person in
   Advanced sees no warning until a turn fails.
8. **Keep the Bot API key out of the page after one view.** The reference
   keeps the key in the page and on the clipboard while the view is open
   (`src/components/bot-settings/BotApiCard.tsx:134-139`, `:163`). The
   reason: a judgment call. No release problem names it.

9. **A thread that goes back to the bot model never gets a higher level
   with no click.** Since v0.1.194 the reference gives such a thread the
   bot level on the bot engine (`server/store.ts:2069` at `26a102f16`).
   Three paths do this with no confirm step. A thread with its own
   "Auto-accept edits" can go to Full this way. The reason: a person who
   chose a lower level for one thread expects it to stay. This is read
   from the code, and it was not run.

### The problems of `changelog.md` section 5 that the reference has here

| Problem | Here | Lines |
|---|---|---|
| A feature added, then removed or reversed | Yes. The UI mode: Simple by default (v0.1.94), Simple only (v0.1.151), Advanced back (v0.1.152), "Simple mode stays Simple." (v0.1.182). Both paths stay in the menu, the dialog and the picker, and the default scope of a model change depends on the mode. The role popup of New bot was removed on 2026-10-27. (Changed in v0.1.190: the scope buttons got layout fixes on 2026-11-25 and 2026-11-30, then left on 2026-12-01. A pick no longer depends on the mode. New Advanced-only controls came: the About me switch, the large soul editor and the GLM setup) | `src/lib/simple-only.ts:1-2`; `src/components/SidebarBotMenu.tsx:58`; `src/components/ModelPicker.tsx:230`, `:429`, `:469` (at `42f86aefd`; at `54a74441f` `:453`, `:508`); commits `a9d725204`, `23469da11`, `6e7c59a5e`, `23c39f0ed`, `26032f807` |
| A file written over after a failed read | Yes. A failed read of `bots.json` gives no bots, and the seed at start writes over the file. A create has no guard either. A dialog save of an existing bot gets 404 and writes nothing. `bot-api.json` has a guard. P76 already answers this | `server/store.ts:297-303`, `:1251`, `:1312`, `:2250-2252`; `server/bot-api.ts:262` |
| State lost at a restart | Partly. A bot field shows before it is saved. The reference fixed this for threads (v0.1.115) and rooms (v0.1.120), not for bots. Edits that wait in the queue, the draft of Templates → Add, the scope of the picker, and the UI mode when storage fails. (Changed in v0.1.190: the scope of the picker is gone. `newThreadModel` is saved in the same write as the pick) | `src/state/bot-patch-queue.ts:160`, `:315-333`; `src/lib/bot-creation-draft.ts:19-32`; `src/lib/interface-mode.ts:65-72` |
| A secret or an access right in the wrong place | Partly. A copy gets no secret, and the Bot API key is a hash outside the bot record. But a team User's copy loses the tool scope (P445), and the app switch fixes a list of apps | `src/lib/bot-duplicate.ts:17`; `server/bot-api.ts:28`; `src/lib/bot-app-access.ts:28-32` |
| The approval model changed (v0.1.194) | Yes. A thread that goes back to the bot model takes the bot level, not Ask. The level can go up with no click. The SDK coding engine replaced two engines and has no "Auto-accept edits" | `server/store.ts:2069`, `:1377-1381`; `packages/phone-protocol/src/approval-mode.ts:24`, `:119-126` (at `26a102f16`); commit `36b4e3337b` |
| Sign-in to an engine | Answered in the picker: the signed-out engine stays, with a sign-in card and its local models. A Duplicate keeps a signed-out engine with no check | `src/components/ModelPicker.tsx:510-895`; `src/lib/bot-duplicate.ts:36` |

## 9. Not verified

- What `PATCH /api/bots/:id` checks for `modelSelection` (a Duplicate onto a
  signed-out engine, and the Model section of the dialog).
- The `DELETE /api/bots/:id` route that the client rollback uses. This
  research assumes that it reaches `store.deleteBot`.
- The middle of `server/routes/bot-patch.ts` (lines 186-749) beyond the
  lines this file cites.
- The default visibility and approval level of a bot that a team User
  makes.
- Whether the Apps page disables its switches while the list of connected
  apps loads.
- The Simple model list (`SimpleModelMenu.tsx`, `src/lib/simple-model-menu.ts`)
  for a signed-out or an absent engine. The full pane was read.
- The body of `EngineSetup.tsx` (the sign-in card).
- Whether any code enforces the limits of `otherThreadFiles`. The prompt
  says that the paths grant nothing.
- The error handler of the HTTP model switch
  (`server/routes/tasks.ts:409`).
- `VoiceSettings`, `RoutineList`, `RoutineEditor`,
  `SidebarThreadRow`, `NewBotName.tsx` and the mascot pickers: callers, not
  read. (`SoulField` was read completely at `54a74441f`, 185 lines.)
- The update to `54a74441f`: the commits from `42f86aefd` to `fa1a92378`.
  They belong to the catch-up batch.
- The update to `54a74441f`: whether the blank chat shows a model that the
  new thread does not use. The blank chat shows
  `newThreadModel ?? modelSelection` (`src/state/new-chat.ts:37`). The
  server skips a remembered pick whose engine cannot run
  (`server/host/own-threads.ts:77`). The path is read from the code, and it
  was not run. What makes `modelGivesWay` give way was not read.
- The update to `54a74441f`: the server checks of `memoryLearnAboutMe` at
  capture and at the dream. Only the commit message of `d132b09a6` names
  them.
- The update to `54a74441f`: the net change of `server/routes/bot-patch.ts`
  in the range. `:345-351` no longer holds the 409 for a running turn. A
  busy check is at `:360`. The 409 for the bot scope during a group turn
  can now be for each room thread (`8c0b3a33d`).
- The update to `54a74441f`: whether the bot panel ever shows in Advanced
  mode. The panel passes `simple` to the soul field, and the large editor
  shows only in Advanced mode (`SettingsPage.tsx:112-118`,
  `SoulField.tsx:32`, `:109`).
- The update to `54a74441f`: the citations of section 3.8 in
  `ModelPicker.tsx` (972 lines now) are not mapped again.
- The update to `54a74441f`: the locale files other than `en.json`.
- `BotSettingsDialog.simple.test.ts` beyond the ranges of bot-profile.md,
  and the DOM tests of `Conversations`, `HeavyBotRow` and `Keeps`.
- The update to `26a102f16`: whether a person can set "Auto-accept edits"
  on one thread while the bot is at a higher level on another engine. The
  raise of item 1 needs this state. The route of a thread level was not
  read.
- The update to `26a102f16`: the picker side of the engine change of
  v0.1.194 (bots of the removed engines ask for an engine) and of the
  Claude sign-in of v0.1.195. Both are in `src/`.
- The update to `741b0e8684`: the cites of `server/store.ts` and
  `server/index.ts` that no earlier update mapped to `68e42e6e61` (for
  example section 3.7 at `42f86aefd`). Only the lines in the table of item
  3 were mapped.
- The update to `741b0e8684`: what the panel and the dialog show after the
  server clears This computer, and what the store does with
  `patch.computer = undefined` (`server/routes/bot-patch.ts:667`).
- The update to `741b0e8684`: the client side of `8da3d5f4e1` (the card of
  the settings tool and the look editor in `src/`).
- The update to `26a102f16`: the callers of `commitBotChange` that name
  one thread. This update did not check that each change touches only
  that thread (`server/registry-save.ts:16-17`).
- These open points of bot-profile.md section 9 are out of scope, and they
  stay open:
  - the launch folder of the Claude CLI, and the isolated home folder
  - the data folder as `cwd`, and `redact.ts`
  - the per-turn token, and the start sweep of profile cards
  - the outer gate of the rollback routes, and `loopbackMutationToken`
  - the 500 of `server/index.test.ts:14228`
  - export of one bot
