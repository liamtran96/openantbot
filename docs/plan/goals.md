# Plan: Goals

The proposals from the research file
[`../research/features/goals.md`](../research/features/goals.md)
(batch 10, reference commit `fcce0b6de`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** none yet. A one-on-one goal needs step 13 (the runtime) and
  step 15 (routines). A room goal also needs the rooms step of P286, which
  does not exist yet.
- **State:** all open. Decide P535 and P537 first: if we follow the
  reference in them, each one breaks a rule of `AGENTS.md`.
- **Update of 2026-11-28:** the research file was corrected for the
  reference at `e1cc6a290` (v0.1.186 is the tag `70eb44c1a`). Each
  proposal that the changes touch has an "Update (v0.1.186)" line. Its
  lines are at `e1cc6a290`. The other lines of a proposal are at
  `fcce0b6de`. The new proposals are P803 and P804 (P794 to P802 are in
  [`assignment-runtime.md`](assignment-runtime.md) and
  [`bot-coordination.md`](bot-coordination.md)). The main session gives
  them their P-numbers.
- **Update of 2026-11-29:** the research file was corrected for the
  reference at `238f2c67e` (the version commit of v0.1.187, which has no
  tag and no release). No goal file changed. The citations of P535 to P538,
  P541 and of the main finding that point to moved code now have their
  lines at `238f2c67e`. The new proposal is P821.
- **Update of 2026-12-03:** the research file has the section "Changes up
  to `eb9059671` (v0.1.193)". No goal file changed in
  `b73c43d5e..eb9059671`. The new proposal is P1255. The range `54a74441f..b73c43d5e` (v0.1.192) was not read
  for this file.
- **Update of 2026-12-05:** updated on 2026-12-05 to commit `26a102f16`,
  the tag v0.1.195. Only the changes of `eb9059671..26a102f16` are read. No
  goal file changed, so no proposal is new or overtaken. The section "New
  facts for the proposals, from the update to `26a102f16`" has the moved
  lines.
- **Update of 2026-12-07 (batch 23):** checked against `68e42e6e61`, the
  tag v0.1.198. No goal file changed, so no proposal is new or overtaken.
  The section "New facts for the proposals, from the update to
  `68e42e6e61`" has the moved lines.
- **Update of 2026-12-08 (batch 24):** checked against `741b0e8684`
  (upstream `main` after the tag v0.1.198). No goal file changed, so no
  proposal is new or overtaken. The section "New facts for the proposals,
  from the update to `741b0e8684`" has the moved lines.
- **Update of 2026-12-09 (batch 25):** checked against `551b3a887f`
  (upstream `main` after the tag v0.1.199). No goal file changed, so no
  proposal is new or overtaken. The section "New facts for the proposals,
  from the update to `551b3a887f`" has the moved lines.
- **The main finding:** a goal is a loop. A lead bot writes the next step
  in a text envelope, and a worker bot does the step. The loop goes on
  until the lead says "completed" or a limit stops it. All loop state is in
  memory, so a restart ends every goal (`server/group-goal-run.ts:310-320`
  at `238f2c67e`). The loop copies the text of the lead straight into the
  prompt of the worker (`server/group-goal-run.ts:236-251` at
  `238f2c67e`).

## Proposals

- **P535 (choice, step 13, decide first). A goal run is a stored record of
  the runtime.** The goal row holds the status, the turn count, the wait
  count, the assignment counts and the pending note. Each change writes the
  row and its event in one transaction.
  - **Problem in the reference:** a restart ends every goal, and the person
    must send the goal again (`server/group-goal-run.ts:310-320` at
    `238f2c67e`,
    `server/host/one-on-one-goals.ts:54`, `server/store.ts:892-933`). The
    release problem: "State lost at a restart or a crash" (v0.1.24,
    v0.1.165).
  - Rule conflict: `AGENTS.md` says that the runtime in `bot-core` owns all
    work state. In the reference a room goal run routes its steps outside
    the runtime (`docs/runtime-contract.md:22`, `:49`).
  - **Note (v0.1.190):** the reference still has no goal table. Its new list
    of the goals of a thread reads the JSON of the card messages
    (`server/message-db-goals.ts:4-10` at `54a74441f`). With the goal row of
    this proposal, that list is a plain read of the row. See P1140.
  - Options:
    - a. The goal row is in the runtime, and a restart ends it `failed`, as
      the reference does.
    - b. The goal row is in the runtime, and a restart pauses it for a
      Resume. The v2 plan of the reference wanted this
      (`docs/plans/2026-09-02-goal-mode-v2.md:71-73`).
    - c. An exception to `AGENTS.md`: the loop state stays in memory, as in
      the reference.
  - Update (v0.1.186): the loop state is still in memory
    (`server/group-goal-run.ts:310-320`). It has one more counter now,
    `controlMisses`, the count of lead replies in a row with no valid
    envelope (`:320`). The goal row of options a and b stores it too (P803).
- **P536 (decision). The decision of the lead is a typed tool call, not a
  text envelope.** For example `goal_decision`, with typed fields. No text
  needs to be hidden from the person.
  - **Problem in the reference:** the parser failed when the close tag was
    cut, escaped or followed by text. Each such reply ended the goal
    `blocked` (issue #5209, v0.1.154, `announcements/releases.json:1237`
    at `fcce0b6de`; the file keeps only 20 releases at `551b3a887f`, and
    this line is not in it).
    The envelope also reached the person from a turn that the result of a
    teammate woke (commit `ec5c9ed0f`). Now three guards hide the envelope
    (`server/host/goal-turns.ts:37-87`, `server/index.ts:6251-6295`,
    `server/harness/public-reply.ts:9-14`).
  - Judgment call: no theme of section 5, but it has release evidence. The
    reference planned a typed decision too
    (`docs/plans/2026-09-14-phase-0-foundation.md:227-231`).
  - Update (v0.1.186): the reference repaired the effect of a reply that
    does not parse, not its cause. It now asks the lead again, up to 3
    replies in a row, before it ends the goal `blocked`
    (`server/group-goal-run.ts:10-11`, `:363-377`; commits `9d7297ac1`,
    `05d5978b4`, in the tag; release note "**Goal runs:** ask the
    coordinator again when its reply is malformed."). Each re-ask uses one
    of the 13 turns and one paid model turn, and a stalled lead step can
    now use 4 lead turns. The parser did not change. So this proposal still
    has a reason: it is the second release that fixes the text envelope
    (v0.1.154, v0.1.186). A typed tool call removes the parse failure, but
    a model can still end a turn with no call, so P803 applies to both.
    The envelope guards moved to `server/index.ts:6264-6308` at
    `e1cc6a290`, and to `:6259-6303` at `238f2c67e`.
- **P537 (choice, decide first). The prompt of the worker comes from the
  stored decision row.** The loop writes the decision as a row first. The
  prompt is a fixed text built from that row, with the instruction quoted
  as data, as P51 does.
  - **Problem in the reference:** the loop copies up to 2,000 characters of
    the model text of the lead straight into three prompts. They are the
    prompt of the worker, the next solo prompt and the note of a reassign
    (`server/group-goal-run.ts:236-251`, `:401-413`, `:432-434` at
    `238f2c67e`). Nothing stores the decision first.
  - Rule conflict: `AGENTS.md` says that text that opens a delegated turn
    is built from stored data, never from model output. To follow the
    reference, the author writes an exception to `AGENTS.md`.
  - No release problem. This is our rule.
- **P538 (plan). One deadline for each step, in a room and in a one-on-one
  chat.** One step function for both, with one deadline made at the start
  of the step.
  - **Problem in the reference:** in a room step, a lost claim race goes
    back to the wait (`server/index.ts:10525-10526` at `238f2c67e`), and
    the wait starts a new 30-minute timer (`server/index.ts:4187` at
    `238f2c67e`, `server/group-goal-run.ts:8`). The loop has no count and
    no total deadline. Commit `7eaaac9c7` corrected the same fault only in
    the one-on-one step. No test covers the room case. The release problem:
    "A turn or a wait that does not end" (v0.1.132, v0.1.151, v0.1.153).
  - **Note (v0.1.190):** the loop is now at `server/index.ts:10508-10509`
    and the 30-minute timer at `:4185` (at `54a74441f`). One bot now runs
    room turns in several room threads at once, up to its thread limit
    (`server/index.ts:4150-4153`). So a "busy" result in a room step now
    also comes when the other room threads of the bot fill its limit, not
    only after a lost claim race. The loop still has no count and no total
    deadline, so the proposal stands.
- **P539 (plan). Two Rust types: what the model decides, and how a run
  ends.** `GoalDecision`: continue, completed, needs input, blocked.
  `GoalEnd`, with separate `TurnLimit` and `TimeLimit`. No `Paused` until a
  Resume exists (P535 option b).
  - **Problem in the reference:** one status list of 8 values serves the
    model, the host and the routine
    (`packages/phone-protocol/src/group-goal-run.ts:3-12`). No code sets
    `paused`. `limit-reached` means the turn limit and the time limit of a
    routine, and the text says "turn limit" for both
    (`server/store.ts:917-923`, `server/routines.ts:1374-1379`).
  - Judgment call: no release names this.
- **P540 (plan). A retry only when the first attempt did nothing outside
  the chat.** A goal step uses the restart rule of the runtime
  (`changelog.md` section 7, row "State lost at a restart").
  - **Problem in the reference:** a step that failed for a transient reason
    runs again with the same instruction. Nothing checks what the first
    attempt did (`server/group-goal-run.ts:288-298`). A step that timed out
    after it sent an email can send it two times. No test shows it. The
    release problem: "The same work done or delivered two times" (v0.1.108,
    v0.1.150, v0.1.182).
  - Update (v0.1.186): the transient retry did not change
    (`server/group-goal-run.ts:295-305`). A second path now runs a lead
    step again: the re-ask of a malformed reply (`:363-376`). A solo lead
    does the work in its own turn, so the work of the first reply can be
    done two times. The only guard is the prompt text "Do not repeat the
    work or the assignments you already made." (`:19`). The rule of this
    proposal applies to the re-ask too.
- **P541 (plan, after step 8). The goal end, the routine run and the card
  change in one transaction.**
  - **Problem in the reference:** the card and the routine run are in two
    stores. The routine run is saved later, after the card write
    (`server/host/goal-cards.ts:110`, `server/routines.ts:1335-1366`). The
    code needs a repair rule for a crash between the two writes
    (`server/index.ts:8787` at `238f2c67e`). The release problem: "State lost at a restart
    or a crash" (v0.1.24, v0.1.107, v0.1.165).
- **P542 (plan). The goal has its own cost, and an optional spend limit.**
  The goal row adds the usage of each step, and the card shows it. A limit
  for each goal ends the goal `blocked` before the next step.
  - **Problem in the reference:** a routine run of a room goal never gets a
    cost (`server/routines.ts:1262-1269`, `:1289`). The card has no cost.
    Only the workspace limit stops a goal, at the next step
    (`server/spend.ts:22-59`). The v2 plan put a goal limit in "Later"
    (`docs/plans/2026-09-02-goal-mode-v2.md:170`, `:181`). The release
    problem: "Usage and cost numbers corrected" (v0.1.90, v0.1.170,
    v0.1.178).
- **P543 (decision). Follow the reference: one loop for a room and a chat
  of one.**
  - **Problem in the reference:** a separate one-on-one engine shipped on
    2026-10-24, and the reference deleted its 1,087 lines on 2026-10-26
    (commits `12fc6ce7c`, `d97559347`). Now one loop runs both, with
    `solo: true` (`server/host/one-on-one-goals.ts:190-194`). The release
    problem: "A feature added, then removed or reversed". No release note
    names it.
- **P544 (plan, the card in `bot-desktop`). A card change that comes before
  its row is not lost.** The fold of `bot-core` keeps the last state of
  each card by id, and the window reads it when it opens a task.
  - **Problem in the reference:** the client drops a patch for a row that is
    not loaded, or for a room task that is not open
    (`src/state/store.tsx:1279`, `:1285`, `:1301`). The card can say
    `working` after the goal ended, until a reload.
  - Judgment call: no release names this.
  - **Note (v0.1.190):** the new goal bar keeps the live frames of the goal
    cards of the open thread by id, also for a card that is not loaded,
    when the transcript has more history
    (`src/components/ThreadGoals.tsx:53-57`, `:90-95` at `54a74441f`). So
    the bar is correct in that case. Whether the transcript row still drops
    the patch was not checked. The proposal stands for the card in the
    transcript. See P1141.

## New proposals from v0.1.186 (P803 and P804)

- **P803 (with P535 and P536). A lead reply with no valid decision is asked
  again a fixed number of times, and the count is stored.** Follow the
  reference (`server/group-goal-run.ts:10-11`, `:17-20`, `:363-377`;
  commits `9d7297ac1`, `05d5978b4`, in the tag):
  - Count the misses in a row, and set the count to 0 at a valid decision.
  - Stop at 3 misses, or at a miss on the last turn, with `blocked` and
    the count in the detail.
  - Each re-ask is a new lead step and a turn of the run.
  - The next lead prompt gets a fixed note with an example decision.

  This applies also to a typed decision (P536): a model can end a turn
  with no call of the tool.
  - **Problem in the reference:** the count is a variable of the loop
    (`server/group-goal-run.ts:320`), so a restart loses it with the rest of the loop state (P535).
    The release problem: "State lost at a restart or a crash" (v0.1.24,
    v0.1.165). The guard against work done two times is only prompt text
    (`:19`), which is "The same work done or delivered two times, or lost"
    (v0.1.108, v0.1.150, v0.1.182). The progress line "Asking again
    (N/3)." is plain English with no text code (`:371`), but the line of
    the transient retry has one (`:302-303`). No test covers a re-ask in a
    room.
  - Ours: the miss count is a field of the goal row (P535), the event has
    a typed code (P228 of [`bot-coordination.md`](bot-coordination.md)),
    and a re-ask follows the rule of P540.
- **P804 (later, the bot API). A goal sent through the bot API can refuse
  while a card waits.** Follow the reference: the body field `answer:
  "never"` makes the route answer 409 with `code: "card_waiting"` while a
  question, approval, password or sign-in card is open, and it writes
  nothing. A `sendId` retry of a goal that the route already took still
  answers 202. Any other value of `answer` gives 400
  (`server/routes/bot-messages.ts:172-186`, `:228-234`, `:280`; commit
  `6b7ca34a3`, after the tag).
  - No release problem. The tests of the reference cover only plain sends
    (`server/routes/bot-messages.test.ts:673-788`), so our tests add the
    goal branch.

## New proposals from v0.1.187 (P821)

- **P821 (plan, with P803; the new goal step after step 15 and the context
  step of P247). A goal step after a compaction keeps the goal prompt as
  its last text.** Follow the reference in the rest: a one-on-one goal
  step that starts a new engine session after a compaction gets the
  history with the preamble of a compacted conversation, and it continues
  the run (`server/turn-context.ts:39-42`, `:74-87`;
  `server/index.ts:7737`; `server/host/one-on-one-goals.ts:119-127`; all
  at `238f2c67e`, commit `1eeba78a5`, after v0.1.186). Our step puts the
  line "continue the pending work" before the goal prompt, so that the
  last instruction that the lead reads asks for its decision.
  - **Problem in the reference:** after a compaction, the generic line
    "[Continue the pending work in this conversation ...]" comes after the
    goal prompt (`server/turn-context.ts:75` at `238f2c67e`). The goal
    prompt ends with the rules of the control envelope
    (`server/group-goal-run.ts:226-232` at `238f2c67e`), so this line
    is now the last text that the lead reads. Only the first turn after
    each compaction gets it (`server/resume-plan.ts:20`,
    `server/index.ts:8362`). No goal test covers a
    compaction during a goal. A lead reply with no valid envelope ends the
    goal or uses a re-ask (P803). The release problem of the envelope is
    in v0.1.154 and v0.1.186 (P536).
  - Judgment call: no release names a goal step after a compaction. If
    the author wants to keep the reference, the step follows it as it is.

## New proposals from the update to `54a74441f` (v0.1.190)

The update read `fa1a92378..54a74441f`. The research file has the facts in
its section "Changes up to `54a74441f` (v0.1.190)". Each line of the
reference here is at `54a74441f`. The main session gives the P-numbers.

- **P1139 (gap, no step yet, see "Gaps that have no step" of `README.md`:
  the rooms step of P286, with P334 of [`mentions.md`](mentions.md)). A tag
  that reaches many bots does not choose the lead of a goal.** The
  reference chooses the lead of a room goal in this order: the lead that
  the person picked, else the first bot that the goal line tags, else the
  room rule (`server/index.ts:10585`, `:10666-10669`). The room rule is the
  room's default lead, else the first Chief of Staff, else the first member
  (`server/group-goal-run.ts:179-190`). We follow the picked lead, a tag of
  one bot by its name and the room rule.
  - Better than the reference: `@all`, `@everyone` and a department tag do
    not skip the room rule.
  - **Problem in the reference:** the tag check returns every member for
    `@all` or `@everyone` (`server/store.ts:224`). So the lead is the first
    member in room order, and the room's default lead and the Chief of
    Staff are skipped. A department tag makes the first member of that
    department the lead, also when the department has a Chief of Staff
    (`server/store.ts:227`; `shared/department-mention.ts:29-45`). A person
    who writes "@all ship the release" expects all bots to work on it. The
    person does not expect the first bot of the list to lead. No test
    covers a goal that starts with one of these tags. The release problem:
    none. This is a judgment call.
  - Options:
    - a. Follow the reference: the first bot that the tag gives leads.
    - b. Only a tag of one bot by its name chooses the lead. `@all` and
      `@everyone` use the room rule. A department tag uses the room rule
      inside that department. The room's lead leads if it is a member of
      the department. Else the department's Chief of Staff leads. Else its
      first member leads.
  - Ours with option b: the goal command gets the resolved tags as a typed
    list (P326 of [`mentions.md`](mentions.md)). One function chooses the
    lead from that list and the room, and a test covers each tag kind.
- **P1140 (plan, the goal step after step 15, with P535). The list of the
  goals of a thread.** Follow the reference of v0.1.190: a read of the goals
  of one thread, newest start first, 50 by default and 200 at most, with a
  cursor that is the id of a goal of that thread
  (`server/routes/threads.ts:154-167`; `server/host/message-pages.ts:5`,
  `:11-16`; `server/message-db-goals.ts:12-26`). The read checks that the
  viewer can see the thread before it reads anything
  (`server/routes/threads.ts:158-160`). We have
  no HTTP (D10), so this is a command of the desktop core with the same
  checks, typed refusals and limits.
  - Better than the reference: the list reads the goal row of P535, not the
    JSON of the card messages.
  - **Problem in the reference:** there is no goal record. The list orders
    the card messages by a field of their JSON. It needs an index on a JSON
    expression and forces it with `INDEXED BY`
    (`server/message-db-goals.ts:4-10`). The start-up repair finds the
    running goals by the JSON of each card too (`:29-34`). Each new view of
    goals needs one more JSON index. The release problem: none. This is a
    judgment call. It is the same cause as P535: the goal has no row.
  - Ours: the goal row has the thread, the start time and the status, with
    one index on (thread, start time). The list and the start-up repair
    read that row.
- **P1141 (plan, the goal card in `bot-desktop`, with P544 and P690 of
  [`look-and-design.md`](look-and-design.md)). The goal bar and the Goals
  panel.** Follow the reference of v0.1.190:
  1. The header of a chat and of a room shows the newest goal: its status
     icon, its text, "<status> · <turns>" in a polite live region, and its
     detail (`src/components/GoalRunCard.tsx:66-87`;
     `src/components/ChatView.tsx:1047`; `src/components/GroupView.tsx:495`).
  2. A "Goals" button opens a panel with each goal, its start and end, a
     jump to its message and a dismiss (`src/components/ThreadGoals.tsx:190-282`).
  3. A goal that is not `working` can be dismissed. The dismissed ids are
     kept for each viewer and thread, and the messages do not change
     (`:119`, `:126-137`).
  4. The bar keeps live card changes by id (`:53-57`, `:90-95`).
  5. The bar shows only in Advanced mode. P690 decides if we have two
     modes. If we have one mode, the bar is in it.
  - Better than the reference: an error of the read shows.
  - **Problem in the reference:** when no goal is known, the bar draws
    nothing, also after a failed read (`src/components/ThreadGoals.tsx:173`,
    `:76-85`). The panel shows "Couldn't load earlier goals." only when it
    is open (`:273-276`), and the person cannot open it with no bar. So
    the person cannot tell "this chat has no goal" from "the app could not
    read the goals". The release problem: none. This is a judgment call.
  - Ours: the goal list comes from the core (P1140). A failed read is a
    typed refusal, and the window shows it.
- **P1142 (plan, the goal card in `bot-desktop`, with P1141). A jump to a
  goal does not change the conversation.** Follow the
  reference of v0.1.190 for the jump: load the transcript until the goal
  message is there, then focus it (`src/components/ThreadGoals.tsx:139-170`).
  For a viewer who may only read, the reference shows a goal of another
  version in the panel, with "This goal message is from another version of
  the conversation." (`:159`, `:245-248`).
  - Better than the reference: each viewer gets that read-only view. A
    switch of the version is a separate, explicit action.
  - **Problem in the reference:** in a one-to-one chat, "Jump to message"
    on a goal of another version switches the version on the server, with
    no question, for a viewer who may write
    (`src/components/ThreadGoals.tsx:158-166`). The route sets the active
    leaf and marks the thread `rewound`
    (`server/routes/bot-messages.ts:621-623`). The next turn of the bot
    then does not resume its engine session, and it works from that
    version (`server/resume-plan.ts:22`, `:35`;
    `server/index.ts:7698-7699`, `:8344`). A person who wanted only to look
    at an old goal changes what the bot continues from. The release
    problem: none. This is a judgment call.
  - **Problem in the reference:** the jump reads every older page between
    the loaded part and the goal, in two passes at most
    (`src/lib/focus-message.ts:24-36`; `src/components/ThreadGoals.tsx:149-157`).
    The server can already give a window around one message
    (`server/routes/threads.ts:177-182`). For an old goal in a long chat,
    the window loads all those messages first. The release problem: none.
    This is a judgment call.
  - Ours: the jump reads one window around the goal message. A goal of
    another version opens read-only, with a button "Switch to this
    version". Only that button changes the active version.

The most important: P1142, because a look at an old goal can change what
the bot works from, and P1139, because one tag silently removes the room's
choice of lead.

## New proposals from the update to `eb9059671` (v0.1.193)

The update read the commits of `b73c43d5e..eb9059671` that the main session
gave to this file. The research file has the facts in its section "Changes
up to `eb9059671` (v0.1.193)". Each line of the reference here is at
`eb9059671`.

- **P1255 (plan, the goal step after step 15, with P535, [P353](chat-and-teams-site.md)
  and [P314](notifications.md)). A goal that ends `needs-input` waits on
  the person.** The end of a goal with `needs-input` is a wait on the
  person, as an open question card is. The chat shows in the list of what
  waits on the person. It leaves the list when the person writes in that
  chat, or when the window of that list ends. A notice goes out for each such goal, also for
  a goal that the person started.
  - Better than the reference: a goal that needs the person shows where
    the other questions to the person show.
  - **Problem in the reference:** a goal that ends `needs-input` does not
    rest on the person. The goal card has the kind `goal.run`, which is
    not one of the card rows of the person waits
    (`server/host/person-waits.ts:28`). A goal routine has the target
    `room-goal` (`server/routines.ts:1161-1167`), and the routine reports
    return for each target that is not `bot`
    (`server/automation-reports.ts:370`, `:392`). So a goal never writes
    the NEEDS INPUT report line that rests on the person
    (`server/host/person-waits.ts:31-33`). A goal routine sends one
    "question" notice (`server/host/goal-cards.ts:110-123`). A goal that
    the person started sends no notice, because `finishGoalRun` finds no
    routine run (`server/routines.ts:1349-1354`). Only the card says
    "Needs your input". The release problem: none by name. This is a
    judgment call. The reference repaired the same gap for routine reports
    in v0.1.193 (`19fe17442e`, #8320). Its commit text says that the chat of such a
    report "never reached the phone's Needs you section, row badge, Updates
    pill or Inbox". The repair does not cover goals.
  - Options:
    - a. Follow the reference: only the card and, for a goal routine, one
      notice.
    - b. A goal that ends `needs-input` is a wait on the person, for a
      goal routine and for a goal that the person started.
  - Ours with option b: the goal row of P535 has the status `NeedsInput`
    and its end time. The list of what waits on the person reads the goal
    rows with that status, with the window of the other waits. The person's
    next line in that chat ends the wait. A test covers a goal that the
    person started and a goal routine.

## New facts for the proposals, from the update to `eb9059671`

- **P1139:** `departmentMentions` did not change. Commit `6a6b2e588c` moved
  it to `shared/department-mention.ts:55-71`. The new function
  `mentionedDepartmentNames` (`:27-51`) is not on the goal path
  (`server/host/team-messages.ts:272`, `server/team-mentions.ts:50`). The
  goal lead is now at `server/index.ts:10659-10661`, and `roomResponders`
  did not change in this range (`server/store.ts:217-239`).
- **P821:** the order still holds. `FOLD_CONTINUATION` comes after the goal
  prompt (`server/turn-context.ts:82-83`), and the condition is at
  `server/index.ts:7720`. The new `continuation` input of
  `buildTurnContext` comes only from a resumed coordination
  (`server/index.ts:7719`), not from a goal step.
- **P538:** the in-step retry of a room step is now at
  `server/index.ts:10501`. The code did not change.
- **P541:** the repair rule for a crash between the two writes is now at
  `server/index.ts:8765`. `finishGoalRun` is at
  `server/routines.ts:1348-1379`. The code did not change.

## New facts for the proposals, from the update to `26a102f16`

The goal code did not change in `eb9059671..26a102f16`. Only these citations
of the section above moved. (Correction, batch 23: `f14e7def1e`, v0.1.194,
changed `server/team-mentions.ts` in this range. It adds the import of
`teammateMentions` and the function `tagsTeammate` (`:11-14` at
`68e42e6e61`), so the cite `:50` moved to `:55`. Whether the goal path
uses `tagsTeammate` was not checked.) At `26a102f16`:

- **P1139:** `server/host/team-messages.ts:272` is `:301`,
  `server/team-mentions.ts:50` is `:55`, and the goal lead
  `server/index.ts:10659-10661` is `:10652-10654`.
  `shared/department-mention.ts` and `server/store.ts:217-239` did not move.
- **P821:** `server/index.ts:7720` is `:7713`, and `:7719` is `:7712`.
  `server/turn-context.ts:82-83` did not move.
- **P538:** `server/index.ts:10501` is `:10494`.
- **P541:** `server/index.ts:8765` is `:8758`. `finishGoalRun` stays at
  `server/routines.ts:1348-1379`.

## New facts for the proposals, from the update to `68e42e6e61`

Batch 23 read the notes of batches 20 and 21 for this file. The goal code
did not change in `26a102f16..68e42e6e61`. Only these citations moved. At
`68e42e6e61`:

- **P1139:** the goal lead `server/index.ts:10652-10654` (at `26a102f16`)
  is `:10651-10653`. `server/host/team-messages.ts:301`,
  `server/team-mentions.ts:55` and `server/store.ts:217-239` did not move.
- **P821:** `server/index.ts:7713` is `:7712`, and `:7712` is `:7711`.
- **P538:** `server/index.ts:10494` is `:10493`.
- **P541:** `server/index.ts:8758` is `:8757`. `finishGoalRun` is at
  `server/routines.ts:1339-1370`.
- **P1255:** `server/routines.ts:1161-1167` (at `eb9059671`) is
  `:1152-1158`, and `:1349-1354` is `:1340-1345`. The code of these lines
  did not change.

## New facts for the proposals, from the update to `741b0e8684`

Batch 24 read `68e42e6e61..741b0e8684`. The goal code did not change. At
`741b0e8684`:

- **P1255:** still open. Commit `7b94f66a10` settles stale routine
  questions only for the target `bot`
  (`server/automation-reports.ts:139`, `:419`, `:444`), and the goal card
  is still not one of `CARD_ROWS` (`server/host/person-waits.ts:28`).
  `server/routines.ts:1152-1158` and `:1340-1345` did not move.
- **P821:** `server/index.ts:7711` is `:7710`, and `:7712` is `:7711`.
  The condition of `continuingAfterFold` (now `:7711`) also needs no
  file comment. A goal step is
  a card continuation, so P821 does not change.
- **P1139, P538, P541:** `server/index.ts:10651-10653`, `:10493` and
  `:8757` did not move. `finishGoalRun` stays at
  `server/routines.ts:1339-1370`.
- **P541:** a routine can now run for several bots, but only with the
  target `bot` (`server/routine-input.ts:118-119`). A goal routine keeps
  one run for each time, so the two stores of P541 did not change.

## New facts for the proposals, from the update to `551b3a887f`

Batch 25 read `741b0e8684..551b3a887f`. The goal code did not change. The
research file has the facts in its section "Changes up to `551b3a887f`
(v0.1.199 and after)". At `551b3a887f`:

- **P1139, P538, P541, P821:** each cite of `server/index.ts` moves by -1.
  The goal lead `:10651-10653` is `:10650-10652`. The in-step retry
  `:10493` is `:10492`. The repair rule `:8757` is `:8756`.
  `continuingAfterFold` `:7711` is `:7710`.
- **P541:** `finishGoalRun` `server/routines.ts:1339-1370` is
  `:1335-1366`. Commit `9ad7c8677e` makes a routine run that a person
  refused on a card end "partly done" (`server/routines.ts:1292-1293`).
  A goal routine run does not get this rule: `handleRuntimeEvent` returns
  for a `room-goal` run at each `turn.completed` (`:1262-1269`). So the
  two stores of P541 did not change.
- **P1255:** still open. The goal card is still not one of `CARD_ROWS`
  (`server/host/person-waits.ts:30`). Commit `8dfc8b0f8d` changes only who
  clears the "waiting on you" state of a chat (`:85-91`, `:168-182`).
  `server/routines.ts:1152-1158` is `:1148-1154`, and `:1340-1345` is
  `:1336-1341`.
- **P1140:** the place proxy still forwards the goals route (`server/places/place-proxy.ts:78`).

## New facts for the proposals, from the update to `3597bf62b6`

Batch 26 read `551b3a887f..3597bf62b6` (v0.1.200 and v0.1.201). The goal
code did not change. The research file has the facts in its section
"Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)". At `3597bf62b6`:

- **P1139, P538, P541, P821:** the goal lead `server/index.ts:10650-10652`
  is `:10646-10648`. The in-step retry `:10492` is `:10488`. The repair
  rule `:8756` is `:8749`. `continuingAfterFold` `:7710` is `:7699`.
- **P541:** `finishGoalRun` `server/routines.ts:1335-1366` is
  `:1332-1363`. `handleRuntimeEvent` still returns for a `room-goal` run
  at each `turn.completed` (`:1259-1266`). A goal routine is still never
  paused (`:397`, `:409`). The two stores of P541 did not change.
- **P1255:** still open. The goal card is still not one of `CARD_ROWS`
  (`server/host/person-waits.ts:30`).
- **P1140:** the place proxy still forwards the goals route
  (`server/places/place-proxy.ts:78`).

### New proposal

- **P1884 (plan, with the goal route of `bot-core` and `bot-protocol`). A
  goal request refuses each field that a goal does not use.** The goal
  request is its own wire type with only the text, the `sendId` and the
  thread. A request with app tags, a page from the browser, a pointed pick
  or a widget press does not parse as a goal, and the error names the
  field.
  - Problem in the reference: the route refuses a pointed pick and a page
    from the browser for a goal (`server/routes/bot-messages.ts:287`), but
    it checks the app tags and then drops them with no word
    (`:256-257`, `:286-298`; only a chat message keeps them, `:439`). The
    person tags an app for the goal, and the goal runs without it. Each
    new field of the chat message must be added to the refusal list by
    hand: the page from the browser of v0.1.201 was added, the app tags
    of v0.1.200 were not. A judgment call; no release problem of section
    5 names this case.
  - Test: a goal request with an app tag gives a parse error that names
    `apps`, and no goal starts.
