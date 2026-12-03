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
