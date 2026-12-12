# Plan: Chat widgets and proposals

The proposals from the research file
[`../research/features/chat-widgets-and-proposals.md`](../research/features/chat-widgets-and-proposals.md)
(batch 7, reference commit `96ff84455`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 10, 11 to 15, and a new step for chat widgets after 12 (P394).
- Updated on 2026-12-05 to commit `26a102f16`, the tag
  v0.1.195. Only what the range `eb9059671..26a102f16` changes was updated:
  Send on the Gmail draft card. New proposal: P1506, at the end of this file.
- Updated on 2026-12-07 to `741b0e8684` (after v0.1.198): the cue of
  `show_widget` and the queued press. New proposal: P1706, at the end of this
  file.
- Updated on 2026-12-09 to `551b3a887f` (v0.1.199 and after): no file of
  the widget path changes. New facts and moved lines, at the end of this
  file. No new proposal.
- Updated on 2026-12-11 to `3597bf62b6` (the tag v0.1.201): a routine
  card with a script can be confirmed again. P1834, new facts and moved
  lines, at the end of this file.
- **State:** all open.
- **The main finding:** a bot shows an interactive card with `show_widget`,
  and a press becomes the next message. The server builds the text of a
  press from the stored label and the checked values, never from the window.
  But a press does not go through the answer rule of cards
  (`cardAnswerRefusal`), the press message and the settle are two writes,
  and the double-press guard is in memory
  (`server/routes/bot-messages.ts:191-192`, `:232-235`, `:238-277`,
  `:355-361`; `server/index.ts:1047-1061`).

## Proposals

- **P394 (plan, new step after 12, and step 10). A step for chat widgets.**
  It needs our MCP server (step 12) and the store (step 8). Step 10 gets a
  note: the answer rule for every card belongs there.
  - Why: no step owns this feature (part 48). The widget tool is a tool of
    our MCP server, and the answer rule is the rule of step 10.
  - Source: `server/drivers/agents-widget-tools.ts:2-17`;
    `server/chat-widgets.ts:131-172`; `server/index.ts:1047-1061`.
- **P395 (decision). One function decides every answer.** It decides every
  card, every widget press and Undo, and it returns typed refusals. An answer
  comes only from the window, through the desktop shell, never from an
  engine process or a bot's tool.
  - **Problem in the reference:** A widget press does not go through the
    answer rule of cards, and the meeting Leave press does not read who
    pressed it. On a headless server the bot's own shell reaches the press
    route, so a bot can press a widget or end a meeting without the person
    (`server/routes/bot-messages.ts:270-272`, `:343-344`;
    `server/host/meetings-host.ts:154-161`). The release problem: "A secret
    or an access right in the wrong place" (v0.1.113, v0.1.130).
  - Why: better than the reference. A widget press there skips the answer
    rule of cards, a plain choice card has its own path, and the meeting
    Leave press has no check. A bot's shell reaches the press route.
  - Source: `server/index.ts:1047-1061`, against
    `server/routes/bot-messages.ts:238-277`, `server/index.ts:14679-14711`
    and `server/host/meetings-host.ts:154-161`;
    `server/routes/bot-messages.ts:341-342`.
- **P396 (plan, step of P394). A press is one transaction.** Write the press
  message, `settled` and the queue link in one transaction. Check `rev` and
  "not settled" inside it.
  - Why: our rule in `AGENTS.md`. In the reference, `settle()` runs after
    `acceptDirectSend` and does not compare `rev`. A crash between them
    leaves a live widget.
  - Source: `server/routes/bot-messages.ts:355-361`;
    `server/chat-widgets.ts:240-246`.
- **P397 (plan, step of P394). The double-press guard is a store
  constraint.** A unique key on (thread, widget message) for a press that
  settles, and a unique `send_id` for each thread.
  - Why: the guard of the reference, `pressesInFlight`, is a map in memory.
  - Source: `server/routes/bot-messages.ts:191-192`, `:297-300`.
- **P398 (plan, step 10). A plain choice card.** The answer names an option
  index. The core checks it, stores one answer only, and writes the next
  message from the stored option.
  - Why: a plain choice card of the reference takes any answer, and it can
    be answered two times.
  - Source: `server/index.ts:14679-14711`, `:14702-14709`;
    `src/state/card-answer-recovery.test.ts:133-143`.
- **P399 (decision, a note under the `AGENTS.md` rule on turn text). The
  text of a press comes from stored data.** It comes from the stored tree and
  the checked values. Labels are folded to one line. The widget goes inside
  a fence marked untrusted, and a closing fence in bot text is rewritten.
  - Why: follows the reference, which ignores `body.text` for a press and
    joins the stored label and the checked values.
  - Source: `packages/phone-protocol/src/widget.ts:165-171`, `:806-892`;
    `server/replies.ts:60-107`; `server/routes/bot-messages.ts:232-235`.
- **P400 (plan, step of P394). `show_widget` is idempotent for each tool
  call.** The core keys the row by the turn and the tool call id.
  - Why: in the reference each call adds a new row, with no idempotency
    key. An engine can send a tool call again after a reconnect.
  - Source: `server/chat-widgets.ts:149-155`.
- **P401 (plan, step of P394). One source for the limits.** The tool
  description takes its numbers from the limit constants, and a test checks
  them.
  - Why: the description of the reference says "At most 8 rows" and "at
    most six", and the constants allow 40 list items.
  - Source: `server/drivers/agents-widget-tools.ts:6`, against
    `packages/phone-protocol/src/widget.ts:12-32`.
- **P402 (plan, step of P394). A typed origin.** `Bot(BotId)` or `Core`
  replaces `serverCard: true`. Only the core can write `Core`.
  - Why: the reference uses a boolean and guards it in two places. An enum
    makes the guard part of the type.
  - Source: `server/chat-widgets.ts:157-163`; `src/lib/widget-text.ts:64-68`.
- **P403 (plan, step of P394). Mask secrets in a widget field.** The words
  that a person types in a widget field are masked as in a typed message.
  The settled card shows the stored copy.
  - Why: the reference only trims them. A later mask is not verified. A
    widget cannot hold a password field, but a person can type a secret in
    a text field.
  - Source: `packages/phone-protocol/src/widget.ts:380-383`, `:856-858`;
    `src/components/widget/WidgetMessage.tsx:117`.
- **P404 (plan, steps 11 to 15, a note on P142). A profile proposal applies
  at once with Undo.** It applies at every approval level, also a Chief's
  change to a teammate. A Confirm card opens only on a thread that a Cloud
  guest drives. Undo refuses with `changed-since`.
  - Why: follows the reference at this commit. Its proposals moved from
    Confirm with expiry to auto-apply with Undo (commit `761102925`).
  - Source: `server/direct-apply.ts:17-20`; `server/index.ts:3037-3039`,
    `:9283-9333`, `:13225-13245`; `server/profile-requests.ts:339-366`;
    `server/profile-card-lifecycle.e2e.test.ts:42-43`.
- **P405 (plan, our docs pages, D19). Our pages say what the code does.**
  A widget in a room is view-only, and a profile proposal applies at once
  with Undo.
  - Why: the design and the verification documents of the reference say
    that `show_widget` is refused in rooms, and that a proposal waits for
    Confirm and expires. The code and the tests do the other thing.
  - Source: `docs/verification/widget-prompts.md:3`;
    `docs/verification/proposal-cards.md:9-13`;
    `docs/superpowers/specs/2026-10-13-chat-widgets-design.md:30`, against
    `server/chat-widgets.test.ts:96-105`,
    `server/routes/bot-messages.ts:243` and
    `server/profile-card-lifecycle.e2e.test.ts:38-77`.

## The problems of the reference

- **A secret or an access right in the wrong place:** P395, P398, P403
  (`server/routes/bot-messages.ts:199-374`).
- **The same work done two times, or lost:** P397, P398, P400.
- **State lost at a restart:** P396. The window's edits are lost by design
  (`src/components/widget/WidgetMessage.tsx:85-93`).
- **A feature added, then removed or reversed:** P404, P405.
- **The approval model changed:** P404.

The credential request has none of these problems in the files of this
batch. A value never goes through a widget or the transcript, and a newer
request supersedes an older one.

## The update to `54a74441f` (v0.1.190)

The range `fa1a92378..54a74441f` changes one cited file of this feature,
`src/components/RichMessageRow.tsx`. The research is in the section
"Changes up to `54a74441f` (v0.1.190)" of
[`../research/features/chat-widgets-and-proposals.md`](../research/features/chat-widgets-and-proposals.md).
The range gives no new proposal. No older proposal becomes wrong.

- **New fact for P395:** a Gmail draft card now takes the widget slot of
  the chat. `RichMessageRow` draws `EmailDraftCard` before all other cards,
  view-only in a room (`src/components/RichMessageRow.tsx:17`, `:27-28`).
  Its route `POST /api/email-draft` has its own check. It answers 404 in
  three cases: the caller cannot see the conversation, the conversation is
  a room, or the caller may not chat with the bot
  (`server/email-draft-card.ts:311-312`, `:328-329`). So one more place
  decides who may act on a card. A widget press still has no such check.
  This supports P395: one function decides every answer.
- **Line moves for P394 and P402:** `RichMessageRow` is now at
  `src/components/RichMessageRow.tsx:24-42`, and `MessageBoundary` at
  `:26` (changed in v0.1.190).

## New proposals from the update to `eb9059671` (v0.1.193)

The range `b73c43d5e..eb9059671` adds the draft block: the agents tool
`show_draft` and the route `POST /api/draft-block`. The research is in the
section "Changes up to `eb9059671` (v0.1.193)" of
[`../research/features/chat-widgets-and-proposals.md`](../research/features/chat-widgets-and-proposals.md).
Each line of the reference here is at `eb9059671`. The WE numbers
continue the sequence of [`agent-tools.md`](agent-tools.md).

- **P1316 (plan, step of P394). The person's saved version of a draft is a
  new row of the person, not a change to the bot's row.** A save appends
  one row: role person, kind "draft edit", with the id of the block and the
  new text. The block shows the newest version. The bot's row does not
  change. The next turn reads the edit as the person's words, in order.
  The row and its event go in one transaction (our rule in `AGENTS.md`).
  - **Problem in the reference:** the save rewrites the text of the bot's
    row in place (`server/draft-block.ts:62-63`; `server/store.ts:1221-1235`).
    The row keeps the role `bot`, and no server code reads `editedAt`. So
    the next turn reads the person's words as the bot's own words, with no
    mark of the edit. The file says "the bot's next turn read their
    version" (`server/draft-block.ts:1-2`). Whether an engine with its own
    session history reads the changed row is not verified. A judgment
    call: no release names this.
  - Why: the transcript says who wrote each word, and an edit is an event
    that each engine reads in order.
  - Options:
    - (a) Follow the reference: rewrite the bot's row.
    - (b) This proposal: append a row of the person.
- **P1317 (plan, step of P394). A save of a draft carries the version that
  it read.** The save body names the version of the block. A save from an
  older version gets a typed refusal "changed since you opened it", and
  the window shows the newer text.
  - **Problem in the reference:** the save has no version and no check
    for a turn in progress. It writes the new text over the old one
    (`server/draft-block.ts:42-46`, `:62-63`). So when two windows, or the
    phone and the desktop, save the same block, the last save wins and the
    other edit is lost. The nearest problem is "The same work done or
    delivered two times, or lost" (section 5 of `changelog.md`: v0.1.74,
    v0.1.108, v0.1.186). A judgment call: no release names a lost edit.
  - Options:
    - (a) Follow the reference: the last save wins.
    - (b) This proposal: a version check.

## New facts at `eb9059671` for proposals that exist

No older proposal is wrong or not needed after this range.

- **P394.** The reference adds one more card kind to the widget path: a
  draft block (`server/chat-widgets.ts:146`; `server/draft-block.ts:16-31`).
  It goes through the same card route as `show_widget`
  (`server/drivers/agents-call-cards.ts:47-54`; `server/index.ts:12812-12829`).
  The step of P394 can take it.
- **P395.** The draft save route has its own answer rule: the caller sees
  the conversation, it is not a room, and the caller has the level `chat`
  or `edit` on the bot (`server/draft-block.ts:58-61`;
  `server/index.ts:11888`). That is the same rule as the Gmail draft card,
  written a second time. This supports one function for every answer.
- **P400.** `show_draft` has no idempotency key either. Each call appends
  a row (`server/draft-block.ts:28`). P400 covers each tool that writes a
  card, not only `show_widget`.
- **P401.** The limits of a draft (100,000 characters of text, 200 of
  title) are in `DRAFT_BLOCK_LIMITS`
  (`packages/phone-protocol/src/draft-block.ts:18`). The tool schema and
  its description do not give them
  (`server/drivers/agents-widget-tools.ts:18-31`). The model learns them
  only from a refusal.
- **P403.** The reference masks secrets in the bot's draft and in the
  person's saved text (`server/draft-block.ts:25-26`, `:62`), and tells the
  model when it masked a word (`server/drivers/agents-call-cards.ts:52`).
  Our mask of P403 does the same for a draft.
- **The fence of the press text.** `server/replies.ts` now removes the
  citation markers from provider context (`:3`, `:11`). The widget fence
  is at `:64-97`.

## New proposals from the update to `26a102f16` (v0.1.195)

The range adds Send to the Gmail draft card. The research is in the section
"Changes up to `26a102f16` (v0.1.195)" of
[`../research/features/chat-widgets-and-proposals.md`](../research/features/chat-widgets-and-proposals.md).
Each line of the reference here is at `26a102f16`.

- **P1506 (plan, step of P394, with P397). A send from a card is a stored
  state.** A Send press writes "sending", with who pressed it, before the
  call goes out. The result writes "sent" or "may have gone out". A card in
  "sending" or "may have gone out" refuses a new Send with a typed refusal
  until the person checks. The state and its event go in one transaction.
  - **Problem in the reference:** the Send of the Gmail draft card answers
    "Gmail did not answer the send, so it may have gone out. Check Gmail
    before trying again." (`server/email-draft-card.ts:373`;
    `server/user-errors.ts:66`; commit `350dddf58d`, v0.1.194). But it
    stores nothing: only a success writes `sentAt` (`:380`), and the press
    guard is a map in memory that ends with the request (`:312`,
    `:384-386`). So the card offers Send again, and a restart forgets a
    Send in progress. Whether Gmail refuses a second send of the same draft
    was not verified. The Send also records nobody who pressed it (`:380`).
    The release problem: "The same work done or delivered two times, or
    lost" (section 5 of `../research/changelog.md`; v0.1.150 "A Claude turn
    is never sent twice", v0.1.190 "a steer that may already have landed
    isn't sent twice"). A judgment call: the reference relies on Gmail here.
  - Options:
    - (a) Follow the reference: no stored state, the message tells the
      person to check.
    - (b) This proposal: a stored state of the send.

## New facts at `26a102f16` for proposals that exist

No older proposal is wrong or not needed after this range.

- **P395.** The Send route copies the answer rule a third time: the caller
  sees the conversation, it is not a room, and the caller has `chat` or
  `edit` on the bot (`server/email-draft-card.ts:326-327`, `:350-354`;
  `server/index.ts:11886`). This supports one function for every answer.
- **P397.** The press guard of the Gmail draft card is also a map in memory
  (`server/email-draft-card.ts:312`). P1506 makes the Send state a stored
  row.
- **P405.** The header comment of the route names the Send body without
  `draftId` and `base` (`server/email-draft-card.ts:4-5`), but the schema
  requires both (`:259`). One more place where a comment and the code
  disagree.
- **P403.** The Send has no secret path of its own. Only the id of the
  draft goes to Gmail (`server/email-draft-card.ts:263-267`).

## The catch-up of batch 23 at `68e42e6e61` (v0.1.198)

The research is in the section "Changes up to `68e42e6e61` (v0.1.198),
batch 23" of
[`../research/features/chat-widgets-and-proposals.md`](../research/features/chat-widgets-and-proposals.md).
It checks the notes that batch 20 left for this feature. Each line of the
reference here is at `68e42e6e61`. This update has no new proposal. No
proposal of this file is overtaken.

### New facts for proposals that exist

- **P404.** The rule "a change applies at once with Undo" now names the
  skills, the profile, the model, the team setup and the team memory
  (`server/direct-apply.ts:1-2`). A Confirm card opens in a Cloud home
  turn that a guest drove, and also in one that a webhook started
  (`:3-4`; `server/host/outside-lineage.ts:73-79`, `:81-94`). In such a turn the bot's own learned-skill writes still apply
  at once (`:4-5`, `:23-27`; `server/index.ts:13382`). P1464 of
  [`skills.md`](skills.md) proposes that such a write waits for the owner
  too. P404 follows the reference for the profile only, so it does not
  change.
- **P395.** The team memory card has a new form since v0.1.194: Forget or
  Keep, for a removal (`server/team-memory-requests.ts:99-131`, `:155`;
  `packages/phone-protocol/src/wire.ts:641-642`). The answer rule of cards
  lets only an admin answer each team memory card
  (`server/index.ts:1057-1058`). This is one more card kind that the one
  answer function must know.

**Lines that moved.**

- `server/index.ts:1047-1061` (the main finding, P394, P395, at
  `96ff84455`) is `:1051-1065`.
- `server/index.ts:11886` (P395, at `26a102f16`) is `:11885`.
- `server/direct-apply.ts:17-20` (P404, at `96ff84455`) is `:18-21`, and
  `server/index.ts:3037-3039` is `:3038-3039`.
- The files of the widget path, the proposal cards and the Gmail draft
  card do not change in `26a102f16..68e42e6e61`.

## New proposals from the update to `741b0e8684` (after v0.1.198)

The research is in the section "Changes up to `741b0e8684` (after
v0.1.198)" of
[`../research/features/chat-widgets-and-proposals.md`](../research/features/chat-widgets-and-proposals.md).
Each line of the reference here is at `741b0e8684`, the `main` of the
original project on 2026-12-07. No release contains these commits yet.
(Changed in v0.1.199: the tag v0.1.199 contains both commits. See the
section "New facts at `551b3a887f`" at the end.) The
main session gives the P-numbers.

- **P1706 (plan, step of P394, with P401). A cue that tells the bot to
  act without a request depends on the place and on the engine.** The
  core builds the cue lines from what the turn can do. A room turn gets
  no cue for a card that a person must press, or the cue keeps the room
  rule of the tool. The heading that names a deferred-tool search goes
  only to an engine whose driver has that capability.
  - **Problem in the reference:** each turn gets the line "Call unasked
    when a request fits (ToolSearch loads by name):" and a cue for
    `show_widget`: "numbers over time or across items, or options to
    choose from." (`server/drivers/agents-tool-cues.ts:3`,
    `server/index.ts:8235`, `:9999`). A room keeps `show_widget`
    (`server/drivers/agents-catalog.ts:855`), so a room bot gets the cue
    too. But a press in a room gets 409 `ROOM_VIEW_ONLY`
    (`server/routes/bot-messages.ts:276`), and the cue line drops the rule
    of the tool, "In rooms it is view-only: ask in text there."
    (`server/drivers/agents-widget-tools.ts:6`). No capability gates the
    heading, which names a search of Claude for every engine. This is read
    from the code, and nothing was run. A judgment call: no release names
    this. The nearest theme is "The size of the tool list", because the
    cue block is in each prompt.
  - Why: our rule in `AGENTS.md` gates engine behaviour by capability
    flags. A room bot should not offer a choice that nobody can press.
  - Options:
    - (a) Follow the reference: one cue block for each turn with the
      agents tools.
    - (b) This proposal: cues by place and by capability.

## New facts at `741b0e8684` for proposals that exist

No older proposal is wrong or not needed after this range.

- **P396 and P397.** Since `81a5674fea` (2026-12-07) a press is always
  queued as its own turn, never steered into a running turn
  (`server/routes/bot-messages.ts:426`, `server/admission.ts:105-107`).
  Before, a steered press kept its widget block only in the steer text,
  and a replay or a later turn saw only a summary (the commit message).
  `press.settle` still runs after `acceptDirectSend` and takes the queue
  id (`bot-messages.ts:424-430`). So the two writes of P396 stay, and the
  guard of P397 is still a map in memory (`:218`, `:334`). Our press is a
  queued turn from the first version.
- **P401.** The tool text of `show_widget` keeps "at most six" and "At
  most 8 rows". The parser still allows 40 list items
  (`server/drivers/agents-widget-tools.ts:6`). The prompt now adds a
  chart example to copy (`server/system-prompt.ts:323-324`). So the model
  reads one more set of rules that no constant checks.
- **P405.** The reference changed its rule from "Data and comparisons go
  in a markdown table, not a widget" to "never a table of the same data"
  (`server/system-prompt.ts:323-324`). Our docs page of widgets says the
  rule that our prompt gives.
- **P395.** No change. The widget path files, the proposal cards and the
  Gmail draft card do not change in `68e42e6e61..741b0e8684`.

**Lines that moved.**

- `server/index.ts:1051-1065` (`cardAnswerRefusal`, at `68e42e6e61`) is
  `:1050-1064`. `:1057-1058` is `:1056-1057`. `:3038-3039` is
  `:3037-3038`.
- `server/request-auth.ts:405-406` is `:410-411`.
- `server/routes/bot-messages.ts` at `68e42e6e61`: `:211` is `:218`,
  `:327` is `:334`, `:398` is `:424`, `:431` is `:457`.

## New facts at `551b3a887f` (v0.1.199 and after) for proposals that exist

The research is in the section "Changes up to `551b3a887f` (v0.1.199 and
after)" of
[`../research/features/chat-widgets-and-proposals.md`](../research/features/chat-widgets-and-proposals.md).
Each line of the reference here is at `551b3a887f`, the `main` of the
original project on 2026-12-08. This update makes no new proposal, and no
older proposal is wrong or not needed.

- **P1706.** The release note of v0.1.199 says "bots use charts, choice
  cards and pages without being asked" (`announcements/releases.json:25`).
  The cue code does not change (`server/drivers/agents-tool-cues.ts`,
  `server/drivers/agents-catalog.ts:855`). The cue block is at
  `server/index.ts:8234` and `:9998`. So the problem of P1706 is now in a
  release.
- **P396 and P397.** The tag v0.1.199 contains `81a5674fea`, the queued
  press. Its release note has no line for it. `server/routes/bot-messages.ts`
  and `server/admission.ts` do not change in `741b0e8684..551b3a887f`.
- **P395 and P404.** No change. The widget path files, the proposal cards
  and the Gmail draft card do not change in `741b0e8684..551b3a887f`.

**Lines that moved.**

- `server/index.ts:1050-1064` (`cardAnswerRefusal`, at `741b0e8684`) is
  `:1049-1063`. `:1056-1057` is `:1055-1056`. `:3037-3038` is
  `:3036-3037`. `:13382` is `:13435`. `:8127` is `:8126`, `:8235` is
  `:8234` and `:9999` is `:9998`.
- `server/request-auth.ts:410-411` and `server/system-prompt.ts:323-324` do
  not move.

## New proposals and facts at `3597bf62b6` (v0.1.200 and v0.1.201)

The research is in the section "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)" of
[`../research/features/chat-widgets-and-proposals.md`](../research/features/chat-widgets-and-proposals.md).
Each line of the reference here is at `3597bf62b6`, the tag v0.1.201
(2026-12-10). The agent numbered the new proposal with the prefix VX. The
main session gives the P-number.

- **P1834 (plan, step of P394). Each kind of card says in its type whether it
  waits for the person.**
  - Kind: better than the reference.
  - **Problem in the reference:** the answer route decides by the kind of
    card, not by what the card waits for. Since Triggers v2 it expired each
    open routine card with 410. Then a script card had to wait for the
    person, but the route still expired it, so "at the default level a
    script could never be confirmed" (`36f5e324bc`). The fix adds one more
    test of the payload, `awaitsScriptApproval`
    (`server/index.ts:9137-9147`,
    `packages/phone-protocol/src/routine-request.ts:139-147`). The release
    problems: "The approval model changed" and "A feature added, then
    removed or reversed" of `changelog.md` section 5.
  - In our port a card has a typed state that the runtime writes with its
    row in one transaction: `Waiting { answerers }`, `Applied`, `Expired`
    or `Answered`. Only the runtime moves a card from `Waiting`. The answer
    route reads the state and never expires a card by its kind. A card
    that applies on its own is written as `Applied` and shows Undo.
  - Done when: a test with the fake driver and the in-memory store makes
    a routine card with a script at the default level. It confirms the
    card, and the routine has the script. A card written as `Applied` gets
    the typed refusal `CardNotWaiting` on an answer.

### New facts for proposals that exist

- **P395 (one function decides every answer).** A routine card with a
  script can be confirmed again (`36f5e324bc`). Its answer goes through
  `cardAnswerRefusal` (`server/routes/bot-messages.ts:712-714`,
  `:786-787`). Like most card kinds, it does not go through `ownerReview`,
  which only the team setup card and the MCP card use (`:214-218`,
  `:724-725`, `:834`, `:840`). On a headless server with owner trust,
  loopback may answer by design (`server/card-answerers.e2e.test.ts:248-259`),
  so the bot's own shell can confirm its own script. The gap is older. What
  is new is the effect: the script then runs its tools on each tick with
  nobody watching (`server/index.ts:1054-1057`, `:9143`). Read from the
  code, not run. P395 fixes it: an answer comes only from the window,
  through the desktop shell.
- **P395, the Chrome extension (batch 26).** The sign-in of the Chrome
  extension of the reference (`15d2d6af85`, v0.1.201) gives one more
  caller of the answer routes. Its session records the scopes `admin` and
  `client` (`server/routes/extension-login.ts:231-233`). It reaches the
  routes of a chat device, and the two answer routes are among them
  (`server/request-auth.ts:453-454`, `:653-656`). On a server with one
  owner, `cardAnswerRefusal` lets it answer because there are no members
  (`server/index.ts:1063`). On a personal Cloud it answers because the
  recorded scopes have `admin` (`:1048-1050`, `:1062`). So a browser
  extension can confirm a script card where the owner can. Read from the
  code, not run. P395 already covers it: an answer comes only from the
  window, through the desktop shell. The research has the detail, item
  2.5 of its section "Changes up to `3597bf62b6`".
- **P404.** A skill that an MCP server serves waits for the person's card
  at every level, Full access too (`skillImportApplies`,
  `server/direct-apply.ts:30-34`, called at `server/index.ts:13391`;
  `abb4627265`). A webhook's turn is no longer confined on the desktop or
  on a Cloud that only its owner has used. On a Team Cloud only the turn
  that a webhook starts is confined (`server/host/outside-lineage.ts:83-97`;
  `fc917b752e`). P404 does not change.
- **P396 and P397.** A press is still queued
  (`server/routes/bot-messages.ts:437`). A press cannot carry a page from
  the browser or tag apps (`:250-251`, `:439`).
- **P1706.** No change to the cues. The cue block is at
  `server/index.ts:8223` and `:9994`.
- **P401 and P405 (the catch-up after batch 26).** Every bot now reads the
  habit "a table only when comparing things" (`server/reply-habits.ts:6`,
  `server/system-prompt.ts:110`; `691ffdfe95`, v0.1.201). In a direct turn
  with the agents tools, the widget rule still says "never a table of the
  same data" (`server/system-prompt.ts:341`, `server/index.ts:8115`). So a
  comparison of numbers gets two rules, and no text says which one wins.
  Our docs page of widgets and our prompt must give one rule. The engines
  report of batch 26 proposes, for [`context.md`](context.md), that one
  prompt part owns the reply format (VE-ctx1). Read from the text, not run.

**Lines that moved.**

- `server/index.ts:1049-1063` (`cardAnswerRefusal`, at `551b3a887f`) is
  `:1053-1067`. `:1055-1056` is `:1059-1060`. `:3036-3037` is
  `:3047-3048`. `:13435` is `:13391`. `:8126` is `:8115`, `:8234` is
  `:8223` and `:9998` is `:9994`.
- `server/request-auth.ts:410-411` is `:426-427`.
  `server/system-prompt.ts:323-324` is `:340-341`.
- `server/routes/bot-messages.ts:218` is `:220`, `:334` is `:342-345`,
  `:424` is `:442`, `:426` is `:437` and `:457` is `:470`.
- `server/drivers/agents-catalog.ts:855` is `:888`.

No proposal of this file is overtaken.
