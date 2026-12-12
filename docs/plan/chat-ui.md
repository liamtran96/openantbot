# Plan: The chat UI of a running turn

The proposals from the research file
[`../research/features/chat-ui.md`](../research/features/chat-ui.md)
(batch 5, reference commit `ad27f0716`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file.

- **Steps:** 5, 7, 8, later.
- **State:** all open.
- **Updated on 2026-12-02 to reference commit `54a74441f`** (v0.1.190).
  New proposals: P1114 to P1123, at the end of this file. P122, P124 and
  P125 have new facts. P1114 and P1115 go to step 14, P1116 and P1118 to step 7,
  and P1119 to step 11. P1117, P1120, P1121, P1122 and P1123 go to later window
  steps.
- **Updated on 2026-12-08 (batch 24) to reference commit `741b0e8684`**
  (upstream main, after v0.1.198). Only the range `68e42e6e61..741b0e8684`
  was read. No new proposal. P34 and P1609 get new facts, in the section at
  the end of this file.
- **Updated on 2026-12-09 (batch 25) to reference commit `551b3a887f`**
  (after v0.1.199). Only the range `741b0e8684..551b3a887f` was read. No
  commit of the range changes the backend of this feature. No new proposal.
  P34 gets one correction, in the section at the end of this file.
- **Updated on 2026-12-12 (batch 26) to reference commit `3597bf62b6`**
  (v0.1.201). Only the range `551b3a887f..3597bf62b6` was read. New
  proposals: P1882 and P1883. P34,
  P1609 and P123 get new facts, in the section at the end of this file.
- **The main finding:** the reference sends each `content.delta` to the
  window with no masking. The window masks the text only when it draws it
  (`server/harness/public-reply.ts:1-3`, `src/state/live-reply.ts:183-185`).
  So the raw text is on the wire, in the replay buffer, in the memory of the
  window and in the Inspector. Most other problems are in the swap from the
  live text to the stored row.

## Proposals

- **P122 (step 7, PR 7.5). A larger scope for the status line.** PR 7.5
  also has a status line with "Working", the timer, and "Thinking" or
  "Writing a reply". Only `turn.completed` hides the line. No timer hides
  it, and a `runtime.error` does not end the turn.
  - Why: the plan says only "`turn.completed` ends the working state". The
    reference shows the line for the full turn.
  - Source: `src/lib/turn-tail.ts:5-19`, `src/components/ChatView.tsx:860`,
    `src/state/turn-status.ts:55-69`,
    `src/components/WorkingIndicator.tsx:21-31`, `src/lib/working-time.ts:1-7`.
- **P123 (step 7). A start time on `turn.started`.** `bot-core` writes the
  start time on `turn.started`. The timer and "Worked for" both use it. A
  state `Running { turn_id, started_at }` makes a busy turn with no start
  time impossible. This amends D20, whose open risk says that an event has no
  time.
  - Why: the reference uses the clock of the window when the server stamp is
    missing. "Worked for" starts at the user message, so the two numbers can
    disagree.
  - Source: `server/store.ts:1620-1621`, `src/components/ChatView.tsx:899-902`,
    `src/lib/activity-runs.ts:51-54`.
- **P124 (steps 5 and 8). Usage in the same transaction as the turn end.**
  The store writes the usage of a turn in the same transaction as its turn
  end. `last_turn: Option<TurnUsage>` has optional counts. The window shows
  the cost of the last turn.
  - Why: the reference shows the usage at once and saves it later, so a
    crash loses it. A turn with no report counts as 0 input. The reference
    stores the cost of the last turn and never shows it.
  - Source: `server/store.ts:1816`, `:1829-1840`,
    `server/registry-save.ts:54-55`, `src/lib/usage.ts:126-130`,
    `src/lib/usage.test.ts:180-184`.
- **P125 (step 7, PR 7.5). A simple Markdown stream first.** Parse the full
  text one time for each painted frame. Draw an open code fence as plain
  code with inert actions. Add a block cache only when a long reply is slow.
  - Why: less code. The block and piece cache of the reference is about 310
    lines, and it needs a test of 85 documents to stay equal to a full parse.
  - Source: `src/components/ChatMarkdown.tsx:659-667`, `:877-890`,
    `src/components/CodeBlock.tsx:164`, `:283`,
    `src/lib/markdown-stream-blocks.ts`, `src/lib/markdown-stream-pieces.ts`,
    `src/components/ChatMarkdown.stream-identity.test.ts:197-227`.
- **P126 (step 7, or the first step that adds window text). A test for
  locale keys with no reader.** A test fails when a locale key has no
  reader.
  - Why: the Skill Burger card replaced the "This run" card. The reference
    kept dead keys and an old setting key. This is the problem "a feature
    added, then removed" of `changelog.md` section 5.
  - Source: commit `d7791369e`, `src/locales/en.json:2578`, `:2822`, `:2837`,
    `:2857-2868`, `src/lib/skill-burger.ts:14-22`.
- **P127 (step 7). A runtime test with the reply checks of the reference.**
  A test of `bot-core` with the fake driver checks that each message has one
  id, the streamed text equals the completion, no reasoning text shows, and
  no token is doubled or lost.
  - Why: the reference runs the same checks for each driver, with no real
    engine.
  - Source: `server/harness/text-items.testkit.ts:27-53`,
    `server/testing/live-reply-cases.ts:18-44`,
    `server/drivers/claude-live-reply.test.ts:49`.
- **P128 (gap with no step). The Inspector.** Add the Inspector to "Gaps
  that have no step". It reads the event log of step 8 through the same
  filter as the chat. It shows only redacted events, and it is in Advanced
  mode only. The feature `approval-cards` gave the same point.
  - Why: the Events tab of the reference shows raw live JSON, deltas too.
    Its route computes the filter for private chats and does not use it. The
    Inspector is in the Simple menu, against the design rules of the
    reference.
  - Source: `src/components/InspectorPanel.tsx:106-113`, `:168-234`,
    `:263-267`, `src/components/ChatMoreMenu.tsx:173-180`, `DESIGN.md:359-360`,
    `server/routes/status.ts:52`, `:119-134`, `server/thread-events.ts:200-208`.

## New facts for proposals that exist

- **P25 (step 7, PRs 7.4 and 7.5).** Recommend option b or c: redact the
  live text in `bot-core`, before the event goes to the window. Hold the last
  word. Hold an open `BEGIN … PRIVATE KEY` block until its END line arrives.
  The redaction covers the replay of missed events and the Inspector too
  (from `approval-cards`).
  - Facts: the reference redacts only at draw time, and the window has no
    held secrets, so it masks by shape only. A key block with no END line
    shows unmasked. The voice path of the reference already holds such a
    block. The event log masks each 50 ms chunk, so a secret can be split
    between two chunks.
  - Source: `server/harness/public-reply.ts:1-3`, `:13-16`,
    `server/index.ts:6308-6309`, `:4652-4676`, `src/state/live-reply.ts:20`,
    `:181-186`, `shared/redact.ts:79-92`, `:125-127`, `:140-150`,
    `src/lib/spoken-reply-stream.ts:13-16`, `:49-54`,
    `server/harness/bus.ts:116-125`, `:170`.
- **D20 and P27 (step 7).** One `is_terminal()` function on the event type,
  with a `match` that has no default arm. In the reference, the live reply
  and the bus count a terminal `runtime.error` as a turn end, and the status
  line does not. After such an error with no `turn.completed`, the window
  drops the text and keeps the status line.
  - Source: `src/state/live-reply.ts:78-80`, `server/harness/bus.ts:45-50`,
    `src/state/turn-status.ts:57-60`.
- **P28 (step 7).** A window that opens asks `bot-core` for the open items
  of the thread, then listens. No global gap flag. The gap flag of the
  reference never goes back to false, so a reply that streams when the
  window opens shows nothing until its next boundary.
  - Source: `src/state/live-reply.ts:50`, `:89`, `:148-154`, `:362-369`,
    `src/state/store.tsx:3196-3203`.
- **P35 (step 7).** The window freezes the live text only after the runtime
  accepts the Stop. The Stop button shows in each layout while a turn runs.
  The reference freezes before the request, does not undo the freeze when
  the request fails, and hides the header Stop in Simple mode.
  - Source: `src/lib/stop-turn.ts:70`, `:86-91`,
    `src/state/live-reply.ts:143-145`, `src/components/ChatView.tsx:761`,
    `:1015`.
- **P36 (step 8).** The watchdog ends a stuck turn with
  `turn.completed { outcome: failed }` and an error code. The fix of the
  reference for v0.1.151 clears only the busy flag and sends no turn end, so
  the window keeps its live state until a new turn starts.
  - Source: `server/host/idle-threads.ts:1-3`, `:26-47`,
    `server/turn-watchdog.ts:269-280`, `server/index.ts:4934`.
- **P34 (step 8).** One runtime call `edit_queued(queue_id, text)` changes
  the stored row in one transaction, with the typed refusals
  `AlreadyDispatched` and `NotYours`. The reference has no edit route. An
  edit removes the message and puts the words back in the composer, so the
  message loses its place, its reply target and its mentions.
  - Source: `src/components/Composer.tsx:451-470`,
    `server/request-auth.ts:54`, `:374-375`, `:422-423`,
    `src/state/store.tsx:568`, `:2292-2298`, `server/steer-queue.ts:20-48`.

## New proposals from the update to `54a74441f` (v0.1.190)

The research of this update is the section "Changes up to `54a74441f`
(v0.1.190)" of [`chat-ui.md`](../research/features/chat-ui.md). The labels
P1114 to P1123 are temporary. The main session gives the P-numbers. Line
numbers are at `54a74441f`. All paths are in the reference project, except a
path that starts with `crates/` or `docs/`.

### P1114. A tagged teammate's answer is a stored row with a typed author (step 14, with P327)

- Kind: a choice. Better than the reference.
- Step: step 14 ([`README.md`](README.md)), with the mentions proposals of
  [`mentions.md`](mentions.md) and the hand-offs of
  [`bot-coordination.md`](bot-coordination.md).
- What the reference does now (`8f69903bb`, `b1dff201a`, `4a86e7375`):
  - The person tags a teammate in the 1:1 chat of a bot. The bot asks the
    teammate with a consult hand-off. When it completes, the server writes
    a text row with `from` set to the teammate
    (`server/tagged-answer.ts:11-22`, `server/index.ts:3911-3932`).
  - The server writes this row only for a completed consult outside a
    room, not nested, from a tagged teammate. Else the old folded activity
    row stays (`server/tagged-answer.ts:18-19`).
  - The window shows the name of the teammate above the row
    (`src/components/RoomClusterLabel.tsx:70-74`).
- **Problem in the reference:** only a prompt line asks the bot of the chat
  not to repeat the answer (`server/tagged-answer.ts:24-25`). A bot that
  ignores the line repeats the answer. This is "The same work done two
  times" of section 5 of [`changelog.md`](../research/changelog.md).
- **Problem in the reference:** the author of a row is an optional `from`
  field. A row with no `from` is the bot of the chat
  (`src/lib/turn-tail.ts:39`). A row that loses `from` shows as an answer of
  the wrong bot. This is a judgment call.
- Options:
  - (a) Follow the reference: a prompt line and an optional `from`.
  - (b) A message has `author: Author` (`Person`, `Bot(BotId)`). The runtime
    writes the answer row and its event in one transaction when the
    hand-off completes. The next turn of the bot of the chat gets a context
    part that names the answer as "already in the chat". That part comes
    from the stored row, not from model output (recommended).
- Why (b): the type makes a wrong author impossible. The `AGENTS.md` rule
  says that text that opens a delegated turn comes from stored data.
- Test: a scenario with the fake driver and the in-memory store. The tagged
  consult completes, the row has the author of the teammate, and a room
  hand-off still writes the folded row.
- Crates: `bot-protocol` (`Author`), `bot-core` (the row), `bot-desktop`
  (the label).

### P1115. Regenerate is only on the last answer of this bot (step 14, window)

- Kind: a choice. Follows the reference.
- Step: the window part of step 14, after P1114.
- What the reference does now (`4a86e7375`, `ae4502ee3`):
  `regenerateTarget` walks back from the end. It returns the last text row
  of this bot. It skips a row of a teammate. After a skip, a line of the
  person stops the walk with no target (`src/lib/turn-tail.ts:31-43`).
- What we do: one pure function on the stored rows, with the typed author of
  P1114. A unit test covers these cases: no teammate, a teammate answer last,
  and a teammate answer that is the only answer to a request.
- Crate: `bot-desktop` (`ui/src/`).

### P1116. The chat view is in parts from the start (step 7, PR 7.5, and later window steps)

- Kind: a choice. Better than the reference. A judgment call, near "Flaky
  tests and a red main" of section 5 of
  [`changelog.md`](../research/changelog.md).
- Step: PR 7.5 and each later step that adds to the chat pane.
- What the reference does now: a test caps
  `src/components/ChatView.tsx` at 1,180 lines
  (`scripts/testing/file-size-ratchet.test.ts:31`).
- **Problem in the reference:** two feature commits put the file over the
  cap (`8f69903bb`, `4a86e7375`). Three more commits moved code out to make
  the test pass (`2bfef922c`, `101cb9e27`, `ae4502ee3`). One of them changed
  a wrapper component back to a function, because the wrapper made React
  mount each bubble again (`101cb9e27`).
- What we do: `ChatPane.tsx` only puts the parts together. The rows, the
  name label, the turn tail and the status line are separate files from
  their first PR. A new part goes into a new file. We add no size test.
- Why: the 200-line limit of a pull request already keeps each change small.
  A split by part needs no later move.
- Crate: `bot-desktop` (`ui/src/features/chat/`).

### P1117. An unpaired `$$` fence shows as text (the step that renders math)

- Kind: a choice. Follows the reference.
- Step: the step that renders the Markdown of a bot (P697 of
  [`look-and-design.md`](look-and-design.md)), when it adds math. Also P125
  of this file.
- What the reference does now (`741345468`): after its rewrites,
  `normalizeMathDelimiters` counts the `$$` fences outside code. When the
  count is odd, it escapes the last fence
  (`src/components/ChatMarkdown.tsx:551-560`, `:566-571`).
- Problem that the reference fixed: before, the math parser took the rest of
  the message as one math block. A parse error then painted all of it red.
- What we do: the same rule, and a test with an odd fence, a fence in code
  and two closed blocks. A reply that streams shows an open fence as text
  until its closing fence arrives. Our streaming test (P125) checks that
  the text does not jump.
- Crate: `bot-desktop` (`ui/src/`).

### P1118. The core gives the service of a tool call as a field (step 7, with the live step)

- Kind: a choice. Better than the reference.
- Step: the PR that adds the live step of a tool call (P122 and the step
  proposals of [`event-bus-fold.md`](event-bus-fold.md)).
- What the reference does now (`0cc72e480`): the window finds the outside
  service in an MCP tool name with `/^mcp__([^_]+)__(.+)$/`
  (`src/lib/friendly-activity.ts:27`). Simple mode shows "Working in
  {service}" (`friendly-activity.ts:99-100`).
- **Problem in the reference:** the old pattern had a nested group. A long
  name with no second `__` made the pattern try again and again on the draw
  path, and the "Now" card stopped (commit `0cc72e480`). The fix changed one
  pattern. The window still parses tool names each time it draws. This is
  "One slow or stuck part blocks all the others" of section 5 of
  [`changelog.md`](../research/changelog.md).
- What we do: `bot-core` splits the tool name one time, when it makes the
  step. The step carries `service: Option<String>`. The window parses no
  tool name. The split uses `split_once("__")`, or the `regex` crate, which
  runs in linear time.
- Test: a unit test with a name of 100,000 characters that starts with
  `mcp__`.
- Crates: `bot-protocol` (the field), `bot-core` (the split).

### P1119. `/new` starts a thread and its first message in one command (step 11)

- Kind: a choice. Better than the reference.
- Step: step 11 ([`README.md`](README.md)), with the thread proposals of
  [`threads.md`](threads.md).
- What the reference does now (`e7d05507d`, `b59f722bc`, `646196e21`,
  `c4d55f773`):
  - `/new` at the start of the text is the command. The text after it is
    the first message (`src/lib/composer-commands.ts:50-59`).
  - The `/` menu shows `/new` only in a started bot thread
    (`src/components/use-composer-thread-command.tsx:11-13`).
  - `/new <text>` opens the blank chat and sends the text there. The files
    of the draft go with it (`src/components/Composer.tsx:595`, `:599`,
    `:628-631`).
  - When the first send fails, the window puts the text back in the draft
    of the conversation that the send made (`src/lib/drafts.ts:424-454`).
- **Problem in the reference:** the link from a send to its new
  conversation is a map in the memory of the window (`src/lib/drafts.ts:424`).
  A reload loses it, and a failure then goes back to the blank chat. A
  successful send leaves its entry in the map
  (`src/lib/drafts.ts:431-434`). This is "State lost at a restart or a
  crash" of section 5 of [`changelog.md`](../research/changelog.md). Nobody
  ran it.
- Options:
  - (a) Follow the reference.
  - (b) One runtime command, `StartThread { bot_id, first_message,
    send_id }`. It writes the thread, the message and their events in one
    transaction. It returns the thread id, or a typed refusal. The window
    keeps no map, and a failure goes to the draft of that thread
    (recommended).
- Why (b): the store knows the thread of each send, also after a restart.
  The `send_id` makes a retry safe.
- Crates: `bot-core` (the command), `bot-desktop` (the composer).

### P1120. No hidden layout settings: the composer order and the usage ring (a later window step)

- Kind: a choice. Better than the reference.
- Step: the theme step after step 8 and the `app_settings` tool (with P692
  of [`look-and-design.md`](look-and-design.md)).
- What the reference does now (`556b87855`):
  - `appearance.usageIndicator` is `"bars"` or `"ring"`, and
    `appearance.composerOrder` is a list of the end buttons of the composer
    (`packages/phone-protocol/src/app-settings-ids.ts:54-55`).
  - The window keeps both in `localStorage`
    (`src/lib/composer-layout.ts:11-12`).
  - A bot changes the order. Settings has no row for it
    (`server/app-settings/registry.ts:173-175`).
  - The CSS `order` property moves the buttons on the screen. The DOM order
    does not change (`src/styles.css:4020-4024`).
- **Problem in the reference:** the Tab key and a screen reader follow the
  DOM order, so they do not agree with what the person sees. This is a
  judgment call.
- **Problem in the reference:** the person cannot see or undo the order
  without a bot. The preference is only in one browser profile, so a
  change of a bot does not reach the other devices of the person. This is
  "State lost at a restart or a crash" of section 5 of
  [`changelog.md`](../research/changelog.md), for a new browser profile.
- Options:
  - (a) Do not build these two settings now (recommended until a person
    asks for them).
  - (b) Build them better: the core stores them with the other settings of
    the person. The window renders the buttons in the stored order. Each one
    has a row in Settings.
- Crates: `bot-core` (the settings), `bot-desktop` (the composer).

### P1121. One call at a time: the latest choice wins (the call step, no step yet)

- Kind: a choice. Follows the reference.
- Step: the step that adds voice calls. It has no step yet. Add it to "Gaps
  that have no step" of [`README.md`](README.md) when the author accepts
  it.
- What the reference does now (`7de9e2640`): before a new call starts, the
  window cancels each Live call start of another bot that still waits
  (`src/components/CallView.tsx:200-205`).
- Problem that the reference fixed: a slow call start of one bot opened a
  call after the person started a call with another bot. This is "'Busy'
  and races between bots" of section 5 of
  [`changelog.md`](../research/changelog.md).
- What we do: the window keeps one call slot. Each start gets a number, and
  a start whose number is old does nothing when it ends.
- Crate: `bot-desktop` (`ui/src/`).

### P1122. The browser panel keeps the shape of the page (the browser step, no step yet)

- Kind: a choice. Follows the reference.
- Step: the step that adds the browser panel. It has no step yet.
- What the reference does now (`b79d4e988`, `1b1df7079`):
  - `fitBrowserPage` picks 9:16 below 560 px, 1:1 below 880 px, else 16:9,
    and fits the largest such box (`src/components/browser/page-size.ts:3-8`).
  - The notices are above the page, and the toolbar is below it
    (`src/components/BrowserPanel.tsx:400-404`, `:445`).
- What we do: the same rule as one pure function, with a unit test at
  559, 560, 879 and 880 px. Not verified: that the remote page takes the
  shape of the fitted box (see section 9 of the research file).
- Crate: `bot-desktop` (`ui/src/`).

### P1123. The person can close a warning, and it shows again when its text changes (the first window warning)

- Kind: a choice. Follows the reference.
- Step: the first window step that shows a warning in the composer or a
  call.
- What the reference does now (`ef1152cc3`): the warning that dictation is
  off has a close button (`src/components/DismissWarning.tsx:7-13`). The
  window keeps the text that the person closed. A note with new text shows
  again (`src/components/CallView.tsx:852`).
- What we do: one close button component. The window keeps the closed text,
  not a flag, so a new problem always shows.
- Crate: `bot-desktop` (`ui/src/`).

### No proposal in this file

- The WebSocket feed of a web browser (`087b3a950`,
  `src/lib/live-events.ts:236-253`) belongs to
  [`event-bus-fold.md`](event-bus-fold.md). Our window gets Tauri events
  (D10), so it has no such choice.
- The shared clock of the status line (`2f8dffd9b`) is P1125 of
  [`look-and-design.md`](look-and-design.md).

## New facts of v0.1.190 for older proposals

- **P124 (steps 5 and 8).** The lines are now `server/store.ts:1812`,
  `:1826-1836`, and `src/lib/usage.ts:127-131`. `formatTokens` now rounds
  before it picks the unit, so 999,500 shows "1M", not "1000k"
  (`src/lib/usage.ts:32-34`, `cfbd362e4`). Our format function rounds
  first too, with a test at 999,499 and 999,500.
- **P125 (step 7, PR 7.5).** A simple parse also needs the rule of P1117 for
  an unpaired `$$` fence, when we add math.
- **P122 (step 7, PR 7.5).** The quiet and silence parts of the status line
  now read one shared clock that stops while the window is hidden
  (`src/components/TurnPresence.tsx:63-73`). See P1125 of
  [`look-and-design.md`](look-and-design.md). No other part of P122
  changes.
- No older proposal of this file is wrong after v0.1.190.

## The problems of `changelog.md` section 5 in the update to `54a74441f`

| Problem | In this update | Proposal |
|---|---|---|
| The same work done two times or lost | Only a prompt line stops a repeated teammate answer (`server/tagged-answer.ts:24-25`). A failed first `/new` message goes back to the right draft (`src/lib/drafts.ts:424-454`) | P1114, P1119 |
| State lost at a restart or a crash | The link of a `/new` send to its thread is in window memory (`src/lib/drafts.ts:424`). Layout settings are in one browser (`src/lib/composer-layout.ts:11-12`) | P1119, P1120 |
| One slow or stuck part blocks all the others | A tool name pattern froze the "Now" card (`src/lib/friendly-activity.ts:27`, fixed in `0cc72e480`) | P1118 |
| Flaky tests and a red main | Two feature commits broke the size test of `ChatView.tsx` (`scripts/testing/file-size-ratchet.test.ts:31`) | P1116 |
| "Busy" and races between bots | Two call starts raced (`src/components/CallView.tsx:200-205`, fixed in `7de9e2640`) | P1121 |
| Usage and cost numbers corrected | 999,500 tokens showed "1000k" (`src/lib/usage.ts:32-34`, fixed in `cfbd362e4`) | P124 (new fact) |
| A feature added, then removed or reversed | Quota rings in the chat header lived for one day (`9ec742870`, `556b87855`) | P1120 (option a) |
| None (a judgment call) | The Tab order does not follow the visual order of the composer buttons (`src/styles.css:4020-4024`) | P1120 |

## New proposals from the update to `68e42e6e61` (v0.1.198)

The research file has the section "Changes up to `68e42e6e61`
(v0.1.198)". Each line of the reference here is at `68e42e6e61`. The
Skill Burger has no step of [`README.md`](README.md) yet, so these
proposals go to the Skill Burger step when it comes. The main session
gives the P-numbers.

- **P1609 (decision, the Skill Burger step, refines P429 of
  [`skills.md`](skills.md), `bot-core`). A skill that holds a program waits
  for the person's card, at every level, and the run checks its hash.**
  P429 follows the reference: a bot's own skill write applies at once with
  Undo. A program is different, because a run of it acts. A create or a
  change of a program makes a card that shows the whole program. The store
  keeps the hash that the person approved. A run reads the program and its
  hash in one store read, and refuses a program whose hash is not the
  approved one, with a typed refusal.
  - **Problem in the reference:** a bot can write a program and run it in
    the same turn with no card at any level. Its own skill write applies
    at once (`server/direct-apply.ts:25-27`, `server/index.ts:13382`,
    `:13408-13412`). The person gets a card that is already applied, with
    an Undo and the program, after the program can run
    (`server/index.ts:11043-11054`, `:11090`). A Cloud turn of a guest or a
    webhook can write a program too, and a later turn of the owner can run
    it (`server/direct-apply.ts:3-5`, `:26`; P1464 of
    [`skills.md`](skills.md) raises the same exemption for the mark of the
    person's rules). The reference's own documents say
    that a card shows the whole program
    (`server/skill-burger/script/README.md:12-16`,
    `skills/script-burgers/SKILL.md:22-24`). At run time the program's
    sha256 is computed and not compared with anything
    (`server/skill-burger/script/skill.ts:30-32`,
    `server/skill-burger/runs.ts:127-131`). The release problem: "The
    approval model changed" (section 6 of `changelog.md`: "Changes of a
    bot to itself stop asking", v0.1.99, v0.1.115), here in v0.1.198, and
    "A secret or an access right in the wrong place" (section 5, v0.1.113
    "Web pages no longer get owner access") for the guest turn.
  - Options:
    - (a) Follow the reference: the program applies at once with Undo.
    - (b) This proposal: a card for each program, at every level. Full
      access can skip it only with a separate setting.
- **P1610 (plan, the Skill Burger step, `bot-core`). Each outward step of a
  program writes its intent before it acts.** Before a step acts, the
  runtime writes a row (run, step key, input hash, `started`) and its event
  in one transaction. After the step, it writes the outcome. At start, a
  row with no outcome becomes `unknown`, never `run again`. A run is a row
  with an owner and a lease, not a file that a take deletes. With the runs
  in the store, the run needs no seal and no seal key.
  - The seal key of the reference is also a release problem: when
    `seal.key` cannot be read or has another length, a new random key is
    written over it, and no paused run opens again
    (`server/skill-burger/script/state.ts:43-51`). This is "A file written
    over after a failed read" (section 5: v0.1.151, v0.1.190). The use
    count of the same release does it right: it does not write over a file
    that it cannot read (`server/skill-usage.ts:51`).
  - **Problem in the reference:** a program's run and its journal are
    written only when it pauses (`server/skill-burger/script/burger.ts:133-134`).
    A new run that stops before its first pause, or a resumed run that
    stops after its take (`burger.ts:194`) and before its next pause, is
    lost. Nothing records which steps ran, and a job started in that time
    runs on with no run to report to. The release problems: "The same work
    done or delivered two times, or lost" (v0.1.74, v0.1.186) and "State
    lost at a restart or a crash" (v0.1.24, v0.1.165).
  - Follow the reference for: no save while a step runs
    (`server/skill-burger/script/run.ts:256-272`), take once, and a replay
    that stops at a new path before a step runs again (`run.ts:108-122`).
  - Options:
    - (a) Follow the reference: save at a pause only.
    - (b) This proposal: a row before each outward step.
- **P1611 (plan, the Skill Burger step, with P1610). A step that timed out or
  was cut is `unknown`, and the program cannot call it again in the same
  run.** The run stops and gives the bot the step to check.
  - **Problem in the reference:** a step that timed out is journaled as a
    plain failure, "it ran out of time" (`run.ts:142-148`). The program can
    catch it and call the step again, and the first call may have reached
    the far side. A send can happen two times. The reference does it right
    for the start of a job only: "the job may have started: check before
    running it again" (`run.ts:175-178`). The release problem: "The same
    work done or delivered two times, or lost" (v0.1.190 "a steer that may
    already have landed isn't sent twice").
- **P1612 (plan, the Skill Burger step and the scheduler of step 15,
  `bot-core`). The end of a job wakes the bot.** A job is a row of the
  runtime (`running`, `finished`, `lost`, a deadline), written with its
  event. A watcher on the host side checks the running jobs at a capped
  interval, through a trait, and writes the end. Then the runtime queues a
  turn for the bot in the run's thread. The text of that turn comes from
  the stored row, never from the job output (AGENTS.md).
  - **Problem in the reference:** nothing wakes the bot when a job ends.
    The bot must call `run_workflow` again, and each call waits up to 25 s
    (`burger.ts:17`, `:61-76`). The README lists "Waking the bot when a job
    ends" under "Not yet" (`server/skill-burger/script/README.md:92`). The
    reference has a `check_back` tool that `vm.job` does not use
    (`server/drivers/agents-check-back-tool.ts:13-14`). The release
    problem: "A turn or a wait that does not end" (v0.1.182 "waits
    forever").
- **P1613 (plan, the Skill Burger step). Hard caps for the time of a step
  and the number of outward steps.** A step's time is the smaller of its
  request and 60 s. A run has a limit of outward steps. Past it, the run
  ends with a typed refusal that names the limit.
  - **Problem in the reference:** a step's own `timeoutMs` replaces the
    60 s with no upper bound (`run.ts:142`), and nothing counts the steps
    of a run (`run.ts:222-223`). A loop can do many sends from one program.
    The release problem: "A turn or a wait that does not end" (v0.1.15
    "hanging until the timeout", v0.1.71).
  - The number of the step limit is a judgment call. No release names it.
- **P1614 (plan, the Skill Burger step, `bot-core`). The args, the step
  outputs and the job outputs of a run pass through the one redaction
  function before the store write.** A shell step gets as environment only
  the args that it names.
  - **Problem in the reference:** each run arg is in the environment of
    each shell step (`run.ts:227`). The args, the journal and the snapshot
    go to the run file with no redaction (`server/skill-burger/script/state.ts:75`).
    The output of a job goes to the program, the run file and the bot with
    no redaction (`run.ts:93`, `server/drivers/agents-workflow-tool.ts:40`).
    The release problem: "A secret or an access right in the wrong place"
    (v0.1.101 secrets "no longer visible to a Codex bot's shell commands",
    v0.1.154 "masked only once the message is saved").
- **P1619 (plan, the Skill Burger step, a judgment call). Limits that
  agree, and an event when a run expires.** A job takes a timeout with a
  stated default and maximum. Its deadline ends it as `timed_out` and stops
  it. A run never expires before the deadlines of its jobs. When a paused
  run expires, the thread gets an event that the person can see.
  - **Problem in the reference:** a job's practical limit is the 2 h
    keep-awake (`server/cloud-computer-background.ts:19`). The run's limit
    is 24 h from its last save (`state.ts:16`, `burger.ts:166-168`). No
    limit caps the jobs of a run. A paused run is removed with no notice
    (`state.ts:61-71`), after the bot told the person that "resume ...
    picks it up within a day" (`burger.ts:72`). A judgment call: the
    closest release problem is "A turn or a wait that does not end"
    (v0.1.153, work "closes after three, instead of waiting forever").

## Changes up to `741b0e8684` (after v0.1.198)

The research file has the section "Changes up to `741b0e8684` (after
v0.1.198)". Each line of the reference here is at `741b0e8684`. This
update gives no new proposal.

- **P34 (the edit of a queued message):** a new fact. A queued item now
  also keeps `pointedRefs`, the chips of page picks and file comments
  (`server/steer-queue.ts:41-42`). The rows that the window gets still
  have only `{queueId, text, reason?, why?, sender?}` (`:107-115`). So the
  list of what an edit loses gets one more item on the server side. Our
  `edit_queued` changes only the text of the stored row, so the chips stay
  with the row. P34 stays as it is.
- **P1609 (a program waits for the card, and the run checks its hash):** a
  new fact. The resume of a paused run now looks up the skill again. A
  skill that is gone ends the run, and a skill that cannot be read keeps
  it (`server/skill-burger/runs.ts:144-158`). The lookup gives the
  current sha256, but the resume still runs `run.source`, the program as
  it ran, and compares no hash (`:149`, `:159`). So the "Problem in the
  reference" of P1609 stays: a changed program is not checked at resume
  either.
- **File comments and the Tab suggestion:** they follow the reference,
  and no step of [`README.md`](README.md) has them yet. Facts for the
  later window step: a comment is a typed item of `pointed` with its own
  conversation id, and the server refuses it in another conversation
  (`server/pointed.ts:51`, `:95`). The model gets the file, the place and
  the quote inside a records block, and the note outside it
  (`server/pointed.ts:60-70`). The Tab suggestion drops a line that ends
  with a colon (`shared/suggested-reply.ts:76-77`).

## Changes up to `551b3a887f` (v0.1.199 and after)

The research file has the section "Changes up to `551b3a887f` (v0.1.199
and after)". Each line of the reference here is at `551b3a887f`. This
update gives no new proposal.

- **P34 and the file comments:** a correction. The batch 24 section of the
  research file said that a send with file comments is never taken as the
  answer to a parked question. That is true for a direct send only. A
  queued send drains with no `app`, so the guard
  `!opts?.app?.pointed?.length` (`server/index.ts:7552`) does not see its
  comments (`server/index.ts:7015-7020`). The drained prompt holds the
  comment block (`server/index.ts:7145`), and `coordinator.answer` gives
  it all to a parked hand-off (`server/runtime-coordinator.ts:658-663`).
  So a queued message with comments can be used up as an answer and start
  no turn. Our `edit_queued` and the drain
  of a queued row read the comments from the stored row, so the guard of
  the answer check sees them. The proposal is in
  [`queue-and-steer.md`](queue-and-steer.md) (batch 25, engines worktree).
- **P1609:** no change. The resume still runs the saved `run.source`
  (`server/skill-burger/runs.ts:159`). The direct apply of a bot's own
  skill moved: `server/index.ts:13382` is `:13435`, and `:13408-13412` is
  `:13461-13465`. `:11043-11054` is `:11042-11053`.
- **P123:** a fact. `turn.started` now carries an optional `engineStart`
  (`packages/phone-protocol/src/runtime-events.ts:53-57`), set only by the
  Claude driver. It still carries no time. The open risk of D20 stays.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the section "Changes up to `3597bf62b6` (v0.1.200
and v0.1.201)". Each line of the reference here is at `3597bf62b6`.

- **P34 and the file comments:** the gap of the batch 25 correction is
  still there, and it now also covers a `page` from the person's browser
  (`72ec5f7865`, v0.1.201). The direct send has a new guard
  `!opts?.app?.attachedPage` (`server/index.ts:7542`), but the queue
  entry has no field for it (`server/steer-queue.ts:20-50`), and the drain
  passes no `app` (`server/index.ts:7005-7010`). The cites of the batch 25
  correction moved: `:7552` is `:7542`, `:7015-7020` is `:7005-7010`,
  `:7145` is `:7135`, and `runtime-coordinator.ts:658-663` is `:658-662`.
  P1882 below covers the page and the picks too.
- **P1609:** no change for the resume. The direct apply moved:
  `server/index.ts:13435` is `:13391`, and it now calls
  `skillImportApplies`, which gives null only for a skill from an MCP
  server (`server/direct-apply.ts:32-34`, `abb4627265`). A bot's own skill
  write still applies at once. The applied path `:13461-13465` is
  `:13428-13432`, and `applyOwnStagedSkill` `:11042-11053` is
  `:11033-11044`.
- **P123:** no change. `engineStart` is now at
  `packages/phone-protocol/src/runtime-events.ts:58-59`.

### P1882 (step 8, with P34). The kind of a send is stored with the send, and every answer check reads it there

- **Problem in the reference:** the facts that a send carries a page from
  the browser or a pick live only in the `app` object of the request.
  The direct path checks them before a line is used up as an answer
  (`server/index.ts:7542`; `server/routes/bot-messages.ts:332`, `:334`).
  A queued send keeps the chips (`pointedRefs`) but not `attachedPage`
  (`server/steer-queue.ts:20-50`), and the drain passes no `app` at all
  (`server/index.ts:7005-7010`). So a queued message with a page, a pick
  or a file comment can be taken whole as the answer of a parked hand-off
  (`server/runtime-coordinator.ts:658-662`) and start no turn. The e2e
  test of the page covers an idle thread only
  (`server/runtime-coordination.e2e.test.ts:272-297`). The release
  problem: "The same work done two times, or lost" of section 5 of
  [`changelog.md`](../research/changelog.md). `72ec5f7865` added
  `attachedPage` so that a page "is not dropped" as an answer on the
  direct path (commit message), but not on the queued path.
- Proposal: a send has one stored field `attached: Vec<SendPart>` in
  `bot-protocol` (`FileComment`, `PagePick`, `BrowserPick`,
  `BrowserPage { with_content: bool }`, `Tab`). The core writes it on the
  message row in the same transaction as the row and the queue event. The
  answer check is one pure function `may_answer_parked(&Message) -> bool`
  in `bot-core`. The direct path and the drain both call it with the
  stored row, so a queued send and a direct send give the same result.
- Why: better than the reference. One stored field replaces four places
  that must agree (the route, `DirectApp`, the queue entry, the drain).
  A test with the fake driver can queue a send with a page behind a busy
  turn and a parked question, and check that the question still waits.
- Crates: `bot-protocol` (`SendPart`), `bot-core` (the row field, the
  pure check, the test), `bot-store` (the column).
- Source: `server/direct-send.ts:8-17`; `server/routes/bot-messages.ts:326-359`;
  `server/index.ts:7005-7010`, `:7135`, `:7193-7203`, `:7542`;
  `server/steer-queue.ts:20-50`, `:253`; `server/browser-page.ts:28-46`.

### P1883 (step 8). One rule decides if a send is the person's own words

- **Problem in the reference:** one function uses two rules for the same
  question. A typed stop counts as an app's words when the send has any
  `app` but the tab alone (`fromApp: Boolean(app) && !app?.onlyTab`,
  `server/index.ts:7132`; `server/host/person-stop.ts:71`). Person first
  counts every send but an app's own words (`!app?.fromApp`,
  `server/index.ts:7135`). Before `e6447a8aed` the second rule was `!app`,
  the same as the first. The commit changed one rule and left the other.
  So "stop" with a pick or a file comment goes first in the queue as the
  person's own line, but does not stop the work. The release problem: a
  feature changed in one place and not in the other ("A feature added,
  then removed or reversed", section 5 of
  [`changelog.md`](../research/changelog.md)). Derived from the code.
  Nobody ran it.
- Proposal: `bot-core` has one function `fn origin(send: &Send) ->
  SendOrigin` with the variants `PersonTyped`, `PersonWithContext` and
  `App`. The stop check, the queue order and the answer check of P1882 each
  match on `SendOrigin`. The compiler then shows each place when a variant
  is added. A context (a pick, a comment, a page) never changes who wrote
  the words.
- Why: better than the reference. The person's "stop" stops the work
  whatever chips the send carries, and the queue order and the stop agree.
- Crates: `bot-core` (the function and the tests with the fake driver).
- Source: `server/index.ts:7132`, `:7135`, `:7187`, `:7202`;
  `server/host/person-stop.ts:69-83`; `server/routes/bot-messages.ts:358-359`;
  `server/direct-send.ts:8-17`.
