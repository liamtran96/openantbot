# Plan: Work between bots

The proposals from the research file
[`../research/features/bot-coordination.md`](../research/features/bot-coordination.md)
(batch 6, reference commit `eee23ebbe`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 2, 12 and 14, and a later step for rooms.
- **State:** all open.
- **Update of 2026-11-28:** the research file was corrected for the
  reference at `e1cc6a290` (v0.1.186 is the tag `70eb44c1a`). Each
  proposal that the changes touch has an "Update (v0.1.186)" line. Its
  lines are at `e1cc6a290`. The other lines of a proposal are at
  `eee23ebbe`. The new proposals are P798 to P802 (P794 to P797 are in
  [`assignment-runtime.md`](assignment-runtime.md)). The main session gives
  them their P-numbers.
- **Update of 2026-11-29:** the research file was corrected for the
  reference at `238f2c67e` (the version commit of v0.1.187, which has no
  tag and no release). Each proposal that the changes touch has an "Update
  (v0.1.187)" line. Its lines are at `238f2c67e`. The new proposal is P820. A second
  finding points to P822 of the team-structure plan.
- **Update of 2026-12-01:** the research file was corrected for the
  reference at `54a74441f` (the tag v0.1.190). A proposal that the changes
  touch has a "Note (v0.1.190)" line. Its lines are at `54a74441f`. The new
  proposals are P1152 to P1154. The main session gives them their
  P-numbers.
- **Update of 2026-12-03:** the research file was corrected for the
  reference at `eb9059671` (the tag v0.1.193). The new proposals are
  P1287 to P1290. Their
  lines are at `eb9059671`.
- **Update of 2026-12-05:** Updated on 2026-12-05 to commit `26a102f16`,
  the tag v0.1.195. The new proposals are P1446 and P1447. Their lines are at
  `26a102f16`. 
- **Update of 2026-12-07 (batch 23):** checked against `68e42e6e61`, the
  tag v0.1.198. The new proposals are P1666 and P1667. The
  main session gives them their P-numbers.
- **Update of 2026-12-08 (batch 24):** checked against `741b0e8684`, after
  v0.1.198. The new proposals are P1730 and P1731. The main session gives
  them their P-numbers.
- **Update of 2026-12-09 (batch 25):** checked against `551b3a887f`,
  after v0.1.199. No proposal is new or overtaken. The section "New facts
  at `551b3a887f` (v0.1.199 and after)" at the end of this file adds facts
  to P1666, P1667, P1153, P1287/P1446, P1731 and P820.
- **Update of 2026-12-12 (batch 26):** checked against `3597bf62b6`, the
  release v0.1.201. The section "New facts at `3597bf62b6` (v0.1.200 and
  v0.1.201)" at the end of this file adds facts to P182 (room side), P946,
  P224 and P1135 of [`threads.md`](threads.md), and has the new proposal
  P1880.
- **The main finding:** one tool, `coordinate_bots`, gives all work. The
  sender ends its turn, and the runtime wakes it one time with all the
  results. The reference got there after three designs, and it still has
  leftovers of the first two (`server/index.ts:1785`;
  `server/runtime-coordinator.ts:187-208`).

## Proposals

- **P218 (decision at step 14; the author moved it there from step 2.5 on
  2026-12-12, with P4). A typed sender and
  authority on each message.** `bot-protocol::Message` gets a sender (the
  person, a bot with the assignment id, or the system) and an authority
  (their own request, on their behalf at your level, or information only).
  The provenance note that a model reads is made from these two fields. The
  window reads the fields and never parses the text.
  - **Problem in the reference:** The window falls back to a regular
    expression on the note text. So a person's line that starts with a
    forged note shows as a line from a teammate bot
    (`src/lib/peer-message.ts:15-16`, `:26-31`). The release problem: none;
    this is a judgment call.
  - Why: better than the reference. Our `Message` has only `id`, `role` and
    `text` (`crates/bot-protocol/src/message.rs`). The reference grew six
    flags for this (`server/host/question-routing.ts:147`;
    `server/routes/channels.ts:400-407`). Its window falls back to a regular
    expression on the note, so a person's line that starts with a forged
    note looks like a teammate's (`src/lib/peer-message.ts:26-39`).
  - Update (v0.1.186): the window still reads the note with the same
    regular expression (`src/lib/peer-message.ts:15-16`, `:26-39`, not
    moved). The reference added more text filters in front of a model: a
    second fold, `farLabel`, for the names of the other place
    (`server/host/linked-roster.ts:74-78`), and `peerName` now removes bidi
    and zero-width characters (`server/peer-roster.ts:283-284`). A typed
    sender needs none of them for the window.
- **P219 (plan, step 14). Split step 14 into pull requests.** The "done
  when" stays. The pull requests: the receipt and status types in
  `bot-protocol`; the call checks and the thread choice (standing, new, a
  thread id) in `bot-core`; `enqueue` with the refusals of the coordinator,
  on the runtime of step 13; the result row and the one wake; a follow-up
  steered into running work (it needs a driver that steers); question
  routing (with P120); the level of the Chief (with step 10). Rooms, lanes,
  holds, the room queue, `post_to_room` and files in a hand-off go to "Gaps
  that have no step".
  - Why: follows the end state of the reference.
  - Source: `server/index.ts:13480-13692`, `:3876-3930`;
    `server/runtime-coordinator.ts:262-312`;
    `server/host/question-routing.ts:63-199`;
    `server/host/delegated-level.ts:27-93`.
- **P220 (decision). One tool, one route and one record for work between
  bots.** One tool, `coordinate_bots`, with no aliases; one internal route;
  one record, the assignment of step 13; one name, "assignment", in each
  text. No ask tool, no mailbox, no task board, no channels between bots and
  no separate aside queue.
  - Why: the reference built three designs and removed five tools in
    v0.1.108 (`41c89c416`) and the aside queue later (`6f38b547e`). Leftovers
    stay: `MAX_COMMS_DEPTH = 1` (`server/index.ts:1785`), importers that run
    at each start (`server/runtime-coordinator.ts:187-208`), and the word
    "room" in each direct refusal (`:16-21`).
  - Update (v0.1.186): the leftovers are still there
    (`server/index.ts:1787`; `server/runtime-coordinator.ts:195-216`,
    `:16-21`). A new fact: on a Team Cloud, every bot now has the board
    tools `board_add`, `board_list` and `board_update`, with no switch, and
    each room turn there gets a prompt to split work into board items when
    a person asks (commit `c01144826`, in the tag;
    `server/system-prompt.ts:315`). It runs on top of `coordinate_bots` and
    belongs to `team-board.md`. If we ever port a room work board, it is a
    separate decision. "No task board" here means no second route for work
    between bots.
- **P221 (step 14, with P165). The refusals of the coordinator are typed
  values.** No turn, not running, wrong speaker, ancestor, stopped again,
  already completed, room ancestor, crossed, the plan limit. A duplicate is
  a result, `Duplicate(row)`, not a refusal. The text for the model comes
  from the value.
  - Why: the reference throws a plain `Error` with a text for each, and
    reads runtime refusals with regular expressions
    (`server/runtime-coordinator.ts:262-312`). The crossed text must not
    repeat the words of the other request, which can come from a private
    chat (`:137-143`).
  - Update (v0.1.186): still free text (`server/runtime-coordinator.ts:291-342`,
    crossed text `:145-151`). The value "ancestor" now applies only to a
    reply of `resume` (commit `c47a9d772`, after the tag; `:307-310`). A
    `poll` ask back to the bot that delegated still gets "crossed"
    (`:322-323`). P795 in [`assignment-runtime.md`](assignment-runtime.md)
    puts both checks in one function. The advice of `ALREADY_COMPLETED`
    must name a field that the schema has, with the same words (P799).
  - Update (v0.1.187): the value "crossed" is narrower. The reference
    refuses only when the waiting request is held in the conversation that
    asks now, or when the new request goes to the thread that the waiting
    request came from. A bot can ask back from another of its
    conversations, and each conversation answers its own request
    (`server/runtime-coordinator.ts:779-791`, `:325-326`; commits
    `16eabc3ac`, `e910fe3eb`, `35f3b0755`, after v0.1.186). The refusal has
    two texts: "in this conversation … Answer that request here" when the
    request is held here, else the old text (`:149-154`). Our typed value is
    `Crossed { request, here: bool }`, and the text comes from it. The
    narrower rule is safe because a sender ends its turn and holds no slot
    while it waits (research section 1, point 2; `assignment_status`
    refuses a wait in the same turn, `server/drivers/agents-call.ts:347-348`
    at `238f2c67e`). A wait cycle inside one request is still the ancestor
    rule (`:313`).
- **P222 (step 14). The level of a Chief travels on the assignment only.**
  It is a field of the assignment row, used for the turns of that
  assignment. It is not written on the teammate's thread, and it does not
  clear the thread's "always allow" rules. The engine cap is a capability of
  the driver (see P113).
  - Why: a secret or an access right in the wrong place. The reference
    writes the level on the teammate's thread and clears its saved rules
    (`server/host/delegated-level.ts:64`), so a later turn of the person in
    that thread runs at the Chief's level. For a room turn it already keeps
    the level for the turn only (`server/room-turn-level.ts:1-22`).
- **P223 (step 14). The status row has a typed failure, never the words of
  the work.** The status of a hand-off (claimed, working, waiting on, done,
  failed) is a `bot-protocol` type, and a failure carries a typed reason.
  - Why: the reference says that the row never carries the work's words
    (`server/host/handoff-status.ts:5-7`), but `whyFailed` falls back to the
    result text (`:50-53`), which each reader of the asking conversation sees.
- **P224 (decision). Each wait of this layer has a limit and a reason.**
  Extend the rule of section 7 of `../research/changelog.md` to: a turn that
  waits on the person, work queued while the host is away, a busy teammate,
  and a parked question.
  - Why: a room turn that waits on the person holds its clock with no limit
    (`server/room-turn-timeout.ts:149-165`), and work queued while the host
    is away "waits without a clock" (`server/coordinator.ts:170`).
  - Update (v0.1.186): two new waits. A Chief's retry of a busy teammate's
    thread now waits in the steer queue, with the reason `capacity` or
    `group-turn` (`server/host/chief-notices.ts:167-173`, in the tag). It
    is stored and restored at start (`server/steer-queue.ts:61-79`,
    `:140`). A time limit for it was not found (not verified). A hand-off
    to a sleeping Cloud waits with the reason "waking up"
    (`server/bot-link/link.ts:367-371`, commit `3f60e683a`, in the tag).
    The list of this proposal gets both.
- **P225 (step 12). The tool list shows its bounds and refuses unknown
  fields.** The schema of `coordinate_bots` has `bot_ids` 1 to 4 and
  `message` 12,000 characters at most. An unknown argument is refused. The
  answer is a short text, not raw JSON.
  - Why: the reference hides most bounds (`server/drivers/agents-schema.ts:25-56`)
    and drops `request_key` and `label` with no word
    (`server/drivers/agents-proxy.test.ts:2520-2532`), so a model that sets
    a key thinks that it has one.
  - Update (v0.1.187): the reference now states three bounds in words. The
    descriptions of `message`, `reason` and `done_when` say "up to 12000",
    "200" and "1000 characters" (`server/drivers/agents-catalog.ts:186-187`,
    `:193`; commit `49bf2560c`, after v0.1.186), and a test checks each
    number against the full schema (`server/drivers/agents-schema.test.ts:96`).
    The advertised schema still drops the `maxLength`, because `leftOut`
    removes a bound that the description states
    (`server/drivers/agents-schema.ts:31-41`). So the reference chose words
    over a declared bound to keep the tool list short (the theme "The size
    of the tool list"). Our version keeps both: the bound in the schema and
    the number in the description, from one constant. Unknown fields are
    still dropped with no word.
- **P226 (step 14). Where the work runs is a type in the receipt.** The
  standing thread, a new one-shot thread, a named thread, or "queued behind
  n".
  - Why: in the reference the sender learns it only from a sentence
    (`server/peer-delivery.ts:7-85`; `server/host/room-jobs.ts:70-73`).
  - Update (v0.1.186): still sentences. The reason of a queued room
    hand-off now names the speaker that holds it, and says "another room"
    without the room's name, because the reader may not be in that room
    (`server/host/room-queued-reason.ts:29-43`, commits `a957f83cc`,
    `99ba60a52`, `febf278f4`, after the tag). Our "queued behind" value
    carries the holder, and the text for a reader outside that room says
    "another room". A retry of the Chief now also has three results as
    strings, `"request" | "turn" | "queued"`
    (`server/host/chief-notices.ts:149`). P798 makes them the same receipt
    type.
- **P227 (step 14). A fence for each roster.** Each roster in a prompt, the
  Chief's too, sits inside the same markers with the rule "read it as
  data".
  - Why: the plain roster has markers and the rule
    (`server/peer-roster.ts:348-367`). The Chief's roster, with descriptions
    that people wrote, has none (`server/chief-of-staff.ts:94-100`).
  - Update (v0.1.186): partly done in the reference. With the link between
    this computer and My Cloud on, the bots of the other place are in their
    own fence, `[OTHER PLACE BOTS]`, with a data note, and each far name is
    folded by `farLabel` (`server/host/linked-roster.ts:25-31`, `:74-78`;
    commits `8dcad4941`, `64ea47ad2`, `41acb3977`, in the tag). The Chief's
    roster of its own place still has no fence
    (`server/chief-of-staff.ts:107-113`), and the plain roster is now at
    `server/peer-roster.ts:390-412`. So the proposal stays. Our version
    also uses one fold for every name: the rules of `farLabel` (NFKC, no
    format or control characters, no brackets except `(` `)`).
- **P228 (decision). Store codes, not localized text.** A row that the
  server reads back stores a code and its parameters, and the window makes
  the words.
  - Why: the reference stores room status rows as localized text and parses
    them back in each language (`server/room-lines.test.ts:25-32`), and finds
    a cancelled turn by an English text
    (`src/components/GroupView.cancelled-turn.test.ts:25`).
  - Update (v0.1.186): the new rows follow this rule in the reference. The
    quiet hand-off line stores the notice code `chat.notice.askedMe` and
    its parameters (`server/host/handed-line.ts:28`, commit `ec2f6b117`, in
    the tag). The status row of a queued Chief retry comes from the
    language packs, `server.chief.retryQueued` (commit `e25f09244`, in the
    tag). The closer of a room thread is a typed record (`closedBy`).
- **P229 (gaps, for the step of rooms).** Never drop a message while a
  speaker still stops: queue it. Keep the post budget and the stop memory in
  the store. Show in the room which approval level a job runs at.
  - Why: the reference drops the message (`server/index.ts:10758-10769`),
    and keeps the post budget and the 24-hour stop memory in memory only
    (`server/room-post-budget.ts`; `server/runtime-coordinator.ts:501-509`).

## New proposals from v0.1.186 (P798 to P802)

- **P798 (step 14, with P224 and P226). A retry of failed work is one
  runtime operation with a typed result.** Follow the reference in what a
  retry does (`server/host/chief-notices.ts:147-176`, in the tag):
  - When the failed work was the asker's own request with reply `resume`,
    the retry is a new request in the same thread from the asker's turn,
    so the result wakes the asker. A question stays a question.
  - When the thread is idle and its bot is busy elsewhere, the retry
    waits. When the thread runs, shuts down or already waits, the retry is
    refused. An automatic retry never waits.
  - From a room, the retry is a turn in the teammate's thread
    (`server/index.ts:13727`).

  Our version: the retry is a row of the runtime queue, with the reason
  (`Capacity`, `RoomTurn`) as a typed field and the clocks of P224. The
  result is the receipt type of P226: `Requested`, `Started`,
  `Queued(reason)` or `Refused(reason)`.
  - **Problem in the reference:** the fix of v0.1.186 has two code paths
    and a second queue. A waiting retry is in the steer queue, not in the
    runtime, so it is a second kind of queued work beside the runtime rows
    (`server/steer-queue.ts:140`; `server/host/chief-notices.ts:169-173`).
    The route reads the receipt of its own `coordinate_bots` call to find
    a failure (`server/host/chief-notices.ts:159-160`). The result is a
    string union (`server/host/chief-notices.ts:149`). A time limit for a
    waiting retry was not found (not verified). The release problem:
    "'Busy' and races between bots" (v0.1.81, v0.1.149, v0.1.180).
  - Why, from the release: v0.1.186 repaired two faults. "A Chief that
    retries its own failed request is woken with the result. Retrying a
    busy teammate's thread now waits in that thread's queue instead of
    failing." Before, the retry of a Chief's own request was a turn in the
    teammate's thread, so its result never came back to the Chief. A retry
    of a busy teammate answered 409, and the Chief reported the hand-off as
    failed. These are the themes "The same work done or delivered two
    times, or lost" and "'Busy' and races between bots".
  - Rule conflict: `AGENTS.md` says that text that opens a delegated turn
    is built from stored data, never from model output. On the `turn` and
    `queued` paths, the reference puts the Chief's note (model output)
    straight into the text of the turn, quoted and clipped to 300
    characters (`server/host/chief-notices.ts:166`). This was true at
    `eee23ebbe` too. On the `request` path, the note goes through
    `coordinate_bots` and the turn text comes from the stored brief. Our
    version stores the note on the retry row first and builds the text
    from that row.
- **P799 (step 14, with P221 and P225). One source for each rule text that
  a refusal repeats.** The text of the refusal `AlreadyCompleted`, the
  description of the field `rework` and the roster rule come from one
  constant. A test checks that the advice of each refusal names a field
  that the schema has, in the same words.
  - **Problem in the reference:** the field said "True only to resend
    finished or failed work", the roster rule said "only for concrete
    corrections", and the refusal said "Only use rework=true for concrete
    additional work". Bots read the first two as "a follow-up task is not
    rework", did not send again, and the relay stopped. Commits
    `378cc5d8f` and `893932678` (after the tag) changed the first two
    texts (`server/drivers/agents-catalog.ts:186`,
    `server/peer-roster.ts:393`). The refusal did not change
    (`server/runtime-coordinator.ts:19`).
  - Judgment call: no theme of section 5 names this. The second commit
    also had to shorten the text to stay in the size budget of the tool
    list, which is the theme "The size of the tool list of one turn"
    (v0.1.182, v0.1.184).
- **P800 (step 14, with P228). A quiet record line in the main chat of the
  bot that receives a hand-off.** Follow the reference
  (`server/host/handed-line.ts:52-83`, commits `f14966e7f`, `ec2f6b117`,
  `9894cccea`, in the tag):
  - One row for each work thread, "{bot} asked me: {title}", opens the
    thread.
  - Hand-offs from the same bot with no line of the person between fold
    into one row with a count, with at most 50 thread ids.
  - The row is never model context, marks nothing unread and sends no
    notification.
  - The row is written after the enqueue, and its failure never stops the
    hand-off.
  - No row is written when the work runs in the main chat, when the main
    chat is archived, or on a Team Cloud.

  Our version: a typed row in `bot-protocol` with the code and the
  parameters (`askedBy`), and the fold is a store update of that row.
- **P801 (later, the step of the person's stop). A typed stop names its
  target exactly.** Follow the reference: a stop line acts only when each
  mention in it is the bot itself, `@everyone` or `@all`, as a whole name.
  Any other mention makes it a normal message
  (`server/room-holds.ts:95-113`, commits `fe4231c4b`, `6870120fa`, in the
  tag). Port it as a pure function with the same test table
  (`server/room-holds.test.ts:146`, `:167`).
  - Why, from the release: before v0.1.186, any other mention lost its `@`
    and became a word. "stop @Todo" read as "stop todo", and "todo" is a
    filler word of the stop list (`server/room-holds.ts:16-18`), so the
    line stopped the bot's turn and never reached it. The fix is in the
    tag, so this proposal follows the reference. No theme of section 5
    names it.
  - The callers found are the typed stop of a bot's own chat
    (`server/host/person-stop.ts:71`), a Slack line to a bot
    (`server/host/team-slack-host.ts:298`) and the route
    `POST /api/stop-line` (`server/routes/stop-line.ts:18`). No caller in a
    room was found, although the release note says "in a room". This
    proposal can move to the plan of the feature that owns the person's
    stop. The author decides.
- **P802 (the step of rooms, with P229). The close of a room thread that a
  bot asks for is stored with the turn.** Follow the reference: a person
  or a bot closes a room thread, the closer is a typed record from the
  session and never from the body, and a new line of a person or a bot
  reply opens it again (`server/routes/channels.ts:160-163`, `:269-300`;
  `server/room-thread-close.ts:30-42`; commit `ddf029569`, in the tag).
  Our version: the close that a bot asks for is a field of the turn, and
  the end row of the turn writes it in the same transaction. A person's
  line before that end cancels it.
  - **Problem in the reference:** the close waits in the in-memory map
    `closesAtTurnEnd` (`server/room-thread-close.ts:10`), so a restart
    between the call and the end of the turn loses it. A failed turn
    still applies it, "however it ended"
    (`server/group-task-state.ts:58-63`). The release problem: "State lost
    at a restart or a crash" (v0.1.24, v0.1.107, v0.1.165).

## New facts for proposals that exist

- **P64 (`driver-contract.md`), a steer between bots.** A follow-up from a
  bot to the work it handed on is a row with a key, written with the
  receipt before the steer. The receipt outcome is typed: `Steered`,
  `MaybeSteered`, `Answered`, `Queued`, `Refused(reason)`. The reference
  steers first and writes the line after
  (`server/host/question-routing.ts:146-152`), and one word, `injected`,
  covers a confirmed steer, an unsure one and an answer
  (`server/index.ts:3841`). The chat driver drops a parked aside on a failed
  turn, and the sender keeps its receipt (`server/drivers/openai-chat.ts:903`).
  - **Note (v0.1.190):** the chat driver still drops a parked aside on a
    failed turn. Pi now answers `refused` to a steer until it accepted the
    prompt of the turn. See P1154.
- **P182 (`threads.md`), the room side.** A room turn uses the same slot as
  a thread, so no busy value is left on the bot. The rooms of the reference
  still hold four: the member lock (`server/room-member-lock.ts`), the
  stored `busyBotId` (`server/store.ts:1066-1068`), `groupSpeakers`, and
  `bot.busy` with the comment "One turn per bot across 1:1 and rooms"
  (`server/index.ts:9544-9559`).
  - **Note (v0.1.190):** the comment and the rule "one turn per bot" are
    gone. One bot runs room turns in several room threads at once, within
    its thread limit (`server/index.ts:4150-4153`). The member lock keeps
    a set of threads and never refuses (`server/room-member-lock.ts:18-22`).
    `bot.busy` is now derived from the activity of each room thread and
    each own thread (`server/store.ts:1620-1626`). So the room side is
    nearer to P182. Three values stay: the lock, `busyBotId` and
    `groupSpeakers`. P1135 of [`threads.md`](threads.md) and P1138 of
    [`mentions.md`](mentions.md) have the new rule.
- **P120 (`question-cards.md`).** The asking bot can mark a question as one
  that only the person answers, with a field of the tool, and the word list
  stays as a second check (see P172). A third path: a managing Chief answers
  "for the person", only from a turn with a person behind it
  (`server/host/question-routing.ts:180-199`).

## Corrections for the research files

- `../research/reference-features.md`: the row of
  `specs/aside-injection-seams.md` says "built". The aside queue was removed
  on 2026-10-12 (`6f38b547e`), and the specification is old
  (`server/drivers/acp/capabilities.ts:20`).

## New proposals from v0.1.187 (P820)

- **P820 (plan, step 14, with P307). Pictures of a hand-off reach every
  receiver turn as native images when its engine takes them.** Follow the
  reference: a hand-off turn gets up to 5 pictures and 20 MB of its files
  as images, beside the inbox copies, in a room thread as in a direct
  thread. An engine without native image input reads the inbox paths only
  (`server/host/handoff-files.ts:39-40`, `:305`, `:327`;
  `server/turn-images.ts:184-186`; `server/index.ts:9639`, `:9977`; commit
  `ef128bc16`, after v0.1.186). The gate is the capability
  `nativeImageInput` of the engine, which a direct turn also reads
  (`server/index.ts:7515`, `:9610`), never a driver name.
  - Why, from the change: before it, a room turn got the counter `null`,
    so a room member never saw a passed picture as an image, while a direct
    turn did (`docs/verification/room-coordination.md:174-176`). One rule
    for every placement is less code. This follows the reference. No theme
    of section 5 names it.
  - Our rooms have no step yet, so for step 14 this means: the image part
    of P307 does not depend on where the work runs.
- **Moved to `docs/plan/team-structure.md`, P822. Who may change the
  setup of a bot that a Chief cannot reach.** Since `4a6da7d49` (after
  v0.1.186), a Chief of Staff may change the profile, the default model and
  the skills of a bot with a different audience in one of its departments
  (`server/peer-roster.ts:82-89`, `server/index.ts:9063-9070`). This is one
  decision with P822, so it gets one P-number
  there. P822 also records the audience risk that this reader
  found (option c).

## New proposals after v0.1.187 (P946 and P947)

The update read the reference from `238f2c67e` (the tag v0.1.187) to
`fa1a92378` (2026-11-30). The research file has the section "Changes up to
`fa1a92378` (after v0.1.187)". The main session gives the P-numbers.

- **P946 (step 14, with P182 (room side), P184 and P27). A room member
  turn holds its room thread with the one slot, and the step that writes
  the turn end frees it.** Option a: follow the reference. A map in memory
  holds a speaker entry for each room thread, and a sweep removes an entry
  that nothing live holds: each 15 s and before each drain of the queued
  sends, 10 s after the claim (`server/host/room-speaker.ts:10`, `:27-38`;
  `server/index.ts:7020`, `:15009`; commits `b239a0fc6`, `a5e917ba1`,
  after v0.1.187). Option b: a room member turn takes the slot of P184 for
  its room thread. The runner frees the slot in the same step that stores
  the turn end (P27), so no second record of "who speaks" exists that can
  stay behind. A watchdog stays as a last check, as the fix of v0.1.151
  did for a bot thread, and it writes a typed turn end with an event, not
  only a log line.
  - **Problem in the reference:** "When a turn ends on a path that never
    clears it, groupThreadIsWorking keeps the room busy forever, so every
    queued room node waits behind a turn that is gone" (the commit text
    of `b239a0fc6`). The repair is a sweep, not a fix of the path. The
    sweep does not free an entry while the bot is busy in any
    conversation, and this includes the bot-level slot that the room claim
    itself sets (`server/host/room-speaker.ts:30`, `server/index.ts:3480`,
    `:9759`). For a room thread its live-turn check reads
    the speaker map itself, so an entry whose turn never sent its end may
    keep itself (`server/index.ts:4892`, `server/live-turns.ts:26-28`;
    an inference, not tested). The person sees no line when an entry is
    dropped: only a log line (`server/index.ts:3484`). The release
    problem: "A turn or a wait that does not end", as in v0.1.151 ("marked
    busy with nothing running, and Stop couldn't clear it"), and "'Busy'
    and races between bots" (v0.1.81, v0.1.180).
  - Why: P182 already asks for one busy owner in rooms. The reference now
    has five pieces for it: the member lock, the stored `busyBotId`,
    `groupSpeakers`, the bot-level slot and the sweep that repairs them.
  - Source: `server/host/room-speaker.ts:27-38`, `:82-87`;
    `server/index.ts:3477-3488`, `:9762-9763`, `:15009`.
  - **Note (v0.1.190):** the "bot-level slot" in the problem text is now
    the derived `bot.busy`. The room claim sets "working" for its own room
    thread only (`server/index.ts:9753`), but the sweep still asks
    `botBusy` (`server/index.ts:3482`; `server/host/room-speaker.ts:30`),
    and `bot.busy` is true while any room thread of the bot is busy
    (`server/store.ts:1620-1626`). Since one bot now runs turns in several
    room threads, a stale entry in thread A stays while the bot works in
    thread B. The problem stands and can come more often. Option b of this
    proposal removes it. `server/host/room-speaker.ts` did not change.
- **P947 (step 14, with P27). When a slot is freed, each queue that waits
  on it gets one event.** Follow the reference in what a freed room thread
  does: it starts the queued room messages and the queued sends
  (`server/index.ts:7020`, `:15009`). Better: the runner publishes one
  "slot freed" fact for the bot and thread, and each queue listens to it.
  No caller must name each queue.
  - **Problem in the reference:** the first version of the sweep woke only
    the queued sends. The queued room messages kept waiting until some
    other drain ran. `a5e917ba1` added the second drain one day later: "a
    freed room may also hold channel messages" (`server/index.ts:7020`).
    The two drains are separate functions with their own guards
    (`server/index.ts:7010-7018`, `:10817-10825`). The release problem: "A
    turn or a wait that does not end" (v0.1.151).
  - Source: `server/index.ts:7010-7020`, `:10817-10828`, `:15009`.

## New proposals from the update to `54a74441f` (v0.1.190)

The update read `fa1a92378..54a74441f`. The research file has the facts in
its section "Changes up to `54a74441f` (v0.1.190)". Each line of the
reference here is at `54a74441f`. The main session gives the P-numbers.
Three changes of the range have their proposal in another plan file:

- the answer of a tagged teammate under its own name: P1137 of
  [`mentions.md`](mentions.md);
- the close of a one-shot thread after a failure or a stop: P1133 of
  [`threads.md`](threads.md);
- room turns of one bot in several room threads at once: P1135 of
  [`threads.md`](threads.md) and P1138 of [`mentions.md`](mentions.md).

The stop causes and the check-back root are P1146 and P1150 of
[`assignment-runtime.md`](assignment-runtime.md).

- **P1152 (step 14, with P221 and P798). A hand-off that hit the usage
  limit partway has a typed outcome.** Follow the reference in the rule: a
  hand-off turn that hit the usage limit after it did part of the work is
  not sent again, and the asking bot learns it. The note names the backup
  AI that takes the next work, or says that the bot waits for the reset
  (`server/host/peer-limit-resend.ts:126-131`, `:137-147`, `:159-163`;
  commit `e496e74cf`). One function picks the backup for the resend and
  for the note (`:114-123`). Our version: the outcome gets a typed field,
  for example `LimitPartway { backup: Option<BotModel> }`, stored with the
  outcome row. The coordinator builds the text for the model from that
  field and the stored names.
  - **Problem in the reference:** the note is free text that
    `withLimitNote` appends to the text of the outcome (`:84-86`), and two
    host places must each call it (`server/index.ts:5034`, `:8340`). The
    window and the status view cannot tell this outcome from a normal
    result, and a third settle path that forgets the call loses the note.
    The release problem: "The same work done or delivered two times, or
    lost". This case is a judgment call: the fix is in the tag, and the
    weak point is the free text.
- **P1153 (step 14, with P307 and P820). The record of passed files is in
  the store, in the transaction of the hand-off.** The files that a bot
  passes with a hand-off, the day's count and the inbox notice are rows of
  our store. The runtime writes them with the hand-off row and its event.
  - **Problem in the reference:** the record is the JSON file
    `handoff-files.json`, apart from the runtime store
    (`server/host/handoff-files.ts:140-155`). Since v0.1.190 one caller
    tells the bot when the write failed: "The record of these files could
    not be saved, so their inbox notice may not appear after a restart and
    the day's limit may not remember them." (`:442`, `:448`; commit
    `1660e8d5c`). The six other calls of `save()` ignore the result
    (`:232`, `:248`, `:257`, `:347`, `:356`, `:468`). The release problem:
    "State lost at a restart or a crash" (v0.1.24, v0.1.165). The reference
    now says it, but does not prevent it.
  - Why: our rule in `AGENTS.md`: a state change writes the row and its
    event in one transaction.
- **P1154 (step 9 and step 14, new facts for P64 of `driver-contract.md`).
  A steer before the engine accepted the prompt is refused.** Follow the
  reference: the Pi driver answers `refused` to a steer until Pi accepted
  the prompt of the turn, so the server keeps the words queued for the
  next turn (`server/drivers/pi.ts:442`, `:535-538`, `:872`; commit
  `54588180f`). Before, a steer that reached a new Pi process first started
  its own run. Pi then refused the prompt, and the queued turn was lost
  (the commit text). In our driver contract, each driver that can steer
  refuses a steer until the engine confirms the start of the turn. The test of the contract covers a steer that comes
  first.
  - Why: the release problem "The same work done or delivered two times,
    or lost". This proposal follows the reference.

## New proposals from the update to `eb9059671` (v0.1.193)

The update read the owned commits of `b73c43d5e..eb9059671`. The
research file has the facts in its section "Changes up to `eb9059671`
(v0.1.193)". Each line of the reference here is at `eb9059671`. 
The defaults of a department for new bots, the owner of a room thread and
the department tags are for the plan files of other features.

- **P1287 (decision, step 14, with P218 and P221). Work that crosses two
  audiences needs a grant that the runtime checks, and its result reaches
  only people who see the bot that did the work.** The reference now has
  an admin policy that lets bots of linked departments reach each other
  when their audiences differ (`packages/phone-protocol/src/departments.ts:181-193`,
  `server/index.ts:3688`, commit `a2a929da57`).
  - **Problem in the reference:** the bridge passes each reach check of a
    hand-off: the roster, the name, the send, the start and the report
    (`server/host/personal-reach.ts:55-56`, `:74`, `:79-80`, `:100`,
    `server/host/room-access.ts:33-35`, `:69`). The result of bot B then
    comes back into the thread of bot A, which people who cannot see B
    read. The only limit on what crosses is a line of the system prompt:
    "share only the request, context, and deliverables needed for the
    handoff; never expose private transcripts from your department."
    (`server/section-context.ts:456`). The header of
    `server/department-access.ts:7-9` still says that bots reach each
    other only with the same audience. The release problem: "A secret or
    an access right in the wrong place" (v0.1.113, v0.1.178, v0.1.181,
    v0.1.182).
  - Options:
    - a. Follow the reference: a policy of linked departments, checked
      live, and a prompt line.
    - b. No bridge. Reach needs the same audience. Work across two
      departments goes through a person who sees both bots, with a card.
    - c. A bridge as a typed grant on the hand-off row: the policy, the two
      audiences and who allowed it. The runtime checks the grant at send,
      start and report. The result row carries the audience of the bot
      that did the work, and the window shows it only to people in that
      audience. The model of the asking bot gets the result only when its
      own audience is within that audience. Otherwise it gets a typed
      refusal (P221).
  - Why: our rule in `AGENTS.md` asks for typed refusals, and a prompt
    line is not a check.
- **P1288 (the step of rooms, with P229 and P286 of
  `team-structure.md`). A room may mix audiences only while the policy
  allows it, and a change of the policy holds each room that it no longer
  allows.** The room record stores no "mixed" mark. One function of the
  members and the live policy says if the room may run.
  - **Problem in the reference:** `roomAudienceConflict` checks only the
    members that a change adds (`server/index.ts:1183-1196`). The mark
    `crossDepartment` is set at create and patch, and no code clears it
    (`server/store.ts:807`, `server/default-groups.ts:149`, `:168`,
    `:223`). The hook `coordinationChanged`
    (`server/routes/sidebar-sections.ts:77`) has no value in
    `server/index.ts`. So when an admin turns the policy off, a mixed room
    keeps its members, and no check of reach in a room round was found
    (`roomTalks`, `server/host/room-access.ts:92-98`, not verified by a
    test). The release problem: "A secret or an access right in the wrong
    place", and section 6, "Features that lived for days or weeks"
    (departments as walls in v0.1.125, folders in v0.1.128).
  - Ours: the policy change is a store event in one transaction with the
    new policy. The room scheduler reads that event and holds each room
    that the new policy refuses, with a typed status that the window
    shows.
- **P1289 (step 14, follows the reference, with P220). The audience of a
  bot counts the people of its department, through one pure function that
  every reach check calls.** Follow the reference: on a Team Cloud
  (`server/index.ts:954`), `audienceOf` is the
  sharing of the bot and, for a bot not open to everyone, the people of
  its department who are members of the organization
  (`server/department-access.ts:107-116`). The roster, the name, the send
  and the setup checks call it (`server/peer-roster.ts:93-97`, `:134-144`,
  `:152`, `:202`, `:247`, commit `81bd2fee98`). Our version:
  `audience_of(bot, departments)` in `bot-core`, with a test that the
  roster and the hand-off check agree for each pair of bots.
  - Better in one point. A change of a people list emits an event. The
    coordinator then refuses new work between two bots that no longer
    reach each other with a typed refusal, and tells the waiting sender
    of each open hand-off between them.
  - **Problem in the reference:** the list is read at each check
    (`server/section-context.ts:278-292`). One person added to the list of
    a department can stop reach between two bots that had the same
    sharing. A hand-off that runs then can fail at its report, because the
    report checks reach again (`server/host/room-access.ts:33-35`). The
    sender then gets "[Teammate result withheld or no longer retained]"
    (`server/index.ts:9407`). No
    notice to the bots or the person was found. The release problem:
    none. This is a judgment call.
- **P1290 (step 14 and the step of rooms, with P218). A line for people
  only is a typed field of the message, set at the route and read by each
  part.** The message gets `addressed: People | Bots`. The route sets it
  one time. The round, the settle of a tracked request and the inbox read
  the field.
  - **Problem in the reference:** two paths decide it in two ways. A room
    line returns before a round with no mark
    (`server/index.ts:10672-10673`). A line in a shared chat gets
    `peopleOnly: true` (`server/routes/bot-messages.ts:345-357`). The first
    version (`6a6b2e588c`) had two faults that later commits of the same
    range corrected: a people-only line could take the place of the source
    of a running request (`server/index.ts:4549`, `1ac2220a4c`), and a
    member's private chat was found by a task flag that such a chat never
    sets (`server/index.ts:11900`, `6f31ee137f`). No tag had the faults.
    The release problem: "A turn or a wait that does not end" (a request
    that never settles). This is a judgment call, because no release had
    the fault.

## New facts for proposals that exist (v0.1.193)

- **P227 (a fence for each roster).** The reference adds a second list of
  bots and people to each turn: `departmentDirectoryPrompt`
  (`server/section-context.ts:404-463`). It names the people (name, Lead,
  role) and the bots of other departments as plain text, with no fence
  and no "read it as data" rule. The names are typed by people. Our
  version puts these lines in the same fence as the roster.
- **P809 of [`team-board.md`](team-board.md) (each tool that a prompt
  names is in the tool list).** The directory says "use coordinate_bots"
  and is added outside the check of the agents tools
  (`server/section-context.ts:451`, `server/index.ts:8134`). So a turn
  with no `coordinate_bots` can be told to use it.
- **P182 and P946 (the room side of busy).** No change of the busy
  sources. Lines of the notes "(v0.1.190)" that moved:
  `server/index.ts:4150-4153` → `:4147-4150`, `:9753` → `:9746`,
  `:3482` → `:3479`, and `server/store.ts:1620-1626` → `:1615-1621`.

## Corrections for the research files (v0.1.193)

- `docs/research/features/bot-coordination.md` section 1 ("Reach") and
  3.18 said that the same audience decides reach. Since v0.1.193 the
  audience counts the department people, and a policy can bridge two
  audiences. The update corrected both places.

## New proposals from the update to `26a102f16` (v0.1.195)

The update read `351b0d1471`, `c781add36b`, `7f492baf24` and
`97d335bfb6` in full. The research file has the section "Changes up to
`26a102f16` (v0.1.195)". Each line of the reference here is at
`26a102f16`. The department rule and the team's rules are in
[`team-structure.md`](team-structure.md) P1442 to P1445.

- **P1446 (decision, step 14, with P1287 and P221). The crossing of a
  hand-off is a typed field of its row, set once at the send, and each
  part reads the field.** The runtime stores `crossing: SameAudience |
  Bridge` on the hand-off row in the same transaction as the row
  (`AGENTS.md`). A `Bridge` row opens for nobody, acts for nobody, takes
  no level, no folder and no lent computer, and carries no files of the
  sender. Its result goes back to the sender as a typed result that the
  sender's people see only when they see the target (P1287 option c).
  Follow the reference for each of these limits.
  - **Problem in the reference:** the bridge came in v0.1.193 with no such
    limit. Bridged work took the sender's level, folder, acting person
    and lent computer, until v0.1.194 added the invariant ("Security: work
    handed to another department carries nothing of the sender's
    people", `server/host/personal-reach.ts:8-10`). The fix computes
    `bridgeOnly` again at eight places from the live audiences and the
    live department file (`server/host/personal-reach.ts:49`, `:85`,
    `:92`, `:111`, `:117-118`; `server/host/delegated-level.ts:40`;
    `server/host/spawn-level.ts:40`; `server/index.ts:13504-13506`,
    `:13534`). A new path must remember to ask. The files of the call are
    not asked (`server/index.ts:13535`), and off a Team Cloud the opener
    stays the usual one (`server/host/personal-reach.ts:111`). The release
    problem: "A secret or an access right in the wrong place" (v0.1.193,
    fixed in v0.1.194).
  - Why: better than the reference. One field that the compiler makes
    each part read cannot be forgotten by a new path.
  - Options:
    - (a) As above.
    - (b) Follow the reference: compute the crossing at each place.
- **P1447 (plan, step 14, `bot-core`, `bot-protocol`). A refusal is a typed
  value, made once where the check refuses, and both the bot and the
  window get that value.** `HandoffRefusal { target, reason: Audience |
  Department(DepartmentWall) | TeamRule(Never | Only | Blocked), chief:
  Option<BotId> }`. The bot gets a text rendered from the value. The row
  in the window stores the same value.
  - **Problem in the reference:** the check knows a typed reason
    (`shared/department-reach.ts:57`, `:73`), but the bot gets a plain
    string with HTTP 403 (`server/index.ts:13459-13460`). The window row
    and the end of a routine run compute the reason again later
    (`server/host/handoff-sent.ts:49-55`;
    `server/host/refused-handoffs.ts:50-51`, `:57-60`;
    `server/peer-roster.ts:187-190`). A rule change between the two shows
    a reason that did not refuse. The rows are made for any answer of 400
    or more, also one that refused for another cause. The release
    problem: none. This is a judgment call; our rule in `AGENTS.md` asks
    for typed refusals.
  - Why: one value gives one truth to the bot and the person.

## New facts for proposals that exist (v0.1.195)

- **P1287.** The outbound side is now enforced at runtime, not only by a
  prompt line: bridged work opens for nobody on a Team Cloud, acts for
  nobody, takes no level, no folder and no lent computer, and a private
  chat cannot send it (`server/host/personal-reach.ts:8-10`, `:84-92`,
  `:110-118`; `server/host/delegated-level.ts:36-40`;
  `server/host/spawn-level.ts:40`; `server/bot-cwd.ts:57-62`; commit
  `351b0d1471`, v0.1.194). The result still comes back into the sender's
  thread, so option c of P1287 stays better than the reference. See P1446.
- **P1288.** The hook `coordinationChanged` still has no value in
  `server/index.ts`. The room "Everyone" now clears `crossDepartment`
  (`server/default-groups.ts:157`); a room across departments still keeps
  its mark (`:224`).
- **P1289.** A change of the department rule or of the team's rules now
  also changes reach. `reachProblem` runs these at the report too
  (`server/host/room-access.ts:34-43`), so a running hand-off can fail at
  its report after a rule change. Not verified by a test.
- **P224.** Its citation `server/bot-link/link.ts:367-371` (at
  `e1cc6a290`) is now `server/bot-link/link.ts:189-193`, and the set
  `waking` is in `server/bot-link/link-peers.ts:38` (split by
  `1c68b23155`, v0.1.195).
- **P227.** The department directory now ends with a line about the
  department rule (`server/section-context.ts:469`;
  `server/department-wall.ts:82-89`). It is built from stored names.

## Corrections for the research files (v0.1.195)

- Lines of the v0.1.193 proposals that moved: `server/host/personal-reach.ts:55-56`
  → `:65-66`, `:74` → `:86`, `:79-80` → `:91-92` (changed), `:100` →
  `:119`; `server/host/room-access.ts:33-35` → `:34-43` (changed), `:69`
  → `:74`, `:92-98` → `:97-103`; `server/department-access.ts:107-116`
  → `:115-124`; `server/section-context.ts:278-292` → `:283-297`, `:456`
  → `:464`; `server/routes/sidebar-sections.ts:77` → `:79`;
  `server/index.ts:3688` → `:3686`, `:8134` → `:8127`, `:9407` →
  `:9400`, `:10672-10673` → `:10665-10666`, `:4549` → `:4547`, `:11900`
  → `:11898`; `server/default-groups.ts:149` and `:168` are gone, `:223`
  → `:224`.

## New proposals from batch 23 (catch-up to `68e42e6e61`)

Batch 23 read the notes of batches 20 to 22 for this file. The research
file has the section "Changes up to `68e42e6e61` (v0.1.198), batch 23".
Each line of the reference here is at `68e42e6e61`. The agent numbered the
proposals with the prefix ZH-runtime. The main session gives the P-numbers.

- **P1666 (decision, step 14 and the step of the link, with P1446
  and P1447). Where a hand-off came from is a typed field of its row, and a
  refusal at the link is a typed value.** The hand-off row stores
  `origin: Here | FromPlace(PlaceId)` and the source that started the work
  (`Person`, `Webhook`, `ApiKey`, `Guest`, `OutsideRuntime`, `Relay`). The
  runtime writes them with the row, in one transaction. The link check
  reads the two fields and returns
  `LinkRefusal { NotOwners, OthersSignIn, NotPassedOn }`. The bot text and
  the room text are rendered from that value.
  - Follow the reference in the rules (`2bd1249da9`, v0.1.198):
    - Work that came in from one place goes back only to that place
      (`server/bot-link/link.ts:236-245`).
    - With the flag `features.placesWorkTogether` on, work that a webhook,
      a Bot API key, an outside runtime, a guest or a relay started stays
      in its place (`server/bot-link/owner-lineage.ts:15-16`, `:55-74`).
    - Each hand-off is checked again as it leaves (`link.ts:256-259`).
    - The brief is masked before it crosses, and the sender is told
      (`link.ts:229-235`, `:586`).
  - **Problem in the reference:**
    - The origin of a hand-off is worked out from the prefix of its root id
      and from the record of the link (`cameFrom`, `link.ts:237`;
      `farRoot`, `server/bot-link/far-side.ts:132`).
    - So the far side must drop a hand-off whose id only looks like a root
      of this place, with a regular expression on the id
      (`FAR_ROOT_ID`, `far-side.ts:129`; `link.ts:350-351`).
    - The refusal is an English string. The room finds its own text with a
      map whose keys are those strings (`owner-lineage.ts:80-85`). A change
      of one word in a refusal makes the room show the bot text.
    - The release problem: "A secret or an access right in the wrong
      place". The fix is in the tag. This is a judgment call, because the
      weak point is the free text and the id prefix, not a known fault.
  - Why: our rule in `AGENTS.md` asks for typed refusals, and a field set
    at the write cannot be forged by an id.
  - Options:
    - a. Follow the reference: prefixes of the id and text refusals.
    - b. The typed fields and the typed refusal above.
- **P1667 (the step of rooms, with P229). On Auto, the bot that the
  person last named alone is stored on the room thread.** Follow the
  reference in the rule (`ff96b03457`, v0.1.198): in a room thread on
  Auto, a line with no reply target goes to the bot that the person last
  named alone. A line that names two or more bots does not change it
  (`server/room-routing-members.ts:27-42`; `server/index.ts:10577`). Our
  version: the room thread has the field `addressed_bot`. The store writes
  it with the person's line that names one bot, in the same transaction.
  The router reads the field.
  - **Problem in the reference:** the host reads the whole thread and
    walks it back, and it parses the mentions of each line of the person
    until a line names a bot (`server/index.ts:10577`,
    `room-routing-members.ts:34-40`). In a long thread where the person
    names nobody, each line of the person reads all the history. The same
    tag has fixes for a server that stalls on bots with thousands of
    threads or lines (`5ccd26e9ad`, `4f8ee4ec0d`). The release problem:
    none by name. This is a judgment call. The cost is derived from the
    code and not measured.
  - Options:
    - a. Follow the reference: the walk back at each line.
    - b. The stored field above.

## New facts at `68e42e6e61` (v0.1.198) for proposals that exist

- **P1287 and P1446 (bridged work).** The mask of a hand-off result now
  uses the scope of the child bot (`server/index.ts:3922`, `6a5d8a1370`).
  The result still comes back into the sender's thread. So option c of
  P1287 stays better than the reference.
- **P820 (pictures of a hand-off).** The capability `nativeImageInput`
  also gates a setting of the bot: an image route is refused with "This AI
  cannot receive images." when its engine does not take images
  (`server/routes/bot-patch.ts:254-256`, `f655fd89e6`, v0.1.197). The two
  turn paths read the capability at `server/index.ts:7500` and `:9578`.
  The gate is a capability, never a name, as P820 asks.
- **P224 (each wait has a limit).** The wake note of a sleeping Cloud is
  now at `server/bot-link/link.ts:216-220`, and its receipt at `:599`. The
  set `waking` is still at `server/bot-link/link-peers.ts:39`.
- **P946 and P947, P182 (the room side).** `server/host/bot-link-rooms.ts`
  now refuses a room turn of a far member when the line came from another
  place or from someone who is not the owner (`:205-208`). The busy sources
  did not change.

## Corrections for the research files (v0.1.198)

- `server/bot-link/link.ts` and `server/host/bot-link-rooms.ts` moved again
  after `2bd09a761d`. The research file has a table of the moved lines in
  its batch 23 section, and a note in place at the claim "do not move".
- `server/host/outside-lineage.ts`: `:118` → `:119`, `:19-154` →
  `:20-166`, `:23-24` → `:24-25`, `:75` → `:76`, `:150` → `:157`.

## New proposals from batch 24 (`741b0e8684`, after v0.1.198)

Batch 24 read `68e42e6e61..741b0e8684`. The research file has the section
"Changes up to `741b0e8684` (after v0.1.198)". Each line of the reference
here is at `741b0e8684`. The main session gives the P-numbers.

- **P1730 (the step of rooms, with P224). The room clock reads a
  monotonic time.** The deadline of a room turn reads `monotonic` from the
  `Clock` trait of section 7 of `../research/changelog.md` ("Tests that
  fail by chance"), never the wall clock. Follow the reference in the
  rules: progress resets the clock, a running tool gives up to 60 minutes,
  a wait holds the clock, and a gap of more than 3 looks of 5 s is a sleep
  (`server/room-turn-timeout.ts:51-59`, `:149-183`). A test moves the wall
  time of a fake clock back one hour and checks that the turn still stops
  on time, as the two new tests of the reference do
  (`server/room-turn-timeout.test.ts:117-151`).
  - **Problem in the reference:** the deadline reads `Date.now()`
    (`server/room-turn-timeout.ts:69-70`). When the wall clock moved back,
    the quiet time was negative, and a quiet room turn could run one hour
    past its limit. Commit `7be20aa86f` (2026-12-07) fixes it with one more
    branch for a negative gap (`:178-181`). This is the fourth fix of the
    room clock. The release problem: "A turn or a wait that does not end"
    (v0.1.135, v0.1.136, v0.1.178, and `7be20aa86f` after v0.1.198).
  - Not verified: whether the monotonic clock that our engine host reads
    counts the sleep of the computer. The comment of the reference says
    that on macOS the monotonic clock of Node counts it
    (`server/room-turn-timeout.ts:55-58`). The rule of the gap between
    looks stays, so a sleep never counts as silence on either kind of
    clock.
  - Options:
    - a. Follow the reference: the wall clock, and the branch for a
      negative gap.
    - b. The monotonic clock of the `Clock` trait, with the same rules.
- **P1731 (step 14, with P1448 of [`threads.md`](threads.md)). Why a
  thread is archived is a stored field, written with the close.** When the
  work of a hand-off thread ends, the store writes the close and the
  archive in one transaction, with `archived: ByResult` or `ByPerson`.
  Follow the reference in the rules (`5fba4afc6a`): the standing work
  thread goes to the archive when its work is done, unless the person
  pinned it, filed it in a folder or it is a room lane, and only when
  nothing waits on the person. The next work of the same conversation
  takes it out of the archive (`server/host/finished-work.ts:29-62`,
  `:185-203`; `server/store.ts:1975-1977`).
  - **Problem in the reference:** the reference finds "archived by its
    result" when the close time equals the archive time
    (`archivedOnResult`, `server/host/finished-work.ts:44-49`). The close
    and the archive are two store calls (`:60-61`, `:227-228`). A turn
    start clears the close and keeps the archive time
    (`server/index.ts:7629`). After that, the thread reads as archived by
    the person, so `Store.workThread` does not find it and the next work
    opens a new thread. The release problem: "A feature added, then
    removed or reversed" (the standing thread was never archived until
    this commit). This is a judgment call: no release had a fault from the
    equal times, and the path where a turn starts in an archived thread
    with no message that reopens it is not verified.
  - Why: `AGENTS.md` asks for one transaction for a state change and its
    event. A typed field cannot be confused by two equal times.
  - Options:
    - a. Follow the reference: equal times mean "archived by its result".
    - b. The stored field above.

## New facts at `741b0e8684` for proposals that exist

- **P224 (each wait has a limit).** The room clock now keeps its idle
  time when the wall clock moves back (`server/room-turn-timeout.ts:173-183`,
  `7be20aa86f`). A wait on the person still holds the clock with no limit
  (`:149-165`). P224 stands.
- **P820 (pictures of a hand-off).** The image route refusal is
  `server/routes/bot-patch.ts:255-257`. The turn paths read the capability
  at `server/index.ts:7499` and `:9578`.
- **P1287 and P1446.** The mask of a hand-off result is
  `server/index.ts:3921`.
- **P1666.** The flag `features.placesWorkTogether` is
  `server/config.ts:215` and `server/index.ts:1402`. `link.ts` and
  `owner-lineage.ts` do not change in the range.

## New facts at `551b3a887f` (v0.1.199 and after)

Batch 25 read `741b0e8684..551b3a887f`. The research file has the section
"Changes up to `551b3a887f` (v0.1.199 and after)". Each line of the
reference here is at `551b3a887f`. The rooms, the hand-offs and the
runtime do not change in the range. No proposal is new: the code read
shows no new problem that a proposal must answer.

- **P1666.** The rules of what crosses a link now hold also on a server
  whose owner's app linked My Cloud itself, whatever the flag
  `features.placesWorkTogether` reads (`heldToOwner`,
  `server/bot-link/owner-lineage.ts:50-56`; `server/index.ts:1401`;
  commit `d4b921748a`, in v0.1.199). A link record that cannot be read
  counts as such a link (`:55`). So "on" is now a fact of each link, not
  one flag of the place. This agrees with the typed origin of P1666: our
  link row can store the kind of pairing with the row. The flag is still
  `server/config.ts:215`. The cites of P1666 move: `owner-lineage.ts:55-74`
  is `:63-82`. `link.ts:229-259`, `:350-351`, `:586` and `far-side.ts` do
  not move.
- **P1667 (Auto routing).** The time of the routing call is now set by the
  decision model: `decider.timeouts.roomRoutingMs` of `config.json`
  (50 to 30,000 ms), else 5,000 ms on Workers AI, else 1,500 ms
  (`server/decider/index.ts:26`, `:28`, `:97-102`, `:388`;
  `server/decider/config.ts:71`; commit `d7ece5d3b3`, in v0.1.199,
  "Fixes #8766"). Our router takes its time limit from the decision model
  setting, with a default for each provider. `server/index.ts:10577` is
  `:10576`.
- **P1153 and section 3.21 of the research (files in a hand-off).**
  `attach_file` can now open any readable file at Full access on an
  unboxed self-hosted install, but the `files` of `coordinate_bots` cannot
  (`server/index.ts:10923`, `:13054`, `:13703`; commit `00ad8bb789`, in
  v0.1.199). When we port the files of a hand-off, one rule decides what a
  bot may send, for both paths.
- **P1287 and P1446.** The mask of a hand-off result is
  `server/index.ts:3920`.
- **P1731.** The turn start that clears the close is
  `server/index.ts:7628`, and the reopen is `:13588`.
  `server/host/finished-work.ts` and `server/store.ts` do not change.
- **P820.** The turn paths read the image capability at
  `server/index.ts:7498` and `:9577`. `server/routes/bot-patch.ts:255-257`
  does not move.

## New facts at `3597bf62b6` (v0.1.200 and v0.1.201)

Batch 26 read `551b3a887f..3597bf62b6`. The research file has the section
"Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the
reference here is at `3597bf62b6`.

- **P182 (`threads.md`), the room side, and P1135 of
  [`threads.md`](threads.md).** A queued room hand-off no longer waits for
  the busy flag of the whole bot. The runtime asks the host `busy(node)`,
  and for a node in a room thread this is now `roomTurnBlocked`, the gate
  of a room member turn (`server/index.ts:3866-3872`, `:3868`,
  `:4154-4157`; commit `116c494a4b`, #9036, in v0.1.200). So one more
  path reads the thread and the limit, not `bot.busy`. This agrees with
  P1135: one limit counts every running thread. Two gaps stay:
  - A lane job and a direct hand-off still wait while the member has a
    room turn in any room (`canAdmitDirectTurn`, `server/index.ts:2203-2209`;
    the `peer` rule, `server/admission.ts:145-147`). Lanes are the default
    (`server/host/room-jobs.ts:21-23`, `:70-73`).
  - The queue line still reads `bot.busy` (`busyElsewhere`,
    `server/host/room-jobs.ts:30-41`). Only its comment changed
    (`:28-29`).
- **P946 (a room member turn holds its slot).** The gate and the claim are
  still two steps. `canStart` only reads
  (`server/runtime-coordinator.ts:674-677`). The member lock is claimed
  later, in `waitForChatRoomMember` (`server/index.ts:3757`,
  `:4159-4164`). So two queued room hand-offs for one member in two rooms
  can both start in one tick when one place is left. This is derived from
  the code, with no test. It is older than `116c494a4b`. Option b of P946
  removes it if the slot is taken in the step that starts the node.
- **P224 (each wait has a limit).** A room hand-off that the gate refuses
  stays `queued` until the gate opens or the queue clock ends it after
  24 h with "never started" (`server/runtime/runtime.ts:335-336`;
  `server/runtime/types.ts:398`). A restart opens that window again. After
  the start, the member wait still has its limit of 30 minutes
  (`server/index.ts:4166-4210`; `server/group-goal-run.ts:8`). At that
  limit the node fails with the outcome `cancelled`
  (`server/index.ts:3758`, `:4350-4360`).
- **The level rule of outside lineage (the cites of this file to `outside-lineage.ts`).** `fc917b752e` (#9223, in
  v0.1.201) removes the mark `outside` and `settle()`. `handsNoLevel` is
  now `server/host/outside-lineage.ts:136`: only a guest's work, and an
  outside event's work on a Cloud that someone besides its owner uses,
  passes no level. The research of security owns the commit.

### New proposal

- **P1880 (step 14, with P182 (room side), P184, P946 and P1135). Each start
  of work for a member asks one gate, and the gate takes the slot in the
  same step.** Follow the reference of v0.1.200: a room hand-off starts
  while its member works in another room, within the thread limit of the
  member. Better: one function decides "may this member start work in
  this thread now", for a room thread, a lane and a direct thread. It
  reads the table of running turns of P184 and takes the slot in the same
  transaction when it says yes. The queue line names the turn that holds
  the slot, from the same table.
  - **Problem in the reference:** the three placements of one hand-off ask
    three different gates. A hand-off in the room thread asks
    `roomTurnBlocked` with the limit `maxConcurrentBotThreads`
    (`server/index.ts:3868`, `:4154-4157`;
    `server/bot-thread-limits.ts:21-24`). A lane job and a direct
    hand-off ask `canAdmitDirectTurn`, which waits for any room turn of
    the member but uses the larger limit `maxConcurrentChildThreads`
    (`server/index.ts:2193-2195`, `:2203-2209`;
    `server/bot-thread-limits.ts:26-30`). On Starter the room path allows
    1 thread and the direct path 16. The gate only reads: the claim comes
    later in the host (`server/runtime-coordinator.ts:674-677`;
    `server/index.ts:3757`, `:4159-4164`), so two rooms can pass in one
    tick, and the second waits up to 30 minutes and fails. The queue line
    reads a fourth source, `bot.busy` (`server/host/room-jobs.ts:30-41`).
    The room hand-off waited for the whole bot from v0.1.190 to v0.1.200
    while room turns already used the thread limit. The release problems:
    "'Busy' and races between bots" and "One slow or stuck part blocks all
    the others" (section 5 of `changelog.md`).
  - Which limit a hand-off in a room counts against (the limit of the
    person or the limit of child work) is a judgment call for the author.
    The reference has no test that shows a deadlock from the smaller
    limit, because the requester ends its turn after `coordinate_bots`.
  - Source: `server/index.ts:2193-2209`, `:3866-3872`, `:4154-4210`;
    `server/bot-thread-limits.ts:15-30`; `server/host/room-jobs.ts:28-41`;
    `server/room-queue.e2e.test.ts:174-251`.
