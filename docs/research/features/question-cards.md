# Question cards: a bot asks the person, and the answer goes back to the turn

This file is for the feature row "Question cards: a bot asks the person with
buttons or a reply field; on a Team Cloud, a copy goes to the Inbox" of
[`../reference-features.md`](../reference-features.md). It is for step 10 of
[`../../plan/README.md`](../../plan/README.md).

- **Reference commit:** `ad27f0716`. Each line number in this file is at
  that commit, except in the section "Changes up to `54a74441f`
  (v0.1.190)" and in each statement marked "(changed in v0.1.190)". Those
  are at `54a74441f`, the tag v0.1.190 (2026-12-01). The commits between
  `ad27f0716` and `fa1a92378` are not read yet.
- **Updated to `eb9059671`** (the tag v0.1.193, 2026-12-03): the section
  "Changes up to `eb9059671` (v0.1.193)" and each statement marked
  "(changed in v0.1.193)" have lines at `eb9059671`. The update read only
  the commits from `b73c43d5e` (v0.1.192) to `eb9059671`.
- **Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.** The
  Claude driver now asks in its own process through the Claude Agent SDK,
  and its questions reach the person at Full access too. Two ACP engines
  with their own ask tools are gone, a parked question ends when its
  thread is archived or closed, and bots ask fewer questions. The section
  "Changes up to `26a102f16` (v0.1.194, v0.1.195)" and each statement
  marked "(changed in v0.1.194)" or "(changed in v0.1.195)" have lines at
  `26a102f16`. The update read only the commits from `eb9059671` to
  `26a102f16`.
- **Updated on 2026-12-08 to commit `741b0e8684`** (upstream `main` of
  2026-12-07, after v0.1.198), batch 24, backend only. The section
  "Changes up to `741b0e8684` (after v0.1.198)" has the result: a line
  with pointed chips is not a parked answer, a cancelled Claude ask opens
  no card, routine questions leave Needs you in two new ways, and a
  routine run keeps several open asks.
- **Updated on 2026-12-09 to commit `551b3a887f`** (upstream `main` of
  2026-12-08, after the tag v0.1.199 `e096d48b4c`), batch 25, backend
  only. The section "Changes up to `551b3a887f` (v0.1.199 and after)" has
  the result: no commit of the range belongs to this feature, the
  "waiting-on-you" mark of a card now clears only when a card set it, and
  the cited lines that moved.
- **Updated on 2026-12-12 to commit `3597bf62b6`** (the tag v0.1.201,
  2026-12-10; the range has the tag v0.1.200), batch 26, backend only.
  The section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" has
  the result: a batch of skill installs is a review card, not a question;
  Claude's `ask_user` takes up to four questions; a line with a browser
  page is not a parked answer; "Done" in the Inbox ends a routine
  question; and the cited lines that moved.
- **Method:** six subagents read six groups of files (protocol and data,
  host routing, drivers, server wiring, UI, documents). Each one read its
  files completely or in recorded ranges. A seventh subagent checked about
  60 key claims against the code and settled the contradictions between the
  reports. The main session then read the key lines again (section 2,
  "Checks of the main session").
- **Scope:** this file owns the question card. It covers how a bot asks,
  the data of the card, and how the card reaches the window. It also covers
  how the answer goes back to the turn, and what happens when nobody
  answers. The approval card (a
  permission request) belongs to the feature `approval-cards`. This file
  names only the places where the code separates the two. The Inbox copy on
  a Team Cloud is out of our plan. This file records only what it is, its
  files and its lines.
- **What this file adds to earlier research:**
  [`approval-levels.md`](approval-levels.md) section 3.11 and
  [`security-model.md`](security-model.md) (both read at `ed8cb7278`) have a
  short summary of questions. This file confirms that summary at
  `ad27f0716` and adds:
  - a correction: "a question has no time limit" is not true on every path.
    The ACP `interaction_` question still has a 15-minute timer
    (`server/drivers/acp/core.ts:673-676`). The fix of v0.1.126 did not
    change that file.
  - the eight engine mechanisms and their answer shapes (section 3.2).
    The Cursor ask is gone since v0.1.194. The ask of the steering engine
    was removed in v0.1.194 and came back in v0.1.196 (`9364a21d41`).
  - each way a question card closes, and the exact 72-hour formula
  - what happens at a restart, and the late answer with its guards
  - three drivers that report the wrong outcome (Pi, Codex async, Codex
    sync)
  - the UI of the card, its states and its text
  - the line numbers that moved since `ed8cb7278`.

Quoted strings from the code that have the product name of the reference
show it as `<product>`.

## 1. In short

A bot sometimes needs a decision that only the person can make: which file,
which region, yes or no. The bot asks a **question**. The window shows a
**question card**. The card has the question and one button for each
**option** (a choice that the bot gives). It also has a **reply field**
where the person can type their own words. The answer goes back to the bot, and the bot continues.

The special terms:

- **Question card:** a chat row of kind `options` with a card that has a
  `requestId` and no `tool`. It is different from an **approval card**,
  which asks "allow or deny" for an action and has a `tool`.
- **Ask tool:** the tool of an engine that asks the person. It is
  `ask_user` (an MCP tool, or a function tool on the chat API), or the
  engine's own tool. Examples: `AskUserQuestion` of the Claude CLI,
  `requestUserInput` of Codex, `cursor/ask_question` of Cursor. The Cursor
  driver is gone since v0.1.194 (`08555d2757`), so `cursor/ask_question`
  has no reader at `26a102f16` (changed in v0.1.194).
- **Live question:** a question that a running turn waits on. The engine
  holds the tool call open until the answer comes.
- **NEEDS INPUT:** a second way to ask. A bot that does work for another bot
  ends its reply with a line `NEEDS INPUT: <question>`, and optionally
  `Default: <answer>`. The turn ends, and the work **parks** (it waits in
  the status `needs_input`). The server makes a card from the line.
- **Handed-on work:** work that one bot gave to another bot. Its record is
  an **assignment** in `runtime.db`. A **root** is the top assignment: the
  bot's own conversation with the person.
- **Persistent question:** the reference's name for a question card that
  stays open after its turn ends. Only the person can settle it.
- **Late answer:** an answer that comes after the turn that asked is gone.
  The server sends it to the bot as the person's next message.
- **Settle:** mark the card as done (answered, closed, stopped or expired).
- **Inbox (Team Cloud):** on a Team Cloud, each person has an Inbox chat.
  A copy of a question for that person goes there. Out of our plan.

The main rules of the reference:

1. No approval level answers a question for the person. The one exception
   is at Full access, in handed-on work (section 3.6).
2. A question card has no timer on most paths. Only the answer of a person
   settles it (`packages/phone-protocol/src/ask-question.ts:63-65`).
3. Handed-on work that waits on the person gets one reminder after one day
   and closes after three days (`server/runtime-coordinator.ts:44-46`). A
   root waits with no limit.
4. After a turn ends or the server restarts, the card stays open. An answer
   then becomes a late answer: a new message to the bot.

## Changes up to `54a74441f` (v0.1.190)

Seven readers read the commits from `fa1a92378` to `54a74441f` (the tag
v0.1.190, 2026-12-01), and one writer checked the key lines at
`54a74441f`. Paths are in the reference project, and the lines in this
section are at `54a74441f`. Each change is the net
`git diff fa1a92378 54a74441f`, so a change and its revert are not
recorded. Each commit of the range is first in the tag v0.1.190.
`changelog.md` has no row for v0.1.190 yet.

This file was read at `ad27f0716`. The commits from `ad27f0716` to
`fa1a92378` are not read yet. They belong to the catch-up batch. So a
statement of the other sections can be old for a reason that this section
does not name.

1. **A card in a room turn waits on the person in its room thread only.**
   At `fa1a92378` an unanswered question or approval card in a room turn
   set "waiting-on-you" on the whole bot when the bot was busy
   (`server/index.ts:6556` at `fa1a92378`). Now it sets it only for that
   room thread, and only when the bot has a busy room turn there
   (`server/index.ts:6561`). The answer sets "working" again only for a
   room thread that waited (`:6580`). The "Send on your behalf?" card of a
   room turn does the same (`server/outbound-hold.ts:78`, `:87`). A card
   in a bot's own thread still sets the activity of that thread (`:6560`).
   Commit `8c0b3a33d`, the room turns of one bot in several room threads
   at once ([`bot-coordination.md`](bot-coordination.md)). Problems of
   section 5: "'Busy' and races between bots".
2. **The chat engine masks the known secrets in a question before the card
   goes out.** On an OpenAI-compatible engine, the driver now passes each
   `ask_user` question through `redactAskQuestions` before
   `approval.question`. It masks the question, the header, each label and
   each description (`server/drivers/openai-chat.ts:767-768`;
   `server/drivers/openai-chat-protocol.ts:219-230`). The mask uses the
   API key of the engine, the secret values of the environment of each
   integration, the values of the new custom request headers, and the
   secret shapes of `redactSecretsInText` (`openai-chat.ts:479`). Before,
   the question went to the event with no mask. The store also redacts the
   secret shapes of a question card when it saves the row
   (`server/message-redaction.ts:53-66`), but it does not know the values
   of the engine. The other drivers do not mask the questions with the
   values of their engine. Test
   `server/drivers/openai-compat.test.ts` ("masks secret custom header
   values in ask_user question events without altering answer handling").
   Commit `80d569e28`, with the custom headers of `62f14341f`. Problems of
   section 5: "A secret or an access right in the wrong place" (for
   example v0.1.154, where streamed text was masked only "once the message
   is saved").
3. **Lines that moved, with no change of a question.** At `54a74441f`
   `server/drivers/pi-mcp-extension.ts` has 799 lines. The `ask_user` tool
   of Pi is at `:552-600`: its schema at `:555-569`, the refusal of
   `multiSelect` at `:572-575`, and the loop that asks one question after
   the other at `:581-592`. The stale comment about a question timeout in
   `server/drivers/openai-chat.test.ts` (point 11 of section 8) is at
   `:545`. These are read at `54a74441f`. They are not the old line plus a
   count, because the file changed between `ad27f0716` and `fa1a92378`
   too. Commits `e5843ea27`, `ec39f5a5f` (Pi), `09800c87c`, `a4d0bd238`
   (tests).

Checked, with no change of a question card: the ACP driver now builds the
card text of an approval from merged tool details, and it keeps the text
of a question from the tool call itself (`server/drivers/acp/core.ts:592`).
`705d21f49` removes a wait whose card cannot be written. That is the card
of a wait, not a question card ([`assignment-runtime.md`](assignment-runtime.md)).
`server/host/ask-cards.ts` has no change in the range.

## Changes up to `eb9059671` (v0.1.193)

One reader read the commits from `b73c43d5e` (the tag v0.1.192) to
`eb9059671` (the tag v0.1.193, 2026-12-03) that change the backend files
of this feature. Each line in this section is at `eb9059671`. Each commit
of the range is first in the tag v0.1.193. `changelog.md` has no row for
v0.1.193 yet, and `announcements/releases.json` at `eb9059671` has no
entry after v0.1.187.

This file has a gap: the commits from `ad27f0716` to `fa1a92378` are not
read (section "Changes up to `54a74441f`"). This section does not fill
that gap.

The new term of this section:

- **Needs you:** the list of the things that wait on the person. The
  server keeps it in `server/host/person-waits.ts` (what each conversation
  rests on) and in `server/today.ts` (the items of the Today page). An item
  stays in the list for at most 7 days (`NEEDS_YOU_WINDOW_MS`,
  `shared/today.ts:66`).
- **Routine question:** a new way to ask, separate from the parked question
  of section 3.3. A routine (a scheduled automation) runs a turn. When the
  report of the run ends on a NEEDS INPUT question, the report row gets
  `automation.needsYou: true` (`server/automation-reports.ts:276`). The row
  is a text row, not a card. It has no `requestId` and no reply field.

1. **A routine question now waits on the person.** Before, `person-waits`
   looked only at card rows. So a routine question never showed under
   Needs you. The commit message says that the chat "stayed among the chats
   to review and never reached the phone's Needs you section, row badge,
   Updates pill or Inbox".
   1. `routineReport` is a bot text row with an `automation` line and no
      `copyOf` (`server/host/person-waits.ts:31-32`). `routineAsk` is a
      `routineReport` with `needsYou === true` (`:33`).
   2. `restingRoutineAsk` reads the active path from the newest row back
      (`:38-49`). It stops with no result at a row older than 7 days, or at
      a row that the person wrote (`:42`). Else it gives the newest routine
      question as a wait of kind `question` (`:46`).
   3. `restsOn` gives the newer of the open card and the routine question
      (`:62-70`). A card wins when it is as new as the question (`:69`).
   4. A new routine question row adds its thread to the watched threads and
      refreshes it (`:128-132`). The function returns before `announce`, so
      `person-waits` sends no notification for it. A line that the person
      writes in that thread refreshes it again (`:134`), and the wait ends.
   5. At start, `boot` reads `threadsWithCardsSince(now - 7 days)`
      (`:160-166`, wired at `server/index.ts:4905`, `:4901` at
      `26a102f16`). That query now also
      reads the routine questions, through the new partial index
      `messages_routine_asks` (`server/message-db.ts:27-28`, `:77`,
      `:556-566`). So a routine question waits on the person again after a
      restart.
   6. The SQL test is `automation.needsYou IS NOT NULL`
      (`server/message-db.ts:28`). The code test is `needsYou === true`
      (`server/host/person-waits.ts:33`). The start query only selects the
      threads, and `restsOn` reads each one again, so the two tests do not
      give a different result.
   7. Tests: `server/host/person-waits.test.ts:176-185` (it waits, and a
      reply of the person ends it), `:187-194` (a plain report and a
      question of 8 days ago do not wait), `:207-216` (a restart),
      `server/message-db.test.ts:606-615` (the index and the query plan).
   8. Commit `19fe17442e` (v0.1.193), issue #8320. Sections: 3.3, 3.8.
      Problem of `changelog.md` section 5: "A turn or a wait that does not
      end". The routine waited on the person, and no surface said so. It
      fixes one case of that theme.
2. **A later plain report of the same routine ends its old question.** A
   routine that asked one day and ran with no question the next day stayed
   under Needs you. Now `restingRoutineAsk` reads from the newest row back
   and keeps a set of the routines whose newer report asks nothing (`:39`,
   `:45`). It skips an older question of a routine in that set (`:46`). A report of another
   routine does not end the question. Each new routine report in a watched
   thread refreshes it (`:134`). Test `server/host/person-waits.test.ts:196-205`.
   Commit `3e1006ec6d` (v0.1.193), the same issue #8320, the same day as
   item 1. Problem of section 5: "A turn or a wait that does not end". This
   fixes a gap that item 1 made.
3. **A card older than 7 days no longer marks its bot as waiting.**
   `restsOn` already left a card older than the window. But the map
   `resting` in memory kept the card, and each change of the bot showed it
   again. The commit message says that the bot "read 'waiting on the user'
   after each turn until a restart". Now:
   1. `pastWindow` is the one test of the window (`:59`). `restsOn` uses it
      (`:68`).
   2. On a change of the bot, a kept wait past the window refreshes its
      thread, and the refresh removes it. A wait in the window shows as
      before (`:150-154`).
   3. `waiting()` leaves out a wait past the window (`:171`).
   4. Test `server/host/person-waits.test.ts:100-112`.
   5. Commit `d0bc0b7d8f` (v0.1.193). Problem of section 5: "A turn or a
      wait that does not end" (v0.1.151, a chat "marked busy with nothing
      running, and Stop couldn't clear it"). It fixes one case. The state in
      memory and the stored rows disagreed.
   6. No timer refreshes the map. A card that passes the window with no
      later event can still show `waiting-on-you` until the next event of
      that thread or bot. This is plausible from the code (`:126-156` has
      only event paths), and not tested.
4. **The Today item of a question says when an automation refuses webhook
   events.** A run that waits on a card counts toward the unfinished runs
   of its webhook (`server/routines.ts:843-847` counts `queued`, `running`
   and `waiting`). So the webhook refuses new events with 429 until the
   person answers (`server/webhooks.ts:749`).
   1. `TodaySources` has a new optional field `webhooks` with
      `listAttempts()` (`server/today.ts:55-56`). A run record can have a
      `webhookId` (`:44`). The server passes `webhooks` to both callers of
      the Today report (`server/index.ts:5549`, `:12001`; `:5546`, `:11999`
      at `26a102f16`).
   2. `needsYou` now keeps the `requestId` of the question card of each
      thread (`server/today.ts:273`, `:293`).
   3. It takes the attempts with status 429 whose reason text matches
      `/unfinished/` (`:348`). Then it reads the runs of the last 7 days.
      A run in status `waiting`, with a `webhookId` and a thread, needs
      such an attempt of its webhook after its start (`:349-352`).
   4. If one exists, the question item of that thread gets the text
      "{name} refuses new events until you answer: {question}", key
      `chat.notice.eventsRefused` (`:353-356`,
      `server/chat-notices.ts:61`). The item stays a `question` item.
   5. Test `server/today.test.ts:314-335`. A 429 for a rate limit, or a 429
      of another webhook, does not change the item. A run that runs again
      gives the plain item back.
   6. Commit `6087245787` (v0.1.193). Commit `b80ca948f1` (v0.1.193) reads
      only the runs of the last 7 days (`listRuns(now - NEEDS_YOU_WINDOW_MS)`,
      `:349`). Problem of section 5: "One slow or stuck part blocks all the
      others". A question that nobody answers stops a webhook from taking
      events. These commits only name that block. They do not remove it.
5. **A question card can now be declinable.** `runtimeRequestCardFields`
   copies `declinable: true` from the event into `questionRequest`
   (`server/request-card.ts:24`). New optional fields:
   `AskQuestion.optional` ("The card may be submitted without this
   answer", `packages/phone-protocol/src/ask-question.ts:34-35`),
   `QuestionRequestCardData.declinable` ("The person may decline: the asker
   hears the refusal instead of waiting out its timeout", `:44-45`) and
   `declinable` on `request.opened`
   (`packages/phone-protocol/src/runtime-events.ts:155-157`). A search finds
   only two places that set it: the MCP elicitation forms of the Claude
   driver and of Codex (`server/drivers/claude-elicitation.ts:88`, `:80`
   at `26a102f16`, `server/drivers/mcp-elicitation-form.ts:207`). So an MCP server that asks
   for a few fields is a new source of question cards. This reader did not
   read those two files. Another worktree owns the commit. Commit
   `fae1b3d895` (v0.1.193). Sections: 3.2, 4.1, 4.2. Before, the driver
   declined such a call at once, so no wait existed. Now the call waits on
   the person. `declinable` is there so that the wait does not end only at
   the timeout of the MCP server (the comment at `ask-question.ts:44`).
   Problem of section 5: "A turn or a wait that does not end".
6. **The resume text after a question can name a usage limit.**
   `composeResume` has a new last argument `limits`
   (`server/runtime/envelope.ts:252`, `:264`). When a teammate's AI usage
   limit stopped settled work, `limitLine` adds who stopped, when the limit
   resets, and what to do (`:254-261`). The text for a teammate that stopped
   on a question gets the same line at its end (`:272`). Commit
   `c08ab31bbb` (v0.1.193). Another worktree owns it. Section 3.3.
7. **The text "The person answered" is now read in the code.** Section 9
   said that `server/runtime/envelope.ts` was not read. At `eb9059671`
   `answerLine` quotes the question and gives `The person answered:
   "<answer>".` (`:111-123`, `:122`). A bot's answer gives `@<name>
   answered: …` (`:121`). A default gives "Nobody was asked, at this
   level: …" (`:118-120`). The person's answer and a bot's answer are not
   cut (`:117`). This file did not change in the range for this function.

Lines that moved. These are read at `eb9059671`. They are not the old line
plus a count, because the files changed before `b73c43d5e` too.

| Cited as | At `eb9059671` |
|---|---|
| `server/message-db.ts:540-550` (the Today rows of 7 days) | `attentionRows` `:535-546`, `openCardRows` `:548-554`, `threadsWithCardsSince` `:556-566` |
| `server/request-card.ts:12`, `:19`, `:21-25` | `:12`, `:19`, `:21-25` (one line changed in place, `:24`) |
| `message-db.ts:545`, `:557` (section 5.6, the Inbox filter) | `:540`, `:552` |
| `server/today.ts` (344 lines) | 360 lines |

Checked, with no change of a question card: the commits `93ed15d797`,
`19699b33f6`, `3f0562e09e`, `3d311f3d8b`, `832e0d2ceb` and `fc2b726eba`
change `server/index.ts` or `packages/phone-protocol/src/wire.ts` for
check-backs, the lent computer card and room posts of a run. The commit
`398538b44c` changes the connection items of Today
(`APP_WORD_CHARS` 5 to 4, `server/today.ts:74`), not the questions.

Read for this section: `server/host/person-waits.ts` (191, completely),
`server/request-card.ts` (34, completely), `server/today.ts` (360, ranges
40-75, 255-360), `server/message-db.ts` (992, ranges 20-30, 54-100,
258-285, 500-570), `server/runtime/envelope.ts` (307, ranges 105-125,
225-285), `server/index.ts` (lines 4905, 5549, 12001), and the diffs of
the commits named above.

## Changes up to `26a102f16` (v0.1.194, v0.1.195)

This section reads the range `eb9059671..26a102f16` (batch 20). The tag
v0.1.195 is commit `26a102f16`. Each line number in this section is at
`26a102f16`. `git tag --contains` gave the release of each commit. The
problem numbers are the rows of section 5 of
[`../changelog.md`](../changelog.md), counted 1 to 17 in the order of its
table.

1. **Claude asks in its own process** (`963b643762`, `8b015a5728`,
   v0.1.195). The Claude driver runs the CLI through the Claude Agent SDK.
   The permission broker socket and `server/permission-proxy.ts` are gone.
   [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md) has the driver
   side.
   - `ask_user` is a tool of an SDK MCP server `ogb` in the driver process,
     made with `createSdkMcpServer` and `alwaysLoad: true`. A tool scope
     that excludes it gives a server with no tools
     (`server/drivers/claude-asks.ts:25-26`, `:140-161`, `:160`).
   - Its schema: `question`, optional `choices` (a string or
     `{label, description}`), optional `multiSelect` (`:143-146`).
   - With no ask set, the tool answers "<product> could not show this
     question to the person. Ask in your reply instead: end it with the
     exact question and stop there until they answer." (`:149-150`). An
     empty answer becomes "No answer was given — use your best judgment."
     (`:154`).
   - `AskUserQuestion` comes through the SDK's `canUseTool`
     (`claude-asks.ts:117-120`, `server/drivers/claude.ts:1014`). The answer
     goes in the tool's own `answers` field, keyed by question text. Only
     the person's own answer fills it (`claude-asks.ts:101-114`, `:111-113`).
     A call with no question text is denied and shows no card (`:103-108`).
   - The id of an ask is Claude's own `toolUseID` when it matches
     `/^[\w-]{1,128}$/` and no open ask has it. Else it is a random UUID
     (`:37`, `:52`). Before, the broker denied a duplicate id and kept the
     first ask (`claude.ts:489-497` at `ad27f0716`).
   - A question has no timer. A permission ask has a default of 15 min, and
     then gets a deny with a note (`claude-asks.ts:28-29`, `:46`, `:62`).
   - The abort signal of the tool call withdraws the ask with the system
     reply (`:57`, `:61`, `:64`).
   - `answer` refuses a kind that does not match: a question takes only
     `answer`, a permission never takes `answer` (`:74-80`, `:77`).
   - At the end of a turn, `pause` answers each open ask with the system
     reply. `close` does that and refuses new asks (`:85-91`). The texts
     are the same as before (`:31-35`).
   - After Stop, a new ask gets the system reply at once, because
     `isActive` is false (`claude.ts:960-961`, `claude-asks.ts:51`).
   - Sections: 3.2, 4.1, 9. Problem: 9.
2. **Claude's questions reach the person at Full access**
   (`963b643762`, v0.1.195). Release note, in our words: Claude's questions
   now reach you in Full access too. `canUseTool` is installed in every
   mode, and the driver comment says "Questions (ask_user) work in every
   mode; Full access skips approvals, not questions"
   (`claude.ts:814-815`, `:1014`). The launch key now has
   `questions: allowsQuestions` (`:882`). Sections: 3.2, 9. Problem: 9.
3. **Two ACP engines with their own ask tools are gone** (`08555d2757`,
   v0.1.194). `server/drivers/acp/cursor.ts` (with `cursor/ask_question`)
   and `server/drivers/acp/grok.ts` (with `_x.ai/ask_user_question`) were
   removed. The SDK coding engine that replaced them is in
   `server/drivers/grok-build/`. "The SDK raises no approval requests"
   (`server/drivers/grok-build/driver.ts:63`), and its support object has
   no `askTool`. The ACP capability takes `askTool` from that object
   (`server/drivers/acp/capabilities.ts:19`). Sections: 1, 3.2. Problem: 6
   (a feature added then reversed), inferred. The steering engine and its
   ask came back in v0.1.196: see the section "Changes up to `68e42e6e61`".
4. **A parked question ends with its thread** (`6315200f50`, v0.1.194).
   Release note, in our words: archiving or closing a thread ends a
   teammate's question that still waits in it.
   - `WAIT_THREAD_ENDED_REASON` is "The thread it waited in was archived or
     closed" (`server/host/archived-waits.ts:5`).
   - An archive write of a bot thread or a room thread calls
     `releaseParkedIn` for that thread. At start, the server sweeps every
     archived thread once, then watches (`archived-waits.ts:15-41`,
     `:36-41`, wired at `server/index.ts:9374`).
   - `releaseParkedIn` cancels each node in the thread that asks the
     person, as `stopped` (`server/runtime-coordinator.ts:444-452`). A node
     asks the person when it is in `needs_input` with a question or cards
     (`:830-832`).
   - The `close_thread` tool releases the question only when no other work
     runs in the thread. A thread that still awaits an answer still gets
     409 (`server/routes/internal-threads.ts:200-203`).
   - Sections: 3.7, 3.8. Problem: 1.
5. **Bots ask fewer questions** (`6d3cc08439`, v0.1.195). The reply habit
   of each bot now says: "Look before you ask … fill gaps with sensible
   defaults named in a few words. Ask only when a missing decision of
   theirs would materially change the result, plainly, with the reason,
   and do the parts that do not depend on it now"
   (`server/reply-habits.ts:7`; `:8` at `3597bf62b6`, see the section "Changes up to `3597bf62b6`").
   Before, it said: "If something you cannot
   default is missing, ask for exactly one thing … Never ask for several
   details at once" (`reply-habits.ts:7` at `eb9059671`). The prompt of a
   widget still says "ask only what you cannot find or sensibly default,
   one thing at a time" (`server/system-prompt.ts:324`; `:341` at
   `3597bf62b6`). Sections: 3.1, 8.
   Problem: none (a judgment call).
6. **The ACP `interaction_` question moved.** Its 15-minute timer is now
   `server/drivers/acp/core.ts:661`, and the `interaction_` test is `:579`.
   Section 3.2 and section 3.7 cite `core.ts:594` and `:673-676` at
   `ad27f0716`. Problem: 1.
7. **Pi `ask_user` moved.** The tool is now
   `server/drivers/pi-mcp-extension.ts:562-610`, with the schema at
   `:570-578`, the `multiSelect` refusal at `:582-585` and the loop at
   `:591-602`.

**Lines that moved.** Only the cites that the section "Changes up to
`eb9059671`" pins at `eb9059671` move.

| File | At `eb9059671` | At `26a102f16` |
|---|---|---|
| `server/drivers/claude-elicitation.ts` | `:88` | `:80` |
| `server/index.ts` | `:4905`, `:5549`, `:12001` | `:4901`, `:5546`, `:11999` |

These did not change in the range at the cited lines:
`server/routines.ts:843-847`, `server/chat-notices.ts:61`,
`server/drivers/mcp-elicitation-form.ts:207`,
`server/host/person-waits.ts`, `server/today.ts`,
`server/request-card.ts` and `server/message-db.ts` (the cited lines are
566 or less, and its changes are at `:904-910`).

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section reads the range `26a102f16..68e42e6e61` (batch 23). Each line
number in this section is at `68e42e6e61`. `git tag --contains` gave the
release of each commit.

1. **The ask of the steering CLI engine is back** (`9364a21d41`,
   v0.1.196). Item 3 of the section "Changes up to `26a102f16`" was true at
   v0.1.195. In v0.1.196 the driver `server/drivers/acp/grok.ts` came back
   (667 lines). The Cursor driver did not come back.
   - `GROK_SUPPORT` reads two methods: `_x.ai/ask_user_question` and
     `x.ai/ask_user_question` (`grok.ts:507-510`). The comment says that
     the Rust SDK of ACP adds the `_` prefix on the wire (`:421-423`).
   - `askTool` is `"ask_user_question"` (`:512`). The ACP capability makes
     it `{kind: "native", name}` (`server/drivers/acp/capabilities.ts:19`).
   - More than `MAX_QUESTIONS` questions, or a repeated question text,
     refuses the request whole (`grok.ts:429`, `:435`). The comment says:
     "answering only the first ones would read the rest as accepted"
     (`:428`).
   - The index of a question is its card id, so each answer maps back to
     the exact question text (`:430-434`). The answer is
     `{outcome: "accepted", answers}`, keyed by question text, with one
     label for each pick (`:438-452`).
   - The person's own words go as the label "Other", with the text in
     `annotations[text].notes` (`:448-449`). The maps have a null
     prototype, so a question text such as `__proto__` is a real key
     (`:440-442`).
   - A request that the parse refuses, or an answer with no answer in it,
     gives `null` (`:435`, `:451`). A turn end sends `{outcome:
     "cancelled"}` (`:425`).
   - Sections: header, 3.2 (the table row is corrected). Problem: 6 (a
     feature removed and then restored), inferred.
2. **The ACP `interaction_` question moved again.** The `interaction_` test
   is now `server/drivers/acp/core.ts:580`, and the 15-minute timer is
   `:662` (`15 * 60_000`). Item 6 of the section "Changes up to
   `26a102f16`" has `:579` and `:661`.
3. **The doc of `askTool` and of `respondToRequest` moved.** The doc of
   `askTool` and the field are `server/contracts.ts:321-322`. The doc of
   `respondToRequest` ("Never throws for a vanished ask ...") is `:326`,
   and the method is `:327`. Section 3.2 cites `contracts.ts:308-313` at
   `ad27f0716`.
4. **`close_thread` moved.** The check for other work is
   `server/routes/internal-threads.ts:204`. `releaseParkedIn` runs at
   `:205` when no other work runs. The 409 for a thread that awaits an
   answer is `:206-208`. Item 4 of the section "Changes up to `26a102f16`"
   cites `:200-203`.

**No change in the range.** These files have no diff in
`26a102f16..68e42e6e61`: `server/drivers/claude-asks.ts`,
`server/drivers/claude-sdk.ts`, `server/host/archived-waits.ts`,
`server/runtime-coordinator.ts`, `server/host/person-waits.ts` and
`server/reply-habits.ts`. In `server/drivers/claude.ts`, two lines
changed in place, and no cited line moved. Full access still runs with
`bypassPermissions` (`claude.ts:676-680`).

**Lines that moved.** Only cites at `26a102f16` map as follows.

| File | At `26a102f16` | At `68e42e6e61` |
|---|---|---|
| `server/index.ts` | `:4901`, `:5546` | `:4901`, `:5546` (no change) |
| `server/index.ts` | `:9374` (the archived-waits wiring) | `:9373` |
| `server/index.ts` | `:11999` | `:11998` |
| `server/routines.ts` | `:843-847` | `:834-838` |
| `server/chat-notices.ts` | `:61` | `:62` |

`server/drivers/pi-mcp-extension.ts:562-610` keeps its numbers.

## Changes up to `741b0e8684` (after v0.1.198)

This section reads the range `68e42e6e61..741b0e8684` (batch 24), backend
only. `741b0e8684` is upstream `main` of 2026-12-07. No release has these
commits yet. Each line number in this section is at `741b0e8684`. The
update read the backend part of `3f823c0fb7` in full, and the diffs of
the other commits that change a file that this file cites.

1. **A line with pointed chips is never the answer to a parked
   question** (`3f823c0fb7`). "Pointed chips" are the page picks and the
   new comments on files that a person adds to a message.
   - The check before `coordinator.answer` and `signInSettle.answerInChat`
     now also needs `!opts?.app?.pointed?.length`
     (`server/index.ts:7553`). `coordinator.answer` takes a person's line
     as the answer of a handed-on node in `needs_input` that has a
     question and no cards (`server/runtime-coordinator.ts:658-662`). The
     commit text says: "a send that carries chips is never taken as a
     parked answer". So such a line starts an ordinary turn.
   - A line with only file comments and no typed words does not count as
     empty for `continuingAfterFold` (`server/index.ts:7711`).
   - **A gap, inferred from the code.** The check reads only
     `opts.app.pointed`. The direct send passes `app`
     (`server/index.ts:7062`). A line that waited in the queue does not:
     the drain calls `startTurn` with the stored row as `userMessage` and
     no `app` (`server/index.ts:7016-7019`). That row carries the chips
     as `pointed` (`server/steer-queue.ts:248`). So a queued line with
     chips, sent while the bot was busy, can still be taken as the answer
     of a parked question when it drains. No test covers it. A search of
     the server tests finds no test of the parked answer with chips.
   - Problem of `changelog.md` section 5: "The same work done or
     delivered two times, or lost" (the person's comment can become an
     answer instead of a request). See P1737 in
     [`../../plan/question-cards.md`](../../plan/question-cards.md).
2. **Claude: an ask whose call is already cancelled opens no card**
   (`b31aa2c54f`). `ask` now returns the system reply at once when the
   abort signal of the tool call has already fired
   (`server/drivers/claude-asks.ts:51`). It makes no entry, no card and no
   `request.resolved`. For a question, the SDK gets `allow` with
   `answers: {}`, so no answer is made up. Tests
   `server/drivers/claude-asks.test.ts:61` (a permission) and `:83` (a
   question). Before, such an ask got a card for a call that Claude had
   already cancelled. Its listener for `abort` was added after the abort
   (`:64`), so only the turn end settled it (inferred). Item 1 of the
   section "Changes up to `26a102f16`" lists the abort path: it is still
   `:57`, `:61` and `:64`.
3. **A routine question leaves Needs you in two new ways**
   (`7b94f66a10`). Item 2 of the section "Changes up to `eb9059671`" said
   that a later plain report of the same routine ends an older question.
   A quiet run posts no line, so it did not end one. The commit text
   says: "A routine's NEEDS INPUT line kept its chat under Needs you
   after the person reconnected the apps it asked for, and after later
   runs ended with nothing new".
   - A quiet run removes `needsYou` from each older question line of the
     same routine in its chat (`settleAsks`,
     `server/automation-reports.ts:247-259`, called at `:295` and `:435`).
     "Older" is an earlier `scheduledFor`, or the same time and an earlier
     start (`ranBefore`, `:130-131`).
   - A question that waits for a busy chat and that a later quiet run
     answered is written with no `needsYou`, no unread mark and a "done"
     notice (`settled`, `:143`; `asks`, `:299`; `:306`, `:313-314`). At
     start, the flush finds these again from the quiet runs (`:331-334`).
   - When the person connects an app, each routine question of the last 7
     days that names it loses `needsYou`, once every app that it names is
     connected (`settleRoutineAppAsks`,
     `server/host/connect-card-settle.ts:52-82`). The question text is
     matched to the app label and slug as whole words (`:55-56`).
   - `person-waits` now also refreshes a watched thread when a routine
     report line is patched, not only when it is written
     (`server/host/person-waits.ts:134`). So the removal of `needsYou`
     ends the wait.
   - The old cite `server/automation-reports.ts:276` (the write of
     `needsYou: true`) is now `:306`.
   - Problem of section 5: "A turn or a wait that does not end". This is
     the third fix of the routine question (after `19fe17442e` and
     `3e1006ec6d`, v0.1.193).
4. **A routine run keeps several open asks** (`ee16de6edc`). The run
   record had one `asked` entry, set only when none was open
   (`run.asked ??= askOf(…)`). An answer to that ask ended the wait, so a
   second open question counted as work time toward the run limit
   (inferred from the old code). Now:
   - `RoutineRunAsk` has the first ask and a list `pending` of the others.
     Their shared wait counts once (`server/routine-waits.ts:17-21`).
   - `openAsk` adds a new request to `pending`, and ignores a repeat of a
     known `requestId` (`:39-49`).
   - `settleAsk` removes the answered request, and keeps the start of the
     shared wait when the oldest request is answered first (`:57-77`). A
     permission ask that timed out still stops the run with "Stopped:
     nobody answered the approval …" (`:66`).
   - The run stays in its wait while another ask is open
     (`server/routines.ts:1277-1279`).
   - Tests `server/routine-concurrent-asks.test.ts:84-139`. One test says
     that a restart of the manager clears the shared wait (`:139`).
   - Problem of section 5: "A turn or a wait that does not end" (the
     wait of the person counted as work).
5. **The widget prompt still says "one thing at a time".**
   `442707e6ad` changed the line `server/system-prompt.ts:324`, but only
   its end: "options to choose from: call show_widget unasked". The ask
   rule ("ask only what you cannot find or sensibly default, one thing at
   a time") did not change. The fact of P1406 still holds.

**No change in the range.** These cited files have no diff in
`68e42e6e61..741b0e8684`: `server/host/ask-cards.ts`,
`server/host/question-routing.ts`, `server/runtime-coordinator.ts`,
`server/runtime/runtime.ts`, `server/runtime/envelope.ts`,
`server/person-replies.ts`, `server/card-dismissal.ts`,
`server/request-card.ts`, `server/today.ts`, `server/reply-habits.ts`,
`server/host/archived-waits.ts`, `server/routes/internal-threads.ts`,
`server/chat-notices.ts`, `server/drivers/acp/grok.ts`,
`server/drivers/acp/capabilities.ts`, `server/drivers/pi-mcp-extension.ts`,
`server/drivers/claude-sdk.ts`, `server/drivers/claude-elicitation.ts`,
`server/drivers/mcp-elicitation-form.ts` and
`packages/phone-protocol/src/ask-question.ts`. In
`server/drivers/acp/core.ts` the `interaction_` test (`:580`) and the
15-minute timer (`:662`) did not move. Full access in the Claude driver
is still `bypassPermissions` (`server/drivers/claude.ts:678`).

One fact of v0.1.198 that batch 23 left out: `openPersonWait(path,
skip?)` gained an optional `skip` set (`shared/person-wait.ts:48-55`,
`f8beda2f39`). Only the window passes it. The server's `open` passes
none (`server/host/person-waits.ts:176`), so the server waits did not
change.

**Lines that moved.** Each new line was checked by its text.

| File | At `68e42e6e61` | At `741b0e8684` |
|---|---|---|
| `server/index.ts` | `:4901` (the `person-waits` wiring), `:5546` (the Today caller) | `:4900`, `:5545` |
| `server/index.ts` | `:9373`, `:11998` | no change |
| `server/routines.ts` | `:834-838` (the unfinished runs of a webhook) | `:835-839` |
| `server/contracts.ts` | `:321-322` (`askTool`), `:326`, `:327` (`respondToRequest`) | `:322-323`, `:327`, `:328` |
| `server/drivers/grok-build/driver.ts` | `:63` ("The SDK raises no approval requests") | `:73`, and the security comment `:194` |
| `server/routes/bot-messages.ts` | the late answer of the respond route: 400 "a question answer is required" and 200 `late: true` | `:878`, `:882` (a second copy at `:752`, `:755`) |
| `server/drivers/openai-chat.ts`, `openai-chat-protocol.ts` | `redactAskQuestions` (section "Changes up to `54a74441f`") | the call `openai-chat.ts:801`, the function `openai-chat-protocol.ts:232` |

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads the range `741b0e8684..551b3a887f` (batch 25, 37
backend commits; the tag v0.1.199 is `e096d48b4c`, inside the range),
backend only. Each line number in this section is at `551b3a887f`. No
commit of the range was given to this file. The work was a check of each
citation and of the notes of other groups.

This command lists the commits that change a file that this file or its
plan cites:

```
git log --oneline --no-merges --full-history 741b0e8684..551b3a887f -- <the 96 cited paths>
```

It gives 14 commits. Two of them touch the question card a little (items
1 and 2). The others move lines only (item 3), or change the approval
card, not the question card (item 4).

1. **The "waiting-on-you" mark of a card clears only when a card set
   it** (`8dfc8b0f8d`, first in v0.1.199; the engines worktree owns
   it). Before, `person-waits` set a conversation to "waiting-on-you"
   when a card or a routine question waited on the person, and set it
   back to "idle" whenever no card waited. So the answer of a card could
   clear a mark that a sign-in wait had set. Now:
   - `person-waits` keeps a set `ownedActivity` of the threads where it
     set the mark itself (`server/host/person-waits.ts:58`, `:85-87`).
   - It clears the mark only when a wait ended in that refresh and the
     thread is in that set (`:88-91`, `:101`). A thread that is deleted
     leaves the set (`:154`).
   - At start, `boot` decides the owner of each "waiting-on-you" mark of
     a thread with cards from the stored data, not from memory
     (`:168-183`). A sign-in wait owns it when `heldElsewhere` says so
     (`:179`, the new dependency at `:25-26`). A card that is still open
     owns it (`:180`). Else the mark is stale, and `boot` sets the thread
     to "idle" (`:181`).
   - The wiring is `server/index.ts:4899`.
   - For a person: when a message waits on the sign-in of its AI and a
     card in the same thread is answered, the conversation stays under
     "waiting on you". The card itself settles as before. This is
     inferred from the code. Only the diff and `person-waits.ts` were
     read, not the tests of the commit.
   - Problem of `changelog.md` section 5: "A turn or a wait that does not
     end" (a mark with no wait behind it). The engines worktree has the
     sign-in side, in `recovery-and-pausing.md` and its plan.
2. **The chat engine never runs `ask_user` in parallel** (`37e62952ef`,
   first in v0.1.199). The chat engine now runs some read-only tool
   calls of one reply at the same time. `ask_user` is never one of them
   (`server/drivers/chat-parallel-tools.ts:4`, `:76`). So the chat
   engine still asks one card at a time, before the permission gate. The
   call of `redactAskQuestions` is now `server/drivers/openai-chat.ts:827`.
   The text for a question that nobody answered did not change (`:830`).
3. **Lines that moved, with no change of a question card.** Each new line
   was checked by its text. Only the cites that the section "Changes up
   to `741b0e8684`" pins at `741b0e8684` are in the table.

   | File | At `741b0e8684` | At `551b3a887f` |
   |---|---|---|
   | `server/index.ts` | `:4900` (the `person-waits` wiring), `:5545` and `:11998` (the Today callers), `:9373` (the archived-waits wiring) | `:4899`, `:5544`, `:11997`, `:9372` |
   | `server/index.ts` | `:7553` (the check of a parked answer), `:7711` (`continuingAfterFold`), `:7062` (the direct send), `:7016-7019` (the drain) | `:7552`, `:7710`, `:7061`, `:7015-7018` |
   | `server/routines.ts` | `:835-839` (the unfinished runs of a webhook), `:1277-1279` (the run stays in its wait) | `:831-835`, `:1273-1275` |
   | `server/host/person-waits.ts` | `:134` (a refresh on a patched report line), `:176` (`open`), `:38-49` (`restingRoutineAsk`) | `:142`, `:193`, `:40-51` |
   | `server/routes/internal-threads.ts` | `:204` (other work), `:205` (`releaseParkedIn`), `:206-208` (the 409) | `:209`, `:210`, `:211-213` |
   | `server/drivers/openai-chat.ts` | `:801` (the call of `redactAskQuestions`) | `:827` |
   | `server/drivers/claude-sdk.ts` | `:221-222` at `68e42e6e61` ("installs it in every mode on purpose") | `:224-225` |

   `server/routes/internal-threads.ts` changed for another reason
   (`897e11112c`): a conversation that the server made ahead of a first
   message, and that is still empty, is hidden from the thread tools of
   the bots. The rule of `close_thread` for a parked question did not
   change. `server/routines.ts` changed for the account of a routine
   (`379ab3015c`) and for the partly done run (`9ad7c8677e`).
4. **Changes to other cards, not to the question card.**
   - `9ad7c8677e` (v0.1.199): in the chat engine, a person's "no" on an
     approval card is now a refusal (`askWithSource`,
     `server/drivers/chat-tool-approval.ts:41-67`). The `question` method
     of the same gate did not change (`:78`). The open asks are still the
     map `pending` (`:36`). See
     [`approval-cards.md`](approval-cards.md).
   - `bfefcb28e6` added 6 lines near the top of
     `packages/phone-protocol/src/runtime-events.ts`. The events
     `request.opened` and `request.resolved` did not change. The cites of
     that file in this document are at older commits.
   - `3da8392808` (after v0.1.199) names each new Claude session. It does
     not touch `server/drivers/claude-asks.ts`.
5. **No change in the range.** These cited files have no diff in
   `741b0e8684..551b3a887f`: `server/drivers/claude-asks.ts`,
   `server/host/ask-cards.ts`, `server/host/question-routing.ts`,
   `server/runtime-coordinator.ts`, `server/runtime/runtime.ts`,
   `server/runtime/envelope.ts`, `server/person-replies.ts`,
   `server/card-dismissal.ts`, `server/request-card.ts`,
   `server/today.ts`, `server/reply-habits.ts`,
   `server/host/archived-waits.ts`, `server/routine-waits.ts`,
   `server/automation-reports.ts`, `server/host/connect-card-settle.ts`,
   `server/steer-queue.ts`, `server/routes/bot-messages.ts`,
   `server/contracts.ts`, `server/drivers/grok-build/driver.ts`,
   `server/drivers/acp/core.ts`, `server/drivers/acp/grok.ts`,
   `server/drivers/openai-chat-protocol.ts`, `server/chat-notices.ts` and
   `packages/phone-protocol/src/ask-question.ts`. In
   `server/drivers/claude.ts`, Full access is still
   `bypassPermissions` (`:678`), and the comment "Full access skips
   approvals, not questions" is still `:814-815`.
   `server/system-prompt.ts:324` still says "one thing at a time".

### Notes from other groups and worktrees

- Batch 24 notes: the team lead of batch 24 applied or refused each one.
  None is open.
- Batch 25 (engines, `approvals.md:57`): the routine waits and the
  cancelled Claude ask are "already in approval-cards". This file has
  them too (items 2 and 4 of the section "Changes up to `741b0e8684`").
  The line move `server/routines.ts:1276-1285` → `:1272-1281` of that
  note is for `approval-cards.md`. Here the cite `:1277-1279` maps to
  `:1273-1275` (item 3).
- Batch 25 (engines `limits.md`, `turn-lifecycle.md`; store
  `E-shell.md`): the facts of `8dfc8b0f8d` about `person-waits`. Checked
  at `551b3a887f` and applied in item 1, only for the mark of a card.

Problems of `changelog.md` sections 5 and 6 in this range: "A turn or a
wait that does not end" (item 1, a stale mark of a card is cleared at
start). No reversal.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads the range `551b3a887f..3597bf62b6` (batch 26), backend
only. The range has the tag v0.1.200 (`a475ee0999`) and ends at the tag
v0.1.201 (`3597bf62b6`, 2026-12-10). Each line number in this section is
at `3597bf62b6`. `git tag --contains <commit> | sort -V | head -1` gave
the first release of each commit.

This file owns one part of one commit: the card part of `33b48293fd`
(the skills worktree has the install model). The rest of the work was a
check of each cited line and of the notes of other groups. This command
lists the commits that change a file that this file or its plan cites:

```
git log --no-merges --full-history 551b3a887f..3597bf62b6 -- <the cited paths>
```

It gives 45 commits. Most of them change a part of a cited file that is
not about questions (for example `server/index.ts`,
`packages/phone-protocol/src/wire.ts`, `server/routines.ts` or a UI
file), and move its lines. Items 1 to 5 change a question card or a rule
next to it. Item 6 is the table of the moved lines.

1. **A batch of skill installs is a new review card, not a question**
   (`33b48293fd`, first in v0.1.200). A bot can now ask for several skill
   installs with one card. The card is an approval card with
   `tool: "stage_skill"` and a `skillBatch` field
   (`server/host/skill-batch-host.ts:120`;
   `packages/phone-protocol/src/skill-request.ts`, `SkillBatchCardData`;
   `packages/phone-protocol/src/wire.ts`, `OptionCardData.skillBatch`).
   The question card does not change. These are the points where the code
   separates the two:
   - `isPersistentQuestionCard` also excludes a card with `skillBatch`
     (`packages/phone-protocol/src/ask-question.ts:48-64`, the test
     `:61`). The batch card has a `tool`, so the predicate already said
     "no". The new check is a second guard. `shouldSettleRequestCard` is
     now `:67-69`, with no change.
   - `cardKind` gives `"review"` for a card with `skillBatch`
     (`packages/phone-protocol/src/live-approval.ts:21-26`, `:22`).
   - `closeOpenApprovals` has a new argument `keepSkillBatches`, default
     `false` (`server/index.ts:4857`). A single skill card is never closed
     here, as before. An open batch card is closed as `unavailable` and
     `dismissed`, unless `keepSkillBatches` is `true` (`:4863`, `:4868`).
     Then `releaseStoppedBatch` releases its pending staged installs
     (`:4868`; `server/host/skill-batch-host.ts:184-206`). A question card
     still loses only its map entry (`:4864-4867`). Only
     `stopCompanyInstances` passes `true`
     (`server/index.ts:11686`, `:11709`). `interruptDirectThread` only
     passes the argument on (`:2234`, `:2249`). The other callers are
     Stop, an interrupt, a routine cancel, a group goal stop, an approval
     downgrade and a provider reload (`:2258`, `:4258`, `:8571`, `:8590`,
     `:8602`, `:8697`, `:11784`, `:11802`). None of them is a plain turn
     end.
   - Stop of handed-on work closes the batch card through `closedByStop`
     and releases its stages (`server/index.ts:2026`;
     `server/host/resumable-cards.ts:16-19`). The test is
     `server/host/skill-batch-host.test.ts:212-228`.
   - `resumableCards` keeps a skill card that the person answered with
     allow or deny as a wait, until the turn hears the answer
     (`resumed`). This is for a batch card, and for a single skill card
     that creates or updates one skill of one bot
     (`server/host/resumable-cards.ts:7-10`, `:29-30`). A question card
     is not in this list.
   - A parked node whose card is a skill card or a batch card continues
     through `skillBatchHost.resumeRequest` (`server/index.ts:1921`;
     `server/host/skill-batch-host.ts:51-78`). `answerCardNode` has a new
     argument `alreadyAnswered`. With it, a node that already took its
     answer counts as delivered, so a retry does not send the answer two
     times (`server/index.ts:1997-2002`).
   - The respond route passes the new fields `skillDecisions` and
     `reviewedSha256ByStage` of the body to the skill path
     (`server/routes/bot-messages.ts`, both copies of the route). A batch
     refuses `behavior: "answer"` with 400 "a skill batch needs allow or
     deny decisions" (`server/host/skill-batch-host.ts:144`).
   - **A wait that does not end, made smaller.** Before, the tick deleted
     a parked node from `parkedNodesToReconcile` before it reconciled it.
     A throw then lost the node until the next start (inferred from the
     old code). Now the tick deletes the node only after a success, and a
     throw keeps it for the next tick (`server/index.ts:9355-9361`). At
     start, `reconcileParkedRoots` catches a throw for each node, keeps
     that node for the tick, and goes on with the others and with
     `startArchivedWaits` (`:9365-9369`). This does not change the rule
     of section 3.9 item 5: no question card is handled there.
   - The redaction of a stored row now also scrubs each item of a batch
     (`server/message-redaction.ts:103`;
     `server/skill-request-card.ts:168-173`). It keeps the `decision` of
     each item, because `scrubbedSkillRequest` copies all the fields first
     (`:147-166`).
   - Problems of `changelog.md` section 5: "The same work done or
     delivered two times, or lost" (the `alreadyAnswered` guard) and "A
     turn or a wait that does not end" (the retry of the tick).
     [`skills.md`](skills.md) has the install model.
2. **Claude's `ask_user` takes up to four questions on one card**
   (`55e166825a`, first in v0.1.200; the engines worktree owns it; applied
   from its note). Before, `ask_user` took one `question`. Section 4.1 and
   item 1 of the section "Changes up to `26a102f16`" have the old schema.
   - The schema has a new field `questions`: at most
     `MAX_ASK_USER_QUESTIONS` (4) rows, each with `question`, `header`,
     `options` (a string or `{label, description}`) and `multiSelect`
     (`server/drivers/claude-asks.ts:139`, `:155-156`). `question` is now
     optional (`:151`).
   - The driver takes the first four rows and parses them with
     `parseAskQuestions` (`:141-143`). A call with no question text gets
     the error text "ask_user needs question, or questions with question
     text in each." (`:163`).
   - With more than one question, the answer to the bot has one line for
     each question: `<question>: <answer>`, or `(no answer)` when the
     person's text has no answer for it (`:166-171`). The answers are
     keyed by the question text
     (`packages/phone-protocol/src/ask-question.ts:280`). Two equal texts
     cannot be told apart (section 3.10).
   - A bot turn where `ask_user` is allowed now leaves out Claude Code's
     own `AskUserQuestion`. The commit message gives the reason: that
     tool is 4.6 KB on each model call. The tool stays when a deny rule
     could cover `ask_user`: in the engine's own `disallowedTools`, or in
     any settings file that the turn could read
     (`server/drivers/claude-unusable-tools.ts:15-17`, `:86-91`; the call
     `server/drivers/claude.ts:715`; `allowsQuestions` `:1791-1793`).
   - **A scope that excludes `ask_user` still leaves `AskUserQuestion`.**
     When the tool scope of the bot excludes `ask_user`, `askUser` is
     false, so `AskUserQuestion` stays in the turn
     (`claude-unusable-tools.ts:86-90`). `claudeCanUseTool` sends each
     `AskUserQuestion` call to a question card with no check of the scope
     (`server/drivers/claude-asks.ts:119`). This was already true at
     v0.1.195, from the code. The engines worktree reported it
     (`batch-26/engines/tools.md:42`). It is read from the code, not run.
3. **A line that carries a browser page is never the answer to a parked
   question** (`72ec5f7865`, first in v0.1.201; not owned here). The
   person can now send a typed message with a page from the browser. The
   check of a parked answer now also needs `!opts?.app?.attachedPage`
   (`server/index.ts:7542`, was `:7552`). The route also skips the typed
   card answer and the Inbox reply for such a line
   (`server/routes/bot-messages.ts:328`, `:332`, `:334`).
   - **The gap of P1737 is wider (inferred).** A line that waits in the
     queue keeps `fromApp` and `pointedRefs`, but not `attachedPage`
     (`server/index.ts:7135`). Its queued prompt starts with the page
     block (`lead`, `:7081`). The drain calls `startTurn` with that
     prompt and with no `app` (`:7005-7008`;
     `server/steer-queue.ts:261`, `:266`). The check at `:7542` reads only
     `opts.app`. So a queued line with a page, or with pointed chips, can
     still become the answer of a parked question. No test covers the
     queued case. P1737 has the fact.
   - `server/steer-queue.ts:248` is now `:253`. It writes `pointed` only
     when the list is not empty (`e6447a8aed`, first in v0.1.200).
4. **A routine question leaves Needs you in one more way**
   (`c8201856b2`, first in v0.1.200; the automations worktree owns it).
   Section 3.3 item 6 and item 3 of the section "Changes up to
   `741b0e8684`" list the ways.
   - "Done" on the Inbox line of a routine question removes `needsYou`
     from the report row. Before, the Inbox refused "Done" on it. It
     applies only to a text row with `needsYou` that is not a copy
     (`server/host/place-inbox.ts:313-318`). The test is
     `server/host/place-inbox.test.ts:277-289`.
   - The report row keeps the question that it asked in
     `automation.question` (`server/automation-reports.ts:310`;
     `packages/phone-protocol/src/routine-run.ts:45`). The wait of
     `person-waits` uses it as its label. An older row with no
     `question` uses its last paragraph
     (`server/host/person-waits.ts:38`, `:51`).
   - A run whose last line is `{"quiet": true}` is now a quiet run, the
     same as "NOTHING NEW" (`server/automation-reports.ts:24`, `:33`;
     `df758d5ba6`, first in v0.1.200). A quiet run ends the older
     questions of its routine (`settleAsks`, `:251-263`).
   - Problem of section 5: "A turn or a wait that does not end". This is
     the fourth fix of the routine question.
5. **The reply habit moved one line down.** `691ffdfe95` and
   `2cdae81346` (first in v0.1.201) add the habit "Keep it short and easy
   to scan" at `server/reply-habits.ts:6`. The ask habit ("Look before
   you ask … Ask only when a missing decision of theirs would materially
   change the result") is now `:8`, with no change of its words. The
   widget prompt still says "ask only what you cannot find or sensibly
   default, one thing at a time" (`server/system-prompt.ts:341`). The
   fact of P1406 still holds. Applied from the engines note
   (`batch-26/engines/context.md:67-68`).
6. **Lines that moved.** Each new line was checked by its text, with a
   map of the `git diff -U0` hunks. Only the cites that the section
   "Changes up to `551b3a887f`" pins at `551b3a887f` are in the table.

   | File | At `551b3a887f` | At `3597bf62b6` |
   |---|---|---|
   | `server/index.ts` | `:4899` (the `person-waits` wiring), `:5544` and `:11997` (the Today callers), `:9372` (the archived-waits wiring) | `:4890`, `:5535`, `:11978`, `:9368` |
   | `server/index.ts` | `:7552` (the check of a parked answer), `:7710` (`continuingAfterFold`), `:7061` (the direct send), `:7015-7018` (the drain) | `:7542` (changed, item 3), `:7699`, `:7051` (it now also passes `apps`), `:7005-7008` |
   | `server/routines.ts` | `:831-835` (the unfinished runs of a webhook), `:1273-1275` (the run stays in its wait) | `:797-801`, `:1270-1272` |
   | `server/host/person-waits.ts` | each cited line from `:40` on (for example `:58`, `:85-91`, `:101`, `:142`, `:154`, `:168-183`, `:193`) | 3 lines down (`:61`, `:88-94`, `:104`, `:145`, `:157`, `:171-186`, `:196`); `:25-26` did not move |
   | `server/automation-reports.ts` | `settleAsks` `:247-259`, calls `:295`, `:435`; `ranBefore` `:130-131`; `:143`, `:299`, `:313-314`, `:331-334` | 4 lines down: `:251-263`, `:299`, `:439`, `:134-135`, `:147`, `:303`, `:317-318`, `:335-338`; `:306` (the write of `needsYou`) is `:310`, changed (item 4) |
   | `server/routes/bot-messages.ts` | the late answer `:878` (400), `:882` (200 `late: true`); the second copy `:752`, `:755` | `:895`, `:899`; `:767`, `:770` |
   | `server/drivers/grok-build/driver.ts` | `:73` ("The SDK raises no approval requests"), `:194` (the security comment) | `:75`, `:206` (`4110a54ce2`) |
   | `server/system-prompt.ts` | `:324` (the widget ask rule) | `:341` |
   | `server/reply-habits.ts` | `:7` (the ask habit) | `:8` |

**No change in the range.** These cited files have no diff in
`551b3a887f..3597bf62b6`: `server/runtime-coordinator.ts` changed
(`fc917b752e`), but no cited line moved or changed (`:44-46`, `:82-95`,
`:180`, `:444-452`, `:658-662`, `:694-700`, `:830-832`). These files have
no diff at all: `server/routes/internal-threads.ts`,
`server/drivers/openai-chat.ts`, `server/drivers/chat-parallel-tools.ts`,
`server/drivers/claude-sdk.ts`, `server/drivers/chat-tool-approval.ts`,
`server/routine-waits.ts`, `server/host/connect-card-settle.ts`,
`server/today.ts`, `server/chat-notices.ts`, `server/webhooks.ts`,
`server/host/ask-cards.ts`, `server/host/question-routing.ts`,
`server/runtime/runtime.ts`, `server/runtime/envelope.ts`,
`server/person-replies.ts`, `server/card-dismissal.ts`,
`server/request-card.ts`, `server/host/archived-waits.ts`,
`server/contracts.ts`, `server/drivers/acp/grok.ts`,
`server/drivers/acp/capabilities.ts`, `server/drivers/pi-mcp-extension.ts`,
`server/drivers/claude-elicitation.ts`,
`server/drivers/mcp-elicitation-form.ts`,
`server/drivers/openai-chat-protocol.ts` and `shared/person-wait.ts`. In
`server/drivers/acp/core.ts` the `interaction_` test (`:580`) and the
15-minute timer (`:662`) did not move. In `server/drivers/claude.ts`, Full
access is still `bypassPermissions` (`:678`), the comment "Full access
skips approvals, not questions" is still `:814-815`, and `canUseTool` is
still `:1014`.

### Notes from other groups and worktrees (batch 26)

- `batch-26/engines/context.md:67-68` (the reply habit `:7` → `:8`, the
  widget prompt `:324` → `:341`): applied in item 5, in the table of item
  6 and as notes at the older cites.
- `batch-26/engines/tools.md:60` and `approvals.md:56` (`ask_user` takes
  up to 4 questions, "(no answer)"): applied in item 2. The note also says
  "card max 6" (`MAX_QUESTIONS`,
  `packages/phone-protocol/src/ask-question.ts:13`): already in section
  4.1.
- `batch-26/engines/tools.md:42` (`AskUserQuestion` with a scope that
  excludes `ask_user`): applied in item 2, as read from the code.
- `batch-25/engines/approvals.md:91` and the batch 24 notes: closed in
  batch 25.

Problems of `changelog.md` sections 5 and 6 in this range: "A turn or a
wait that does not end" (item 1, the tick keeps a node that failed; item
4, a fourth way to end a routine question) and "The same work done or
delivered two times, or lost" (item 1, `alreadyAnswered`; item 3, the
queued gap of P1737). No reversal.

## 2. Files read completely

Paths are relative to the reference clone. The number is the line count.

**Protocol and data**

- `packages/phone-protocol/src/ask-question.ts` (400)
- `shared/ask-question.ts` (1, a re-export)
- `shared/ask-question.test.ts` (475)
- `packages/phone-protocol/src/runtime-events.ts` (213)
- `packages/phone-protocol/src/live-approval.ts` (145), `shared/live-approval.ts` (1)
- `shared/person-wait.ts` (97)
- `server/runtime/questions.ts` (33), `server/runtime/questions.test.ts` (23)
- `server/runtime/types.ts` (402, in two ranges that cover all lines)
- `server/card-dismissal.ts` (18), `server/card-dismissal.test.ts` (39)
- `server/request-card.ts` (34)
- `src/lib/question-card.ts` (5), `src/lib/card-answer.ts` (25)

**Host: routing, parking and waiting**

- `server/host/ask-cards.ts` (335), `server/host/ask-cards.test.ts` (472)
- `server/host/question-routing.ts` (202), `server/host/question-routing.test.ts` (354)
- `server/question-routing.e2e.test.ts` (283)
- `server/waiting-on-person.ts` (86), `server/waiting-on-person.test.ts` (118)
- `server/runtime-coordinator.ts` (773)
- `server/person-replies.ts` (138)
- `server/guarded-requests.ts` (63)

**Drivers**

- `server/drivers/codex-questions.ts` (58)
- `server/drivers/acp/question-requests.ts` (64)
- `server/drivers/chat-tool-approval.ts` (122)
- `server/permission-proxy.ts` (263). Removed in v0.1.195 (`963b643762`). At `26a102f16` the update read `server/drivers/claude-asks.ts` (161) completely instead.
- `server/drivers/acp/capabilities.ts` (23)

**Server wiring and end-to-end tests**

- `server/question-cards.e2e.test.ts` (229)
- `server/parked-cards.e2e.test.ts` (127)
- `server/late-question-source.e2e.test.ts` (81)
- `server/late-question-today.e2e.test.ts` (72)
- `server/room-question-tasks.e2e.test.ts` (155)
- `server/routes/bot-messages.ts` (874)
- `server/thread-events.ts` (274)
- `server/today.ts` (344)
- `server/reactions.ts` (156)

**UI**

- `src/components/QuestionCard.tsx` (301), `QuestionCard.test.ts` (227), `QuestionCard.answer.test.ts` (162)
- `src/components/AskCard.tsx` (363), `AskCard.test.ts` (171)
- `src/components/OptionCard.tsx` (125), `OptionCard.test.ts` (139)
- `src/components/OptionsCardRow.tsx` (51), `OptionsCardRow.test.ts` (39)
- `src/components/bot-buttons.test.ts` (114)
- `src/question-cards-preview.tsx` (145), `question-cards-preview.html` (12)
- Inbox, record only: `src/components/inbox/inbox-answer.ts` (95),
  `inbox-view.ts` (86), `InboxAnswer.tsx` (110), `InboxQuestionAnswer.tsx`
  (127), `src/components/InboxLine.tsx` (88)

**Documents**

- `docs/verification/question-cards.md` (113)
- `docs/runtime-contract.md` (144)
- `docs/superpowers/specs/2026-10-13-chat-widgets-design.md` (284)
- `server/host/team-slack-host.ts` (361)

**Files read in ranges**

| File | Lines | Ranges read |
|---|---|---|
| `server/index.ts` | 15271 | 1040-1135, 1896-2030, 3680-3696, 3830-3880, 4010-4024, 4440-4458, 4715-4900, 5004-5012, 5544-5548, 6295-6320, 6425-6690, 7250-7262, 7575-7605, 9390-9430 |
| `server/runtime/runtime.ts` | 936 | 112-160, 312-332, 558-572, 640-656, 850-895, 925-936 |
| `server/runtime/runtime.test.ts` | — | 1014-1110 |
| `server/runtime-coordinator.test.ts` | 2215 | 1-113, 176-200, 470-859, 1566-2215 |
| `server/store.ts` | 2256 | 600-640, 1056-1075, 1130-1260, 1625-1645 |
| `server/store.test.ts` | 2937 | 749-873, 1660-1700, 1979-2005 |
| `server/index.test.ts` | 15145 | 880-910, 1383-1608, 8158-8287 |
| `server/steer-e2e.test.ts` | 1079 | 112-130, 702-800 |
| `server/drivers/claude.ts` | 2016 | 330-600, 845-875, 1080-1110, 1190-1295, 1330-1360, 1630-1685, 1725-1770, 1940-1980 |
| `server/drivers/codex.ts` | 1585 | 660-680, 690-860, 1000-1020, 1528-1570 |
| `server/drivers/acp/core.ts` | 1559 | 88-100, 315-330, 380-390, 495-720, 820-832, 1350-1390, 1500-1535 |
| `server/drivers/acp/cursor.ts` (removed in v0.1.194) | 565 | 395-475 |
| `server/drivers/acp/grok.ts` (removed in v0.1.194, back in v0.1.196, `9364a21d41`, 667 lines at `68e42e6e61`) | 652 | 276-286, 410-510 (a file path only). At `68e42e6e61`: 415-456, 500-525, 636 |
| `server/drivers/pi.ts` | 990 | 340-405, 470-500, 590-680, 940-972 |
| `server/drivers/pi-mcp-extension.ts` | 761 | 20-40, 515-580, 655-672 |
| `server/drivers/openai-chat.ts` | 1000 | 540-580, 612-636, 715-725, 800-845, 885-900, 950-972 |
| `server/drivers/muse-code.ts` | 783 | 175-200, 310-325, 375-395, 470-510, 644-662, 684-730 |
| `server/contracts.ts` | — | 300-315 |
| Driver tests | — | `claude.test.ts` 335-440, 1034-1225, 4485-4600, `codex.test.ts` 3040-3285, `acp/acp.test.ts` 1665-1945, `acp/cursor.test.ts` 484-640, `pi.test.ts` 931-960, 1135-1260, `openai-chat-tools.test.ts` 544-645, 850-925, `openai-chat.test.ts` 215-270, 485-535, `mistral.test.ts` 150-196, `cerebras.test.ts` 108-146, `testing/fake-acp-cli.ts` 10-24, 1855-1940 |
| `packages/phone-protocol/src/wire.ts` | 1000 | 20-40, 80-92, 355-365, 405-475, 570-800, 940-1000 |
| `src/state/store.tsx` | 3277 | 75-135, 675-700, 760-850, 1060-1095, 1167-1320, 2100-2125, 2195-2235, 2415-2520, 2960-3035, 3040-3110, 3180-3205 |
| `src/components/GroupView.tsx` | 989 | 200-290, 930-945 |
| `DESIGN.md` | 421 | 50-66, 155-170, 200-236 |
| `docs/approval-levels.md` | 461 | 1-40, 100-129, 170-259, 320-461 |
| `docs/team-cloud.md` | 1136 | 48-56, 120-128, 170-191, 700-739, 850-1064 |
| `docs/cloud-pro.md` | 2639 | 940-956, 1238-1250, 1994-2004 |
| `docs/team-slack.md` | 151 | 28-32, 112-151 |
| `docs/cursor.md` | 142 | 100-124 |
| Other | — | `server/message-db.ts` 540-565, `server/routes/today.ts` 1-42, `server/host/resumable-cards.ts` 10-22, `src/components/inbox/use-inbox-actions.ts` 19-45, `announcements/releases.json` 1000-1041, git commits `b82764109` and `7dd032b8d` |

**Checks of the main session.** The main session read these lines again and
found them as the reports said:

- `server/runtime-coordinator.ts:44-46`, `:180` (24 h and 72 h, wired as
  `inputRemindMs` and `inputWaitMs`).
- `server/runtime/runtime.ts:859-878` (`inputExpires` is only for a child,
  the reminder, the close formula) and `:932-935` (`touch` does not write
  `lastActivityAt`). `runtime.test.ts:1014-1041` shows the close at
  `parkedAt + inputWaitMs + 1`.
- `ask-question.ts:9-18`, `:45-65` (the dismiss text, the limits, the two
  predicates).
- `server/index.ts:6433-6436` (a `permission` event with `questions` is a
  question), `:6592-6610` (the settle rule), `:4795-4811` (no "Couldn't
  deliver" line for a question), `:4872-4878` (turn end keeps a question
  open), `:9419-9421` (no start sweep of question cards).
- `server/drivers/claude.ts:448`, `:511`, `:348-352` (15 minutes for a
  permission, no timer for a question, the turn-end reply).
- `server/drivers/acp/core.ts:670-677` (the 15-minute timer that is left).
- `server/person-replies.ts:116-135`, `server/routes/bot-messages.ts:786-797`,
  `server/card-dismissal.ts:5-18`, `server/host/ask-cards.ts:278-289`.
- `server/drivers/pi.ts:626-637`, `:955-969`, `server/drivers/codex-questions.ts:28-42`,
  `server/drivers/codex.ts:714-719`, `:1556-1565` (the wrong outcomes).
- git: `b82764109` "fix(cards): question and peer-approval cards no longer
  expire" is the first commit in tag v0.1.126. `7dd032b8d` "Hand-offs: work
  parked on the person gets a reminder and a limit" is in tag v0.1.153. Its
  message says: "A root's own cards stay unbounded."

## 3. How it works

### 3.1 A bot asks with an ask tool (the live question)

1. The engine calls its ask tool. The driver turns the call into one
   runtime event, `request.opened`, with `requestType: "question"`,
   `tool`, `summary`, `questions[]` and optional flat `choices`
   (`runtime-events.ts:129-171`). Section 3.2 has each engine.
2. The driver registers the ask in an in-memory map before it emits the
   event (for example `codex.ts:840-841`, `pi.ts:620-621`).
3. The server broadcasts the event without `command`, `commandLine` and
   `reads` (`index.ts:6307-6310`). It sets the watchdog to "waiting on a
   human" (`:5009`).
4. A `permission` event that carries `questions[]` is also a question:
   `permission = requestType === "permission" && !questions?.length`
   (`index.ts:6435`).
5. At Full access, in handed-on work, `notAsked` can answer for the person
   with no card (section 3.6, `index.ts:6446-6447`).
6. Else the server appends a row of kind `options` with the title "Your bot
   has a question" (`index.ts:6535-6551`). The card fields come from
   `server/request-card.ts:10-34`:
   - `options` is `choices`, or `[]` for a question (`:19`).
   - `requestType` is `"question"`, and `tool` is not set (`:21-22`).
   - `questionRequest` is `{version: 1, questions, origin?}` when
     `questions` is not empty (`:12`, `:23-25`).
7. The server puts `requestId → messageId` in `askMessageByRequest`, a map
   in memory only (`index.ts:4723`, `:6552`).
8. `askCards.askedAgain` closes older open questions of the same bot in the
   same thread. It skips `needs-input-` cards, live cards, and the cards of
   other members in a room (`ask-cards.ts:265-274`).
9. The server writes a decision row `card-shown` with source `question`
   (`index.ts:6554-6565`). An answer is not a decision row: "a question's
   answer is not a decision" (`:4782-4783`).
10. If the card is not answered yet, three things happen
    (`index.ts:6566-6580`):
    - the activity becomes `waiting-on-you`. In a room turn, since
      v0.1.190 only for that room thread (`server/index.ts:6561` at
      `54a74441f`) (changed in v0.1.190).
    - A chip "Waiting on your answer in @X" goes to the conversation that
      handed the work on.
    - A notification of kind `question` goes out.
11. The window gets the new row through the store's `message` event, which
    `store.onChange` sends as a `message` frame (`index.ts:4445-4457`,
    `store.ts:1149`).

### 3.2 Each engine

All drivers make the same event. The answer comes back as one text block
(section 3.4). Each driver splits it per question with `questionAnswersById`
or `questionAnswersByQuestion` (`ask-question.ts:275-400`) and builds the
reply shape of its engine.

| Engine | Native mechanism | Timer on a question | Turn end with the question open | Answer to the engine | `askTool` flag |
|---|---|---|---|---|---|
| Claude CLI | MCP tool `mcp__ogb__ask_user` (`permission-proxy.ts:167-187`) | none (`claude.ts:511`) | answers "<product>: the turn is ending — wrap up." as `answer`/`system` (`claude.ts:348-352`, `:564-569`) | MCP tool text (`permission-proxy.ts:227-240`) | `{kind:"mcp", server:"ogb", name:"ask_user"}` (`claude.ts:1959`) |
| Claude CLI since v0.1.195 | `ask_user` of the in-process SDK MCP server `ogb` (`claude-asks.ts:140-161` at `26a102f16`) | none (`claude-asks.ts:62`) | the same text as `answer`/`system`, at `pause` (`claude-asks.ts:31-35`, `:85-87`) | MCP tool text (`:153-158`) | the same (`claude.ts:1721` at `26a102f16`) (changed in v0.1.195) |
| Claude CLI | `AskUserQuestion` through `--permission-prompt-tool mcp__ogb__approve` (`permission-proxy.ts:209-211`) | none | the same, and `answers:{}` because the source is not `user` (`:146-150`) | `allow` with `updatedInput.answers` (`:130-151`) | the same |
| Claude CLI since v0.1.195 | `AskUserQuestion` through the SDK's `canUseTool`, in every mode (`claude-asks.ts:117-120`, `claude.ts:1014` at `26a102f16`) | none | the same, and `answers:{}` unless the person answered (`claude-asks.ts:111-113`) | `allow` with `updatedInput.answers` (`:101-114`) | the same (changed in v0.1.195) |
| Codex | `item/tool/requestUserInput` (`codex.ts:734`, `:753-766`) | none (`codex.ts:838`) | deny/system, reply `{answers:{}}` (`codex.ts:671`, `codex-questions.ts:53`) | `{answers:{<id>:{answers:[text]}}}` (`codex-questions.ts:50-58`) | **none** (`codex.ts:1531-1547`) |
| Codex | `request_user_input_async` in an agent message (`codex.ts:1014`) | none | deny/system (`codex-questions.ts:31-33`) | `turn/steer` into the running turn (`:35`) | none |
| Cursor (ACP), removed in v0.1.194 (`08555d2757`) | `cursor/ask_question` (`cursor.ts:399-443`) | none | `cancelled` (`core.ts:508`) | option ids, or `skipped` with the person's own words (`cursor.ts:402-443`) | `"AskQuestion"` (`capabilities.ts:19`) |
| `acp/grok.ts` (ACP), removed in v0.1.194 (`08555d2757`), back in v0.1.196 (`9364a21d41`) | `_x.ai/ask_user_question` and `x.ai/ask_user_question` (`grok.ts:507-510` at `68e42e6e61`) | none | `cancelled` (`grok.ts:425`) | labels keyed by question text, plus "Other" with the person's words in `annotations` (`grok.ts:438-452`) | `"ask_user_question"` (`grok.ts:512`) |
| Any ACP agent | `session/request_permission` with a `toolCallId` that starts with `interaction_` (`core.ts:594`; `:579` at `26a102f16`) | **15 minutes** (`core.ts:673-676`; `:661` at `26a102f16`) | `cancelled` (`core.ts:508`, `:637-638`) | one `selected` option id. Free text sends `cancelled` and stops the turn (`core.ts:649-662`) | none of its own |
| Pi | `extension_ui_request` `select` or `input` (`pi.ts:603-660`) | none (the timer is for `confirm` only, `pi.ts:639-648`) | `pending.clear()`, no `request.resolved` (`pi.ts:483-485`) | `extension_ui_response` with the original option (`pi.ts:621-638`) | `{kind:"native", name:"ask_user"}` (`pi.ts:951`) |
| Chat API | function tool `ask_user` (`openai-chat.ts:811-831`) | none (`chat-tool-approval.ts:75-96`) | deny/system (`openai-chat.ts:893`, `chat-tool-approval.ts:117-120`) | tool result `{ok:true, text}` (`openai-chat.ts:829`) | set when tools are on (`openai-chat.ts:957`) |
| Muse Code | `userInput/requested` notification (`muse-code.ts:497-504`) | none | deny/system (`muse-code.ts:383-386`) | `userInput/answer` (`muse-code.ts:708-720`) | **none** (`muse-code.ts:646-661`) |

Since v0.1.193 an MCP elicitation form of the Claude driver or of Codex
also opens a question card, with `declinable: true`
(`server/drivers/claude-elicitation.ts:88`,
`server/drivers/mcp-elicitation-form.ts:207` at `eb9059671`). This file
did not read those drivers. See item 5 of the section "Changes up to
`eb9059671`" (changed in v0.1.193).

Details that matter for the port:

- **Claude.** `ask_user` shows only when the tool scope of the bot allows
  `mcp:ogb/ask_user` (`permission-proxy.ts:13`, `:203`). A call that the
  scope excludes gets "<product>: this question tool is excluded by the
  bot's tool selection." (`:208`). The broker refuses an ask after the turn,
  with no card (`claude.ts:475-488`). It denies a duplicate id and keeps the
  first ask (`:489-497`). `broker.answer` accepts only `answer` for a
  question (`:574`). If the broker socket closes, each waiting question gets
  a note that tells the bot to ask in its reply instead
  (`permission-proxy.ts:31-37`, `:74-82`). Since v0.1.195 there is no
  broker and no socket. The asks live in the driver process. A duplicate
  id gets a new random id and both asks stay. `answer` still accepts only
  `answer` for a question. With no ask set, `ask_user` tells the bot to ask
  in its reply (`claude-asks.ts:52`, `:77`, `:149-150` at `26a102f16`)
  (changed in v0.1.195). (Changed in v0.1.200.) `ask_user` takes up to
  four questions on one card, and a turn where `ask_user` is allowed
  leaves out `AskUserQuestion`. A scope that excludes `ask_user` still
  leaves `AskUserQuestion`, and its card has no scope check. See item 2
  of the section "Changes up to `3597bf62b6`".
- **Claude at Full.** The driver does not pass `--permission-prompt-tool`,
  but the `ogb` server stays, so `ask_user` still works (`claude.ts:1091`,
  `:1094-1098`). Since v0.1.195 `canUseTool` is installed in every mode,
  so `AskUserQuestion` also reaches the person at Full. "Full access skips
  approvals, not questions" (`claude.ts:814-815`, `:1014` at `26a102f16`)
  (changed in v0.1.195).
- **Pi** asks each question as a separate card, one after the other
  (`pi-mcp-extension.ts:553-566`). Its own schema has no `multiSelect`
  (`:533-547`). At `54a74441f` the loop is at `:581-592` and the schema at
  `:555-569` (changed in v0.1.190: the lines moved).
- **Chat** handles `ask_user` before the permission gate. The comment says
  "Full would auto-run an unanswered ask, Ask would show Allow/Deny"
  (`openai-chat.ts:813`). A null answer becomes the tool text "The person
  did not answer this question. Do not guess an answer; ask again later or
  proceed without it." (`:826-827`).
- **ACP vendor requests** with more than 6 questions, or with two equal
  question texts, get JSON-RPC `-32602` (`question-requests.ts:33-37`). A
  vendor request between turns gets `cancelled` and no card
  (`core.ts:525-533`).
- **The driver contract.** `askTool` is "The tool the model asks the person
  with" (`contracts.ts:308-309`). `respondToRequest` "Never throws for a
  vanished ask: `unavailable` means nobody could take the answer"
  (`contracts.ts:313`).

### 3.3 A bot asks with NEEDS INPUT (the parked question)

1. A bot that does handed-on work ends its reply with `NEEDS INPUT: …`.
   `needsInputQuestion` reads it from the last non-empty line, or from the
   line before a last `Default:` line (`runtime-coordinator.ts:82-95`). The
   prefix is case-insensitive (`:36`). "none", "n/a" and similar words ask
   nothing (`:38-39`).
2. The run adapter returns `{kind: "needs_input", question, decide?}`
   (`runtime-coordinator.ts:694-700`). The runtime sets the status
   `needs_input`, stores the question, sets `lastActivityAt` and deletes
   `remindedAt` (`runtime.ts:564`). Then it calls `host.park`
   (`runtime-coordinator.ts:639`).
3. `askCards.park` makes the card (`ask-cards.ts:164-183`, `:191-228`):
   - `requestId` is `needs-input-<node id>-<executions>` (`:24`, `:165`).
     A new execution gets a new card.
   - The title is "Your bot has a question" and the subtitle is the
     question. `withDefault` splits the `Default:` part off, and the default
     becomes the one option (`:165-170`, `runtime/questions.ts:29-33`).
   - If the reply was only the question line, that row becomes the card.
     Else the text before the line stays, and a new card row follows
     (`:176-181`).
   - If the requester decides (section 3.6), the card is posted already
     marked as answered by that bot, with no chip and no notification
     (`:195-200`).
   - Else a chip "<bot> needs your input: <question>" goes to the
     requester, but not to an Inbox that holds a copy. A notification of
     kind `question` goes out (`:211-227`).
4. A bot's own NEEDS INPUT in its own chat (a root) also makes a card, at
   turn end, through `ownQuestion` (`ask-cards.ts:327-332`,
   `index.ts:6677`). The id is `needs-input-<botId>-<turnId>-1`. A root
   does not park on it. The next typed line starts a new root
   (`runtime-coordinator.test.ts:1818-1827`).
5. An approval that nobody answered in handed-on work also parks the work
   as a question, with "Default: Try again" (`waiting-on-person.ts:70-76`,
   `runtime-coordinator.ts:695`).
6. A routine's report that ends on NEEDS INPUT is a different path. It
   makes no card and parks no work. Since v0.1.193 the text row waits on
   the person under Needs you, until the person writes in that thread or a
   later report of the same routine asks nothing
   (`server/host/person-waits.ts:31-49` at `eb9059671`). Items 1 and 2 of
   the section "Changes up to `eb9059671`" (changed in v0.1.193).
   (Changed after v0.1.198.) A later quiet run of the same routine, or
   the connection of the apps that the question names, also ends it. See
   item 3 of the section "Changes up to `741b0e8684`". (Changed in
   v0.1.200.) "Done" on its Inbox line also ends it. See item 4 of
   the section "Changes up to `3597bf62b6`".

### 3.4 The person answers in the window

1. The card dispatches `decideRequest`. The store sends
   `POST /api/threads/:threadId/respond` with
   `{requestId, behavior: "answer", message}` (`QuestionCard.tsx:134`,
   `store.tsx:2422-2458`). Nothing changes in the client state until the
   server sends a patch (`store.tsx:1085-1086`).
2. The message text (`ask-question.ts:234-250`):
   - Empty picks are dropped, and a question with no pick is left out.
   - Picks of a multi-select question are joined with ", ".
   - If nothing is answered, the text is "", and nothing is sent.
   - If any question or answer has a line break, the text is
     "The user answered your questions.\n\nAnswers (JSON):\n" and a JSON
     list.
   - Else it is "The user answered your questions." and a `Q:`/`A:` block
     for each question.
   - For the plain `ask_user` shape (one flat question), the message is the
     label itself (`QuestionCard.tsx:129`).
3. The route (`routes/bot-messages.ts:674-800`):
   1. It refuses a bad `behavior` with 400 (`:677-679`).
   2. `answeredIn` sends an answer on an Inbox copy to the thread that asked
      (`:681`).
   3. `cardAnswerRefusal` returns 403 for a caller that may not answer
      (`:682-683`, `index.ts:1047-1061`).
   4. It runs inside `answeringCardAs`, which stamps `answeredBy` one time
      (`:688`, `index.ts:1112-1128`).
   5. The X rule `dismissQuestionCard` comes next (section 3.7).
   6. In a room, the owner of a question is its first asker, "never a later
      speaker" (`:773-779`). If that bot is gone: 409 (`:780-782`).
   7. Nothing waits: 404 "nothing is waiting on an answer in this
      conversation" (`:783`).
   8. `answerRequest` (`index.ts:4737-4813`) finds the card through the map,
      or by `requestId` (`:4749-4752`), and calls
      `adapter.respondToRequest`. A throw counts as `unavailable`
      (`:4758-4765`). On `answered`, it writes `answeredText` (`:4776-4780`).
   9. On `unavailable` for a persistent question, it does not close the
      card and writes no "Couldn't deliver" line (`:4795-4811`). The route
      then takes the late-answer path (section 3.5).
4. The driver sends the answer to the engine, deletes the ask from its map
   and emits `request.resolved` with `source: "user"`.
5. The server handles `request.resolved` (`index.ts:6583-6612`): it settles
   the chips, sets the activity back to `working`, and patches the card
   only if it is not answered and `shouldSettleRequestCard` holds. For a
   question that means `source === "user"`. The patch sets
   `answered: behavior` and `dismissed: false`. Then it deletes the map
   entry (`:6609`).
6. The store writes the patch to SQLite before it changes memory
   (`store.ts:1236-1250`). The comment says: "Persist before memory: a
   failed write must not mark a card answered that a restart shows
   pending". It emits `message.patch`.
7. The window replaces the whole row and draws the settled line
   (`store.tsx:3074-3076`, `:1273-1300`).

**Other ways to answer:**

- **A typed line.** `askCards.typed` takes a typed line as the answer in
  two cases only: in handed-on work for a card that a live turn waits on,
  or for a named target (`ask-cards.ts:304-323`). In the bot's own
  chat the line is steered or queued as usual (`ask-cards.test.ts:349-355`).
  It dedupes on `sendId` (`:316-317`). Codex: a typed message while its
  question is open is steered into the turn, not taken as the answer
  (`steer-e2e.test.ts:717-721`). (Changed after v0.1.198.) A line that
  carries pointed chips (page picks or file comments) is never taken as
  the answer of a parked question, but only on the direct send. See item
  1 of the section "Changes up to `741b0e8684`". (Changed in v0.1.201.)
  A line that carries a browser page is not an answer either, also only
  on the direct send. See item 3 of the section "Changes up to `3597bf62b6`".
- **A reaction.** 👍 or 👎 on a live card maps to the matching option, or
  "Yes"/"No". Not in rooms (`reactions.ts:34-48`, `:97-102`).
- **A parked answer.** For a `needs-input-` card, `answerParked` finds the
  node and requires the status `waiting` (the view of `needs_input`), a
  question, no cards, and `answerNode` true (`ask-cards.ts:293-300`). The
  next turn of that bot gets `The person answered: "<text>".` in its
  envelope (`runtime-coordinator.test.ts:812`).

### 3.5 The late answer

1. The live ask is gone (turn end, restart, a second answer). The adapter
   returns `unavailable`.
2. The route checks: 404 when the card is missing, 400 "a question answer
   is required" for an empty text, 409 when the asker is gone
   (`bot-messages.ts:786-790`).
3. The server tries `askCards.answerParked` first. If no parked node takes
   it, `personReplies.deliver` sends it (`index.ts:7258-7259`).
4. `deliverLateQuestionAnswer` (`person-replies.ts:116-135`):
   - The `sendId` is fixed for each card:
     `late-question-<sha256(threadId:requestId)[0..32]>` (`:123`).
   - It refuses inside the send slot when the card is gone, answered by the
     person, or dismissed, with "this question has already been answered"
     (`:124-127`, `:85-86`).
   - A bot's answer can be replaced by the person (`decidedByBot`, `:46`).
   - It then patches `answered: "answer"`, `answeredText`, and
     `dismissed: false`, and removes `answeredBy` (`:129-133`).
   - Other conflicts are 409: a different recorded or queued answer, an
     asker that left, a conversation that is gone (`:61-80`).
5. The reply is 200 `{ok: true, outcome: "answered", late: true}`, with
   `queued: true` when the bot is busy (`bot-messages.ts:793`).
6. The person's line is a new user message with `replyToId` set to the card
   (`index.test.ts:1577-1582`). In a room it starts with "@Bot: "
   (`index.test.ts:8229-8234`). It starts a new turn or waits in the queue.

### 3.6 Who else can answer

1. **At Full access, nobody is asked (`notAsked`).** This applies to an
   ask-tool question in a running child with these conditions: it has a
   requester, an outside event did not start it, and it is not private.
   The server then answers "Not asked: at this level nobody is
   interrupted. Take the sensible default yourself …"
   (`question-routing.ts:63-69`). No card is made (`index.ts:6446-6447`).
2. **At Full access, the requester decides (NEEDS INPUT).** `decide` is set
   when `requesterDecides` holds and the question is not person-only
   (`runtime-coordinator.ts:698-700`, `runtime/questions.ts:7-8`). If nobody
   answers, the child gets `Nobody was asked, at this level: go on with your
   default, …` (`runtime-coordinator.test.ts:2044-2061`). Such a question
   gets no reminder (`runtime.ts:868`).
3. **Person-only questions.** `personOnly` matches sign-in, 2FA, payment,
   secrets and the person's own account, mailbox or login, in English and
   German (`runtime/questions.ts:13-26`). No bot can answer them.
4. **Relay by a teammate.** A bot answers a question that its handed-on work
   waits on, with `coordinate_bots` and `answers`
   (`question-routing.ts:102-139`). A security check runs first (`:120-121`).
   A live card gets "@<sender> answered: <msg>". A stale id gets a receipt
   that says nothing waits under that id (`:111-112`).
5. **The Chief answers for the person** (`question-routing.ts:180-199`).
   Only for a live card that can be answered in words, not person-only, in
   a thread the Chief did not open. The text is "@<chief> answered for the
   person: <msg>".

`docs/approval-levels.md:362-364` says that no level answers a question.
Items 1 and 2 disagree with that. The earlier research found the same
conflict (P120).

### 3.7 How a question card closes

A question card has no timer in the server or the window. These are all the
ways it closes:

| Cause | Result on the card | Source |
|---|---|---|
| The person answers | `answered: "answer"`, `answeredText` | `index.ts:6598-6606` |
| A late answer | the same, `answeredBy` removed | `person-replies.ts:129-133` |
| A bot answers (relay, Chief, decide) | `answeredBy: {kind: "bot"}` | `question-routing.ts:125`, `:132`, `:193`, `ask-cards.ts:247-252` |
| The person presses X **after** an answer | `dismissed: true` | `card-dismissal.ts:13-16` |
| The same bot asks again | `answered: "unavailable"`, `dismissed: true` | `ask-cards.ts:265-274` |
| Handed-on work stops | `unavailable`, `dismissed`, `stopped: true` | `ask-cards.ts:287` |
| Handed-on work ends another way | `unavailable`, `dismissed` | `ask-cards.ts:287` |
| Handed-on work expires (72 h) | `expired: true` only | `ask-cards.ts:286`, `index.ts:3877` |
| Only on the ACP `interaction_` path: 15 minutes | the engine gets `cancelled`, the turn stops. The card stays open for a late answer | `core.ts:673-676`, `index.ts:6598` (`core.ts:661` at `26a102f16`) |
| Since v0.1.194: the thread of a parked question is archived or closed | the node is cancelled as `stopped` with the reason "The thread it waited in was archived or closed". `close_thread` does this only when no other work runs in the thread (changed in v0.1.194) | `archived-waits.ts:5`, `:15-41`; `runtime-coordinator.ts:444-452`; `routes/internal-threads.ts:200-201` at `26a102f16` |

Notes:

- `closed` skips a card that a live turn still waits on
  (`ask-cards.ts:284`). It does nothing for a root (`:279`).
- The X refuses a question that has no answer: 409 "answer this question
  before dismissing it" (`card-dismissal.ts:13-14`). So the person cannot
  close an open question from the chat card.
- The end of a turn does not close the card. `closeOpenApprovals` only
  deletes the map entry of a persistent question (`index.ts:4874-4876`).
  The card stays answerable (`index.test.ts:1494-1510`). (Changed in
  v0.1.200.) This is still true at `3597bf62b6` (`server/index.ts:4864-4867`).
  `closeOpenApprovals` now also closes an open card of a batch of skill
  installs and releases its stages. See item 1 of the section "Changes up to `3597bf62b6`".
- A line typed past an open question removes it from the list of waits.
  It does not change the row (`person-wait.ts:67-81`).

### 3.8 When nobody answers: reminder and close

1. The runtime ticks. For a node in `needs_input` with a parent (handed-on
   work) and a finite `inputWaitMs`, `chaseParked` runs
   (`runtime.ts:859-861`). A root never expires.
2. The host sets `inputRemindMs` to 24 hours and `inputWaitMs` to 72 hours
   (`runtime-coordinator.ts:44-46`, `:180`). The runtime default for both
   is infinite (`runtime/types.ts:366-371`, `:384-385`).
3. **Reminder.** When `now - lastActivityAt > 24 h`, and there is no
   reminder yet and no `decide`, the runtime sets `remindedAt`, writes a
   `reminded` event and calls `remind` (`runtime.ts:868-874`).
   `askCards.remind` sends one notification of kind `question` with the
   days that are left, and marks the thread unread. It adds no row
   (`ask-cards.ts:232-243`).
4. **Close.** The node closes when
   `now > max(lastActivityAt + 72 h, remindedAt + 48 h)` (`runtime.ts:876`).
   The reminder does not move `lastActivityAt` (`touch` only reports the
   rows, `runtime.ts:932-935`). So a reminder that comes late, for example
   after the computer slept, gives the person 48 more hours
   (`runtime.test.ts:1043-1060`).
5. The close is `cancelTree(n, "the person did not answer", "failed",
   "expired")` (`runtime.ts:877`). The host reports it, and `askCards.closed`
   marks the card `expired: true` (`index.ts:3877`). The window shows
   "Expired before anyone answered".
6. The clock is the wall clock, so a restart does not reset it
   (`runtime.ts:863-864`, `runtime/types.ts:366-367`). A new question in the
   same node resets the clock and the reminder (`runtime.ts:564`,
   `runtime.test.ts:1063-1080`).
7. Today lists an open question for 7 days only (`shared/today.ts:66`,
   `message-db.ts:540-550`). After that it drops from Today, but it stays
   open. At `eb9059671` the rows come from `attentionRows`
   (`server/message-db.ts:535-546`, `server/today.ts:261`). Since v0.1.193
   the item of a question also says when its automation refuses new
   webhook events (`server/today.ts:347-357`). A card past the 7 days no
   longer marks its bot as waiting (`server/host/person-waits.ts:150-154`,
   `:171`) (changed in v0.1.193).

### 3.9 At a restart

1. The card row is in `messages.db` and loads lazily
   (`store.ts:1056-1058`, `:1134-1152`). Assignments are in `runtime.db`
   (`runtime-coordinator.ts:176`).
2. Lost: `askMessageByRequest` (`index.ts:4723`), every driver's map of
   open asks (`claude.ts:449-452`; `claude-asks.ts:47` at `26a102f16`,
   `codex.ts:579`, `acp/core.ts:996`,
   `pi.ts:383`, `chat-tool-approval.ts:36`, `muse-code.ts:501`), the
   waiting-chip maps (`ask-cards.ts:90`, `:115`), `UnansweredApprovals`
   (`waiting-on-person.ts:47`) and `cloudCardAnswersInFlight`
   (`index.ts:1105`).
3. At start, the runtime parks each `needs_input` node again with
   `restored = true`, and does not reset its clock (`runtime.ts:119-123`).
   `park` then posts no second card, chip or notification
   (`ask-cards.ts:166`, `:186-188`, `:210`).
4. A running node that the restart cut is set to run again, or to cut, or
   to fail (`runtime.ts:125-148`).
5. `reconcileParkedRoots` runs on the first tick. It releases a waiting node
   whose cards are no longer live. It handles no question card
   (`index.ts:9403-9404`, `:9419-9421`, `:1912-1954`). (Changed in
   v0.1.200.) A throw for one node no longer stops the others, and the
   tick tries that node again. See item 1 of the section "Changes up to `3597bf62b6`".
6. So no sweep closes a question card at start. After a restart:
   - In a root, the card stays open and takes a late answer
     (`index.test.ts:1383-1607`).
   - In handed-on work, the cut child runs again with a restart note. The
     old card closes when that work ends (`question-routing.e2e.test.ts:260-282`,
     `ask-cards.ts:282-287`).
   - A parked `needs-input-` card stays answerable, also through its Inbox
     copy (`question-routing.e2e.test.ts:233-258`).

### 3.10 Limits and edge cases

- **Parse of the input** (`ask-question.ts:77-127`): the input comes from
  the model, so each field is checked and cut, never cast. An empty
  question is skipped. A duplicate label is dropped. An empty option list
  stays: "the card always offers free text" (`:104`). `multiSelect` stays
  only when it is exactly `true`. `custom: false` stays only with options.
  No question left: `null`, and the call "gets the ordinary card" (`:116`).
- **Protocol ids** (Codex): an id must be a string of 1 to 200 characters.
  A duplicate id fails the whole request (`:325-343`).
- **Two equal question texts** cannot be told apart in a reply
  (`repeatsQuestionText`, `:346-348`). A reply that names them answers
  neither (`:361-368`).
- **Reading an answer back**: malformed JSON gives `{}`. Only questions that
  were asked are filed. A bare reply is filed only when one question was
  asked. `Object.create(null)` stops a `__proto__` key (`:354-400`).
- **Echo**: `capAnswerEcho` cuts at the last whole `Q:` block and adds
  "[answer truncated]" (`:261-267`). Its limit comes from the caps, so a
  card answer is never cut (`:256-258`).
- **Room fence**: while a question card is live in a room, changes to its
  task and to the room return 409 (`index.ts:3682-3693`,
  `room-question-tasks.e2e.test.ts:84-113`).

## 4. The data

### 4.1 The question

`packages/phone-protocol/src/ask-question.ts`:

| Type or constant | Fields or value | Line |
|---|---|---|
| `AskQuestionOption` | `label: string`, `description?: string` | 20-23 |
| `AskQuestion` | `question`, `header?` (a short tab label), `multiSelect?`, `options[]`, `custom?: false` (options only, no free text) | 25-34 |
| `QuestionRequestCardData` | `version: 1`, `questions[]`, `origin?: "tool" \| "output"` (`output` only shows a badge) | 36-42 |
| `ProtocolAskQuestion` | `{id, question}`, for Codex ids. The card never sees the ids | 316-320 |
| `MAX_QUESTIONS` | 6 | 13 |
| `MAX_OPTIONS` | 12 | 14 |
| `MAX_QUESTION_TEXT` | 8,000 characters | 15 |
| `MAX_LABEL` | 120 | 16 |
| `MAX_DESCRIPTION` | 400 | 17 |
| `MAX_CUSTOM_ANSWER` | 2,000 | 18 |
| `AskQuestion.optional?` (changed in v0.1.193) | "The card may be submitted without this answer (an MCP schema's optional field)" | 34-35 at `eb9059671` |
| `QuestionRequestCardData.declinable?: true` (changed in v0.1.193) | the person may decline, and the asker hears the refusal | 44-45 at `eb9059671` |
| `MAX_CHOICES` | 5, for a flat `choices` list | 147 |
| `MAX_QUESTION_ID` | 200 | 314 |
| `QUESTION_DISMISS_MESSAGE` | "The user closed this question without answering. Use your best judgment and continue." | 9 |
| `ANSWER_PREAMBLE` | "The user answered your questions." | 230 |

The comment at `:11-12` says the Claude CLI's own limits are 1-4 questions
and 2-4 options, and these leave room for an engine that allows more.

**Tool schemas.** Three schemas exist for the same purpose:

- Claude MCP `ask_user`: `question` (required), `choices` ("Optional 2-5
  suggested answers"), `multiSelect` (`permission-proxy.ts:167-187`).
  Since v0.1.195 the same three fields are a zod schema of the SDK tool,
  and `choices` also takes `{label, description}` rows
  (`claude-asks.ts:143-146` at `26a102f16`) (changed in v0.1.195).
  (Changed in v0.1.200.) `question` is optional, and a new field
  `questions` takes up to four questions
  (`server/drivers/claude-asks.ts:139`, `:151-156` at `3597bf62b6`). See
  item 2 of the section "Changes up to `3597bf62b6`".
- Chat API `ask_user` (`ASK_USER_TOOL_DEFINITION`, `ask-question.ts:183-226`):
  `questions` 1 to 6, each with `question`, `header`, `multiSelect`,
  `options` (at most 12, `{label, description}`). No `custom`.
- Pi: its own schema with `questions[]` and no `multiSelect`
  (`pi-mcp-extension.ts:533-547`; `:555-569` at `54a74441f`).

### 4.2 The card

The card lives on a transcript row: `WireMessage.kind: "options"` and
`card?: OptionCardData` (`wire.ts:439-460`), "serialized as stored"
(`:438`). Fields for a question (`wire.ts:635-705`):

| Field | Meaning | Line |
|---|---|---|
| `title`, `subtitle`, `options: string[]` | the text and the flat choices | 641-646 |
| `requestType?: "permission" \| "question"` | tells a question from an approval after the live run ends | 647-648 |
| `answered?` | the behaviour: `answer`, `unavailable`, … | 649 |
| `answeredText?`, `answeredBy?: CardAnswerer` | the answer and who gave it | 650-655 |
| `dismissed?` | closed | 649-655 |
| `requestId?` | set while the card is a live ask | 656-657 |
| `tool?` | set on approval cards only | 658-659 |
| `expired?` | "no answer came in time" | 662-664 |
| `stopped?` | "Stop ended the work that asked" | 665-666 |
| `questionRequest?` | the structured questions | 698-699 |
| `fixedOptions?` | "clients offer no free-text reply" | 700-701 |

`CardAnswerer` (`wire.ts:420-433`) is `session`, `loopback`, `worker` or
`bot` (with `name`), each with an optional `via: "call" | "reaction"`.

Example row (`index.test.ts:886-899`):

```json
{"id": "cancel-question-card", "role": "bot", "kind": "options",
 "card": {"title": "Your bot has a question", "subtitle": "Which file should I update?",
          "options": ["README", "Guide"], "requestId": "cancel-question-request",
          "requestType": "question"}}
```

### 4.3 The events

- `request.opened` (`runtime-events.ts:129-171`): `requestType`, `tool`,
  `summary`, `choices?`, `questions?`, `origin?`, and approval fields.
- `request.resolved` (`:172-180`): `behavior: "allow" | "deny" | "answer"`,
  `source: "user" | "auto" | "timeout" | "system" | "unavailable" | "peer"`.
- `server/thread-events.ts:200-218` checks both events before it stores
  them in `<threadId>.ndjson` (`:257`). The inspector reads them back
  (`:246-274`).

### 4.4 The predicates

The reference uses four functions to tell a question from other cards:

| Function | Rule | Line |
|---|---|---|
| `isPersistentQuestionCard` | `requestType === "question"`, or `questionRequest`, or no `requestType`, no `tool` and no routine, skill, profile, model or team-setup request. Since v0.1.200 also no `skillBatch` (`ask-question.ts:61` at `3597bf62b6`, item 1 of the section "Changes up to `3597bf62b6`") | `ask-question.ts:45-60` |
| `shouldSettleRequestCard` | `!persistent \|\| source === "user"` | `ask-question.ts:63-65` |
| `isQuestionCard` (client) | `requestId && !tool && (requestType === "question" \|\| questionRequest)` | `src/lib/question-card.ts:4-5` |
| `liveCardKind` | null when answered, dismissed or expired. "review" for a proposal. `tool` means approval, else question. Since v0.1.200 a `skillBatch` card is "review" (`live-approval.ts:22` at `3597bf62b6`) | `live-approval.ts:14-20` |

They do not agree on an empty card `{}`: the first says "question", the
third says no (`shared/ask-question.test.ts:457-465`). The verifier found no
real card that falls in the gap.

### 4.5 Stored rows

| Store | What | Line |
|---|---|---|
| `messages.db`, table `messages(id, json)` | the card row | `parked-cards.e2e.test.ts:112-117`, `store.ts:1134-1152` |
| `runtime.db`, table `assignments` | `status: "needs_input"`, `question`, `remindedAt`, `decide`, `answer`, `answeredBy`, `cards[]` (ids of open cards) | `runtime/types.ts:54`, `:130-150` |
| `runtime.db`, `assignment_events` | `parked`, `answered`, `reminded` | `runtime/types.ts:185-188` |
| decision log | `card-shown` with source `question` | `index.ts:6554-6565` |
| memory only | `askMessageByRequest`, driver maps, chip maps | section 3.9 |

## 5. The UI

### 5.1 Which component draws a card

`optionsCardRow` picks one component (`OptionsCardRow.tsx:33-42`, rooms in
`GroupView.tsx:251-267`):

- `isQuestionCard` → `QuestionCard`.
- `requestId` and `tool` → `ApprovalCard` (feature `approval-cards`).
- else → `OptionCard` (first-run quizzes, offers).

All three use the shell `AskCard.tsx`. An open question or approval that is
not an Inbox copy gets an `AskingLine` above it (`OptionsCardRow.tsx:44-47`).

### 5.2 Layout and text

- **Shell** (`AskCard.tsx:45-126`): `role="group"`,
  `data-ask-card="pending"`, at most 560 px wide, 18 px radius. `DESIGN.md:162`
  asks for an 18 px radius on transcript cards.
- **Header:** a 16 px avatar and "{name} asks" (`AskCard.tsx:15-28`).
- **Title:** a question of 160 characters or fewer is the title
  (`TITLE_MAX`, `QuestionCard.tsx:41`, `:121`). A longer one shows its
  `header` as the title and the question below, cut to four lines with
  "Show full question". Else "{name} has a question", or "Your bot has a
  question".
- **Badge:** "Agent-composed question" when `origin === "output"` (`:176`).
- **Tabs** for a set of questions: `role="tablist"` with the label
  "Questions" (`:169`, `:177-193`). Each question has one tab, named by
  its header or "Question {n}". A green check shows when it is answered.
  The meta line reads "{answered} of {count} answered".
- **Choices** (`AskCard.tsx:155-199`): full-width buttons, at least 40 px
  high (44 px on touch). A radio group for single select, checkboxes and
  "Choose all that apply" for multi-select.
- **Free text** (`AskCard.tsx:202-243`): "Something else…" when the question
  has options, else the question as label and "Type your answer". Not shown
  when `custom === false` (`QuestionCard.tsx:119`, `:210`). The field takes
  at most 2,000 characters (`:220`).
- **Footer:** "Done" for one multi-select question, "Submit answers" for a
  set, else "Submit answer". It is off until each question has an answer
  (`:172`, `:116`).
- **Colour:** buttons use the asking bot's colour (`:316-319`).
- **Keyboard:** arrows, Home and End move between choices, also for
  right-to-left text (`AskCard.tsx:346-363`). Enter sends, Shift+Enter
  breaks the line, and nothing is sent during an IME composition
  (`:213-217`). No letter keys (`QuestionCard.answer.test.ts:84-89`).

### 5.3 Behaviour of the card

- **One tap.** One single-select question with options sends at once when
  the person taps a choice (`answersInOneTap`, `QuestionCard.tsx:51-53`,
  `:143-147`). No Submit button shows.
- **A set.** A tap on a single-select question moves to the next question
  with no answer (`:149-150`). Enter in the last open free-text field sends
  the whole set (`:153-157`).
- **Busy.** The picked choice shows a spinner, the others are off, and a
  second click does nothing (`:126`, `QuestionCard.answer.test.ts:69-82`).
- **Error.** "Couldn't send your answer. Try again." with `role="alert"`.
  The choices work again (`QuestionCard.tsx:225`, `AskCard.tsx:246-248`).
- **Empty.** A card with no question draws nothing (`QuestionCard.tsx:107`).
- **No timer** and no dismiss button on the chat card.

### 5.4 Settled states

`AskSettledLine` (`AskCard.tsx:259-292`, `QuestionCard.tsx:272-298`):

| State | Text |
|---|---|
| answered, one question | "You chose: X" (a choice) or "You answered: X" (own words) |
| answered, a set | "Answered · Model: … · Style: …", with "Details" / "Hide details" |
| stopped | "Stopped before you answered" |
| expired | "Expired before anyone answered" |
| closed or unavailable | "Closed without an answer" |
| a bot decided | "{name} decides this", "Picked by {name}: X", with "Answer yourself" or "Change" (`:253-258`) |

### 5.5 Reconnect and preview

- On a snapshot request, the store loads the whole chat again from REST
  (`store.tsx:3196-3203`). Drafts and the "sending" state are React state
  and are lost (`QuestionCard.tsx:102-105`).
- `question-cards-preview.html` mounts the real chat and Inbox over a fixed
  store, with `?state=question|approval|open|answered|others` and
  `surface=chat|inbox|panel` (`question-cards-preview.tsx:17-23`, `:119-135`).

### 5.6 The Inbox copy (Team Cloud, record only)

On a Team Cloud, a teammate bot's question to a person also goes to that
person's Inbox chat as a copy with `inbox: {kind: "ask", from, origin}`
(`question-cards.e2e.test.ts:141-171`). An answer on the copy goes to the
thread that asked (`answeredIn`, `bot-messages.ts:681`, `index.ts:3834-3836`).
Stop or an answer on the original also changes the copy.

- Server: `bot-messages.ts:133-146`, `:287-290`, `:602-604`, `:681`,
  `index.ts:1057-1059`, `:2761`, `:3834-3836`, `:4826`, `:4873`,
  `:11957-11958`, `ask-cards.ts:2-4`, `:35-46`, `:94`, `:124`, `:211`,
  `:230-231`, `:296`, `:302-322`, `question-routing.ts:81`, `:130`, `:159`,
  `message-db.ts:545`, `:557`, `today.ts:24-26`, `:286`.
- Client: `src/components/inbox/inbox-answer.ts`, `inbox-view.ts`,
  `InboxAnswer.tsx`, `InboxQuestionAnswer.tsx`, `InboxLine.tsx`. The Inbox
  has its own compact form, with digit keys 1-9 and a "Close without
  answering" X (`InboxQuestionAnswer.tsx:14`, `:55-66`, `:99-103`).
- Documents: `docs/team-cloud.md:180-187`, `:705-713`, `:913-982`, `:1016`
  (`person-inbox.json`), `docs/verification/question-cards.md:5-30`.
- Not read: `server/host/person-inbox.ts`, `server/ask-routing.ts`,
  `packages/phone-protocol/src/inbox.ts`.
- **Slack** gets no card. A run that waits on a card reports
  `waiting: "question"` with a link to the app (`team-slack-host.ts:121-123`,
  `docs/team-slack.md:137-143`).

## 6. The tests

| Test | What it guarantees |
|---|---|
| `shared/ask-question.test.ts` | the parse and its caps (`:44-113`), the answer text (`:180-201`), the read-back by text and id with ambiguous and malformed input (`:285-427`), `isPersistentQuestionCard` (`:457-465`), `shouldSettleRequestCard` is false for a question on timeout, system or unavailable (`:467-474`) |
| `server/card-dismissal.test.ts` | the X closes only an answered question (`:14-30`) |
| `server/runtime/questions.test.ts` | `personOnly` in English and German (`:5-22`). No test for `requesterDecides` or `withDefault` |
| `server/host/ask-cards.test.ts` | one card, one chip and one notification for NEEDS INPUT (`:84-94`). nothing posted twice after a restart (`:122-137`, `:220-228`). the decide flow (`:175-204`). the default as an option (`:206-212`). `askedAgain` (`:230-237`). stop, expired, failed, done (`:259-296`). typed answers and dedupe (`:304-363`). the reminder (`:366-386`) |
| `server/host/question-routing.test.ts` | `notAsked` (`:75-98`), relay cases (`:100-223`), the Chief (`:225-299`) |
| `server/question-routing.e2e.test.ts` | at Full no question reaches the person (`:105-131`). a restart keeps one card and one copy, and an answer after the restart reaches the bot (`:233-258`). a live card whose turn a restart cut closes once the work continues (`:260-282`) |
| `server/runtime/runtime.test.ts` | the 72-hour rule: one reminder, the close, a restart in the middle (`:1014-1041`). a late reminder after downtime (`:1043-1060`). a new question resets the clock, and decide sends no reminder (`:1063-1093`). a root parked on cards never expires (`:1096`) |
| `server/runtime-coordinator.test.ts` | NEEDS INPUT parse (`:176-195`). park, answer once, envelope (`:794-815`). a parked root survives a restart (`:1723-1746`). person-only stays with the person (`:2063-2130`) |
| `server/question-cards.e2e.test.ts` | Team Cloud: card and Inbox copy, one notification, answer on the copy, both settle (`:141-171`). typed words answer (`:173-186`). NEEDS INPUT card (`:188-215`). Stop marks both `stopped` (`:217-228`) |
| `server/index.test.ts` | a question restored after a restart, not closed by a later turn, X refused, late answer 200 `late: true` (`:1383-1607`). a room interrupt keeps the question (`:8181-8242`) |
| `server/late-question-*.e2e.test.ts` | a late answer clears Today and wakes the bot; a deleted asker gives 409 |
| `server/room-question-tasks.e2e.test.ts` | the room fence during a live question, and a late answer after a restart (`:84-139`) |
| `server/store.test.ts` | a question card survives a reload (`:780-818`); a failed patch keeps memory and SQLite pending (`:1676-1691`) |
| driver tests | each engine's shape, refusals and turn end (section 3.2). `codex.test.ts:3258-3280`, `cursor.test.ts:614-628`, `pi.test.ts:1226-1242`: a question is still open after 72 h and the answer still arrives |
| UI tests | `QuestionCard.test.ts`, `QuestionCard.answer.test.ts`, `AskCard.test.ts`, `OptionCard.test.ts`, `OptionsCardRow.test.ts`: the layout, one tap, one answer at a time, the error state, the settled lines |

Gaps in the tests:

- No test shows that a Claude, chat, Muse or ACP `interaction_` question has
  no timer.
- `runtime-coordinator.test.ts:2025-2042` moves the clock past three days
  and the question still waits. This is only because the first tick after
  24 hours sends the reminder, which adds 48 hours. The document
  `docs/verification/question-cards.md:81` says this test "keeps a question
  waiting past … three days", which says more than the test shows.

## 7. Ours compared

We have no request type yet. `bot-protocol` has the identifiers, the message
and the event union of step 2 (`crates/bot-protocol/src/event.rs`,
`ids.rs`, `message.rs`). Plan step 10 builds "the permission request path
and the approval box". Proposal P118 asks if questions go in step 10 or
later.

| Part | Reference files | Our crate and module | Step |
|---|---|---|---|
| The question data and limits | `packages/phone-protocol/src/ask-question.ts` | `bot-protocol`, a new `request` module | 10 |
| `request.opened` / `request.resolved` | `runtime-events.ts:129-180` | `bot-protocol`, `event.rs` (decision D20) | 10 |
| The answer text and its read-back | `ask-question.ts:228-400` | `bot-protocol` (pure, no I/O) | 10 |
| The end of a parked question when its thread ends (since v0.1.194) | `server/host/archived-waits.ts:5-41`, `runtime-coordinator.ts:444-452` at `26a102f16` | `bot-core`, the runtime (a typed cancel in one transaction) | 10, see P1405 |
| In-process asks of one driver (since v0.1.195) | `server/drivers/claude-asks.ts:39-91` at `26a102f16` | `bot-engine`, each driver | 9 and 10, see P1407 |
| The driver answer path | `contracts.ts:308-313`, `claude.ts`, `permission-proxy.ts`, `acp/core.ts`, `acp/question-requests.ts`, `codex-questions.ts`, `chat-tool-approval.ts` | `bot-engine`, the `Driver` trait (decision D22) and each driver | 10 |
| The card row, its settle rule, the late answer | `index.ts:6433-6612`, `:4737-4813`, `person-replies.ts`, `card-dismissal.ts` | `bot-core`, the store and the turn runtime | 10 |
| The card in the window | `QuestionCard.tsx`, `AskCard.tsx`, `src/lib/card-answer.ts` | `bot-desktop`, `crates/bot-desktop/ui` (TypeScript) | 10 |
| NEEDS INPUT, parking, 24 h / 72 h | `runtime-coordinator.ts`, `runtime/runtime.ts:859-878`, `ask-cards.ts` | `bot-core`, the assignment runtime | 13 |
| Relay, the Chief, `notAsked`, decide | `question-routing.ts`, `runtime/questions.ts` | `bot-core` | 14 |
| The Inbox copy, Today, Slack | `inbox/*`, `today.ts`, `team-slack-host.ts` | not planned | — |

Where the reference breaks our rules in `AGENTS.md`:

- "Every state change in the runtime writes the row and its event in one
  transaction before anything acts on it." The reference broadcasts
  `request.opened` before it stores the card (`index.ts:6307-6310` before
  `:6535`). The link from request to card is a map in memory
  (`index.ts:4723`). P116 already proposes the fix for the first point.
- "Engine behaviour is gated by capability flags on the driver." Codex and
  Muse open question cards with no `askTool` flag (`codex.ts:1531-1547`,
  `muse-code.ts:646-661`).
- "The runtime returns typed refusals." The respond route answers HTTP 200
  with `outcome: "unavailable"` for an approval that cannot reach the
  engine (`index.test.ts:8160-8165`). A question goes to the late path. P45
  covers this.

## 8. Where we can be better

1. **A question kind that the compiler checks.** The reference tells a
   question from an approval with four functions that disagree on the edge
   (section 4.4), plus a string `requestType`. A Rust enum
   `Request::Question { questions } | Request::Permission { tool, … }`
   gives each place one answer.
   - Why: a wrong state that the compiler refuses.
2. **A question answer has no `allow` and no `deny`.** In the reference,
   Codex sync does not check the behaviour, and `allow` on a question sends
   empty answers and settles the card as "allow" (`codex.ts:1558-1564`).
   Claude refuses it at `claude.ts:574` (since v0.1.195 at
   `claude-asks.ts:77` at `26a102f16`). One type
   `QuestionAnswer::Answered(text) | Closed` removes the case for all
   drivers.
   - Why: a wrong state that the compiler refuses.
3. **The driver reports what the engine got.** Pi sends `cancelled` to the
   engine when two labels collide, but reports `answered` and
   `source: "user"` (`pi.ts:633-635` against `:961-968`). Codex async
   reports `answered` when the steer timed out (`codex.ts:718`,
   `codex-questions.ts:35-40`). The card then says "answered" and the bot
   got nothing.
   - Why: a known problem of the reference that we do not copy. Problem
     "the same work done or delivered two times, or lost".
4. **No timer on any question.** The ACP `interaction_` question kept its
   15-minute timer after v0.1.126 (`core.ts:673-676`). It sends the
   permission timeout text and stops the turn.
   - Why: a known problem of the reference, and it is the path our step 9
     ACP driver uses.
5. **The link from request to card is stored.** Keep the `request_id` on
   the stored card row and find the card by it, not by a map in memory.
   The reference already falls back to a search by `requestId`
   (`index.ts:4749-4752`), so the map adds a second source of truth.
   - Why: less code, and no state lost at a restart.
6. **One explicit state for the card.** The reference uses five flags
   (`answered`, `dismissed`, `expired`, `stopped`, `answeredBy`) that make
   states such as `dismissed` with no `answered`. The window draws that one
   as a live card (`QuestionCard.tsx:109`). An enum `Open | Answered |
   Closed | Stopped | Expired | DecidedBy` has no such state.
   - Why: a wrong state that the compiler refuses.
7. **A late answer to an expired card is refused.** `deliverLateQuestionAnswer`
   checks `answered` and `dismissed`, but not `expired`
   (`person-replies.ts:126`). A closed card refuses with the wrong text,
   "already been answered".
   - Why: a known problem. Plausible, from the code, not run.
8. **A limit for a root question, or a clear choice to have none.** The
   reference closes handed-on work after 72 hours but keeps a root
   question open with no limit ("A root's own cards stay unbounded",
   commit `7dd032b8d`). A live ask-tool question in a root holds the engine
   process open with no end.
   - Why: problem "a turn or a wait that does not end".
9. **The X of the Inbox works on an open question.** The Inbox sends
   `QUESTION_DISMISS_MESSAGE`, and the server refuses it with 409 because
   the card has no answer (`card-dismissal.ts:13-14`,
   `use-inbox-actions.ts:19-24`). Plausible, from the code, not run. Out of
   our plan, but the same rule applies to any close button that we add.
10. **The window gets an error when the answer is pending.** On
    `settlementPending`, the store shows a global error and does not reset
    the card, so the card stays in "sending" (`store.tsx:2449-2451`).
    - Why: a known problem of the reference that we do not copy.
11. **Documents equal to the code.** The reference documents say a question
    "by default never runs out" (`docs/runtime-contract.md:40`, `:122`) and
    "waits however long they take" (`docs/team-cloud.md:949`). The code
    closes handed-on work after 72 hours. Two comments are stale:
    `src/lib/card-answer.ts:1` and `server/drivers/openai-chat.test.ts:516`
    still talk of a question timeout. The comment of the test is at `:545`
    at `54a74441f`, with the same words.
    - Why: the same problem as P121.
12. **New in the update to `26a102f16`.** The plan file
    [`../../plan/question-cards.md`](../../plan/question-cards.md) has them
    in full as P1405 to P1408. All line numbers here are at `26a102f16`.
    - P1405: a parked question ends when its thread ends (follows the
      reference, `server/host/archived-waits.ts:5`, `:15-41`). Problem 1.
    - P1406: one ask rule in each prompt. Problem in the reference: the
      reply habit says "Ask only when a missing decision of theirs would
      materially change the result" (`server/reply-habits.ts:7`), but the
      widget prompt still says "one thing at a time"
      (`server/system-prompt.ts:324`). A judgment call. At `3597bf62b6`
      the lines are `reply-habits.ts:8` and `system-prompt.ts:341`, with
      the same words.
    - P1407: the ask id comes from our side, never from the engine. Problem
      in the reference: the ask id is Claude's own `toolUseID` when it is
      valid and free (`server/drivers/claude-asks.ts:52`). A judgment call.
    - P1408: a question reaches the person at every approval level (follows
      the reference, `server/drivers/claude.ts:814-815`). Problem 9.

### The problems of `changelog.md` that the reference has here

| Problem (section 5 or 6 of `changelog.md`) | In this feature |
|---|---|
| A turn or a wait that does not end (v0.1.153, "closes after three, instead of waiting forever") | Fixed for handed-on work only (commit `7dd032b8d`, `runtime.ts:859-878`). A root question has no limit. The close can come later than 72 hours after a late reminder. Points 4 and 8. At `26a102f16`: a parked question also ends when its thread is archived or closed (`server/host/archived-waits.ts:5`, `:15-41`, `6315200f50`) (changed in v0.1.194) |
| The approval model (section 6, v0.1.126, "Question and approval cards no longer expire") | Commit `b82764109` removed the question timers in five drivers and missed `acp/core.ts:673-676`. Point 4. At `26a102f16` the ACP timer is still there (`acp/core.ts:661`). The Claude asks are in process, a question still has no timer, and a permission ask has 15 min (`claude-asks.ts:46`, `:62`). Claude's questions reach the person at Full too (`claude.ts:814-815`) (changed in v0.1.195) |
| The same work done or delivered two times, or lost | Guards: each driver deletes the ask before it replies, the server settles only an unanswered card (`index.ts:6593`), a fixed `sendId` for a late answer (`person-replies.ts:123`), a store patch before memory (`store.ts:1236-1250`). Gaps: Pi and Codex async report a wrong outcome (point 3). Muse deletes the ask before the command (`muse-code.ts:691`). If the command fails after the engine got it, the late path can send the answer two times (plausible, not traced). A late answer to an expired card goes through (point 7) |
| The same work done or delivered two times, or lost (after v0.1.198) | A line with pointed chips is no longer taken as a parked answer on the direct send (`server/index.ts:7553`). A queued line with chips can still be taken, inferred (`server/index.ts:7016-7019`, `server/steer-queue.ts:248`). P1737. (Changed in v0.1.201.) A line with a browser page is not taken on the direct send either (`server/index.ts:7542` at `3597bf62b6`). The queue does not keep the page flag, so the queued gap now covers pages too (item 3 of the section "Changes up to `3597bf62b6`") |
| A turn or a wait that does not end (after v0.1.198) | A routine question now also ends at a later quiet run or an app connect (`server/automation-reports.ts:247-259`, `server/host/connect-card-settle.ts:52-82`). A routine run keeps several open asks, and their wait does not count as work (`server/routine-waits.ts:17-21`, `:57-77`) |
| State lost at a restart or a crash | The card and the assignment are stored. The request map, the driver maps and the waiting chips are in memory (section 3.9). A live ask cannot be answered after a restart. Its answer becomes a new message. A "Waiting on your answer" chip can stay unsettled (plausible, not tested). Point 5 |

## 9. Not verified

Not verified in batch 26 (at `3597bf62b6`):

- The window side of a batch of skill installs (`ApprovalCard.tsx`,
  `PendingApproval.tsx`, `SkillBatchPreview.tsx`, `src/lib/card-answer.ts`).
  The UI is not read in this batch.
- That a queued line with a browser page or with pointed chips becomes
  the answer of a parked question when it drains (item 3 of the section
  "Changes up to `3597bf62b6`"). It is read from `server/index.ts:7005-7008`,
  `:7081`, `:7135`, `:7542`. Nothing was run.
- How the Claude SDK reports to the model a call of `ask_user` with five
  questions, which the zod schema refuses (`server/drivers/claude-asks.ts:155`).
- That Claude Code runs `AskUserQuestion` through `canUseTool` when the
  tool scope of the bot excludes `ask_user` (item 2). Read from the code
  only.
- The tests of `c8201856b2` other than `server/host/place-inbox.test.ts:277-289`.

Not verified in batch 25 (at `551b3a887f`):

- The tests of `8dfc8b0f8d` (`server/host/person-waits.test.ts`). Only
  the diff of `server/host/person-waits.ts` was read. Whether the store
  resets the activity of each thread at load, so that the last branch of
  `boot` (`server/host/person-waits.ts:181`) can run, was not read. The
  engines worktree reports that it cannot run.
- The diffs of the commits that change only `server/index.ts` among the
  cited files. Only the cited lines were checked, by their text.

Not verified in batch 24 (at `741b0e8684`):

- That a queued line with pointed chips is taken as a parked answer when
  it drains (item 1 of the section "Changes up to `741b0e8684`"). It is
  read from `server/index.ts:7016-7019`, `:7553` and
  `server/steer-queue.ts:248`. Nothing was run.
- That an `abort` listener added after the abort never runs, so that a
  cancelled Claude ask waited until the turn end before `b31aa2c54f`.
  This is the usual rule of `EventTarget`. It was not run.
- How a routine question that names no app, and that no later run
  settles, leaves Needs you: only the 7-day window and a line of the
  person were read (`server/host/person-waits.ts:38-49`).
- Whether `asked` with `pending` is saved with the run record. The test
  at `server/routine-concurrent-asks.test.ts:139` says that a restart of
  the manager clears the shared wait. The save path was not read.

- `server/permission-proxy.test.ts` and `server/teammate-follow-ups.e2e.test.ts`
  were not read.
- `server/runtime/envelope.ts` was not read. The text "The person answered:
  …" is seen only in tests. Resolved in the update to v0.1.193: the text is
  at `server/runtime/envelope.ts:122` at `eb9059671`.
- (v0.1.193) How a decline of a `declinable` question card reaches the
  asker. Section 3.7 says that the X refuses an open question with 409
  (`server/card-dismissal.ts:13-14`), and that file did not change in the
  range. The drivers `server/drivers/claude-elicitation.ts` and
  `server/drivers/mcp-elicitation-form.ts` and the UI were not read.
- (Closed at `741b0e8684`.) Who sends the notification of a routine
  question. `person-waits` sends none for it
  (`server/host/person-waits.ts:128-132`). The routine reports send it:
  `deps.notify("question", …)` when the report asks and no later quiet run
  settled it (`server/automation-reports.ts:299`, `:314`).
- (v0.1.193) Whether a card that passes the 7-day window with no later
  event keeps its thread as `waiting-on-you`. No timer refreshes the map
  (`server/host/person-waits.ts:126-156`).
- (v0.1.193) Commits of the range that change cited files and that this
  reader did not read: `52e796a492` (`server/message-db.ts`, 4 lines added
  and 1 removed), `6a6b2e588c` and `1ac2220a4c`
  (`server/routes/bot-messages.ts`, the answer route of sections 3.4 and
  3.5), `c08ab31bbb` (`server/runtime/runtime.ts` and
  `server/runtime-coordinator.ts`, the 24 h and 72 h rules and the NEEDS
  INPUT parse), and `a2a929da57`, `80b69d9d11`, `c08ab31bbb`
  (`packages/phone-protocol/src/wire.ts`). Other worktrees own them.
- Where the `quotaSwitch` card is made, and if it carries `tool` or
  `requestType`.
- The Inbox internals: `server/host/person-inbox.ts`, `server/ask-routing.ts`,
  `packages/phone-protocol/src/inbox.ts`, `src/state/inbox.ts`.
- Whether the 409 of the Inbox "Close without answering" shows to the
  person (only `refreshInbox` runs on an error).
- Whether a Muse `userInput/answer` command that throws can already have
  reached the engine (a possible double answer).
- Whether the late answer to an expired child card starts a turn after the
  node failed (traced only to `person-replies.ts:63`, `:100`).
- Waiting chips left unsettled after a restart (`ask-cards.ts:90`, `:115`,
  not tested).
- What the Claude CLI does with `AskUserQuestion` at Full, when no
  `--permission-prompt-tool` is passed. Since v0.1.195 the code sends it
  through `canUseTool` in every mode (`claude.ts:814-815`, `:1014` at
  `26a102f16`). Nobody ran a real CLI at Full to confirm that the CLI
  calls `canUseTool` for it in that mode. The SDK wrapper says that this is
  on purpose: "a turn installs it in every mode on purpose (questions work
  in Full access too)" (`server/drivers/claude-sdk.ts:221-222` at
  `68e42e6e61`). This is the intent, not a run.
- (v0.1.195) Whether a bot asks less with the new reply habit
  (`server/reply-habits.ts:7`; `:8` at `3597bf62b6`). No test of the
  range checks a model reply. The widget prompt still says "one thing at
  a time" (`server/system-prompt.ts:324`; `:341` at `3597bf62b6`), and
  nobody checked which text wins when both reach one turn.
- (v0.1.195) The SDK coding engine in `server/drivers/grok-build/`: only
  its approval comment and its support object were read. Its bridge may
  ask in another way. Not read.
- (v0.1.196) Whether the steering CLI engine at v0.1.198 sends its ask on
  `_x.ai/ask_user_question` or on `x.ai/ask_user_question`. The driver
  reads both (`grok.ts:507-510` at `68e42e6e61`). Nobody ran the CLI.
- (v0.1.194) The UI of a question that ends with its thread: what the card
  shows after `releaseParkedIn`. Only the server side was read.
- `ApprovalCard`, `PendingApproval`, `AskingLine` and `ExpandableText` were
  not read. They belong to other features.
- `team-cloud.md:951` says the reminder is said in words in the Inbox. The
  code sends a notification (`ask-cards.ts:240`). No code for the words was
  found.
