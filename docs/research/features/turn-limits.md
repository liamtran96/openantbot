# Turn limits: model steps, tool calls, tool deadlines, loop detection and the tool list

Feature row of [`../reference-features.md`](../reference-features.md): "Turn
limits: 64 model steps and 200 tool calls" (document of the reference:
`docs/verification/openai-tools.md`). Steps 5 and 9 of
[`../../plan/README.md`](../../plan/README.md). Crate: `bot-engine`.

Read on 2026-11-24 at commit `ad27f0716` of the reference project. All paths
are in the reference project unless a line says "ours". The `enterprise/`
directory was not opened. Four subagents read four groups of files, and the
main session checked the key lines (section 9 lists what is not checked).
The section "Changes up to `fa1a92378` (after v0.1.187)" is at commit
`fa1a92378` (2026-11-30). Updated on 2026-12-01 to commit `54a74441f`
(2026-12-01, the tag v0.1.190). The section "Changes up to `54a74441f`
(v0.1.190)" lists the changes of this feature from `fa1a92378` to
`54a74441f`. Its lines are at `54a74441f`. This file was read at
`ad27f0716`, then batch 16 read `238f2c67e` to `fa1a92378`. The commits
from `ad27f0716` to `238f2c67e` are not read yet (the catch-up batch).
Updated on 2026-12-02 to commit `b73c43d5e` (2026-12-02, the tag
v0.1.192). The section "Changes up to `b73c43d5e` (v0.1.192)" lists the
changes from `54a74441f` to `b73c43d5e`, with lines at `b73c43d5e`. A mark
"(changed in v0.1.192)" in an older section points to it.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. This update
covers only the range from `eb9059671` (v0.1.193) to `26a102f16`. The
range from `b73c43d5e` to `eb9059671` is not read for this file and waits
for the catch-up batch. The section "Changes up to `26a102f16` (v0.1.195)"
lists the new limits of a local model, the tool menu and the limit of 100
MCP servers. A mark "(changed in v0.1.194)" or "(changed in v0.1.195)"
points to it.

Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198. This
update read only the commits of the range `2bd09a761d..68e42e6e61` that
worktree `update-link-apps-198` owns: the restart hold and the engine
gate of "Update all" (`5cb1bf1b0d`), the loop guard (`7450bcd8f2`), the
named bot of a room thread (`ff96b03457`) and the waiting step
(`f8beda2f39`). Only the first two change this file. The range
`26a102f16..2bd09a761d` (v0.1.196 and v0.1.197) is not read for this
file: batch 21 gave it no commit. The section "Changes up to `68e42e6e61`
(v0.1.198)" lists the changes. A mark "(changed in v0.1.198)" points to
it.

Batch 23 read the range `26a102f16..2bd09a761d` and the rest of
`2bd09a761d..68e42e6e61` for this file. The section "Changes up to
`68e42e6e61` (v0.1.198), batch 23" lists what it found.

Batch 25 read the range `741b0e8684..551b3a887f` (2026-12-08, after the
tag v0.1.199) for this file. The section "Changes up to `551b3a887f`
(v0.1.199 and after)" has the new refusal rule of a chat turn that
stops after its reply.

Batch 26 read the range `551b3a887f..3597bf62b6` (the tags v0.1.200 and
v0.1.201) for this file. The section "Changes up to `3597bf62b6` (v0.1.200
and v0.1.201)" has the new limit on turns at once of a Cloud home. A mark
"(changed in v0.1.200)" points to it.

In quoted text from the reference, `<product>` replaces the product name of
the reference.

## What this file adds to earlier research

- [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md) (read at
  `3aec210`) found that the limit of 64 model steps is gone. This file
  confirms it at `ad27f0716` and gives the history with the release of each
  change. Between `3aec210` and `ad27f0716`, `server/drivers/openai-chat.ts`
  changed in 9 lines, and no limit changed.
- This file adds the limits of each driver, not only the chat driver: Codex,
  Claude, ACP, Pi and Muse Code.
- It adds the tool deadlines of each driver, the host loop guard, and the
  history of the tool-list limit.
- It corrects three points of `chat-driver-tool-calls.md`:
  1. The deadline of one tool call is not a fixed 10 minutes. It is the
     setting `mcp.callTimeoutMinutes`, 1 to 60, default 10, since `4f124885e`
     (v0.1.98). It applies to the chat driver only.
  2. "So that the server can offer Continue" is not exact. The server
     continues a stopped turn by itself only for delegated work. A person's
     own chat has no Continue control (section 3.2).
  3. The short paths `chat.ts` and `mcp.ts` of that file are
     `server/drivers/openai-chat.ts` and `server/drivers/chat-mcp-tools.ts`.
- Out of scope, with a pointer:
  - The stops of a quiet engine go to
    [`engine-process-lifecycle.md`](engine-process-lifecycle.md):
    - the idle stop of an engine process.
    - the ACP prompt idle guard (15 minutes) and the ACP "no signs" stop
      (5 minutes).
    - the turn watchdog (`TURN_STALL_MS`, `TOOL_STALL_MS`,
      `server/index.ts:4917-4918`).
  - The person-first stop (a long tool call is stopped when the person's
    message waits): [`queue-and-steer.md`](queue-and-steer.md) section 3.4.
  - The settings of the room turn timeout and of the MCP call timeout have
    their own rows in `reference-features.md` (rows 414 and 416). This file
    gives only their values and what happens at the limit.
  - Limits on many turns (a group goal run of 13 turns,
    `server/group-goal-run.ts:7`, and `OMB_HANDOFF_MAX_TURNS`) are not limits
    on one turn.

## 1. In short

A **turn** is one request to a bot and the work that the engine does until it
gives a final answer. A **model step** (also called a round) is one request
to the model inside a turn. A **tool call** is one request from the model to
run a tool. An **engine** is the program or API that runs the model. A
**driver** is the code of the reference that talks to one kind of engine.

Other terms:

- **MCP** (Model Context Protocol) is the protocol that gives tools to a
  model. An **MCP server** is a program that offers a list of tools.
- **ACP** (Agent Client Protocol) is a protocol to drive an agent program
  over JSON-RPC on stdio. Several agent programs speak it.
- To **steer** is to send a message into a turn that runs. The engine reads
  it at its next step.
- The **"Responses" route** is the newer OpenAI API (`/responses`). The chat
  driver can use it in place of chat completions.
- The **Local VM** and a **lent computer** are computers that a bot can use
  through a tool server of the product.

The reference has two kinds of driver:

- **The chat driver** (`server/drivers/openai-chat.ts`) talks to an
  OpenAI-compatible API. The driver itself runs the loop: it asks the model,
  runs the tool calls, and asks again. Nine API engines and the "Responses"
  route use this one loop. So the reference can put limits on steps and calls
  here.
- **The CLI drivers** (Codex, Claude, ACP agents, Pi, Muse Code) start an
  agent program. That program runs its own loop and its own tools. The
  reference sees only the events. It cannot count steps, and it can only
  stop the whole turn.

What the reference limits now:

1. **Model steps: no limit.** The limit of 64 came in v0.1.96 and went in
   v0.1.166. The verification document still says 64.
2. **Tool calls: 200 for each turn, chat driver only.** The batch of calls
   that would pass 200 does not run. The turn fails with a plain message. The
   driver writes a **handoff file** (a Markdown file with the task and the
   steps that ran) and sends the event `cap.exhausted`. For delegated work,
   the server starts the turn again with the handoff file. A person's own
   chat shows only the error.
3. **Tool calls in one reply: 32.** A reply with more fails the turn, and no
   call runs.
4. **Tool deadlines:** chat driver 1 to 60 minutes (a setting, default 10).
   Codex and Pi 960 s for the tools of the product. Claude and ACP: no
   deadline from the reference.
5. **Loop detection:** two separate guards. The host **loop guard** watches
   the events of all drivers and acts on one shell command that fails the
   same way again and again. It is off by default for a turn that a person
   watches. The **chat repeat guard** is in the chat driver, only for a local
   model.
6. **The tool list: 128 tools for a chat request.** The tools of the product
   are cut to fit. A server of the person that does not fit goes behind three
   **directory tools** (a tool search). An ACP engine learns its limit from a
   refusal and tries the turn again one time.

## Changes up to `fa1a92378` (after v0.1.187)

This file was read at `ad27f0716` before. Two lines of section 8 cite
`238f2c67e`, but the commits from `ad27f0716` to `238f2c67e` are not read
yet. This section reads the net `git diff 238f2c67e fa1a92378`. All lines
are at `fa1a92378`. No limit of this file changed: `openai-chat.ts`,
`openai-chat-protocol.ts`, `chat-mcp-tools.ts`, `host/loop-guard.ts` and
`turn-continuation.ts` have no diff in this range. One change alters when
the limit of 3 announcement nudges counts (section 3.3, item 3).

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The chat driver finds more Chinese announcements, so a reply in Chinese that says what it will do and calls no tool gets a nudge more often. The check reads only the last sentence of the last paragraph. It joins wrapped lines, and it replaces quoted text before it reads. A last paragraph with a quoted line (`>`) is not an announcement. More openings ("我去", "切换到 X，先") and more verbs ("看看", "确认") count. A confirmation that says the work is already done ("确认：… 已 …") is not an announcement. The limit of 3 nudges and its stop did not change. Commits of another worktree | `ad13c289b`, `541eab5b3` | after v0.1.187 | `server/drivers/chat-announcement.ts:5-17`; `server/drivers/openai-chat.ts:41`; tests `server/drivers/openai-chat-announcement.test.ts:20-41`, `:43-65` | 3.3 (item 3) |

## Changes up to `54a74441f` (v0.1.190)

This section reads the net `git diff fa1a92378 54a74441f` of the files that
the 5 commits of the table change. Each line number in this section is at
`54a74441f`. The range has no tag v0.1.188 or v0.1.189, so each commit is in
v0.1.190. A "new fact" adds to the older text and makes no older statement
wrong. The commits from `ad27f0716` to `238f2c67e` are still not read (the
catch-up batch). The commits `af71d3169`, `e5843ea27` and `ec39f5a5f` belong
to other update groups. This section describes them only as far as they
change this feature. No limit of the chat loop changed.
`host/loop-guard.ts` and `turn-continuation.ts` have no diff in this range.
`openai-chat-protocol.ts` only adds `redactAskQuestions`, which is of
another feature. The limits 200, 32, 256,000 characters and 128, and the Pi
deadline of 960 s, did not change (`server/drivers/openai-chat.ts:144`,
`server/drivers/openai-chat-protocol.ts:15-16`,
`server/drivers/pi-mcp-extension.ts:94`).

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| `chatToolLimitFor()` sets no tool-count limit for the MiniMax API (`api.minimax.io`, `api.minimaxi.com`), as for Venice. The test is the host name: `venice.ai`, `minimax.io`, `minimaxi.com` and their subdomains. Before, MiniMax got the common 128, so the MCP servers of the person went behind the tool search on each MiniMax turn. A limit that a refusal taught still wins. Section 5: answers "The size of the tool list of one turn" | `101bdc104` | v0.1.190 | `server/tool-count-limit.ts:122-126`, `:130-136`; test `server/tool-count-limit.test.ts:75-82` | 3.7 (item 1) |
| The 30-second sweep timer of the limits of an unattended turn now runs only while a turn is tracked. It stops when no turn is left, and `close()` stops it for good. When the first turn after an idle time is tracked, the clock of the sweep starts at that time, so the idle time never counts as worked time. The limits (4 hours, 400 requests, 5 denials) and the count do not change. Section 5: none | `af71d3169` | v0.1.190 | `server/host/unattended-turns.ts:97-118`, `:111`, `:149`, `:155-161`, `:173-174` | 3.5 (new fact), 2 |
| The Pi MCP extension converts each content kind of a tool result, and drops none. Its lines moved (see the table below). The deadline of one MCP call stays 960 s (`MCP_TOOL_TIMEOUT_MS`), and the shell bounds stay 120 s and 900 s. Section 5: answers "The same work done or delivered two times, or lost" (a block of a tool result did not reach the model) | `e5843ea27`, `ec39f5a5f` | v0.1.190 | `server/drivers/pi-mcp-extension.ts:94`, `:100-101`, `:291-297`; `server/mcp-tool-content.ts:18-46` | 3.1, 3.4 (new fact) |
| The end of a relayed ask or a hand-off now gives its outcome a note when the turn hit a usage limit after part of the work. A turn that stopped at the tool-call cap gets no note (`capped`). `endedUnbound` keeps an end only for a thread that `track` follows, and `track` never follows the person's own turn. So the call after a cap stop does nothing for a person's own chat. Section 5: none | `e496e74cf` | v0.1.190 | `server/host/peer-limit-resend.ts:103-111`, `:144`, `:154-156`; `server/index.ts:5034`, `:5036` | 9 |

Commit `5e834000d` reverts five commits of #7853 in this range, among them
a change of `server/tool-list-budget.ts`. This section does not record them.

**The tool-count limit of a chat request (`101bdc104`)**

1. `chatToolLimitFor(apiUrl, model)` first reads a limit that a refusal
   taught for that key (`server/tool-count-limit.ts:131-132`).
2. Else it reads the host name of `apiUrl`. A URL that does not parse gives
   an empty host (`:133-134`).
3. A host that matches `UNCOUNTED_HOSTS` gives null: no limit (`:126`,
   `:135`). The comment gives the source of each provider: Venice serves its
   models through vLLM, and the MiniMax documents name no tool count (read
   2026-11-29, `:122-125`).
4. Each other host gets `CHAT_TOOL_LIMIT`, 128 (`:135`).
5. The learned limit is in memory only, at most 500 keys, and lost at a
   restart (`:82-94`).

**The sweep timer of unattended turns (`af71d3169`)**

1. `track` restarts `sweptAt` at now when no turn was tracked (`:111`), and
   then it arms the timer (`:113`).
2. `arm` does nothing after `close()`, with `deps.timer === false`, or when
   the timer runs (`:106`).
3. `forget` disarms the timer when no turn is left (`:117`). The sweep does
   the same at its end (`:149`).
4. `turn.completed` and `session.exited` forget the thread (`:155`).
5. The lines 31-84 of the file were not read in this update.

**Cited lines that move by `54a74441f`**

| Cite in this file | Line at `54a74441f` |
|---|---|
| `server/tool-count-limit.ts:128-134` (3.7, item 1) | `:130-136` |
| `server/drivers/pi-mcp-extension.ts:84` (3.1, 3.4) | `:94` |
| `pi-mcp-extension.ts:90-91` (3.1) | `:100-101` |
| `pi-mcp-extension.ts:262-268` (3.4, `callTool`) | `:291-297` |
| `pi-mcp-extension.ts:723-729` (3.1, the `ctx.ui.confirm` call) | `:753-759` |
| `server/drivers/pi-mcp-extension.test.ts:308-334` (the shell bound test) | `:422-447` |
| `server/index.ts:5028` (section 9) | `:5036` |

## Changes up to `b73c43d5e` (v0.1.192)

This section reads the net `git diff 54a74441f b73c43d5e` of the files that
commit `801c1ff7f` changes for this feature. Each line number in this
section is at `b73c43d5e` (2026-12-02, the tag v0.1.192). The clone has no
tag v0.1.191. Each commit of the table is before the version commit of
0.1.191 (`49fea0d26`), so it came in v0.1.191. The
`teammateSkills` part of `801c1ff7f` belongs to another feature and is not
described here. The limits 32 calls and 256,000 characters in one reply,
3 announcement nudges and 128 tools did not change
(`server/drivers/openai-chat.ts:144`,
`server/drivers/openai-chat-protocol.ts:15-16`).

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The limit of tool calls in one chat turn is now the config field `maxTurnToolCalls`, not a constant. The default is 200, the bounds are 10 and 1000. The driver reads it once at the start of each turn, so a change applies from the next turn without a restart. The check stays before the batch, and the batch that passes the limit does not run. The stop text names the number that was used. The constant `MAX_TURN_TOOL_CALLS` is gone. Only the OpenAI-compatible chat driver uses the field. Section 5: answers "A turn or a wait that does not end" as before, and the person can now set the bound | `801c1ff7f` | v0.1.191 | `server/config-switches.ts:12-14`, `:45-54`; `server/config-switches-live.ts:7`, `:10`; `server/drivers/openai-chat.ts:533`, `:738`; test `server/drivers/openai-chat-tools.test.ts:1392-1414` | 3.1, 3.2, 7, 8 (item 2) |
| The settings registry has the entry `bots.maxTurnToolCalls`. It has no row in the Settings window. Only the owner's own conversation can change it (another bot gets 403), and a value out of range gets 400. Section 5: none | `801c1ff7f` | v0.1.191 | `server/app-settings/registry-config.ts:112-119`; test `server/app-settings/host.test.ts:1007-1026` | 3.2 (new fact) |

**How the limit is read (`801c1ff7f`)**

1. `config.json` holds the field as any value (`z.unknown()`), so a bad
   value never makes the server set the file aside
   (`server/config-switches.ts:20`).
2. No value, or `null`, gives 200 (`:46`).
3. A value that is not a finite number gives 200 and one log line (`:47-50`).
4. A number is rounded and then clamped to 10 to 1000. A changed value
   gives one log line (`:51-52`). The log line shows at most 80 characters
   of the stored value (`:35`), and each distinct line is logged one time
   only (`:27-33`).
5. A save through `PUT /api/config` is strict: an integer from 10 to 1000,
   or `null` (`:24`). `null` removes the key from the file and from the
   running config (`server/config.ts:870`, `server/routes/config.ts:677-678`).
6. The driver gets the value from a cache that reads `config.json` again
   when the file stat changes, or when the file is less than 2 s old
   (`server/config.ts:724-734`). It reads the value one time, at the start
   of the turn (`server/drivers/openai-chat.ts:533`).

**What a turn does at the limit (at `b73c43d5e`)**

1. When `seenCalls` has more ids than the limit, the driver throws
   "Stopped after N tool calls without a final answer. The steps so far
   already ran, so ask only for what's left." with N the limit
   (`server/drivers/openai-chat.ts:738`).
2. The turn ends with `ok: false`, `stopReason: "error"`, a terminal
   `runtime.error` and, when the stop can continue, a handoff file and
   `cap.exhausted` (`:830-833`, `:851-856`, `:857-867`). The model gets no
   message.
3. The handoff still counts the ids of the batch that did not run
   (`toolCalls: seenCalls.size`, `:862`). Section 8, item 4, stays true.
4. The test sets the limit to 60. The turn makes 61 model requests and 60
   tool calls, and fails with the text for 60
   (`server/drivers/openai-chat-tools.test.ts:1392-1414`).

**Cited lines that move by `b73c43d5e`**

Only the citations at `54a74441f` are in this table. The older sections of
this file cite `ad27f0716` and are not mapped here.

| Cite in this file | Line at `b73c43d5e` |
|---|---|
| `server/drivers/openai-chat.ts:144` (the constant 200, section "Changes up to `54a74441f`") | removed: `server/config-switches.ts:12-14` and `server/drivers/openai-chat.ts:533` |
| `server/index.ts:5034`, `:5036` (`e496e74cf`) | `:5030`, `:5032` |
| `server/index.ts:5028` (section 9) | `:5024` |
| `server/drivers/openai-chat.ts:623` (section 7, at `54a74441f`) | `:622` |

## Changes up to `26a102f16` (v0.1.195)

This section covers only the range from `eb9059671` (v0.1.193) to
`26a102f16` (2026-12-04, the tag v0.1.195). The range from `b73c43d5e` to
`eb9059671` is not read for this file. It waits for the catch-up batch.
One reader read the commits of the range that change the chat loop, the
tool list and the waits of the drivers. The writer checked each fact below
against the code at `26a102f16`. Each commit of the table is first in the
tag that the table names (`git tag --contains`). Each line number in this
section is at `26a102f16`. Short names: `chat.ts` is
`server/drivers/openai-chat.ts`, `mcp.ts` is
`server/drivers/chat-mcp-tools.ts`, `room.ts` is
`server/drivers/chat-context-room.ts`. The limits 32 calls and 256,000
characters in one reply, 3 announcement nudges, 128 tools and the config
field `maxTurnToolCalls` did not change (`chat.ts:147`, `:539`, `:769`).

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A local model reply cut by a full context gets one recovery between two tool rounds. The prompt shrinks to 50 % of its room, the model gets a note, and the driver emits `turn.retrying` with `reason: "context_full"`. A second cut before the next tool round fails the turn. Before, a cut reply with tools failed the turn at once. The release note says "a reply cut off by a full context is retried once". The code allows one recovery after each tool round, so a long turn can recover more than one time. Section 5: "A turn or a wait that does not end" | `cef239717f` | v0.1.194 | `chat.ts:534`, `:606-607`, `:708-716`, `:771`; `room.ts:12`, `:48-55`, `:113-116` | 3.3, 3.8, 4 |
| A full shared cache of a local server (the words of llama.cpp b12110) gets at most 2 retries in one round (one model request with its resends), after 1 s and 3 s, each ±25 %. The driver emits `turn.retrying` with `reason: "overloaded"`. It retries only when the prompt fits the window and no answer text streamed | `cef239717f` | v0.1.194 | `chat.ts:587`, `:656-661`; `server/drivers/retry.ts:6`, `:9`, `:239-243`; `room.ts:57-62`, `:108-111` | 3.3, 4 |
| Before each request of a local model, the driver trims the prompt so that a part of the window stays for the reply. It runs at most 6 trim rounds, down to 70 % of the budget. With no known window, it does not trim | `cef239717f`, `367bcff4ab` | v0.1.194 | `room.ts:10-13`, `:42-46`, `:78`, `:103-107`; `chat.ts:553`, `:589-590` | 3.3 |
| Requests of local models to one server go one at a time, in the order they came (`AT_ONCE = 1`, the key is the origin of the URL). The wait has no time limit, sends no event, and starts before the idle timer. A stop of the turn ends the wait | `cef239717f` | v0.1.194 | `server/drivers/local-server-queue.ts:4`, `:10-12`, `:15-40`; `chat.ts:219-230`, `:410` (moved after v0.1.198: see "Changes up to `741b0e8684`", item 1) | 3.3 (item 7) |
| One tool menu decides the tool list of the chat driver. No server is cut: each tool that is not listed goes behind the tool search. The listed tools beyond the core servers may take at most 10 % of the context window (at 4 characters a token, at most 100,000 characters, 128,000 tokens when the window is not known). This share applies also to a provider with no count limit. Section 5: "The size of the tool list of one turn" | `dfd5e0fe70` | v0.1.195 | `server/mcp-tool-menu.ts:9-11`, `:36-39`, `:45-71`; `mcp.ts:631-661`; `chat.ts:563` | 3.7 (items 2-5) |
| The tool-limit notice goes out only when the model calls a tool that is not in the list, one time in a turn. Before, it went out at the start of each turn | `6315200f50` | v0.1.194 | `chat.ts:566`, `:632`, `:844-847`; `server/drivers/chat-mcp-notices.ts:29-31`, `:60-66` | 3.7 (item 5), 4 |
| A turn of the chat driver has at most 100 configured MCP servers, and the built-in servers do not count. Configured servers start 8 at a time. Before, the limit was 32 servers in all. The release note says "up from 20 per bot": the 20 was the limit of the bot settings tool | `b13a408317` | v0.1.195 | `mcp.ts:88`, `:556`, `:742-744`; `server/mcp-registry.ts:117`; `server/drivers/agents-catalog.ts:417` | 3.7 (last list) |
| The waits of the Claude SDK engine moved to `claude-asks.ts`. A permission waits 15 minutes, then a deny. A question has no timer | `963b643762` | v0.1.195 | `server/drivers/claude-asks.ts:46`, `:62` | 3.1 |
| Codex and Pi now get a tool search or a tool menu. Only the entry points were read | `dfd5e0fe70` | v0.1.195 | `server/drivers/codex.ts:447`; `server/drivers/pi-mcp-extension.ts:10`, `:772` | 3.1 |

**Cited lines that move by `26a102f16`**

The citations at `b73c43d5e` are in this table. The older sections of
this file cite `ad27f0716` or `54a74441f`, and those cites stay. The last
three rows only say where the code of three older cites (at `ad27f0716`)
is now, because 3.1 marks them.

| Cite in this file | Line at `26a102f16` |
|---|---|
| `server/drivers/openai-chat.ts:533` (section "Changes up to `b73c43d5e`") | `:539` |
| `server/drivers/openai-chat.ts:738` (the same) | `:769` |
| `server/drivers/openai-chat.ts:830-833`, `:851-856`, `:857-867`, `:862` (the same) | `:866-869`, `:887-892`, `:893-903`, `:898` |
| `server/drivers/openai-chat.ts:144` at `b73c43d5e` (the 3 nudges) | `:147` |
| `server/drivers/openai-chat.ts:622` (the round loop, at `b73c43d5e`) | `:572` |
| `pi-mcp-extension.ts:84` (the Pi tool deadline, 960 s) | `:104`, the value from `server/drivers/agents-tool-limit.ts:4` |
| `pi-mcp-extension.ts:90-91` (the Pi shell limits) | `:110-111` |
| `claude.ts:448`, `:511` (the Claude permission wait and the question) | moved to `server/drivers/claude-asks.ts:46`, `:62` |

## Changes up to `68e42e6e61` (v0.1.198)

This section covers only the owned commits of `2bd09a761d..68e42e6e61`
(2026-12-06, the tag v0.1.198). Each line number in this section is at
`68e42e6e61`. Each commit of the table is first in v0.1.198. The files of
the chat loop did not change from `26a102f16` to `68e42e6e61`:
`server/drivers/openai-chat.ts`, `server/drivers/chat-mcp-tools.ts`,
`server/drivers/openai-chat-protocol.ts`, `server/turn-continuation.ts`,
`server/tool-count-limit.ts`, `server/mcp-tool-menu.ts`,
`server/drivers/local-server-queue.ts`, `server/drivers/chat-context-room.ts`
and `server/drivers/chat-repeat-guard.ts` have no diff. So each limit of
sections 3.1 to 3.4 and 3.6 to 3.8 stays as it is.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The repeat chip of the loop guard no longer counts a permission request whose tool is `other` and whose summary is only `Run mcp_<name>`. The comment names one ACP engine: its permission card has a display title with no arguments of the MCP call. Before, each such request had the same key, so five different calls gave the row "Same call repeated 5× … it may be stuck". The tool start of the same call still counts, by its title and its input. The test is a pattern on the text of the summary, not a capability of the driver. Section 5: none directly (see section 8) | `7450bcd8f2` | v0.1.198 | `server/host/loop-guard.ts:120-130`, `:122-123`; test `server/host/loop-guard.test.ts:155-166` | 3.5, 2, 6 |
| A turn on any driver now passes the **engine gate** of its engine before the engine starts. The gate is shut only while the engine updater switches in a new copy of that engine. A turn waits there with no time limit of its own. The updater shuts the gate only when no start of that engine is in flight, or when the starts in flight settle within 60 s. It opens the gate when the switch ends or fails. A Stop for a turn that waits at the gate stops the turn as soon as it starts. Section 5: "A turn or a wait that does not end" (a new wait) | `5cb1bf1b0d` | v0.1.198 | `server/engine-gate.ts:21`, `:41-51`, `:52-69`, `:79-107`; `server/harness/registry.ts:261`; `server/engine-updates.ts:241-263`, `:286-293`, `:325-332` | 3.3 (item 7) |
| While an update holds the restart of the server, each new turn is refused with status 409, the code `restarting` and the text "<product> is restarting to update. Send this again in a few minutes." The hold lasts 10 minutes unless its updater renews it. It is not a limit of one turn. The file [`headless-server.md`](headless-server.md) owns it | `5cb1bf1b0d` | v0.1.198 | `server/restart-hold.ts:6`, `:8`, `:79-81`; `server/index.ts:7435`, `:9458-9461` | 3.2 (new fact) |

**The engine gate before a turn (`5cb1bf1b0d`)**

1. `withEngineGate` wraps each instance that the registry makes. Its
   `sendTurn` and its early start pass `gate.admit(driverKind, …)`
   (`server/engine-gate.ts:79-107`; `server/harness/registry.ts:261`). The
   key of the gate is the kind of the driver, so all instances of one
   engine share one gate (`server/engine-gate.ts:81`).
2. `admit` waits while the gate is shut, then counts the start until the
   start settles (`:41-51`). This wait has no time limit and sends no
   event.
3. `shut` waits for another switch of the same engine, then shuts the
   gate. If starts are in flight, it waits for them at most
   `ENGINE_GATE_DRAIN_MS`, 60 s (`:21`, `:52-61`). Past that time it opens
   the gate again and returns null, so no turn waits for a switch that
   cannot start.
4. The updater calls `shut` only when the engine is not in use, then checks
   again. It keeps the gate shut until the `finally` of the install
   (`server/engine-updates.ts:248-256`, `:291-293`, `:330-332`). After
   `beforeSwitch`, the install only moves files
   (`server/engine-npm-update.ts:172-175`;
   `server/engine-standalone.ts:845-876`). So the shut time is the time of
   those moves. Nobody measured it.
5. A Stop of a turn that waits at the gate marks the thread. When the turn
   starts, the wrapper interrupts it at once (`server/engine-gate.ts:86-103`;
   test `server/engine-gate.test.ts:91`).

**The repeat key of a permission request (`7450bcd8f2`)**

1. `countedCall` returns null for a permission request when
   `event.tool === "other"` and the summary matches
   `/^Run mcp_[\w.-]+$/` (`server/host/loop-guard.ts:121-125`).
2. Each other permission request still counts by its tool and summary
   (`:124`). A tool start counts by its title and its input (`:126-129`).
3. The test sends ten requests with the same summary and ten tool starts:
   with ten different inputs there is no chip, and with one input the chip
   comes at 5 and 10 (`server/host/loop-guard.test.ts:155-166`).
4. The steer and the stop of 3.5 did not change. They read only a tool
   start with a `summary` (`:135-145`).

**Cited lines that move by `68e42e6e61`**

`server/host/loop-guard.ts` did not change from `ad27f0716` to
`2bd09a761d` (`git diff --stat` is empty). The commit `7450bcd8f2`
replaced line 121 with five lines. So each line from 122 on moves by 4.

| Cite in this file (at `ad27f0716`) | Line at `68e42e6e61` |
|---|---|
| `loop-guard.ts:120-126` (the key of a permission request) | `:120-130` |
| `loop-guard.ts:131-141` (a shell call with a `summary`) | `:135-145` |
| `loop-guard.ts:150` (the steer note) | `:154` |
| `loop-guard.ts:154` (the stop row) | `:158` |
| `loop-guard.ts:188-200`, `:198` (the stop) | `:192-204`, `:202` |
| `loop-guard.ts:206-208` (no action while the turn waits) | `:210-212` |
| `loop-guard.ts:231-237` (the chip) | `:235-241` |
| `server/index.ts:1894` (`STEP_CAP_NOTE`, at `ad27f0716`) | `:1895` |

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section reads the range `26a102f16..2bd09a761d` (v0.1.196 and
v0.1.197), which the section above did not read. It also reads the
commits of `2bd09a761d..68e42e6e61` that batch 22 did not apply. Each line
number in this section is at `68e42e6e61`. The copies of a commit on a
release branch are left out. The report
`.research/limits.md` lists each commit and its result.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The tool list of the Antigravity CLI engine no longer relies on the cut of the CLI. Before, a list over its share kept each tool at its shortest, and the CLI dropped the largest tools first. That cut takes the protected tools first, because they stay whole. Now the product leaves out its own largest tools that are not protected, until the list fits its share. Section 5: answers "The size of the tool list of one turn" | `d127b14d0d` | v0.1.196 | `server/tool-list-budget.ts:1-11`, `:24`, `:51-54`, `:239-257`, `:261-264`; `server/drivers/session-tool-budget.ts:92-93` (now `:104-107`: see "Changes up to `741b0e8684`", item 2); `server/drivers/own-mcp-session-budget.ts:90-93` | 3.7 |

**The tool budget of the Antigravity CLI engine (`d127b14d0d`)**

1. The budget is `ANTIGRAVITY_CLI_TOOL_BUDGET`, 55,000 bytes for all MCP
   tool definitions of one session (`server/tool-list-budget.ts:19`). It
   was 55,000 at `26a102f16` too. The driver uses it only when the CLI
   takes HTTP MCP servers (`server/drivers/antigravity-acp.ts:783`).
2. The header comment gives the reason. Version 1.5.x of the CLI counts
   the tool definitions of all servers together. Past a size, it leaves
   out the largest tools without a message
   (`server/tool-list-budget.ts:1-6`, CLI issue
   `google-antigravity/antigravity-cli#1530`). On 1.5.16 the drop started
   between 58,700 and 60,600 bytes (`:4`).
3. Each server of the session gets a share of the budget. A server first
   makes its list shorter: the schema is compacted, then the annotations
   and the descriptions are cut, and the nested fields go last (`:7-9`).
   A list that is still over its share at its shortest leaves out its own
   largest tools (`:249-255`).
4. `PROTECTED_TOOLS` are never left out (`:51-54`). They are
   `coordinate_bots`, `request_credential`, `start_thread`, `show_html`,
   `trigger`, `memory_update`, `skill_manage`, `attach_file` and the three
   tools of the connected apps (search, run and manage connections). A
   protected tool stays when it alone is over the share (`:236-238`).
5. New: `TOOL_KEEP_HEADROOM` is 2,000 bytes (`:24`). A session that passes
   the budget by less than this keeps all its tools, and no log line is
   written (`server/drivers/own-mcp-session-budget.ts:90-93`;
   `server/drivers/session-tool-budget.ts:94-95`).
6. When the shares are computed, a relayed server gives way first. The
   own servers of the product and a gated own server keep their place
   (`server/drivers/session-tool-budget.ts:90-93`).
7. A list that could not fit gives one log line. It names the tools that
   were left out and the bytes that are still over (`:261-264`).

The comment names the vendor CLI and its version. The rule is fixed in the
driver of that engine, not in a capability flag of the driver. Section 8
has no item for it.

**Other commits of the range.** `9364a21d41` (v0.1.196) brings back the
xAI CLI engine. It adds one row to `server/runtime/capabilities.ts:25`. No
limit of this file changes. `b1eed9b1cb` adds the value `"full-access"`
to `localComputerMcp` (`server/contracts.ts:302-304`). `9dcbc4ac10` and
`5f0a5df70d` change lines of `server/index.ts` that this file does not
cite. The other commits of both ranges change no limit of this file.

**The sentinel.** `server/sentinel/detectors/turn-stop.ts` and
`server/sentinel/detectors/cost.ts` have no diff in
`26a102f16..68e42e6e61`. The stop reasons are still `max_tokens` and
`max_turns` (`turn-stop.ts:14`). The sentinel now reads the bots through
`readRegistryFolder` (`server/sentinel/sources.ts:35`).

**Cited lines at `68e42e6e61`.**

| Cite in this file | At `68e42e6e61` |
|---|---|
| `acp/core.ts:898-899` (no limit until a refusal) | `server/drivers/acp/core.ts:886-889` |
| `acp/core.ts:1355`, `:1370-1374` (the retry under a learned limit) | `:1337`, `:1341-1343` |
| `acp/core.ts:673`, `:673-676` (the ACP permission wait) | `:662` |
| `codex.ts:488`, `:491` (`tool_timeout_sec`) | `server/drivers/codex.ts:486`, `:489` |
| `codex.ts:447` (the tool search), `:838` (a question) | `:447`, `:838` (no move) |
| `contracts.ts:227-228` (`mcpCallTimeoutMs`) | `server/contracts.ts:239-240` |
| `server/routes/config.ts:677-678` (`null` removes `maxTurnToolCalls`) | `:712` |
| `docs/self-hosting.md:1790-1793` (no guard on API models) | `:1888-1890` |
| `server/harness/registry.ts:261` (the engine gate) | `:261` (no move) |

## Changes up to `741b0e8684` (after v0.1.198)

Range `68e42e6e61..741b0e8684` (upstream main on 2026-12-07, no tag
yet). Each line of the reference here is at `741b0e8684`. The limits reader found that none of its
four commits changes this file. The lead added these facts from the other
readers of batch 24, and checked each cited line at `741b0e8684`.

1. **The local server queue has a slot count that has no effect yet**
   (`6e4b15e01c`, found by the chat reader).
   - The chat driver now calls
     `localServerTurn(options.apiUrl, signal, options.localConcurrency)`
     (`server/drivers/openai-chat.ts:222`).
   - `AT_ONCE = 1` is now at `server/drivers/local-server-queue.ts:7`.
     The slot test is `running < Math.max(1, atOnce)` (`:25`). The wait
     is at `:26-36`, and it still has no time limit and no event.
   - `decodeConfig` drops `localConcurrency`
     (`server/drivers/openai-compat.ts:180-212`). So each origin still
     serves one request at a time. See
     [`driver-contract.md`](driver-contract.md), "Changes up to
     `741b0e8684`", item 5.
2. **Antigravity moves the person's relays to a tool search before it
   cuts tools** (`eff5af5beb`, found by the tools-context reader). Over
   the budget, the session serves the person's own MCP servers through a
   tool search, the largest first, until the session fits
   (`server/drivers/session-tool-budget.ts:110-123`). The old cite
   `session-tool-budget.ts:92-93` is now `:104-107` (`yields`).
   [`agent-tools.md`](agent-tools.md), "Changes up to `741b0e8684`",
   item 2, has the details.
3. **The browser script tool has its own deadlines** (`a4962d2749`,
   found by the tools-context reader). A script runs for 45 s by default
   and 50 s at most, with 5 s of grace
   (`server/browser/script-tool.ts:20-24`). A wait step runs for 15 s by
   default (`:32`). [`agent-tools.md`](agent-tools.md), item 4, has the
   tool.
4. **A paid-plan refusal holds the engine as signed out** (`c432fe4df9`,
   found by the engines and turn-lifecycle readers). See
   [`recovery-and-pausing.md`](recovery-and-pausing.md), "Changes up to
   `741b0e8684`", item 2.

## Changes up to `551b3a887f` (v0.1.199 and after)

Range `741b0e8684..551b3a887f` (upstream `main` on 2026-12-08). The tag
v0.1.199 (`e096d48b4c`) is in this range. The limits reader read three
commits for this file. Only `9ad7c8677e` changes it. Each line here is at
`551b3a887f`.

1. **A refusal beside the reply, not only a floor block**
   (`9ad7c8677e`, in the tag). The chat driver still marks each
   `tool_error` stop as `partial: true`. That rule does not change
   (`server/drivers/openai-chat.ts:892-894`). The field
   `blockedAfterReply` is now `refusedAfterReply`
   (`packages/phone-protocol/src/runtime-events.ts:214-218`). The driver
   sets it when all of these are true:
   - every failed call of the pending failure was refused by the turn's
     own gate: a safety-floor block, or the person's "Deny" on a card
     (`openai-chat.ts:849`, `:893`).
   - the reply text came in the same model message as the refused call.
     A preamble from an earlier round does not count. Text after the
     refusal clears the flag only in a later round that calls tools
     (`:780-782`, `:793`). A last round with text and no tool call stops
     with the flag still set (`:736-744`).

   The approval gate now gives the source of each answer: `user`,
   `timeout` or `system` (`server/drivers/chat-tool-approval.ts:10`,
   `:40-67`). A card that times out, or a card that closes with the turn,
   is not a refusal. The rules of the gate do not change: the deadline is
   still 15 minutes, and "Always allow this session" still adds a grant
   (`:55`, `:61`). The parallel path of read-only calls takes no floored
   call and no call that asks (`server/drivers/chat-parallel-tools.ts:90-91`),
   so it passes `gateRefused` false (`openai-chat.ts:808`).
2. **The stop text names a reply that came first** (`9ad7c8677e`).
   `toolFailureMessage` gets `replyFirst`. When the reply came before the
   failure, the text says "The reply was already delivered" instead of
   "The bot's reply isn't proof the work was done"
   (`server/drivers/tool-failure.ts:16-29`). The driver passes
   `repliedBeforeFailure`, which is true for any failed call after a reply
   in the same message, a broken call included (`openai-chat.ts:744`,
   `:793`). A routine run whose step broke after such a reply still
   fails. The protocol calls a failed run with `partial` and output
   "partly done" (`packages/phone-protocol/src/routines.ts:262-264`). So
   a failed run and a completed run can both read as partly done, and
   only `status` tells them apart.
3. **A routine run completes on such a refusal** (`9ad7c8677e`). It
   completes, partly done, when the stop is `tool_error`, `partial` and
   `refusedAfterReply` are set, and the run has output
   (`server/routines.ts:1291-1300`). Each other failure still fails it.
4. **The cap stop of a routine.** The rule of 3.2 item 5 does not change.
   The old cite `routine-recovery.ts:105` is `:107` (`facts.cause ===
   "cap"`) and `:109` (`classifyContinuable` gives `cap`) at `551b3a887f`.
   `index.ts:6666-6668` was not checked again. At `551b3a887f` those lines
   are the activity step of `settleDirectTurn`.
5. **Moved lines of the events table** (checked by content). The
   `runtime.error` event of the chat driver is at `openai-chat.ts:894`
   and has the new field `refusedAfterReply`. The `turn.retrying` event
   with `reason: "tool_limit"` is at `:639`. `chat.notice.unreadMessage`
   is at `:888`.
6. **Problems of section 5 of the changelog.**
   - The approval model: not changed (item 1).
   - The same work done two times, or lost: inferred, not changed. A run
     that completes on a refusal keeps the refused step in its error line,
     so nobody runs it again by itself.
   - A turn or wait that does not end, sign-in, usage numbers, a person's
     own config, one slow part: not found in `9ad7c8677e`.
   - Size of the tool list: `37e62952ef` (in the tag, another reader)
     changes `server/mcp-tool-menu.ts`. Its diff adds `maxChars` and
     `pinned` to the tool menu. Only that diff was read. The cites of
     `openai-chat.ts`, `chat-mcp-tools.ts`, `pi-mcp-extension.ts` and
     `mcp-tool-menu.ts` in the older sections were not checked again.

Read for this section: the diff of `9ad7c8677e`, tests included.
`server/drivers/chat-tool-approval.ts` (125),
`server/drivers/tool-failure.ts` (30) and
`server/drivers/chat-parallel-tools.ts` (126), all completely.
`server/drivers/openai-chat.ts` (995) lines 530-540 and 700-900.
`server/routine-recovery.ts` (297) lines 75-140.
`server/routines.ts` (1531) lines 1280-1310.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

Range `551b3a887f..3597bf62b6`. The tags v0.1.200 (`a475ee0999`) and
v0.1.201 (`3597bf62b6`) are in this range. The limits reader read two
commits. Only `706bcccac4` changes this file. Each line here is at
`3597bf62b6`.

In short: a Cloud home now has a limit on the number of turns that run at
the same time. The default mode is `report`. In that mode the home holds no
turn. It only counts what the limit would have held. The mode `on` holds
turns, but the reference project says not to turn it on for all Clouds yet
(`docs/cloud-turn-cap.md:3-4`). The limit is never in force on the desktop
app or on a self-hosted server (`server/host/cloud-turn-cap.ts:311-316`).

1. **The new limit on turns at once** (`706bcccac4`, in v0.1.200). The
   code is `server/host/cloud-turn-cap.ts` (317 lines).
   - The number N is the smaller of two values. The first is the memory
     less a tenth, divided by 700 MB (`ENGINE_DEFAULT_BYTES`,
     `server/engine-memory.ts:23`). The second
     is the CPU count. N is never less than 2
     (`cloud-turn-cap.ts:51-54`, `TURN_CAP_LEAST` at `:18`). When the
     memory cannot be read, N is 2. The home reads the size again after
     60 s at most (`:21`, `:256-260`).
   - A number given by hand replaces N. It is held to 2-64
     (`:20`, `:29`).
   - The three modes are `off`, `report` and `on` (`:22`). On a Cloud
     home the default is `report`. On any other server the default is
     `off` (`:253-255`).
2. **Where the mode comes from.** These are the rules, first match wins
   (`cloud-turn-cap.ts:253-255`):
   1. `OMB_CLOUD_TURN_CAP=off` in the environment. This is the switch on
      the machine. It wins over a saved word of the Admin.
   2. The Admin's word. The Admin sends it in the signed plan message
      as `limits.turnCap` (`server/routes/cloud-signed.ts:180-190`).
   3. Any other value of `OMB_CLOUD_TURN_CAP`: `report`, `on`,
      `report:<N>` or `on:<N>` (`cloud-turn-cap.ts:33-38`).
   4. The default.

   The environment value is read one time at the start. The server of a
   Cloud home may receive it (`server/cloud-home-start.ts:85`). A bot box
   does not get it (`server/bot-box/env.test.ts:14`).
3. **How `on` holds a turn.** The gate that turns already wait at does the
   work (`server/engine-memory.ts`). The cap gives the gate a new `most`
   and the flag `strict` (`cloud-turn-cap.ts:268-273`). In `on`, `most` is
   the smaller of the plan's own limit and N (`:269`). In `report` and
   `off`, `most` is the plan's own limit, and `strict` is false. So these
   modes change no admission. When the flag `strict` is true:
   1. Each turn asks for a place, also the turns of a burst
      (`engine-memory.ts:357-358`, where `lane` is false under `strict`).
   2. Work that is not a person's own holds at most N-1 places
      (`:363`, `:379`).
   3. A person's own turn goes before all waiting bot work. Bot work does
      not age into the first group after 5 minutes, as it does without
      `strict` (`:866`, `:869`; `BOT_TURN_GIVES_WAY_MS` at `:47`).
   4. A turn that waits on work it handed out holds no place
      (`waitsOnOthers`, `:362`). The host answers this from the runtime
      store (`server/index.ts:2795`;
      `server/runtime-coordinator.ts:387-393`).
   5. Memory is still checked after a turn has its place. The wrapper
      first asks for a place (`admit("turn")`), then for room for a new
      engine process (`engine-memory.ts:969-970`, `:564-571`).
4. **The wait has no time limit.** The turn waits in `admit`, which loops
   until it has a place or until an abort (`engine-memory.ts:551-605`).
   The doc of the reference names the limits of `on`
   (`docs/cloud-turn-cap.md:56-83`):
   - Bot work can wait with no end behind a steady stream of people's
     turns (`:64-66`). The test
     "puts every waiting person ahead of every waiting bot, each kind by
     arrival, with no end to the line" confirms it
     (`server/engine-turn-cap.test.ts:175`).
   - At N = 2, one parked bot turn, for example on an approval that
     nobody answers, holds the only bot place
     (`docs/cloud-turn-cap.md:67-69`).
   - The line has no length limit. Nothing drops work from it
     (`docs/cloud-turn-cap.md:75-76`).
   - A burst runs at most N-1 at once (`docs/cloud-turn-cap.md:70-71`).
5. **The message of a wait.** On a plan that is not Starter, a wait for
   the Cloud's own limit uses the line of a self-hosted server: "Waiting
   for a turn: this server runs N tasks at once."
   (`server/host/wait-words.ts:25`). The record of the wait starts with
   `cloud:` (`:32`). The turn timings name it `cloud-limit`
   (`server/perf/turn-record.ts:14`, `:18`; wired at `index.ts:2055`).
   The notice code of the same wait is `server.planTurns.wait`, because
   `roomWaitCode` has no case for the Cloud limit
   (`shared/room-wait.ts:9-12`, added by `f711f7bbf6`). So one wait has
   three different names. See section 9.
6. **The count in `report`.** A ledger keeps a line that exists only in
   its counts (`cloud-turn-cap.ts:69-205`). It counts:
   - the most turns at once in the clock hour (`peak`).
   - the turns started.
   - the turns that would have waited, a person's own apart from the rest,
     and for how long in all.
   - the bot turns that only the place kept for people would have held
     (`botHeld`).

   The health report carries these numbers as `turnCap`
   (`server/cloud-health.ts:279`, `:370`). The home logs one line in an
   hour when the peak goes above N (`cloud-turn-cap.ts:186-194`).
7. **The count never fails a turn.** The gate tells the count of each
   start and end through `quietWatch` (`engine-memory.ts:317`, `:467`,
   `:489`). An error is logged at most one time a minute and does not stop
   the turn (`server/turn-watch.ts:11-20`).
8. **The Admin's word is kept on disk.** It goes to `cloud-limits.json`
   in the data folder, with mode 0600 (`cloud-turn-cap.ts:285-292`). When
   the save fails, the word is in force but a restart loses it. The answer
   then has `kept: false` (`:290`, `:299`). A workspace backup does not
   include the file (`server/workspace-backup.ts:43`). A change wakes each
   waiting turn at once (`cloud-turn-cap.ts:296`, `:313`;
   `engine-memory.ts:875`).
9. **Old cites of this file.**
   - `BASH_MAX_TIMEOUT_MS` is `system-prompt.ts:322` at `3597bf62b6`. The
     prompt text of the 2 minutes is `:325-326`. The cites `:294` and
     `:297-298` in 3.1, 3.4 item 4 and section 9 are correct at
     `ad27f0716`, the commit those sections were read at. The cite
     `claude.ts:119` in 3.4 item 4 is `claude.ts:111` now.
   - Item 4 of "Changes up to `551b3a887f`": `index.ts:6666-6668` is
     `:6656-6658` now. `routines.ts:1291-1300` is `:1288-1297`.
     `runtime-events.ts:214-218` is `:235-239`. The protocol lines
     `routines.ts:262-264` are `:291-293`.
   - `03a0dc19fc` (another reader) changes `claude-background.ts`. The
     cite `claude-background.ts:6-10` of section 2 now has the new
     `BACKGROUND_SYSTEM_PROMPT` at `:11`. See
     [`usage-and-budgets.md`](usage-and-budgets.md), "Changes up to
     `3597bf62b6`".
10. **`f711f7bbf6` does not change this file** except the notice code of
    item 5.
11. **Problems of section 5 of the changelog.**
    - A turn or wait that does not end: yes, in `on` (item 4). In
      `report`, the default, no turn waits longer than before.
    - One slow part blocks the others: in `on`, a turn that has its place
      and then waits for memory goes first. The turns behind it wait too
      (`docs/cloud-turn-cap.md:58-60`; `engine-memory.ts:867-869`). The
      gate asks `waitsOnOthers` for each running turn on each look
      (`engine-memory.ts:361-362`) whenever a limit on turns is in force.
      This was so on Starter before this change too. What is new: on a
      Cloud that is not on Starter, the gate asks only in `on`. In
      `report`, the count asks too, but only when more turns run than N
      (`cloud-turn-cap.ts:96-103`, `:151-160`). Each ask runs a runtime
      store query (`runtime-coordinator.ts:387-393`). The commit caches
      the prepared SQL of that query (`server/runtime/store.ts:249-252`,
      `server/runtime/store.ts:346`).
    - The same work done two times, or lost: not found. A turn stopped
      while it waits for a place fails with "stopped while waiting for
      memory" (`engine-memory.ts:953`), which names the wrong cause.
    - State lost at a restart: the word of the Admin is kept, except
      when the save fails (item 8).
    - Engine kinds: the gate counts only the engines it wraps
      (`docs/cloud-turn-cap.md:83`). The wrapper picks those engines by
      two lists of driver kinds (`engine-memory.ts:60-64`, `:900`). A
      third list decides which engines must send a first frame
      (`engine-memory.ts:892`, `:972`). Whether a driver admits its own
      engine is already a capability (`engineAdmission`,
      `engine-memory.ts:967`).

Read for this section: the diff of `706bcccac4`, tests included, and the
backend diff of `f711f7bbf6`. Completely: `server/host/cloud-turn-cap.ts`
(317), `docs/cloud-turn-cap.md` (224), `server/turn-watch.ts` (21),
`shared/room-wait.ts` (12). In part: `server/engine-memory.ts` (996)
lines 335-385, 455-495, 545-620, 860-880, 892, 905-996;
`server/host/wait-words.ts` (71) lines 20-40;
`server/runtime-coordinator.ts` lines 385-395; `server/index.ts` lines
2055, 2795-2799; the test names of `server/engine-turn-cap.test.ts`
(452).

## 2. Files read completely

| File | Lines |
|---|---|
| `server/drivers/openai-chat.ts` | 1000 |
| `server/drivers/openai-chat-tools.test.ts` | 1688 |
| `server/drivers/openai-responses.ts` | 282 |
| `server/drivers/chat-repeat-guard.ts` | 71 |
| `server/drivers/chat-repeat-guard.test.ts` | 71 |
| `server/turn-continuation.ts` | 88 |
| `server/turn-continuation.test.ts` | 123 |
| `docs/verification/openai-tools.md` | 212 |
| `shared/tool-budget.ts` | 19 |
| `server/tool-count-limit.ts` | 138 (140 at `54a74441f`) |
| `server/tool-count-limit.test.ts` | 88 (90 at `54a74441f`) |
| `server/tool-budgets.ts` | 20 |
| `server/drivers/chat-mcp-tools.ts` | 953 |
| `server/drivers/turn-mcp.ts` | 129 |
| `server/drivers/turn-mcp.test.ts` | 125 |
| `server/drivers/claude-tool-search.ts` | 138 |
| `server/drivers/runtime-notice-error.test.ts` | 72 |
| `src/components/bot-settings/ToolBudgetLine.tsx` | 33 |
| `src/components/bot-settings/ToolBudgetLine.dom.test.ts` | 83 |
| `server/drivers/agents-tool-limit.ts` | 4 |
| `server/drivers/pi-mcp-extension.ts` | 761 (799 at `54a74441f`) |
| `server/room-turn-timeout.ts` | 247 |
| `src/lib/mcp-call-timeout.ts` | 22 |
| `src/lib/mcp-call-timeout.test.ts` | 48 |
| `src/lib/room-turn-timeout.test.ts` | 26 |
| `src/components/McpCallTimeoutSettings.tsx` | 87 |
| `docs/superpowers/specs/2026-10-06-configurable-mcp-call-timeout-design.md` | 121 |
| `server/host/loop-guard.ts` | 257 (261 at `68e42e6e61`) |
| `server/host/loop-guard.test.ts` | 839 |
| `server/host/unattended-turns.ts` | 152 (176 at `54a74441f`) |
| `server/repeat-detector.ts` | 48 |
| `server/repeat-detector.test.ts` | 91 |
| `server/repeat-streak.ts` | 60 |
| `server/repeat-streak.test.ts` | 176 |
| `packages/phone-protocol/src/failed-turn.ts` | 58 |
| `src/components/ToolActivity.tsx` | 82 |
| `src/lib/tool-step-label.ts` | 90 |
| `src/lib/failed-turn.ts` | 51 |
| `server/engine-gate.ts` (at `68e42e6e61`) | 107 |
| `server/restart-hold.ts` (at `68e42e6e61`) | 87 |
| `server/restart-hold.test.ts` (at `68e42e6e61`) | 72 |

**Read in ranges:**

- `server/drivers/openai-chat-protocol.ts`: 1-60, 95-150 (of 188).
- `packages/phone-protocol/src/runtime-events.ts`: 60-80.
- `server/harness/bus.ts`: 35-60.
- `server/index.ts`: 1888-1894, 4905-4940, 5000-5035, 6650-6680,
  6990-7020, 10085-10200.
- `server/runtime-coordinator.ts`: 385-396, 692. `server/runtime/tree.ts`:
  30-70. `server/runtime/envelope.ts`: 270-295. `server/runtime/runtime.ts`:
  545-560.
- `server/config.ts`: 40-80, 385-395, 445-452, 578-584.
  `server/app-settings/registry.ts`: 215-245. `server/turn-settings.ts`:
  120-141. `server/contracts.ts`: 220-231.
- `server/drivers/codex.ts`: 100-110, 470-500, 585-720, 805-880, 990-1002.
  `server/drivers/codex-process.ts`: 60-86.
- `server/drivers/claude.ts`: 85-125, 330-350, 436-530, 1525-1575,
  1830-1875. `server/system-prompt.ts`: 292-298.
  `server/drivers/claude-background.ts`: 6-10.
- `server/drivers/acp/core.ts`: 79, 205-214, 265-335, 660-680, 764-775,
  870-910, 1286-1330, 1345-1400. `server/drivers/acp/opencode-go.ts`:
  700-712. `server/drivers/acp/quiet-status.ts`: 11-37, 321-356.
- `server/drivers/pi.ts`: 580-592. `server/drivers/muse-code.ts`: a search
  for limits and timeouts only.
- Tests, in ranges or by test name only:
  `server/drivers/acp/opencode-cloud.test.ts` 88-140,
  `server/drivers/acp/acp.test.ts` 2443-2459, `server/config.test.ts`
  598-612, `server/drivers/chat-mcp-tools.test.ts` 1355-1380,
  `server/drivers/pi-mcp-extension.test.ts` 308-334,
  `server/room-turn-timeout.test.ts`,
  `src/components/McpCallTimeoutSettings.test.ts` (names only).
- Documents: `docs/plans/agent-harness-upgrades.md` 340-357,
  `docs/plans/agent-harness-upgrades-v2.md` 36-53, 116, 124,
  `docs/custom-mcp-servers.md` 355-422, `docs/agents-tool-bridge.md` 1-40,
  `docs/feature-flags.md` 95-123, `docs/self-hosting.md` 1767-1800.
- UI files found by a search of the text keys only:
  `src/components/RoomTurnTimeoutSettings.tsx`,
  `src/components/ConversationTurnLimit.tsx`, `src/locales/en.json`.
- At `68e42e6e61`: the diffs of `7450bcd8f2` and `5cb1bf1b0d` (server
  files). `server/engine-gate.test.ts` (182 lines): the test names only. `server/engine-updates.ts` 238-263, 280-335, 386-486.
  `server/index.ts` 673, 7077, 7393-7435, 9441-9461, 10547-10557.
- History: `git log -S` for `MAX_CHAT_ROUNDS`, `200 tool calls`,
  `CHAT_TOOL_LIMIT`, `AGENTS_TOOL_TIMEOUT_SECONDS` and `callTimeoutMinutes`.
  `git show` of `e5da2fd3e` and `d6788b49c`. `git log v0.1.135..v0.1.136`.

## 3. How it works

### 3.1 The limits of each driver

"Chat" is the chat driver and every engine that uses its loop. The
"Responses" route is a transport inside the same loop
(`openai-chat.ts:282-317`), so each chat limit applies to it too.

| Limit | Chat | Codex | Claude | ACP | Pi | Muse Code |
|---|---|---|---|---|---|---|
| Model steps in a turn | none (`openai-chat.ts:623`) | none | none: no `--max-turns` | none | none | none found |
| Tool calls in a turn | 200 (`:143`, `:796`); (changed in v0.1.192) the config field `maxTurnToolCalls`, default 200, 10 to 1000 | none | none | none | none | none found |
| Tool calls in one reply | 32 (`openai-chat-protocol.ts:14`, `:117`) | none | none | none | none | none found |
| Arguments of one reply | 256,000 characters (`openai-chat-protocol.ts:15`) | none | none | none | none | none found |
| One tool call | setting, 1-60 min, default 10 (`config.ts:51-53`, `chat-mcp-tools.ts:114`, `:863`) | 960 s for the product's tools, 560 s for the computer server (`codex.ts:488`, `:491`) | none from the reference | none from the reference | 960 s for each MCP server (`pi-mcp-extension.ts:84`) | not verified |
| Shell command | (no shell tool) | Codex default | 1 day maximum (`system-prompt.ts:294`) | engine default | 120 s default, 900 s maximum (`pi-mcp-extension.ts:90-91`) | not verified |
| Loop guard of the host (3.5) | never acts: no `summary` field | steer and stop | steer and stop | stop only, if steer is not supported | steer and stop | steer (fields not checked) |
| Chat repeat guard (3.6) | local model only (`openai-chat.ts:599`) | n/a | n/a | n/a | n/a | n/a |
| Tool list | 128, learned lower (`shared/tool-budget.ts:2`). (changed in v0.1.195) Also at most 10 % of the window beyond the core servers, the rest behind the tool search (`server/mcp-tool-menu.ts:9-11` at `26a102f16`) | none. (changed in v0.1.195) the tool search of the product serves the tools past the core servers when Codex has no `tool_search` of its own (`codex.ts:447` at `26a102f16`), not read in depth | none: tool search is on | learned from a refusal (`acp/core.ts:898-899`) | none. (changed in v0.1.195) a tool menu from `planToolMenu` (`pi-mcp-extension.ts:772` at `26a102f16`), not read in depth | not verified |
| Permission wait | not in this file | 15 min, then deny (`codex.ts:838`) | 15 min, then deny (`claude.ts:448`, `:511`). (changed in v0.1.195) now `claude-asks.ts:46`, and a question has no timer (`:62`, at `26a102f16`) | 15 min, then deny (`acp/core.ts:673-676`) | no timer (`pi-mcp-extension.ts:723-729`) | not verified |

### 3.2 A chat turn reaches 200 tool calls

(changed in v0.1.192) 200 is now the default of the config field
`maxTurnToolCalls`, and the stop text names the limit that was used. The
steps below stay true for any limit. See "Changes up to `b73c43d5e`
(v0.1.192)".

1. Each round, the driver adds the steered text of the person (the
   `asides`), joins MCP servers that started late, and asks the model
   (`openai-chat.ts:626-633`).
2. When the reply has tool calls, the driver adds each call id to the set
   `seenCalls`. A repeated id fails the turn: "provider reused a tool-call
   ID; refusing to repeat an operation" (`:792-795`).
3. If `seenCalls` now has more than 200 ids, the driver throws a
   `ChatProtocolError` (`:796`). This happens before the reply goes into the
   messages (`:797`) and before any call runs (`:803`).
   - Exactly 200 calls are permitted. The batch that passes 200 does not run
     at all.
   - The message is: "Stopped after 200 tool calls without a final answer.
     The steps so far already ran, so ask only for what's left."
4. The events of that last round that are already sent stay: the streamed
   text, `thread.token-usage.updated` (`:742`) and the reply text as
   `item.completed` (`:747`). No `item.started` is sent for the calls that
   did not run.
5. The `catch` sets `stopReason: "error"` and the failure text, cut to 2,000
   characters (`:887-890`).
6. The `finally` block (`:892-909`):
   1. It sets `ending = true`. A later steer gets "refused".
   2. It closes the approvals and the MCP servers. If the close fails, the
      failure becomes "Tool processes could not be stopped; their execution
      state is uncertain." and the turn is no longer a cap stop.
   3. If steered text was not read, it sends `runtime.notice` with
      `chat.notice.unreadMessage` (`:903`).
   4. It sends `runtime.error` with `terminal: true` (`:904-909`).
7. `classifyContinuable` reads the failure text with a regular expression
   from its start: `/^(?:stopped after \d+ [a-z ]+ without a final
   answer|model-call limit reached)/i` (`turn-continuation.ts:83-88`). A
   match gives `"cap"`. A provider error that quotes the text does not match.
8. The driver writes the handoff file (`openai-chat.ts:913-918`, section 4).
   If the write succeeds, it sends `cap.exhausted { handoffPath, reason:
   "cap" }` (`:919`).
9. It sends `turn.completed { ok: false, stopReason: "error" }`
   (`:922-926`).

The order of the last events: `runtime.notice` (if text is unread),
`runtime.error`, `cap.exhausted`, `turn.completed`.

**What happens next** (`server/index.ts:5008-5030`):

1. The server stores the handoff path of the turn (`turn-outcome.ts:26-35`).
2. On `turn.completed`, the outcome gets `cap: { note: STEP_CAP_NOTE,
   handoffPath }`. The note is "Your previous turn stopped at the step limit;
   continue from where it stopped." (`index.ts:1894`). The name and text
   still speak of the step limit, which no longer exists.
3. If the turn has an owner (delegated work), the runtime gets `continue`
   (`runtime-coordinator.ts:393`, `:692`). The runtime puts the work in the
   queue again with the note and the handoff path. The text of the next turn
   is the note plus "Every step so far is listed in <path>; read it before
   going on." (`runtime/envelope.ts:279-293`).
4. The runtime stops the continuations (`runtime/tree.ts:38-63`):
   - after 2 continuations with no successful tool call: "Stopped after N
     continuations without progress: <text>".
   - after 3 identical errors: "Stopped after 3 identical errors: <text>".
5. A cap stop does not report a failure incident and does not switch the
   engine (`index.ts:6666-6668`). For a routine run, a cap stop is final
   (`routine-recovery.ts:105`). (At `551b3a887f` the rule is at
   `routine-recovery.ts:107` and `:109`. See "Changes up to
   `551b3a887f`", item 4.)
6. A person's own chat has no owner. Nothing continues by itself, and the
   window has no Continue control. The person sees the error line, which
   says "ask only for what's left".

**Edge cases:**

- If the handoff file cannot be written, `writeTurnHandoff` returns `null`
  and no `cap.exhausted` is sent (`turn-continuation.ts:77-79`). The turn is
  then an ordinary failure, and no log line says why.
- A stop by the person writes no handoff file (`openai-chat.ts:910`).
- "Tool calls used" in the file is `seenCalls.size`. This count includes the
  ids of the batch that did not run: 201 for one call in each reply
  (`:794`, `:915`).

### 3.3 The other limits of the chat loop

Each limit below makes sure that the loop ends, now that the limit of steps
is gone. The commit that removed the step limit names them
(`d6788b49c`).

1. **32 calls in one reply.** A 33rd call has index 32 or more. The parser
   throws "provider returned an invalid tool-call index"
   (`openai-chat-protocol.ts:117`). Nothing in that reply runs.
2. **256,000 characters of arguments in one reply.** "provider tool calls
   exceeded the size limit" (`openai-chat-protocol.ts:145-146`). A tool name
   longer than 64 characters fails the same way.
3. **3 announcement nudges** (`MAX_ANNOUNCEMENT_NUDGES`, `openai-chat.ts:144`,
   `:769-781`). A **nudge** is a message to the model when it says what it
   will do but calls no tool. Only with the option `nudgeAnnouncedAction`.
   - At the limit: `stopReason: "incomplete_action"`, "Stopped after 3
     announcement nudges without a verified final answer. Earlier operations
     may have taken effect; inspect their state and continue only the
     remaining work."
   - A second announcement with no tool progress after a nudge also stops
     the turn (`:774-776`).
   - These stops do not continue. The regular expression of 3.2 step 7 does
     not match them.
4. **Corrective rounds** after a failed tool call. The number is the larger
   of two values (`:761`): 2 for a local model (`LOCAL_CORRECTIVE_ROUNDS`,
   `:194`), and the setting `loopGuard.correctiveRounds` (0-5, default 0).
   The setting counts only when the loop guard is on
   (`loop-guard.ts:72-74`). No corrective round follows a denial. When the
   rounds are used up: `stopReason: "tool_error"`.
5. **One second request** for a text tool call that the driver cannot read
   (local model only, `:600`, `:749-752`).
6. **Retries:** at most 3 attempts for a refused tool call (`:710-717`).
   No retry after text streamed or after a call ran.
7. **Time:** a stream idle timeout that each chunk resets (`:262-271`), and
   3 missed liveness checks for a local server (`:82`, `:239-250`). There is
   no time limit for the whole turn. (changed in v0.1.194) A local model
   request first waits for its turn on the server, one request at a time.
   This wait has no time limit and starts before the idle timer
   (`openai-chat.ts:219-230`, `server/drivers/local-server-queue.ts:4` at
   `26a102f16`; moved after v0.1.198, see "Changes up to `741b0e8684`",
   item 1). (changed in v0.1.198) A turn on any driver first passes
   the engine gate. It waits there, with no time limit, while the updater
   switches in a new copy of that engine (`server/engine-gate.ts:41-51` at
   `68e42e6e61`). (changed in v0.1.200) On a Cloud home in the mode `on`, a turn can
   also wait with no time limit for a place under the Cloud's limit on
   turns at once. See "Changes up to `3597bf62b6`", item 4.
8. (changed in v0.1.194) **One recovery from a cut reply** of a local
   model, between two tool rounds. A second cut fails the turn
   (`openai-chat.ts:534`, `:709`, `:771` at `26a102f16`).
9. (changed in v0.1.194) **2 retries of a full shared cache** in one round
   of a local model, after 1 s and 3 s (`openai-chat.ts:656-661`,
   `server/drivers/retry.ts:9` at `26a102f16`).
10. (changed in v0.1.194) **6 trim rounds** before a request of a local
    model, so that room stays for the reply
    (`server/drivers/chat-context-room.ts:13` at `26a102f16`).

**A steer during a tool call.** `steer` puts the text in `asides` and returns
"steered" (`openai-chat.ts:968-973`). The driver adds it only at the start of
the next round, "never mid-tool-batch" (`:207`, `:626`). If the model gives a
final answer while steered text waits, the loop runs one more round so that
the model answers it (`:783-786`). A person can steer for ever, so the loop
has no hard end in that case.

### 3.4 Tool deadlines

1. **Chat driver.** `mcp.callTimeoutMinutes` (1-60, default 10) becomes
   `turn.mcpCallTimeoutMs` for each turn (`turn-settings.ts:138`,
   `contracts.ts:227-228`). The driver gives it to `mountChatTools`
   (`openai-chat.ts:614`). With no value, `DEFAULT_CALL_MS` is 10 minutes
   (`chat-mcp-tools.ts:114`).
   1. When the time ends, the call fails with "MCP request timed out;
      execution outcome may be uncertain" (`chat-mcp-tools.ts:85`, `:280`).
   2. The turn fails in two cases (`:884-887`): the person stopped the
      turn, or the server is a required server (the product's server or the
      Local VM). The driver then closes all servers.
   3. Else the result is `ok: false`, and only that server stops: "... That
      was the MCP server "X". It is stopped for the rest of this turn; your
      other tools still work." (`:888-893`). The model continues.
   4. A call that is already running keeps its old deadline when the setting
      changes (spec, lines 28-30).
2. **Codex.** The driver passes
   `-c mcp_servers.agents.tool_timeout_sec=960` (`codex.ts:488`) and
   `computer.tool_timeout_sec=560` (`:491`). The value 960 is a command of
   up to 900 s on a lent computer, plus the time for its result
   (`agents-tool-limit.ts:1-4`, `9dd48816e`, v0.1.136). Other servers get
   the default of Codex, "60 by default in its config docs" (a comment only).
   The Codex program enforces the deadline.
3. **Pi.** Each MCP call waits at most 960 s (`pi-mcp-extension.ts:84`,
   `:262-268`). When the time ends, the extension sends
   `notifications/cancelled` to the server and throws "MCP tools/call timed
   out after 960000ms". Pi marks the tool as failed, and the turn continues.
   No test covers the 960 s value.
4. **Claude and ACP.** The reference sets no MCP deadline. The program uses
   its own default. For Claude, the shell maximum is 1 day
   (`BASH_MAX_TIMEOUT_MS`, `system-prompt.ts:294`, `claude.ts:119`; at
   `3597bf62b6` these are `:322` and `claude.ts:111`, see "Changes up to
   `3597bf62b6`", item 9). An
   environment value of the person replaces it.
5. **The room turn.** In a room, a turn stops after a time with no progress
   (`rooms.turnTimeoutMinutes`, default 5, 1-1440, `config.ts:48-50`).
   While a tool runs, the limit is at least 60 minutes
   (`ROOM_TOOL_QUIET_LIMIT_MS`, `room-turn-timeout.ts:52`, `6fe142640`,
   v0.1.136). The 60 is the maximum of the MCP setting, not its value. At
   the limit, the server stops the turn and writes the row "{bot}'s room
   turn made no progress for {count} minutes and was stopped"
   (`index.ts:10114-10125`).

### 3.5 Loop detection: the host loop guard

The guard is in `server/host/loop-guard.ts`. It reads the events of all
drivers from the bus (`index.ts:7016`). It has three parts.

**The repeat chip** (always on):

1. The guard makes a key from the title and the input of each tool start,
   and from the tool and summary of each permission request
   (`repeat-detector.ts:4-19`, `loop-guard.ts:120-126`). A title with no
   space and no "/" (for example "Bash") gives no key. (changed in
   v0.1.198) A permission request with the tool `other` and the summary
   `Run mcp_<name>` gives no key, because one ACP engine puts no
   arguments in that summary (`loop-guard.ts:121-125` at `68e42e6e61`).
2. It counts the same key in the whole turn, not only one after another. At
   exactly 5, 10 and 20 it adds an activity row with `ok: false`: "Same call
   repeated N× — <tool>: <args, 80 characters> — it may be stuck"
   (`loop-guard.ts:100`, `:231-237`).
3. It does not steer and does not stop. A new turn does not clear the count
   (test `:542`).

**The steer and the stop** (off by default for a watched turn):

1. The guard tracks only a shell command with a `summary` field
   (`:131-141`). The chat driver sends no `summary`
   (`openai-chat.ts:816-818`, `:844-846`), so the guard never acts on a chat
   turn. The document of the reference says the same
   (`docs/self-hosting.md:1790-1793`).
2. On each completion, the guard compares the key and a SHA-256 digest of
   the failure output with the last completion (`repeat-streak.ts:7-13`,
   `:48-52`). Same key and same failure: the **streak** grows by 1. A
   success, an empty output, an output of 4,000 characters or more, or a
   masked output ends the streak.
3. At `steerAt` (default 5, 2-1000, `:44`) the guard steers one note to the
   engine, one time for each key: "[<product>: this exact call has failed
   the same way N times in a row: “<tool>: <command>”. Change approach, or
   stop and report what is blocking.]" (`:150`). An engine that cannot steer
   gets no note.
4. At `stopAt` the guard stops the turn and writes the row "error: the same
   call failed the same way N times in a row: “...” — the turn was stopped"
   (`:154`, `:188-200`). The window shows it as a failed turn with Retry.
   - A watched turn has no `stopAt` by default. So the guard never stops it.
   - An **unattended turn** (no person waits for it: a routine, or a bot
     that works alone) is forced on with `stopAt` 20
     (`DEFAULT_UNATTENDED_STOP_AT`, `:46`, `:61-62`, `f5f8392c2`, v0.1.165).
5. The guard does not act while the turn waits on a person or a computer. It
   acts at the first completion after the wait (`:206-208`).
6. The stop is one attempt. "An engine that ignores it runs on, as after the
   person's Stop." (`:198`).
7. A loop of successes with the same output (a poll) is never stopped, by
   design (`repeat-streak.ts:1`, test `:222`). A wait that fails until a
   service is ready looks the same as a loop, so a watched turn only gets a
   note.

### 3.6 Loop detection: the chat repeat guard

`server/drivers/chat-repeat-guard.ts`, made only when `options.localModel` is
set (`openai-chat.ts:599`, `637161105`, v0.1.139).

1. The key is the tool name plus the arguments as JSON with sorted keys
   (`:18-27`). The count is for each key in the turn, not one after another.
2. After 3 identical failures, a note goes on the result: this call will not
   run again (`:59`).
3. The next same call does not run. Its result is "[<product>: this exact
   call was not run. ...]" (`:43`).
4. The second such refusal stops the turn: "The model kept repeating a call
   to NAME that had already failed N times the same way, so the turn was
   stopped. ..." (`:40-41`).
5. The same successful answer gets a note from the 3rd time (`:64`). At the
   10th, the turn stops (`:61-62`).
6. A result with an image resets the count (`:50-53`).
7. The stop has `stopReason: "incomplete_action"` (`openai-chat.ts:883`) and
   does not continue.

The comment at `chat-repeat-guard.ts:1` still says "until the round limit".

### 3.7 The size of the tool list

**Chat driver** (`chat-mcp-tools.ts`):

1. Update (v0.1.190): the limit is `chatToolLimitFor(apiUrl, model)`
   (`tool-count-limit.ts:130-136`): a limit that a refusal taught, else none
   for the hosts `venice.ai`, `minimax.io` and `minimaxi.com` and their
   subdomains (`:126`, commit `101bdc104`), else 128.
2. One place is kept for `ask_user` (`chat-mcp-tools.ts:118`, `:678`).
3. The tools of the product (the built-in servers) are cut to their shares,
   the product's server first (`:682-691`). Each server keeps its first
   tools in its own order (`tool-count-limit.ts:21-23`, `:39-53`).
4. The servers of the person may not fit. Then the driver lists the
   smallest servers whole. It puts all the others behind three directory
   tools:
   `mcp_search_tools`, `mcp_describe_tool` and `mcp_call_tool`
   (`chat-mcp-tools.ts:122`, `:527-537`). A server of the person is never
   cut.
   (changed in v0.1.195) Items 2-4 are now one function, `planToolMenu`
   (`server/mcp-tool-menu.ts:45-71` at `26a102f16`). No server is cut,
   also no built-in server: the tools past its share go behind the tool
   search. The listed tools beyond the core servers may take at most 10 %
   of the window. So a provider with no count limit can get the tool
   search too. The servers that the bot used come first.
5. The driver sends a `runtime.notice` for each change, for example "To fit
   the model's 128-tool limit, the tools of "notes" are reached through the
   tool search this turn." (`:332-351`, `openai-chat.ts:617`). The turn
   continues. (changed in v0.1.194) The lines about the tool limit go out
   only when the model calls a tool that is not in the list, one time in
   a turn (`openai-chat.ts:844-847` at `26a102f16`).
6. The provider can refuse the count. Then the driver reads the limit from
   the error text and keeps it in memory (at most 500 entries, lost at a
   restart). It lists the tools again and sends
   `turn.retrying { reason: "tool_limit" }` (`openai-chat.ts:681-691`). It does this only if the count gets smaller,
   so the loop ends.
7. The driver stores the **tool budget** (how many tools the last turn
   listed, of what limit) in memory for the window (`tool-budgets.ts`,
   `openai-chat.ts:616`).

**ACP:** there is no limit until a refusal (`acp/core.ts:898-899`). After a
refusal, the driver learns the limit and sends the same turn again one time,
with each server cut to a share. The share goes to each server in
`OMB_TOOL_LIMIT` or the header `x-omb-tool-limit` (`turn-mcp.ts:69-81`). A
second refusal ends the turn: "{provider} refused this turn because this
model takes at most {limit} tools and this bot offers more, even with its
tool lists trimmed, so nothing ran. ..." (`server/chat-notices.ts:41`).

**Claude:** no count. The driver turns on the tool search of Claude
(`ENABLE_TOOL_SEARCH=true`) unless the person set it
(`claude-tool-search.ts:51-58`, `:105-120`).

**Other limits of the chat driver's MCP servers** (`chat-mcp-tools.ts:114-126`,
`:593`):

- 32 servers in a turn, and 2,000 tools for one server. (changed in
  v0.1.195) 100 configured servers in a turn, and the built-in servers do
  not count. Configured servers start 8 at a time
  (`server/mcp-registry.ts:117`, `chat-mcp-tools.ts:88`, `:556` at
  `26a102f16`).
- 100 pages of `tools/list`.
- 64 KB for one schema, and 1 MB for all definitions.
- 50 KB of result text.

### 3.8 History of the limits

| Commit | Date | Release | Change |
|---|---|---|---|
| (before `e5da2fd3e`) | | | 16 rounds (`for (let round = 0; round < 16; ...)`) and 32 calls in a turn, with the text "tool-call limit reached" |
| `e5da2fd3e` | 2026-10-05 | v0.1.96 | 64 steps (`MAX_CHAT_ROUNDS`) and 200 calls (`MAX_TURN_TOOL_CALLS`). The 32 became the limit of one reply |
| `bdfe6943b` | 2026-10-06 | v0.1.97 | The handoff file and the continuation |
| `4f124885e` | 2026-10-06 | v0.1.98 | The setting `mcp.callTimeoutMinutes` replaces the fixed 10 minutes |
| `9413b5147` | 2026-10-08 | v0.1.101 | Big MCP catalogs: the directory tools. The fix of "API-engine bots failed past 128 tools" |
| `777c7acd9` | 2026-10-13 | v0.1.111 | The loop guard replaces the repeat subscriber |
| `e4dd55c19` | 2026-10-15 | v0.1.111 | The opt-in `find_tool`/`use_tool` bridge: the "65-74%" cut |
| `074e6cde3` | 2026-10-17 | v0.1.120 | The limit of 3 announcement nudges |
| `ee18389e0` | 2026-10-24 | v0.1.126 | `tool-count-limit.ts`: learn a limit from a refusal |
| `9dd48816e` | 2026-10-31 | v0.1.136 | 960 s for the product's tools on Codex and Pi |
| `6fe142640` | 2026-10-31 | v0.1.136 | A room turn waits for a running tool, up to 60 minutes |
| `ffd126e54` | 2026-11-02 | v0.1.139 | `CHAT_TOOL_LIMIT = 128`, the directory for servers past the limit, the tool budget line |
| `637161105` | 2026-11-02 | v0.1.139 | The chat repeat guard for local models |
| `f6af8a06e` | 2026-11-07 | v0.1.145 | Mount every tool of a server, and use the real limit of each provider |
| `605fd9a52` | 2026-11-14 | v0.1.160 | The handoff keeps the active task and the steered text |
| `f5f8392c2` | 2026-11-16 | v0.1.165 | Stop at 20 for unattended turns |
| `d6788b49c` | 2026-11-16 | v0.1.166 | "Remove the 64-step cap from chat-engine turns" |
| `801c1ff7f` | 2026-12-01 | v0.1.191 | The limit of 200 tool calls becomes the config field `maxTurnToolCalls` |
| `cef239717f` | 2026-12-03 | v0.1.194 | A local model: room for the reply, one recovery from a cut reply between tool rounds, 2 retries of a full shared cache, one request at a time to a server |
| `6315200f50` | 2026-12-04 | v0.1.194 | The tool-limit notice only when the model calls a tool that is not listed |
| `dfd5e0fe70` | 2026-12-04 | v0.1.195 | The tool menu: 10 % of the window, nothing cut, the rest searched |
| `b13a408317` | 2026-12-04 | v0.1.195 | 100 configured MCP servers, 8 start at a time |

`d6788b49c` also removed `stepCap`/`CHAT_STEP_CAP = 64` from
`server/runtime/capabilities.ts`. It did not change
`docs/verification/openai-tools.md:68` ("One turn stops after 64 model
steps") or `STEP_CAP_NOTE` (`index.ts:1894`).

## 4. The data

**Events:**

| Event | Fields | Where |
|---|---|---|
| `cap.exhausted` | `handoffPath` (absolute), `reason: "cap"` | `runtime-events.ts:72-80`. The server refuses an empty path or another reason (`thread-events.ts:181-182`). The bus and the window treat it as an end of the turn (`harness/bus.ts:45-49`, `src/state/turn-status.ts:57-60`) |
| `turn.completed` | `ok`, `stopReason`: `"error"` (200 calls), `"incomplete_action"` (nudges, repeat guard), `"tool_error"` (corrective rounds), `"rpc_error"` (ACP) | `runtime-events.ts:60-70` |
| `runtime.error` | `message`, `terminal`, `partial`. (Changed in `9ad7c8677e`:) `refusedAfterReply` | `openai-chat.ts:904-909`. At `551b3a887f`: `:894` |
| `turn.retrying` | `reason: "tool_limit"`. (changed in v0.1.194) Also `"context_full"` (a cut reply of a local model) and `"overloaded"` (a full shared cache) | `openai-chat.ts:689`; at `26a102f16` `openai-chat.ts:657-658`, `:714` |
| `runtime.notice` | the tool-list notices, `chat.notice.unreadMessage` | `openai-chat.ts:617`, `:903` |

**The handoff file** (`turn-continuation.ts:27-80`):

- Path: `<data folder>/handoffs/cap-<thread 8>-<turn 8>-<time>.md`, mode
  `0600`.
- Content: thread, turn, model, tool calls used, tokens, stop reason, time.
  Then the current task (8,000 characters), the steered texts in order
  (8,000 each), each tool call as `n. name - args` (300 characters) with its
  result (220 characters), the last reply text (6,000 characters), and four
  instructions for the next turn.
- The writer calls no redaction function. The arguments of each tool call
  come from the model without a change (`openai-chat.ts:797`). So a secret in
  an argument or in the task can go to disk.

**Settings and environment:**

| Name | Values | Where |
|---|---|---|
| `mcp.callTimeoutMinutes` | 1-60, default 10 | `config.ts:51-53`, `:65-73` |
| `rooms.turnTimeoutMinutes` | 1-1440, default 5 | `config.ts:48-50` |
| `loopGuard` | `enabled`, `steerAt` 2-1000, `stopAt` 2-1000 or null, `unattended`, `unattendedStopAt`, `correctiveRounds` 0-5 | `loop-guard.ts:15-34` |
| `OMB_LOOP_GUARD`, `OMB_LOOP_GUARD_STOP_AT`, `OMB_LOOP_GUARD_UNATTENDED_STOP_AT` | "1", a count, a count or "off" (in that order) | `loop-guard.ts:58-65` |
| `OMB_TOOL_LIMIT`, header `x-omb-tool-limit` | the share of tools for one server | `tool-count-limit.ts:8-10` |

The limits 200, 32 and 128, and the limits of 3.3, are constants. No setting
changes them (`docs/verification/openai-tools.md:72`).

**Types:** `ToolBudget { limit, listed, servers[] }` (`shared/tool-budget.ts:5-12`),
`HandoffInput` (`turn-continuation.ts:10-25`), `LoopGuardSettings`
(`loop-guard.ts:37-42`).

## 5. The UI

- **The error line.** A cap stop shows the text of `runtime.error` as is. No
  control continues the turn in a person's own chat. The "Continue" texts in
  `src/locales/en.json` belong to other features.
- **The repeat chip.** An activity row with a red X (`ToolActivity.tsx:21-36`)
  and English text from the server, with no translation key: "Same call
  repeated 5× — tool: git status — it may be stuck" (test
  `loop-guard.test.ts:126`).
- **The loop-guard stop.** A failed-turn line with Retry
  (`src/lib/failed-turn.ts:5-50`). The loop guard has no settings UI. It is
  set in `config.json` or with `PUT /api/config`.
- **The tool budget line** in the bot settings (`ToolBudgetLine.tsx:22-33`,
  `AccessSection.tsx:191`): "Its last turn listed {listed} of the {limit}
  tools its AI takes at once." and "Found through tool search instead:
  {names}". It loads again when the bot stops being busy. It shows nothing
  when the limit is null.
- **The MCP server test** adds, for a big server: "Some AIs take at most
  {limit} tools at once, so there its tools are found through tool search."
  (`McpServersPanel.tsx:90-97`).
- **The tool time limit** (`McpCallTimeoutSettings.tsx`): "Tool time limit",
  "How long one app tool may run before it is stopped.", a number field of
  1-60 minutes. The help says "Applies to every tool a bot uses from your MCP
  servers." This is not correct: only the chat driver reads the value
  (3.4).

## 6. The tests

| Test | What it shows |
|---|---|
| `openai-chat-tools.test.ts:1363`, `:1427` | A turn of 40 steps, and a turn of 100 requests and 99 calls, end with `ok: true`. There is no step limit |
| `openai-chat-tools.test.ts:1374` | One call in each reply: 201 requests, 200 effects, one `runtime.error` with the exact text, `stopReason: "error"` |
| `openai-chat-tools.test.ts:1392` | The handoff keeps the active task and the steered text in order, without older messages |
| `openai-chat-tools.test.ts:1438` | 25 calls in each reply: the 9th batch does not run (200 effects) |
| `openai-chat-tools.test.ts:288`, `:299` | 3 nudges, then a stop. A second announcement with no progress stops the turn |
| `openai-chat-tools.test.ts:1587-1645` | At most 128 tools. Overflow goes to the directory. A learned limit of 110 stays for the next turn |
| `openai-chat-tools.test.ts:1540` | A slow MCP server does not delay the first request |
| `turn-continuation.test.ts:106-122` | Which failure texts continue: "Stopped after 64 steps…", "model-call limit reached…", "Stopped after 200 tool calls…". A 429 or quota error does not |
| `turn-continuation.test.ts:99` | Its name says "returns null when the handoff cannot be written", but it checks `not.toBeNull()`. The `null` path has no test |
| `chat-repeat-guard.test.ts:7-64` | Refuse after 3, stop at the 2nd refusal. Note at 3 and stop at 10 for the same answer. Images do not count |
| `loop-guard.test.ts:122-834` | The chip at 5, 10 and 20. A note at 5 and no stop by default. A stop only with `stopAt`. No action while the turn waits. The output never goes into a note or a log |
| `tool-count-limit.test.ts`, `turn-mcp.test.ts` | Parse the limit from each error form. Split the shares. No limit, no change |
| `acp/opencode-cloud.test.ts:108-139` | A refused turn runs again one time with trimmed lists. A second refusal fails with the plain text |
| `chat-mcp-tools.test.ts:1367` | The setting of the call timeout replaces the default |
| `codex.test.ts:2070`, `:2176` | The arguments have `tool_timeout_sec=960` and `=560` |
| `room-turn-timeout.test.ts:375-421` | A running tool keeps a room turn alive. A tool that never ends stops at 60 minutes |
| `loop-guard.test.ts:155-166` (at `68e42e6e61`, changed in v0.1.198) | Ten MCP permission requests with the summary `Run mcp_…` give no chip. The tool starts give the chip at 5 and 10 only when their input repeats |
| `engine-gate.test.ts:14-146` (at `68e42e6e61`, changed in v0.1.198; from the test names only) | A start waits while the copy switches. The switch waits for the starts in flight, at most the drain time. Two switches of one engine take turns. A turn stopped at the gate stops when it starts |

Gaps, as far as this research read:

- The names of the tests in `pi-mcp-extension.test.ts` show no test of the
  960 s deadline. Only the names and lines 308-334 were read.
- `loop-guard.test.ts` has no test of the unattended stop at 20. The tests
  of `unattended-turns.ts` were not read.

## 7. Ours compared

Our state at this commit (ours):

- `bot-protocol/src/event.rs` has `turn.started` and `turn.completed` with
  `Outcome::{Completed, Failed, Interrupted}`. Decision D20 adds
  `runtime.error` with the codes `setup`, `engine_failed` and `internal`.
- `bot-engine/src/lib.rs` is empty. Step 5 is a chat driver with streaming
  and **no tools**. No step gives the chat driver a tool loop yet: proposal
  P33 (`plan/chat-driver-tool-calls.md`) has the options. Step 9 is the ACP
  driver. Step 12 has P48 ("a limit on the number of tools is a capability
  of the driver").

| Topic | Reference | Ours | Where it goes |
|---|---|---|---|
| Step limit | None (`openai-chat.ts:623`) | None | The tool loop of the chat driver (P33), `bot-engine::chat` |
| Tool calls in a turn | 200, before the batch runs (`openai-chat.ts:143`, `:796`); (changed in v0.1.192) a config field, default 200, 10 to 1000 (`server/config-switches.ts:12-14` at `b73c43d5e`) | None | Same |
| Calls and argument size in one reply | 32 and 256,000 characters (`openai-chat-protocol.ts:14-15`) | None. Step 5.1 has the stream chunk types | `bot-engine::chat::wire` when tools come |
| A stop at a limit | `stopReason: "error"` and English text, read again by a regular expression (`turn-continuation.ts:83`) | `Outcome::Failed` and an error code | `bot-protocol::event` |
| Handoff and continuation | A Markdown file, then the runtime continues delegated work (`runtime/tree.ts:38-63`) | None | `bot-core` runtime, step 13 |
| Tool deadline | Chat: setting. Codex, Pi: 960 s. Claude, ACP: none | None | Step 9 (ACP) and the tool loop |
| Stream idle timeout | `openai-chat.ts:262-271` | P14 (three timeouts) | Step 5 |
| Loop guard | Host guard on the bus, plus a chat guard for local models | None | `bot-core`, after step 9 (steer) |
| Tool list | 128 for chat, learned for ACP | None (P48) | Step 12 |
| Waits of a local model (changed in v0.1.194) | One request at a time to a server with no time limit, one recovery from a cut reply between tool rounds, 2 retries of a full cache (`openai-chat.ts:219`, `:771`, `:656` at `26a102f16`) | None | The chat driver (P13 and P1420, P1421 of `plan/chat-streaming.md`) |
| ACP | No step or call limit. 15-minute permission wait. One retry after a tool-count refusal | Step 9 | `bot-engine::acp` |

## 8. Where we can be better

1. **A typed reason for a spent limit.** The reference sends
   `stopReason: "error"` and decides if a turn can continue with a regular
   expression on English text (`turn-continuation.ts:83`). The text also
   must not change, and a test must check old texts ("Stopped after 64
   steps", "model-call limit reached"). Reason: `AGENTS.md` asks for typed
   refusals. A variant such as `LimitReached { limit, used }` in the outcome
   or the error code lets the runtime decide with no text.
2. **One `TurnLimits` struct with its defaults** (as
   `chat-driver-tool-calls.md` 8.8 and P33 propose): calls in a turn, calls
   in one reply, argument size, tool deadline, nudges, corrective rounds.
   Reason: D10 says no setting is a constant. The reference has 200, 32 and
   3 as constants, and its document still names a limit that is gone.
   (changed in v0.1.192) The reference made 200 a config field. 32 and 3
   stay constants.
3. **One loop guard, chosen by a capability.** In the reference, the host
   guard never acts on the chat driver because a field is missing
   (`summary`), and the chat guard runs only behind `options.localModel`.
   Reason: `AGENTS.md` gates engine behaviour by capability flags. A driver
   that runs its own loop (chat) can refuse a call before it runs. A driver
   that runs a program (ACP) can only steer or stop. One guard with these
   two modes covers each driver.
4. **Count only the calls that ran.** The handoff says "Tool calls used: 201"
   when 200 ran (`openai-chat.ts:794`, `:915`). Reason: a wrong number in a
   file that the next turn reads.
5. **Redact the handoff.** The writer stores raw tool arguments and the task
   (`turn-continuation.ts:42-69`). Reason: `AGENTS.md` says "Redact tokens
   and keys before text reaches disk". Step 6.4 gives us `redact`.
6. **A failed handoff write is an error, not silence.** Today the turn loses
   its continuation and no log says why (`turn-continuation.ts:77-79`).
   Reason: a typed result, and the event log keeps the cause.
7. **A deadline for each tool call on each driver.** A capability states it:
   "the driver enforces it" (chat), "the engine takes a setting" (Codex,
   Pi), "none" (Claude, ACP). Reason: the help text of the reference says
   the setting applies to every tool, and four drivers ignore it
   (`McpCallTimeoutSettings.tsx`, `config.ts:51-53`).
8. **A time limit for the whole turn**, as a setting with no default value
   or a large one. Reason: 200 calls of up to 60 minutes each have no upper
   bound in time, and a person can steer for ever (`openai-chat.ts:783-786`).
9. **A notice when the 32-call limit of a reply is reached**, or a split of
   the batch, not a failed turn. Reason: a model that sends 33 parallel calls
   loses the whole turn, and nothing ran (`openai-chat-protocol.ts:117`).
   This is a choice for the author, because a split changes the order of
   effects.

10. (changed in v0.1.198) **The key of a repeated call comes from the
    tool start only, or from a request that a capability says carries the
    arguments.** The reference now drops the permission requests of one
    ACP engine by a pattern on the display text
    (`server/host/loop-guard.ts:121-125` at `68e42e6e61`). An engine that
    titles its card in another way gives the false chip again. Reason:
    `AGENTS.md` gates engine behaviour by capability flags. P131 of
    [`../../plan/turn-limits.md`](../../plan/turn-limits.md) can carry the
    flag. This is a judgment call: no release problem of section 5 names
    a false repeat chip.

**Problems of `changelog.md` section 5 in this feature:**

- **(1) A turn or a wait that does not end.** Yes, in part. The limits of 3.3
  end the chat loop. But the loop has no time limit for a turn. It also has
  no end when the person steers again and again. Questions have no timer in Claude
  and Codex (`claude.ts:511`, `codex.ts:838`. (changed in v0.1.195) For
  Claude now `claude-asks.ts:62` at `26a102f16`), and a room turn holds its
  clock while a question is open (`room-turn-timeout.ts:118`). The loop
  guard never stops a watched turn by default. Its stop is one attempt. The
  stale "step limit" text (`index.ts:1894`,
  `docs/verification/openai-tools.md:68`) is the same theme: a limit that
  changed, and its text did not.
- **(2) The size of the tool list.** Yes. The fix of v0.1.101 is
  `9413b5147`: the directory tools for big catalogs. The "65-74%" of
  v0.1.111 is not the count limit. It is the opt-in bridge `e4dd55c19`, and
  it measures the bytes of the product's catalog (`docs/agents-tool-bridge.md:15`).
  The count limit with a learned value came later (v0.1.126, v0.1.139,
  v0.1.145). `docs/custom-mcp-servers.md:403-404` says whole servers are
  listed "in the order they are set up". The code lists the smallest first
  (`chat-mcp-tools.ts:558` at `238f2c67e`).
- **(3) One slow or stuck part blocks the others.** Yes. The release v0.1.136
  says: "A message you send isn't held up behind a long tool call." Its fix
  is the person-first stop. A tool call runs for 60 s, and a message from
  the person is not read. Then the server stops the turn and runs the
  message next
  ([`queue-and-steer.md`](queue-and-steer.md) 3.4). The commit text says
  why: "No engine reads a steered message during a tool call". The chat
  driver is an example: it adds steered text only between rounds
  (`openai-chat.ts:207`, `:626`). One timed-out MCP server stops alone, and
  the other tools still work (`chat-mcp-tools.ts:916-921` at `238f2c67e`).
- **(4) Sign-in to an engine, and engine CLIs that change** (changed in
  v0.1.198). The repeat chip read the display text of one ACP engine's
  permission card as the key of the call, so different calls looked the
  same. The fix is a pattern on that text
  (`server/host/loop-guard.ts:121-125` at `68e42e6e61`).
- **(1) again** (changed in v0.1.198). The engine gate adds one more wait
  with no time limit of its own before a turn starts. In practice it is
  short: the updater shuts the gate only for the file moves of a switch
  (`server/engine-updates.ts:248-256`, `:291-293` at `68e42e6e61`).

## 9. Not verified

- What Codex does when `tool_timeout_sec` fires, and the default of 60 s for
  other servers (a comment only, `agents-tool-limit.ts:2-3`).
- The MCP deadline and the shell default of the Claude program. The "2
  minutes" is only in the prompt text (`system-prompt.ts:297-298`).
- Whether the Claude program ends a turn with `error_max_turns`. The
  reference passes no `--max-turns`. The sentinel matches only `max_turns`
  (`sentinel/detectors/turn-stop.ts:14`).
- Whether ACP questions have a timer (`acp/core.ts:673`).
- Muse Code: its tool events and whether it has a tool deadline.
  `muse-code.ts` has no step or call limit (a search only).
- Whether the "Responses" route sends tool events of its own. It runs inside
  the loop of `openai-chat.ts`, so the 200 limit applies to it.
- Whether `tools.close()` can hang and keep `turn.completed` from being sent
  (`openai-chat.ts:895`).
- Update (v0.1.190): answered. `peerLimitResend.endedUnbound` does nothing
  for a person's own chat after a cap stop (the call is now
  `server/index.ts:5036`). It keeps an end only when `track` follows the
  thread (`server/host/peer-limit-resend.ts:154-156`). `track` follows only
  a relayed ask or a hand-off, never the person's own turn (`:103-111`).
- The internals of the directory (`mcp-directory.ts`) and its thresholds of
  40 tools or about 100,000 characters (`docs/custom-mcp-servers.md:384-386`).
- The full code of `RoomTurnTimeoutSettings.tsx` and
  `ConversationTurnLimit.tsx` (text keys only).
- The tests of `unattended-turns.ts`.

**Not verified in the update to `26a102f16` (v0.1.195):**

- The range from `b73c43d5e` to `eb9059671`. It waits for the catch-up
  batch.
- The tool search of Codex and the tool menu of Pi: only the entry points
  (`codex.ts:447`, `pi-mcp-extension.ts:772`) were read.
- How long a local model request can wait in the server queue in a real
  run. Nobody measured it.

**Not verified in the update to `68e42e6e61` (v0.1.198):**

- The range `26a102f16..2bd09a761d`. Batch 21 gave it no commit for this
  file. Update (batch 23): read. See the section "Changes up to
  `68e42e6e61` (v0.1.198), batch 23".
- How long the engine gate stays shut in a real switch. Only the code was
  read.
- What a routine run, a hand-off result or a card continuation does when
  `beginTurn` refuses it during a restart hold (`server/index.ts:7435` at
  `68e42e6e61`).
- Which engines other than the one named in the comment send a permission
  request with the tool `other` and the summary `Run mcp_<name>`.

**Not verified in batch 23:**

- What the Antigravity CLI does with a list under 55,000 bytes on a
  version after 1.5.18. Only the comment of the reference gives the drop
  points (`server/tool-list-budget.ts:4-5` at `68e42e6e61`).
- The limits of the xAI CLI engine that `9364a21d41` brings back. Only its
  capability row was read (`server/runtime/capabilities.ts:25`).

**Not verified in batch 26 (`3597bf62b6`):**

- How the turn cap acts on a real Cloud. Only the code, the tests and the
  doc of the reference were read. The tests were not run.
- What the app shows for a wait with the code `server.planTurns.wait`
  when the Cloud's own limit holds the turn (item 5 of "Changes up to
  `3597bf62b6`"). The app code in `src/` was not read. The doc of the
  reference says that this code has "the bot limit popup"
  (`docs/cloud-pro.md:2634`).
- How often the gate runs `waitsOnOthers` on a busy home, and how long
  each store query takes. Nobody measured it.
- The other commits of the range that touch limits: `01b5742ee3` (the
  memory and calls of a routine script are capped), `7d819b013f`
  (waiting turns of a routine script) and `116c494a4b` (a hand-off
  within the thread limit of a room). Other readers own them.
