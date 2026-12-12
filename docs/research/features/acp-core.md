# Engines that keep a session: the ACP core, its adapters and the fake ACP CLI

Read on 2026-11-24 for step 9 of [`../../plan/README.md`](../../plan/README.md)
(crate `bot-engine`, module `acp`: a generic core, a fake ACP CLI for tests,
then one adapter). The reference project was at commit `ed8cb7278`. The
section "Changes up to `fa1a92378` (after v0.1.187)" reads the commits
from `238f2c67e` (v0.1.187) to `fa1a92378`, with lines at `fa1a92378`. The
section "Changes up to `54a74441f` (v0.1.190)" reads the commits from
`fa1a92378` to `54a74441f`, with lines at `54a74441f`. The section
"Changes up to `eb9059671` (v0.1.193)" reads the commits from
`b73c43d5e` to `eb9059671`, with lines at `eb9059671`. The commits from
`54a74441f` to `b73c43d5e` are not read for this file. Updated on 2026-12-05 to
commit `26a102f16`, the tag v0.1.195. The section "Changes up to
`26a102f16` (v0.1.195)" reads the range `eb9059671..26a102f16`, with lines
at `26a102f16`. Updated on 2026-12-06 to commit `2bd09a761d`, the tag
v0.1.197. The section "Changes up to `2bd09a761d` (v0.1.197)" reads the
range `26a102f16..2bd09a761d`, with lines at `2bd09a761d`. Updated on
2026-12-07 to commit `741b0e8684` (after v0.1.198): the section "Changes
up to `741b0e8684` (after v0.1.198)" reads the ACP part of
`68e42e6e61..741b0e8684`, with lines at `741b0e8684`. Updated on
2026-12-08 to commit `551b3a887f` (v0.1.199 and after): the section
"Changes up to `551b3a887f` (v0.1.199 and after)" reads the range
`741b0e8684..551b3a887f`. Updated on 2026-12-11 to commit `3597bf62b6`,
the tag v0.1.201: the section "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)" reads the ACP part of `551b3a887f..3597bf62b6`, with lines at
`3597bf62b6`. All paths
are in the reference project unless a line says "ours". Nobody opened its
`enterprise/` directory. Process start and stop (the kill of a process tree,
SIGTERM) is in the feature engine-process-lifecycle. This file records only
how the ACP core calls it.

Other research files already cover parts of this feature. This file does not
repeat them:

| File | What it covers | What this file adds |
|---|---|---|
| [`driver-contract.md`](driver-contract.md) (at `d6660e2`) | The flow of `sendTurn` in the ACP core, the busy check, the stop, the settle, the stop reasons, the waits, the permission broker | The rest of the core: the env, the shared process, the session load and the rebuild, the model and variant checks, the quiet watch, the startup recovery, the error mapping. The line map from `d6660e2` to `ed8cb7278` (section 3.1). The adapters, the fake CLI, the tests and the UI |
| [`queue-and-steer.md`](queue-and-steer.md) | The three ACP steer strategies and their outcomes | How the steer of each adapter is enabled, and the serial order of steers (section 3.11) |
| [`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md) | The redaction of the stderr tail and of a tool title, the config files that three adapters write | For a local model server, six adapters write a plain API key into the config files of the person, and five set no file mode. Only one engine cleans tool payloads in the native log (section 8) |
| [`event-bus-fold.md`](event-bus-fold.md), [`chat-turns.md`](chat-turns.md) | The bus, the fold, the turn in the host | The ACP update kinds and the events that each one gives (section 3.8) |

## 1. In short

The reference project runs about 18 kinds of AI engine through one shared
driver core for ACP. Each engine is a command-line program (a CLI) that the
server starts as a child process. The server and the engine talk JSON-RPC
over the standard input and output of that process. The engine keeps the
conversation (the "session") itself, so the server can load it again in the
next turn. Each engine has a thin **adapter**. The adapter gives the command
line, the sign-in, the model list and the approval mode of the engine, and
works around its bugs. A **fake ACP CLI** acts as an engine in the tests.

Terms used in this file:

- **ACP**: Agent Client Protocol. JSON-RPC 2.0 with one JSON object on each
  line of stdin and stdout. The client (the server of the reference project)
  sends `initialize`, `session/new` or `session/load`, then `session/prompt`.
  The engine streams `session/update` notifications. The result of
  `session/prompt` ends the turn. `session/cancel` is a notification that
  asks the engine to stop.
- **The core**: `server/drivers/acp/core.ts` (1573 lines). The function
  `createAcpDriver(support)` makes a driver from one adapter.
- **Adapter, `AcpSupport`**: the object that one engine file gives to the
  core (`core.ts:95-276`). It has about 70 optional fields. `AcpDriverHooks`
  (`driver-hooks.ts:9-51`) is a smaller set of 13 hooks inside it. At
  `eb9059671` it has 17 hooks (`driver-hooks.ts:14-73`) (changed in
  v0.1.193).
- **Host**: one engine process and the threads that use it
  (`host.ts:126-388`). With `shareProcess`, one host serves up to 6 threads.
- **Session**: the conversation inside the engine. Its id is the **resume
  cursor**. The server stores the cursor and sends it back with
  `session/load` or `session/resume` in the next turn.
- **Spawn contract**: the command, the arguments and a hash of the
  environment. A pooled process is used again only when the contract is the
  same (`core.ts:932-935`).
- **Config option**: a setting that the engine reports in its session, for
  example `model` or an effort level. The client changes it with
  `session/set_config_option` and must read the new value from the reply.
- **Variant**: an effort level (thinking level) of one model.
- **Quiet watch**: a timer that looks at a silent turn every 15 s. It reads
  the CPU, the network connections and the log of the engine, shows a notice
  and stops a turn that shows no signs of life (`quiet-watch.ts`,
  `quiet-status.ts`).
- **Startup recovery**: the host can ask for it. Then a turn that failed
  before any work comes back as "not started", and a backup engine can take
  it (`startup-recovery.ts`).
- **Local inject**: a model on a local model server (for example Ollama) that
  an adapter writes into the config of the engine.
- **The person**: the human who owns the server and the engines.
- **The xAI CLI**: the engine of `grok.ts`. This file uses that name in the
  prose.

**The main findings.**

1. The core is a large generic protocol client, and the adapters are small
   but many. `AcpSupport` has about 70 fields. Each field exists because one
   engine needed it. Most adapters use none of the 13 hooks of
   `driver-hooks.ts`. They use the larger `AcpSupport` fields.
2. The custom ACP adapter is 55 lines (`custom.ts`). It has no sign-in, no
   engine bug and no extra hook. Its test drives the fake CLI. It is the
   smallest real adapter.
3. The environment of an engine is still a deny-list. The core copies all of
   `process.env` and deletes the keys of two fixed lists and of the control
   plane (`core.ts:339-354`, `server/credential-env.ts:5-55`). It does
   not change `HOME` or `XDG_*`. Off a Team Cloud, "every spawn keeps the
   server's HOME" (`server/engine-homes/engine-homes.ts:1-3`). So each engine
   reads the config, the sign-in and the instruction files of the person.
4. For a model on a local model server, six adapters write the key of that
   server as plain text into the config file of the person. Five of them set
   no file mode (`opencode-go.ts:416`, `droid.ts:88`, `grok.ts:250`,
   `kimi.ts:455`, `hermes.ts:84`). Qwen sets 0600. At `fa1a92378`, OpenCode,
   Droid and Hermes also write 0600 (`opencode-go.ts:458-460`,
   `droid.ts:49-51`, `hermes.ts:89-91`, commit `9d238a0a2`). Only Kimi and
   the xAI CLI still set no mode (`kimi.ts:456`, `:458`, `grok.ts:251`)
   (changed after v0.1.187). But when its
   `settings.json` does not parse, Qwen starts from `{}` and writes that
   back, so the settings of the person are lost (`qwen.ts:109-114`, `:146`).
5. Each wait on the engine has a limit, except the prompt. The prompt has an
   idle limit of 15 min, and that limit starts again with no end while a tool
   or a question is open (`host.ts:288`). A value of the env variable that is
   not valid turns the limit off (`quiet-status.ts:21-22`).
6. A shared process links the turns of different threads. A stop that the
   engine does not confirm in 5 s kills the process, and the turns of the
   other threads fail (`core.ts:438-447`).
7. The fake CLI is 1954 lines with about 60 modes and about 100 env knobs.
   It keeps its waiting prompt and its open permission in global slots, not
   one for each session (`fake-acp-cli.ts:573-589`; `:586-603` at
   `54a74441f`, with one more global flag, changed in v0.1.190).

## Changes up to `fa1a92378` (after v0.1.187)

This file was read before at `ed8cb7278`. The commits from `ed8cb7278` to
`238f2c67e` (v0.1.187) are not read yet for this file. This section reads
the net diff of two commits from `238f2c67e` to `fa1a92378` (2026-11-30).
v0.1.188 has no tag and no release, so each commit is "after v0.1.187"
(`git merge-base --is-ancestor <commit> 238f2c67e` is false). Lines are at
`fa1a92378`. `server/drivers/acp/core.ts` has no net change in this range.

**A reply that ends on tool-call markup.** Some models write a tool call as
text in the reply and run no tool. Before `7d44583f8`, such a turn ended
with `ok: true`, and nothing was done. Now `endTurn` fails it:

1. `endsOnToolCallMarkup(text)` (`turn-state.ts:144-148`) removes the white
   space at the end of the text. It is true when the text ends with
   `</parameter>`, `</invoke>` or `<tool_call>` (`:139`), or with an open
   `<parameter` or `<parameter name=...` that has no `>` (`:147`).
2. It is false when the text has an odd number of ```` ``` ```` marks: a
   fenced example that the model did not close is a sample, not a call
   (`:146`).
3. `endTurn` makes the check only when all these are true (`:158-159`):
   the engine answered `end_turn` with no other stop reason, the person did
   not stop the turn, the text is not an error body of a provider, no tool
   runs now (`runningTools` is empty), and no tool ended in this turn
   (`endedToolIds` is empty).
4. The check reads the text that is not sent yet (`current.state.text`).
   The core sends that text, and empties it, at a tool call, a permission
   request, an image, a plan step and a steer (`core.ts:570`, `:721`,
   `:752`, `:781`, `:1300`). So the check reads only the words after the
   last of these.
5. The text is still sent to the chat (`turn-state.ts:160`). Then the turn
   ends with `ok: false`, `stopReason: "tool_call_fragment"` and the error
   of the notice `chat.notice.acpToolCallFragment` (`:166`). The core sends
   that error as `runtime.error`, then `turn.completed` (`core.ts:505-507`).
6. The order of the outcomes of `endTurn` is now: the person's stop
   (`turn-state.ts:161`), an error body (`:162-165`), `tool_call_fragment`
   (`:166`), `empty_turn` (`:167`), `ended_after_tools` (`:168`).

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A turn whose reply ends on tool-call markup, with no tool run in the turn, fails with `stopReason: "tool_call_fragment"`. The reply text still shows | `7d44583f8` | after v0.1.187 | `server/drivers/acp/turn-state.ts:139-148`, `:158-159`, `:166`; tests `server/drivers/acp/turn-state.test.ts:118-133`, `:146-161` | 3.8, 6 |
| A new notice: "{provider}'s reply ended on a tool call it never ran, so the turn was not completed." Only `en.json` and `pt-br.json` have the key. The other locales (for example `de.json`, `fr.json`, `ja.json`) do not. At `54a74441f`, `th.json` and `zh-tw.json` have the key too, at `en.json:10441` and `pt-br.json:10362` (changed in v0.1.190) | `7d44583f8` | after v0.1.187 | `server/chat-notices.ts:94`; `src/locales/en.json:10317`; `src/locales/pt-br.json:10240` | 3.8, 5 |
| The tags are compared with their case, and an open `<parameter` counts only while it has no `>`. So "It returns a Promise<Parameter>" and "Wrap it in a <Parameter> element" stay replies. In `7d44583f8` the three tags were compared without case on the last 64 characters, and the pattern for `<parameter` was without case and also matched a closed `<parameter ...>` | `712b7a455` | after v0.1.187 | `turn-state.ts:141-147`; test `turn-state.test.ts:140-144` | 3.8, 6 |
| The test helper `turnWith` sets `runningTools` and `endedToolIds`. New tests: one block of four tails that fail, and five blocks of replies that stay a success (plain JSON, three type names or closed tags, an announcement, a running or an ended tool, an open fence) | `7d44583f8`, `712b7a455` | after v0.1.187 | `turn-state.test.ts:10`, `:15-16`, `:118-162` | 6 |

**Commits that other groups own.** Five more commits of the range change
statements of this file about the adapters. Other groups of this update
own them and read them completely. This file read only their net diff of
the adapter files, for the statements below. The changes in place have the
mark "(changed after v0.1.187)".

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| OpenCode, Droid and Hermes write their config file that holds the key of a local model server with mode 0600, and set the mode again on a file that exists. Kimi and the xAI CLI still set no mode | `9d238a0a2` | after v0.1.187 | `server/drivers/acp/opencode-go.ts:458-460`, `droid.ts:47-52`, `hermes.ts:88-93`; no mode: `kimi.ts:456`, `:458`, `grok.ts:251` | 1 (point 4), 4.4, 8 (point 2), the problems table |
| Mistral Vibe sends `session/set_mode` with the exact id `ask` on each session. When the session does not offer `ask`, the turn fails before the prompt, except at the level `full`. A rejection other than "method not found" (`-32601`) fails the turn | `bae9eba4f`, `fc42144d7`, `bd97a0fbd` | after v0.1.187 | `server/drivers/acp/mistral-vibe.ts:206-221` | 3.15, 8 (point 8), 9 |
| Kimi sends `session/set_mode` on each session, to the advertised mode for the level, or `default`. A rejection other than `-32601` fails the turn | `fdfc74268`, `6a5acb610` | after v0.1.187 | `server/drivers/acp/kimi.ts:589-599` | 3.15, 8 (point 8) |
| Qwen at the level Ask sends `--approval-mode default`. Before, it sent no flag | `889dfa9ae` | after v0.1.187 | `server/drivers/acp/qwen.ts:203-207` | 3.15 |

The OpenCode commits `b86489f07` and `e4a8ebbca` change how a partial model
catalog merges (`opencode-go.ts:238-280`). They do not change the key of
its caches (`opencode-go.ts:56-63`), so section 8 point 14 stays.

**Limits of the check, from the code.** No test covers these.

- The check is off for the whole turn when one tool ended in it
  (`turn-state.ts:158`). A turn that runs one tool, then writes its next
  call as text, still ends with `ok: true`.
- `</tool_call>` is not in the list (`:139`). A reply that ends on a whole
  `<tool_call>{...}</tool_call>` block does not match (a copy of the
  code of `:139-148` in Node gave `false`).
- The check reads the raw text. The text that the chat gets has leaked
  harness messages removed first (`core.ts:1005-1012`).

## Changes up to `54a74441f` (v0.1.190)

This section reads the commits from `fa1a92378` to `54a74441f`. The commit
`54a74441f` is the tag v0.1.190, of 2026-12-01. The dates of the items are
commit dates. Before, this file was read at `ed8cb7278`, and the section above read `238f2c67e..fa1a92378`. The
commits from `ed8cb7278` to `238f2c67e` (v0.1.187) are not read yet for
this file. They belong to the catch-up batch. Lines are at `54a74441f`.

v0.1.190 is the first release after v0.1.187. The reference has no tag
v0.1.188 or v0.1.189. So each commit of the section above, and each commit
of this section, is first in v0.1.190 (`git tag --contains`). The mark
"(changed in v0.1.190)" shows a statement that this section changed in
place.

The problem numbers are the rows of `changelog.md` section 5, counted from
1 in the order of its table: #1 a turn or a wait that does not end, #2 the
same work two times or lost, #3 process control on Windows, #4 sign-in and
engine CLIs that change, #5 a secret or an access right in the wrong place,
#6 a feature added, then removed or reversed, #7 busy and races, #8 state
lost at a restart, #9 the approval model changed, #10 tests that fail by
chance, #11 the size of the tool list, #12 memory and the number of
processes, #13 usage and cost numbers, #14 a file written over after a
failed read, #15 the person's own engine config, #16 one stuck part blocks
the others, #17 the updater.

1. **The permission card reads the earlier updates of the call.**
   Commits `6e082e4cb` and `a52947e7b` (written on 2026-11-25, committed on
   2026-11-28). This item records the net result of the two commits.
   - The vendor fact, from the code comment: in ACP,
     `session/request_permission` carries a `ToolCallUpdate`, and each
     field except `toolCallId` is optional. Mistral Vibe 3.1.2 sends only
     the id. Kimi Code 2.4.1 drops `kind` and `rawInput`
     (`server/drivers/acp/tool-call-details.ts:1-4`).
   - A new class `ToolCallDetails` keeps the fields `title`, `kind`,
     `rawInput`, `locations` and `content` of each call, by its
     `toolCallId` (`tool-call-details.ts:5`, `:11-32`). A `tool_call`
     starts the call again. In a `tool_call_update`, a field that is
     missing or `null` keeps its earlier value (`:14-23`). The record keeps
     at most 256 calls and drops the oldest (`:6`, `:22`). `merged` puts
     the fields of the request that are not `null` over the record
     (`:25-31`).
   - Each turn has its own record (`core.ts:1023`,
     `turn-state.ts:50-51`). The `tool_call` case records the update
     (`core.ts:753`), and the `tool_call_update` case too (`:771`). A new
     turn starts with an empty record.
   - Only the text of the card reads the merged record: the summary and
     its `Reason:` line (`core.ts:592`, `:603-604`). A question keeps its
     own text (`:592`).
   - Each input of a decision reads the request alone: the answer with no
     card (`:587`), the session key (`:593`), the tool name (`:600-601`),
     the shell flag (`:602`), the command grant and
     `requiresExplicitApproval` (`:677-680`). So a request with only an id
     shows the tool `tool`, with the earlier command as its summary (test
     `acp.test.ts:1698-1703`).
   - The tool name does not read the record, because the tool name drives
     the automatic verdict, the saved grants and the decision log (commit
     text of `a52947e7b`, and test `acp.test.ts:1725-1738`).
   - The fake CLI has a new knob `FAKE_ACP_PERMISSION_PRIOR_UPDATES`
     (`fake-acp-cli.ts:46-47`). It sends updates before the first
     permission request of the process only. A new global flag
     `permissionPriorSent` holds that state (`:587`, `:1900-1902`).
   - Tests: `acp.test.ts:1678-1762` and
     `tool-call-details.test.ts:4-27`. A turn after the first one does not
     know the calls of the turn before (`acp.test.ts:1754-1762`).
   - Sections it changes: 3.9 item 5, 3.16 item 10, 4.2, 6.2, 8 point 6.
   - Problems: it fixes a case of #4 (an engine that sends only the id gave
     a card with no command). The take-back in two hours is a case of #6.
     It supports the row of #9 in section 7 of `changelog.md`: the
     reference had to say by hand which fields feed a decision.
   - DeepSeek merges in another way. Its adapter puts its own record into
     the request before the core reads it, and sets `kind: "execute"` for a
     command (`deepseek.ts:388-399`). So for DeepSeek, the earlier fields do
     feed the decision. Its record is kept for each process and loses a
     call when the call ends (`deepseek.ts:380-387`).
   - An open risk, from the code (not run, and older than this range): a
     request with only an id has no `rawInput`. `acpAnswersAlone` then
     gets `undefined`, finds no command and gives `true`
     (`permission-command.ts:58-61`, `:69-74`). On the path that answers
     with no card (`core.ts:587`), the never-list does not see the command
     that only the earlier `tool_call` named. That path is
     `allowsAlone` (only Antigravity, for a file edit in the folder of the
     turn at the level Edits, `antigravity.ts:283-284`) or an old
     `fullAuto` instance with no approval level.
   - A second gap, from the code (not run): with no input,
     `acpSessionOperationKey` gives `null` (`permission-command.ts:130-134`).
     The card still offers "for this session" (`core.ts:684`). When the
     engine offers no `allow_always`, the core then keeps no grant
     (`:636-640`), and the person is not told.
2. **The app's own screenshots stay out of the reply.** Commits
   `7c2ed6857` and `02451863a` (2026-11-30). The second commit came 30
   minutes after the first and made it narrower.
   - Before, each image in the result of an MCP tool became
     `item.completed assistant_image` with `fromTool: true`, and the host
     put it on the reply of the turn.
   - One rule in `server/mcp-tool-images.ts` serves Claude, Codex and ACP.
     The own servers are `computer`, `browser` and `agents` (`:41`).
     `ownScreenMounts` keeps the servers of this set that the app mounted
     for this turn (`:44-46`). `isOwnScreenTool` is true for an own server
     other than `agents`, or for `agents` with the tool `shared_computer`
     (`:53-55`). `isOwnScreenToolName` reads a name of the form
     `mcp__<server>__<tool>` (`:58-61`).
   - In the ACP core, `AcpTurn` gets `ownScreen` (the own servers of this
     turn) and `ownScreenToolIds` (`turn-state.ts:46-49`, filled at
     `core.ts:1023` from the list of `:892`). The core marks a call by its
     title when it starts: `trackRunningTool` for a call with an id
     (`turn-state.ts:98`), and the `tool_call` case under the item id
     (`core.ts:767`). At the end, `acpToolEndEvents` gives no image when
     the id has the mark or the title of the end update matches
     (`tool-items.ts:26`). The mark then leaves the set.
   - The bot still gets the image in its tool result. Only the copy in the
     chat goes. A server named `computer` that the app did not mount, for
     example from the config of the engine, keeps its images (test
     `tool-items.test.ts:9-12`).
   - A limit, from the code: ACP does not define the form of a title. The
     rule works only for an engine that names an MCP call
     `mcp__<server>__<tool>`. The only ACP test is a unit test of
     `acpToolEndEvents` (`tool-items.test.ts:8-20`). No test runs the rule
     through the core or the fake CLI.
   - Sections it changes: 3.8 item 4 (the rows `tool_call` and
     `tool_call_update`), 4.2.
   - Problems: #5 (a picture of the person's desktop or browser went into
     the chat reply). The narrower rule after 30 minutes is a small case of
     #6.
3. **Antigravity starts a new process when its MCP set changes.** Commit
   `be32e53f6` (2026-11-29). Antigravity now sets
   `restartOnMcpChange: true` (`server/drivers/antigravity.ts:202-204`).
   - The vendor fact, from the comment: `session/resume` in a live process
     keeps the MCP servers that it opened first. So an old bearer of the
     app is still sent (HTTP 401) until the process is replaced. The
     comment gives no CLI version.
   - The effect in the core: a pooled session is used again only when its
     session key and the hash of its held system text are the same
     (`core.ts:953-954`). The session key holds the MCP servers with their
     bearer (`:945`). Else the core closes the session with the reason
     "contract" and starts a new process (`:958-971`).
   - The same flag changes how a session that leaves stops: with it, the
     core retires the child (`:422`), and without it, the core stops the
     process tree (`:423`).
   - Sections it changes: 3.4 item 3.
   - Problems: it fixes one case of #4 and #5. It can add to #12, from the
     code (not run): Antigravity has `coldStartCost: "expensive"`
     (`antigravity.ts:205-206`), and a computer gets a new bearer in each
     turn (P599 in `../../plan/engine-turn-lifecycle.md`). So a bot with a
     computer can start a new process in each turn.
4. **Mistral Vibe reports its thinking levels as variants.** Commit
   `872c5e3ab` (2026-11-30) sets `modelVariants: true`
   (`mistral-vibe.ts:188`). `acp-engine-details.md` owns the detail. For
   this file, the lines moved by 3: `configureSession` is
   `mistral-vibe.ts:209-224`, and the check of the offered modes is
   `:213-216`. Sections it changes: 3.15, 8 point 8, 9 (only lines).
   Problem: #4.
5. **The notice of the tool-call fragment is in more locales.** At
   `54a74441f`, `en.json`, `pt-br.json`, `th.json` (a new locale) and
   `zh-tw.json` have the key. `de.json`, `fr.json` and `ja.json` still do
   not. The lines moved: `en.json:10441`, `pt-br.json:10362`. Section it
   changes: the table of the section above.
6. **Commits that change only tests.**
   - `9500ff2e8` (2026-11-28): the helper `permissionCard` stops the
     recorder and disposes the earlier instance before it makes the next
     one (`acp.test.ts:1679-1686`). Before, each extra card left a fake
     ACP child alive until the test worker stopped. Problems: #10, and #12
     in the tests.
   - `702161edc` (2026-11-30): a test of the Antigravity driver replaces
     `Date.now` to control the admission wait. The core reads `Date.now()`
     around the admission (`core.ts:964-966`), so the test must replace the
     global clock. Problem: #10.
7. **The line map for the parts that the range changed.**
   - `turn-state.ts` has 179 lines, not 170. The section above gives lines
     at `fa1a92378`. At `54a74441f`: `:139` is `:148`, `:141-147` is
     `:150-156`, `:144-148` is `:153-157`, `:146` is `:155`, `:147` is
     `:156`, `:158-159` is `:167-168`, `:160` is `:169`, `:161` is `:170`,
     `:162-165` is `:171-174`, `:166` is `:175`, `:167` is `:176` and
     `:168` is `:177`. `endTurn` is `:164-179`, `AcpTurn` is `:21-57` and
     `AcpSession` is `:59-93`.
   - `turn-state.test.ts` got two lines after line 16. `:10` and `:15-16`
     stay. `:118-133` is `:120-135`, `:140-144` is `:142-146`, `:146-161`
     is `:148-163` and `:118-162` is `:120-164`.
   - `tool-items.ts` has 28 lines, not 26. `:13-26` is `:14-28`.
   - `core.ts` has 1538 lines at `fa1a92378` and at `54a74441f`. Each
     change of the range is in place (`:65`, `:68`, `:592`, `:603-604`,
     `:711`, `:753`, `:767`, `:771`, `:1023`). Most `core.ts` lines of this
     file come from `ed8cb7278` (1573 lines). Their drift comes from the
     catch-up commits. This section corrects only the lines of the
     permission handler (3.9) and of the tool rows (3.8), which the range
     changed.
   - `antigravity.ts` got three lines after line 201.
     `sanitizeToolPayload` is `:223` and `createAcpDriver(support)` is
     `:345` (cited `:163` and `:261` from `ed8cb7278`).
   - `fake-acp-cli.ts` has 2028 lines (cited 1954). The global slots are
     `:586-603` (cited `:573-589`).
   - `acp.test.ts` has 3919 lines. It got one line after line 311 and 87
     lines after line 1676 of `fa1a92378`. Each `acp.test.ts` line of
     sections 3 to 8 is now at `54a74441f`. Each one was compared line by
     line with its test at `ed8cb7278`.
   - `server/index.ts`: the watchdog limits are `:4925-4927`, `onStall` is
     `:4943-5010`, the comment on the hold of 6 s is `:4971`, the record of
     a steer is `:7194`, the queue of a refused steer is `:7213-7227` and
     `COMMAND_ALLOWLIST_DRIVERS` is `:1071-1073`.
   - `server/routes/instances.ts`: the 403 of a browser sign-in from a
     phone or a remote caller is `:395-398` (cited `:369-376`).
   - `docs/custom-engines.md`: commit `606f16e1c` added a section at the
     top. The `customAcp` example is `:77-88` (cited `:30-41`).
   - `src/locales/en.json`: the busy texts of the model picker are
     `:3492-3494` (cited `:3299-3301`). The browser sign-in texts are
     `:6454-6462` (cited `:6259-6267`).

## Changes up to `eb9059671` (v0.1.193)

This section reads the commits from `b73c43d5e` (the tag v0.1.192) to
`eb9059671` (the tag v0.1.193). Each commit below is first in v0.1.193
(`git tag --contains`). The dates are commit dates. Lines are at
`eb9059671`. The mark "(changed in v0.1.193)" shows a statement that this
section changed in place. The problem numbers are those of the section
"Changes up to `54a74441f`".

The 48 commits from `54a74441f` to `b73c43d5e` are not read for this file.
They belong to the catch-up batch. They change none of `core.ts`,
`driver-hooks.ts`, `turn-state.ts`, `kimi.ts`, `gemini.ts`,
`antigravity.ts`, `credential-env.ts` and `chat-notices.ts`
(`git log 54a74441f..b73c43d5e`).

1. **A retry of the core keeps the thread while it prepares.** Commit
   `52e796a492` (2026-12-03, a train of pull requests: "Keep ACP
   automatic retries cancellable during preparation").
   - Before, three retries removed the turn from the `active` map, then
     called `sendTurn` again: a contract retry after `LiveSwitchRefused`,
     the retry under the tool limit and the retry after a stale model
     list. During the awaits of the new `sendTurn` (the model read,
     background work, the sign-in check, admission), no owner was in the
     map. A Stop found nothing to stop. Only the stale-model retry had its
     own stop (the removed code at `54a74441f`, `core.ts:1333-1344`).
   - Now one helper, `retryTurn`, makes an `AcpRetryPreparation`
     (`core.ts:1053-1064`). The new file
     `server/drivers/acp/retry-preparation.ts` (52 lines) holds it:
     - it puts itself in `active` for the thread (`:20-24`);
     - `check()` throws "turn stopped" when another owner has the thread
       (`:26-28`);
     - `take(next)` gives the thread to the real turn (`:30-33`);
     - `stop` and `interrupt` end it as `cancelled`, and `fail` ends it as
       `rpc_error` or as a given stop reason (`:35-47`).
   - `sendTurn(turn, retry?)` calls `requireAvailable()` after each await
     (`core.ts:844-850`, `:877`, `:905`, `:918`, `:965`). The busy check
     accepts the retry's own owner (`:858`, `:966`). A retry that finds the
     engine signed out ends as `auth_required` with `setup` and `unsent`
     (`:879`). A retry whose command cannot be found ends as
     `setup_required` (`:906`).
   - The three retries call `retryTurn` (`core.ts:1266`, `:1340`,
     `:1342-1344`).
   - `interruptTurn(threadId, turnId)` interrupts only the turn with that
     id, or any turn when no id comes (`core.ts:1493`).
   - `stopAll` and `dispose` copy the list of turns before they stop them.
     `dispose` now stops the turns before it closes the sign-in helpers
     (`core.ts:1505-1506`, `:1519-1521`).
   - Sections it changes: 2 (the checks of the main session, point 14),
     3.7 (item 6), 3.11 (the stop, item 3), 3.12 (item 2), 8 (point 11).
   - Problems: it fixes one case of #1 (a Stop that does not stop) and one
     of #7.
2. **A turn that ends with nothing said can end as "signed out".** Commit
   `cd3cb098f4` (2026-12-02).
   - The new hook `signInLost?(env)` (`driver-hooks.ts:59`): "the failure
     its stored sign-in now shows (refused or gone), which ends the turn
     signed out instead of empty".
   - The core passes it to `endTurn` (`core.ts:500`). When the turn ended
     with no item and the hook gives a failure, the result is `ok: false`,
     `stopReason: "auth_required"` and the error with `setup: true`.
     Else it is `empty_turn` as before (`turn-state.ts:166`, `:180-182`).
   - `describeAccountError` may return nothing (`core.ts:248`).
   - Only Kimi sets the hook. See
     [`acp-engine-details.md`](acp-engine-details.md), the section
     "Changes up to `eb9059671`", item 1.
   - Sections it changes: 1 (the hook count), 3.8 (item 8).
   - Problem: it fixes one case of #4.
3. **An adapter can give the tokens of a prompt.** Commits `7dc7efbdba`
   and `18dc199a03` (2026-12-03).
   - The new hook `promptTokens?(env, sessionId)` (`driver-hooks.ts:49`).
     The core calls it before `session/prompt` (`core.ts:1286`). After the
     reply, it emits `thread.token-usage.updated` with the result, before
     the turn settles. When a `usage_update` came, the context number of
     the result is dropped (`core.ts:1320-1321`).
   - A turn that a Stop settled books nothing (`core.ts:1321`,
     `18dc199a03`).
   - Only Kimi sets the hook.
   - Section it changes: 3.8 (item 6).
   - Problem: it fixes one case of #13.
4. **One `clientInfo` for each ACP engine.** Commit `f17564b6d2`
   (2026-12-02). The hook `clientInfo` is removed. `initialize` sends the
   constant `ACP_CLIENT_INFO`, the app's own name and `version: "0.0.0"`
   (`driver-hooks.ts:12`, `core.ts:1084`). Before, Antigravity gave the
   name of another editor to an old runtime. Section it changes: 3.5
   (item 2). Problems: #6 and #4.
5. **Gemini asks for a sign-in method only when it has one.** Commits
   `4c8aa6709a` and `ab2fba1369` (2026-12-02).
   - Before, `pickAuthMethod` took the first offered method of the list
     `gemini-api-key`, `oauth-personal`, `vertex-ai`, with or without a
     key. The sign-in check parsed the token file of the CLI.
   - Now the method is `gemini-api-key` with `GEMINI_API_KEY`,
     `vertex-ai` with `GOOGLE_API_KEY`, `oauth-personal` only when
     `~/.gemini/oauth_creds.json` exists, else null
     (`gemini.ts:24-27`, `:65`). The file is only looked for, never opened
     (`gemini.ts:14-20`).
   - Section it changes: 3.14 (the Gemini rows).
   - Problems: it fixes one case of #5 and one of #4.
6. **Antigravity checks a minimum version.** Commit `ac1c8436d6`
   (2026-12-02). The adapter refuses a runtime whose `initialize` reports
   a version older than 1.5.1 (`server/drivers/antigravity-acp.ts:541`,
   `antigravity.ts:271-272`, `antigravity-runtime.ts:232-248`). The core
   still checks no minimum version. Sections it changes: 3.13 (item 3)
   and the row #4 of section 8.
7. **The other key strips compare names without case. The core does
   not.** Commit `52e796a492`.
   - `stripWorkspaceCredentialEnv` now compares names without case, and
     the new `stripProviderCredentialEnv` does the same
     (`server/credential-env.ts:58-68`).
   - The env of the ACP core does not call them. It still deletes each key
     of `PROVIDER_CREDENTIAL_ENV` and `WORKSPACE_CREDENTIAL_ENV` by its
     exact name (`core.ts:341-343`). Only `stripControlPlaneEnv`
     compares without case there (`core.ts:344`,
     `credential-env.ts:50-55`). So on Windows a key with other letter
     case, for example `Gemini_Api_Key`, can reach an ACP engine. Not
     tested in a run.
   - Section it changes: 3.3 (item 3).
   - Problems: #5 and #3. It is still open in the core.
8. **The line map for the parts that the range changed.** The section
   "Changes up to `54a74441f`" and the marks "at `54a74441f`" cite these
   lines. The facts do not change.

   | File | At `54a74441f` | At `eb9059671` |
   |---|---|---|
   | `core.ts` | `:587`, `:592`, `:603-604`, `:684`, `:665-668`, `:672-675`, `:753`, `:767`, `:771`, `:892`, `:953-954`, `:964-966`, `:1023`; 1538 lines | `:582`, `:587`, `:598-599`, `:679`, `:660-663`, `:667-670`, `:748`, `:762`, `:766`, `:889`, `:951-952`, `:962-964`, `:1021`; 1533 lines |
   | `turn-state.ts` | `:46-49`, `:50-51`, `:98`, `endTurn` `:164-179`; 179 lines | `:47-50`, `:51-52`, `:99`, `endTurn` `:165-186`; 186 lines |
   | `antigravity.ts` | `:202-204`, `:205-206`, `:223`, `:261`, `:283-284`, `:345` | `:197-199`, `:200-201`, `:218`, `:256`, `:280-281`, `:340` |
   | `kimi.ts` | `:597-598` | `:627-628` |
   | `chat-notices.ts` | `:94` (the notice of item 1 of "Changes up to `fa1a92378`") | `:96` |

   The rule for other `core.ts` lines at `54a74441f`: 67 to 373 move by
   +1, 381 to 847 by -5, 921 to 1050 by -2, 1074 to 1254 by +11, 1280 to
   1332 by +7 and 1351 to 1510 by -6. So `:711` of item 7 above is `:706`.
   The rule for `turn-state.ts`: lines 6 to 163 move by +1, 165 to 175 by
   +2 and 177 to 179 by +7. So `AcpTurn` is `:22-58`, `AcpSession` is
   `:60-94`. The lines `:148` to `:163` of item 7 above move by +1, `:165`
   to `:175` by +2, and `:177` is `:184`. Line 176 changed (the new
   branch of item 2).

## Changes up to `26a102f16` (v0.1.195)

This section reads the range `eb9059671..26a102f16` (batch 20). The range
holds the tags v0.1.194 and v0.1.195. Lines are at `26a102f16`. Four
readers read the commits of the range, and the lead checked the key claims
against the code. "The SDK coding engine" is the new engine in
`server/drivers/grok-build/`. "The xAI CLI" (this file's name for the
engine of `server/drivers/acp/grok.ts`) and the Cursor ACP engine are
removed.

1. **Two adapters are removed** (commit `08555d2757`, v0.1.194). The
   files `server/drivers/acp/grok.ts` (659 lines), `cursor.ts` (578),
   `cursor-release.ts`, `grok-sign-in.ts`, `grok-signals.ts` and
   `grok-follow-up.ts` are deleted, with about 3,260 lines of tests and
   fakes. At `26a102f16` `BUILT_IN_DRIVERS` (`server/drivers/builtIn.ts:33-64`)
   has 15 drivers from `./acp/*`. `createAcpDriver` is also called by
   `server/drivers/antigravity.ts` and by the SDK coding engine
   (`server/drivers/grok-build/driver.ts:124-193`). This is the release
   problem "A feature added, then removed or reversed" (changelog section
   5). Each citation of this file to the deleted files is now a citation at
   `eb9059671` only.
2. **The SDK coding engine is a new ACP driver** (commit `b9f47c2692`,
   v0.1.194). It is one `AcpSupport` record. The only change it needs in
   the core is one argument: `authMeta(env, instanceId?)`
   (`server/drivers/acp/core.ts:231`, call at `:1447`).
   - Its engine process is the server's own Node binary that runs a bridge
     (`driver.ts:142`). The bridge is an ACP agent on stdio, with the
     methods `initialize`, `authenticate`, `session/new`, `session/load`,
     `session/set_model`, `session/set_mode`, `session/prompt`,
     `session/close` and the note `session/cancel`
     (`server/drivers/grok-build/bridge.ts:80-125`). It never sends
     `session/request_permission`.
   - One bridge serves all threads (`shareProcess: true`, `driver.ts:135`),
     with `coldStartCost: "expensive"` (`:136`). Each ACP session is one
     SDK agent whose id is the session id, so a later process resumes it by
     id (`server/drivers/grok-build/agent-host.ts:1-2`, `:138-161`).
   - A prompt during a run is a steer: `run.steer(text)`. The reply has
     `_meta.grokBuild.steered`, and the driver reads it as "folded"
     (`agent-host.ts:188-210`; `driver.ts:137-141`).
   - The bridge maps the SDK updates to ACP updates, also `updateTodos` to
     an ACP `plan` and an image result to an image block
     (`server/drivers/grok-build/acp-updates.ts:8-20`, `:71-116`). Each
     model call gives `usage_update` (`:118-121`), and the prompt reply
     carries the tokens (`:163-171`).
   - The SDK error class becomes `auth`, `rate_limit`, `config`,
     `not_found`, `network`, `busy` or `other` (`agent-host.ts:36-54`).
     The driver maps them to typed outcomes (`driver.ts:154-160`).
   - The bridge and the agent host have no turn or idle limit of their
     own (`agent-host.ts:237-247`). The bridge stops when its parent is
     gone; it checks each second, because on Windows the parent id does
     not change (`bridge.ts:38-45`).
   - After `create`, the driver sets `localComputerMcp = false`, because
     the SDK raises no approval requests
     (`server/drivers/grok-build/driver.ts:203-204`, commit `665de36cc6`).
     The ACP default is `true` (`server/drivers/acp/capabilities.ts:17`).
3. **Hooks with no adapter and no test.** After `08555d2757` and
   `fa2ecbac98`, eleven hooks keep their code paths in the core but no
   adapter sets them, and no test covers them: `questionRequests`
   (`core.ts:98`, read at `:512`, `:556`), `toolScopeSessionParams` and
   `toolScopeCacheKey` (`:100-103`), `acceptsUnadvertisedImages` (`:132`),
   `oneShotModel` (`:160`), `skipAuthenticateWhenAuthenticated` (`:237`,
   read at `:1097`), and `replyFailure`, `initializeMeta`, `cancelMeta`,
   `promptCompletion`, `loadReplayQuietMs`
   (`server/drivers/acp/driver-hooks.ts:56-69`). Only `oneShotModel` is
   still named in a test (`background-text.test.ts`).
   - Because no adapter sets `toolScopeSessionParams`, each ACP engine now
     refuses a selection that narrows native tools (`core.ts:852-853`).
   - The generic ACP tests now run on a test-only adapter, `AcmeDriver`
     (`server/drivers/acp/acp.test.ts:52-62`, commit `fa2ecbac98`).
4. **The env of an engine.** The core removes the provider and workspace
   keys in each letter case (`core.ts:342`, `server/credential-env.ts:72-75`,
   commit `29c1044b86`). A name that the adapter keeps in `credentialEnv`
   stays only in its exact spelling. Then `transformEnv` runs (`:344`),
   and the env goes through `withEngineTelemetryChoice` (`core.ts:345`,
   `server/privacy.ts:34-45`): when usage data is off, each engine gets
   the vendor's opt-out names (Gemini, Qwen, Kimi). (changed in v0.1.195;
   line 937 of this file said "exact names".)
5. **Quiet hints of an adapter** (commits `48ded2b7d6`, `2e921f6962`).
   `AcpSupport` extends `QuietHints` (`core.ts:97`;
   `server/drivers/acp/quiet-status.ts:405-410`) with two optional fields:
   - `promptNote`: a fixed text block at the end of each `session/prompt`
     (`core.ts:1293`). It is stored data, not model output.
   - `quietConnection`: `"model"` (the default) or `"unknown"`. With
     `"unknown"`, the quiet notice says "a connection open, maybe its
     model, a timer or a background command"
     (`quiet-status.ts:433-436`, `:453-454`, `:467-475`;
     `server/chat-notices.ts:119-120`). The stuck message of the core uses
     the same words (`core.ts:1300`).
   - Antigravity sets both (`server/drivers/antigravity.ts:71-72`,
     `:227-228`). Its note tells the model to set no timers in a turn and
     to stop each background command before it replies. The server does
     not stop such a timer: a turn that keeps a connection open still ends
     at the 15-minute guard (`quiet-status.ts:19`).
6. **`resolveCommand` can return `rw` paths** (commit `8c372723c1`). They
   go to the bot box (`core.ts:528`, and the one-shot at `:1439`), and
   they are part of the process contract key (`:925`), so a change of them
   starts a new process. Antigravity uses it to bind its app-data folder
   read-write and its skills folder read-only
   (`server/drivers/antigravity-profile-paths.ts:10-14`).
7. **Pictures of an engine** (commit `1e6e057382`). `AcpSupport.toolMedia`
   (`core.ts:204`, used at `:704`) gives the pictures that a finished
   media tool made. `applyTurnEnv` gets `noEngineImages` (`core.ts:226`,
   passed at `:891`). A background text turn always sets it
   (`server/drivers/acp/background-text.ts:44`). The SDK coding engine has
   neither `applyTurnEnv` nor `toolMedia`, although its SDK has an image
   tool (`acp-updates.ts:111-114`).
8. **DeepSeek reads its tokens from the session log of `dsh`**
   (`server/drivers/acp/deepseek.ts:431`; `deepseek-usage.ts:1-5`, `:193`;
   commit `5ffaf742b3`). The fake ACP CLI has `FAKE_ACP_MODE=dsh-log`
   (`server/testing/fake-acp-cli.ts:101-106`).
9. **The size of `core.ts` is pinned.** A test pins each source file of
   more than 1,000 lines; a count can only go down
   (`scripts/testing/file-size-ratchet.test.ts:18-25`). `core.ts` is pinned
   at 1531 (`:25`) and has 1531 lines. Commit `2e921f6962` moved the two
   quiet hints to `quiet-status.ts` only for this pin.

Statements of this file that the range makes wrong (the line is the line
of this file):

| Line | Old text | At `26a102f16` |
|---|---|---|
| 79-80, 99, 103, 172, 729, 742-749, 811, 888, 944, 1379-1392, 1542, 1694, 1700-1702, 1795, 1826-1827 | Facts and citations of the xAI CLI (`grok.ts`, `grok-*.ts`) | Removed in `08555d2757`. The citations are at `eb9059671` only |
| 169, finding 4 | Six adapters write the key into config files, five set no file mode | Five adapters write it (OpenCode, Droid, Kimi, Hermes, Qwen). Of the two that set no mode, only Kimi is left (not checked again) |
| 691 | `core.ts` has 1573 lines | 1531 lines |
| 694; 702 | `quiet-watch.ts` 90; `quiet-status.ts` 444 | 94; 476 |
| 887-889 | 17 adapters, with Cursor and the xAI CLI | 15 adapters in `server/drivers/acp/` |
| 896 | `builtIn.ts:34-66`, 17 drivers from `./acp/*` | `builtIn.ts:33-64`, 15 from `./acp/*`, and the SDK coding engine from `./grok-build/` |
| 937 | The delete compares exact names | Each letter case (item 4) |
| 1179 | Question methods of an adapter (`cursor/ask_question`) | No adapter has one now (item 3) |
| 1379 | Device code: Cursor, the xAI CLI, Kimi | Only Kimi among the ACP adapters |
| 1711 | `shareProcess` only for OpenCode and Mistral Vibe | Also the SDK coding engine (item 2) |
| 332-333 | `coldStartCost: "expensive"` for Antigravity | Also the SDK coding engine |

Cited lines that move by `26a102f16`. The code of each row is the same at
the new line:

| Cite in this file | Line at `26a102f16` |
|---|---|
| `core.ts` lines at `eb9059671`, from line 344 | each line moves by -2 |
| `core.ts:352` (`transformEnv`) | `:344` |
| `core.ts:1449` (`authMeta` call) | `:1447` |
| `quiet-status.ts:21-22` (lines 110, 1718, 1791) | `:23-24` |
| `quiet-status.ts:17-23` (lines 806, 1226) | `:19-25` |
| `quiet-status.ts:28-37`; `:325-357` (lines 1228, 1229) | `:30-39`; `:327-359` |
| `describeQuiet`, `quiet-status.ts:393-427` (line 1583) | `:413-451` |
| `antigravity-acp.ts:541`; `antigravity.ts:271-272`; `antigravity-runtime.ts:232-248` (lines 496-497, 1359-1360) | `:540`; `:280-281`; `:284-300` |
| `antigravity.ts` lines at `eb9059671` (lines 273, 317, 333, 837, 976, 1770) | lines 7-52 move by +1, 53-67 by +2, 68-219 by +5, from 220 by +9 (for example `:205-206` to `:210-211`, `:261` to `:270`) |
| `server/env-path.ts` lines after line 63 at `eb9059671` | each moves by -4 (commit `cf593b08db`) |
| `pi-mcp-extension.ts:93`; `:100-101`; `:119`; `:629-642` | `:103`; `:110-111`; `:129`; `:640-653` |

## Changes up to `2bd09a761d` (v0.1.197)

This section reads the commits of the range `26a102f16..2bd09a761d`
(batch 21) that change this feature. The range holds the tags v0.1.196 and
v0.1.197. Each line number in this section is at `2bd09a761d`. Three
readers read the commits, and the lead checked the key claims against the
code. "The xAI CLI" is this file's name for the engine of
`server/drivers/acp/grok.ts`.

1. **The xAI CLI adapter returns** (commit `9364a21d41`, v0.1.196).
   Its files are the files that `08555d2757` deleted, with no change:
   `grok.ts` (667 lines, 14 of them new), `grok-follow-up.ts` (113),
   `grok-sign-in.ts` (63) and `grok-signals.ts`. A new file,
   `grok-media.ts` (100), reads its pictures. So each citation of this
   file to the xAI CLI at `eb9059671` is true again, with the line map of
   item 1 of the section of v0.1.197 of
   [`acp-engine-details.md`](acp-engine-details.md). The Cursor adapter
   stays removed. `BUILT_IN_DRIVERS` has 16 drivers from `./acp/*` again
   (`server/drivers/builtIn.ts`).
   - The hooks of item 3 of the section of v0.1.195 get an adapter again.
     The xAI CLI sets 9 of the 11: `questionRequests` (`grok.ts:508`),
     `acceptsUnadvertisedImages` (`:515`), `initializeMeta`, `cancelMeta`,
     `promptCompletion` (`:537-539`), `oneShotModel` (`:561`),
     `loadReplayQuietMs` (`:566`), `toolScopeSessionParams` (`:569`) and
     `toolScopeCacheKey` (`:576`). `skipAuthenticateWhenAuthenticated` and
     `replyFailure` still have no adapter (`git grep` of `server/`).
   - `toolMedia` gets its first user: `grok.ts:636`, with the reader
     `grokToolImages` (`server/drivers/acp/grok-media.ts:93-100`). At
     `26a102f16` no adapter set `toolMedia`, because a merge
     (`8cb875b29d`) had dropped `grok-media.ts`. Item 7 of the section of
     v0.1.195 was right about that.
2. **A new support field: `localComputerFullAccessOnly`** (commit
   `b1eed9b1cb`, v0.1.196). The field is in `AcpSupport`, with the doc "No
   approval requests: This computer only on a Full access turn"
   (`server/drivers/acp/core.ts:99`). The ACP capabilities give
   `localComputerMcp: "full-access"` when it is set, else `true`
   (`server/drivers/acp/capabilities.ts:17`). `sendTurn` refuses a turn
   that mounts this computer (`integrations.localComputer.scope ===
   "local-computer"`) when the level is not Full and either `fullAuto` or
   the field is set (`core.ts:861-863`). The error is "local computer
   control requires interactive provider approvals". No engine process
   starts. The SDK coding engine sets the field
   (`server/drivers/grok-build/driver.ts:170-171`). The patch
   `localComputerMcp = false` after `create` of item 2 of the section of
   v0.1.195 is gone. It is a field of the record, not a check of a name.
3. **The custom adapter can set its own version command** (commit
   `9f2894e7fb`, v0.1.196). `AcpConfig` has a new optional field
   `versionCommand`, with the doc "Custom ACP only: the complete version
   probe command, including arguments" (`core.ts:93`).
   - Only the custom adapter reads it. A blank string, a number or `null`
     is refused at load with "config.versionCommand must be a nonblank
     command string." (`server/drivers/acp/custom.ts:44-50`).
   - The status probe moved out of the core into `probeAcpVersion`
     (`server/drivers/acp/version-probe.ts:8-47`). The core calls it when
     the adapter has no own `snapshot` (`core.ts:1399-1400`). (At
     `741b0e8684`: `:9-52` and `core.ts:1399-1401`, with a reason code. See
     "Changes up to `741b0e8684`", item 4.)
   - Without `versionCommand`, the probe runs `cli --version`. With it, the
     probe runs the whole `versionCommand`, with no argument added
     (`version-probe.ts:16`). The limit stays 8 s. `execCli` uses
     `execFile`, not a shell, and kills the process tree after the limit
     (`server/procs.ts:519-560`).
   - The failure texts name "The executable in `config.versionCommand`"
     (`version-probe.ts:13`). They never show the CLI output (`:26`).
   - The reason: `config.cli` holds the whole command with its arguments,
     for example `mcode.cmd acp`. So the old probe ran `mcode.cmd acp
     --version`, and some agents do not answer that
     (`docs/custom-engines.md:94-97`, a document page of the reference).
   - Nothing checks that `versionCommand` names the program of `cli`. A
     good answer from one program can show the instance as available while
     `cli` names a program that is missing. The custom adapter has no
     sign-in check (`custom.ts:33`), so the instance also shows as signed
     in. Read from the code, not run.
   - The probe passes no argument, and the desktop probe cache keeps only a
     probe with exactly one argument (`server/cli-probe-cache.ts:147`). So
     the answer is never kept. The probe runs again at each status read.
4. **A changed model config file reads the model list again at start**
   (commit `cb418fb010`, v0.1.196). A new optional hook
   `modelConfigMtimeMs(environment)` (`core.ts:127`, with no doc comment)
   gives the time of the engine's model config file. The core passes it to
   the startup model cache with the child environment (`core.ts:363`). A
   saved list that is still fresh is read again when that file is newer
   than the saved `checkedAt` (`server/startup-model-catalog.ts:161-162`).
   Only OpenCode sets the hook. Item 5 of the section of v0.1.197 of
   [`acp-engine-details.md`](acp-engine-details.md) has the detail.
5. **The size of `core.ts`.** `core.ts` has 1514 lines, and the pin is
   1514 (`scripts/testing/file-size-ratchet.test.ts:25`). The version
   probe left the core.

Statements of this file that the range makes wrong (the line is the line
of this file):

| Line | Old text | At `2bd09a761d` |
|---|---|---|
| 90, 1788 | The custom adapter is 55 lines | 63 lines. It reads two optional config fields, `steer` and `versionCommand` (`custom.ts:44-51`) |
| 550 (item 1 of the section of v0.1.195) | The files of the xAI CLI are deleted | They are back (item 1). The Cursor files stay deleted |
| 588-591 (item 2 of the section of v0.1.195) | After `create`, the driver sets `localComputerMcp = false` | `localComputerFullAccessOnly: true` (item 2) |
| 662, 1006 | 15 adapters | 16 adapters in `server/drivers/acp/` |
| 1021, 1585 | `AcpConfig {cli, fullAuto, workspace?, steer?}` (`core.ts:89-92`) | `AcpConfig {cli, fullAuto, workspace?, versionCommand?, steer?}` (`core.ts:91-95`) |
| 1352 | `--version` probe, 8 s, `core.ts:1444` | `--version` probe, or `config.versionCommand` of a custom instance, 8 s (`version-probe.ts:16`) |
| 1467, 1470 | `snapshot()` runs `cli --version` (`core.ts:1440-1464`); the other-CLI reason (`core.ts:1459`) | `probeAcpVersion` (`version-probe.ts:8-47`); the other-CLI reason at `version-probe.ts:35-38`. `versionAtLeast` is at `version-probe.ts:70-77`, and the core still does not call it |
| The table of the section of v0.1.195, its rows "79-80" and others | Facts of the xAI CLI are at `eb9059671` only | They are true again (item 1) |

Cited lines of the section of v0.1.195 that move by `2bd09a761d`. A row
marked "changed" means that the code of the line changed too:

| Cite at `26a102f16` | Line at `2bd09a761d` |
|---|---|
| `server/drivers/builtIn.ts:33-64` | `:34-66`, with `GrokAgentDriver` again |
| `server/drivers/grok-build/driver.ts:124-193` | `:124-195` |
| `server/drivers/grok-build/driver.ts:203-204` | removed (item 2) |
| `server/drivers/acp/core.ts:231` (`authMeta`) | `:233`. The core lines from `:97` move by +1 to +2 up to the version probe, which left the core |
| `server/drivers/acp/capabilities.ts:17` | `:17`, changed: `"full-access"` or `true` |
| `server/testing/fake-acp-cli.ts:101-106` | `:112-117` |
| `scripts/testing/file-size-ratchet.test.ts:18-25` | changed: `core.ts` is pinned at 1514 (`:25`) |

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section applies the notes that batches 20 to 22 left for this file.
Each line number is at `68e42e6e61`, the tag v0.1.198. In the range
`2bd09a761d..68e42e6e61`, `core.ts` changes in two lines only: an import
(`:15`) and the call of item 1 (`:847`). No core line moves.

1. **A turn can move its engine's start-time model read to the front**
   (commit `8520873f20`, v0.1.198). The commit sizes start-time work to a
   small Cloud.
   - A small box has 2.5 GiB of memory or less
     (`server/box-memory.ts:21-22`).
   - On a small box, the start-time model reads of the engines wait in one
     queue when the engine has a saved list. Each read starts when the read
     before it ends, or after 15 s
     (`server/startup-model-catalog.ts:129-132`, `:157-178`).
   - With no saved list, the read starts at once, because the engine
     would offer no model until it runs (`:227-229`).
   - On a bigger box, each read starts after the first engine read
     (`:158`).
   - At a turn, the core asks whether the saved list offers the model of
     this turn (`core.ts:845-846`). When it does not, the core calls
     `startupRefreshNow` and waits for the read (`core.ts:847`). That call
     moves the read of this engine in front of the queue
     (`startup-model-catalog.ts:184-187`).
   - Reads that move to the front also run one at a time
     (`:155-156`, `:171-176`).
   - So a turn whose model is in the saved list does not wait. A turn
     whose model is not in it waits for the read of its own engine only.
2. **The step of a `plan` update shows the plan as a checklist** (commit
   `6d3cc08439`, first in v0.1.195). The row `plan` of section 3.4 does
   not have this fact.
   - The step title is one line of the plan. The step input is
     `planChecklist(update.entries)`, or the raw entries when no entry has
     text (`server/drivers/acp/session-reports.ts:121-129`, `:128`).
   - `planChecklist` writes one line for each entry: `- [x]` done,
     `- [~]` in progress, `- [ ]` to do
     (`server/drivers/plan-checklist.ts:6`, `:15-23`). The same function
     serves the plans of the other engine families (`:1-2`).
   - A line that reads the same as the last one is not shown again
     (`session-reports.ts:122`, `:126`).
   - The feature is off unless `features.acpPlanLines` is true
     (`server/config.ts:213`). `OMB_ACP_PLAN_LINES=1` or `0` overrides the
     config (`session-reports.ts:79-83`).
3. **The question method and the device sign-in of the xAI CLI are live
   again.** The adapter came back in v0.1.196 (item 1 of the section of
   v0.1.197). It sets `questionRequests` (`server/drivers/acp/grok.ts:508`)
   and `deviceSignIn` (`grok.ts:534`). Kimi also sets `deviceSignIn`
   (`kimi.ts:583`). So two marks of v0.1.194 in this file are wrong (see the
   table).
4. **The chat notices move by one line.** A new notice
   `chat.notice.imageRouteFallback` is at `server/chat-notices.ts:12`. The
   quiet notices of item 5 of the section of v0.1.195 are now
   `chat-notices.ts:120-121`.

Statements of this file that are wrong at `68e42e6e61` (the line is the
line of this file):

| Line | Old text | At `68e42e6e61` |
|---|---|---|
| 101, 105, 174, 1884, 1886, 1979 | The local model key write of the xAI CLI is at `grok.ts:250` or `:251`. Kimi writes at `kimi.ts:455`, `:456`, `:458` | The write with no mode is `grok.ts:252`. Kimi writes with no mode at `kimi.ts:479` and `:481`. So Kimi and the xAI CLI both still set no mode |
| 623 | The quiet notices are at `server/chat-notices.ts:119-120` | `:120-121` (item 4) |
| 767 | The config time check is at `server/startup-model-catalog.ts:161-162` | `:225` |
| 1315 | The row `plan` gives a made-up tool | Its input is a checklist (item 2) |
| 1361-1363 | "no adapter has a question method now" | The xAI CLI has one again (`grok.ts:508`, item 3) |
| 1563 | Device code: "only Kimi among the ACP adapters" | Kimi and the xAI CLI (`kimi.ts:583`, `grok.ts:534`). Cursor stays removed |

## Changes up to `741b0e8684` (after v0.1.198)

This section reads the commits of `68e42e6e61..741b0e8684` that change
`server/drivers/acp/`: `da5d00b65c` (#8630), `38138f8d0e` (#8638),
`33d60c78b6` (#8826) and the `server/drivers/acp/` part of `1257c5152e`
(#8664). Each line number is at `741b0e8684` (upstream main on
2026-12-07, after the tag v0.1.198). `core.ts` changes in three lines and
keeps 1514 lines, the size that the ratchet pins
(`scripts/testing/file-size-ratchet.test.ts:25`). No core line moves. The
detail of each engine is in [`acp-engine-details.md`](acp-engine-details.md),
section "Changes up to `741b0e8684` (after v0.1.198)".

1. **One new adapter: 17 adapters.** MiniMax Code
   (`server/drivers/acp/minimax-code.ts`, 130 lines, commit `38138f8d0e`).
   A grep of `createAcpDriver(` finds 17 adapter files in
   `server/drivers/acp/`, plus the Antigravity driver. No adapter file is
   deleted. The list of built-in drivers names it at
   `server/drivers/builtIn.ts:19` and `:48`.
2. **The model check before the prompt accepts the model of
   `session/set_model`** (commit `da5d00b65c`).
   - The check runs only when the adapter sets `modelVariants`
     (`core.ts:1280-1281`). A failed check throws "<engine> changed model
     before the prompt".
   - `confirms` (`session-model-controls.ts:65-73`): with a `selectModel`,
     it reads the config option, as before. With no `selectModel`, it reads
     the `model` config option, else the legacy `models.currentModelId`
     (`:69-71`; `config-options.ts:54-80`).
   - When an adapter sends `session/set_model` from `configureSession`, the
     core writes the `modelId` of the request into `currentModelId`
     (`core.ts:1231`). It does not read the reply. So on that path the
     check compares the request with itself. It confirms only that
     `session/set_model` returned no error.
   - When the adapter sends `session/set_config_option`, the core keeps the
     `configOptions` of the reply (`core.ts:1233`). On that path the check
     reads the answer of the engine.
   - At `741b0e8684`, Droid is the only adapter with `modelVariants` and no
     `selectModel` (a grep of `server/drivers/acp/`). The commit message
     says that the old check failed each turn of a CLI that answers
     `set_model` and lists no models.
3. **A turn refuses a saved tool selection when the engine supports none**
   (commit `38138f8d0e`).
   - `TOOL_SCOPE_SUPPORT` gets the new value `"none"` for
     `minimaxCodeAgent` (`shared/tool-scope-support.ts:8-9`).
     `assertToolScopeSupported` refuses an `allow` or a `deny` for `"none"`
     and for a kind that is not in the table (`:18-20`).
   - The core turn calls it after it parses the scope, before it sends
     anything to the engine (`core.ts:852`; import at `core.ts:77`).
   - The core calls it only when the table gives `"none"` for its
     `DRIVER_KIND`. This is a look-up by driver name, not a capability
     flag. A kind that is not in the table is refused when a team file is
     applied (`server/headless/team-apply.ts:217`), but not at the core
     turn. At `741b0e8684` each of the 17 ACP adapter kinds is in the
     table, so this gap has no user now.
   - The reason (`tool-scope-support.ts:8`, and the commit message): the
     CLI also loads the servers of its own `mcp.json` and of the workspace
     `.mcp.json`, and a scope cannot filter them.
4. **The version probe adds a reason code next to the English reason**
   (commit `1257c5152e`).
   - `AcpVersionProbe` has `reasonCode?: EngineCliReason`
     (`version-probe.ts:7`). Each failure sets one (`:27-32`, `:39`,
     `:46`): `cli-not-installed-recheck`, `cli-not-executable-recheck`,
     `cli-version-timeout` (with `seconds: 8`), `cli-version-check-failed`,
     `cli-version-empty-recheck` and `cli-not-engine` (`notThisCliCode`,
     `:69-72`). The params hold the `cli`, and for `cli-not-engine` also the
     engine name.
   - A custom `versionCommand` gets no code. It keeps the English text only
     (`:27-28`).
   - The core snapshot copies the code (`core.ts:1401`). An adapter with its
     own `snapshot` returns before the probe (`core.ts:1399`), so it sends
     no code.
   - The English `reason` stays on the wire. The commit message says that
     routine reports, phones, channels and older apps read it as text. The
     desktop app translates the code, else it shows the English.
   - Test: `server/drivers/acp/probe-errors.test.ts` (60 lines) maps each
     English reason to its code.
5. **The fake ACP CLI echoes more config ids** (commit `38138f8d0e`).
   `FAKE_ACP_EXTRA_CONFIG_IDS` names the config ids that the fake accepts in
   `session/set_config_option`. The fake records each call and answers with
   the value as `currentValue`. With `FAKE_ACP_EMPTY_MODE_ACK`, it answers
   `{}` (`server/testing/fake-acp-cli.ts:1390-1398`). The MiniMax Code test
   uses both (`server/drivers/acp/minimax-code.test.ts:46`, `:132`).

Statements of this file that are wrong at `741b0e8684` (the line is the
line of this file):

| Line | Old text | At `741b0e8684` |
|---|---|---|
| 743-744 | `probeAcpVersion` is `version-probe.ts:8-47`; the core calls it at `core.ts:1399-1400` | `:9-52`; `core.ts:1399-1401`, with the code at `:1401` (item 4) |
| 749, 789 | The probe command is `version-probe.ts:16` | `:17` |
| 753 | The label is `:13`; no CLI output at `:26` | `:14`; `:33-34` |
| 790 | `:8-47`; the other-CLI reason `:35-38`; `versionAtLeast` `:70-77` | `:9-52`; `:42-47`; `:82-87`. The core still does not call `versionAtLeast` |
| 1172 | 15 adapters after v0.1.194 | 16 at `68e42e6e61` (the xAI CLI is back), 17 at `741b0e8684` (item 1) |
| 1639, 2076 | `versionAtLeast` is `version-probe.ts:20-31` | `:82-87` |

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads the core part of commit `db1507639c` (#8991). The tag
v0.1.199 (`e096d48b4c`) is between `741b0e8684` and `551b3a887f`. Each line
number is at `551b3a887f` (upstream main on 2026-12-08). Paths without a
folder are in `server/drivers/acp/`. The Antigravity adapter part and the
Kiro discovery part are in
[`acp-engine-details.md`](acp-engine-details.md), section "Changes up to
`551b3a887f` (v0.1.199 and after)". The file `core.ts` did not change in
this range.

1. **The prompt steer has a new hook `supported`** (commit `db1507639c`).
   - `AcpPromptSteer.supported(initializeResult)` says if this process
     steers, from the result of `initialize` (`steer.ts:30-32`). It is for
     an agent that steers from a release on and announces nothing.
   - `turnSteering` asks `supported` first, then `enabled`, then the
     capability in `agentCapabilities._meta` (`steer.ts:189-192`). The test
     `steer.test.ts` checks this order.
   - Antigravity is the one user (`server/drivers/antigravity.ts:93`). So
     four adapters now have a prompt steer: Devin (`devin.ts:102`), the xAI
     CLI (`grok.ts:378`), the SDK coding engine
     (`server/drivers/grok-build/driver.ts:148`) and Antigravity.
2. **How the core runs a prompt steer.** The code did not change. These
   facts now apply to Antigravity too.
   - The core sends a steer only while the turn's prompt is open and
     nothing stopped the turn (`core.ts:1026`). A steer with pictures is refused
     (`core.ts:1475-1476`).
   - The steer is a second `session/prompt`. It has the idle limit of a
     prompt and no fixed deadline (`core.ts:1029`). The idle timer starts
     again on each line from the engine (`host.ts:34`, `:277-297`).
   - `acpPromptSteering` reports "steered" when the steer is sent
     (`steer.ts:144-166`). After the turn's own prompt ends, the core calls
     `promptAnswered`. Then each later steer is "refused", and the turn
     waits for the open steer prompts (`core.ts:1305-1306`,
     `steer.ts:160-163`).
   - A failed steer prompt fails the turn (`core.ts:1311`).
   - Inferred from the code, not run: Antigravity ends the running prompt
     at once when a steer arrives (`antigravity.ts:91-92`). So the turn's
     own prompt ends and `promptAnswered` closes the steer. A second
     message in the same turn is "refused".
   - The host puts a "refused" message in the queue
     (`server/index.ts:7173`, `:7200-7215`). It stores a "steered" message
     as a user message (`:7174-7192`). When the turn ended before that
     write, the host returns 409 (`:7175-7179`).
3. **Usage of a turn with a steer.**
   - The core sends the usage of each answer: the turn's own, then each
     steer's (`core.ts:1310-1317`). It skips an answer only when a later
     answer has the same `run`. Antigravity declares no `run` and no
     `folded`.
   - The host keeps the last usage of a thread, not a sum
     (`server/index.ts:6599-6600`). The usage trace adds tokens only for
     the engines that it lists, and Antigravity is not one of them
     (`server/usage-trace/recorder.ts:88-90`, `:252-265`). So a double
     count was not found.
   - `promptOutcome` and `promptTokens` read the last answer
     (`core.ts:1320`). For Antigravity, that is the steer's reply.
   - Not verified: whether the real CLI puts the usage of the whole run on
     the last reply. The fake does (`server/testing/fake-acp-cli.ts:135-136`).
     If the CLI puts part of the run on each reply, the turn shows only the
     last part.
4. **Cited lines that move in `steer.ts`.** `steer.ts:16-21` does not
   change. `steer.ts:52-56` is `:55-59`. `steer.ts:60-137` is `:63-140`.
   The file `capabilities.ts` is `server/drivers/acp/capabilities.ts`.

Statements of this file that are wrong at `551b3a887f` (the line is the
line of this file):

| Line | Old text | At `551b3a887f` |
|---|---|---|
| 1637 | The prompt steer serves Devin and the xAI CLI | Also Antigravity, from CLI 1.5.0 (item 1). The SDK coding engine also has one (`server/drivers/grok-build/driver.ts:148`), from before this range |
| 1639 | Steers of one turn go one at a time (`steer.ts:60-137`) | `steer.ts:63-140`. A prompt steer does not wait for an earlier steer (`steer.ts:144-166`) |

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads the ACP part of the range `551b3a887f..3597bf62b6`. The
tag v0.1.200 is `a475ee0999`, and the tag v0.1.201 is `3597bf62b6`
(2026-12-10). Each line number is at `3597bf62b6`. Paths without a folder
are in `server/drivers/acp/`. The adapter parts of Qoder, Hermes and
Antigravity are in [`acp-engine-details.md`](acp-engine-details.md),
section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)".

In short: the core passes the keys that an adapter declares into the bot
box, it gives the read roots hook a session id, and one ACP test waits
longer on a slow host. `core.ts` keeps 1514 lines, because both commits
change lines in place. So each `core.ts` line of this file stands.

1. **The box of an engine process keeps the engine's own token**
   (commit `c241ac559c`, v0.1.200).
   - Before, the core gave the box only the keys that the person saved for
     the instance (`instanceEnvNames`).
   - Now each spawn gets `spawnAllowEnv(input.environment, env,
     support.credentialEnv)` (`core.ts:353`, `:529`, `:1422`). It adds each
     name of `credentialEnv` that is set in the env and that is on the list
     `BOX_ENV_OWN_ENGINE_ONLY` (`server/bot-box/env.ts:65-67`, `:104-108`).
     That list holds only `QODER_PERSONAL_ACCESS_TOKEN`.
   - The three places are the model read (`core.ts:353`), the turn process
     (`:529`) and the one-shot turn (`:1422`).
   - Model discovery has a new option `allowEnv`
     (`custom-model-catalog.ts:35-36`). With a list that is not empty, the
     discovery process gets the same box rule (`:230`).
   - The strip of keys before the spawn did not change. The core still
     deletes each provider key that the adapter does not name
     (`core.ts:341-344`). The list now also has
     `QODER_PERSONAL_ACCESS_TOKEN` (`server/credential-env.ts:113`).
2. **The read roots hook gets the instance and the session**
   (commit `b63feddff4`, v0.1.200).
   - The hook is now `clientReadRoots(turn, { instanceId, sessionId })`
     (`core.ts:206`). The core calls it for each `fs/read_text_file` with
     the session id of the open session (`core.ts:554`).
   - The path rules did not change (`client-path.ts:9-36`). A read root
     must be a real folder at its expected place: not a link, and its
     `realpath` must be the same path (`client-path.ts:12-19`). A link
     inside the root that points out is refused (`:31-32`). A link as the
     last part is refused (`:33-34`).
   - Writes still go only inside `cwd`. The core passes no read roots to a
     write (`client-file-request.ts:20`).
   - Antigravity is still the one user. It adds the folder of its own
     cut-short tool output for this session. See
     [`acp-engine-details.md`](acp-engine-details.md), the new section,
     item 3.
3. **The fake ACP CLI has one more knob** (commit `c241ac559c`).
   `FAKE_ACP_EXTRA_CONFIG_ERROR` is a JSON `{code, message}`. Each set of an
   option of `FAKE_ACP_EXTRA_CONFIG_IDS` answers with that error
   (`server/testing/fake-acp-cli.ts:94`, `:1415-1418`). The Qoder test uses
   it for a sign-in refusal of the mode switch. An option that the fake does
   not know still gets `-32602` "Invalid params" (`:1437-1443`).
4. **The graceful-shutdown test waits longer on a slow host** (commit
   `8eaaa78b87`, v0.1.201). The commit changes a test only.
   - The test starts a server with a Cline instance on the fake CLI. It
     stops the server while a reply is half sent. Then it checks that the
     partial reply is in the store and in the transcript after a restart
     (`server/acp-shutdown.e2e.test.ts:12-74`).
   - The stop now waits `hostTimeout(10_000)`, and the test limit is
     `hostTimeout(90_000)` (`:35`, `:74`).
   - `hostTimeout` doubles a time on Windows, or when more than one test
     worker runs on one Linux host (`server/testing/host-timeout.ts:5-10`).
   - The reason, from the commit message: on a loaded Windows runner the
     server took more than 10 s to stop, so the test killed it and read
     the exit code `null`. The release problem: #10 "Tests that fail by
     chance".
5. **A queued picture goes as "Stop and send" on each ACP engine**
   (commit `a02dbd270e`, v0.1.201).
   - The instance list now has the capability `steerImages`
     (`server/harness/registry.ts:738`).
   - The ACP capabilities do not set it (`capabilities.ts:13-21`). So for
     each ACP engine it is `false`. The core also refuses a steer with
     pictures (`core.ts:1475-1476`, no change).
   - The window part of the commit (the queue changes the button to "Stop
     and send") is UI. It is not verified.
6. **The SDK coding engine's bridge declares session close and reads
   lines only on `\n`** (commits `42a90fbdc0` and `b0b1bb2148`).
   - The core sends `session/close` only to an agent that declares
     `sessionCapabilities.close`. The bridge had the method but did not
     declare it. So a shared bridge kept each closed session in memory,
     until the process ran out of memory. Now it declares it
     (`server/drivers/grok-build/bridge.ts:89-92`).
   - The bridge read its input with `node:readline`. That reader also ends
     a line at U+2028, U+2029 and a lone CR, which `JSON.stringify` leaves
     raw. So a prompt with such a character did not parse. Now the bridge
     uses `readStdioLines`, which splits only on `\n`
     (`server/stdio-lines.ts:1-41`; `bridge.ts:120`).
   - The core reads the two facts from different places. `shareProcess`
     is a fixed field of the driver (`core.ts:202`). It decides the host
     key at the turn start (`:935`). But the close is a capability that
     the engine declares at run time in its `initialize` answer. The core
     reads it at each close of a session on a shared host
     (`:409-410`). Without that answer, the core sends no
     `session/close`, and the closed session stays in the process.
   - A shared host with a closed session ends only when no session of it
     has a running turn for 60 s (`recycleWhenIdle`, `core.ts:443-453`,
     `OMB_ACP_SHARED_RECYCLE_MS`). The core arms that timer at a close
     (`:408`) and at the end of a turn (`:504`).
   - `brokenSessions` is a `Set` in memory only (`core.ts:465`, added at
     `:1380`). A restart of the server forgets it.
   - `readStdioLines` decodes with `TextDecoder`, not with
     `node:string_decoder` (`server/stdio-lines.ts:8`, `:23-25`, commit
     `b0b1bb2148`). The comment says that `node:string_decoder` aborts
     the process (SIGABRT) on Node 24.22 (`:3-4`). The reader has no
     limit on the length of a line: it adds each piece to one string
     until a `\n` comes (`:9`, `:14`). The other callers get the same
     reader: `server/mcp-remote-proxy.ts:369`,
     `server/mcp-gate.ts:409`, `:416`, `server/connector-proxy.ts:443`,
     `server/drivers/dweb-proxy.ts:173`,
     `server/drivers/agents-proxy.ts:20` and
     `server/drivers/phone-proxy.ts:740`.
   - The core's own reader of the engine output already split only on
     `\n` (`host.ts:166-169`). It did not change.
7. **Commit `0b5415795b` does not change the core.** It changes only
   `hermes.ts` and its test. See
   [`acp-engine-details.md`](acp-engine-details.md), the new section,
   item 2.
8. **No change** in this range to `steer.ts`, `capabilities.ts`,
   `driver-hooks.ts`, `host.ts`, `turn-state.ts`, `client-path.ts`,
   `client-file-request.ts` or `version-probe.ts`.

Cited lines that move (old line at `551b3a887f`, new line at
`3597bf62b6`):

| File | Old | New |
|---|---|---|
| `custom-model-catalog.ts` | each line after `:34`, for example `:131-338`, `:182`, `:264` | +2: `:133-340`, `:184`, `:266`. `:12-16` does not move |
| `server/testing/fake-acp-cli.ts` | `:94-1413` | +1. Lines after `:1413` move +5. For example `:135-136` is `:136-137` |
| `server/drivers/antigravity.ts` | each line after `:228`, for example `:229`, `:231`, `:274` | +3: `:232`, `:234`, `:277` |
| `server/drivers/grok-build/driver.ts` | `:148` (the steer) | `:149-153` |
| `server/index.ts` | `:7173`, `:7174-7192`, `:7175-7179`, `:7200-7215`; `:6599-6600` | -10: `:7163`, `:7164-7182`, `:7165-7169`, `:7190-7205`; `:6589-6590` |
| `steer.ts` | `:189-192`, `:30-32` | no change. The `if` of the prompt kind is `:189`, and the choice `supported`, `enabled`, capability is `:190-192` |

Statements of this file that are wrong at `3597bf62b6` (the line is the
line of this file):

| Line | Old text | At `3597bf62b6` |
|---|---|---|
| 1376 | `BUILT_IN_DRIVERS` has 17 drivers from `./acp/*` | 18: Qoder is new (`server/drivers/builtIn.ts:20`, `:50`). See [`acp-engine-details.md`](acp-engine-details.md), the new section, item 1 |
| 1508 | Ten of the 18 adapters return null from `pickAuthMethod` | 11 of the 18 adapters in `server/drivers/acp/` do: Qoder is new (`qoder.ts:85`) |
| 1650-1658 | The read roots are a list from the turn | The hook also gets `{ instanceId, sessionId }` (`core.ts:206`, `:554`). Item 2 |

## 2. Files read completely

Nine subagents read the files, one for each group. The usage limit stopped
all nine one time. Each one continued from its saved state. Each report ended
with "Files read completely" and "Not verified".

**The core.** `server/drivers/acp/core.ts` (1573, in ranges 1-400, 400-799,
799-1188, 1189-1573), `capabilities.ts` (23), `driver-hooks.ts` (122),
`applied-config.ts` (35), `config-decode.ts` (13), `config-options.ts` (121),
`harness-failure.ts` (42), `quiet-watch.ts` (90), `startup-refresh.ts` (62),
`startup-recovery.ts` (21), `rpc-error.ts` (51), `turn-state.ts` (140),
`exit-report.ts` (144), `failure-words.ts` (47), `node-version.ts` (20),
`version-probe.ts` (31), `session-delete.ts` (19), `prompt-usage.ts` (21),
`api-key-account.ts` (12).

**The session and turn helpers, with their tests.** `host.ts` (388) and its
test (112), `steer.ts` (190) and test (161), `background-text.ts` (231) and
test (178), `background-work.ts` (51) and test (66), `quiet-status.ts` (444)
and test (315), `quiet-log-rotation.test.ts` (68), `tool-items.ts` (26),
`tool-log.ts` (71), `media-links.ts` (92) and test (74), `client-path.ts` (36)
and test (54), `client-file-request.ts` (55), `question-requests.ts` (64),
`session-model-controls.ts` (187) and test (150), `session-reports.ts` (132)
and test (225), `load-replay.ts` (38) and test (81), `model-catalog.ts` (83)
and test (70), `browser-auth.ts` (310) and test (194), `tool-scope.test.ts`
(168).

**The core tests.** `acp.test.ts` (3727, in ranges 1-700, 700-1399,
1400-2099, 2100-2919, 2920-3728), `config-options.test.ts` (48),
`startup-refresh.test.ts` (46), `rpc-error.test.ts` (54),
`turn-state.test.ts` (114), `exit-report.test.ts` (95),
`failure-words.test.ts` (37), `node-version.test.ts` (19),
`version-probe.test.ts` (48), `turn-health.test.ts` (88),
`probe-errors.test.ts` (51), `server/testing/events.ts` (46),
`server/testing/setup.ts` (41).

**The fake CLI and the protocol tests.** `server/testing/fake-acp-cli.ts`
(1954, in ranges 1-500, 501-1000, 1001-1500, 1501-1954),
`acp/shared-process.test.ts` (371), `acp/live-reply-matrix.test.ts` (81),
`acp/approval-matrix.test.ts` (125), `server/acp-recovery.e2e.test.ts` (122),
`server/acp-context-reports.e2e.test.ts` (142),
`server/acp-memory-model.e2e.test.ts` (60),
`server/testing/fakes-self-contained.test.ts` (45),
`server/testing/fake-parent-lifecycle.test.ts` (49),
`server/testing/live-reply-cases.ts` (59), and the small fakes
`fake-cursor-login-cli.ts` (47), `fake-grok-login-cli.ts` (59),
`fake-kimi-login-cli.ts` (62), `fake-custom-acp-models.ts` (102),
`fake-vibe-acp-signin.mjs` (34).

**The adapters, with their tests and documents.** OpenCode: `opencode-go.ts`
(855), `opencode-background.ts` (53), `opencode-model-refresh.ts` (181),
`opencode-probe.ts` (286), `opencode-release.ts` (48),
`opencode-typed-model.ts` (45), `opencode-unreached.ts` (19), seven tests
(`opencode-go.test.ts` 1849 in five ranges, and 60, 56, 140, 302, 268, 132),
`server/opencode-provider-keys.e2e.test.ts` (162), `docs/opencode-go.md`
(86), `docs/superpowers/plans/2026-08-15-opencode-go-integration.md` (93),
`docs/superpowers/specs/2026-08-15-opencode-go-integration-design.md` (49),
`docs/plans/opencode-go-integration.md` (312),
`scripts/verify-opencode-permissions.ts` (113). Cursor, Gemini, custom,
Copilot, Cline: `cursor.ts` (565), `cursor-release.ts` (27), `gemini.ts`
(91), `custom.ts` (55), `custom-model-catalog.ts` (300), `copilot.ts` (282),
`cline.ts` (229), `cline-models.ts` (80), their seven tests (964, 205, 73,
129, 289, 395, 343), `docs/cursor.md` (142), `docs/verification/cline.md`
(101), `docs/verification/copilot-engine.md` (97). The xAI CLI, Kimi, Hermes:
`grok.ts` (652), `grok-follow-up.ts` (113), `grok-sign-in.ts` (63),
`grok-signals.ts` (63), `kimi.ts` (587), `hermes.ts` (465), their thirteen
tests (170, 113, 229, 60, 266, 118, 198, 200, 258, 86, 90, 248, 469),
`docs/verification/grok-steering.md` (126), `docs/verification/kimi-models.md`
(31). The other eight: `deepseek.ts` (360), `qwen.ts` (242), `devin.ts`
(140), `droid.ts` (214), `kiro.ts` (130), `mistral-vibe.ts` (206),
`mistral-vibe-release.ts` (32), `omp.ts` (71), `command-code.ts` (123), their
nine tests (466, 25, 251, 240, 149, 207, 244, 134, 190),
`server/deepseek-variants.e2e.test.ts` (94), the DeepSeek spec (165) and plan
(418), `docs/verification/qwen-models.md` (53).

**The callers, the wiring and the UI.** `server/drivers/builtIn.ts` (66),
`server/drivers/antigravity.ts` (353), `server/turn-watchdog.ts` (281),
`server/engine-versions.ts` (47), `server/cli-probe.ts` (61),
`server/standalone-releases.ts` (8),
`src/components/CustomAcpModelPicker.test.ts` (169),
`src/components/CopilotModelPicker.test.ts` (126),
`src/components/EngineBrowserSignIn.tsx` (156),
`src/components/model-picker-reasoning.ts` (61),
`src/components/EngineLiveCheck.tsx` (55),
`src/components/ModelPickerBusyMenu.tsx` (25).

**Read in ranges only.** `server/index.ts`: 795-806, 1060-1080, 1365-1395,
4915-5040, 7180-7250, 7498-7525, 7665-7712, 8318-8360.
`server/harness/registry.ts`: 20-60, 153-240, 505-595.
`server/routes/instances.ts`: 100-170, 318-600. `server/engine-updates.ts`:
17-31, 185-240, 300-330. `server/credential-env.ts`: 1-106.
`server/drivers/codex.ts`: 205-250. `src/components/EngineSetup.tsx`: 18-35,
218-270. `src/components/ApprovalCard.tsx`: 125-135, 483-490. `DESIGN.md`:
26-31. `docs/custom-engines.md`: 20-130.

**Not read.** `server/procs.ts`, `server/drivers/engine-stop.ts` and the bot
box (engine-process-lifecycle has them), `server/drivers/device-auth.ts`
(only its timeouts), `server/prompt-split.ts`, `tool-count-limit.ts`,
`ModelPicker.tsx` (1017), `EnginesSettings.tsx` (602), `QuestionCard.tsx`
(301).

**The checks of the main session.** I read these lines myself at
`ed8cb7278`. Each check agrees with the report of its subagent, except the
two corrections below.

1. The timeouts: `INIT_TIMEOUT` 300 s, `NEW_SESSION_TIMEOUT` 300 s,
   `LOAD_SESSION_TIMEOUT` 120 s, steer 15 s, `SHARED_SESSIONS_MAX` 6 and
   `SHARED_SESSIONS_LIFETIME` 12 (`core.ts:279-289`).
2. The env is a deny-list: `{...process.env, ...input.environment, PATH}`,
   then a delete of each listed key that is not in `credentialEnv`
   (`core.ts:339-354`). `stripControlPlaneEnv` compares names without case
   (`server/credential-env.ts:46-55`).
3. The busy check comes two times, before and after the await of admission
   (`core.ts:868`, `:973`).
4. A stop sends `session/cancel` and arms a 5 s timer
   (`core.ts:1042-1056`).
5. `session/prompt` has no hard timeout, only the idle timeout
   (`core.ts:1306-1319`).
6. A permission card has a 15 min timer (`core.ts:672-675`).
7. `decodeAcpConfig` does not decode `steer` (`config-decode.ts:4-13`).
8. The idle timer of the host starts again while `busy()` is true
   (`host.ts:288`), and the env value `0` or a value that is not valid turns
   it off (`quiet-status.ts:17-23`).
9. The fake keeps `pendingPermissionId` and `hangingPromptId` as global
   slots (`fake-acp-cli.ts:573-581`).
10. `custom.ts:18-34`, the Cline key copy (`cline.ts:122-130`), the Droid
    write with no mode (`droid.ts:88`), the xAI key delete
    (`grok.ts:625-627`) and the HOME rule of engine homes
    (`engine-homes.ts:1-3`).
11. OpenCode turns off the Claude instructions (`opencode-go.ts:718`) and
    turns off project config only in the folders of the app
    (`opencode-go.ts:487-490`, `:722`).
12. The stdout of a host has no limit for the length of a line
    (`host.ts:165-182`). A folder belongs to one thread for the life of the
    process (`host.ts:145-148`, `:214-218`).
13. The watchdog limits are 20 min, 2 h and 30 min (`index.ts:4922-4924`),
    and the comment about the 6 s hold is at `index.ts:4968`.
14. `interruptTurn` takes only the thread id (`core.ts:1534`). A steer with
    pictures is refused (`core.ts:1535-1536`). At `eb9059671`
    `interruptTurn` takes the turn id too, and interrupts only that turn
    (`core.ts:1493`) (changed in v0.1.193).
15. Qwen catches a parse error, keeps `{}` and writes the file
    (`qwen.ts:109-114`, `:146`). OpenCode writes `opencode.json` with no
    mode (`opencode-go.ts:416`).
16. Ten adapters return null from `pickAuthMethod`: custom, Kimi, Hermes,
    DeepSeek, Qwen, Devin, Droid, Command Code, Copilot and OpenCode (a
    search of `pickAuthMethod` in `server/drivers/`).
17. The default folder of a turn is `homedir()` when no folder is set
    (`core.ts:880`).

**Corrections to the reports.**

- The helpers report says that no driver sets `sanitizeToolPayload`. That is
  wrong. `server/drivers/antigravity.ts:163` sets it. It is the only one. So
  the 17 other ACP engines write the full tool payloads to the native log,
  with only pattern redaction.
- The task named `src/components/CustomAcpModelPicker.tsx` and
  `CopilotModelPicker.tsx`. These components do not exist. Only the two test
  files exist, and they test the shared `ModelPicker`.

## 3. How it works

### 3.1 The lines that earlier files cite, at `ed8cb7278`

`core.ts` changed by +78/-116 lines since `d6660e2d7` (commit `343c745d8`,
for the Antigravity engine). `host.ts` changed too. This table maps the
lines that `driver-contract.md`, `queue-and-steer.md`,
`plan/driver-contract.md` and `changelog.md` section 7 cite.

| Earlier cite (`d6660e2`) | Now | Behaviour |
|---|---|---|
| env build `core.ts:333-346` | `:339-354` | Same. A deny-list |
| busy check `:922`, again `:1022` | `:868`, `:973` | Same |
| `active.set` `:1105` | `:1056` | Same |
| stop `:1091-1104` | `:1042-1056` | Same |
| `session/prompt` `:1362-1373` | `:1306-1319` | Same |
| permission timer `:733` | `:672-675` | Same |
| settle `:558-579` | `:500-521` | Same |
| steer timeout `:275` | `:281` | Same |
| startup timeouts `:273-277` | `:279-284` | Same |
| `interruptTurn` ignores the turn id `:1572` | `:1534` | Same |
| steer with pictures refused `:1573-1574` | `:1535-1536` | Same |
| idle timer `host.ts:276` | `host.ts:275-299` | **Changed.** It counts in slices of 60 s. A slice that ends more than 10 s late is sleep, and the count starts again (`host.ts:22`, `:285`). The busy rule at `:288` is the same |
| `codex.ts:225-236` | `codex.ts:225-242` | Same deny-list |

The other changes in `core.ts` since `d6660e2d7`:

1. The quiet watch moved to `quiet-watch.ts`, with sleep detection
   (`quiet-watch.ts:36-41`, `:51`).
2. A stderr line can fail the process (`harness-failure.ts:21-33`). A pooled
   session on that process is not used again (`core.ts:958`). A prompt reply
   after the failure is refused (`core.ts:1320`).
3. `AppliedConfig` (`applied-config.ts:11-30`) skips a config call when the
   session already confirmed the value (`core.ts:1251-1257`).
4. A saved model list can stand in for the startup model read
   (`startup-refresh.ts:27-53`, `core.ts:857-858`). If the engine refuses the
   model, the turn runs again one time after the read (`core.ts:1370-1383`).
5. `brokenSessions`: a session id that broke is never loaded again
   (`core.ts:1423`, `:1131`).
6. New support fields: `sessionSetupTimeoutMs` (`:186`), `coldStartCost`
   (`:180`), `stderrFailure` (`:184`), `modelListStandsIn` (`:182`), and the
   hook `allowsAlone` (`driver-hooks.ts:29-31`).

In that range, no adapter file changed. The 17 adapters are OpenCode,
Cursor, Gemini, custom, Copilot, Cline, the xAI CLI, Kimi, Hermes, DeepSeek,
Qwen, Devin, Droid, Kiro, Mistral Vibe, OMP and Command Code. (changed in
v0.1.194: Cursor and the xAI CLI are removed; 15 adapters. See "Changes up to `26a102f16`", item 1. Changed after v0.1.198: 17 adapters, see "Changes up to `741b0e8684`", item 1.) The fake CLI got 5 lines: the knobs
`FAKE_ACP_PROMPT_STDERR` and `FAKE_ACP_PROMPT_STDERR_THEN=hang`
(`fake-acp-cli.ts:47`, `:1328-1331`).

### 3.2 Registration and the instance

1. `BUILT_IN_DRIVERS` (`builtIn.ts:34-66`) has 17 drivers from `./acp/*` (changed in v0.1.200: 18, with Qoder, see the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)") and
   the Antigravity driver, which wraps `createAcpDriver`
   (`antigravity.ts:261`, `:345` at `54a74441f`). (changed in v0.1.194:
   `builtIn.ts:33-64` has 15 from `./acp/*`, and the SDK coding engine from
   `./grok-build/` also wraps `createAcpDriver`.)
2. The registry finds a driver by its `driverKind`. It decodes the config,
   or uses `defaultConfig()` when the entry has no config
   (`registry.ts:194`). It calls `create`. A throw gives a "shadow" entry
   with the reason, and the other instances run (`registry.ts:180-218`).
3. The config of an instance is `AcpConfig {cli, fullAuto, workspace?,
   steer?}` (`core.ts:89-92`). `decodeAcpConfig` reads only `cli` (the
   default CLI when it is not a string), `fullAuto` (true only for a literal
   `true`) and `workspace` (`config-decode.ts:4-13`). The custom adapter adds
   `steer` itself (`custom.ts:41-44`).
4. A person writes a custom engine in `config.json`:
   `{"instances": {"my-agent": {"driver": "customAcp", "displayName": "My
   Agent", "environment": {...}, "config": {"cli": "my-agent acp"}}}}`
   (`custom.ts:1-5`, `docs/custom-engines.md:30-41`, `:77-88` at `54a74441f`). `cli` is the whole
   command line.
5. `create` returns the instance: the models, the status read
   (`snapshot`), the sign-in surface, `dispose`, and the adapter with
   `sendTurn`, `interruptTurn`, `steer?`, `respondToRequest`, `hasSession`,
   `enginePid`, `stopAll` and `onEvent` (`core.ts:1515-1570`).
6. The capabilities are fixed for all ACP engines, except `images`,
   `effortLevels`, `modelVariants`, `askTool` and `queueing`
   (`capabilities.ts:4-23`). `queueing` is true only when the adapter has
   `steer`.
7. The core starts no process at create. With `resolveModelsOnCreate:
   false`, it does not even read the model list (`custom.ts:28`).

### 3.3 The environment of the engine process

1. The base is `{...process.env, ...input.environment, PATH:
   augmentedPath()}` (`core.ts:340-344`).
2. Each key of `PROVIDER_CREDENTIAL_ENV` (20 keys of model providers) and of
   `WORKSPACE_CREDENTIAL_ENV` (keys of the server) is deleted, unless the
   adapter lists it in `credentialEnv` (`core.ts:345-350`,
   `server/credential-env.ts:5-43`).
3. `stripControlPlaneEnv` deletes `OMB_LICENSE_KEY`,
   `OMB_INSTALLATION_CREDENTIAL` and each `OMB_CLOUD_*` key. It compares
   names without case, because Windows does (`credential-env.ts:46-55`).
   The delete of item 2 compares exact names. At `eb9059671` this is still
   so (`core.ts:341-343`), but `stripWorkspaceCredentialEnv`, which other
   spawns use, now compares without case (`credential-env.ts:58-62`)
   (changed in v0.1.193). (changed in v0.1.194: the core deletes the keys
   in each letter case, `core.ts:342`. See "Changes up to `26a102f16`", item 4.)
4. The adapter's `transformEnv` runs (`core.ts:352`). Examples: the xAI CLI
   deletes `XAI_API_KEY`, because a leaked key moves the subscription of the
   person to pay-as-you-go billing (`grok.ts:624-627`). Kimi deletes its
   provider keys and `KIMI_MODEL_*` (`kimi.ts:569-574`). Copilot deletes
   `COPILOT_ALLOW_ALL` and the GitHub tokens of the server (`copilot.ts:200-206`).
5. For each turn, `applyTurnEnv` changes the env with the model, the folder
   and the MCP servers (`core.ts:899-902`).
6. `resolveCommand` can give its own env, which replaces the built env
   (`core.ts:927`).
7. The contract key has `sha256(JSON(spawnEnv)).slice(0, 16)`, so no secret
   is in the key (`core.ts:928-935`).

What the core does not do: it does not set `HOME`, `XDG_CONFIG_HOME` or a
config folder of the engine. A search of `core.ts` for HOME finds nothing.
Off a Team Cloud the engine homes module starts nothing, and "every spawn
keeps the server's HOME" (`engine-homes.ts:1-3`, `:108-111`). So the engine
reads the config, the sign-in, the MCP servers and the instruction files of
the person. Section 8 lists what each adapter does about it.

### 3.4 Start, reuse and admission of a process

1. With no folder, a turn runs in `turn.cwd ?? workspace ?? homedir()`
   (`core.ts:880`). Without a folder, the bot runs in the home folder of the
   person.
2. With `requireAuthenticationBeforeSpawn`, `isAuthenticated()` runs. If it
   is false, the turn emits `turn.started`, `runtime.error {setup: true}`
   and `turn.completed {ok: false, stopReason: "auth_required"}`, and does
   not start a process (`core.ts:882-894`).
3. The core uses the pooled session of the thread again when all of these
   are true (`core.ts:956-962`):
   - it is not dead and not closing
   - it has the same contract key and no stderr failure
   - with `restartOnMcpChange`, it has the same MCP set. At `54a74441f`,
     Antigravity sets this flag too, because its CLI keeps the first MCP
     set on `session/resume` (`antigravity.ts:202-204`, `core.ts:953-954`)
     (changed in v0.1.190).
4. Else the core closes the old session with the reason "contract", awaits
   `turn.engineAdmission("session" | "process", pid)`, checks busy again and
   opens a session (`core.ts:964-975`).
5. `hostFor` uses a shared host again when its key matches and
   `host.accepts(6, 12, threadId, cwd)` is true. Else it calls `spawnCli`
   with `stdio` pipes and the bot box, and wraps the child in an `AcpHost`
   (`core.ts:533-549`). The internals of `spawnCli` belong to
   engine-process-lifecycle.
6. `accepts` is true only when all of these are true (`host.ts:214-218`):
   - the host is alive and not draining
   - it has fewer than 6 links and opened fewer than 12 sessions in its life
   - no other thread owns the folder.

   The security note: an engine can key its MCP servers by folder and name.
   So "a second thread in a folder would call through the first one's
   servers" (`host.ts:145-148`).
7. Before the first stdout line, a stderr line that says the system has no
   more threads counts as a refused start. The host tells the process budget
   `EAGAIN` (`host.ts:185-191`, `:206-210`).
8. The stop helpers that the core calls: `stopEngineTree(child, 0, 5_000)`
   to retire a child (`core.ts:398`), `stopEngineTree(child, 5_000, 5_000)`
   after EOF (`:430`), `killCliTree(child)` when a cancel is not confirmed
   (`:448`) and in startup recovery (`:1402`), `stopEngineTrees([...])` at
   dispose (`:1568`).

### 3.5 The handshake

1. Before the handshake, the core waits for the old children of this thread
   to stop. If one cannot be stopped, the turn throws "could not close its
   previous tool session" (`core.ts:1064-1071`).
2. `initialize` runs one time for each process (`host.once`), with a limit
   of 300 s (`core.ts:1073-1090`). The parameters:
   - `protocolVersion: 1`.
   - `clientInfo` (a default name and `version: "0.0.0"`, or the hook).
     At `eb9059671` the hook is removed. Each engine gets the constant
     `ACP_CLIENT_INFO` (`driver-hooks.ts:12`, `core.ts:1084`) (changed in
     v0.1.193).
   - `clientCapabilities: {fs: {readTextFile, writeTextFile}, terminal:
     false}`, where `fs` is true only with `clientFileSystem`.
   - `_meta` from `initializeMeta` and `clientCapabilitiesMeta`.
3. If the turn has pictures, the adapter says `images: true`, and the engine
   does not report `promptCapabilities.image`, the turn throws, unless
   `acceptsUnadvertisedImages` accepts the engine (`core.ts:1107-1114`).
4. `authenticate` runs one time for each process, with a limit of 300 s. It
   is skipped for a local inject model (`core.ts:1091-1106`).
   - `pickAuthMethod(authMethods, env)` gives the method id or null.
   - On a failure, `authFailure` decides: "continue" goes on, "fail" throws
     the `loginNote`, "fail-request" throws the error
     (`driver-hooks.ts:115-121`).
   - With no method and "fail", the turn throws the `loginNote`.
5. Ten of the 18 adapters return null from `pickAuthMethod` (changed in v0.1.200: 11 of the 18 adapters in `server/drivers/acp/`, with Qoder, see the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)"). The sign-in
   of those engines is done outside ACP (section 3.14).

### 3.6 Session: new, load, resume and rebuild

1. The cursor is null on `sessionReset`. Else it comes from
   `backgroundWork.resumeCursor` or from `turn.resumeCursor`
   (`core.ts:1120`).
2. The live session is kept when its id is set, its MCP set did not change,
   and the cursor is null or the same id (`core.ts:1125`).
3. A load runs when there is a cursor and the cursor is not in
   `brokenSessions` (`core.ts:1131`). With `closeBeforeLiveLoad`, the core
   first sends `session/close` (30 s), because Mistral Vibe 3.1.2 opens a
   second copy that streams each reply two times (`core.ts:198`).
4. `session/load` (or `session/resume` with `resumeMethod: "resume"`) gets
   `{sessionId, cwd, mcpServers, ...}` with a limit of 120 s, or
   `sessionSetupTimeoutMs` (`core.ts:1133-1147`). With `loadReplayQuietMs`,
   the load counts as done when the replay is quiet for that time
   (`load-replay.ts:7-38`).
5. Replay updates with `_meta.isReplay === true` are dropped
   (`core.ts:700`). Other updates before the prompt are ignored
   (`core.ts:711`).
6. Load errors:
   - A sign-in error, or `-32602` that is not "session not found", is thrown
     again. The turn does not make a new session, because that would replace
     the native history (`core.ts:1153-1155`, test `acp.test.ts:2788-2810`).
   - "Session not found" is `error.data` equal to `{sessionId: cursor}`, or
     the vendor text `Session "<id>" not found` with the same id
     (`rpc-error.ts:39-51`).
   - Other errors fall through to `session/new`.
7. If the load failed on the live session, the core closes it, starts a new
   process and tries again (`core.ts:1159-1167`).
8. A new session after a cursor needs `turn.recoveryText`. Without it, the
   turn throws. With it, the prompt is `system + "\n\n" + recoveryText`, and
   `session.started` has `rebuilt: true` (`core.ts:1171-1178`, test
   `acp.test.ts:2769-2786`).
9. `session/new` has a limit of 300 s. A reply with no `sessionId` throws
   (`core.ts:1180-1188`).
10. `session.started` is the only event that carries the cursor to the host
    (`core.ts:1191-1201`, `:1259`).

### 3.7 Model, mode and config options

1. With `selectModel`, `pickSessionModel` chooses the model
   (`session-model-controls.ts:139-187`):
   - It maps an old id onto the list that the session offers.
   - A pooled process that does not offer a model of the catalog is "stale".
     The turn fails, and the next turn starts a new process.
   - Else it uses `fallbackModel`, with one notice for each session.
   - A local inject model is never replaced.
2. `select` sends `session/set_config_option {configId, value}`, or the old
   `session/set_model` with `allowLegacy`. Then it checks that the session
   names the model. If not, it throws "did not switch to X (still Y)"
   (`session-model-controls.ts:18-121`). A later notification wins over an
   earlier reply (test `session-model-controls.test.ts:90`).
3. `configureSession` (`core.ts:258-275`) gets a raw `request(method,
   params, timeoutMs)`. So an adapter can call any method. Adapters use it
   for the approval mode, the model or the MCP list (section 3.15).
4. The variant (effort) is sent with `session/set_config_option`, unless
   `AppliedConfig.holds` says that this session confirmed it and the last
   reported value is the same. After the call, a value that differs throws
   "did not apply variant" (`core.ts:1251-1257`).
5. Before the prompt, with `modelVariants` (`core.ts:1297-1302`):
   - a model that is not confirmed throws "changed model before the prompt"
   - a variant that drifted throws "changed variant before the prompt".
6. `LiveSwitchRefused` from an adapter, on a session that was used before,
   closes it and runs `sendTurn` one time more with the same turn id
   (`core.ts:1261-1267`). At `eb9059671` the retry holds the thread
   while it prepares, so a Stop reaches it (`core.ts:1053-1064`, `:1266`;
   `retry-preparation.ts`) (changed in v0.1.193).
7. `config-options.ts` finds the model option by `id == configId` or
   category `model`, and the variant option by the ids `effort`,
   `reasoning_effort`, `thought_level`, `thinking` or those categories
   (`config-options.ts:41-80`). It flattens groups to a depth of 8.

### 3.8 The prompt and the stream

1. The prompt text (`core.ts:1270-1296`):
   - With a stable part of the system prompt, the full prompt goes one time
     for each native session. Later turns send the bare text, with a note
     when a volatile part changed.
   - The full prompt goes again after 8 bare turns
     (`ACP_PROMPT_RE_ANCHOR_TURNS`, `core.ts:289`), or when the usage report
     shows a drop below 60 % of the peak (`session-reports.ts:11`, `:26-40`).
   - A receipt for each `[threadId, sessionId]` records this (storage not
     read).
   - `buildPromptText` of the adapter, else `system + "\n\n" + text`.
   - Pictures become base64 image blocks. Media files named in the text can
     become `resource_link` blocks, up to 8 files and 19 MiB
     (`media-links.ts:27-30`).
2. If the turn is settled, stopped or closing, the core throws "turn
   stopped" (`core.ts:1303`). Then `promptSent = true`.
3. `session/prompt` has no hard limit. It has the idle limit of 15 min
   (`core.ts:1306-1319`, section 3.10).
4. `session/update` kinds and their events (`core.ts:696-796`):

   | Update | Event |
   |---|---|
   | `agent_message_chunk` text | `content.delta assistant_text`. Text that starts with `<SYSTEM_MESSAGE` or `<SYSTEM_NOTIFICATION` is not streamed (`:742-747`) |
   | `agent_message_chunk` image | `item.completed assistant_image` (`:726-735`) |
   | `agent_thought_chunk` | `content.delta reasoning_text` (`:751-756`) |
   | `tool_call` | `item.started` tool, title cut to 80 characters. A call with no id gets `acp-tool-unkeyed-N` (`:757-773`; `:751-769` at `54a74441f`). A call that comes already ended ends at once (`:767`). At `54a74441f`, the core also marks a call of the app's own computer or browser by its title (`:767`) (changed in v0.1.190) |
   | `tool_call_update` completed or failed | `item.completed` tool, one time only for each id (`tool-items.ts:13-26`). Then one `item.completed assistant_image` with `fromTool: true` for each image of the result. At `54a74441f` (`tool-items.ts:14-28`), a call of the app's own computer, browser or lent computer, mounted for this turn, adds no image (`:26`) (changed in v0.1.190) |
   | `usage_update` | `thread.token-usage.updated` with the context (`session-reports.ts`) |
   | `plan` | a made-up tool `plan-<id>`, only with `features.acpPlanLines` (`session-reports.ts:55-128`) |
   | `session_info_update` | Hermes compaction marker |
   | `config_option_update` | the new variants during a turn, or a clear of `AppliedConfig` between turns (`:703-707`) |
   | `available_commands_update` | the command list of the session, for a command steer (`steer.ts:52-56`) |

5. With no current turn, or before the prompt, updates are dropped, except a
   wake of background work (`core.ts:711`).
6. After the reply: a stderr failure throws, the steers are awaited, the
   receipt is written, the usage is emitted (`prompt-usage.ts:8-21`), and
   `promptOutcome` runs (`core.ts:1320-1353`). At `eb9059671` the tokens
   of the hook `promptTokens` are emitted too, unless a Stop settled the
   turn (`core.ts:1286`, `:1321`) (changed in v0.1.193).
7. The stop reason: `end_turn` settles `ok`, `cancelled` settles
   `"cancelled"`, any other reason gives `acpStopFailure` and settles
   `false` (`core.ts:1354-1363`).
8. `endTurn` (`turn-state.ts:128-140`) turns an `end_turn` into:
   - `"cancelled"` when the person stopped the turn.
   - an error when the reply is only an error body of a provider.
   - `tool_call_fragment` when the reply ends on tool-call markup and no
     tool ran in the turn. The text still shows. This comes after the two
     outcomes above and before `empty_turn` (`turn-state.ts:167-175` at
     `fa1a92378`) (changed after v0.1.187).
   - `empty_turn` when nothing came. At `eb9059671`, when the hook
     `signInLost` gives a failure, the turn ends as `auth_required` with
     `setup: true` instead (`turn-state.ts:180-182`, `core.ts:500`)
     (changed in v0.1.193).
   - `ended_after_tools` when reasoning came after the last tool and no
     reply came.
9. An adapter with `promptCompletion` (the xAI CLI) can end the prompt with
   its own notification. The host waits 2 s for the real reply, then uses
   the notification (`host.ts:18`, `:343-358`).

### 3.9 Requests from the engine

The range to v0.1.190 changed the permission handler. So the lines of
this section are at `54a74441f` (changed in v0.1.190).

1. Each request marks activity (`core.ts:558`).
2. `fs/read_text_file` and `fs/write_text_file` go to
   `answerClientFileRequest`, only with `clientFileSystem`
   (`core.ts:559-562`). Only the Antigravity adapter sets it.
   - The path must be absolute and inside `cwd` (reads can also use the read
     roots). A symbolic link as the last part is refused. The nearest
     existing parent is resolved with `realpath` (`client-path.ts:9-36`).
     (Changed in v0.1.200: the read roots hook also gets the instance id and
     the session id, see the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", item 2.)
   - The limit is 8 MiB (`client-file-request.ts:7`).
   - Each error is answered `-32602` with the message.
3. (changed in v0.1.194: no adapter has a question method now. See
   "Changes up to `26a102f16`", item 3. Changed again in v0.1.196: the
   xAI CLI has one, `grok.ts:508` at `68e42e6e61`.) Question methods of an adapter (for example `cursor/ask_question`) go to
   `openQuestionRequest` (`core.ts:563-564`). One card holds all the
   questions. A malformed set is refused with `-32602`
   (`question-requests.ts:25-64`).
4. Each other method except `session/request_permission` gets `-32601`
   "method not found", so the engine never waits (`core.ts:565-568`).
   `terminal` is false in the handshake.
5. `session/request_permission` (`core.ts:569-685`):
   - The core picks an `allow_once` option, then any option whose kind
     starts with `allow`. It never trusts the order of the options
     (`:572-575`).
   - With `allowsAlone`, or full access with no approval mode of the turn,
     it answers alone when `acpAnswersAlone(rawInput)` is true. If there is
     no allow option, it sends `cancelled` and an error event (`:587-591`).
   - A session cache `sessionAllows` remembers "always" for one operation
     when the engine offered no `allow_always`. It is not used for questions
     or for control of the local computer (`core.ts:593-599`, `:636-640`).
   - Else it emits `request.opened` with a tool name, a summary of up to 200
     characters, and `requiresExplicitApproval` for a sandbox escape
     (`core.ts:670-685`). A `toolCallId` that starts with `interaction_`
     makes a question (`core.ts:586`).
   - At `54a74441f`, the summary and its `Reason:` line read the earlier
     `tool_call` and `tool_call_update` of the same call in this turn, when
     the request leaves a field out (`core.ts:592`, `:603-604`). The tool
     name, the answer with no card, the session key and the command grant
     read the request alone. A question keeps its own text. See item 1 of
     "Changes up to `54a74441f`" (changed in v0.1.190).
   - After 15 min with no answer, the core denies it (`core.ts:665-668`).
   - `finish` sends `{outcome: "selected", optionId}` or `{outcome:
     "cancelled"}`. An allow with no allow option interrupts the turn,
     because "cancelled" means a cancel of the prompt in ACP
     (`core.ts:652-654`).
6. Between turns, `refuse` answers a permission with `cancelled`, a question
   with its cancelled value, and any other request with `-32601`
   (`core.ts:518-525`, `:817`).

### 3.10 Waits and their limits

| Wait | Limit | What happens | Where |
|---|---|---|---|
| `initialize`, `authenticate` | 300 s | reject, `acpSessionFailure`, close "rpc-failure" | `core.ts:1088`, `:1098` |
| `session/new` | 300 s, or `sessionSetupTimeoutMs` | the same | `core.ts:1180` |
| `session/load`, `session/resume` | 120 s, or `sessionSetupTimeoutMs` | the same | `core.ts:1133-1147` |
| model select, config calls | 300 s | the same | `core.ts:1216`, `:1223`, `:1253` |
| steer request | 15 s | "indeterminate" | `core.ts:1038` |
| `session/close` | 30 s, 5 s after a cancel timeout | not confirmed | `core.ts:423`, `:1131` |
| `session/prompt`, hard | none | | `core.ts:1311` |
| `session/prompt`, idle | 15 min. `0` or a value that is not valid turns it off | stall, close "prompt-stall" | `quiet-status.ts:17-23`, `host.ts:275-299` |
| idle while a tool or a question is open | starts again, no end | | `host.ts:288` |
| quiet notice | 60 s, then each 15 s, up to 12 notices | notice row | `quiet-status.ts:28-37`, `quiet-watch.ts:81` |
| no signs of life | 5 min after the stuck mark of 180 s | stall | `quiet-status.ts:325-357`, `core.ts:284` |
| wait out a usage limit | 2 min | stop as `quota` | `server/drivers/engine-errors.ts:13-17` |
| permission card | 15 min | deny | `core.ts:672-675`, `:665-668` at `54a74441f` |
| question card (Cursor) | none, closed at settle | | test `cursor.test.ts:614-628` |
| stop | 5 s, then close or kill | `"cancelled"` or `"stop_failed"` | `core.ts:1047-1050` |
| EOF leave | 5 s + 5 s | tree stopped | `core.ts:430` |
| idle shared host | 60 s, `OMB_ACP_SHARED_RECYCLE_MS` | sessions closed | `core.ts:455-466` |
| `--version` probe | 8 s | fixed reason | `core.ts:1444` |
| `node --version` | 5 s | unknown | `node-version.ts:6` |
| background close | 10 s, two tries | kill | `background-work.ts:23` |
| memory one-shot | 120 s | error | `background-text.ts:8` |
| browser sign-in | 30 s start, 15 min wait | expired | `browser-auth.ts:17`, `:43-53` |
| model discovery (custom) | 8 s each call, 60 s in all | keep the old list | `custom-model-catalog.ts:12-13` |
| startup model read, admission, `isAuthenticated`, `resolveCommand`, `promptOutcome`, background end | none | | `core.ts:858`, `:886`, `:910`, `:970`, `:1120`, `:1302` |

The watchdog of the host is the outer limit (`index.ts:4925-4927` at
`54a74441f`,
`turn-watchdog.ts`):

1. A turn stalls after 20 min with no event, or 2 h while a tool runs. Each
   value has an env override and a floor.
2. A turn that waits for a person or a computer never stalls, unless its
   engine process is gone. Then the limit is 30 min + 20 min.
3. An engine process that ended stalls the turn after 2 min
   (`turn-watchdog.ts:49`).
4. A shell command that uses CPU counts as activity
   (`turn-watchdog.ts:85-89`).
5. On a stall, the host calls `interruptTurn`, stores a notice, and keeps
   the thread for 6 s, because "ACP interruption settles within five
   seconds" (`index.ts:4943-5010`, `:4971`, at `54a74441f`).

### 3.11 Stop, steer and settle

**Stop** (`core.ts:1042-1056`, `:432-452`):

1. `interrupt` sets `stopped`. With a session id it sends `session/cancel`
   (with `cancelMeta`). Without one, it closes the session.
2. After 5 s it sets `cancelling` and runs `endUncancelled`:
   - It closes the session with "cancel-timeout". On a shared host it sends
     `session/close` (5 s) and returns when the engine confirms it.
   - Else it closes each other session on the host, emits `acpRestarted` on
     their turns and settles them as `exit_before_result`
     (`core.ts:438-447`).
   - Then `killCliTree`. If that fails, the turn settles as `"stop_failed"`.
3. `interruptTurn` takes only the thread id (`core.ts:1534`). At
   `eb9059671` it takes the turn id too (`core.ts:1493`) (changed in
   v0.1.193).

**Steer** (`steer.ts`). ACP has no steer method. Three strategies exist:

| Kind | Adapter | How | Outcome |
|---|---|---|---|
| command | Hermes, custom with `steer: true` | a second `session/prompt` with `/steer <text>`, when the session lists the command | from the answer line: "steered", "refused" or "indeterminate" |
| request | OpenCode 2.3 | `_session/steering`, 15 s, when `initialize` says `_meta.steering.supported` | `promptRequired` or an RPC error: "refused". A timeout: "indeterminate" |
| prompt | Devin, the xAI CLI (changed after v0.1.199: also Antigravity from CLI 1.5.0, see the section "Changes up to `551b3a887f` (v0.1.199 and after)") | a second `session/prompt` into the running turn | "steered" when sent |

- Steers of one turn go one at a time (`steer.ts:60-137`).
- A steer with pictures is refused (`core.ts:1535-1536`).
- The host stores a "steered" or "indeterminate" text as a user message,
  because "a resend could run them twice" (`index.ts:7194` at `54a74441f`). A "refused" text
  goes to the queue (`index.ts:7213-7227`). (At `551b3a887f`: `index.ts:7173`, `:7200-7215`, see the section of `551b3a887f`, item 2.)

**Settle** (`core.ts:500-521`). Settle runs one time for each turn:

1. It stops the quiet watch and the interrupt timer.
2. It closes each open card with "cancel" and source "system".
3. It fails the pending requests ("turn settled").
4. It removes the turn from the session before it emits, because "a listener
   may start the next turn synchronously".
5. It emits the optional `runtime.error`, then `turn.completed` with `cost:
   null`.
6. It arms the idle close again, or deletes a dead session.

### 3.12 Errors and process exit

1. `acpRpcError` (`rpc-error.ts:16-37`) makes the message from the error
   and the first text field of `data`. It redacts it and cuts it to 1500
   characters. Code `-32603` marks the session as failed. Other codes keep
   the session.
2. The catch of a turn (`core.ts:1364-1433`), in order:
   - the sign-in request hook, then `reportedFailure`.
   - a model that the saved list offered but the engine refused: one retry
     after the real read.
   - a refusal at the tool limit: one retry with fewer tools
     (`retryUnderToolLimit`, `core.ts:1384-1388`). At `eb9059671` the
     model retry and this retry hold the thread while they prepare
     (`core.ts:1340`, `:1342-1344`) (changed in v0.1.193).
   - `classifyError` of the adapter. A sign-in, subscription or credit error
     gives `auth_required` with `setup: true`.
   - startup recovery (below).
   - `acpRuntimeFailure` with plain words.
   - the close reason, and the stop reason `cancelled`, `auth_required`,
     `quota` or `rpc_error`.
3. Startup recovery (`startup-recovery.ts:13-21`, `core.ts:1394-1414`). With
   `turn.startupRecovery`, the core stops the process and rejects with
   `TurnNotStartedError` when:
   - before the prompt: the failure is transient and is not a JSON-RPC shape
     error (`-32700`, `-32600`, `-32601`, `-32602`), or the approval mode was
     not confirmed.
   - after the prompt: only `promptUnreachedModel` (for example
     `ECONNREFUSED` in OpenCode), and not a stall.
   - never when the text matches the policy-denied pattern.
   - never after activity before the prompt (test
     `acp.test.ts:3046-3066`).
4. A process `error` settles `"spawn_error"` (`core.ts:828-834`).
5. A process exit during a turn emits `exitBeforeResult` and settles
   `exit_before_result`, or `"cancelled"` after a stop (`core.ts:838-848`).
   The words (`exit-report.ts:139-144`):
   - a Node that is too old.
   - a refused start (`EAGAIN`).
   - else "`<engine>` exited `<code>` before the prompt result: `<words>`.
     Last output: `<tail>`". Codes 134, 137, 139, 132, 159, 127, 126 and the
     signals have words.
6. The stderr tail keeps 3 lines, masks tokens and links, cuts each line to
   300 characters and never keeps a private key block
   (`exit-report.ts:29-126`).
7. A stderr line that matches the `stderrFailure` pattern fails each link of
   the process at once (`harness-failure.ts:21-33`).

### 3.13 Status, version and dispose

1. `snapshot()` runs `cli --version` with a limit of 8 s
   (`core.ts:1440-1464`). It gives a fixed reason for ENOENT, EACCES, a
   timeout and other failures. It never shows the CLI output.
2. With `cliVersion` and an output that does not match, the status is "not
   this CLI" (`core.ts:1459`). This finds an install command that a person
   pasted as the path.
3. `versionAtLeast` exists (`version-probe.ts:20-31`; `:82-87` at
   `741b0e8684`) but the core does not
   call it. No minimum version is checked at a turn. At `eb9059671` the
   Antigravity adapter checks one: it refuses a runtime older than 1.5.1
   after `initialize` (`antigravity-acp.ts:541`,
   `antigravity-runtime.ts:232-248`). The core still checks none (changed
   in v0.1.193). The updater checks a
   new copy with an ACP `initialize` before it uses it
   (`server/engine-updates.ts:208-214`, `server/engine-versions.ts:25-41`).
4. Then `isAuthenticated` runs, and `apiKeyAccount` says `method:
   "api-key"` when a key of `credentialEnv` is set
   (`api-key-account.ts:6-12`).
5. `dispose` stops each turn, settles each session as "cancelled" and stops
   each process tree. After dispose, `sendTurn` throws "shutting down"
   (test `acp.test.ts:2525-2543`).

### 3.14 Sign-in

Six ways exist, by adapter:

| Way | Adapters | How |
|---|---|---|
| none | custom, Hermes, Qwen, OMP | `isAuthenticated` is true. The person signs in from a terminal |
| a key in the env or a file | DeepSeek, Droid, Command Code, Kiro, Devin, Gemini | read the files of the CLI or the env. Each adapter knows the storage of its CLI. At `eb9059671` Gemini only looks for its file and never opens it (`gemini.ts:14-20`) (changed in v0.1.193) |
| device code, run by the server | Cursor, the xAI CLI, Kimi | `login` of the CLI, read the link and the code from stdout. Code life 15 min (changed in v0.1.194: only Kimi among the ACP adapters. Changed in v0.1.196: Kimi and the xAI CLI) |
| ACP `authenticate` with a browser | Mistral Vibe | the engine opens the browser. The request waits up to 15 min (`browser-auth.ts`) |
| ACP `authenticate` with a method | the xAI CLI (`cached_token`), Kiro (AWS), OMP (`agent`), Gemini | `pickAuthMethod`. At `eb9059671` Gemini sends a key method only when its key is set, `oauth-personal` only when the file of the CLI exists, else no method (`gemini.ts:24-27`) (changed in v0.1.193) |
| a probe session | Copilot | an empty `session/new` with no prompt, cached 5 min when signed in and 60 s when not (`copilot.ts:25-31`) |

Failure messages never show the output of the CLI. The tests plant
"secret-token" and check that it does not appear
(`grok-device-auth.test.ts:175`, `browser-auth.test.ts:98`).

### 3.15 How each adapter maps the approval level

| Adapter | How | Confirmed |
|---|---|---|
| Cursor | argv `--force` (full) or `--auto-review` (auto) | no |
| Gemini, Qwen | argv `--yolo` or `--approval-mode ...` | no |
| Qwen at `fa1a92378` | Ask sends `--approval-mode default`. Before, Ask sent no flag (`qwen.ts:203-207`, `889dfa9ae`) (changed after v0.1.187) | no |
| Kimi at `fa1a92378` | `session/set_mode` on each session, to a mode that asks (`kimi.ts:589-599`, `fdfc74268`, `6a5acb610`) (changed after v0.1.187) | the turn fails when the engine rejects the mode, except "method not found" |
| the xAI CLI | argv `--permission-mode` with four modes | no |
| Devin | `set_config_option mode` | yes, the turn fails when it does not stick |
| Antigravity | `set_config_option mode` | yes |
| Kiro | `set_config_option autopilot` | no |
| Droid, Command Code | `session/set_mode` each turn | no |
| OpenCode | env `OPENCODE_PERMISSION` | not applicable |
| DeepSeek, OMP, Mistral Vibe, custom | nothing | not applicable |
| Mistral Vibe at `fa1a92378` | `session/set_mode ask` on each session, by the exact id `ask` (`mistral-vibe.ts:206-221`, `:209-224` at `54a74441f`, `bae9eba4f`, `fc42144d7`, `bd97a0fbd`) (changed after v0.1.187) | the turn fails when `ask` is not offered (except at `full`) or the engine rejects it, except "method not found" |

The approval matrix test runs 7 adapters with full, auto and ask on one
thread (`approval-matrix.test.ts:35-124`).

### 3.16 The fake ACP CLI

`server/testing/fake-acp-cli.ts` is a real child process with the shebang
`#!/usr/bin/env node`. A test gives its path as `config.cli`.

1. It reads stdin line by line and skips blank lines and lines that do not
   parse (`fake-acp-cli.ts:820-838`). It answers an unknown method with an id
   with `-32601` (`:1951-1952`).
2. `FAKE_ACP_MODE` chooses the scenario (`:131`). The groups:
   - replies: `happy`, `image`, `empty-reply`, `reasoning-only`,
     `interleave`.
   - failures: `exit-early`, `fail-after-text`, `crash-in-prompt`,
     `abort-in-prompt`, `authenticate-failed`.
   - silence: `hang`, `hang-initialize`, `stall-after-text`,
     `stall-after-tool`, `slow-tool`, `quiet-then-answer`.
   - tools: `unkeyed-tool`, `finished-tools`.
   - sign-in: `no-auth`, `auth-required`.
   - cards: `permission`, `question`, `ask-question`, `lend-question`.
   - config refusals: `no-session-config`, `set-model-*`.
   - steer: `hermes-steer`, `opencode-steer`, `devin-steer`, `grok-steer`.
   - work between bots: `ask-peer`, `delegate-peer` and three more.
   - MCP and background: `mcp-tools`, `mcp-calls`, `safe-agent-reads`,
     `background-wake`, `echo-gated`.
3. About 100 env knobs script the rest (`:12-124`). Examples:
   - a fixed text reply
   - a stream script, chosen by a marker in the prompt
   - an RPC failure from a file. It stays for the life of the process
   - load errors and replays, close and delete
   - the capabilities of `initialize`, the models, the variants and the
     permission options
   - files of updates, read again at each prompt.
4. `happy` sends a message chunk "hello from fake acp", a tool call with
   `password: "acp-input-secret"` in its input and `api_key:
   "acp-output-secret"` in its output, then `{stopReason: "end_turn",
   _meta: {inputTokens: 10, outputTokens: 5}}` (`:799-803`, `:1399-1408`).
   The planted secrets test the redaction.
5. `session/cancel` answers the waiting prompt with `cancelled`, unless
   `FAKE_ACP_IGNORE_CANCEL=1` (`:1935-1950`).
6. It records what it got (`:327-423`, `:563-568`):
   - a dump of argv and of the allowed env keys, written with a temporary
     file and a rename
   - the `initialize` params, the prompts and the config calls
   - one JSON line for each request, with `{pid, method, cwd, sessionId}`
   - a launch counter.
7. An orphan watch checks the parent each 500 ms and exits when the parent
   is gone (`:181-191`). The test pins the parent pid as on Windows
   (`fake-parent-lifecycle.test.ts:6`).
8. It imports nothing, because tests copy it out of the repository
   (`fakes-self-contained.test.ts:1-44`).
9. It does not send `fs/*` or `terminal/*` requests.
10. Its waiting prompt, open permission, open question and stream are global
    slots (`:573-589`). Two sessions in one fake process cannot both wait.
    At `54a74441f` the slots are `:586-603`, and a new global flag
    `permissionPriorSent` (`:587`) sends the updates of the knob
    `FAKE_ACP_PERMISSION_PRIOR_UPDATES` one time for each process (changed
    in v0.1.190).

## 4. The data

### 4.1 Config and support

- `AcpConfig {cli, fullAuto, workspace?, steer?}` (`core.ts:89-92`). The
  config of an instance also has `environment` and `displayName`.
- `AcpSupport` (`core.ts:95-276`): about 70 optional fields. The groups:
  - identity: `driverKind`, `displayName`, `access`, `models`,
    `defaultCli`, `install`, `cliVersion`, `minNodeVersion`.
  - spawn: `spawnArgs`, `spawnFingerprint`, `resolveCommand`,
    `credentialEnv`, `transformEnv`, `applyTurnEnv`, `shareProcess`,
    `restartOnMcpChange`.
  - sign-in: `pickAuthMethod`, `authFailure`, `isAuthenticated`,
    `requireAuthenticationBeforeSpawn`, `deviceSignIn`, `browserSignIn`.
  - session: `resumeMethod`, `closeBeforeLiveLoad`, `sessionSetupTimeoutMs`,
    `selectModel`, `fallbackModel`, `configureSession`,
    `sessionScopedApproval`.
  - stream: `updateFilter`, `permissionRequest`, `questionRequests`,
    `steer`, `backgroundWork`, `resendsReasoningReply`.
  - errors: `classifyError`, `promptUnreachedModel`, `limitFacts`,
    `describeAccountError`, `stderrFailure`.
- `createAcpDriver` throws when `sessionScopedApproval` is set without
  `configureSession` (`core.ts:314-316`).

### 4.2 State in memory

- For each turn, `AcpTurn` (`turn-state.ts:18-46`): the turn id, the flags
  `settled`, `promptSent`, `stopped`, `cancelling`, the text so far, the
  usage peak, the open cards, the running tools, the ended tool ids, the
  interrupt timer and the steering. At `54a74441f` it is
  `turn-state.ts:21-57`, and it has three more fields: `ownScreenToolIds`
  and `ownScreen` for the app's own screenshots, and `toolDetails`, the
  record of the tool calls of the turn (`:46-51`) (changed in v0.1.190).
- For each thread, `AcpSession` (`turn-state.ts:48-80`, `:59-93` at
  `54a74441f`): the child, the host,
  the link, the folder, the contract key, the MCP key, the session id, the
  last session result, the idle timer, `appliedConfig`, the stderr tail, the
  current turn, the commands, the launch model.
- For each host: `initResult` and `authenticated`, shared by all sessions of
  the process.
- For each driver instance: `active`, `sessions`, `retiring`,
  `backgroundEnds`, `sessionAllows`, `brokenSessions`, `hosts`
  (`core.ts:376-523`).
- `sessionAllows`, `brokenSessions`, `AppliedConfig` and the fork map of
  OpenCode (`opencode-background.ts:17`) are lost at a restart.

### 4.3 What is stored

- The native protocol log: `NATIVE_DIR/<threadId>.ndjson`, mode 0600, each
  line through `redactSecrets` (`server/drivers/native.ts:72`, `:92-94`).
  Picture data becomes `[image data: N base64 chars]` (`tool-log.ts:39-71`).
  Tool payloads are cut only when `sanitizeToolPayload` is set.
- The resume cursor leaves only in `session.started`. The host stores it.
- The model list of each instance: `DATA_DIR/providers/engine-models/<instanceId>.json`,
  fresh for 6 h (`model-catalog.ts`, `server/startup-model-catalog.ts:13-19`).
- The prompt receipt for each `[threadId, sessionId]` (storage not read).
- OpenCode: `DATA_DIR/providers/opencode/live-models.json` and a probe folder
  that is its own git repository (`opencode-model-refresh.ts:41-50`,
  `opencode-probe.ts:62-103`).
- The config keys of OpenCode: `opencodeGo.apiKey` and
  `opencodeGo.providerKeys`, at most 20, write-only to the UI
  (`server/config.ts:349-350`, `:820-860`).

### 4.4 Files of the person that adapters read or write

| Adapter | Reads | Writes |
|---|---|---|
| OpenCode | `auth.json`, `~/.config/opencode/*` (folder rule), its log | `opencode.json` (local inject, API key, no mode. 0600 at `fa1a92378`, `9d238a0a2`, changed after v0.1.187) |
| Qwen | `~/.qwen/settings.json`, debug log | `settings.json` (API key in `env`, mode 0600). A file that does not parse becomes `{}` |
| Droid | `~/.factory/settings.json`, auth files | `settings.json` `customModels` with `apiKey`, no mode. 0600 at `fa1a92378` (`9d238a0a2`, changed after v0.1.187) |
| the xAI CLI | `config.toml`, `.grok/config.toml` from the folder up to `/` | `config.toml`: `follow_up_behavior` each turn (atomic, 0600), local inject block with `api_key` (no mode) |
| Kimi | token files, `config.toml` | `config.toml` provider with `api_key`, no mode. Sign-out deletes the token files |
| Hermes | `~/.hermes/.env`, `config.yaml` | `config.yaml` provider with `api_key`, no mode. 0600 at `fa1a92378` (`9d238a0a2`, changed after v0.1.187) |
| Cline | `providers.json` | none. It copies the saved key into `CLINE_API_KEY` (`cline.ts:129`) |
| Mistral Vibe | `whoami_cache.json`, keychain | sign-out deletes them and edits `.env` (0600) |
| Copilot | `~/.copilot` | deletes its own discovery sessions |
| Command Code | `auth.json` | deletes its own discovery session files |
| DeepSeek, Devin, Kiro, Gemini, Cursor | sign-in files | none |

## 5. The UI

The ACP core has no UI of its own. The UI shows ACP engines through the
shared engine screens.

1. **The model picker.** `ModelPicker.tsx` (not read) lists the models that
   discovery found.
   - The thinking row shows only when `capabilities.modelVariants` is true
     (`model-picker-reasoning.ts:21`, `:31`). Variant ids are opaque. The
     picker uses the variants of the session only when the instance and the
     model match.
   - While a bot works, the menu is locked, except the thinking row, which
     applies from the next message. The text: "Reasoning level applies from
     the next message" and "Stop this bot's turn before changing its model"
     (`ModelPickerBusyMenu.tsx`, `en.json:3492-3494` at `54a74441f`).
   - The default label of a custom engine is "Agent default", with the hint
     "the agent keeps its session or configured setting"
     (`CustomAcpModelPicker.test.ts:158-169`).
2. **The browser sign-in** (`EngineBrowserSignIn.tsx`, for Mistral Vibe):
   - states: a start button, a spinner, "waiting" (a poll of the status each
     2 s, the close time and Cancel), "succeeded", "cancelled", "expired",
     "failed", and an error with `role=alert`.
   - text: "Sign in to Mistral", "Finish the sign-in in the browser that
     opened…", "The sign-in window closes at {time}.", "Connected to
     Mistral. Your models are being refreshed." (`en.json:6454-6462` at
     `54a74441f`).
   - A browser sign-in from a phone or a remote caller is refused with 403
     (`routes/instances.ts:395-398` at `54a74441f`).
3. **The live check** (`EngineLiveCheck.tsx`): after an engine is ready, the
   UI sends one test message, with a limit of 120 s. Text: "Sending {name} a
   short test message…", "{name} is working", "{name} is connected but
   didn't answer a test message.", "Test again".
4. **Engine set-up** (`EngineSetup.tsx`, ranges only): a missing CLI, a
   sign-in, an update notice with a button or a command to copy.
5. **Cards.** The permission card maps the ACP kinds shell, edit, read and
   fetch to phrases (`ApprovalCard.tsx:130-135`). A request with no kind uses
   its `mcp__…` title (`:485-487`).
6. **Quiet notices** in the chat: "X hit a rate limit (HTTP 429) and is
   retrying (attempt 2). Next try in 20 s. It is still working."
   (`quiet-status.ts:393-427`). A stuck turn: "... sent nothing for 15 min
   with no tool running, so the turn was stopped as stuck. Send the message
   again to retry." (`core.ts:1314-1318`).
7. **The HTTP routes** (`routes/instances.ts`): `GET /api/instances`,
   `POST /api/instances/:id/(refresh-models|install|check|auth/*)`,
   `PATCH /api/instances/:id` (409 while a bot of that account works),
   `POST /api/cli-test` (10 s, `cli-probe.ts`).

`DESIGN.md` has no ACP section. Its rule "every state designed" applies
(`DESIGN.md:28-31`).

## 6. The tests

### 6.1 How the tests are built

- A test makes a driver with `createAcpDriver(support)` and a support with
  only the flags under test. Behaviour is switched by support flags, never
  by a driver name (`acp.test.ts:38-50`).
- No store fake and no host fake. `recordEvents(adapter)` collects events,
  and `until(pred, 10_000)` waits for one (`server/testing/events.ts:12-46`).
- The fake CLI is a real process. Some tests change the wire in flight with
  a spy on `procs.spawnCli`, or hold the kill with a spy on
  `procs.killCliTree` (`acp.test.ts:1149-1172`, `:2962`).
- Real timers with small values from env variables. Real sleeps of 450 ms
  and 800 ms (`acp.test.ts:2404`, `:2485`). Only `host.test.ts` uses a fake
  clock (`host.test.ts:96-111`).
- `server/testing/setup.ts:10-28` makes a new HOME for each test file and
  deletes `OMB_DATA_DIR`, `HERMES_HOME`, `CODEX_HOME` and
  `PI_CODING_AGENT_DIR`. The end-to-end tests build the env of the server
  from nothing with HOME set to the data folder.

### 6.2 What the tests guarantee

| Flow | Guarantee | Test |
|---|---|---|
| event order | `turn.started, session.started, content.delta, item.completed (text), item.started (tool), item.completed (tool), thread.token-usage.updated, turn.completed`. Each event has the turn id. The planted secrets do not appear | `acp.test.ts:437-467` |
| text and tools | each text block is complete before the next tool. Each message has its own id | `acp.test.ts:1083-1114` |
| env | the child has no key of another provider and no control-plane key | `acp.test.ts:1248-1276` |
| busy | a second `sendTurn` on a thread rejects "already running" | `acp.test.ts:2320-2327` |
| stop | a stop before the prompt, and a stop answered with `end_turn`, give `ok: true, "cancelled"` | `acp.test.ts:2338-2361` |
| stop that the engine ignores | the shared process is killed. The stopped turn is `"cancelled"`. The turn of the other thread fails | `shared-process.test.ts:272-295` |
| confirmed close | a stop takes at least 5.5 s, and the process stays | `shared-process.test.ts:314` |
| kill fails | the turn fails "could not be ended" | `shared-process.test.ts:339` |
| shared process | 3 threads, 1 process, 3 sessions, 1 `initialize`. A folder is never given to two threads. A process that ends gets no new session | `shared-process.test.ts:95-181` |
| admission | asked one time for each process or session. A refusal gives `TurnNotStartedError` and no spawn | `shared-process.test.ts:358` |
| idle | a stall after text ends `rpc_error`, "no tool running", "Send the message again to retry.", `stalled: true` | `acp.test.ts:2569-2584` |
| idle while busy | a turn that waits for an approval, or runs a slow tool, does not expire | `acp.test.ts:2399-2420` |
| sleep | 30 min of sleep does not count. The stall comes after 5 min awake | `host.test.ts:96-111` |
| setup that never answers | `session/new` with a limit of 500 ms ends `ok: false` in 5 s | `turn-health.test.ts:37-52` |
| load | a load refusal never makes a new session. A missing session is rebuilt from the recovery text | `acp.test.ts:2750-2810` |
| model | a model that the session does not offer fails before the prompt. A switch that does not stick fails "did not switch" | `acp.test.ts:2682-2717` |
| permission | one card, allow gives `"allowed-once"`, deny gives `"rejected"`. A stale id gives `"unavailable"` | `acp.test.ts:1632-1665`, `:2098-2113` |
| permission card text (v0.1.190) | a request with only an id shows the earlier command as its summary, with the tool `tool`. A `null` field keeps the earlier value. The request's own fields win. An MCP name, a command grant or a sandbox flag never comes from an earlier `tool_call`. A question keeps its text. A new `tool_call` with the same id starts again. The next turn does not know the calls of the turn before | `acp.test.ts:1698-1762`, `tool-call-details.test.ts:4-27` |
| startup recovery | a transient error on `session/new` rejects with `TurnNotStartedError` and no terminal events. A stall after the prompt is never recovered | `acp.test.ts:2956-3066` |
| exit | exit 134 gives the plain words and the masked tail | `acp.test.ts:2390-2397` |
| reply quality | 14 adapters, 13 reply cases: no text lost, doubled or glued | `live-reply-matrix.test.ts:36-75` |
| approvals | 7 adapters, full, auto and ask on one thread | `approval-matrix.test.ts:35-124` |
| one retry | an internal error on a prompt retries one time in a new process and does not send the first text again | `acp-recovery.e2e.test.ts:10-113` |
| custom adapter | a blank `cli` throws the hint. The command is kept as written. The display name is in the errors. Keys of other providers are removed | `custom.test.ts:16-122` |

### 6.3 What no test covers

- Updates that arrive after a cancel or after the prompt result. The knob
  `FAKE_ACP_LATE_UPDATE` exists, but no core test uses it.
- `session/load` that never answers (120 s), `initialize` that never answers
  (300 s).
- Lines on stdout that are not JSON, partial lines, very long lines.
- An `EPIPE` on stdin, and a pooled process that dies between turns.
- Two instances that share one engine home.
- The test "interrupt settles a hung turn" checks only the event type
  (`acp.test.ts:2329-2336`).

## 7. Ours compared

**What we have.** `crates/bot-engine/src/lib.rs` (ours) has one line. Step
3 adds the `Driver` trait. No `acp` module exists. `docs/threat-model.md`
(ours) does not exist. The plan says to write it before step 9.

**What we plan.** Step 9 builds the module `bot-engine::acp`: a generic
core, a fake ACP CLI for tests, then one adapter. Done when a test runs a
turn with the fake CLI (`docs/plan/README.md` step 9). `comparison.md`
(ours) lists the crate `agent-client-protocol` 5 for the ACP driver and the
permission broker. The reference project has no ACP SDK. It writes JSON-RPC
by hand (`host.ts`).

| Part | Reference | Ours (step 9) |
|---|---|---|
| Protocol client | `core.ts` (1573), `host.ts` (388) | `bot-engine::acp` core |
| Adapter contract | `AcpSupport`, about 70 fields (`core.ts:95-276`) | an adapter trait, not designed |
| First adapter | 18 adapters | one. The custom adapter is the smallest (`custom.ts`, 55 lines) |
| Fake engine | `server/testing/fake-acp-cli.ts` (1954), env knobs, global slots | a fake ACP CLI binary for tests. P63 asks for a typed script file |
| Process start and stop | `procs.ts`, `engine-stop.ts` | engine-process-lifecycle research. P41 asks for a Windows test |
| Env | deny-list (`core.ts:339-354`) | P61: an allow-list |
| Busy | `active.has` checked two times, around an await | P54: a typed refusal, a slot taken before the first await |
| Stop | ignores the turn id (`core.ts:1534`) | P53: the stop takes a `TurnId` |
| Waits | the prompt has no hard limit, the idle limit can grow with no end | P6: each wait has a limit and a reason |
| Approval mapping | each adapter in its own way, some not confirmed (section 3.15) | step 10. One pure function in `bot-core` (changelog section 7) |

## 8. Where we can be better

Each point has its reason. "Problem" names a theme of `changelog.md`
section 5.

1. **Start an engine process from an allow-list of env variables, with a
   home folder of the app.** Reason: problems "The person's own engine
   config reaches the bots" and "A secret in the wrong place". The core
   copies all of `process.env` (`core.ts:339-354`) and keeps the HOME of the
   person (`engine-homes.ts:1-3`). So the engine reads the config, the MCP
   servers, the plugins and the instruction files of the person. OpenCode
   turns off only the Claude instruction file (`opencode-go.ts:718`) and
   project config in the app folders (`:722`). The xAI CLI reads
   `.grok/config.toml` from each folder up to `/` (`grok.ts:298-302`). This
   extends P61 with the home folder.
2. **Never write into the config files of the person.** Reason: problems
   "A secret in the wrong place" and "A file written over after a failed
   read". For a local model server, six adapters write a plain API key into
   the config of the person. Five set no file mode (`opencode-go.ts:416`,
   `droid.ts:88`, `grok.ts:250`, `kimi.ts:455`, `hermes.ts:84`). At
   `fa1a92378` only two set no mode: Kimi and the xAI CLI (`kimi.ts:456`,
   `grok.ts:251`, commit `9d238a0a2`) (changed after v0.1.187). Qwen keeps
   `{}` when the file does not parse and then writes it (`qwen.ts:109-114`,
   `:146`). With a home folder of the app (point 1),
   an adapter writes only into that folder, with mode 0600.
3. **One process for each thread in step 9, with no shared process.**
   Reason: problem "Busy and races between bots". On a shared process, a
   stop that the engine does not confirm kills the turns of the other
   threads (`core.ts:438-447`, test `shared-process.test.ts:272-295`). One
   bug of OpenCode made the folder rule necessary (`host.ts:145-148`). The
   reference project uses `shareProcess` only for OpenCode and Mistral Vibe
   (changed in v0.1.194: and the SDK coding engine, `server/drivers/grok-build/driver.ts:135`).
   It is an option for later, with its own test.
4. **A hard limit on the prompt, and a limit on the busy extension.**
   Reason: problem "A turn or a wait that does not end". The idle limit
   starts again with no end while a tool or a question is open
   (`host.ts:288`). A value of the env variable that is not valid turns the
   limit off (`quiet-status.ts:21-22`). The `Deadline` type of P6 makes a
   limit of zero impossible. A long tool gets a second, larger limit, as the
   watchdog of the host has (2 h, `index.ts:4926` at `54a74441f`).
5. **A maximum length for a line on stdout.** Reason: less risk with less
   code. `host.ts:165-182` keeps the buffer with no limit. The discovery
   client and the browser sign-in have limits (1 MiB for each line, 8 MiB
   in all, `custom-model-catalog.ts:14-15`, `browser-auth.ts:14-15`). A
   line codec with a maximum length gives this with no extra code.
6. **The fake keeps its state for each session, and reads one typed
   script.** Reason: the global slots (`fake-acp-cli.ts:586-603` at
   `54a74441f`) prevent a
   test of two waiting sessions. About 100 env knobs grow with each engine.
   At `54a74441f` one more knob keeps its state in one more global flag
   (`fake-acp-cli.ts:46-47`, `:587`) (changed in v0.1.190).
   This extends P63. The smallest useful set, ranked by use in the tests:
   - line framing, with `-32601` for an unknown method
   - `initialize` with switchable capabilities
   - `session/new`, `session/load` and `session/close`
   - a prompt with a text reply, a stream script, a tool call with planted
     secrets, and usage
   - `session/cancel` with an "ignore" switch
   - failure knobs: hang on a marker, crash in the prompt, error after
     text, a startup failure
   - one permission request
   - an append log of `{pid, method, sessionId}`
   - an orphan watch.
7. **The first adapter is the custom adapter.** Reason: less code. It is 55
   lines with no sign-in and no engine bug (`custom.ts:18-34`). Its test
   drives the fake (`custom.test.ts:81-101`). It tests the core, not an
   engine. Model discovery (`custom-model-catalog.ts`, 300 lines) can be a
   later pull request, because the static `agent-default` model works alone
   (`resolveModelsOnCreate: false`).
8. **The approval mode is confirmed from the reply, for each adapter.**
   Reason: problem "The approval model changed". Devin and Antigravity check
   the echoed value and fail the turn when it does not stick. Kiro, Droid
   and Command Code do not check it (section 3.15). At `fa1a92378`, Kimi
   and Mistral Vibe fail the turn when the engine rejects the mode
   (`kimi.ts:597-598`, `mistral-vibe.ts:213-222` at `54a74441f`) (changed after
   v0.1.187). A person's own default
   mode "must never skip the app's approvals" (`command-code.ts:26`).
9. **Answer each request of the engine, also between turns.** Reason:
   problem "A turn or a wait that does not end". The reference project does
   this (`core.ts:525-532`, `:572-575`), and `comparison.md` already lists
   it. We keep it, and a fake test checks it.
10. **A turn needs an explicit folder.** Reason: a security risk. With no
    folder, a bot runs in the home folder of the person
    (`core.ts:880`). This goes into `docs/threat-model.md`.
11. **The stop uses the turn id.** Reason: P53 at `core.ts:1534`. The line
    moved, the behaviour did not. At `eb9059671` the reference does this
    (`core.ts:1493`, `52e796a492`). We follow it (changed in v0.1.193).
12. **Clean tool payloads in the log for each engine.** Reason: problem "A
    secret in the wrong place". Only Antigravity sets
    `sanitizeToolPayload` (`antigravity.ts:223` at `54a74441f`). The other engines log the
    full tool input and output after pattern redaction only.
13. **A capability flag, not a list of driver names.** Reason: an
    `AGENTS.md` rule. `COMMAND_ALLOWLIST_DRIVERS` lists ACP driver kinds
    (`index.ts:1071-1073` at `54a74441f`), and `variantLabel` tests `opencodeGo` by name
    (`model-picker-reasoning.ts:14-15`).
14. **Module caches keyed by the instance, not by the CLI path.** Reason:
    problem "Busy and races between bots". OpenCode keys its catalog cache
    by the CLI path (`opencode-go.ts:55-62`). Two instances with different
    keys share it.
15. **The changes of v0.1.195.** The plan file has P1430 to P1432: a
    contract test for each optional hook, and no hook without a user or a
    test (P1430); the telemetry opt-out names from one table of the core
    (P1431, follows the reference); the quiet hints as data of the adapter
    (P1432, follows the reference). Reasons: items 3 to 5 of "Changes up to
    `26a102f16` (v0.1.195)".

### The problems of `changelog.md` section 5 in this feature

| Problem | Here | Evidence |
|---|---|---|
| A turn or a wait that does not end | yes | No hard limit on the prompt. The idle limit starts again with no end while busy (`host.ts:288`). An invalid env value turns it off (`quiet-status.ts:21-22`). Admission, the model read and `isAuthenticated` have no limit (`core.ts:858`, `:886`, `:970`). Fixes: the quiet watch with sleep detection, the 5 min "no signs" stop, the 2 min usage limit stop, `loadReplayQuietMs`, the 2 s prompt completion |
| Sign-in to an engine, and engine CLIs that change | yes | Each adapter reads the private storage of its CLI. Comments name many exact CLI versions. No minimum version at a turn (`version-probe.ts:20-31` not called). At `eb9059671` the Antigravity adapter refuses a runtime older than 1.5.1, and Kimi finds a lost sign-in by its token file (changed in v0.1.193). Fixes: `cliVersion` finds a wrong program, a temporary sign-in failure is not "signed out" (`grok-signals.ts:55-59`), the updater checks `initialize` before a switch |
| "Busy" and races between bots | yes | A cancel timeout kills the turns of other threads on the process (`core.ts:438-447`). Awaits between the busy checks (`core.ts:868`, `:973`). OpenCode caches by CLI path. Fixes: the folder rule (`host.ts:145-148`), routing by session id, a hold of 6 s after a stop (`index.ts:4968`) |
| The person's own engine config reaches the bots | yes | The deny-list env and the HOME of the person (`core.ts:339-354`, `engine-homes.ts:1-3`). Cline copies the saved key of the person (`cline.ts:129`). OpenCode reads the global config of the person (`opencode-go.ts:543-584`) |
| A secret or an access right in the wrong place | yes | Plain keys of a local model server in the config of the person, no mode (`opencode-go.ts:416`, `droid.ts:88`, `grok.ts:250`, `kimi.ts:455`, `hermes.ts:84`). At `fa1a92378` only Kimi and the xAI CLI (`9d238a0a2`) (changed after v0.1.187). Full tool payloads in the native log. Fixes: the stderr tail masks, the env hash in the contract key, failure messages never show CLI output. At `54a74441f`, a screenshot of the app's own computer or browser tool no longer goes into the chat reply, for an engine that names the call `mcp__<server>__<tool>` (`tool-items.ts:26`) (changed in v0.1.190) |
| A file written over after a failed read | yes | Qwen keeps `{}` after a parse error and writes it, on the local model path (`qwen.ts:109-114`, `:146`) |
| State lost at a restart or a crash | partly | `brokenSessions`, `sessionAllows` and the OpenCode fork map are in memory only |
| One slow or stuck part blocks the others | partly | One stop on a shared process ends the turns of other threads |
| The size of the tool list of one turn | yes | One retry with fewer tools at a refusal (`core.ts:1384-1388`). OpenCode counts 24 tools of its own (`opencode-go.ts:709`). Kimi caps a schema at 12000 bytes (`acp.test.ts:1553-1582`) |
| Memory and the number of processes | yes | 6 sessions and 12 in the life of a shared process. A refused start counts as `EAGAIN` (`host.ts:206-210`). Admission for each process and session |
| Process control on Windows | partly | The fake has an orphan watch with the parent pid pinned (`fake-parent-lifecycle.test.ts:6`). Names compared without case (`credential-env.ts:48-55`). The stop helpers belong to engine-process-lifecycle |
| A feature added, then removed or reversed | yes (v0.1.195) | Two adapters removed in v0.1.194 (`08555d2757`). Eleven hooks keep their code paths with no adapter and no test (item 3 of "Changes up to `26a102f16`"). The removed adapters were the only users of the question methods and of the native tool scope (`core.ts:98`, `:852-853`) |
| Tests that fail by chance | yes | Real timers and real sleeps of 450 and 800 ms (`acp.test.ts:2404`, `:2485`) |
| The approval model changed | yes | Each adapter maps the level in its own way. Five do not confirm it (section 3.15). At `54a74441f`, the card text reads the earlier updates of a call, but each input of a decision reads the request alone. The first version also fed the tool name, and a second commit took it back two hours later (`6e082e4cb`, `a52947e7b`). A request with only an id has no input, so the answer with no card does not see an earlier command (`core.ts:587`, `permission-command.ts:58-61`, `:69-74`) (changed in v0.1.190) |
| Usage and cost numbers corrected | partly | OpenCode cache reads are added to input unless the total has them (`acp.test.ts:1198-1246`). `turn.completed` has `cost: null` |
| The same work done or delivered two times | partly | A "steered" or "indeterminate" text is stored and not sent again (`index.ts:7194` at `54a74441f`). The retry after an internal error does not send the first text again (`acp-recovery.e2e.test.ts:101-107`) |

## 9. Not verified

- The internals of `spawnCli`, `killCliTree`, `engine-stop.ts` and the bot
  box: which env names the box passes, and whether the box changes HOME.
  Engine-process-lifecycle covers them.
- Where the prompt receipt is stored (`server/prompt-split.ts`), and how
  long a learned tool limit lasts (`tool-count-limit.ts`).
- Whether the config file that holds `opencodeGo.apiKey` is encrypted.
- How Mistral Vibe gets the approval level. Its header names `mode`, but the
  adapter sets nothing. At `fa1a92378` it sends `session/set_mode ask` on
  each session (`mistral-vibe.ts:209-224` at `54a74441f`) (changed after
  v0.1.187).
- Whether a change of the approval level of Qwen starts a new process
  (approvals are on argv, so it is probable).
- The default time limits of the device sign-in controller
  (`server/drivers/device-auth.ts`), seen only at a few lines.
- Whether a hard timer and an idle timer of one host request can both stay
  armed after the request settles (`host.ts:269-292`).
- `MAX_QUESTIONS` is 6, from a test message (`cursor.test.ts:602`).
- The claims of `docs/cursor.md` about Windows `.ps1`, a fallback to one
  permission for each question, and the Cloud install.
- Which WebSocket events carry ACP cards, beyond `broadcast({kind:
  "config"})`.
- `ModelPicker.tsx`, `EnginesSettings.tsx`, `QuestionCard.tsx` and
  `ApprovalCard.tsx` were not read completely.
- OpenCode 2 keeps sign-ins in its own database (`docs/opencode-go.md:78-80`).
  The spawn fingerprint reads only `auth.json`, so a sign-in change on
  OpenCode 2 may not start a new process. Not tested.
- From the update to `54a74441f` (v0.1.190), not run:
  - which ACP engines name an MCP call `mcp__<server>__<tool>`. For an
    engine that does not, the app's own screenshots still go into the
    reply.
  - whether an Antigravity bot with a computer now starts a new process in
    each turn (a new bearer for the computer in each turn, with
    `restartOnMcpChange`).
  - whether a current caller reaches the answer with no card
    (`core.ts:587`) with a request that has only an id.
  - that "for this session" is not kept for a request with no input when
    the engine offers no `allow_always`.
  - the `acp.test.ts` lines of section 2 and the sizes of section 2 are
    still those of `ed8cb7278`. The `fake-acp-cli.ts` lines other than
    the global slots and the new knob are not mapped to `54a74441f`.
- The update to `26a102f16` (v0.1.195):
  - The turn and idle limits that apply to the SDK coding engine. Its
    bridge has none of its own. The limits of the core were not read again
    for it.
  - Whether the SDK of that engine can turn off its own image tool.
  - Kimi, OpenCode, Droid, Hermes and Qwen lines that this file keeps as
    the remaining examples were not checked again at `26a102f16`.
