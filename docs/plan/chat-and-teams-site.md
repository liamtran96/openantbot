# Plan: Chat and teams site

The proposals from the research file
[`../research/features/chat-and-teams-site.md`](../research/features/chat-and-teams-site.md)
(batch 7, reference commit `96ff84455`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 8, 12, 13 and 14, three new steps (P353, P355, P360), and the
  gaps of team mode (P351) and rooms (P361).
- **State:** all open.
- **Update of 2026-12-05:** Updated on 2026-12-05 to commit `26a102f16`,
  the tag v0.1.195. No new proposal for this file. The new facts below
  are at `26a102f16`.
- **Update of 2026-12-08 (batch 24):** the range `68e42e6e61..741b0e8684`
  changes no behaviour of this feature. One old note gives P1736, in the
  section "Changes up to `741b0e8684` (after v0.1.198)" at the end.
- **Update of 2026-12-09 (batch 25):** the range `741b0e8684..551b3a887f`
  changes no behaviour of this feature. No new proposal. The section
  "Changes up to `551b3a887f` (v0.1.199 and after)" at the end moves the
  lines of P1668, P1736 and the others.
- **The main finding:** most features of the docs page are a second view of
  state that already exists: a reaction is a reply, an inbox line is a card
  or a message, a usage chip is a sum of turn rows, a map edge is an open
  assignment. The page and the code disagree in many places. The Chief's
  text becomes the person's answer (`server/host/team-messages.ts:171-178`).
  A missing cache count is zero in the bot total
  (`server/store.ts:1817-1821`). The rework limit holds only for a remote
  teammate (`server/host/remote-teammate-handoff.ts:36-38`).

## Proposals

- **P351 (decision). Is team mode in scope?** Team mode is several people on
  one server. Proposed: one person only. The team inbox, the people in the
  sidebar, presence and the assistant then become a recorded gap, and the
  place inbox becomes our model.
  - Why: follows D10. The place inbox has one person and copies no card.
  - Source: `server/host/person-inbox.ts:132`;
    `server/host/team-messages.ts:333-338`; `server/host/place-inbox.ts:1-5`.
- **P352 (decision, extends the `AGENTS.md` rule on stored data). A bot's
  text never counts as the person's answer.** Mark it as relayed by the bot,
  or take the person's own line as the source.
  - Why: the person tells the Chief "tell Cleo Friday works". The Chief's `message_person` text is stored as an answer
    `by: "person"` and opens the asking bot's turn as "Ben replied…".
  - Source: `server/host/team-messages.ts:171-178`, `:184-185`;
    `server/host/person-inbox.ts:367-369`.
- **P353 (plan, new step after 15). The person's inbox.** A query over open
  requests plus a news-lines table, which never copies a card. One waiting
  count is computed in `bot-core`, and an `inbox.changed` event replaces
  polling. The step includes "answering is replying".
  - Why: the place inbox reads each ask live, so one answer settles every
    surface. The team inbox copies the card and needs a subscription and
    `answeredIn` to keep each copy in step. Both inbox files start empty
    after a bad read, and the next save writes over them. Five surfaces
    count the waiting lines five ways.
  - Source: `server/host/place-inbox.ts:1-5`, `:98-102`, `:144-193`,
    `:282-284`; `server/host/person-inbox.ts:134-147`, `:404-446`,
    `:420-422`; `server/index.ts:3835`, `:4824`, `:11944`;
    `src/components/SidebarInboxRow.tsx:25`;
    `src/components/SidebarPeople.tsx:76`.
- **P354 (plan, step 8, extends P124). One usage table.** One `turn_usage`
  table, written in the turn-end transaction, with an optional cache count
  and the cost source (reported or estimated). Each row has a kind: turn,
  keep-warm, compaction or helper. Book "not reported" instead of using the
  last live figure as the total.
  - Why: after one turn reports a cache count, a later turn with none adds
    0 cached input to the bot total (the test expects 1010). The group total
    keeps it unknown, and the page promises "not treated as zero"
    (`chat-and-teams.mdx:37` at `54a74441f`). Keep-warm rows change the turn count.
  - Source: `server/store.ts:1817-1821`; `server/store.test.ts:900-912`;
    `server/group-thread-usage.ts:16-18`; `server/index.ts:5128-5141`,
    `:6696`; `server/usage-ledger.ts:123`.
  - **Note (v0.1.190):** the reference corrected one more usage number on
    screen: 999,500 tokens showed "1000k" and now show "1M"
    (`src/lib/usage.ts:33` at `54a74441f`; commit `cfbd362e4`). The thread
    picker still has its own formatter. See P1143.
- **P355 (plan, new step after 11). Reactions.** One command updates the
  reaction, cancels the old queued answer and queues the new one in one
  transaction. A table keyed by message and person enforces one reaction for
  each person. The store makes the send id.
  - Why: a reaction is a patch of a settled bot line, and `turnSettled` runs
    on each such patch. Its duplicate check is an in-memory set of 2,000
    entries, so an @mention can be delivered again after a restart (found
    by reading, not run). The send id is a clock stamp in memory.
  - Source: `server/reactions.ts:83-90`, `:125`, `:139-152`;
    `server/store.ts:1049-1054`, `:1248`;
    `server/host/team-messages.ts:259-263`, `:286-294`.
- **P356 (plan, step 14 with step 13). Enforce the rework limit for every
  teammate.** Store the count with the assignment.
  - Why: the page says that the app refuses more than four reworks
    (`chat-and-teams.mdx:125` at `54a74441f`). A local checker gets no limit ("no round
    limit, the worker decides when to stop"), and the remote count is in
    memory.
  - Source: `server/host/remote-teammate-handoff.ts:36-38`, `:85`;
    `server/checked-handoff.e2e.test.ts:107-123`.
- **P357 (plan, step 12). The `message_person` tool.** It gives typed
  refusals, a stored limit of 10 an hour for each conversation, and the
  answer comes back through the queue of P34.
  - Why: the reference returns a status and a sentence, and its hourly limit
    is in memory, so a restart lifts the limit that stops two bots that
    ping-pong.
  - Source: `server/host/team-messages.ts:39`, `:129-207`, `:150-153`;
    `server/host/relayed-turn.ts:25-29`.
- **P358 (plan, step 12, extends P186). `list_models` and `start_thread`.**
  The list and the `start_thread` refusal come from one typed function. A
  thread that the bot opened for itself is marked by a stored origin, not by
  the latest person line. From a room, refuse `model_selection` too.
  - Why: a person's line in a self-opened thread lifts "cannot open more".
    The code refuses only `report_back` from a room, and the page says both.
  - Source: `server/routes/internal-models.ts:107-118`;
    `server/host/own-threads.ts:40`; `server/host/self-threads.ts:10-12`;
    `server/index.ts:13877-13880`;
    `server/thread-aware-bots.e2e.test.ts:354-358`.
- **P359 (plan, the table "The problems of the reference" of `README.md`).
  Add rows.** "A file written over after a failed read": both inbox files.
  "The same work done two times": the duplicate checks of tags live in
  memory. "Usage and cost numbers": P354. "A feature added, then removed":
  the inbox tabs (`bef6fd7c4`) and "Who reports to whom" (`103f1c82d`).
  - Why: the table maps each problem of `changelog.md` section 5 to its
    proposals.
  - Source: `server/host/person-inbox.ts:134-147`;
    `server/host/place-inbox.ts:98-113`;
    `server/host/team-messages.ts:259-263`, `:286-294`.
- **P360 (plan, new step after 14). The team map.** A read-only view first.
  The hand-off lines come from runtime events and show four states, not
  "running" for every state that is not "queued" (extends assignment-runtime
  research A7). It depends on the departments of the `team-structure`
  research.
  - Why: "waiting" and "needs input" show as "Running", which hides that
    the person blocks the work. The 3 s poll lags and scans all open work.
  - Source: `server/runtime-coordinator.ts:560-561`;
    `src/components/TeamMapPage.tsx:311-327`.
- **P361 (gaps, for the rooms step, with P224 and P229).** The group usage
  badge; a typed refusal for a missing room folder; a typed refusal for a 👍
  on a card in a room; a room inbox answer that starts no turn.
  - Why: a missing room folder throws an `Error`. The page says that the
    answer goes back to the bot that asked, but in a room it is a relay line
    that starts no turn.
  - Source: `server/room-folder.ts:5-9`; `server/reactions.ts:98`;
    `server/host/person-inbox.ts:362-364`.
- **P362 (decision). A check loop is runtime state, not prompt text.**
  - Why: the writer and checker templates rely on the model to stop after 3
    rounds, while the "Check before done" setting enforces the loop in code.
    Two paths do one job.
  - Source: `src/lib/ready-bots.ts:186-197`; `server/host/check-work.ts`.
- **P363 (decision, step 14). Pick the checker's other provider by a
  capability of the engine.**
  - Why: our rule in `AGENTS.md`. The reference compares `driverKind`, and
    one driver kind can serve many providers.
  - Source: `server/checker-model.ts:12`.
- **P364 (decision, naming). Give the four "inboxes" separate names.** The
  person inbox, the place inbox, hand-off file folders and mail triage share
  one word in the reference. For example `attention`, `handoff_files` and
  `mail_triage`.
  - Why: review and search.
  - Source: `server/host/handoff-inbox.ts`; `server/host/inbox-triage.ts`.

## New proposals from the update to `54a74441f` (v0.1.190)

The update read `fa1a92378..54a74441f`. The research file has the facts in
its section "Changes up to `54a74441f` (v0.1.190)". Each line of the
reference here is at `54a74441f`. The main session gives the P-numbers.
The commits `96ff84455..fa1a92378` are not read for this feature yet. They
belong to the catch-up batch.

- **P1143 (plan, step 8 with P354, the usage figure in `bot-desktop`). One
  token formatter.** Follow the reference of v0.1.190 for the rule: round
  first, then choose "k" or "M", so 999,500 tokens show "1M"
  (`src/lib/usage.ts:29-35`).
  - Better than the reference: one formatter for every token count, with a
    test at each edge of a unit.
  - **Problem in the reference:** the chip, the context line and the group
    badge use `formatTokens` (`src/lib/usage.ts:29-35`). The thread picker
    uses `formatTaskTokens`, with tenths of a thousand
    (`src/lib/usage.ts:38-50`; `src/components/TaskPicker.tsx:57`, `:206`).
    So the two formatters round one number in two ways: 150,400 gives
    "150k" and "150.4k". The person reads token counts in two forms in one
    window. This is read from the code, and no test compares the two. The first formatter printed
    "1000k" until v0.1.190 (commit `cfbd362e4`). The release problem:
    "Usage and cost numbers corrected" (v0.1.90, v0.1.170, v0.1.178).
  - Ours: one function in the window formats a token count. Its tests
    cover 999, 999,499, 999,500 and 999,999,500.
- **P1144 (plan, the step of bot pages of P644 in
  [`chat-apps-and-tables.md`](chat-apps-and-tables.md), option a). A pinned
  page: rename, remove and add change only the stored list.** Follow the
  reference of v0.1.190: a bot's page in a one-to-one chat can be pinned to
  the sidebar in Advanced mode, up to 6 pages, on this device only
  (`apps/docs/content/docs/features/chat-and-teams.mdx:13-17`;
  `src/lib/web-panels.ts:19`). A pin can be renamed, with a name of 1 to 40
  characters (`src/components/PinnedPanelsSettings.tsx:36-41`;
  `src/lib/web-panels.ts:20`).
  - Better than the reference: each change reads the stored list and
    changes one id.
  - **Problem in the reference:** Rename reads the stored list again and
    changes only one name (`src/components/PinnedPanelsSettings.tsx:39`).
    The store says that each edit must start from that read
    (`src/lib/web-panel-preferences.ts:73`). Add
    (`PinnedPanelsSettings.tsx:28`) and Remove
    (`PinnedPanelsSettings.tsx:54`) still write the list that is on screen. The list on screen follows the
    edits of other windows through a storage event. So a pin that another
    window added just before, with no storage event yet, can be lost when
    the person removes or adds a pin here. This is read from the code, and
    no test covers it.
    The release problem: none. This is a judgment call.
  - Ours: one update function takes an id and a change, reads the stored
    list and writes it. Add, rename and remove use it.
- **P1145 (plan, the chat view in `bot-desktop`). The actions menu of a
  message stays above the composer.** Follow the reference of v0.1.190: the
  menu takes the top of the docked composer as its floor, with 8 px of
  margin (`src/components/MessageActions.tsx:37-45`). The menu opens upward
  when it would cross that floor and there is room above (`:47-49`,
  `:199-207`). Follows the reference.

The most important: P1143, because token counts have two forms in one
window, and P1144, because a pin can be lost with no message.

## New proposals from the update to `eb9059671` (v0.1.193)

The update read `b73c43d5e..eb9059671`, backend only (`MEMORY.md`,
2026-12-02). The research file has the facts in its section "Changes up to
`eb9059671` (v0.1.193)". Each line of the reference here is at
`eb9059671`. The commits
`54a74441f..b73c43d5e` and `96ff84455..fa1a92378` are not read for this
feature yet. Each proposal here is for the team inbox, so it waits for
P351 ("Is team mode in scope?"). With one person, it becomes a recorded
gap.

- **P1285 (gap: team mode, P351, with P353). An @tag line in the inbox
  starts no turn of the bot of a shared chat.** Follow the reference of
  v0.1.193: in a shared bot chat, a person's line that tags only people
  goes to their inboxes and the chat's bot stays idle. The person's own
  chat and a private chat still wake the bot. The tag rules are P1281 and
  P1282 of [`mentions.md`](mentions.md).
  - Source: `server/routes/bot-messages.ts:345-357`;
    `server/index.ts:11900`; `server/team-mentions.ts:82-107`; test
    `server/cloud-team-inbox.e2e.test.ts:243-257`.
- **P1286 (gap: team mode, P351, with P353). The inbox gets the lines of
  a department tag, once for each person.** Follow the reference of
  v0.1.193: a person's `@<department>` puts one line into the inbox of each
  person of the department's list who can see the conversation. One person
  gets one line for one line. A confined conversation reaches no inbox.
  - Better than the reference: the inbox reads the addressees of a line
    from the one parse of P1281, so a bot's reply and a person's line
    reach the same people.
  - **Problem in the reference:** a bot's reply that tags a department
    reaches nobody, and a first name in it still wins over a department
    name (`server/host/team-messages.ts:305`). A person's line with the
    same words reaches the department's people (`:255-258`, `:269-285`).
    The release problem: "A secret or an access right in the wrong place"
    for the misread name (P1281). That the bot path tells nobody is a
    judgment call.
  - Source: `server/host/team-messages.ts:247-315`; tests
    `server/host/team-messages-department.test.ts:15-69`.

### New facts for existing proposals (v0.1.193)

- **P351:** v0.1.193 adds more that only a Team Cloud has: the people
  list of each department, which also gives access to its bots
  (`server/department-access.ts:1-9`), the inbox lines of a department tag
  (`server/host/team-messages.ts:269-285`), the lines that wake no bot
  (`server/team-mentions.ts:26-107`) and the owner of a room thread
  (`server/routes/channels.ts:287-311`). With one person, each is a part
  of the recorded gap.
- **P352:** the text of `message_person` that becomes the person's answer
  is now at `server/host/team-messages.ts:178-180` (stored with
  `"person"`) and `:191-192` (the answer path of `message_person`). The
  file has 494 lines (456 at `96ff84455`). The rule did not change in this
  range.
- **The message limit (section 3.6 of the research file):**
  `MESSAGE_PERSON_HOURLY = 10` is now `server/host/team-messages.ts:42`.

### Corrections to our documents

- The page `apps/docs/content/docs/features/chat-and-teams.mdx` changed in
  `c08ab31bbb` (another worktree owns it). The mdx lines of the research
  file are not checked at `eb9059671`.

## New facts at `26a102f16` for proposals that exist

- **P351.** v0.1.194 adds more that only a Team Cloud has: the team's
  coordination rules from the admin portal
  (`server/cloud-team-policy.ts:40`; `server/team-coordination-rules.ts:20-27`),
  the roster with the model list (`server/team-coordination-rules.ts:5-10`,
  v0.1.195), and the reach note under a tagged room line
  (`server/host/team-messages.ts:267-268`, `:367-372`). P351 keeps one
  person, so none of these is ported.
- **P1285 and P1286.** A tagged room line now records whom it reached and
  who cannot see the thread (`reach: {people, bots, unseen}`,
  `server/host/team-messages.ts:298-321`). The list of what waits is held
  in memory, at most 200 lines (`:267-268`), and is lost at a restart.
- Working folders (section 3.13 of the research file): `in_my_folder`
  does not cross the department bridge (`server/bot-cwd.ts:57-62`). See
  P1446 of [`bot-coordination.md`](bot-coordination.md).

## New proposals from batch 23 (catch-up to `68e42e6e61`)

### P1668. One rule names the person of a reaction and of a line

- Target: P355 (reactions), new step after 11.
- Kind: follows the reference. Importance: low.
- What the reference does at `68e42e6e61` (`b560c267e2`, v0.1.198):
  - One function names the person of a reaction, `workspaceReactor`
    (`server/workspace-people.ts:28-35`). A second function names the
    sender of the viewer's own lines, `speakerViewer` (`:37-44`). The
    second one calls the first.
  - The owner reacts as one person from each device, except on a team
    server (`:31`; `server/index.ts:864-865`).
  - The session answer carries `speaker` and `reactor`, so the window does
    not compute them (`server/index.ts:12532`, `:12546`).
- Our version: the key of the table of P355 is a person id from the core,
  not a device or a session. With one person (P351), each device of that
  person writes the same key. The window gets the id from the core and
  never builds it.
- Why: before v0.1.198 the reference chose the key by the kind of
  workspace, not by the person (`server/index.ts:855-861` at `96ff84455`).
  A key that changes with the device can give one person two reactions on
  one message. This research did not run that case.

## Changes up to `741b0e8684` (after v0.1.198)

Each line of the reference here is at `741b0e8684`. The range changes no
behaviour of this feature. The lines of P1668 move: `server/index.ts:864-865`
is now `:863-864` (other commits of the range). `:12532` and `:12546` do
not move. `server/workspace-people.ts` has no change.

### P1736. A hand-off never shares a folder inside the data folder, whatever its name

- Target: P192 (a thread's folder) and step 14 (`coordinate_bots`).
- Kind: better than the reference. Importance: low.
- **Problem in the reference:** `in_my_folder` shares the sender's folder
  with a teammate when the folder is outside the data folder. The test is
  on the text of the relative path: `!inside.startsWith("..")`
  (`server/bot-cwd.ts:49-52`). A folder `<data folder>/..x` gives `..x`,
  which starts with `..`, so it passes as outside, and the teammate gets a
  folder inside the bot's private data (`bot-cwd.ts:59-62`). The release
  problem: "A secret or an access right in the wrong place" (section 5 of
  `changelog.md`), as in v0.1.182, where a saved file step "can no longer
  write through a link out of the conversation's folder". The reference
  has no test with such a name: `server/bot-cwd.test.ts` (141 lines) has no
  path with `..` in it (`git grep` at `741b0e8684`).
- Our version: `bot-core` checks the boundary on path components, not on
  text: after it resolves links, a folder is inside the data folder when
  the data folder is a prefix of its components (`Path::starts_with`). A
  test uses the names `..x`, `...` and `.. x`.
- Options:
  - (a) Check by components. Recommended.
  - (b) Follow the reference: check the text of the relative path.
- Source: `server/bot-cwd.ts:36-62`; old note
  `batch-24/security/lead.md:83` and `security.md:169`, checked at
  `741b0e8684`.

## Changes up to `551b3a887f` (v0.1.199 and after)

From the section of the same name in the research file. Each line of the
reference here is at `551b3a887f`. The commits of this group change the
bot link and the place proxy. No file that this plan cites changes its
behaviour. No new proposal.

- **P1668.** No change of behaviour. The lines move again:
  `server/index.ts:863-864` at `741b0e8684` (`workspaceTeam` and
  `reactorFor`) is now `:862-863`. The session answer `:12532` is now
  `:12585`, and `speaker` and `reactor` `:12546` are now `:12599`.
  `server/workspace-people.ts` has no change.
- **P1736.** No change. `server/bot-cwd.ts` has no commit in the range.
  The text test `!inside.startsWith("..")` is at `bot-cwd.ts:51`.
- **Other cites.** The cites of this plan that name an older commit
  (`96ff84455`, `54a74441f`, `eb9059671`, `26a102f16`) stay at that
  commit. The research section lists where some of them are now: the
  room refusal of `report_back` is `server/index.ts:13894`, and the team
  map route starts at `:14347`.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

From the section of the same name in the research file. Each line of the
reference here is at `3597bf62b6`. The commits of this group
(`0065274935`, `9b24cd62c5`) change the bot link and two tests. No file
that this plan cites changes its behaviour from them. No new proposal.

- **P1285 (an @tag line starts no turn).** A commit of another group,
  `72ec5f7865`, adds one exception: a line with an attached browser page
  is never skipped, so it starts a turn of the bot
  (`server/routes/bot-messages.ts:382`). P1285 does not change. If we add
  attached pages, the same exception follows: a page is for the bot.
- **P1668.** No change of behaviour. `workspaceTeam` and `reactorFor` are
  now `server/index.ts:866-867`. The session answer is `:12571`, and
  `reactor` is `:12585`. `server/workspace-people.ts` has no commit in
  the range.
- **P1736.** No change. `server/bot-cwd.ts` has no commit in the range.
  The text test is still at `bot-cwd.ts:51`.
- **Other cites.** The room refusal of `report_back` is now
  `server/index.ts:13860`, and the team map route starts at `:14313`.
