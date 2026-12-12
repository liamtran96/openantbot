# Plan: Question cards

The proposals from the research file
[`../research/features/question-cards.md`](../research/features/question-cards.md)
(batch 5, reference commit `ad27f0716`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file.

- **Steps:** 9, 10, 13, 14.
- **State:** all open.
- **Update of 2026-12-01:** the research file has the section "Changes up
  to `54a74441f` (v0.1.190)". The commits from `ad27f0716` to `fa1a92378`
  are not read yet. They belong to the catch-up batch. A proposal that the
  changes touch has a "Note (v0.1.190)" line, with lines at `54a74441f`.
  The new proposals are P1155 and P1156. The main session gives them their
  P-numbers.
- **Update of 2026-12-03:** the research file has the section "Changes up
  to `eb9059671` (v0.1.193)". The new proposals are P1250, P1247 and P1246,
  each shared with `automations.md` or `notifications.md`. New facts for P135 and P138 are in
  their own section at the end.
- **Update of 2026-12-05:** the research file has the section "Changes up
  to `26a102f16` (v0.1.194, v0.1.195)", to the tag v0.1.195. The new
  proposals are P1405 to P1408. New facts for P135, P136, P137 and P138 are
  in their own section at the end. No proposal is overtaken.
- **Update of 2026-12-07 (batch 23):** the research file has the section
  "Changes up to `68e42e6e61` (v0.1.198), batch 23". The ask of the
  steering CLI engine came back in v0.1.196 (`9364a21d41`), so the P137
  fact of v0.1.195 is corrected. The lines that moved are corrected in
  place. No new proposal, and no proposal is overtaken.
- **Update of 2026-12-08 (batch 24):** the research file has the section
  "Changes up to `741b0e8684` (after v0.1.198)". The new proposal is
  P1737 (the lead gives the P-number). New facts for P45, P136, P137,
  P1246, P1247, P1406 and P1408 are at the end. No proposal is
  overtaken.
- **Update of 2026-12-09 (batch 25):** the research file has the section
  "Changes up to `551b3a887f` (v0.1.199 and after)". No new proposal.
  New facts for P1250, P1737, P1405 and P1246 are at the end. No proposal
  is overtaken.
- **Update of 2026-12-12 (batch 26):** the research file has the section
  "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)". The new proposal
  is P1894. New facts for P135, P1737, P1406,
  P1247, P1246, P1250, P45 and P137 are at the end. No proposal is
  overtaken.
- **The main finding:** the reference makes a question from the same event
  as an approval. Only `requestType` and `questions[]` are different
  (`server/index.ts:6433-6436`). Only the answer of the person settles a
  question card (`packages/phone-protocol/src/ask-question.ts:63-65`). The
  card stays open after its turn ends, and a late answer goes to the bot as
  the next message of the person.

## Proposals

- **P135 (step 10, amends D20 and D22). One `Request` enum.** `bot-protocol`
  gets `Request` with two variants: `Question { questions }` and
  `Permission { tool, … }`. The answer to a question is `Answered(text)` or
  `Closed`, with no `allow` and no `deny`. D20 gets `request.opened` and
  `request.resolved`. D22 writes the answer for each kind.
  - Why: a wrong state that the compiler refuses. The reference tells a
    question from an approval with four functions, and they disagree on an
    empty card. Codex does not check the behaviour, so `allow` on a question
    sends empty answers and marks the card "allow".
  - Source: `packages/phone-protocol/src/ask-question.ts:45-65`,
    `src/lib/question-card.ts:4-5`,
    `packages/phone-protocol/src/live-approval.ts:14-20`,
    `shared/ask-question.test.ts:457-465`, `server/drivers/codex.ts:1556-1565`,
    `server/drivers/claude.ts:574`.
- **P136 (steps 9 and 10). One fail-safe timeout, owned by the core, and
  never for a question.** The core gives each driver one timeout value for a
  permission request. No driver sets a timer on a question, the ACP question
  with an `interaction_` id too. The feature `approval-cards` gave the same
  point.
  - Why: commit `b82764109` (v0.1.126) removed the question timers in five
    drivers, but not in `acp/core.ts`. There, after 15 minutes the driver
    sends `cancelled`, writes the timeout text of a permission and stops the
    turn. Each driver has its own 15-minute timer. Step 9 builds the ACP
    driver, so the problem comes to us first.
  - Source: `server/drivers/acp/core.ts:594`, `:673-676`,
    `server/drivers/claude.ts:448`, `:511`, `server/drivers/codex.ts:838`,
    `server/drivers/pi.ts:639-648`, `server/drivers/chat-tool-approval.ts:75-96`.
  - Note: P133 of [`turn-limits.md`](turn-limits.md) raised a timer for each
    question. The author decides between them.
- **P137 (step 10). A driver reports only what the engine got.**
  `request.resolved` and the return value of an answer say what the engine
  received. A driver does not report "answered" when it sent a cancel, or
  when it does not know.
  - Why: the problem "the same work done or delivered two times, or lost".
    In the reference, Pi sends `cancelled: true` for two labels that are the
    same after a cut, and still reports `answered`. Codex reports an
    `indeterminate` steer as answered.
  - Source: `server/drivers/pi.ts:626-637`, `:955-969`,
    `server/drivers/codex.ts:714-719`, `server/drivers/codex-questions.ts:35-40`.
- **P138 (step 13). A limit for a question in the bot's own chat.** The
  author chooses one:
  - a. Follow the reference: a question in handed-on work gets one reminder
    after 24 hours and closes after 72 hours. A question in the bot's own
    chat (a root) has no limit.
  - b. Give a root question a limit too.
  - Why: the problem "a turn or a wait that does not end" (v0.1.153, "closes
    after three, instead of waiting forever"). A live question in a root
    holds the engine process with no end. A reminder that comes late gives
    48 more hours.
  - Source: `server/runtime-coordinator.ts:44-46`, `:180`,
    `server/runtime/runtime.ts:859-861`, `:868-877`,
    `server/runtime/runtime.test.ts:1043-1060`, `:1096`, commit `7dd032b8d`.

## New facts for proposals that exist

- **P118 (step 10). Questions go in step 10.** Step 10 builds the question
  card with the approval card, on the same request path. NEEDS INPUT,
  parking, the reminder and the close after 72 hours go to step 13. Relay by
  a teammate, the Chief, `notAsked` and "the requester decides" go to step
  14. "Done when" adds: "A question shows in the window, and your answer
  reaches the engine."
  - Source: `server/index.ts:6433-6436`,
    `packages/phone-protocol/src/runtime-events.ts:129-180`,
    `server/request-card.ts:19-25`, `server/runtime-coordinator.ts:82-95`,
    `:694-700`, `server/host/question-routing.ts:63-69`, `:102-139`, `:180-199`.
- **P116 and P44 (step 10).** The stored card row keeps `request_id`, and
  the core finds the card by it. No map in memory holds the link. The
  reference keeps the link in a map that a restart loses, and it already
  searches by `requestId` when the map has no entry. At start, no sweep
  handles question cards.
  - Source: `server/index.ts:4723`, `:4749-4752`, `:6307-6310`,
    `:6535-6551`, `:9419-9421`, `:1912-1954`.
- **P42 (step 10).** The card has one state:
  `Open | Answered | Closed | Stopped | Expired | DecidedBy(bot)`. The five
  flags of the reference allow a card that is `dismissed` with no
  `answered`, and the window draws it as a live card.
  - Source: `packages/phone-protocol/src/wire.ts:649-666`,
    `src/components/QuestionCard.tsx:107-109`, `server/host/ask-cards.ts:286-287`.
- **P45 (step 10).** Follow the reference for the late answer: the end of a
  turn does not close a question card, and a later answer goes to the bot as
  the next message, with a fixed send id for each card. Better than the
  reference: refuse a late answer to an expired card, and give the correct
  refusal for a closed card. The check of the reference does not read
  `expired`, and a closed card gets "this question has already been
  answered".
  - **Problem in the reference:** On the answer route of the chat, the
    late-answer check does not read `expired`, so an answer to an expired
    question card still goes to the bot. A closed card gets "this question
    has already been answered", which gives the wrong reason
    (`server/routes/bot-messages.ts:787-793`;
    `server/person-replies.ts:124-127`). The release problem: "The approval
    model changed" (v0.1.126).
  - Source: `server/index.ts:4795-4811`, `:4874-4876`,
    `server/routes/bot-messages.ts:786-797`, `server/person-replies.ts:116-135`.
- **P120 (step 14).** At Full access, in handed-on work, the reference
  answers a question in two ways: `notAsked` (the text "Not asked: …" and no
  card), and "the requester decides" for a NEEDS INPUT question, where the
  default stands when nobody answers. A question that only the person can
  answer (sign-in, payment, secrets, the person's own account) always goes
  to the person. The choice of P120 must name both ways.
  - Source: `server/host/question-routing.ts:63-69`, `server/index.ts:6446-6447`,
    `server/runtime-coordinator.ts:698-700`, `server/runtime/questions.ts:7-8`,
    `:13-26`, `server/runtime-coordinator.test.ts:2044-2061`,
    `docs/approval-levels.md:362-364`.
- **P121.** More documents of the reference disagree with the code. They say
  that a question "never runs out", and the code closes handed-on work after
  72 hours. Two comments still name a question timeout.
  - Source: `docs/runtime-contract.md:40`, `:122`, `docs/team-cloud.md:949`,
    `src/lib/card-answer.ts:1`, `server/drivers/openai-chat.test.ts:516`,
    `docs/verification/question-cards.md:81`.
  - **Note (v0.1.190):** the stale comment of the test is at
    `server/drivers/openai-chat.test.ts:545` (at `54a74441f`), with the
    same words.

## New proposals from the update to `54a74441f` (v0.1.190)

The update read `fa1a92378..54a74441f`. The research file has the facts in
its section "Changes up to `54a74441f` (v0.1.190)". Each line of the
reference here is at `54a74441f`. The main session gives the P-numbers.

- **P1155 (step 10, with P135 and P137). The core masks every text of a
  card with the known secret values before the card event leaves the
  driver layer.** Each driver gives the core the secret values of its
  engine: the API key, the secret values of the environment of each
  integration and the values of custom request headers. The core masks the
  question, the header, each label and each description of a question
  card, and the text of an approval card, with these values and with the
  secret shapes. Only then does the event go to the window and the store.
  One test runs for each driver.
  - **Problem in the reference:** only the chat engine masks a question
    with the values of its engine, through `redactAskQuestions`
    (`server/drivers/openai-chat.ts:767-768`;
    `server/drivers/openai-chat-protocol.ts:219-230`; commit `80d569e28`).
    It came only after the custom request headers (`62f14341f`) put new
    secret values into reach. No other driver calls it (a grep finds no
    other caller). The store redacts the secret shapes of a card when it
    saves the row (`server/message-redaction.ts:53-66`), but it does not
    know the values of the engine, so a key with no known shape stays. The
    release problem: "A secret or an access right in the wrong place"
    (for example v0.1.154, where streamed text was masked only "once the
    message is saved").
  - Why: one place of redaction, as our rule in `AGENTS.md` asks: redact
    tokens and keys before text reaches disk.
- **P1156 (step 10, with P1135 of [`threads.md`](threads.md)). A card in a
  room turn waits on the person in its room thread only.** Follow the
  reference: an open question or approval card of a room turn sets
  "waiting-on-you" only for its room thread, and only when the bot has a
  busy room turn there. The answer sets "working" again only for a room
  thread that waited (`server/index.ts:6561`, `:6580`). The "Send on your
  behalf?" card of a room turn does the same
  (`server/outbound-hold.ts:78`, `:87`). A card in a bot's own thread
  still sets the activity of that thread (`server/index.ts:6560`). In our
  core the state "waits on the person" belongs to the thread, not to the
  bot.
  - Why: the release problem "'Busy' and races between bots" (v0.1.81,
    "not whole-bot busy"). This follows the reference.

## New proposals from the update to `eb9059671` (v0.1.193)

The update read `b73c43d5e..eb9059671`. The research file has the facts in
its section "Changes up to `eb9059671` (v0.1.193)". Each line of the
reference here is at `eb9059671`.

- **P1250 (step 10, with P116 and P44). What waits on the person comes from
  the stored rows each time. No map in memory keeps a wait after its
  window.** The core finds the open waits of a thread with one query over
  the stored cards and questions, with the window in the query. The state
  `waiting-on-you` of a thread comes from that query, not from a copy. A
  test moves the clock past the window, ends a turn, and checks that the
  thread is not waiting.
  - **Problem in the reference:** the map `resting` in memory kept a card
    after its 7-day window. Each change of the bot showed it again, so the
    bot read "waiting on the user" after each turn until a restart (commit
    `d0bc0b7d8f`, message). The fix adds the test of the window in three
    places (`server/host/person-waits.ts:59`, `:150-154`, `:171`). Still,
    no timer refreshes the map. So a card that passes the window with no
    event can keep its thread waiting. This is plausible, and not tested. The release
    problem: "A turn or a wait that does not end", for example v0.1.153, work waiting on you "closes
    after three, instead of waiting forever".
  - Why: one source of truth for a state that the person sees.
  - Same subject as P1250 in `notifications.md`.
- **P1247 (step 15, with the routines). A routine question is a typed wait,
  not a text row with a flag.** A routine run can end on NEEDS INPUT.
  Then the core stores a wait record with the routine id and the run id. The
  wait ends on one of three typed events: the person writes in that
  thread, a later run of the same routine ends with no question, or the
  routine is deleted. Needs you, the start-up query and the notification
  read the same record.
  - **Problem in the reference:** a routine question is a text row with
    `automation.needsYou`, so the Needs you list did not see it. Commit
    `19fe17442e` added it (`server/host/person-waits.ts:31-49`,
    `server/message-db.ts:27-28`, `:77`, `:556-566`). The same day, commit
    `3e1006ec6d` had to end it after a later plain run of the same routine
    (`server/host/person-waits.ts:39`, `:45-46`), for the same issue
    #8320. The SQL test is `needsYou IS NOT NULL`
    (`server/message-db.ts:28`). The code test is `=== true`
    (`server/host/person-waits.ts:33`). The re-read in `restsOn` makes that harmless today. The
    release problem: "A turn or a wait that does not end". Examples: in
    v0.1.153 work waiting on you "closes after three, instead of waiting
    forever", and in v0.1.182 a request no longer "waits forever".
  - Why: a wrong state that the compiler refuses, and one path for each
    kind of wait.
  - Same subject as P1247 in `automations.md` and P1247 in `notifications.md`.
- **P1246 (step 15, with the routines and webhooks). Follow the reference:
  the question item names an automation that refuses new events. Better
  than the reference: the refusal has a typed cause.** A webhook refusal
  stores a cause value, for example `TooManyUnfinishedRuns { limit }`.
  The Needs you item reads the cause, not the reason text. As in the
  reference, the item reads only the runs of the last 7 days
  (`server/today.ts:349`).
  - **Problem in the reference:** the Today report finds the refusal by a
    regular expression on English text, `/unfinished/`
    (`server/today.ts:348`). The text comes from
    `server/webhooks.ts:749`. A change of that sentence stops the notice
    with no error. Judgment call: no release names this problem.
  - The reference: `server/today.ts:44`, `:55-56`, `:273`, `:293`,
    `:347-357`, `server/chat-notices.ts:61`, `server/index.ts:5549`,
    `:12001`. Test `server/today.test.ts:314-335`.
  - Same subject as P1246 in `automations.md`.

## New facts for proposals that exist (v0.1.193)

- **P135.** A question card can now be `declinable`
  (`server/request-card.ts:24`,
  `packages/phone-protocol/src/ask-question.ts:44-45`,
  `packages/phone-protocol/src/runtime-events.ts:155-157`). A question can
  be `optional` (`ask-question.ts:34-35`). Only the MCP elicitation forms
  set `declinable` (`server/drivers/claude-elicitation.ts:88`,
  `server/drivers/mcp-elicitation-form.ts:207`, found by a search). So the
  answer type of P135 needs a third case for a question: the person
  declines, and the asker hears a refusal. `Answered(text) | Closed` does
  not say if the asker hears a refusal or must wait. How the decline
  reaches the asker is not verified.
- **P138.** The 7-day window of Needs you ends only the listing, not the
  wait. A card or a routine question older than 7 days leaves Needs you
  (`server/host/person-waits.ts:42`, `:59`), and the card stays open
  (research file, section 3.8, item 7). A choice for a root question must
  say if the listing and the wait end at the same time.

## New proposals from the update to `26a102f16` (v0.1.195)

The update read `eb9059671..26a102f16`. The research file has the facts in
its section "Changes up to `26a102f16` (v0.1.194, v0.1.195)". Each line of
the reference here is at `26a102f16`. The lead gives these proposals their
P-numbers. The problem numbers count the rows of section 5 of
[`../research/changelog.md`](../research/changelog.md) from 1, in the
order of its table.

- **P1405 (step 10, with P138). A parked question ends when its thread
  ends.** When the person archives or closes a thread, the runtime cancels
  each node in that thread that waits on the person. It writes the cancel
  and its event in one transaction, with a typed reason `ThreadEnded`. At
  start, the runtime sweeps the archived threads once. A close by a bot
  ends the question only when no other work runs in the thread.
  - Follows the reference: `WAIT_THREAD_ENDED_REASON` "The thread it waited
    in was archived or closed" (`server/host/archived-waits.ts:5`), the
    watch and the start sweep (`:15-41`, `:36-41`), `releaseParkedIn`
    (`server/runtime-coordinator.ts:444-452`), and the `close_thread` rule
    (`server/routes/internal-threads.ts:204-208` at `68e42e6e61`), commit
    `6315200f50`.
  - The release problem: 1, "A turn or a wait that does not end"
    (v0.1.194). Before, a question in an archived thread waited until the
    72-hour close, or with no limit in a root.
  - The reason text in the reference is English. Ours is an enum value, and
    the window picks the words.
- **P1406 (step 10, the system prompt). One ask rule, in one place.** The
  rule for when a bot asks is one constant. Each prompt that tells a bot
  how to ask reads that constant.
  - **Problem in the reference:** two texts disagree. The reply habit now
    says "Ask only when a missing decision of theirs would materially
    change the result, plainly, with the reason, and do the parts that do
    not depend on it now" (`server/reply-habits.ts:7`, commit
    `6d3cc08439`, v0.1.195; `:8` at `3597bf62b6`). The widget prompt still
    says "ask only what you cannot find or sensibly default, one thing at
    a time" (`server/system-prompt.ts:324`; `:341` at `3597bf62b6`). A judgment call: no row of section 5
    names it.
  - Follows the reference in its new rule: ask only when the answer changes
    the result, and do the other parts now.
- **P1407 (steps 9 and 10, `bot-engine`, with P135). The ask id comes from
  our side.** The runtime makes each request id (D17). A driver keeps a map
  from the engine's own call id to our id. A card, an answer and a log line
  carry only our id.
  - **Problem in the reference:** the id of a Claude ask is Claude's own
    `toolUseID` when it matches `/^[\w-]{1,128}$/` and no open ask has it.
    Else it is a random UUID (`server/drivers/claude-asks.ts:37`, `:52`).
    So an id on a card can come from the engine, and its form depends on
    the engine. A judgment call: no row of section 5 names it.
  - Options:
    - a. Follow the reference: use the engine id when it is valid.
    - b. Our id only, with a map in the driver.
- **P1408 (steps 9 and 10, with P136). A question reaches the person at
  every approval level.** An approval level decides only approvals. A
  question from the engine always opens a card, also at Full access. The
  one exception stays the one of P120: handed-on work at Full.
  - Follows the reference: since v0.1.195 `canUseTool` is installed in
    every mode. "Questions (ask_user) work in every mode; Full access skips
    approvals, not questions" (`server/drivers/claude.ts:814-815`,
    `:1014`, commit `963b643762`). The release note of v0.1.195 says, in
    our words, that Claude's questions now reach the person at Full.
  - The release problem: 9, "the approval model".

## New facts for proposals that exist (v0.1.195)

- **P136 and P138.** A Claude question still has no timer
  (`server/drivers/claude-asks.ts:62`). A Claude permission ask has a
  default of 15 min, and then gets a deny with a note (`:28-29`, `:46`).
  The ACP 15-minute timer of the `interaction_` question is still there,
  now at `server/drivers/acp/core.ts:662`, with the `interaction_` test at
  `:580` (lines at `68e42e6e61`). The cites `server/drivers/claude.ts:448`, `:511` of P136 are now
  `claude-asks.ts:46`, `:62`.
- **P135.** Since v0.1.195 the Claude `answer` refuses a reply whose kind
  does not match: a question takes only `answer`, and a permission never
  takes `answer` (`server/drivers/claude-asks.ts:74-80`, `:77`). The
  elicitation cite `server/drivers/claude-elicitation.ts:88` of the
  v0.1.193 facts is now `:80`.
- **P137.** The Cursor driver is gone (commit `08555d2757`, v0.1.194).
  The steering engine was removed in the same commit and came back in
  v0.1.196 (`9364a21d41`). At `68e42e6e61` its ask builds the answer from
  the person's picks only, keyed by question text, and returns `null` when
  no question has an answer (`server/drivers/acp/grok.ts:438-452`,
  `:451`). The SDK coding engine "raises no approval requests"
  (`server/drivers/grok-build/driver.ts:63`) and has no `askTool`.
- **P1246.** The cites `server/index.ts:5549`, `:12001` are now `:5546`,
  `:11998` at `68e42e6e61`.

## New proposals from the update to `741b0e8684` (after v0.1.198)

The update read `68e42e6e61..741b0e8684` (upstream `main` of
2026-12-07), backend only. The research file has the facts in its
section "Changes up to `741b0e8684` (after v0.1.198)". Each line of the
reference here is at `741b0e8684`. The lead gives the P-number.

- **P1737 (step 13, with P326 of [`mentions.md`](mentions.md) and P118).
  One rule decides if a line answers a parked question, and it reads the
  stored line.**
  - Kind: better than the reference. What the person sees follows the
    reference: a plain typed line can answer a teammate's parked
    question, and a line that carries pointed chips (page picks or
    comments on files) never does. It starts an ordinary turn.
  - **Problem in the reference:** the check of `3f823c0fb7` reads only
    the option `app.pointed` of the call (`server/index.ts:7553`). The
    direct send passes it (`:7062`). A line that waited in the queue
    because the bot was busy drains with no `app`
    (`server/index.ts:7016-7019`), and its stored row carries the chips
    as `pointed` (`server/steer-queue.ts:248`). So a queued line with a
    file comment can still become the answer of a parked question. The
    person's comment then goes to the teammate as its answer, and no turn
    acts on it. This is inferred from the code. No test covers the
    parked answer with chips. The release problem: "The same work done or
    delivered two times, or lost", in its form "a message that goes to
    the wrong place" (v0.1.182, "a steered message is no longer sent
    twice"; v0.1.190, "a steer that may already have landed isn't sent
    twice"). The link to those releases is a judgment call.
  - What:
    1. One pure function in `bot-core` takes the stored message and the
       open parked questions of its thread. It gives `ParkedAnswer(node)`
       or `NewRequest`.
    2. The direct path and the queue path call it with the same stored
       message, after the write.
    3. A message with chips, attachments of a page or file comments is
       always `NewRequest`.
  - Done when: a test parks a teammate question, makes the bot busy,
    queues a line with a file comment, and ends the turn. The line starts
    a turn, and the question stays parked. A second test sends the same
    line when the bot is idle, with the same result.
  - Source: `server/index.ts:7016-7019`, `:7062`, `:7553`;
    `server/runtime-coordinator.ts:658-662`; `server/steer-queue.ts:248`;
    commit `3f823c0fb7`.

## New facts for proposals that exist (after v0.1.198)

- **P1247 (a routine question is a typed wait).** The reference fixed
  the routine question a third time (`7b94f66a10`). A later quiet run of
  the same routine now removes `needsYou` from the older question lines
  in its chat (`server/automation-reports.ts:247-259`). A question that
  names apps loses `needsYou` when every app that it names is connected
  (`server/host/connect-card-settle.ts:52-82`). The app is found by a
  whole-word match of its label or slug in the question text (`:55-56`).
  `person-waits` refreshes when the line is patched
  (`server/host/person-waits.ts:134`). This supports P1247: the wait
  record can keep the app slugs that the question needs, and two new
  typed end events: "a later run had nothing new" and "the apps are
  connected".
- **P1247 and the routines step.** A routine run now keeps several open
  asks. Their shared wait counts once and is not work time
  (`server/routine-waits.ts:17-21`, `:39-49`, `:57-77`;
  `server/routines.ts:1277-1279`; `ee16de6edc`). Before, the run kept only
  the first ask, and an answer to it ended the wait while a second
  question was still open. Our wait record is one row for each request,
  so this case has no special code.
- **P136 and P1408.** A Claude ask whose call is already cancelled gets
  the system reply at once and opens no card
  (`server/drivers/claude-asks.ts:51`; tests
  `server/drivers/claude-asks.test.ts:61`, `:83`; `b31aa2c54f`). Our
  driver must check the cancel before it emits `request.opened`.
- **P1406.** `server/system-prompt.ts:324` still says "one thing at a
  time". `442707e6ad` changed only the end of that line: "options to
  choose from: call show_widget unasked".
- **P137.** "The SDK raises no approval requests" is now
  `server/drivers/grok-build/driver.ts:73`.
- **P45.** The late answer of the respond route is
  `server/routes/bot-messages.ts:878` (400) and `:882` (200 `late: true`).
- **P1246.** `server/index.ts:5546` is now `:5545`. `:11998` did not move.

## New facts for proposals that exist (batch 25, at `551b3a887f`)

The research file has the facts in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f`.

- **P1250 (what waits on the person comes from the stored rows).**
  `8dfc8b0f8d` (v0.1.199) gives `person-waits` a second map in memory,
  `ownedActivity`: the threads where a card set "waiting-on-you"
  (`server/host/person-waits.ts:58`, `:85-91`). A card clears the mark
  only in such a thread. At start, `boot` finds the owner of each mark
  from the stored cards and the sign-in waits, and clears a stale mark
  (`:168-183`). So the reference now reads the stored rows at start, as
  P1250 asks, but it still keeps the state in memory between starts. The
  problem of P1250 (no timer for a card past the 7-day window) did not
  change.
- **P1737 (one rule for a parked answer).** The lines moved one up:
  `server/index.ts:7553` → `:7552`, `:7062` → `:7061`, `:7016-7019` →
  `:7015-7018`. `server/steer-queue.ts:248` and
  `server/runtime-coordinator.ts:658-662` did not change. The gap of
  P1737 is still there.
- **P1405 (a parked question ends with its thread).** The `close_thread`
  rule is now `server/routes/internal-threads.ts:209-213`, with no change
  of the rule (`897e11112c` hides the prepared empty conversations from
  the thread tools).
- **P1246.** The Today callers are `server/index.ts:5544` and `:11997`.
  The unfinished runs of a webhook are `server/routines.ts:831-835`.

## New proposals from the update to `3597bf62b6` (v0.1.200 and v0.1.201)

The update read `551b3a887f..3597bf62b6` (batch 26), backend only. The
research file has the facts in its section "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)". Each line of the reference here is at
`3597bf62b6`. The lead gives the P-number.

- **P1894 (steps 9 and 10, `bot-engine`, with P135 and P1408). One question
  switch for each turn, and every ask path reads it.**
  - Kind: better than the reference.
  - **Problem in the reference:** a bot whose tool scope excludes
    `ask_user` still opens question cards. The scope removes the MCP tool
    `ask_user` (`server/drivers/claude-asks.ts:149`, `:175`). But Claude
    Code's own `AskUserQuestion` stays in the turn, because the driver
    leaves it out only when `ask_user` is allowed
    (`server/drivers/claude-unusable-tools.ts:86-90`;
    `server/drivers/claude.ts:715`). `claudeCanUseTool` then sends each
    `AskUserQuestion` call to a question card with no check of the scope
    (`server/drivers/claude-asks.ts:119`). So the person gets a question
    from a bot that the scope says cannot ask. This is read from the
    code, and not run. A judgment call: no row of section 5 of
    `changelog.md` names it.
  - What:
    1. The turn has one value `questions: Allowed | Refused`, made from
       the tool scope.
    2. Each driver reads it for each ask path: its MCP ask tool and the
       engine's own ask tool.
    3. With `Refused`, the driver answers the engine's own ask at once
       with a refusal text and opens no card.
  - Done when: a test runs a fake Claude turn with a scope that excludes
    the ask tool. The fake engine calls its own ask tool. No card opens,
    and the engine gets the refusal.
  - Options:
    - a. Follow the reference: the scope covers only the MCP ask tool.
    - b. P1894.

## New facts for proposals that exist (batch 26, at `3597bf62b6`)

- **P135 (one `Request` enum).** The reference added one more card kind,
  a batch of skill installs (`skillBatch`), and had to add it to two of
  its predicates: `isPersistentQuestionCard`
  (`packages/phone-protocol/src/ask-question.ts:61`) and `cardKind`
  (`packages/phone-protocol/src/live-approval.ts:22`), and to
  `closeOpenApprovals` (`server/index.ts:4863`). Each new kind of card
  changes several lists. This supports P135: an enum makes the compiler
  find each place.
- **P1737 (one rule for a parked answer).** `72ec5f7865` (v0.1.201) adds
  a second exception: a line that carries a browser page is never a
  parked answer (`server/index.ts:7542`). The queue keeps no page flag
  (`server/index.ts:7135`), and the drain still passes no `app`
  (`:7005-7008`). So the gap of P1737 now covers a queued line with a
  page too (inferred). Point 3 of P1737 ("chips, attachments of a page
  or file comments") already names this case. The lines moved:
  `server/index.ts:7552` → `:7542`, `:7061` → `:7051`, `:7015-7018` →
  `:7005-7008`, `server/steer-queue.ts:248` → `:253`.
  `server/runtime-coordinator.ts:658-662` did not change.
- **P1406 (one ask rule).** The reply habit is now
  `server/reply-habits.ts:8`, and the widget prompt
  `server/system-prompt.ts:341`, both with the same words. A new habit
  at `reply-habits.ts:6` ("Keep it short and easy to scan") is a third
  text in the same prompt.
- **P1247 (a routine question is a typed wait).** The reference fixed
  the routine question a fourth time (`c8201856b2`, v0.1.200). "Done" in
  the Inbox now removes `needsYou` (`server/host/place-inbox.ts:313-318`),
  and the row keeps the question text in `automation.question`
  (`server/automation-reports.ts:310`). A typed wait record gets a fourth
  end event, "the person set it aside", and keeps the question text.
  `settleAsks` is now `server/automation-reports.ts:251-263`, and
  `person-waits` moved 3 lines down (`server/host/person-waits.ts:145`
  for the refresh on a patched line).
- **P1246.** The Today callers are `server/index.ts:5535` and `:11978`.
  The unfinished runs of a webhook are `server/routines.ts:797-801`.
- **P1250.** `ownedActivity` is now `server/host/person-waits.ts:61`,
  `:88-94`, and `boot` `:171-186`. No change of the rule.
- **P45.** The late answer of the respond route is
  `server/routes/bot-messages.ts:895` (400) and `:899` (200 `late:
  true`), with a second copy at `:767`, `:770`.
- **P137.** "The SDK raises no approval requests" is now
  `server/drivers/grok-build/driver.ts:75` (`4110a54ce2`).
