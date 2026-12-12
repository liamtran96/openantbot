# Context: compaction, summaries, rooms, rebuilt sessions and the engine switch

The reference project is the local clone next to this repository. All paths
in this file are relative to its root, unless a path starts with `crates/` or
`docs/`, which are ours. Nobody opened its `enterprise/` directory.

- **Reference commit:** nine commits.
  - `238f2c67e` (2026-11-29): the changes of the section "Changes up to
    `238f2c67e` (v0.1.187)" and each statement that has the mark "(changed
    in v0.1.187)". This commit is the version commit of v0.1.187, which has
    no tag and no release. The newest release is v0.1.186 (tag
    `70eb44c1a`, 2026-11-27). One agent read the changes from `96ff84455`
    to `238f2c67e`, because this file had no section for v0.1.186.
  - `96ff84455` (2026-11-25): all the other parts. Each other line number
    is at that commit.
  - `54a74441f` (2026-12-01, the tag v0.1.190): the changes of the section
    "Changes up to `54a74441f` (v0.1.190)" and each statement that has the
    mark "(changed in v0.1.190)". A line number with "at `54a74441f`" is at
    that commit. The commits from `238f2c67e` to `fa1a92378` are not read
    yet for this file.
  - `eb9059671` (2026-12-03, the tag v0.1.193): the changes of the section
    "Changes up to `eb9059671` (v0.1.193)" and each statement that has the
    mark "(changed in v0.1.193)". A line number with "at `eb9059671`" is at
    that commit. The commits from `54a74441f` to `b73c43d5e` are not read
    for this file.
  - `26a102f16` (2026-12-05, the tag v0.1.195): updated on 2026-12-05 to
    commit `26a102f16`, the tag v0.1.195. Only the changes of
    `eb9059671..26a102f16` are read: the section "Changes up to
    `26a102f16` (v0.1.195)" and each statement that has the mark "(changed
    in v0.1.194)" or "(changed in v0.1.195)". A line number with "at
    `26a102f16`" is at that commit. The other parts keep their older base.
  - `68e42e6e61` (2026-12-06, the tag v0.1.198): the section "Changes up
    to `68e42e6e61` (v0.1.198), batch 23". Batch 23 checked the notes of
    batches 20 to 22 for this file against `68e42e6e61`.
  - `741b0e8684` (2026-12-07, upstream main after v0.1.198): the section
    "Changes up to `741b0e8684` (after v0.1.198)". Only what the range
    `68e42e6e61..741b0e8684` changes was updated. One commit of the range
    changes this feature: `5ecb9efc12`, the thrash guard of the fold.
  - `551b3a887f` (2026-12-08, upstream main after the tag v0.1.199): the
    section "Changes up to `551b3a887f` (v0.1.199 and after)". Only what
    the range `741b0e8684..551b3a887f` changes was updated: the sign-in
    rules of the system prompt, the stable half of a browser bot, and the
    tool list of a conversation and the prompt cache.
  - `3597bf62b6` (2026-12-10, the tag v0.1.201): the section "Changes up
    to `3597bf62b6` (v0.1.200 and v0.1.201)". Only what the range
    `551b3a887f..3597bf62b6` changes was updated: the habit for short
    replies, the terminal extras of Claude Code that a bot turn no longer
    gets, the stable half in the system prompt of pi, and the frames of a
    sub-agent that stay out of the parent's context.

Row of [`../reference-features.md`](../reference-features.md): "context:
compaction by the engine or by the server, summaries made while idle, the
helper model for summaries, the context breakdown, the context of a room and
room sessions, tool history in a rebuilt session, the engine switch in the
middle of a thread with a replay of the thread". Part 17 of the plan. No step
has it yet. The proposals for the plan are not in this file.

Ten readers read the files: nine in one workflow, and one more for the
backup-engine files. The lead checked the key facts against the code. The
reports are in `.research/` in the worktree. Git does not track them.

What this file adds to the done research files:

- [`harness-upgrades.md`](harness-upgrades.md) (read at `ad27f0716`) has the
  replay budget, the compaction record, Start fresh, the rewind flag and the
  preambles. This file adds who compacts (the engine or the server) and
  Compact now, which asks the engine first. It adds Codex compaction in
  place, idle summaries, keep-warm, the helper model, and the context
  breakdown with its UI. It also adds room context, room sessions, delta
  context (what a session already holds) and resume recovery. Last, it adds
  the tool history of a rebuilt session and the two hand-over paths to a
  backup engine. Section 2.3 lists its lines that are
  now wrong.
- [`threads.md`](threads.md) (read at `eee23ebbe`) says that a thread has its
  own provider session. This file adds what goes into that session and when
  the server replaces it.
- [`memory.md`](memory.md) (read at `eee23ebbe`) has the helper model for
  memory jobs. This file adds the helper model for the summary, the case that
  is not booked, and two wrong lines (section 2.4).
- [`chat-turns.md`](chat-turns.md) (read at `3aec210`) has the room
  transcript of 30 lines. This file adds room sessions, which send only the
  new lines, and the room compaction. Section 2.3 lists its lines that are
  now wrong.

## 1. In short

**What the feature is.** An engine has a context window: the number of
tokens that one request can hold. A long conversation fills it. The
reference project keeps each conversation inside the window in four ways:

1. It lets the engine compact its own session, and it watches the result.
2. It writes its own summary of the old messages (a "fold") when the engine
   does not compact, or when the person asks.
3. It summarizes a conversation while the bot is idle, so that the next turn
   starts small.
4. In a room, it starts a fresh session for a bot with the recent room
   lines.

It also rebuilds a session from the stored messages when it cannot resume
the old one, for example after a switch to another engine.

**The terms, each explained one time:**

- **Context window:** the most tokens that one request to a model can hold.
  The reference finds it from the engine's report, then the model catalog,
  then the model name, then a default of 128,000
  (`server/context-budget.ts:7-13`, `server/model-context-window.ts:3-17`).
- **Session:** the conversation state that an engine keeps on its side. The
  server keeps a "resume cursor" (the session id) for each engine instance
  of a thread (`server/store.ts:83`).
- **Native compaction:** the engine summarizes its own session when it nears
  its window. Claude Code and Codex do it. A driver says so with the
  capability flag `nativeCompaction` (`server/contracts.ts:304-306`).
- **Fold:** the server's own compaction. The server writes a summary of the
  older messages as a `compaction` message, and the next rebuilt session
  starts from that summary (`server/compaction-summary.ts`,
  `server/host/conversation-compaction.ts`).
- **Backstop:** the server folds a session that the engine compacts only when
  the measured context is near the engine's own limit. Then the engine did
  not compact it (`server/host/conversation-compaction.ts:18-23`).
- **Compact now:** the person asks for a compaction. The server asks the
  engine first and folds only if the engine cannot
  (`server/host/conversation-compaction.ts:121-126`).
- **Warm summary (idle summary):** a summary made while the bot is idle, on
  a copy ("fork") of the Claude Code session (`server/warm-summary.ts`,
  `server/host/warm-summary-host.ts`).
- **Keep-warm:** a small request each 50 minutes that keeps the prompt cache
  of a subscription alive. It is off by default (`server/cache-keepwarm.ts`).
- **Helper model:** an engine instance that writes a summary for a bot whose
  own engine cannot make a one-off text call (`findHelper`,
  `server/side-jobs.ts:276-299` at `68e42e6e61`).
- **Context breakdown:** the engine's own count of what fills the window, by
  category (`shared/context-breakdown.ts:3-20`). Only Claude Code gives one.
- **Meter reading:** a context reading that the UI shows but that never
  starts a compaction. ACP engines give this kind
  (`server/contracts.ts:311-312`, `server/context-budget.ts:15-18`).
- **Room:** a group chat with several bots. **Room context** is what each bot
  sees: the last 30 readable room lines (`server/host/room-transcript.ts`).
- **Room session:** an option that resumes one engine session for each bot
  of a room and sends it only the lines it did not see
  (`server/host/room-sessions.ts`).
- **Rebuilt session:** a new engine session that starts from a replay of the
  stored conversation (`server/context-rebuild.ts`).
- **Delta context:** the record of which context messages an engine session
  already holds, so that a resumed session gets only the unseen ones
  (`server/delta-context.ts`).
- **Handed state:** that record, stored for each engine instance of a thread
  (`HandedState`, `server/delta-context.ts:37-48`).
- **Tool history:** short lines that tell a rebuilt session which tools
  already ran. It is off by default (`server/replay-settings.ts:6-7`).
- **Engine switch:** the thread moves to another engine instance or model.
  The new engine gets a replay of the thread.
- **Backup engine:** the engine that takes a thread when its own engine is
  at a usage limit or is signed out.

## Changes up to `238f2c67e` (v0.1.187)

From `96ff84455` to `238f2c67e`, the commits of the table change this
feature. Each line number in this section is at `238f2c67e`. "Tag" says if
the commit is in the release v0.1.186 (`git merge-base --is-ancestor
<commit> 70eb44c1a`). No release tag contains a commit marked "after
v0.1.186". The core files of this feature did not change:
`conversation-compaction.ts`, `compaction-summary.ts`, `context-budget.ts`,
`warm-summary.ts`, `cache-keepwarm.ts`, `context-rebuild.ts`,
`delta-context.ts`, `room-sessions.ts`, `room-context.ts`, `resume-plan.ts`,
`resume-check.ts`, `fresh-start.ts`, `codex-compact.ts` and
`chat-size-limit.ts`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| Two slash commands. `/context` alone opens the context panel. `/compact` alone runs Compact context, or opens the panel when the conversation cannot compact now. A busy bot gives the toast "Stop this bot's turn first", and the text stays. Text after the command makes a normal message. Only in a 1:1 chat that exists. The panel button and the command use one rule, `canCompactConversation` | `e975031fd` | after v0.1.186 | `src/lib/composer-commands.ts:4`, `:51`; `src/components/use-composer-thread-command.tsx:11-18`, `:51-65`; `src/lib/context-warning.ts:6-8`; `src/components/Composer.tsx:308`, `:348`; `docs/verification/context-compaction.md:75-77` | 3.3, 5 |
| A turn with no new person message that opens the new session after a fold (a check-back, a card continuation) gets its own preamble and the line "Continue the pending work in this conversation". Before, it got the switch preamble and "Now reply to the user's latest message" | `1eeba78a5` | after v0.1.186 | `server/turn-context.ts:16`, `:39-42`, `:74-84`; `server/index.ts:7737`; `docs/verification/context-compaction.md:49-52`; e2e `server/check-backs.e2e.test.ts:69-73` | 3.9, 8 |
| Claude Code: a CLI that cannot refresh the prompt that a session recorded (below 2.1.267, or a version that is not known) rebuilds the turn in a new session when the stable system prompt changed. The record of the prompt is in memory | `5638d70a4`, `642968816`, `af534cdca` | in v0.1.186 | `server/drivers/claude.ts:747`, `:930-950`, `:1359`; `server/drivers/claude-cli-version.ts:11-12` | 3.9, 9 |
| Claude Code: the 1M compaction point is the default also for a gateway name of the 1M model, after a "/" or a "." | `c4a3e3165`; `87f989740` joins the lines | in v0.1.186 | `server/drivers/claude.ts:184-194` | 3.1 |
| Claude Code: a session whose configured MCP server did not connect is closed after the turn. The next turn starts a new process and resumes the same session. There is no rebuild | `3ce9cc7bf`, `c2c82f1d8` | after v0.1.186 | `server/drivers/claude.ts:734`, `:1293`, `:1375` | 3.9 |
| Codex: when an edit of the instruction block would put the total of the instruction blocks of a thread above 85,000 characters, and the turn has recovery text, the driver starts a new session and rebuilds from the replay, with its own notice | `b683e4116`, `5b740a190` | in v0.1.186 | `server/drivers/codex-instructions.ts:35`, `:39`, `:104-108`; `server/drivers/codex.ts:395`, `:1323`, `:1331`; `server/resume-recovery.ts:48-50` | 3.9 |
| Antigravity: a media part that Google cannot decode marks the session broken. The next turn starts a new session | `f44b41d31` | after v0.1.186 | `server/drivers/antigravity-turn-outcome.ts:48`, `:174-176`, `:192`, `:204-208` | 3.9 |
| ACP: an image refusal by a text-only model marks the session and the resume cursor broken. The next turn does not load them and rebuilds from the recovery text | `e60bfef8a`, `98a3f8882` | in v0.1.186 | `server/drivers/acp/core.ts:1127`, `:1165-1174`, `:1353`; `server/mcp-text-only.ts:41-60` | 3.9 |
| Sign-in resume: a person's own message that a sign-out stopped before the model saw it is sent again when the engine is signed in again, within 24 hours. The signed-out notice changes to "signed in again" | `a8e42cacf` | in v0.1.186 | `server/host/sign-in-resume.ts:18-23`, `:113`, `:119-134`, `:279-283`; `server/quota-switch.ts:94-96`, `:238-241`; `src/lib/transcript-derivations.ts:27` | 3.10, 3.12 |
| A backup in the bot's list keeps its own reasoning level. At a take-over, a level that the backup no longer offers falls back to the default of the provider | `a04eb5224`, `fc83da25b` | in v0.1.186 | `server/host/limit-takeover.ts:207-208`, `:220-223`; `server/automatic-recovery.ts:23` | 3.10 |
| OpenCode: a usage limit holds only the provider that hit it. A full meter of the Go subscription is a "model" hold, so other models of the same instance can take the thread | `645566fe8` | after v0.1.186 | `server/host/limit-takeover.ts:278-288`; `server/limit-resets.ts:166` (`holdScope` is at `:164` at `eb9059671`) | 3.10 |
| Room context: the transcript line of a bot's own message has no reaction note now. The bot reads each reaction to its own lines one time, in its next turn in the room. The notes are in memory, at most 20 for each member | `c95c60ec0` | in v0.1.186 | `server/host/room-transcript.ts:59`, `:65-66`; `server/reactions.ts:77-81`, `:94` | 3.7, 3.12 |
| Start fresh and Compact context are off while the app moves to another thread (`switchingTo`, client state only) | `5943a84af` | after v0.1.186 | `src/components/ComposerContextMenu.tsx:150`; `src/components/ChatMoreMenu.tsx:135`; `src/App.tsx:269` | 5 |
| Start fresh from the keyboard: Cmd+Shift+K on a Mac, Ctrl+Shift+K on Windows. The menu rows show the keys | `7101f691a` | after v0.1.186 | `src/lib/start-fresh.ts:4-25`; `src/App.tsx:265-283`; `src/components/ChatMoreMenu.tsx:137` | 5 |

These commits change no fact of this feature. Each one touches a file that
this file cites, or is in the list of the update:
`e13241a68` and `d781994b3` (a Claude exit by signal reads "SIGTERM"),
`70b62c8c4` (project skills on a Local VM), `d6d8785aa` (a docs page about
old Codex chats), `2cf09aa76` (a PDF preview), `fa94fa1f8` (a page card),
`b01e838f0` (the `chat_folders` tool), `41d5e8626`, `ed020447b`,
`ef128bc16`, `4a6da7d49`, `c0e06e60e` and `197d6e589` (other parts of
`server/index.ts`), `c92fe0490` (licence, outside `enterprise/`),
`6b7ca34a3` (a send that never answers a card), `cc9130bad` (suggested
replies, a new side job), `9739b9b94` (publish a bot), `8e4286fec` (set as
main thread), `ebae4ec24` (keyboard hints), `09becbbc1`, `0373dc018` (a
gateway docs page), `d60905781`, `a84b7aaac`, `725b56141`, `ddf029569`
(rooms and their threads), `f9218ff3a` (a smoke script), `dc57d2ec5`
(tests) and `46f016125` (a sign-in outcome reason).

**After a fold, an automated turn continues the work** (`1eeba78a5`). The
server folds a long conversation, and the next turn starts a new engine
session (`contextReset`, `server/index.ts:7712-7713`).

1. When this turn is a card continuation, or has no text (a check-back), the
   input gets `continuingAfterFold: true` (`server/index.ts:7737`).
2. The text of the turn is its own text and then the line "[Continue the
   pending work in this conversation using the earlier context and any new
   results. Follow the user's standing instructions and respond in their
   language.]". With no text, it is only that line
   (`server/turn-context.ts:41-42`, `:75`).
3. A replay starts with "[This conversation was compacted and is continuing
   in a fresh engine session. The conversation so far:]", and ends with
   "[Current continuation:]" (`server/turn-context.ts:39-40`, `:80`, `:84`).
4. An engine that replays natively gets the continuation line with no
   transcript (`:77`).
5. `buildTurnContext` also returns `replayed`. The server uses it, not a
   text compare, for the images of the replay and for the hand-off record
   (`server/index.ts:7752`, `:7757`).

**Four drivers now rebuild a session by themselves.** Each one starts a new
engine session from the recovery text, as a failure "before accept"
(section 3.9, point 8):

1. Claude Code, when the stable system prompt changed and the CLI cannot
   refresh it (`server/drivers/claude.ts:941-950`). The record is in memory
   and lost at a restart. See P778 in
   [`../../plan/engine-turn-lifecycle.md`](../../plan/engine-turn-lifecycle.md).
2. Codex, when the instruction blocks would pass 85,000 characters
   (`server/drivers/codex-instructions.ts:104-108`). It shows its own
   notice: the superseded blocks "did not carry over"
   (`server/resume-recovery.ts:48-50`).
3. ACP, after an image refusal by a text-only model
   (`server/drivers/acp/core.ts:1353`). See P780 and P793.
4. Antigravity, after a media part that Google cannot decode
   (`server/drivers/antigravity-turn-outcome.ts:192`). See P780.

The new facts for P461 in
[`../../plan/recovery-and-pausing.md`](../../plan/recovery-and-pausing.md)
list these rebuilds too.

**Sign-in resume and the backup engine** (`a8e42cacf`). The full record is
in [`recovery-and-pausing.md`](recovery-and-pausing.md) and
[`engines-and-accounts.md`](engines-and-accounts.md). For this feature:
`turnFailed` gives the signed-out notice row to sign-in resume
(`server/quota-switch.ts:238-241`). The driver marks a sign-out refusal
before the prompt with `unsent: true`. Only such a message waits, and only
when nothing ran after it and the thread model is the same
(`server/host/sign-in-resume.ts:119-134`). The waits are in
`sign-in-resume.json`, mode 0600 (`:113`, `:271`).

## Changes up to `54a74441f` (v0.1.190)

This file was read at `238f2c67e` (and at `96ff84455` for the older
parts). The commits from `238f2c67e` to `fa1a92378` are not read yet for
this file. They belong to the catch-up batch. This section gives the net
change `git diff fa1a92378 54a74441f` of the files that this feature
cites. `54a74441f` is the tag v0.1.190 (2026-12-01), so each commit here is
in v0.1.190. Each line number in this section is at `54a74441f`.

These core files changed in the range: `context-budget.ts`,
`context-rebuild.ts`, `compaction-summary.ts`,
`host/conversation-compaction.ts`, `host/resume-check.ts`,
`drivers/chat-size-limit.ts`, `resume-recovery.ts`,
`host/limit-takeover.ts`, `host/peer-limit-resend.ts` and `side-jobs.ts`.
These core files have no diff: `turn-context.ts`, `runtime/capabilities.ts`,
`warm-summary.ts`, `host/warm-summary-host.ts`, `cache-keepwarm.ts`,
`delta-context.ts`, `resume-plan.ts`, `replay-settings.ts`, `fresh-start.ts`,
`drivers/codex-compact.ts`, `room-context.ts`, `host/room-sessions.ts`,
`host/room-transcript.ts`, `quota-switch.ts` and `limit-failover.ts`.

1. **A stable replay for the chat engines** (`05f3a389a`). A chat engine
   sends the whole history with each request (`transcript: true`,
   `server/runtime/capabilities.ts:15`, `:40-48`). For such an engine,
   `replayInputs` now selects the replay with other bounds
   (`server/host/resume-check.ts:11-12`, `:41-44`):
   - the byte budget is the larger of 24,000 and 2 bytes for each token of
     the context window. A set `context.rebuildBytes` still wins (`:44`).
   - there is no message limit (`Number.MAX_SAFE_INTEGER`, `:43`).
   - `stable: true`: old messages go in batches, at fixed cut points that
     are half a budget apart and counted from the start of the conversation
     (`stableCut`, `server/context-rebuild.ts:180-198`, used at `:242-248`).
     So the start of each request stays the same, and the prompt cache of
     the provider keeps matching. When no cut point fits, the old
     newest-first loop runs.

   The turn passes the engine (`server/index.ts:7689`). Compact now asks
   `nextTurnResumes`, which passes no engine and so keeps the old bounds
   (`server/host/resume-check.ts:61`). The gate is a table keyed by the
   driver kind (`replaysTranscriptNatively`,
   `server/runtime/capabilities.ts:51-53`), not a capability flag of the
   driver. Other engines keep 24,000 bytes and 40 messages
   (`server/context-rebuild.ts:157`, `:217`). Test:
   `server/context-rebuild.test.ts:100`. Sections: 3.9 (point 3), 4 (the
   numbers), 8 (point 3). Problems of section 5: none. The change is about
   the cost of the prompt cache, near "Usage and cost numbers corrected".
2. **A learned window of a local server** (`05f3a389a`). A llama.cpp size
   refusal gives `n_ctx` (`refusedWindow`,
   `server/drivers/chat-size-limit.ts:30-34`). The chat driver keeps it for
   each model in memory (`server/drivers/openai-chat.ts:178`, `:633`). It
   sends it as `contextWindow` with each token reading (`:676-679`), and it
   forgets it when a larger request passes (`:675`). The stored reading of
   the thread keeps that window (`server/store.ts:1832`), and
   `contextWindowFor` prefers a reported window
   (`server/context-budget.ts:9`). So the fold of a small local model starts
   at the real window. After a restart the map is empty, and the next turn
   stores the catalog window again (inferred from `:676`; no test). Sections:
   3.11, 3.12. Problems of section 5: adds a small case of "State lost at a
   restart or a crash" (inferred).
3. **A smaller resend keeps a tool call with its results** (`05f3a389a`).
   Step 3 of the smaller resend removes an earlier message that is not a
   tool result, and the tool results that follow it (`dropWithResults`,
   `server/drivers/chat-size-limit.ts:128-132`, used at `:139-140`). A tool
   result is never removed alone. The code says that OpenAI and Groq refuse
   a request that has one without the other (`:128`). Test:
   `server/drivers/chat-size-limit.test.ts:103`. Sections: 3.11 (point 3).
   Problems of section 5: none.
4. **One helper for the last reading** (`05f3a389a`). `lastContextReading`
   gives the reading of the last turn on the same instance and model, not
   after a rewind, and never a meter reading
   (`server/context-budget.ts:21-24`). The fold calls it
   (`server/host/conversation-compaction.ts:95`), and so does the replay of
   item 1. The behaviour of the fold does not change. Sections: 3.1 (points
   7 and 8). Problems of section 5: none.
5. **The summary call names its thread** (`ce17166c5`). The fold passes the
   thread id to `draftSummary` (`server/host/conversation-compaction.ts:129`),
   and the summary passes it to the text call
   (`server/compaction-summary.ts:44`, `:47`, `:75`). The contract has
   `TextGenerationOptions.threadId` (`server/contracts.ts:611-612`). The
   helper path keeps it too, because `booked` spreads the options of the
   caller (`server/side-jobs.ts:180-181`). The chat driver now resolves a
   custom header `{threadId}` for a one-off call
   (`server/drivers/openai-chat.ts:933`, `:937`). Before, a required header
   with `{threadId}` refused the call
   (`server/drivers/openai-compat-headers.ts:259-263`). So the fold on such
   a server got only the excerpt summary. Sections: 3.2 (point 4), 3.5.
   Problems of section 5: none.
6. **Codex rebuilds when another Codex process holds the thread**
   (`9a8edf9b2`). Codex 0.167.0 takes a writer lock on a loaded thread
   (`server/drivers/codex-errors.ts:15-17`). A `thread/resume` that gets
   "already has an active writer" now rebuilds one time in a new session,
   but only with recovery text (`codexResumeRebuild`, `:164-169`; used at
   `server/drivers/codex.ts:1280-1290`). The notice names the other process
   (`busySessionNotice`, `server/resume-recovery.ts:48-50`;
   `sessionRebuildNotice`, `:56-61`; emitted at
   `server/drivers/codex.ts:1327`). With no recovery text, the turn fails
   with a help text that tells the person to close the other app
   (`server/drivers/codex-errors.ts:93`, `:142-144`). Sections: 3.9 (point
   8). Problems of section 5: fixes a case of "'Busy' and races between
   bots" (a thread that another process holds).
7. **The backup order is the person's order again** (`8db3a211b`).
   `weighBackups` adds the backups that the person chose first, in their
   order (`server/host/limit-takeover.ts:220-221`). Only after them, for a
   limit on one model or its credits, and only when the person chose a
   backup, it adds the default model of the same engine (`:222-223`). A list
   entry for that model keeps its place and its level, because `add` skips
   a duplicate (`:208-211`). Before, the default model went first, so a
   light default model always took the thread (the commit names
   Antigravity's flash model). Sections: 3.10 ("The backup engine", point
   1, and the table of the releases). Problems of section 5: adds a case of
   "A feature added, then removed or reversed". v0.1.186 put the default
   model first, and v0.1.190 reverses it. Section 6 row "A bot at a usage
   limit".
8. **A bot-to-bot turn that hit a limit after part of the work**
   (`e496e74cf`). It is still not sent again. Now the asking bot gets a
   plain note after the outcome (`withLimitNote`,
   `server/host/peer-limit-resend.ts:83-86`; `partlyRanNote`, `:126-131`;
   used at `:147` and at `server/index.ts:5034`, `:8340`). The note says
   that the bot hit its limit partway, which backup takes its next work (or
   that it waits for the reset), and to send again only what is left. The
   note comes from stored data: the bot record and its backup list
   (`nextBackup`, `:113-123`). A limit before anything ran is still sent
   again one time. Sections: 3.10 (points 8 and 9, and the table).
   Problems of section 5: fixes a case of "The same work done or delivered
   two times, or lost" (the asker knows that a part is missing).
9. **Which computers are online leaves the stable half of the prompt**
   (`28e03b2ac`). The line is now its own volatile part `computers-now`
   (`server/system-prompt.ts:49`, `:211-215`), not in `cloudHomePrompt`
   (`:218`). Before, a computer that went to sleep changed the stable
   half. So the Claude process key changed, and the next turn started the
   engine again with a new system prompt and wrote the prompt cache again.
   Sections: 3.9 (point 8, the Claude rebuild when the system prompt
   changed): one cause of a changed stable prompt is gone. Problems of
   section 5: none (cost).
10. **A side job books with an empty trace** (`cba579094`).
    `bookTurnUsage` takes the trace as an argument, with the default
    `usageTrace.settle(row.threadId)` (`server/index.ts:1346`). The side
    jobs pass `{}` (`:5064`). So a helper row never gets the trace of the
    turn. Only the `thread-title` job books on the thread id of the
    conversation. The other jobs use `<job>-<uuid>`
    (`server/side-jobs.ts:179`). The `thread-title` job is new in the same
    range, so the commit keeps a new job off the trace of the turn.
    Sections: 9 (the question on `usageTrace.settle` is answered). Problems
    of section 5: none.
11. **Line moves only.** `/new` joins `/compact` and `/context` in the
    message box (`e7d05507d`, `b59f722bc`). The rule for `/compact` and
    `/context` is the same: Composer gives the hook the old rule as
    `threadActions` (`src/components/Composer.tsx:307`,
    `src/components/use-composer-thread-command.tsx:44`). Their branches
    moved to `:65-80`. The Start fresh shortcut moved to
    `src/App.tsx:258-276`. Sections: 5 (points 4 and 9).

These commits touch a file that this feature cites, but change no fact of
it: `c5be420bb` (Codex puts the clock line last, a detail of the turn text),
`512d24d38` and `8f34cdf1a` (the Codex sandbox note and an update message),
`02451863a` and `7c2ed6857` (screenshots in replies), `19250eabb` (the Codex
home fallback goes to the log only), `be32e53f6` (Antigravity restarts on
a new MCP bearer), `3ffcd56eb` (a check-back wake can hand out work),
`e09ce784a` (the unpin of a room thread), `9801af3dc` (pinned pages in the
docs site), `b14f59343` (a server marked local gets the tool bridge) and
`0cf1372a5` (lines of `server/config.ts` move).

## Changes up to `eb9059671` (v0.1.193)

This section reads the backend commits from `b73c43d5e` (the tag
v0.1.192) to `eb9059671` (the tag v0.1.193, 2026-12-03) that change a file
of this feature. Each line number in this section is at `eb9059671`.

The commits from `54a74441f` to `b73c43d5e` were not given to this file.
`git diff --stat 54a74441f b73c43d5e` is empty for
`server/delta-context.ts`, `server/limit-failover.ts` and
`server/limit-resets.ts`. The host code of `server/index.ts` in that window
was not read for this file.

1. **Delta context strips citation markers** (`fae1b3d895`). `contextText`
   removes citation markers from the text of a context message before it
   enters the unseen block (`server/delta-context.ts:28-32`, import at
   `:3`). The same commit makes `recallQuery` strip them
   (`server/recall.ts:59`).
2. **The end line of the unseen block has a second text** (`52e796a492`).
   `withUnseenMessages(block, text, continuation)` ends the block with
   "[End of those messages. Current continuation follows.]" when
   `continuation` is true. Else it uses `UNSEEN_END`, "[End of those
   messages. Now reply to the user's latest message:]"
   (`server/delta-context.ts:126-133`). The host passes
   `opts?.coordination?.resumed` (`server/index.ts:7734`). So a resumed
   turn of a Chief no longer reads "reply to the user's latest message".
3. **Path A tries each backup in order** (`c08ab31bbb`). Before, the code
   tried only the first backup that matched. Now it does these steps
   (`server/index.ts:8418-8459`):
   1. It filters the backups. For a usage limit it keeps only a backup that
      `limitBackupAllowed` accepts (`:8418-8421`).
   2. For each candidate, it runs the checks: the switch check, an enabled
      target, a pinned folder, the policy and the capabilities
      (`:8430-8436`).
   3. A refusal of the checks keeps the first refusal text and goes to the
      next candidate (`:8437`).
   4. The first candidate that passes switches the thread with
      `rewound: true` and calls `startTurn` again (`:8438-8454`). The new
      start carries `automaticRecoveryIndex: nextIndex + 1`, so a refusal
      of that start continues from the next backup (`:8418`, `:8450-8451`).
   5. A start that throws ends the loop (`:8455-8456`).
   6. Only when no candidate passed, the message starts with "Automatic
      recovery unavailable:" and the first refusal (`:8459`).
4. **The rule for another sign-in of the same plan has two changes**
   (`49d6fdcafa`, `fd1cc25148`, merge `bd270d246b`).
   - `limitBackupAllowed(from, to, toConfig, fromConfig)` now also accepts
     a pay-per-use key on the side of the limited engine
     (`server/limit-failover.ts:23-28`). The take-over passes the config of
     the current engine (`server/host/limit-takeover.ts:187`).
   - An Antigravity backup is never accepted for another sign-in of the
     same plan, because it signs in only with an account
     (`ACCOUNT_ONLY_DRIVERS`, `server/limit-failover.ts:16`, `:27`).
     `SUBSCRIPTION_DRIVERS` also gets `antigravityAgent`
     (`shared/limit-backup.ts:2`).
   - This rule is keyed by the driver kind, not by a capability flag
     (section 8, point 3).
   - `fd1cc25148` also changes `server/host/peer-limit-resend.ts`. It was
     not read for this file.
5. **Antigravity has no limit meter now** (`3d08bc5a9c`). The reference
   stopped the read of Google account limits through internal endpoints.
   `REPORTED_DRIVERS` no longer has Antigravity
   (`server/limit-resets.ts:22`). The commit text says that the quota
   errors of the runtime "still hold the engine with their reset time".
   `holdScope` moved to `server/limit-resets.ts:164`.
6. **A person's turn can continue by itself after a limit**
   (`c08ab31bbb`). With `features.continueAfterLimit` on
   (`server/host/continue-after-limit.ts:9`), a person's direct turn that
   a usage limit refused makes a "Pick up" routine for the reset time
   (`server/index.ts:8469`, `:6651`). This is not the engine switch: it
   waits on the same engine. Its routine and its rules are in
   [`recovery-and-pausing.md`](recovery-and-pausing.md) and
   [`automations.md`](automations.md). Not verified: whether the call at
   `server/index.ts:6651` also makes a routine when Path B carries the
   turn on a backup.
7. Section 5 of `changelog.md`: point 3 improves "A bot at a usage limit"
   (section 6). One unusable backup no longer stops the recovery. Point 2
   fixes a wrong instruction in a resumed turn.

Line moves in `server/delta-context.ts` (352 lines): `HandedState` is at
`:40-51`, the limits of the unseen block at `:54`, `renderUnseen` at
`:95-124`, `recordHanded` at `:135` and the pending delta hand-off at
`:217`.

These commits touch a file of this feature, but change no fact of it:
`81bd2fee98` (the audience of a skill), `52e796a492` in
`server/engine-memory.ts` (the owner of the memory admission of a thread).

## Changes up to `26a102f16` (v0.1.195)

This section reads the backend commits from `eb9059671` (the tag
v0.1.193) to `26a102f16` (the tag v0.1.195, 2026-12-05) that change a file
that this feature cites. Each line number in this section is at
`26a102f16`. "v0.1.194" means that the tag v0.1.194 (`3e72ebf79`,
2026-12-04) has the commit. "v0.1.195" means that only v0.1.195 has it.
Only this range is read. The commits from `54a74441f` to `b73c43d5e` are
still not read for this file.

These core files have no diff in the range:
`host/conversation-compaction.ts`, `compaction-summary.ts`,
`context-budget.ts`, `context-rebuild.ts`, `delta-context.ts`,
`turn-context.ts`, `resume-plan.ts`, `host/resume-check.ts`,
`resume-recovery.ts`, `fresh-start.ts`, `replay-settings.ts`,
`room-context.ts`, `host/room-sessions.ts`, `host/room-transcript.ts`,
`quota-switch.ts`, `limit-failover.ts`, `host/limit-takeover.ts`,
`host/peer-limit-resend.ts`, `host/sign-in-resume.ts`,
`model-context-window.ts`, `shared/context-breakdown.ts`,
`drivers/claude-warm-summary.ts` and `drivers/claude-cost-history.ts`.

1. **Claude Code runs on the Claude Agent SDK** (`963b643762`,
   v0.1.195). The driver no longer has its own stream-json client.
   - It uses `@anthropic-ai/claude-agent-sdk` 0.3.321 (`package.json:101`)
     and the Claude Code that the person installed. Each thread has one
     long-lived `query()`. Its input is a stream of user messages
     (`server/drivers/claude.ts:1-2`, the options at `:855-874` and
     `:1009-1024`, the call at `:1026`). The SDK starts the CLI through
     the server's own spawn, so the bot box and the engine home stay
     (`server/drivers/claude-sdk.ts:57-75`).
   - The system prompt goes in the SDK `initialize` request on stdin, not
     in a temporary file and not on the command line
     (`server/drivers/claude.ts:869`; test
     `server/drivers/claude.test.ts:893-895`). The record of the prompt and
     the rebuild when the CLI cannot refresh it did not change
     (`server/drivers/claude.ts:725-737`).
   - `--autocompact` is still sent only when `--help` lists it. It is now
     an extra argument of the SDK (`:722-723`). The CLI that refuses it is
     still remembered (`:1436-1437`).
   - `strictResume` keeps the same rule (`:1717-1718`).
     `nativeCompaction` is still true (`:1720`).
   - A resume that fails before `init` still rebuilds one time
     (`:1484-1492`).
   - A new limit: a CLI that does not answer `initialize` in 5 minutes is
     stopped (`CLAUDE_START_MS`, `:293`, timer at `:1039-1048`). The first
     message waits for that answer (`writeNow`, `:626-634`).
   - Keep-warm pings, idle summaries and one-off calls are one-shot SDK
     queries (`runClaudeOnce`, `server/drivers/claude-sdk.ts:133-221`). A
     time limit stops the process tree (`:164`).
   - The context breakdown is the SDK call `getContextUsage` with the
     detail "summary" (`server/drivers/claude-context-usage.ts:37-43`).
     There is no stdin control frame and no list of pending reads now.
   - Sections it changes: 3.4, 3.6 (points 4 to 6), 3.9 (point 8).
     Problems of section 5: it closes a case of "A turn or a wait that does
     not end" (a CLI that never starts). It adds a case of "Sign-in to an
     engine, and engine CLIs that change": the driver now depends on the
     SDK and on the CLI version together.
2. **Stop pauses Claude Code** (`963b643762`, `8b015a5728`, v0.1.195).
   - Stop sends `query.interrupt()` and keeps the process for the next
     turn. The turn ends as "interrupted" when the CLI sends its result
     (`server/drivers/claude.ts:1308-1312`). After 10 seconds with no
     result, the process is stopped as before (`INTERRUPT_SETTLE_MS`,
     `:296`; `interrupt`, `:1561-1584`). A Stop before the message went out
     ends the turn with no work by the CLI (`:1571`).
   - The next turn waits for the stopped turn, at most 10 seconds plus 15
     seconds (`waitForSettle`, `:1586-1590`).
   - Nothing that the CLI sends after Stop is shown. The ids of tool calls
     in that time go into `unshownTools`, and their results are not shown
     (`:1146`, `:1158-1161`, `:1282`).
   - After Stop, a permission ask is refused at once
     (`server/drivers/claude.ts:961`;
     `server/drivers/claude-asks.ts:31-34`, `:51`). So only a tool that
     needs no ask (a pre-allowed tool, or any tool in Full access) can run
     in those 10 seconds. Such a tool is not shown, and the stored
     conversation has no line for it (inferred, no test). The engine
     session still holds the call. A rebuilt session or a backup engine
     does not.
   - Sections it changes: 3.9 (point 7, credit of a stopped turn), 3.12.
     Problems of section 5: "The same work done or delivered two times, or
     lost" (a risk, inferred).
3. **Codex: the team roster is out of the instruction count, and a
   compaction resets the count** (`8c372723c1`, v0.1.194). The release
   says that Codex bots "no longer start a new session after a few team
   edits".
   - The fingerprint of the instruction block leaves out the roster text
     (`keyedInstructions`, `server/drivers/codex-instructions.ts:166`). A
     change of only the roster goes as a note in the turn, not as a new
     developer block (`deliverRoster`, `:206-208`;
     `server/drivers/codex.ts:1322`; `rosterContextNote`,
     `server/drivers/prompt-split.ts:176-180`). So a roster change no
     longer adds to the total of 85,000 characters (`:60`, `:176-179`).
   - After a compaction, the receipt goes back to the instructions and
     the length of the launch (`noteCodexCompaction`,
     `server/drivers/codex-instructions.ts:131-149`, `:139`). It runs after
     Compact now in place (`server/drivers/codex-compact.ts:125`) and when
     Codex reports its own `contextCompaction` item
     (`server/drivers/codex.ts:1042`). Before, the count only grew until
     the rebuild for overflow.
   - A compaction epoch for each receipt, in memory, at most 2,000
     (`server/drivers/codex-instructions.ts:68-79`), drops a commit that
     started before the compaction (`:252`).
   - A failed write of the receipt after a compaction is only logged
     (`:146-148`). Then the count stays high, and a later change can start
     a new session too early (inferred).
   - Sections it changes: 3.9 (point 8). Problems of section 5: none
     directly. It removes needless new sessions, which cost a rebuild.
4. **A local model keeps room for its reply** (`cef239717f`,
   `367bcff4ab`, v0.1.194). This is only for a chat engine with
   `localModel` (`server/drivers/openai-chat.ts:553`).
   - Room for the reply: the larger of 8,192 tokens and 15% of the
     window, but at most a quarter of the window and at most 32,768
     (`replyRoom`, `server/drivers/chat-context-room.ts:44-45`).
   - Before each request that is not a resend, the driver estimates the
     prompt. When the reply has less than its room, the driver shrinks the
     request to 70% of the budget (`fit`, `:103-108`, `KEPT_AFTER_TRIM`
     `:11`; `server/drivers/openai-chat.ts:589-590`).
   - The estimate starts from the server's own count of the previous
     request of the turn, when this request only adds messages. Else it
     counts the text: four Latin letters are one token, each other letter
     is one, each digit or sign is one. It multiplies by a learned density
     of at least 1 (`textTokens`, `:18-30`; `createContextRoom`, `:68-80`;
     `measured`, `:95-101`). An image counts 2,048 tokens (`:7`).
   - The shrink uses at most 6 rounds of the smaller resend. The output of
     the newest tool round goes last, because the model did not read it
     yet (`:13`, `:86`; `newestLast`,
     `server/drivers/chat-size-limit.ts:106-148`).
   - A reply that the length limit cut off, on a local model with tools:
     the driver drops its tool calls (`server/drivers/openai-chat.ts:313`,
     `:403`). It shrinks the request to 50% of the budget, adds a note
     that the reply was cut off, and asks one more time (`afterCutOff`,
     `server/drivers/chat-context-room.ts:113-117`;
     `server/drivers/openai-chat.ts:708-716`). A second cut-off in the same
     step fails the turn with a plain message (`cutOffMessage`,
     `server/drivers/chat-context-room.ts:50-57`). The count goes back to
     0 after a tool round (`server/drivers/openai-chat.ts:771`).
   - When llama.cpp cancels a reply because its shared cache is full
     (`SERVER_OUT_OF_ROOM`, `server/drivers/chat-context-room.ts:60`), the
     same model call goes again after a backoff. This happens only when no
     answer text streamed and the prompt fits the window
     (`server/drivers/openai-chat.ts:656-662`).
   - Only one request at a time goes to each local server
     (`server/drivers/local-server-queue.ts:4`, `:15-41`;
     `server/drivers/openai-chat.ts:219`). The wait has no time limit of
     its own. Only the abort signal of the turn ends it
     (`server/drivers/local-server-queue.ts:22-30`). The request that holds
     the server has its own time limit. (These queue lines moved after
     v0.1.198: `:4` is `:7`, `:15-41` is `:20-44`, `:22-30` is `:26-36`.
     See item 2 of "Changes up to `741b0e8684` (after v0.1.198)". Checked
     again at `551b3a887f`.)
   - The window is the learned window of a size refusal, else the catalog
     window (`windowOf`, `server/drivers/openai-chat.ts:181`). The learned
     window is still only in memory (`:180`, `:645`, `:696`).
   - Sections it changes: 3.11, 4. Problems of section 5: it closes a case
     of "One slow or stuck part blocks all the others" (parallel jobs that
     filled one llama.cpp cache and all failed).
5. **Keep-warm and the idle summary name their stop**
   (`5ffaf742b3`, `8c372723c1`, v0.1.194).
   - A keep-warm window that ends because the bot stayed busy until the
     cache went cold now records that reason
     (`server/cache-keepwarm.ts:145`). A failed or empty turn keeps the
     earlier reason (`:166-175`).
   - A fold that finds nothing to summarize returns `nothingToDo`
     (`server/host/warm-summary-host.ts:208`). The scheduler notes it as
     "skipped", not "failed" (`server/warm-summary.ts:46`, `:155`).
   - The keep-warm fork is now SDK options: `resume`, `forkSession: true`,
     and `persistSession: false` unless the fork is kept
     (`keepWarmOptions`, `server/drivers/claude-keepwarm.ts:49-59`). A
     hook and the SDK permission callback refuse each tool (`:173`). The
     limit of a ping is still 120 seconds (`:29`).
   - Sections it changes: 3.4.
6. **Two ACP engines are removed, and the SDK coding engine is added**
   (`08555d2757`, `b9f47c2692`, `1851bae26a`, v0.1.194).
   - `server/drivers/acp/cursor.ts` and the old ACP engine files
     `server/drivers/acp/grok*.ts` are deleted (the `grok*.ts` files are
     back in v0.1.196, item 1 of the section of batch 23). This file did not name
     them.
   - The SDK coding engine (`server/drivers/grok-build/`) is a bridge
     process that speaks ACP to the shared ACP runtime
     (`server/drivers/grok-build/driver.ts:1-2`, `:193`). So it has the
     ACP flags: `contextReading: "meter"` and `strictResume: true`, and no
     `nativeCompaction` (`server/drivers/acp/capabilities.ts:18`, `:21`).
   - After each model call it reports `used`: the input, the cache reads
     and the cache writes. It gives no window size
     (`server/drivers/grok-build/acp-updates.ts:119-120`, `:137`). So its
     reading is a meter reading. It never starts a fold. A drop below 0.6
     of the peak marks a compaction
     (`server/drivers/acp/session-reports.ts:12`, `:29`).
   - To retire two engines, one commit changed five lists keyed by the
     driver kind: `ENGINE_PROCESS_KINDS` (`server/engine-memory.ts:57-58`),
     `REPORTED_DRIVERS` and `PRODUCT_NAMES`
     (`server/limit-resets.ts:22`, `:63`), the `ENGINES` table
     (`server/runtime/capabilities.ts:24`) and `SUBSCRIPTION_DRIVERS`
     (`shared/limit-backup.ts:2`).
   - Sections it changes: 3.6 (ACP), 8 (point 3). Problems of section 5:
     "A feature added, then removed or reversed" (section 6 row "One engine
     driver").
7. **A `/btw` side question** (`88c94a39eb`, `5ad6223a86`, v0.1.194). The
   full record belongs to the files of chat turns. For this feature:
   - The new side job `side-question` runs on the engine of the chat
     (`server/side-jobs.ts:43-46`). It is never queued (`:119`), and it is
     booked with the spend check (`:350`). It is not in `ONE_OFF_ONLY`, so
     an engine with no one-off call uses its background call (`:111`,
     `:114`).
   - It reads the last 10 text messages of the path, each cut to 2,000
     characters. It keeps at most 20 question-and-answer pairs, and an
     answer has at most 4,000 output tokens
     (`shared/side-question.ts:28-35`, `:42-54`). It never goes into the
     chat or into the engine session.
   - The side conversation is in memory only: 1 hour idle, at most 500
     (`server/side-conversations.ts:31-32`).
   - Sections it changes: 3.5, 3.12.
8. **One person's Claude limit holds nobody else** (`91420a8c69`,
   v0.1.195). On a Team Cloud, each person can run Claude on their own
   subscription.
   - A turn on such an account records no engine hold, no model hold and
     no signed-out hold. It reads no note that the engine is near its
     limit, and `heldAtStart` does not run (`runsOnOwnSubscription`,
     `server/engine-homes/own-claude.ts:61-63`; `server/index.ts:6298`,
     `:6300`, `:8277`, `:8280`, `:8360`).
   - Before, the hold of one person stayed on the whole engine instance.
     So the next turn of each other person was refused, or moved to a
     backup with the reset time of the first person (commit text).
   - The fix is a boolean that five places read. A hold is still keyed by
     the engine instance, not by the account that met the limit.
   - Sections it changes: 3.10. Problems of section 5: none directly. It
     belongs to section 6 row "A bot at a usage limit".
9. **The recent-work brief names its messages** (`c2145a5773`,
   v0.1.194). The brief is a volatile part of the system prompt (`recent`
   in `VOLATILE_SECTIONS`, `server/system-prompt.ts:49`;
   `server/index.ts:8250`). Each line now gives its thread id and message
   id, so that the bot can read one message in full with `session_search`
   (`server/recent-work.ts:109`, `:117`). The budget stays 1,400
   characters, 10 lines and 48 hours (`:4-6`).

Line moves of cited lines that changed only their place:

- `server/index.ts`: each line cited "at `eb9059671`" moved by -7. Path A
  is at `:8411-8452`, the switch with `rewound: true` at `:8434`, the text
  "Automatic recovery unavailable:" at `:8452`, the continue after a limit
  at `:8462`, `turnStopped` at `:6644`, and `opts?.coordination?.resumed`
  at `:7727`. `engineCompactionOn` is at `:6946`.
- `server/runtime/capabilities.ts`: `replaysTranscriptNatively` is at
  `:50-52`, and the chat rows are at `:39-47`.
- `server/side-jobs.ts`: `ONE_OFF_ONLY` is at `:111`, the spread of the
  caller's options at `:182-183`, the compaction with no booking at
  `:336-337`, and the switch `helperModel` at `:352`.
- `server/drivers/acp/core.ts`: the meter reading is at `:772`,
  `before-accept` with no check at `:1180`, and the image refusal at
  `:1345`. `server/drivers/acp/quiet-status.ts`: a bad idle value still
  gives 0 at `:24`.
- `server/contracts.ts`: `strictResume` `:308`, `nativeCompaction` `:311`,
  `contextReading` `:317`, `cacheKeepWarm` `:351`, `compactSession`
  `:361`, `contextBreakdown` `:379`, the three result types `:384-396`,
  and `TextGenerationOptions.threadId` `:626`.
- `server/store.ts`: `TaskRecord` `:82-93`, `TaskWirePrivateKeys` `:95`,
  the late save of the thread usage `:1830`.
- `server/config.ts`: the `context` schema `:346-349`, its type `:440`,
  `cacheKeepWarm` `:249-250`, `:398`, `:553-554`.
- `server/routes/channels.ts`: the room member route answers 409 at
  `:727-729`.

These commits touch a file that this feature cites, but change no fact of
it: `29c1044b86` (the secret scrub drops each letter case),
`cb9919184f` and `50ff1894f8` (a bot moves mail), `688e846e1d` and
`5d0fc31c64` (the update notice for Claude Code 2.1.285, which loads rare
tools on demand), `6d3cc08439` (plans as a checklist), `d860cd7ece` (file
sizes), `dfd5e0fe70` and `b13a408317` (MCP tool search on each engine, up
to 100 servers), `48ded2b7d6` and `2e921f6962` (the quiet status of an
engine whose own timers hold connections), `5cbdc1c515` (the Antigravity
CLI of the person), `1e6e057382` (engine pictures), `430f49b319` and
`e70ac38a43` (privacy switches), `f14e7def1e` and `c9de4d9379` (prompt
text), `0bac0138e6` to `c9de4d9379` in `server/host/skills-library.ts`
(skill renames), `758a9e8988` (the title "Main"), `947bc286c6` and
`f1c7c14a8f` (a SQLite registry added, then removed), `26a102f16a` (the
thread lookup) and the `/btw` and sign-in changes of
`server/request-auth.ts`, `server/user-errors.ts` and
`server/routes/tasks.ts`.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section applies the notes that batches 20, 21 and 22 left for this
file. Each line number in this section is at `68e42e6e61`, the tag
v0.1.198. The lead read each cited line at that commit. No commit of the
range `26a102f16..68e42e6e61` changes `server/side-jobs.ts`,
`server/warm-summary.ts`, `server/host/warm-summary-host.ts`,
`server/drivers/claude-context-usage.ts` or
`server/drivers/claude-keepwarm.ts`.

1. **The ACP engine files of the xAI CLI are back** (commit `9364a21d41`,
   v0.1.196). Item 6 of the section of v0.1.195 says that
   `server/drivers/acp/grok*.ts` are deleted. At `68e42e6e61` the folder
   `server/drivers/acp/` has `grok.ts`, `grok-follow-up.ts`,
   `grok-media.ts`, `grok-sign-in.ts` and `grok-signals.ts`, with their
   tests. Only `server/drivers/acp/cursor.ts` stays deleted. The engine
   runs on the ACP core (`driverKind: "grokAgent"`, `grok.ts:507`). So it
   has the ACP flags `contextReading: "meter"` and `strictResume: true`
   (`server/drivers/acp/capabilities.ts:18`, `:21`). It has no own
   compaction flag.
2. **The thread lookup came in v0.1.196** (commit `f9b3325ee9`). The
   section of v0.1.195 lists "`26a102f16a` (the thread lookup)" as a
   commit that changes no fact of this file. That is still true. But the
   commit `f9b3325ee9` is not in `26a102f16`. It is in the tag v0.1.196.
   `Store.taskByThread` calls `taskIn` (`server/store.ts:1972`). The
   thread lookup is a fact of [`threads.md`](threads.md), not of this
   file.
3. **The helper model line** (from batch 20). The helper lookup is
   `findHelper` (`server/side-jobs.ts:276-299`). Line 115 of this file is
   corrected in place. The other cites of `side-jobs.ts` in the section
   of v0.1.195 are still right at `68e42e6e61`.

Statements of this file that this section makes wrong (the line is the
line of this file, after this update):

| Line | Old text | At `68e42e6e61` |
|---|---|---|
| 115-116 | `server/side-jobs.ts:289-310` | Corrected in place: `:276-299` (item 3) |
| 653-655 | `server/drivers/acp/grok*.ts` are deleted | They are back in v0.1.196. Only `cursor.ts` stays deleted (item 1) |
| 754-755 | `26a102f16a` (the thread lookup) | The commit is `f9b3325ee9`, in v0.1.196. It still changes no fact of this file (item 2) |

## Changes up to `741b0e8684` (after v0.1.198)

This section covers the commits of the range `68e42e6e61..741b0e8684`
(batch 24) that change this feature. The range has no release tag. Each
line number in this section is at `741b0e8684`. One reader read the diff
and the whole file `server/host/conversation-compaction.ts` (164 lines).

1. **The fold stops when the context comes straight back** (commit
   `5ecb9efc12`).
   - **The rule.** `foldThrashing` is true when the reading now is at
     least 0.9 of the `tokensBefore` of the last fold
     (`server/host/conversation-compaction.ts:44-46`). The comment: a fold
     keeps only the last two exchanges, so "a reading back this close to
     the fold's own `tokensBefore` means the context refills every turn"
     (`:40-43`).
   - **Where.** The check comes after `foldDue` says yes. It applies only
     to an automatic fold, and only when the last fold record has
     `by: "harness"` (`:118`). Then the server does not fold. It appends
     one `activity` message with `ok: false` and returns (`:119-123`).
   - **One note.** The server appends the note only when no `activity`
     message with the same text is in the conversation since the last
     Start fresh (`:91`, `:120`). The text is in the language of the
     conversation (`serverLine`, `:119`). The English text is "Auto-compact
     ran, but the conversation filled right back up — a file that was read
     or a tool's output is likely too large for the context window. Start a
     fresh conversation, or read in smaller chunks."
     (`src/locales/en.json:260`).
   - **What still folds.** Compact now (`manual`) skips the check. A
     record by the person, or a compaction by the engine, has no
     `by: "harness"`, so the check does not apply after it.
   - **The tests.** `foldThrashing(200_000, 185_000)` is true and
     `foldThrashing(200_000, 179_999)` is false
     (`server/host/conversation-compaction.test.ts`). The e2e test of the
     native setting now expects one fold and the note, not two folds
     (`server/context-compaction.e2e.test.ts:230-233`). Its fake reports
     the same reading on each turn.
2. **Problems in this change** (derived from the code; no test was run).
   - **The guard has no end of its own.** The reading only grows after
     the guard fires, so `foldThrashing` stays true on each later turn. No
     automatic fold runs again until the person clicks Compact now or
     starts fresh, or until the reading is gone: `lastContextReading`
     gives none after an engine switch, a model switch or a rewind
     (`server/context-budget.ts:22-24`).
     An engine that compacts itself still compacts. A chat engine with no
     own compaction grows to its window and then meets the path of
     section 3.11 (a request that is too large). The note says what to
     do, but only one time for each conversation.
   - **Two kinds of number.** When the fold had no reading, its
     `tokensBefore` is the byte estimate of the folded history ÷ 4
     (`:157`). That estimate does not count the system prompt and the
     tool list. A real reading after the fold counts them. So a fold that
     shrank the history can look like a thrash, and the guard can stop
     the next folds (inferred).

Statements of this file that this section makes wrong (the line is the
line of this file, after this update):

| Line | Old text | At `741b0e8684` |
|---|---|---|
| 1307-1312 | After a fold, the next fold waits until the context grows 25% | Still true, but a harness fold can now stop the next automatic folds (note added in place, item 1) |
| 1334-1338 | A fold runs only when the previous fold record is applied | Still true. One more check comes after the budget: the thrash guard (note added in place, item 1) |

Line count at `741b0e8684`: `server/host/conversation-compaction.ts` 164.

### Facts from the other readers of batch 24

The lead added these facts from the reports of the other readers of
this batch, and checked each cited line at `741b0e8684`.

1. **The keep-warm window rules changed** (`8a08cc1cba`, `7724310fa8`,
   `e0c9e88c80`, found by the limits reader). The full rules are in
   [`usage-and-budgets.md`](usage-and-budgets.md), "Changes up to
   `741b0e8684`", items 1 to 3. In short:
   - A ping that read and wrote 0 tokens is retried once before the
     window ends (`server/cache-keepwarm.ts:145-151`).
   - The busy check looks only at the ping's own thread and its room
     (`:66-72`, `server/index.ts:5166`).
   - A window is armed at `turn.started`, and only for a person's turn
     with no active routine run in the thread
     (`server/index.ts:5199-5201`).
2. **The local server queue cites moved** (`6e4b15e01c`, found by the
   chat reader): `local-server-queue.ts:4` is now `:7` (`AT_ONCE`), `:8`
   is now `:11` (the map), `:15-41` is now `:20-44`, and `:22-30` is now
   `:26-36`. In practice each origin still serves one request at a time
   ([`driver-contract.md`](driver-contract.md), "Changes up to
   `741b0e8684`", item 5).
3. **The room estimate counts reasoning details** (found by the chat
   reader). The room adds the tokens of the JSON of each message's
   `reasoning_details` (`server/drivers/chat-context-room.ts:35`). Since
   `c35180ff2f`, the stream reader joins streamed fragments into whole
   blocks ([`chat-driver-tool-calls.md`](chat-driver-tool-calls.md)).
4. **Two 1M windows for one model** (`3cb7826dba`, found by the engines
   reader). The manifest gives 1M to `claude-sonnet-5-5`
   (`server/model-manifest/model-manifest.json:42-47`). The compaction
   pattern `ONE_M_PICK` gives 1M only to `claude-sonnet-5-5[1m]` and to
   Opus 5.5 `[1m]` (`server/drivers/claude.ts:190`). So the bare id
   compacts at 200K (`DEFAULT_AUTOCOMPACT_TOKENS`, the same line). P1713
   in [`../../plan/engines-and-accounts.md`](../../plan/engines-and-accounts.md)
   is about this gap.

## Changes up to `551b3a887f` (v0.1.199 and after)

This section covers the commits of the range `741b0e8684..551b3a887f`
(batch 25) that change this feature. The tag v0.1.199 (`e096d48b4c`) is
in the range. Each line number in this section is at `551b3a887f`. One
reader read the backend diff of each commit and the changed functions,
their callers and their tests.

1. **The sign-in rules are in the prompt one time on a normal turn**
   (commit `37e62952ef`, v0.1.199).
   - `computerPrompt` takes a new option `signIn`. With `signIn: false`
     it does not add `SIGN_IN_PROMPT` (`server/system-prompt.ts:188-191`).
   - The turn of a bot passes `signIn: !integrations.browser`
     (`server/index.ts:8216`). The browser part already ends with the
     same rules. So a turn with a computer and a browser now has the rules
     one time, not two times.
   - A new test checks that a turn with a browser and no computer still
     has the rules (`server/host/browser.test.ts:189-201`).
   - Two other prompt builds did not change. The preview of the system
     prompt (`previewSystemPrompt`, `server/index.ts:2881`) calls
     `computerPrompt` with no option (`:2917`) and adds the browser part
     (`:2928`). The turn of a room member (`runClaimedGroupMemberTurn`,
     `:9440`) does the same (`:9987`, `:9991`). So these two still have
     the rules two times when a computer and a browser are mounted.
   - The part `computer` is in the stable half. It is not in
     `VOLATILE_SECTIONS` (`server/system-prompt.ts:49-50`). It now
     depends on `integrations.browser`. The part `browser` already
     depended on it (`server/index.ts:8222`). So this adds no new cause
     of a change of the stable half.
2. **A test fixes the stable half of a browser bot** (commit
   `bfefcb28e6`). The test builds two prompts for two messages of one bot
   with a computer part and a browser part. It checks that the stable
   halves are the same bytes and that the volatile halves differ
   (`server/system-prompt.test.ts:734-751`). The comment says why: an
   engine that the reference starts before the message is taken only
   when the stable half matches
   (`:735-736`). Our `bot-core` must keep the same rule for its stable
   prompt.
3. **The chat driver keeps the tool list of a conversation stable**
   (commit `37e62952ef`). A tool list that changes in the middle of a
   conversation makes the model read the whole prompt again (the comment
   of `waitFor`, `server/drivers/chat-mcp-tools.ts:140-142`).
   - The tool menu now puts the servers of the last turn first. The chat
     driver keeps them in memory, per bot (item 2 of "Changes up to
     `551b3a887f`" in [`agent-tools.md`](agent-tools.md)).
   - The key is the bot, not the conversation. A restart clears the map.
     So the pins of one conversation can come from another conversation
     of the same bot.
   - The commit message also names a micro-compaction of the replay.
     The same commit added it and removed it again. So the replay of the
     chat driver does not change in the range.
4. **The saved tool list of the Claude CLI can change the list in the
   first turn** (commit `bfefcb28e6`).
   - The front answers the Claude CLI from a saved list. When the real
     list is different, it sends `notifications/tools/list_changed`
     (`server/mcp-list-front.ts:316-327`).
   - The source comment says that Claude Code 2.1.337 honours this
     notification (`:6-7`). Then the tool list of the CLI changes after
     the first request. That is a change of the tool list in the middle
     of a turn (inference). How the CLI bills the prompt cache then is not
     verified.
   - A saved list is at most 7 days old (`LIST_MAX_AGE_MS`, `:23`). It
     is removed after a failed start, an outage or a time-out (`:189-192`,
     `:302`, `:311-314`, `:248`).

The problems in the code of this range:

- A turn or a wait that does not end: not found. The grace of the chat
  driver has a limit of 3 s.
- The same work done two times or lost: not found.
- Engine CLIs that change: item 4 depends on Claude Code 2.1.337.
- The size of the tool list of one turn: items 3 and 4.
- Usage and cost numbers: items 1, 3 and 4 aim at the prompt cache. The
  reference measures the first token per stage in its performance report
  (`server/mcp-start-clock.ts:1-5`). The cost effect is not measured.
- The person's own engine config reaches the bots: not found.
- One slow part blocks the others: item 4 is the aim of the front.
- The approval model changed: not found.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section covers the commits of the range `551b3a887f..3597bf62b6`
(batch 26) that change this feature. The range has the release v0.1.200
(`a475ee0999`). The tag `3597bf62b6` is the release v0.1.201
(2026-12-10). All commits of the range are ancestors of `3597bf62b6`, so
the range has no copied commits. Each line number in this section is at
`3597bf62b6`. "v0.1.200" says that the tag v0.1.200 has the commit.
"v0.1.201" says that only v0.1.201 has it.

The core files of this feature have no diff in the range:
`host/conversation-compaction.ts`, `compaction-summary.ts`,
`context-budget.ts`, `context-rebuild.ts`, `delta-context.ts`,
`turn-context.ts`, `side-jobs.ts`, `warm-summary.ts`,
`host/warm-summary-host.ts`, `cache-keepwarm.ts`,
`drivers/claude-keepwarm.ts`, `drivers/claude-warm-summary.ts`,
`drivers/claude-context-usage.ts`, `host/room-sessions.ts`,
`room-context.ts`, `host/room-transcript.ts`, `resume-plan.ts`,
`host/resume-check.ts`, `resume-recovery.ts`, `fresh-start.ts`,
`replay-settings.ts`, `quota-switch.ts`, `limit-failover.ts`,
`host/limit-takeover.ts`, `host/peer-limit-resend.ts`,
`host/sign-in-resume.ts`, `drivers/chat-size-limit.ts`,
`drivers/chat-context-room.ts`, `drivers/local-server-queue.ts`,
`drivers/prompt-split.ts`, `drivers/codex-instructions.ts`,
`drivers/codex-compact.ts`, `drivers/openai-chat.ts`,
`model-context-window.ts`, `mcp-list-front.ts`, `recent-work.ts`,
`drivers/acp/session-reports.ts` and `shared/context-breakdown.ts`. The
context fields of `TaskRecord` in `server/store.ts` did not change.

1. **Each bot gets a habit for short replies** (commits `691ffdfe95` and
   `2cdae81346`, v0.1.201).
   - **The text.** The list "How you talk with the person:" gets a third
     line: "Keep it short and easy to scan: most replies are a few lines,
     under about 120 words; no restating their question, no warm-up.
     Short paragraphs; bullets for several points or steps; a table only
     when comparing things; code always in a fenced block. Go longer only
     when they ask for detail or the task needs it."
     (`server/reply-habits.ts:6`). The first commit added the line. The
     second commit added "most replies are a few lines, under about 120
     words".
   - **Where it goes.** The reply habits are the last part of each system
     prompt (`server/system-prompt.ts:110`). The part is not in
     `VOLATILE_SECTIONS` (`:50-51`), so it is in the stable half. A test
     checks that the stable half ends with the habits, for each reply
     style (`server/system-prompt.test.ts:616-622`). The comment of the
     file says that the habits apply "whatever its engine, persona or
     reply style" (`server/reply-habits.ts:1`).
   - **The size.** The commit text gives 281 more bytes. The budget pin
     of the habits is now 2,742 bytes with the publish sentence. The pin
     of the stable half of a direct chat is 9,395 bytes, and of a setup
     chat 11,791 bytes (`server/turn-prompt-budget.test.ts:72-73`,
     `:93-97`). The test
     fails when a part grows more than 2% over its pin (`:3`, `:109`).
   - **Line moves.** The file has 23 lines now. The list is at `:3-12`.
     "Stop when done" moved from `:6` to `:7`, and "Look before you ask"
     from `:7` to `:8`.
   - **Effect on the context (inferred, no test).** The stable half
     changes one time for each bot after the update. Then each engine
     writes its prompt cache again one time. A Claude CLI that cannot
     refresh the recorded prompt rebuilds the session (section 3.9, point
     8). Codex sends one more instruction block, which counts toward the
     85,000 characters of a thread (section 3.9, point 8). The one-off
     side jobs, such as the fold summary, do not carry the system prompt
     of the bot. So the text does not reach them.
   - **Texts that disagree.** The habit says "bullets for several points
     or steps; a table only when comparing things".
     - The conversational reply style says "Use plain text with no
       headings, bullet lists, tables or bold unless the person asks for
       them or the content truly needs them" (`server/system-prompt.ts:76`).
       The reply style comes before the parts, and the habits come last
       (`:102-110`). So a conversational bot reads both rules.
     - The widget rule says that numbers across items go in a chart, "then
       one sentence, never a table of the same data" (`:341`).
     - No test checks the order in which the model applies the rules.
2. **Claude Code: no terminal extras in a bot turn** (commit
   `03a0dc19fc`, v0.1.200). The commit text says that Claude Code 2.1.337
   added these costs. Three changes:
   - **No session naming.** `claudeEnvironment` sets
     `CLAUDE_CODE_DISABLE_TERMINAL_TITLE=1` for each process of the
     instance (`withoutSessionNaming`,
     `server/drivers/claude-session-naming.ts:3-5`;
     `server/drivers/claude.ts:126`). It wins over a value in the
     environment of the person or the instance. A test sets `0` and reads
     `1` (`server/drivers/claude-accounts.test.ts:238-243`;
     `server/drivers/claude-turns-3.test.ts:729`). The keep-warm fork and
     the idle summary copy the environment of the turn
     (`server/drivers/claude-keepwarm.ts:154`), so they have it too. The
     commit text says that a new thread sent two naming calls, about 2,000
     tokens. Whether the usage of the turn counted those tokens is not
     verified.
   - **A one-line system prompt for one-off calls.** A background call now
     has the system prompt "You complete one text task for an app. Follow
     the request exactly and reply with only what it asks for."
     (`BACKGROUND_SYSTEM_PROMPT`,
     `server/drivers/claude-background.ts:11`, used at `:26`). Before, it
     had the agent prompt of Claude Code (the preset `claude_code`). The
     commit text gives about 2,500 tokens for that prompt. A test checks
     that the prompt is less than 200 bytes and that the tool list is
     empty (`server/drivers/claude-background.test.ts:6-11`). The tool
     list is empty only when the CLI accepts `--tools`
     (`claude-background.ts:27`).
   - **Which calls use it.** `generateText` of the Claude driver calls
     `generateReview`, which builds these options
     (`server/drivers/claude.ts:1643`, `:1654`, `:1761`). The summary of a
     fold is a one-off job (`ONE_OFF_ONLY`, `server/side-jobs.ts:111`). So
     on a Claude bot the fold summary (section 3.2, point 4) now runs with
     the one-line prompt. Thread titles and the `/btw` side question use
     the same call. The summary call on the bot's own engine is still not
     booked (`server/side-jobs.ts:337`). So the person never saw its cost,
     before or after.
   - **Bundled skills by name only.** A turn that runs isolated adds
     `skillOverrides` to its settings
     (`server/drivers/claude.ts:837`). The list has 13 skills that ship
     with Claude Code 2.1.337. Twelve are "name-only", and
     "workflow-authoring" is "off" (`CLAUDE_BUNDLED_SKILL_LISTING`,
     `server/drivers/claude-bundled-skills.ts:9-23`). The comment says that
     a "name-only" skill is listed with no description and still loads by
     name with the Skill tool (`:1-3`). The commit text gives about 1,900
     tokens for each model request. Test:
     `server/drivers/claude-turns-2.test.ts:526`.
   - **The person's own setup.** With `OMB_CLAUDE_INHERIT_USER_CONFIG=1`
     the turn is not isolated (`server/drivers/claude.ts:714`), so it sends
     no `skillOverrides`, and the full descriptions come back. A bot's own
     settings file is merged under the settings of the server, so the
     server's value wins for each skill of the list
     (`server/drivers/claude-bot-settings.ts:88-97`).
   - **The forks keep the same prefix.** The keep-warm contract keeps the
     settings of the turn (`server/drivers/claude.ts:1053-1058`). The fork
     writes them again, without the hooks of the turn
     (`keepWarmSettings`, `server/drivers/claude-keepwarm.ts:62-68`,
     `:158`). So a keep-warm ping, an idle summary and a Compact now on a
     fork send the same skill listing as the turn. The cached prefix
     still matches.
   - **What the approval model gets.** The driver also gives
     `generateReview` as `reviewPermission`
     (`server/drivers/claude.ts:1762`). No server code calls
     `reviewPermission`. The registry reads only that it exists
     (`server/harness/registry.ts:743`). So the approval model does not
     change (from a search of `server/`).
3. **Pi holds the stable half in its system prompt** (commit
   `ccc00ac386`, v0.1.201). The process reader owns the whole commit.
   For this feature:
   1. The launch writes the stable half to a private file `system.md`
      (mode 0600) and passes it with `--append-system-prompt`
      (`server/drivers/pi-launch.ts:85`, `:106-111`). The comment says that
      pi puts this text after its own fixed text and before the folder of
      the conversation (`:106-107`). So the conversations of one bot share
      the cached prefix. This is a fact of pi, not verified here.
   2. The message of a turn carries only the volatile note, a changed
      roster and the words of the person (`piTurnMessage`,
      `server/drivers/pi-prompt.ts:18-26`, called at
      `server/drivers/pi.ts:548`). A test checks that the launch gets
      `--append-system-prompt` with the stable half, that the first
      message holds the volatile note and the words, and that the next
      messages hold only the words (`server/drivers/pi-warm.test.ts:52-66`).
   3. After 24 turns with no volatile note, the turn sends the volatile
      half again (`PI_PROMPT_RE_ANCHOR_TURNS`,
      `server/drivers/pi-prompt.ts:9`, given to `splitSessionNote` at
      `:22-23`). Before, a full turn put the whole
      system prompt, stable and volatile, in the message (`pi.ts:851-868`
      at `551b3a887f`).
   4. The key of a kept process uses the stable half without the team
      roster (`keyedStable`, `server/drivers/pi-launch.ts:95`). A roster
      change goes as a note in the message (`withRosterNote`,
      `server/drivers/pi-prompt.ts:24`). Pi is now the second driver after
      Codex that does this.
   5. The receipt of the split is written only after pi accepts the
      prompt, and not when the turn saw a compaction
      (`server/drivers/pi.ts:555-557`).
   6. Inferred, no test: the standing instructions are now outside the
      history of the session. So a compaction by pi cannot fold them
      away. Also, a long conversation no longer gets a new copy of the
      stable half each 24 turns.
4. **Other commits that touch a file this feature cites, with no fact of
   this feature:**
   - `c241ac559c` (Qoder, an ACP engine). It adds `qoderAgent` to the
     `ENGINES` table keyed by the driver kind
     (`server/runtime/capabilities.ts:38`) and to `ENGINE_PROCESS_KINDS`
     (`server/engine-memory.ts:60-61`). These are two more entries in
     lists keyed by the driver kind (section 8, point 3).
   - `3ae5232968` (the subagents of a Claude bot). It sets the capability
     `subagents` by the test `driverKind === "claudeAgent"`
     (`server/runtime/capabilities.ts:66`). This is one more rule keyed by
     the driver name (section 8, point 3). The subagent messages do not
     enter the replay of a rebuilt session (item 7).
   - `c699f80144` and `55e166825a` (`server/drivers/claude.ts` and
     `server/drivers/claude-asks.ts`: subagent transcripts and `ask_user`
     with several questions). The facts of section 8, point 16 are still
     true. After Stop, the driver hides each assistant frame and adds its
     tool calls to `unshownTools` (`server/drivers/claude.ts:1169-1173`).
     A question after Stop gets the "turn ended" answer
     (`:961`; `server/drivers/claude-asks.ts:27`, `:51`). A subagent frame
     after Stop is not shown either (`server/drivers/claude.ts:1160`).
   - `b63feddff4` (`server/drivers/acp/core.ts`: Antigravity reads its own
     cut-short tool output). The meter reading and `before-accept` did not
     change.
   - `181d94661c` (`server/drivers/chat-mcp-tools.ts`: the frame bytes are
     counted for each chunk). The comment of `waitFor` cited in item 3 of
     the section of `551b3a887f` is still at `:140-142`.
   - `fc7eb31a5b` and `3e5879251c` (`server/store.ts`: stage (c2) of
     Threads in SQLite and paged lists).
   - `8f23bf6eab` and `d60a95ba58` (`server/system-prompt.ts`: a script
     for a quiet routine, and an @ tag of a connected app). They add one
     import, so the lines after `:10` moved by 1: `VOLATILE_SECTIONS` is at
     `:50-51` and `computerPrompt` at `:189-191`.
   - `4110a54ce2` (`server/drivers/grok-build/`: a session store of its
     own for each agent, and recovery of a bad checkpoint). The meter
     reading of the SDK coding engine did not change (no diff of
     `server/drivers/grok-build/acp-updates.ts` in the range).
   - `40a8fdb3ae` (`server/recall.ts`, archived facts in recall). The
     citation markers are still removed (`server/recall.ts:61`).
   - `f711f7bbf6` and `706bcccac4` (`server/engine-memory.ts`: a Cloud
     limit on turns at once), `57feef2329` and `a02dbd270e`
     (`server/harness/registry.ts`), `2a11ff3dfe` (`server/message-db.ts`),
     `372ee8c9fb`, `15d2d6af85`, `4af3a242ed`, `2f85adffac`, `cb448ef3c0`
     and `6edbee7519` (`request-auth.ts`, `user-errors.ts`,
     `host/skills-library.ts`), `72ec5f7865` and `33b48293fd`
     (`server/routes/bot-messages.ts`: a page from the browser in a
     message, skill installs).
   - The commits that change only `server/index.ts` in this list:
     `05ea0cdd45`, `7d819b013f`, `76bee28698`, `fc917b752e`, `36f5e324bc`,
     `abb4627265`, `e6447a8aed`, `6fb542700d`, `a884cb77c3` and
     `116c494a4b`. A search of the diff of `server/index.ts` for the words
     of this feature (compaction, replay, rewind, keep-warm, handed state,
     backups, room sessions) finds only the new subagent messages of
     `3ae5232968`.
   - `181d94661c` and `01a2d76d22` also split and speed up test files that
     this file cites (`server/drivers/claude.test.ts`,
     `server/delta-context.e2e.test.ts` and four more). The cited test
     lines were not checked again.
5. **P1771 is still true.** The room member turn and the preview still
   call `computerPrompt` with no option and add the browser part. The
   lines moved: the preview `server/index.ts:2892`, `:2928`, `:2939`. The
   normal turn `:8205`, `:8211`. The room member turn `:9436`, `:9983`,
   `:9987`. `SIGN_IN_PROMPT` is 2,586 bytes (measured by script). The
   budget pin is 2,552, and the test allows 2% more
   (`server/turn-prompt-budget.test.ts:75`, `:109`).
6. **Line moves of the section of `551b3a887f`.** The stable-half test is
   at `server/system-prompt.test.ts:738-754` (it was `:734-751`). The
   cites of `server/host/browser.test.ts` and `server/mcp-list-front.ts`
   did not move (no diff in the range).
7. **The frames of a sub-agent stay out of the parent's context** (commits
   `c699f80144`, v0.1.200, and `3ae5232968`, v0.1.201). A sub-agent (a
   child) is a helper agent that the Claude CLI starts for a call of the
   tool `Agent` or `Task`. The full record of the stream is in
   [`chat-streaming.md`](chat-streaming.md), "Changes up to `3597bf62b6`".
   For this feature:
   - **Before v0.1.200.** The Claude driver dropped only the
     `stream_event` frames of a child. A complete `assistant` frame of a
     child became events of the parent turn. Its text became a reply of
     the bot (`item.completed`). Each of its tool calls became a tool step
     (`item.started`). Its usage became a token reading of the parent,
     with `contextTokens` (`server/drivers/claude.ts:1221-1274` at
     `c699f80144^`). A `tool_result` of a child closed a tool step of the
     parent (`:1275-1290` at `c699f80144^`).
   - **Now.** A frame with `parent_tool_use_id` and of type `assistant`,
     `user`, `stream_event`, `system` or `result` stops before the parent
     turn (`server/drivers/claude.ts:1158-1161`). Since `3ae5232968` the
     driver sends it as `subagent.*` events. The host keeps each child in
     one message of kind `subagent` (`server/host/subagent-messages.ts:77-87`).
   - **The replay.** A message of kind `subagent` is not a context message
     (`isContextMessage`, `server/delta-context.ts:36-37`). So the report
     of a child no longer goes into a rebuilt session or a delta block as
     the words of the bot. The tool history reads only messages of kind
     `activity` (`replayToolCalls`, `server/context-rebuild.ts:105-108`).
     So the tool calls of a child are not lines of the tool history (point
     6 of section 3.9). The parent's own `Agent` call stays one tool step,
     and the result of the child closes it
     (`server/drivers/claude-subagents.ts:159-162`).
   - **The fold.** The usage of a child goes only to its row
     (`server/drivers/claude-subagents.ts:18-22`,
     `server/host/subagent-messages.ts:16-23`). It is not a token reading
     of the parent now. Before, the reading of a model call of a child
     could replace the reading of the parent, which the fold and the
     backstop read (section 3.1). This is inferred from the code at
     `c699f80144^`. No test was read for it.
   - **Section 5 of `changelog.md`.** "The same work done or delivered two
     times, or lost". The release note of v0.1.200 says "keep subagent
     transcripts out of parent chats" (#9112). One gap stays: a rebuilt
     session or a backup engine (section 3.10) does not know which tools a
     child ran, also with the tool history on. Inferred, no test.

The problems in the code of this range:

- A turn or a wait that does not end: not found.
- The same work done two times or lost: not found. A reply that the
  habit keeps short can leave out a detail. Whether a hand-off reply to
  another bot also gets shorter is not verified.
- Engine CLIs that change: item 2 names Claude Code 2.1.337 three times.
  The list of bundled skills is fixed in the code. How a later CLI lists a
  skill that is not in the list is not verified.
- The size of the tool list of one turn: item 2. The Skill tool lists 12
  skills by name only, and a one-off call has no tools.
- Usage and cost numbers: items 1, 2 and 3. The fold summary on Claude
  costs less, but it is still not booked (P251).
- The person's own engine config reaches the bots: item 2. The server
  sets the naming switch over the value of the person. The inherit mode
  keeps the full skill list on purpose.
- One slow part blocks the others: not found.
- The approval model changed: not found (item 2).

Not verified in this range:

- A pi session that started before `ccc00ac386` still holds old copies of
  the full system prompt in the messages of its history. It now also gets
  the stable half as its system prompt. So such a session can read two
  versions of the standing instructions (inferred, no test).
- How a later Claude CLI lists a bundled skill that is not in
  `CLAUDE_BUNDLED_SKILL_LISTING`.
- The commit claim that the one-line system prompt keeps the identity
  block of Claude Code in front.

## 2. Files read completely

### 2.1 The files, by group

Each reader read each file of its group from the first line to the last.
"Added" means that the reader found the file and added it to its group. The
"callers" group read only ranges of very large files. Its ranges are in
`.research/callers.md`.

| Group | File | Lines |
|---|---|---|
| Compaction | `docs/verification/context-compaction.md` | 459 |
| | `server/host/conversation-compaction.ts`, its test | 146, 230 |
| | `server/compaction-summary.ts`, its test | 82, 205 |
| | `server/drivers/codex-compact.ts`, its test | 154, 407 |
| | `server/context-compaction.e2e.test.ts` | 520 |
| | `server/drivers/chat-size-limit.ts`, its test (added) | 148, 435 |
| | `server/context-budget.ts`, its test | 34, 48 |
| | `server/model-context-window.ts` (added) | 17 |
| Idle summaries | `server/warm-summary.ts`, its test (added), its e2e test | 256, 268, 171 |
| | `server/host/warm-summary-host.ts`, its test | 249, 504 |
| | `server/drivers/claude-warm-summary.ts`, its test | 149, 194 |
| | `server/drivers/claude-keepwarm.ts`, its test (added) | 240, 138 |
| | `server/drivers/claude-keepwarm-box.test.ts` | 254 |
| | `server/drivers/claude-cost-history.ts` (added) | 92 |
| | `server/cache-keepwarm.ts`, its test, `cache-keepwarm-target.test.ts` (added) | 236, 239, 101 |
| | `server/usage-attribution.ts`, its test, its e2e test | 46, 42, 308 |
| Helper model | `server/side-jobs.ts`, its test | 315, 675 |
| | `server/helper-model.e2e.test.ts` | 304 |
| | `server/helper-followup.ts` | 60 |
| | `server/hosted-models.ts`, its test (added), `hosted-models-api.test.ts` (added) | 136, 102, 376 |
| Breakdown and UI | `shared/context-breakdown.ts` | 16 |
| | `server/context-breakdown.e2e.test.ts` | 93 |
| | `server/drivers/claude-context-usage.ts`, its test | 87, 111 |
| | `server/drivers/acp/session-reports.ts`, its test | 132, 225 |
| | `server/acp-context-reports.e2e.test.ts` | 142 |
| | `server/drivers/openai-context-window.test.ts` | 96 |
| | `src/lib/context-warning.ts`, its test | 36, 57 |
| | `src/lib/context-usage.ts` | 71 |
| | `src/components/ContextWarning.tsx` | 104 |
| | `src/components/ComposerContextMenu.tsx`, its test | 230, 346 |
| | `src/components/DigestChip.tsx` (added), its test (added) | 84, 97 |
| | `src/components/CompactionChip.dom.test.ts` | 56 |
| | `src/components/ChatMoreMenu.tsx` | 289 |
| | `apps/docs/content/docs/features/chat-and-teams.mdx` | 137 |
| | `apps/docs/content/docs/providers/model-providers.mdx`: lines 280-334 read, lines 1-279 searched only | 334 |
| Rooms | `server/room-context.ts`, its test, its e2e test | 151, 95, 93 |
| | `server/room-context-settings.ts`, its test | 19, 42 |
| | `server/host/room-sessions.ts` | 404 |
| | `server/host/room-sessions.test.ts`, in four ranges that cover all lines | 1,905 |
| | `server/room-sessions.e2e.test.ts` | 427 |
| | `server/host/room-transcript.ts`, its test | 78, 140 |
| | `src/components/RoomHeader.tsx` | 287 |
| Rebuilt session | `server/context-rebuild.ts`, its test | 238, 585 |
| | `server/delta-context.ts`, its test | 347, 532 |
| | `server/delta-context.e2e.test.ts`, in ranges that cover all lines (two readers) | 1,389 |
| | `server/turn-context.ts`, its test | 81, 228 |
| | `server/replay-settings.ts`, its test | 18, 53 |
| | `server/resume-plan.ts` (added) | 37 |
| | `server/host/resume-check.ts` (added), its test (added) | 54, 130 |
| | `server/resume-recovery.ts` (added), its test | 46, 76 |
| | `server/fresh-start.ts` | 42 |
| | `server/runtime/capabilities.ts` (added) | 66 |
| | `server/replay-tool-history.e2e.test.ts` | 114 |
| | `server/native-replay.e2e.test.ts` | 71 |
| Engine switch | `server/quota-switch.ts`, its test, its e2e test | 391, 1,026, 180 |
| | `server/host/quota-switch.ts` (added) | 54 |
| | `server/agents-bridge-switch.ts`, its test | 382, 884 |
| | `server/respond-replay.e2e.test.ts` | 129 |
| | `server/chat-replay-kinds.test.ts` (two readers) | 52 |
| | `docs/superpowers/plans/2026-08-31-00-control-plane-roadmap.md` | 117 |
| | `server/branching.test.ts`: lines 1-113 and 225-279 only | 279 |
| Backup engine | `server/host/limit-takeover.ts` | 357 |
| | `server/limit-failover.ts` | 159 |
| | `server/host/peer-limit-resend.ts` | 207 |
| Callers (ranges) | `server/index.ts`, `server/drivers/claude.ts`, `codex.ts`, `pi.ts`, `acp/core.ts`, `server/store.ts`, `server/contracts.ts`, `src/components/ChatView.tsx` | 15,258, 2,016, 1,583, 990, 1,541, 2,256, 698, 1,201 |
| | `server/drivers/prompt-split.ts` (whole file) | 188 |

### 2.2 Drift in the reference project's own documents

`docs/superpowers/plans/2026-08-31-00-control-plane-roadmap.md` cites lines
that are now wrong. This is the reference project's own drift, not ours:

- `server/contracts.ts:205` (capabilities): now at `server/contracts.ts:262`.
- `server/store.ts:205` (`costUsd`): cost is now in `addTaskUsage`,
  `server/store.ts:1805-1828`.
- `server/delegations.ts:29`: the file is gone. `MAX_COMMS_DEPTH` is at
  `server/index.ts:1785`.
- `scripts/test-floor.mjs`: the file is not in the tree.

`docs/verification/context-compaction.md:443-444` says that the cost of the
summary helper "is not separately reported". This is true for one path and
false for the other. A helper call is booked (`server/side-jobs.ts:310`). A
summary that the bot's own engine writes is not booked on purpose
(`server/side-jobs.ts:291-292`).

### 2.3 Lines now wrong in the done research files

A script compared each cited `path:line` with the file at the commit that
the research file read and at `96ff84455`. It checked that the moved line has
the same text. "Edited" means that the line itself changed. A line that
moved and kept its text has its new number.

<details>
<summary>The list: harness-upgrades.md 109, chat-turns.md 88, threads.md 7, memory.md 3</summary>

**harness-upgrades.md**, read at `ad27f0716`: 109 lines.
| Line of the file | Cited | At `96ff84455` |
|---|---|---|
| 87 | `server/index.ts:8338` | now `:8325` |
| 96 | `server/routes/bot-messages.ts:546` | now `:547` |
| 123 | `server/index.ts:8372` | now `:8359` |
| 272 | `server/index.ts:8058` | now `:8045` |
| 277 | `server/drivers/codex.test.ts:4294` | now `:4381` |
| 295 | `server/routes/bot-messages.ts:546` | now `:547` |
| 296 | `server/routes/bot-messages.ts:582` | now `:583` |
| 297 | `server/index.ts:7569` | now `:7556` |
| 298 | `server/index.ts:8372` | now `:8359` |
| 301 | `server/contracts.ts:532` | now `:548` |
| 307 | `src/state/store.tsx:2394` | now `:2371` |
| 310 | `src/locales/en.json:2712` | now `:2745` |
| 310 | `src/locales/en.json:9725` | now `:9737` |
| 310 | `src/locales/en.json:9728` | now `:9740` |
| 311 | `server/routine-recovery.ts:187` | now `:190` |
| 311 | `server/index.ts:8750` | now `:8737` |
| 326 | `server/index.ts:7574` | now `:7561` |
| 326 | `server/index.ts:7569` | now `:7556` |
| 327 | `server/index.ts:7504` | now `:7491` |
| 327 | `server/index.ts:7499` | now `:7486` |
| 331 | `server/index.ts:7751` | now `:7738` |
| 331 | `server/index.ts:7746` | now `:7733` |
| 334 | `server/index.ts:6618` | now `:6605` |
| 334 | `server/index.ts:6613` | now `:6600` |
| 352 | `server/contracts.ts:144` | now `:148` |
| 352 | `src/components/Composer.tsx:289` | now `:291` |
| 356 | `server/index.ts:4917` | now `:4915` |
| 359 | `server/index.ts:4918` | now `:4916` |
| 360 | `server/index.ts:6407` | now `:6405` |
| 360 | `server/index.ts:6427` | now `:6425` |
| 361 | `server/contracts.ts:313` | now `:320` |
| 362 | `server/index.ts:7623` | now `:7610` |
| 362 | `server/index.ts:4965` | now `:4963` |
| 367 | `server/contracts.ts:329` | now `:336` |
| 367 | `server/contracts.ts:382` | now `:393` |
| 369 | `server/routes/bot-messages.ts:527` | now `:528` |
| 374 | `src/state/store.tsx:2399` | now `:2376` |
| 376 | `server/routes/bot-messages.ts:527` | now `:528` |
| 396 | `src/locales/en.json:9725` | now `:9737` |
| 406 | `server/index.ts:7419` | now `:7406` |
| 444 | `src/state/store.tsx:2397` | now `:2374` |
| 453 | `src/state/store.tsx:1562` | now `:1564` |
| 453 | `src/state/store.tsx:2416` | now `:2393` |
| 455 | `server/routes/bot-messages.ts:585` | now `:586` |
| 456 | `src/locales/en.json:9728` | now `:9740` |
| 490 | `server/routes/bot-messages.ts:556` | now `:557` |
| 490 | `server/routes/bot-messages.ts:589` | now `:590` |
| 490 | `server/routes/bot-messages.ts:499` | now `:500` |
| 503 | `server/routes/bot-messages.ts:499` | now `:500` |
| 504 | `src/locales/en.json:9729` | now `:9741` |
| 517 | `server/index.ts:5407` | now `:5405` |
| 517 | `server/index.ts:6986` | now `:6973` |
| 517 | `server/index.ts:7707` | now `:7694` |
| 517 | `server/index.ts:12304` | now `:12291` |
| 517 | `server/index.ts:15108` | now `:15095` |
| 525 | `server/index.ts:7706` | now `:7693` |
| 565 | `server/index.ts:7757` | now `:7744` |
| 589 | `server/index.ts:8394` | now `:8381` |
| 630 | `server/contracts.ts:532` | now `:548` |
| 663 | `src/state/store.tsx:337` | now `:338` |
| 663 | `src/state/store.tsx:342` | now `:343` |
| 670 | `src/state/store.tsx:1196` | now `:1198` |
| 672 | `src/state/store.tsx:3079` | now `:3062` |
| 710 | `server/index.ts:6366` | now `:6364` |
| 738 | `server/routine-recovery.ts:64` | now `:67` |
| 738 | `server/routine-recovery.ts:161` | now `:164` |
| 742 | `server/drivers/acp/core.ts:1380` | now `:1362` |
| 747 | `server/routine-recovery.ts:182` | now `:185` |
| 749 | `server/index.ts:8750` | now `:8737` |
| 777 | `server/index.ts:7667` | now `:7654` |
| 821 | `server/index.ts:15090` | now `:15077` |
| 872 | `server/index.ts:6371` | now `:6369` |
| 872 | `server/index.ts:7726` | now `:7713` |
| 872 | `server/index.ts:8372` | now `:8359` |
| 875 | `server/index.ts:8373` | now `:8360` |
| 888 | `server/index.ts:7572` | now `:7559` |
| 889 | `server/routes/bot-messages.ts:595` | now `:596` |
| 891 | `server/index.ts:8473` | now `:8460` |
| 892 | `server/index.ts:8661` | now `:8648` |
| 893 | `server/index.ts:12053` | line edited since `ad27f0716` |
| 898 | `server/index.ts:8372` | now `:8359` |
| 920 | `server/index.ts:4917` | now `:4915` |
| 921 | `src/state/store.tsx:864` | now `:866` |
| 930 | `server/index.ts:6613` | now `:6600` |
| 947 | `src/state/store.tsx:300` | now `:301` |
| 961 | `src/locales/en.json:2712` | now `:2745` |
| 977 | `src/components/Composer.tsx:880` | now `:883` |
| 984 | `src/state/store.tsx:2200` | now `:2202` |
| 984 | `src/state/store.tsx:2206` | now `:2208` |
| 1045 | `server/index.ts:6613` | now `:6600` |
| 1098 | `server/drivers/claude.test.ts:3982` | now `:4073` |
| 1145 | `src/state/store.tsx:2394` | now `:2371` |
| 1155 | `server/index.ts:7570` | now `:7557` |
| 1156 | `server/routes/bot-messages.ts:593` | now `:594` |
| 1190 | `server/index.ts:6617` | now `:6604` |
| 1207 | `src/state/store.tsx:2398` | now `:2375` |
| 1207 | `src/state/store.tsx:2420` | now `:2397` |
| 1210 | `server/routes/bot-messages.ts:595` | now `:596` |
| 1215 | `server/contracts.ts:532` | now `:548` |
| 1220 | `server/routine-recovery.ts:187` | now `:190` |
| 1235 | `server/routes/bot-messages.ts:546` | now `:547` |
| 1237 | `server/index.ts:7724` | now `:7711` |
| 1237 | `server/index.ts:8372` | now `:8359` |
| 1243 | `server/index.ts:8394` | now `:8381` |
| 1250 | `server/routes/bot-messages.ts:555` | now `:556` |
| 1250 | `server/index.ts:8482` | now `:8469` |
| 1263 | `server/index.ts:8372` | now `:8359` |
| 1271 | `server/index.ts:8058` | now `:8045` |
| 1285 | `server/drivers/codex.test.ts:4294` | now `:4381` |

**threads.md**, read at `eee23ebbe`: 7 lines.
| Line of the file | Cited | At `96ff84455` |
|---|---|---|
| 307 | `server/config.ts:229` | line edited since `eee23ebbe` |
| 307 | `server/index.ts:11629` | line edited since `eee23ebbe` |
| 715 | `server/engine-memory.ts:525` | now `:527` |
| 1074 | `src/components/Sidebar.tsx:710` | line edited since `eee23ebbe` |
| 1140 | `src/components/SidebarBotActivity.tsx:20` | now `:21` |
| 1271 | `src/components/SidebarBotActivity.tsx:20` | now `:21` |
| 1284 | `server/engine-memory.ts:525` | now `:527` |

**memory.md**, read at `eee23ebbe`: 3 lines.
| Line of the file | Cited | At `96ff84455` |
|---|---|---|
| 816 | `server/request-auth.ts:458` | now `:461` |
| 816 | `server/request-auth.ts:525` | now `:533` |
| 1243 | `server/index.ts:11910` | line edited since `eee23ebbe` |

**chat-turns.md**, read at `3aec210`: 88 lines.
| Line of the file | Cited | At `96ff84455` |
|---|---|---|
| 59 | `server/store.ts:122` | now `:124` |
| 62 | `server/index.ts:7658` | now `:7640` |
| 65 | `server/index.ts:7623` | now `:7605` |
| 322 | `server/index.ts:7123` | now `:7105` |
| 325 | `server/index.ts:7111` | now `:7093` |
| 331 | `server/index.ts:7138` | now `:7120` |
| 332 | `server/index.ts:7161` | now `:7143` |
| 334 | `server/index.ts:7170` | now `:7152` |
| 336 | `server/index.ts:7176` | now `:7158` |
| 338 | `server/index.ts:7180` | now `:7162` |
| 341 | `server/index.ts:7075` | now `:7057` |
| 348 | `server/index.ts:7469` | now `:7451` |
| 349 | `server/routes/tasks.ts:249` | now `:248` |
| 354 | `server/index.ts:7424` | now `:7406` |
| 359 | `server/index.ts:7466` | now `:7448` |
| 368 | `server/index.ts:7504` | now `:7486` |
| 379 | `server/index.ts:7580` | now `:7562` |
| 391 | `server/store.ts:1619` | now `:1611` |
| 394 | `server/index.ts:7673` | now `:7655` |
| 404 | `server/index.ts:7681` | now `:7663` |
| 423 | `server/index.ts:8326` | line edited since `3aec210` |
| 429 | `server/host/skills-library.ts:361` | now `:373` |
| 431 | `server/engine-prestart.ts:97` | now `:171` |
| 434 | `server/index.ts:8356` | now `:8338` |
| 474 | `server/index.ts:8397` | now `:8379` |
| 496 | `server/index.ts:5018` | now `:5011` |
| 496 | `server/index.ts:6643` | now `:6625` |
| 519 | `server/index.ts:6627` | now `:6609` |
| 521 | `server/index.ts:4940` | now `:4933` |
| 523 | `server/index.ts:11750` | now `:11732` |
| 526 | `server/index.ts:4922` | now `:4915` |
| 543 | `server/store.ts:314` | now `:316` |
| 543 | `server/store.ts:524` | now `:526` |
| 585 | `server/index.ts:8051` | now `:8033` |
| 587 | `server/index.ts:8227` | now `:8209` |
| 598 | `server/index.ts:7532` | now `:7514` |
| 608 | `server/routes/tasks.ts:186` | now `:185` |
| 611 | `server/task-record.ts:29` | now `:39` |
| 621 | `server/main-thread.ts:22` | line edited since `3aec210` |
| 626 | `server/message-db.ts:652` | now `:653` |
| 631 | `server/index.ts:10806` | now `:10788` |
| 634 | `server/index.ts:4176` | now `:4171` |
| 636 | `server/index.ts:9562` | now `:9544` |
| 640 | `server/index.ts:10004` | now `:9986` |
| 645 | `server/index.ts:9427` | now `:9409` |
| 658 | `server/store.ts:80` | now `:82` |
| 693 | `server/index.ts:7637` | now `:7619` |
| 711 | `server/routes/bot-messages.ts:799` | now `:802` |
| 739 | `src/components/ChatView.tsx:1024` | now `:1015` |
| 783 | `server/room-turn-timeout.test.ts:42` | now `:98` |
| 783 | `server/room-turn-timeout.test.ts:112` | now `:298` |
| 795 | `server/room-turn-timeout.test.ts:28` | now `:84` |
| 818 | `server/index.ts:7424` | now `:7406` |
| 819 | `server/index.ts:7681` | now `:7663` |
| 820 | `server/index.ts:8397` | now `:8379` |
| 821 | `server/index.ts:6643` | now `:6625` |
| 822 | `server/store.ts:122` | now `:124` |
| 822 | `server/store.ts:1619` | now `:1611` |
| 828 | `server/index.ts:9424` | now `:9406` |
| 836 | `server/index.ts:4956` | now `:4949` |
| 857 | `server/store.ts:122` | now `:124` |
| 864 | `server/index.ts:7683` | now `:7665` |
| 864 | `server/index.ts:7813` | now `:7795` |
| 864 | `server/index.ts:8183` | now `:8165` |
| 864 | `server/index.ts:8239` | now `:8221` |
| 864 | `server/index.ts:8313` | now `:8295` |
| 873 | `server/index.ts:4924` | now `:4917` |
| 880 | `server/routine-recovery.ts:73` | now `:76` |
| 883 | `server/index.ts:15058` | now `:15040` |
| 890 | `server/index.ts:7583` | now `:7565` |
| 890 | `server/index.ts:7658` | now `:7640` |
| 890 | `server/index.ts:7672` | now `:7654` |
| 895 | `server/index.ts:9562` | now `:9544` |
| 904 | `server/index.ts:7469` | now `:7451` |
| 913 | `server/index.ts:10403` | now `:10385` |
| 914 | `server/index.ts:13914` | now `:13896` |
| 922 | `server/index.ts:4176` | now `:4171` |
| 922 | `server/index.ts:4922` | now `:4915` |
| 922 | `server/index.ts:6627` | now `:6609` |
| 926 | `server/index.ts:7466` | now `:7448` |
| 927 | `server/store.ts:122` | now `:124` |
| 927 | `server/store.ts:314` | now `:316` |
| 927 | `server/store.ts:1619` | now `:1611` |
| 952 | `server/user-errors.ts:249` | now `:253` |
| 958 | `server/index.ts:8405` | now `:8387` |
| 958 | `server/index.ts:8497` | now `:8479` |
| 961 | `server/index.ts:10144` | now `:10126` |
| 964 | `server/index.ts:10287` | now `:10269` |

</details>

The script finds a citation in the forms `path:N` and `` `:N` `` after a path
on the same line. It does not find a range end or a citation on the next
line. The readers found the same moves for the lines they checked.
Section 2.5 of `threads.md` reads `5478065c4`. Its citation
`src/components/thread-tab-motion.ts:80` is still correct at that commit and
at `96ff84455`.

### 2.4 Other wrong lines that the readers found

- `memory.md:1178` and `:1609` cite `server/side-jobs.ts:95-102` for the
  `codex exec --ignore-user-config --ephemeral` arguments and for the
  driver-name check. Those lines only define `ONE_OFF_ONLY` and `ownCall`.
  The driver-name check is at `server/side-jobs.ts:144`.
- `newer-config-unavailable.md:151` cites `side-jobs.ts:15-20` for
  `.catch(undefined)`. It is at `server/side-jobs.ts:22`.
- `chat-streaming.md:412-420` lists three steps of the smaller resend. The
  code has four. The fourth step replaces this turn's older tool outputs with
  a marker (`server/drivers/chat-size-limit.ts:128-129`).
- `harness-upgrades.md:1251` says that a summary fork booked the whole
  running total through `claude-cost-history.ts:42-46`. That path goes
  through a base of 0 at `server/drivers/claude-cost-history.ts:91`.
- `threads.md:184` and `:330` name `src/components/SidebarPinnedThreadsPanel.tsx`.
  The file is deleted at `96ff84455`.

### 2.5 Files read for the update to v0.1.187

One agent read each commit diff of the section "Changes up to `238f2c67e`
(v0.1.187)" completely, outside `enterprise/`. Its report is
`.research/context.md` in the worktree. Git does not track it. Files at
`238f2c67e`:

| File | Lines | How |
|---|---|---|
| `docs/verification/context-compaction.md` | 466 | complete |
| `server/host/sign-in-resume.ts` | 297 | complete |
| `server/turn-context.ts` | 91 | complete |
| `server/mcp-text-only.ts` | 60 | complete |
| `server/resume-recovery.ts` | 50 | complete |
| `src/lib/context-warning.ts` | 40 | complete |
| `src/lib/start-fresh.ts` | 25 | complete |
| `server/host/limit-takeover.ts` | 366 | ranges 20-35, 85-100, 125-240, 275-366 |
| `server/quota-switch.ts` | 399 | range 80-280 |
| `server/host/room-transcript.ts` | 79 | range 40-79 |
| `src/components/use-composer-thread-command.tsx` | 105 | range 1-80 |
| `server/drivers/claude.ts`, `acp/core.ts`, `codex.ts`, `server/index.ts`, `server/routes/bot-messages.ts` | 1954, 1538, 1577, 15210, 902 | ranges of the changed code, and searches |

### 2.6 Files read for the update to v0.1.190

One reader read the whole diff of each commit that this section owns, and
the diff of the cited files for the other commits. The writer checked each
fact of the section "Changes up to `54a74441f` (v0.1.190)" at `54a74441f`.
Files read completely at `54a74441f`: `server/resume-recovery.ts` (61
lines), `server/host/resume-check.ts` (69) and `server/context-budget.ts`
(40). Read in ranges: `server/context-rebuild.ts`,
`server/drivers/chat-size-limit.ts`, `server/compaction-summary.ts`,
`server/host/conversation-compaction.ts`, `server/runtime/capabilities.ts`,
`server/side-jobs.ts`, `server/host/limit-takeover.ts`,
`server/host/peer-limit-resend.ts`, `server/drivers/codex.ts`,
`server/drivers/codex-errors.ts`, `server/drivers/openai-chat.ts`,
`server/system-prompt.ts`, `server/store.ts`, `server/index.ts` and the
composer files.

### 2.7 Files read for the update to v0.1.195

One agent read the diff `eb9059671..26a102f16` of each cited backend file
that changed. Its report is `.research/g4-context.md` in the worktree. Git
does not track it.

| File | Changed lines | How |
|---|---|---|
| `server/drivers/claude.ts` | 1,062 | the whole diff, and the file at `26a102f16` by search |
| `server/drivers/claude-keepwarm.ts`, `claude-context-usage.ts`, `claude-cli-version.ts`, `claude-background.ts` | 172, 61, 22, 50 | the whole diff |
| `server/drivers/claude-sdk.ts` (new), `claude-asks.ts` | 250, 161 | in part, by search |
| `server/drivers/codex.ts`, `codex-instructions.ts`, `codex-compact.ts` | 67, 166, 2 | the whole diff |
| `server/drivers/acp/core.ts`, `acp/quiet-status.ts`, `acp/session-reports.ts` | 48, 34, 3 | the whole diff |
| `server/drivers/grok-build/` (new, no tests) | 1,044 | in part: `driver.ts`, `acp-updates.ts`, `agent-host.ts`, `bridge.ts` by search |
| `server/drivers/openai-chat.ts`, `chat-context-room.ts` (new), `local-server-queue.ts` (new), `chat-size-limit.ts`, `prompt-split.ts`, `antigravity.ts` | 54, 119, 41, 11, 14, 19 | the whole diff |
| `server/cache-keepwarm.ts`, `warm-summary.ts`, `host/warm-summary-host.ts` | 9, 4, 2 | the whole diff |
| `server/engine-memory.ts`, `limit-resets.ts`, `shared/limit-backup.ts`, `runtime/capabilities.ts` | 8, 4, 2, 3 | the whole diff |
| `server/side-jobs.ts`, `main-thread.ts`, `message-db.ts`, `recent-work.ts`, `shared/side-question.ts`, `server/side-conversations.ts` | 6, 18, 4, 18, 78, 72 | the whole diff |
| `server/contracts.ts`, `store.ts`, `routes/channels.ts`, `routine-recovery.ts`, `system-prompt.ts` | 23, 32, 23, 4, 12 | the whole diff |
| `server/config.ts`, `request-auth.ts`, `user-errors.ts`, `routes/tasks.ts`, `host/skills-library.ts` | 48, 36, 17, 23, 106 | the commit list, and a search for context words |
| `server/index.ts` | about 350 | the hunks of `91420a8c69`, and a search of the diff for context words. The other cited lines by the remap helper |

### Batch 25

Read at `551b3a887f` for "Changes up to `551b3a887f` (v0.1.199 and
after)".

| File | Lines | How |
|---|---|---|
| `server/system-prompt.ts` | 362 | the diffs, lines 45-56, 136-140, 186-191 |
| `server/system-prompt.test.ts` | 751 | the diffs, lines 734-751 |
| `server/host/browser.test.ts` | | the diff, lines 189-201 |
| `server/mcp-list-front.ts` | 365 | whole |
| `server/drivers/chat-mcp-tools.ts` | 977 | the diff, lines 90-147 |
| `server/index.ts` | 14,915 | partial: lines 2881, 2905-2928, 8216, 8222, 9440, 9970-9998, 11425-11427 |

### Batch 26

Read at `3597bf62b6` for "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)". The diffs of `691ffdfe95`, `2cdae81346` and `03a0dc19fc` were
read completely. Of `ccc00ac386`, only the prompt part was read.

| File | Lines | How |
|---|---|---|
| `server/reply-habits.ts` | 23 | whole |
| `server/drivers/claude-background.ts`, its test | 42, 12 | whole |
| `server/drivers/claude-bundled-skills.ts` | 23 | whole |
| `server/drivers/claude-session-naming.ts` | 5 | whole |
| `server/drivers/pi-prompt.ts` | 26 | whole |
| `server/drivers/pi-launch.ts` | 134 | whole |
| `server/drivers/prompt-split.ts` | 200 | whole |
| `server/system-prompt.ts` | 379 | the diff, lines 40-130, 139-140, 189-191, 322, 341 |
| `server/system-prompt.test.ts` | 776 | lines 600-665, 736-756 |
| `server/turn-prompt-budget.test.ts` | | lines 1-110 |
| `server/drivers/claude.ts` | 1,793 | partial: 95-140, 405-435, 714, 800-900, 1053-1058, 1620-1680, 1755-1765 |
| `server/drivers/claude-keepwarm.ts` | | partial: 28-75, 140-180 |
| `server/drivers/claude-bot-settings.ts` | | partial: 88-97 |
| `server/drivers/pi.ts` | 750 | partial: 520-600, and the old lines 845-875 at `551b3a887f` |
| `server/side-jobs.ts` | | partial: 46, 110-120, 290-357 |
| `server/index.ts` | 14,888 | partial: lines 2892, 2928, 2939, 8205, 8211, 9436, 9983, 9987 |

## 3. How it works

### 3.1 Who compacts, and when

1. Each engine instance says if it compacts its own session (the flag
   `nativeCompaction`, `server/contracts.ts:304-306`). The host also asks
   `engineCompactionOn`. For Claude Code it is false when
   `DISABLE_AUTO_COMPACT` or `DISABLE_COMPACT` is in the environment
   (`server/host/conversation-compaction.ts:13-16`, `server/index.ts:6963`).
2. When the engine compacts and the person set no `context.compactAt`, the
   server folds only as a backstop. The point is
   `floor(max(limit - 10,000, 0.95 × limit))`. `limit` is the window, or the
   engine's own compaction point when it is lower
   (`server/host/conversation-compaction.ts:20-23`, `:32-33`).
3. For Claude Code the engine's point comes from the CLI flag
   `--autocompact`. The value is clamped to 100,000-1,000,000 tokens. The
   default is 200,000, or 1,000,000 for the 1M model, also when a gateway
   names that model after a "/" or a "." (changed in v0.1.186). The variable
   `OMB_CLAUDE_AUTOCOMPACT` set to `off` or `auto` gives no number
   (`server/drivers/claude.ts:182-194` at `238f2c67e`). The flag is sent
   only if `--help` lists it. A CLI that refuses it is remembered
   (`server/drivers/claude.ts:652-675` at `238f2c67e`).
4. When the engine does not compact, the server folds at a budget. The
   default budget is 0.8 of the window. A `compactAt` below 1 is a share of
   the window, and a value of 1 or more is a token count. The budget is never
   above 0.9 of the window or 0.9 of the engine's point
   (`server/context-budget.ts:21-24`; `:27-31` at `54a74441f`).
5. After a fold, the next fold waits until the context grows 25% over the
   size after the fold (`contextFloor`). It still never passes the 0.9 cap
   (`server/context-budget.ts:27-34`; `:33-40` at `54a74441f`). After
   v0.1.198, a harness fold whose context comes back to 0.9 of its
   `tokensBefore` stops the next automatic folds (see "Changes up to
   `741b0e8684` (after v0.1.198)", item 1).
6. Only a measured token count starts a fold for an engine that compacts. A
   byte estimate does not (test `server/host/conversation-compaction.test.ts:34-37`).
   For other engines the size is the token count, or bytes ÷ 4 when no count
   exists (`server/context-budget.ts:29`; `:35` at `54a74441f`).
7. The measured context is not used after an engine switch, a model switch
   or a rewind. `lastContextModel` is set only after a turn that reported a
   positive count (`server/host/conversation-compaction.ts:95`,
   `server/index.ts:6708-6711`). At `54a74441f` one helper,
   `lastContextReading`, holds this rule (`server/context-budget.ts:21-24`
   at `54a74441f`). The fold calls it at the same line, and the replay of
   a chat engine calls it too (changed in v0.1.190).
8. A meter reading (ACP) never starts a fold (`compactionReading`,
   `server/context-budget.ts:16-18`, used at
   `server/host/conversation-compaction.ts:95` and `server/index.ts:6775`).
   At `54a74441f` `compactionReading` is at `server/context-budget.ts:17-19`,
   and `lastContextReading` calls it (`:23`) (changed in v0.1.190).

### 3.2 The server's fold before a turn

1. The turn setup calls `warmSummaries.beforeTurn`, then
   `compactConversation` (`server/index.ts:7677-7680`).
2. A fold runs only when the previous fold record is applied
   (`server/host/conversation-compaction.ts:86`). A second click at the same
   point does nothing (`:87-88`). After v0.1.198 an automatic fold
   also stops when the last harness fold did not shrink the context (the
   thrash guard, `server/host/conversation-compaction.ts:118`; see
   "Changes up to `741b0e8684` (after v0.1.198)", item 1).
3. The fold keeps the last 2 exchanges. The incoming request is not in the
   folded part (`server/compaction-summary.ts:6-12`, `server/index.ts:7680`).
4. The summary text comes from `side-jobs` (section 3.5). The call has 20
   seconds (`server/compaction-summary.ts:66` at `54a74441f`). The call
   carries the thread id of the conversation
   (`server/host/conversation-compaction.ts:129`,
   `server/compaction-summary.ts:75` at `54a74441f`). So an
   OpenAI-compatible server with a required `{threadId}` header now gets a
   model summary, not only the excerpt (changed in v0.1.190). On a Claude
   bot, the call has a one-line system prompt and no tools since v0.1.200
   (item 2 of "Changes up to `3597bf62b6`").
5. A timeout or a helper error gives an excerpt summary with no model text.
   A Stop throws and writes nothing (`server/compaction-summary.ts:78-80` at
   `54a74441f`).
6. The summary is at most 6,000 bytes: up to 2,600 bytes of model text and a
   3,200-byte excerpt (`server/compaction-summary.ts:82` at `54a74441f`,
   `server/context-rebuild.ts:158`).
7. The record is a `compaction` message. Its append key is
   `<thread>:<last id>:<firstKeptId>`, so a second append of the same fold is
   refused (`server/host/conversation-compaction.ts:140`).
8. The "summarizing" status clears on each exit path. A Stop writes no late
   record (`server/host/conversation-compaction.ts:141-144`, e2e
   `server/context-compaction.e2e.test.ts:186-209`).
9. After a successful send, the server stores `appliedCompactionId`
   (`server/index.ts:8360`). A restart therefore keeps the fold, and the fold
   applies one time (e2e `server/context-compaction.e2e.test.ts:123-166`).

### 3.3 Compact now

1. The person clicks Compact now, or types `/compact` alone in the message
   box (changed in v0.1.187). The route is `POST /api/bots/:id/compact`
   (`server/routes/bot-messages.ts:514` at `238f2c67e`). It runs only the
   setup steps and sends no turn (`server/index.ts:7682-7692`).
2. The server asks the engine first, through `engineCompact`
   (`server/host/conversation-compaction.ts:121-126`). It first asks the
   resume plan if the next turn will resume this session
   (`server/host/resume-check.ts:40-51`; `:55-66` at `54a74441f`). At
   `54a74441f` this check passes no engine to `replayInputs`, so it keeps
   the bounds of 24,000 bytes and 40 messages (`:61`). The turn uses the
   bounds of a chat engine (section 3.9, point 3). Chat engines do not
   resume, so the answer is probably the same (not tested) (changed in
   v0.1.190).
3. **Claude Code:** the driver runs `/compact` on a fork of the session. The
   thread moves to the `fork-` session (e2e
   `server/context-compaction.e2e.test.ts:91-121`). At `26a102f16` the fork
   is a one-shot query of the Claude Agent SDK with `resume` and
   `forkSession: true` (`server/drivers/claude-keepwarm.ts:49-59`) (changed
   in v0.1.195).
4. **Codex:** the driver sends `thread/compact/start` in place, on the
   process that the last turn left running
   (`server/drivers/codex-compact.ts:47-153`).
   - It never starts a process.
   - It refuses when the login, `config.toml`, the CLI, the config digest,
     the provider or the instance changed since the last turn (`:104-117`).
   - It refuses when the person set `context.compactAt`.
   - The time limit is 120 seconds (`:5`). Stop sends `turn/interrupt` with
     a grace of 750 ms (`:135-140`).
   - After a failure or a stop, the process closes and does not go back to
     the pool (`:143`).
5. When the engine refuses, the server folds (section 3.2).
6. When the engine compacts but the conversation moved on, the result is
   not applied (`server/host/warm-summary-host.ts:155-160`).

### 3.4 Idle summaries and keep-warm

These run only on Claude Code. Keep-warm runs only on subscription logins.

**Warm summary:**

1. After a turn ends, the scheduler looks at the context. It needs at least
   100,000 tokens (`server/warm-summary.ts:16`).
2. It waits 3 minutes after the turn. When the next turn would summarize
   part-way, it waits 10 seconds. When the next turn would summarize at its
   start, it waits 1 second (`server/warm-summary.ts:18-22`).
3. A busy bot retries after 2 minutes. After 50 minutes it gives up, because
   the prompt cache has then expired (`server/warm-summary.ts:24-26`).
4. The driver forks the session and asks it to summarize. The limit is 5
   minutes, and a timeout kills the process tree
   (`server/drivers/claude-warm-summary.ts:15`). At `26a102f16` the fork is
   a one-shot SDK query (`runClaudeOnce`, `server/drivers/claude-sdk.ts:133-221`;
   `server/drivers/claude-keepwarm.ts:49-59`) (changed in v0.1.195).
5. If a turn started during the summary, the driver returns
   `{ ok: false, busy: true }` with no usage
   (`server/drivers/claude-warm-summary.ts:139`).
6. The host books the usage, then checks again that the session is the same
   and no turn started (`server/host/warm-summary-host.ts:135-140`).
7. The host moves the resume cursor to the fork, stores the handed state and
   appends a row. These are three separate store calls
   (`server/host/warm-summary-host.ts:142-144`).
8. A turn that needs a summary waits for a running one, at most 3 minutes.
   It does not compact a second time (`server/warm-summary.ts:28`, e2e
   `server/warm-summary.e2e.test.ts:105-120`). Stop ends the wait (e2e
   `:141-155`).
9. At `26a102f16`, a fold that finds nothing to summarize is noted as
   "skipped", not "failed" (`nothingToDo`,
   `server/host/warm-summary-host.ts:208`; `server/warm-summary.ts:155`)
   (changed in v0.1.194).

**Keep-warm:**

1. The person turns it on for the app or for one bot. It is off by default
   (`server/config.ts:264-265`, `:586-587`).
2. A ping goes 50 minutes after the last request, inside a window of 180
   minutes by default and 24 hours at most (`server/cache-keepwarm.ts:13-18`).
3. Only a context of at least 50,000 tokens is pinged
   (`server/cache-keepwarm.ts:16`).
4. A ping counts as warm when it writes less than 10% of what it reads
   (`server/cache-keepwarm.ts:20`). The limit of a ping is 120 seconds
   (`server/drivers/claude-keepwarm.ts:27`).
5. A usage-limit refusal ends the window and books nothing (test
   `server/cache-keepwarm.test.ts:114-122`).
6. Keep-warm stops at the spend limit or the usage cap. The warm summary
   stops only at the spend limit (`server/index.ts:5167`, `:5182`).
7. An engine switch or a speaker switch ends the old window and releases its
   hold (`server/cache-keepwarm.ts:175-182`).
8. At `26a102f16`, a window that ends because the bot stayed busy until the
   cache went cold records that reason. A failed or empty turn keeps the
   earlier reason (`server/cache-keepwarm.ts:145`, `:166-175` at
   `26a102f16`) (changed in v0.1.194).
9. At `26a102f16`, the ping is a one-shot SDK query on a fork that is not
   saved (`persistSession: false`). A hook and the SDK permission callback
   refuse each tool (`server/drivers/claude-keepwarm.ts:49-59`, `:173` at
   `26a102f16`). Before, a dead socket of the permission proxy did part of
   this (changed in v0.1.195).

The design of keep-warm comes from Cache Tax (MIT). The reference credits it
in its `NOTICE` (line 39) and in the file headers
(`server/cache-keepwarm.ts:1-4`, `server/drivers/claude-keepwarm.ts:3-7`).

**What a ping or a summary costs (v0.1.178).** The Claude CLI reports a
running total for its session. A fork used to book that whole total. Now
`forkUsage` books only the growth over a stored state that matches
(`server/drivers/claude-keepwarm.ts:86-99`). The test shows 0.012 for each
ping and summary, not 11.452 (`server/drivers/claude-warm-summary.test.ts:131-153`).

### 3.5 The helper model for summaries

1. `side-jobs` first tries the bot's own engine. A one-off text call is
   required for the summary job (`ONE_OFF_ONLY`, `server/side-jobs.ts:95-102`;
   `:109` at `54a74441f`).
2. When the conversation's engine has that call, it writes the summary. The
   compaction follows the engine of the conversation, not the bot's default
   (`server/side-jobs.ts:283`; `:312` at `54a74441f`).
3. This call is not booked and skips the spend check. The code says that the
   summary "belongs to a turn that already passed the spend limit"
   (`server/side-jobs.ts:291-292`, test `server/side-jobs.test.ts:380-391`;
   `server/side-jobs.ts:334-335` at `54a74441f`). Still true at `3597bf62b6`
   (`server/side-jobs.ts:337`). On Claude the call is smaller since
   v0.1.200 (item 2 of "Changes up to `3597bf62b6`").
4. When the engine has no such call, the helper writes it, if the bot allows
   it. `bot.helperModel` must be absent or exactly `true`
   (`server/side-jobs.ts:307`; `:350` at `54a74441f`, which also stops a job
   marked `ownOnly`). On both paths the call gets the thread id of the
   conversation, because the helper path spreads the options of the caller
   (`:180-181` at `54a74441f`) (changed in v0.1.190).
5. The helper setting is `helper { instanceId, model }`. A bad entry is
   dropped (`server/side-jobs.ts:18-23`). `OMB_HELPER_INSTANCE` and
   `OMB_HELPER_MODEL` win over the file. An empty instance turns the helper
   off (`:31-38`).
6. A model id that fails `^[A-Za-z0-9][\x21-\x7e]*$` turns off the whole
   helper, because the id goes into a command line (`server/side-jobs.ts:29`).
   At `54a74441f` the pattern is the export `ONE_OFF_MODEL_ID`
   (`server/side-jobs.ts:30`), and a Claude title model uses it too (`:325`)
   (changed in v0.1.190).
7. A settings request cannot set the helper (test `server/side-jobs.test.ts:151-156`).
   The server reads the config file again with no restart (e2e
   `server/helper-model.e2e.test.ts:282-303`).
8. Each helper call books one row with the trigger `helper`. A call with no
   token count books `costUsd: null`, which means "unpriced", not "free"
   (`server/side-jobs.ts:161-191`).
9. An error in the helper lookup reads as "no helper". The log has one line
   for each change of state (`server/side-jobs.ts:125-130`, `:237-271`).
10. The helper is never a backup engine for a bot at a usage limit. It is not
    used when policy refuses the bot's own engine (`server/side-jobs.ts:284`;
    `:315` at `26a102f16`).
11. At `26a102f16` a new job, `side-question`, answers a `/btw` question on
    the engine of the chat. It is never queued, and unlike the compaction
    job it is booked with the spend check. Its answer never enters the chat
    or the engine session (`server/side-jobs.ts:43-46`, `:119`, `:350` at
    `26a102f16`) (changed in v0.1.194).

### 3.6 The context breakdown

1. The composer panel asks `POST /api/bots/:id/context` when it opens in
   Advanced mode, and again when a turn starts or ends
   (`src/components/ComposerContextMenu.tsx:95-141`).
2. The route waits 5 seconds (`CONTEXT_BREAKDOWN_WAIT_MS`,
   `server/routes/bot-messages.ts:188` at `238f2c67e`).
3. It answers `null` when the session is outdated: the thread was rewound,
   or a newer summary exists than the one the session applied. It checks
   before and after the read (`server/routes/bot-messages.ts:540-552` at
   `238f2c67e`, `server/fresh-start.ts:37-42`).
4. Claude Code answers a control request with the detail "summary". This
   makes no token-count call and adds no cost
   (`server/drivers/claude-context-usage.ts:1-3`, `:64`). At `26a102f16`
   the request is the SDK call `getContextUsage({ detail: "summary" })`
   (`server/drivers/claude-context-usage.ts:37-43` at `26a102f16`). There
   is no stdin control frame (changed in v0.1.195).
5. The reply is used before cost handling, so it never reaches the native
   log (`server/drivers/claude.ts:1397-1398`). At `26a102f16` the SDK call
   never passes the message reader of the driver. A test proves that the
   read stays out of the native log, also an answer after the caller gave
   up (`server/drivers/claude.test.ts:1104-1119` at `26a102f16`).
6. When the engine process exits, each pending read ends with `null`
   (`server/drivers/claude.ts:852`, `:872`, `:1765`). At `26a102f16` the
   driver keeps no list of pending reads. A closed session gives `null`
   before the call, a refused call gives `null`, and an abort signal gives
   `null` (`server/drivers/claude-context-usage.ts:38-43` at `26a102f16`).
   Whether the SDK refuses a pending call when the process exits is not
   verified (changed in v0.1.195).
7. The breakdown is never stored. After a restart it is `null` until a turn
   runs, and the UI shows the stored `usage.context`
   (`src/components/ComposerContextMenu.tsx:213`).

**ACP engines.** An ACP usage report is a meter reading. It emits
`input: 0, output: 0` (`server/drivers/acp/core.ts:786`). The driver infers a
compaction when a reading falls below 0.6 of the turn's peak
(`server/drivers/acp/session-reports.ts:10-11`, `:29`). For Hermes, a
provenance reason "compression" or a higher depth counts (`:42-53`). At
`26a102f16` the meter line is `server/drivers/acp/core.ts:772`, the ratio
is `server/drivers/acp/session-reports.ts:12`, and the SDK coding engine
(`server/drivers/grok-build/`) uses this runtime too. After each model
call it reports `used` with no window size
(`server/drivers/grok-build/acp-updates.ts:119-120`, `:137` at
`26a102f16`). So the window comes from the catalog, and a reading never
starts a fold (changed in v0.1.194).

### 3.7 Room context and the room compaction

1. Each room turn gets the last 30 readable room lines. Narration of settled
   turns is taken out first (`server/host/room-transcript.ts:44-47`,
   `server/admission.ts:23`).
2. With room sessions off (the default), each turn sends the whole window,
   also into a warm session that already holds those lines (e2e
   `server/room-sessions.e2e.test.ts:168-181`). This repeats tokens, not work.
3. The server keeps a context reading for each member, keyed by the engine
   instance that ran it (`server/index.ts:6775`, `:10161`).
4. A turn on the same engine instance drops the readings of the other
   members, because one warm process serves the thread
   (`server/room-context.ts:84-99`).
5. A room "compaction" is a fresh session, not a summary. The next turn
   sends `sessionReset: true` and the 30-line window
   (`server/room-context.ts:101-112`, `server/index.ts:10161-10169`).
6. It happens when the person asks, or at 90% of the window
   (`DEFAULT_ROOM_COMPACT_AT`, `server/room-context.ts:6`). `autoCompact:
   false` turns it off. A `roomCompactAt` of 1 or more is a token count
   (`:9-15`).
7. The member route answers 409 when it has no trusted reading, for example
   for an ACP member or after a restart (`server/routes/channels.ts:656-657`,
   e2e `server/acp-context-reports.e2e.test.ts:122`).
8. The text of each line is defended against forged notes. A leading "[" of a
   provenance note is defused, and webhook lines are quoted as JSON
   (`server/host/room-transcript.ts:60-67`).
9. A line that the reading bot wrote itself has no reaction note. That bot
   reads each reaction to its own lines one time, in its next turn in any
   conversation of the room (`server/host/room-transcript.ts:59`,
   `server/reactions.ts:77-81` at `238f2c67e`) (changed in v0.1.186).

### 3.8 Room sessions

1. They are on with `context.roomSessions`, or `OMB_ROOM_SESSIONS` set to 1
   or 0 (`server/room-context-settings.ts:3-19`).
2. Only Claude Code qualifies (`ROOM_SESSION_ENGINES`,
   `server/host/room-sessions.ts:12`). The turn also needs `strictResume`,
   the hooks channel and a turn that is not guest-confined (`:278-284`).
3. The stated invariant: each window line is in the text sent, or the same
   session saw it in the same form. "Any doubt sends the whole window"
   (`server/host/room-sessions.ts:1`).
4. A member gets a delta turn only when all of these are true
   (`server/host/room-sessions.ts:225-258`):
   - it was the last speaker on that engine instance in that thread.
   - it settled within the idle time (10 minutes by default).
   - its config hash did not change.
   - its context is below 80% of the engine's compaction point
     (`NEAR_COMPACTION`, `:19`).
5. A delta turn resumes by session id. It gets the unseen lines under one
   note, and the whole window as `recoveryText` (`server/host/room-sessions.ts:305-318`).
6. Otherwise the turn is a `start` with the whole window.
7. A compaction makes the next turn a `start`. The server sees it through the
   `PreCompact` hook (`server/index.ts:5396`) or a token reading that falls
   (`server/host/room-sessions.ts:215-223`).
8. An error in dispatch falls back to the legacy mode with a warning
   (`server/host/room-sessions.ts:367-378`).
9. **Known gap (stated in the code):** keep-warm can hold a process past
   the idle time. After a `start`, that process goes on in the recorded
   session, "so a line can be sent twice" (`server/host/room-sessions.ts:14`). The randomized
   test accepts this (`server/host/room-sessions.test.ts:1821-1824`).

### 3.9 A rebuilt session

1. Before a turn, `resumePlan` decides between a resume and a rebuild
   (`server/resume-plan.ts:18-37`):
   - an unseen teammate result forces a rebuild (`:27`).
   - a Codex thread that holds an effort level, when this turn sends none,
     rebuilds (`:28-32`).
   - a changed config hash rebuilds only with an outside update.
2. The config hash covers the bot identity, its section, the rules for all
   bots and the soul. For Codex only it also covers model and effort
   (`server/host/resume-check.ts:33-38`; `:48-53` at `54a74441f`).
3. A rebuild replays at most 24,000 bytes and 40 messages
   (`server/context-rebuild.ts:157`, `:194`). It starts from the newest
   fold record. At `54a74441f` this is true only for an engine that keeps
   its own session (`server/context-rebuild.ts:157`, `:217` at
   `54a74441f`). An engine that sends the history with each request (the
   chat engines) gets other bounds (changed in v0.1.190):
   - the budget is the larger of 24,000 bytes and 2 bytes for each token of
     the window, with no message limit
     (`server/host/resume-check.ts:11-12`, `:41-43` at `54a74441f`). A set
     `context.rebuildBytes` still wins (`:44`).
   - old messages go in batches, at fixed cut points from the start of the
     conversation, so the start of each request stays the same for the
     prompt cache (`stableCut`, `server/context-rebuild.ts:180-198` at
     `54a74441f`).
4. A budget below 1,024 bytes throws a plain `Error`, not a typed refusal
   (`server/context-rebuild.ts:195-197`; `:218-220` at `54a74441f`). The config schema has the same
   floor (`server/replay-settings.ts:5`).
5. The preamble says why the session is new. A switch gives "You are joining
   this conversation mid-thread". A rewind gives "The user rewound this
   conversation" (`server/turn-context.ts:32-35` at `238f2c67e`). An
   automated turn after a fold gives "This conversation was compacted and is
   continuing in a fresh engine session", and its text ends with a line that
   tells the engine to continue the pending work
   (`server/turn-context.ts:39-42`, `:74-84` at `238f2c67e`) (changed in
   v0.1.187).
6. **Tool history.** It is off by default. `OMB_REPLAY_TOOL_HISTORY` set to 1
   or 0 overrides the setting. No UI sets it (`server/replay-settings.ts:6-18`).
   - When on, at most 20 lines of 120 characters go between the kept
     messages. They use only budget that is left
     (`server/context-rebuild.ts:24-25`, `:114-146`).
   - Each line reads "Assistant: [ran: Tool: target — ok|failed]". It never
     carries the result (e2e `server/replay-tool-history.e2e.test.ts:74-79`).
   - Secrets are redacted and fake notes defused before the line is cut.
     A URL keeps only its scheme and host (`server/context-rebuild.ts:37-49`, `:69-71`).
   - Engines that replay natively get a text-only transcript with no tool
     lines (`server/context-rebuild.ts:185-189`; `:204-213` at
     `54a74441f`).
   - With tool history off, a switched-in engine does not know which commands
     already ran.
7. **Delta context.** For engines with `strictResume`, the server records
   which context messages the session holds (`server/index.ts:7754`).
   - A resumed session gets the unseen ones in one block. Teammate results
     and the person's own lines always go. Other messages stop at 12 or a
     soft 4,000 bytes (`server/delta-context.ts:50-52`, `:89-121`).
   - More than 200 uncredited messages reset the record, and the turn
     replays (`server/delta-context.ts:52`, `:146`).
   - Context is credited at the provider's first acting event. The turn's
     own replies are credited at `turn.completed`
     (`server/delta-context.ts:299-307`).
   - A steered message is never credited. The next turn offers it again,
     marked "you may already have it" (`server/delta-context.ts:104`, `:260-265`).
   - A new session is credited only with what its rebuild carried. A result
     outside the budget comes later, one time (e2e
     `server/delta-context.e2e.test.ts:864-919`).
8. **Resume recovery.** A failed resume may rebuild in a new session only
   when the engine never accepted the prompt (`before-accept`). An unknown
   case counts as accepted (`server/resume-recovery.ts:6`, `:16-24`).
   - Claude Code: rejected means the CLI exited before `init`
     (`server/drivers/claude.ts:1718-1740`). At `26a102f16` the rule is the
     same on the Claude Agent SDK (`server/drivers/claude.ts:1484-1492` at
     `26a102f16`). A CLI that does not answer `initialize` in 5 minutes is
     now stopped, and its close settles or retries the turn (`:293`,
     `:1039-1048` at `26a102f16`) (changed in v0.1.195).
   - Codex: it rebuilds one time, only for a missing or archived thread or a
     provider mismatch (`server/drivers/codex.ts:1281-1293`). At
     `54a74441f` it also rebuilds when another Codex app or process holds
     the writer lock of the thread. Each case needs recovery text
     (`server/drivers/codex-errors.ts:164-169`,
     `server/drivers/codex.ts:1280-1290` at `54a74441f`). A busy rebuild
     shows its own notice (`server/resume-recovery.ts:48-50`, `:56-61` at
     `54a74441f`). With no recovery text, a busy thread fails the turn with
     a help text (`server/drivers/codex-errors.ts:142-144` at `54a74441f`)
     (changed in v0.1.190).
   - ACP: the driver sets `before-accept` with no check
     (`server/drivers/acp/core.ts:1171` at `238f2c67e`).
   - Four drivers also start a new session by themselves before the
     prompt: Claude Code when the recorded system prompt changed and the CLI
     cannot refresh it, Codex when its instruction blocks would pass 85,000
     characters, ACP after an image refusal by a text-only model, and
     Antigravity after a media part that Google cannot decode (changed in
     v0.1.187). See "Changes up to `238f2c67e` (v0.1.187)".
   - At `54a74441f`, which computers are online is no longer in the stable
     half of the system prompt (`server/system-prompt.ts:49`, `:211-215` at
     `54a74441f`). So a computer that sleeps or wakes no longer changes the
     stable prompt and starts the Claude engine again (changed in v0.1.190).
   - At `26a102f16`, Codex leaves the team roster out of the fingerprint of
     its instruction block, and sends a roster change as a note in the
     turn. So a roster change no longer counts toward the 85,000
     characters. After a compaction, the count goes back to the length of
     the launch block (`server/drivers/codex-instructions.ts:131-149`,
     `:166`, `:206-208` at `26a102f16`; `server/drivers/codex.ts:1042`,
     `:1322`; `server/drivers/codex-compact.ts:125`). So the rebuild for
     overflow comes later or not at all (changed in v0.1.194).

### 3.10 The engine switch with a replay

**A switch by the person.** The thread gets a new instance or model. The new
engine has no cursor, so the next turn rebuilds with the "joining" preamble.
A switch A → B → A sends the history each time, also to A, which still has a
cursor (`server/branching.test.ts:229-278`). Three messages make three
prompts, so no turn runs twice. The reference's roadmap calls this "an
unadvertised tax": "every switch rebuilds context from scratch"
(`docs/superpowers/plans/2026-08-31-00-control-plane-roadmap.md:94-98`).

**Path A: the turn is refused at its start.** This is the usual hand-over.

1. Only `TurnNotStartedError` allows it. Only the driver can prove that the
   prompt was not accepted (`server/index.ts:8381-8383`).
2. The server weighs the backups (`limitTakeover.weighBackups` or
   `startupBackups`, `server/index.ts:8433-8445`). Since v0.1.193 it tries
   each backup in order until one passes its checks
   (`server/index.ts:8418-8459` at `eb9059671`) (changed in v0.1.193).
3. It switches the thread with `rewound: true`, writes "recovery" rows and
   calls `startTurn` again with the same user message
   (`server/index.ts:8456-8470`).
4. The new engine gets the rewind preamble, which does not say that this is
   a hand-over (`server/turn-context.ts:31-32`).

**Path B: the turn ran and then failed on a limit.** `quotaSwitch.turnFailed`
handles it (`server/quota-switch.ts:221-280` at `238f2c67e`, called at
`server/index.ts:6662`). The lines of `server/quota-switch.ts` in this list
are at `238f2c67e`: commit `a8e42cacf` moved them by 7.

1. Only the person's own direct request moves (`ownRequest`,
   `server/quota-switch.ts:94-96`, used at `:245`).
2. The backup must not be known as limited (`:149`). Another sign-in of the
   same subscription is not a backup, unless it bills for each use
   (`server/limit-failover.ts:17-30`). Since v0.1.193 a pay-per-use key on
   either engine is enough, and an Antigravity backup is never accepted
   (`server/limit-failover.ts:23-28` at `eb9059671`) (changed in v0.1.193).
3. The probe of the backup has 30 seconds (`PROBE_TIMEOUT_MS`,
   `server/quota-switch.ts:128-135`).
4. The thread switches, then a notice row is written, then the message is
   sent again. These are three separate writes (`server/quota-switch.ts:189-209`).
5. In five cases the message is not sent again: part of it already ran, a
   card waits, the request still runs, the thread is busy, or a teammate's
   question waits
   (`server/quota-switch.ts:196-205`).
6. `OMB_QUOTA_SWITCH=0` turns this path off (`server/quota-switch.ts:85-89`).
7. The current code raises no new quota card. It only answers a card that an
   earlier version left (test `server/quota-switch.test.ts:89`).
8. A sign-out writes its notice row first, and gives the row to sign-in
   resume (`server/quota-switch.ts:238-241`). When the driver proved that
   the model never saw the message (`unsent`), and no backup took it, the
   message waits. When the engine is signed in again, within 24 hours, the
   server sends the message again as Retry does, and the notice changes to
   "signed in again" (`server/index.ts:6662`;
   `server/host/sign-in-resume.ts:18`, `:119-134`, `:201-205`,
   `:279-283`) (changed in v0.1.186).

**Room turns** use `roomLimits.atStart` (`server/index.ts:9522-9523`).
**Bot-to-bot turns** use `peer-limit-resend` (`server/index.ts:5002`).
**The way back** is `limitFailovers.switchBack` (`server/index.ts:8646-8649`).

**The backup engine: how it is chosen, held and given back.**

1. `weighBackups` uses only the backups that the person chose, in their
   order (`server/host/limit-takeover.ts:196-224` at `54a74441f`). Then, for
   a limit on one model or its credits, and only when the person chose a
   backup, it adds the default model of the same engine (`:222-223` at
   `54a74441f`). A list entry for that model keeps its place and its
   reasoning level, because `add` skips a duplicate (`:208-211` at
   `54a74441f`). The code says that the person's picks "are never
   overridden" (`:196-198`) (changed in v0.1.190). In v0.1.186 the default
   model of the same engine went first.
   - Each backup keeps its own `effort` or `variant`. A level that the
     backup no longer offers is dropped at the take-over, and the provider
     default applies (`withOfferedReasoning`, `:209` at `54a74441f`)
     (changed in v0.1.186).
   - OpenCode: a full meter of the Go subscription is a "model" hold, not
     an "engine" hold, so another model of the same instance can take the
     thread (`holdOn`, `:277-287` at `54a74441f`) (changed in v0.1.187).
2. A backup must be ready, not limited, not signed out, not on the same
   plan, and must have the tools and the approval level
   (`server/host/limit-takeover.ts:175-191`). The first usable backup wins
   (`:343`).
3. Another sign-in to the same subscription never takes a limited thread,
   because rotation of accounts "breaks its terms". A key that bills each
   use may take it (`server/limit-failover.ts:17-25`). Since v0.1.193 the
   key may be on either engine, and Antigravity never takes it
   (`server/limit-failover.ts:16`, `:23-28` at `eb9059671`) (changed in
   v0.1.193). For a sign-out,
   another sign-in may take it (`server/host/limit-takeover.ts:184`).
4. A model hold lasts until the named reset, or 1 hour when no reset is
   named. It is never longer than 6 hours (`server/host/limit-takeover.ts:28`,
   `:144-148`). A signed-out engine is tried again after 1 hour, unless its
   status still says signed out (`:150-156`).
5. With no backup, or with `OMB_QUOTA_SWITCH=0`, the turn runs on its own
   engine (`server/host/limit-takeover.ts:281-286`).
6. **The way back** runs only at the start of the next turn, with no timer
   (`server/index.ts:7466`). `restore` waits for `resetsAt`, or 1 hour when
   no reset is known (`server/limit-failover.ts:72`, `:130`). A thread that
   someone moved by hand is forgotten (`:128`). A second hand-over keeps the
   first engine as the one to go back to (`:112-114`).
7. The failover rows and the holds are saved in JSON files. The list keeps
   the last 500 rows (`server/limit-failover.ts:117`). A failed write is only
   logged (`:155-157`, `server/host/limit-takeover.ts:130-132`).
8. In each path, the thread's model is written first and the failover row
   second, in another file (`server/quota-switch.ts:182`, `:186`,
   `server/index.ts:8459-8462`, `server/host/peer-limit-resend.ts:191`,
   `:195`; the last two are `:213`, `:217` at `54a74441f`). A crash between
   them leaves the thread on the backup for good.
9. A bot-to-bot turn is sent again only when nothing ran, and only one time
   (`server/host/peer-limit-resend.ts:118`, `:145-149`, `:171`; `:147`,
   `:174-178`, `:200` at `54a74441f`). Its pending resends are in memory and
   are lost at a restart (`:90-96`; `:95-101` at `54a74441f`). At
   `54a74441f`, when the limit came after part of the work, the outcome
   that the asking bot gets ends with a note. The note says that the bot hit
   its limit partway, which backup takes its next work (or that it waits
   for the reset), and to send again only what is left (`partlyRanNote`,
   `:126-131`; `withLimitNote`, `:83-86`; `server/index.ts:5034`, `:8340`)
   (changed in v0.1.190).
10. `stillSignedOut` has no time limit. It blocks the prestart of an engine
    and the way back until a sign-in or a turn works
    (`server/host/limit-takeover.ts:309`, `server/index.ts:1656`).
11. Rooms record no failover row. They try the member's own engine again at
    each turn (`server/host/limit-takeover.ts:345-346`).
12. At `26a102f16`, on a Team Cloud, a turn on a person's own Claude
    subscription records no hold and reads no limit note. `heldAtStart`
    does not run for it (`runsOnOwnSubscription`,
    `server/engine-homes/own-claude.ts:61-63`; `server/index.ts:6298`,
    `:6300`, `:8277`, `:8280`, `:8360` at `26a102f16`). Before, the limit of
    one person held the whole engine instance for all people. The holds are
    still keyed by the engine instance (changed in v0.1.195).

**The releases of changelog section 6, matched to today's code:**

| Release | Line | Code at `96ff84455` |
|---|---|---|
| v0.1.111 | `changelog.md:339` | `server/host/limit-takeover.ts:198-220`, `server/limit-failover.ts:111-137` |
| v0.1.142 | `changelog.md:385`, "any backup engine that has its tools" | `server/host/limit-takeover.ts:188-189`, `server/host/peer-limit-resend.ts:185-187` (`:207-209` at `54a74441f`) |
| v0.1.166 | `changelog.md:403`, "only to a backup you chose" | `server/host/limit-takeover.ts:193-195`, `:216-218`. At `54a74441f` (v0.1.190): `:196-201`, `:220-223`, with the person's backups first again (changed in v0.1.190) |
| v0.1.175 | `changelog.md:408`, "stops at the limit" | `server/host/limit-takeover.ts:284-285` |
| v0.1.178 | `changelog.md:411`, the sign-in hiccup | In the drivers: `server/drivers/antigravity.ts:117-129`, `server/drivers/acp/driver-hooks.ts:122-131`. The related check is `signedOutStop` (`server/host/limit-takeover.ts:91-93`) |

### 3.11 A chat request that is too large

This is in the driver for chat APIs. At `96ff84455` nothing is stored. At
`54a74441f`
the window of a llama.cpp refusal (`n_ctx`) goes into the token reading of
each later turn, and the thread stores that reading
(`server/drivers/chat-size-limit.ts:30-34`,
`server/drivers/openai-chat.ts:633`, `:676-679`, `server/store.ts:1832` at
`54a74441f`). The driver keeps the learned window only in memory
(`server/drivers/openai-chat.ts:178` at `54a74441f`) (changed in v0.1.190).

At `26a102f16` a local model also keeps room for its reply before it sends
(changed in v0.1.194). The full steps are in item 4 of "Changes up to
`26a102f16` (v0.1.195)":

- The room is the larger of 8,192 tokens and 15% of the window, at most a
  quarter of the window and at most 32,768
  (`server/drivers/chat-context-room.ts:44-45` at `26a102f16`).
- A prompt that leaves less room shrinks to 70% of the budget before the
  send, with the steps of the smaller resend (`:103-108`;
  `server/drivers/openai-chat.ts:589-590` at `26a102f16`).
- A reply that the length limit cut off is asked again one time, with a
  request at 50% of the budget (`server/drivers/openai-chat.ts:708-716`).
- A full shared cache of llama.cpp makes the same call go again after a
  backoff (`:656-662`).
- One request at a time goes to each local server
  (`server/drivers/local-server-queue.ts:15-41` at `26a102f16`).
- The room uses the learned window when there is one
  (`server/drivers/openai-chat.ts:181` at `26a102f16`). After a restart it
  uses the catalog window again.

1. A 413, a "too large" body, `context_length_exceeded` or llama.cpp's
   `exceed_context_size_error` counts as a size refusal
   (`server/drivers/chat-size-limit.ts:7-11`, `:23-30`).
2. A 429 "Request too large … tokens per min" also counts (test
   `server/drivers/chat-size-limit.test.ts:35`). That request is larger than
   the limit for one minute, so it can never pass as it is.
3. The driver builds a smaller request in four steps, in this order
   (`server/drivers/chat-size-limit.ts:123-129`; `:135-143` at
   `54a74441f`):
   1. remove images.
   2. cut this turn's tool outputs over 4,000 bytes to 1,000.
   3. remove earlier messages, the oldest first. At `54a74441f` an earlier
      message goes together with the tool results that follow it, and a
      tool result is never removed alone. OpenAI and Groq refuse a request
      that has one without the other
      (`server/drivers/chat-size-limit.ts:128-132`, `:139-140` at
      `54a74441f`) (changed in v0.1.190).
   4. replace this turn's older tool outputs with an "already ran: do not
      repeat it" marker.
4. The target is half the refused size, or 0.8 of llama.cpp's own count
   when it gives one (`server/drivers/chat-size-limit.ts:13`).
5. It sends again one time, or two times when the service gave its window
   size (`server/drivers/chat-size-limit.ts:50`; `:57` at `54a74441f`).

### 3.12 A restart or a crash

On disk: the resume cursors, the handed state, `appliedCompactionId`,
`contextFloor` and `lastContextModel` (`server/store.ts:82-93`), the
prompt-split receipts with mode 0600 (`server/drivers/prompt-split.ts:58-83`)
and the Claude cost history (`server/drivers/claude.ts:1381-1386`). The
messages that wait for a sign-in and the signed-out notices are in
`sign-in-resume.json`, mode 0600 (`server/host/sign-in-resume.ts:113`,
`:271` at `238f2c67e`) (changed in v0.1.186).

In memory only, lost at a restart:

- the warm-summary scheduler and the keep-warm windows
  (`server/warm-summary.ts:92-96`, `server/cache-keepwarm.ts:65-67`).
- the parked fork contracts, kept 60 minutes
  (`server/drivers/claude-warm-summary.ts:17`, `:89`).
- the room context tracker and the room-session records
  (`server/room-context.ts:33-34`, `server/host/room-sessions.ts:124-127`).
- the pending delta hand-off (`server/delta-context.ts:213`).
- the `limited`, `building` and `answering` sets of the quota switch
  (`server/quota-switch.ts:114-118` at `238f2c67e`).
- the record of the system prompt of each Claude session
  (`server/drivers/claude.ts:747` at `238f2c67e`), the text-only models
  of ACP (`server/mcp-text-only.ts:41-56`) and the reaction notes of a room
  (`server/reactions.ts:77-81`) (changed in v0.1.186).
- the context window that a llama.cpp server gave in a size refusal
  (`server/drivers/openai-chat.ts:178` at `54a74441f`). The stored reading
  keeps it until the next turn. After a restart, that turn reports the
  catalog window again (inferred from `:676`) (changed in v0.1.190). At
  `26a102f16` the map is at `:180`, and the reply room of a local model
  also reads it (`:181`, `:553`) (changed in v0.1.194).
- the compaction epochs of the Codex instruction receipts, at most 2,000
  (`server/drivers/codex-instructions.ts:68-79` at `26a102f16`). The
  receipts themselves are files (changed in v0.1.194).
- the `/btw` side conversations: 1 hour idle, at most 500
  (`server/side-conversations.ts:31-32` at `26a102f16`) (changed in
  v0.1.194).
- the queue of requests to each local server
  (`server/drivers/local-server-queue.ts:8` at `26a102f16`) (changed in
  v0.1.194).

What happens next:

1. Room sessions fall back to a `start`, which is safe. Compact now in a room
   answers 409 until the next reading.
2. Teammate turns that SIGTERM or SIGKILL cut run again one time, in place,
   with "this turn continues it". A second restart ends the work as `failed`
   (e2e `server/delta-context.e2e.test.ts:650-822`).
3. A turn with an unknown outcome is not sent again. The person gets a
   "Review the result" row (e2e `server/delta-context.e2e.test.ts:1095-1122`).
4. The thread `usage` is saved late (`server/store.ts:1838`; the save with
   `"later"` is at `:1835` at `54a74441f`). A crash just
   after a turn can lose its usage and its context reading.
5. Start fresh writes the thread record and then the divider in two calls
   (`server/fresh-start.ts:22`, `:29`). A crash between them leaves `rewound`
   set with no divider.

## 4. The data

**Thread record (`TaskRecord`, `server/store.ts:82-93`), fields of this
feature.** None of them goes to the client (`TaskWirePrivateKeys`, `:95`).

| Field | Type | Meaning |
|---|---|---|
| `resumeCursors` | map: instance id → session | The session to resume, for each engine instance |
| `lastInstanceId` | string | The instance of the last turn |
| `handedMessages` | map: instance id → `HandedState` | What each session holds |
| `appliedCompactionId` | string | The newest fold that the session applied |
| `contextFloor` | number | The size after the last fold, for the 25% rule |
| `lastContextModel` | string | The model of the last measured reading |

**`HandedState`** (`server/delta-context.ts:37-48`, and `:40-51` at
`eb9059671`): `session`, `config`
(hash), `effort` (Codex), `omitted` (the newest message left out of the
starting history), `through` (received up to this message) and `ids` (at most
200).

**Fold record** (`CompactionRecord`, `server/context-rebuild.ts:148-155`):
`firstKeptId` (empty for a full fold), `foldedThroughId`, `summary`,
`tokensBefore`, `by` (`person` or `harness`). A Start fresh divider is the
same message kind with `fresh: true` (`server/fresh-start.ts:31`). An engine
compaction is a `compaction` message with `engineCompaction: true`
(`server/index.ts:6607`).

**Replay entry** (`server/context-rebuild.ts:10-15`): `id`, `role` (`user` or
`assistant`), `text`, `priorSummary`.

**Context breakdown** (`shared/context-breakdown.ts:3-20`): `tokens`,
`window`, `categories` (each with `id`, `kind` of `used`, `buffer` or `free`,
and `tokens`), `messages` (tool calls, tool results, attachments, assistant,
user), `autoCompact`, `autoCompactAt`.

**Room member reading** (`server/room-context.ts:8`): `tokens`, `window`,
`compactRequested`.

**Driver contract** (`server/contracts.ts`):

- flags `strictResume`, `nativeCompaction`, `contextReading: "meter"`
  (`:303-312`).
- `cacheKeepWarm { ping, hold, compact }` (`:346-350`).
- `compactSession` (`:356`) and `contextBreakdown` (`:374`).
- results `CacheWarmPingResult`, `IdleCompactResult` and `EngineCompactResult`,
  each with the call's own tokens and `costUsd` (`:377-391`).
- At `26a102f16`: `strictResume` `:308`, `nativeCompaction` `:311`,
  `contextReading` `:317`, `cacheKeepWarm` `:351`, `compactSession` `:361`,
  `contextBreakdown` `:379`, the results `:384-396`. The contract of the
  keep-warm fork in the Claude driver is now SDK options with the CLI path,
  the tool selection and the hook folder
  (`server/drivers/claude-keepwarm.ts:32-46` at `26a102f16`) (changed in
  v0.1.195).

**Settings** (`server/config.ts:377-379`, `:467`): `context { rebuildBytes,
compactAt, autoCompact, roomCompactAt, roomSessions, replayToolHistory }`,
`cacheKeepWarm { enabled, windowMinutes }` (`:264-265`), and `helper
{ instanceId, model }` (`server/side-jobs.ts:18-23`).

**Numbers in one place:**

| What | Value | Where |
|---|---|---|
| Default window | 128,000 tokens | `server/context-budget.ts:4` (`:5` at `54a74441f`) |
| Fold budget | 0.8 of the window, at most 0.9 | `server/context-budget.ts:21-24` (`:27-31` at `54a74441f`) |
| Regrowth after a fold | 25% | `server/context-budget.ts:32` (`:38` at `54a74441f`) |
| Backstop | `max(limit − 10,000, 0.95 × limit)` | `server/host/conversation-compaction.ts:22` |
| Summary limit | 20 s, 6,000 bytes | `server/compaction-summary.ts:65` (`:66` at `54a74441f`), `server/context-rebuild.ts:158` |
| Replay budget | 24,000 bytes, 40 messages. At `54a74441f`, for a chat engine: the larger of 24,000 bytes and 2 bytes for each window token, no message limit, a stable cut (changed in v0.1.190) | `server/context-rebuild.ts:157`, `:194` (`:217` at `54a74441f`); `server/host/resume-check.ts:11-12`, `:41-43` at `54a74441f` |
| Codex compaction | 120 s | `server/drivers/codex-compact.ts:5` |
| Warm summary | ≥ 100,000 tokens, 3 min idle, 5 min limit | `server/warm-summary.ts:16-18`, `server/drivers/claude-warm-summary.ts:15` |
| Keep-warm | ping at 50 min, window 180 min, ≥ 50,000 tokens | `server/cache-keepwarm.ts:14-17` |
| Breakdown read | 5 s | `server/routes/bot-messages.ts:171` |
| Room window | 30 lines, compaction at 90% | `server/admission.ts:23`, `server/room-context.ts:6` |
| Room session | 80% of the engine's point, 10 min idle | `server/host/room-sessions.ts:19` |
| Unseen block | 12 messages, 4,000 bytes | `server/delta-context.ts:50-51` (`:54` at `eb9059671`) |
| ACP compaction | reading < 0.6 of the peak | `server/drivers/acp/session-reports.ts:10-11` |
| Backup probe | 30 s | `server/quota-switch.ts:124` |
| Claude start (changed in v0.1.195) | 5 min to answer `initialize` | `server/drivers/claude.ts:293` at `26a102f16` |
| Claude Stop (changed in v0.1.195) | 10 s for the result, then the process stops | `server/drivers/claude.ts:296` at `26a102f16` |
| Reply room of a local model (changed in v0.1.194) | max(8,192, 15% of window), at most window/4 and 32,768. Trim to 70% of the budget, 50% after a cut-off, 6 rounds | `server/drivers/chat-context-room.ts:11-13`, `:44-45` at `26a102f16` |
| Codex receipt epochs (changed in v0.1.194) | 2,000 in memory | `server/drivers/codex-instructions.ts:69` at `26a102f16` |
| `/btw` context (changed in v0.1.194) | 10 messages of 2,000 characters, 20 pairs, 4,000 output tokens | `shared/side-question.ts:28-35` at `26a102f16` |

## 5. The UI

1. **The context button** in the message box: a ring that fills with the
   share used. Its label is "Context {percent}%". The colour is quiet below
   50%, warning from 50% and danger from 80%
   (`src/components/ComposerContextMenu.tsx:197-230`, `src/lib/context-usage.ts:15-20`).
2. **Its panel** shows a meter and, in Advanced mode, the breakdown rows:
   system prompt, memory files, tools, skills and subagents, tool calls and
   results, messages, other, "Reserved for compacting" and free space
   (`src/lib/context-usage.ts:31-57`).
   - Tool calls and results are moved out of the messages row.
   - A `buffer` row is "Reserved for compacting", not free space.
   - The note "The provider compacts this conversation automatically" shows
     when the engine says so (`src/components/ComposerContextMenu.tsx:155`).
3. **No stale count.** The panel shows no count between a summary and the end
   of the next turn. It drops the count when the person picks another branch
   (`src/components/ComposerContextMenu.tsx:82-118`). A failed request shows
   no error toast (`:129`).
4. **Actions in the panel:** "Compact context" and "Start fresh" for a 1:1
   chat. Both are off while the bot is busy. "Compact context" is also off
   after a compaction until the next reading (`:157-165`).
   - At `238f2c67e` both are also off while the app moves to another
     thread (`switchingTo`), and "Compact context" is off when the
     conversation has no messages or ends with a Start fresh divider
     (`canCompactConversation`, `src/lib/context-warning.ts:6-8`;
     `src/components/ComposerContextMenu.tsx:150`, `:158`). The Start fresh
     row shows its keys (changed in v0.1.187).
   - `/context` alone in the message box opens this panel, and `/compact`
     alone runs "Compact context" (`src/lib/composer-commands.ts:51`;
     `src/components/use-composer-thread-command.tsx:51-65`) (changed in
     v0.1.187). At `54a74441f` the branches are at `:65-80`, beside the new
     `/new` command. Their rule is the same: the hook gets it as
     `threadActions` (`:44`; `src/components/Composer.tsx:307`) (changed in
     v0.1.190).
5. **The header warning** in a 1:1 chat shows at 80% of a known window. It
   hides after a compaction until the next reply (`src/lib/context-warning.ts:4-26`).
   Its text is "Context {tokens} ({percent}% of {window})" with a "Compact
   now" button (`src/components/ContextWarning.tsx:28-46`).
6. **In a room,** each member at 80% or more gets a line and a button. A
   member with a compaction requested shows "Compacts before its next turn."
   (`src/components/ContextWarning.tsx:67-89`). The room header shows a badge
   for each member (`src/components/RoomHeader.tsx:67`, `:108`). The room
   button does not check if that member is busy
   (`src/components/ComposerContextMenu.tsx:186`).
7. **Chips in the transcript** (`src/components/DigestChip.tsx:51-84`):
   - "Fresh start · Messages above this line aren't sent to the bot".
   - "Earlier context summarized", which opens to show the summary.
   - "Earlier context shortened to recent excerpts", with a warning that
     older details may be missing (the model was not available).
   - "Chat condensed into a summary" for the engine's own compaction.
8. **"Start a new chat to save tokens"** shows under the last compaction of
   the branch, only in a 1:1 chat (`src/components/ChatView.tsx:700`,
   `src/lib/transcript-derivations.ts:36`).
9. **Start fresh** is also in the "⋯" menu. It is off while busy, with no
   messages, or when the newest message is already a divider
   (`src/components/ChatMoreMenu.tsx:125-132`). At `238f2c67e` it is also
   off while the app moves to another thread, and Cmd+Shift+K (Ctrl+Shift+K
   on Windows) runs it in the open chat with the same rules
   (`src/components/ChatMoreMenu.tsx:132-138`; `src/lib/start-fresh.ts:4-25`;
   `src/App.tsx:265-283`; `:258-276` at `54a74441f`) (changed in v0.1.187).
10. **Notices of a hand-over** are rows in the chat, for example "continuing
    on {name} after hitting the usage limit" (`server/quota-switch.ts:200`).
11. **The docs site** does not describe any of this. `chat-and-teams.mdx` has
    no context section. `model-providers.mdx:291-307` covers only the window
    of Ollama.

## 6. The tests

| Test | What it proves |
|---|---|
| `server/context-compaction.e2e.test.ts` | Compact now on Claude Code moves to the fork (`:91-121`). A fold survives a restart and applies once (`:123-166`). Stop writes no late record (`:186-209`). The off switches of Claude compaction (`:211-232`). Codex books only its own usage (`:392-400`). A switch after a Codex compaction replays the stored thread (`:507-520`) |
| `server/host/conversation-compaction.test.ts` | A byte estimate never starts a backstop fold (`:34-37`). The thresholds |
| `server/compaction-summary.test.ts` | A hung helper books nothing (`:150-186`). The size cap and the excerpt fallback |
| `server/drivers/codex-compact.test.ts` | Time limit and Stop (`:240-337`). Only the growth of usage is booked (`:386-398`) |
| `server/drivers/chat-size-limit.test.ts` | Each body that counts as a size refusal (`:30-40`). The order of the trim steps |
| `server/warm-summary.test.ts`, `.e2e.test.ts` | Scheduling, give-up and retry. A turn waits for a running summary and does not compact again (`:105-120`). Stop ends the wait (`:141-155`). No test covers the 3-minute cap |
| `server/host/warm-summary-host.test.ts` | Booking on a stale result of an in-place compaction (`:436-464`) |
| `server/drivers/claude-warm-summary.test.ts` | A ping and a summary book 0.012, not the session total (`:131-153`) |
| `server/cache-keepwarm.test.ts`, `cache-keepwarm-target.test.ts` | A limit ends the window and books nothing (`:114-122`). A ping is booked once, to its target (`:52-62`) |
| `server/side-jobs.test.ts`, `server/helper-model.e2e.test.ts` | Helper choice, the fail-closed switch (`:525-538`), no settings write (`:151-156`), the unbooked engine summary (`:380-391`), live config reload (e2e `:282-303`) |
| `server/hosted-models-api.test.ts` | A forced switch replays the history once with no resume (`:255-256`) |
| `server/context-breakdown.e2e.test.ts`, `server/drivers/claude-context-usage.test.ts` | The breakdown route and the mapping. The read is not in the native log (`server/drivers/claude.test.ts:1259-1275`) |
| `server/acp-context-reports.e2e.test.ts` | A meter reading shows but never starts a fold, and the room route answers 409 (`:88-123`) |
| `src/components/ComposerContextMenu.test.ts` | Rows and order, no count after a summary, branch switch, an old answer never overwrites a new one, room meters |
| `src/lib/context-warning.test.ts`, `DigestChip.test.ts`, `CompactionChip.dom.test.ts` | The 80% rule, the chips, and that summary text is escaped |
| `server/room-context.test.ts`, `.e2e.test.ts` | The 90% reset, displacement, the token-count form of `roomCompactAt` |
| `server/host/room-sessions.test.ts`, `server/room-sessions.e2e.test.ts` | The delta rules, the fallbacks, and a randomized model of the invariant that accepts the keep-warm gap (`:1821-1824`) |
| `server/context-rebuild.test.ts`, `server/replay-settings.test.ts` | The budget, the tool lines, the redaction, the floor of 1,024 (`:18-24`) |
| `server/delta-context.test.ts`, `.e2e.test.ts` | Credit rules. Results reach a switched-in engine once (`:585-611`, `:964-983`, `:1224-1240`). Restart reruns (`:650-822`). A rebuild credits only what it carried (`:864-919`) |
| `server/replay-tool-history.e2e.test.ts` | The form of a tool line, and that it reaches a switched-in engine (`:74-103`) |
| `server/resume-recovery.test.ts` | Rebuild only before the prompt was accepted (`:19-75`) |
| `server/quota-switch.test.ts`, `.e2e.test.ts` | No resend after part ran (`:280-292`), while held (`:459-470`, `:728-849`), a card answer only by "answer" (`:873-886`). The e2e test covers path A only |
| `server/branching.test.ts` | A → B → A replays each way, and no turn runs twice (`:229-278`) |
| `server/respond-replay.e2e.test.ts`, `server/chat-replay-kinds.test.ts` | One decision row for a replayed answer (`:117-121`). The chat engine gets the history once (`:37-51`) |
| `server/drivers/openai-chat-local-context.test.ts` (new in v0.1.194, not read) | The reply room, the cut-off retry, the cache retry and the queue of a local model (from the commit text of `cef239717f`) |
| `server/drivers/claude.test.ts` at `26a102f16` | A context read stays out of the native log (`:1104-1119`). The system prompt is not on the command line (`:893-895`) |

## 7. Ours compared

Our code has no context feature yet. `crates/bot-core/src/lib.rs` is a stub.
`crates/bot-protocol` has two message roles (decision D18) and a turn with
`turn.completed` as the last event (decision D20). It has no usage field and
no context reading.

| Part | The reference | Ours: crate, module, step |
|---|---|---|
| Thread session state | `server/store.ts:82-93` | `bot-core`, the store of step 8. The fields are not planned |
| Who compacts | `nativeCompaction` flag, `server/host/conversation-compaction.ts` | A driver capability in `bot-engine` (D22). The fold in `bot-core` |
| Fold record and rebuild | `server/context-rebuild.ts`, `server/compaction-summary.ts` | `bot-core`. A typed refusal for a bad budget, not a plain error |
| Summary text | `server/side-jobs.ts` | `bot-core` asks a `TurnRunner`-like port. The host gives the engine |
| Idle summary and keep-warm | `server/warm-summary.ts`, `server/cache-keepwarm.ts`, Claude driver | `bot-engine` (Claude driver) and a scheduler in `bot-core`. Later |
| Breakdown | `shared/context-breakdown.ts`, `server/drivers/claude-context-usage.ts` | A wire type in `bot-protocol`, a driver call in `bot-engine`, the panel in `bot-desktop` |
| Room context and room sessions | `server/host/room-transcript.ts`, `server/host/room-sessions.ts` | `bot-core`, after rooms exist. Later |
| Delta context | `server/delta-context.ts` | `bot-core`, with the assignment runtime of step 13 |
| Engine switch, backup engine | `server/index.ts:8432-8470`, `server/quota-switch.ts`, `server/host/limit-takeover.ts` | `bot-core`. A capability flag says "not started", never an error text |
| Chat size limit | `server/drivers/chat-size-limit.ts` | `bot-engine`, the chat driver of step 5 |
| Reply room of a local model (v0.1.194) | `server/drivers/chat-context-room.ts`, `server/drivers/local-server-queue.ts` | `bot-engine`, the chat driver of step 5, after the chat size limit |
| Claude transport (v0.1.195) | The Claude Agent SDK over the installed CLI (`server/drivers/claude-sdk.ts`) | `bot-engine`, the Claude driver. Not planned yet. The context calls stay the same: a fork for compaction, a context read, a resume cursor |

At `26a102f16` our crates are still stubs for this feature (299 lines in
all, no code for context). The reference moved its Claude driver from its
own stream-json client to the Claude Agent SDK in v0.1.195. No decision of
ours names either transport (decision D22 is only about stream, stop and
answer). The context behaviour that this file records does not depend on
the transport, except the new limits for the start (5 minutes) and for a
Stop (10 seconds).

## 8. Where we can be better

1. **Store the hand-over in one transaction.** The reference does three
   separate writes in path B (`server/quota-switch.ts:182-202`), in the warm
   summary (`server/host/warm-summary-host.ts:142-144`) and in Start fresh
   (`server/fresh-start.ts:22`, `:29`). A crash between them leaves a thread
   on the backup with no resend, or `rewound` with no divider. Our rule says
   that each state change writes its row and its event in one transaction.
2. **One preamble for each reason.** Path A gives the backup the rewind
   preamble (`server/index.ts:8459-8461`, `server/turn-context.ts:31-32`).
   The model reads "the user rewound this conversation" when no rewind
   happened. At `eb9059671` the switch is at `server/index.ts:8441`
   (`:8434` at `26a102f16`, not changed). The
   end line of the unseen block also has two texts now, chosen by a
   boolean (`server/delta-context.ts:129-133` at `eb9059671`) (changed in
   v0.1.193). An enum of reasons (switch, rewind, take-over, outside update)
   makes a wrong text impossible. At `238f2c67e` the reference has a fifth
   text, for an automated turn after a fold (`server/turn-context.ts:39-42`,
   `:80`), and the rewind preamble is at `:32-33` (changed in v0.1.187).
3. **Gate by capability, not by driver name.** `engineCompactionOn` checks
   `driverKind !== "claudeAgent"` (`server/index.ts:6963`). `quickModel`
   does the same (`server/side-jobs.ts:144`), and so do room sessions
   (`server/host/room-sessions.ts:12`) and the tool bridge
   (`server/agents-bridge-switch.ts:269-273`). Our architecture rule forbids
   this. At `eb9059671` the backup rule has a set of driver kinds too,
   `ACCOUNT_ONLY_DRIVERS` (`server/limit-failover.ts:16`) (changed in
   v0.1.193). At `54a74441f` one more rule reads a table keyed by the driver
   kind: the replay bounds of a chat engine (`replaysTranscriptNatively`,
   `server/runtime/capabilities.ts:51-53`, used through
   `server/host/resume-check.ts:41` at `54a74441f`) (changed in v0.1.190).
   At `26a102f16` `engineCompactionOn` is at `server/index.ts:6946` and
   `replaysTranscriptNatively` at `server/runtime/capabilities.ts:50-52`.
   In v0.1.194 one commit (`08555d2757`) retired two engines and had to
   change five lists keyed by the driver kind: `ENGINE_PROCESS_KINDS`
   (`server/engine-memory.ts:57-58`), `REPORTED_DRIVERS` and
   `PRODUCT_NAMES` (`server/limit-resets.ts:22`, `:63`), the `ENGINES`
   table (`server/runtime/capabilities.ts:24`) and `SUBSCRIPTION_DRIVERS`
   (`shared/limit-backup.ts:2`). A list that nobody changes keeps a dead
   engine, or misses a new one (changed in v0.1.194). At `3597bf62b6` the
   capability `subagents` reads `driverKind === "claudeAgent"`
   (`server/runtime/capabilities.ts:66`), and Qoder is one more row of
   `ENGINES` (`:38`) (item 4 of "Changes up to `3597bf62b6`").
4. **A typed refusal for a bad replay budget.** The reference throws
   `Error("invalid context replay budget")` (`server/context-rebuild.ts:195-197`;
   `:218-220` at `54a74441f`).
   A config type that cannot hold a value below 1,024 removes the error. At
   `54a74441f` the bounds can also have no message limit
   (`Number.MAX_SAFE_INTEGER`, `server/host/resume-check.ts:43`), so the
   type needs that value too (changed in v0.1.190).
5. **Book every model call.** A summary that the bot's own engine writes is
   not booked and skips the spend check (`server/side-jobs.ts:291-292`).
   A summary dropped as `busy` books nothing
   (`server/drivers/claude-warm-summary.ts:139`), but a summary that the
   host drops is booked (`server/host/warm-summary-host.ts:136-140`). We book
   each call where it returns, with its own tokens, before any check.
6. **Usage as growth, with a known base.** When no stored state matches,
   the base is 0 and the whole session total is booked
   (`server/drivers/claude-cost-history.ts:77-91`). The history file is
   written with no durable save, and its errors are ignored (`:36-37`). Our
   usage type keeps the base in the store and refuses a negative growth.
7. **Read the Codex usage base after the lease settles.** The base is read at
   `server/drivers/codex-compact.ts:79`, before `await lease.settled` at
   `:103`. A late report of the last turn in that gap would go to the
   compaction. This is a risk, not a proven bug.
8. **Tool history on by default, with results cut.** With it off, an engine
   that takes over does not know what ran, and can run a command again
   (`server/replay-settings.ts:6-7`). The lines are already safe: secrets
   are redacted and URLs are cut (`server/context-rebuild.ts:37-71`).
9. **A time limit on each wait.** The scheduler puts no limit on `deps.run`
   (`server/warm-summary.ts:143`). `await settled` in path B has none
   (`server/quota-switch.ts:247`, `:255` at `238f2c67e`). A bad `<product>_ACP_PROMPT_IDLE_TIMEOUT_MS`
   can make the idle limit 0 (`server/drivers/acp/quiet-status.ts:22`; `:24`
   at `26a102f16`). At `26a102f16` a local chat request also waits for the
   server with no limit of its own (`server/drivers/local-server-queue.ts:22-30`).
   The request that holds the server has its own time limit, so the wait
   ends in the end. This is a judgment call (changed in v0.1.194). Our
   wait type cannot exist without a limit and a reason (changelog section 7).
10. **Close the room keep-warm gap.** The room-session record expires at the
    plain idle time (`server/host/room-sessions.ts:233`), but keep-warm
    holds the process longer (`server/room-context.ts:123-125`). The code
    states the gap (`:14`). One owner for "the session is still live" fixes
    both.
11. **Persist what a restart needs.** The room context tracker and the
    room-session records are in memory (`server/room-context.ts:33-34`,
    `server/host/room-sessions.ts:124-127`). After a restart, Compact now in
    a room answers 409. The thread `usage` is saved late
    (`server/store.ts:1838`).
12. **A switch that keeps the old session.** A → B → A rebuilds A from
    scratch (`server/branching.test.ts:229-278`). With handed state for each
    instance, A can resume and get only the unseen messages.
13. **Classify ACP resume failures.** The ACP driver sets `before-accept`
    with no check (`server/drivers/acp/core.ts:1177`, `:1171` at
    `238f2c67e`). A rebuild after an
    accepted prompt sends the work two times.
14. **Remove dead code.** `RoomContextTracker.forget` and
    `RoomSessions.forget` have no caller (`server/room-context.ts:114`,
    `server/host/room-sessions.ts:321`).
15. **Document the UI.** The docs site has no page for the context button,
    the warning, the chips or Start fresh.
16. **Keep a record of a tool that ran after Stop** (changed in v0.1.195).
    At `26a102f16` Stop pauses Claude Code for up to 10 seconds. A tool
    that needs no ask can still run in that time, and the driver does not
    show it (`server/drivers/claude.ts:1146`, `:1158-1161`, `:1282`; asks
    are refused after Stop, `:961`, `server/drivers/claude-asks.ts:51`).
    The stored conversation then has no line for that tool (inferred). A
    rebuilt session, a backup engine and the tool history (point 8) do not
    know that it ran. We store each tool call that the engine reports
    after Stop as a row marked "after Stop", and the replay carries it.
17. **Key a usage-limit hold by the account that met the limit** (changed
    in v0.1.195). Before v0.1.195, one person's Claude limit on a Team
    Cloud held the engine instance for all people. The fix is a boolean,
    `runsOnOwnSubscription`, that five places read
    (`server/engine-homes/own-claude.ts:61-63`; `server/index.ts:6298`,
    `:6300`, `:8277`, `:8280`, `:8360`). A hold whose key has the account
    makes the wrong hold impossible, also for an engine that a later
    release gives one account for each person.
18. **Persist the learned window** (P1176). At `26a102f16` the reply room
    of a local model reads the learned window too
    (`server/drivers/openai-chat.ts:181`, `:553`, `:589`). After a restart
    both the fold and the reply room use the catalog window again.

**Problems of [`changelog.md`](../changelog.md) section 5 that the reference
has here:**

| Problem | In this feature |
|---|---|
| Usage and cost numbers corrected | Fixed in v0.1.178 for forks (`server/drivers/claude-keepwarm.ts:86-99`). Still open: no base gives the whole total (`claude-cost-history.ts:91`), an engine summary is not booked (`side-jobs.ts:291-292`), a busy summary is not booked (`claude-warm-summary.ts:139`), and the Codex base risk (`codex-compact.ts:79`) |
| A turn or a wait that does not end | Bounded: summary 20 s, warm summary 5 min, turn wait 3 min, Codex 120 s, breakdown 5 s, probe 30 s. Not bounded: `deps.run` in the scheduler and `await settled` in path B. At `26a102f16`: the Claude start (5 min) and the Claude Stop (10 s) are bounded now. The wait for a local server has no limit of its own (changed in v0.1.194 and v0.1.195) |
| State lost at a restart or a crash | Folds and cursors survive. The room trackers, the keep-warm windows, the delta hand-off and the quota sets do not. Three multi-write sequences have no transaction |
| The same work done two times | Guarded: rebuild only before accept, `nothingRan`, the fold append key. Open: a steered message is offered again, the room keep-warm gap, ACP `before-accept`. At `26a102f16`: a tool that runs after a Claude Stop has no stored line (inferred, changed in v0.1.195). A local model that the length limit cut off drops its half tool calls, so they do not run (changed in v0.1.194) |
| A bot at a usage limit and the backup engine | Two paths (A and B), a room path and a bot-to-bot path. See section 3.10. A sign-in hiccup "no longer counts as signed out or hands the chat to the backup engine" (v0.1.178). At `26a102f16`: one person's own Claude limit on a Team Cloud no longer holds the engine for all people (changed in v0.1.195) |
| A feature added, then removed or reversed | At `26a102f16`: two ACP engines removed and replaced by the SDK coding engine (v0.1.194). The Claude driver moved from its own stream-json client to the Claude Agent SDK (v0.1.195). Section 6 row "One engine driver" |
| One slow or stuck part blocks all the others | At `26a102f16`: parallel jobs on one llama.cpp server no longer fill its shared cache and fail together. They take turns (changed in v0.1.194) |

**Note of batch 12 (2026-11-27, reference `42f86aefd`).** `server/side-jobs.ts`
has 331 lines now. This file cites a copy with 315 lines, so some of its
lines of that file moved: the summary on the bot's own engine is at
`:307-308`, the switch `helperModel` at `:323`, the list of jobs at `:44`,
and `quickModel` at `:148`. The full record of the helper model is
[`helper-bot.md`](helper-bot.md).

## 9. Not verified

- The time limit and the usage booking of the Claude `/compact` on a fork.
- Whether a helper process is killed after the 20-second timeout.
- Whether `usageTrace.settle` can give a summary row the trace of the turn
  that just ended (`server/index.ts:1342`, `server/usage-trace/recorder.ts:371-399`).
  Answered at `54a74441f`: no. The side jobs book with an empty trace
  (`server/index.ts:1346`, `:5064` at `54a74441f`, commit `cba579094`)
  (changed in v0.1.190).
- For the update to v0.1.190: the effect of a restart on a learned window
  of a llama.cpp server (section 3.12) is inferred from the code. No test
  covers it. Whether Compact now and the turn give a different resume
  answer for a chat engine (section 3.3) is not tested.
- Whether a strictResume thread with a cursor and no handed record can occur
  after a lost save (`server/resume-plan.ts:25-26`).
- The Claude CLI version that turns on `strictResume`
  (`server/drivers/claude.ts:1954-1957`). A fixture uses 2.1.270. Answered
  at `238f2c67e`: a checked, known version at or above 2.1.267, the floor of
  `--system-prompt-snapshot` (`server/drivers/claude.ts:1893-1895`,
  `server/drivers/claude-cli-version.ts:12`). The rule is the same at
  `96ff84455`; only the floor moved to `claude-cli-version.ts`.
- Whether path A also reaches `turnFailed`, and whether path B adds a second
  user row with the same text.
- Whether a switch back to A sends the history into A's old session, so that
  A holds turn 1 two times.
- The vendor facts about Claude Code's compaction point (about 33,000 tokens
  under the window) and Codex at 90%. The tests use fakes.
- Whether discarded fork sessions are removed from disk.
- `model-providers.mdx` lines 1-279 were searched, not read.
- `server/branching.test.ts` lines 114-224 were not read in this task.
  `harness-upgrades.md` covers them.
- No reader ran the tests.
- The drift script does not find a range end, a citation on the next line,
  or a path under the reference's `docs/` and `scripts/` folders.
- For the update to v0.1.187: whether a message that sign-in resume sends
  again can also go to a backup engine in the same stretch. The resume waits
  for `turnFailed` (`server/index.ts:6662` at `238f2c67e`), but nobody
  traced the two paths together.
- For the update to v0.1.187: the large files were read only in ranges
  (section 2.5), and the drift tables of section 2.3 were not checked again
  at `238f2c67e`.
- For the update to v0.1.193: whether `turnStopped` at
  `server/index.ts:6651` (at `eb9059671`) also makes a "Pick up"
  routine when Path B carries the turn on a backup. The changes of
  `server/host/peer-limit-resend.ts` in `fd1cc25148` were not read. The
  commits from `54a74441f` to `b73c43d5e` were not read for this file.
- For the update to v0.1.193, answered at `26a102f16`: the call is at
  `server/index.ts:6644`. It makes the routine when the turn failed and
  no coordinator gave it out. Whether Path B carried the turn is not read
  there (not traced further).
- For the update to v0.1.195:
  - Whether the Claude Agent SDK refuses a pending `getContextUsage` call
    when the CLI exits. The route still has its own 5-second limit.
  - Whether a tool that needs no ask really runs after a Claude Stop
    (section 8, point 16). No test was read for it.
  - Whether the SDK coding engine compacts its own history, and how its
    `usage_update` readings move then. Its docs were not read.
  - How the first turn of a bot whose removed ACP engine is gone rebuilds.
    The release says that such a bot asks for an engine, and that old
    conversations stay readable. Probably the engine switch with a replay
    (section 3.10), not traced.
  - `server/drivers/openai-chat-local-context.test.ts` was not read.
    `server/drivers/claude-sdk.ts` and `server/drivers/grok-build/` were
    read in part. `server/config.ts`, `server/request-auth.ts`,
    `server/user-errors.ts`, `server/routes/tasks.ts` and
    `server/host/skills-library.ts` were read by their commit list and a
    search for context words only.
  - Only the citations marked "at `eb9059671`" got their line at
    `26a102f16`, and a few key lines were found again by search. The
    citations at older commits keep their older lines. Some of them were
    already wrong at `eb9059671` (for example `server/index.ts:6963` for
    `engineCompactionOn`, which is at `:6946` at `26a102f16`).
