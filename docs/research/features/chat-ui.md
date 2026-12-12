# Chat UI: the streamed reply, the live status and the parts around them

Feature row of [`../reference-features.md`](../reference-features.md):
"`chat-ui.md`: streamed replies, the thinking timer, the live step status and
the "Now" card, usage details, a queued message that can be edited, the
inspector, the tool rows, the Skill Burger card, code blocks on a phone".
Document of the reference: `docs/verification/chat-ui.md`. Parts 23 and 40 of
[`../README.md`](../README.md). Step 7 of [`../../plan/README.md`](../../plan/README.md).

Read on 2026-11-24 at commit `ad27f0716` of the reference project. All paths
are in the reference project unless a line says "ours". The `enterprise/`
directory was not opened. Six subagents read the files. The main session
checked the key facts against the code (section 9 lists what it did not
check).

**Updated on 2026-12-01 to commit `54a74441f`** (the tag of the release
v0.1.190). This file is correct at `54a74441f` for the changes that the
section "Changes up to `54a74441f` (v0.1.190)" names. That section gives its
line numbers at `54a74441f`. The section "Changes up to `fa1a92378` (after
v0.1.187)" covers only the Skill Burger. The other line numbers stay at
`ad27f0716`, except a line marked "(v0.1.190)". The commits from
`ad27f0716` to `fa1a92378` that do not change the Skill Burger are not read
yet.

**Updated on 2026-12-06 to commit `68e42e6e61`** (the tag of the release
v0.1.198). Three readers read the commits, and the lead checked nine key
claims against the code (nine match). The section "Changes up to
`68e42e6e61` (v0.1.198)" covers only
the three Skill Burger commits of the range `2bd09a761d..68e42e6e61`:
the script Skill Burger, `vm.job` and the call that counts a use. Its line
numbers are at `68e42e6e61`. The Skill Burger changes from `54a74441f` to
`2bd09a761d` (21 files) are not read for this file. The other line
numbers keep their commit.

**Updated on 2026-12-08 to commit `741b0e8684`** (upstream main of
2026-12-07, after the tag v0.1.198). Only the range
`68e42e6e61..741b0e8684` was read, in the section "Changes up to
`741b0e8684` (after v0.1.198)": comments on files, the Tab suggestion and
the resume of a paused script run. Its line numbers are at `741b0e8684`.

**Updated on 2026-12-09 to commit `551b3a887f`** (upstream main of
2026-12-08, after the tag v0.1.199 `e096d48b4c`). Only the range
`741b0e8684..551b3a887f` was read, in the section "Changes up to
`551b3a887f` (v0.1.199 and after)". No commit of the range changes the
backend of this feature. That section has the moved lines and one
correction of the batch 24 section.

This file adds to three earlier files, which read the reference at `3aec210`:

- [`event-bus-fold.md`](event-bus-fold.md), sections 3.13 to 3.16 and 5. This
  file adds:
  - the gap flag in full, and the redaction gaps of live text.
  - the streaming Markdown files that batch 2 did not read
    (`markdown-stream-blocks.ts`, `markdown-stream-pieces.ts`, `CodeBlock.tsx`),
    and the fade of a streaming block.
  - the live step on the server (`live-steps.ts`, `step-summary.ts`).
  - the timer and the "Now" card.
  - the driver tests of a live reply, and the Inspector.
- [`chat-turns.md`](chat-turns.md), section 5. This file adds the full rule
  for when the status line shows and hides, and what clears a turn that does
  not end.
- [`queue-and-steer.md`](queue-and-steer.md), sections 3.8 and 5.2. This file
  checks the edit again at `ad27f0716` and adds what an edit loses.

It does not repeat what those files say. Section 9 lists each statement of
them that is now wrong.

## 1. In short

The chat view shows a reply word by word while the engine writes it. Under
the reply, a status line says what the bot does now ("Working · 1m 12s ·
Writing index.html · 14 KB"). A click on that line opens a small card with the
last steps of the turn. When the turn ends, the stored message replaces the
live words, and the status line disappears.

The reference keeps all of this state in the window, in three small stores
outside the main app store. The server sends live frames that it never stores.
The window draws them, then swaps them for the stored rows. Most of the
problems that this file finds are in that swap. Two kinds are frequent:

- The window shows a state before the server stores it.
- A state stays on screen when the end frame does not come.

Special terms, explained one time:

- **Live frame**: one message from the server to the window on the event
  stream (SSE). A `runtime` frame carries one runtime event. (v0.1.190: a
  direct web browser gets the frames on a WebSocket. See item 12 of the
  section "Changes up to `54a74441f`".)
- **Delta** (`content.delta`): a small piece of new reply text. The window
  adds it to the live text.
- **Item**: one message of the bot inside a turn. A turn with tools can have
  more than one. The server gives each item an id (`itemId`).
- **Live row**: the bubble that shows an item before the server stores it.
  Its id starts with `live:`.
- **Last-word hold**: the window shows the live text only up to the last
  space or line break. A word shows when the space after it arrives.
- **Gap**: the event stream connected again and the server could not send
  the frames that the window missed.
- **Status line** (`TurnPresence`): the line under the transcript while a turn
  runs. It has a lead word, the timer and a phrase.
- **Thinking timer**: the time since the turn started, on the status line.
- **Step**: a short phrase for one tool call, made on the server, for example
  "Running pnpm test".
- **"Now" card** (`NowCard`): the card that opens from the status line. Its
  title is "What {name} is doing". It lists the last four steps and the last
  output lines of a command.
- **Quiet part**: a sign of life for a long tool call, for example "busy, no
  output yet".
- **Queued message**: a message that the person sent while the bot was busy.
  It waits above the composer until the turn ends.
- **Usage details**: the token counts and the cost of a thread, in the
  tooltip of the "Usage" row of the chat menu.
- **Inspector**: a side panel with three tabs (Run log, Events, Raw) for one
  thread.
- **Tool rows**: the chips in the transcript for each tool call. A setting
  (`showToolCalls`) shows or hides them.
- **Skill Burger**: a card in the corner of the chat. After a run of two or
  more steps, it saves the run as a workflow skill. It replaced the "This
  run" card on 2026-11-23.
- **Headless-browser driver**: a test script that opens the real window in a
  Chrome without a screen and clicks it.

## Changes up to `fa1a92378` (after v0.1.187)

This file was read before at `ad27f0716` (2026-11-24). That commit is older
than `238f2c67e` (v0.1.187). The 1,085 commits from `ad27f0716` to
`238f2c67e` are not read for this file yet.

This file owns the Skill Burger (see section 1 of
[`skills.md`](skills.md)). From `238f2c67e` to `fa1a92378`, 11 commits
change the Skill Burger. All are fixes to the server part. None changes the
card in the window. Line numbers are at `fa1a92378`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| When the person removes a case of a decide step, the steps of a decide step nested in that case are removed too | `656dd9dda` | after v0.1.187 | `server/skill-burger/edit.ts:58-66` | none: new fact, recorded here |
| A shell step on a cloud computer follows a detached command with `exec_status` (`wait_seconds` 20) until it ends. An unknown exit code, a lost status or a changed process id fails the step. A timeout says "the cloud command may still be running" | `6f08f16f8` | after v0.1.187 | `server/skill-burger/executors.ts:172-210`, `server/skill-burger/runner.ts:310-312` | none: new fact, recorded here |
| Input renames are applied in one pass from a map, so a swap of two names works. Two inputs with the same final name are refused | `742edb655` | after v0.1.187 | `shared/skill-burger/draft-view.ts:126-143`, `:159-169` | none: new fact, recorded here |
| The `replies` output of a delegate step is keyed by the saved part, not by the current bot name. A later step that reads a reply still works after the teammate changes | `7ca9c0207` | after v0.1.187 | `server/skill-burger/runner.ts:430` | none: new fact, recorded here |
| A rename that makes a step field longer than its limit gets an error that names the renames and the field | `967883b92` | after v0.1.187 | `shared/skill-burger/draft-view.ts:178-188` | none: new fact, recorded here |
| Browser `check`, `close` and `tabs` (other than action `list`) are steps, not observations. A saved workflow repeats them | `eb0333a47` | after v0.1.187 | `shared/skill-burger/layers.ts:94-95`, `:317` | 3.16 (line numbers only) |
| Two delegate calls are grouped into one step only when both are consult calls or both are work calls | `5c376a7ae` | after v0.1.187 | `shared/skill-burger/layers.ts:510-520` | 3.16 (line numbers only) |
| When the person skips every part of a delegate step, the step ends `skipped` and the run continues | `ebc4b33d6` | after v0.1.187 | `server/skill-burger/runner.ts:296-303` | none: new fact, recorded here |
| A recorded delegate message that equals an earlier result is saved as a reference to that result. A replay sends the current result | `937b688ab` | after v0.1.187 | `shared/skill-burger/draft.ts:307-311` | none: new fact, recorded here |
| One function, `browserLook`, decides what a browser observation is, for the layers and for the "looked" check | `ef57a409e` | after v0.1.187 | `shared/skill-burger/layers.ts:95`, `:317`, `:448` | none: new fact, recorded here |
| The file step refuses a name that is not an ordinary file: a Windows device name such as `NUL`, or `name:stream`. It uses `unsafeFileNameProblem` of the skill folder (see [`skills.md`](skills.md)) | `74120337c` | after v0.1.187 | `server/skill-burger/executors.ts:12`, `:17`, `:30-32`, `server/skill-folder.ts:24-29` (v0.1.190: `8675e2cf7` moves the function to `electron/skill-folder-plan.mjs:12-15`, and `server/skill-folder.ts:13` exports it again) | none: new fact, recorded here |

The lines in 3.16 and in section 2 for `shared/skill-burger/layers.ts`
were read at `ad27f0716`, when the file had 506 lines. At `238f2c67e` it has
561 lines and `burgerWorthy` is at `:561`. That move is in the unread gap.
After v0.1.187, `eb0333a47` and `5c376a7ae` add 2 lines, so `burgerWorthy`
is at `:563`. (v0.1.190: `8f69903bb` adds 1 line, so `burgerWorthy` is at
`:564`. See item 11 of the section "Changes up to `54a74441f`".)

The commit `c6e6a5b1a` changes the text that a turn gets for an attached
file (see [`bot-attachments.md`](bot-attachments.md), section "Changes up to
`fa1a92378`"). This file does not describe that text, so this file has no
change for it.

The report of the skills group (`.research/skills.md`, not tracked) has the
notes for each Skill Burger commit.

## Changes up to `54a74441f` (v0.1.190)

This section covers the range `fa1a92378..54a74441f`, the release v0.1.190
(tag `54a74441f`). It gives the net change of the range: a change and its
revert in the range are not recorded. Line numbers in this section are at
`54a74441f`.

The readers of this file read it at `ad27f0716`, which is older than
`238f2c67e`. The section above read only the Skill Burger commits from
`238f2c67e` to `fa1a92378`. The other commits from `ad27f0716` to `fa1a92378` are not read
for this file yet. They belong to the catch-up batch.

Two readers read the commits of the chat window and the composer. Three
other readers sent their findings for this file. These lines of the release
note are about this file:

- "`/new` in a bot chat opens a fresh conversation" and "`/new <text>`
  starts it with that message".
- "Plan usage as bars or one ring".
- "Ask a bot to reorder the message box's buttons".
- "The browser panel keeps the page's shape as it resizes, with its toolbar
  below".
- "Tag a teammate in a bot's chat, and its answer shows there under its own
  name".

### The changes

1. **A tagged teammate's answer shows in the chat under its own name**
   (`8f69903bb`, `b1dff201a`, `4a86e7375`).
   - The person tags a teammate in a bot's 1:1 chat, and the bot asks that
     teammate with a consult hand-off. When the hand-off ends, the server
     writes a `kind: "text"` row with `from` set to the teammate. Before, it
     wrote a folded `kind: "activity"` row (`server/tagged-answer.ts:11-22`,
     `server/index.ts:3911-3932`).
   - All these conditions must be true, else the old activity row stays
     (`server/tagged-answer.ts:18-19`, `server/index.ts:3917`):
     - The parent hand-off is not in a room, and it is not a nested
       hand-off.
     - The teammate is not the asker.
     - The mode is `consult`, and the status is `completed`.
     - The stored text of the person tagged the teammate.
   - The server redacts the text and does not cut it
     (`server/tagged-answer.ts:19`).
     The old activity row cuts its output at 2,000 characters
     (`server/index.ts:3926-3927`).
   - A prompt line tells the bot that the answer already shows, and asks it
     not to repeat it (`server/tagged-answer.ts:24-25`).
   - The window draws the name label of the teammate above a bot row from
     another bot. The bot of the chat gets no label (`teammateNamed`,
     `src/components/RoomClusterLabel.tsx:70-74`). `ChatView` uses it at
     `src/components/ChatView.tsx:689-707`.
   - Problems of section 5: "The same work done two times" is less likely.
     But only a prompt line asks the bot not to repeat the answer. "A secret
     in the wrong place": the server redacts the new row as it redacts the
     old row. The full feature belongs to `mentions.md` and
     `bot-coordination.md` (other worktrees).
2. **Regenerate is only on this bot's own last answer** (`4a86e7375`,
   `ae4502ee3`, `0ece86286`).
   - `regenerateTarget` walks back from the end. It returns the last bot
     text row that has no `from`, or whose `from.botId` is this bot. It
     skips a teammate's text row. After it skips one, a line of the person
     stops the walk with no target. Thus the request that a teammate
     answered has no Regenerate (`src/lib/turn-tail.ts:31-43`).
   - `ChatView` uses it for the Regenerate row (`ChatView.tsx:783-786`).
     `0ece86286` changes only the comment.
   - Problems of section 5: none.
3. **The chat view stays under its size limit** (`2bfef922c`, `101cb9e27`,
   `ae4502ee3`).
   - A test caps `src/components/ChatView.tsx` at 1,180 lines
     (`scripts/testing/file-size-ratchet.test.ts:31`). `8f69903bb` left the
     file at 1,186 lines, and `4a86e7375` at 1,191 lines. These commits move
     the name label and the Regenerate rule out of the file. The file has
     1,180 lines at the tag.
   - `101cb9e27` changes the label from a component back to a plain
     function. A wrapper component adds a new element above each bubble,
     and React then mounts each bubble again.
   - Problems of section 5: "Flaky tests and a red main": these commits fix
     a size test that the feature commits broke.
4. **An unpaired display math fence shows as text** (`741345468`).
   - `normalizeMathDelimiters` counts the `$$` fences after its rewrites.
     When the count is odd, it escapes the last fence
     (`src/components/ChatMarkdown.tsx:566-571`). Before, the math parser
     took the rest of the message as one math block, and a parse error
     painted all of it red.
   - The function protects code before the count, so a fence in code does not count
     (`ChatMarkdown.tsx:551-560`).
   - This is the release-note line "an unfinished math block no longer turns
     the rest of a reply red".
   - Problems of section 5: none.
5. **A long tool name no longer stops the status line** (`0cc72e480`).
   - `toolService` finds the outside service in an MCP tool name with
     `/^mcp__([^_]+)__(.+)$/` (`src/lib/friendly-activity.ts:27`). The old
     pattern had a nested group. A long name that starts with `mcp__` and
     has no second `__` made the pattern try again and again, and the "Now"
     card stopped painting (commit message).
   - Simple mode uses the service in its phrase "Working in {service}"
     (`friendly-activity.ts:99-100`).
   - Problems of section 5: "One slow or stuck part blocks all the others":
     fixed. One pattern on the draw path froze the window.
6. **A token count of 999,500 or more shows "1M", not "1000k"**
   (`cfbd362e4`). `formatTokens` rounds first, then picks the unit
   (`src/lib/usage.ts:32-34`).
   - Problems of section 5: "Usage and cost numbers corrected": a display
     fix.
7. **`/new` opens a fresh conversation** (`e7d05507d`, `b59f722bc`,
   `646196e21`, `c4d55f773`).
   1. `/new` at the start of the text, in any case, is the command. The text
      after it is the first message (`src/lib/composer-commands.ts:50-59`).
   2. The `/` menu shows `/new` only in a started bot thread: not a room,
      not the blank new chat, and with one or more visible messages
      (`src/components/use-composer-thread-command.tsx:11-13`,
      `src/components/Composer.tsx:308`).
   3. A bare `/new` clears the box and its files. In a started bot thread,
      it also opens the blank new chat. In a blank thread or a room, it only
      clears the box (`use-composer-thread-command.tsx:58-63`,
      `Composer.tsx:313`).
   4. `/new <text>` in a room is an ordinary room message
      (`use-composer-thread-command.tsx:43-44`).
   5. `/new <text>` in a bot chat goes through the normal send. The text
      after `/new` is the message, and the files of the draft go with it
      (`Composer.tsx:595`). In a started thread, the window opens the blank
      chat and sends the message to it (`Composer.tsx:599`, `:628-631`).
      The send drops the reply target of the old thread
      (`Composer.tsx:608-609`).
   6. A failed first send of a blank chat now goes back to the conversation
      that it made, not to the blank chat. When the blank chat makes its
      conversation, the window records the send id and the new thread id
      (`src/state/new-chat.ts:112-114`, `src/lib/drafts.ts:424-429`). On a
      failure, the window puts the words back in the draft of that
      conversation. If the person already typed there, the failure goes to
      the outbox beside the typed text (`drafts.ts:431-454`).
   7. The record of step 6 is a map in the memory of the window
      (`drafts.ts:424`). A successful send leaves its entry in the map.
   - The blank chat starts on the last model that the person picked in a
     thread, when that model can run (`src/state/new-chat.ts:37`,
     `26032f807` and `580ed23e2`, owned by another worktree).
   - Problems of section 5: "The same work done two times, or lost": fixed
     for a failed first message. "State lost at a restart": added, because
     the map of step 7 is lost at a reload.
8. **A bot can show the plan usage as one ring, and reorder the composer
   buttons** (`556b87855`).
   1. The window preference `appearance.usageIndicator` is `"bars"` (the
      default) or `"ring"`
      (`packages/phone-protocol/src/app-settings-ids.ts:55`). The window
      keeps it in `localStorage["omb-usage-indicator"]`
      (`src/lib/composer-layout.ts:11`, `:43-50`).
   2. With `"ring"`, the usage beside the model is one ring. A click on the
      ring opens Settings > Spending and does not open the model menu
      (`src/components/EngineUsage.tsx:233-234`, `:252-256`).
   3. Settings > Appearance has a "Usage" select only in Advanced mode
      (`src/components/AppearanceSelectRows.tsx:72-91`).
   4. The window preference `appearance.composerOrder` is a list of `stop`,
      `context`, `mic`, `call` and `send`, each one time at most
      (`app-settings-ids.ts:54`). A bad list reads as the usual order
      (`composer-layout.ts:53-62`).
   5. Only a bot changes the order, through `app_settings`. Settings has no
      row for it (`server/app-settings/registry.ts:173-175`).
   6. The window applies the order with the CSS `order` property. The DOM
      order of the buttons does not change (`composer-layout.ts:68-74`,
      `src/styles.css:4020-4024`, `Composer.tsx:943`).
   7. `DESIGN.md` now names these two looks as an exception to "No new
      settings" (`DESIGN.md:64-67`).
   - `9ec742870` added quota rings to the Advanced chat header, and
     `556b87855` removed them in the same release. The net change is none.
   - The goals bar of the chat now shows only in Advanced mode
     (`ChatView.tsx:1047`). That bar belongs to `goals.md`.
   - Problems of section 5: "A feature added, then removed": the header
     rings lived for one day.
9. **The person can close the dictation warning** (`ef1152cc3`). The warning
   that dictation is off has a close button
   (`src/components/Composer.tsx:730-731`,
   `src/components/DismissWarning.tsx:7-13`,
   `src/lib/use-composer-dictation.ts:102`). The microphone note of a call
   has the same button. A closed note stays hidden until the text of the note
   changes (`src/components/CallView.tsx:852`). No research file
   cited these files, so this file records the change.
   - Problems of section 5: none.
10. **The status line uses one shared clock** (`2f8dffd9b`).
    - The parts "last output {count} min ago" and "nothing new for {count}
      min" read `useSharedClock(15_000)`
      (`src/components/TurnPresence.tsx:63-73`). The shared clock keeps one
      interval for all its users and does not tick while the window is
      hidden (`src/lib/shared-clock.ts:20-56`).
    - The Skill Burger card now loads only when the chat shows it
      (`src/components/lazy-views.tsx:14`, `ChatView.tsx:66`).
    - Problems of section 5: "Memory and the number of processes": fewer
      timers. The window does less work while it is hidden.
11. **The Skill Burger reads a tagged answer as a teammate reply**
    (`8f69903bb`). `repliesIn` takes each `phase: "result"` row, of any
    kind, as the reply of a delegate step. The text comes from
    `message.text` when the row has no tool output
    (`shared/skill-burger/layers.ts:491-496`). A test shows that a run with
    a text row gives the same layers as a run with the old activity row
    (`shared/skill-burger/delegation.test.ts:53-59`). `burgerWorthy` moves
    to `layers.ts:564`.
    - Problems of section 5: none.
12. **A web browser gets the live frames on a WebSocket** (`087b3a950`,
    `0b5948099` and later commits of the range).
    - A direct web browser opens a WebSocket first. The desktop app, a relay
      link and a page on a loopback address keep the event stream (SSE)
      (`src/lib/websocket-events.ts:3-9`, `src/lib/live-events.ts:190`).
    - The socket must send `hello` in 3,000 ms (`live-events.ts:253`,
      `:368`, `:376-386`). When a socket never sends it, the window uses the
      event stream for good. It does this at once when no socket worked
      before, else after three misses in a row (`live-events.ts:236-251`).
    - Each frame still goes to `tapLiveFrame` before the store
      (`live-events.ts:158-168`, `:440`). The live reply and the status line
      do not change.
    - `0b5948099` forced a pairing page in a direct browser. The range
      reverts it, so this file does not record it.
    - Problems of section 5: "One slow or stuck part blocks all the others":
      a socket that does not answer does not stop the feed. The full
      feature belongs to `event-bus-fold.md` and `chat-streaming.md`.
13. **The latest call choice wins** (`7de9e2640`). Before a new call
    starts, the window cancels each Live call start of another bot that
    still waits (`src/components/CallView.tsx:200-205`). A Live start that
    waits for its conversation then does not open a call after the person
    started a call with another bot.
    - Problems of section 5: "'Busy' and races between bots": fixed for two
      call starts.
14. **The browser panel keeps the shape of the page** (`b79d4e988`,
    `1b1df7079`).
    - `fitBrowserPage` picks a page shape from the panel width: 9:16 below
      560 px, 1:1 from 560 px to 879 px, and 16:9 from 880 px. It fits the
      largest such box in the space (`src/components/browser/page-size.ts:3-8`,
      `src/components/BrowserPanel.tsx:403-404`).
    - The notices are above the page, and the toolbar is below it
      (`BrowserPanel.tsx:400-402`, `:445`). Its menus open upward and
      scroll. Their height is the room above the first menu button
      (`BrowserPanel.tsx:113-129`).
    - No research file cited the browser panel, so this file records it.
    - Problems of section 5: none.

### Commits that change no research file

- `4c98d6944`: a path in the reference's own `docs/verification/mentions.md:26`.
- `0ece86286`: a comment only (item 2).
- `133797902` (owned by another worktree) adds a voice speed. In this file
  it moves only lines: `ChatView.tsx` gives each bubble its `playbackRate`
  (`ChatView.tsx:811-812`).

### Line numbers that this range moves

The older sections now give the line at `54a74441f` where this range moved
a cited line. Each such line says "(v0.1.190)". The files are these:

- `src/components/TurnPresence.tsx`: -9 lines after line 82 of
  `ad27f0716` (the file did not change in the gap).
- `server/steer-queue.ts`: +15 lines after line 61 (no change in the gap).
- `src/lib/usage.ts`: +1 line after line 31 (no change in the gap).
- `src/lib/spoken-reply-stream.ts`: +2 lines before line 49 (no change in
  the gap).
- `src/components/ChatMarkdown.tsx`: +11 lines after line 565 of
  `ad27f0716`. The gap moved it by +5, and this range by +6.
- `src/styles.css`, `server/store.ts`, `src/App.tsx`, `DESIGN.md` and
  `src/lib/live-events.ts`: the gap moved part, and this range moved part.
- `src/components/ChatView.tsx` has 1,180 lines before and after this range,
  and no line moves in this range. Its citations in this file are at
  `ad27f0716`. The gap moved them, so the catch-up batch corrects them. The
  same is true for `src/state/store.tsx` and most of
  `src/components/Composer.tsx`.

## Changes up to `68e42e6e61` (v0.1.198)

This section covers the commits of the range `2bd09a761d..68e42e6e61`
(batch 22) that change the Skill Burger. All three are in the tag
v0.1.198. Each line number in this section is at `68e42e6e61`. Two readers
read the commits and the changed files, and a third read the use count.
The lead checked nine key claims against the code, and all nine match.

The commits from `54a74441f` to `2bd09a761d` that change the Skill Burger
are not read for this file. They change 21 files of `server/skill-burger/`
and `shared/skill-burger/` (for example `9c1c3062ab`, desktop actions as
typed steps, and `e5a5bee2b0`, connected-app answers as an event stream).
This section describes only what the three new commits add.

| Commit | Tag | What it does |
|---|---|---|
| `8dc33b5f14` | v0.1.198 | Script Skill Burgers, on by default: a skill can hold a short program that `run_workflow` runs by name (#8736) |
| `9c201caf8e` | v0.1.198 | `vm.job`: a program starts a long command on a cloud computer, and the run waits for it (#8754) |
| `00fe3defab` | v0.1.198 | The Skills library counts each use. `run_workflow` reports each run that starts (#8711). [`skills.md`](skills.md) has the count |

### 1. What a script Skill Burger is

A script Skill Burger is a second kind of Skill Burger. The first kind is
still the recorded run, which the card saves as a skill with
`workflow.json`.

- **The data.** A script Skill Burger is an ordinary skill of the bot. Its
  file `references/script.md` holds exactly one fenced ```` ```js ```` or
  ```` ```javascript ```` block (`server/skill-burger/script/skill.ts:9-33`).
  - The file is at most 32 KiB.
  - It must be a regular file. `lstat` refuses a symbolic link.
  - No block, two blocks or an empty block is refused
    (`script/burger.test.ts:36-48`).
  - `readScriptSkill` returns the source and its sha256 (`skill.ts:30-32`).
- **The interpreter.** A program runs in psychoscript 0.12.0, a confined
  JavaScript interpreter. Its runs can be saved as bytes and resumed in
  another process (`script/README.md:7-8`). The version is pinned exactly
  (`package.json:137`). psychoscript is MIT and uses the parser acorn, also
  MIT. `NOTICE:65-69` credits both.
- **How a bot saves one.** The bundled skill `script-burgers` teaches it:
  `skill_manage` with `action: "create"` and the reference
  `references/script.md` (`skills/script-burgers/SKILL.md:17-20`). Its
  manifest has `defaultEnabled: true` and trigger terms such as "for each
  email", "loop over" and "save this as a script"
  (`skills/script-burgers/manifest.json:2-21`).
- **How it runs.** `run_workflow` with the skill's name and `args`.
  The route `/api/internal/skill-burgers/run` first looks for a recorded
  Skill Burger with `findWorkflowSkill`. A recorded one with the same name
  wins (`server/skill-burger/runs.ts:124`). Only when there is none does
  the route ask `deps.scripts(botId, name)` (`runs.ts:127`).
  - No skill: HTTP 404, "No Skill Burger named ..." (`runs.ts:128`).
  - A broken program: HTTP 422 with the reason (`runs.ts:129`).
  - `server/index.ts:11885` wires `scripts`. It reads the file of a skill
    that is on for the bot (`enabledSkillFile`), with the assigned library
    skills when the library is on.
- **The tool text.** The description of `run_workflow` adds: "Also runs a
  skill whose references/script.md holds a program; see script-burgers."
  (`server/drivers/agents-workflow-tool.ts:70`). In the goldens, only the
  bytes and the sha256 of each profile change. No tool is added or removed.
- **On by default.** There is no new flag. Script Skill Burgers are on
  when `OMB_SKILL_BURGER` is not `"0"`, the same switch as `run_workflow`
  (`server/drivers/agents-catalog-profile.ts:58`,
  `server/drivers/agents-catalog.ts:897`). The route itself does not read
  the switch (`runs.ts:115-149`).

### 2. What a program may and may not call

The host gives the program these globals, and no others
(`script/run.ts:224-243`):

| Call | What it does |
|---|---|
| `step.shell(id, {command, cwd?, stdin?, where?})` | A command in the bot box, or on the cloud computer with `where: "vm"`. The run's args are the environment of each shell step (`run.ts:226-230`) |
| `step.app(id, {app, tool, args, account?})` | A connected-app tool (`run.ts:231-234`) |
| `step.browser(id, {url, where?})` | Only `http` and `https` addresses. Another scheme is a failure (`run.ts:235-238`) |
| `step.file(id, {path, content})` | A file in the folder of the conversation (`run.ts:239`) |
| `ask.ai(id, ...)`, `ask.decide(id, ...)` | A question to the bot. The run pauses |
| `vm.job(id, {command, label?})` | A long command on the cloud computer (item 6) |
| `args` | The object that `run_workflow` got (`run.ts:336`) |

- The steps run through the same executors as a recorded Skill Burger
  (`runs.ts:102-108`). The README says that they get the connectors gate,
  the bot box, the cloud computer route and the folder of the
  conversation (`script/README.md:23-25`).
- A bot-computer shell step runs in the bot box directly
  (`server/skill-burger/executors.ts:121-131`, `:339`). It does not go
  through the command approval of the engine.
- `fetch`, `require("fs")`, `process.env`, `eval` and `new Function` all
  fail, and no executor is called (`script/run.test.ts:146-152`).
- `Date.now()` works in the program (`run.test.ts:134`). The skill tells
  the bot not to branch on it, and to pass dates in `args`
  (`skills/script-burgers/SKILL.md:74-75`). A replay finds a program that
  takes another path (item 5).

### 3. The limits

| Limit | Value | Where |
|---|---|---|
| One step | 60 s by default | `run.ts:18`, `:142` |
| One run | 15 min of active time, over all resumes. Time saved and waiting on the bot does not count | `run.ts:19-20`, `:223` |
| Output | 512 KiB | `run.ts:21`, `:223` |
| A paused run | 4 MiB. Over it, the run ends with `SaveFailed` | `run.ts:22`, `:294-298` |
| The program | 32 KiB | `skill.ts:9-33` |
| A paused run on disk | 24 h | `script/state.ts:16` |

- The 60 s is only a default. A step with its own `timeoutMs` replaces it,
  and nothing caps that value (`run.ts:142`). The run limit can still stop
  it. Whether psychoscript counts the time of a host call in the 15 minutes
  is not verified. So a large `timeoutMs` may keep the `run_workflow` call
  open for more than 15 minutes.
- Nothing counts the steps of a run. A loop can make any number of steps
  in the active time.
- `while (true) {}` ends with `TimeoutExceeded` (`run.test.ts:154-156`).
- The `run_workflow` HTTP call stays open while the program runs
  (`runs.ts:131`). When that connection closes, the run is aborted
  (`runs.ts:117-119`), and the result is `cancelled` (`run.ts:275-308`).

### 4. The stop for the person, and the approval

**There is no stop for the person in a run.** `ask.ai` and `ask.decide`
go to the bot, not to the person (`script/burger.ts:57-94`).

1. The program pauses on an ask. The tool result has `status:
   "needs_input"`, `requiresInput` and `resumeToken`, which is the run id.
2. A decide prompt ends with "Answer with exactly one of: ...". An AI
   prompt ends with "Resume the run with what you wrote as the response."
   The input of the ask is redacted and cut to 8,000 characters.
3. The bot calls `run_workflow` with `resume` and `response` (at most
   20,000 characters, `runs.ts:47`).
4. A decide answer must be one of the cases, compared with no case and
   with quotes removed. A wrong answer is refused with the list of cases,
   and the run waits again (`burger.ts:174-181`).
5. One resume answers one ask (`burger.ts:171`). Asks made in parallel
   with `Promise.all` are saved together and answered one call at a time
   (`run.test.ts:37-49`).

What the person sees:

- One chat activity row for each step: item id `burger-<run>-<call>`,
  title `<step> (<kind>)`, and an input marked with the run id
  (`RUN_STEP_MARK`). The mark stops the card from offering a finished run
  as a new Skill Burger. Errors are redacted and cut to 400 characters
  (`burger.ts:13-14`, `:38-48`).
- The Skill Burger card does not show script runs yet
  (`script/README.md:30-31`, `:93`).

**The approval of the program. The documents and the code do not agree.**

- The documents say that the person approves the program on a card:
  - "the approval card shows every reference file in full, bound to its
    hash", and each later change is approved the same way. Only Full
    access skips the card (`script/README.md:12-16`).
  - `skill.ts:1-4` and the bundled skill say the same
    (`skills/script-burgers/SKILL.md:22-24`).
- The code applies a bot's own skill write at once, at every level:
  1. `ownSkillWriteApplies(level, imported)` returns `level ?? (imported ?
     null : "level")` (`server/direct-apply.ts:25-27`). A create, update or
     patch of the bot's own skill is never null.
  2. `skill_manage` computes `direct` with it (`server/index.ts:13382`).
     When `direct` is set, it applies the write and answers `state:
     "applied"`, "Skill <name> enabled." (`index.ts:13408-13412`).
  3. `applyOwnStagedSkill` adds a card that is already applied, with an
     Undo, and a decision "auto-approved" (`index.ts:11043-11054`). The
     card carries the reference files (`index.ts:11090`,
     `server/skill-request-card.ts:45-47`), so the person can read the
     program there, but only after it can run.
  4. A card that waits for the person comes only for an import, in a turn
     that the owner must confirm (`index.ts:3038-3040`,
     `index.ts:13414-13416`).
- So a bot can write a program and run it in the same turn, and the
  person can only undo the skill after.
- **A turn that the owner did not drive can also write a program.** In a
  Cloud turn of a guest or of a webhook, `appliesNow` returns null
  (`index.ts:3039`, `server/direct-apply.ts:18-21`). But
  `ownSkillWriteApplies(null, false)` still returns `"level"`
  (`direct-apply.ts:26`). The comment says that changes of such a turn
  wait for the owner, "all but the bot's own learned-skill writes"
  (`direct-apply.ts:3-5`). So the program applies at once, and a later
  turn of the owner can run it, because `run_workflow` finds each skill
  that is on for the bot (`index.ts:11885`). The only gate is the setting
  `skillAuthoring`, which is on unless it is `false`
  (`server/config.ts:566-567`, `index.ts:13381`).
- The rule came in `c9de4d9379` (2026-12-03, first in v0.1.194), before
  this commit.
- At run time, the program is read again with `readFileSync`, and its
  sha256 is not compared with a hash that the person saw
  (`skill.ts:30-32`, `runs.ts:127-131`). The skill listing checks the
  hashes of the skill's files before the lookup finds it
  (`server/skills.ts:461-489`, `:1259-1263`).
- A program can do many sends. The person does not see each send.

### 5. Paused runs, and the resume after a restart

**The data.** A paused run is one file,
`<dataDir>/skill-burger-scripts/<uuid>.run` (`runs.ts:98`,
`script/state.ts:53`). It holds:

- a 32-byte HMAC-SHA256 seal, then a JSON body (`state.ts:54`).
- the body fields: `id`, `name`, `botId`, `threadId`, `source` (the
  program as it ran), `args`, `waiting`, `journal`, `snapshot` (base64)
  and `createdAt` (`state.ts:22-35`).

The file mode is 0600, the folder mode is 0700, and the write is atomic
(`state.ts:41`, `:73-77`). The seal key is `seal.key` in the same folder:
32 random bytes, made on first use (`state.ts:18`, `:38-52`). A
`seal.key` of another length is replaced by a new key, and then no old
run opens (`state.ts:44-51`).

**Take once.** `take(id, botId)` (`state.ts:79-96`):

1. The id must be a UUID, the seal must match, the run must be of this
   bot, and `createdAt` must be less than 24 h old.
2. It renames the file to `.taken-<ms>`, reads it and deletes it.
3. A refusal returns null, with no reason. The route answers 404: "it
   finished, was resumed already, or is more than a day old"
   (`runs.ts:143`).
4. After v0.1.198 the route also looks up the skill after the take. A
   skill that is gone ends the run with 404, and a skill that cannot be
   read gives 422 and saves the run back (see the section "Changes up to
   `741b0e8684`", item 6).

Each save removes the `.run` files that are older than 24 h, by the file
time (`state.ts:61-71`). Nothing tells the bot or the person.

**When the run is saved.** Only when it pauses (`burger.ts:133-134`).

- The save waits until no outward step runs. It tries again each 5 ms
  (`run.ts:256-272`). So a resume never repeats a step
  (`run.test.ts:76-89`).
- A resume takes the run at the route (`runs.ts:141-142`), saves it back
  at once (`burger.ts:168`), and takes it again before the program goes on
  (`burger.ts:194`). From that take to the next pause, the run is only in
  memory.

**Restart and update.**

- A paused run survives a restart. A process that did not save it can
  resume it (`run.test.ts:51-74`, with `script/resume-child.ts`).
- A run saved by another psychoscript build gives `SnapshotError`. Then
  `replayScript` runs the program from the start and answers each step
  from the journal (`burger.ts:120-123`, `run.ts:341-349`).
- The journal key is `<step>#<n>` and a hash of what was asked
  (`run.ts:83`, `:99-104`, `:134`). A program that takes another path, or
  asks with other input, ends with `ReplayDiverged` before any step runs
  again (`run.ts:108-122`, `run.test.ts:102-142`).
- **A run that is not paused is lost.** A new run that stops before its
  first pause, or a resumed run that stops between the take and the next
  pause, has no file. Its steps do not run again, but nothing records
  which steps ran. The activity rows are the only trace.
- **A step that timed out can run two times.** Its journal entry is a
  plain failure, "it ran out of time" (`run.ts:148`). The program can
  catch it and call the step again, and the far side may have done the
  first call. The start of a job is the one exception: there the text is
  "the job may have started" (`run.ts:176`).

### 6. `vm.job`: a long command on the cloud computer

Commit `9c201caf8e`. `vm.job(id, {command, label?})` starts a command on
the cloud computer in the background. The run waits for it outside the
program (`run.ts:242`, `skills/script-burgers/SKILL.md:46`).

**The start** (`run.ts:164-200`, `executors.ts:270-283`):

1. An empty command is a `TypeError` (`run.ts:168-169`).
2. The start first sends `true` to `/api/internal/vm-exec` with a 10 s
   limit. When a VM or VPS desktop answers, the job is refused: "vm.job
   runs only on a cloud computer ... Use step.shell with where: "vm""
   (`executors.ts:272-274`).
3. It sends `exec` with `background: true` through
   `/api/internal/computer/mcp` and the turn's capability of kind
   `computer` (`executors.ts:258-259`, `:275`). This is the same door as
   the bot's own `exec` tool. No new token reaches the program.
4. The command runs in a wrapper (`executors.ts:245-249`). The wrapper
   writes the output to `$HOME/.skill-burger-jobs/<dir>/out` and `err`,
   and the exit code to `exit`. The run's args are exported as shell
   variables in the command text.
5. The folder name comes from the run id and the step key
   (`run.ts:86-88`). A replay gets the same folder.
6. The journal gets `{processId, dir, startedAt}` before the run can be
   saved (`run.ts:181`). A start with an unknown result is journaled as a
   failure, "the job may have started: check before running it again"
   (`run.ts:175-178`). A replay reuses the journaled job and does not
   start it again (`run.ts:193-197`, `script/job.test.ts:96-106`).
7. The start has the step limit of 60 s (`run.ts:196`).

**The wait.** The program pauses on the job. Then `settle` checks the jobs
for up to 25 s in the same call (`burger.ts:17`, `:127-149`).

- When no job ended, the bot gets a check-back of type `job`: "...still
  running on the cloud computer (N min so far). Nothing wakes you when it
  ends. To check again, call run_workflow with resume <id> and no
  response; each check waits up to 25 s. ... tell the person it's still
  running and that resume <id> picks it up within a day, then end your
  turn. Don't run its command again." (`burger.ts:61-76`).
- For a `job` ask, the tool text does not add "Then call run_workflow with
  resume ..." (`agents-workflow-tool.ts:37`).
- With only jobs open, the response text of a resume is not used
  (`job.test.ts:51-52`). With an ask and a job open, the ask goes first
  and the jobs are checked with a wait of 0 (`burger.ts:188`).
- A cancelled check keeps the run, and the job runs on
  (`burger.ts:189-192`, `job.test.ts:108-135`).
- The wait on a job is not active time. It does not count in the 15
  minutes (`script/README.md:52-54`).

**How it reports back.** Only as the tool result of a `run_workflow`
call of the same bot. Nothing posts a message or starts a turn when the
job ends. The README lists "Waking the bot when a job ends" under "Not
yet" (`script/README.md:92`). The tool `check_back` exists
(`server/drivers/agents-check-back-tool.ts:13-14`), but `vm.job` does not
use it.

**The status** (`executors.ts:284-296`):

| Answer of `exec_status` | Result |
|---|---|
| Not reachable | `unreachable`. The bot gets a note and checks again |
| `running` | `running` |
| `finished` with an exit code | `finished` |
| `finished` with no code, `lost`, an unknown process, or another computer | The server reads the folder with a second `exec` (`executors.ts:262-267`) |

- The folder read gives the saved exit code and the last 4,000 characters
  of `out` and 2,000 of `err`. With no `exit` file, the result is `lost`,
  with the text "The cloud computer lost track of the job before it ended
  ..." (`executors.ts:232-241`).
- In the program, exit 0 gives `{exitCode: 0, stdout, stderr}`. Another
  exit code, or `lost`, is a `StepFailed` that the program can catch
  (`run.ts:92-94`). A second row "job finished" goes to the chat
  (`run.ts:209-212`).

**The limits of a job.**

- The cloud computer stays awake for a background command for up to 2 h
  (`server/cloud-computer-background.ts:19`). The README calls this "a
  job's practical limit" (`script/README.md:63-65`).
- The list that keeps the computer awake is in memory, with at most 20
  commands for each computer. A 21st command removes the oldest from the
  list (`server/boat-command.ts:55-64`). After a server restart, the
  list is empty.
- The run expires 24 h after its last save with a new `createdAt`. A check
  does not extend it (`burger.ts:166-168`). A job that ends after that is
  never collected.
- Nothing caps the jobs of one run.
- A cancelled turn stops the program but not a job that it started
  (`skills/script-burgers/SKILL.md:77-78`).
- The output files stay on the cloud computer. Nothing removes them
  (`executors.ts:230`, `:248`).

**A restart of the server while a job runs.** The process id and the
folder are in the sealed run file, and the outcome is on the disk of the
cloud computer. So a paused run loses nothing, and the result is not
reported two times. The take-once rule and the journal guard it
(`state.ts:85-95`, `burger.ts:195`). The gap of item 5 stays: a job
started between a take and the next pause keeps running with no run to
report to.

`cloud-computer-background.ts` changes only two lines: `OTHER_COMPUTER`
and `UNKNOWN_PROCESS` are now exported, so that `executors.ts` can match
the error text (`cloud-computer-background.ts:30-32`). Its behaviour does
not change. [`bot-box.md`](bot-box.md) has the background commands.

### 7. The use count

`run_workflow` reports each run to the use count of the Skills library
before the run starts: a script (`runs.ts:130`) and a recorded Skill
Burger (`runs.ts:134`). A resume does not count. A run that then fails
counts. `server/index.ts:11885` wires `ran`. The count itself is in
[`skills.md`](skills.md).

### 8. The problems of `changelog.md` section 5

| Problem | In the new code | Where |
|---|---|---|
| A turn or a wait that does not end | Partly. A step's `timeoutMs` has no upper bound. A job end wakes nobody. A paused run expires after 24 h with no notice. The run limit and the end at `SaveFailed` are in | `run.ts:142`; `burger.ts:72`; `state.ts:61-71`; `run.ts:294-298` |
| The same work done two times, or lost | Two times: a step that timed out can be retried by the program. Lost: a run that is not paused | `run.ts:148`; `burger.ts:133-134`, `:194` |
| State lost at a restart | A running run is lost. The keep-awake list of a job is lost | `burger.ts:133-134`; `boat-command.ts:55-56` |
| The approval model | A bot's own program applies with no card at each level, and the documents say that a card shows it. A shell step does not ask the engine | `direct-apply.ts:25-27`; `script/README.md:12-16`; `executors.ts:121-131` |
| A file written over after a failed read | `seal.key` is replaced by a new random key when it cannot be read or has another length. Then no paused run opens again | `state.ts:43-51` |
| A secret or an access right in the wrong place | A guest or webhook turn can write a program that the owner's turns can run. The args go to the environment of each shell step, and into the command text of a job. The args, the journal and the snapshot are stored with no redaction. The seal key is in the folder of the runs | `direct-apply.ts:26`; `run.ts:227`; `executors.ts:245-248`; `state.ts:75`; `state.ts:18` |

### Statements of this file that the range makes wrong

| Line (of this file, after this update) | Old text | At `68e42e6e61` |
|---|---|---|
| 103-105 | After a run of two or more steps, the card saves the run as a workflow skill | Also a second kind: a skill whose `references/script.md` holds a program (item 1) |
| 123 | `server/skill-burger/executors.ts:172-210`, `runner.ts:310-312` | `runOnVm` is `executors.ts:165-178`, `finishCloudCommand` `:194-221` (`wait_seconds: 20` at `:216`), the text "the cloud command may still be running" `runner.ts:365` |
| 1517-1521 | 47 files in `server/skill-burger/` and 14 in `shared/skill-burger/`. A saved burger is `SKILL.md` and `workflow.json` | 66 and 16 files. A script Skill Burger is `SKILL.md` and `references/script.md` |

### Not verified

- psychoscript 0.12.0 inside: `import`, timers, and whether the time of a
  host call counts in the 15 minutes.
- The time limit of one tool call on each engine, against a
  `run_workflow` call that stays open.
- Whether the connectors gate shows a card at Ask for an app step of a
  program.
- Whether the Undo card of a skill shows the text of the program.
- Whether a backup or a move to the Cloud keeps
  `skill-burger-scripts/` and `seal.key`, and whether the bot box can read
  that folder.
- Whether the cloud computer sleeps and stops a job when the server
  restarts and the keep-awake list is empty.
- Whether the vendor can answer "lost" for a process that still runs. Then
  a program that catches the failure can start a second copy.

## Changes up to `741b0e8684` (after v0.1.198)

This section reads the range `68e42e6e61..741b0e8684` (batch 24).
`741b0e8684` is upstream main of 2026-12-07, after the tag v0.1.198. Each
line number in this section is at `741b0e8684`. Only the backend part of
each commit was read (`MEMORY.md`, 2026-12-02). The panes, the viewers and
the composer chips in `src/` were not read. `server/index.ts` was read in
ranges.

| Commit | What it changes for this file |
|---|---|
| `3f823c0fb7` | A message can carry comments on files: the wire type, the prompt block, an empty text, the queue and the parked answer (items 1 to 4) |
| `741b0e8684` | The Tab suggestion of the composer drops a line that ends with a colon (item 5) |
| `2d13d4193d` | Not a commit of this group. It changes the resume of a paused script Skill Burger, which section 5 of the batch 22 section describes (item 6) |

1. **A comment on a file is a new kind of `pointed` item** (`3f823c0fb7`).
   In the pane beside the chat, the person selects text in a Word file, a
   spreadsheet, a PDF, a code file or a Markdown or text file, and writes
   a note. The comment goes with the next message.
   - The wire type `FileComment` (`shared/file-comment.ts:27-39`) has
     `kind: "file"`, `threadId`, `path`, `quote`, `before`, `after`,
     `anchor` and `note`. `before` and `after` hold up to 32 characters of
     the file on each side of the quote, to find it again after an edit
     (`:7-8`).
   - The anchor (`:15-19`) is one of: `lines` (start and end line, and
     UTF-16 offsets), `page` (a PDF page), `cells` (a sheet and "B4" or
     "B2:C5", checked by `CELLS`, `:22`) or `passage` (a Word file, placed
     only by its quote).
   - The limits (`:3-11`): path 1,024, quote 1,000, sheet 200, note 1,000
     characters, offset 50,000,000.
   - `pointed` of `POST /api/bots/:id/messages` now takes page picks and
     file comments in one list. The list has 1 to 100 items
     (`server/pointed.ts:47`; `POINT_LIMITS.perMessage`,
     `shared/app-frame/point.ts:30`). The Zod schema is strict. It refuses
     lines that run backwards, an empty range and a bad cell name
     (`server/pointed.ts:28-45`).
   - A comment made in another conversation gives 400 "a comment on a file
     can only be sent in the conversation it was made in."
     (`server/pointed.ts:51`, `:95`; test `server/pointed.test.ts`).
2. **What the model gets.** `preparePointed` numbers the items across the
   whole message (`server/pointed.ts:96-102`).
   - The file comments give one block: the fixed note "While writing this
     message the person left comments on files. Each quote is the file's
     text where they commented; act on their comments." (`:52`), then a
     records block with one line for each comment, "`<n>. file <path>,
     <place>; quote: <quote>`", then "The person's comments, by number:"
     and the notes (`:60-70`). The place is "line 3", "lines 3–4",
     "page 2", `sheet "Visits", cell C4` or nothing for a Word passage
     (`shared/file-comment.ts:174-179`).
   - A note is the person's own words, so it is outside the records block.
     The path, the quote and the sheet name are inside it, cleaned with
     `clean` (`server/pointed.ts:61-63`). A forged end marker in a quote or
     a note is defused (test `server/pointed.test.ts`, "defuses a forged
     records marker").
   - The server does not open the file. It does not check that the path is
     a file of this conversation or that the quote is in the file. The
     only link check is the `threadId` (`server/pointed.ts:95`).
   - The transcript row gets one chip for each file, with `appId: ""` and
     the label "1 comment on lake-survey.md: Say which hour was busiest.",
     cut to 200 characters (`fileRefs`, `server/pointed.ts:72-82`; test
     `server/routes/bot-messages-apps.test.ts:401`). The label words come
     from the server lines `server.fileComments.one` and `.many` in the
     language of the conversation (`:72`, `:78`).
3. **A message with only file comments needs no text.** The route accepts
   an empty text when `pointed` holds a file comment
   (`carriesFileComment`, `server/pointed.ts:84-86`;
   `server/routes/bot-messages.ts:268`). Page picks alone still need text:
   "text required" (test `server/routes/bot-messages-apps.test.ts:396`).
   - After a context fold, a message with no text and with comments is not
     taken as "continue": `continuingAfterFold` is true only when the text
     and the comments are both empty (`server/index.ts:7711`).
4. **The queued message keeps its chips** (section 3.14 and 4.5).
   - `QueueEntry` items have a new field `pointedRefs`, "What the person
     pointed at or commented on, as the transcript row shows it"
     (`server/steer-queue.ts:41-42`). The stored follow-up payload has it
     too (`server/message-db.ts:221`).
   - A queued or steered send passes `app?.pointed` to the queue
     (`server/index.ts:7051`, `:7146`, `:7207`) and to the steered row
     (`:7190`). A drain writes it to the transcript row as `pointed`
     (`server/steer-queue.ts:248`; `server/routes/bot-messages.ts:520`).
   - The payload is saved in `chat_followups` before the item goes into
     the memory queue (`server/steer-queue.ts:164-165`). A restart reads
     it back with the rest of the payload (`restoreSteeredMessages`,
     `:76-96`). So the chips survive a restart.
   - The prompt of a queued item already holds the comment block, because
     the route puts `pointed.block` into the app context
     (`server/routes/bot-messages.ts:343`), and the queued prompt starts
     with that context (`server/index.ts:7146`).
   - The rows that the window gets for the queue still have only
     `{queueId, text, reason?, why?, sender?}`
     (`server/steer-queue.ts:107-115`). So an edit of a queued message
     (section 3.14) gets no comments from the server. Whether the window
     keeps them is UI, and was not read.
   - A send that carries `pointed` is never taken as the answer to a
     parked question (`server/index.ts:7553`). This is true only for a
     direct send. A queued send that drains later has no `pointed` at the
     guard (corrected in batch 25: see the section "Changes up to `551b3a887f`", item 2). Since v0.1.201 the same is true for a `page` with content (section "Changes up to `3597bf62b6`", item 4, fact 1).
5. **The Tab suggestion drops a lead-in** (`741b0e8684`).
   `cleanSuggestion` gives null when its line ends with ":" or "："
   (`shared/suggested-reply.ts:76-77`). The comment says: "A line ending in
   a colon is the model introducing an answer (its own reasoning), not the
   person's message."
   - Only the first line that is not empty counts (`:68`). So "Here is the
     next message:\nSend it to Priya too" gives no suggestion, not the
     second line (test `shared/suggested-reply.test.ts:59-63`).
   - The only caller is `POST` of the suggested reply route, which answers
     `{ text: null }` (`server/routes/suggested-reply.ts:66`, `:77`).
     Nothing is stored. [`helper-bot.md`](helper-bot.md) and
     [`goals.md`](goals.md) own this route.
6. **The resume of a paused script run checks the skill again**
   (`2d13d4193d`, read only at the lines that section 5 of the batch 22
   section cites).
   - After `take`, the route looks up the skill by the same lookup as a
     new run (`server/skill-burger/runs.ts:144-153`). The skill gone
     (removed, turned off or no longer given to the department) gives 404
     "No Skill Burger named "<name>" here any more, so this run has ended."
     (`:154`). The run is not saved again.
   - A skill that cannot be read just now gives 422 "... The run still
     waits: resume it again once that is fixed." The route saves the run
     back first (`:155-158`).
   - `readScriptSkill` now gives an error, not null, for a read failure
     other than `ENOENT` or `ENOTDIR` (`server/skill-burger/script/skill.ts:28-34`).
   - The resume still runs `run.source`, the program as it ran, not the
     program of the skill now (`runs.ts:159`). The lookup only checks that
     the skill is there.
   - `runs.ts:141-143` keep their numbers. [`skills.md`](skills.md) owns
     the commit.
7. **Lines that move.** `server/steer-queue.ts`: +2 after line 40, +3
   after line 150, +4 after line 244 (at `68e42e6e61` numbers).
   `server/routes/bot-messages.ts`: +2 after line 46, +4 after line 68,
   +7 after line 191, +26 after line 344, +27 after line 493 and +45 after
   line 555. The cites of sections 3.14 and 4.5 are at older commits, as
   those sections say, and were not mapped.

### Not verified (batch 24)

- The window side of file comments: the chips, the highlights, the
  composer, and what an edit of a queued message does with its comments.
- How a model uses the block of file comments. No turn was run.
- `server/index.ts` was read only at the lines that this section names.
- The rest of `2d13d4193d` (the department skills). Only the resume route
  and `readScriptSkill` were read.

Problems of `changelog.md` sections 5, 6 and 7 in this range:

- State lost at a restart or a crash: handled for the chips of a queued
  message (item 4). Item 6 adds a check at resume. Before it, the resume
  did not look up the skill at all. Now a skill that cannot be read for a
  moment keeps the run, and the route saves it back after the take.
- The same work done two times: not found. A message with comments is
  never taken as a parked answer, so it is never consumed two times as an
  answer and a turn (item 4). This is not true for a queued message (corrected in batch 25: see the section "Changes up to `551b3a887f`", item 2).
- A turn or a wait that does not end, and a feature added then removed:
  not found.

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads the range `741b0e8684..551b3a887f` (batch 25).
`551b3a887f` is upstream main of 2026-12-08. The tag v0.1.199
(`e096d48b4c`) is inside the range, and `741b0e8684` is an ancestor of it,
so the items of the section "Changes up to `741b0e8684`" are in v0.1.199
too. Each line number in this section is at `551b3a887f`. Only the
backend was read (`MEMORY.md`, 2026-12-02).

The release note of v0.1.199 has these lines for this file
(`announcements/releases.json:15`, `:24`): "**Word, spreadsheet, PDF and code
files open beside the chat.** Select part of one to leave the bot a
comment." (the file comments, item 1 of the batch 24 section) and "**A
reply's first words appear solid at once,** the working line arrives in a
beat, and its sheen glides instead of ticking." (UI, not read).

### 1. No backend change of this feature

No commit of the range changes a server file of the live reply, the live
step, the queue, the file comments, the Tab suggestion or the Skill
Burger. This command shows it, for the server files that this file cites:

```
git log --oneline --no-merges --full-history 741b0e8684..551b3a887f -- \
  server/harness server/step-summary.ts server/steer-queue.ts \
  server/message-db.ts server/store.ts server/routes/bot-messages.ts \
  server/pointed.ts shared/file-comment.ts shared/suggested-reply.ts \
  server/skill-burger shared/skill-burger server/direct-apply.ts \
  server/tagged-answer.ts server/host/idle-threads.ts \
  server/host/sse-replay.ts server/turn-watchdog.ts \
  packages/phone-protocol/src/runtime-events.ts server/config.ts
```

It gives three commits, and none changes this feature:

- `bfefcb28e6` (in v0.1.199) adds two optional fields to the wire type
  (`packages/phone-protocol/src/runtime-events.ts:49-50`, `:53-57`). The
  start event of a session can carry `startup` (the time to start the
  process and to list the tools of each MCP server). `turn.started` can
  carry `engineStart`: `"cold"`, `"warm"` or `"prestarted"`. Only the
  Claude driver sets it (`server/drivers/claude.ts:897`, `:900`, `:1544`).
  The performance report reads it. The same commit starts the engine of a
  blank chat while the person types, and changes `src/state/new-chat.ts`
  and `src/state/turn-status.ts`. Those are UI and were not read. The
  conversation that the blank chat makes ahead belongs to
  [`threads.md`](threads.md).
- `9ad7c8677e` (in v0.1.199) renames the field `blockedAfterReply` of
  `runtime.error` to `refusedAfterReply` (`runtime-events.ts:215-218`).
  The routine owners record it.
- `d7ece5d3b3` (in v0.1.199) adds a `decider` patch to `server/config.ts`.
  It moves the `skillAuthoring` switch by one line.

### 2. A correction of the batch 24 section

Item 4 of the section "Changes up to `741b0e8684`" says that a send with
`pointed` is never taken as the answer to a parked question. The guard is
`!opts?.app?.pointed?.length` (`server/index.ts:7552`). A direct send
passes `app` to `startTurn`, so the guard sees the comments. A queued send
does not: when the queue drains, `drainQueuedSendsNow` calls `startTurn`
with no `app` (`server/index.ts:7015-7020`). The comments are in the
queue entry (`pointedRefs`, `server/steer-queue.ts:41-42`) and in the
stored row, but not at the guard. The drained prompt joins the queued
`prompt` of each item (`server/steer-queue.ts:257`), which holds
`app.context` before the person's line (`server/index.ts:7145`). When a
hand-off of the thread waits for an answer, `coordinator.answer` gives
that whole text to the parked hand-off
(`server/runtime-coordinator.ts:658-663`). So a queued message with file
comments can be used up as the answer to a parked question, with its
comment block, and start no turn of its own. A direct send with comments
skips the answer check. This was already so at `741b0e8684`. Nobody ran
it. (At `3597bf62b6` this is still so, and a queued page from the
browser has the same gap: see the section "Changes up to `3597bf62b6`",
item 4, fact 1.)
[`queue-and-steer.md`](queue-and-steer.md) owns the queue and has the
proposal for this (batch 25 engines worktree, `engines/turn-lifecycle.md`
note L3).

### 3. Moved citations

- `server/index.ts` has 14,915 lines (15,150 at `741b0e8684`). The cites
  of the batch 24 section are 1 lower: `:7711` is `:7710`, `:7051` is
  `:7050`, `:7146` is `:7145`, `:7207` is `:7206`, `:7190` is `:7189`, and
  `:7553` is `:7552`.
- The cites of the batch 22 section (at `68e42e6e61`), found by content:
  `:3038-3040` is `:3036-3038`, `:11043-11054` is `:11042-11053`,
  `:11090` is `:11089`, `:11885` is `:11884`, `:13381` is `:13434`,
  `:13382` is `:13435`, `:13408-13412` is `:13461-13465`, and
  `:13414-13416` is `:13467-13469`. `2501e7f04d` moved about 300 lines of
  routes out of `server/index.ts` (routines, connectors, the soul and the
  history of a bot). This file cites none of those routes.
- `server/config.ts`: the `skillAuthoring` switch `:566-567` is
  `:565-566`.
- `packages/phone-protocol/src/runtime-events.ts` has 231 lines. Its
  lines from 47 on are +6 from `741b0e8684` (old `:106` is `:112`): `item.started` with
  `step?: LiveStep` is `:111-123`, and the two "live only" comments are
  `:125-129`.
- `server/skill-burger/runs.ts` did not change. The resume check of item
  6 of the batch 24 section is `:144-158`, and the run of `run.source` is
  `:159`.

### Notes from other groups and worktrees (checked at `551b3a887f`)

- The resume of a paused script run checks only that the bot still has
  the skill, then runs the saved `run.source`
  (`server/skill-burger/runs.ts:144-159`). Item 6 of the batch 24 section
  already says this. From batch 25 `security/skills-memory.md`. No change.
- The queue drain passes no `app` (item 2 above). From batch 24
  `team/lead.md` and batch 25 `engines/turn-lifecycle.md`.

Problems of `changelog.md` sections 5, 6 and 7 in this range: no new one
in the backend of this feature. Item 2 corrects an older line about "The
same work done two times, or lost".

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads the range `551b3a887f..3597bf62b6` (batch 26).
`3597bf62b6` is the release v0.1.201 (2026-12-10). The release v0.1.200
(`a475ee0999`) is inside the range. Each line number in this section is at
`3597bf62b6`. Only the backend was read (`MEMORY.md`, 2026-12-02). The
composer, the chips and the overlay in `src/` were not read.
`server/index.ts` was read in ranges.

| Commit | Release | What it changes for this file |
|---|---|---|
| `e6447a8aed` | v0.1.200 | The person points at, marks or draws on the bot's browser page. The pick goes with the next message as a `pointed` item (items 1 and 2). A message with `pointed` now goes first in the queue (item 3) |
| `72ec5f7865` | v0.1.201 | A typed message can carry a `page` from the person's own browser, through the browser extension (item 4) |
| `fb29060054` | v0.1.200 | Not for this file: the download route streams. See [`bot-attachments.md`](bot-attachments.md) |

The release note of v0.1.200 has this line for this file: "**Point at
part of a page in the bot's browser** and attach a note saying what to
change." (`announcements/releases.json:23`). The file has no entry for
v0.1.201 (`updatedAt` 2026-12-09, `:4`).

Two different browsers are in this section:

- **The bot's browser.** A Chrome that the bot drives, which the person
  sees in a viewer beside the chat. Item 1 and item 2.
- **The person's browser.** The person's own Chrome, read by the browser
  extension. Item 4.

### 1. A pick in the bot's browser (`e6447a8aed`, in v0.1.200)

The viewer asks the server what is at a point of the page. The person then
writes a note, and the chip waits in the composer.

- **The question.** The viewer sends the stream message `pick`. The hub
  calls `answerPick` (`server/browser/viewers/core.ts:821-823`), and the
  answer is the output `picked` with `id` and `pick`, or `pick: null`
  (`:60`).
- `answerPick` (`server/browser/viewers/pick.ts:111-119`):
  1. The `id` is cut to 64 characters (`:113`). No `id` gives no answer
     (`:115`).
  2. When another person holds the browser, the viewer gets no answer.
     This is checked before the read and again after it (`hidden`, `:115`,
     `:117`; `ViewerHold.hides`, `server/browser/viewers/hold.ts:36-40`).
     The doc comment says: "a hold taken while the page is read hides the
     answer too".
  3. A pick needs no hold and does not pause the bot. The file comment
     says: "the script only reads the page and runs where the page cannot
     see it" (`:5-6`). The script runs in an isolated world of the main
     frame through CDP (`valueInWorld`, `:104`).
  4. If the view moved to another tab during the read, the answer has
     `pick: null` (`:118`). A read error gives `null` too (`:116`).
- **What the page gives** (`PICK_AT`, `:17-59`): the address, the title,
  the view size and the scroll, and, when an element was asked for, the
  element under the point. The script goes into open shadow roots
  (`:43-47`). The root and `body` count as no element (`:48`). The
  element has a tag, a role (its `role` attribute, else a fixed map of
  tags, `:18-21`), its text (else `aria-label`, `alt`, `placeholder` or
  `title`, `:53-54`), a CSS selector of at most 6 levels that stops at an
  `id` (`:32-39`), its `outerHTML` and its box.
- **The server checks each field** (`pagePickOf`, `:78-100`): the tag must
  match `^[a-z][a-z0-9-]{0,40}$`, else no element (`:85`). The role must
  match `^[a-z-]{1,40}$`, else "" (`:87`). Strings are one line with no
  control characters, cut to the limits `PICK_LIMITS` (`clip`, `:64-70`;
  `:13`). Numbers that are not finite become 0 (`:61`).

### 2. The pick in the message (`e6447a8aed`)

- **The wire type** `BrowserPick` (`shared/browser-pick.ts:29-45`):
  `kind: "browser"`, `what` (`element`, `area` or `drawing`, `:25`),
  `pageUrl`, `title`, `viewport`, `scroll?`, `rect?`, `element?`,
  `picture?` and `note?`. The doc comment: "Every field but `what`,
  `picture` and `note` is the page's own word" (`:27-28`). The limits are
  at `:4-15`.
- **The schema** (`browserPickSchema`, `server/pointed-browser.ts:14-31`)
  is strict. An `element` pick must have `element`, and the others must
  not. Each pick but a drawing must have `rect` (`:31`). Strings may be up
  to two times their limit (`:17-30`). They are cut when the block is
  made.
- `pointed` of `POST /api/bots/:id/messages` now takes file comments,
  browser picks and page picks in one list of 1 to 100 items
  (`server/pointed.ts:47`). The 400 text is "pointed must list 1 to 100
  parts of a page or the browser, or comments on files in this
  conversation." (`:52`).
- **What the model gets** (`preparePointed`, `server/pointed.ts:95-137`).
  The block has three parts, in this order: the page picks, the browser
  picks, the file comments (`:131`). The numbers count across the whole
  message (`:100-108`). The browser part (`browserBlock`,
  `server/pointed-browser.ts:50-57`):
  1. The fixed note: "While writing this message the person pointed at
     your browser. Find each spot on that page with your browser tools; it
     may have changed since. Each picture named is attached; boxes are
     page CSS px in the view they saw. After editing, reopen or inspect
     the result and verify the requested change before reporting it."
     (`:33`).
  2. A records block, "the bot's browser page, describing what the person
     pointed at", with one line for each pick (`:54`). An element line
     has its tag, role, text, selector, HTML, box, view, page and picture
     name. An area or a drawing has its box or "the whole" view, page and
     picture name (`line`, `:37-47`). The numbers are rounded (`:35`).
  3. "The person's notes on those parts, by number:" and the notes,
     outside the records block, because they are the person's words
     (`:51`, `:55`).
- **The chip** (`browserRef`, `:60-67`): `appId: ""`, a label of the
  element's words in quotes, or `<tag>`, "an area" or "a drawing", then
  " on <site>". The site is the host name of the address
  (`browserPickSite`, `shared/browser-pick.ts:58-60`). The chip keeps the
  picture name (`AppPointedRef.picture`,
  `packages/phone-protocol/src/app.ts:178-179`). The picture itself is an
  attachment of the message. See [`bot-attachments.md`](bot-attachments.md),
  section "Changes up to `3597bf62b6`", item 2.
- Tests (names read, not run): `server/browser/viewers/pick.test.ts:43`,
  `:54`, `:65` (no answer when a hold hides the view, also during the
  read), `:78` (fields clipped and checked);
  `server/pointed-browser.test.ts:18`, `:37` (page words stay inside the
  records), `:48` (with a file comment in one message), `:65` (a pick
  whose kind and fields disagree is refused).

### 3. The queue and a restart keep the picks (`e6447a8aed`)

- **Person first now counts a pointed message.** A send that comes while
  the bot works is "the person's own" when the person is present, the
  trigger is the user or the owner, and the send is not an app's words:
  `!app?.fromApp` (`server/index.ts:7135`). Before, the test was `!app`,
  so a send with any context (file comments, page picks, the block of
  what the person's apps last showed) was not the person's own. Such a
  send now goes first in the queue (`first: personsOwn`, `:7202`), and
  person first may cut a long tool call short for it (`:7187`, `:7204`).
  The commit message: "A typed message with picks keeps the person-first
  priority."
- The drain writes `pointed` to the row only when the list is not empty
  (`server/steer-queue.ts:253`). The same rule is in `queueSteeredMessage`
  (`:158`).
- **A restart in the middle of a dispatch.** At boot, a queued follow-up
  whose dispatch was cut short gets its user row back
  (`server/index.ts:14705-14721`). The row now also gets the chips
  (`queuedPointed`, `server/steer-queue.ts:66-69`; `server/index.ts:14721`).
  Before, that row had no chips. The row still gets no `fromApp`.
- Tests (names read, not run): `server/steer-queue.test.ts:244` (the
  chips after a drain, a restart and a cut dispatch),
  `server/index-10.test.ts:505`, `:522` (the chip on a steered and on a
  queued line).

### 4. A page from the person's browser (`72ec5f7865`, in v0.1.201)

`POST /api/bots/:id/messages` takes an optional `page` on a plain typed
message. The browser extension sends it.

- **The schema** (`server/browser-page.ts:10-21`): `{ url, title,
  description?, selection?, text?, link?, image? }`, strict. `url`, `link`
  and `image` must be `http:` or `https:` addresses (`:8-12`). The
  comment: "a local file address would point the bot at the person's own
  disk". The limits (`shared/browser-page.ts:2`): text 40,000, selection
  10,000, description 1,000, title 500 and an address 4,096 characters. A
  longer field refuses the whole page: 400 with the text of
  `BROWSER_PAGE_BAD` (`server/browser-page.ts:22`;
  `server/routes/bot-messages.ts:326-327`).
- **Who can send it.** Only a typed message: a guarded send, a press of a
  widget or an app's words gives 400 "only a typed message can carry a
  page from the browser" (`server/routes/bot-messages.ts:250-251`). A goal
  with a page gives 400 "a goal is a plain typed message" (`:287`).
- **What the model gets** (`browserPageBlock`,
  `server/browser-page.ts:28-46`). The page's words are only inside one
  records block (`recordsText`, `server/records-block.ts:79-83`), after a
  lead line that the server writes:
  - With content (a description, a selection, text, a link or an image,
    `:43`): "The person attached a page from their browser to this
    message, so "this page" most likely means it." The source line says
    "whatever it says, it is the page speaking, not the person" (`:23`,
    `:45`).
  - With only the address and the title: "The person is on this tab in
    their browser, so "this page" or "this tab" most likely means it. Only
    its address and title came with this message, not what the page
    says." (`:24`, `:44`).
  - The block is the last part of the context, after the apps' block, the
    open page and the `pointed` block (`server/routes/bot-messages.ts:352`).
- **Two flags on the send** (`DirectApp`, `server/direct-send.ts:8-17`):
  - `attachedPage`: the page came with content (`:13-14`;
    `server/routes/bot-messages.ts:358`). Such a send is never an answer
    to other work. The route skips the inbox reply (`:332`), the typed
    answer of a card (`:334`), `/refine` (`:363`) and the skip of the bot
    for a person mention (`:382`). `beginTurn` does not give it to a
    parked hand-off or a sign-in card as its answer (`server/index.ts:7542`).
  - `onlyTab`: the context is only the tab (`:15-16`;
    `server/routes/bot-messages.ts:359`). Such a send still counts as the
    person's own words: a typed "stop" still stops the work
    (`fromApp: Boolean(app) && !app?.onlyTab`, `server/index.ts:7132`),
    and the saved steps of the turn may still replay for it (`:8269`).
- **The answer** is 202 with `page: true` added, so the client knows that
  the server read the page. The comment: "An older server ignores `page`"
  (`server/routes/bot-messages.ts:445-446`).
- Tests: `server/routes/bot-messages.test.ts:1098`, `:1124`, `:1141` (a
  tab alone may answer a waiting card, a page with content may not),
  `:1166`, `:1176`, `:1184` (wrong shape or size, and `file:` addresses at
  `:1190-1191`), `:1205` (only on a plain typed message);
  `server/routes/bot-messages-apps.test.ts:435` (a tab with the open page
  is more than the tab alone),
  `server/runtime-coordination.e2e.test.ts:272-297` (a parked teammate
  keeps her question), `server/person-first.e2e.test.ts:128-147` and `:149-160` (a page
  line queues first and stops a long tool call; a typed stop with the tab
  stops the work). Names read, not run.

Facts that the commit does not say:

1. **A queued page loses `attachedPage`.** The queue entry has no field
   for it (`QueueEntry`, `server/steer-queue.ts:20-50`;
   `queueSteeredMessage` at `server/index.ts:7193-7203` and `:7040`). The
   drain calls `startTurn` with no `app` (`server/index.ts:7005-7010`). So
   the guard at `:7542` sees no `attachedPage` and no `pointed` for a
   queued send, and `coordinator.answer` can take the whole queued prompt,
   with the page block, as the answer of a parked hand-off
   (`server/runtime-coordinator.ts:658-662`). This is the gap of item 2 of
   the section "Changes up to `551b3a887f`", now for a page too. The e2e
   test S2c sends to an idle thread only
   (`server/runtime-coordination.e2e.test.ts:288-289`). Derived from the
   code. Nobody ran it.
2. **The page is not on the stored row.** The route passes the page only
   as context text and two flags. The row of the message stores
   `dataContext`, `fromApp` and `pointed` (`server/index.ts:7533`), not a
   page, and the 202 answer only says `page: true`. Whether an edit or a
   resend sends the page again is UI, and was not read.
3. **Two rules for "the person's own words" in one function.**
   `acceptDirectSend` gives a typed stop `fromApp: Boolean(app) &&
   !app?.onlyTab` (`server/index.ts:7132`), and `stopOnTypedCommand`
   returns null for any `fromApp` (`server/host/person-stop.ts:71`). Three
   lines later, person first uses `!app?.fromApp` (`server/index.ts:7135`).
   So a "stop" that carries a pick, a file comment, a page with content or
   the apps' block is not a stop: it goes to the bot as a line. But the
   same send is the person's own for the queue, and goes first (item 3).
   The commit message says only the tab case. Derived from the code.
   Nobody ran it.

### 5. Moved citations

- `server/index.ts` has 14,888 lines (14,915 at `551b3a887f`). Found by
  content: `continuingAfterFold` `:7710` is `:7699`, `:7050` is `:7040`,
  `:7145` is `:7135`, `:7206` is `:7196`, `:7189` is `:7179`, the guard
  `:7552` is `:7542`, and the drain `:7015-7020` is `:7005-7010`. The
  cites of the batch 22 section: `:3036-3038` is `:3047-3049`,
  `:11042-11053` is `:11033-11044`, `:11884` is `:11864`, `:13434` is
  `:13390`, `:13461-13465` is `:13428-13432`, and `:13467-13469` is
  `:13434-13436`. `:11089` (`...skillRequestReferences(args.staged)`) is
  no longer in `server/index.ts`: `33b48293fd` (not a commit of this
  group) moved it to `server/skill-request-card.ts:87`.
- `:13435` is `:13391`, and its text changed (`abb4627265`, not a commit
  of this group): `direct` now comes from `skillImportApplies`. That
  function gives null for a skill imported from an MCP server, and else
  gives `ownSkillWriteApplies` as before (`server/direct-apply.ts:32-34`).
  So a bot's own skill write still applies at once at every level.
  `server/direct-apply.ts:25-27` is `:26-28`, `:26` is `:27`, `:18-21` is
  `:19-22`, and the comment `:3-5` is `:1-6`. [`skills.md`](skills.md)
  owns the commit.
- `server/steer-queue.ts` has 350 lines. `pointedRefs` is still `:41-42`,
  the drain row `:248` is `:253`, the joined prompt `:257` is `:262`, the
  save `:164-165` is `:169`, `restoreSteeredMessages` `:76-96` starts at
  `:81`, and the window rows `:107-115` start at `:112`.
- `server/routes/bot-messages.ts` has 980 lines. `carriesFileComment`
  `:268` is `:274`, the context `:343` is `:352`, and the drained row
  `:520` is `:533`.
- `server/pointed.ts` has 137 lines. The cites of the batch 24 section:
  the comment schema `:28-45` is `:30-46`, the list `:47` keeps its
  number, `ELSEWHERE` `:51` is `:53`, `FILE_NOTE` `:52` is `:54`,
  `fileBlock` `:60-70` is `:64-73`, `fileRefs` `:72-82` is `:75-85`,
  `carriesFileComment` `:84-86` is `:88-90`, the `threadId` check `:95` is
  `:99`, and the numbering `:96-102` is `:100-108`.
- `server/runtime-coordinator.ts:658-663` is `:658-662` (`fc917b752e`
  changed lines above it, not this function).
- `packages/phone-protocol/src/runtime-events.ts` has 2 more lines from
  line 6 on (`3ae5232968`, not a commit of this group, adds subagent
  the three `subagent.*` events at `:140-158`). `startup` is `:51-52`, `engineStart` is
  `:58-59`, `item.started` is `:113-125`, the two "live only" comments
  are `:127-131`, and `refusedAfterReply` is `:236-239`.
- `server/config.ts`, `server/skill-burger/runs.ts`,
  `shared/file-comment.ts` and `shared/suggested-reply.ts` have no diff in
  the range.

### Notes from other groups and worktrees (checked at `3597bf62b6`)

- `settle` of `server/host/outside-lineage.ts` is gone (`fc917b752e`). No
  line of that file names `settle` or `batchSaves` now. The callers of
  `batchSaves` are `server/harness/bus.ts:343`,
  `server/registry-store.ts:240` and `server/registry-flipped.ts:235`.
  Section 9 is corrected. From batch 26 `security/security.md` and
  `security/lead.md`.
- `personsOwn` tests `!app?.fromApp` (`server/index.ts:7135`). Item 3
  above. From batch 26 `engines/turn-lifecycle.md`.

Problems of `changelog.md` sections 5, 6 and 7 in this range:

- The same work done two times, or lost: a queued page or pick can still
  be used up as the answer to a parked question (item 4, fact 1). A
  restart now keeps the chips of an interrupted follow-up (item 3).
- A turn or a wait that does not end: not found. A pick answer that the
  hold hides is not sent at all (item 1). The viewer decides how long it
  waits; that is UI and was not read.
- State lost at a restart: the chips are kept (item 3). `fromApp` of an
  interrupted follow-up is still not restored.
- A feature added, then removed or reversed: the commit first put the
  pick behind a flag `browserAnnotate`, then removed the flag in the same
  pull request (commit message). No server line names the flag now.

## 2. Files read completely

Line counts at `ad27f0716`.

### Group 1: the streamed reply in the window

| File | Lines |
|---|---|
| `src/state/live-reply.ts` | 370 |
| `src/state/live-reply.test.ts` | 322 |
| `src/components/ChatView.live-reply.test.ts` | 212 |
| `src/components/ChatMarkdown.streaming.test.ts` | 197 |
| `src/components/ChatMarkdown.stream-fade.test.ts` (new since `3aec210`) | 83 |
| `src/components/ChatMarkdown.stream-identity.test.ts` | 228 |
| `src/components/ChatMarkdown.tsx` (two ranges, 1-500 and 500-989) | 989 |
| `src/lib/markdown-stream-blocks.ts` | 226 |
| `src/lib/markdown-stream-pieces.ts` | 86 |
| `src/components/CodeBlock.tsx` | 329 |
| `src/lib/live-events.ts` | 413 (504 in v0.1.190) |
| `packages/phone-protocol/src/runtime-events.ts` | 213 |

### Group 2: the live step on the server

| File | Lines |
|---|---|
| `server/harness/live-steps.ts` | 225 |
| `server/harness/live-steps.test.ts` | 171 |
| `server/step-summary.ts` | 276 |
| `server/step-summary.test.ts` | 113 |
| `server/harness/bus.ts` | 317 |
| `server/harness/progress-gate.ts` | 80 |
| `server/harness/public-reply.ts` | 17 |
| `server/harness/text-items.testkit.ts` | 53 |
| `server/redact.ts` | 48 |
| `server/tool-summary.ts` | 122 |
| `server/drivers/tool-progress.ts` | 150 |
| `packages/phone-protocol/src/turn-progress.ts` | 68 |
| `server/testing/live-reply-cases.ts` | 59 |
| `server/drivers/claude-live-reply.test.ts` | 55 |
| `server/drivers/acp/live-reply-matrix.test.ts` | 81 |
| `scripts/verify-live-reply.ts` | 299 |

### Group 3: the timer, the status line and the "Now" card

| File | Lines |
|---|---|
| `src/components/TurnPresence.tsx` | 256 |
| `src/components/TurnPresence.test.ts` | 221 |
| `src/components/NowCard.tsx` | 71 |
| `src/state/turn-status.ts` | 123 |
| `src/state/turn-status.test.ts` | 112 |
| `src/components/WorkingIndicator.tsx` | 32 |
| `src/lib/turn-tail.ts` | 29 (43 in v0.1.190) |
| `src/lib/activity-runs.ts` | 190 |
| `src/lib/now-steps.ts` | 92 |
| `src/lib/live-activity.ts` | 209 |
| `src/lib/friendly-activity.ts` | 54 |
| `src/lib/working-time.ts` | 7 |
| `src/lib/tool-liveness.ts` | 19 |
| `src/lib/stop-turn.ts` | 106 |
| `src/components/StatusActivityRow.tsx` | 43 |
| `src/components/ActivityRun.tsx` | 57 |
| `src/hooks/use-live-tool-ids.ts` | 20 |
| `src/components/ChatView.live-status.test.ts` | 244 |
| `src/components/ChatView.follow.test.ts` | 64 |
| `scripts/testing/thinking-timer-ui.e2e.test.ts` | 278 |
| `server/host/idle-threads.ts` | 50 |

### Group 4: the chat view and its document

| File | Lines |
|---|---|
| `src/components/ChatView.tsx` | 1,201 (1,180 in v0.1.190) |
| `docs/verification/chat-ui.md` | 337 |
| `docs/verification/evidence/chat-ui/chat-ui.png` | image, 1280×577 |
| `src/lib/use-media-query.ts` | 32 |
| `src/components/mascot-beat.ts` | 19 |
| `src/lib/automation-note.ts` | 73 |
| `git diff 3aec210 ad27f0716` of `ChatView.tsx`, `live-reply.ts` and `chat-ui.md` | 98 changed lines |

### Group 5: the queued message and the usage details

| File | Lines |
|---|---|
| `src/components/ComposerQueuedMessages.tsx` | 173 |
| `src/components/ComposerQueuedMessages.test.ts` | 280 |
| `src/state/queue-receipts.ts` | 68 |
| `server/steer-queue.ts` | 325 |
| `src/components/EngineUsage.tsx` | 278 |
| `scripts/testing/usage-details-ui.e2e.test.ts` | 156 |
| `src/lib/usage.ts` | 143 |
| `src/lib/chat-usage-summary.ts` | 24 |
| `src/lib/cache-keepwarm.ts` | 23 |

### Group 6: the parts to record only

| File | Lines |
|---|---|
| `scripts/testing/control-omb-ui.ts` | 525 |
| `scripts/testing/control-omb-ui.e2e.test.ts` | 392 |
| `scripts/testing/bot-tools-ui.e2e.test.ts` | 240 |
| `scripts/testing/threads-preview.tsx` | 34 (35 in v0.1.190) |
| `src/lib/feature-flags.ts` | 99 |
| `src/lib/feature-flags.test.ts` | 100 |
| `src/components/skill-burger/SkillBurgerSlot.tsx` | 93 |
| `src/components/skill-burger/SkillBurger.tsx` | 261 |
| `src/components/skill-burger/SkillBurger.dom.test.ts` | 173 |
| `src/components/InspectorPanel.tsx` | 270 |
| `src/components/RunLog.tsx` | 63 |
| `shared/inspector.ts` | 21 |
| `src/lib/inspector-window.ts` | 72 |
| `src/lib/taskTimeline.ts` | 66 |
| `server/drivers/native.ts` | 118 |
| `DESIGN.md` | 421 |

### Large files, read in ranges

| File | Ranges |
|---|---|
| `src/state/store.tsx` (3,277) | 170-182, 225-290, 365-380, 560-592, 765-775, 895-930, 1565-1626, 2015-2035, 2094-2100, 2230-2399, 3040-3065, 3115-3140, 3180-3211 |
| `server/index.ts` | 4655-4690, 5365-5385, 5440-5455, 6251-6315, 6360-6370, 6395-6432, 6630-6800, 7120-7140, 14740-14750 |
| `server/store.ts` | 515-535, 1600-1635, 1790-1860 |
| `src/components/Composer.tsx` (980) | 130-159, 415-494, 740-769, 876-896 |
| `server/routes/bot-messages.ts` (874) | 365-472 |
| `src/components/ChatMoreMenu.tsx` (289) | 1-60, 150-215 |
| `shared/redact.ts` | 36-50, 70-168 |
| `src/styles.css` | 8-15, 1305-1385 |
| `server/drivers/acp/quiet-status.ts` (444) | 27-63, 300-320, 355-380 |
| `src/components/AppSettingsRows.tsx` (423) | 320-380 |
| `scripts/control-omb.ts` (556) | 37-48, 108-116, 480-510 |
| `shared/skill-burger/layers.ts` (506) | 1-15, 400-415, 498-506 |
| `src/lib/inspector.ts` (197) | 1-60, 112-197 |
| `src/lib/skill-burger.ts` (208) | 14-22, 148-153 |
| `server/routes/channels.ts` | 475-495 |
| `server/message-db.ts` | 328-364 |
| `server/registry-save.ts` | 45-62 |
| `server/turn-watchdog.ts` | 265-282 |
| `src/locales/en.json` | the keys cited in section 5 |

### Batch 22: the update to `68e42e6e61` (v0.1.198)

Line counts at `68e42e6e61`. Two readers read these files completely.

| File | Lines |
|---|---|
| `server/skill-burger/script/README.md` | 93 |
| `server/skill-burger/script/burger.ts` | 202 |
| `server/skill-burger/script/run.ts` | 349 |
| `server/skill-burger/script/state.ts` | 108 |
| `server/skill-burger/script/skill.ts` | 33 |
| `server/skill-burger/script/resume-child.ts` | 13 |
| `server/skill-burger/script/fake-executors.ts` | 52 |
| `server/skill-burger/script/burger.test.ts` | 134 |
| `server/skill-burger/script/run.test.ts` | 170 |
| `server/skill-burger/script/job.test.ts` | 191 |
| `server/skill-burger/runs.ts` | 191 |
| `server/skill-burger/executors.ts` | 369 |
| `server/skill-burger/runner.ts` | 552 |
| `server/cloud-computer-background.ts` | 184 |
| `skills/script-burgers/SKILL.md` | 78 |
| `skills/script-burgers/manifest.json` | 22 |

Read in part: `server/index.ts` (388-394, 3038-3040, 11043-11080,
11885, 13378-13418), `server/direct-apply.ts` (1-40),
`server/skills.ts` (461-500, 1254-1263), `server/boat-command.ts`
(50-66), `server/config.ts` (566-567),
`server/drivers/agents-workflow-tool.ts` (20-42, 70), `NOTICE` (65-69),
`package.json` (137).

## 3. How it works

### 3.1 A frame gets to the window

1. The window parses each SSE message. It drops `ping` and `hello`. It gives
   each other frame to `tapLiveFrame`, then to the app store
   (`src/lib/live-events.ts:293-297`, `:352-355`). (v0.1.190: a direct web
   browser reads a WebSocket first, with the event stream as the fallback.
   The parse is at `live-events.ts:365-376`, and the tap at `:440`. See item
   12 of the section "Changes up to `54a74441f`".)
2. `tapLiveFrame` (`live-events.ts:134-144`, at `:158-168` in v0.1.190):
   - A `runtime` frame goes to `noteTurnEvent` (the status line), then to
     `noteLiveReplyEvent` (the live reply), then to `recordRuntimeEvent`.
   - A `message` frame of a bot text goes to `noteLiveReplyMessage`.
3. The tap runs before the app store queues the frame
   (`store.tsx:3204-3208`). Thus the live stores are one frame ahead of the
   transcript. The draw step hides this difference (3.3, step 4).
4. The app store ignores deltas. Its `runtimeFrameAction` passes only
   `turn.started`, `session.model-variants` and `turn.completed`
   (`store.tsx:2026-2031`, test `store.test.ts:2706-2715`).
5. On `hello` with `resumed: false`, the store runs these steps
   (`store.tsx:3196-3203`):
   1. It applies the waiting frames.
   2. It calls `publishMissedFrames()`, which calls `forgetLiveReplies()`
      (`live-events.ts:97-99`).
   3. It drops the frames that arrived before the load.
   4. It calls `forgetLiveTurns()`. This clears only the turn ids of Stop
      (`stop-turn.ts:38-41`). It does not clear the status line store.
   5. It loads all data again.

### 3.2 A delta grows a live item (`live-reply.ts:83-99`)

1. The window drops the delta if one of these is true (`:88-89`):
   - `streamKind` is not `assistant_text`. Reasoning text never shows.
   - The delta is empty.
   - Its `eventId` is in the set of known ids (4,096 ids, `:65-70`).
   - The thread is `skipping` (after Stop).
   - The global flag `gapped` is set and this thread had no boundary since
     the gap.
2. It finds the item with the same `itemId`. With no `itemId` (an old
   server), it takes the last open item of the same turn (`legacyOpen`,
   `:119-123`).
3. If the item exists and is not done, it adds the delta (`:91-93`). A delta
   for a done item is dropped (`:93`, test `live-reply.test.ts:247-253`).
4. If no item matches, it starts a new item. First it drops each item that is
   not done (`:96-99`). The code comment says: "an earlier one still open
   never completes". The new item has `at: Date.now()`, the clock of the
   window.
5. `put` keeps the last 32 items of a thread and 200 threads. It tells the
   listeners only when the items changed (`:54-63`).

### 3.3 The item completes and the stored message replaces it

1. `item.completed` of `assistant_text` (`:100-105`):
   1. It is dropped if its `eventId` is known.
   2. It records a boundary for the gap rule.
   3. If a matching item is open, it sets the full text and `done: true`. The
      server already masked that text (`server/harness/public-reply.ts:9-14`).
   4. If no item matches (no delta came), it makes nothing. The row then
      comes only from the store.
   5. It always clears `skipping`.
2. A bot text `message` frame sets `savedAs` on the item with the same
   `itemId`. With no `itemId`, it takes the first done, unsaved item of the
   turn (`:127-139`). It adds the message id to `streamed` (500 ids), so the
   stored bubble does not play its entry animation again (`:173-175`,
   `ChatView.tsx:423`).
   - Edge case: the match by `itemId` does not check `done`. `savedAs` can
     be set on an item that still streams.
3. `useLiveTranscriptLayout` (`:351-360`) builds the list:
   - It hides an item when the transcript has a message with its `itemId` or
     with its `savedAs` id (`drawnAfter`, `:246-263`). The live row and the
     stored row are never drawn together. They swap in the same render.
   - It adds live rows only when the window of rows ends at the newest
     message (`:285-288`).
   - It calls `settleLiveReplies` in an effect after the render (`:358`).
4. The swap by `itemId` works also when the `message` frame never arrived,
   for example after a reload (`live-reply.test.ts:226-231`).
5. A live row in the list is a stand-in with no words (`:340-346`). The
   bubble reads the words itself with `useLiveRow` (`:210-216`,
   `ChatView.tsx:301`). Thus a new word does not render the list again.

### 3.4 The text that a live row shows (`live-reply.ts:181-186`)

1. For an open item, the text stops after the last space or line break. A
   tab is not a cut point. Text with no space shows nothing.
2. A client cancel sentence shows as nothing (`shared/client-cancel.ts:23-40`).
3. Each other text goes through `redactSecretsInText` before it shows.
4. Whitespace-only text makes no row (`:265-267`).
5. A live row gets no file links, no attachments and no published-site cards
   (`ChatView.tsx:335`, `:339`). Its actions are hidden and inert
   (`MessageActions.tsx:77-78`).

### 3.5 Turn start, turn end, Stop and gap

1. `turn.started` keeps only items that are saved and belong to this turn. An
   event with no `turnId` drops all items (`:108-111`).
2. A turn end keeps only saved items (`:112-114`). The window counts four
   events as a turn end (`isTurnEnd`, `:78-80`): `turn.completed`,
   `cap.exhausted`, `session.exited` and `runtime.error` with
   `terminal: true`. A turn end does not compare `turnId`.
3. A `runtime.error` that is not terminal changes nothing
   (`live-reply.test.ts:108-110`).
4. Stop (`stop-turn.ts:64-92`):
   1. A second press on the same thread within 1,000 ms does nothing.
   2. The window calls `stopLiveReply`, which sets `skipping: true` and keeps
      the text (`live-reply.ts:143-145`). This occurs **before** the POST
      (`stop-turn.ts:70`).
   3. It sends `POST /api/bots/:id/interrupt` with `{threadId, turnId}`.
   4. On "already-stopped", it forgets the live turn id (`:82-85`).
   5. On an error, the next press counts as new, and the error shows
      (`:86-91`). Nothing clears `skipping`. The text stays frozen until the
      next `item.completed`, `turn.started` or turn end.
5. A gap (`forgetLiveReplies`, `:148-154`) sets the module flag
   `gapped = true` and drops each unsaved item. While the flag is set, a
   thread draws deltas only after a boundary on that thread: `item.completed`,
   a tool `item.started`, `turn.started` or a turn end.
6. Only `resetLiveReplies` sets `gapped` to false, and only tests call it
   (`:362-369`). The first load of the window always goes through step 5 of
   3.1. Thus, after start-up, a reply that streams shows nothing until its
   next boundary. The earlier research found this (`event-bus-fold.md`,
   3.16 step 8). It is still true.

### 3.6 Streaming Markdown and code blocks

1. `ChatMarkdown` reads `StreamingReplyContext`. `ChatView` sets it only
   around a `live:` row (`ChatView.tsx:738`).
2. While the text streams, `markdownParts` cuts it into blocks
   (`ChatMarkdown.tsx:877-890`, `:888-901` in v0.1.190). It parses each finished block one time and
   keeps the result by its text. It parses only the last block again.
3. `splitMarkdownBlocks` (`markdown-stream-blocks.ts:29-95`) cuts at a blank
   line only when the next line does not continue the block. It never cuts in
   a code fence, in display math or in an HTML block. It returns null (one
   parse of all text) for text with `\r`, link reference definitions or
   footnotes.
4. For a long list or table in the last block, `splitStreamPieces` cuts it
   into items or rows (`:102-192`). Only the last item or row is parsed
   again. A block with math, a tab or `\r` is not cut (`:199-203`).
5. `drawStreamPieces` (`markdown-stream-pieces.ts:70-86`) joins the parsed
   pieces into one list or one table. If a piece has an unexpected shape, it
   returns null, and the caller parses the whole block
   (`ChatMarkdown.tsx:947-950`, `:958-961` in v0.1.190).
6. An open code fence as the last block is drawn as `<CodeBlock open>` with
   the key `pre-0` (`ChatMarkdown.tsx:659-667`, `:959`. In v0.1.190:
   `:670-678`, `:970`). That key is the key
   that the parser gives the `pre` element. Thus the element stays the same
   when the fence closes. This is new since `3aec210`.
7. An open code block (`CodeBlock.tsx:164-329`):
   - It has no colours. Colours start only for a closed block of 100,000
     characters or fewer, near the screen (`:164`, `:206-207`).
   - In Advanced mode, its action row is invisible and inert (`:283`). In
     Simple mode, it has no action plate (`:260`).
   - Mermaid draws only from a closed fence (`ChatMarkdown.tsx:677-679`, `:688-690` in
     v0.1.190).
8. Fade: while the text streams, the root has `data-streaming`. Each new
   top-level block fades in over 600 ms, one time, only when the person
   allows motion (`ChatMarkdown.tsx:956`, `styles.css:1340-1354`. In v0.1.190:
   `ChatMarkdown.tsx:967`, `styles.css:1354-1365`). This is new since
   `3aec210`. There is no caret.
9. A streaming reply loads no files and no pictures (`ChatMarkdown.tsx:952-953`,
   `:963-964` in v0.1.190).
10. Code blocks on a phone and on touch screens:
    - The `touch` variant is `(hover: none), (pointer: coarse)`
      (`styles.css:11-15`, `:18-22` in v0.1.190). A comment says that each
      hover-only control must also show on touch, and `touch-actions.test.ts`
      checks it (`:8-10`, `:13-17` in v0.1.190).
    - Simple mode: the action plate is always visible on touch. Its buttons
      grow from 28 px to 44 px (`CodeBlock.tsx:174`, `:185`).
    - Advanced mode: below 40 rem or on touch, the actions take a full row
      and wrap. Each button is at least 44×44 px (`styles.css:1361-1380`,
      `:1372-1385` in v0.1.190).
    - The "Copy" word shows only on a small screen or on touch
      (`CodeBlock.tsx:319-322`).
    - Code scrolls sideways unless the person turns on wrap
      (`CodeBlock.tsx:246-254`).
    - The phone layout of the chat starts at `(max-width: 767.98px)`
      (`src/lib/use-media-query.ts:32`).
11. (v0.1.190) An unpaired display math fence (`$$`) shows as text. The
    window escapes the last fence when the count is odd
    (`ChatMarkdown.tsx:566-571`). See item 4 of the section "Changes up to
    `54a74441f`".

### 3.7 The live step of a tool call (server)

1. A driver sends `item.started` for a tool. The bus calls
   `LiveSteps.observe` (`bus.ts:113`, `live-steps.ts:84-117`).
2. `toolStep` (`step-summary.ts:247-276`) makes the step from the redacted
   `summary` and `input` of the call:
   - **command**: the program and its first plain argument, for example
     "pnpm test". It skips `cd`, `export`, `echo`, `sudo` and similar words
     (`:91-115`, `:171-199`).
   - **web**: the search query.
   - **fetch**: the host. The detail is host and path, never the query string
     or a password (`:132-140`, `:260-266`).
   - **write**, **edit**, **read**: the base name of the file.
   - Each other tool (Grep, MCP tools) gets no step (`step-summary.test.ts:108-112`).
3. Each text is redacted before it is cut (`step-summary.ts:11-14`). The
   target has 60 characters or fewer, the detail 200 or fewer. A
   `NAME=value` shows as `NAME=…` (`:16-20`).
4. The bus stores the step in the `item.started` event of the log
   (`bus.ts:128`, `:170`). The server also stores it as `tool.step` on the
   activity row (`index.ts:6421-6430`).
5. After the bus delivers `item.started`, it calls `announce`, which sends a
   `turn.progress` frame with the step (`bus.ts:129`, `live-steps.ts:120-123`).
6. The engine's own progress reports (`turn.progress` from Claude, Codex and
   ACP) get the words of the tracked step (`live-steps.ts:126-131`).
7. Command output (`item.output`, from Codex and ACP only) becomes a `tail`:
   the last two lines, with escape codes removed, redacted, and 160
   characters or fewer. One tail frame each second for each call. The server
   keeps the last 8 KiB of output (`live-steps.ts:15-18`, `:135-162`).
8. After 60 s, each 15 s, the server adds a quiet part. It samples the
   process tree of the engine: network, busy or idle (`live-steps.ts:189-217`,
   `quiet-status.ts:28-37`, `:361-380`).
9. Each frame then goes through `ProgressGate`: one frame for each thread in
   400 ms, and a frame equal to the last one is dropped
   (`progress-gate.ts:9`, `:38-57`). A status event (`turn.started`, a delta,
   `item.started`, `item.completed`, `request.opened`) drops a waiting frame
   (`bus.ts:43`, `:114`).
10. `item.completed` of the tool removes the call (`live-steps.ts:91-99`). A
    terminal event removes all calls of the thread (`:85-90`).
11. The server never writes `turn.progress` and `item.output` to a log. But
    the SSE replay buffer keeps `turn.progress` frames in memory and sends
    them again on a resume (`index.ts:4676`, `server/host/sse-replay.ts:15-17`).
    The type comment says "nothing stores it" (`runtime-events.ts:119-121`).

Edge cases:

- A call whose `item.completed` never arrives, in a turn that never ends,
  stays in memory. The 15 s sample continues. There is no limit
  (`live-steps.ts:71`).
- `EventBus.detach` removes an adapter but sends no terminal event. Its
  calls stay (`bus.ts:311-316`).
- A call that ends in less than 400 ms loses its step frame in the gate. The
  window then takes the step from the stored activity row
  (`src/lib/live-activity.ts:174-176`).

### 3.8 The status line store (`src/state/turn-status.ts`)

1. Each frame sets `lastFrames[thread] = Date.now()`, for at most 500
   threads (`:46-49`).
2. A frame with another `turnId` starts a new entry
   `{turnId, ended: false, status: null}` (`:50-53`).
3. The effect of each event:

| Event | Effect | Lines |
|---|---|---|
| `turn.started` | `ended: false`, no status | `:55-56` |
| `turn.completed`, `cap.exhausted`, `session.exited` | `ended: true`, no status | `:57-60` |
| `turn.progress` | the step: activity, target, detail, size, quiet, tail | `:61-67` |
| `content.delta` | "thinking" for reasoning, "reply" for reply text | `:68-69` |
| `item.started` | keeps the step only for the same `itemId`, else clears it | `:70-71` |
| `item.completed`, `request.opened` | clears the step | `:72-74` |
| `context.summarizing` | sets or clears "summarizing" | `:75-80` |
| each other event, also `runtime.error` | no change | `:81-82` |

4. A terminal `runtime.error` does **not** end the entry. `live-reply.ts`
   counts it as an end (`:78-80`). The bus counts it as an end
   (`bus.ts:45-50`). Thus three modules have two different lists of turn
   ends.
5. Nothing clears this store at a gap. `resetTurnLive` runs only in tests
   (`turn-status.ts:120`). A step from before the gap can stay until a frame
   with a new `turnId` arrives.

### 3.9 The thinking timer

1. The server sets `task.turnStartedAt = Date.now()` when the task changes
   from idle to busy. It deletes the stamp when the task stops being busy
   (`server/store.ts:1617-1621`). This is the server clock.
2. The server does not save the stamp to disk (`server/registry-store.ts:75`).
   At start, each task is idle (`server/store.ts:526-529`).
3. The window copies the stamp to the task (`store.tsx:374`).
4. `ChatView` sets `busySince = bot.turnStartedAt ?? Date.now()` while busy,
   in an effect (`ChatView.tsx:899-902`).
   - The first render after busy starts has no `since`. That frame shows
     "Working" with no timer (`TurnPresence.tsx:193`, `:184` in v0.1.190).
   - With no server stamp, the window clock is the start. That fallback
     starts again at each change of thread.
5. `WorkingTimer` writes `formatElapsed(Date.now() - since)` into its own
   text node each second, outside React (`WorkingIndicator.tsx:21-31`).
6. `formatElapsed` gives "42s" or "1m 05s". It changes a negative value to
   0 (`working-time.ts:1-7`). This is the only guard against a difference
   between the server clock and the window clock.
7. The timer keeps its count after a change of thread, for a 1:1 chat and
   for a room (`thinking-timer-ui.e2e.test.ts:144-207`, `:209-277`).
8. The timer has no stopped state. It disappears with the status line.
9. Simple mode does not show the timer. It puts it in the tooltip of the
   status line, and computes the tooltip only at a render (`TurnPresence.tsx:225`,
   `:216` in v0.1.190).

### 3.10 When the status line shows and hides

1. `waiting = bot.busy && bot.activity !== "waiting-on-you" &&
   showWorkingDots(bot.busy, lastMessage, undefined, live.ended)`
   (`ChatView.tsx:860`).
2. `showWorkingDots` (`turn-tail.ts:7-19`):
   - It is false when the task is not busy.
   - It is true when there is no last row, or the last row is not a bot text.
   - In a room, it is true when another bot spoke last.
   - Else it is true until `turnEnded`.
3. The code comment says: "a settled reply at the tail hides them only once
   the turn has ended; no timer ever does" (`turn-tail.ts:5-6`). A sentence in
   the middle of a turn does not hide the line.
4. When a bot text arrives while the line shows, the window keeps the
   presence for 520 ms in an "answer" phase, with no status text
   (`ChatView.tsx:876-885`, `TurnPresence.tsx:130`, `:146-150`. In v0.1.190:
   `TurnPresence.tsx:121`, `:137-141`).
5. `presenceVisible = waiting || popping || teammatesWorking`
   (`ChatView.tsx:887`). "Teammates working" shows in Simple mode while the
   bot waits for other bots (`:886`).
6. The line goes under the live bubble while a live reply exists
   (`useHasLiveReply`, `:888-889`).
7. Advanced mode draws "Working · timer · phrase · size · quiet or silence"
   (`TurnPresence.tsx:190-221`). Simple mode draws the avatar and one friendly
   phrase (`:179-189`, `friendly-activity.ts:42-53`). (v0.1.190: the
   `TurnPresence.tsx` lines are `:181-212` and `:170-180`. `friendly-activity.ts`
   grew in the gap. `friendlyNowPhrases` is at `:94-112`, and the tool name
   pattern at `:27` no longer freezes the line. See item 5 of the section
   "Changes up to `54a74441f`".)
8. Phrases change each 4 to 6 seconds (`live-activity.ts:207-209`). The quiet
   and silence parts render again each 15 s (`TurnPresence.tsx:62-82`).
   (v0.1.190: they read one shared clock that does not tick while the window
   is hidden, `TurnPresence.tsx:63-73`. See item 10 of the section "Changes
   up to `54a74441f`".)
9. "nothing new for {count} min" shows after 2 minutes with no frame
   (`now-steps.ts:83-92`).
10. The phrase order is: the live step, then the first sentence of a notice
    row, then the running tool row (`live-activity.ts:120-127`).

### 3.11 The "Now" card

1. `useTurnNow` (`NowCard.tsx:47-71`) runs in `ChatView` (`:857`).
2. `nowSteps` (`now-steps.ts:57-69`) takes the activity rows with an
   `itemId` after the last user text that was not a steer. A row is "now"
   with no `ok`, "done" with `ok: true` and "failed" with `ok: false`. It adds
   the live call as `live:<itemId>` when no row has that id yet. It keeps the
   last four.
3. The tail shows only for a `command` step (`NowCard.tsx:54`).
4. The card exists only when it has steps or tail lines (`NowCard.tsx:69`).
   The status line is then a toggle button (`TurnPresence.tsx:157-158`,
   `:233-247`). Escape folds it (`:162-174`). (v0.1.190: `:148-149`,
   `:224-238`, `:153-165`.)
5. "Open activity" opens the Activity panel on the turn. A remote client
   does not get it (`NowCard.tsx:55-60`).
6. The card disappears with the status line.

### 3.12 "Worked for"

1. `workedLabel` gives "Worked for {elapsed}" from 1 s, else "Worked"
   (`activity-runs.ts:57-59`).
2. The start is the last user message before the turn, from the stored
   message times (`activity-runs.ts:51-54`). The timer uses another start,
   `task.turnStartedAt`. The two can differ. A queued message can make the
   label longer than the turn (not checked, see section 9).
3. A settled turn folds its tool steps behind a "Worked for" chip
   (`activity-runs.ts:75-112`, `TurnNarrationRun.tsx:18-42`). Simple mode
   puts the time in the tooltip of the last bubble (`ChatView.tsx:626`).
4. A stopped or failed turn has no final row. It gets no label and no fold
   (`activity-runs.ts:68`, `:83-88`).

### 3.13 What clears a turn that does not end

| Part | What clears it | Lines |
|---|---|---|
| Live reply text | `turn.started`, a turn end of the four kinds, a gap (unsaved items), eviction | `live-reply.ts:78-80`, `:108-114`, `:148-154` |
| `skipping` after Stop | `item.completed`, `turn.started`, a turn end | `live-reply.ts:105`, `:111`, `:114` |
| The step | `item.completed`, `request.opened`, a turn end of three kinds, a new `turnId` | `turn-status.ts:50-60`, `:72-74` |
| The status line, the timer, the "Now" card | the task is not busy, or waits on the person, or a settled reply plus `ended` | `ChatView.tsx:860`, `turn-tail.ts:13-18` |
| The busy flag (server) | the end of the turn, a Stop of a thread that no engine holds, the watchdog | `server/host/idle-threads.ts:1-3`, `server/index.ts:14747`, `server/turn-watchdog.ts:269-280` |

1. The window has no timer that clears any of these parts. This is on
   purpose (`ChatView.tsx:859`, `turn-tail.ts:5-6`).
2. If the end frame does not arrive and the task stays busy, the line stays.
   After 2 minutes it shows "nothing new for N min". The server keeps sending
   a quiet part each 15 s while it tracks a call.
3. The fix of v0.1.151 is on the server. A Stop frees at once a thread that
   no engine holds. The watchdog checks each 60 s and frees a thread that
   nothing held for `stallMs` (`server/index.ts:4934`,
   `server/host/idle-threads.ts:26-47`). A turn that an engine holds waits for
   its own end (`idle-threads.ts:2-3`).
4. The Stop button shows only when `!simpleHead && (bot.busy ||
   bot.waitingForTeammates)` (`ChatView.tsx:1015`). `simpleHead` is
   `!advanced && !remoteClient` (`:761`). Thus Simple mode on the desktop has
   no Stop in the header. The composer has its own Stop
   ([`queue-and-steer.md`](queue-and-steer.md), 5.3).
5. A terminal `runtime.error` with no `turn.completed` drops the live text but
   keeps the step (3.8, step 4).

### 3.14 The edit of a queued message

The server has no edit route at `ad27f0716`. The allow list has only `DELETE
…/queue/:id` and `POST …/queue/:id/steer`, for bots and for rooms
(`server/request-auth.ts:54`, `:374-375`, `:422-423`). An edit is a remove,
then a refill of the composer.

1. The pencil shows on each row only when the composer is not locked
   (`Composer.tsx:764`, `ComposerQueuedMessages.tsx:148-158`). A shared team
   chat shows no queue rows (`Composer.tsx:421-422`).
2. A click calls `editQueued(queueId)` (`Composer.tsx:452-470`). It keeps the
   draft id of the moment of the click.
3. It sends `cancelQueued`, or `cancelGroupQueued` for a room. The store does
   not remove the row first. The row stays until the server answers
   (`store.tsx:2242-2246`).
4. The window sends `DELETE /api/bots/:id/queue/:queueId` with `{threadId}`
   (`store.tsx:2292-2293`).
5. The server (`server/routes/bot-messages.ts:375-389`):
   1. It refuses with 403 `queued_not_yours` when another person queued the
      message in a shared chat (`:382-383`).
   2. It removes the item from the memory queue. It marks the table row
      `cancelled` with empty text and keeps its `send_id`
      (`steer-queue.ts:286-298`, `:301-313` in v0.1.190, `message-db.ts:335-348`).
   3. If the item is not there, it answers 404 "no such queued message"
      (`:384-386`).
   4. It opens again a widget whose press made this queued message (`:387`).
   5. It answers 200 `{ok: true}` and sends a `bot.queued` frame
      (`index.ts:4719`).
6. On 200, the window removes the row and records a receipt
   (`store.tsx:1602-1612`). Then it puts the words at the top of the draft,
   above the text that the person typed, and adds the citations again as
   attachments (`Composer.tsx:456-467`, `drafts.ts:317-343`). It moves the
   caret to the end of the words only if the same draft is still open.
7. Nothing is sent. A later Send is a new send with a new `sendId`
   (`store.tsx:2355`). The server decides again: queue, steer or start.

Error paths and edge cases:

- **A drain starts the message first.** The drain removes the entry from the
  memory map before it runs (`steer-queue.ts:203-212`, `:218-227` in
  v0.1.190). The DELETE then gets
  404, and the window shows the error. The window does not give the words back, and the
  message runs one time.
- **A steer holds the queue.** The edit gets 404. If the steer fails, the
  server puts the items back (`steer-queue.ts:301-317`, `:316-332` in
  v0.1.190).
- **The answer of the DELETE is lost.** The server cancelled the message,
  but the window never runs the refill. The words are lost (from the code at
  `store.tsx:2292-2298`, not run).
- **What an edit loses**: the place in the queue, `replyToId`, `dataContext`,
  `mentions` and `peerAsk`. The window row has only `{queueId, text, reason,
  sender}` (`store.tsx:568`, `steer-queue.ts:20-48`). After v0.1.198 a queued item
  also has `pointedRefs`, the chips of page picks and file comments, and
  the window row still does not have them (see the section "Changes up to
  `741b0e8684`", item 4).
- **Pictures**: an `<attached-image … />` tag goes back into the draft as raw
  text (`citations.ts:124-140`).
- **A send again with the old `sendId`** gets 409 (`index.ts:7130-7131`).
- **Rooms**: the same 403 and 404, but no widget reopen. `cancelGroupQueued`
  records no receipt (`store.tsx:1615-1623`).

### 3.15 The usage details

1. While a turn runs, the server keeps `thread.token-usage.updated` in
   memory only (`index.ts:6632-6637`). The window gets no live usage.
2. On `turn.completed`, the server takes `event.usage` or the last report
   (`index.ts:6678-6679`, `:6709`). For a 1:1 bot it calls
   `store.addTaskUsage` (`index.ts:6712-6718`).
3. `addTaskUsage` (`server/store.ts:1805-1842`, `:1801-1838` in v0.1.190):
   - A NaN or a negative value becomes 0 (`:1816`, `:1812` in v0.1.190).
   - It adds input, output and one turn. `cachedInput` is never more than
     the input.
   - The cost stays `null` until a turn reports one.
   - It writes `lastTurn` again each turn.
   - It saves "later", then emits a `bot` change at once (`:1839-1840`,
     `:1835-1836` in v0.1.190). The
     code says that a crash loses the usage of the last turn
     (`server/registry-save.ts:54-55`).
4. The ledger and the digest get the same numbers and the model
   (`index.ts:6727-6756`). Rooms book the ledger only (`:6784-6800`).
5. The window shows the usage as the "Usage" row of the chat menu
   (`ChatMoreMenu.tsx:157-164`). The row text is the cost, or the uncached
   input, or the input (`usage.ts:132-137`, `:133-138` in v0.1.190). The tooltip comes from
   `chat-usage-summary.ts:6-24`. It has these lines: turns, the token split, the last message, the context,
   the context warning at 80 %, the cache keep-warm line and the cost.
6. The row is not there when the thread has no usage or 0 turns
   (`chat-usage-summary.ts:9`).
7. A click opens the Usage page of the bot (Advanced) or of the app (Simple)
   (`ChatMoreMenu.tsx:163`).

Edge cases:

- A turn with no usage report still adds a turn and prints "Last message: 0
  input … · 0 output" (`server/store.ts:1816`, `:1829-1834`, `usage.ts:126-130`.
  In v0.1.190: `server/store.ts:1812`, `:1826-1830`, `usage.ts:127-131`). A missing report
  looks like a real zero.
- The cost of the last turn is stored (`lastTurn.costUsd`) but never shown.
  Its test is named "says what the last message alone cost"
  (`usage.test.ts:180-184`).
- `EngineUsage.tsx` is a different feature: the limit bars of the plan of an
  engine (5-hour and weekly), not the tokens of a turn. (v0.1.190: a bot can
  show the bars as one ring that opens Settings > Spending. See item 8 of
  the section "Changes up to `54a74441f`".)
- (v0.1.190) `formatTokens` rounds before it picks the unit, so 999,500
  tokens show "1M" (`usage.ts:32-34`).

### 3.16 The parts recorded only

These parts are not traced step by step. Section 5 has their text.

**The headless-browser driver** (`scripts/testing/control-omb-ui.ts`, 525
lines):

- It opens the real app in a Chrome with no screen, against a fake engine
  server that it deletes at the end. Its verbs are `launch`, `snapshot`,
  `click`, `type`, `press`, `screenshot`, `console`, `eval`, `flag` and
  `wait-settle` (`:321-404`).
- `launch` downloads a pinned browser release and checks its size and
  SHA-256 (`:167-196`). It writes a handle file with mode 0600 (`:500-501`).
- `wait-settle` waits until no bot is busy, the newest message is in the
  page, and the network is idle (`:283-318`).
- It never shows the stderr of the browser tool, because stderr can show
  paths and environment values (`:98-99`).
- The entry point is `scripts/control-omb.ts:501-504`.

**The flag for tool rows** (`src/lib/feature-flags.ts:59-61`):

- `showToolCallsEnabled` is true only when `config.features.showToolCalls`
  is exactly `true`.
- `ChatView` shows tool chips only when the flag is on and, in Advanced
  mode, the Activity tools filter is on (`ChatView.tsx:812`). With the flag
  off, failed turns, status rows and data results still show (`:681-698`).
- The switch `ToolCallsRow` sends `PATCH /api/config` and changes only when
  the server answers (`AppSettingsRows.tsx:334-372`). A remote client does
  not get it (`AppPages.tsx:174`).

**The Skill Burger card** (`src/components/skill-burger/`):

- `ChatView` mounts `SkillBurgerSlot` in the dock (`ChatView.tsx:1169`).
  (v0.1.190: the slot loads only when the chat shows it,
  `src/components/lazy-views.tsx:14`.)
- The card shows when the run since the last ask has two layers or more,
  and one of them is not a read (`shared/skill-burger/layers.ts:559-563`
  at `fa1a92378`. It was `:556-561` at `238f2c67e`. The move from `:502-506`
  to `:561` is in the unread gap. The 2 lines after v0.1.187 are changed
  after v0.1.187. In v0.1.190 the rule is at `:560-564`).
- It fetches the summary and the draft only when the run is finished: not
  busy and no layer running (`SkillBurgerSlot.tsx:42-62`).
- "Add Skill Burger" sends `POST /api/skill-burgers`. Undo sends `DELETE
  /api/skill-burgers/<name>?sha256=<sha>` (`SkillBurger.tsx:108-132`).
- The saved state is a module map in the window. A reload forgets it
  (`src/lib/skill-burger.ts:148-153`).
- The server part is 47 files in `server/skill-burger/` and 14 in
  `shared/skill-burger/` at `fa1a92378`, tests included. At `238f2c67e` it
  was 39 and 14. The 8 new files are tests (changed after v0.1.187). The
  move from 18 and 13 is in the unread gap. A saved burger is a skill folder with `SKILL.md`
  and `workflow.json`.

**The Inspector** (`src/components/InspectorPanel.tsx`):

- The chat menu opens it (`ChatMoreMenu.tsx:173-180`). Only a remote client
  does not get it. Simple mode gets it too.
- **Run log**: made from the stored messages, redacted, the last 200
  entries (`taskTimeline.ts:27-66`, `RunLog.tsx:19`).
- **Events** and **Raw**: `GET /api/threads/:id/events?limit=400`, from the
  event log and the native log of the thread (`InspectorPanel.tsx:44`,
  `server/thread-events.ts:246-266`).
- Events also adds live runtime frames of the thread, in batches of 16 ms
  (`InspectorPanel.tsx:76-119`). It loads again 400 ms after `turn.completed`
  or `runtime.error` (`:114-117`).
- A row shows its full JSON when the person opens it (`:263-267`).
- The Inspector of approvals belongs to the feature `approval-cards`. The
  reader did not find a separate one in this code.

## 4. The data

### 4.1 The live reply (window memory, `live-reply.ts`)

```ts
interface LiveReplyItem {        // :13-26
  key: string;                   // itemId, or the eventId of the first delta
  itemId?: string; turnId?: string; botId?: string;
  text: string;                  // raw text, not redacted
  at: number;                    // Date.now() of the window
  done: boolean;
  savedAs?: string;              // id of the stored message
}
interface ThreadReplies { items: LiveReplyItem[]; skipping: boolean } // :28-32
```

| Limit | Value | Lines |
|---|---|---|
| `MAX_THREADS` | 200 | `:38` |
| `MAX_SEEN_EVENTS` | 4,096 | `:39` |
| `MAX_STREAMED` | 500 | `:40` |
| `MAX_ITEMS` for each thread | 32 | `:42` |

Module state: `threads`, `listeners`, `seenEvents`, `streamed`, `shapes`,
`gapped` and `boundarySinceGap` (`:44-52`). None of it is stored.

### 4.2 The live status (window memory, `turn-status.ts`)

```ts
interface TurnLive { turnId?: string; ended: boolean; status: LiveStatus | null; reopened?: true } // :13-20
type LiveStatus = Omit<TurnProgressFields, "type"> | { activity: "thinking" | "reply" | "summarizing" } // :9-11
```

At most 500 threads (`:23`).

### 4.3 The step (wire, `packages/phone-protocol/src/turn-progress.ts`)

```ts
type TurnProgressActivity = "write" | "edit" | "command" | "web" | "read" | "fetch" | "search" | "tool"; // :6
interface LiveStep { activity: TurnProgressActivity; target: string /* ≤60 */; detail?: string /* ≤200 */ } // :11-18
type StepQuiet = { kind: "output"; at: number } | { kind: "network" | "busy" | "idle" }; // :22
interface TurnProgressFields {   // :24-42
  type: "turn.progress"; activity: TurnProgressActivity;
  tool?: string; file?: string; bytes?: number; itemId?: string;
  target?: string; detail?: string; quiet?: StepQuiet; tail?: string[];
}
```

`item.started` carries `step?: LiveStep` (`runtime-events.ts:102-114`).
`item.output` and `turn.progress` are "live only" (`:116-121`).

| Constant | Value | Lines |
|---|---|---|
| `DELTA_MERGE_MS` | 50 | `bus.ts:18` |
| `PROGRESS_FRAME_MS` | 400 | `progress-gate.ts:9` |
| `TAIL_FRAME_MS` | 1,000 | `live-steps.ts:15` |
| `TAIL_LINES`, `TAIL_LINE_MAX` | 2, 160 | `live-steps.ts:16-17` |
| `OUTPUT_KEPT` | 8,192 | `live-steps.ts:18` |
| `STEP_TARGET_MAX` | 60 | `step-summary.ts:8` |
| quiet notice, quiet tick | 60 s, 15 s | `quiet-status.ts:28-30` |
| SSE replay buffer | 500 frames, 8,000,000 characters | `sse-replay.ts:15-17` |

### 4.4 The turn on the server

- In memory only: `task.busy`, `task.activity`, `task.turnStartedAt`
  (`server/store.ts:1617-1621`), and `group.turnStartedAt` (`:842`).
- Not saved to disk (`registry-store.ts:75`, `:89`).

### 4.5 The queued message

- In memory: `Map<threadId, QueueEntry>` (`steer-queue.ts:53`). An item has
  21 fields: `messageId`, `text`, `replyToId`, `sendId`, `dataContext`,
  `mentions`, `peerAsk` and more (`:20-49`). After v0.1.198 an item also has
  `pointedRefs` (`server/steer-queue.ts:41-42` at `741b0e8684`; see the
  section "Changes up to `741b0e8684`", item 4).
- On disk: the `chat_followups` table (`message-db.ts:328-332`). The status
  is `pending`, `dispatching`, `cancelled` or `interrupted`.
- Sent to the window: `{queueId, text, reason?, why?, sender?}`
  (`steer-queue.ts:94-97`, `:109-112` in v0.1.190).
- In the window: `pendingQueued` for each thread, and `consumedQueueIds`, 64
  ids at most (`store.tsx:568-569`, `queue-receipts.ts:5`).

### 4.6 The usage of a thread

```ts
interface TaskUsage {            // store.tsx:266-274
  input: number; output: number; cachedInput?: number;
  costUsd: number | null; turns: number;
  lastTurn?: { input: number; output: number; cachedInput?: number; costUsd: number | null };
  context?: { tokens: number; window?: number };
}
```

Stored for each task in `bots.json`, saved "later" (`server/store.ts:1839`,
`:1835` in v0.1.190).

### 4.7 The Inspector

- `NativeRecord {at, dir: "in" | "out", source, msg}` (`shared/inspector.ts:5-10`).
- `InspectorPage {entries, total: {runtime, native}}` (`:16-20`).
- `INSPECTOR_WINDOW_LIMIT = 400` (`inspector-window.ts:4`).

### 4.8 What is stored and where

| Data | Where | Redacted |
|---|---|---|
| Deltas | not stored. Sent live and kept in the SSE replay buffer | no (`index.ts:6308`, `public-reply.ts:1-3`) |
| `item.completed` text | the message row | yes (`public-reply.ts:9-14`) |
| The step | the event log and the activity row | yes (`bus.ts:170`, `step-summary.ts:11-14`) |
| `turn.progress`, `tail`, `quiet` | not stored, in the replay buffer | the tail yes (`live-steps.ts:44-57`) |
| The usage of a thread | `bots.json`, saved later | not secret |
| The queued text | `chat_followups` | no |

## 5. The UI

### 5.1 Components

| Component | What it does | Lines |
|---|---|---|
| `MessagesList` in `ChatView.tsx` | merges live rows into the list | `:613`, `:733-739` |
| `Bubble` | reads its live words with `useLiveRow` | `:301` |
| `ChatMarkdown` | draws Markdown, block by block while streaming | `ChatMarkdown.tsx:855-964` |
| `CodeBlock` | a code block, open or closed | `CodeBlock.tsx:164-329` |
| `TurnPresence` | the status line and the toggle of the "Now" card | `TurnPresence.tsx:89-256` (`:80-247` in v0.1.190) |
| `WorkingTimer` | the timer, one update each second | `WorkingIndicator.tsx:21-31` |
| `NowCard` | the card under the status line | `NowCard.tsx:16-43` |
| `TurnNarrationRun` | the "Worked for" chip | `TurnNarrationRun.tsx:18-42` |
| `ComposerQueuedMessages` | the queued rows above the composer | `ComposerQueuedMessages.tsx:49-173` |
| `ChatMoreMenu` | the Usage row and the Inspector item | `ChatMoreMenu.tsx:157-180` |
| `SkillBurgerSlot`, `SkillBurger` | the Skill Burger card in the dock | `ChatView.tsx:1169` |
| `InspectorPanel`, `RunLog` | the Inspector side panel | `App.tsx:482` (`:531` in v0.1.190. The gap moved it to `:538`, and v0.1.190 by -7) |

The order in the chat view (`ChatView.tsx`):

1. The top bar: the header, the error banner, the notice (`:927-1069`).
2. The scroll area: the list, the stop notice, `TurnPresence` (`:1071-1163`).
3. The dock: `SkillBurgerSlot`, "Jump to latest", the composer (`:1168-1195`).

### 5.2 Text

Keys and lines are in `src/locales/en.json`.

**The status line**

| Text | Key | Line |
|---|---|---|
| "Working" | `chat.activity.working` | 2904 |
| "Thinking" | `chat.activity.thinking` | 2902 |
| "Summarizing earlier messages…" | `chat.activity.summarizing` | 2903 |
| "Typing…" | `chat.typing` | 2905 |
| "Teammates working" | `chat.teammatesWorking` | 2914 |
| "Thinking it through" (Simple) | `chat.friendly.thinking` | 2915 |
| "Writing a reply" | `chat.activity.reply` | 2941 |
| "Running {target}" / "Running a command" | `chat.activity.runningNamed` / `runCommand` | 2945 / 2925 |
| "Searching the web for “{target}”" | `chat.activity.searchingWebFor` | 2946 |
| "Reading {target}" (a site) | `chat.activity.readingSite` | 2947 |
| "Writing {file}", "Editing {file}", "Reading {file}" | `chat.activity.*Named` | 2942-2944 |
| "{count} KB", "{count} MB" | `chat.activity.sizeKb`, `sizeMb` | 2975-2976 |
| "last output just now" / "{count} min ago" / "{count} h ago" | `chat.liveness.output*` | 2948-2950 |
| "nothing new for {count} min" / "{count} h" | `chat.liveness.silent*` | 2951-2952 |
| "waiting on the network", "busy, no output yet", "idle, no output yet" | `chat.liveness.*` | 2953-2955 |

**The "Now" card**

| Text | Key | Line |
|---|---|---|
| "What {name} is doing" (toggle and region label) | `chat.now.title` | 2956 |
| "Open activity" | `chat.now.openActivity` | 2957 |
| "Latest output" (screen readers) | `chat.now.output` | 2958 |
| "done", "in progress", "failed" | `chat.now.state*` | 2959-2961 |
| "Ran {target}", "Wrote {target}", "Read a file" and others | `chat.now.*` | 2962-2974 |

The marks of the steps are "✓", "✕" and "●", in the code (`NowCard.tsx:13`).

**"Worked for"**: "Worked" (2997), "Worked for {elapsed}" (2998), "{count}
steps · {tools}" (2999), "Show every step" (3000).

**Stop**: "Stop" (`chat.stop`, 2791), title "Stop this turn"
(`chat.stopTurn`, 2792). The header has a hidden status "Working…"
(`sidebar.preview.working`, 2256) for screen readers (`ChatView.tsx:998`).

**Code blocks**: "Wrap" / "Unwrap" (131-132), "Save" (135), "Copy" (137),
"Copied" (140), "Could not copy" (2127). Simple mode: "Wrap lines" (145),
"Save as file" (146), caption "{language} · {lines}" (147). Mermaid: "Mermaid
diagram" (9018), "Diagram could not be rendered: {error}" (10164).

**Queued messages**: "1 queued message" / "{count} queued messages"
(3119-3120). Edit: aria "Edit queued message {index} of {count}" (3186),
title "Edit: move this message back into the composer" (3187). Delete: aria
"Delete queued message {index} of {count}" (3184), title "Delete this queued
message" (3185). The Starter plan line: "Queued. Starter runs one thread at a
time per bot, so this starts when the one running finishes. A bigger plan
runs more." with "See plans" (8375-8376). The other lines are in
[`queue-and-steer.md`](queue-and-steer.md), 5.2.

**Usage**: the row "Usage" (`chat.usage.menu`, 2809). Tooltip lines: "1 turn"
/ "{count} turns" (2847-2848), "{tokens} uncached input" (2850), "{tokens}
cached input" (2851), "{tokens} output" (2853), "Last message: {detail}"
(2854), "Context {tokens} ({percent}% of {window})" (2862), "Long thread: the
model re-reads all of it on every message. A new thread starts small."
(2864). Cost captions: "equivalent (on your subscription, not billed)"
(2869), "billed to your API key" (2876), "as reported by the provider"
(2877).

**Tool rows**: "Tool calls" (2025), "Show each tool a bot runs in the chat.
Errors always show." (11321), "Show tool calls in chat" (2029), "Could not
save the tool-call setting." (2030).

**Skill Burger**: "Add Skill Burger" (11788), "Saving…" (11789), "Skill
Burger saved" (11790), "Undo" (2246), "Removed from your skills." (11791),
"Add it when the run finishes" (11797).

**Inspector**: "Inspector" (9183), "Run log" (2581), "Copy redacted run log"
(2583), "Copied. Review the log before sharing; redaction may not catch every
secret." (2584), "No runtime events for this thread yet." (9193).

### 5.3 States

| State | What shows | Lines |
|---|---|---|
| Idle, no messages | the empty chat, only when not busy | `ChatView.tsx:1098` |
| Busy, no frame yet | "Working · 12s", the lead shimmers | `TurnPresence.test.ts:105-111` |
| Reasoning | "Working · 12s · Thinking" | `turn-status.ts:68-69` |
| Reply streams | the live bubble grows, the status line is under it | `ChatView.tsx:888-889` |
| A tool runs | "Working · 1m 12s · Writing index.html · 14 KB" | `TurnPresence.test.ts:98-103` |
| A long quiet tool | "… · busy, no output yet" | `TurnPresence.test.ts:124-133` |
| No frame for 2 min | "… · nothing new for N min" | `now-steps.ts:83-92` |
| Waits on the person | no status line | `ChatView.tsx:860` |
| Reply stored | the stored row replaces the live row, 520 ms "answer" phase | `ChatView.tsx:876-885` |
| Error | `runtime.error` does not change the status line. The error row shows in the list | `turn-status.ts:81-82`, `ChatView.tsx:683-692` |
| Stopped from this window | a "stopped" row made in the window, before the server row | `ChatView.tsx:1122`, `stop-turn.ts:101-106` |

### 5.4 The phone layout of the chat

From `ChatView.tsx` with `phone = useMediaQuery(PHONE_LAYOUT)` (`:759`):

- no fork action (`:302`).
- the header centres the name (`:936-937`) and hides the role (`:998`).
- `UsageAlert` shows and `ModelPicker` hides (`:1029-1031`).
- the screen buttons hide (`:1032`, `:1039`).
- the Inspector fills the chat (`InspectorPanel.tsx:168`).

### 5.5 Rules of `DESIGN.md` for this feature

- A streaming reply's blocks fade in over 600 ms, one time each. Each other
  motion has a limit of 300 ms (`DESIGN.md:289-290`).
- No loop except a live status (`:297`). A mascot moves only while its bot
  works (`:299-302`).
- Timers use `tabular-nums` (`:146-147`).
- Rich content (tables, code, quotes) stays in the bubble (`:250-252`).
- Touch targets are 40 to 44 px (`:183-184`).
- "…" for work in progress (`:330-331`).
- Tokens, usage, inspectors and raw logs belong in Advanced (`:359-360`). The
  reference does not obey this rule: the Inspector and the Usage row are in
  the Simple menu.
- No new settings (`:54-56`).
- `DESIGN.md` has no rule for a caret, Stop, the busy line or the queue.
- (v0.1.190) The lines of `DESIGN.md` at `54a74441f` are: the fade `:320-321`,
  no loop `:328`, the mascot `:330-333`, `tabular-nums` `:157-158`, rich
  content `:281-283`, touch targets `:195-196`, "…" `:361-362`, Advanced
  `:391`, and no new settings `:56-63`. The gap moved them, and v0.1.190
  added 4 lines at `:64-67`. Those lines make an exception to "No new
  settings": a bot can change two looks in either mode when the person asks.
  The looks are the usage beside the model (bars or one ring) and the order
  of the composer end buttons. The order has no row in Settings.

### 5.6 The document of the reference does not agree with the code

- "In-flight reply text" (`chat-ui.md:194-205`) says "The renderer keeps no
  streamed text". The code and the next section stream text. It also says
  that `runtimeFrameAction` "passes only the model-variant frames". It also
  passes `turn.started` and `turn.completed` (`store.tsx:2028`).
- `chat-ui.md:54` and `:328-329` name "Save as skill". The window no longer
  draws it.
- `chat-ui.md:70` expects a chip "Bash". The test expects "Run a command"
  (`control-omb-ui.e2e.test.ts:319`).
- `chat-ui.md:98` says "Add skill". The button says "Add Skill Burger".
- The screenshot shows an "Execution timeline" row. No component draws it
  now. Commit `ebd6e685e` moved it into the Run log of the Inspector.

## 6. The tests

### 6.1 The live reply

- `src/state/live-reply.test.ts` (322 lines):
  - The text grows, reasoning stays out, the last word waits (`:40-50`).
  - Each thread has its own items (`:52-58`).
  - The live item stays until the transcript draws its stored message, and
    the two never show together (`:60-73`).
  - A replayed frame does not add the text two times (`:85-97`).
  - A turn end, a terminal error and Stop drop an unsaved item. A
    non-terminal error does not (`:99-121`).
  - After a gap, nothing shows until a boundary (`:138-149`).
  - A secret is masked, and a half-typed secret never shows (`:151-157`).
  - Text, tool, text, tool, text gives three messages (`:200-224`).
  - The swap works by `itemId` with no `message` frame (`:226-231`).
  - 30 background turns leave at most one item, and at most 32 items stay
    (`:277-321`).
- `src/components/ChatView.live-reply.test.ts` (212 lines): in both modes the
  row grows in place and draws bold text while it streams. Its actions are
  inert. The stored row replaces it with the same markup (`:92-125`). The row
  disappears on `turn.completed ok: false` (`:128-135`).
- `src/components/ChatMarkdown.streaming.test.ts` (197 lines): a finished
  block is parsed one time (`:62-72`). The streamed page equals the finished
  page (`:74-85`). An open fence has inert actions until it closes
  (`:96-109`). Long lists and tables are parsed piece by piece (`:131-163`).
- `src/components/ChatMarkdown.stream-fade.test.ts` (83 lines, new): the
  elements stay the same as they grow, also when a fence closes. The CSS
  uses only opacity and obeys reduced motion (`:44-82`).
- `src/components/ChatMarkdown.stream-identity.test.ts` (228 lines): for 85
  documents and 150 random documents, each prefix drawn in parts equals the
  whole parse (`:197-227`).

### 6.2 The live reply of each driver

- `server/drivers/claude-live-reply.test.ts` (55 lines) and
  `server/drivers/acp/live-reply-matrix.test.ts` (81 lines, 14 ACP drivers)
  run 16 scripted cases (`server/testing/live-reply-cases.ts:18-44`) against
  a fake engine CLI. `replyProblems` (`text-items.testkit.ts:27-53`) checks:
  each delta and completion has an id, the streamed text equals the
  completion, no reasoning text shows, and no token is doubled or lost.
- `scripts/verify-live-reply.ts` (299 lines) is a manual end-to-end check in a
  real browser. It samples the page on each animation frame and writes
  `results.md`. It is not in the unit test suite.

### 6.3 The step

- `server/step-summary.test.ts` (113 lines): 20 command cases (`:8-32`). No
  secret in any field: key, Bearer token, `?token=` (`:62-78`). Each engine
  gives the same step (`:85-99`). Unknown tools get no step (`:108-112`).
- `server/harness/live-steps.test.ts` (171 lines): `observe` adds the step and
  sends nothing, `announce` sends the frame (`:51-60`). The quiet part comes
  after 60 s and changes only on a new state (`:90-115`). The tail masks
  `export TOKEN=…` (`:125-143`). A terminal event forgets the thread
  (`:145-157`).

### 6.4 The status line, the timer and the "Now" card

- `src/components/TurnPresence.test.ts` (221 lines): each phrase holds 4 to
  6 s (`:40-48`). The line reads "Working · 1m 12s · Writing index.html · 14
  KB" (`:98-103`). The "Now" card folds and unfolds, and Escape gives focus
  back (`:147-179`).
- `src/state/turn-status.test.ts` (112 lines): silence starts again at each
  frame (`:16-24`). A late frame does not open an ended turn again, but a new
  `turnId` does (`:64-72`).
- `src/components/ChatView.live-status.test.ts` (244 lines): the line stays
  after a sentence in the middle of a turn (`:123-128`) and through a tool of
  10 minutes (`:140-157`). It clears on `turn.completed` while busy is still
  true (`:159-176`). It hides while the bot waits on the person (`:178-191`).
- `scripts/testing/thinking-timer-ui.e2e.test.ts` (278 lines): the timer
  keeps its count after a change of thread, for a 1:1 chat and for a room
  (`:144-277`).
- No test covers a reload during a turn, the "Worked for" tooltip, or a
  stale step after a gap.

### 6.5 The queued message and the usage

- `ComposerQueuedMessages.test.ts:136-153`: the pencil shows on each row only
  with `onEdit`. This is the only test of the edit. It does not test the
  remove and the refill.
- `drafts.test.ts:417-447`: the words go above the typed text.
- `server/routes/bot-messages.test.ts:570-597`: the DELETE gives 200, then
  404 for a second DELETE and 404 after a drain.
- `scripts/testing/usage-details-ui.e2e.test.ts` (156 lines): after one turn,
  the tooltip has "Last message: 10 uncached input · 2 cached input · 5
  output" and the row shows "$0.01" (`:42-44`). The old format is gone
  (`:45-46`). It checks the layout at four widths (`:61-147`).

### 6.6 The parts recorded only

- `scripts/testing/control-omb-ui.e2e.test.ts` (392 lines): search, keys,
  one turn, the Inspector tabs, and the cleanup after Ctrl-C.
- `src/lib/feature-flags.test.ts`: tool chips are hidden by default
  (`:54-62`).
- `SkillBurger.dom.test.ts` (173 lines): one step shows no card, two steps do
  (`:43-54`). Save and Undo send the correct requests (`:56-67`). The
  summary is fetched only after the run (`:96-105`).

## 7. Ours compared

### 7.1 What we have now

- Ours: `crates/bot-desktop/ui/src/features/chat/ChatPane.tsx` (59 lines).
  It calls the Tauri command `send_message`, waits for one string, and adds
  it as a bot row. The composer is off while it waits. There is no stream,
  no status line, no timer, no queue and no usage.
- Ours: `crates/bot-protocol/src/event.rs` has the five events of decision
  D20: `turn.started`, `content.delta`, `item.completed`, `runtime.error` and
  `turn.completed` with `outcome`.
- Ours: `crates/bot-core/src/lib.rs` has only `echo_reply`.

### 7.2 What step 7 plans, and the reference files of each part

| PR | Ours | Reference files |
|---|---|---|
| 7.1 | `bot-core/src/bus.rs` | `server/harness/bus.ts` (the delta merge, the delivery order) |
| 7.2 | `bot-core/src/runner.rs` | `bus.ts`, and the turn part of the fold in `server/index.ts` |
| 7.4 | `bot-desktop/src/events.rs` | `server/index.ts:6305-6311` (the runtime broadcast), `server/harness/public-reply.ts` |
| 7.5 | `ui/src/features/chat/useTurnEvents.ts`, `ChatPane.tsx` | `src/state/live-reply.ts`, `src/state/turn-status.ts`, `src/lib/turn-tail.ts`, `src/components/TurnPresence.tsx`, `src/components/WorkingIndicator.tsx`, `src/lib/working-time.ts`, the live parts of `ChatView.tsx` |

### 7.3 What step 7 needs from this feature

1. A live item for each `item_id`, which grows on `content.delta` of
   `assistant_text` and ignores reasoning (3.2).
2. The last-word hold and the redaction of the text that shows (3.4).
3. The swap to the stored text with no double row (3.3). Before step 8 we
   have no store, so `item.completed` is the end text (plan PR 7.5).
4. One rule for the turn end (3.5, 3.8).
5. A status line with "Working", the timer, and "Thinking" or "Writing a
   reply" (3.8 to 3.10).
6. Stop that freezes the text (3.5).

### 7.4 What step 7 does not need

- The gap rule and the replay (one process, no SSE).
- The streaming Markdown blocks and pieces (3.6). A parse of the whole text
  at each painted frame is enough at first.
- The live step on the server (3.7). Our events have no tool events before
  step 12.
- The quiet part, the tail and the "Now" card. They need tool events.
- "Worked for", the queue edit (step 8 has the queue), the usage details
  (D20 has no usage yet), the Inspector, the tool rows, the Skill Burger and
  the headless-browser driver.

### 7.5 Where we differ

| Point | The reference | Ours (plan) |
|---|---|---|
| Who owns the live text | the window, in three stores | not decided. The plan puts it in the window (PR 7.5) |
| Redaction of live text | in the window only, at draw time | not decided. Proposal P25 (option b or c) puts it in `bot-core` |
| The timer start | server stamp, else the window clock | not decided |
| The turn end | four modules, two lists | one `turn.completed` (D20) |
| The busy flag | on the task, in server memory | not decided |
| A step | `activity` + `target` + `file` fields | no tool events before step 12 |
| The queue edit | remove, then refill the composer | the queue comes in step 8 |
| Usage | on `turn.completed`, saved later | no usage field yet (D20). `changelog.md` section 7, row "Usage and cost numbers corrected", proposes an optional `usage` on `turn.completed` in step 5 |

## 8. Where we can be better

1. **Redact the live text in `bot-core`, before the event leaves for the
   window.** The reference sends deltas raw to every window
   (`public-reply.ts:1-3`, `index.ts:6308`). It masks them only at draw time
   (`live-reply.ts:185`). Three gaps follow:
   - The raw text is on the wire, in the replay buffer and in the memory of
     the window (`live-reply.ts:20`).
   - The window has no held secrets, so a Vault value shows until
     `item.completed` (`shared/redact.ts:140-150`, scrubbers only on the
     server).
   - A private key block is masked only when its END line arrives
     (`shared/redact.ts:79-92`). The last-word hold lets each base64 line
     through. One subagent ran `redactSecretsInText` on a block with no END
     line, and the key body came back.
   Ours: a streaming redactor in `bot-core` holds the last word and holds an
   open `BEGIN … PRIVATE KEY` block until its END line. The voice path of the
   reference already holds such a block (`src/lib/spoken-reply-stream.ts:13-16`,
   `:49-54`, `:51-56` in v0.1.190). Reason: we do not copy problem (1), and one copy of the rule is
   less code than three (driver, window, voice).
2. **One `is_terminal()` function on the event type.** `live-reply.ts:78-80`
   and `bus.ts:45-50` count a terminal `runtime.error` as an end.
   `turn-status.ts:57-60` does not. A terminal error with no
   `turn.completed` then drops the text but keeps the status line. Ours: D20
   already makes `turn.completed` the only last event. A `match` with no
   default arm in one function makes each new event kind a decision. Reason:
   the compiler refuses a missing case.
3. **The live item as an enum.** `Streaming { text } | Done { text } |
   Saved { text, message_id }`, with methods that refuse a delta to `Done`
   and `Saved` before `Done`. The reference can set `savedAs` on an item
   that still streams (`live-reply.ts:131-132`). Reason: a wrong state that
   the compiler refuses.
4. **A mandatory `item_id` on the text events.** The reference keeps a second
   path for events with no id (`legacyOpen`, `sameTurn`, `live-reply.ts:73`,
   `:119-123`, `:133`). Reason: less code. This repeats point 5 of
   [`event-bus-fold.md`](event-bus-fold.md), section 8, with new facts.
5. **No global gap flag.** The flag of the reference never goes back to
   false, so a reply that streams when the window opens shows nothing until
   its next boundary (`live-reply.ts:50`, `:89`, `store.tsx:3199`). Ours: a
   window that opens asks `bot-core` for the open items of the thread, then
   listens. Reason: we do not copy a known problem.
6. **Freeze on Stop only after the runtime accepts it.** The reference
   freezes before the POST and does not undo it on a refusal
   (`stop-turn.ts:70`, `:86-91`). Ours: the runtime returns a typed refusal
   (`AGENTS.md`), and the window freezes on success. Reason: no state shown
   before it is saved (`changelog.md` section 7).
7. **The timer from the stamp of the turn start, never from the window
   clock.** The reference falls back to `Date.now()` (`ChatView.tsx:901`). It
   also counts "Worked for" from another start, the user message
   (`activity-runs.ts:51-54`). Ours: `turn.started` carries the start time
   that `bot-core` writes, and the timer and "Worked for" both use it. A
   `Running { turn_id, started_at }` state makes a busy turn with no start
   impossible. Reason: a wrong state that the compiler refuses, and one
   source for two numbers.
8. **The busy state ends with a typed event, not only a flag.** The fix of
   the reference for v0.1.151 clears the busy flag on the server
   (`idle-threads.ts:1-3`). It sends no turn end, so the live stores of the
   window keep their state until a new `turnId` arrives. Ours: a watchdog of
   `bot-core` ends a stuck turn with `turn.completed { outcome: failed }` and
   an error code. Each subscriber then sees the same end. Reason: we do not
   copy problem (3).
9. **Stop in every layout while a turn runs.** The reference hides the header
   Stop in Simple mode on the desktop (`ChatView.tsx:761`, `:1015`). Reason:
   a person must always have a way to end a turn that does not end.
10. **A real edit of a queued message.** One runtime call
    `edit_queued(queue_id, text)` changes the stored row in one transaction
    and returns a typed refusal (`AlreadyDispatched`, `NotYours`). The
    message keeps its place, its reply target and its mentions. The lost-answer
    case (3.14) cannot occur. Reason: we do not copy the problem "work lost".
    Also, the queue item state enum of [`queue-and-steer.md`](queue-and-steer.md)
    point 1 already refuses an edit of an item that runs.
11. **Usage written with its turn end in one transaction.** The reference
    emits the usage at once and saves it later. A crash loses it
    (`server/store.ts:1839-1840`, `:1835-1836` in v0.1.190,
    `registry-save.ts:54-55`). Reason: the
    `AGENTS.md` rule, row and event in one transaction. Also:
    `last_turn: Option<TurnUsage>` with optional counts, so a turn with no
    report does not print "0 input" (`server/store.ts:1816`, `:1829-1834`.
    In v0.1.190: `:1812`, `:1826-1830`). Show the cost of the
    last turn, which the reference stores and never shows.
12. **Keep live progress frames out of any replay, or say that they are in
    it.** The type comment of the reference says "nothing stores it", but
    the replay buffer keeps them (`runtime-events.ts:119-121`,
    `index.ts:4676`). Reason: a document that agrees with the code.
13. **Redact the live events of the Inspector, and put it in Advanced.** The
    Events tab shows raw live JSON, also deltas (`InspectorPanel.tsx:106-113`,
    `:263-267`). It is in the Simple menu, against `DESIGN.md:359-360`
    (`:391` in v0.1.190).
    Reason: problem (1), and the design rule of the reference.
14. **First a simple Markdown stream.** Parse the whole text one time for
    each painted frame, and draw an open fence as plain code with inert
    actions. The block and piece cache of the reference is about 310 lines
    and needs an 85-case test to stay equal to a whole parse
    (`markdown-stream-blocks.ts`, `markdown-stream-pieces.ts`,
    `stream-identity.test.ts`). Add it when a long reply is slow. Reason:
    less code.
15. **Do not port the Skill Burger, and remove unused locale keys.** The
    reference replaced the "This run" card after a short life (commit
    `d7791369e`, 2026-11-23). It left dead keys: `chat.verify.title` "This
    run" (`en.json:2822`), `chat.verify.save` "Save as skill" (`:2837`),
    `chat.timeline.title` (`:2578`), eight `chat.usage.*` keys
    (`:2857-2868`) and three `settings.toolCalls.*` keys (`:2026-2028`). The
    localStorage key of the old setting still folds the new card
    (`src/lib/skill-burger.ts:14-22`). Ours: a test that fails on a locale
    key with no reader. Reason: we do not copy problem (4).
16. **Keep these rules of the reference as they are:** no colours for an open
    fence or code over 100,000 characters, 44 px touch targets, a code action
    row of its own below 40 rem, a 600 ms fade once per block, no caret,
    `tabular-nums` for the timer, a timer outside React. Reason: they are
    small and cheap.
17. **Port the checks of `replyProblems` as a runtime test.** One id for each
    message, streamed text equals the completion, no reasoning text, no
    doubled or lost token (`text-items.testkit.ts:27-53`). Use our fake
    driver and an in-memory store. Reason: the same guarantees for each
    driver, with no real engine.

### 8.1 Problems of `changelog.md` section 5 that the reference has here

| Problem | Here | Evidence |
|---|---|---|
| A secret in the wrong place (streamed text masked only "once the message is saved", v0.1.154) | **Yes.** The window masks at draw time. The wire, the replay buffer, the memory of the window and the Inspector Events tab have the raw text. A key block with no END line shows | `public-reply.ts:1-3`, `index.ts:6308`, `live-reply.ts:185`, `shared/redact.ts:79-92`, `InspectorPanel.tsx:106-113` |
| State shown before it is saved (`changelog.md` section 7) | **Yes.** Stop freezes before the POST. The window "stopped" row comes before the server row. The timer falls back to the window clock. The usage shows before its save. A steer drops the queue row while the table row is `pending`. The Skill Burger "saved" state is window memory | `stop-turn.ts:70`, `ChatView.tsx:901`, `:1122`, `server/store.ts:1839-1840`, `steer-queue.ts:301-305`, `src/lib/skill-burger.ts:148-153` |
| A turn or a wait that does not end (v0.1.151) | **Partly fixed.** The server frees a thread that no engine holds. The window has no timer, and a lost end frame keeps the status line while busy. A terminal `runtime.error` does not end the status. A tracked call has no limit | `idle-threads.ts:1-3`, `turn-tail.ts:5-6`, `turn-status.ts:57-60`, `live-steps.ts:71` |
| A feature added, then removed | **Yes.** The Skill Burger replaced the "This run" card. Dead keys and an old setting key stay | commit `d7791369e`, `en.json:2822`, `src/lib/skill-burger.ts:14-22` |
| The same work done two times, or lost | **Yes, lost.** An edit whose DELETE answer is lost loses the words. An edit loses the reply target and the mentions | `store.tsx:2292-2298`, `store.tsx:568` |
| Usage and cost numbers corrected | **Yes.** A turn with no report counts as 0. The last turn's cost is never shown. A crash loses the last turn's usage | `server/store.ts:1816`, `:1829-1834`, `usage.test.ts:180-184`, `registry-save.ts:54-55` |
| "Busy" and races between bots | **Partly.** A turn end does not compare `turnId`, so one end drops each open item of the thread | `live-reply.ts:112-114` |
| (v0.1.190) "Busy" and races between bots | **Fixed for calls.** A new call start cancels the waiting Live start of another bot | `src/components/CallView.tsx:200-205` |
| (v0.1.190) One slow or stuck part blocks all the others | **Fixed.** A tool name pattern with a nested group froze the status line on a long name | `src/lib/friendly-activity.ts:27`, commit `0cc72e480` |
| (v0.1.190) Flaky tests and a red main | **Fixed.** Two feature commits put `ChatView.tsx` over its 1,180-line cap. Three later commits moved code out | `scripts/testing/file-size-ratchet.test.ts:31`, commits `2bfef922c`, `101cb9e27`, `ae4502ee3` |
| (v0.1.190) A feature added, then removed | **Yes.** `9ec742870` added quota rings to the chat header, and `556b87855` removed them in the same release | commits `9ec742870`, `556b87855` |
| (v0.1.190) State lost at a restart | **Added.** The window keeps the conversation that a blank chat made only in memory. A failure after a reload goes back to the blank chat (not run) | `src/lib/drafts.ts:424-438` |
| (v0.1.190) Memory and the number of processes | **Better.** The status line parts read one shared clock that stops while the window is hidden | `src/components/TurnPresence.tsx:63-73`, `src/lib/shared-clock.ts:20-56` |

## 9. Not verified

### 9.1 Facts that nobody ran or read

- A reload of the window during a busy turn. The code says that the timer
  keeps its count (`store.tsx:374`, `server/store.ts:1620`). No test covers
  it.
- That a streaming private key body shows unmasked in the window. One
  subagent ran the redaction function with Node. Nobody ran the window.
- The value of `stallMs` of the watchdog.
- Whether a queued message changes its `at` when it starts, which decides if
  "Worked for" counts the time in the queue.
- Whether the itemId of a Claude `turn.progress` equals the itemId of its
  `item.started`. If not, the step words never merge for Claude.
- `batchSaves` (`server/save-batch.ts`): whether the activity row is on disk
  before the step frame goes out. (At `68e42e6e61` a new caller is
  `settle` in `server/host/outside-lineage.ts:152`. It writes the bots one
  time for all marked threads at start. This does not answer the question.
  Changed in v0.1.201: `fc917b752e` removed `settle`; see the section
  "Changes up to `3597bf62b6`", notes.)
- `TextItems.stamp`, the fake engine CLIs, `samplePosix` and `sampleWindows`.
- How a `bot` change of the store becomes the `tasks[].usage` of the window.
- How the Claude adapter maps the token fields of the fake CLI to `input: 12,
  cachedInput: 2`. This comes from the e2e assertion only.
- Whether a raw `<attached-image>` tag that an edit puts back is sent again
  as a picture.
- Where the usage of a room shows (`GroupUsageChip.tsx`, `RoomMoreMenu.tsx`).
- Whether `content.delta` events are in the event log file. If not, live
  deltas stay unredacted in the Inspector after its refresh.
- `GroupView.live-reply.test.ts`, `GroupView.render-count.test.ts`,
  `use-transcript-viewport*.test.ts`, `touch-actions.test.ts`,
  `RunBurger.tsx` and the other Skill Burger files: not read.
- No phone app in this repository draws chat Markdown. The phone rules in
  3.6 are the CSS of the window for narrow and touch screens.
- The Inspector of approvals. The subagent did not find one. The feature
  `approval-cards` owns it.
- (v0.1.190) The window can learn of a failed `/new` first message after a
  reload. The failure then goes back to the blank chat, not to the
  conversation that the send made. This comes from the code (`src/lib/drafts.ts:424`, a map in
  memory). Nobody ran it.
- (v0.1.190) While a reply streams, an opening `$$` with no closing fence
  yet shows as text until the closing fence arrives
  (`ChatMarkdown.tsx:566-571` runs at each render). Nobody ran it.
- (v0.1.190) That the end buttons of the composer are direct children of
  `[data-composer-actions]` in each layout. The CSS `order` rules work only
  on direct children (`src/styles.css:4020-4024`). The call button carries
  `data-call-root` (`src/components/CallView.tsx:272`). Nobody traced each
  wrapper.
- (v0.1.190) That the remote browser page takes the shape of the fitted box
  (9:16, 1:1 or 16:9). The stream tells the remote browser the size of its
  parent element (`src/components/browser/StreamSurface.tsx:331-358`).
  Nobody checked that the parent is the fitted box.
- (v0.1.190) Whether the old thread's restored request text
  (`Composer.tsx:598`) can replace the text of a `/new` prompt.
- (v0.1.190) The ChatView, `store.tsx` and most Composer lines of this file
  are at `ad27f0716`. The gap moved many of them. This update did not
  check them one by one. Two found by the readers: `useMediaQuery(PHONE_LAYOUT)`
  is at `ChatView.tsx:738` (5.4 says `:759`), and the Skill Burger mount is
  at `ChatView.tsx:1148` (3.16 and 5.1 say `:1169`).
- The main session checked these facts against the code: 3.2 to 3.5, 3.8,
  3.9, 3.10 steps 1 to 3, 3.13 step 4, 3.14 steps 2 and 5, 3.15 step 3,
  3.16 (Skill Burger rule and commit, usage row, Inspector frames), the CSS
  of 3.6 step 10, and `DESIGN.md:289-290`, `:359-360`. It took the other
  facts from the subagent reports.

### 9.2 Lines of the earlier research that are now wrong

`git diff 3aec210 ad27f0716` changed `src/components/ChatView.tsx` (1,227 to
1,201 lines) and `docs/verification/chat-ui.md` (359 to 337 lines).
`src/state/live-reply.ts` did not change. Lines 1 to 704 of `ChatView.tsx`
did not move. From line 705 the file moved by +2, then by -8 or -9 after the
removed run card.

What changed in `ChatView.tsx`:

1. The "This run" card (`VerifyCard`), its state and its setting are gone.
   `SkillBurgerSlot` is in the dock (`:1169`).
2. `BotExchangeLine` is new in the dock (`:1171`).
3. The follow-up line of a wait shows as an automation note (`:705-706`).
4. The header mascot moves only for a beat of 1,400 ms (`:819-821`).
5. `lastRequests` replaces the inline search for the last user text (`:848`).

What changed in `chat-ui.md`: one hunk at `:89-102` removes the "This run"
paragraph and adds the Skill Burger paragraph.

These citations in our files are now wrong:

| Our file and line | Old citation | At `ad27f0716` |
|---|---|---|
| `event-bus-fold.md:147` | `ChatView.tsx` (1,227) | 1,201 lines |
| `event-bus-fold.md:154` | `docs/verification/chat-ui.md` (359) | 337 lines |
| `event-bus-fold.md:513` | `store.tsx:3204-3211`, the store calls `forgetLiveReplies()` | `store.tsx:3196-3203`. The store calls `publishMissedFrames()`, which calls `forgetLiveReplies()` |
| `event-bus-fold.md:533` | `live-reply.ts:76-116` | `:83-116`. Lines 76-82 are `kept` and `isTurnEnd` |
| `event-bus-fold.md:578` | "A turn end sets the state to `ended`" | only `turn.completed`, `cap.exhausted` and `session.exited` (`turn-status.ts:57-60`) |
| `event-bus-fold.md:592` | `ChatView.live-reply.test.ts:127-134` | `:128-135` |
| `event-bus-fold.md:702` | `StreamingReplyContext` (`:731-737`) | `:733-739`, the wrap at `:738` |
| `event-bus-fold.md:706` | `ChatMarkdown.tsx` `:850-976` | `:855-964` |
| `event-bus-fold.md:727` | Stop, `ChatView.tsx:1024-1036` | `:1015-1027`, shown only when `!simpleHead` |
| `event-bus-fold.md:729` | `ChatView.tsx:897-898` | `:888-889` |
| `event-bus-fold.md:730` | `ChatView.tsx:885-894` | `:876-885` |
| `event-bus-fold.md:731` | `:1120` (`canRetryLast`) | `:1111` |
| `event-bus-fold.md:728` | "Thinking", `en.json:2895` | `en.json:2902` |
| `event-bus-fold.md:736` | `ChatView.tsx:869` | `:860` |
| `event-bus-fold.md:738` | `ChatView.tsx:747` | `:749` |
| `event-bus-fold.md:752` | `ChatView.tsx:1093-1097`, `:1174` | `:1084-1088`, `:1165` |
| `event-bus-fold.md:757` | `chat-ui.md:216-227` | `:194-205` |
| `event-bus-fold.md:758` | `chat-ui.md:264-299` | `:242-289` |
| `chat-turns.md:194` | `chat-ui.md` (359) | 337 lines |
| `chat-turns.md:297` | ranges `820-830, 864-872, 1010-1035, 1126-1133` | `812-824, 855-863, 1001-1026, 1117-1124` |
| `chat-turns.md:299` | `DESIGN.md` (420 lines) | 421 lines |
| `chat-turns.md:739` | `ChatView.tsx:1024-1034` | `:1015-1025` |
| `queue-and-steer.md:110` | `chat-ui.md` (359) | 337 lines |
| `queue-and-steer.md:770` | `ChatView.tsx: 395-504, 1100-1226` | `395-504, 1091-1200` |
| `reference-features.md:516` | "Add skill" saves the run | the button says "Add Skill Burger" (`en.json:11788`) |

These statements are incomplete, not wrong in their lines:

- `event-bus-fold.md:530-534` lists four conditions for a delta. The gap
  rule is a fifth (`live-reply.ts:89`). `item.completed` also clears
  `skipping` (`:105`).
- `event-bus-fold.md` 3.15 step 2 (Stop): the freeze occurs before the POST, and
  nothing undoes it on a refusal (`stop-turn.ts:70`, `:86-91`).
- `event-bus-fold.md` 3.15 step 1: `item.started`, `item.completed`,
  `request.opened` and `context.summarizing` also change the status, and a
  new `turnId` starts again (`turn-status.ts:50-80`).
- `event-bus-fold.md:719` "There is no caret": still true, but each block
  now fades in over 600 ms (`styles.css:1340-1354`).
- `chat-turns.md:738-740`: the Stop button also shows while the bot waits
  for teammates, and never in Simple mode on the desktop
  (`ChatView.tsx:761`, `:1015`).
- `chat-turns.md:762-763`: a finished reply at the end hides the line only
  after the turn ended (`turn-tail.ts:15-18`). The line also hides while the
  bot waits on the person (`ChatView.tsx:860`). The chat shows the
  `TurnPresence` line, not dots. `WorkingDots` is for "computer starting"
  (`ChatView.tsx:1133-1139`).
- `queue-and-steer.md:293-294` "The edited text is a new send at the end of the
  queue": an edit sends nothing. The words go to the top of the draft. Only
  a later Send by the person makes a new send (3.14).
- `queue-and-steer.md:289` and `:293`: `bot-messages.ts:373-387` is now `:375-389`,
  `Composer.tsx:443-462` is now `:451-470`, `message-db.ts:333-347` is now
  `:335-348`.
- `queue-and-steer.md` 5.2: the Starter plan line and "Steer all {count}
  queued messages now" are missing.
- `event-bus-fold.md:996-997` and `:1021-1022` list `LiveSteps` and
  `InspectorPanel.tsx` as not read. This file reads them (3.7, 3.16).
