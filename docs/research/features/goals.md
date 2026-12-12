# Goals: the goal run, the live goal card and the `/goal` command

This file is for the feature row `plans/2026-09-02-goal-mode-v2.md` of
[`../reference-features.md`](../reference-features.md) (line 431). It is
part 63 of [`../README.md`](../README.md). Its plan group is "later", and
it has no step of [`../../plan/README.md`](../../plan/README.md) yet. A port
goes to `bot-core` (the goal loop and its record), `bot-protocol` (the card
and the decision types) and `bot-desktop` (the card and the composer).

- **Reference commit:** `fcce0b6de`, 13 commits after the tag v0.1.182.
  None of these 13 commits changes a goal file (`git show --stat` of each).
- **Update of 2026-11-28:** this file is correct for the changes in the
  section "Changes up to `e1cc6a290` (v0.1.186)" at commit `e1cc6a290`
  (2026-11-28). The tag v0.1.186 is commit `70eb44c1a` (2026-11-27), and
  its release note exists now. The citations in that section and in each
  corrected statement are at `e1cc6a290`. All other parts and citations
  were read at `fcce0b6de`, and their line numbers can be old.
- **Update of 2026-11-29:** this file is correct for the changes in the
  section "Changes up to `238f2c67e` (v0.1.187)" at commit `238f2c67e`
  (2026-11-29, the version commit of v0.1.187). v0.1.187 has no tag and no
  release. The newest release is v0.1.186. The citations in that section,
  and each citation with "at `238f2c67e`", are at `238f2c67e`. A statement
  that this update corrected has the note "(changed in v0.1.187)".
- **Update of 2026-12-01:** this file is correct for the changes in the
  section "Changes up to `54a74441f` (v0.1.190)" at commit `54a74441f`
  (the tag v0.1.190). The citations in that section, and each citation
  with "at `54a74441f`", are at `54a74441f`. A statement that this update
  corrected has the note "(changed in v0.1.190)". The range
  `238f2c67e..fa1a92378` had no worktree for this file in batch 16. This
  update checked it: no goal file changed there (`git diff --stat`), and
  its one goal fact, the lead of a goal with `@all` or a department tag,
  is item 1 of the new section.
- **Update of 2026-12-03:** this file is correct for the changes in the
  section "Changes up to `eb9059671` (v0.1.193)" at commit `eb9059671`
  (the tag v0.1.193). The citations in that section, and each citation
  with "at `eb9059671`", are at `eb9059671`. The range
  `54a74441f..b73c43d5e` (v0.1.192) had no worktree for this file, and
  this update did not read it. No goal file changed in
  `b73c43d5e..eb9059671`.
- **Update of 2026-12-05:** updated on 2026-12-05 to commit `26a102f16`,
  the tag v0.1.195. Only the changes of `eb9059671..26a102f16` are read.
  No goal file changed in this range (`git diff --stat eb9059671 26a102f16
  -- 'server/*goal*' 'server/**/*goal*' 'shared/*goal*'` shows one test
  line). The section "Changes up to `26a102f16` (v0.1.195)" has the line
  moves of the citations at `eb9059671` and two facts of the border.
- **Update of 2026-12-08 (batch 24):** checked against `741b0e8684`
  (upstream `main` after the tag v0.1.198). No goal file changed in
  `68e42e6e61..741b0e8684`. The section "Changes up to `741b0e8684`
  (after v0.1.198)" has the border facts of other commits and the line
  moves.
- **Update of 2026-12-09 (batch 25):** checked against `551b3a887f`
  (upstream `main`, 2026-12-08, after the tag v0.1.199). No goal file
  changed in `741b0e8684..551b3a887f`. The section "Changes up to
  `551b3a887f` (v0.1.199 and after)" has the border facts, the line moves
  and three corrected older cites.
- **Update of 2026-12-12 (batch 26):** checked against `3597bf62b6` (the
  release v0.1.201, 2026-12-10). The range `551b3a887f..3597bf62b6`
  contains v0.1.200 (`a475ee0999`). No goal file changed. The section
  "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" has three border
  facts, the line moves and the test files that moved. Its part "Cited
  lines that move (follow-up)" maps the older cites of the paths that
  changed, and names three code changes behind old cites.
- **Method:** eight readers read eight groups of files, each completely or
  in recorded ranges. The lead then read the key code again (section 2.9).
- **Names:** "the reference project" is the other project. Paths are
  relative to its root. Quoted strings keep their text. The reference
  writes its product name into some strings. This file writes
  `<product>` in its place. The one exception is the tag of the control
  envelope, `<openmaus-goal>`: it is a literal of the code
  (`server/group-goal-run.ts:10-11`), and the other research files also
  quote such literals.
- **Border with the files that are done:**
  - [`automations.md`](automations.md) has the routine side of a room
    goal: the `room-goal` target, the 720-minute run limit, `goalStatus`,
    `startGoal`, `interruptGoal` and the routine run card. This file adds
    how `finishGoalRun` maps each goal status (section 3.9), and that a
    goal run row never gets a cost (section 3.10).
  - [`chat-turns.md`](chat-turns.md) has `goalTurns.hasUnboundDiscarded`.
    This file adds the whole lead-turn guard (section 3.6).
  - [`bot-coordination.md`](bot-coordination.md) has room rounds and the
    30-minute wait for a busy member. This file adds what the goal loop does
    when that wait ends (sections 3.4 and 3.5).
  - [`usage-and-budgets.md`](usage-and-budgets.md) has the monthly spend
    limit and the room goal test of the limit. This file adds the
    one-on-one goal at the limit, and where the limit is checked in a goal
    (section 3.10).
  - [`assignment-runtime.md`](assignment-runtime.md) has `goalRunId` on the
    assignment row. This file adds how the host uses it (section 3.8).

## 1. In short

A **goal** is a request that a bot, or a team of bots, keeps working on
until the work is done. A normal message gets one reply. A goal gets many
turns, one after another, with no new message from the person between
them.

The person starts a goal in one of three ways:

- type `/goal <text>` in the composer.
- turn on the goal switch of the composer ("Finish together" in a room,
  "Work until done" in a one-on-one chat), then send the text.
- make a routine of the kind "team goal", which starts a goal at its time.

Terms used in this file:

- **Goal run:** one goal from its start to its end. Each run has an
  identifier, `runId`.
- **Lead** (the code says *coordinator*): the bot that decides each next
  step. In a room, the lead chooses which member works next. In a
  one-on-one chat, the bot is the lead and the only member. The code calls
  this "a room of one".
- **Worker:** a room member that the lead gives an assignment to.
- **Step:** one turn of one bot inside a goal run. Each step counts as one
  turn of the run.
- **Control envelope:** a private block that the lead writes at the end of
  each reply: `<openmaus-goal>{JSON}</openmaus-goal>`. The JSON is the
  **decision**: continue (with the next member and an instruction), or
  completed, needs-input or blocked. The server removes the envelope
  before the person sees the reply.
- **Goal card:** one chat message of the kind `goal.run`. It shows the goal,
  the status, the lead and the turn count. The server changes this one
  message in place while the run works. The card is the only stored record
  of a goal run.
- **Turn limit:** 13 turns for each run. At the limit, the run ends with the
  status `limit-reached`.
- **Wait cap:** a step waits at most 30 minutes for a busy bot.

The goal loop is the same for a room and for a one-on-one chat. The loop
itself has no I/O. The host gives it each step, and the host writes the
card. All loop state is in memory. **A restart ends every goal run.** At
the next start, the server changes each card that still says `working` to
`failed`, or to the result of its routine run. It does not continue the
goal.

The feature changed direction two times:

1. Goal mode v1 (2026-08-31) worked only in rooms. A busy member failed
   the whole run. The v2 plan (2026-09-02) replaced it with a wait for the
   busy bot and a reassignment.
2. A separate one-on-one `/goal` engine came on 2026-10-24 and was deleted
   two days later (1,087 lines). The one-on-one goal now runs on the room
   loop.

## Changes up to `e1cc6a290` (v0.1.186)

One reader read the commits from `fcce0b6de` to `e1cc6a290` that touch the
goal files, and the lead checked the key lines again. Paths are in the
reference project, and the lines are at `e1cc6a290`. "In the tag" means
that `git merge-base --is-ancestor <commit> 70eb44c1a` is true.

| Change | Commits | Tag | File and line | Sections of this file |
|---|---|---|---|---|
| A lead reply with no valid control envelope is asked again, up to 3 replies in a row, before the run ends `blocked` | `9d7297ac1` (merge `b7ad69c58`), `05d5978b4`, `255f6e3d7` | In the tag | `server/group-goal-run.ts:10-11`, `:17-20`, `:320`, `:363-377` | 3.4, 4.4, 6, 8 (P536, P540), 8.1 |
| A goal sent through the bot API with `answer: "never"` is refused with 409 `card_waiting` while a card waits | `6b7ca34a3` | After the tag | `server/routes/bot-messages.ts:172-186`, `:228-234`, `:280` | none (a new detail of 3.2 and 3.3) |

The release note of v0.1.186 says: "**Goal runs:** ask the coordinator again
when its reply is malformed." (`announcements/releases.json:87`).

### The re-ask of a malformed reply

1. Before (`fcce0b6de`): a settled lead reply with no valid decision ended
   the run at once with `blocked` (`server/group-goal-run.ts:355-359` at
   `fcce0b6de`).
2. The new constant `GROUP_GOAL_CONTROL_MISSES = 3` has the doc "How many
   replies in a row may miss the control envelope before the run is
   blocked." (`server/group-goal-run.ts:10-11`). No environment switch sets
   it. Commit `9d7297ac1` added the switch `OMB_GOAL_CONTROL_MISSES`, and
   commit `05d5978b4` removed it before the tag.
3. The loop counts the misses in the variable `controlMisses` (`:320`).
   When `parseGroupGoalDecision` gives no decision (`:363-376`):
   1. `controlMisses` goes up by one.
   2. At 3 misses, or when `turnCount` is at `maxTurns`, the run ends
      `blocked`: "<lead> did not provide a valid next-step decision after N
      reply/replies." (`:367-369`).
   3. Else the card gets the progress line "<lead>'s reply did not end with
      a valid control envelope. Asking again (N/3)." (`:371`). This line is
      plain English. It has no `ServerText` code, but the line of the
      transient retry has one (`:302-303`).
   4. The next lead prompt gets the note of `controlMissNote` as its
      "Harness note" (`:17-20`, `:372-374`). The note says: "Do not repeat
      the work or the assignments you already made." and gives an example
      envelope. A solo note names the bot's own id and "Your next step". A
      room note says "Exact member id from the roster" and "Concrete next
      assignment".
   5. The loop goes on with a new lead step. That step is a new turn and
      counts in the 13 turns.
4. A valid decision sets `controlMisses` to 0 (`:377`). So the limit is for
   misses in a row, not for the whole run.
5. The transient retry did not change (`:295-305`). A lead step that is
   retried and then settles with no envelope counts as one miss. So a
   stalled lead step can now use up to 4 lead turns before the run ends
   (`server/room-roots.e2e.test.ts:544`).
6. The parser did not change (section 3.7).
7. Tests: `server/group-goal-run.test.ts:97-99`, `:211-216`, `:218-232`,
   `:234-253`; `server/group-goal-run-one-on-one.e2e.test.ts:202-219`
   (`turnCount: 3`); `server/room-roots.e2e.test.ts:526-548`. No test
   covers a re-ask in a room (not solo), or a miss on the last turn.

### A goal through the bot API that must not answer a card

1. The route `POST /api/bots/:id/messages` has a new body field `answer`.
   Only the value `"never"` is accepted. Any other value gives 400
   (`server/routes/bot-messages.ts:228-230`).
2. In the goal branch, after the `sendId` check, `answer: "never"` and an
   open question, approval, password or sign-in card give 409 with
   `code: "card_waiting"`, and the route writes nothing (`:172-186`,
   `:280`).
3. The tests (`server/routes/bot-messages.test.ts:673-788`) cover plain
   sends only. No test sends `mode: "goal"` with `answer: "never"`.

## Changes up to `238f2c67e` (v0.1.187)

One reader read the commits from `e1cc6a290` to `238f2c67e` that change a
file that this document cites (16 commits), and checked each line of
`server/index.ts` that this file cites at `e1cc6a290`. Paths are in the
reference project, and the lines are at `238f2c67e`. No commit of this
range is in a release, so the Tag column says "after v0.1.186". No commit
subject names a goal. The goal files did not change:
`git diff e1cc6a290 238f2c67e` is empty for `server/group-goal-run.ts`,
`server/host/goal-*.ts`, `server/host/one-on-one-goals.ts`,
`packages/phone-protocol/src/group-goal-run.ts`,
`server/routes/bot-messages.ts`, `server/routes/channels.ts`,
`server/store.ts`, `src/components/GoalRunCard.tsx` and the goal tests.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A one-on-one goal step that starts a new engine session after a compaction gets the line "[Continue the pending work in this conversation ...]" after its lead prompt, and a replayed history starts with the preamble of a compacted conversation. Before, a replayed history began with the preamble of a bot switch, and the step text had no added line. Only the first turn after each compaction gets this. No goal test covers it | `1eeba78a5` | after v0.1.186 | `server/turn-context.ts:16`, `:39-42`, `:74-75`, `:80`, `:84`; `server/index.ts:7737`, `:8362`; `server/host/one-on-one-goals.ts:119-127`; `server/resume-plan.ts:20` | 3.8 (item 4) |
| The composer has two new thread commands, `/compact` and `/context`. The slash-command type now has them next to `goal`. The parse of `/goal` did not change | `e975031fd` | after v0.1.186 | `src/lib/composer-commands.ts:3-6`, `:45-48`, `:50-53`, `:55-58` | 3.1 |
| Lines of `server/index.ts` moved (15,217 to 15,210 lines). No goal code of the host changed | `197d6e589`, `70b62c8c4`, `ed020447b`, `d781994b3`, `ef128bc16`, `1eeba78a5`, `41d5e8626`, `4a6da7d49`, `c0e06e60e` | after v0.1.186 | `server/index.ts:4157`, `:4164-4187`, `:4208`, `:8787-8810`, `:9542-9546`, `:10457-10539` | 2.9, 3.8, 3.11, 8, 9 |
| The room Stop of the composer moved by 2 lines | `e975031fd` | after v0.1.186 | `src/components/Composer.tsx:445-447` | 2.9, 5.2 |

Checked, with no change of a goal fact:

- `ef128bc16` gives the pictures of a card continuation and of a
  coordination reminder to the engine of a room member as native images
  (`server/index.ts:9639`, `:9977-9980`). A room goal step gives only
  `systemInstructions` (`server/index.ts:10506`), with no card
  continuation, so a goal step does not get this.
- `16eabc3ac`, `e910fe3eb` and `35f3b0755` change the crossed-wait
  refusal of `server/runtime-coordinator.ts`. A goal step is a root with
  `goalRunId`, and these commits do not change how the runtime treats
  `goalRunId`. The subject belongs to
  [`assignment-runtime.md`](assignment-runtime.md).
- `41d5e8626` adds `waitSetBy` to the run of a wait in
  `server/routines.ts`. The lines of that file did not move. The subject
  belongs to [`automations.md`](automations.md).
- `4a6da7d49` lets a Chief of Staff change the shared bots of its
  departments (`canManageSetup`, `server/index.ts:9068`).
- `70b62c8c4` adds a skills index of a project on a Local VM to the prompt
  of a room member turn (`server/index.ts:10037-10038`). A room goal step
  uses that turn, but the goal text did not change.
- `ed020447b` makes a scheduled direct turn wait for its Local VM
  (`server/index.ts:7896-7898`). A one-on-one goal step is not a scheduled
  turn.
- `197d6e589`, `c0e06e60e` and `d781994b3` change the VPS computer proxy,
  and `c92fe0490`, `b01e838f0` and `2cf09aa76` change
  `src/locales/en.json` outside the goal texts.

### A goal step after a compaction

A **compaction** (the reference says *fold*) replaces the old part of a
conversation with a summary. The next turn starts a new engine session.

1. `resumePlan` sets `contextReset` when the conversation has a compaction
   that the task did not apply yet (`server/resume-plan.ts:20`). The turn
   then stores the compaction as applied (`server/index.ts:8362`), so only
   the first turn after each compaction meets this condition. A compaction
   can come before a goal (the new command `/compact`, then `/goal`) or
   between two steps of a goal.
2. `beginTurn` sets `continuingAfterFold` when `contextReset` is true and
   the turn is a card continuation or has no text
   (`server/index.ts:7737`). (Changed after v0.1.198: "no text" is now "no
   text and no file comment". A goal step is not affected. See item 5 of
   "Changes up to `741b0e8684`".)
3. A one-on-one goal step calls `startTurn` with the lead prompt as its
   text and `cardContinuation: true` (`server/host/one-on-one-goals.ts:119-127`).
   For a card continuation, the user line of the turn is an unstored
   message with that text (`server/index.ts:7562-7564`), and it goes into
   the turn text (`:7722`).
   So a goal step after a compaction meets this condition.
4. `buildTurnContext` adds `FOLD_CONTINUATION` after the text: "[Continue
   the pending work in this conversation using the earlier context and any
   new results. Follow the user's standing instructions and respond in
   their language.]" (`server/turn-context.ts:41-42`, `:74-75`).
5. When the engine does not replay the history natively, the turn text
   starts with `FOLD_PREAMBLE` and ends with "[Current continuation:]" and
   the text (`:39-40`, `:76-87`). Before `1eeba78a5`, it started with the
   preamble of a bot switch, "[You are joining this conversation
   mid-thread (the user switched this bot over to you)...]" (`:34-35`).
6. The line comes after the goal prompt, so the last instruction that the
   lead reads is not the one that asks for the control envelope. The goal
   prompt ends with the rules of the envelope
   (`server/group-goal-run.ts:226-232`). Whether
   this changes the count of replies with no envelope is not known (section
   9).
7. A room goal step does not go through `beginTurn`. It runs
   `runClaimedGroupMemberTurn` (`server/index.ts:10493-10524`), so this
   change does not apply to it.
8. Tests: `server/turn-context.test.ts` and
   `server/check-backs.e2e.test.ts` cover a check-back. No goal test covers
   a compaction during a goal.

## Changes up to `54a74441f` (v0.1.190)

One reader read the goal commits of `fa1a92378..54a74441f` and the
leftover of batch 16. The lead checked the key lines again. Paths are in
the reference project, and the lines are at `54a74441f`. Each commit here
is first in the tag v0.1.190. v0.1.188 and v0.1.189 have no tag. Each item
gives the net change.

1. **The lead of a room goal with `@all`, `@everyone` or a department
   tag.** The lead is the requested lead, else the first entry of
   `roomResponders(text, goalMembers, { kind: "mentions" }, …)`, else
   `selectGroupGoalCoordinator` (`server/index.ts:10666-10669`).
   `roomResponders` gives every available member for `@everyone` or `@all`
   (`server/store.ts:224`). Else it gives the bots named by their names,
   then the members of each tagged department in member order
   (`server/store.ts:225-227`; `shared/department-mention.ts:29-45`;
   `:55-71` at `eb9059671`, see "Changes up to `eb9059671`", item 3). So:
   1. With `@everyone` or `@all`, the lead is the first goal member in room
      order. The room's default lead and the first Chief of Staff are
      skipped (`server/group-goal-run.ts:179-190`).
   2. With a department tag and no bot named by its name, the lead is the
      first member of the first tagged department.
   3. A bot named by its name comes first, also when the department tag
      comes first in the line.
   4. No test covers a goal that starts with one of these tags.

   `@everyone` already did this at `238f2c67e`
   (`server/store.ts:224-233` at `238f2c67e`), so the old item 3 of
   section 3.3 was not complete before. `@all` came with `24fe68460`, and
   the department tag with `158da34ee`. Both commits are in
   `238f2c67e..fa1a92378`. Their first tag is v0.1.190. Section: 3.3.
   Problems of `changelog.md` section 5: none by name. It is a rule of who
   leads.
2. **A goal list for each thread.** New route
   `GET /api/threads/:threadId/goals` (`server/routes/threads.ts:154-167`):
   1. It sets `cache-control: private, no-store` (`:157`). It gives 404 "no
      such conversation" before any read, when the viewer cannot see the
      thread or the thread is not a bot thread or a room thread
      (`:158-160`). A test shows 404 for another member and for a team
      admin on a private conversation
      (`server/routes/threads-page-leaf.test.ts:208-226`).
   2. `limit`: 50 by default, 400 "limit must be a positive whole number"
      for 0 or a value that is not a whole number, at most 200
      (`server/routes/threads.ts:162-163`; `server/host/message-pages.ts:5`,
      `:11-16`). `before`: the id of a goal card of this thread, else 404
      "no such goal" (`server/routes/threads.ts:164-165`).
   3. The answer is `{ messages, nextBefore }`. The order is the newest
      `goalRun.startedAt` (or `at`) first (`server/message-db-goals.ts:4-6`,
      `:12-26`).
   4. A new partial index `messages_thread_goals` on the thread and the
      start time of a `goal.run` row serves it. The query forces it with
      `INDEXED BY`. The old index `messages_goal_run` moved to the same
      file (`server/message-db-goals.ts:5`, `:8-10`). A test reads the
      goals of a thread with 2,400 other rows and never reads the
      transcript (`server/routes/threads-page-leaf.test.ts:172-206`).
   5. The route of a bot that lives in the person's Cloud goes to that
      place, as `/messages` does (`server/places/place-proxy.ts:68`; `:74`
      at `68e42e6e61`). (Changed after v0.1.198: behind a flag, a bot on
      a server of the person's own goes the same way, `:76` at
      `741b0e8684`. See item 4 of "Changes up to `741b0e8684`".)

   Commit: `05540c4eb`. Sections: 4.1, 5.2. Problem of section 5: "A secret
   or an access right in the wrong place" is not added: the route checks
   the viewer before it reads.
3. **The goal bar and the "Goals" panel.** In Advanced mode only, the
   header of a one-to-one chat and of a room shows a goal bar
   (`src/components/ChatView.tsx:1047`; `src/components/GroupView.tsx:495`):
   1. It reads the goals of the loaded transcript. When the transcript has
      more history, it reads `goals?limit=1` at once, and every page when
      the panel is open (`src/components/ThreadGoals.tsx:44-102`). It keeps
      the live `message` and `message.patch` frames of goal cards of the
      thread by id (`:53-57`, `:90-95`).
   2. It pins the newest goal: the status icon, the goal, "<status> ·
      <turns>" in an `aria-live="polite"` line, and the detail
      (`PinnedGoalSummary`, `src/components/GoalRunCard.tsx:77-87`). The
      card and the bar share one display function (`goalRunDisplay`,
      `:66-75`). The spinner stops under reduced motion (`:50`).
   3. A goal that is not `working` can be dismissed. The dismissed ids are
      in `localStorage` under `omb.dismissedGoals:[viewer, threadId]`, so
      they are kept for each viewer, thread and device
      (`src/components/ThreadGoals.tsx:119`, `:126-137`). The messages do
      not change.
   4. The panel lists each goal with its status, turns, start and end, a
      "Jump to message" button and a dismiss button. An error gives
      "Couldn't load earlier goals." with Try again.
   5. A jump loads older pages until the goal message is loaded, up to two
      passes, then focuses it (`:139-170`; `src/lib/focus-message.ts:10-35`).
      In a one-to-one chat, a goal on another version of the chat switches
      the version for a viewer who may write: the window calls
      `POST /api/bots/:id/active-branch` (`src/components/ThreadGoals.tsx:158-166`).
      That route saves the active leaf of the thread on the server and sets
      `rewound: true` on the thread (`server/routes/bot-messages.ts:621-623`;
      `server/store.ts:1216-1224`). The next turn of the bot then does not
      resume its engine session, and it works from that version
      (`server/resume-plan.ts:22`, `:35`; `server/index.ts:7698-7699`,
      `:8344`). The window asks nothing first. A viewer who may only read sees the
      card in the panel with "This goal message is from another version
      of the conversation." (`src/components/ThreadGoals.tsx:159`, `:247`).
   6. The bar draws nothing until a goal is known. A failed read with no
      goal shows nothing (`:173`).
   7. 15 new texts `chat.goals.*` (`src/locales/en.json:2965-2979`).

   Commits: `05540c4eb`, `c8c4fd3e9`, and one hunk of `556b87855` (the
   Advanced gate of the one-to-one chat). Sections: 5.1, 5.2, 5.3, 5.4, 7.
   Problem of section 5: the jump loop now also stops when a page does not
   move the cursor, and it can be aborted (`src/lib/focus-message.ts:26-35`).
   This guards "A turn or a wait that does not end" in the window. Section
   6, row "The UI mode": one more view that only Advanced mode has.
4. **A room goal step and the thread limit.** One bot can now run room
   turns in several room threads at once, up to its thread limit
   (`server/index.ts:4150-4153`). The wait of a room goal step and its
   texts did not change. "Busy here is a lost claim race, so retry
   in-step" (`server/index.ts:10508`) now also covers a bot whose other
   room threads fill its limit. Commits: `8c0b3a33d`, `97b8a29b3`. Section:
   3.8.
5. **Line numbers and sizes that moved.** No goal rule changed.
   - `src/components/GoalRunCard.tsx` has 146 lines. The card is
     `:89-137`.
   - `src/components/RichMessageRow.tsx` has 77 lines. The `GoalRunRow`
     branch is at `:35-36`.
   - `server/host/peer-limit-resend.ts` has 229 lines. The `goalRunId`
     check is at `:106` (commit `e496e74cf`).
   - `server/spend-cap-api.test.ts` has 308 lines.
     `apps/docs/content/docs/features/automation.mdx` has 139 lines. Its
     goal sentences did not change.

## Changes up to `eb9059671` (v0.1.193)

One reader read the backend diffs of the commits of
`b73c43d5e..eb9059671` that the main session gave to this file. Paths are
in the reference project, and the lines are at `eb9059671`, the tag
v0.1.193. Each commit here is first in that tag. The goal files did not
change in this range: `git log b73c43d5e..eb9059671` is empty for
`server/group-goal-run.ts`, `server/host/goal-*.ts`,
`server/host/one-on-one-goals.ts`,
`packages/phone-protocol/src/group-goal-run.ts` and
`server/message-db-goals.ts`. No goal rule changed. The items below are a
new fact about a goal at the end, one line that moved, and the checks that
found no goal change.

This file has no update to v0.1.192 (`b73c43d5e`). This reader did not read
`54a74441f..b73c43d5e`. A line that this section does not give "at
`eb9059671`" can be old.

1. **A goal that ends `needs-input` does not show under "Needs you".**
   Commit `19fe17442e` (#8320) makes a routine report that ends on a NEEDS
   INPUT question rest on the person, as an open card does:
   1. The report is a bot `text` line with `automation.needsYou` and no
      `copyOf` (`server/host/person-waits.ts:31-33`).
      `restingRoutineAsk` takes the newest such line that the person did
      not write past, inside the Needs you window
      (`server/host/person-waits.ts:38-49`, `:62-70`). Commit `3e1006ec6d`
      (also in v0.1.193, another worktree owns it) lets a later plain
      report of the same routine settle it (`:39`, `:45`).
   2. A new partial index `messages_routine_asks` finds these lines at
      start-up. `threadsWithCardsSince` adds them to the open cards with
      one more `UNION` (`server/message-db.ts:27-28`, `:77`, `:558-566`).

   A goal gets none of this:
   1. The goal card has the kind `goal.run`. It is not one of `CARD_ROWS`
      (`server/host/person-waits.ts:28`), and it is not a routine report.
   2. A goal routine has the target `room-goal`, with a room or without one
      (`server/routines.ts:1161-1167`). The routine reports return for any
      target that is not `bot` (`server/automation-reports.ts:135`, `:370`,
      `:392`). So a goal routine never writes a report line with
      `needsYou`.
   3. `git grep -i goal` finds no hit in `server/host/person-waits.ts`,
      `shared/person-wait.ts`, `server/today.ts` and `shared/today.ts`.

   So:
   1. A goal routine that ends `needs-input` sets its run to `waiting`
      (`server/routines.ts:1363-1367`). The card end sends one "question"
      notice (`server/host/goal-cards.ts:110-123`). Its chat does not show
      under Needs you.
   2. A goal that the person started and that ends `needs-input` has no
      routine run. `finishGoalRun` finds no run and gives `null`
      (`server/routines.ts:1349-1354`). So the card end sends no notice
      (`server/host/goal-cards.ts:110-135`), and the chat does not show
      under Needs you. Only the card says "Needs your input".

   No test of the reference covers a goal under Needs you. Sections: 3.9.
   Problem of `changelog.md` section 5: none by name. The reference
   repaired the same gap for routine reports in this range. Proposal P1255
   in [`../../plan/goals.md`](../../plan/goals.md).
2. **A check-back on the lent computer does not reach a one-on-one goal
   step.**
   Commits `19699b33f6`, `93ed15d797` and `25bc1410b6` let a check-back
   wake ask the owner for the lent Mac on one card. `beginTurn` now copies
   the check-back of the previous request to a card continuation that has
   no `requestMessageId` (`server/index.ts:7613`;
   `server/cloud-lending.ts:18-23`). A one-on-one goal step is a card
   continuation, but it gives `requestMessageId: request.id`, the id of the
   person's goal line (`server/host/one-on-one-goals.ts:119-127`). So a
   goal step never takes a check-back's wake, and the gate never judges it
   as one (`server/host/cloud-lending-turns.ts:76-79`; `:77-80` at
   `68e42e6e61`). Section 3.8, item
   4, does not name `requestMessageId`. It is there at `eb9059671`.
3. **The department tag that chooses a goal lead.** Commit `6a6b2e588c`
   adds `mentionedDepartmentNames` before `departmentMentions` in
   `shared/department-mention.ts` (`:27-51`). The body of
   `departmentMentions` did not change. It is now at `:55-71`. The goal
   lead code reads it through `roomResponders`, which did not change in
   this range (`server/store.ts:217-239`; `server/index.ts:10659-10661`).
   Section: the item 1 of "Changes up to `54a74441f`".
4. **Lines of the goal code at `eb9059671`.** The code did not change.
   Commits of this range and of `54a74441f..b73c43d5e` moved it:
   - The lead of a room goal: `server/index.ts:10659-10661`.
   - "Busy here is a lost claim race, so retry in-step":
     `server/index.ts:10501`. The lead-turn guard opens at `:10467`.
   - The refusal "The goal run this step belonged to ended with the
     restart.": `server/index.ts:3768`, `:3782`.
   - The repair rule "after a crash between the two writes, the correlated
     RoutineRun's terminal state wins": `server/index.ts:8765`.
   - `oneOnOneGoals.stop`: `server/index.ts:2761`, `:8579`.
   - "The team run ended before the lead reported an outcome.":
     `server/index.ts:4107`.
   - The 409 "pause or reassign this room's team-goal routine":
     `server/index.ts:3618`.
   - `continuingAfterFold`: `server/index.ts:7720`.
   - The queue row keeps `mode?: "chat" | "goal"`:
     `server/message-db.ts:217`.
   - `finishGoalRun`: `server/routines.ts:1348-1379`.

Checked, with no change of a goal fact:

- `03b9d8e9b9`, `c1d8777220` and `ad4bf6b8c8` change the line of a quiet
  "Run now" of a routine with checks (`nothingNewLine`,
  `server/routine-lines.ts`). The lines of `server/routines.ts` that they
  change are not goal code, and they replace lines one for one. A goal
  routine has no checks. The subject belongs to
  [`automations.md`](automations.md).
- `server/turn-context.ts` changed in this range (`fae1b3d895`,
  `52e796a492`, another worktree owns them). `FOLD_CONTINUATION` still
  comes after the text (`server/turn-context.ts:82-83`), so the order of
  P821 holds. The new `continuation` input comes only from
  `opts.coordination.resumed` (`server/index.ts:7719`, `:7729-7730`), not
  from a goal step.
- `git diff b73c43d5e eb9059671` of `server/routines.ts`,
  `server/routine-run-definition.ts`, `server/store.ts`,
  `server/coordinator.ts`, `server/runtime-coordinator.ts`,
  `server/runtime/types.ts`, `server/runtime/runtime.ts`,
  `server/host/peer-limit-resend.ts`, `server/routes/bot-messages.ts`,
  `server/routes/threads.ts` and `server/routes/channels.ts` has no added
  or removed line with `goal` or `goalRunId`. The reader searched these
  diffs. It did not read them. For the two routes, it also compared the
  hunk ranges with the goal branches at `b73c43d5e`
  (`server/routes/channels.ts:416-443`,
  `server/routes/bot-messages.ts:270-290` at `b73c43d5e`). No hunk falls in
  a goal branch or in the parse of `mentions`.
- `6a6b2e588c` adds a room line that tags only people: it returns before
  any bot replies, but only in chat mode (`server/index.ts:10672-10673`).
  A goal is not affected.
- `c08ab31bbb` adds `ResumeLimit` to the resume text of the runtime
  (`server/runtime/envelope.ts:252-262`, `:264`), `usageLimit` to the assignment
  row (`server/runtime/store.ts:58`) and `taskCreationKey`
  (`server/send-idempotency.ts:16-24`). The `goalRunId` field and the
  `sendId` match of a goal send did not change.
- `6087245787`, `3f0562e09e`, `3d311f3d8b`, `832e0d2ceb` and `fc2b726eba`
  change `server/index.ts` for routine reports, room posts and Needs you.
  No hunk has goal code.

## Changes up to `26a102f16` (v0.1.195)

This section covers `eb9059671` (the tag v0.1.193) to `26a102f16` (the tag
v0.1.195, published on 2026-12-04). Each line number in this section is at
`26a102f16`. The release notes of v0.1.194 and v0.1.195 have no item about
goals.

1. **No change to the goal loop, the card or the `/goal` command.** The
   only goal file that changed is a test. The answer of a room message that
   waits in the queue now has `at`
   (`server/group-goal-run.e2e.test.ts:1093`, train `8c372723c1`).
2. **Two facts of the border.**
   - The new speech and clip tools refuse a turn that a person did not
     start, and their text names "a room goal's coordinator"
     (`server/routes/speech-tools.ts:24`, `server/routes/video-tools.ts:27`,
     train `a4f3367465`). So a goal step makes no speech and no clip.
   - The room line that tags only people now also records who it reached
     (`teamMessages.noteReach(threadId, message.id, [])`,
     `server/index.ts:10666`). It still returns before a bot replies, and
     only in chat mode. A goal is not affected.
3. **Line moves of the section "Changes up to `eb9059671`".** That section
   keeps its lines at `eb9059671`. In `server/index.ts`, at `26a102f16`:
   `:7613` is `:7606`, `:10659-10661` is `:10652-10654`, `:10501` is
   `:10494`, `:10467` is `:10460`, `:3768` is `:3766`, `:3782` is `:3780`,
   `:8765` is `:8758`, `:2761` is `:2762`, `:8579` is `:8572`, `:4107` is
   `:4105`, `:3618` is `:3616`, `:7720` is `:7713`, `:7719` is `:7712`,
   `:7729-7730` is `:7722-7723`, and `:10672-10673` is `:10665-10666`.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section checks the notes of batches 20 and 21 that name this file.
Each line is at `68e42e6e61` (the tag v0.1.198). No goal file changed in
`26a102f16..68e42e6e61`: `server/group-goal-run.ts`,
`server/host/goal-turns.ts`, `server/host/one-on-one-goals.ts` and
`server/host/goal-cards.ts`. So no behaviour of a goal is new. Only cites
moved:

| Cite | Line at `68e42e6e61` |
|---|---|
| `server/host/cloud-lending-turns.ts:76-79` (at `eb9059671`, the check-back wake) | `:77-80` |
| `server/host/cloud-lending-turns.ts:74-80` (the table of section 2) | `:75-81` (the file has 253 lines) |
| `server/places/place-proxy.ts:68` (at `54a74441f`, the goals route) | `:74` |
| `server/index.ts:10652-10654` (at `26a102f16`, the goal lead) | `:10651-10653` |
| `server/index.ts:7713`, `:7712` (at `26a102f16`) | `:7712`, `:7711` |
| `server/index.ts:10494` (at `26a102f16`, the in-step retry) | `:10493` |
| `server/index.ts:8758` (at `26a102f16`, the repair rule) | `:8757` |
| `server/routines.ts:1348-1379` (`finishGoalRun`) | `:1339-1370` |

- The batch 21 note said that the lines of `cloud-lending-turns.ts` do not
  move. That is true at `2bd09a761d`. Commit `4f8ee4ec0d` (v0.1.198) then
  adds one import at `:7`, so each line after it moves by +1.
- `roomResponders` (`server/store.ts:217-239`) and the goal code of
  `server/routines.ts` did not change. Other code in both files changed.

## Changes up to `741b0e8684` (after v0.1.198)

This section covers `68e42e6e61` (the tag v0.1.198) to `741b0e8684`
(upstream `main`, 2026-12-07). The range has no release. Each line in this
section is at `741b0e8684`. No goal file changed:
`server/group-goal-run.ts`, `server/host/goal-turns.ts`,
`server/host/one-on-one-goals.ts`, `server/host/goal-cards.ts`,
`server/turn-context.ts`, `server/team-mentions.ts` and
`server/host/team-messages.ts` have no diff. So the goal loop, the card and
the `/goal` command did not change. Other worktrees own the commits below.
This file records only what they change at the border of a goal.

1. **A routine can run for several bots, but a goal routine cannot.**
   Commit `f412c1eb48` adds `botIds` to a routine
   (`server/routines.ts:60`) and one "lane" for each bot: one run for each
   bot at each time (`server/routine-lanes.ts:1-3`, at most 10 bots at
   `:9`). The input refuses several bots for each target that is not `bot`
   (`server/routine-input.ts:118-119`). So a `room-goal` routine keeps one
   bot and one lane. The scheduler now runs its checks for each lane
   (`server/routines.ts:1064-1079`). For a goal routine, the pause check
   still does not apply (`:1067`, `:1146`). A backup keeps `botIds` only
   when the routine has more than one bot (`server/team-backup.ts:133`).
2. **Two cards that are open at the same time in a goal routine run.**
   Commit `ee16de6edc` keeps each open request of a routine run in a list
   (`server/routine-waits.ts:39-49`). The answer to one request no longer
   ends the wait while another request is still open (`:58-76`,
   `server/routines.ts:1278-1284`). `handleRuntimeEvent` sends these events
   to a `room-goal` run too, unless its goal status is `needs-input` or
   `paused` (`server/routines.ts:1266-1273`). Before this commit, the run
   clock could count time as work while a second card still waited. The
   720-minute limit of a goal routine counts only work (section 4.4). So
   this fix applies to a goal routine run whose thread gets the card
   events. The routine side is in [`automations.md`](automations.md).
3. **Stale "Needs you" questions of a routine.** Commit `7b94f66a10` lets
   a later quiet run settle an older routine question
   (`server/automation-reports.ts:247-267`). This code runs only for the
   target `bot` (`:139`, `:419`, `:444`). A goal card is still not one of
   `CARD_ROWS` (`server/host/person-waits.ts:28`). So item 1 of the
   section "Changes up to `eb9059671`" is still true: a goal that ends
   `needs-input` does not show under Needs you (P1255).
4. **The goals route goes to a server of the person's own too.** Commit
   `c39e2af3fd` (behind a flag) lets the place proxy forward the same
   routes for a bot on a server of the person's own
   (`server/places/place-proxy.ts:19`). The goals route is one of them
   (`:76`). Before, only a bot in the person's Cloud went there.
5. **A file comment does not change a goal step.** Commit `3f823c0fb7`
   adds file comments. `continuingAfterFold` is now true for a turn after
   a compaction that is a card continuation, or that has no text and no
   file comment (`server/index.ts:7711`). A goal step is a card
   continuation, so the section "A goal step after a compaction" is still
   true. A goal through the bot API still refuses a message that points
   at a file (`server/routes/bot-messages.ts:281`).
6. **`/refine` does not reach a goal.** Commit `482be8c488` adds `/refine`
   to the bot route (`server/routes/bot-messages.ts:352`). The goal branch
   returns before it (`:279-290`).
7. **Line moves.** For a line at `68e42e6e61`:
   - `server/index.ts`: lines 453 to 5297 and 5311 to 8077 move by -1.
     Lines 5299 to 5309 move by -2. Other lines do not move. So the cites
     `:7712` and `:7711` of the batch 23 table are `:7711` and `:7710`.
     `:10651-10653`, `:10493` and `:8757` do not move.
   - `server/routes/bot-messages.ts`: the goal route `:272-283` is
     `:279-290`, `card_waiting` `:187` is `:191`, and `rewound: true`
     `:639` is `:684`.
   - `server/automation-reports.ts`: `:135` is `:139`, `:370` is `:419`,
     and `:392` is `:444`.
   - `server/places/place-proxy.ts:74` is `:76`.
   - `server/routines.ts`: `finishGoalRun` (`:1339-1370`) and
     `:1152-1158` do not move. `server/store.ts` has no line move.
   - `server/team-backup.ts`: the import of a message as text is `:170`,
     and the import of a routine as off is `:259-260`.
   - `server/team-backup.test.ts`: the test of the goal history as text
     is `:95-113` (`:83-101` at `68e42e6e61`). A new test of a routine
     with several bots is `:81-91`.
   - `server/message-db.ts`: lines after 220 move by +1. The goal lines
     `:12`, `:20` and `:217` (`mode`) do not move.

Problems of `changelog.md` section 5: no theme names item 2 exactly.
Before `ee16de6edc`, the time that a person took to answer a second open
card counted as work, so a goal routine run could reach its time limit and
stop while the person was still answering. No goal fact of this range is a
turn or a wait that does not end, work done two times, state lost at a
restart, or a reversal.

### Notes from other groups and worktrees (checked at `741b0e8684`)

- `shared/suggested-reply.ts` now has 80 lines (79 before). `cleanSuggestion`
  returns `null` when the cleaned line ends with `:` or `：`, because such a
  line is the model's lead-in to an answer, not a reply of the person
  (`shared/suggested-reply.ts:76-77`, `741b0e8684`). The cites `:30-34` and
  `:59` in section 4 keep their numbers.

## Changes up to `551b3a887f` (v0.1.199 and after)

This section covers `741b0e8684` to `551b3a887f` (upstream `main`,
2026-12-08). The tag v0.1.199 (`e096d48b4c`) is inside this range. Each
line in this section is at `551b3a887f`, unless it names another commit.

1. **No goal behaviour changed.** These commands show it:
   - `git log --oneline --no-merges --full-history 741b0e8684..551b3a887f
     -- 'server/*goal*' 'server/**/*goal*' 'shared/*goal*'
     'packages/phone-protocol/src/*goal*' server/turn-context.ts
     server/team-mentions.ts server/host/team-messages.ts
     server/message-db-goals.ts server/routes/threads.ts
     server/routes/channels.ts server/store.ts server/message-db.ts` gives
     no commit.
   - `git diff 741b0e8684 551b3a887f -- server shared packages` has no
     added or removed line that contains "goal". The one hit is a context
     line of a test of the bot box environment
     (`server/bot-box/env.test.ts`, `OMB_GOAL_WAIT_MAX_MS`).
   - `server/routes/bot-messages.ts` and `server/automation-reports.ts`
     have no commit in the range, so their cites do not move.
   - The release note of v0.1.199 has no item about goals
     (`announcements/releases.json:7-72`).
2. **A refusal beside a reply does not reach a goal routine run.** Commit
   `9ad7c8677e` (v0.1.199) renames the fact `blockedAfterReply` to
   `refusedAfterReply` (`server/routine-recovery.ts:40-44`). Now a no of
   the person on a card also completes a routine run, "partly done"
   (`server/routines.ts:1292-1293`). A goal routine does not get this
   rule. `handleRuntimeEvent` returns for a `room-goal` run at each
   `turn.completed`, before the "partly done" branch
   (`server/routines.ts:1262-1269`). The goal loop sets the end of a goal
   routine run through `finishGoalRun` (`:1335-1366`), and that function
   did not change.
3. **The account choice of a routine does not reach a goal routine.**
   Commit `379ab3015c` adds `accounts` to a routine. The input keeps
   `accounts` only with `checks` (`server/routine-input.ts:116`), and
   `checks` need the target `bot` (`:113`). A team backup leaves
   `accounts` out (`server/team-backup.ts:131`). So a `room-goal` routine
   has no `accounts`.
4. **The "waiting on you" state of a chat.** Commit `8dfc8b0f8d` changes
   `server/host/person-waits.ts`. A card now clears only the "waiting on
   you" state that it set itself (`:85-91`), and a start clears a stale
   state (`:168-182`). The goal card is still not one of `CARD_ROWS`
   (`:30`). So item 1 of "Changes up to `eb9059671`" is still true: a
   goal that ends `needs-input` does not show under Needs you (P1255).
5. **The goals route and a new bot on an own server.** Commit `b84219e765`
   (behind a flag) adds a route that makes a new bot on a server of the
   person's own (`server/places/place-proxy.ts:89-94`). The goals route
   is still one of the routes that the place proxy forwards (`:78`).
6. **Line moves.** For a line at `741b0e8684`:

   | Cite at `741b0e8684` | Line at `551b3a887f` |
   |---|---|
   | `server/index.ts:7711` (`continuingAfterFold`) | `:7710` |
   | `server/index.ts:7710` | `:7709` |
   | `server/index.ts:10651-10653` (the goal lead) | `:10650-10652` |
   | `server/index.ts:10493` (the in-step retry) | `:10492` |
   | `server/index.ts:8757` (the repair rule) | `:8756` |
   | `server/index.ts:2761` (`oneOnOneGoals.stop`), `:8571` | `:2760`, `:8570` |
   | `server/index.ts:3765`, `:3779` (refusal after a restart) | `:3764`, `:3778` |
   | `server/index.ts:4104` ("... before the lead reported an outcome.") | `:4103` |
   | `server/index.ts:3615` (the 409 for a lead of a team-goal routine) | `:3614` |
   | `server/index.ts:6254`, `:6283` (the lead-turn buffer, `-goal-text`) | `:6253`, `:6282` |
   | `server/routines.ts:1339-1370` (`finishGoalRun`) | `:1335-1366` |
   | `server/routines.ts:1340-1345` | `:1336-1341` |
   | `server/routines.ts:1152-1158` (the task of a goal routine) | `:1148-1154` |
   | `server/routines.ts:1261-1273`, `:1266-1273` | `:1257-1269`, `:1262-1269` |
   | `server/routines.ts:1278-1284` (`request.resolved`) | `:1274-1280` |
   | `server/routines.ts:1064-1079`, `:1067`, `:1146` | `:1060-1075`, `:1063`, `:1142` |
   | `server/routines.ts:60` (`botIds`) | `:60` (no move) |
   | `server/routine-input.ts:118-119` (several bots) | `:121-122` |
   | `server/team-backup.ts:133`, `:170`, `:259-260` | `:134`, `:171`, `:260-261` |
   | `server/team-backup.test.ts:81-91`, `:95-113` | no move |
   | `server/places/place-proxy.ts:76` (the goals route) | `:78` |
   | `server/places/place-proxy.ts:19` | no move |
   | `server/host/person-waits.ts:28` (`CARD_ROWS`) | `:30` |
   | `packages/phone-protocol/src/routines.ts:122` (720 minutes) | `:129` |
   | `announcements/releases.json:165` (the v0.1.186 goal line) | `:232` |

   Three older cites are wrong at `551b3a887f`, and the text now has a
   note at each one:
   - Section 3.11, item 7: `server/index.ts:15071-15086` (at `fcce0b6de`)
     is `:14733-14749`. Commit `2501e7f04d` moved the routes of routines,
     connectors and the soul and history of a bot out of
     `server/index.ts`, so the lines after them move by -235. The goal
     code is not in the moved routes.
   - Section 3.13, item 3: `server/routine-recovery.ts:166`, `:221` (at
     `fcce0b6de`) are `:168`, `:223`. They did not move in this range.
   - Sections 3.7 and 8 (P536): the v0.1.154 line
     (`announcements/releases.json:1237` at `fcce0b6de`) is not in the
     file at `741b0e8684` or at `551b3a887f`. The file now keeps 20
     releases, from v0.1.160 to v0.1.199.

Problems of `changelog.md` section 5: no goal fact of this range is a turn
or a wait that does not end, work done two times, state lost at a restart,
or a reversal. The rename of item 2 makes a routine run that a person
refused on a card end "partly done" and not failed. A goal routine run
keeps its own end rule.

### Notes from other groups and worktrees (checked at `551b3a887f`)

- The note of batch 24 on `cleanSuggestion` is in the section before. It
  holds: `shared/suggested-reply.ts` has no commit in this range.
- No report of batch 25 has a note for this file.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section covers `551b3a887f` to `3597bf62b6` (the release v0.1.201,
2026-12-10). The release v0.1.200 (`a475ee0999`) is inside this range.
Each line in this section is at `3597bf62b6`, unless it names another
commit.

1. **No goal behaviour changed.** These checks show it:
   - `git log --oneline --no-merges --full-history 551b3a887f..3597bf62b6
     -- 'server/*goal*' 'server/**/*goal*' 'shared/*goal*'
     'packages/phone-protocol/src/*goal*' server/turn-context.ts
     server/team-mentions.ts server/host/team-messages.ts
     server/message-db-goals.ts server/routes/threads.ts
     server/routes/channels.ts server/store.ts server/message-db.ts`
     gives 8 commits. None changes goal code: `181d94661c` (test speed),
     `3ae5232968` (subagents), `fc7eb31a5b`, `3e5879251c`, `2a11ff3dfe`
     (the SQLite stages), `40a8fdb3ae` (memory recall), `a884cb77c3`
     (cold load) and `fb29060054` (downloads). The goal files that match
     the patterns change only in their test set-up (item 5).
   - `git diff 551b3a887f 3597bf62b6 -- server shared packages` has no
     added or removed line of production code that contains "goal",
     except the new message kind `subagent` beside `goal.run`
     (`packages/phone-protocol/src/wire.ts`).
   - `server/places/place-proxy.ts`, `server/routine-recovery.ts`,
     `server/send-idempotency.ts` and the goal host modules have no
     commit in the range. The goals route is still forwarded
     (`server/places/place-proxy.ts:78`).
   - In `server/routines.ts` a goal routine is still never paused. Commit
     `cb448ef3c0` replaces the pause test with `lanesPaused`, and the
     `room-goal` target still skips it (`server/routines.ts:397`, `:409`,
     `:1029`, `:1108`).
2. **A page from the browser is not a goal.** Commit `72ec5f7865`
   (v0.1.201) lets a typed message carry a page from the browser
   (`server/routes/bot-messages.ts:250-251`). The goal branch refuses it
   with the 400 "a goal is a plain typed message"
   (`server/routes/bot-messages.ts:286-287`).
3. **An app tag is dropped from a goal with no error.** Commit
   `d60a95ba58` (v0.1.200) lets a message tag connected apps with `@`.
   The route checks the list before the goal branch
   (`server/routes/bot-messages.ts:256-257`). The goal branch does not
   refuse it and does not pass it on: `goals.start` gets only the text,
   the `sendId` and the sender (`:286-298`). Only a chat message keeps
   `apps` (`:439`). So a goal ignores the tagged apps, and the person is
   not told.
4. **A goal lead turn drops the events of subagents.** Commit
   `3ae5232968` (v0.1.201) shows the subagents that a bot starts, as
   `subagent.*` events. During the private turn of a goal lead, or a turn
   whose text may be a goal envelope, those events are dropped like the
   text and the images of that turn (`server/index.ts:6264`, beside
   `:6254-6263`). The lead's subagents do not show in the room.
5. **Test files moved.** Commit `181d94661c` splits
   `server/index.test.ts` and moves the fixtures to
   `server/testing/index-fixture.ts`. It also adds one line
   (`NODE_COMPILE_CACHE`) to the set-up of the goal end-to-end tests:
   - `server/group-goal-run.e2e.test.ts`: after line 203, each cite moves
     by +1 (for example `:1093` is `:1094`). `:173` does not move.
   - `server/group-goal-run-one-on-one.e2e.test.ts`: after line 111,
     each cite moves by +1 (`:140-172` is `:141-173`).
   - `server/group-goal-wait-cap.e2e.test.ts`: after line 74, each cite
     moves by +1 (`:136-175` is `:137-176`).
   - `server/room-roots.e2e.test.ts`: after line 346, each cite moves by
     +1 (`:498-524` is `:499-525`, `:526-548` is `:527-549`).
   - The restart test is `server/index.test.ts:247-275`; its durable cards
     are in `server/testing/index-fixture.ts:767` ("Goal orchestration is
     process-local"). The test of the lead protection is
     `server/index.test.ts:578-627`. The test of the computer wait ceiling
     is `server/index-4.test.ts:18-198`. These cites were at `fcce0b6de`
     and were already off at `551b3a887f`; the text has a note at each.
6. **Line moves.** For a line at `551b3a887f` (each found by its
   content):

   | Cite at `551b3a887f` | Line at `3597bf62b6` |
   |---|---|
   | `server/index.ts:7710` (`continuingAfterFold`), `:7709` | `:7699`, `:7698` |
   | `server/index.ts:10650-10652` (the goal lead) | `:10646-10648` |
   | `server/index.ts:10492` (the in-step retry) | `:10488` |
   | `server/index.ts:8756` (the repair rule) | `:8749` |
   | `server/index.ts:2760` (`oneOnOneGoals.stop`), `:8570` | `:2769`, `:8559` |
   | `server/index.ts:3764`, `:3778` (refusal after a restart) | `:3775`, `:3789` |
   | `server/index.ts:4103` ("... before the lead reported an outcome.") | `:4114` |
   | `server/index.ts:3614` (the 409 for a lead of a team-goal routine) | `:3625` |
   | `server/index.ts:6253`, `:6282` (the lead-turn buffer, `-goal-text`) | `:6244`, `:6274` |
   | `server/index.ts:14733-14749` (section 3.11, item 7) | `:14706-14722` |
   | `server/routines.ts:1335-1366` (`finishGoalRun`), `:1336-1341` | `:1332-1363`, `:1333-1338` |
   | `server/routines.ts:1148-1154` (the task of a goal routine) | `:1114-1120` |
   | `server/routines.ts:1257-1269`, `:1262-1269` | `:1254-1266`, `:1259-1266` |
   | `server/routines.ts:1274-1280` (`request.resolved`) | `:1271-1277` |
   | `server/routines.ts:1292-1293` (`refusedAfterReply`) | `:1289-1290` |
   | `server/routines.ts:1060`, `:1063`, `:1142` | `:1026`, `:1029`, `:1108` |
   | `server/routines.ts:60` (`botIds`) | `:63` |
   | `server/routine-input.ts:113`, `:116`, `:121-122` | `:122`, `:125`, `:132-133` |
   | `server/team-backup.ts:131`, `:134`, `:171`, `:260-261` | `:132`, `:135`, `:174`, `:265-266` |
   | `server/host/person-waits.ts:30` (`CARD_ROWS`), `:85-91`, `:168-182` | `:30`, `:88-94`, `:171-185` |
   | `packages/phone-protocol/src/routines.ts:129` (720 minutes) | `:155` |
   | `server/routes/bot-messages.ts:281` (a goal refuses a pointed pick) | `:287` |
   | `server/routes/bot-messages.ts:352` (`/refine`) | `:363` |
   | `server/routes/bot-messages.ts:279-290` (the goal branch) | `:285-298` |
   | `server/places/place-proxy.ts:78` | no move |

   `server/automation-reports.ts` (`c8201856b2`, `df758d5ba6`) and
   `server/host/person-waits.ts` (`c8201856b2`) change for the questions
   of routine reports and a push switch. The goal card is still not one of
   `CARD_ROWS` (`server/host/person-waits.ts:30`), so P1255 holds. Their
   older cites in this file were not mapped one by one. (Follow-up: they
   are mapped now in "Cited lines that move (follow-up)" below.)

Problems of `changelog.md` section 5: no goal fact of this range is a turn
or a wait that does not end, work done two times, state lost at a
restart, or a reversal. Item 3 is a small loss: an input of the person
(the app tags) is dropped with no word.

### Notes from other groups and worktrees (checked at `3597bf62b6`)

- `batch-26/engines/lead.md:100` ("a goal coordinator turn drops subagent
  events", `server/index.ts:6264`): applied as item 4, checked at
  `3597bf62b6`.
- No report of batch 25 has a note for this file.

### Cited lines that move (follow-up)

A second reader checked the older cites that the table of item 6 does
not name. The body of this file cites most paths at `fcce0b6de` (see the
header). The reader found each line by its content at the commit of the
cite and at `3597bf62b6`. A cite pinned to an older commit stays as
written, and the table gives the place of its code now. These paths have
no commit in `551b3a887f..3597bf62b6`, so their cites do not move in
this range: the goal files (`server/group-goal-run.ts`,
`server/host/goal-*.ts`, `server/host/one-on-one-goals.ts`,
`packages/phone-protocol/src/group-goal-run.ts`,
`server/message-db-goals.ts`), `server/routes/channels.ts`,
`server/turn-context.ts`, `server/resume-plan.ts`, `server/coordinator.ts`,
`server/runtime/runtime.ts`, `server/runtime/types.ts`,
`server/runtime/envelope.ts`, `server/routine-recovery.ts`,
`server/routine-bounds.ts`, `server/spend.ts`, `server/usage-caps.ts`,
`server/send-idempotency.ts`, `server/places/place-proxy.ts`,
`server/host/cloud-lending-turns.ts`, `server/host/peer-limit-resend.ts`,
`shared/department-mention.ts` and `shared/suggested-reply.ts`.

Code that changed behind a cite:

1. `directSendRefusal` first refuses with 409 `code: "restarting"` while
   the server waits to restart (`server/index.ts:7065`, commit
   `5cb1bf1b0d`, v0.1.198, before this range). A goal sent then gets
   that 409. Section 3.2, item 4, has a note.
2. `server/message-db.ts:472-480` (`workingGoalRunMessages`) moved to
   `server/message-db-goals.ts:29-34` before `551b3a887f`.
   `server/message-db.ts:22` exports it again. Section 3.11, item 2, has
   a note.
3. `server/harness/public-reply.ts:9-14` is `:9-15`. `savedReplyText`
   takes the bot id, and `publicReplyEvent` masks secrets in a
   `subagent.*` event (`:14`, `3ae5232968`, in this range). Section 3.6,
   item 3, has a note.
4. The kind list of a message has `subagent` beside `goal.run`
   (`packages/phone-protocol/src/wire.ts:445`, item 1 above).
5. `server/store.ts:900` names the fallback text "<product> restarted
   before this goal finished.", but at `fcce0b6de` that text is on
   `:901`. At `3597bf62b6` it is `:887`.

`server/index.ts`, cited at `fcce0b6de`:

| Code | Cited | At `3597bf62b6` |
|---|---|---|
| `directSendRefusal` (item 1) | `:7085-7092` | `:7065-7072` |
| `StartGroupTurnOptions` and `startGroupTurn` | `:10566-10584` | `:10532-10550` |
| A requested lead must be an active member | `:10599-10604` | `:10565-10570` |
| The lead | `:10681-10684` | `:10646-10649` |
| No page picks and no automatic routing in goal mode | `:10606-10607`, `:10674`, `:10693` | `:10572-10573`, `:10639`, `:10661` |
| The card, then the queue of the thread | `:10744-10746`, `:10747-10748` | `:10707-10709`, `:10710-10711` |
| An earlier speaker is still stopping | `:10750-10758` | `:10713-10721` |
| "The team run ended before the lead reported an outcome." | `:4100-4101` | `:4113-4114` |
| A queued goal keeps `mode` | `:10847` | `:10810` |
| `goalTurns.begin` for a lead step | `:10488` | `:10454` |
| The lead-turn buffer and its comment | `:6260-6279`, `:6260` | `:6244-6263`, `:6244` (the `subagent.*` drop is `:6264`) |
| The `-goal-text` item | `:6280-6295` | `:6265-6280` |
| The envelope out of a stored bot line | `:6369` | `:6353` |
| A lead turn adds nothing to room memory | `:5257` | `:5247` |
| Files that a lead turn parks are discarded | `:6342` | `:6326` |
| `canStart` of the one-on-one goals | `:3506-3508` | `:3504-3506` |
| A goal step begins its own root | `:7635-7640` | `:7603-7608` |
| A room step carries `goalRunId` | `:9785` | `:9748` |
| The runtime never parks a goal step | `:1957-1966` | `:1960-1969` |
| No computer selection for a goal step | `:7645` | `:7613` |
| The engine fallback begins a new root | `:8456-8461` | `:8425-8430` |
| `oneOnOneGoals.stop` | `:2760` | `:2769` |
| `cancelGroupTurnOperations` (the room Stop) | `:4370-4391` | `:4388-4409` |
| `assertWithinBudget`, direct and room | `:7472`, `:9591` | `:7455`, `:9559` |
| A room step at the spend limit | `:10411-10432` | `:10377-10398` |
| The room operation with `goalRun` | `:3467-3471` | `:3477-3481` |
| The refusal after a restart | `:3776-3778`, `:3790-3792` | `:3774-3776`, `:3788-3790` |
| The 409 for the lead of a team-goal routine | `:3613-3628` | `:3611-3626` |
| The room step (section 7) | `:10454-10563` | `:10420-10529` |

The other paths:

| Path | Cited (commit) | At `3597bf62b6` |
|---|---|---|
| `server/store.ts` | `:892-911`, `:892-916`, `:892-933`, `:912-916`, `:920` (`fcce0b6de`) | `:878-897`, `:878-902`, `:878-919`, `:898-902`, `:906` |
| `server/store.ts` | `:1216-1224` (`setActiveLeaf`), `:224`, `:225-227` (`54a74441f`) | `:1205-1213`, `:225`, `:226-228` |
| `server/store.ts` | `roomResponders`: `:217-239` (`eb9059671`, `68e42e6e61`), `:224-233` (`238f2c67e`), `:217` (`fa1a92378`) | `:218-240` |
| `server/message-db.ts` | `:52-61` (the `messages` table), `:71-72` (`messages_goal_run`), `:209` (`mode`) (`fcce0b6de`) | `:57-66`, `server/message-db-goals.ts:10`, `:205` |
| `server/message-db.ts` | `:27-28`, `:77`, `:558-566`, `:217` (`eb9059671`) | `:29-30`, `:79`, `:545-553`, `:205` |
| `server/message-db.ts` | `:12`, `:20`, `:217` (`741b0e8684`) | `:12`, `:22`, `:205` |
| `packages/phone-protocol/src/wire.ts` | `:443`, `:488-489`, `:552-553` (`fcce0b6de`) | `:445`, `:491-492`, `:557-558` |
| `server/routes/threads.ts` | `:154-167`, `:157`, `:158-160`, `:162-163`, `:164-165` (`54a74441f`) | `:170-183`, `:173`, `:174-176`, `:178-179`, `:180-181` |
| `server/automation-reports.ts` | `:135`, `:370`, `:392` (`eb9059671`) | `:143`, `:423`, `:448` |
| `server/automation-reports.ts` | `:247-267`, `:139`, `:419`, `:444` (`741b0e8684`) | `:251-271`, `:143`, `:423`, `:448` |
| `server/routes/bot-messages.ts` | `:245-258`, `:246`, `:248`, `:249`, `:250-251`, `:252-255`, `:256-257` (`fcce0b6de`) | `:284-298`, `:285`, `:287`, `:288`, `:289-290`, `:291-294`, `:296-297` |
| `server/routes/bot-messages.ts` | `:172-186`, `:228-230`, `:228-234`, `:280` (`e1cc6a290`) | `:180-194`, `:239-241`, `:239-245`, `:295` |
| `server/routes/bot-messages.ts` | `:621-623` (`54a74441f`), `:684`, `:191` (`741b0e8684`) | `:695-697`, `:697`, `:193` |
| `server/team-backup.ts` | `:36-52`, `:105-110`, `:220-221`, `:252-255` (`fcce0b6de`) | `:37-53`, `:107-112`, `:226-227`, `:258-261` |
| `server/routines.ts` | `:52-53`, `:108-111`, `:376-386`, `:1172-1191`, `:1350-1362`, `:1374-1379`, `:1382-1385` (`fcce0b6de`) | `:55-56`, `:114-117`, `:326-336`, `:1138-1157`, `:1347-1359`, `:1371-1376`, `:1379-1382` |
| `server/routines.ts` | `:1349-1354`, `:1363-1367`, `:1161-1167` (`eb9059671`) | `:1333-1338`, `:1347-1351`, `:1114-1120` |
| `server/host/person-waits.ts` | `:28`, `:31-33`, `:38-49`, `:39`, `:45`, `:62-70` (`eb9059671`) | `:30`, `:33-35`, `:43-54`, `:44`, `:50`, `:68-76` |
| `server/harness/public-reply.ts` | `:9-14`, `:9-11` (`fcce0b6de`) | `:9-15`, `:9-11` |
| `announcements/releases.json` | `:87` (`e1cc6a290`), `:232` (`551b3a887f`) | `:286` |
| `server/runtime/store.ts`, `server/cloud-lending.ts`, `docs/runtime-contract.md` | `:52`, `:58`; `:18-23`; `:144` | no move |

The cites of `server/routines.ts` at `:1148-1155`, `:1262-1269`,
`:1289` and `:1335-1366` have the same code as the rows of item 6
(`:1114-1121`, `:1259-1266`, `:1286`, `:1332-1363`). The test files and
`packages/phone-protocol/src/routines.ts` are in items 5 and 6. The cites
of `server/index.ts` pinned to `238f2c67e`, `54a74441f`, `eb9059671` or
`26a102f16` stay as written.

## 2. Files read completely

### 2.1 The loop and the wire types (reader goal-run-core)

| File | Lines | Read |
|---|---|---|
| `server/group-goal-run.ts` | 429 | all |
| `server/group-goal-run.test.ts` | 395 | all |
| `shared/group-goal-run.ts` | 1 | all |
| `packages/phone-protocol/src/group-goal-run.ts` | 28 | all |
| `packages/phone-protocol/src/wire.ts` | 1000 | 20-35, 425-500, 535-570 (each `goal` hit) |

### 2.2 The host modules (reader host-glue)

| File | Lines | Read |
|---|---|---|
| `server/host/goal-cards.ts` | 171 | all |
| `server/host/goal-turns.ts` | 99 | all |
| `server/host/one-on-one-goals.ts` | 230 | all |
| `server/host/one-on-one-goals.test.ts` | 136 | all |
| `server/host/peer-limit-resend.ts` | 207 | all |
| `server/host/usage-cap-gate.ts` | 189 | all |
| `server/harness/public-reply.ts` | 17 | all |
| `server/coordinator.ts` | 282 | 1-150 (the only `goal` hits are 80 and 90) |

### 2.3 The server wiring (reader server-wiring)

| File | Lines | Read |
|---|---|---|
| `server/index.ts` | 15253 | 215-236, 1950-2000, 2755-2762, 3455-3520, 3605-3630, 3765-3795, 3878-3890, 4090-4200, 4300-4410, 4955-4980, 5250-5262, 6240-6300, 6336-6346, 6364-6372, 7085-7092, 7428-7436, 7630-7646, 8450-8462, 8538-8548, 8570-8600, 8650-8735, 8770-8810, 9400-9460, 9780-9788, 10255-10268, 10400-10440, 10450-10860, 11930-11937, 15060-15090 (all 137 hits of `goal` or `spendCap`) |
| `server/routes/bot-messages.ts` | 875 | 135-142, 195-275 |
| `server/store.ts` | 2255 | 28, 880-945 |
| `server/message-db.ts` | 1000 | 1-100, 195-225, 465-490 |
| `server/runtime/runtime.ts` | 936 | 20-60, 155-180 |
| `server/runtime/store.ts` | 384 | 40-60 |
| `server/runtime/types.ts` | 402 | 85-105 |
| `server/runtime-coordinator.ts` | 773 | 100-120, 360-392 |
| `server/team-backup.ts` | 271 | all |
| `server/team-backup-words.ts` | 29 | all |

### 2.4 The spend cap and the routine side (reader spend-cap-and-routines)

| File | Lines | Read |
|---|---|---|
| `server/spend.ts` | 122 | all |
| `server/routine-recovery.ts` | 295 | all |
| `server/routine-run-limits.ts` | 25 | all |
| `server/routine-bounds.ts` | 184 | all |
| `server/spend-cap-api.test.ts` | 307 | all |
| `server/spend-cap-goal.e2e.test.ts` | 149 | all |
| `server/routines.ts` | 1553 | 100-115, 240-285, 370-392, 686-735, 845-870, 1052-1078, 1136-1215, 1255-1300, 1330-1420 |

### 2.5 The end-to-end tests (reader e2e-tests)

| File | Lines | Read |
|---|---|---|
| `server/group-goal-run.e2e.test.ts` | 1133 | all |
| `server/group-goal-run-one-on-one.e2e.test.ts` | 266 | all |
| `server/group-goal-wait-cap.e2e.test.ts` | 259 | all |

### 2.6 The UI (reader ui)

| File | Lines | Read |
|---|---|---|
| `src/components/GoalRunCard.tsx` | 119 | all |
| `src/components/GoalRunCard.test.ts` | 77 | all |
| `src/components/RichMessageRow.tsx` | 74 | all |
| `src/components/sidebar-preview.ts` | 112 | all |
| `shared/suggested-reply.ts` | 79 | all |
| `src/components/GroupView.tsx` | 625 | 1-60, 140-300, 340-440, 560-625 |
| `src/state/store.tsx` | 3258 | 112-140, 625-675, 1169-1215, 1275-1320, 1630-1665, 1728-1782, 2215-2250, 2300-2420, 2567-2610, 2706-2730, 2798-2815, 3030-3062 |
| `src/locales/en.json` | 12251 | 455-474, 3084-3094, 3172-3190, 5609-5619, 5944-5949, 8896-8926, 9245-9254, 10110-10113, 10140-10178 |
| `src/lib/composer-commands.ts` | 68 | 1-60 |

### 2.7 Other tests (reader other-tests)

| File | Lines | Read |
|---|---|---|
| `server/decider/auto-room-compat.test.ts` | 145 | all |
| `server/index.test.ts` | 15166 | 540-600, 755-845, 1600-1650, 1935-2010, 3985-4160 |
| `server/routines.test.ts` | 4561 | 1-125, 236-262, 575-600, 1185-1200, 2505-2780, 2900-2930, 3080-3285, 4090-4112, 4540-4561 |
| `server/team-backup.test.ts` | 448 | 1-90, 200-225 |
| `server/group-tasks.test.ts` | 265 | 95-200 |
| `server/routine-recovery.test.ts` | 549 | 1-60, 115-150, 260-300 |
| `server/room-roots.e2e.test.ts` | 667 | 1-40, 120-145, 455-560, 615-667 |
| `server/room-quoted-replies.e2e.test.ts` | 301 | 1-80, 230-301 |
| `server/routes/bot-messages.test.ts` | 825 | 365-380, 498-512, 765-780 (no goal test) |
| `scripts/testing/store-read-ratchet.test.ts` | 222 | 1-30, 55-80 |

### 2.8 Documents and history (reader plan-docs)

| File | Lines | Read |
|---|---|---|
| `docs/plans/2026-09-02-goal-mode-v2.md` | 197 | all |
| `docs/runtime-contract.md` | 144 | all |
| `docs/verification/group-local-vm.md` | 113 | all |
| `apps/docs/content/docs/features/automation.mdx` | 71 | all |
| `docs/verification/room-coordination.md` | 506 | 1-20, 80-140, 340-375, 440-460 |
| `docs/plans/2026-09-14-phase-0-foundation.md` | 448 | 1-20, 40-70, 200-245, 380-448 |
| `announcements/releases.json` | 1341 | 860-900, 1150-1250 (the only `goal` hits are 884 and 1237) |

The reader also read the commit messages and `git show --stat` of
`ed69ac676`, `ac41eb814`, `4af05e7e7`, `cd67a5575`, `bd59135ec`,
`2c4e5b70d`, `cbfb7a94a`, `12fc6ce7c`, `d97559347`, `5598f8811`,
`7eaaac9c7`, `ee98c5149`, `ec5c9ed0f`, `4793c9bce` and `0049316e0`.

### 2.9 Claims that the lead checked against the code

| Claim | Where | Result |
|---|---|---|
| 13 turns, 30-minute wait cap with a 1 s floor, 3 exhausted waits | `server/group-goal-run.ts:6-9` | agrees |
| A transient step gets one retry. A spend cap refusal gets none | `server/group-goal-run.ts:295-305` at `e1cc6a290` | agrees |
| A worker that is busy or parked counts as one exhausted wait. At 3, the run ends `blocked` | `server/group-goal-run.ts:405-418` | agrees |
| After the loop: `limit-reached`, "Paused at the 13-turn safety limit" | `server/group-goal-run.ts:426-428` | agrees |
| One-on-one: one deadline for the busy wait and the lost-slot retries | `server/host/one-on-one-goals.ts:105-137` | agrees |
| One-on-one: `turnCount` goes up only after `startTurn` resolves | `server/host/one-on-one-goals.ts:146` | agrees |
| One goal for each chat, refusal 409 | `server/host/one-on-one-goals.ts:171-173` | agrees |
| The `finally` ends a card that is still working as `failed` | `server/host/one-on-one-goals.ts:202-207` | agrees |
| Room step: after a lost claim race, a bot that is busy again gets a new wait with a new 30-minute timer. The step has no total deadline | `server/index.ts:10470-10538`, `:4164-4187`, `:9542-9546` at `238f2c67e` (changed in v0.1.187) | agrees. This is a new finding (section 8, P538) |
| The room composer's Stop ends a room goal | `src/components/Composer.tsx:445-447` at `238f2c67e` (changed in v0.1.187), `server/index.ts:4370-4391` | agrees |
| A restart rerun of a goal step is refused | `server/index.ts:3776-3778`, `:3790-3792` | agrees |
| At start, each `working` card is closed. A routine run result wins | `server/store.ts:892-933`, `server/index.ts:8787-8810` at `238f2c67e` (changed in v0.1.187) | agrees |
| `finish` of a card runs once, and settles the routine run before the card | `server/host/goal-cards.ts:94-110` | agrees |
| A room goal run never adds `turn.completed` cost to its routine run | `server/routines.ts:1262-1269`, `:1289` | agrees |
| `finishGoalRun` saves with `saveLater`, not at once | `server/routines.ts:1335-1366`, `failRun` at `:1382-1385` | agrees |
| The goal route on the bot route | `server/routes/bot-messages.ts:245-258` | agrees |
| The lead-turn guard keeps a discarded turn for 5 minutes | `server/host/goal-turns.ts:13` | agrees |
| The separate one-on-one engine was deleted, 1,087 lines | commit `d97559347` | agrees |
| Only a one-on-one card has a Stop button | `src/components/GoalRunCard.tsx:98-119` | agrees |
| No code sets a goal to `paused` | `git grep` of `server`, `shared` and `packages` for a finish or status of `"paused"` | agrees (no hit outside tests) |

### 2.10 The update to `eb9059671` (v0.1.193)

The reader read the whole backend diff of `ad4bf6b8c8`, `c1d8777220`,
`03b9d8e9b9`, `25bc1410b6`, `93ed15d797`, `19699b33f6` and `19fe17442e`.
It read `shared/department-mention.ts` of `6a6b2e588c`, and
`server/runtime/envelope.ts`, `server/runtime/store.ts` and
`server/send-idempotency.ts` of `c08ab31bbb`. It read the `server/index.ts`
diff of `6087245787`, `3f0562e09e`, `3d311f3d8b`, `832e0d2ceb` and
`fc2b726eba`, and the file list of `3261c3d7de`, `99c63978ca`,
`3e1006ec6d`, `d0bc0b7d8f`, `b80ca948f1` and `398538b44c`. The lines are
at `eb9059671`.

| File | Lines | Read |
|---|---|---|
| `server/host/person-waits.ts` | 191 | all |
| `shared/department-mention.ts` | 71 | all, through the diff and `:25-71` |
| `server/message-db.ts` | 992 | 10-30, 70-80, 210-220, 550-567 |
| `server/automation-reports.ts` | 415 | 129-152, 255-415 |
| `server/routines.ts` | 1544 | 1150-1200, 1340-1380, and the lines of a `git grep room-goal` |
| `server/host/goal-cards.ts` | 171 | 90-146 |
| `server/host/one-on-one-goals.ts` | 230 | 110-135 |
| `server/index.ts` | 15152 | 7585-7615, 7712-7732, 10433-10773 (compared with `54a74441f`), and one line for each goal text of item 4 |
| `server/turn-context.ts` | 99 | the diff `b73c43d5e..eb9059671`, `:80-84` |
| `server/cloud-lending.ts`, `server/host/cloud-lending-turns.ts` | 223, 248 | the diffs, `:18-24`, `:74-80` |
| `server/peer-provenance.ts` | not counted | 51-58 (`continuedOrigin`) |

## 3. How it works

### 3.1 Start a goal from the composer

1. The composer reads `/goal <text>` with `/^\/goal(?:\s+([\s\S]*))?$/i`
   (`src/lib/composer-commands.ts:45-48`). The rest of the text is the goal.
2. When the person picks `/goal` from the command menu, the composer stays
   empty and changes its mode to goal: "/goal only flips the composer's
   mode" (`src/lib/composer-commands.ts:55-58` at `238f2c67e`) (changed in v0.1.187). The
   command menu now also has the thread commands `/compact` and `/context`
   (`src/lib/composer-commands.ts:3-6` at `238f2c67e`, commit `e975031fd`) (changed in v0.1.187).
3. A room uses the help text "Keep a team working until the goal is
   complete". A one-on-one chat uses "Keep this bot working until the goal
   is complete" (`src/locales/en.json:3090-3091`). The switch is "Finish
   together" or "Work until done" (`:3175-3178`).
4. A room send is `POST /api/groups/<id>/messages` with `mode` always set
   (`src/state/store.tsx:2577-2585`). A one-on-one send is
   `POST /api/bots/<id>/messages` with `mode: "goal"` only in goal mode
   (`src/state/store.tsx:2341`).
5. The draft of each task keeps its mode (`src/lib/drafts.ts:128-136`).

### 3.2 Start a one-on-one goal: the server

1. The route accepts `mode` only as absent, `"chat"` or `"goal"`. Other
   values give 400 "mode must be chat or goal"
   (`server/routes/bot-messages.ts:246`).
2. A goal must be plain typed text. A guarded send, a widget press, an app
   message or a pointed pick gives 400 "a goal is a plain typed message"
   (`:248`). Since v0.1.201 a page from the browser gives the same 400
   (`server/routes/bot-messages.ts:287` at `3597bf62b6`; section "Changes
   up to `3597bf62b6`", item 2).
3. The thread must be a task of this bot, else 404 (`:249`).
4. `directSendRefusal` runs (`:250-251`). It gives 409 `code: "spend_cap"`
   when the monthly spend limit or a usage cap stops the turn, and 409 for a
   moved bot (`server/index.ts:7085-7092`). (Changed in v0.1.198, commit
   `5cb1bf1b0d`: it first gives 409 `code: "restarting"` while the server
   waits to restart, `server/index.ts:7065` at `3597bf62b6`. See "Changes
   up to `3597bf62b6`", "Cited lines that move (follow-up)".)
5. Idempotency: a `sendId` that matches a stored line with the same text and
   mode returns 202 with that line, and no second goal starts. A `sendId`
   that belongs to another line, or to the same line in another mode, gives
   409 "sendId already belongs to another message" (`:252-255`,
   `server/send-idempotency.ts:19-37`).
6. `goals.start` (`server/host/one-on-one-goals.ts:168-209`):
   1. The bot and its task must exist, else 404 (`:170`).
   2. If a goal is live in this thread, it gives 409
      `serverError.goal.alreadyRunning`: "A goal is already running in this
      chat. Stop it before starting another." (`:171-173`,
      `src/locales/en.json:10112`).
   3. It stores the person's line with `channelMode: "goal"` (`:174-181`).
   4. It posts the card with `runId` = the routine run id, or
      `goal-<time in base 36>-<uuid>` (`:183-187`).
   5. It starts `runGoalRun` with `solo: true` and `members: [bot]`, and does
      not wait for it (`:190-201`).
   6. If the loop throws, the card ends `failed` with the error text
      (`:202`). In all cases, a `finally` ends the card `failed` with "The
      goal run ended before the bot reported an outcome." This does nothing
      when the card has already ended, because `finish` runs only one time
      (`:203-207`, `server/host/goal-cards.ts:94-95`).
7. The route answers 202 with the person's line (`:256-257`).

### 3.3 Start a room goal: the server

1. The room route accepts `mode` as `"chat"` or `"goal"`. A goal in a
   bot-to-bot room gives 400 "goal mode is available in team channels, not
   bot-to-bot channels". A pointed goal gives 400
   (`server/routes/channels.ts:416-421`, `:443`).
2. The route checks the monthly spend limit before the send and gives 409
   `code: "spend_cap"` (`server/routes/channels.ts:431-434`).
3. `startGroupTurn(..., channelMode = "goal", ...)` (`server/index.ts:10566-10584`):
   1. The goal members are the members that are not hidden, not held in
      this room, and not at home in another place of the person
      (`server/room-routing-members.ts:8-11`).
   2. A requested lead must be an active member, else 409 (`:10599-10604`).
   3. The lead is: the requested lead, else the first goal member that the
      text @mentions, else `selectGroupGoalCoordinator` (`:10681-10684`).
      At `fa1a92378` the mentions also read `@all` as `@everyone` and
      `@<department name>` as each member of that department
      (`server/store.ts:217` and after, commits `24fe68460` and
      `158da34ee`). So `@all` makes the first goal member the lead, and a
      department tag makes the first mentioned member the lead
      (`server/index.ts:10673-10675`) (changed after v0.1.187).
      That function uses the room's default responder if it is active, then
      the first Chief of Staff, then the first active member
      (`server/group-goal-run.ts:171-183`). Correction (changed in
      v0.1.190): "the first goal member that the text @mentions" is not
      complete. With `@everyone` or `@all`, the lead is the first goal
      member in room order, and the default responder and the Chief of
      Staff are skipped. With a department tag and no bot named by its
      name, the lead is the first member of that department. A bot named
      by its name comes first in any position (`server/index.ts:10666-10669`;
      `server/store.ts:224-227`; `server/group-goal-run.ts:179-190` at
      `54a74441f`). `@everyone` did this before v0.1.190 too. See the
      section "Changes up to `54a74441f`", item 1.
   4. In goal mode, page picks and automatic routing are off
      (`:10606-10607`, `:10674`, `:10693`).
   5. It posts the card at once, before the room queue runs
      (`:10744-10746`).
   6. It puts the run on the queue of the thread (`:10747-10748`). If an
      earlier speaker is still stopping, the run ends there. The card
      ends `failed` with "The team run ended before the lead reported an
      outcome." (`:10750-10758`, `:4100-4101`).
4. A goal that the person sends while the room is busy waits in the queue
   with its mode. The queue row keeps `mode` (`server/message-db.ts:209`,
   `server/index.ts:10847`).
5. If the chosen lead is paused, the run ends `blocked` with 0 turns. It
   does not choose another lead. A member held in the room is never the
   lead, even with an @mention (`server/room-quoted-replies.e2e.test.ts:260-300`).

### 3.4 The goal loop: `runGoalRun`

The loop is in `server/group-goal-run.ts:300-429`. It reads and changes only
what the host gives it in `GoalRunDeps` (`:272-286`).

1. The loop runs while the run is not cancelled and
   `turnCount < maxTurns` (`:313`).
2. **The lead's step.** The loop builds the lead's prompt and runs the step
   with one retry (section 3.5) (`:314-325`). The prompt
   (`:195-227`) has:
   - "You are working alone toward a bounded goal." (solo), or "You are
     the lead coordinator for a bounded team goal run.".
   - the goal, and for a team, the members with their ids.
   - "This is turn N of M; R turn(s) remain after this one."
   - a "Harness note" line when the loop has one. Since v0.1.186 the note
     can also be the note of a malformed reply (step 5).
   - "Do not claim completion unless the requested deliverable or answer is
     present in the conversation.".
   - an example envelope, and "Never mention, quote, or explain the control
     envelope in your human-facing text."
3. If the run was cancelled during the step, the loop stops and does not
   write the card. The code that stopped the run owns the end status
   (`:326`).
4. The loop reads the outcome of the lead's step:
   - `unavailable`: `blocked`, "<lead> is not available." (`:327-330`)
   - `spend_capped`: `blocked`, with the cap text. No retry (`:331-334`).
   - `busy`: `blocked`, "<name> stayed busy for N minute(s) — send the goal
     again when they are free." A busy lead ends the run at once
     (`:335-341`).
   - `parked` (waits for a computer): `blocked`, "... — send the goal again
     when the computer is free." (`:342-348`)
   - any other outcome that is not `settled`: `failed`, "<lead> could not
     complete the coordination step" (`:349-353`).
5. The loop reads the decision from the reply (section 3.7). No valid
   decision: `blocked`, "<lead> did not provide a valid next-step
   decision." (`:355-359`). A reply with no envelope never counts as done.
   **Since v0.1.186** the loop asks the lead again first. The third miss in
   a row, or a miss on the last turn, ends the run `blocked` with "...
   after N replies." (`server/group-goal-run.ts:363-377` at `e1cc6a290`).
   See the section "Changes up to `e1cc6a290`".
6. `completed`, `needs-input` or `blocked`: the run ends with that status and
   the `detail` of the decision (`:360-363`).
7. `continue` on the last turn: the loop leaves, and the run ends
   `limit-reached` (`:364`, `:426-428`).
8. The loop finds the `next` member by exact id, or by exact name when only
   one active member has that name. It removes a leading `@` and ignores
   case. It never matches a prefix (`:185-193`). No match: `blocked`, "<lead>
   selected a teammate who is not an active member of this channel."
   (`:366-370`). The loop reads the member again from the store. A member
   that is gone or hidden now gives `blocked` (`:371-375`).
9. **No-progress guard.** The key is the member id and the instruction, in
   lower case with spaces made one. The third same key gives `blocked`,
   "The team repeated the same assignment three times without resolving the
   goal." (`:246-248`, `:376-382`)
10. **Solo continue.** In a one-on-one goal, `next` is the bot itself. The
    loop keeps the note "Your next step: <instruction>" for the next lead
    prompt, and goes to step 1. There is no worker step (`:383-386`).
11. **The worker's step.** The worker prompt has the goal, the lead's name,
    the lead's instruction as the assignment, and "team turn N of M". It
    says: "Do not invent a new orchestration protocol or emit an
    openmaus-goal control envelope." (`:236-251` at `e1cc6a290`, `:406-413` at `e1cc6a290`)
12. The loop reads the outcome of the worker's step:
    - `unavailable` or `spend_capped`: `blocked`, as for the lead
      (`:397-404`).
    - `busy` or `parked`: one more exhausted wait. At 3: `blocked`,
      "Teammates stayed busy past the wait limit 3 times — try again when
      the team is free." Below 3: an activity line "<reason> — asking <lead>
      to reassign", and a harness note for the lead: "... could not take the
      assignment "<instruction, 160 characters>". Reassign it to another
      available member, do it yourself if you can, or report blocked."
      (`:405-418`)
    - not settled, or an empty reply: `failed`, "<worker> could not return a
      result to <lead>" (`:419-423`).
    - settled with text: go to step 1. The loop does not give the worker's
      reply to the lead. The lead reads it in the conversation: "Use the
      conversation as the progress ledger." (`:216-218`)
13. After the loop, if the run is not cancelled and not ended, it ends
    `limit-reached`: "Paused at the 13-turn safety limit. Send the goal again
    to continue with a fresh bounded run." (`:426-428`)

Turn count: in a team, one cycle is the lead and one worker, so two turns.
The limit 13 is odd, so the last turn is always the lead's
(`:6-7`). A solo run uses one turn for each cycle (`server/group-goal-run.test.ts:175-183`).

### 3.5 One retry for a transient step

1. A transient outcome is `provider_failed`, `dispatch_failed`, `stalled` or
   `timed_out` (`server/group-goal-run.ts:289`).
2. The comment says: "spend_capped is deliberately absent: a cap refusal is
   deterministic." (`:288`)
3. After a transient outcome, and if the run is not cancelled, the loop
   writes "{name}'s turn did not settle ({why}) — retrying once." on the
   card, and runs the same step one more time (`:291-297`,
   `src/locales/en.json:10143`).
4. The second result is final. The retry costs a turn
   (`server/group-goal-run.e2e.test.ts:1044-1045`: a provider crash gives
   `failed` with `turnCount: 2`).
5. The retry runs the same instruction again. Nothing checks whether the
   first attempt already did work outside the chat (see section 8, P540).

### 3.6 The private text of the lead

The envelope must never reach the person. Three guards do this.

1. **The lead-turn guard** (`server/host/goal-turns.ts`). The host calls
   `begin(threadId)` only for a lead step (`server/index.ts:10488`,
   `server/host/one-on-one-goals.ts:115`). While a lead turn is open:
   1. Each `assistant_text` item of that turn goes into a buffer and is not
      sent. Images and streamed deltas of the lead are dropped
      (`server/index.ts:6260-6279`). The comment says: "a model can split
      the private envelope across items, so item-by-item sanitizing would
      leak it" (`:6260`).
   2. At `turn.completed`, the host joins the buffer, removes the envelope,
      removes secrets, and sends the rest as one new item with the id
      `<eventId>-goal-text` (`:6280-6295`).
   3. An event maps to a lead turn by its `turnId`. An event with no
      `turnId` maps only when exactly one lead turn is open. If not, the
      text stays private: it "fails closed" (`server/host/goal-turns.ts:37-65`).
   4. A lead turn that ended `timed_out` or `stalled` stays as a discard
      guard for 5 minutes. Its late text is dropped, and its provider turn
      id is retired at once (`:13`, `:50-51`, `:73-87`).
2. **The stored text.** Before the host stores a bot line that has the tag,
   it removes each envelope (`server/index.ts:6369`).
3. **The public reply.** `savedReplyText` removes the envelope from each
   finished `assistant_text` item that goes to clients
   (`server/harness/public-reply.ts:9-14`). (At `3597bf62b6` this is
   `:9-15`. `savedReplyText` also takes the bot id for the mask of the
   Vault, and a `subagent.*` event gets only the secret mask (`:14`,
   commit `3ae5232968`, v0.1.201). See "Changes up to `3597bf62b6`",
   item 4.)

`visibleCoordinatorText` removes each envelope, plain or with an escaped
close tag. It cuts an open tag with no close tag to the end of the text:
"Never expose a half-written control marker or JSON fragment"
(`server/group-goal-run.ts:41-68`). Since commit `ec5c9ed0f` (2026-11-11),
the host removes the envelope from every reply of the bot. Before, a lead
turn that a teammate's result woke could show the envelope to the person.

A lead turn does not add to the room memory (`server/index.ts:5257`). Files
that a lead turn parks are discarded (`:6342`).

### 3.7 Read the decision

`parseGroupGoalDecision(text)` (`server/group-goal-run.ts:141-169`):

1. Find the last close tag, plain or escaped. Find the last open tag before
   it. If the JSON between them parses, use it. "The last complete envelope
   wins, so a quoted example earlier in the reply cannot steer the run."
   (`:141-156`)
2. If not, recover a cut envelope: the text must have exactly one open tag,
   at the start of its own line. Parse from there to the end (`:158-167`).
3. `parseDecisionPayload` (`:94-129`):
   1. Take the first balanced JSON object after the tag (`:70-92`).
   2. If more text follows with another tag or another `{`, refuse it: "a
      second decision object or a control marker means the reply
      contradicts itself" (`:104-115`).
   3. `continue` needs a `next` and an `instruction` that are not empty.
      `completed`, `needs-input` and `blocked` need a `detail` that is not
      empty. Any other status is refused (`:118-128`).
   4. Lengths are cut: `detail` 500, `next` 100, `instruction` 2,000
      characters (`:117-120`).

The model can choose only `continue`, `completed`, `needs-input` or
`blocked` (`:15-17`). Only the host sets `limit-reached`, `stopped` and
`failed`.

Release v0.1.154 (2026-11-12) has: "Goals: a decision is recovered when its
closing tag is missing or followed by extra text."
(`announcements/releases.json:1237` at `fcce0b6de`. At `551b3a887f` the
file keeps only 20 releases, and this line is not in it. See "Changes up
to `551b3a887f`", item 6.) Before commits `4793c9bce` and
`0049316e0` (issue #5209), only an exact close tag worked, and a cut or
escaped tag ended the run `blocked`.

### 3.8 One step: the host

**A one-on-one step** (`server/host/one-on-one-goals.ts:98-165`):

1. One deadline for the whole step: now plus 30 minutes. "the busy wait and
   the lost-slot retries share it, so neither restarts the clock"
   (`:105-106`).
2. `waitUntilFree` (`:66-96`):
   1. It returns `cancelled`, `unavailable` (bot or task gone) or `ready`.
      Ready means that a direct turn can start now and no teammate still
      holds work from this chat (`:60-64`, `server/index.ts:3506-3508`).
   2. If it waits, the card says "<name> is finishing what it is doing. This
      goal will continue when it is free." (`:70-71`).
   3. It checks again each 1 s, on each store change of the bot, and when
      `stop` wakes it. At the deadline it returns `timed_out` (`:72-95`).
3. `timed_out` gives the outcome `busy` with "<name> stayed busy for N
   minute(s)" (`:100-104`, `:112`).
4. It opens a lead turn guard and calls `startTurn` with
   `cardContinuation: true` and `goalRunId` (`:115-127`). After a
   compaction, the step text gets the line "[Continue the pending work in
   this conversation ...]" after the lead prompt (`server/index.ts:7737`,
   `server/turn-context.ts:74-75` at `238f2c67e`, commit `1eeba78a5`) (changed in v0.1.187).
   See "A goal step after a compaction".
5. If `startTurn` refuses with `thread_busy` or `thread_limit`, it waits
   250 ms and tries again, within the same deadline (`:131-137`). Commit
   `7eaaac9c7` (#3967) added this limit. Before, the retry had no deadline
   and counted no turn, "so the run could spin forever".
6. `spend_cap` adds an activity line and gives `spend_capped`. Other errors
   give `dispatch_failed` (`:138-144`).
7. Only after `startTurn` resolves: `turnCount` goes up by one, and the card
   says "<name> is working on turn N of M." (`:146-148`). A lost race uses
   no turn.
8. It waits for the turn to settle. The outcome is `stalled`, `settled` or
   `provider_failed`. The reply text is the lead's buffer (`:149-157`).

**A room step** (`server/index.ts:10457-10539` at `238f2c67e`) (changed in v0.1.187):

1. `waitForGroupMemberBot` claims the member, or waits up to 30 minutes for
   it. The claim is "One synchronous step, so threads woken by the same
   release cannot all read the member as free" (`:4157` at `238f2c67e`). A last check
   "Close[s] the read→subscribe race" (`:4208` at `238f2c67e`) (changed in v0.1.187).
2. While it waits, the card says "<name> is finishing another conversation.
   This goal will continue when they are available." (`:10471-10473`,
   `:4172` at `238f2c67e`) (changed in v0.1.187).
3. `timed_out` gives `busy` with "<name> stayed busy in another conversation
   for N minute(s)" (`:10478-10486` at `238f2c67e`) (changed in v0.1.187).
4. `runGroupMemberTurn` runs the turn with `goalRunId`. `onClaimed` adds one
   to `turnCount` (`:10493-10524`, `onClaimed` at `:10510-10519`, at
   `238f2c67e`) (changed in v0.1.187).
5. "Busy here is a lost claim race, so retry in-step" (`:10525-10526` at
   `238f2c67e`, `:10508` at `54a74441f`). Since v0.1.190 "busy" here also
   means that the other room threads of the bot fill its thread limit
   (`server/index.ts:4150-4153` at `54a74441f`). The loop goes back to step 1. `waitForGroupMemberBot`
   claims the member at once when it is free (`:4170-4171` at `238f2c67e`).
   When the member is busy again, a new wait starts with a new 30-minute
   timer (`:4187` at `238f2c67e`). `runGroupMemberTurn` gives `busy` when
   the bot is busy after the wait ("the last-line guard for a 1:1 that
   re-claimed the bot after the member wait settled", `:9542-9546` at
   `238f2c67e`) (changed in v0.1.187),
   and when the bot changed during the start (`:9711`, `:9727`, `:9742`,
   `:9757`). So the room step has no total deadline, unlike the one-on-one
   step (section 8, P538).

**What `goalRunId` changes** (`server/coordinator.ts:80`, `:90`,
`server/runtime/types.ts:96-98`):

1. Each step is a root of the runtime with `goalRunId`
   (`server/index.ts:7635-7640`, `:9785`). A one-on-one step is a card
   continuation, but it still begins its own root, so it can give work to
   teammates (commit `ee98c5149`, #4370).
2. The runtime never parks a goal step on a person's card. The goal loop
   decides (`server/index.ts:1957-1966`).
3. A goal step does not go to the backup engine of the peer resend module
   (`server/host/peer-limit-resend.ts:101`, `:106` at `54a74441f`). It also gets no computer
   selection (`server/index.ts:7645`).
4. When the automatic engine fallback runs for a goal step, the first root
   ends, and the backup begins a new root (`server/index.ts:8456-8461`).

### 3.9 Stop and end

1. **One-on-one Stop.** The person's Stop of the chat calls
   `oneOnOneGoals.stop(threadId)` (`server/index.ts:2760`). `stop` marks the
   goal cancelled, removes it, ends the card `stopped` "Stopped by you.",
   and wakes a waiting step (`server/host/one-on-one-goals.ts:212-220`). "the
   turn in flight is the caller's to interrupt" (`:211`). A late reply of
   the stopped turn is not stored, and no new turn starts
   (`server/group-goal-run-one-on-one.e2e.test.ts:184-199`).
2. **Room Stop.** `POST /api/groups/:id/interrupt` cancels the operations
   of the thread and ends the card `stopped` (`server/index.ts:4370-4391`).
   It does not stop the bot's direct work in another chat
   (`server/group-goal-run.e2e.test.ts:453-541`).
3. The lead's own Stop also stops a scheduled goal while the lead runs a
   goal turn. A Stop of an unrelated direct turn of the lead does not stop
   the goal (`server/group-goal-run.e2e.test.ts:647-867`).
4. **Card end** (`server/host/goal-cards.ts:86-143`):
   1. It runs only one time (`:94-95`).
   2. It cuts `detail` to 500 characters and removes secrets (`:97`).
   3. It calls `routines.finishGoalRun(runId, status, detail)` first (`:110`).
   4. If the routine run now waits, it sends a "question" notice. If the goal
      completed, it sends a "done" notice. A goal that the person started
      sends no notice (`:111-137`).
   5. If the chat was deleted, it does not change the card (`:138`).
   6. A goal that ends `needs-input` does not show under "Needs you". Since
      v0.1.193 a routine report that ends on a NEEDS INPUT question does,
      but a goal card is not such a report (see "Changes up to
      `eb9059671`", item 1).
5. **The routine run** (`server/routines.ts:1335-1366`):
   - `completed` gives a `completed` run with `output` = detail (2,000
     characters).
   - `stopped` gives `cancelled`.
   - `needs-input` and `paused` give `waiting`, with the detail as
     attention.
   - `failed`, `blocked` and `limit-reached` give `failed`.
   - Commit `bd59135ec` made this mapping. Before, `needs-input` gave a
     completed, green run and a "done" notice.

### 3.10 The spend cap and the cost of a goal

1. A goal has no own cost and no own cap. The monthly spend limit is one
   total for the workspace (`server/spend.ts:22-36`).
2. The limit is checked before each step, not one time for each goal:
   `assertWithinBudget` before a direct turn and before a room member turn
   (`server/index.ts:7472`, `:9591`).
3. A step that the limit refuses gives `spend_capped`, an activity line with
   the cap text, and no turn (`server/host/one-on-one-goals.ts:138-140`,
   `server/index.ts:10411-10432`). The loop ends the run `blocked` with no
   retry.
4. The turn that goes over the limit is not cut. The next step is refused
   (`server/spend-cap-goal.e2e.test.ts:40`). So a goal can spend one turn
   more than the limit.
5. A usage cap (not the monthly limit) stops a scheduled goal step, but not a
   goal that the person started. A goal step is a card continuation, and
   `personWaiting` is true for it unless the chat is unattended
   (`server/usage-caps.ts:260`, `:277-285`).
6. A routine run of a room goal never gets a cost. The run returns at
   `turn.completed` before the line that adds `event.cost`
   (`server/routines.ts:1262-1269`, `:1289`,
   `server/routines.test.ts:3101-3117`). The money of a goal is only in the
   usage rows of each member turn.
7. The goal card has no cost field
   (`packages/phone-protocol/src/group-goal-run.ts:14-28`). The v2 plan
   puts "a spend ceiling alongside the turn budget" and a token budget in
   "Later" (`docs/plans/2026-09-02-goal-mode-v2.md:170`, `:181`).
8. Already in [`usage-and-budgets.md`](usage-and-budgets.md): one cost
   number was corrected. Commit `938fa58c3` counts a booked turn
   until its ledger row lands. Before, the cached month total did not have
   the last turn, so for 15 s the next turns were not refused. A test now
   waits for the usage ledger before it counts goal turns (commit
   `11bb8f4e8`).

### 3.11 Restart

1. All goal state is in memory: the run loop
   (`server/group-goal-run.ts:310-320` at `e1cc6a290`), `LiveGoalRun`
   (`server/host/goal-cards.ts:12-22`), the live map of one-on-one goals
   (`server/host/one-on-one-goals.ts:54`), the room operation
   (`server/index.ts:3467-3471`) and the lead-turn guards
   (`server/host/goal-turns.ts:16`). A test comment says: "Goal orchestration
   is process-local" (`server/index.test.ts:765`). At `3597bf62b6` that
   comment is in `server/testing/index-fixture.ts:767` (section "Changes
   up to `3597bf62b6`", item 5).
2. At start, `reconcileInterruptedGroupGoals` finds each `goal.run` message
   with `status = 'working'` in a thread that a bot or a room owns
   (`server/store.ts:892-911`, `server/message-db.ts:472-480`). (At
   `3597bf62b6` the query `workingGoalRunMessages` is in
   `server/message-db-goals.ts:29-34`, and `server/message-db.ts:22`
   exports it again. It moved before `551b3a887f`. See "Changes up to
   `3597bf62b6`", "Cited lines that move (follow-up)".)
3. For a card of a routine run, the run's status wins. The comment says:
   "Separate durable stores: after a crash between the two writes, the
   correlated RoutineRun's terminal state wins." (`server/index.ts:8787-8810` at `238f2c67e`) (changed in v0.1.187)
4. Each other card gets `failed`, "<product> restarted before this goal
   finished." (`server/store.ts:900`, `:912-916`).
5. The runtime runs a cut root again after a restart. For a goal step whose
   run is not live, the host refuses with "The goal run this step belonged
   to ended with the restart." It shows no notice in the chat
   (`server/index.ts:3776-3778`, `:3790-3792`,
   `server/room-roots.e2e.test.ts:498-524`, `:649-664`).
6. A routine run of a room goal that was `running` or `waiting` cannot run
   again. It fails with "<product> restarted while this routine was running"
   and `goalStatus: "failed"` (`server/routines.ts:376-386`). See
   [`automations.md`](automations.md).
7. A goal that the person sent while the room was busy, and that was in
   dispatch at the crash, is shown again for review. It is not sent again
   (`server/index.ts:15071-15086`; `:14733-14749` at `551b3a887f`, see
   "Changes up to `551b3a887f`", item 6).
8. The goal does not continue. The v2 plan wanted `paused` after a restart,
   with a resume (`docs/plans/2026-09-02-goal-mode-v2.md:71-73`). The
   shipped code closes the card instead (`:186-190`).

### 3.12 A backup

1. An export keeps a goal card only as readable text:
   `[Goal: <status>]`, the goal and the detail, with a fixed text code
   (`server/team-backup.ts:36-52`, `server/team-backup-words.ts:13-20`).
2. An import makes each message `kind: "text"`. A card never comes back as a
   live card (`server/team-backup.ts:220-221`,
   `server/team-backup.test.ts:63-81`).
3. A room-goal routine is exported only when its bot, room and lead still
   exist. Imported routines are off (`server/team-backup.ts:105-110`,
   `:252-255`).

### 3.13 Routine goals

[`automations.md`](automations.md) has the routine flow. New points:

1. A routine goal always runs in a new task. In a room, it is a background
   task of the room. With no room, it is a new task in the bot's own chat:
   "Just the bot, in its own chat" (`server/routines.ts:1148-1155`,
   `src/locales/en.json:5948`).
2. The prompt goes to the goal as it is. It does not go through the prompt
   builder of a bot run (`server/routines.ts:1172-1191`).
3. A failed room-goal run never runs again by itself
   (`server/routine-recovery.ts:166`, `:221`; `:168`, `:223` at
   `551b3a887f`, see "Changes up to `551b3a887f`", item 6).
4. An enabled team-goal routine or an open run can need the lead of a
   room. Then a person cannot remove that lead: 409 "pause or reassign this room's
   team-goal routine before removing its lead" (`server/index.ts:3613-3628`).

## 4. The data

### 4.1 The card: `GroupGoalRunCardData`

`packages/phone-protocol/src/group-goal-run.ts:14-28`. Its doc says
"Durable progress receipt for one goal-driven channel run" (`:2`).

| Field | Type | Note |
|---|---|---|
| `runId` | string | the routine run id, or `goal-<base36 time>-<uuid>` |
| `goal` | string | the goal text, secrets removed |
| `status` | `GroupGoalRunStatus` | see 4.2 |
| `coordinatorBotId` | string | the lead |
| `coordinatorName` | string | |
| `turnCount` | number | steps that started |
| `maxTurns` | number | 13 |
| `detail?` | string | the last progress line or the end reason, 500 characters |
| `detailCode?`, `detailParams?` | text key and values | "Fixed detail words, used only while they reconstruct the stored English" (`:23-24`) |
| `startedAt` | number | |
| `finishedAt?` | number | |

The card is the field `goalRun` of a message with `kind: "goal.run"`
(`packages/phone-protocol/src/wire.ts:443`, `:488-489`). The message row is
in the SQLite table `messages(thread_id, id, at, role, kind, text, json)`
(`server/message-db.ts:52-61`). A partial index helps the start-up scan:
`messages_goal_run ON messages(at) WHERE kind = 'goal.run'` (`:71-72`).
There is no goal table. Since v0.1.190 the index is in
`server/message-db-goals.ts:10`, and a second partial index
`messages_thread_goals` serves the goal list of a thread (`:9`, at
`54a74441f`).

A person's line that started a goal has `channelMode: "goal"`
(`packages/phone-protocol/src/wire.ts:552-553`).

### 4.2 The statuses

`packages/phone-protocol/src/group-goal-run.ts:3-12`:

| Status | Who sets it | Card label (`src/locales/en.json`) |
|---|---|---|
| `working` | the host | "Working" (`:9247`) |
| `completed` | the lead's decision | "Completed" (`:5612`) |
| `needs-input` | the lead's decision | "Needs your input" (`:5613`) |
| `blocked` | the lead's decision, or the loop | "Blocked" (`:5614`) |
| `limit-reached` | the loop (13 turns), or a routine (its time limit) | "Turn limit reached" (`:5615`) |
| `paused` | no code sets it | "Paused" (`:5616`) |
| `stopped` | a Stop, or a routine | "Stopped" (`:5617`) |
| `failed` | the loop, or a restart | "Failed" (`:5618`) |

- `paused` came with commit `bd59135ec`, so that "a resume path later is a
  one-line change". No resume path exists.
- `limit-reached` has two meanings. From the loop it is the turn limit. From
  a routine it is the time limit (`server/routines.ts:1374-1379`). The card
  and the start-up text say "reached its turn limit" in both cases
  (`server/store.ts:920`).

### 4.3 The decision

`server/group-goal-run.ts:15-17`:

```text
{ status: "continue", next: string, instruction: string, detail?: string }
{ status: "completed" | "needs-input" | "blocked", detail: string }
```

Wrapped as `<openmaus-goal>{...}</openmaus-goal>` on its own line
(`:10-13`, `:220-224`).

### 4.4 The limits

| Name | Value | Where |
|---|---|---|
| `GROUP_GOAL_MAX_TURNS` | 13 | `server/group-goal-run.ts:7` |
| `GROUP_GOAL_WAIT_MAX_MS` | 30 min, env `OMB_GOAL_WAIT_MAX_MS`, at least 1 s | `:8` |
| `GROUP_GOAL_MAX_WAIT_EXHAUSTIONS` | 3 | `:9` |
| `GROUP_GOAL_CONTROL_MISSES` (since v0.1.186) | 3 replies in a row with no valid envelope | `server/group-goal-run.ts:11` at `e1cc6a290` |
| same assignment | 3 times | `:379` |
| transient retry | 1 for each step | `:295-305` at `e1cc6a290` |
| `detail` / `next` / `instruction` | 500 / 100 / 2,000 characters | `:117-120` |
| reason in a message | 120 characters | `:350`, `:411`, `:420` |
| instruction in a reassign note | 160 characters | `:415` |
| lost-race retry (one-on-one) | 250 ms | `server/host/one-on-one-goals.ts:50` |
| lead-turn discard guard | 5 min | `server/host/goal-turns.ts:13` |
| routine run of a room goal | 720 min of work | `packages/phone-protocol/src/routines.ts:122` (`:129` at `551b3a887f`) |
| card detail on screen | 280 characters, 2 lines | `src/components/GoalRunCard.tsx:17`, `:93` |
| goal title on screen | 180 characters | `src/components/GoalRunCard.tsx:71` |

### 4.5 Memory only

| Object | Fields | Where |
|---|---|---|
| `LiveGoalRun` | `runId`, `cardMessageId`, `goal`, `coordinatorBotId`, `coordinatorName`, `turnCount`, `maxTurns`, `startedAt`, `finished` | `server/host/goal-cards.ts:12-22` |
| `LiveGoal` (one-on-one) | `run`, `botId`, `cancelled`, `wake?` | `server/host/one-on-one-goals.ts:41-46` |
| `GoalLeadTurn` | `token`, `turnId?`, `assistantItems`, `discard`, `cleanupTimer?` | `server/host/goal-turns.ts:4-11` |
| loop state | `assignmentCounts`, `coordinatorNote`, `waitExhaustions`, and since v0.1.186 `controlMisses` | `server/group-goal-run.ts:310-320` at `e1cc6a290` |

### 4.6 Stored links

- The runtime assignment row has `goalRunId?`. "A root that is one step of a
  room goal run (the run's id): it neither parks nor continues in place and
  is not run again after a restart. Never changed after begin."
  (`server/runtime/types.ts:96-98`, `server/runtime/store.ts:52`). The
  runtime itself never reads it again. The host keeps the promise
  (`server/runtime/runtime.ts:51`, `:170`).
- A routine run has `target: "room-goal"`, `goalStatus?`, `groupId?` and
  `botId` (the lead). Its `id` is the card's `runId`
  (`server/routines.ts:52-53`, `:108-111`).

### 4.7 The design that did not ship

The v2 plan had a `GoalRecord` in `~/.<product>/goals.json`, with `kind`,
`waiting { onBotId, since, attempts }`, `receiptMessageId` and `source`
(`docs/plans/2026-09-02-goal-mode-v2.md:52-73`). It also had
`/goal status | pause | resume | stop` on `/api/goals/:id` (`:94-96`). The
delivery note says that this store stayed on a donor branch
(`:186-193`). The readers found no `goals.json` and no `/api/goals` route.
The wait-cap test calls `GET /api/groups/:id/goal-runs`, but no route has
that path (`server/group-goal-wait-cap.e2e.test.ts:209-210`).

## 5. The UI

### 5.1 The card: `GoalRunCard`

`src/components/GoalRunCard.tsx:59-110` (`:89-137` at `54a74441f`; in
v0.1.190 items 2, 5 and 6 are in `goalRunDisplay`, `:66-75`, which the
goal bar shares):

1. With no `goalRun` payload, the card shows the message text, cut to 280
   characters (`:60-68`).
2. The title is the goal, cut to 180 characters, or "Group goal" (`:71`,
   `:88`).
3. The status label is in an `aria-live="polite"` span, so a screen reader
   reads each change (`:89-91`).
4. Each status has a colour and an icon. `working` has a turning loader.
   `completed` has a check. `failed` has a red X (`:19-56`). The table must
   have an entry for each status, so the type check fails for a new status
   with no entry (`:28-31`).
5. The detail line is built from `detailCode` and `detailParams` in the
   language of the viewer, cut to 280 characters and 2 lines (`:72`, `:93`).
6. While `working`, the turn line is "Turn {turnCount + 1} of {max}", never
   above the max. After the end, it is "1 turn" or "{count} turns"
   (`:73-75`).
7. A one-on-one card shows "<bot> · <turns>". A room card shows "<bot>
   coordinating · <turns>" (`:94-96`).
8. Only one button: Stop, only while `working`, and only on a one-on-one
   card. It sends the same `interrupt` as the Stop of the chat
   (`:98-119`). There is no Pause, Resume or Retry button.

### 5.2 Where the card shows

- In a one-on-one chat, `RichMessageRow` gives each `goal.run` row to
  `GoalRunRow`, which has Stop (`src/components/RichMessageRow.tsx:32-33`,
  `:35-36` at `54a74441f`).
- In a room, `GroupView` shows `<GoalRunCard message={m} />` with no Stop
  (`src/components/GroupView.tsx:264-267`). The Stop of the room composer
  sends `interruptGroup` with the thread (`src/components/Composer.tsx:445-447`
  at `238f2c67e`) (changed in v0.1.187).
  That is `POST /api/groups/:id/interrupt`, which ends the goal (section
  3.9). The pill "Stop <name>" is different: it holds the bot that speaks
  now, not the goal (`src/components/GroupView.tsx:583-596`).
- The sidebar shows "<status label>: <detail or goal>" for a room whose last
  line is a card (`src/lib/sidebar-layout.ts:70-76`). It uses the stored
  English detail, not the text code.
- While a card is the newest row, the chat offers no suggested reply
  (`shared/suggested-reply.ts:30-34`, `:59`).
- In Advanced mode, a goal bar under the header of a one-to-one chat or a
  room pins the newest goal, and a "Goals" panel lists every goal of the
  thread, with a dismiss and a jump to the card (changed in v0.1.190;
  `src/components/ThreadGoals.tsx`; `src/components/ChatView.tsx:1047`;
  `src/components/GroupView.tsx:495` at `54a74441f`). Simple mode has only
  the card in the transcript.

### 5.3 Live changes

1. The server changes the card message in place. The client gets a
   `message.patch` frame and replaces the row with the same id
   (`src/state/store.tsx:3055-3057`, `:1285`, `:1301`).
2. A patch for a row that is not loaded, or for a room task that is not
   open, is dropped. The row is correct again only after the transcript
   loads again (`:1279`, `:1285`, `:1301`). Since v0.1.190 the goal bar
   keeps such a patch for the open thread by id when the transcript has
   more history (`src/components/ThreadGoals.tsx:53-57`, `:90-95` at
   `54a74441f`). Whether the transcript row still drops it was not checked
   (section 9).
3. The card has no timer. It says `working` until a patch comes.

### 5.4 Texts

| Key | English |
|---|---|
| `chat.notice.goalWaiting` | "{name} is finishing what it is doing. This goal will continue when it is free." |
| `chat.notice.goalWorking` | "{name} is working on turn {turn} of {max}." |
| `chat.notice.goalRetry` | "{name}'s turn did not settle ({why}) — retrying once." |
| `chat.notice.goalBusyOne`, `...Many` | "{name} stayed busy for {minutes} minute(s)" |
| `...Again` | "... — send the goal again when they are free." |
| `chat.notice.goalEnded` | "The goal run ended before the bot reported an outcome." |
| `serverError.goal.alreadyRunning` | "A goal is already running in this chat. Stop it before starting another." |
| `server.teammates.goal.*` | "Goal completed: {detail}", "Goal blocked: {detail}", and one for each status |

All are in `src/locales/en.json:457-472`, `:10112`, `:10143-10154`. No text
of the goal UI is about cost or a budget.

Since v0.1.190 the goal bar and the panel have 15 texts `chat.goals.*`,
for example "No goals in this conversation.", "Couldn't load earlier
goals." and "This goal message is from another version of the
conversation." (`src/locales/en.json:2965-2979` at `54a74441f`).

## 6. The tests

| Test | Where | What it proves |
|---|---|---|
| Lead, worker, lead, then completed | `server/group-goal-run.e2e.test.ts:234-278` | The order of speakers. Each step counts (`turnCount: 3`). No envelope in any stored line |
| Wait for a busy lead | `:280-356` | `working`, `turnCount: 0`, the room is not busy with that bot. The run completes on the same card |
| Wait for a busy worker | `:358-451` | The worker's direct turn is not stopped. The goal goes on after it |
| Stop a waiting goal | `:453-552` | Room Stop gives `stopped` and leaves the bot's direct work |
| Stop a scheduled goal | `:554-735` | Room Stop, or the lead's Stop in its goal turn, gives a `cancelled` run and a `stopped` card |
| Stop the lead's other turn | `:736-877` | The goal is not stopped. The test accepts a race (`:833`) |
| Turn limit | `:990-1021` | `limit-reached` at 13 |
| Provider crash | `:1023-1046` | `failed`, `turnCount: 2` |
| Mode and `sendId` | `:1048-1062` | Unknown mode gives 400. A `sendId` reused in another mode gives 409 |
| One-on-one done | `server/group-goal-run-one-on-one.e2e.test.ts:140-172` | 2 prompts. The second has "Your next step:". The same `sendId` gives the same line and one card |
| Envelope in another turn | `:174-182` | It is removed |
| One-on-one Stop | `:184-200` | 409 for a second goal. Stop gives `stopped`. The late text is not stored |
| No decision | `:202-219` | `blocked`, "did not provide a valid next-step decision". Since v0.1.186: `turnCount: 3` and "... after 3 replies." |
| One-on-one limit | `:221-227` | 13 prompts, `limit-reached` |
| One-on-one routine | `:235-260` | A routine with no room runs the goal in the bot's own chat |
| Worker busy past the cap | `server/group-goal-wait-cap.e2e.test.ts:136-175` | The lead reassigns, and the goal completes |
| Lead busy past the cap | `:177-195` | `blocked`, not `failed` |
| Lead crash | `:197-215` | One retry, then `failed` |
| Spend cap, room | `server/spend-cap-goal.e2e.test.ts:37-87` | `blocked`, one paid turn, no retry |
| Spend cap, one-on-one | `:117-148` | The same rule for a room of one |
| Spend cap, n turns | `server/spend-cap-api.test.ts:191-230` | Exactly n paid turns. The refused turn does not count |
| Restart | `server/index.test.ts:1609-1637` (`:247-275` at `3597bf62b6`) | A `working` card becomes `failed`, or takes the routine run result. Nothing runs |
| Restart, store | `server/group-tasks.test.ts:113-162` | The same at the store, for each room task |
| Restart, goal step | `server/room-roots.e2e.test.ts:498-524`, `:649-664` | The cut step is not run again, and no notice shows |
| Stalled step with a card | `:526-546` | The step fails `stalled`, and the credential card stops. Since v0.1.186 (`:526-548` at `e1cc6a290`): the retry and the two re-asks each reply with no envelope, so the third miss ends the run |
| One-on-one step gives work | `:627-647` | The step is a root. The child result comes later as a normal turn |
| Computer wait ceiling | `server/index.test.ts:3990-4155` (`server/index-4.test.ts:18-198` at `3597bf62b6`) | The parked worker step fails and never runs again |
| Lead protection | `server/index.test.ts:1939-1988` (`:578-627` at `3597bf62b6`) | 409 when a person removes the lead of a team-goal routine |
| Paused lead | `server/room-quoted-replies.e2e.test.ts:260-300` | `blocked` with 0 turns. A held member is not the lead |
| Routine mapping | `server/routines.test.ts:3083-3277` | Each goal status gives its routine run status. A late finish after a cancel does nothing |
| Backup | `server/team-backup.test.ts:63-81` | A card comes back as text only |
| Loop and parser | `server/group-goal-run.test.ts:24-394` | The parser, the lead choice, the solo loop, the retry and the limits. Since v0.1.186 the file has 437 lines, with the re-ask tests at `:97-99`, `:211-253` |
| One-on-one lost race | `server/host/one-on-one-goals.test.ts:79-135` | The busy wait and lost races share one cap |
| Card | `src/components/GoalRunCard.test.ts:30-76` | Labels, the turn line and Stop on the one-on-one card only |

Not tested: 3 exhausted waits, `paused`, a lead that is `unavailable`, the
room lost-race loop, and a routine goal at the spend cap.

## 7. Ours compared

We have no goal code. The crates have only the first types of step 2
(`crates/bot-protocol/src/event.rs`, `ids.rs`, `message.rs`).

| Reference | Ours (planned) | Difference |
|---|---|---|
| `server/group-goal-run.ts` (the loop, pure) | `bot-core`, a module `goal` | none yet. The pure loop with an injected step fits a trait |
| `server/host/one-on-one-goals.ts`, `server/index.ts:10454-10563` (the step) | `bot-core::goal` with the step of the runtime (step 13) | the reference has two step code paths with different wait rules (P538) |
| `server/host/goal-cards.ts` | `bot-core` store and `bot-protocol` card type | the reference keeps the run in memory and the card in SQLite (P535) |
| `server/host/goal-turns.ts`, `server/harness/public-reply.ts` | `bot-core` fold (steps 7 and 8) | the reference hides a text envelope in three places (P536) |
| `packages/phone-protocol/src/group-goal-run.ts` | `bot-protocol`, a `goal` module | our status can be a Rust enum with one type for the decision and one for the end (P539) |
| `server/routes/bot-messages.ts:245-258`, `server/routes/channels.ts:416-443` | no HTTP (D10). A command of the desktop core | the same checks go into the core |
| `src/components/GoalRunCard.tsx`, `src/lib/composer-commands.ts` | `bot-desktop` | none yet |
| `src/components/ThreadGoals.tsx`, `GET /api/threads/:threadId/goals` (changed in v0.1.190) | `bot-desktop`, `bot-core` | none yet |
| `server/routines.ts:1335-1366` (`finishGoalRun`) | `bot-core` routines (step 15) | the reference saves the routine run later, not with the card (P541) |
| `server/store.ts:892-933` (start-up repair) | `bot-core` start-up | the reference fails each goal at a restart (P535) |

Our rules that touch this feature:

- `AGENTS.md`: "The runtime in `bot-core` owns all work state." The
  reference says: "a room goal run still routes its steps outside the
  runtime" (`docs/runtime-contract.md:144`).
- `AGENTS.md`: "Text that opens a delegated turn is built from stored data,
  never from model output." The reference puts the lead's `instruction` into
  the worker's prompt (`server/group-goal-run.ts:236-251` at `e1cc6a290`) and into the next
  solo prompt (`:383-386`).
- `AGENTS.md`: "Every state change in the runtime writes the row and its
  event in one transaction before anything acts on it."

## 8. Where we can be better

Each point says what goes wrong in the reference, with the file and line.

- **P535. A goal run is a stored record of the runtime, and a restart pauses
  it.**
  - Problem in the reference: a restart ends every goal. The person sees
    "<product> restarted before this goal finished." and must send the goal
    again. All loop state is in memory (`server/group-goal-run.ts:310-320` at `e1cc6a290`,
    `server/host/one-on-one-goals.ts:54`, `server/store.ts:892-916`). This
    is "State lost at a restart or a crash" of `changelog.md` section 5
    (v0.1.24, v0.1.165).
  - Ours: one goal row in the store of `bot-core`, with the status, the turn
    count, the wait count, the assignment counts and the pending note. Each
    change writes the row and its event in one transaction. At start, a
    `working` goal becomes `paused` with a Resume, as the reference's own v2
    plan wanted (`docs/plans/2026-09-02-goal-mode-v2.md:71-73`). This also
    obeys our rule that the runtime owns all work state.
  - This is not only a choice "better than the reference". The reference
    says "a room goal run still routes its steps outside the runtime"
    (`docs/runtime-contract.md:144`). `AGENTS.md` says: "The runtime in
    `bot-core` owns all work state." To follow the reference, the author must
    write an exception to `AGENTS.md`.
  - Option a: the goal row is in the runtime, and a restart closes it as
    `failed`, as the reference does. Option b: the goal row is in the
    runtime, and a restart pauses it for a Resume. Option c: an exception to
    `AGENTS.md`, and the loop state stays in memory as in the reference.
- **P536. The decision is a typed tool call, not a text envelope.**
  - Problem in the reference: the parser of the text envelope failed when the
    close tag was cut, escaped or followed by text. Each such reply ended the
    goal `blocked` (issue #5209, release v0.1.154,
    `announcements/releases.json:1237` at `fcce0b6de`; not in the file at
    `551b3a887f`, see "Changes up to `551b3a887f`", item 6). Since
    v0.1.186 the loop asks the
    lead again, up to 3 replies in a row, before it ends the goal `blocked`
    (`server/group-goal-run.ts:363-377` at `e1cc6a290`). Each re-ask uses a
    turn of the 13 and a paid model turn. The envelope also reached the person
    from a turn that a teammate's result woke (commit `ec5c9ed0f`). Three
    separate guards now hide it (section 3.6).
  - Ours: the lead calls one tool, for example `goal_decision`, with typed
    fields. The tool result goes to the loop. No text needs to be hidden.
    The reference itself planned a "schema-first" decision
    (`docs/plans/2026-09-14-phase-0-foundation.md:227-231`).
  - This answers no theme of `changelog.md` section 5 directly. It is a
    judgment call with release evidence (v0.1.154).
- **P537. The worker's prompt comes from the stored decision row.**
  - Problem in the reference: the loop copies the lead's model text (up to
    2,000 characters) straight into the worker's prompt
    (`server/group-goal-run.ts:236-251` at `e1cc6a290`, `:406-412` at `e1cc6a290`), into the next solo
    prompt (`:401-404` at `e1cc6a290`) and into the reassign note (`:432-434` at `e1cc6a290`). Nothing
    stores the decision first. `AGENTS.md` says: "Text that opens a delegated
    turn is built from stored data, never from model output."
  - The worker cannot read the instruction in the conversation, because the
    host removes the envelope that holds it (section 3.6). So the prompt must
    carry the instruction.
  - Ours: the same reading as [P51](../../plan/chat-turns.md) and the
    runtime of the reference (`server/runtime/envelope.ts:125-143`, in
    [`assignment-runtime.md`](assignment-runtime.md) section 8). The loop
    writes the decision as a row first. The prompt is a fixed text, built
    from that row, with the instruction quoted as data.
  - This is our rule, not a release problem. To follow the reference, the
    author must write an exception to `AGENTS.md`.
- **P538. One deadline for each step, in the room and in the one-on-one
  chat.**
  - Problem in the reference: in a room step, a lost claim race goes back to
    the wait. If the bot is busy again, a new 30-minute timer starts. The
    loop has no count and no total deadline (`server/index.ts:10470-10538`,
    `:4187`, `:9542-9546` at `238f2c67e`) (changed in v0.1.187). A bot that a one-on-one chat takes back again
    and again can keep the step waiting with no end. The tests do not cover
    this (section 9). The one-on-one step had the same fault. Commit `7eaaac9c7` (#3967) fixed it there only, because
    "the run could spin forever". This is "A turn or a wait that does not
    end" (v0.1.132, v0.1.151, v0.1.153).
  - Ours: one step function for both, with one deadline made at the start
    of the step.
- **P539. Two Rust types: what the model decides, and how a run ends.**
  - Problem in the reference: one status list of 8 values serves the model,
    the host and the routine. `paused` has no code that sets it (section
    2.9). `limit-reached` means the turn limit from the loop and the time
    limit from a routine, and the text says "turn limit" for both
    (`server/store.ts:920`, `server/routines.ts:1374-1379`).
  - Ours: `GoalDecision` (continue, completed, needs input, blocked) and
    `GoalEnd` with separate `TurnLimit` and `TimeLimit`. No `Paused` until
    a resume exists (or with P535 option b).
  - This answers no release problem. It is a judgment call.
- **P540. A retry only when the first attempt did nothing outside the
  chat.**
  - Problem in the reference: a transient step runs again with the same
    instruction (`server/group-goal-run.ts:297`). Nothing in the loop checks
    what the first attempt did. A worker step that timed out after it sent
    an email or wrote a file can do that work two times (not seen in a test,
    section 9). This is "The same work done or delivered two times" (v0.1.108,
    v0.1.150, v0.1.182). Since v0.1.186 a second path runs a lead step
    again: the re-ask of a malformed reply. A solo lead does the work in its
    own turn, so the work of the first reply can be done two times. The
    only guard is the prompt text "Do not repeat the work or the
    assignments you already made." (`server/group-goal-run.ts:19` at
    `e1cc6a290`).
  - Ours: the runtime already knows if a turn did an outward action (the
    restart rule, `server/runtime/runtime.ts:109-158`, row "State lost at a
    restart" of `changelog.md` section 7). A goal step uses the same rule.
- **P541. The goal end, the routine run and the card change in one
  transaction.**
  - Problem in the reference: the card and the routine run are in two
    stores. The routine run is saved later (`saveLater`), after the card
    write (`server/host/goal-cards.ts:110`, `server/routines.ts:1350-1362`).
    The code needs a repair rule for a crash between the two writes
    (`server/index.ts:8787` at `238f2c67e`) (changed in v0.1.187). This is "State lost at a restart or a crash"
    (v0.1.24, v0.1.107, v0.1.165).
  - Ours: one SQLite transaction for the three rows (step 8 store).
- **P542. The goal has its own cost, and an optional spend limit.**
  - Problem in the reference: a routine run of a room goal never gets a
    cost (`server/routines.ts:1262-1269`, `:1289`). The card has no cost.
    Only the workspace limit stops a goal, and only at the next step. This
    is "Usage and cost numbers corrected" (v0.1.90, v0.1.170, v0.1.178).
    The v2 plan put a goal spend limit in "Later"
    (`docs/plans/2026-09-02-goal-mode-v2.md:181`).
  - Ours: the goal row adds the usage of each step. The card shows it. An
    optional limit for each goal ends it `blocked` before the next step.
- **P543. Follow the reference: one engine for a room and a chat of one.**
  - Problem in the reference: a separate one-on-one engine shipped on
    2026-10-24 and was deleted on 2026-10-26, 1,087 lines (commits
    `12fc6ce7c`, `d97559347`). This is "A feature added, then removed or
    reversed". No release note names it. The evidence is the commits only.
  - Ours: one loop from the first version, as the reference does now.
- **P544. A card change that comes before its row is not lost.**
  - Problem in the reference: the client drops a patch for a row that is
    not loaded, or for a room task that is not open
    (`src/state/store.tsx:1279`, `:1285`, `:1301`). The card can say
    `working` after the goal ended, until a reload.
  - Ours: the fold of `bot-core` keeps the last state of each card by id,
    and the window reads that state when it opens a task.
  - No release note names this fault. It is a judgment call.

### 8.1 The problems of `changelog.md` section 5 in this code

| Problem | In this feature | Proposal |
|---|---|---|
| A turn or a wait that does not end | Guarded: 13 turns, 30-minute wait, 3 exhausted waits, 3 same assignments, one retry, the `finally` end of a card. Open: the room lost-race loop (section 3.8) | P538 |
| The same work done or delivered two times, or lost | Guarded: `sendId` with mode, one goal for each chat, `finish` runs once, no rerun of a goal step after a restart, no backup-engine resend. Open: the transient retry. Since v0.1.186 also the re-ask of a malformed reply, guarded only by prompt text (`server/group-goal-run.ts:19` at `e1cc6a290`). The client patch drop (judgment call) | P540, P544 |
| "Busy" and races between bots | Guarded: synchronous claim, the last check after subscribe, a goal step waits for teammates (commit `ec5c9ed0f`), the lead cannot leave a room with a team-goal routine | none |
| State lost at a restart or a crash | Every goal ends at a restart. Two stores for the card and the routine run | P535, P541 |
| A feature added, then removed or reversed | v1 (busy is fatal) to v2 (wait and reassign). The separate one-on-one engine, two days. The planned `goals.json`, never shipped | P543 |
| Usage and cost numbers corrected | No goal cost. A goal can spend one turn over the limit. Commit `938fa58c3` corrected the month total | P542 |

**Repaired in v0.1.186.** "**Goal runs:** ask the coordinator again when
its reply is malformed." (`announcements/releases.json:87`). Before, one
reply with no valid envelope ended the goal `blocked`. Now the lead gets up
to 3 replies in a row (`server/group-goal-run.ts:363-377` at `e1cc6a290`).
No theme of section 5 names this problem. It is the same problem as issue
#5209 of v0.1.154 (section 3.7), so it is a repeated fix of the text
envelope (P536).

## 9. Not verified

- The update of 2026-12-12 (follow-up of the line map): no test of the
  reference was run. The lines were mapped by a line diff and then
  checked by their content. The cites of `src/` and of the test files
  were not mapped again. The cites of `server/index.ts` pinned to
  `238f2c67e`, `54a74441f`, `eb9059671` and `26a102f16` were not mapped
  again.

- The update of 2026-12-09: no test of the reference was run. The range
  diffs of `server shared packages` were searched for "goal", not read
  line by line. The `server/index.ts` cites were checked by their content
  at `551b3a887f`. Whether a refusal on a card in a member turn of a goal
  routine has an effect on the goal loop (item 2 of "Changes up to
  `551b3a887f`") was not traced past `handleRuntimeEvent`.

- The update of 2026-12-08: no test of the reference was run. Whether the
  card events of a member turn in a room goal carry the thread of the
  goal routine run, so that item 2 of "Changes up to `741b0e8684`"
  reaches it, was not traced. Only `handleRuntimeEvent`
  (`server/routines.ts:1261-1273`) was read. The diffs of
  `server/index.ts` were searched for `goal`, not read line by line.

- The update of 2026-12-03: no test of the reference was run. That a goal
  that ends `needs-input` is not under Needs you was traced in the code
  only (`server/host/person-waits.ts:28`, `:31-33`;
  `server/automation-reports.ts:370`). No test shows it. The window code
  of the Needs you section (`src/`) was not read. The diffs of the cited
  files that other worktrees own were searched for `goal` and
  `goalRunId`, not read. The `server/index.ts` diff of `19699b33f6` was
  read with each line cut at 900 characters. The line of it that matters
  to a goal was read whole at `eb9059671` (`server/index.ts:7613`).

- The update of 2026-11-29: no test of the reference was run. A
  one-on-one goal step after a compaction was traced only in the code
  (section "A goal step after a compaction"). No test shows the text that
  the lead gets then, and whether the line after the goal prompt changes
  how often the lead reply has no control envelope is not known. The lines
  of `server/index.ts` that this file cites with no "at" commit were read
  at `fcce0b6de` and were not checked again, except those that have "at
  `238f2c67e`".
- The update of 2026-11-28: no test of the reference was run. The reader
  read `server/group-goal-run.ts` at `e1cc6a290` in the ranges `:1-25` and
  `:190-447`, and the parser only through the diff (no change). What the
  person sees in the chat for a lead reply that is asked again was not
  checked.

- Whether a lost claim race in a room step repeats many times in real use.
  The code allows it (`server/index.ts:10525-10526`, `:9542-9546` at
  `238f2c67e`) (changed in v0.1.187). No test makes
  it happen, so how often it happens is not known.
- Whether a retried step after `timed_out` repeats work outside the chat.
  The loop retries with no check (`server/group-goal-run.ts:297`). No test
  shows a repeat.
- Whether the server sends `message.patch`, not a new `message`, for each
  card change. Only the client side was read.
- What `FAKE_CLAUDE_TRANSIENTS: "1"` does in the scheduled-goal test
  (`server/group-goal-run.e2e.test.ts:173`).
- Whether a goal in a bot-to-bot room is refused in the e2e test. The
  assertion runs only `if (dm)` (`server/group-goal-run.e2e.test.ts:1060-1061`).
  The route refusal itself is read (`server/routes/channels.ts:420-421`).
- The code of the deleted one-on-one engine (`server/bot-goal.ts`). Only its
  commit message and file list were read.
- Whether an outstanding slow stop of a routine goal
  (`server/routine-bounds.ts:109`) is repaired after a restart.
- How the composer shows the goal switch (`src/components/Composer.tsx` was
  read only by `grep`).
- Whether a late envelope can leak more than 5 minutes after a lead turn
  timed out. The public reply guard (`server/harness/public-reply.ts:9-11`)
  removes it from finished text, but the delta path was not traced.
- The reason that the room keeps the routine run thread as its active thread
  after a routine goal completes (`server/group-goal-run.e2e.test.ts:963`).
