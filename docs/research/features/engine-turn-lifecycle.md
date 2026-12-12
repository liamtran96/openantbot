# The life of an engine turn: warm engines, steering, MCP loading and rebuilt conversations

Feature rows of [`../reference-features.md`](../reference-features.md):

- `claude-endpoint.md`, `claude-tool-lifecycle.md`: "Custom endpoints for
  one engine; capabilities that end with the turn; how MCP servers load;
  warm engines; steering into a running turn; rebuilt conversations".
- `codex-browser-routing.md`, `codex-helpers.md`, `codex-instructions.md`:
  "One engine in detail: it uses our browser bridge; the events of its
  helpers are separate; bot instructions with a receipt".

These five documents are in `docs/verification/` of the reference project.
This file is for step 9 (the ACP driver) and step 5 (the chat API driver) of
[`../../plan/README.md`](../../plan/README.md).

Read on 2026-11-27. The reference project was at commit `42f86aefd`
(2026-11-27). That commit has the tag v0.1.184. Our
[`../changelog.md`](../changelog.md) stops at v0.1.182. All paths are in
the reference project unless a line says "ours". Nobody opened its
`enterprise/` directory. Eight subagents read the files in eight groups. The
main session checked the key lines of each group against the code.

Updated on 2026-11-28 to commit `e1cc6a290` (2026-11-28). The tag v0.1.186
is commit `70eb44c1a`, and `e1cc6a290` has commits after it. The section
"Changes up to `e1cc6a290` (v0.1.186)" lists the changes of this feature
from `42f86aefd` to `e1cc6a290`. This file is correct for those changes at
`e1cc6a290`. The other parts were read at `42f86aefd`, and their line
numbers are from that commit, unless a line gives `e1cc6a290`. Four
subagents read the diffs of the range, and the main session checked the
key lines against the code.

The three commits `5638d70a4` (a Claude rebuild when an old CLI keeps a
stale system prompt), `b683e4116` and `5b740a190` (the Codex instruction
overflow reset) were in no release tag on 2026-11-27. All three are in
v0.1.186. Commit `b2e662007` (the byte budget for relayed MCP servers) is in
v0.1.184.

Updated on 2026-11-29 to commit `238f2c67e` (2026-11-29). That commit is the
version commit of v0.1.187, which has no tag and no release. The newest
release is v0.1.186 (tag `70eb44c1a`). The section "Changes up to
`238f2c67e` (v0.1.187)" lists the changes of this feature from `e1cc6a290`
to `238f2c67e`. The statements that those changes correct give the lines
at `238f2c67e` and end with "(changed in v0.1.187)". The other line numbers
stay at the commit that their section names. One subagent read the diffs of
the range and the changed files at `238f2c67e`.

Updated on 2026-12-02 to commit `54a74441f`, the tag v0.1.190 (2026-12-01).
The section "Changes up to `54a74441f` (v0.1.190)" lists the changes of this
feature from `fa1a92378` to `54a74441f`. The statements that those changes
correct give the lines at `54a74441f` and end with "(changed in v0.1.190)".
The other line numbers stay at the commit that their section names. Five
reader subagents read the commits of the range, and the writer read the
commits that no reader owned. The commits from `238f2c67e` to `fa1a92378`
are not read for this file (see that section).

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The Claude
driver now runs the person's Claude Code CLI through the Claude Agent SDK,
with in-process questions and approvals, and a Stop that pauses the CLI
before it closes it. The two engines of the steering kind and of the Cursor
kind became one SDK coding engine, and Codex got a plan step, a thread
config for custom MCP servers and tool search. The section "Changes up to
`26a102f16` (v0.1.194, v0.1.195)" lists these changes. The statements that
they correct give the lines at `26a102f16` and end with "(changed in
v0.1.194)" or "(changed in v0.1.195)". The other line numbers stay at the
commit that their section names.

Updated on 2026-12-06 (batch 23) to commit `68e42e6e61`, the tag v0.1.198.
This file has no section for v0.1.196 or v0.1.197. So the section "Changes
up to `68e42e6e61` (v0.1.198), batch 23" covers the range
`26a102f16..68e42e6e61`, but only for the notes of other files. The main
correction: the steering engine came back in v0.1.196. The statements that
this section corrects end with "(changed in v0.1.196)" or "(corrected in
batch 23)".

Updated on 2026-12-11 (batch 26) to commit `3597bf62b6`, the tag
v0.1.201. The update read `3ae5232968` (subagents of a Claude turn) and
`a02dbd270e` (a queued picture on an engine that cannot steer it). A
catch-up of batch 26 added the person-first part of `e6447a8aed`. A
complete read of the file then added items 12 to 14. The
section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" has the
facts. The statements that it corrects end with "(changed in v0.1.200)"
or "(changed in v0.1.201)".

**What this file adds to the done research files:**

- [`queue-and-steer.md`](queue-and-steer.md) §3.12 has the steer of each
  driver. This file adds the engine side: the read signal that only one
  engine gives and nobody uses, the cause and the fix of the double send of
  v0.1.182, a double send that is still possible on the queue steer route,
  a loss that the fix can cause, and the steer of the steering engine.
- [`acp-core.md`](acp-core.md) has the ACP steer strategies. This file adds
  the current lines, the wait for steer prompts at the end of a turn, and
  the ACP rebuild with no notice.
- [`engine-process-lifecycle.md`](engine-process-lifecycle.md) has the stop
  and the kill. This file adds the warm keep of each engine, the stop of a
  Claude turn while the root process is alive, and the kill of a kept Codex
  process.
- [`custom-mcp-servers.md`](custom-mcp-servers.md) has the custom servers.
  This file adds the turn side: when MCP servers start and stop for each
  engine, the byte budget of v0.1.182 and v0.1.184, and the bearer that
  stays the same while its record changes each turn.
- [`harness-upgrades.md`](harness-upgrades.md) and
  [`context.md`](context.md) have the rebuild text, the resume plan, the
  keep-warm rules and the warm summary. This file adds the driver side of a
  rebuild for each engine, the chat driver that has no session, and the
  usage of an aborted keep-warm ping.
- [`chat-turns.md`](chat-turns.md) has the chat turn. This file adds what
  the chat driver keeps between turns and what ends with the turn.
- [`recovery-and-pausing.md`](recovery-and-pausing.md) has the replay rule.
  This file adds the Codex instruction overflow and the stale prompt rebuild
  of Claude.
- [`engines-and-accounts.md`](engines-and-accounts.md) has the sign-in and
  the account homes. This file adds the custom Claude endpoint and checks
  again the four cases where Codex reads the person's `AGENTS.md`.
- [`driver-contract.md`](driver-contract.md) has the `Driver` contract. This
  file adds the full protocol of the fake Claude CLI and the fake Codex app
  server.

## 1. In short

An **engine turn** is one request to an AI engine and everything that the
engine does until it gives its answer. The reference project runs several
kinds of engines. Each kind has a **driver**, which is the code that starts
the engine, sends it the turn and reads its events.

- The **Claude driver** runs the Claude Code CLI. It keeps one CLI process
  for each conversation and writes each message on the standard input of
  that process. Since v0.1.195 the driver reaches that CLI through the
  Claude Agent SDK: one long-lived `sdk.query()` for each conversation,
  whose input queue stays open for steers and the next turn
  (`server/drivers/claude.ts:482-483`, `server/drivers/claude-sdk.ts:77-116`
  at `26a102f16`) (changed in v0.1.195).
- The **Codex driver** runs `codex app-server`. That program speaks
  JSON-RPC on its standard input and output.
- The **ACP driver** runs any engine that speaks the Agent Client Protocol.
- The **chat API driver** sends HTTP requests to an OpenAI-compatible
  server. It has no process.

This file describes six things that happen around one turn.

1. **Warm engines.** After a turn ends, a CLI engine process stays alive for
   some minutes. The next turn of the same conversation uses it again, so it
   does not wait for a new process and its MCP servers. The driver uses a
   warm process again only when its **launch key** (also called the **spawn
   contract**) is the same. The launch key is a digest of everything that
   shaped the launch: the arguments, the environment, the system prompt and
   the MCP servers. Since `3ce9cc7bf` (after the tag v0.1.186), the Claude
   driver also closes the process after a turn when a configured MCP server
   did not connect at the start, because the CLI connects MCP servers only
   when the process starts (`server/drivers/claude.ts:1293`, `:1375` at
   `e1cc6a290`). Two more warm features exist for Claude only:
   - A **keep-warm ping** sends one small request on a **fork** (a copy) of
     the conversation, so that the prompt cache of the provider lives for
     one more hour.
   - A **prestart** starts an engine before the first message arrives.
2. **Capabilities that end with the turn.** A bot reaches the tools of the
   reference project through a **bearer** (a secret token). The bearer stays
   the same between turns, so a warm engine does not need a new launch. The
   record behind the bearer belongs to one turn. The server accepts the
   bearer only while a turn of that conversation runs. Background tasks and
   cron jobs of the engine are off, so nothing runs after the turn.
3. **How MCP servers load.** An **MCP server** gives tools to an engine. The
   CLI engines start their MCP servers with the engine process and keep them
   while the engine stays warm. The chat API driver starts them at the start
   of each turn and stops them at its end. Two budgets limit the tools: a
   count that a provider refused before, and a byte size that one CLI keeps
   for a whole session.
4. **Steering into a running turn.** A **steer** puts a new message of the
   person into a turn that runs now. A driver returns `steered`, `refused` or
   `indeterminate` (not known). "Steered" means a different thing for each
   engine. Only the Claude CLI tells when a model call read the steer (an
   **echo**), and the reference project does not pass that signal to the
   server. In v0.1.182 the server guessed wrong and sent one steered message
   two times.
5. **Rebuilt conversations.** When an engine cannot open its old session, or
   when the person edits a message, the turn starts a new session. The
   server gives the driver a **recovery text**: the conversation rebuilt
   from stored data. The driver marks the new session as **rebuilt**. The
   chat API driver has no session, so each of its turns sends the whole
   stored conversation again. Since v0.1.190 it also keeps in memory what
   each of its turns sent, with the tool calls and results, and sends that
   again to the same model (`server/drivers/openai-chat-replay.ts:74-112`
   at `54a74441f`, commit `05f3a389a`) (changed in v0.1.190).
6. **Engine details.** Some facts belong to one engine:
   - A **custom endpoint** is a Claude engine that sends its requests to
     another server that speaks the Anthropic API.
   - Codex runs **helper threads**, and the driver keeps their events out
     of the turn.
   - Codex keeps **bot instructions with a receipt**: a file that records
     which instruction block the native thread already holds.
   - Codex uses the browser bridge of the reference project, not its own
     browser.

## Changes up to `e1cc6a290` (v0.1.186)

The base of this file, `42f86aefd`, already has most of the changes that
the release note of v0.1.186 names for this feature. So the range adds
only the corrections of "in no tag" and four commits after the tag. All
lines are at `e1cc6a290`. "Tag" means that the commit is in v0.1.186
(`git merge-base --is-ancestor <commit> 70eb44c1a`).

| Change | Commit | Tag or after | File and line | Sections of this file |
|---|---|---|---|---|
| The Claude rebuild for a stale system prompt is in a release. It also runs when the CLI version does not parse, when the probe gave no version, or when the turn finds another copy of the CLI than the probed one. The record of the prompt is in memory only, so after a server restart no rebuild occurs | `5638d70a4`, `642968816`, `af534cdca` | tag | `server/drivers/claude.ts:930-950`, `:747`, `:1359` | header, 3.9 |
| The Codex instruction overflow reset is in a release | `b683e4116`, `5b740a190` | tag | `server/drivers/codex-instructions.ts:39`, `:104-108`; `server/drivers/codex.ts:1322-1331` | header, 3.9 |
| Claude closes a warm process after a turn when its `init` named a configured MCP server as failed. The next turn starts a new process that connects the server again and resumes the same conversation | `3ce9cc7bf` (#4386) | after | `server/drivers/claude.ts:1375`, `:1293`; test `server/drivers/claude.test.ts:3848` | 1, 3.5, 3.7, 8.1 |
| Antigravity marks a session as broken when Google cannot decode a media part. The next turn rebuilds from the recovery text in a new session | `f44b41d31` | after | `server/drivers/antigravity-turn-outcome.ts:48`, `:192`; `server/drivers/acp/core.ts:1387`, `:1127` | 3.9 |
| A member (a session with the client scope) can read `GET /api/instances`, so the composer gets the capabilities and offers "Steer now". Before, a member got 403 and could never steer. A member gets a short list with no accounts, paths or addresses | `1b5e01402`, `d48ce8033` | after | `server/request-auth.ts:349-350`; `server/routes/instances.ts:76-83`, `:133` | 3.8 |

Changes in the same range that do not change a statement of this file:
`645566fe8` and `2624b5105` (OpenCode limit holds for one provider, see
[`recovery-and-pausing.md`](recovery-and-pausing.md)), `88c29487a` (sign-in
cards, see [`engines-and-accounts.md`](engines-and-accounts.md)), and
`c2c82f1d8` (a size limit of `claude.ts`, no change of behaviour).

## Changes up to `238f2c67e` (v0.1.187)

From `e1cc6a290` to `238f2c67e`, the commits of the table change this
feature. One row (the Pi start time) has two commits from before
`e1cc6a290` that the update to v0.1.186 did not list. Each line number in
this section is at `238f2c67e`. No commit of the table is in a release
yet, so "Tag" is "after v0.1.186" for each row.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A Claude CLI that a signal stops before its `result` now gives "claude exited SIGTERM before result" (the signal name), not "claude exited null before result". The second commit took back a change of the classification: `classifyError` still reads the same 300-character message. A signal exit is resent only when it ended before the turn, or when its stderr has a transient pattern and nothing streamed or answered | `e13241a68`, `d781994b3` (the Claude part) | after v0.1.186 | `server/drivers/claude.ts:1580`, `:1599`, `:1608-1609`, `:1708-1709`; `server/drivers/retry.ts:191-216`, `:222-226`; test `server/drivers/claude.test.ts:4152`; fake CLI `server/testing/fake-claude-cli.ts:989-995` | 3.1 point 10 |
| The ACP family and Muse Code mount the person's own MCP servers before `composio` and our own apps. A server of the person with the name `composio` or own apps is skipped only when that bridge is on the turn. The rest of a tool budget now reaches the person's servers first. Claude, the chat API driver and Pi keep composio before the person's servers | `eb4538713` (issue #4119), `97da560c9` | after v0.1.186 | `server/drivers/turn-mcp.ts:33-39`, `:43-58`, `:76-90`; `server/drivers/muse-code.ts:548`; `server/drivers/claude.ts:960`; `server/drivers/chat-mcp-tools.ts:584-585`, `:604`; `server/drivers/pi-mcp-servers.ts:16`; tests `server/drivers/turn-mcp.test.ts:141`, `:147`, `:155`, `:161` | 3.7 (ACP points 1 and 2) |
| The chat API MCP client never sends a cancel for `initialize`, sends one for any other request at its timeout, and cancels each pending request when it closes. A failed start records its phase (method, request id, budgets, pipe write, response, elapsed time, cleanup). The phase goes only to the server log line that skips the server. The person and the model keep the short reason. The remote MCP client also sends no cancel for `initialize` | `0888baa43`, `9f9a8cf95`, `891d7e383` | after v0.1.186 | `server/drivers/chat-mcp-tools.ts:161`, `:206-219`, `:270-321`, `:323-325`, `:690`, `:778-779`; `server/mcp-http.ts:264` | 3.7 (Chat API) |
| After a compaction, a turn with no new message of the person (a check-back or a card continuation) gets the line "[Continue the pending work in this conversation using the earlier context and any new results. Follow the user's standing instructions and respond in their language.]". An inline replay then has its own first line and ends with "[Current continuation:]". A new field `replayed` decides the replay images | `1eeba78a5` | after v0.1.186 | `server/turn-context.ts:16`, `:39-42`, `:67-91`; `server/index.ts:7737`, `:7752`, `:7757`; `docs/verification/context-compaction.md:49-52` | 3.9 points 1 and 2 |
| Pi gives the agents server the start time of the other engines (`agentsStartupMs()`, at least 20 s), and keeps 8 s for each other command server. Before, the agents server had 8 s, and under load the turn went on without `coordinate_bots` and `list_bots`. These commits are before `e1cc6a290`, and the update to v0.1.186 did not list them | `696a3bfb6`, `87fdf2c5d` | after v0.1.186 | `server/drivers/pi-mcp-servers.ts:49`; `server/drivers/pi-mcp-extension.ts:21`, `:85`, `:107`, `:230`, `:247`; `server/drivers/chat-mcp-tools.ts:83`, `:98-100` | 3.7 (Pi) |
| The provider page tells the person how to archive old conversations of the app in the ChatGPT or Codex history one at a time. Codex session isolation applies only to new sessions with a separate Codex home, and the app has no bulk cleanup | `d6d8785aa` | after v0.1.186 | `apps/docs/content/docs/providers/troubleshooting.mdx:37-46` | 8.1 (row "The person's own engine config reaches the bots") |

The subagent checked these commits of the range and found no change to a
statement of this file: `b01e838f0` (the new agents tool `chat_folders`;
the deferred bytes of the Claude agents list grow by 26 for each profile,
and the test limits of 3.7 point 5 still hold), `70b62c8c4` (project
skills for chat API bots on a Local VM, see [`skills.md`](skills.md)),
`c92fe0490` (the licence of connected servers), `2cf09aa76` (the PDF
preview), `ed020447b`, `c0e06e60e` and `197d6e589` (the Local VM and the
VPS computer, see [`bot-box.md`](bot-box.md)), `ef128bc16` (images in room
hand-offs), `4a6da7d49` (a Chief changes shared bots in its departments),
`41d5e8626` (a routine made in the follow-up of a wait) and `d781994b3`
(its Local VM and VPS parts).

**A signal exit** (`e13241a68`, `d781994b3`).

1. The `close` handler passes the exit code and the signal
   (`server/drivers/claude.ts:1708-1709`).
2. The error text uses the code, or the signal when the code is null
   (`:1599`, `:1608`).
3. `classifyError` gets the whole message as its text (`:1609`). It gives
   `interrupted` only for a negative code (`server/drivers/retry.ts:196`).
   On macOS and Linux a signal gives a null code, so a signal exit is
   `terminal_exit` unless its stderr has a pattern. Windows was not
   checked.
4. `mayResendTurn` resends a transient failure only when nothing streamed
   and nothing answered (`retry.ts:222-226`). The new test stops the fake
   CLI with SIGTERM after one text delta. The turn ends
   `exit_before_result`, and no `turn.retrying` comes
   (`server/drivers/claude.test.ts:4152-4160`).
5. The desktop shows the text as "Something went wrong. Try again."
   (test `src/lib/plain-error.test.ts:31`).

**The order of the MCP servers** (`eb4538713`, `97da560c9`). The commit
text: "An engine reads a turn's MCP servers in mount order, so the model
sees the connected-apps bridge's tools before the person's own configured
servers and picks composio_* for calls a dedicated server ... covers."

1. `agents`, `browser`, `data`, `email`, `device`, `computer`
   (`server/drivers/turn-mcp.ts:33-39`).
2. The person's servers (`:43-55`). A name that a built-in above has is
   skipped. The name `composio` or own apps is skipped only when that
   bridge is mounted (`:44-46`).
3. `composio`, then our own apps, "the fallback when no dedicated server
   covers a call" (`:56-58`).
4. With a tool budget, `agents` keeps its whole list and the others share
   the rest in this order (`withToolShares`, `:76-90`).

**A failed start of a chat MCP server** (`0888baa43`, then `9f9a8cf95`
and `891d7e383`). The first commit put the phase in the error text. The
second moved it to the log, and the third put it on the existing skip
line. At `238f2c67e`:

1. `call` fails at once when its budget is 0 or less (`:279`).
2. `cancel` sends `notifications/cancelled` only for a request that is not
   `initialize` and whose write did not fail (`:288-292`). The comment: "MCP
   cancellation excludes initialize, including when its wait times out or
   the transport closes."
3. A timeout cancels the request, then fails it (`:294`).
4. `close` cancels and rejects each pending request (`:210-213`). The
   shutdown is "uncertain" only when a `tools/call` was pending (`:209`).
5. A startup failure sets `startupPhase` (`:317-318`) and throws the short
   error. The warning "skipping MCP server ... for this turn: <reason>
   (<phase>)" has the phase (`:690`). So does the warning for the
   computer's tools (`:778-779`).

**The continuation after a compaction** (`1eeba78a5`).

1. The server sets `continuingAfterFold` when a compaction resets the
   context and the turn is a card continuation or has no text
   (`server/index.ts:7737`).
2. With no resume, the turn text is the text of the turn (if any), then the
   continuation line (`server/turn-context.ts:74-75`).
3. An inline replay starts with "[This conversation was compacted and is
   continuing in a fresh engine session. The conversation so far:]"
   (`:39-40`, `:80`) and ends with "[Current continuation:]" (`:84`).
4. `replayed` is true only for an inline replay (`:76`). The server uses
   it for the replay images and the window of the session start
   (`server/index.ts:7752`, `:7757`). Before, the server compared the turn
   text with the text of the person, and the continuation line would make
   them differ with no replay.
5. The e2e test compacts a conversation, then waits for a check-back. Its
   prompt has the summary, "[Check back:" and the continuation line, and
   not "Now reply to the user's latest message"
   (`server/check-backs.e2e.test.ts`).

## Changes up to `54a74441f` (v0.1.190)

This section covers the range `fa1a92378..54a74441f`. The tag v0.1.190 is
commit `54a74441f`, dated 2026-12-01. This file was read before at
`238f2c67e` (the section above). Batch 16 read `238f2c67e..fa1a92378`, but
it did not have this file in a worktree. So the commits of that range are not
read for this file. In that range, four files that this file cites changed:
`server/drivers/muse-code.ts`, `server/index.ts`, `server/request-auth.ts`
and `src/locales/en.json`. Each line number in this section is at
`54a74441f`. The problems are the rows of section 5 of
[`../changelog.md`](../changelog.md), counted 1 to 17 in the order of its
table: 1 a turn or a wait that does not end, 2 work done two times or lost,
3 process control on Windows, 4 sign-in and engine CLIs that change, 5 a
secret or an access right in the wrong place, 6 a feature added then
reversed, 7 "busy" and races, 8 state lost at a restart, 9 the approval
model, 10 tests that fail by chance, 11 the size of the tool list, 12
memory and processes, 13 usage and cost numbers, 14 a file written over
after a failed read, 15 the person's own engine config, 16 one stuck part
blocks the others, 17 the updater.

1. **The chat driver sends each of its turns again, as it sent them, to the
   same model** (`05f3a389a`, `76bc99a4c`). The commit text: "llama.cpp, LM
   Studio and API prompt caches reuse only the part of a request that
   matches the last one."
   - The memory moved to `server/drivers/openai-chat-replay.ts`. For each
     conversation it keeps the user messages that it sent. After a turn that
     ended `ok`, it also keeps all messages that the turn sent after the
     user message: tool calls, tool results and the final reply
     (`openai-chat-replay.ts:7-16`, `:93-102`; `openai-chat.ts:850`).
   - The next request puts those messages back after the stored user
     message. It does this only for the same model, and only when the
     stored replies of the transcript are the same text
     (`openai-chat-replay.ts:61-69`, `:78-91`). Another model gets only the
     text of the replies, "never this model's reasoning" (`:12-14`).
   - A screenshot of an earlier turn becomes the text "[A screenshot from
     an earlier turn, not kept.]" (`:21`, `:32-34`).
   - The key is the pair of thread and bot (`openai-chat.ts:436`). The
     commit text of `76bc99a4c`: "Thread ids may coincide across bots". At
     `fa1a92378` the key was the thread only.
   - The limits are 256 conversations and 64 MiB of kept turns. Past 64 MiB
     the turns of the conversations used longest ago go back to text only
     (`openai-chat-replay.ts:18-20`, `:96-101`). The limit of 24,000 extra
     bytes is gone.
   - The recall block of a turn is now sent again as it was sent
     (`server/contracts.ts:131-133`, `openai-chat.ts:449`). Before, a replay
     left it out.
   - All of it is in memory. A restart loses it, and the next request
     misses the cache one time.
   - Sections: 1 (item 5), 3.3 (points 2 and 8), 4.5 (the row "Chat
     delivered text"). Problems: it fixes a case of 13 (each request paid
     its whole prompt again). The key of `76bc99a4c` closes a case of 5:
     with a thread key alone, a bot could get text that another bot sent.
     Inferred from the commit text, not tested.
2. **A transcript that the server rebuilds for an engine that replays the
   history cuts at fixed points** (`05f3a389a`).
   - `selectReplay` takes `stable`. The replay starts at one of a fixed set
     of cut points, half the bounds apart, counted from the start of the
     conversation. So a conversation that grows sends the same start until
     half of its replay must go at one time (`server/context-rebuild.ts:180-198`,
     `:208`, `:242`).
   - Only an engine that replays natively gets it. Its byte budget is 2
     bytes for each token of the context window (at least the default), with
     no limit on the number of messages
     (`server/host/resume-check.ts:12`, `:41-44`).
   - Sections: 3.9 (point 2). Problems: 13 (the prompt cache).
3. **The chat driver waits for more MCP servers before its first request**
   (`05f3a389a`, `d92aa550c`).
   - A local model waits for every server. Another model waits for the
     servers that the bot listed tools from in its last turn
     (`openai-chat.ts:557`, `:839`; `chat-mcp-tools.ts:117`, `:803-810`).
     The reason in the code: "a server joining mid-turn makes a local hybrid
     model (Qwen3.6) read all of it again, minutes per step"
     (`openai-chat.ts:554-555`). The list of servers is kept for each bot,
     in memory (`openai-chat.ts:176`, `:464`).
   - A configured server that joins in the background and starts through a
     package runner (`uvx`, `npx`, `bunx`, `pipx`, `pnpm`, `uv`) gets 120 s,
     the time of its start check (`server/mcp-start-time.ts:3-8`,
     `chat-mcp-tools.ts:826-829`). Before, it got 8 s, and a slow package
     "never reached an openai-compat bot" (commit text of `d92aa550c`).
   - Sections: 3.7 (Chat API, items 1 and 2), 4.5 (the row "Chat MCP
     start"). Problems: `d92aa550c` fixes a case of 11 (a server that its
     check passed never gave its tools). The wait of a local model adds a
     risk of 16: one slow server delays the first request of the turn, up
     to its start limit. Inferred.
4. **Pi refuses a steer until the turn's own prompt is accepted**
   (`54588180f`). A steer that came to a new Pi process before its prompt
   "started its own run". Pi then refused the prompt as "Agent is already
   processing", and the queued turn was lost (commit text). Now
   `promptAccepted` is set when Pi answers the prompt, and a steer before it
   returns `refused`, so the server keeps the words in the queue
   (`server/drivers/pi.ts:442`, `:537-538`, `:872`). Sections: 3.8 (the
   table). Problems: it fixes a case of 2 and of 7.
5. **A number in an error text is not read as a status** (`09800c87c`).
   When a text has an explicit HTTP status ("(status 503", "HTTP 503",
   "API Error: 503"), each other 400, 401, 402, 403, 404 or 422 in it
   becomes "?" before the terminal patterns run
   (`server/drivers/retry.ts:110-118`, `:202`, `:208-210`, `:218-220`). So
   "HTTP 429: retry after 400 seconds" is `rate_limited` and is sent again.
   Before, it was a terminal `invalid_request`. A text with no explicit
   status does not change. The lines after `retry.ts:109` moved 9 down:
   `classifyError` is `:200-227`, the negative-code rule is `:207`, and
   `mayResendTurn` is `:232-236`. Sections: 3.1 (point 10), 4.5 (the row
   "Claude retry"). Problems: no row names it. The verdict still comes from
   words (see P861 of the plan).
6. **Codex rebuilds a thread that another Codex process holds**
   (`9a8edf9b2`). The comment: codex-cli 0.167.0 "takes a cross-process
   writer lock on a loaded thread" (`server/drivers/codex-errors.ts:15-17`).
   - A `thread/resume` that fails with "already has an active writer"
     rebuilds one time from the recovery text, like a missing thread
     (`codex-errors.ts:164-169`; `server/drivers/codex.ts:1280-1290`).
   - `session.started` gets `rebuilt: true`, and the notice is
     `busySessionNotice`: "Codex could not reopen this conversation's
     session because another Codex app or process still has it open, …"
     (`codex.ts:1326-1327`; `server/resume-recovery.ts:48-50`).
     `sessionRebuildNotice` chooses one of three notices, the busy one
     first (`resume-recovery.ts:57-61`).
   - With no recovery text, the turn fails with "This conversation is open
     in another Codex app or process … <product> did not stop the other
     run." (`codex-errors.ts:142-144`).
   - `ae5fa1ba7` (in the range) removed the import of
     `rebuiltSessionNotice` from `codex.ts`. It imports
     `sessionRebuildNotice` now.
   - Sections: 3.9 (points 7 and 8), 5 (item 4). Problems: 7 (a race with
     another process on one thread), 4 (a CLI change), and 2 (the notice
     says that earlier tool results did not carry over). Not verified: if
     the other holder can be a process that this server left behind.
7. **The own-login Codex home on Windows** (`9a8edf9b2` and `19250eabb`,
   net result).
   - `keepChatsOutOfCodexHistory` now returns `"isolated"`, `"person"` or
     `"unlinked"` (`server/drivers/codex-shared-home.ts:142`, `:149-169`).
     The driver ignores the value (`codex.ts:435`).
   - Windows refuses a file link without Developer Mode. A refused link of
     `auth.json` writes one log line, and the turn runs in the person's own
     home: "this turn uses your own home and its chats keep reaching your
     Codex history" (`codex-shared-home.ts:155-159`).
   - The chat shows no notice of this. Only the log line says it.
   - Sections: 4.3 (the row of the own-login home), 8.1 (row 15), 8.3
     (P504). Problems: 15 (on Windows without Developer Mode, each
     own-login turn reads the person's `AGENTS.md`) and 3.
8. **An old Codex without `thread/inject_items`** (`8f34cdf1a`). The error
   "unknown variant `thread/inject_items`" now also gives "This Codex
   version cannot update bot instructions in a resumed session. Update
   Codex and retry", before the prompt is sent
   (`server/drivers/codex-instructions.ts:123-124`). The fake app server
   has the mode `instructions-unknown-variant`
   (`server/testing/fake-codex-app-server.ts:787`, `:795-799`). Sections:
   3.10 (instructions, point 2). Problems: it fixes a case of 4.
9. **Codex in a bot box with a seccomp filter** (`512d24d38`). The filter
   refuses `mount()`, so Codex's own bubblewrap failed each shell command
   (commit text). In such a box, Ask is `untrusted`, Auto stays
   `on-request`, and the turn asks for `externalSandbox`
   (`server/drivers/codex-mcp-mount.ts:44-47`,
   `server/drivers/codex-approval-config.ts:61-82`, `:91-96`,
   `codex.ts:1240`). The Linux sandbox note is then empty
   (`codex-instructions.ts:21`). Custom mode does not change. Sections: 3.2
   (step 8). Problems: 9 (one level maps to two Codex settings), 5 (in a
   boxed Auto turn the box is the only limit; inferred).
10. **Codex puts the clock line last** (`c5be420bb`). "Codex names a
    ChatGPT-account session from the first line of its first user message"
    (`server/turn-clock.ts:50-52`). The text of `turn/start` goes through
    `withTrailingTurnClock` (`codex.ts:1329`, `turn-clock.ts:53-60`).
    Sections: 3.2 (step 11). Problems: 4 (a vendor behaviour).
11. **Antigravity restarts when its MCP bearer changes** (`be32e53f6`).
    "session/resume in a live process keeps the MCP registrations it opened
    first, so a rotated app bearer is still sent (HTTP 401)"
    (`server/drivers/antigravity.ts:202-204`). It now sets
    `restartOnMcpChange`, so a changed `sessionKey` closes the pooled
    process (`server/drivers/acp/core.ts:953-954`, `:959-969`). Sections:
    3.4 (point 1), 4.2. Problems: it fixes a case of 4 and of 5. It can add
    a case of 12: the computer gets a new bearer each turn
    (`server/index.ts:1676`), and Antigravity has an expensive cold start
    (`antigravity.ts:205-206`). So an Antigravity bot with a computer can
    start a new process each turn. Inferred, not run.
12. **Keep-warm for a custom Claude endpoint** (`d5d7a454f`, `f8bc11d08`).
    An endpoint has a new field `cacheKeepWarm`. It is stored only when
    true (`server/claude-endpoints.ts:32-33`, `:46`, `:159`, `:189-192`).
    Keep-warm now runs on a subscription sign-in, or on an endpoint with
    that field (`:68-83`, called at `server/index.ts:5172`). The person
    vouches for "a verified one-hour cache". No code checks it. No window
    control sets the field. The setting text still says "For Claude bots
    signed in with a subscription." (`src/locales/en.json:3326`). Sections:
    3.5 (keep-warm, point 1), 3.10 (endpoint, item 2), 4.4, 5 (item 2).
    Problems: 13 (a ping on a metered gateway costs money; the only guard
    is the stop at 10% writes), 6 (a rule widened).
13. **The context windows of a Claude gateway** (`197661372`, `028b3bcab`).
    The model read of an endpoint keeps the window that the gateway reports
    for each model, as `endpointContextWindows`
    (`server/agent-endpoint-models.ts:54-61`). The catalog of the endpoint
    uses it (`server/drivers/claude.ts:217`, `:544`, `:634`). A new address
    deletes the windows (`claude-endpoints.ts:194`). It keeps the old model
    list (`:188`). Sections: 3.10 (endpoint, items 2 and 4). Problems: no
    row names it.
14. **A Claude one-shot call can set an output limit** (`0897f8978`).
    `generateText` passes `maxOutputTokens`, and the call then sets
    `CLAUDE_CODE_MAX_OUTPUT_TOKENS` (`claude.ts:1775`, `:1783`, `:1939`).
    The chat driver sends `max_tokens` or `max_completion_tokens`
    (`openai-chat.ts:241`). Sections: 3.10 (background calls). Problems:
    none.
15. **The relay pattern of the byte budget** (`3fa9bc914`). The Local VM
    and VPS computer bridges now count as relayed servers
    (`server/drivers/session-tool-budget.ts:24`). Before, such a computer
    stayed unsized (about 112 KB), and the CLI dropped the largest tools.
    At `54a74441f` the reference still does not tell the bot which tools
    a session leaves out. Sections: 3.7 (two budgets, item 2). Problems:
    it fixes a case of 11. P598 stays open.

**Lines that moved in the range.** These cites of the body sections moved.
The code at the new line is the same, unless an item above says so. Each new
line was checked by its text at `54a74441f`.

| File | Cite in this file | At `54a74441f` |
|---|---|---|
| `server/drivers/openai-chat.ts` (cites at `42f86aefd`, the same at `fa1a92378`) | `:145-146`, `:192`, `:202-205`, `:207-208`, `:220-221`, `:430` | `:144-145`, `:147`, `:157-160`, `:162-163`, `:179-180`, `:386` |
| | `:479-509`, `:512-513`, `:608`, `:613-614`, `:622-629`, `:630-632` | `:437-452`, `:455-456`, `:549`, `:556-557`, `:565-572`, `:573-575` |
| | `:764-791`, `:778-781`, `:791`, `:798-880` | `:711-739`, `:725-728`, `:739`, `:746-829` |
| | `:886-924`, `:887`, `:891-897`, `:899`, `:905-916`, `:918-922` | `:835-876`, `:836`, `:841-847`, `:851`, `:857-868`, `:870-874` |
| | `:952`, `:956-961`, `:964-969`, `:966`, `:967-968` | `:904`, `:908-913`, `:916-921`, `:918`, `:919-920` |
| `server/drivers/chat-mcp-tools.ts` (cites at `238f2c67e`) | `:77-100`, `:83`, `:98-100`, `:161` | `:80-103`, `:86`, `:101-103`, `:167` |
| | `:206-219`, `:209`, `:270-321`, `:279`, `:288-294`, `:317-318`, `:323-325` | `:212-225`, `:215`, `:276-327`, `:285`, `:294-300`, `:323-324`, `:329-331` |
| | `:584-585`, `:594`, `:604`, `:620`, `:690`, `:769`, `:778-779` | `:590-591`, `:600`, `:610`, `:626`, `:696`, `:775`, `:784-785` |
| `server/drivers/retry.ts` | `:191-216`, `:196`, `:222-226` | `:200-227`, `:207`, `:232-236` |
| `server/drivers/codex.ts` (lines after `:1290` moved 4 up; the file has 1,573 lines) | `:1255-1320`, `:1280-1294`, `:1321-1331`, `:1322-1323`, `:1330-1331` | `:1255-1316`, `:1280-1290`, `:1317-1327`, `:1318-1319`, `:1326-1327` |
| | `:1336-1350`, `:1351-1363`, `:1361-1363`, `:1361-1362` | `:1332-1346`, `:1347-1359`, `:1357-1359`, `:1357-1358` |
| `server/drivers/codex.test.ts` (4,883 lines; cites of section 6) | `:188-243`, `:189`, `:823`, `:837`, `:879`, `:927`, `:954`, `:1220` | `:189-244`, `:190`, `:824`, `:838`, `:880`, `:928`, `:955`, `:1254` |
| | `:1851`, `:1869`, `:2415`, `:2659`, `:2696-2760`, `:2801`, `:2819`, `:2892-3020` | `:1966`, `:1984`, `:2530`, `:2774`, `:2811-2875`, `:2916`, `:2934`, `:3007-3135` |
| | `:3022-3080`, `:3093`, `:3157`, `:3317`, `:3605-3837`, `:3839-3915`, `:3932-3964`, `:4404-4652`, `:4420` | `:3137-3195`, `:3208`, `:3272`, `:3432`, `:3720-3952`, `:3954-4030`, `:4047-4079`, `:4522-4770`, `:4538` |
| `server/testing/fake-codex-app-server.ts` (1,322 lines) | `:802-821` (the `turn/steer` case) | `:804-823` |
| `server/drivers/codex-shared-home.ts` (169 lines; test 343) | `:141-159`, `:148-155` | `:149-169`; `:152` (the early returns) and `:155-163` (a failed link or home) |
| `server/claude-endpoints.ts` (202 lines; test 256) | `:48-53`, `:93-145`, `:96-100`, `:157-158` | `:51-56`, `:113-165`, `:116-120`, `:178-179` |
| `server/context-rebuild.ts` (267 lines) | `:184-190` | `:204-213` |
| `server/drivers/pi-mcp-extension.ts` (799 lines; cites at `238f2c67e`) | `:21`, `:85`, `:107`, `:230`, `:247` | `:23`, `:93`, `:119`, `:246`, `:270` |
| `server/config.ts` | `:264-268`, `:586-587` | `:248-252`, `:550-551` |
| `server/request-auth.ts` (cite at `e1cc6a290`) | `:349-350` | `:358` |
| `server/routes/instances.ts` (cites at `e1cc6a290`) | `:76-83`, `:133` | `:76-85`, `:135` |
| `server/index.ts` (keep-warm) | `:5156-5165` | `:5166-5173` |

File sizes that changed: `server/resume-recovery.ts` 61 lines,
`server/drivers/codex-errors.ts` 169, `server/drivers/codex-mcp-mount.ts`
82, `server/drivers/codex-instructions.test.ts` 228,
`server/routes/own-mcp-http.ts` 132 (`af71d3169`). `server/drivers/claude.ts`
still has 1,954 lines: each change of the range is in place, so no cite of
it moved.

The writer checked these commits of the range. They touch a file that this
file cites, but they change no statement of this file:

- `7c2ed6857`, `02451863a`: the screenshots of our own computer and browser
  tools stay with the model and do not go on the reply
  (`claude.ts:1321`, `:1433`, `:1460`; `codex.ts:416`, `:478`). See
  [`acp-core.md`](acp-core.md).
- `c639a6fa2`, `ee822b57e`: a restored queue keeps its first order after a
  restart (`server/steer-queue.ts`). See
  [`queue-and-steer.md`](queue-and-steer.md). The sentence of section 2
  "`server/steer-queue.ts` (325) did not change" was true at `42f86aefd`.
  These two commits changed the file in this range.
- `eb5eabc5f`: the remote MCP client refuses a legacy SSE endpoint on
  another origin (`server/mcp-http.ts:387-394`). `mcp-http.ts:264` does not
  move.
- `e5843ea27`, `ec39f5a5f`: Pi is a full MCP Apps client. Only lines moved.
- `6d28d7a72`, `8ad9b18ed`, `dcb1fdc11`: tool schemas for Gemini.
  `server/tool-list-budget.ts:17` does not move.
- `101bdc104`: MiniMax has no tool count limit
  (`server/tool-count-limit.ts:122-126`). The cited `:82-120` does not move.
- `62f14341f`, `3192c1128`, `ce17166c5`, `80d569e28`, `a4d0bd238`: custom
  request headers, masked secrets and the model of a background call of the
  chat driver. See the chat driver research.
- `b14f59343`: a server marked `local` counts as a local model for the
  agents bridge. This is one more check by driver kind
  (`server/agents-bridge-switch.ts:46`). See 8.3 (P250).
- `8c0b3a33d`: room turns of one bot in different room threads run at the
  same time. `server/routes/bot-messages.ts` changed only in place. See
  [`engine-process-lifecycle.md`](engine-process-lifecycle.md).
- `3ffcd56eb`: the check-back test also calls `coordinate_bots`.
- `7fb0a141b`: a new section of the provider page on soundtracks in a Codex
  chat (`apps/docs/content/docs/providers/troubleshooting.mdx:48-65`). The
  cited `:37-46` does not move.
- `b57f40e4d`: the fake Claude CLI gives no made-up usage for a failed title
  call.
- `4fbe7f544`, `778262b8f`, `1f9de187b`: only lines of `request-auth.ts` and
  `routes/instances.ts` moved (see the table).

## Changes up to `eb9059671` (v0.1.193)

This section reads the range `b73c43d5e..eb9059671` (batch 19). The tag
v0.1.193 is commit `eb9059671`. Each line number in this section is at
`eb9059671`. The commits from `54a74441f` to `b73c43d5e` are not read for
this file. But `git diff 54a74441f b73c43d5e` is empty for
`server/turn-context.ts`, `server/delta-context.ts` and
`server/drivers/retry.ts`, so the lines at `54a74441f` are the base of this
section. `server/index.ts` was read as a diff, and at `:6923-6945` and
`:7712-7740`. The problem numbers are the rows of section 5 of
[`../changelog.md`](../changelog.md), counted 1 to 17 in the order of its
table.

1. **A turn that a teammate result wakes is a continuation** (train Z1,
   `52e796a492`, v0.1.193). Commit subjects: "treat teammate results as
   continuations when replaying context" and "restore teammate context
   after an engine switch".
   - `beginTurn` gives `continuation: opts?.coordination?.resumed` to
     `buildTurnContext` (`server/index.ts:7719`), to the replay form of the
     recovery text and to `buildRecoveryText` (`:7729`, `:7730`), and to
     `withUnseenMessages` (`:7734`).
   - `TurnContextInput` has `continuation?` (`server/turn-context.ts:18`).
     `CONTINUATION_HEADER` is "[Current continuation:]" (`:50`), next to
     `USER_MESSAGE_HEADER` "[Now reply to the user's latest message:]"
     (`:49`).
   - `buildRecoveryText` ends with the continuation header when
     `continuation` is set (`:63`).
   - In `buildTurnContext`, `continuing` is now `postFold` (`:82`). An
     inline replay ends with the continuation header when `continuation`
     or `postFold` is set (`:92`). The first line of the replay and the
     text after the header do not change (`:83`, `:88`).
   - `withUnseenMessages(block, text, continuation = false)` ends the
     unseen messages with "[End of those messages. Current continuation
     follows.]" when `continuation` is set (`server/delta-context.ts:129-133`,
     `:131`).
   - So a rebuilt, replayed or delta turn that a teammate result woke is no
     longer framed as a reply to the person. The headers are constants, and
     the history comes from the store.
   - Sections: 3.9 (point 1). Problem: none (a judgment call), inferred
     from the commit subjects.
2. **The request line of a coordinated turn is replayed as a delivered
   teammate message** (train Z1). In `directContext`
   (`server/index.ts:6923-6939`) a `roomRequest` line in the phase
   "request" now has the role `user` (`:6928`), always goes through
   `peerReplayText` (`:6933`; the name falls back to "unknown teammate"),
   and is always kept (`:6936`). `peerReplayText` (`:6941-6944`) wraps it
   in `peerLineText(name, note + "\n" + text, "delivered")` (`:6943`). That
   form has a "delivered earlier" note and a JSON-encoded body
   (`server/peer-provenance.ts:179-183`). So the text of a teammate in a
   rebuilt context stays marked as data from a teammate. Sections: 3.9
   (point 2). Problem: none (a judgment call), inferred from the commit
   subjects.
3. **The phone MCP server is the same on each turn** (train Z1). The
   server mounts it whenever the bot could use the owner's phones
   (`server/host/phones.ts:138-145`), and its `tools/list` is the same on a
   turn of the owner and on a turn of a teammate
   (`server/phones/rpc.ts:24`, `:40-41`; `server/phones/host.ts:83-89`,
   `:126-129`). Each call is still checked for its own turn. The commit
   text: a mount that changed between a turn of the person and a teammate
   report changed the Claude launch contract. Then the driver started the
   engine again with `--resume` and wrote the whole conversation into the
   prompt cache again. Sections: 3.5 (the key of a warm Claude process,
   `claude-spawn-contract.ts:4-35`). The driver did not change. Problem:
   13.
4. **An API key at its spend limit is a usage limit** (`a224fc748b`,
   v0.1.193). `USAGE_LIMIT` also matches "reached your (specified)? (API)?
   usage limits" (`server/drivers/retry.ts:55`, doc comment `:52-54`). Its
   `quota` row (`:70`) comes before the `400` row (`:75`), so Anthropic's
   HTTP 400 for a spend limit is `quota`, not `invalid_request`. The lines
   after `retry.ts:54` moved 1 down: `classifyError` is `:201-228`, the
   negative-code rule is `:208`, and `mayResendTurn` is `:233-237`.
   Sections: 3.1 (point 10), 4.5. Problem: 4 (a provider text).
   [`recovery-and-pausing.md`](recovery-and-pausing.md) has the take-over.
5. **The "outcome unknown" line of a shell time-out** (`c08ab31bbb`).
   `server/shell-timeout-hint.ts` leaves the line out only for a simple
   `find /` with at most `-name` or `-iname` (`:6`, `:18`, `:21`). Before,
   any scan of the whole disk left it out. This file cites the file only
   in section 2. No statement changes.

**Lines that moved.**

| File | Cite at `54a74441f` | At `eb9059671` |
|---|---|---|
| `server/turn-context.ts` (99 lines) | `:39-42`, `:74-75`, `:84` (`238f2c67e`) | `:41-44`, `:83`, `:92` (the header code changed) |
| | `:61-81`, `:67-91` (the whole of the two functions) | `:52-67`, `:73-99` |
| `server/drivers/retry.ts` | `:200-227`, `:207`, `:232-236`, `:110-118` | `:201-228`, `:208`, `:233-237`, `:111-119` |

The writer checked the other files of train Z1. They change no statement of
this file.

## Changes up to `26a102f16` (v0.1.194, v0.1.195)

This section reads the range `eb9059671..26a102f16` (batch 20). The tag
v0.1.195 is commit `26a102f16`. Each line number in this section is at
`26a102f16`. `git tag --contains` gave the release of each commit. Four
reader subagents read the diffs, and the writer checked the key lines
against the code. The problem numbers are the rows of section 5 of
[`../changelog.md`](../changelog.md), counted 1 to 17 in the order of its
table.

1. **The Claude driver runs on the Claude Agent SDK** (`963b643762`,
   v0.1.195). The dependency is `@anthropic-ai/claude-agent-sdk` 0.3.321
   (`package.json:101`).
   - The driver never installs the binaries that the SDK bundles. It starts
     the person's own CLI through the SDK's `spawnClaudeCodeProcess` hook
     (`server/drivers/claude-sdk.ts:1-5`, `:57-74`). A failed load of the
     SDK is not cached, so the next turn tries again (`:25-37`).
   - Each thread has one long-lived `sdk.query()`. Its prompt is a
     `ClaudeInput` queue that stays open for steers and the next turn
     (`claude-sdk.ts:77-116`, `server/drivers/claude.ts:482-483`).
   - SDK options replace most CLI flags. `extraArgs` carries only
     `restricted`, `replay-user-messages`, `autocompact` and `mcp-config`
     (`claude.ts:697`, `:701`, `:713`, `:723`, `:1011-1012`). The system
     prompt is `systemPrompt: {type: "preset", preset: "claude_code",
     append}`, with `snapshot: false` when the CLI renders the prompt fresh
     (`:869`). So the system prompt file is gone.
   - The settings and the MCP config are 0600 files in one private folder
     `omb-claude-*`, named on argv by path (`:924-933`).
   - The launch key now hashes `keyedLaunchOptions` and adds
     `questions: allowsQuestions` (`:873-889`, `:1782-1790`).
   - A `for await` loop reads the messages into `handleMessage`
     (`:1147`, `:1385-1395`). A failed read ends with "its messages could
     not be read" (`:1385-1395`).
   - The driver waits for the SDK's `initializationResult` before it
     writes. The limit is `CLAUDE_START_MS`, 5 min, and the error is
     "starting up timed out" (`:293`, `:1039-1049`). `writeUser` waits for
     that start and refuses a write after Stop or after the turn changed
     (`:618-634`).
   - The first write is not awaited. A failed first write settles the turn
     with `stdin_write_failed` and closes the session (`:1546-1556`).
   - `dispose` closes the sessions before it stops the active turns
     (`:1764-1774`).
   - Sections: 1, 3.1, 3.5, 4.1, 4.3, 4.5. Problem: 4 (an engine CLI that
     changes), inferred from the commit subject.
2. **Stop pauses the CLI first** (`963b643762`, v0.1.195). Release note,
   in our words: Stop pauses Claude Code and does not close it. If it does
   not stop within 10 seconds, it is closed as before.
   - `interrupt` sets `stopRequested`, pauses the asks and closes the
     elicitations (`claude.ts:1561-1569`).
   - A turn whose message did not go out yet settles as `interrupted` at
     once, and the process stays (`:1570-1571`).
   - A held result, a dead child or a closing session stop the process at
     once (`:1577-1578`).
   - Else the driver calls `query.interrupt()` and arms
     `INTERRUPT_SETTLE_MS = 10_000`. When the timer fires, it closes and
     stops the session (`:296`, `:1579-1581`). A CLI that never started up
     is stopped at once (`:1583`).
   - The `result` of a stopped turn books its cost and settles the turn as
     `interrupted` (`:1308-1312`).
   - `sendTurn` waits for that settle before its busy check: 10 s plus
     15 s, then up to 15 s more for a closing session (`:673-674`,
     `:1586-1590`).
   - The stop of the process did not change. When the kill of the tree is
     not confirmed and the root is alive, "A live root keeps the
     verified-stop wait" (`claude.ts:566-571`). So a root that never closes
     still keeps the turn open (P65). The new part is the 10 s limit before
     the kill. Sections: 3.1 (point 11), 8.1. Problem: 1.
3. **Nothing that the CLI sends after Stop is shown** (`8b015a5728`,
   v0.1.195). After Stop, `assistant` and `stream_event` messages are
   dropped, and the ids of their `tool_use` blocks are recorded
   (`claude.ts:1157-1161`). A later `tool_result` for one of those ids is
   skipped too (`:1282`). Sections: 3.1 (point 8). Problem: none (a
   judgment call).
4. **Questions and approvals are in-process** (`963b643762`,
   `8b015a5728`, v0.1.195). The permission broker socket and the permission
   proxy are gone. [`question-cards.md`](question-cards.md) has the card
   side.
   - `canUseTool` is installed in every mode (`claude.ts:1014`). The
     question tool `ask_user` is an SDK MCP server `ogb` in the same process
     (`:1013`, `server/drivers/claude-asks.ts:25-26`, `:140-161`).
   - A person or project MCP server named `ogb` is skipped (`claude.ts:794`,
     `:802`).
   - The comment says "Questions (ask_user) work in every mode; Full access
     skips approvals, not questions" (`:814-815`).
   - At `settle` the asks pause with the system reply
     (`session.asks?.pause()`, `:1107`). The replies are "<product>: the
     turn is ending — wrap up." for a question and "<product>: the turn
     ended" for a permission (`claude-asks.ts:31-35`).
   - After Stop, a new ask sees `isActive` false (`claude.ts:960-961`).
   - Sections: 3.6 (point 9), 3.7, 4.3. Problem: 9.
5. **The keep-warm fork and the warm summary run on the SDK**
   (`963b643762`, v0.1.195).
   - `KeepWarmContract` now holds `executable`, `options`, `cwd`,
     `system`, `mcpServers`, `settings`, `toolScope` and `hookTokenDir`
     (`server/drivers/claude-keepwarm.ts:32-45`).
   - The fork is the SDK options `resume`, `forkSession: true` and, for a
     ping, `persistSession: false` (`:48-59`).
   - In the fork, `ogb` is listed with no answerer, because the prefix of
     the turn holds it (`:166-167`). `canUseTool` denies each call with
     "<product> keep-warm ping: no tools" (`:173`). The deny hook is still
     written (`:155-157`), and the `OMB_HOOK_*` variables are still removed
     (`:162`).
   - The fork runs through `runClaudeOnce`, which stops the tree at the
     timeout or the abort (`:168-177`, `claude-sdk.ts:133-219`). An
     aborted ping still returns `ok: false` (`claude-keepwarm.ts:179`). So
     the gap of P251 stays.
   - Sections: 3.5, 4.1, 8.1. Problem: 13.
6. **Prestart reconnects through the SDK** (`963b643762`, v0.1.195). The
   reconnect is the SDK's `reconnectMcpServer`, answered once the server is
   connected and listed (Claude Code 2.1.321,
   `server/drivers/claude-prestart.ts:1-6`). It still waits 3 s for each
   server (`:10`). An error that matches `/unsupported/i` turns prestart off
   (`:36-37`). Sections: 3.5. Problem: none.
7. **Background calls run on `runClaudeOnce`** (`963b643762`, v0.1.195).
   `generateReview` and the one-shot text calls start a short query of
   their own (`claude.ts:1644-1690`). `runClaudeOnce` ends at the `result`,
   then waits 3 s for the process and kills it (`claude-sdk.ts:199-202`,
   `:214-217`). Sections: 3.10. Problem: none.
8. **The person's own Claude hooks can reach a bot** (`5ffaf742b3`,
   v0.1.194). `OMB_CLAUDE_USER_HOOKS=1` adds the person's own hooks to a
   turn whose settings sources are project only. Only the server's own
   process env turns it on, never an engine's saved env. A guest never
   gets it (`claude.ts:839-845`, `server/drivers/claude-hooks.ts:35-54`).
   Sections: 4.4, 8.1. Problem: 15.
9. **The update notice asks for 2.1.285 only while tool search is on**
   (`5d0fc31c64` and `688e846e1d`, both v0.1.194). `5d0fc31c64` adds the
   floor `CLAUDE_TOOL_DEFER_FLOOR` 2.1.285 and a notice for Claude Code
   2.1.267 to 2.1.284 (`server/drivers/claude-cli-version.ts:33`,
   `:45-73`). `688e846e1d` shows that notice only while tool search is on.
   The driver passes the tool search state (`claude.ts:1632`). An unknown
   version still counts as supporting every flag
   (`claude-cli-version.ts:40-42`). Sections: 5 (point 7), 8.1. Problem: 4.
10. **Secret scrubs drop each letter case of a name** (`29c1044b86`,
    v0.1.194). `stripCredentialEnv` compares names in upper case, because a
    copied Windows env keeps the case of each variable
    (`server/credential-env.ts:69-75`). Claude, Codex and the ACP core call
    it (`claude.ts:130`, `server/drivers/codex.ts:228`,
    `server/drivers/acp/core.ts:342`). Sections: 3.10. Problems: 3, 5.
11. **Team Cloud: a Claude subscription sign-in is each person's own**
    (`680813cc4b`, `91420a8c69`, `7e4292ccca`, v0.1.194 and v0.1.195). On
    a Team Cloud the driver strips `CLAUDE_CODE_OAUTH_*`
    (`claude.ts:109`, `:124`, `:165`). The own sign-in gate refuses a turn
    or a prestart with no own sign-in, and its text calls throw
    (`server/engine-homes/own-claude.ts:141-146`, `:150`, `:160-174`).
    Sections: 3.10. Problem: 5.
12. **The steering engine and the Cursor engine are retired**
    (`08555d2757`, `b9f47c2692`, v0.1.194). Release note, in our words: the
    two engines become one SDK engine, with no approval cards, and old
    setups do not move over.
    - `server/drivers/acp/grok.ts` and `server/drivers/acp/cursor.ts` are
      gone. `server/runtime/capabilities.ts` has one new kind row in place
      of the two old rows.
    - The new engine is the SDK coding engine in
      `server/drivers/grok-build/`. It is an SDK agent in an engine process
      of its own that speaks ACP, so the ACP runtime drives it
      (`server/drivers/grok-build/driver.ts:1-2`).
    - Its steer is the `prompt` kind, with a `folded` test on the reply
      (`driver.ts:137-141`). Nothing writes a follow-up setting into a
      config file, so P605 is overtaken.
    - "The SDK raises no approval requests" (`driver.ts:63`). So the driver
      sets `localComputerMcp = false` (`:203-204`). Its support object has
      no `askTool`. (changed in v0.1.196: the engine controls this
      computer on a Full access turn only. See "Changes up to
      `68e42e6e61`", item 2.)
    - (changed in v0.1.196) The steering engine came back with the same
      code, and its follow-up write came back with it. See "Changes up to
      `68e42e6e61`", item 1.
    - Sections: 3.8, 6, 8.2 (P605), 9. Problem: 6 (a feature added then
      reversed), inferred.
13. **Plans show in the chat** (`6d3cc08439`, v0.1.195).
    - Codex starts the app server with `CODEX_PLAN_TOOL_ARGS`
      (`codex.ts:436`, `server/drivers/codex-tool-surface.ts:18-19`,
      codex-cli 0.172.0). A `turn/plan/updated` notification becomes an
      `item.started` named "update_plan" with the item id `plan-<id>`
      (`codex.ts:1080`). `planChanges("step")` reads it (`:860`).
    - Claude's TodoWrite item carries a `todoChecklist` (`claude.ts:1257`).
    - Sections: 3.10. Problem: none.
14. **Codex custom MCP servers go in the thread config** (`b13a408317`,
    v0.1.195). "Windows caps a command line at 32,767 characters, about 40
    proxied URL servers, so a bot's own servers go in the thread's config".
    The keys merge with the command line per key (codex-cli 0.172.0,
    `server/drivers/codex-mcp-mount.ts:12-15`). The driver builds
    `customMcpConfig` and passes `threadConfig` (`codex.ts:449`, `:502`,
    `:536`, `:1212`, `:1257-1258`, `:1294-1295`). The same commit sets
    `MAX_MCP_SERVERS_TOTAL = 100` (`server/mcp-registry.ts:117`). Sections:
    3.7. Problem: 3.
15. **Tool search for each Codex server** (`dfd5e0fe70`, v0.1.195). "Codex
    turns on a ChatGPT plan or a direct endpoint carry no hosted
    tool_search". So each server outside a core set gets our own search
    (`server/drivers/codex-tool-search.ts:1-4`, `:19`, `:22`). The core set
    is `agents`, `computer`, `browser`, `composio` and our own apps
    (`:19`). The driver calls it at `codex.ts:447`. Sections: 3.7, 8.1.
    Problem: 11.
16. **The Codex receipt keeps the roster apart, and a compaction resets
    it** (`8c372723c1`, v0.1.194). Release note, in our words: Codex bots
    no longer start a new session after a few team edits.
    - The receipt has `roster`, `launchedInstructions`, `launchedRoster`
      and `launchedLength` (`server/drivers/codex-instructions.ts:32-41`).
    - The roster section is taken out before the digest, so a roster change
      rides as a note in the turn (`:166`, `codex.ts:1318`, `:1322`). A
      receipt of the old form with an equal full digest counts as unchanged
      (`codex-instructions.ts:175`).
    - A `contextCompaction` item calls `noteCodexCompaction` (`codex.ts:1042`,
      `codex-instructions.ts:131`). The epochs are in memory, at most 2,000
      (`:68-79`).
    - `CODEX_INJECTED_CHAR_LIMIT` is 85,000 (`:60`), and the overflow check
      is at `:179`.
    - Sections: 3.10, 4.5. Problem: 8 (inferred).
17. **ACP prompt notes and quiet hints** (`48ded2b7d6`, `2e921f6962`,
    v0.1.194). `AcpSupport` extends `QuietHints` (`acp/core.ts:97`). An
    adapter can add a `promptNote` to each prompt (`:1293`) and name its
    open connection with `quietConnection` (`:1300`). Antigravity tells the
    model not to hold turns open (`server/drivers/antigravity.ts:71-72`,
    `:227-228`). Sections: 3.4. Problem: 1.
18. **The keep-warm stop reason** (`5ffaf742b3`, v0.1.194). A busy bot
    whose cache goes cold now ends the window with "the bot stayed busy
    until the cache went cold" (`server/cache-keepwarm.ts:145`). The window
    deadline still ends with no reason (`:146`). A failed turn, or a turn
    below 50,000 tokens, keeps the reason of the last stop (`:166-175`).
    Sections: 3.5, 5 (point 1). Problem: none.

**Lines that moved.** Only the cites that the section "Changes up to
`eb9059671`" pins at `eb9059671` move. `server/index.ts` lost 7 lines
before them.

| File | At `eb9059671` | At `26a102f16` |
|---|---|---|
| `server/index.ts` | `:7719`, `:7729`, `:7730`, `:7734` | `:7712`, `:7722`, `:7723`, `:7727` |
| | `:6923-6939`, `:6928`, `:6933`, `:6936` | `:6916-6932`, `:6921`, `:6926`, `:6929` |
| | `:6941-6944`, `:6943` | `:6934-6937`, `:6936` |

The other files of that section did not change in the range:
`turn-context.ts`, `delta-context.ts`, `retry.ts`, `peer-provenance.ts`,
`shell-timeout-hint.ts`, `server/phones/*` and `server/host/phones.ts`.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This file has no section for v0.1.196 or v0.1.197. So this section reads
the range `26a102f16..68e42e6e61`, v0.1.196 to v0.1.198, but only for the
facts that other research files sent here. It is not a full read of the range. All lines are at
`68e42e6e61`, the tag v0.1.198.

1. **The steering engine is back** (`9364a21d41`, v0.1.196). The driver
   `server/drivers/acp/grok.ts` returned with the same code. It did not
   change from `2bd09a761d` to `68e42e6e61`. The SDK coding engine stays
   next to it.
   - The prompt steer reads `config.toml` on each turn
     (`acp/grok.ts:377-385`). Before each turn of a signed-in account, the
     driver writes `follow_up_behavior = "steer"` into that file
     (`:393-419`, called at `:643`). So item 12 of the section "Changes up
     to `26a102f16`" and section 3.8 are wrong on this point. P605 is in
     force again.
   - `server/drivers/acp/grok-steer.test.ts` is back.
   - The image hook `acceptsUnadvertisedImages` is back
     (`acp/grok.ts:257-262`, `:515`).
   - Sections: 3.8 (steer table and the steering engine), 6, 8.1, 8.2
     (P605), 9. Problems: 6
     (a feature added, then removed or reversed) and 15 (the write can
     reach the person's own `config.toml`, inferred).
2. **The SDK coding engine may control this computer at Full access**
   (`b1eed9b1cb`, v0.1.196). The driver record sets
   `localComputerFullAccessOnly: true`, with the comment "the SDK raises no
   approval requests, so nothing could ask the person before it controls
   their own computer" (`server/drivers/grok-build/driver.ts:170-171`;
   `:194-195` at `741b0e8684`).
   - The ACP core maps that field to the capability value `"full-access"`
     (`server/drivers/acp/capabilities.ts:17`). `localComputerAllowed`
     gives true for that value only at the Full access level
     (`server/local-routing.ts:16-19`). The ACP core checks the level
     again before it mounts the tool (`acp/core.ts:862`).
   - The patch `localComputerMcp = false` after `create` is gone. So the
     cites `driver.ts:203-204` in this file are wrong at `68e42e6e61`.
     P1404 changes (see the plan).
   - Sections: 3.10, 8.1, 8.2 (P1404). Problem: 9.
3. **The npm package ships the Claude Agent SDK** (`bd02156557`,
   v0.1.197). The published package now lists
   `@anthropic-ai/claude-agent-sdk` in its `dependencies`, because the
   server loads it by name at run time
   (`scripts/build-npm-package.mjs:54-60`). Item 1 of the section "Changes
   up to `26a102f16`" says that a failed load of the SDK is not cached.
   Inferred: before v0.1.197 an install from npm could fail that load on
   each turn. Sections: 3.1. Problem: none.
4. **Correction: the background calls of Claude** (`963b643762`,
   v0.1.195). `server/drivers/claude-background.ts` has 38 lines, not 42.
   - `backgroundCallOptions` builds the SDK options
     (`claude-background.ts:13-28`). It always turns off thinking and
     hooks (`:7`, `:21`). It sets no tools and no saved session only when
     the installed CLI accepts that flag (`:23-24`). It leaves out the MCP
     servers and the user settings only when the call is isolated and the
     CLI accepts the flag (`:25-26`).
   - Security invariant: on a self-hosted server whose box is on or
     required, a background call is always isolated, whatever
     `OMB_CLAUDE_INHERIT_USER_CONFIG` says (`backgroundIsolated`,
     `:30-38`, from `3ef5c5b61e`, v0.1.193). The comment says that a boxed
     bot can write `~/.claude/settings.json`, and a call that loads it
     runs its `apiKeyHelper` and hooks (Claude Code 2.1.321).
   - The call runs in a new empty folder `omb-claude-background-*`, with a
     limit of 60 s and 1 MB of output (`server/drivers/claude.ts:1644`,
     `:1650`, `:1655-1656`; `claude-background.ts:3`).
   - Sections: 3.10 (background calls), 2. Problems: 5 and 15.
5. **Which side jobs may start an agent process.** Six side
   jobs use only the one-off text call `generateText`: compaction, setup
   suggestions, the representative, the status reply, the skill burger and
   the thread title. The other jobs fall back to `generateMemoryText`.
   The comment says that `generateMemoryText` "starts a whole agent
   process" (`server/side-jobs.ts:109-116`). Codex and the ACP core give
   `generateMemoryText` (`server/drivers/codex.ts:1418`, `:1477`;
   `acp/core.ts:1406`, `:1459`). This rule is older than v0.1.194. Sections:
   3.10. Problem: none.
6. **A turn starts its own model-list refresh** (`8520873f20`, v0.1.198).
   At start-up on a small box, the model lists refresh one at a time. A
   turn does not wait in that queue. Its driver calls `startupRefreshNow`,
   which moves the refresh of that engine to the front
   (`server/startup-model-catalog.ts:157`, `:184`;
   `server/drivers/claude.ts:656`, `codex.ts:346`, `pi.ts:373`,
   `acp/core.ts:847`). Sections: 3.1. Problem: none.
7. **The engine gate on each turn** (`5cb1bf1b0d`, v0.1.198). `sendTurn`
   and an early start wait while an update replaces the program of the
   same engine kind. A Stop during that wait interrupts the turn as soon
   as it starts (`server/engine-gate.ts:79-107`).
   [`driver-contract.md`](driver-contract.md) has the details. Sections:
   3.1, 3.3. Problems: 1 and 17, inferred.
8. **The phone cite does not move.** `server/host/phones.ts:138-145`
   (point 3 of the train Z1 in the section "Changes up to `eb9059671`")
   is still right at `68e42e6e61`. Commit `84b22a70e8` (v0.1.198) changed
   only `ownerWrote` in that file (`:99-101`).

## Changes up to `741b0e8684` (after v0.1.198)

This section reads the range `68e42e6e61..741b0e8684`. It has no tag. It
reads the commits that change a path that this file cites. It is not a
full read of each commit. All lines are at `741b0e8684`.

1. **A bad reply from the harness is now an error** (`cc7ee66a61`). The
   tools of the agents MCP server reach the harness on the loopback
   routes `/api/internal/*` through `HarnessClient`. Before this commit, a
   2xx reply with a body that was not a JSON object (empty, broken JSON,
   `null` or an array) became the body `{}`, and the call succeeded. Now
   `apiResponse` throws "Harness returned an invalid JSON object (HTTP
   <status>)." (`server/drivers/agents-client.ts:44-48`). A refusal (not
   2xx) with such a body still gives `{}`, and `api` throws "HTTP
   <status>" (`:35`, `:49`).
   - The throw goes to `tools/call` of the agents server. That answers a
     tool result with `isError: true` and the text
     (`server/drivers/agents-mcp.ts:67-75`). The tool receipt records
     `ok: false` (`:73`).
   - Before, `attach_file` said "Attached the file (0 bytes)" on such a
     reply (`server/drivers/agents-call.ts:204-209`).
   - Only the agents server uses `HarnessClient` (`agents-call.ts:61`).
   - Inferred, not tested: the harness can do the action and then send a
     bad body. The tool now reports a plain failure, with no word that
     the action may have run, so the model can call it again. Proposal
     P1718 in [`../../plan/engine-turn-lifecycle.md`](../../plan/engine-turn-lifecycle.md).
   - Sections: 3.6. Problem: 2 (the same work done two times).
2. **A Claude ask on an aborted signal gets no card** (`b31aa2c54f`). When
   the SDK sends an ask whose signal is already aborted, the driver
   answers it at once with the system reply and opens no card
   (`server/drivers/claude-asks.ts:51`). Sections: 3.6 (item 9). Problem:
   9.
3. **Keep-warm** (`8a08cc1cba`, `7724310fa8`, `e0c9e88c80`).
   - A ping that read 0 and wrote 0 tokens is now a failed request, not a
     cold cache. The window tries again one time after 60 s. A second such
     ping ends the window. A warm ping or a real turn resets the count
     (`server/cache-keepwarm.ts:54`, `:146-153`, `:212`).
   - The busy check looks only at the thread of the ping and its group
     turn. A turn in another thread of the same bot no longer delays the
     ping (`cache-keepwarm.ts:67-72`; `server/index.ts:5166`).
   - Only a turn of kind `person` (or with no kind) that is not a routine
     run arms the window. Any other turn on the thread removes the target
     and cancels the window (`server/index.ts:5200`). A stopped window
     keeps its reason when no window is live (`cache-keepwarm.ts:223`).
   - Sections: 3.5 (keep-warm, items 2 and 3). Problems: 13.
4. **Over the tool budget, the person's servers move to a tool search**
   (`eff5af5beb`). For the native Antigravity CLI: when the session does
   not fit the byte budget, the person's own relayed servers are served
   through a tool search, largest first, until the session fits. Each
   such server lists only `search_tools`, `describe_tool` and `call_tool`,
   and records its whole list for the next session. The servers of the
   reference project and the connected apps (`CORE_SERVERS`) stay listed
   in full (`server/drivers/session-tool-budget.ts:29`, `:110-122`,
   `:156`). The server still writes only a log line (`:122`, `:125`).
   Sections: 3.7 (two budgets, item 2). Problem: 11.
5. **This computer below Full access** (`93a473ee5d`). For an engine with
   `localComputerMcp: "full-access"`:
   - A sticky place "This computer" (from the bot's Works on setting) on a
     turn below Full access no longer fails the turn. The mount is skipped
     and the turn falls back to Auto (`server/local-routing.ts:23-29`;
     `server/index.ts:8013`, `:9831`). An explicit pick of This computer
     still fails with `aiUnsupported`.
   - A change of model or approval level clears a sticky `computer:
     "local"`, and an explicit pick of This computer below Full access
     gets 400 (`server/routes/bot-patch.ts:655-675`).
   - The instance list now sends the raw value of the flag
     (`server/harness/registry.ts:736-739`).
     [`driver-contract.md`](driver-contract.md) has the details.
   - Sections: 3.6. Problem: 9.
6. **A widget press is always queued** (`81a5674fea`). A press while the
   bot is busy is no longer steered into the running turn. It becomes its
   own turn, ahead of the queued items of bots and assignments
   (`server/routes/bot-messages.ts:426`). Sections: 3.8. Problem: 2.
7. **Lines that moved.** The SDK coding engine sets
   `localComputerFullAccessOnly: true` at
   `server/drivers/grok-build/driver.ts:194-195`, not `:170-171`.
   `acp/capabilities.ts:17` did not move.

### Facts from the other readers of batch 24

The lead added these facts from the reports of the other readers of
this batch, and checked each cited line at `741b0e8684`.

1. **A widget press acts in a different way on an engine that can
   steer** (`81a5674fea`, found by the limits reader). A press goes in
   with `followUp: "queue"` (`server/routes/bot-messages.ts:426`).
   `admit` sets `chose: "queue"` only when the engine can steer
   (`server/admission.ts:106-107`), and person first waits only when
   `chose` is not set (`server/index.ts:7214`). So on an engine that
   cannot steer, a press can stop the running turn.
   [`queue-and-steer.md`](queue-and-steer.md) has the details and P1724.
2. **The compaction thrash guard** (`5ecb9efc12`, found by the
   tools-context reader). When an automatic fold does not shrink the
   context, the next automatic folds stop
   (`server/host/conversation-compaction.ts:118-123`). They start again
   only after Compact now, Start fresh, or a switch or rewind. A chat
   engine can then grow to its window. [`context.md`](context.md) has the
   details and P1726.

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads three commits of the range `741b0e8684..551b3a887f`.
`db1507639c`, `bfefcb28e6` and `8dfc8b0f8d` are in v0.1.199
(`e096d48b4c`). The section also records one old note and the line
moves. All lines are at `551b3a887f`.

1. **Antigravity now steers with a second prompt** (`db1507639c`).
   - The driver declares a steer of kind `prompt` with only a
     `supported` gate (`server/drivers/antigravity.ts:91-93`, `:231`).
     It has no `run` hook and no `folded` flag.
   - `supported` reads the `initialize` result. It is true only when
     `agentInfo.name` is "Antigravity ACP Server" and the version parses
     as 1.5.0 or later
     (`server/drivers/acp/antigravity-acp.ts:809-811`, `:834-845`).
   - The packaged `agy_acp_server` does not get the steer. The comment
     says that it restarts its reply and stops answering Stop (#7069).
     The code credits T3 Code (MIT) for the method (`:23-25`).
   - When `supported` is set, it is the only gate
     (`server/drivers/acp/steer.ts:189-192`). The doc comment says that
     the core asks it "before `enabled` and `capability`" (`:30-32`).
     The test shows that a `supported` that says no wins over
     `capability: midTurn` (`server/drivers/acp/steer.test.ts:163`).
   - The core sends the steer as a second `session/prompt` with the idle
     timeout (`server/drivers/acp/core.ts:1025-1031`). The steer method
     refuses images (`:1475-1476`).
   - After the running prompt answers, the core waits for each open
     steer, except after a Stop (`core.ts:1305-1306`). It emits usage for
     each answer, unless a `run` hook matches (`:1310-1316`). The last
     answer gives the stop reason (`:1318-1322`).
   - The prompt steer refuses when the running prompt has already
     answered (`steer.ts:144-166`, `:152`, `:160-163`). The server then
     queues the text (`server/index.ts:7177`, `:7214`).
   - `queueing` is static. It is true for each Antigravity instance
     (`server/drivers/acp/capabilities.ts:20`). On the packaged server or a
     CLI older than 1.5, each steer is refused and then queued.
   - Tests: `server/drivers/acp/hermes-steer.test.ts:196-199` now lists 10 drivers that do
     not steer, and `:206` checks Antigravity. Also
     `antigravity-native-cli.test.ts:468`, `:481`. The fake mode
     `agy-steer` ends the running prompt at once and ends the run on the
     steer prompt.
   - Inferred, not run: after the first steer, the running prompt has
     answered. So each later steer of the same run is refused and
     queued, not lost.
   - Open risk, not verified: Antigravity has no `run` hook. If the real
     CLI reports usage on both answers, the server can count usage two
     times.
   - Lead check: the turn usage of the host keeps only the last event,
     because each event replaces the value (`server/index.ts:6599-6600`).
     So a double count can occur only where a consumer adds the events,
     for example the usage trace (`server/usage-trace/recorder.ts:252-262`).
     Which branch Antigravity takes there is not verified.
2. **The first message starts its engine while the person types**
   (`bfefcb28e6`).
   - A blank chat makes its conversation before the first message. The
     store for these "prepared" conversations is
     `server/prepared-threads.ts` (86 lines, read completely).
   - A prepared conversation that nobody uses goes after 15 min
     (`:8-9`). At most 8 wait at a time, and a new one past 8 retires the
     oldest (`:10-11`, `:46-50`).
   - `retire` keeps a conversation that has a message or is busy
     (`:32-42`). `restore` at start removes each conversation that a
     previous run left (`:72-82`). The server sweeps every 60 s
     (`server/index.ts:12097`).
   - The list is `prepared-threads.json`, written 0600 with
     `durable: false`. A write error is ignored (`:28-31`). Inferred, not
     tested: after a failed write, a restart cannot remove a stale empty
     conversation.
   - The routes are in `server/routes/tasks.ts`. A prepare needs a
     `sendId` (`:237`). It answers 200 `{prepared: null}` when prestart is
     not allowed (`:213-216`) and 201 when it made one (`:268-271`). The
     first send lands in it (`:249-251`). DELETE removes it
     (`:207-208`).
   - The conversation lists hide a prepared conversation that has no
     message (`server/index.ts:2864`). After v0.1.199, `897e11112c` also
     hides it from bot computers and from the internal thread routes
     (`:12209`, `:13043`, `:13706`). The same commit gives a send to
     another folder a fresh conversation (`tasks.ts:238-246`).
   - The engine of a prepared conversation waits only 30 s, because
     `threadMade` starts with `opened` false
     (`server/engine-prestart.ts:198-201`,
     `server/drivers/session-idle.ts:235`). An opened conversation waits
     3 min (`:241`), at most 2 spares (`:243`). `threadSeen` is
     desktop only (`engine-prestart.ts:203-217`). Inferred: the
     conversation waits 15 min, but its engine waits 30 s.
3. **Prestart now takes the slow servers** (`bfefcb28e6`).
   - `STARTS_AHEAD` now has `browser`, `composio` and `localComputer`,
     with the `local-computer` scope only
     (`server/engine-prestart.ts:79-86`). At `741b0e8684`, the set was
     `OWN_SERVERS`, and a launch with any `custom` server did not start
     ahead.
   - The comment at `:16-22` says why. On Claude each slow server answers
     from its last answers while it starts.
   - These do not start ahead: a launch that mounts another computer, a
     member's own apps, or the person's own Claude Code setup. A guest
     turn and a tool-scoped turn do not start ahead either.
4. **The last launch survives a restart** (`bfefcb28e6`,
   `d29f7bbd14`).
   - `server/engine-prestart-saved.ts` (104 lines, read completely)
     keeps at most 32 launches in `engine-launches.json`
     (`server/index.ts:1652`, `engine-prestart-saved.ts:25`).
   - Security invariant: no bearer is written. Each bearer becomes a
     placeholder that the next prestart fills (`:1-4`, `:24`). A launch
     that still matches a secret pattern is not kept (`:21-23`).
   - `d29f7bbd14` (also in v0.1.199) adds `KEYED_SERVERS = ["custom"]`. A
     launch that mounts the bot's own MCP servers is never written,
     because their keys have names that no pattern knows (`:27-30`).
     A load drops such a launch from an old file and writes the file
     again (`:77-86`).
   - Inferred from the two commits: between them, a launch with the
     person's custom server keys could go to disk in clear text.
   - Writes are 0600 and wait 1 s. A write error is ignored (`:67`,
     `:91-99`).
5. **Two new timing events** (`bfefcb28e6`). `session.started` can carry
   `startup`, and `turn.started` can carry `engineStart`
   (`packages/phone-protocol/src/runtime-events.ts:49-50`, `:54-57`). Only Claude sets
   `engineStart` (`server/drivers/claude.ts:897`, `:900`, `:1544`).
   `server/perf/turn-timings.ts:182`, `:249` reads it. The e2e test is
   `server/first-message-prestart.e2e.test.ts` (79 lines, read completely).
6. **A signed-out person turn now shows waiting-on-you** (`8dfc8b0f8d`).
   - `activityAfterSignInBlock` gives `waiting-on-you` or `idle`
     (`server/host/sign-in-activity.ts:1-4`).
   - At the end of a turn, a turn with a sign-in resume wait gets
     `waiting-on-you`, also over `dead` (`server/index.ts:6643`,
     `:6666-6667`).
   - A dispatch that `TurnAuthenticationRefusedError` refuses on a person
     turn also gets `waiting-on-you` (`:8468`). It makes a resume wait
     only for an own request (`server/quota-switch.ts:94-96`).
   - Both pass `noTurnRunning`, so `task.busy` stays false
     (`server/store.ts:1595-1600`, `room-activities.ts:4`).
   - The person-wait owner does not clear an activity that the sign-in
     resume holds (`server/host/person-waits.ts:26`, `:58`, `:75-91`,
     `:171-181`, `server/index.ts:4899`). The wait lasts 24 h
     (`server/host/sign-in-resume.ts:18`). Details are in
     [`recovery-and-pausing.md`](recovery-and-pausing.md).
   - Inferred: a refused person turn that is not an own request shows
     `waiting-on-you` with no wait behind it. Nothing clears it until
     the next turn. It is not a turn that hangs, because `busy` is
     false.
7. **A turn parked on a computer** (`bb49abefd7`, an old note, checked
   at `551b3a887f`). `server/host/computer-park.ts:1-11` holds the rule.
   The turn records the computer at `server/index.ts:2158`. A dispatch
   writes `parked.computer` at `:8398`, and the turn end writes it at
   `:6667`. `interruptDirectThread` sets the conversation to `idle`
   (`:2227-2228`). The routine report path ends a parked root
   (`:3878`).
8. **Line moves in `server/index.ts`** since `741b0e8684`. Keep-warm
   `:5166` is now `:5165`, and its arm `:5200` is `:5199`. Sticky
   `:8013` is `:8012`, and `:9831` is `:9830`. `assertTurns` `:7434` is
   `:7433`. `createRestartHold` `:672` is `:671`. The side wiring
   `:11885` is `:11884`. `:7145` and `:7214` did not move.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads the backend part of `3ae5232968` (v0.1.201) and
`a02dbd270e` (v0.1.200). It also reads the step before `3ae5232968`
(`c699f80144`, v0.1.200) and one part of `03a0dc19fc` (v0.1.200). It
checks the old notes and the line moves. All lines are at `3597bf62b6`.

In short: a Claude turn now shows each subagent that the model starts as
its own row in the chat. The frames of a subagent now reach the host as
`subagent.*` events. Each event counts as life for the turn watchdog. The
parent turn fails each subagent that still runs when it ends. The UI part
of `3ae5232968` (chat rows, group view, a sidebar badge) was not read.

1. **Child frames no longer reach the parent turn** (`c699f80144`,
   v0.1.200).
   - At `551b3a887f`, the driver dropped only two kinds of child frame: a
     child `stream_event` (`claude.ts:1209` at `551b3a887f`) and a child
     compaction (`:1202`). A child `assistant`, `system` or `result`
     frame went through the parent cases (`:1163`, `:1221`, `:1298` at
     `551b3a887f`), and the sign-in and refusal readers read each child
     frame (`:1149`).
   - So, inferred from the code and the new tests, a child frame could
     add its text and tools to the parent, send its usage as parent
     usage, set the session id from a child `init`, or settle the parent
     turn with a child `result`. The test
     `server/drivers/claude-subagent.test.ts:40-60` checks each of these
     now: one `turn.completed` at the parent's cost, no child session id,
     no child tool, no child usage.
   - `c699f80144` returns from the handler for a child frame of type
     `assistant`, `user`, `stream_event`, `system` or `result`, before
     those readers.
   - `docs/verification/claude-subagents.md:3-7` states the rule. A child
     frame must not change the parent chat, the sign-in state, the usage
     or the turn end. A child `tool_progress` still passes, because a
     running tool also carries `parent_tool_use_id`.
   - `3ae5232968` keeps the same boundary and routes the frames to
     subagent rows (item 2).
2. **The driver routes child frames** (`3ae5232968`).
   1. Each session gets one subagent tracker
      (`server/drivers/claude.ts:1085-1089`). Its events carry the turn id
      of the event or the current turn.
   2. A child frame of the five types returns early
      (`claude.ts:1158-1161`). A `user` frame always goes to
      `handleClaudeUserFrame`, also after Stop. Other child frames go to
      the tracker only when no Stop was asked.
   3. Other child frames (for example `tool_progress`) go to
      `claudeSubagentFrame` at `:1174`
      (`server/drivers/claude-subagents.ts:128-140`). A child
      `tool_progress` with no known owner returns false and falls
      through to the parent `tool_progress` case (`:131`,
      `claude.ts:1293`). Any other child frame with no known owner is
      dropped with no event (`claude-subagents.ts:132`).
   4. Each parent `tool_use` block calls `subagents.start(b)` (`:1269`).
      The tracker starts a row only for a tool named `Agent` or `Task`
      (`server/drivers/claude-subagents.ts:33-38`). It keeps the
      description, the type and the model, cut to 100 characters and
      redacted (`:14-16`).
   5. A nested `Agent` or `Task` call in a child starts a sibling row
      under the same parent step. An API error frame of a child completes
      it as `failed`. A tool result for the child's own id completes it as
      `done` or `failed`, and updates the parent agent's entry
      (`claude-subagents.ts:79-107`).
   6. A child text delta adds to the live text and emits
      `subagent.updated` with all the live text so far (`:112-116`, called
      from `:137`). No throttle exists.
   7. A child compaction does not emit `context.compacted`
      (`claude.ts:1215`).
   8. Other child frames emit a heartbeat: `subagent.updated` with only
      the agent id (`claude-subagents.ts:31`).
   - Tests: `server/drivers/claude-turns.test.ts:132` (parallel
     subagents, redacted, not in the parent reply), `:164` (a running
     subagent fails when the parent settles), `:173` (child text streams,
     and a nested `Agent` gets its own row).
3. **The parent turn ends its children** (`3ae5232968`).
   1. `settle` calls `subagents.settle(turnId)` before
      `turn.completed` (`claude.ts:1125`).
   2. The tracker emits `subagent.completed` with `failed` for each
      running child and clears its maps
      (`claude-subagents.ts:118-121`).
   3. On `turn.completed`, the host also fails each running row of that
      turn (`server/host/subagent-messages.ts:66-72`).
   4. At boot, the host fails each running row through
      `openSubagentMessages` (`subagent-messages.ts:106-113`,
      `server/message-db.ts:469`).
   - The CLI `result` still ends the turn. A child does not hold the
     turn open past the parent's result.
4. **The host keeps each subagent as a message** (`3ae5232968`).
   - One subscriber writes the rows
     (`server/index.ts:6223`). The server subscribes it before the
     listener that writes the messages of the turn from its events
     (`:6224-6794`). The bus calls its listeners in the order of their
     subscription (`server/harness/bus.ts:344`, `:355`). So at
     `turn.completed` the running rows fail before that listener handles
     the end of the turn. The subscriber skips the
     events of a retired or
     cancelled turn, except `subagent.completed` and `turn.completed`
     (`subagent-messages.ts:65`).
   - `subagent.started` appends a message of kind `subagent` with the
     request message id of the turn (`:74-88`, `index.ts:2052`).
     `subagent.updated` patches only a running row and skips a heartbeat
     with no fields (`:90-101`). A row keeps at most 500 entries (`:7`,
     `:37`).
   - Each write is redacted (`:52-54`). The redaction of bot-authored
     messages redacts `subagent` (`server/message-redaction.ts:20`), and
     so does the public reply (`server/harness/public-reply.ts:14`).
   - A goal coordinator turn drops subagent events (`index.ts:6264`).
   - The row is a message with `kind: "subagent"`, `role: "bot"`, the
     turn id of the parent, and a `subagent` record with the state
     `running` (`subagent-messages.ts:77-86`). The host finds a row by
     the thread, the turn id and the agent id (`:49-50`). So a child is
     not a thread of its own, and it has no turn of its own.
   - The wire types are in `packages/phone-protocol/src/subagents.ts`
     (30 lines). The three events are members of `RuntimeEvent`
     (`packages/phone-protocol/src/runtime-events.ts:140-158`).
     `isRuntimeEvent` checks their fields when the server reads a line
     of the events file (`server/thread-events.ts:146`, `:206-212`).
     The driver contract side is in
     [`driver-contract.md`](driver-contract.md), "Changes up to
     `3597bf62b6`", item 6.
   - E2E: `server/claude-subagents.e2e.test.ts` (73 lines): two children,
     a restart, redaction, and no secret in the events file.
5. **Child frames now keep the parent turn alive** (inferred from the
   code, not run).
   - The watchdog resets `lastEventAt` for each event of the thread
     (`server/turn-watchdog.ts:165-168`). It tracks only parent tool
     items as running tools (`:169-171`). The host calls `observe` for
     each event (`server/index.ts:5021`).
   - The parent `Agent` tool is a running tool. So the silence limit is
     the tool limit, 2 h (`turn-watchdog.ts:249`,
     `server/index.ts:4907-4908`).
   - `server/turn-watchdog.test.ts:82-86` checks that a subagent update
     counts as progress and does not become a parent tool.
   - History: at `551b3a887f`, child `assistant`, `system` and `result`
     frames reached the parent handlers, so they were watchdog events
     (item 1). In v0.1.200, `c699f80144` cut them off, and only a child
     `tool_progress` counted. In v0.1.201, `3ae5232968` makes each child
     delta, assistant frame and heartbeat an event again, now as
     `subagent.*` events. Nothing limits the wall-clock time of a turn.
6. **Other parts of `3ae5232968`.**
   - `subagents: driverKind === "claudeAgent"` is a new field of the
     capability table (`server/runtime/capabilities.ts:9`, `:66`). It is
     a test of the driver kind, not a flag of the driver. A grep of
     `server/` found no reader outside tests.
   - Child usage: `input` is `input_tokens + cache_read_input_tokens`
     (`claude-subagents.ts:18-22`). It is summed for each assistant frame.
     It does not go into `thread.token-usage.updated`. It is for display
     only. Not verified: whether the real CLI repeats the usage of one
     message on several frames. Then the display sum is too high.
   - Inferred: each child text delta does one SQLite write
     (`server/store.ts:1222`, `mdb.updateMessage`) and one `message.patch`
     broadcast (`:1227`). `find` scans the messages of the thread in
     memory for each event (`subagent-messages.ts:49-50`,
     `store.ts:1053`).
   - The sign-in recovery no longer reads child frames. A child's "Not
     logged in" does not start the parent's sign-in recovery (commit
     text of `3ae5232968`, `claude.ts:1158-1161`).
7. **`steerImages` reaches the client** (`a02dbd270e`).
   - The instance list now has `steerImages`
     (`server/harness/registry.ts:738`). A member gets it too
     (`server/routes/instances.ts:99`). The test is
     `server/steer-e2e.test.ts:169`.
   - Only Claude sets it (`server/drivers/claude.ts:1714`). The server
     gate for a steer with pictures needs four parts: `queueing`,
     `steerImages`, `nativeImageInput` and `adapter.steer`
     (`server/index.ts:6065-6068`).
   - The UI part was not read. From the commit text: when the head of the
     queue has a picture and the engine has no `steerImages`, the queued
     action is "Stop and send". Before, "Send now" got
     `blockedBy: "images"` and did nothing.
     [`queue-and-steer.md`](queue-and-steer.md), "Changes up to
     `3597bf62b6`", has the route.
8. **The background call of Claude** (`03a0dc19fc`, only these parts
   read).
   - `withoutSessionNaming` sets `CLAUDE_CODE_DISABLE_TERMINAL_TITLE=1`
     (`server/drivers/claude-session-naming.ts:3-5`). `claudeEnvironment`
     calls it for each Claude environment (`claude.ts:126`). The
     background call takes its environment from the same function
     (`:425-426`, `:1647`). The code comment says that Claude Code
     2.1.337 names each SDK session with a side call. Not run.
   - The background call now has a one-line system prompt
     (`server/drivers/claude-background.ts:11`, `:26`).
   - The turn still sends a session `title` (`claude.ts:1016`).
   - `reviewPermission` is `generateReview` (`claude.ts:1762`), so it
     uses the same environment and the one-line prompt
     (`claude.ts:1654`). No code in `server/` calls `reviewPermission`.
     The instance list reads only if it exists (`approvalReview`,
     `server/harness/registry.ts:743`), and
     `server/engine-homes/own-claude.ts:161` replaces it.
   - **Pi sends no `engineStart`** (`ccc00ac386`, applied from the
     process reader). A Pi turn emits `turn.started` with no
     `engineStart` (`server/drivers/pi.ts:603`), also when it takes a
     prestarted or kept process. Only the native log records `took:
     "prestarted"` or `"kept"` (`server/drivers/pi-warm.ts:98`). Inferred,
     not run: the turn timings give a Pi turn no start kind
     (`server/perf/turn-timings.ts:182`). Item 5 of the section "Changes
     up to `551b3a887f`" ("Only Claude sets `engineStart`") is still
     true.
9. **Old notes.**
   - The `endParkedRoot` note of batch 24 is item 7 of the section
     "Changes up to `551b3a887f`". `server/host/computer-park.ts` has no
     commit in the range. The lines moved (item 10).
   - The Codex background call (`016ad5873d`, v0.1.199, applied here).
     Section 3.10 point 2 and section 2 cite the files.
     1. A background call with `--ignore-user-config` on a provider that
        the person declared gets the provider's table as `-c` overrides
        (`server/drivers/codex-config-provider.ts:1-4`, `:20-39`).
     2. The reader takes each key of the provider table, also from an
        inline table. `leaves` and `splitInline` split an inline table
        into keys (`:104-106`, `:112-148`). A broken inline table gives
        no key (`:115`, `:120`).
     3. Security: a string bearer goes to the child environment, and
        argv gets `env_key` (`:164-165`, `:178-181`). Each string header
        goes to the environment, and argv gets `env_http_headers`
        (`:169`, `:174-176`). A header that is not a string is left out
        (`:171`).
     4. Open risk: each other key goes raw to `-c` (`:167-172`), for
        example `query_params`. A secret in such a key reaches argv.
     5. Callers: `server/drivers/codex-background-text.ts:86` and
        `server/drivers/codex.ts:1450-1456`. Tests:
        `server/drivers/codex-background-text.test.ts:168-193`.
     6. The file has no commit in `551b3a887f..3597bf62b6`. It is now 183
        lines (142 in section 2).
   - The note that the Claude one-shot call sets no title is stale. See
     item 8.
10. **Line moves in `server/index.ts`** since `551b3a887f`. Keep-warm
    `:5165` is now `:5156`, and its arm `:5199` is `:5190`. The turn usage
    `:6599-6600` is `:6589-6590`. The turn end `:6643` is `:6633`, and
    `:6666-6667` is `:6656-6657`. The prepared sweep `:12097` is `:12078`.
    The list filter `:2864` is `:2875`. Prestart `:1652` is `:1656`. The
    restart hold `:671` is `:676`. `:7177` is `:7167`, and `:7214` is
    `:7204`. The person-wait wiring `:4899` is `:4890`. The computer park
    `:2158` is `:2165`, `:2227-2228` is `:2234-2235`, `:3878` is `:3889`
    and `:8398` is `:8387`. The sign-in refusal `:8468` is `:8457`.
    Sticky `:8012` is `:8001`, and `:9830` is `:9826`. `assertTurns`
    `:7433` is `:7423`. The side wiring `:11884` is `:11864`. The hidden
    lists `:12209`, `:13043` and `:13706` are `:12190`, `:13000` and
    `:13672`. The steer gate `:7166` (at `26a102f16`) is now at `:7145`.
    The image gate is `engineSteersImages` (`:6065-6068`).
11. **Which message arms "person first"** (`e6447a8aed`, v0.1.200,
    applied from the note of the team reader).
    - Section 3.8 states the rule: a turn stops when its oldest tool call
      runs 60 s while a message of the person waits. The rule is still
      correct. This item adds the condition that arms it.
    - A message to a busy bot arms the rule only when `personsOwn` is
      true (`server/index.ts:7135`). Then the steer path calls
      `personFirst.wait` (`:7187`), and the queue path puts the row
      first and calls `personFirst.wait` when no `chose` is set
      (`:7202`, `:7204`).
    - `personsOwn` needs three parts: the person is present, the
      message is not from an app (`!app?.fromApp`), and the trigger is
      `user` or `owner` (`:7135`).
    - At `551b3a887f` the second part was `!app`. The route sets `app`
      for a typed message that carries the context of the person's apps,
      an open page or a part of a page that the person pointed at
      (`server/routes/bot-messages.ts:343-350` at `551b3a887f`). At
      `3597bf62b6` a browser page is a fourth case (`:352-360`). So before
      v0.1.200, such a typed message did not arm the rule. Now only a
      message that an app sent (`fromApp`, `:356`) does not arm it. The
      commit text: "A typed message with picks keeps the person-first
      priority."
    - Inferred, not run: more typed messages can now stop a running
      tool call after 60 s.
12. **The tool steps of a subagent leave the rebuilt text**
    (`c699f80144`, v0.1.200, and `3ae5232968`, v0.1.201, found by the
    complete read of batch 26).
    - Section 3.9 point 2 says that the inline rebuild has tool lines when
      that setting is on. `replayToolCalls` takes a tool line only from a
      row of kind `activity` with a `tool.itemId`
      (`server/context-rebuild.ts:96-112`, `:106`).
    - The steps of a child are in the row of kind `subagent` (item 4). A
      `subagent` row is not a context message
      (`server/delta-context.ts:36-37`).
    - So, inferred from the code and not run: since v0.1.200 a rebuilt
      text has no tool line for a step of a child. Before, a child tool
      frame could reach the parent handlers (item 1).
13. **The chat MCP client reads a large frame in linear time**
    (`181d94661c`, v0.1.201, not in v0.1.200). The commit is mainly a test
    change, but it also changes `ChatMcpClient.onData`.
    - A chunk with no line end now adds only its own bytes to
      `bufferBytes`. Before, each chunk measured the whole buffer again
      (`server/drivers/chat-mcp-tools.ts:191`, `:279-288`). The commit text
      says that this was quadratic for a frame of tens of megabytes, for
      example one big screenshot.
    - The frame limit and its error "MCP response exceeds the frame limit"
      do not change (`:286`, `:315-316`). `close` resets the count
      (`:257`).
    - This is the stdio client of the chat driver (section 3.7, "Chat
      API"). It is a different limit from the stream frame of 3.3 item 5.
14. **Bundled skills by name only** (`03a0dc19fc`, v0.1.200, the part
    that item 8 did not read). In an isolated turn, the private settings
    of the turn also set `skillOverrides`, next to `claudeMdExcludes`
    (`server/drivers/claude.ts:837`). The skills that ship with Claude
    Code are listed by name only, and workflow authoring is off
    (`server/drivers/claude-bundled-skills.ts:9-23`). The code comment
    says that Claude Code 2.1.337 sends about 1,900 tokens of skill text
    on each model request (`:1-3`). Not run.

## 2. Files read completely

All paths are in the reference project at `42f86aefd`. "Ranges" means that
only those line ranges were read.

**Group claude-driver**

| File | Lines |
|---|---|
| `server/drivers/claude.ts` | 1954, all, in 12 ranges |
| `server/drivers/claude-turn-result.ts` | 32 |
| `server/drivers/claude-spawn-contract.ts` | 35 |
| `server/drivers/claude-hooks.ts` | 19 |
| `server/drivers/claude-background.ts` | 42 (38 since v0.1.195) |
| `server/drivers/claude-unusable-tools.ts` | 17 |
| `server/drivers/claude-bot-settings.ts` and its test | 97, 113 |
| `server/drivers/claude-endpoint-folder.ts` and its test | 20, 33 |
| `server/drivers/claude-own-memory.ts` | 6 |
| `server/claude-endpoints.ts` and its test | 174, 219 |
| `server/drivers/claude-cli-version.ts` | 58 |
| `server/resume-recovery.ts` | 50 |
| `server/drivers/claude-auth-recovery.ts` | 116 |
| `server/drivers/claude-elicitation.ts` | 118 |
| `server/drivers/shell-off.ts`, `server/drivers/team-tools.ts` | 5, 19 |
| `docs/verification/claude-endpoint.md` | 96 |
| `server/drivers/retry.ts` | 261, the diff from `ed8cb7278` and lines 1-6, 222-226 |

**Group claude-warm-and-tools**

| File | Lines |
|---|---|
| `server/drivers/claude-keepwarm.ts`, its test, `claude-keepwarm-box.test.ts` | 240, 138, 254 |
| `server/drivers/claude-prestart.ts` and its test | 65, 431 |
| `server/drivers/claude-warm-summary.ts` and its test | 149, 194 |
| `server/drivers/claude-tool-search.ts` and its test | 138, 98 |
| `server/drivers/claude-project-mcp.ts` | 20 |
| `server/drivers/agents-claude-defer.ts` and its test | 47, 102 |
| `server/drivers/agents-tool-limit.ts` | 4 |
| `server/cache-keepwarm.ts`, its test, `cache-keepwarm-target.test.ts` | 236, 239, 101 |
| `server/warm-summary.ts` and its test | 256, 268 |
| `server/engine-prestart.ts` | 229 |
| `server/drivers/claude-cost-history.ts` | 92 |
| `src/lib/cache-keepwarm.ts` | 23 |
| `docs/verification/claude-tool-lifecycle.md` | 144 |
| Ranges: `server/index.ts` 1640-1730, 2846-2851, 3470-3478, 5120-5212, 11798-11812. `server/host/warm-summary-host.ts` 20-40, 172-200, 238-249. `server/agents-bridge-switch.ts` 25-40, 262-310 | |

**Group claude-tests**

| File | Lines |
|---|---|
| `server/testing/fake-claude-cli.ts` | 1450 |
| `server/drivers/claude.test.ts` | 5274, all, in 11 ranges |

**Group codex-driver**

| File | Lines |
|---|---|
| `server/drivers/codex.ts` | 1577, all, in ranges |
| `server/drivers/codex-process.ts` and its test | 132, 55 |
| `server/drivers/codex-instructions.ts` and its test | 146, 220 |
| `server/drivers/codex-compact.ts` and its test | 154, 407 |
| `server/drivers/codex-background-text.ts` and its test | 265, 468 |
| `server/drivers/codex-tool-surface.ts` | 16 |
| `server/drivers/codex-config-provider.ts` | 142 |
| `server/drivers/codex-endpoint-config.ts` | 41 |
| `server/drivers/codex-unsupported-calls.ts` and its test | 99, 67 |
| `server/drivers/codex-shared-home.ts` and its test | 159, 292 |
| `server/drivers/codex-errors.ts`, `codex-guest.ts`, `codex-images.ts`, `codex-action-notice.ts` | 147, 53, 36, 6 |
| `docs/verification/codex-browser-routing.md`, `codex-helpers.md`, `codex-instructions.md` | 32, 27, 83 |
| Ranges: `server/drivers/codex-catalog.ts` 36-73, `server/drivers/codex-login.ts` 60-75 | |

**Group codex-warm-mcp-and-tests**

| File | Lines |
|---|---|
| `server/drivers/codex-warm.ts` and its test | 426, 357 |
| `server/drivers/codex-mcp-startup.ts` and its test | 72, 115 |
| `server/drivers/codex-mcp-mount.ts` | 77 |
| `server/drivers/codex-mcp-names.ts` and its test | 88, 129 |
| `server/drivers/codex.test.ts` | 4765, all, in 10 ranges |
| `server/testing/fake-codex-app-server.ts` | 1319 |

**Group mcp-loading**

| File | Lines |
|---|---|
| `server/drivers/turn-mcp.ts` and its test | 137, 143. At `238f2c67e`: 142 (read again completely) |
| `server/drivers/session-tool-budget.ts` and its test | 106, 199 |
| `server/drivers/own-mcp-session-budget.ts` and its test | 88, 254 |
| `server/drivers/own-mcp-http.ts` and its test | 88, 152 |
| `server/drivers/agents-mcp.ts` | 81 |
| `server/drivers/agents-mcp-env.ts` and its test | 13, 13 |
| `server/harness-mcp-token.ts`, `server/harness-mcp-proxy.ts` and its test | 4, 59, 219 |
| `server/harness-mcp-request.ts` | 112 |
| `server/turn-context.ts` and its test | 81, 228. At `238f2c67e`: 91 (read again completely). At `eb9059671`: 99 (read again completely) |
| `server/drivers/session-idle.ts` and its test | 281, 438 |
| `server/routes/own-mcp-http.ts`, `server/routes/own-mcp-http-path.ts` | 128, 5 |
| `server/drivers/pi-mcp-servers.ts` | 49. At `238f2c67e`: 52 (read again completely) |
| Ranges: `server/index.ts` 1605-1790. `server/drivers/acp/core.ts` 185-230, 275-285, 880-1000, 1120-1180. `server/drivers/claude.ts` 955-1110. `server/drivers/codex.ts` 440-560. `server/drivers/pi.ts` 396-432. `server/drivers/openai-chat.ts` 505-530, 605-625, 885-895. `server/drivers/chat-mcp-tools.ts` 70-115, 540-640 | |

**Group steering-engine-side**

| File | Lines |
|---|---|
| `server/steer-e2e.test.ts` | 1080 |
| `server/steer-unattended.e2e.test.ts` | 180 |
| `server/host/person-first.ts` | 181 |
| `server/drivers/acp/steer.ts` | 190 |
| `server/drivers/acp/capabilities.ts` | 23 |
| `server/drivers/codex-questions.ts` | 58 |
| Commits read in full: `1128b084f`, `a28d29d3d`, `dad54b565` (the chat part), `812c99063` (message and stat) | |
| Ranges: `server/index.ts` 3836-3843, 4752-4760, 6040-6084, 6970-7000, 7020-7070, 7095-7275, 12300-12325. `server/drivers/claude.ts` 300-320, 560-600, 700-740, 805-830, 895-920, 1095-1110, 1250-1262, 1295-1305, 1340-1380, 1440-1460, 1500-1600, 1700-1760, 1875-1905. `server/drivers/codex.ts` 320-330, 690-725, 1005-1020, 1160-1172, 1520-1552. `server/drivers/openai-chat.ts` 196-210, 570-640, 735-800, 875-925, 940-975. `server/drivers/acp/core.ts` 86-95, 188-196, 276-282, 700-712, 1015-1045, 1270-1345, 1490-1505. `server/drivers/acp/grok.ts` 360-420, 520-540, 628-640. `server/routes/bot-messages.ts` 418-472 | |

`server/steer-queue.ts` (325) did not change since the commit that
`queue-and-steer.md` read, so nobody read it again.

**Group rebuilt-and-chat-parity**

| File | Lines |
|---|---|
| `server/context-rebuild.ts` and its test | 238, 585 |
| `server/delta-context.ts` and its test | 347, 532 |
| `server/resume-plan.ts` | 37 |
| `server/resume-recovery.ts` and its test | 50, 76 |
| `server/warm-summary.e2e.test.ts` | 171 |
| `server/drivers/openai-chat.ts` | 996, all, in 5 ranges |
| Ranges: `server/delta-context.e2e.test.ts` (1389) 1-40, 353-370, 520-612, 650-731, 836-984, 1095-1389. `server/index.ts` 7660-7800, 8270-8400. `server/runtime/capabilities.ts` 1-60. `server/contracts.ts` 295-312. `server/drivers/claude.ts` 885-950, 1095-1130, 1370-1380, 1625-1700. `server/drivers/codex.ts` 1240-1335. `server/drivers/acp/core.ts` 940-960, 1112-1200 | |

**Read again at `238f2c67e`** (the update to v0.1.187). Read completely:
`server/drivers/turn-mcp.ts` (142), `server/turn-context.ts` (91),
`server/drivers/pi-mcp-servers.ts` (52), `server/shell-timeout-hint.ts`
(29). Read as the commit diffs plus these lines only (not complete):
`server/drivers/claude.ts` (1954) 912-930, 1585-1625;
`server/drivers/retry.ts` (261) 180-238; `server/drivers/chat-mcp-tools.ts`
(981) 70-110, 206-215; `server/drivers/pi-mcp-extension.ts` (766) no more
lines; `server/mcp-http.ts` no more lines; `server/index.ts` (15210) the
lines of the diffs only.

**Read at `3597bf62b6`** (the update to v0.1.201, batch 26). Read
completely: `server/drivers/claude-subagents.ts` (167),
`server/host/subagent-messages.ts` (115) and its test (121),
`server/claude-subagents.e2e.test.ts` (73),
`server/runtime/capabilities.ts` (68), `server/harness/public-reply.ts`
(18), `packages/phone-protocol/src/subagents.ts` (30),
`server/drivers/claude-background.ts` (42),
`server/drivers/claude-session-naming.ts` (5),
`docs/verification/claude-subagents.md` (30),
`server/drivers/claude-subagent.test.ts` (62),
`server/drivers/codex-config-provider.ts` (183). Partial:
`server/drivers/claude.ts` (1793) 104-126, 1080-1180, 1210-1300,
1640-1660, 1714. `server/turn-watchdog.ts` (281) 160-172, 236-281.
`server/store.ts` (2240) 1053, 1114-1130, 1215-1229.
`server/harness/registry.ts` (781) 720-745. `server/message-db.ts` (986)
469-472. `server/drivers/claude-turns.test.ts` 132-190.
`server/index.ts` (14888) the cites of the new section only.

## 3. How it works

### 3.1 One Claude turn

The CLI fact behind the design (`server/drivers/claude.ts:679-681`): with
`--input-format stream-json`, the CLI ends a turn with a `result` frame and
keeps stdin open. It takes the next stdin message as a new turn. It folds a
message that arrives during a turn into that turn before its next model call
(CLI 2.1.221).

Since v0.1.195 the driver runs the CLI through the Claude Agent SDK
0.3.321. The SDK still speaks stream-json to the CLI, and the query's input
stays open for steers and the next turn (`claude.ts:482-483`, `:1546-1547`
at `26a102f16`). The section "Changes up to `26a102f16`" item 1 has the
new launch. The steps below give the old lines, and each one says what
changed (changed in v0.1.195).

1. **Refusals before any process.** These throw a plain `Error`
   (`claude.ts:851-856`, `:869`, `:876-879`, `:900-902`, `:911-913`,
   `:919-921`):
   - a hosted model that is not assigned.
   - `requireApiKey` with no key.
   - a busy thread ("a turn is already running on this thread").
   - a guest mode that the CLI cannot confine.
   - a CLI too old to run with no shell.
   - a tool scope that the CLI cannot confirm.
2. **The turn id.** A first launch makes a new id. A relaunch keeps the id
   (`:880`). The session id is the resume cursor, or a new id when
   `sessionReset` is set or no cursor exists (`:889-890`).
3. **The arguments.**
   - The base is `-p --output-format stream-json --input-format
     stream-json --verbose --include-partial-messages --permission-mode <m>`
     (`:892-899`).
   - `--replay-user-messages` is added when the CLI version is 2.1.282 or
     newer, or is not known (`:914-915`).
   - Isolation adds `--strict-mcp-config` and `--setting-sources project`
     (`:916-927`).
   - The system prompt goes in a 0600 file, not in argv. The reasons are the
     size limit of Windows and that "the prompt may be sensitive" (`:955`).
   - Since v0.1.195 these are SDK options. Only `restricted`,
     `replay-user-messages`, `autocompact` and `mcp-config` stay in
     `extraArgs`. The system prompt is `systemPrompt.append`, so no prompt
     file exists (`claude.ts:697-723`, `:869`, `:1011-1012` at `26a102f16`)
     (changed in v0.1.195).
4. **The MCP config and the settings.** The driver writes the MCP config and
   a private settings file, each 0600, in a new temp folder (`:1041-1045`,
   `:1206-1212`). Section 3.7 has the order of the servers. Since v0.1.195
   both files are in one folder `omb-claude-*` (`claude.ts:924-933` at
   `26a102f16`) (changed in v0.1.195).
5. **The launch key.** `argsKey` is JSON of these parts (`:1076-1094`):
   - the arguments without the private file paths.
   - the stable system prompt, the MCP servers, the folder and the model.
   - the base URL, the config folder, the hooks, the box key and the tool
     search setting.
   - a sha256 of the bot settings.
   - a sha256 of the auth settings and the account keys.
6. **Warm reuse.** The driver uses the live process again when all of these
   are true (`:1100`):
   - no `sessionReset`.
   - the images are not over the limit.
   - the process is alive and runs no turn.
   - the key and the session are the same.

   It then writes the message with `writeUser` and returns (`:1101-1125`).
   A changed roster of the team, or a changed volatile half of the system
   prompt, rides that message as a note, with no relaunch (`:1112-1116`).
7. **A new process.** Else the driver closes the old process first, "so two
   never share the session" (`:1127-1128`). The close line in the native log
   names the changed fields of the key and never their values
   (`server/drivers/claude-spawn-contract.ts:4-35`). Then it spawns the CLI
   and writes the prompt on stdin, "never argv (ARG_MAX); stdin stays open
   for steers and the next turn" (`claude.ts:1725`). At `eb9059671` the
   phone MCP server no longer changes this key between a turn of the person
   and a teammate report, so that case no longer starts a new process
   (`server/host/phones.ts:138-145`, train Z1 `52e796a492`) (changed in
   v0.1.193). Since v0.1.195 the driver starts a new `sdk.query()` and
   waits up to 5 min for its `initializationResult` ("starting up timed
   out"). The prompt goes on the query's input once the CLI has its MCP
   servers (`claude.ts:293`, `:1039-1049`, `:1546-1556` at `26a102f16`)
   (changed in v0.1.195).
8. **The stream.** `handleLine` reads each frame (`:1323-1553`):
   - `system/init` marks `sawInit`, records the session id and emits
     `session.started` (`:1343-1378`).
   - A `text_delta` becomes `content.delta` and sets `sawStreamDelta`
     (`:1392`). A `thinking_delta` becomes reasoning text and does not set
     that flag (`:1394-1396`).
   - An `assistant` frame with no error sets `answered = true` (`:1424`).
   - A `tool_progress` frame (CLI 2.1.306 sends one every 30 s) becomes
     `item.updated`, which is the proof of life for the host watchdog
     (`:1470-1473`).
   - A `result` with `origin.kind = "task-notification"` is ignored
     (`:1475-1476`).
   - Since v0.1.195 the SDK yields typed messages to `handleMessage`, not
     lines. The same rules are at `sawStreamDelta` (`claude.ts:1214`),
     `answered` (`:1248`), `tool_progress` (`:1294`) and the task
     notification (`:1300`) at `26a102f16`. After Stop, `assistant` and
     `stream_event` messages are dropped (`:1157-1161`) (changed in
     v0.1.195).
   - (Changed in v0.1.200 and v0.1.201) A frame of a subagent no longer
     reaches these rules. It returns early and goes to the subagent
     tracker (`claude.ts:1158-1161` at `3597bf62b6`). See "Changes up to
     `3597bf62b6`", items 1 and 2.
9. **The end.** At a `result`, the driver holds the result while a steer
   waits (section 3.8). Else it calls `settle` (`:1266-1299`), which:
   1. answers each open permission ask with the system reply
      (`broker.pause`, `:1284`).
   2. removes the MCP config folder and the system prompt file
      (`:1285-1288`).
   3. closes the process at once after `auth_required` or
      `update_required` (`:1292-1294`).
   4. books the cost as the growth of the CLI running total
      (`:1295-1296`).
   5. emits `turn.completed` and arms the idle timer (`:1297-1298`).

   Since v0.1.195 the asks pause in process (`session.asks?.pause()`), the
   private folder is removed, and the close rules are the same
   (`claude.ts:1107-1116` at `26a102f16`) (changed in v0.1.195).
   (Changed in v0.1.201: before `turn.completed`, `settle` also emits
   `subagent.completed` with `failed` for each child that still runs. See
   "Changes up to `3597bf62b6`", item 3.)
10. **Retry.** The driver sends a turn again only when it ended before the
    turn, or after a transient nonzero exit with nothing streamed and
    nothing answered. The limit is 2 tries (`server/drivers/retry.ts:6`,
    `:222-226`, `claude.ts:1609-1624`; `retry.ts:232-236` at `54a74441f`).
    Since `09800c87c`, a 400, 401, 402, 403, 404 or 422 in a text with an
    explicit HTTP status is not read as a terminal status
    (`retry.ts:110-118`, `:202` at `54a74441f`) (changed in v0.1.190). A
    held result never relaunches: "A
    result is held, so the prompt already ran: never relaunch"
    (`claude.ts:1593-1594`). The error text of an exit before the result
    names the signal when the code is null: "claude exited SIGTERM before
    result" (`server/drivers/claude.ts:1599`, `:1608` at `238f2c67e`,
    commit `e13241a68`) (changed in v0.1.187).
11. **Stop.** `stop()` sets `stopRequested` and closes the session. The
    reason: "taskkill is asynchronous on Windows: retire steering and
    approvals before the child submits more". Then it kills the tree
    (`:1714-1721`). `interruptTurn` ignores the turn id (`:1901`).
    - When the kill of the tree is not confirmed, the driver warns one time
      (`:1302`).
    - If the root process is dead, the turn ends as `interrupted`
      (`releaseInterrupted`, `:753-759`).
    - If the root process is alive, "A live root keeps the verified-stop
      wait" (`:756`): the turn ends when the root closes (`:1580-1592`).
      Test: "settles an interrupted turn once the root closes, even with
      tree uncertainty" (`server/drivers/claude.test.ts:3319`).
    - A root that never closes keeps the turn open. Inferred from the code,
      not tested.
    - Since v0.1.195 Stop first calls `query.interrupt()`, and the process
      stays for the next turn. Only when the turn does not end within
      `INTERRUPT_SETTLE_MS` (10 s) does the driver close and stop the
      session. A turn whose message did not go out settles as
      `interrupted` at once (`claude.ts:296`, `:1561-1584` at `26a102f16`).
      After the kill, a live root still keeps the verified-stop wait
      (`claude.ts:566-571`, `:1410-1417` at `26a102f16`) (changed in
      v0.1.195).
12. **Elicitation.** An MCP elicitation (CLI 2.1.317) becomes a permission
    card that always needs an explicit answer. A form or a URL request is
    declined at once (`server/drivers/claude-elicitation.ts:52-84`).
    `settle` does not close these cards. Only the close of the session
    closes them (`claude.ts:779-797`, `:1702`). Since v0.1.195 the
    elicitation comes through the SDK's `onElicitation` callback
    (`claude.ts:1015` at `26a102f16`). A flat form becomes a card that the
    person can decline (`claude-elicitation.ts:73-83`, `:80` at
    `26a102f16`), and Stop closes the cards (`claude.ts:1569`) (changed in
    v0.1.195).

A test fixes the order of the events of one turn: `turn.started`,
`session.started`, `content.delta`, `item.completed`, `item.started`,
`thread.token-usage.updated`, `item.completed`, `turn.completed`
(`claude.test.ts:611-637`).

### 3.2 One Codex turn

The driver runs `codex app-server` with JSON-RPC as one JSON object for each
line. A turn ends at `turn/completed`. The resume cursor is the Codex thread
id (`server/drivers/codex.ts:10-11`).

1. **Routes.** A turn goes on one of four routes (`:216-220`, `:300`,
   `:404`):
   - a routed endpoint or company provider.
   - a ChatGPT plan with a token that the server holds.
   - a ChatGPT account that signs in by device code in its own `CODEX_HOME`.
   - the person's own Codex login.
2. **The signed-out check.** For a ChatGPT turn, `codex login status` that
   says "missing" ends the turn before any process. The events are
   `turn.started`, `runtime.error` (setup) and `turn.completed` with
   `unsent: true` (`:406`, `:410-415`).
3. **The launch slot.** At most `max(2, CPUs)` app servers start at the same
   time (`server/drivers/codex-process.ts:8-12`). A waiting turn sees
   "Waiting for a free Codex slot: N Codex runs are starting on this
   computer. This one starts on its own." (`codex.ts:418-432`). A reused
   warm process needs no slot (`:549`).
4. **Warm take.** On the first attempt only, the driver asks the pool for a
   kept process with the same spawn contract and the same native thread
   (`:546-550`). A plan login has no contract: "A plan login reaches its
   process through this turn's token or bridge, which end with the turn"
   (`:545`).
5. **The handshake.** A new process gets `initialize` with
   `experimentalApi: true`, then `initialized`. A reused one skips both
   (`:1173-1178`).
6. **`config/read`.** The driver reads the effective config, because
   "developerInstructions replaces, rather than appends to, native config"
   (`:1180-1195`). On a reused process, a changed config digest closes it
   and relaunches with no notice (`:1196-1198`).
7. **Checks before the prompt.** Each check fails closed with "No prompt was
   sent." (`:1200-1234`):
   - shell snapshots must be off when the turn has private env or a bridge.
   - the shell policy must be a plain object, and the driver adds its
     exclusions.
   - with a tool scope, the enabled MCP servers of the config must equal
     the selected set.
   - a guest turn must see its shell off.
8. **Instructions.** The bot rules, the sandbox note, then the person's own
   `developer_instructions` last (`server/drivers/codex-instructions.ts:63-77`).
   Section 3.10 has the receipt. Since `512d24d38`, the sandbox note is
   empty in a bot box with a seccomp filter, because the turn then asks for
   `externalSandbox` (`codex-instructions.ts:21`,
   `server/drivers/codex-mcp-mount.ts:44-47`, `codex.ts:1240` at
   `54a74441f`) (changed in v0.1.190).
9. **Resume or start.** `thread/resume` or `thread/start` (`codex.ts:1255-1320`;
   `:1255-1316` at `54a74441f`).
   Section 3.9 has the rebuild when a resume fails.
10. **The MCP wait.** The driver waits until each enabled mount is ready,
    failed or cancelled, at most 30 s (section 3.7).
11. **`turn/start`.** The request carries the input (text and inline
    images) and `environments: []` when the shell is off (`:1336-1350`;
    `:1332-1346` at `54a74441f`). Since `c5be420bb`, a clock line at the
    start of the text moves to its end, because "Codex names a
    ChatGPT-account session from the first line of its first user message"
    (`codex.ts:1329`, `server/turn-clock.ts:50-60` at `54a74441f`)
    (changed in v0.1.190). The response binds `codexTurnId`. Events that came before the response
    are buffered, at most 1024, and replayed (`:614-626`, `:928-937`). Over
    that cap, the turn ends with "too_many_events_before_turn_start".
12. **After acceptance.** The driver commits the volatile receipt, then
    frees the launch slot (`:1361-1363`; `:1357-1359` at `54a74441f`).
13. **Events.** Section 3.10 has the filter of helper events.
    - Any `item/*` except a user message sets `streamed` (`:944`).
    - Usage is the running total of the process minus a baseline
      (`:1047-1079`).
    - A `contextCompaction` item becomes `context.compacted` (`:1042-1044`).
14. **The end.** Only `turn/completed` for the bound pair of thread and turn
    ends a turn normally (`:1080-1095`). The other ends are a process exit
    (`:1139-1166`), a spawn error (`:1134-1138`) and Stop (`:646-666`).
    - A `failed` turn with only "Reconnecting... n/5" errors reports the
      last reconnect text (`:1087-1089`, `:1100-1103`).
    - At the end, the driver scans the rollout file for "unsupported call"
      (section 3.10).
15. **Relaunch.** The driver relaunches only when `turn/start` was never
    acknowledged and no early events were buffered: "a replay could re-run
    tools the user saw" (`:1159`). If an early event was a tool, the error
    says "A tool action may have run. Check its effects before trying
    again." (`server/drivers/codex-action-notice.ts:4-6`).
16. **Timers.** The driver has no idle timer after `turn/start`.
    - RPC calls have 180 s at startup and 60 s after it
      (`codex-process.ts:69-74`).
    - A permission waits 15 min. A question has no timer (`codex.ts:838`).
    - A stop that is not confirmed retries 12 times, every 5 s, then the
      turn completes with "did not shut down" (`codex-process.ts:80-87`,
      `codex.ts:681-685`).
    - The host stops a quiet turn after `TURN_STALL_MS` (20 min by
      default). That timer is in the host, not in the driver.

### 3.3 One chat API turn (step 5)

1. **Refusals.** A busy thread and a missing key throw a plain `Error`
   before `turn.started` (`server/drivers/openai-chat.ts:512-513`).
2. **No session.** The driver never reads `resumeCursor`, `sessionReset` or
   `recoveryText`. Each request has the system prompt, every entry of
   `turn.transcript`, then the new message (`:479-509`). It emits
   `session.started` with `sessionId: null` on each turn (`:608`). At
   `54a74441f`, after a stored user message the request puts back what the
   driver sent in that turn (tool calls, tool results, the reply), when the
   model is the same and the stored replies match. Another model gets the
   reply text only (`openai-chat.ts:437-452`,
   `server/drivers/openai-chat-replay.ts:61-69`, `:78-91`, commits
   `05f3a389a`, `76bc99a4c`) (changed in v0.1.190).
3. **Tools for one turn.** The driver mounts the MCP servers at the start of
   the turn (`mountChatTools`, `:613-614`). Late servers join between
   rounds (`:630-632`). At `54a74441f`, before the first request a local
   model waits for every server, and another model waits for the servers
   that the bot listed tools from in its last turn (`openai-chat.ts:557`,
   `:839`, commit `05f3a389a`) (changed in v0.1.190).
4. **Rounds.** A loop of rounds (`:622`). At the top of each round, the
   parked steers go in as one user message (section 3.8).
5. **Limits in one turn** (`:145-146`, `:192`, `:430`, `:764-791`):
   - 200 tool calls.
   - 3 nudges after an announcement with no call.
   - 2 corrective rounds for a local model.
   - a repeated tool call id refuses the turn.
   - a stream frame over 2,000,000 characters fails.
6. **The end.** One `finally` always runs (`:886-924`):
   1. it sets `ending`, so a later steer is refused.
   2. it closes the approval broker and ends the reply item.
   3. it closes the tools, 5 s per client or 15 s on Windows
      (`server/drivers/chat-mcp-tools.ts:211-221`). A close that cannot be
      confirmed fails the turn with "Tool processes could not be stopped;
      their execution state is uncertain." (`openai-chat.ts:892-897`). At
      `238f2c67e` a close that cannot be confirmed counts as uncertain only
      when a `tools/call` was pending. Before, any pending request counted.
      The close also cancels each pending request first
      (`chat-mcp-tools.ts:206-227`, commit `0888baa43`) (changed in
      v0.1.187).
   4. it emits `chat.notice.unreadMessage` when the turn failed with a steer
      that the model did not read (`:899`).
   5. it writes a hand-off file for a continuable failure (`:905-916`).
   6. it emits `turn.completed` (`:918-922`).
7. **Stop.** `interruptTurn` aborts the request and waits for the end
   (`:956-961`).
8. **What stays between turns.** All of it is in memory and is lost at a
   restart:
   - `delivered`: the exact text sent for each thread, so the next request
     has a byte-identical prefix for the prompt cache. The limits are 256
     threads and 24,000 extra bytes (`:148-190`, `:219`). At `54a74441f`
     this is `createChatReplay` in `server/drivers/openai-chat-replay.ts`.
     It keeps the sent user messages and, after an `ok` turn, the whole
     turn as sent. The key is the pair of thread and bot. The limits are 256
     conversations and 64 MiB of kept turns. The limit of 24,000 extra bytes
     is gone (`openai-chat-replay.ts:18-20`, `:74-112`;
     `openai-chat.ts:174`, `:436`, `:850`; commits `05f3a389a`,
     `76bc99a4c`) (changed in v0.1.190).
   - `sessionGrants`: the "Allow for this session" grants, at most 256
     (`:220-221`).
   - The models that refused a reasoning echo, and the route state
     (`:207-208`).
   - At `54a74441f`, also: the MCP servers that each bot listed tools from
     in its last turn, and the context window that a local server refused
     a request with (`openai-chat.ts:176`, `:178`) (changed in v0.1.190).

   After a restart, one request misses the cache. No part of the
   conversation is lost, because it comes from the store.

### 3.4 One ACP turn: the parts this feature adds

`acp-core.md` has the ACP core. This feature adds four facts, and a fifth
since v0.1.194.

1. **The pool key.** `sessionKey = JSON.stringify([mcpServers, toolScope,
   inheritedScopeFingerprint])` (`server/drivers/acp/core.ts:945`). With the
   driver flag `restartOnMcpChange`, the driver uses a pooled process again
   only when the key and the hash of the held system prompt are the same
   (`:953-954`). The key holds the bearer tokens, so a stable bearer keeps
   the process warm. Since `be32e53f6`, Antigravity sets this flag too,
   because its live process keeps the MCP bearer that it opened first
   (`server/drivers/antigravity.ts:202-204` at `54a74441f`) (changed in
   v0.1.190).
2. **MCP after `initialize`.** The URL or stdio form of our own servers, and
   the byte budget, come from the agent's `initialize` answer
   (`:1133`, `:1176`, `server/drivers/own-mcp-http.ts:66-88`).
3. **The rebuild** (section 3.9). The ACP core sets `rebuilt: true` and
   shows the person no notice (`acp/core.ts:1195`).
4. **Steer prompts.** After the turn's own `session/prompt` answers, the
   core waits for each open steer (`:1298-1306`, section 3.8).
5. **A prompt note and a quiet hint.** Since v0.1.194 `AcpSupport` extends
   `QuietHints`. An adapter can add a fixed `promptNote` to each prompt and
   name its open connection with `quietConnection`. Antigravity uses both:
   its note tells the model not to hold turns open
   (`acp/core.ts:97`, `:1293`, `:1300`; `antigravity.ts:71-72`,
   `:227-228` at `26a102f16`, commits `48ded2b7d6`, `2e921f6962`) (changed
   in v0.1.194).

### 3.5 Warm engines

**The Claude process.**

1. **Idle close.** A process with no turn closes after its idle time:
   - 10 min by default, 150 s on a box of 1.5 GB or less, 10 s at least
     (`server/drivers/session-idle.ts:51-58`).
   - 30 s for a conversation that nobody watched in 30 min
     (`:232-234`).
2. **The idle-engine cap.** At most `OMB_IDLE_ENGINES_MAX`, or 1 for each
   2 GB between 4 and 8, or 2 on a small box (`:110-121`).
3. **Cost.** "One warm engine and its MCP servers take 250 to 450 MB"
   (`:52-53`).
4. **A presence hold.** When the person has the conversation open, the
   process stays 10 min past the activity, with keep-warm on or off
   (`server/host/warm-summary-host.ts:38-39`, `:240-246`).

**The Codex process** (`server/drivers/codex-warm.ts`).

1. **Keep.** After a completed turn, the driver keeps the app server, one
   for each conversation, when all of these are true (`codex.ts:679-680`):
   - the turn ended `ok` and has a contract and a native thread.
   - no stop, abandon, dispose or MCP failure happened.

   `OMB_CODEX_SESSION_KEEP=0` turns the keep off (`codex-warm.ts:261`).
2. **Reread.** At the keep, the driver asks `config/read` once more and
   stores its digest (`:346-357`).
3. **Take.** The pool hands a process back only to its own conversation,
   with an equal contract and the same native thread (`:361-373`). "A kept
   process is never handed to another conversation" (`:266`).
4. **The contract.** It holds digests of these parts (`:143-212`):
   - `config.toml`.
   - the CLI path, mtime and size (an update in place changes it).
   - the arguments, each env value, the box and the thread parameters.
   - the folder.
   - the login account, not the token (Codex rewrites `auth.json` when it
     renews a token).
5. **Between turns.** A request from the engine gets JSON-RPC -32601 "No
   <product> turn is running on this thread." (`:129-133`). The driver
   tracks the token total of the kept thread, so the next turn books only
   its own usage (`:134-136`).
6. **The end.** The driver kills the whole tree, because MCP servers and
   shells can outlive the app server (`:288-297`). A lent process (for a
   compaction) retries a failed kill. A kept process gets one attempt only
   (`codex-warm.test.ts:324`).

**Prestart (Claude).**

1. **The last launch.** The server keeps the last launch of each bot, at
   most 32. It keeps a launch only when it mounts only our own servers
   (`server/engine-prestart.ts:76-83`, `:100`). Changed in v0.1.199: a
   launch with `custom`, `browser`, `composio` or this computer also
   starts ahead (see "Changes up to `551b3a887f`", item 3). Only a launch with no `custom`
   server and no text like a secret survives a restart (see "Changes up to `551b3a887f`", item 4).
2. **When it starts a spare.**
   - A new conversation starts a spare that waits 30 s.
   - A conversation that the person opens (desktop app only) starts one
     that waits 180 s (`:140-166`, `session-idle.ts:235-246`).
   - At most 2 spares wait at a time.
   - The memory gate is `prestartAllowed` (`session-idle.ts:252-256`).
3. **Reconnect before the take.** The tool lists of `browser`, `computer`,
   `data`, `email` and `device` work only during a turn. So before a turn
   takes a spare, the driver asks the CLI to reconnect those servers, 3 s
   each (`server/drivers/claude-prestart.ts:1-15`). Since v0.1.195 the
   request is the SDK's `reconnectMcpServer` (Claude Code 2.1.321,
   `claude-prestart.ts:1-6`, `:10` at `26a102f16`) (changed in v0.1.195).
4. **A CLI with no reconnect.** A CLI that answers `unsupported_request`
   turns prestart off until the server restarts (`:17-22`). Since v0.1.195
   any error that matches `/unsupported/i` does so (`:36-37` at
   `26a102f16`) (changed in v0.1.195).
5. **The take.** A turn takes a spare only when the launch key and the
   session are the same. Else the driver closes the spare with no grace
   (`claude.ts:1096-1128`).

**The keep-warm ping (Claude).**

1. **When.** Only for a subscription sign-in, after an `ok` turn with at
   least 50,000 context tokens (`server/cache-keepwarm.ts:6-7`, `:162-192`,
   `server/index.ts:5156-5165`). At `54a74441f`, also for a custom Claude
   endpoint whose instance config has `cacheKeepWarm: true`, which the
   person sets to say that the gateway keeps a one-hour cache. No code
   checks that claim. The rule is `cacheKeepWarmUnavailableReason`
   (`server/claude-endpoints.ts:68-83`, called at `server/index.ts:5172`,
   commits `d5d7a454f`, `f8bc11d08`) (changed in v0.1.190).
2. **The window.**
   - A ping goes 50 min after the last request.
   - The window is 180 min by default (15 to 1,440).
   - A busy bot is asked again after 1 min (`cache-keepwarm.ts:13-20`).
     (changed after v0.1.198: only the thread of the ping and its group
     turn make it busy. See "Changes up to `741b0e8684`", item 3.)
3. **The stops.** A cold cache is never pinged. A ping that writes 10% or
   more of what it reads ends the window (`:59-62`, `:86-99`, `:135-137`).
   (changed after v0.1.198: a ping that read 0 and wrote 0 tokens gets one
   more try after 60 s. See "Changes up to `741b0e8684`", item 3.)
4. **The fork.** A ping is `--resume <s> --fork-session
   --no-session-persistence` with the exact launch contract, so the prefix
   is the same bytes and the provider reads the cache (`claude-keepwarm.ts:43-62`).
   Since v0.1.195 the fork is the SDK options `resume`, `forkSession: true`
   and `persistSession: false` (`claude-keepwarm.ts:48-59` at `26a102f16`)
   (changed in v0.1.195).
5. **No tools in a fork.** The permission proxy points at a dead socket. A
   `PreToolUse` hook denies every call. The hook variables are removed
   (`:64-80`, `:184-185`). Before v0.1.195 the dead socket did this. Since
   v0.1.195, `canUseTool` denies each call with "<product> keep-warm ping:
   no tools", and the question server `ogb` is listed with no answerer. The
   hook and the removal stay (`claude-keepwarm.ts:155-157`, `:162`,
   `:166-173` at `26a102f16`) (changed in v0.1.195).
6. **Files.** The contract holds the turn's credentials and is kept only in
   memory. The files of the fork are 0600 in a temp folder that is removed
   when the fork ends (`:29-37`, `:169-182`, `:209`).
7. **Abort.** A turn that starts aborts a ping in flight
   (`cache-keepwarm.ts:152-160`). The abort kills the fork and returns
   `ok: false`, so the ping is not booked (`claude-keepwarm.ts:212-215`,
   `cache-keepwarm.ts:122`). The prompt was already on stdin
   (`claude-keepwarm.ts:237`). Since v0.1.195 the fork runs through
   `runClaudeOnce`, which pushes the prompt and then stops the tree at the
   abort. The ping still returns `ok: false` (`claude-sdk.ts:192`,
   `claude-keepwarm.ts:179` at `26a102f16`) (changed in v0.1.195).

**The warm summary (Claude).** `context.md` §3.4 has the schedule.

1. **The run.** Claude Code's own `/compact` runs on a persisted fork, with
   a limit of 5 min (`server/drivers/claude-warm-summary.ts:14-25`).
2. **The swap.** The conversation moves to the fork only when no turn
   started in the meantime (`:129-146`).
3. **Parked contracts.** The contract of a process that closed for idleness
   is parked for 1 hour (at most 200), so a summary can still fork it
   (`:16-18`, `:88-109`).

**A restart.** Nothing warm survives. "Nothing is persisted: after a restart
the CLI relaunches with a fresh system prompt that misses the cache anyway"
(`cache-keepwarm.ts:7-8`). A restart loses:

- the windows, the contracts, the spares and the parked forks.
- the bearers and the last launch of each bot. Changed in v0.1.199: the
  last launch, with no bearer, survives in `engine-launches.json`. A
  launch with `custom` servers or text like a secret does not
  (see "Changes up to `551b3a887f`", item 4).

Only the cost history file survives (`claude-cost-history.ts:7`).
Changed in v0.1.199: `engine-launches.json` and `prepared-threads.json`
survive too (see "Changes up to `551b3a887f`", item 2 and 4). `dispose`
stops every engine tree, because "Engines lead sessions of their own, so
nothing stops them once this server exits" (`claude.ts:1948-1949`).

### 3.6 Capabilities that end with the turn

1. **One bearer, a new record each turn.** The bearer string stays the same
   while the bot, thread, kind and grants stay the same (`server/index.ts:1655-1657`,
   `:1673`). The record behind it belongs to one turn. A mint for a turn
   that is not active throws "cannot mint an integration capability for an
   inactive turn" (`:1669-1672`).
2. **The grants of the key.** The grants leave out `generation`, `depth`,
   `roomHandoffId` and `skillAuthoring`, and add the approval level
   (`:1657-1660`). A security invariant says that the server reads these
   turn facts "from that record on every call, never from the engine"
   (`:1651-1653`).
3. **Revocation.** A new turn on the thread revokes the record of the turn
   before it (`:1644-1649`). These events also revoke it:
   - the engine reports the end of the turn (`:1740-1745`).
   - the thread ends (`:1719-1722`).
   - the server shuts down (`:1724-1732`).

   A record that no turn ended expires after 30 days (`:1610`).
4. **A new bearer each turn.** The computer gets a new bearer each turn:
   "an engine whose own process bridges into a machine that can stop
   between turns needs a fresh start, which a new bearer forces"
   (`:1672-1673`).
5. **What a revoked bearer gets.** A call gets 401 "the internal turn
   capability has expired". The proxy turns that into a tool error with a
   recovery text (`server/harness-mcp-proxy.test.ts:73-112`).
6. **Claude switches.** Each launch sets `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1`
   and `CLAUDE_CODE_DISABLE_CRON=1`: "Approvals and browser credentials
   expire at the turn boundary; native background workers and cron jobs
   must not outlive it" (`claude.ts:1067-1068`).
7. **The hook bearer.** It is in a file for each thread that the driver
   writes again each turn, "so a long-lived CLI process never presents a
   stale token" (`:1049-1057`).
8. **A background result.** A result with `origin.kind =
   "task-notification"` does not end a turn or use its permissions
   (`docs/verification/claude-tool-lifecycle.md:16-19`, `claude.ts:1475-1476`).
9. **Asks at the end.** At `settle`, each open ask gets the system reply:
   a question gets "<product>: the turn is ending — wrap up." and a
   permission gets a deny with "<product>: the turn ended"
   (`claude.ts:293-297`, `:1284`). Since v0.1.195 the asks are in process,
   with the same texts (`claude-asks.ts:31-35`, `claude.ts:1107` at
   `26a102f16`) (changed in v0.1.195).
10. **Per-turn limits.** The server counts the limits of one turn (bots
    made, threads opened, room posts), not the proxy that a warm engine
    keeps (`docs/verification/claude-tool-lifecycle.md:62-65`).
11. **A bad reply from the harness.** After v0.1.198, a 2xx reply on the
    loopback routes with a body that is not a JSON object is a tool error,
    not a success (`server/drivers/agents-client.ts:44-48`). See "Changes
    up to `741b0e8684`", item 1.

### 3.7 How MCP servers load

**Claude** (`claude.ts:959-1045`).

1. **The order.** `composio`, our own apps, the local computer (never
   pre-allowed), `agents` (pre-allowed), `phone`, `browser`, `data`,
   `device`, `email` (only its read tools pre-allowed), then `dweb`.
2. **The person's servers.** They come next. They are not pre-allowed, so
   each call goes to the approval broker (`:1001-1010`). Since v0.1.195 the
   call goes to `canUseTool` in the driver process, and a person or project
   server named `ogb` is skipped (`claude.ts:794`, `:802`, `:1014` at
   `26a102f16`) (changed in v0.1.195).
3. **The project's `.mcp.json`.** Its servers merge last, only when the turn
   is isolated, and never for a guest (`:1013-1019`). The file is read with
   no size or type check (`server/drivers/claude-project-mcp.ts:9`).
4. **Tool search.** `ENABLE_TOOL_SEARCH=true` goes in the private settings,
   so each server without `alwaysLoad` loads its schemas only when the model
   searches for a tool (`server/drivers/claude-tool-search.ts:1-16`,
   `claude.ts:1061-1062`).
   - Only `ogb`, `agents` and (when the turn plans to browse) `browser`
     load at once (`claude.ts:979-984`).
   - The person's own opt-out in `~/.claude/settings.json` still counts
     (`claude-tool-search.ts:102-104`).
5. **Deferred agents tools.** The `agents` server sends 4 tools whole (5
   for a Chief) and only the names of the rest
   (`server/drivers/agents-claude-defer.ts:13-21`). A test holds these bytes
   within 2%, and the total under 8,000 bytes
   (`agents-claude-defer.test.ts:60-73`).
6. **A failed server.** At `e1cc6a290`, after the tag (commit `3ce9cc7bf`,
   issue #4386): when the `system/init` message of the CLI names a
   configured server as failed, the driver sets `customMcpFailed`
   (`claude.ts:1375`). At the end of the turn it closes the process with
   the reason "an MCP server did not connect" (`:1293`), as it already did
   for team tools that did not connect. The next turn starts a new process
   with `--resume`, and that process connects the server again. The rule
   is the same at `26a102f16` (`claude.ts:1116`). Before this
   commit, the warm process stayed, and the tools of that server did not
   come back until a larger change (an app restart, a server edit or a model
   change). Test: `server/drivers/claude.test.ts:3848`.

**Codex** (`codex.ts:440-560`, `server/drivers/codex-mcp-mount.ts`).

1. **Mounts.** Each mount is `-c mcp_servers.<name>....` with env names only
   in argv, "so credentials never appear in process listings"
   (`codex-mcp-mount.ts:31-32`). Since v0.1.195 a bot's own servers go in
   the `config` of the thread request, because Windows caps a command line
   at 32,767 characters, about 40 proxied URL servers
   (`codex-mcp-mount.ts:12-15`, `codex.ts:449`, `:536` at `26a102f16`).
   Each server outside the core set gets our own tool search
   (`codex-tool-search.ts:1-4`, `codex.ts:447` at `26a102f16`) (changed in
   v0.1.195).
2. **Name collisions.** A name that `config.toml` already has gets a
   suffix, because "stdio over url is 'invalid configuration' that kills
   the turn" (`server/drivers/codex-mcp-names.ts:1-3`, `:83-88`).
3. **The startup wait.** After the thread request, the driver waits until
   each enabled mount reports `ready`, `failed` or `cancelled`, at most
   30 s (`server/drivers/codex-mcp-startup.ts:2-5`, `:37-72`).
   - A timeout lets the turn start.
   - A stop or an exit ends the wait, with no `turn/start`.
   - The wait is skipped on a reused process, and on Codex older than
     0.117.0. That gate reads the version string, not a capability flag
     (`:8-12`).
4. **The slot during the wait.** The launch slot stays held during the wait
   (`codex.ts:1351-1363`).
5. **A failed server.** A failed optional server does not stop the turn.
   `mcpFailed` stops the keep, so the next turn starts cold (`:909-910`,
   `:679`).

**ACP** (`server/drivers/turn-mcp.ts`).

1. **The built-ins.** They go in a fixed order: `agents`, `browser`,
   `data`, `email`, `device`, `computer` (`turn-mcp.ts:33-39` at
   `238f2c67e`). `composio` and our own apps come last, after the person's
   servers (`:56-58`, commits `eb4538713`, `97da560c9`) (changed in
   v0.1.187).
2. **The person's servers.** They come after the built-ins above and before
   `composio`. A name that a built-in above has is skipped. The name
   `composio` or own apps is skipped only when that bridge is on the turn
   (`:43-46` at `238f2c67e`) (changed in v0.1.187). A URL server always
   becomes a stdio remote proxy (`:49`).
3. **The count budget.** A tool count budget gives `agents` its whole list
   first and shares the rest (`:71-83`).
4. **The byte budget.** One native CLI gets a byte budget for the whole
   session (section "Two budgets" below).

**Chat API** (`openai-chat.ts:613`, `server/drivers/chat-mcp-tools.ts`).

1. **Required servers.** Only the `agents` server and a Local VM are
   required. Any other built-in that fails is skipped, and the model is told
   (`chat-mcp-tools.ts:561-566`, the v0.1.153 fix; `:594`, `:769` at
   `238f2c67e`).
2. **Start limits.** 8 s, 30 s on a Cloud, 20 s for a built-in on Windows,
   and at least 20 s for `agents`. At most 32 servers (`:77-99`, `:593`;
   `:77-100`, `:620` at `238f2c67e`; `:80-103`, `:626` at `54a74441f`).
   At `54a74441f`, a configured server that joins in the background and
   starts through a package runner (`uvx`, `npx` and others) gets 120 s,
   the time of its start check (`server/mcp-start-time.ts:3-8`,
   `chat-mcp-tools.ts:826-829`, commit `d92aa550c`) (changed in v0.1.190).
3. **What the first request waits for.** At `54a74441f`, a local model
   waits for every server. Another model waits for the required servers
   and for the servers that the bot listed tools from in its last turn
   (`waitFor`, `chat-mcp-tools.ts:117`, `:803-810`; `openai-chat.ts:557`,
   `:839`, commit `05f3a389a`). The others join between rounds (changed in
   v0.1.190).
4. **Stop.** The tools close at the end of the turn (section 3.3).
5. **Cancel and a failed start.** At `238f2c67e` the client never cancels
   `initialize`, cancels any other request at its timeout, and cancels
   each pending request when it closes (`:206-219`, `:288-294`). A failed
   start writes its phase on the log line that skips the server (`:690`).
   See "Changes up to `238f2c67e`" (changed in v0.1.187).

**Pi** (`server/drivers/pi-mcp-servers.ts`). At `238f2c67e` the agents
server gets `agentsStartupMs()` (at least 20 s), and each other command
server keeps 8 s (`pi-mcp-servers.ts:49`;
`server/drivers/pi-mcp-extension.ts:85`, `:107`, commits `696a3bfb6`,
`87fdf2c5d`) (changed in v0.1.187). `composio` comes first in its list
(`pi-mcp-servers.ts:16`).

**Our own servers by URL** (`server/drivers/own-mcp-http.ts`).

1. **Why.** Each stdio proxy is "one Node helper per server, about 7
   threads each, all counted against a container's pids limit" (`:1-3`).
2. **The URL form.** It has the same token, so it has the same identity
   (`:3-4`).
3. **What stays stdio.** The permission server, the phone tools and the
   person's servers (`:4-5`).

**The harness proxy** (`server/harness-mcp-proxy.ts`,
`server/harness-mcp-request.ts`).

1. **Local answers.** `initialize` and `ping` are answered locally. Only
   `tools/list` and `tools/call` reach the server
   (`harness-mcp-request.ts:76-84`).
2. **The token never leaves the machine.** It is sent only to an `http`
   loopback URL with no path, no user and no query, and redirects are
   refused (`:86-96`).
3. **Limits.**
   - 1 MiB in, 16 MiB out, 16 requests in flight
     (`harness-mcp-proxy.ts:12`, `:22-26`, `:34`).
   - Timeouts are 130 s by default, 550 s for the computer and 705 s for a
     device (`server/harness-budget.ts:2-18`).
4. **Errors.** A `tools/call` error is a tool result with `isError: true`
   and a recovery text. The text tells refused, reset and timed out apart
   (`harness-mcp-request.ts:31-47`).

**Two budgets.**

1. **A count.** The driver learns the count from a refusal of the provider,
   retries one time, and keeps the count in memory only
   (`server/tool-count-limit.ts:82-120`).
2. **A byte size.** One native ACP CLI keeps about 58,700 bytes of tool
   definitions for the session. Past that it "leaves out the session's
   largest tools first" (`server/drivers/session-tool-budget.ts:6-8`). The
   reference project sets 55,000 bytes (`server/tool-list-budget.ts:17`) and
   gives each server a share.
   - For a relayed server, the next session sizes it from a record of the
     session before (`session-tool-budget.ts:3-5`, `:79-84`). A server is
     relayed when its script name matches a pattern. At `54a74441f` the
     pattern also has the Local VM and VPS computer bridges
     (`session-tool-budget.ts:24`, commit `3fa9bc914`) (changed in
     v0.1.190).
   - Over the budget, the reference project writes only a log line
     (`:90-92`). (changed after v0.1.198: first, the person's own relayed
     servers move to a tool search. See "Changes up to `741b0e8684`",
     item 4.)
   - The budget applies only when the agent's `initialize` names that CLI
     (`own-mcp-session-budget.test.ts:174-180`).
3. **The right to call.** A trim hides a definition. It does not remove the
   right to call the tool (`server/drivers/agents-mcp.ts:22`).

### 3.8 Steering into a running turn: the engine side

`queue-and-steer.md` §3 has the queue, the server's choice and the drain.
This section has what the engine does with a steer.

**The gates on the server.**

1. **The flags.** A steer needs `capabilities.queueing && adapter.steer`
   (`server/index.ts:7166`). Pictures also need `steerImages &&
   nativeImageInput`, and no videos (`:6078-6081`, `:7160-7164`). No driver
   name is checked.
   - The client reads the flags from `GET /api/instances`. Until
     `1b5e01402` (after the tag v0.1.186), a member (a session with the
     client scope) got 403 on that route, so the composer had no flags and
     never offered "Steer now" to a member. Now the route is on the client
     allow list (`server/request-auth.ts:349-350` at `e1cc6a290`), and a
     member gets a short list with the capabilities but no accounts, paths
     or addresses (`server/routes/instances.ts:76-83`, `:133`, commit
     `d48ce8033`).
   - Only Claude sets `steerImages` (`claude.ts:1891`).
     (Changed in v0.1.200) Now at `claude.ts:1714`, and the instance
     list carries `steerImages` (`server/harness/registry.ts:738` at
     `3597bf62b6`). See "Changes up to `3597bf62b6`", item 7.
   - ACP sets `queueing` only when the adapter has a steer
     (`server/drivers/acp/capabilities.ts:20`), and it refuses pictures
     (`acp/core.ts:1500-1501`).
2. **The engine that started the turn.** A steer goes to that engine, not to
   the bot's engine of now: "An interrupt or steer must reach the engine
   actually running, whatever the bot's settings say now"
   (`server/index.ts:6072-6076`).
3. **Checks after the wait.** After the steer call returns, the server reads
   the bot and the task again (`:7178-7182`). Test: a delayed steer after
   the bot is deleted gets 404 (`server/steer-e2e.test.ts:581`).
4. **A late "steered".** When the driver says `steered` but the turn has
   ended, the arrival path answers 409 "the running turn ended before the
   steered message could be recorded" and stores nothing (`index.ts:7186-7191`).
5. **Steers from the server itself.**
   - The loop guard steers a note into an unattended turn that loops
     (`:6982-6994`).
   - Question routing steers a teammate's answer (`:3842`).
   - Codex steers the answer of an async question (`codex-questions.ts:35`).

**What "steered" means for each engine.**

| Engine | The wire | "Steered" means | Read signal |
|---|---|---|---|
| Claude | One stream-json user line with a new `uuid` on stdin (`claude.ts:1744-1747`). Since v0.1.195, an `SDKUserMessage` with a new `uuid` pushed on the query's input (`claude.ts:1603-1605` at `26a102f16`) (changed in v0.1.195) | The write to stdin worked (`:1752`). Since v0.1.195, also a steer while the CLI still starts up, before any write (`:1608-1611` at `26a102f16`) (changed in v0.1.195) | Yes, from CLI 2.1.282: an echo `{type:"user", isReplay:true, uuid}` when a model call takes the line in (`:1451-1455`). Nothing else reads it |
| Codex | `turn/steer {threadId, input, expectedTurnId}`, 10 s (`codex.ts:705-721`) | The RPC answered | No |
| Chat API | Nothing on the wire. The text goes in `asides` (`openai-chat.ts:964-969`) | Parked in memory | No signal to the server. The driver knows when it splices the text in (`:623-629`) |
| ACP, command (Hermes, custom) | A second `session/prompt` with `/steer <text>` | The agent's answer accepts it | No |
| ACP, request (OpenCode) | `_session/steering`, 15 s (`acp/core.ts:280`) | The request resolved | No |
| ACP, prompt (Devin, the steering engine. Since v0.1.194, Devin and the SDK coding engine. Since v0.1.196, the steering engine again, `server/drivers/acp/grok.ts:377-385` at `68e42e6e61`. Since v0.1.199, Antigravity 1.5 or later too, gated by its `initialize` (see "Changes up to `551b3a887f`", item 1)) | A second `session/prompt` with the text (`acp/steer.ts:139-156`). The SDK coding engine marks a folded reply with `_meta.<engine>.steered` (`server/drivers/grok-build/driver.ts:137-141` at `26a102f16`) (changed in v0.1.194) | The prompt was sent | No |
| Pi (added at `54a74441f`) | A `steer` frame with its own id, 20 s (`server/drivers/pi.ts:537-552`) | Pi answered that `session.steer()` took it. Since `54588180f`, a steer before Pi accepted the turn's own prompt is `refused`, because it "would start its own run" (`pi.ts:442`, `:538`, `:872`) (changed in v0.1.190) | No |

**The Claude steer, step by step** (`claude.ts:1734-1753`).

1. **Refused.** The steer is refused when there is no session or no turn,
   the turn is settled, the session closes, or the child has exited
   (`:1736`).
2. **Counted first.** A new `uuid` goes into `pendingSteers` before the
   write: "a `result` read while the words are in flight must hold for them"
   (`:1744-1746`).
3. **A failed write.** It removes the uuid and returns `refused`
   (`:1747-1750`).
4. **A held result.** If a result is held, the steer gives the grace its
   full time again (`:1751`, commit `2130df92e`).
5. **The answer.** The steer returns `steered`, never `indeterminate`.
6. **Since v0.1.195** (`claude.ts:1592-1619` at `26a102f16`): a steer after
   Stop is refused (`:1594`). While the CLI still starts up, the steer
   returns `steered` before the write. The words wait in order behind the
   turn's own message. The comment says that "A CLI that never starts fails
   the turn, which offers them again" (`:1606-1611`). The open case is
   another one: `writeUser` refuses the write after Stop or after the turn
   changed (`:618-634`), and then the steer only removes its uuid. Inferred:
   the server then keeps a `steered` message that the CLI never read
   (changed in v0.1.195).

**One logical turn over several native turns (Claude).**

1. **The hold.** At each `result`, the driver holds the result when a steer
   waits or `queued_turn_count > 0` (`claude.ts:1531-1550`). The reason is
   in the code: "a turn.completed now would revoke the turn's capabilities
   under the continuation (its internal tools would answer 401)"
   (`:1532-1533`).
2. **A count of 0 decides nothing.** "queued_turn_count … misses a stdin
   steer not yet queued: it said 0 and the CLI ran the message 58 ms later.
   So 0 decides nothing." (`:1527-1530`).
3. **No echo.** Without `--replay-user-messages`, the driver cannot tell a
   folded steer from one that runs next. So it holds one time and clears
   the set (`:1534`).
4. **The grace.** `STEERED_CONTINUATION_GRACE_MS = 2_000`. With no `init`
   of the next native turn in that time, the held result settles the turn
   (`:309-311`, `:1536-1546`).
5. **The silence limit.** After the continuation's `init`,
   `STEERED_CONTINUATION_SILENCE_MS = 30_000`. A continuation that stays
   silent ends with `runtime.error` "Claude began a steered message but
   went silent; the turn was closed." (`:313-315`, `:1361-1374`).
6. **Usage and cost.** The driver adds the usage of the native turns. Cost
   takes the latest value, because the CLI reports a running total
   (`server/drivers/claude-turn-result.ts:11-32`).
7. **The proof.** An e2e test: the internal tools answer 200 during the
   continuation and 401 after it, and the event file has exactly one
   `turn.completed` (`steer-e2e.test.ts:327`).
8. **A late steer.** A steer that the CLI takes later than 2 s after the
   held result runs in the warm process after `turn.completed`, with the old
   turn id in its frames (`claude.ts:1301`). Inferred from the code, not
   tested.

**The ACP steer at the end of a turn** (`acp/core.ts:1298-1324`).

1. **The wait.** After the turn's own `session/prompt` answers, no new steer
   is taken. The core flushes the text and waits for each open steer
   prompt: "a steer the agent ran as a prompt of its own streams into this
   turn until then" (`acp/steer.ts:42-44`).
2. **A failed steer prompt.** A prompt steer that failed after `steered`
   fails the whole turn (`acp/core.ts:1305`).
3. **Folded replies.** A reply marked as folded does not decide the stop
   reason (`acp/steer.ts:166-169`). The steering engine marks it with
   `_meta.completionKind = "removedFromQueue"` (`server/drivers/acp/grok.ts:381`).
4. **One at a time.** The command and request kinds send one steer at a
   time (`acp/steer.ts:66-68`, `:101-134`).

**The steering engine** (`server/drivers/acp/grok.ts:365-419` at
`68e42e6e61`). Commit `08555d2757` (v0.1.194) removed this driver. Commit
`9364a21d41` (v0.1.196) brought it back with the same code, next to the
SDK coding engine. The points below describe the code before v0.1.194
and again from v0.1.196 (changed in v0.1.196). Their line numbers are
the old ones. At `68e42e6e61` the fact is at `:374-376`, the check at
`:377-385`, the write at `:393-419` and its call at `:643`. The comment
on `api_key` is at `:410`, and the engine home at `:34-36`.

1. **The engine fact.** For its CLI 1.0.89, `[ui] follow_up_behavior =
   "steer"` in its `config.toml` puts a second `session/prompt` into the
   running turn. The default "queue" makes the second prompt wait for the
   end of the turn. `initialize` does not report the setting (`:369-371`).
2. **The check.** Its prompt-steer object reads `config.toml` from the
   engine home on each turn. It is on only when the value is "steer". A
   read error means off, and then the steer is refused with no send
   (`:372-380`).
3. **The write.** Before each turn of a signed-in account, the driver writes
   `follow_up_behavior = "steer"` into that `config.toml`, unless the file
   already sets it or is not clear (`:388-414`, `:636`). The new file is
   0600, made with `wx`, then renamed, because the file "can hold `api_key`
   values" (`:404-406`).
4. **The engine home.** It is the engine's home variable, else a folder in
   the user's home (`:33-35`). If no instance home is set, the file is the
   person's own file. Not verified.
5. **A queue that looks like a steer.** The capability `queueing` is static,
   so a person who chose "queue" gets the steer path, and the engine
   refuses each steer. The e2e test uses this case as "an engine without
   live steering" (`steer-e2e.test.ts:123`, `:614`). Since v0.1.199 this
   is also true for Antigravity on the packaged server or a CLI older
   than 1.5 (see "Changes up to `551b3a887f`", item 1).

**The chat API steer** (`openai-chat.ts`).

1. **Park.** `steer` pushes the text to `asides` and returns `steered`. It
   returns `refused` when no turn runs or `ending` is set (`:964-969`).
2. **Splice.** At the top of each round, the driver takes all asides, joins
   them with a blank line and adds them as one user message. It never does
   this inside a tool batch (`:623-629`).
3. **The read point.** The tool calls of one batch run one after the other
   in one round (`:798-880`). So a steer that arrives during a batch is read
   only after the last call of the batch.
4. **A final answer with asides.** When the model gives its final answer and
   asides wait, the driver keeps the answer and runs one more round
   (`:778-781`, commit `86f082c93`).
5. **No round cap.** Since commit `d6788b49c` there is no limit on rounds.
   Repeated steers can make one turn longer, up to 200 tool calls (`:145`,
   `:791`). Inferred, not tested.
6. **The Stop window.** `ending` is set only in `finally` (`:887`). Between
   `abort()` and `finally`, a steer returns `steered`, the server stores it,
   and the turn ends with only the unread notice (`:899`). Inferred, not
   tested.

**Why a steered message was sent two times before v0.1.182.**

1. **The rule.** The "person first" rule stops a turn when its oldest tool
   call runs 60 s while the person's message waits
   (`server/host/person-first.ts:12`, `:98-126`). (Changed in v0.1.200:
   a typed message that carries the context of the person's apps, an open
   page or a pointed part of a page now arms the rule too. In v0.1.201 a
   browser page is one more such context. Only a message that an app
   sent does not arm it. See "Changes up to `3597bf62b6`", item 11.)
2. **The requeue.** A steered message has a `requeue` callback. When the
   turn stops, the callback puts the same row back at the front of the
   queue (`server/index.ts:7192-7209`).
3. **The bug.** The engine reads a steered message together with the result
   of the tool call that runs at that time. Before the fix, the watch set
   `read = true` at a tool `item.completed` but kept the `requeue`.
   - The next tool call ran long with no text before it.
   - The rule stopped the turn and the message went back to the queue.
   - The engine had already read the words, so they ran a second time.
4. **The fix.** Commit `1128b084f`, merged as `a28d29d3d`, in v0.1.182: at
   each tool `item.completed`, every wait loses its `requeue`. "The engine's
   next step reads a steered message with this result, so queueing it again
   would run it twice" (`person-first.ts:165-167`). Test:
   `server/host/person-first.test.ts:81`.
5. **The cause that stays.** The server still guesses "read" from "a tool
   call completed". No driver sends a read event. The Claude driver has
   the echo, but it only deletes the uuid (`claude.ts:1451-1455`).

**Open cases at `42f86aefd`.**

1. **A loss.** Inferred, not tested.
   - After the first tool result of a batch, the rule drops the `requeue`
     (`person-first.ts:163-167`).
   - The chat API reads asides only after the whole batch
     (`openai-chat.ts:623-629`).
   - If the second call runs 60 s, the turn stops with no requeue. The
     engine never gets the words, and the person gets only
     `chat.notice.unreadMessage`.
2. **A second send on the queue steer route.** Inferred from the code, not
   tested.
   - The route stores rows only for `steered` with a busy bot, or for
     `indeterminate` (`server/routes/bot-messages.ts:431-434`).
   - A `steered` that returns after the turn ended restores the queue and
     drains it (`:466-468`). For Claude, the words are already on stdin.
   - The arrival path does the opposite: 409 and no row.

### 3.9 Rebuilt conversations

1. **The server decides.** The server, not the driver, decides between a
   resume and a rebuild (`server/resume-plan.ts:18-37`,
   `server/turn-context.ts:61-81`; `:67-91` at `238f2c67e`).
   - After a compaction, a turn with no new message of the person ends
     with a fixed line that tells the engine to continue the pending work
     (`turn-context.ts:41-42`, `:74-75` at `238f2c67e`, commit `1eeba78a5`)
     (changed in v0.1.187).
   - At `eb9059671` a turn that a teammate result woke is a continuation
     too. A rebuilt or replayed text then ends with "[Current
     continuation:]", not "[Now reply to the user's latest message:]"
     (`server/turn-context.ts:63`, `:92`; `server/index.ts:7719`,
     `:7729-7734`; `server/delta-context.ts:131`; train Z1 `52e796a492`)
     (changed in v0.1.193).
   - It sends `sessionReset: !resume`.
   - It sends a `resumeCursor` only on a resume.
   - It sends a `recoveryText` only with a cursor (`server/index.ts:7735-7746`,
     `:8315-8317`).
   - The `rewound` flag clears only after a dispatch that worked (`:8352`).
2. **The texts come from stored data.** The recovery text and the inline
   rebuild come from the stored branch (`selectReplay`'s `inline`, with
   tool lines when that setting is on). The `transcript` field has messages
   only, with no tool lines (`server/context-rebuild.ts:184-190`,
   `index.ts:7697`, `:7720-7740`). Tool lines are `[ran: <name>: <target> —
   ok|failed]`, at most 120 characters and at most 20. They never have the
   result body (`context-rebuild.ts:24-25`, `:69-93`). At `54a74441f`, for
   an engine that replays natively, the transcript starts at one of a fixed
   set of cut points. Its byte budget is 2 bytes for each token of the
   context window, with no limit on the number of messages. So the start of
   each request stays the same while the conversation grows
   (`context-rebuild.ts:180-198`, `:242`; `server/host/resume-check.ts:12`,
   `:41-44`; commit `05f3a389a`) (changed in v0.1.190). (Changed in
   v0.1.200: the tool steps of a Claude subagent no longer give tool
   lines. See "Changes up to `3597bf62b6`", item 12.)
3. **Native replay is a table, not a flag.** It is a table keyed by driver
   kind (`server/runtime/capabilities.ts:12-53`). All chat kinds have
   `{ resume: false, transcript: true }`.
4. **The driver says "rebuilt".** A driver reports a new session built from
   the recovery text with `session.started { rebuilt: true }`
   (`server/contracts.ts:302-304`). The only reader is `Handoffs`, which
   then credits the new session only with what the rebuild carried
   (`server/delta-context.ts:290-297`, `:318-338`).
5. **The classification** (`server/resume-recovery.ts:1-24`). The driver
   classifies a failed resume "from the driver's protocol state, never from
   provider error text".
   - `before-accept` may replay one time.
   - `after-accept` and `unknown` may not.
6. **Claude.**
   - A `--resume` that the CLI refused before `init` rebuilds one time, with
     the same turn id (`claude.ts:1477-1483`, `:1654-1690`). The CLI either
     exits or, from 2.1.295, sends an error result and stays up.
   - In v0.1.186 (commits `5638d70a4`, `642968816`, `af534cdca`): a CLI
     below 2.1.267 keeps the system prompt it recorded at launch. When the
     prompt hash changed, the driver drops the resume and rebuilds
     (`claude.ts:941-950` at `e1cc6a290`). The release note says: "An older
     Claude CLI starts a fresh session when the bot's instructions change."
     - The check runs when `knowsRecordedPrompt` is false (`:930-931`):
       the CLI is below 2.1.267, its version does not parse, the probe gave
       no version, or the PATH of the turn finds another copy of the CLI
       than the probed one (`ownCli`, `:909`).
     - A CLI with a version that does not parse still gets
       `--system-prompt-snapshot off` (`:932`), because
       `claudeCliSupports` counts an unknown version as support. But the
       rebuild check does not trust that version.
     - The record of the prompt (`recordedPrompts`, `:747`) is in memory.
       The driver writes it at the `system/init` of the CLI, for a new
       session or for a resume that the CLI refreshes (`:1359`). So a
       replacement that stops before `init` keeps the old record, and the
       next try rebuilds again. After a server restart the map is empty, and
       no rebuild occurs. No test covers the restart.
   - An edit closes the live process with the reason "context reset"
     (`:1100`, `:1128`).
   - The notice: "<engine> could not reopen this conversation's session, so
     it went on in a new one started from the chat; results of earlier tool
     calls did not carry over." (`resume-recovery.ts:44-46`,
     `claude.ts:1376-1377`).
7. **Codex.**
   - An archived thread is unarchived and resumed (`codex.ts:1255-1266`).
   - A missing thread, an archived thread or a provider mismatch rebuilds
     one time (`:1280-1294`). At `54a74441f`, a thread that another Codex
     process holds ("already has an active writer", codex-cli 0.167.0) also
     rebuilds one time, with its own notice `busySessionNotice`. With no
     recovery text, that turn fails and tells the person to close the other
     Codex app (`codex.ts:1280-1290`, `:1326-1327`;
     `server/drivers/codex-errors.ts:15-17`, `:142-144`, `:164-169`;
     `resume-recovery.ts:48-50`, `:57-61`; commit `9a8edf9b2`) (changed in
     v0.1.190).
   - In v0.1.186 (release note: "A conversation nearing the provider's
     instruction limit moves to a fresh session."): past 85,000 characters
     of instruction blocks, the next edit moves the thread to a new session
     with
     `instructionsOverflowNotice` (`codex-instructions.ts:38-39`,
     `:104-109`, `codex.ts:1321-1331`). The commit message says that before
     this, the thread "froze silently" with a 400 error on each turn.
   - `docs/verification/codex-instructions.md:26-28` is out of date: it
     says that a failed resume is not replayed.
8. **ACP.**
   - `sessionReset` closes the pooled session (`acp/core.ts:947-950`).
   - A failed load of the live session relaunches one time
     (`:1155-1164`).
   - Else the core rebuilds, always as `before-accept`. With no recovery
     text, the turn fails (`:1166-1181`).
   - It sets `rebuilt: true` and shows no notice (`:1195`). Only `claude.ts`
     and `codex.ts` import `rebuiltSessionNotice`. At `54a74441f`,
     `codex.ts` imports `sessionRebuildNotice`, which chooses the busy, the
     overflow or the plain notice (`resume-recovery.ts:57-61`, commits
     `9a8edf9b2`, `ae5fa1ba7`). The ACP core still shows no notice (changed
     in v0.1.190).
   - A session id in the set `brokenSessions` is never loaded again, so the
     next turn rebuilds (`acp/core.ts:1127`, `:1387` at `e1cc6a290`). An
     Antigravity failure with a lost thinking signature puts the session in
     that set. Since `f44b41d31` (after the tag v0.1.186), a media part that
     Google cannot decode does the same: "file or media data is empty,
     corrupted, or malformed" (`server/drivers/antigravity-turn-outcome.ts:48`,
     `:192`). The failure text tells the person that the next message starts
     a fresh session (`:174-176`). Before, each later prompt of that session
     failed with the same error.
9. **The chat API.** It has no session. A rewind, a Start fresh, a
   compaction or an engine switch uses the same code as a normal turn
   (section 3.3).
10. **A restart.** `Handoffs` writes its record at the first acting event.
    A restart loses only the credits of `turn.completed`. The next turn
    resumes and offers those replies again (`delta-context.ts:299-308`,
    `server/delta-context.e2e.test.ts:1120`). A chat teammate cut by a
    restart runs again one time with "this turn continues it"
    (`delta-context.e2e.test.ts:650-702`).

### 3.10 Engine details

**A custom Claude endpoint** (`server/claude-endpoints.ts`).

1. **What it is.** A Claude instance whose requests go to another host that
   speaks the Anthropic API. It has its own folder, and the person's own
   Claude CLI keeps its sign-in (`:1-3`).
2. **What the instance keeps** (`:93-145`):
   - `endpointModels` (the first one is the default) and
     `requireApiKey: true`.
   - `configDir = <DATA_DIR>/providers/<id>`.
   - `access: "custom"`.
   - the token in the instance environment of `config.json`, as
     `ANTHROPIC_AUTH_TOKEN` and `ANTHROPIC_API_KEY`.
   - At `54a74441f` (`:113-165` there), also: `cacheKeepWarm: true` when
     the person opts the endpoint into keep-warm (stored only when true),
     and `endpointContextWindows`, the context window that the gateway
     reports for each model (`:159`, `:189-192`;
     `server/agent-endpoint-models.ts:54-61`; `server/drivers/claude.ts:217`,
     `:544`, `:634`; commits `d5d7a454f`, `197661372`) (changed in
     v0.1.190).
3. **The tiers.** Four tier fields map to `ANTHROPIC_DEFAULT_OPUS_MODEL`,
   `ANTHROPIC_DEFAULT_SONNET_MODEL`, `ANTHROPIC_DEFAULT_HAIKU_MODEL` and
   `ANTHROPIC_SMALL_FAST_MODEL` (`:48-53`).
4. **Edits.** A new address needs the token again. "A saved token belongs
   to the address it was entered for" (`:157-158`). At `54a74441f`
   (`:178-179` there), a new address also deletes the context windows of
   the old gateway, but keeps its model list until the models are read
   again (`:188`, `:194`, commit `028b3bcab`) (changed in v0.1.190).
5. **The turn.**
   - It strips the inherited account keys (`claude.ts:122-129`). Since
     v0.1.194 the strip drops each letter case of a key name, and on a Team
     Cloud it also drops `CLAUDE_CODE_OAUTH_*` (`claude.ts:124`, `:130`,
     `server/credential-env.ts:69-75` at `26a102f16`) (changed in
     v0.1.194).
   - It pins the model to the endpoint list (`:233`).
   - It makes the folder before each spawn, because the Cloud box needs it
     (`server/drivers/claude-endpoint-folder.ts:3-20`).
   - When a resumed thread would send more than 20 images, it folds the old
     images into a note (`claude.ts:1099`, `:1213`).

**Codex helper events** (`codex.ts:917-943`,
`docs/verification/codex-helpers.md`).

1. **The filter.** A message whose `threadId` is not the parent's is
   dropped: "only this request's parent writes or settles". After the turn
   id binds, the turn id must match too.
2. **What passes.** A connection-level `error` with no thread and no turn,
   and a `guardianWarning` scoped to the thread (Codex 0.147).
3. **Approvals of helpers.** They are not filtered. They go to the approval
   broker (`codex.ts:724-859`).

**Codex instructions with a receipt** (`codex-instructions.ts`).

1. **The receipt file.** `<DATA_DIR>/codex-instructions/<sha256(key,
   nativeThreadId)>.sha256` is JSON `{instructions, volatile?, injected?}`,
   mode 0600. It holds no prompt text (`:89-92`).
2. **A changed block.** On a resumed thread, a changed block goes with
   `thread/inject_items`, because Codex 0.153.4 keeps the first developer
   message until compaction (`:102-128`). A Codex that does not know the
   method fails the turn before the prompt with "This Codex version cannot
   update bot instructions in a resumed session. Update Codex and retry".
   At `54a74441f` the error text "unknown variant `thread/inject_items`" of
   an older Codex also gives that text (`codex-instructions.ts:123-124`,
   commit `8f34cdf1a`) (changed in v0.1.190).
3. **The two writes.** The driver writes the receipt after Codex
   acknowledges. It writes the volatile digest only after `turn/start`
   accepts the input, so a rejected turn sends it again (`codex.ts:1361-1362`).
   At `26a102f16` that write is `commitVolatile` (`codex.ts:1355`).
4. **The roster.** Since v0.1.194 the receipt also keeps the roster and the
   launched block apart (`roster`, `launchedInstructions`,
   `launchedRoster`, `launchedLength`). The roster section is taken out of
   the digest, so a team edit rides as a note in the turn, not as a new
   developer block. A compaction of the thread bumps an epoch in memory
   (`codex-instructions.ts:32-41`, `:68-79`, `:131`, `:166`, `:175`;
   `codex.ts:1042`, `:1318-1322` at `26a102f16`, commit `8c372723c1`)
   (changed in v0.1.194).

**Codex and the browser** (`server/drivers/codex-tool-surface.ts`,
`docs/verification/codex-browser-routing.md`).

1. **Off for each launch.** `-c` overrides turn off Codex's own browser,
   computer use and plugins for each launch: "Plugins the ChatGPT account
   installed reach every Codex home signed in to it (codex-cli 0.167.0)"
   (`:1-13`).
2. **Our bridge.** The bot uses our `browser` MCP mount instead
   (`codex.ts:493-495`).
3. **Web search.** Native web search stays as the person's config sets it
   (`codex-tool-surface.ts:14`).
4. **The plan tool.** Since v0.1.195 the launch adds
   `CODEX_PLAN_TOOL_ARGS` (codex-cli 0.172.0). A `turn/plan/updated`
   notification becomes a tool step named "update_plan"
   (`codex-tool-surface.ts:18-19`, `codex.ts:436`, `:1080` at `26a102f16`,
   commit `6d3cc08439`) (changed in v0.1.195).

**Codex unsupported calls** (`server/drivers/codex-unsupported-calls.ts`).

1. **The problem.** When a gateway drops the MCP namespace of a tool call,
   Codex answers the model "unsupported call" and the turn goes on.
2. **The scan.** The only trace is the rollout file, so at
   `turn/completed` the driver scans what the turn appended, at most
   16 MiB (`:1-4`, `:16`, `:63-99`).
3. **The notice.** It tells the person to pick another model.

**Background calls.**

1. **Claude.** One-shot calls have no tools, no MCP and no session file.
   Thinking and hooks are off. They run in an empty temp folder, with
   limits of 60 s and 1 MB (`server/drivers/claude-background.ts:8-42`,
   `claude.ts:1775-1814`). (corrected in batch 23: since v0.1.195 the file
   has 38 lines. See "Changes up to `68e42e6e61`", item 4.) At `54a74441f` a caller can give an output limit,
   and the call then sets `CLAUDE_CODE_MAX_OUTPUT_TOKENS` (`claude.ts:1783`,
   `:1939`, commit `0897f8978`) (changed in v0.1.190). Since v0.1.195
   these calls run as a short SDK query of their own through
   `runClaudeOnce`. It ends at the `result`, waits 3 s for the process and
   then kills it (`claude.ts:1644-1690`, `claude-sdk.ts:133-219` at
   `26a102f16`) (changed in v0.1.195).
2. **Codex.** It uses `codex exec --ephemeral --ignore-user-config` with 16
   features off. Any tool item ends the call before its result is read
   (`server/drivers/codex-background-text.ts:104-125`, `:185-190`).
   (Checked in batch 26) A provider that the person declared reaches the
   call as `-c` overrides, with the bearer and string headers in the
   environment (`server/drivers/codex-config-provider.ts:160-183` at
   `3597bf62b6`). See "Changes up to `3597bf62b6`", item 9.

## 4. The data

### 4.1 Types and events

| Name | Fields | Source |
|---|---|---|
| `SteerOutcome` | `"steered" \| "refused" \| "indeterminate"` | `server/contracts.ts` (see `queue-and-steer.md` §3.12) |
| `session.started` | `sessionId` (null for the chat driver), `model`, `rebuilt?`, `mcpFailed?` | `server/contracts.ts:302-304`, `claude.ts:1375-1378`, `openai-chat.ts:608` |
| `NativeTurnResult` (Claude) | `ok`, `stopReason`, `cost`, `usage?`, `unsent?` | `server/drivers/claude-turn-result.ts:1-32` |
| `KeepWarmContract` (Claude) | `args`, `env`, `cwd`, `system`, `mcpServers`, `settings`. In memory only. Since v0.1.195: `executable`, `options` (the SDK options without callbacks), `cwd`, `system`, `mcpServers`, `settings`, `toolScope`, `hookTokenDir` (changed in v0.1.195) | `server/drivers/claude-keepwarm.ts:29-37`; `:32-45` at `26a102f16` |
| `CodexInstructionReceipt` (since v0.1.194) | `instructions`, `volatile?`, `roster?`, `launchedInstructions?`, `launchedRoster?`, `launchedLength?`, `injected?` (changed in v0.1.194) | `server/drivers/codex-instructions.ts:32-41` at `26a102f16` |
| `KeptCodex` | connection, contract, `nativeThreadId`, `configDigest`, cwd, identity, provider, model, carried | `server/drivers/codex-warm.ts:238-250` |
| `HandedState` | `session?`, `config?`, `effort?`, `omitted?`, `through?`, `ids` for each thread and engine | `server/delta-context.ts:37-48` |
| `ReplayEntry` | `id`, `role`, `text`, `priorSummary?` | `server/context-rebuild.ts:10-15` |
| `CacheKeepWarmStatus` | `state: "warm"\|"stopped"`, `until?`, `nextPingAt?`, `last?: {at, read, write, costUsd}`, `stopped?` | `packages/phone-protocol/src/wire.ts:196-202` |
| `PersonWait` | `requeue?(note)` | `server/host/person-first.ts:17-22` |
| `subagent.started`, `subagent.updated`, `subagent.completed` (since v0.1.201) | started: `agentId`, `parentItemId`, `description`, `subagentType?`, `model?`, `prompt?`. updated: `agentId`, `model?`, `entries?`, `usage?`, `liveText?`. completed: `agentId`, `status` (`done` or `failed`), `output?`. See "Changes up to `3597bf62b6`", items 2 to 4 | `packages/phone-protocol/src/runtime-events.ts:140-158` at `3597bf62b6` |

### 4.2 Capability flags that this feature reads

These are flags on the adapter (`server/contracts.ts:255-310`):

- `queueing` (it takes a steer) and `steerImages` (it takes pictures in a
  steer). Since v0.1.199 the ACP adapter sets `queueing` for each driver
  that declares a steer, Antigravity included
  (`server/drivers/acp/capabilities.ts:20`) (see "Changes up to `551b3a887f`", item 1).
- `strictResume`. Claude makes it a getter on the version of its CLI
  (`claude.ts:1893-1895`).
- `nativeCompaction` and `cacheKeepWarm` (with `.compact`).
- `ownMcpOverHttp`, `mcpServersFromLaunch`, `restartOnMcpChange` and
  `sessionToolBudget` (ACP). At `54a74441f`, Antigravity sets
  `restartOnMcpChange` too (`server/drivers/antigravity.ts:204`, commit
  `be32e53f6`) (changed in v0.1.190).
- `coldStart: "expensive"` (session idle).

Native replay is not a flag. It is the kind table
`server/runtime/capabilities.ts:12-53`.

### 4.3 Files on disk

| File | Mode | Life |
|---|---|---|
| `<tmp>/omb-mcp-XXXX/mcp.json`, `auth-settings.json` (Claude) | 0600 | Removed at `settle` (`claude.ts:1285-1288`). Since v0.1.195: `<tmp>/omb-claude-XXXX/settings.json` and `mcp.json`, removed at `settle` (`claude.ts:924-933`, `:1108-1110` at `26a102f16`) (changed in v0.1.195) |
| `<tmp>/omb-system-XXXX/prompt.txt` (Claude) | 0600 | Removed at `settle`. Gone since v0.1.195: the system prompt is an SDK option (`claude.ts:869` at `26a102f16`) (changed in v0.1.195) |
| `<DATA_DIR>/hook-tokens/<sha256(botId\0threadId)[0..24]>/token` | 0600 in a 0700 folder | Written each turn (`claude.ts:321-326`, `:1049-1057`) |
| `<tmp>/omb-keepwarm-*` (fork files) | 0600 | Removed when the fork ends (`claude-keepwarm.ts:161-209`) |
| `claude-cost-history.json` | — | 100 sessions, 8 states each. Written with `durable: false`, errors ignored (`claude-cost-history.ts:7-9`, `:35-37`) |
| `<DATA_DIR>/codex-instructions/<sha>.sha256` | 0600 | Written after the acknowledgement (`codex-instructions.ts:89-92`) |
| `<DATA_DIR>/providers/codex-own/<sha256(instanceId)>/codex` | 0700 | The Codex home of an own-login turn (`codex-shared-home.ts:141-159`; `:149-169` at `54a74441f`, where a link that fails, for example a file link on Windows without Developer Mode, keeps the person's own home and writes only a log line, `:155-159`) (changed in v0.1.190) |
| `<DATA_DIR>/providers/<id>` | 0700 | The folder of a custom Claude endpoint |
| `DATA_DIR/tool-list-records/<sha256(botId\0server)[0..40]>.json` | — | The list of a relayed server, for the next session (`session-tool-budget.ts:38-40`, `:70`) |
| `task.handedMessages[instanceId]` | in the thread record | Written at the first acting event (`index.ts:6965-6971`) |
| `<DATA_DIR>/engine-launches.json` (added in v0.1.199) | 0600 | At most 32 launches, no bearer, no launch with `custom` servers. Written 1 s after a change, errors ignored (`engine-prestart-saved.ts:25-30`, `:91-99`) (see "Changes up to `551b3a887f`", item 4) |
| `<DATA_DIR>/prepared-threads.json` (added in v0.1.199) | 0600 | The prepared conversations. `durable: false`, errors ignored (`prepared-threads.ts:28-31`) (see "Changes up to `551b3a887f`", item 2) |

### 4.4 Settings and environment variables

| Name | Effect | Source |
|---|---|---|
| `cacheKeepWarm: {enabled, windowMinutes 15..1440}` | Keep-warm. Off by default, 180 min | `server/config.ts:264-268`, `:586-587` (`:248-252`, `:550-551` at `54a74441f`) |
| `cacheKeepWarm: true` in the config of a custom Claude endpoint (at `54a74441f`) | The endpoint may get keep-warm without a subscription. Another field with the same name as the row above (changed in v0.1.190) | `server/claude-endpoints.ts:68-83`, `:159`, `:189-192` |
| `OMB_CLAUDE_INHERIT_USER_CONFIG=1` | Every Claude bot loads the person's MCP servers, skills, hooks and `CLAUDE.md` | `claude.ts:141-156`, `:916` |
| `OMB_CLAUDE_USER_HOOKS=1` (since v0.1.194) | The person's own Claude hooks reach a turn whose settings sources are project only. Read only from the server's own process env. Never for a guest (changed in v0.1.194) | `claude.ts:839-845`, `claude-hooks.ts:35-54` at `26a102f16` |
| `OMB_CLAUDE_AUTOCOMPACT` | A token count, `auto` or `off`. Clamped to 100,000..1,000,000 | `claude.ts:183-194` |
| `OMB_CODEX_SESSION_KEEP=0` | No warm Codex keep | `codex-warm.ts:261` |
| `OMB_CODEX_LAUNCH_SLOTS` | The number of Codex launch slots | `codex-process.ts:8-12` |
| `OMB_<PREFIX>_SESSION_IDLE_MS`, `OMB_SESSION_IDLE_MS`, `OMB_IDLE_ENGINES_MAX` | Idle times and the cap | `session-idle.ts:65-121` |
| `OMB_ENGINE_PRESTART=0` | No prestart | `session-idle.ts:252-256` |
| `OMB_OWN_MCP_HTTP` | Exactly "1": our servers by URL. "0": off | `own-mcp-http.ts:13-21` |
| `OMB_SESSION_TOOL_BUDGET=0` | Count only our own servers in the byte budget | `session-tool-budget.ts:18-19` |
| `OMB_PERSON_FIRST_MS` | The tool time before a stop for the person (60 s) | `person-first.ts:12`, `index.ts:6997` |
| `OMB_WARM_SUMMARY=0` | No warm summary | `index.ts:5183` |
| `ENABLE_TOOL_SEARCH` | Set to `true` in the private Claude settings | `claude-tool-search.ts:5-12` |
| `FAKE_CLAUDE_*_SCALE`, `FAKE_CODEX_STEER_TIMEOUT_MS` | Test time scales that the production drivers read | `claude.ts:317-319`, `:888`, `codex.ts:709` |

### 4.5 Limits

| Limit | Value | Source |
|---|---|---|
| Steer grace and silence (Claude) | 2 s, 30 s | `claude.ts:309-315` (`:286`, `:290` at `26a102f16`) |
| Claude start-up (since v0.1.195) | 5 min for the SDK's `initializationResult` (changed in v0.1.195) | `claude.ts:293`, `:1039-1049` at `26a102f16` |
| Claude Stop (since v0.1.195) | 10 s after `query.interrupt()`, then a close. `sendTurn` waits 10 s + 15 s for the settle (changed in v0.1.195) | `claude.ts:296`, `:1579`, `:1586-1590` at `26a102f16` |
| `turn/steer` (Codex) | 10 s | `codex.ts:709` |
| ACP request steer | 15 s | `acp/core.ts:280` |
| Codex RPC | 180 s at startup, 60 s after | `codex-process.ts:69-74` |
| Codex MCP startup wait | 30 s | `codex-mcp-startup.ts:4-5` |
| Codex early events | 1024 | `codex.ts:928-937` |
| Codex stop retries | 12 × 5 s | `codex-process.ts:80-87` |
| Codex instruction blocks | 85,000 characters | `codex-instructions.ts:38-39` (`:60` at `26a102f16`) |
| Codex compaction epochs (since v0.1.194) | 2,000 threads in memory (changed in v0.1.194) | `codex-instructions.ts:68-79` at `26a102f16` |
| MCP servers of one install (since v0.1.195) | 100 (changed in v0.1.195) | `server/mcp-registry.ts:117` at `26a102f16` |
| Claude retry | 2 tries | `retry.ts:6`, `:222-226` (`:232-236` at `54a74441f`) |
| Claude session close | 5 s, then a kill | `claude.ts:796` (`:604-605` at `26a102f16`, after `input.end()`) |
| Keep-warm | 50 min ping, 60 min TTL, 50,000 tokens, write ratio 0.1, ping timeout 120 s | `cache-keepwarm.ts:13-20`, `claude-keepwarm.ts:27` |
| Warm summary | 5 min. Parked forks: 1 h, 200 | `claude-warm-summary.ts:14-18` |
| Prestart | 2 spares, 30 s or 180 s, 3 s for each reconnect, 32 launches. Since v0.1.199 the 32 launches are in `engine-prestart-saved.ts:25`, and a prepared conversation waits 15 min, at most 8 (see "Changes up to `551b3a887f`", item 2) | `session-idle.ts:235-246`, `claude-prestart.ts:15`, `engine-prestart.ts:100` |
| Byte budget (one ACP CLI) | 55,000 bytes, 8,000 reserved for an unknown list | `tool-list-budget.ts:17`, `session-tool-budget.ts:21-22` |
| Harness proxy | 1 MiB in, 16 MiB out, 16 in flight, 130 / 550 / 705 s | `harness-mcp-proxy.ts:12`, `harness-budget.ts:2-18` |
| Chat MCP start | 8 s, 30 s Cloud, 20 s Windows built-in or agents, 32 servers. At `54a74441f`, 120 s for a package-runner server that joins in the background (changed in v0.1.190) | `chat-mcp-tools.ts:77-99`, `:593`; `chat-mcp-tools.ts:826-829`, `server/mcp-start-time.ts:3-8` at `54a74441f` |
| Chat tool close | 5 s, 15 s on Windows | `chat-mcp-tools.ts:211-221` |
| Chat delivered text | 256 threads, 24,000 extra bytes. At `54a74441f`: 256 conversations (thread and bot) and 64 MiB of kept turns; the 24,000-byte limit is gone (changed in v0.1.190) | `openai-chat.ts:155-156`; `server/drivers/openai-chat-replay.ts:18-20` at `54a74441f` |
| Person first | 60 s, 500 ms floor, 10 s recheck | `person-first.ts:12-14`, `:72` |
| Capability orphan | 30 days | `index.ts:1610` |

## 5. The UI

1. **The keep-warm line.** Each task carries a `cacheKeepWarm` status
   (`server/index.ts:2846-2851`). The chat shows "cache warm · next ping
   {time} · last ping read {tokens} for {cost} · until {time}", or
   "keep-warm stopped: {reason}" (`src/lib/cache-keepwarm.ts:7-23`).
2. **The keep-warm setting.** The setting is "Keep prompt cache warm", "For
   Claude bots signed in with a subscription". Its help text says "Nothing
   appears in the chat" (`src/locales/en.json`, keys `settings.keepWarm.*`).
   At `54a74441f` the text is the same (`src/locales/en.json:3326`), but it
   is no longer the whole rule: a custom Claude endpoint can opt in too. No
   window control sets that opt-in. Only the endpoint routes or
   `config.json` set it (commit `d5d7a454f`) (changed in v0.1.190).
3. **A steered message.** It shows in the transcript with `steered: true`
   in its place in time (`steer-e2e.test.ts:169`). A Hermes answer to
   `/steer` never shows (`:671`).
4. **Notices in the chat:**
   - `rebuiltSessionNotice` and `instructionsOverflowNotice` (section 3.9).
     At `54a74441f`, also `busySessionNotice` for a Codex thread that another
     Codex process holds (`server/resume-recovery.ts:48-50`, commit
     `9a8edf9b2`) (changed in v0.1.190).
   - `chat.notice.unreadMessage`, when a chat turn failed before it read a
     steer (`openai-chat.ts:899`).
   - `TEAM_TOOLS_FAILED`: "This bot's team tools didn't connect, so it
     couldn't reach other bots this time. They reconnect on your next
     message." (`server/drivers/team-tools.ts:2`).
   - "Waiting for a free Codex slot …" (`codex.ts:418-432`).
   - `chat.notice.codexActionMayHaveRun` and `chat.notice.codexUnsupported*`
     (section 3.10).
   - "Claude began a steered message but went silent; the turn was closed."
     (`claude.ts:1370-1371`).
5. **The person-first stop line.** It is the line
   "server.personFirst.stoppedSeconds|Minutes", stored as an activity row
   (`person-first.ts:54-58`, `index.ts:6998`).
6. **Custom endpoint UI.** In Settings → Engines → the Claude card:
   - **Add endpoint** asks for a name, a base URL, an API key and an
     optional model.
   - A row has **Edit** and **Remove**. The token is never shown.
   - **Remove** is off while a bot uses the endpoint
     (`docs/verification/claude-endpoint.md:20-42`).
7. **Update card.** Below Claude CLI 2.1.267 the card is "Update Claude Code
   for context controls" (`server/drivers/claude-cli-version.ts:40-58`).
   Since v0.1.194 the notice asks for 2.1.285 (`CLAUDE_TOOL_DEFER_FLOOR`)
   only while tool search is on (`claude-cli-version.ts:33`, `:45-73`,
   `claude.ts:1632` at `26a102f16`). Commit `5d0fc31c64` adds the floor
   and the notice for 2.1.267 to 2.1.284. Commit `688e846e1d` adds the
   tool search check (changed in v0.1.194).

## 6. The tests

**Claude** (`server/drivers/claude.test.ts`, 259 tests, with
`server/testing/fake-claude-cli.ts`).

- The event order of one turn (`:611-637`).
- Never sent again after an answer (`:4202-4215`, `:4277-4288`,
  `:5132-5150`).
- Stop ends the turn one time as `interrupted`: with an unconfirmed tree
  once the root closes, in a steer hold, in a continuation and during a retry wait
  (`:3319-3406`, `:3670-3726`, `:3791-3810`, `:4290-4335`).
- Steering:
  - "keeps the turn open while a steered message the CLI could not fold
    runs as its next native turn" (`:3478`).
  - "holds on queued_turn_count 0 too" (`:3539`).
  - "closes the turn at once on a steer the CLI echoed as taken in"
    (`:3620`).
  - "gives a steer that lands while a result is held the whole grace"
    (`:3728`).
  - "closes a steered continuation that announces itself and then stays
    silent" (`:3764`).
- Rebuilt sessions: one fresh session from `recoveryText`, `rebuilt: true`,
  one notice, only one time (`:5008-5163`). The stale prompt rebuild
  (`:1711-1740`).
- Spawn contract and warm reuse (`:434-479`, `:3953-4069`).

**The fake Claude CLI.** It has five surfaces chosen by argv: probes,
sign-in, one-shot text, the stream-json turn process and an orphan guard
(`fake-claude-cli.ts:356-457`, `:459-595`, `:597-1450`, `:158-168`).

- A line that arrives during a turn is steered. `FAKE_CLAUDE_LATE_STEER_GATE`
  plays the 2.1.282 behaviour, where a late steer runs as the next native
  turn (`:1428-1435`).
- `FAKE_CLAUDE_QUEUED_TURN_COUNT=zero` plays the count of 0 that 2.1.282
  reports (`:89`, `:1198`).
- Each dump writes all of `process.env` to a file (`:475`, `:501`, `:568`,
  `:942`).

**Codex** (`server/drivers/codex.test.ts` with
`server/testing/fake-codex-app-server.ts`).

| Behaviour | Tests |
|---|---|
| MCP startup wait | `:188-243` |
| Warm (kept) app servers | `:823`, `:3093`, `:3605-3837`, keep off `:2415` |
| Rebuilt conversations | `:879`, `:1851`, `:1869`, `:2696-2760`, `:2892-3020` |
| Helper events | `:927`, `:954`, `:3157` |
| Instructions with a receipt | `:837`, `:879`, `:1220`, `:3022-3080`, `:4420` |
| Steer and async answers | `:3317`, `:3839-3915` |
| Stop and an unconfirmed end | `:2659`, `:2801`, `:2819`, `:3932-3964` |
| Retries and no replay | `:4404-4652` |

The fake app server answers `turn/steer` only when `expectedTurnId` matches
(`fake-codex-app-server.ts:802-821`). It does not play an MCP server that
dies during a turn, or a URL that answers 405 (`:387-410`). No test checks
that a failed MCP server blocks the warm keep (`FAKE_CODEX_MCP_FAILED` is
used only at `codex.test.ts:189`).

**Steering, end to end** (`server/steer-e2e.test.ts`, POSIX only).

- The Claude steer (`:169`).
- The continuation keeps its internal tools until it ends (`:327`).
- Pictures in a steer (`:476`).
- A delayed steer after the bot is deleted gets 404 (`:581`).
- An engine with no live steer keeps the queue (`:614`, `:778`).
- Hermes `/steer` (`:671`).
- Codex `turn/steer` with `expectedTurnId` (`:709`).
- Room steers (`:803-1038`).

The v0.1.182 test: `server/host/person-first.test.ts:81`.

**Not tested:**

- the 409 of a late `steered`.
- a chat API steer end to end.
- the loss after the first tool of a batch.
- the steering engine with steer on, except in
  `server/drivers/acp/grok-steer.test.ts:98-190`. That test went with the
  driver in v0.1.194 (`08555d2757`). It came back with the driver in
  v0.1.196 (`9364a21d41`). Its lines were not checked again (changed in
  v0.1.196). The SDK coding engine has its own
  tests in `server/drivers/grok-build/grok-build.test.ts` and
  `acp-updates.test.ts`, which this update did not read (changed in
  v0.1.194).

**Keep-warm and MCP.**

- `cache-keepwarm.test.ts` (pings at 50, 100 and 150 min, and a stop on a
  cold ping). Its fake ping ignores the abort, so the test books an aborted ping
  that the real driver does not book (`:152-153`).
- `claude-warm-summary.test.ts:131-153` is the v0.1.178 test: two pings
  each book 0.012, not 11.452.
- `session-tool-budget.test.ts` and `own-mcp-session-budget.test.ts` hold
  the byte budget against a golden file.
- `harness-mcp-proxy.test.ts` checks that the token never goes to another
  host (`:172-176`).

**Rebuilds.** `server/delta-context.e2e.test.ts`:

- an edit resets the Claude context (`:525-555`).
- a rejected resume rebuilds once (`:353-369`).
- a restart reruns a cut teammate turn once (`:650-730`).
- a Codex thread that is gone is rebuilt (`:1197-1222`).

`resume-recovery.test.ts` checks the rule "classifies from state alone — no
error text is consulted" (`:42`).

## 7. Ours compared

Our state: step 2 is done. `crates/bot-protocol/src/event.rs` has the five
events of decision D20. `bot-engine`, `bot-core` and `bot-cli` have no
driver, no runtime and no store yet.

| Topic | Reference files | Ours (crate, module) | Difference |
|---|---|---|---|
| Steer outcome and the `queueing` flag | `server/contracts.ts:286-289`, `:324-329`, `server/index.ts:7166` | `bot-protocol` (a `SteerOutcome` type), `bot-engine::driver` (the `Driver` trait of step 3) | Not built. D22 has no `Capabilities` struct until a step reads a flag. The chat driver of step 5 would be the first reader of `queueing` |
| A read signal for a steer | `claude.ts:1451-1455` (Claude has it, nobody uses it) | `bot-protocol::event` | Not in D20. See P589 |
| Chat driver round loop and asides | `openai-chat.ts:202-205`, `:622-629`, `:778-781`, `:964-969` | `bot-engine::chat` (step 5) | Step 5 plans one request with no rounds. See P591 |
| Chat driver with no session | `openai-chat.ts:479-509`, `:608` | `bot-engine::chat`, `bot-core` (the transcript in `SendTurnInput`) | Step 5 has no transcript field yet. See P593 |
| Per-turn MCP mount and close | `openai-chat.ts:613`, `:891`, `chat-mcp-tools.ts:211-221`, `:561-566` | `bot-engine::chat` (step 12 with P33) | Not built |
| ACP pool key and MCP after `initialize` | `acp/core.ts:945-954`, `:1133`, `:1176` | `bot-engine::acp` (step 9) | Not built. See P596 and P597 |
| ACP steer strategies | `acp/steer.ts:1-190`, `acp/core.ts:1298-1324` | `bot-engine::acp` (step 9) | Not built. See P595 |
| Rebuild decided by the server | `resume-plan.ts:18-37`, `turn-context.ts:61-81`, `resume-recovery.ts` | `bot-core` (the runtime, P461) | Not built. See P593 and P594 |
| Bearer for each thread, record for each turn | `server/index.ts:1644-1790` | `bot-core` (step 12 or 13), `bot-cli` (the HTTP route) | Not built. See P599 |
| Warm Claude and Codex, keep-warm, prestart | `claude.ts`, `codex-warm.ts`, `cache-keepwarm.ts`, `engine-prestart.ts` | No step. A later Claude or Codex adapter | Not planned |
| Custom endpoint | `server/claude-endpoints.ts` | No step for Claude. The chat driver of step 5 has an address and a key | The reference keeps the token in `config.json`. Our P19 keeps keys in the keychain |
| Stop that pauses, then closes (since v0.1.195) | `claude.ts:296`, `:1561-1584` at `26a102f16` | `bot-engine::driver` (`interrupt`), `bot-core` (the turn end) | Not built. Our runtime has a typed turn end, but no fixed stop limit for a driver yet. See P1395 |
| Questions and approvals in the driver process (since v0.1.195) | `claude-asks.ts:46-127`, `claude.ts:1013-1014` at `26a102f16` | `bot-engine::driver` (a request event), `bot-core` (the card) | Not built. Our drivers send requests as events on the stream, with no side socket. See P1398 |
| Long MCP lists out of argv (since v0.1.195) | `codex-mcp-mount.ts:12-15` at `26a102f16` | `bot-engine::acp` (step 9), the Codex adapter (later) | Not built. See P1397 |

## 8. Where we can be better

### 8.1 The problems of `changelog.md` section 5 in this code

| Problem | Releases | State at `42f86aefd` (and at `e1cc6a290` where the cell says so) |
|---|---|---|
| A turn or a wait that does not end | v0.1.85, v0.1.132, v0.1.151 | The Claude and Codex drivers have no idle timer after the start. The host stops a quiet turn after 20 min (`TURN_STALL_MS`). Claude sends `tool_progress` every 30 s as proof of life (`claude.ts:1470-1473`). The steer waits have limits: 2 s and 30 s for Claude, 10 s for Codex, 15 s for an ACP request. Codex always completes a stopped turn after 12 retries (`codex.ts:681-685`). Still open: a Claude stop whose root process stays alive waits for that root with no limit (`claude.ts:756`, inferred). The auth-recovery hold has no timer (`claude-auth-recovery.ts:108`). A Codex question has no timer (`codex.ts:838`). The chat turn always ends in its `finally` (`openai-chat.ts:886-924`). At `26a102f16`: a Claude Stop calls `query.interrupt()` and kills the session after 10 s when the turn did not end. Still open: after a kill that is not confirmed, a live root keeps the verified-stop wait with no limit (`claude.ts:566-571`). A Claude start-up has a limit of 5 min (`claude.ts:293`, `:296`, `:1561-1584`, `963b643762`). Antigravity gets a prompt note not to hold turns open (`antigravity.ts:71-72`, `48ded2b7d6`) (changed in v0.1.194, v0.1.195) |
| The same work done or delivered two times, or lost | v0.1.150, v0.1.182 | v0.1.150: `answered` stops a resend (`claude.ts:1424`, commit `812c99063`). Still open: only `text_delta` sets `sawStreamDelta` (`:1392`), so a turn that streamed only reasoning can be sent again. v0.1.182: the requeue is dropped after a tool result (`person-first.ts:165-167`, commit `1128b084f`). Still open, inferred: the queue steer route can run steered words again (`bot-messages.ts:431-434`, `:466-468`), and a chat steer can be lost after the first tool of a batch (`openai-chat.ts:623-629`). At `54a74441f`: Pi no longer loses a queued turn to a steer that came before its prompt was accepted (`pi.ts:538`, `54588180f`). A Codex thread that another process holds is rebuilt, and earlier tool results do not carry over (`codex.ts:1280-1290`, `9a8edf9b2`) (changed in v0.1.190). At `26a102f16`: `sawStreamDelta` is still set only by `text_delta` (`claude.ts:1214`). A Claude steer while the CLI starts up returns `steered` before the write (`claude.ts:1606-1611`). Inferred: if `writeUser` then refuses the write because of a Stop or a new turn (`claude.ts:618-634`), the server keeps a steered message that the CLI never read (changed in v0.1.195) |
| State lost at a restart or a crash | v0.1.165 | Warm state is not kept, on purpose (`cache-keepwarm.ts:7-8`). The thread record of `Handoffs` is written at the first acting event, so a restart loses only the credits of `turn.completed` (`delta-context.ts:299-308`). A chat teammate reruns one time (`delta-context.e2e.test.ts:650-702`). The learned tool count is in memory only (`tool-count-limit.ts:82-90`) |
| Sign-in to an engine, and engine CLIs that change | v0.1.101, v0.1.153, v0.1.177, v0.1.178 | v0.1.101: Codex 0.160 shell policy, commit `6ba128a89` (`codex.ts:129-150`). v0.1.153: `claudeOAuthExpired` gives `auth_required` (`claude.ts:1487`, commit `e5a4e223f`). v0.1.177 and v0.1.178: a half-written `auth.json` is not a missing login (`codex-login.ts:70-71`), and the Claude snapshot keeps the last known auth (`claude.ts:1770`). Both drivers hold many facts pinned to a CLI version. Still open: an unknown Claude version counts as supporting every flag (`claude-cli-version.ts:36-38`). At `e1cc6a290`, repaired in v0.1.186: an older Claude CLI that keeps a stale system prompt now gets a new session when the bot's instructions change (`claude.ts:941-950`, commit `5638d70a4`). The rebuild check does not trust an unknown version (`:931`). Still open: the record of the prompt is in memory only (`:747`). At `54a74441f`: three more CLI facts with a version or a text: the Codex 0.167.0 writer lock (`codex-errors.ts:15-17`), the serde text of an older Codex for `thread/inject_items` (`codex-instructions.ts:123`), and Antigravity's MCP bearer that a live process keeps (`antigravity.ts:202-204`) (changed in v0.1.190). At `26a102f16`: the Claude driver depends on the Claude Agent SDK 0.3.321 and on CLI facts of Claude Code 2.1.321 (`package.json:101`, `claude-prestart.ts:1-6`). The update notice asks for 2.1.285 only while tool search is on (`claude-cli-version.ts:33`, floor and notice `5d0fc31c64`, tool search check `688e846e1d`). An unknown version still supports every flag (`claude-cli-version.ts:40-42`). The prompt record is still in memory only (`claude.ts:561`) (changed in v0.1.194, v0.1.195) |
| The size of the tool list of one turn | v0.1.182 | Claude uses tool search and deferred tools, and has no open gap (`claude-tool-search.ts`, `agents-claude-defer.ts`). For one ACP CLI, a byte budget came in v0.1.182 (`09a4d73cb`) and v0.1.184 (`b2e662007`). Still open: over the budget there is only a log line (`session-tool-budget.ts:90-92`). The first session guesses the list of a relayed server. A server that is not relayed is not fitted. At `54a74441f`: the Local VM and VPS computer bridges are relayed and sized (`session-tool-budget.ts:24`, `3fa9bc914`). An attempt to name the tools left out was reverted in the same release (`5e834000d`). The gap of P598 stays (changed in v0.1.190). At `26a102f16`: each Codex server outside the core set gets our own tool search, from the lists that its mounts recorded last time (`codex-tool-search.ts:1-4`, `:19`, `dfd5e0fe70`). One install holds at most 100 MCP servers (`mcp-registry.ts:117`, `b13a408317`) (changed in v0.1.195) |
| One slow or stuck part blocks all the others | v0.1.153, v0.1.178 | The v0.1.153 fix is in the chat driver (`chat-mcp-tools.ts:561-566`, commit `84450939f`). Codex counts `failed` as settled and waits at most 30 s. The v0.1.178 fix drops a URL that answers 405 (`server/host/mcp-url-checks.ts:20-24`). At `26a102f16` the Codex slot is still held during the MCP wait (`codex.ts:547`, released at `:1346`, `:1356`). Still open: the Codex launch slot is held during the MCP wait (`codex.ts:1351-1363`), so one slow server delays other launches by up to 30 s. A failed server makes the next Codex turn start cold (`:679`). At `e1cc6a290`, repaired after the tag v0.1.186 (`3ce9cc7bf`, issue #4386): a Claude process whose configured MCP server did not connect is closed after the turn, so the next turn connects the server again (`claude.ts:1293`, `:1375`). Before, the tools of that server stayed missing for each later turn of the warm process. At `54a74441f`: in the chat driver, a local model waits for every MCP server before its first request, and other models wait for the servers of the last turn (`openai-chat.ts:557`). So one slow server delays the start of such a turn, up to its start limit. Inferred. A package-runner server that joins later gets 120 s, not 8 s (`chat-mcp-tools.ts:826-829`, `d92aa550c`) (changed in v0.1.190) |
| The person's own engine config reaches the bots | v0.1.104, v0.1.175 | v0.1.104: `claudeMdExcludes` (`claude.ts:1064`). v0.1.175: `AGENTS.md` is not linked into the Codex home of the reference project (`codex-shared-home.ts:23-24`). Still open: `OMB_CLAUDE_INHERIT_USER_CONFIG=1` (`claude.ts:141-143`). The tool search setting reads `~/.claude/settings.json` (`claude-tool-search.ts:102-104`). Codex keeps the person's own home, and so reads `AGENTS.md`, in several early returns (`codex-shared-home.ts:148-155`). The steering engine's driver may write the person's own `config.toml` (inferred). At `238f2c67e` the provider docs say that conversations of an older setup stay in the person's ChatGPT or Codex history, that isolation applies only to new sessions, and that the person archives them one at a time, with no bulk cleanup (`apps/docs/content/docs/providers/troubleshooting.mdx:37-46`, commit `d6d8785aa`) (changed in v0.1.187). At `54a74441f`: on Windows without Developer Mode, the file link of `auth.json` fails, so each own-login Codex turn runs in the person's own home. Only a log line says so, because `19250eabb` took the chat notice out again (`codex-shared-home.ts:155-159`, `9a8edf9b2`) (changed in v0.1.190). At `26a102f16`: the steering engine's driver is gone, so its write of `config.toml` is gone (`08555d2757`). At `68e42e6e61` the driver and the write are back (`acp/grok.ts:393-419`, `:643`, `9364a21d41`) (changed in v0.1.196). `OMB_CLAUDE_INHERIT_USER_CONFIG` is still there (`claude.ts:136-137`). A new switch `OMB_CLAUDE_USER_HOOKS=1` adds the person's own hooks, only from the server's own env and never for a guest (`claude.ts:839-845`, `5ffaf742b3`) (changed in v0.1.194) |
| Windows process control (this range) | v0.1.194, v0.1.195 | At `26a102f16`: a bot's own Codex MCP servers go in the thread config, because Windows caps a command line at 32,767 characters, about 40 proxied URL servers (`codex-mcp-mount.ts:12-15`, `b13a408317`). A secret scrub drops each letter case of a name, because a copied Windows env keeps the case of each variable (`credential-env.ts:69-75`, `29c1044b86`) (changed in v0.1.194, v0.1.195) |
| The approval model (this range) | v0.1.194, v0.1.195 | At `26a102f16`: Claude asks and approvals go through `canUseTool` and an SDK MCP server in the driver process, with no socket (`claude-asks.ts:117-161`, `963b643762`). The SDK coding engine raises no approval requests, so it gets no local computer (`grok-build/driver.ts:63`, `:203-204`, `b9f47c2692`) (changed in v0.1.194, v0.1.195). At `68e42e6e61` it gets the local computer on a Full access turn only (`grok-build/driver.ts:170-171`, `acp/capabilities.ts:17`, `server/local-routing.ts:16-19`, `b1eed9b1cb`) (changed in v0.1.196) |
| Usage and cost numbers corrected | v0.1.178 | Fixed by commit `a9d483545`: a fork books only the growth over a stored base (`claude-keepwarm.ts:86-99`, `claude-cost-history.ts:71-92`). Still open: an aborted ping or summary books nothing, although its prompt was sent (`claude-keepwarm.ts:212-215`, `cache-keepwarm.ts:122`). A summary dropped as busy books nothing (`claude-warm-summary.ts:139`). With no matching base, the whole total is booked (`claude-cost-history.ts:44`). At `54a74441f`: the chat driver sends each turn again as it was sent, so a prompt cache can reuse it (`openai-chat-replay.ts:74-112`, `05f3a389a`). A custom Claude endpoint can opt into keep-warm pings with no check of its cache life (`claude-endpoints.ts:68-83`, `d5d7a454f`) (changed in v0.1.190). At `26a102f16`: an aborted ping still returns `ok: false` and books nothing (`claude-keepwarm.ts:179`). The result of a stopped Claude turn now books its cost (`claude.ts:1308-1312`) (changed in v0.1.195) |

Two repairs of this feature up to `e1cc6a290` fit no row of section 5 of
`changelog.md`. Each one is a native session that the provider refuses on
each later turn:

- The Codex instruction overflow reset (v0.1.186, commits `b683e4116`,
  `5b740a190`). Before it, a thread past the instruction limit of the
  provider "froze silently" with a 400 error on each turn
  (`codex-instructions.ts:104-108`, `codex.ts:1322-1323` at `e1cc6a290`).
- The Antigravity broken session for a media part that Google cannot
  decode (after the tag, commit `f44b41d31`,
  `antigravity-turn-outcome.ts:48`, `:192` at `e1cc6a290`).

### 8.2 Proposals

The step of each proposal is the first step where its mechanism exists. A
proposal for a Claude or Codex adapter is "later", because the plan has no
step for those adapters.

**P589 (step 5, `bot-protocol`, changes D20). A read signal for a steer.**

Problem in the reference: a steered message ran two times. The server
guessed when the engine read it and put words back in the queue that the
engine already had (v0.1.182, "a steered message is no longer sent twice",
`server/host/person-first.ts:165-167`, commit `1128b084f`). The guess stays:
the server marks a steer "read" when any tool call completes. The Claude
driver gets the exact signal from the CLI echo and only deletes a uuid
(`claude.ts:1451-1455`). Theme: "The same work done or delivered two times,
or lost" (v0.1.150, v0.1.182).
- `Driver::steer` takes a `SteerId` that the runtime makes (D17).
- A new event `steer.read { steer_id }`, or a field of an existing event,
  says that a model call took the steer in.
- A capability `steer_read_signal` says if the driver sends it.
- The chat driver of step 5 knows the exact point: the top of a round
  (`openai-chat.ts:623-629`).
- The runtime puts a stopped steer back in the queue only when the driver
  has the signal and the event did not come. With no signal, it never puts
  it back (the v0.1.182 rule).
- This adds new facts to P64.

**P590 (step 5, `bot-protocol`, changes D20). Unread steers come back at the
end of the turn.**

Problem in the reference: after the v0.1.182 fix, a
steered message can be lost. The first tool result of a batch marks it
read, but the chat driver reads it only after the whole batch, and a stop
on the second call drops it with only a notice (`person-first.ts:163-167`,
`openai-chat.ts:623-629`, `:899`). Inferred, not tested. A steer between
`abort()` and `finally` is also never read (`openai-chat.ts:887`, `:966`).
Theme: "The same work done or delivered two times, or lost" (v0.1.182).
- `turn.completed` carries the ids of the steers that the driver did not
  splice in.
- The runtime puts them back at the front of the queue in the same
  transaction as the end of the turn (`AGENTS.md`).
- This also gives one answer for a late `steered` on both paths. The
  reference answers 409 on the arrival path (`index.ts:7186-7191`) and puts
  the words back in the queue on the queue steer route
  (`routes/bot-messages.ts:466-468`). This adds new facts to P34 and P64.

**P591 (step 5, `bot-engine::chat`, adds the `Capabilities` struct of D22 and
P57). The chat driver takes a steer between rounds.** Follows the reference.
- The driver parks the text. It refuses a steer once `ending` is set.
- At the top of each round it adds all parked steers as one user message,
  never inside a tool batch.
- When the model gives its final answer while steers wait, the driver keeps
  the answer and runs one more round.
- This works with no tools: the end of each completion is a round boundary
  (`openai-chat.ts:202-205`, `:622-629`, `:778-781`, `:964-969`, test
  `openai-chat.test.ts:584`).
- `queueing` is then the first flag that a step reads. D22 says that the
  `Capabilities` struct comes with that step.

**P592 (step 5, `bot-engine::chat`). A round budget for steers.** A judgment
call, with no release problem behind it. Since commit `d6788b49c` the
reference has no round cap, so repeated steers can make one turn longer, up
to 200 tool calls (`openai-chat.ts:145`, `:791`). Inferred, not tested.
Keep a budget of rounds. At the last round of the budget, set `ending`, as
commit `dad54b565` did, so a late steer is refused and goes to the queue.

**P593 (steps 5 and 9, `bot-core` and `bot-engine`). The runtime decides the
rebuild, and native replay is a capability flag.**

A judgment call: the `AGENTS.md` rule on capability flags, with no release
problem behind it. The decision itself follows the reference:
- The runtime sends `session_reset`, `resume_cursor` (only on a resume),
  `recovery_text` (only with a cursor) and `transcript`.
- It builds the recovery text from stored rows.
- `rewound` clears only after a dispatch that worked (`resume-plan.ts:18-37`,
  `turn-context.ts:61-81`, `index.ts:7735-7746`, `:8352`).
- The chat driver keeps no session and builds each request from
  `transcript` (`openai-chat.ts:479-509`).

The reference keys native replay on the driver kind
(`server/runtime/capabilities.ts:12-53`). We make it a capability flag. This
adds new facts to P250 and P461.

**P594 (step 9, `bot-core`). One notice for each rebuilt session, on every
driver.** A judgment call, with no release problem behind it. The ACP core
sets `rebuilt: true` and shows no notice (`acp/core.ts:1195`). Claude and
Codex tell the person that earlier tool results did not carry over
(`claude.ts:1376-1377`, `codex.ts:1330-1331`). The runtime shows one notice
when `session.started` has `rebuilt`, so no driver can forget it.

**P595 (step 9, `bot-engine::acp`). One `SteerStrategy` enum.** Follows the
reference.
- The variants are `None`, `Command { name }`, `Request { method }` and
  `Prompt { enabled, folded }`.
- A request has 15 s. A prompt uses the idle limit of the turn.
- Command and request send one steer at a time.
- The turn waits for its steer prompts before it ends. A failed steer
  prompt fails the turn.
- Sources: `acp/steer.ts:1-190`, `acp/core.ts:280`, `:1028-1034`,
  `:1298-1324`.

**P596 (step 9, `bot-engine`). Warm engines are capability flags, and the
pool key holds the MCP list.** Follows the reference.
- Flags: `warm_process`, `restart_on_mcp_change`, and later `fork_session`,
  `prestart` and `defers_tools`. The chat driver of step 5 sets none,
  because "A metered API key's main cache lives five minutes by default"
  (`cache-keepwarm.ts:6-7`).
- The ACP pool uses a process again only on an equal key of MCP servers,
  tool scope and system hash (`acp/core.ts:945-954`).
- A changed key closes the old process first and logs only the names of the
  changed fields (`claude-spawn-contract.ts:4-35`, `codex-warm.ts:215-235`).
- A kept process is never given to another conversation
  (`codex-warm.ts:266`).

**P597 (step 9, `bot-engine::acp`). The MCP transport and the byte budget
come from capability flags and the `initialize` answer, not from an agent
name.**

A judgment call: the `AGENTS.md` rule on capability flags, with no release
problem behind it. The behaviour follows the reference. The
reference picks the byte budget by the agent name in `initialize`
(`own-mcp-session-budget.test.ts:174-180`). It picks the built-in servers
by driver kind (`turn-mcp.ts:119`). Make both flags of the adapter.

**P598 (step 9, `bot-engine`, and step 12). A notice when the tools are over
the byte budget.**

Problem in the reference: over the budget, the reference
writes only a log line, and the CLI then drops the largest tools with no
word to anyone (`session-tool-budget.ts:90-92`). Theme: "The size of the
tool list of one turn" (v0.1.120 "41 of its 49 tools were being skipped",
v0.1.182). Send a notice to the person and the bot that names the servers
that were cut.

**P599 (steps 12 and 13, `bot-core`). One bearer for each thread, one record
for each turn.** Follows the reference.
- The bearer stays the same while the bot, thread, grants and approval stay
  the same.
- The server accepts it only while a turn of the thread runs. It reads the
  facts of the turn from the record on each call.
- A new turn, the end of a turn, the end of a thread and shutdown revoke
  the record. A computer gets a new bearer each turn.
- Sources: `server/index.ts:1644-1790`,
  `docs/verification/claude-tool-lifecycle.md:49-65`.

This is how a warm ACP session keeps its MCP servers across turns.

**P600 (step 12, `bot-engine::chat`, with P33). The chat driver mounts its
MCP servers for each turn.** Follows the reference, and keeps the v0.1.153
fix ("A turn carries on when one optional MCP server dies").
- Only our `agents` server is required. Any other server that fails is
  left out, and the model is told.
- The start limits are 8 s and 20 s. The close limit is 5 s, or 15 s on
  Windows.
- A close that cannot be confirmed fails the turn.
- Sources: `chat-mcp-tools.ts:77-99`, `:211-221`, `:561-566`,
  `openai-chat.ts:613`, `:891-897`.

**P601 (later, the Claude adapter). A CLI version is `Known` or `Unknown`.**
The ACP core probes the version of a CLI (`acp/core.ts:104`), but nobody
read whether it gates flags on a version floor.

Problem in the reference: an unknown
Claude CLI version counts as supporting every flag
(`claude-cli-version.ts:36-38`).
- So an old CLI can get a flag that it does not know: "an unknown flag is a
  hard argument error" (`:5`).
- Or, below 1.0.122, it runs with no `--setting-sources`, and "bots still
  see this machine's own Claude Code setup" (`:48`).
- Themes: "Sign-in to an engine, and engine CLIs that change" (v0.1.101,
  v0.1.177, v0.1.178) and "The person's own engine config reaches the bots"
  (v0.1.104).

Pass a flag only on a `Known` version at or above its floor. Give a typed
refusal when isolation needs a version that is `Unknown` or too old.

**P602 (later, the Claude adapter). A turn is accepted at any model
activity.**

Problem in the reference: only `text_delta` sets
`sawStreamDelta` (`claude.ts:1392`), so a turn that streamed only reasoning
and then exited with a transient error is sent again, and its reasoning is
paid again. Theme: v0.1.150 ("A Claude turn is never sent twice"). The state
of the turn is `Launched`, `Accepted` or `Answered`. Only `Launched` may be
sent again. This adds new facts to `harness-upgrades.md` §8 item 10.

**P603 (later, Claude). No environment variable that gives the bots the
person's setup.**

Problem in the reference:
- One variable of the server process, `OMB_CLAUDE_INHERIT_USER_CONFIG=1`,
  makes every Claude bot load the person's MCP servers, skills, hooks and
  `CLAUDE.md` (`claude.ts:141-156`).
- The tool search setting reads `~/.claude/settings.json` even when the
  turn uses project settings only (`claude-tool-search.ts:102-104`).
- Theme: "The person's own engine config reaches the bots" (v0.1.104,
  v0.1.175).

If we ever need such a choice, it is a setting of each bot, off by default.
The exact form is a judgment call.

**P604 (later, Claude). The env of a bot's settings file cannot set account
keys.**

Problem in the reference: the `env` of a bot's own settings file is
filtered only by "a name that the launch env does not have"
(`claude-bot-settings.ts:82`). The launch env has no `ANTHROPIC_API_KEY`
(`claude.ts:133-135`). So a bot that can write its folder can set that key
or `ANTHROPIC_BASE_URL`. Inferred, not checked with the real CLI. Theme: "A
secret or an access right in the wrong place" (v0.1.181). Drop each account
key name and `CLAUDE_CONFIG_DIR` from that `env`.

**P605 (step 9 if the steering engine is the adapter of step 9, else later).
The steering engine.** A judgment call. **In force again since v0.1.196**
(`9364a21d41`): the driver and its write of the follow-up setting are back
(`server/drivers/acp/grok.ts:393-419`, `:643` at `68e42e6e61`). The old
status follows. **Overtaken by v0.1.195.** Commit
`08555d2757` (v0.1.194) removed `server/drivers/acp/grok.ts`, so no driver
writes the follow-up setting. The SDK coding engine that replaced it uses
the `prompt` steer with a `folded` test, and reads no config file for it
(`server/drivers/grok-build/driver.ts:137-141` at `26a102f16`).
- The driver writes the follow-up setting into the engine's `config.toml`
  before each turn (`server/drivers/acp/grok.ts:388-414`, `:636`). With no
  instance home, that file can be the person's own (`:33-35`). Not
  verified.
- Write the setting only into an engine home that we own.
- Report the steer capability after the driver reads that config, so that
  a "queue" setting queues the message at once
  (`acp/capabilities.ts:20`, `server/drivers/acp/grok.ts:372-380`).

**P606 (later, Codex). Free the launch slot after the handshake, not after
the MCP wait.**

Problem in the reference: the slot stays held while one
slow MCP server starts (up to 30 s), so it delays every other Codex launch
(`codex.ts:1351-1363`). Theme: "One slow or stuck part blocks all the
others" (v0.1.114, v0.1.153, v0.1.177, v0.1.178). The cost: the cap on
launches at the same time no longer covers the MCP start.

**P607 (step 12). Keep the learned tool count.** A judgment call. The
learned count is in memory only (`tool-count-limit.ts:82-90`). After a
restart, the first turn with too many tools fails one time again. Store the
count with the engine and model.

**P608 (later, Claude). An unread steer after the grace closes the
session.**

Problem in the reference: a steer whose continuation starts
later than 2 s after the held result runs in the warm process after
`turn.completed`, with the old turn id (`claude.ts:1301`, `:1536-1546`).
Inferred, not tested. Theme: "The same work done or delivered two times, or
lost" (v0.1.182). When the grace ends with a steer that has no echo, send
the steer back as unread (P590) and close the session.

**Proposals from the update to `26a102f16`.** The plan file
[`../../plan/engine-turn-lifecycle.md`](../../plan/engine-turn-lifecycle.md)
has them in full, as P1395 to P1404:

- P1395: a stop asks the engine first and closes it after a fixed time
  (follows the reference, `claude.ts:296`, `:1561-1584`). Problem 1.
- P1396: show a tool call that ran after Stop, marked as late. Problem in the
  reference: the driver hides each message after Stop, with its tool
  results (`claude.ts:1157-1161`, `:1282`). Problem 2, inferred.
- P1397: a long MCP server list never goes on the command line (follows the
  reference, `codex-mcp-mount.ts:12-15`). Problem 3.
- P1398: questions and approvals are events of the driver stream, with no
  side channel (follows the reference, `claude-asks.ts:117-161`).
  Problem 9.
- P1399: an engine start has a time limit (follows the reference,
  `claude.ts:293`). Problem 1.
- P1400: a plan is a typed event, not a tool step. A judgment call
  (`codex.ts:1080`, `claude.ts:1257`).
- P1401: a prompt note and a quiet hint are adapter fields (follows the
  reference, `acp/core.ts:97`, `:1293`, `:1300`). Problem 1.
- P1402: a change of the team roster does not start a new engine session
  (follows the reference, `codex-instructions.ts:166`, `:175`). Problems 8
  and 13.
- P1403: the env scrub of a child matches each letter case (follows the
  reference, `credential-env.ts:69-75`). Problems 3 and 5.
- P1404: an engine that cannot ask gets no tool that acts on the person's
  computer (follows the reference, `grok-build/driver.ts:63`, `:203-204`).
  Problem 9. (changed in v0.1.196: the reference now lets that engine act
  on this computer at Full access, `grok-build/driver.ts:170-171`,
  `server/local-routing.ts:16-19` at `68e42e6e61`. See the plan for the
  new status.)

All line numbers in this list are at `26a102f16`.

### 8.3 New facts for existing proposals

- **P34 and P64** (`docs/plan/queue-and-steer.md`,
  `docs/plan/driver-contract.md`):
  - the double send of v0.1.182 and its fix (section 3.8).
  - the queue steer route that can still run words again.
  - the loss after the first tool of a batch.
- **P65** (`docs/plan/engine-process-lifecycle.md`):
  - a Claude stop with a live root waits for that root with no limit
    (`claude.ts:756`). Since v0.1.195 the driver first calls
    `query.interrupt()` and kills the session only after 10 s
    (`claude.ts:296`, `:1579` at `26a102f16`). A live root after a kill
    that is not confirmed still waits with no limit (`claude.ts:566-571` at
    `26a102f16`) (changed in v0.1.195).
  - Codex completes the turn after 12 kill retries
    (`codex-process.ts:80-87`).
- **P251** (`docs/plan/context.md`): an aborted ping or warm summary books
  nothing although its prompt was sent (`claude-keepwarm.ts:212-215`,
  `cache-keepwarm.ts:122`, `warm-summary.ts:183`, `:201`). The unit test
  hides this (`cache-keepwarm.test.ts:152-153`). At `26a102f16` the fork
  runs through `runClaudeOnce`, and an aborted ping still returns
  `ok: false` (`claude-keepwarm.ts:179`).
- **P254** (`docs/plan/context.md`): the warm summary run still has no time
  limit (`server/warm-summary.ts:143`).
- **P250** (`docs/plan/context.md`): the tool bridge is still gated by the
  driver name (`server/agents-bridge-switch.ts:269`, `:280`). At
  `54a74441f` one more check reads the driver kind: an OpenAI-compatible
  server that the person marks `local` counts as a local model
  (`agents-bridge-switch.ts:40-47`, commit `b14f59343`).
- **P504** (`docs/plan/engines-and-accounts.md`): checked again at
  `42f86aefd`. Codex keeps the person's own home, and so reads `AGENTS.md`,
  in these cases (`codex-shared-home.ts:148-155`):
  - no `auth.json`.
  - a keyring login.
  - a link that fails.
  - a home that cannot be made.

  At `54a74441f` the cases are the same (`codex-shared-home.ts:152`,
  `:155-163`). On Windows without Developer Mode the link of `auth.json`
  always fails, so this is the normal case there. Only a server log line
  says so (commits `9a8edf9b2`, `19250eabb`).
- **P19 and P40** (`docs/plan/write-only-secrets.md`): the token of a
  custom Claude endpoint is clear text in `config.json`
  (`claude-endpoints.ts:2-3`, `:96-100`; `:116-120` at `54a74441f`).
- **P598** (`docs/plan/engine-turn-lifecycle.md`): the reference tried a
  "tools left out" note and a rule that keeps the coordination tools
  (#7853, `63292208c`, `a7adf58a4`), and reverted all of it in the same
  release because its tests failed in CI (`5e834000d`). At `54a74441f`
  the log line of `session-tool-budget.ts:90-92` is still the only signal.
- **P1202 and P589** (`docs/plan/engine-turn-lifecycle.md`), at
  `26a102f16`: a Claude steer while the CLI still starts up returns
  `steered` before the write (`claude.ts:1606-1611`). A steer after Stop is
  refused (`:1594`). The echo still only deletes the uuid (`:1276-1279`).
- **P601 and P603** (`docs/plan/engine-turn-lifecycle.md`), at
  `26a102f16`: an unknown CLI version still supports every flag
  (`claude-cli-version.ts:40-42`). `OMB_CLAUDE_INHERIT_USER_CONFIG` is at
  `claude.ts:136-137`, and the new `OMB_CLAUDE_USER_HOOKS=1` is at
  `:839-845`.
- **P136 and P138** (`docs/plan/question-cards.md`), at `26a102f16`: a
  Claude question has no timer (`claude-asks.ts:62`). A Claude permission
  ask has a default of 15 min (`:46`).
- **P60 and P63** (`docs/plan/driver-contract.md`, `docs/plan/acp-core.md`):
  - the full protocol of the fake Claude CLI and of the fake Codex app
    server (section 6).
  - each fake dumps all of `process.env` to a file
    (`fake-claude-cli.ts:475`).

## 9. Not verified

- The behaviour of real engines. The CLI facts come from comments in the
  reference with their versions: Claude 2.1.221 to 2.1.325, Codex 0.139 to
  0.171, the steering engine 1.0.89. Nobody ran a real CLI.
- Inferred from the code, not tested:
  - the second send on the queue steer route.
  - the loss after the first tool of a batch.
  - the chat steer between `abort()` and `finally`.
  - a Claude steer whose continuation starts after the grace.
  - a Claude stop whose root process never closes.
  - a bot settings `env` that sets an account key.
  - the steering engine that writes the person's own `config.toml`. Its
    driver was gone from v0.1.194 to v0.1.195 (`08555d2757`) and is back
    since v0.1.196 (`9364a21d41`). So this point is open again.
- What a real Codex app server does with `expectedTurnId` for a turn that
  ended. The fake refuses it.
- How a Codex MCP failure reaches `server/host/mcp-url-checks.ts`.
- The host stall watchdog (`TURN_STALL_MS`) and `createUnattendedTurns`
  (the loop guard): only their wiring was read.
- `prompt-split.ts`, `claude-limits.ts`, `native.ts`, `tool-progress.ts`,
  `claude-context-usage.ts`, `claude-billing.ts`, `claude-model-access.ts`,
  `claude-bedrock-aws.ts`, `local-inject.ts` and `permission-command.ts`:
  not read in this feature. Other research files cover most of them.
- `server/tool-schema-profile.ts` (the Gemini fit of v0.1.182), and the
  other ACP adapters (`hermes.ts`, `devin.ts`, `opencode-go.ts`,
  `custom.ts`): read only at their `steer` lines.
- The ranges of `server/delta-context.e2e.test.ts` that are not in
  section 2: only their test names were read.
- The regression commands of the five verification documents were not run.
- `queue-and-steer.md` names no commit. The steering group took `3aec210`
  as its base for the diffs.
- The `asd-ste100` skill was not in the skill list of the subagents. They
  wrote in its style by hand. The main session read the skill file and
  applied it to this file.

- The update to `e1cc6a290` (2026-11-28):
  - Nobody traced how a prestarted Claude spare records its prompt at
    `init` when a turn takes it (`claude.ts:1359`). A test covers it
    (`server/drivers/claude-prestart.test.ts:206`).
  - Nobody checked that an older Claude CLI with a version that does not
    parse accepts `--system-prompt-snapshot off` (`claude.ts:932`).
  - A configured server that fails at each Claude start makes each turn
    start a new process until the start check leaves the server out of
    turns (`server/mcp-health.ts:142-145`). This is inferred from the code.
    No test covers it.

- The update to `54a74441f` (2026-12-02):
  - The commits from `238f2c67e` to `fa1a92378` are not read for this
    file. Batch 16 did not have it in a worktree.
  - `server/index.ts` changed by 260 lines added and 303 removed in the
    range. Only its cites in the statements above that this update
    corrects were checked again (`:148`, `:1676`, `:5166-5173`). The other
    `index.ts` cites stay at the commit of their section.
  - Inferred from the code, not run: an Antigravity bot with a computer
    starts a new process each turn; a local chat model waits for its
    slowest MCP server; a thread key alone could give one bot the sent text
    of another bot; the other holder of a Codex writer lock can be a
    process that this server left behind.
  - Nobody checked what Codex does with `on-request` under a turn sandbox
    of `externalSandbox`, or a Custom approval profile in a seccomp box.
  - The cites of `server/drivers/codex.test.ts` in the table of moved lines
    come from the reader's map of the insertions; the reader checked them
    by test title and a sample, not one by one.
  - The `asd-ste100` skill was not in the skill list of the writer. The
    writer applied its rules by hand.
- The update to `eb9059671` (v0.1.193):
  - What sets `coordination.resumed` in `server/index.ts`. Only the lines
    that pass it (`:7719-7734`) were read. So the exact kinds of turn that
    count as a continuation are inferred from the commit subjects.
  - Whether a model answers in another way after "[Current continuation:]".
    No test of the range checks the reply.
  - Whether the phone mount was the only part of the Claude launch key that
    changed between a person turn and a teammate report.
- The update to `26a102f16` (v0.1.195):
  - Nobody ran the Claude Agent SDK 0.3.321 with a real Claude Code CLI.
    The stream-json control protocol of the SDK side comes from the fake
    CLI, which plays Claude Code 2.1.321
    (`server/testing/fake-claude-cli.ts:353-355`).
  - Whether a real CLI obeys `query.interrupt()` within 10 s in a long tool
    call. The close after 10 s covers the case where it does not.
  - Whether a tool call that the CLI started before the interrupt can still
    run, with its result hidden (P1396). Inferred from `claude.ts:1157-1161`
    and `:1282`.
  - What happens to a Claude steer that returned `steered` during the
    start-up when `writeUser` later refuses the write because of a Stop or
    a new turn (`claude.ts:618-634`, `:1606-1611`). Inferred.
  - A Claude root that stays alive after a kill that is not confirmed
    still keeps the turn open (`claude.ts:566-571`). Inferred from the
    code, not tested at `26a102f16`.
  - The SDK coding engine in `server/drivers/grok-build/`: only its
    header, its steer, its approval comment and its `localComputerMcp`
    line were read (at `68e42e6e61`, `localComputerFullAccessOnly` at
    `driver.ts:170-171`). Its bridge, its sign-in and its tests were not read.
  - `server/drivers/acp/quiet-status.ts`: read only at its header.
  - `server/index.ts` was read only at the moved cites of the section
    "Changes up to `eb9059671`" and at `:9374`.
- The update to `551b3a887f` (v0.1.199 and after):
  - Nobody ran a real Antigravity CLI 1.5. The steer facts come from the
    code, the fake mode `agy-steer` and the tests.
  - Whether the real CLI reports usage on both answers of a steered run.
  - These commits change cited files but were not read: `3da8392808`
    (`claude.ts`, `claude-sdk.ts`), `37e62952ef`, `016ad5873d`,
    `74723688cc`, `9ad7c8677e`, `d7ece5d3b3`, `a9229c37c4`,
    `d4b921748a`, `379ab3015c`, `34057b388f`, `00ad8bb789`,
    `2501e7f04d`, `13808e49bb`, `c4ec7ec5c6` and `4a7269dd54`. Cites in
    those files outside the new section are at `741b0e8684` or older.
  - `server/index.ts` was read only at the cites of the new section.
- The update to `3597bf62b6` (v0.1.200 and v0.1.201):
  - The UI part of `3ae5232968` (chat rows, group view, sidebar badge)
    and of `a02dbd270e` ("Stop and send" for a queued picture) was not
    read.
  - Whether the real Claude CLI repeats the usage of one message on
    several frames. The display sum of a child can then be too high.
  - Whether `CLAUDE_CODE_DISABLE_TERMINAL_TITLE` stops the naming call of
    the real CLI. The fact comes from a code comment.
  - The cost of one write for each child text delta in a real run. It is
    inferred from the code.
  - These range commits change cited files but were not read:
    `706bcccac4` (a limit on turns at once on Cloud), `57feef2329`,
    `b63feddff4`, `72ec5f7865`, `ccc00ac386`, `c241ac559c`, `4110a54ce2`,
    `b0b1bb2148`, `42a90fbdc0`, `55e166825a`, and about 25 other commits
    that touch `server/index.ts` or `server/store.ts`. Cites in
    those files outside the new section are at `551b3a887f` or older.
    (Corrected by the complete read of batch 26: `181d94661c` is not
    only a test split. It also changes the frame reader of the chat MCP
    client, item 13. `e6447a8aed` is read for its person-first part,
    item 11. `57feef2329` changes the count of failed status reads in
    `server/harness/registry.ts`, and no line of this file describes that
    count.)
