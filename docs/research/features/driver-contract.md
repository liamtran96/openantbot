# The driver contract of the reference project

Read on 2026-11-23 for step 3 of [`../../plan/README.md`](../../plan/README.md)
(the `Driver` trait, capability flags and a fake driver, crate `bot-engine`).
The reference project was at commit `d6660e2`. The section "Changes up to
`fa1a92378` (after v0.1.187)" is at commit `fa1a92378` (2026-11-30). The
section "Changes up to `54a74441f` (v0.1.190)" is at commit `54a74441f`
(2026-12-01, the tag v0.1.190), and so is each statement marked "changed in
v0.1.190". Updated on 2026-12-05 to commit `26a102f16`, the tag
v0.1.195. The section "Changes up to `26a102f16` (v0.1.195)" reads the
range `eb9059671..26a102f16`. Updated on 2026-12-06 to commit
`2bd09a761d`, the tag v0.1.197. The section "Changes up to `2bd09a761d`
(v0.1.197)" reads the range `26a102f16..2bd09a761d`, with lines at
`2bd09a761d`. Updated on 2026-12-06 (batch 23) to commit `68e42e6e61`,
the tag v0.1.198. The section "Changes up to `68e42e6e61` (v0.1.198),
batch 23" reads the range `2bd09a761d..68e42e6e61`, with lines at
`68e42e6e61`. Updated on 2026-12-08 (batch 25) to commit `551b3a887f`,
the `main` of the reference after v0.1.199. The section "Changes up to
`551b3a887f` (v0.1.199 and after)" reads the owned commits of the process
group in `741b0e8684..551b3a887f`, with lines at `551b3a887f`. Updated on
2026-12-11 (batch 26) to commit `3597bf62b6`, the tag v0.1.201. The
section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" reads the
owned commits of the process group in `551b3a887f..3597bf62b6`, with lines
at `3597bf62b6`. The statements that it makes wrong end with "(changed in
v0.1.201)". All paths
are in the reference project. Nobody opened its `enterprise/` directory.

This file replaces the short note from before batch 1. It keeps sections 1
and 5 of that note (the three layers, and how the server uses the contract),
checked again at `d6660e2`. Other research files already cover parts of this
feature. This file does not repeat them:

| File | What it covers | What this file adds |
|---|---|---|
| [`newer-config-unavailable.md`](newer-config-unavailable.md) | The registry, shadows, the six wrappers, the config | The contract of `create` and `decodeConfig`. That `dispose` and `disposeAll` have no limit. The client view of the flags (section 5) |
| [`event-bus-fold.md`](event-bus-fold.md) | The bus, the log, the fold | The terminal events of each driver, and the events that come before `sendTurn` returns |
| [`chat-streaming.md`](chat-streaming.md), [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md) | The chat driver | The chat driver only as one of five implementations of the contract, for comparison |
| [`queue-and-steer.md`](queue-and-steer.md) | Steer and the queue | Three new facts: a Codex question answer that reports "indeterminate" as "answered" (`server/drivers/codex-questions.ts:35-40`), a 409 with no stored row after "steered" (`server/index.ts:7211-7216`), and Claude "steered" on a pipe write (`server/drivers/claude.ts:1796-1815`) |
| [`chat-turns.md`](chat-turns.md) | One turn from send to reply | The busy check in each driver, and the race behind it |
| [`../turn-flow-comparison.md`](../turn-flow-comparison.md) | The events of the chat driver, in order | The same flow in the other four drivers: when `sendTurn` returns, the busy check, the stop outcome of each driver, and the waits with no limit |

## 1. In short

The reference project runs about 31 kinds of AI engine behind one interface.
A **driver** is the code for one kind of engine (for example the Claude CLI,
Codex, or an engine that speaks ACP). The server never talks to an engine
directly. It calls the methods of the driver contract, and it receives
events. Our step 3 builds the same thing in Rust: the `Driver` trait in
`bot-engine`.

Terms used in this file:

- **The contract**: the TypeScript interfaces in `server/contracts.ts`. Line 1
  says that they are ported from an upstream design "with Promises for Effect
  and listeners for Stream".
- **Driver, instance, adapter**: the three layers of the contract.
  - `ProviderDriver` (`contracts.ts:640-657`) is one kind of engine. It decodes
    a config and creates instances.
  - `ProviderInstance` (`contracts.ts:597-632`) is one configured engine, for
    example "Claude (work)". It has the models, a status read (`snapshot`) and
    `dispose`.
  - `ProviderAdapter` (`contracts.ts:253-364`) runs turns. It has the
    capability flags, `sendTurn`, `interruptTurn`, `respondToRequest`, an
    optional `steer`, `hasSession`, `stopAll` and `onEvent`.
- **A turn**: one request to the engine and all its work until the reply
  ends. A thread has at most one turn at a time (section 3.3).
- **A capability flag**: a field of `adapter.capabilities`
  (`contracts.ts:255-310`). The server reads it to decide what the engine can
  do, for example `queueing` (it can take a steer) or `effortLevels`.
- **Steer**: text that the person sends while a turn runs, given to the
  running turn. The result is `steered`, `refused` or `indeterminate`
  (`contracts.ts:324-329`, `:382`).
- **A request**: a question from the engine to the person, for permission
  for a tool or for an answer. The driver emits `request.opened`. The server
  answers with `respondToRequest`.
- **ACP**: Agent Client Protocol, JSON-RPC over the standard input and output
  of an engine CLI. One shared driver core (`server/drivers/acp/core.ts`)
  serves 18 engines.
- **A shadow**: what the registry keeps for an instance that it cannot
  create. It has no adapter. The UI shows it as "unavailable".
- **The fake driver**: `server/testing/fake-driver.ts`, a driver in memory for
  the registry and bus tests.
- **The fake engine**: `server/testing/fake-claude-cli.ts`, a program that acts
  as the Claude CLI. Environment variables script it. Release v0.1.71 made it
  scriptable (commit `cf838aae3`: "scriptable fake engine tool calls and
  FAKE_CLAUDE passthrough").

**The main findings.**

1. The contract has no flag for streaming, interrupt or approvals.
   `interruptTurn`, `respondToRequest` and `onEvent` are mandatory for each
   driver (`contracts.ts:311-334`). The 26 flags are about mounts of tools,
   images, effort, steer, resume and guests. Our plan (PR 3.2 and PR 3.5)
   names flags that the reference does not have.
2. The methods do not mean the same thing in each driver.
   - `sendTurn` returns after the prompt is written (Claude), before the
     process starts (Codex), or after the handshake (pi).
   - `interruptTurn` ignores the turn id in four of five drivers. Only the
     chat driver checks it (`server/drivers/openai-chat.ts:961-966`).
   - A stop ends as `ok: true` "cancelled" in pi and ACP, and as `ok: false`
     "interrupted" in Claude.
3. Each driver refuses a second turn on a thread with the same untyped
   `Error("a turn is already running on this thread")`. In Claude and ACP,
   awaits come between the check and the write of the busy state. Only the
   claim of the host, made before its first await, prevents a race.
4. The contract says that behaviour is gated by flags. But the code has
   about 22 decisions by driver name, and two tables by driver name: one for
   resume (`server/runtime/capabilities.ts:17-49`) and one for approval levels
   (`packages/phone-protocol/src/approval-mode.ts:22-45`).
5. Some parts of the contract are dead. No code constructs `ProviderError`.
   No code reads the one mandatory flag, `sessionModelSwitch`. `hasSession`
   and `stopAll` have no caller in the host.
6. No contract test runs against all drivers. The fake driver returns the
   same turn id, `"fake-turn"`, for each turn and emits no event
   (`fake-driver.ts:79`).

## Changes up to `fa1a92378` (after v0.1.187)

This file was read at `d6660e2` before. The commits from `d6660e2` to
`238f2c67e` are not read yet. This section reads the net
`git diff 238f2c67e fa1a92378`. All lines are at `fa1a92378`. The types and
methods of the contract did not change: `server/contracts.ts`,
`server/runtime/capabilities.ts`, `server/drivers/acp/capabilities.ts` and
`server/drivers/acp/core.ts` have no diff in this range. Two commits of
another worktree change drivers, but not the contract. `83d9c9c67` starts
Muse Code through the shared launcher `spawnCli`, not through `cmd.exe /d
/c` on Windows (`server/drivers/muse-code.ts:293`). `9d238a0a2` writes the
engine config files of Droid, Hermes and OpenCode Go with mode 0600, and
sets the mode again on a file that exists
(`server/drivers/acp/opencode-go.ts:456-461`).

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The ACP core has a new stop reason, `tool_call_fragment`. A turn that ends with `end_turn` gets it when all of these are true: the person did not stop it, the reply is not only an error body, no tool runs or ended in the turn, and the reply text ends on tool-call markup. The markup is `</parameter>`, `</invoke>` or `<tool_call>` in lower case, or an open `<parameter` with an optional `name=`. An odd count of code fences means a cut-off example, so the check does not apply. The turn ends `ok: false` with the notice "{provider}'s reply ended on a tool call it never ran, so the turn was not completed." The reply text still shows. The check comes before `empty_turn` and `ended_after_tools`. No other server file names the stop reason. Commits of another worktree | `7d44583f8`, `712b7a455` | after v0.1.187 | `server/drivers/acp/turn-state.ts:139-148`, `:155-170`; `server/chat-notices.ts:94`; `src/locales/en.json:10317`; test `server/drivers/acp/turn-state.test.ts:128-129` | 3.8 |

## Changes up to `54a74441f` (v0.1.190)

This section reads the range `fa1a92378..54a74441f`. The commit
`54a74441f` is the tag v0.1.190, of 2026-12-01. Each commit of the range is
in v0.1.190. The body of this file was read at `d6660e2`, and the section
"Changes up to `fa1a92378`" read `238f2c67e..fa1a92378`. So the commits
from `d6660e2` to `238f2c67e` are still not read. They belong to the
catch-up batch. Each line number in this section is at `54a74441f`. The
numbers of the problems follow the order of the table in section 5 of
[`changelog.md`](../changelog.md): #1 is "A turn or a wait that does not
end", and #17 is "The updater loops, sticks or breaks the window".

The methods and the flags of the contract did not change:
`server/runtime/capabilities.ts`, `server/drivers/acp/capabilities.ts`,
`server/harness/registry.ts`, `server/drivers/builtIn.ts` and
`server/testing/fake-driver.ts` have no diff in the range.
`server/contracts.ts` has a small diff (item 6). Five readers read the
commits of this range for six research files (`.research/` of this
worktree). Items 2, 5 and 6 come from commits that no reader owned. The
writer of this section read their diffs.

1. **The text of a permission card comes from the earlier tool-call
   updates of the turn.** ACP lets `session/request_permission` carry only
   the id of the call. Mistral Vibe 3.1.2 sends only the id, and Kimi Code
   2.4.1 leaves out `kind` and `rawInput`
   (`server/drivers/acp/tool-call-details.ts:1-4`). So the card read "tool"
   with no command. Now each turn keeps the fields of each tool call by its
   id, at most 256 calls (`tool-call-details.ts:5-6`, `:11-32`;
   `acp/core.ts:753`, `:771`, `:1023`). The summary of the card and its
   `Reason:` line read that record, with the fields of the request on top
   (`acp/core.ts:592`, `:603-604`). The tool name, the shell grant, the
   sandbox flag and the session key read the request alone (`:593`,
   `:600-602`, `:677-680`). A question keeps its own text (`:592`).
   - Commits: `6e082e4cb` and `a52947e7b` (net result). The tool name does
     not read the record, because it drives the automatic verdict, saved
     grants and the decision log (commit text of `a52947e7b`).
   - Sections it changes: 3.6. Item 1 of 3.6 now has the lines at
     `54a74441f`.
   - Problems: it fixes, in part, #4 (sign-in to an engine, and engine CLIs
     that change). It touches #9 (the approval model changed) by design: no
     decision changes.
   - Open risks, from the code, not run:
     - A request with no `rawInput` passes the safety floor on the path
       that answers alone, because `acpAnswersAlone` is true for an empty
       list (`acp/core.ts:587`; `server/drivers/permission-command.ts:58-61`,
       `:69-74`). Only the legacy `fullAuto` with no approval mode and the
       `allowsAlone` hook of Antigravity reach that path.
     - The card always offers "Allow for this session" (`acp/core.ts:684`).
       With no `rawInput` the operation key is null
       (`permission-command.ts:130-134`). So with no `allow_always` option
       of the engine, the driver keeps no grant (`acp/core.ts:593`, `:636`).
       The person chose "for this session", and the next call asks again.
2. **pi refuses a steer until pi accepts the prompt of the turn.** Before,
   a steer that reached a new pi process before its prompt started a run
   of its own. pi then refused the prompt as "Agent is already
   processing", and the queued turn was lost (the commit text). Now
   `steer` answers `"refused"` until the prompt is accepted, so the server
   keeps the words in the queue for the next turn.
   - Commit: `54588180f`.
   - Lines: `server/drivers/pi.ts:442`, `:538`, `:872`.
   - Sections it changes: 3.7 (steer), 3.10 (the steer row: pi still has
     20 s for its answer).
   - Problems: it fixes one case of #2 (the same work done or delivered two
     times, or lost). P64 asks for the same idea: report an outcome only
     when the engine confirms it.
3. **Antigravity starts a new process when its MCP bearer changes.** The
   session key holds the MCP servers with their tokens (section 3.3, step
   7). An adapter with `restartOnMcpChange` uses a pooled session again
   only when the session key is the same. Else the core closes the old
   session with `"contract"` and starts a new process (`acp/core.ts:945`,
   `:953-970`). The same flag stops a leaving process with `retireChild`
   (`:422`). Antigravity now sets the flag, because "session/resume in a
   live process keeps the MCP registrations it opened first"
   (`server/drivers/antigravity.ts:202-204`).
   - Commit: `be32e53f6`.
   - Sections it changes: 3.3 (step 8: for Antigravity a new token is now
     a new process).
   - Problems: it fixes one case of #4 and of #5 (a secret or an access
     right in the wrong place): an old bearer stayed in a live process. It
     can add to #12 (memory and the number of processes), because a
     bearer that changes each turn gives a cold start each turn. Inferred,
     not run.
4. **Codex: a conversation that another Codex process holds.** codex-cli
   0.167.0 takes a writer lock on a loaded thread across processes
   (`server/drivers/codex-errors.ts:15-17`). When `thread/resume` meets
   that lock, the driver rebuilds the conversation one time in a new
   session from the chat, with its own notice (`server/drivers/codex.ts:1280-1290`;
   `codex-errors.ts:164-169`). With no text to rebuild from, the turn fails
   with a fixed text on every route: the conversation "is open in another
   Codex app or process", and the app "did not stop the other run"
   (`codex-errors.ts:93`, `:142-144`). Also, an older Codex refuses
   `thread/inject_items` with a parse error "unknown variant", not with
   "method not found". That text now also gives "Update Codex and retry"
   (`server/drivers/codex-instructions.ts:123-124`).
   - Commits: `9a8edf9b2`, `8f34cdf1a`.
   - Sections it changes: 3.3 (a busy state outside our process), 4.4
     (Codex has its own error texts, and still does not call
     `engine-errors.ts`).
   - Problems: #7 ("busy" and races between bots): a race with another
     process, and the reference gives up the native thread. #2: the
     rebuild drops the tool results of the native session. #4: two CLI
     versions give two error texts for one missing method, so the code
     reads the words, not the error code.
5. **The retry rule reads a status number only where it is a status.**
   `classifyError` decides retry or stop from text (section 4.4). When the
   text names an explicit status (`(status N`, `HTTP N` or
   `API Error: N`), each other 400, 401, 402, 403, 404 or 422 in the text
   is hidden before the terminal patterns run. Without an explicit status
   the rule is as before.
   - Commit: `09800c87c`.
   - Lines: `server/drivers/retry.ts:63-79` (the terminal patterns),
     `:110-117`, `:200-227`.
   - Sections it changes: 4.4. The cited `retry.ts:188-214` is now
     `:200-227`.
   - Problems: no theme of section 5 names it. It is one more fix of a
     failure that the code finds by its words, which is row "Engine CLIs
     change" of section 7 of `changelog.md`.
6. **Three optional fields for one-shot calls.** `TextGenerationOptions`
   gets `threadId` (`server/contracts.ts:612`), `maxOutputTokens` (`:622`)
   and `finalTextOnly` (`:624`). The Claude driver passes
   `maxOutputTokens` to its one-shot call as `CLAUDE_CODE_MAX_OUTPUT_TOKENS`
   (`server/drivers/claude.ts:1783`, `:1939`). The comment of `recalled`
   now says that a transcript engine replays the recall block as sent, so
   the prompt cache of the provider keeps matching (`contracts.ts:131-133`).
   - Commits: `ce17166c5` (`threadId`), `0897f8978` (`maxOutputTokens`,
     `finalTextOnly`), `05f3a389a` (the comment).
   - Sections it changes: 3.1 (item 2, the one-shot calls). The lines of
     the contract moved; see the table below.
   - Problems: none of section 5.
7. **The fake engine gives no made-up usage for a failed title call.**
   A title call with no scripted reply now writes "fake title failed" to
   stderr and exits with 1 (`server/testing/fake-claude-cli.ts:558-561`).
   Before, it printed a result with a made-up usage and a cost of $0.01.
   The failed connection check still prints that made-up usage (`:534`).
   - Commit: `b57f40e4d`.
   - Sections it changes: 6 (the fake engine).
   - Problems: #13 (usage and cost numbers corrected), in a test fixture,
     and #10 (tests that fail by chance).
8. **The model picker.** A pick in a conversation now changes only that
   conversation, also for the owner (`src/components/ModelPicker.tsx:453`).
   The menu while a turn runs keeps its two lines
   (`src/components/ModelPickerBusyMenu.tsx:5-19`). The variant row is at
   `ModelPicker.tsx:67-69`, no effort levels hide the control at `:70-71`,
   and a pick while the bot works returns at `:450`.
   - Commit: `26032f807`.
   - Sections it changes: 5 (the lines only).
   - Problems: #6: the scope control "Apply model changes to" was styled
     three times in the range (`23469da11`, `6e7c59a5e`, `23c39f0ed`), then
     removed.

**Lines that moved.** The left column is the line that this file cites.

| File | Cited | At `54a74441f` | Where this file cites it |
|---|---|---|---|
| `server/drivers/acp/turn-state.ts` | `:139-148`, `:155-170` (at `fa1a92378`); 138 lines | `:148-157`, `:164-179`; 179 lines | "Changes up to `fa1a92378`" |
| `src/locales/en.json` | `:10317` | `:10441` | "Changes up to `fa1a92378`" |
| `server/contracts.ts` | `:40-49`, `:253-364`, `:255-310`, `:311`, `:382`, `:597-632`, `:640-657` (at `d6660e2`) | `TurnNotStartedError` starts at `:42`, `ProviderAdapter` at `:262`, its `capabilities` at `:264`, `sendTurn` at `:320`, `SteerOutcome` at `:395`, `ProviderInstance` at `:637`, `ProviderDriver` at `:684`; 709 lines | 1, 3.1, 3.4, 4.1, 4.4 |
| `server/drivers/retry.ts` | `:188-214` | `:200-227` | 4.4 |
| `server/drivers/acp/core.ts` | `:733` (the 15-minute limit of a permission) | `:668` | 3.10 |
| `server/tool-schema-profile.ts` | `:46` (`kimiAgent`) | `:54` | 8 (the table of problems) |
| `src/components/ModelPicker.tsx` | `:72-74`, `:75-76`, `:466`; 1017 lines | `:67-69`, `:70-71`, `:450`; 972 lines | 5 |
| `src/components/ModelPickerBusyMenu.tsx` | `:5-24`; 25 lines | `:5-19`; 19 lines | 5 |

Most of the `contracts.ts` lines were already wrong at `fa1a92378`: the
interface grew between `d6660e2` and `238f2c67e`. The catch-up batch reads
that growth. The other cited lines of `claude.ts`, `codex.ts`, `pi.ts`,
`openai-chat.ts`, `routes/instances.ts`, `Composer.tsx` and `index.ts`
come from `d6660e2`, and this section does not map them.

These commits of the range touch a cited file and change no statement of
this file:

- `512d24d38`: Codex in a bot box with a seccomp filter maps Ask and Auto
  to other Codex settings (`server/drivers/codex.ts:1240`). See
  [`approval-levels.md`](approval-levels.md).
- `19250eabb`, `c5be420bb`, `ae5fa1ba7`: Codex notices and the place of the
  clock line. See [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md).
- `7c2ed6857`, `02451863a`: the app's own screenshots stay out of the
  chat. See [`acp-core.md`](acp-core.md).
- `702161edc`: a test with a fixed clock for `engineAdmission`.
- `606f16e1c`, `11cdbfc3e`, `a25aea895`: `docs/custom-engines.md` now says
  that a non-empty `instances` block replaces the list of built-in engines.
- `server/routes/bot-messages.ts`, `src/components/Composer.tsx` and
  `server/drivers/openai-chat.ts` changed for rooms, the `/new` command,
  the order of the buttons and the chat driver. No change touches steer,
  stop or the busy check of section 3.

## Changes up to `eb9059671` (v0.1.193)

This section reads the range `b73c43d5e..eb9059671` (batch 19). The tag
v0.1.193 is commit `eb9059671`. Each line number in this section is at
`eb9059671`. The commits from `54a74441f` to `b73c43d5e` are not read for
this file. But `git diff 54a74441f b73c43d5e` is empty for
`server/engine-memory.ts`, `server/drivers/acp/turn-state.ts`,
`server/drivers/retry.ts` and `server/limit-failover.ts`, so the lines at
`54a74441f` are the base of this section. `server/drivers/acp/core.ts`
changed by about 100 lines in the range. This group read only `:488-505`
and `:246-250` of it. The problem numbers are the rows of section 5 of
[`../changelog.md`](../changelog.md), counted 1 to 17 in the order of its
table.

1. **An ACP driver can say that its sign-in is lost at the end of a turn**
   (`cd3cb098f4`, v0.1.193).
   - A new optional hook `signInLost?(env)`: "For a turn that ended with
     nothing said: the failure its stored sign-in now shows (refused or
     gone), which ends the turn signed out instead of empty. Null when the
     sign-in still holds." (`server/drivers/acp/driver-hooks.ts:57-59`).
   - `endTurn` takes the hook (`server/drivers/acp/turn-state.ts:165-166`).
     A turn that ended with no item calls it (`:178-180`). A result ends the
     turn `ok: false`, stop reason `auth_required`, with the error and
     `setup: true` (`:181`). Else the turn is `empty_turn` as before
     (`:182`).
   - The ACP core gives the hook the environment of the session
     (`server/drivers/acp/core.ts:500`). `turn.completed` gets `unsent:
     true` only for `auth_required` when the prompt was not sent (`:502`).
     This new path always comes after the prompt was sent, so it has no
     `unsent`.
   - Only Kimi has the hook (`server/drivers/acp/kimi.ts:613`). It reads
     the credential folder with synchronous file reads.
   - `describeAccountError?` can now return `undefined` (`core.ts:248`).
   - Sections: 3.8 (the stop reasons), 4.4. Problem: 4 (kimi-code rotates
     its tokens, and a refused refresh ended each turn as if nothing
     happened).
2. **The memory wrapper gives its refusal the turn id of the owner**
   (train Z1, `52e796a492`, v0.1.193). "stopped while waiting for memory"
   is now `new TurnNotStartedError(owner.turnId ?? newId(), …)`
   (`server/engine-memory.ts:937`). The id is known after `turn.started` or
   after `sendTurn` returned (`:914`, `:958`). Before the driver gives an
   id, the wrapper still makes one. The wrapper keeps one owner for each
   thread, and a newer `sendTurn` ends the earlier owner (`:932-934`).
   [`engine-process-lifecycle.md`](engine-process-lifecycle.md) has the
   whole change. Sections: 3.4 (items 2 and 4), 8 (P55). Problems: 1 and 7.
3. **A spend-limit text is `quota`** (`a224fc748b`, v0.1.193).
   `classifyError` reads "reached your specified API usage limits" as a
   usage limit, before the `400` row (`server/drivers/retry.ts:55`, `:70`,
   `:75`). So one more provider text decides a typed outcome. Sections:
   4.4. Problem: 4.
4. **A question card can be declined** (`fae1b3d895`, v0.1.193).
   `request.opened` has `declinable?: boolean`: "The person may decline
   this question and the asker hears it was refused (an MCP elicitation
   form, whose tool call ends on decline instead of waiting out its
   timeout)" (`packages/phone-protocol/src/runtime-events.ts:155-157`). The
   card keeps it (`server/request-card.ts:24`). The driver side was not read
   by this group. Sections: 3.6, 4.5. Problem: 1 (a question that waits
   for its time limit).
5. **Two more lists by driver name decide a take-over** (`49d6fdcafa`,
   v0.1.193). `ACCOUNT_ONLY_DRIVERS = {antigravityAgent}`
   (`server/limit-failover.ts:16`), and `SUBSCRIPTION_DRIVERS` adds
   `antigravityAgent` (`shared/limit-backup.ts:2`).
   [`recovery-and-pausing.md`](recovery-and-pausing.md) has the rule.
   Sections: 8 (the row "A decision by driver name").

**Lines that moved.** Each new line was checked by its text.

| File | Cite in this file | At `eb9059671` |
|---|---|---|
| `server/engine-memory.ts` (980 lines) | "stopped while waiting for memory" `:893` | `:937` (the code changed) |
| | `engineAdmission` `:898` | `:951` |
| `server/drivers/acp/turn-state.ts` | the markup list `:148`, `endTurn` `:164-179` (`54a74441f`) | `:149`, `:165-186` |
| `server/drivers/acp/core.ts` | `settle` `:558-579` | starts at `:488`; `endTurn` is called at `:500` |
| `server/drivers/retry.ts` | `:110-117`, `:200-227` (`54a74441f`) | `:111-118`, `:201-228` |

## Changes up to `26a102f16` (v0.1.195)

This section reads the range `eb9059671..26a102f16` (batch 20). The range
holds the tags v0.1.194 and v0.1.195. The tag v0.1.195 is commit
`26a102f16`. Each line number in this section is at `26a102f16`. Four
readers read the commits of the range, and the lead checked the key claims
against the code (section "Checks" below). The mark "(v0.1.195)" in the
other sections points here.

Names in this section: "the SDK coding engine" is the new engine in
`server/drivers/grok-build/` (driver kind `grokBuild`). "The removed CLI
engine" is the old ACP engine `server/drivers/acp/grok.ts` (driver kind
`grokAgent`). "The Cursor ACP engine" is `server/drivers/acp/cursor.ts`
(driver kind `cursorAgent`). "The xAI API chat driver" is
`server/drivers/grok.ts` (driver kind `grok`). It is a chat driver over the
OpenAI chat contract, and it is still live.

1. **Two engines are removed, and one SDK engine comes in their place.**
   Commit `08555d2757` deletes the removed CLI engine and the Cursor ACP
   engine. Commit `b9f47c2692` adds the SDK coding engine. At `26a102f16`
   `BUILT_IN_DRIVERS` has 30 drivers (`server/drivers/builtIn.ts:33-64`),
   15 of them from `./acp/*`. The SDK coding engine is at `:35`, from
   `./grok-build/driver.ts` (`:6`). This is the release problem "A feature
   added, then removed or reversed" (changelog section 5). An instance that
   is saved with a removed kind stays listed as unavailable, with a reason
   that names the new engine (`server/harness/registry.ts:139-143`, read at
   `:248`, `:251`).
2. **The SDK coding engine is an ACP driver over a bridge process.** It is
   one `AcpSupport` record given to `createAcpDriver`
   (`server/drivers/grok-build/driver.ts:124-193`). Its engine process is
   the server's own Node binary that runs `bridge` (`driver.ts:142`). The
   bridge speaks ACP JSON-RPC on stdio and calls the vendor SDK
   (`server/drivers/grok-build/bridge.ts:1-4`, `:80-135`). One bridge
   serves all threads (`shareProcess: true`, `driver.ts:135`). The bridge
   never sends `session/request_permission`: the SDK raises no approval
   requests (`driver.ts:62-63`).
3. **How the driver says "no approval channel".** The only capability flag
   that the SDK coding engine changes is `localComputerMcp`. Its `create`
   sets it to `false` after the ACP core made the adapter
   (`server/drivers/grok-build/driver.ts:203-204`, commit `665de36cc6`).
   The flag's doc says: true only when local MCP calls can reach the human
   approval channel (`server/contracts.ts:302-303`). So this is the first
   driver that uses the flag as its doc says. The other ACP drivers set it
   to `true` with no condition (`server/drivers/acp/capabilities.ts:17`).
   - The flag is a capability flag, as our `AGENTS.md` rule wants. But it
     is patched onto the adapter after `create`. It is not a field of the
     `AcpSupport` record.
   - The engine's own reviewer is not a flag. It is a list of driver names:
     `hasNativeAutoReview` now has `grokBuild`
     (`packages/phone-protocol/src/approval-mode.ts:41-46`, the list at
     `:45`), read at `server/runtime/capabilities.ts:60`.
   - The level Ask is offered to each driver
     (`approval-mode.ts:22-26`). The SDK coding engine runs Ask exactly as
     Auto: its policy reads only "full access or not"
     (`server/drivers/grok-build/driver.ts:62-66`). The backend sends no
     signal that Ask shows no card. Only a document page of the reference
     says so (`docs/grok-build.md:45`, not backend).
4. **The Claude driver runs on the official agent SDK** (commit
   `963b643762`). It uses `@anthropic-ai/claude-agent-sdk` 0.3.321
   (`package.json:101`).
   - One long-lived `query()` for each thread, so one CLI process for each
     thread. Its input is a stream of user messages
     (`server/drivers/claude-sdk.ts:76-80`). The driver reads its output
     with `for await` (`server/drivers/claude.ts:1387`).
   - The SDK starts the CLI through the project's own `spawnCli`
     (`server/drivers/claude.ts:1018`; `server/drivers/claude-sdk.ts:56-74`).
     So the bot box and the Windows process control stay.
   - The CLI flags became SDK options (`server/drivers/claude.ts:852-871`).
   - The first message waits for the answer to the SDK's `initialize`. A
     start that takes more than 5 min stops the process (`:293`,
     `:1040-1049`).
   - `963b643762` does not build alone. It imports
     `server/drivers/claude-sign-in.ts`, which the next commit
     `5f7eee71ea` adds.
5. **Approvals and questions of Claude.** The socket permission broker and
   the permission-proxy MCP server are removed (at `eb9059671`
   `server/drivers/claude.ts:320-498` and `server/permission-proxy.ts`,
   removed in `963b643762`; `brokerSocketPath` at `eb9059671`
   `server/procs.ts:736-743`, removed in `8b015a5728`). Each ask goes
   through the SDK callback `canUseTool` (`server/drivers/claude.ts:1014`;
   `server/drivers/claude-asks.ts:117-127`). The time limits stay: 15 min
   and then deny for a permission, no limit for a question
   (`claude-asks.ts:46`, `:62`). The tool `ask_user` is an in-process SDK
   MCP server (`claude-asks.ts:25-26`, `:140`). The capability `askTool`
   keeps its value (`server/drivers/claude.ts:1721`).
6. **A stop of Claude keeps the process.** It sends an interrupt through
   the SDK. The turn ends on the CLI's `result` as
   `ok: false, "interrupted"` (`server/drivers/claude.ts:1308-1312`).
   - After 10 s (`INTERRUPT_SETTLE_MS`, `:296`) the driver stops the
     process tree. It also stops it at once on a failed interrupt, on a
     CLI that never started, and on a held result (`:1561-1584`).
   - A stop before the prompt was written ends the turn at once and keeps
     the process (`:1571`).
   - Output that comes after Stop is dropped (commit `8b015a5728`,
     `:1146`, `:1157-1162`, `:1282`).
   - The next turn waits for the stopped turn: a poll every 20 ms with a
     deadline of 10 s + 15 s (`waitForSettle`, `:1586-1590`).
   - The stop does not use the turn id (`interrupt(threadId, ...)`,
     `:1561`, `:1725`).
7. **When `sendTurn` of Claude returns.** It returns after `turn.started`,
   before the CLI has started. The prompt write comes later. A failed
   write ends the turn as `stdin_write_failed`
   (`server/drivers/claude.ts:1546-1556`). A steer while the CLI starts
   returns `"steered"` before any write (`:1592-1618`).
8. **New sign-in calls in the contract** (commits `963b643762` and
   `5f7eee71ea`): `ProviderInstance.openSignInTerminal?` and
   `readTerminalSignIn?` (`server/contracts.ts:679`, `:681`);
   `ProviderAuthenticationStatus.output?` (`:552`);
   `ProviderSnapshot.account` gets `method: "token"`, `plan` and
   `signInEndsAt` (`:430`). The Claude driver now has
   `forgetAuthentication` (`server/drivers/claude.ts:1697`).
   `engines-and-accounts.md` has the sign-in flow.
9. **One tool menu for the chat driver, pi and Codex** (commit
   `dfd5e0fe70`). One planner, `planToolMenu`, decides which tools are in
   the list and which a bot reaches through a search. It uses the tool
   limit and a tenth of the context window (`server/mcp-tool-menu.ts:1-9`).
   Users: the chat driver (`server/drivers/chat-mcp-tools.ts:642`), pi
   (`server/drivers/pi-mcp-servers.ts:17-26`) and Codex
   (`codexToolSearch`, `server/drivers/codex.ts:447`). The limit of 32
   servers is now 100 configured servers
   (`server/drivers/chat-mcp-tools.ts:556`, `server/mcp-registry.ts:117`).
   Configured servers start 8 at a time (`:88`). The release note of
   v0.1.195 says: tool search on each engine except Antigravity and the
   other ACP engines.
   (changed in v0.1.199: Pi also gives the menu a limit of 24,000
   characters, at `server/drivers/pi-mcp-servers.ts:19-31`. See "Changes
   up to `551b3a887f`", item 4.)
10. **Credential keys are removed in each letter case** (commit
    `29c1044b86`). `stripCredentialEnv` (`server/credential-env.ts:72-75`)
    runs in Claude (`server/drivers/claude.ts:130`), Codex
    (`server/drivers/codex.ts:228`), pi (`server/drivers/pi.ts:293`) and
    the ACP core (`server/drivers/acp/core.ts:342`). It is still a
    deny-list.
11. **New optional fields of an ACP driver.**
    - `promptNote` (a fixed text block at the end of each prompt) and
      `quietConnection` (`"model"` or `"unknown"`: what an open connection
      of a quiet engine means). They are in `QuietHints`
      (`server/drivers/acp/quiet-status.ts:405-410`), and `AcpSupport`
      extends it (`server/drivers/acp/core.ts:97`). Antigravity sets both
      (`server/drivers/antigravity.ts:227-228`). These are fields of the
      driver, not a check of its name (commits `48ded2b7d6`,
      `2e921f6962`).
    - `resolveCommand` can return `rw` paths. They go to the bot box
      (`core.ts:528`, `:1439`) and are part of the process contract key
      (`:925`) (commit `8c372723c1`).
    - `toolMedia` (`core.ts:204`) and `noEngineImages` in the context of
      `applyTurnEnv` (`core.ts:226`). The turn input has
      `noEngineImages?: true`: the engine's own picture tools are off for
      this turn (`server/contracts.ts:141-143`, commit `1e6e057382`).
12. **A file-size limit moves code.** The reference has a test that pins
    the line count of each source file over 1,000 lines. A count can only
    go down (`scripts/testing/file-size-ratchet.test.ts:18-25`).
    `server/drivers/acp/core.ts` is pinned at 1531 (`:25`), and it has
    1531 lines. Commits `2e921f6962` and `d860cd7ece` move or join lines
    only to stay under the pin. Some cited lines move for this reason, not
    for a change of behaviour.
13. **The fake Claude engine** answers the SDK's control requests
    (`initialize`, `interrupt`, `mcp_set_servers`), and sends `can_use_tool`
    and `mcp_message` (`server/testing/fake-claude-cli.ts:353`,
    `:1614-1660`). It has 1733 lines and 108 different `FAKE_CLAUDE_*`
    names.

Statements of this file that the range makes wrong (the line is the line
of this file):

| Line | Old text | At `26a102f16` |
|---|---|---|
| 726 | 31 built-in drivers in `builtIn.ts:34-66` | 30 drivers in `server/drivers/builtIn.ts:33-64` (item 1) |
| 730 | `claudeAgent` (stream-json) | `claudeAgent` over the official agent SDK and the CLI's control protocol (item 4) |
| 1087-1088 | All 18 ACP drivers share `acp/capabilities.ts:4-23` | 15 drivers of `./acp/*`, Antigravity and the SDK coding engine share it |
| 1092-1094 | Each driver sets `localComputerMcp` to true with no condition; the doc at `contracts.ts:290` | The SDK coding engine sets it to `false` (item 3); the doc is at `server/contracts.ts:302-303` |
| 1289-1300 | The fake Claude engine speaks stream-json | It speaks the SDK's control protocol (item 13) |
| the Claude rows of the tables of the busy check, the return of `sendTurn` and the stop (section 3.5) | a stop kills the CLI; `sendTurn` returns after the write | items 6 and 7 |

Cited lines that move by `26a102f16`. The code of each row is the same
unless the row says "by meaning":

| File | Cite in this file | At `26a102f16` |
|---|---|---|
| `server/drivers/claude.ts` | `:1783`, `:1939` | `:1648`, `:1762` |
| `server/drivers/claude.ts` | busy check `:951`; `:1168`; `:1784` | `:674`; `:899`; `:1543` |
| `server/drivers/claude.ts` | return `:1787-1791` | `:1546-1556` (by meaning) |
| `server/drivers/claude.ts` | stop `:1963`; `:1654`; `:1645-1649` | `:1725`; `:1308-1312`; `:1414-1418` (by meaning) |
| `server/drivers/claude.ts` | `strictResume` `:1955-1957` | `:1717-1719` |
| `server/drivers/claude.ts` | steer `:1796-1815` (cited at an older commit) | `:1592-1618` (by meaning) |
| `server/drivers/claude.ts` | the file has 2016 lines | 1794 lines |
| `server/drivers/openai-chat.ts` | `:518`; `:520`; `:961-966` | `:461`; `:522`; from `:943` |
| `server/procs.ts` | `:688-704` | `:688-704`; the file has 735 lines (743 before) |
| `server/turn-dispatch-guard.ts` | `:51`; `:105-170` | `:54`; `:108-173` |
| `server/testing/fake-claude-cli.ts` | the connection check `:506-540` | `:630` |
| `server/runtime/capabilities.ts` | `:17-49` (31 rows) | `:17-48` (30 rows; `grokBuild` at `:24`) |
| `packages/phone-protocol/src/approval-mode.ts` | `:22-45` | `:22-46` |
| `server/drivers/acp/quiet-status.ts` | `:17-37`, `:325-370` (line 675); `:17-23` (line 806) | `:19-39`, `:327-372`; `:19-25` |
| `server/drivers/antigravity.ts` | `:202-204` (line 195) | `:207-209` |

Checks. The lead read these claims at `26a102f16`, and each one agrees
with the code: the 30 drivers of `builtIn.ts:33-64`; the policy of
`grok-build/driver.ts:62-66`; the patch at `:203-204`; the list of
`approval-mode.ts:41-46`; `RETIRED_DRIVERS` at `registry.ts:139-143`; the
stop of `claude.ts:1561-1590`; the merge rule of
`claude-sign-in.ts:115-126`; the 1531-line pin of `core.ts`.

**Facts from other worktrees of batch 20.** Each line in this list is at
`26a102f16`.

- **Only two drivers read `maxOutputTokens`.** The contract gives
  `TextGenerationOptions.maxOutputTokens` to every driver, as "Output
  token budget" (`server/contracts.ts:635-636`). Only the Claude driver
  (`server/drivers/claude.ts:1648`, as `CLAUDE_CODE_MAX_OUTPUT_TOKENS`) and
  the chat driver (`server/drivers/openai-chat.ts:241`, `:245`) read it.
  The Codex driver and the ACP drivers do not read `maxOutputTokens`. This
  includes the
  answer limit of a `/btw` side question
  (`server/routes/side-question.ts:83`; `5ad6223a86`, v0.1.194).

## Changes up to `2bd09a761d` (v0.1.197)

This section reads the commits of the range `26a102f16..2bd09a761d`
(batch 21) that change the driver contract. The range holds the tags
v0.1.196 and v0.1.197. Each line number in this section is at
`2bd09a761d`. Three readers read the commits, and the lead checked the key
claims against the code. "The subscription CLI engine" is the engine that
the section of v0.1.195 calls "the removed CLI engine" (`grokAgent`).

1. **The subscription CLI engine returns** (commit `9364a21d41`,
   v0.1.196). `BUILT_IN_DRIVERS` has 31 drivers
   (`server/drivers/builtIn.ts:34-66`), 16 of them from `./acp/*`.
   `GrokAgentDriver` comes after `GrokBuildDriver` (`:36-37`, import at
   `:6`). Its files are the files that `08555d2757` deleted, with no
   change. To bring one engine back, the commit puts the name `grokAgent`
   into about 20 lists outside the driver. These lists decide behaviour,
   not only data:
   - resume: `server/runtime/capabilities.ts:25`;
   - the process budget: `server/process-room.ts:17-21`;
   - the `edits` level and the engine's own reviewer:
     `packages/phone-protocol/src/approval-mode.ts:24`, `:45`;
   - the model list rebuild: `server/harness/registry.ts:137`;
   - the picture tools: `shared/engine-images.ts:40`;
   - the tool selection kind: `shared/tool-scope-support.ts:5`;
   - the command allowlist: `server/index.ts:1074`;
   - the usage backups and the rank: `shared/limit-backup.ts:2`,
     `shared/ai-ranking.ts:26-28`.

   This is the release problem "A feature added, then removed or reversed"
   (changelog section 5), and it adds to the row "A decision by driver
   name" of section 8.
2. **A third value of `localComputerMcp`** (commit `b1eed9b1cb`,
   v0.1.196). The flag is now `boolean | "full-access"`. The doc says:
   "full-access": the engine raises no approval requests, so only a bot at
   Full access may control this computer (`server/contracts.ts:302-304`).
   - An ACP adapter asks for it with the support field
     `localComputerFullAccessOnly` (`server/drivers/acp/core.ts:99`). The
     ACP capabilities map it to `"full-access"`, else `true`
     (`server/drivers/acp/capabilities.ts:17`). The SDK coding engine sets
     the field (`server/drivers/grok-build/driver.ts:170-171`). The patch
     after `create` of item 3 of the section of v0.1.195 is gone.
   - One helper, `localComputerAllowed(capability, approvalMode)`, reads
     the flag with the level of the turn. It is true for `true`, or for
     `"full-access"` at `"full"` (`server/local-routing.ts:16-19`).
   - The server calls the helper at each place that mounts or offers this
     computer: the Auto surface choice (`server/index.ts:5962`), the
     selectable computers (`:6015`), the turn mount (`:7794`), a room turn
     (`:9835`) and the capabilities given to the computer routes
     (`:12212`).
     (At `551b3a887f` these lines and the lines of this item are at other
     numbers. See "Changes up to `551b3a887f`", "Lines that moved".)
   - The ACP core checks again in `sendTurn`, before an engine starts. It
     refuses a mount below Full when `fullAuto` or the field is set
     (`server/drivers/acp/core.ts:861-863`).
   - The flag is a capability, not a check of the driver name. This
     follows our `AGENTS.md` rule.
   - Three backend readers still compare with `=== true`:
     - the instance list for the app
       (`server/harness/registry.ts:728`). It sends `false` for the SDK
       coding engine at each level. (changed after v0.1.198: it sends the
       raw value. See "Changes up to `741b0e8684`", item 3.) The computer routes of a bot get the
       value that depends on the level (`server/index.ts:12212`, read at
       `server/routes/bot-computers.ts:130`). So the wire gives two answers
       to one question;
     - the default place of a new bot (`server/index.ts:11935`). The saved
       place of a new bot on the SDK coding engine is Auto, not This
       computer. Auto can still choose This computer on a Full access turn
       (`server/index.ts:5962`);
     - the recovery check (`shared/recovery-compatibility.ts:12-13`,
       `:20`). The server passes the raw capabilities
       (`server/host/limit-takeover.ts:45`; `server/routes/bot-patch.ts:307`).
       So a main engine with `true` cannot take a `"full-access"` backup,
       and a `"full-access"` main engine does not ask a backup for the
       flag. The result is the same as with `false` before.

     Each of the three fails closed: it shows or takes "no".
3. **`server/local-routing.ts` (33 lines).** This file is the contract of
   "where a bot works" and "may it control this computer". In this range
   only `b1eed9b1cb` changes it.
   - `shouldMountLocalComputer` (`:21-33`): false when the engine cannot
     control this computer (`:30`). With `requested: "local"`, true on
     macOS, Windows and Linux (`:3`, `:31`). With nothing requested
     (Auto), true only on macOS and Windows (`:4`, `:32`). False for
     `"cloud"` and `"off"`.
   - `newBotWorksOn` (`:11-14`) gives `"local"` for a new bot only in the
     desktop app, with an engine that can control this computer, on macOS
     or Windows. Else it gives `undefined`, which means Auto. The caller
     passes `desktopApp` only when the server is not a Cloud or a hosted
     workspace and the desktop computer driver is connected
     (`server/index.ts:11935`).
   - `localComputerAllowed` (`:16-19`) is new (item 2).
4. **Two new hooks and a config field of the ACP support record.**
   `AcpConfig` has `versionCommand` (custom ACP only,
   `server/drivers/acp/core.ts:93`). `AcpSupport` has
   `modelConfigMtimeMs` (`core.ts:127`, with no doc comment) and
   `localComputerFullAccessOnly` (`core.ts:99`). [`acp-core.md`](acp-core.md)
   has them.
5. **The npm package ships the two engine SDKs** (commit `bd02156557`,
   v0.1.197). Item 4 of the section of v0.1.195 says that the Claude driver
   loads the Claude Agent SDK at run time. The server loads it by name
   (`server/drivers/claude-sdk.ts:20`, `:25-37`), and the SDK coding engine
   loads `@cursor/sdk` by name (`server/drivers/grok-build/bridge.ts:22-28`).
   The npm package did not list them in its dependencies until this commit
   (`scripts/build-npm-package.mjs:58-64`). The commit message says:
   "servers installed from npm could not start Claude or Grok Build bots".
   A failed load of the Claude SDK is not kept, so the next turn tries
   again (`claude-sdk.ts:35`).
   [`engines-and-accounts.md`](engines-and-accounts.md), item 4 of its
   section of v0.1.197, has the detail.

Statements of this file that the range makes wrong (the line is the line
of this file):

| Line | Old text | At `2bd09a761d` |
|---|---|---|
| 407, 551, 580, 877 | 30 drivers at `builtIn.ts:33-64`, 15 from `./acp/*` | 31 drivers at `server/drivers/builtIn.ts:34-66`, 16 from `./acp/*` (item 1) |
| 404 (item 1 of the section of v0.1.195) | The removed CLI engine is deleted | It is back in v0.1.196. The Cursor ACP engine stays removed |
| 423-430 (item 3 of the section of v0.1.195) | The SDK coding engine patches `localComputerMcp = false` after `create` (`driver.ts:203-204`) | It sets `localComputerFullAccessOnly: true` in its record, and the flag is `"full-access"` (item 2) |
| 554, 1245 | The SDK coding engine sets `localComputerMcp` to `false` | `"full-access"` (item 2). The doc is at `server/contracts.ts:302-304` |
| 1227 (row "Tool mounts") | `automatic-recovery.ts:28` | The tool list of the recovery check is `shared/recovery-compatibility.ts:12-13` (commit `43859390f0`) |
| 1624 (row "A decision by driver name") | About 22 places | Also `shared/recovery-compatibility.ts:2-4` (the list "works in files", now read by the server and the window), the lists of item 1, and the Devin effort ladder `server/decider/turn-effort.ts:66` (commit `9dcbc4ac10`) |

Cited lines of the section of v0.1.195 that move by `2bd09a761d`. A row
marked "changed" means that the code of the line changed too:

| Cite at `26a102f16` | Line at `2bd09a761d` |
|---|---|
| `server/drivers/builtIn.ts:33-64` | `:34-66` (changed: 31 drivers) |
| `server/harness/registry.ts:139-143` | `:139-142` (changed: only `cursorAgent`) |
| `server/drivers/grok-build/driver.ts:124-193` | `:124-195` |
| `server/drivers/grok-build/driver.ts:203-204` | removed (item 2) |
| `server/contracts.ts:302-303`; `:635-636`; `:679` | `:302-304` (changed: the third value); `:636-637`; `:680` |
| `server/drivers/acp/capabilities.ts:17` | `:17` (changed: `"full-access"` or `true`) |
| `server/runtime/capabilities.ts:60` | `:61` |
| `server/drivers/acp/core.ts:97`; `:342` | `:98`; `:344` |
| `scripts/testing/file-size-ratchet.test.ts:18-25` | changed: `core.ts` is pinned at 1514 (`:25`) |

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section reads the range `2bd09a761d..68e42e6e61` for the files of
this feature. It also corrects older text that the earlier sections
missed. All lines are at `68e42e6e61`. `server/contracts.ts` did not
change in this range.

1. **The engine gate** (commit `5cb1bf1b0d`, v0.1.198). The registry now
   puts each instance in eight wrappers. `withEngineGate` is the new one,
   inside `withEngineMemory` and outside `withTurnScope`
   (`server/harness/registry.ts:20`, `:261`).
   - The gate wraps `sendTurn` and `prestart.start`. Each call waits in
     `admit` while an update of the same engine is in progress
     (`server/engine-gate.ts:79-107`, `:41-51`).
   - The gate is keyed by `driverKind`, not by instance. So an update of
     one engine holds the turns of each instance of that driver (`:81`).
   - A Stop for a turn that waits at the gate does not cancel the wait.
     The wrapper records the Stop and interrupts the turn as soon as
     `sendTurn` returns (`:93`, `:100-102`).
   - The only caller of `shut` is the engine updater
     (`server/engine-updates.ts:250`). `shut` waits up to 60 s for the
     starts already in progress (`ENGINE_GATE_DRAIN_MS`,
     `engine-gate.ts:21`, `:57-61`). If they do not end, the gate opens
     again. The updater then tries again until its own wait ends, and
     then reports "it is still in use" (`engine-updates.ts:248-260`).
   - `admit` has no time limit of its own (`:43`). The updater opens the
     gate in a `finally` block after the switch step
     (`engine-updates.ts:292`, `:331`). Inferred: a turn waits as long as
     that switch step takes.
2. **The start-read hold** (commit `8520873f20`, v0.1.198). `readAtStart`
   now takes a hold for the whole start-up read of engine status, then
   calls the new private `readEveryEngineAtStart`
   (`server/harness/registry.ts:376-381`). `server/first-engine-read.ts`
   keeps the hold (`holdUntilStartupRead`, `:19-23`) and gives a wait for
   it (`afterStartupRead`, `:25-27`).
   - On a small box, the start-up refreshes of the model lists run one at
     a time, after the start-up read. Each waits at most 15 s
     (`SMALL_BOX_CATALOG_WAIT_MS`, `server/startup-model-catalog.ts:132`,
     `:157`).
   - A turn does not wait in that queue. The Claude, Codex, pi and ACP
     drivers now call `startupRefreshNow(startupModelRefresh)` in
     `sendTurn`. It moves the refresh of that engine to the front
     (`startup-model-catalog.ts:184`; `server/drivers/claude.ts:656`,
     `codex.ts:346`, `pi.ts:373`, `acp/core.ts:847`).
3. **The client gets `nativeImageInput`** (commit `b376a3cea9`, v0.1.198).
   `registry.describe()` now copies 14 flags. The new one is
   `nativeImageInput` (`server/harness/registry.ts:722-736`). Section 4.6
   is wrong on this point at `68e42e6e61`.
   - `describe()` copies `localComputerMcp` as `=== true` (`:736`). So an
     engine with the value `"full-access"`, such as the SDK coding engine,
     reads as `false` in the instance list. What the UI does with that
     value was not read.
4. **Correction of section 3.2.** "Six wrappers" was already wrong at
   `2bd09a761d`. That commit has seven wrappers, with `withOwnSignIns`
   between `withEngineHomes` and `withUnaskedStops` (`registry.ts:259` at
   `2bd09a761d`). At `68e42e6e61` there are eight (item 1).
5. **Correction: three snapshot fields** (commit `5cbdc1c515`, v0.1.195).
   The earlier sections did not list these fields of `ProviderSnapshot`.
   All three serve the Antigravity CLI that a person installed:
   - `ownCli?: true`: the account runs the person's own Antigravity CLI,
     not the copy of the app (`server/contracts.ts:416`).
   - `missing?: true`: with `unavailable`, the only cause is a runtime
     that is not installed yet (`:420`).
   - `oldCli?: {path, version}`: with `missing`, the person's own CLI is
     on the machine but is too old to run (`:422`).
6. **Notes that the file already had.** The Claude Stop with `interrupt()`
   and 10 s, the early return of `sendTurn`, the sign-in fields and
   `noEngineImages` are in items 4 to 13 of the section "Changes up to
   `26a102f16`". The three values of `localComputerMcp`, the three new
   adapter fields and the npm package are in items 2 to 5 of the section
   "Changes up to `2bd09a761d`".
7. **The readers and callers of `maxOutputTokens`** (a note of another
   group, checked at `68e42e6e61`). This corrects the lines of the note
   "Only two drivers read `maxOutputTokens`" of batch 20.
   - The field is at `server/contracts.ts:636-637` (was `:635-636`).
   - The chat driver sends `max_completion_tokens` to an OpenAI address
     and `max_tokens` to each other address
     (`server/drivers/openai-chat.ts:245`). Its Responses route sends
     `max_output_tokens` (`:241`).
   - The Claude driver sets `CLAUDE_CODE_MAX_OUTPUT_TOKENS` for its
     one-shot call (`server/drivers/claude.ts:1644`, `:1648`).
   - A grep of `server/` finds no other driver that reads the field.
   - Two callers set it: the side question
     (`server/routes/side-question.ts:83`) and the thread title, with 512
     tokens (`server/thread-title-generate.ts:28`).

**Cited lines that moved.** These cites of section 3 and section 4 move at
`68e42e6e61`:

| Cite | Line at `68e42e6e61` |
|---|---|
| `server/harness/registry.ts:198-204` (the wrappers) | `:261-267` |
| `server/harness/registry.ts:542-558` (`describe`) | `:722-738` |

## Changes up to `741b0e8684` (after v0.1.198)

This section reads the range `68e42e6e61..741b0e8684`. It has no tag. It
reads the commits that change a path that this file cites. It is not a
full read of each commit. All lines are at `741b0e8684`.

1. **A new ACP engine: MiniMax Code** (`38138f8d0e`). `BUILT_IN_DRIVERS`
   has 32 drivers (`server/drivers/builtIn.ts:35-68`). 17 of the imports
   come from `./acp/*`. The resume row is
   `minimaxCodeAgent: { resume: true }` (`server/runtime/capabilities.ts:37`).
   - The driver runs `mcode acp` on the ACP core
     (`server/drivers/acp/minimax-code.ts:25`, `:130`).
   - The CLI opens a session in its own mode `auto`. So before each turn
     the driver sets `permissionMode` to `default` (Ask) or
     `bypassPermissions` (Full access). It refuses the turn when the reply
     does not confirm that mode (`:28-31`, `:115-126`).
   - The engine offers no sign-in methods. The sign-in is in a terminal,
     and `isAuthenticated` reads the files of the CLI (`:62-65`, `:110-112`).
   - Only the words of the sign-in refusal make an error
     `invalid_credentials` (`:72-76`).
   - Sections: 3.1 (item 4), 3.7. Problem: 4.
2. **The snapshot has two new fields.**
   - `reasonCode?: EngineCliReason` is a code that the desktop app
     translates. The English `reason` stays for the other clients
     (`server/contracts.ts`, `shared/engine-cli-reason.ts:1-33`,
     `1257c5152e`). The default snapshot of the ACP core sends it
     (`server/drivers/acp/core.ts:1401`).
   - `paidPlanRequired?: "login" | "api-key"` (`c432fe4df9`). The SDK
     coding engine sets it, with `authenticated: false`, when the account
     has no paid plan (`server/drivers/grok-build/driver.ts:202-210`).
     The status file keeps it (`server/harness/engine-status-file.ts`).
     A sign-in to such an account ends `failed` with the new reason
     `plan_required` (`grok-build/driver.ts:260`,
     `shared/sign-in-outcome.ts`). A turn that the plan refuses is the
     account error `inactive_subscription`
     (`grok-build/driver.ts:171-176`). The new hook `accountErrorText`
     gives the notice key `chat.notice.grokBuildPaidPlan` (`:186`).
     [`recovery-and-pausing.md`](recovery-and-pausing.md) has the effect
     on the backup.
   - Sections: 3.9. Problem: 4.
3. **The instance list sends the raw `localComputerMcp`** (`93a473ee5d`).
   The list now sends `true`, `"full-access"` or `false`
   (`server/harness/registry.ts:736-739`). So the "two answers" of item 3
   in the section "Changes up to `68e42e6e61`" are now one answer for
   the list. Two readers still compare with `=== true`: the default place
   of a new bot (`server/index.ts:11933`) and the recovery check
   (`shared/recovery-compatibility.ts:20`). The commit also clears a
   sticky This computer below Full access. See
   [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md), section
   "Changes up to `741b0e8684`", item 5. Sections: 3.7. Problem: 9.
4. **The xAI chat driver gets the computer tools** (`6f0b98ce58`). The
   driver `grok` now sets `computerUse: true` in the chat runtime, and it
   sends pictures only to the `grok-4` models
   (`server/drivers/grok.ts:49-50`). Before, its bots got only the agents
   tools and `ask_user`. Sections: 3.7. Problem: 11.
5. **Local model servers get a slot count that has no effect yet**
   (`6e4b15e01c`). The OpenAI-compatible config type has `localConcurrency`
   (`server/drivers/openai-compat.ts:124`), and `create` passes it to the
   chat runtime (`:477`). But `decodeConfig` builds a new object and does
   not copy the field (`:180-212`). The registry creates each instance from
   the decoded config (`server/harness/registry.ts:257`, `:261-266`). So
   `:477` always sees `undefined`, and each local origin keeps 1 slot
   (`server/drivers/local-server-queue.ts:7`, `:20-25`). The new tests call
   `localServerTurn` directly (`local-server-queue.test.ts:5-42`), so no
   test covers the dropped field. Inferred: if the decode copied the field,
   two instances on one origin with different values would share one
   counter, and each call would check its own value. The lead checked the
   decode at `741b0e8684`; the chat reader found it. Problem: 16.
6. **Old notes checked again.** `MANIFEST_REBUILT_DRIVERS` and
   `RETIRED_DRIVERS` did not move (`registry.ts:139`, `:142`). The field
   `maxOutputTokens` is at `server/contracts.ts:643`, not `:636-637`. The
   chat driver reads it at `server/drivers/openai-chat.ts:220`, `:244`,
   `:248`, not `:245`. The Claude lines `:1644`, `:1648` did not move.

### Facts from the other readers of batch 24

The lead added these facts from the reports of the other readers of
this batch, and checked each cited line at `741b0e8684`.

1. **Two new snapshot fields** (`c432fe4df9`, `1257c5152e`, found by
   the engines reader): `ProviderSnapshot.paidPlanRequired`
   (`"login" | "api-key"`, `server/contracts.ts:411`) and `reasonCode`
   (`:415`).

2. **When the Claude CLI can refresh the recorded prompt** (`963b643762`,
   v0.1.195, found by the reader of the engines gap). A resumed session
   keeps the system prompt that the CLI recorded at launch. A CLI of
   2.1.267 or later can render it fresh
   (`server/drivers/claude-cli-version.ts:12`). Then the driver sets the
   SDK option `systemPrompt.snapshot: false`
   (`server/drivers/claude.ts:725-726`, `:869`).
   - An older CLI cannot do this. When the prompt hash of the thread
     changed, the driver does not resume. It starts a new session and
     rebuilds the turn from the recovery text (`:733-744`).
   - The capability `strictResume` is true only for a CLI that refreshes
     the prompt (`:1716-1719`).
   - Before v0.1.195 this check was in the CLI-flag driver
     (`server/drivers/claude.ts:941-950` at `e1cc6a290`).

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads the owned commits of batch 25 in the range
`741b0e8684..551b3a887f` (upstream main on 2026-12-08). The tag v0.1.199
(`e096d48b4c`) is in the range. Each line number is at `551b3a887f`.
`server/contracts.ts`, `server/harness/registry.ts`,
`server/drivers/builtIn.ts`, `server/runtime/capabilities.ts`,
`server/local-routing.ts`, the files of `server/drivers/grok-build/`,
`server/drivers/acp/core.ts` and `server/drivers/acp/capabilities.ts` do
not change in the range. So the adapter interface of section 3.1 does not
change. Other files of `server/drivers/acp/` change in `4a7269dd54` and
`db1507639c`. This section does not read them. Commit `2501e7f04d` moves about
300 lines of `server/index.ts` into `server/routes/`. Each `index.ts` line
here was found again by its text. These are partial reads of `index.ts`.

1. **Two new optional fields on the wire** (`bfefcb28e6`, v0.1.199).
   `turn.started` has `engineStart?: "cold" | "warm" | "prestarted"`
   (`packages/phone-protocol/src/runtime-events.ts:57`).
   `session.started` has `startup?: { initMs, mcp? }` (`:50`). Only the
   Claude driver sends them (`server/drivers/claude.ts:897`, `:900`,
   `:1198`, `:1544`). A person's own tool server is named `custom` in
   `mcp`, never by its own name (`server/drivers/claude-startup.ts:15-20`,
   `server/perf/engine-start.ts:20-24`). No capability flag tells the host
   which driver sends them.
2. **The Claude driver names each new session** (`3da8392808`, after
   v0.1.199). The SDK options of a new session have `title`. A resume has
   no title (`server/drivers/claude.ts:1016`). The constant comment says
   that Claude Code 2.1.337 makes a model call of its own
   (`generate_session_title`) for each message when no title is given
   (`server/drivers/claude-sdk.ts:21-23`). The title is the product name.
   - This is the release problem "Usage and cost numbers corrected": a
     hidden call that the engine makes and the host does not count.
3. **The early start of Claude lists more servers through the harness**
   (`bfefcb28e6`). The servers that list again when a turn takes a
   started engine add the connected apps (`composio`) and the person's
   own apps (`LISTED_BY_HARNESS`,
   `server/drivers/claude-prestart.ts:12`, `:50`). The optional adapter
   extra `prestart` of section 3.1 does not change its form.
4. **Pi lists fewer tool schemas at once** (`37e62952ef`, v0.1.199).
   - The menu of Pi has a size limit of 24,000 characters of schema
     (`PI_LISTED_CHARS_MAX`, `server/drivers/pi-mcp-servers.ts:19`,
     `:29`). The comment says about 6,000 tokens. The other tools stay
     behind the search tool (`:18`).
   - The core servers of Pi are now `agents`, `computer` and `browser`
     (`PI_CORE_SERVERS`, `server/drivers/pi-mcp-extension.ts:32`,
     `:773`). The connected apps and the person's own apps are no longer
     core, so the size limit can put them behind the search.
   - Pi sends the system prompt again each 24 turns, not each 8
     (`PI_PROMPT_RE_ANCHOR_TURNS`, `server/drivers/pi.ts:67`, `:863`).
   - This is the release problem "The size of the tool list of one turn".
5. **The chat driver starts two built-in servers on the first call**
   (`37e62952ef`). The connected apps and the person's own apps start only
   at the first `tools/call`, from a saved tool list
   (`LAZY_BUILT_INS`, `server/drivers/chat-mcp-tools.ts:111`, `:772`). The
   first request of a first turn in the background waits at most 3 s for
   servers that still start (`FIRST_TURN_START_GRACE_MS`, `:94`). The
   tool set has a new method `isReadOnly` (`:78`, `:869`).
6. **Pi and the chat driver call the built-in proxies in process**
   (`37e62952ef`). `tryCreateDirectPiMcp` and `tryCreateDirectMcpClient`
   give a client that calls the same handlers as the stdio proxy
   (`server/drivers/pi-direct-mcp.ts:173-200`,
   `server/drivers/chat-direct-mcp.ts:176-198`). Each one gives `null` for
   a person's own server and for this computer, and the driver then
   starts a stdio child (`server/drivers/pi-direct-mcp.ts:177`,
   `server/drivers/pi-mcp-extension.ts:715`). The choice reads the shape
   of the launch (the file name of the proxy), not a capability flag
   (`server/drivers/pi-direct-mcp.ts:168-169`, `:183`, `:186`). The file
   [`engine-process-lifecycle.md`](engine-process-lifecycle.md) has the
   process side.

### Lines that moved (old note R2, checked at `551b3a887f`)

The files of `server/drivers/grok-build/`, `server/contracts.ts` and
`server/local-routing.ts` have no commit in `741b0e8684..551b3a887f`. The
cites of item 2 of "Changes in v0.1.196 to v0.1.198" and of item 3 of
"Changes up to `26a102f16`" are at `68e42e6e61` or older. At
`551b3a887f` they are:

| Cite at `68e42e6e61` or older | At `551b3a887f` |
|---|---|
| `server/drivers/grok-build/driver.ts:62-66` (the policy) | `:72-76` |
| `server/drivers/grok-build/driver.ts:170-171` (`localComputerFullAccessOnly`) | `:194-195` |
| `server/drivers/grok-build/driver.ts:197-198` (the driver record) | `:225-226` |
| `server/contracts.ts:302-304` (`localComputerMcp`) | `:303-305` |
| `server/local-routing.ts:16-19` (`localComputerAllowed`) | `:17-20` |
| `server/index.ts:5962`, `:6015`, `:7794`, `:9835`, `:12212` (the calls of the helper) | `:5960`, `:6013`, `:7790`, `:9832`, `:12209` (partial reads) |
| `server/index.ts:11935` (the saved place of a new bot) | `:11932` (partial read) |
| `server/drivers/acp/capabilities.ts:17`, `server/drivers/acp/core.ts:99`, `:861-863` | no move |

The cite `server/drivers/grok-build/driver.ts:203-204` of item 3 of
"Changes up to `26a102f16`" is a patch that v0.1.196 removed. It has no
line at `551b3a887f`.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads the owned commits of batch 26 in the range
`551b3a887f..3597bf62b6`. The tags v0.1.200 (`a475ee0999`) and v0.1.201
(`3597bf62b6`, 2026-12-10) are in the range. Each line number is at
`3597bf62b6`. `server/contracts.ts` and `server/local-routing.ts` do not
change. So the adapter interface of section 3.1 does not change: the pi
adapter fills the optional `prestart` and `enginePid` that the contract
already has (`server/contracts.ts:346`, `:372-378`). `server/drivers/acp/core.ts`
changes in place in other commits, and its cited lines do not move.

In short: the pi driver now keeps one process for each conversation, and
its busy check runs again after its awaits. The SDK coding engine keeps
its saved sessions in one store for each session, with a lock that works
across processes. It reports a broken saved session as a typed failure,
and the ACP core then starts a new session. Its bridge declares that it
can close a session, so the ACP core now closes sessions in it. Its bridge
reads its input with the shared line reader. No owned commit changes
`src/` or `electron/`. The UI was not read.

1. **pi: a kept process, prestart and a launch contract** (`ccc00ac386`,
   v0.1.201). The process side is in
   [`engine-process-lifecycle.md`](engine-process-lifecycle.md),
   "Changes up to `3597bf62b6`". For the contract:
   - The busy check runs at `server/drivers/pi.ts:189` and again at
     `:213`, after the awaits at `:184`, `:211` and `:212`. No await
     comes between `:213` and the write at `:311`. So two turns on one
     thread cannot both start. The refusal is still the untyped text "a
     turn is already running on this thread" (`:189`, `:215`).
   - `sendTurn` returns after `await begin` (`pi.ts:604`). For a new
     process, `begin` waits for `openSession` with no time limit
     (`:168`, `:520`). The tool-selection check emits an error, settles
     the turn, and also throws (`:540-545`).
   - `interruptTurn` still ignores the turn id (`pi.ts:697`). A stop
     ends as `ok: true, "cancelled"` (`:290`).
   - `prestart` is the optional adapter extra of section 3.1. pi fills
     `start`, `held`, `running`, `ready` and `drop` (`pi.ts:719-733`).
     `enginePid` reads only a running turn (`:718`).
   - pi refuses a launch whose model or session differ from what it
     opened. The model refusal is a `RuntimeNoticeError` with a text key
     (`pi.ts:177-178`). The session refusal is a `PiRpcRefusalError`
     (`:176`).
   - The snapshot still says `authenticated: true` (`pi.ts:662-663`).
   - The keep rule reads no capability flag. The pi driver decides it
     itself (`pi.ts:249`, `pi-warm.ts:67`).
2. **The SDK coding engine: a store for each saved session**
   (`4110a54ce2`, v0.1.200).
   - Before, one store of the SDK served each session of a bridge
     process. Now each new session gets its own store
     (`server/drivers/grok-build/agent-host.ts:143`). The store keeps the
     files of each agent in `<store folder>/by-agent/<sha256 hex of the
     agent id>` (`server/drivers/grok-build/agent-store.ts:43-49`). A new
     session does not know its agent id yet. Its store routes each call
     by the agent id in the call, and the first agent id that it sees
     becomes its primary agent (`agent-store.ts:259`, `:273-278`). A
     list or a delete with no single agent id goes to the primary agent
     only (`:290-292`, `:305-310`). An event of a run goes to the agent
     of that run, which the store learns from the run calls. An append
     for an unknown run with no primary agent throws `Unknown run`
     (`:314-350`). If the SDK store does not have the four tables, the
     wrapper returns the SDK store unchanged (`:51-60`, `:261`, `:482`).
     Test: two new sessions get two folders, each with its own
     `agents.ndjson` (`server/drivers/grok-build/agent-store.test.ts:408-411`).
   - Each call of the store of one agent takes a lock file `.lock` in
     that folder. Three reads take no lock: the check for
     `agents.ndjson` (`agent-store.ts:485`), the reads of the old shared
     store, and the writes to the staging folder (`:488`, `:501`).
     The lock holds the process id, a random token and the time
     (`agent-store.ts:164-218`, `:183`). A waiter takes the lock in four
     cases (`:21-24`, `:108-114`):
     - the holder process is dead.
     - the lock has the process id of the waiter, but a token that this
       process does not own (a reused process id).
     - the modification time of the file is older than 60 s, also when
       its process id names a live process.
     - the lock cannot be parsed and is older than 5 s.

     A second guard file `.lock.reap` makes the removal of a stale lock
     safe when two waiters see it (`:126-161`). The wait has a limit of
     15 s (`:21`, `:207`). Between tries it waits 10 to 34 ms (`:208`).
     Calls in one process for one folder also go in a queue before the
     lock (`:91-101`, `:175`). Tests: a dead process id, a reused own
     process id and a lock aged 120 s are all taken, and no `.lock` or
     `.lock.reap` stays (`agent-store.test.ts:186-218`). Two processes
     that find one dead lock both write 10 blobs, and all 20 blobs are
     there (`:220-235`). A live holder of `.lock.reap` makes the wait
     end with `Timed out waiting for agent store lock` (`:237-247`).
     Four processes that write four agents, and two processes that write
     20 blobs to one agent, end with exit code 0, no stderr and each
     blob intact (`:130-157`, `:159-184`).
   - On Windows, a lock file that is still closing gives `EPERM`,
     `EACCES` or `EBUSY`. The store treats this as a busy lock
     (`:103-106`, `:201-204`).
   - A resume prepares the store first (`prepareResumeStore`,
     `agent-host.ts:162`). The steps (`agent-store.ts:475-524`):
     1. If the folder of the agent has `agents.ndjson`, the store reads
        the agent from it (`:485`).
     2. Else, if the old shared store has the agent, it first checks
        the root checkpoint of the agent in the old store. A missing
        root blob throws a `CorruptCheckpointError` before it makes a
        folder (`:491-496`). Test: no folder of that agent exists after
        the error (`agent-store.test.ts:354-356`).
     3. It copies the agent into a staging folder
        `by-agent/.migrating-<hash>-<pid>-<8 characters>`, then renames
        the staging folder to the agent folder (`agent-store.ts:497-505`).
        It removes the staging folder in each case (`:509-511`).
     4. It checks that the root checkpoint of the agent exists in its
        own folder. Else it throws a `CorruptCheckpointError`
        (`:516-521`).
   - What the copy keeps (`agent-store.ts:397-468`):
     - checkpoints: the store reads `checkpoints.ndjson` of the old
       store one time. It keeps the rows of the agent that have a string
       `blobId` and `dataBase64`. It keeps the first row of each
       `blobId`. It skips a line that is not JSON and does not fail
       (`:405-418`).
     - runs: all runs of the agent, page by page (`:437-462`).
     - run events: all events of each run, with `createdAt` written
       again as an ISO time (`:443-457`).
     - the agent document, as the last write (`:467`).

     The copy writes no other agent. It does not change the old files
     (`:470-474`). Tests: an agent with 60 checkpoints and 55 runs keeps
     all of them, and its last event keeps its old `createdAt`
     (`agent-store.test.ts:255-290`, `:319-349`). The bytes of the four
     old files are the same after the copy (`:327-339`).
   - Two resumes of one agent at the same time both succeed. From
     reading: the rename of the second fails, and the store accepts that
     when the agent folder has `agents.ndjson` (`agent-store.ts:504-508`).
     The test does not show which path ran. Test: two
     resumes of one agent and one of a second agent run together
     (`agent-store.test.ts:330-352`).
   - What counts as a broken checkpoint: a `CorruptCheckpointError`, or
     an error text that matches `/Corrupt local agent (?:checkpoint|store)\b/i`
     (`CORRUPT_CHECKPOINT_RE`, `agent-store.ts:25`, `:37-41`). A read
     during a resume changes such an error into a
     `CorruptCheckpointError` and passes each other error unchanged
     (`:382-391`). Tests: a root blob that is missing in the old store
     or in the own folder, and a line that is not JSON in the old
     `agents.ndjson`, each give a `CorruptCheckpointError`
     (`agent-store.test.ts:354-376`). The error text of the SDK for that
     bad line was not read. The test shows only that it matches the
     expression.
   - The bridge gives such an error the kind `corrupt_checkpoint`
     (`sdkErrorKind`, `asBridgeError`, `agent-host.ts:38-39`, `:52-56`,
     `:261`). After a send or a run fails this way, it closes the agent
     and removes that session from its map (`:230`, `:253`, `:259-261`).
     It removes the map entry only when the entry is still that session
     (`discard`, `:274-278`). Tests (`agent-store.test.ts:381-599`):
     - a missing root blob at `session/load` gives a `BridgeError` of
       kind `corrupt_checkpoint` (`:413-433`).
     - after a failed prompt, the next prompt gets the error "unknown
       session" (`:463-465`, `agent-host.ts:172`).
     - a prompt that waits behind the failed run gets the same error
       and never calls the SDK send. The agent closes one time
       (`:527-536`, `agent-host.ts:220`).
     - a session that was closed and loaded again keeps working when the
       failed run of the old session ends later. The new agent is not
       closed (`agent-store.test.ts:538-598`).

     From reading, with no test: a broken checkpoint error from a steer
     gets the kind `corrupt_checkpoint` too, but the bridge does not
     remove that session (`agent-host.ts:202`). A run that the steer
     queued removes it when it fails (`follow`, `:237-253`).
   - The driver maps that kind to a failure with
     `acpSessionBroken: true` (`reportedFailure`,
     `server/drivers/grok-build/driver.ts:189-198`). The text of the
     failure says that the saved session checkpoint could not be read
     (`:194`). Test: the `runtime.error` has these words and not the
     words `missing root blob` (`agent-store.test.ts:751-755`). The ACP
     core then never resumes that native session (`brokenSessions`,
     `server/drivers/acp/core.ts:464-465`, `:1137`, `:1380`). A broken
     session at load starts a new session in the same turn. The
     `session.started` event has `rebuilt: true`, a new session id and
     its own folder (test `agent-store.test.ts:682-720`). A broken
     session in the middle of a prompt fails the turn, and the next
     message starts a new session (test `:722-775`). The new session
     gets its first prompt from the `recoveryText` of the turn. A turn
     with no `recoveryText` fails (`acp/core.ts:1176-1184`). The tests
     send a `recoveryText` (`agent-store.test.ts:708`, `:766`), but they
     do not check the prompt that the new session gets.
   - Recovery deletes no file. The only removal in `agent-store.ts` is
     the staging folder (`:510`). The folder of the broken agent and its
     rows in the old shared store stay on disk.
   - `reportedFailure` is an optional hook of the ACP support
     (`server/drivers/acp/driver-hooks.ts:52`). It is not a check of a
     driver name.
   - The comment at `agent-store.ts:393-396` names `@cursor/sdk` 1.5.3.
     It says that the `checkpoints.get` of the SDK parses the whole
     shared file for each blob. So the copy reads the checkpoint file
     one time, in the row shape of the SDK. The lock and the regular
     expression have no comment that names an SDK version.
3. **The SDK coding engine reads its input with the shared line reader**
   (`b0b1bb2148`, v0.1.200).
   - The bridge used `node:readline`. That reader also ends a line at
     U+2028, U+2029 and a lone CR, which `JSON.stringify` leaves raw. So a
     prompt with such a character never parsed, and the turn did not end
     (commit text, test `server/drivers/grok-build/grok-build.test.ts:120-129`).
   - The bridge now calls `readStdioLines` (`server/drivers/grok-build/bridge.ts:120`,
     `:137`). The reader splits only on `\n` (`server/stdio-lines.ts:1-3`,
     `:15`).
   - The reader now decodes with `TextDecoder` and not with
     `StringDecoder`. The comment says that `StringDecoder` aborts the
     process in Node 24.22 (`stdio-lines.ts:3-4`, `:8`, `:23-25`).
     `TextDecoder` changes bad bytes to U+FFFD and does not stop.
   - Six other readers use the same function: `mcp-remote-proxy.ts`,
     `mcp-gate.ts`, `connector-proxy.ts`, `dweb-proxy.ts`,
     `agents-proxy.ts` and `phone-proxy.ts` (a search at
     `3597bf62b6`). The change of decoder reaches them too.
   - The reader has no limit on the length of one line (`:9`, `:14`).
     This is not new.
4. **The SDK coding engine declares that it can close a session**
   (`42a90fbdc0`, v0.1.200).
   - The ACP core sends `session/close` only when the agent declares
     `sessionCapabilities.close` in its answer to `initialize`
     (`server/drivers/acp/core.ts:409-410`). The bridge had the method
     (`bridge.ts:113`) but did not declare it. Now it does (`:89-92`).
   - The commit text says that a shared bridge process kept the memory of
     each closed session. Then its heap was full, and it stopped in the
     middle of a turn. Test: a reset of one thread closes its session in
     the shared process (`grok-build.test.ts:159-173`).
   - The core reads a capability that the engine declares, not a driver
     name. This agrees with the rule of `AGENTS.md`.
5. **The flag `subagents` is set by driver name** (`3ae5232968`,
   v0.1.201, note of the engines and turn-lifecycle readers).
   - `engineCapabilities` now returns
     `subagents: driverKind === "claudeAgent"`
     (`server/runtime/capabilities.ts:66`). Before, the value was `false`
     for each driver.
   - The value comes from the driver name, not from a flag that the
     driver declares. Our `AGENTS.md` forbids this: engine behaviour is
     gated by capability flags, never by a driver name.
   - A search at `3597bf62b6` finds no production caller of
     `engineCapabilities` of `server/runtime/capabilities.ts`. Only its
     test reads the flag (`server/runtime/capabilities.test.ts:14`). So
     the flag changes no behaviour yet.
6. **What a driver emits for a subagent** (`c699f80144`, v0.1.200, and
   `3ae5232968`, v0.1.201; note of the store and team readers). A
   **subagent** is a child run that the model of a turn starts with a
   tool such as `Agent`. The turn side is in
   [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md), "Changes up to
   `3597bf62b6`", items 1 to 5.
   - `RuntimeEvent` has three more values of `type`
     (`packages/phone-protocol/src/runtime-events.ts:140-158`):
     1. `subagent.started`: `agentId`, `parentItemId`, `description`,
        and the optional `subagentType`, `model` and `prompt`.
     2. `subagent.updated`: `agentId`, and the optional `model`,
        `entries`, `usage` and `liveText`.
     3. `subagent.completed`: `agentId`, `status` (`done` or `failed`)
        and the optional `output`.
   - `isRuntimeEvent` checks these fields when the server reads a line
     of the events file (`server/thread-events.ts:146`, `:206-212`).
   - The contract of a driver for a child, as the Claude driver does it:
     1. The events of a child carry the thread id and the turn id of the
        parent turn (`server/drivers/claude.ts:1085-1089`). A child has
        no thread, no session and no turn of its own.
     2. Since `c699f80144`, a child frame of type `assistant`, `user`,
        `stream_event`, `system` or `result` returns before the parent
        handlers (`claude.ts:1158-1161`). So such a frame gives no parent
        `item.*`, `content.delta`, `session.started`, usage or
        `turn.completed`, and it does not start the sign-in recovery. A
        child `user` frame goes to `handleClaudeUserFrame`, which skips
        the parent `item.completed` for a frame with
        `parent_tool_use_id` (`claude-subagents.ts:161`).
     3. One exception: a child `tool_progress` frame whose owner the
        tracker does not know falls through to the parent
        `tool_progress` case (`claude-subagents.ts:131`,
        `claude.ts:1293`).
     4. The driver emits `subagent.completed` with `failed` for each
        child that still runs, before its own `turn.completed`
        (`claude.ts:1125`, `server/drivers/claude-subagents.ts:118-121`).
        So the end of the parent is the end of each child.
   - The host keeps each child as a message of kind `subagent` on the
     parent thread (`server/host/subagent-messages.ts:77-78`). The bus
     listener that writes these rows is at `server/index.ts:6223`.
   - Only the Claude driver emits these events. A search of `server/`
     and `packages/` at `3597bf62b6` finds the three types only in
     `claude-subagents.ts`, `subagent-messages.ts`, `thread-events.ts`
     and `runtime-events.ts`, apart from tests. Each other driver emits
     no subagent event. The contract does not require a driver to emit
     them.
   - No flag of the `Driver` contract declares these events. The only
     marker is the `subagents` value of item 5, which reads the driver
     kind.

### The problems of the brief in these commits

| Problem | What the code does | Lines |
|---|---|---|
| A turn or a wait that does not end | A prompt with U+2028 never ended on the SDK coding engine. Fixed. The pi turn open has no limit | `bridge.ts:120`, `pi.ts:168`, `:520` |
| The same work done or delivered two times, or lost | Two bridge processes wrote one shared store file. Now one locked store for each session | `agent-store.ts:164-218` |
| State lost at a restart or a crash | A corrupt checkpoint now gives a typed failure and a new session from the rebuilt conversation | `driver.ts:189-198`, `acp/core.ts:1380` |
| Memory and the number of processes | Closed sessions stayed in a shared bridge until its heap was full. Fixed by the close capability | `bridge.ts:89-92`, `acp/core.ts:409-410` |
| Sign-in to an engine, and engine CLIs that change | A broken checkpoint is found by the error text of the SDK. A Node 24.22 crash in `StringDecoder` | `agent-store.ts:25`, `stdio-lines.ts:3-4` |
| Process control on Windows | A lock file that is still closing gives `EPERM`. The store waits | `agent-store.ts:103-106` |

### Lines that moved since `551b3a887f`

| Cited at `551b3a887f` | At `3597bf62b6` |
|---|---|
| `server/drivers/grok-build/driver.ts:72-76` (the policy) | `:74-78` |
| `server/drivers/grok-build/driver.ts:194-195` (`localComputerFullAccessOnly`) | `:206-207` |
| `server/drivers/grok-build/driver.ts:225-226` (the driver record) | `:237-238` |
| `server/index.ts:5960`, `:6013`, `:7790`, `:9832`, `:12209` (the calls of the helper) | `:5951`, `:6004`, `:7779`, `:9828`, `:12190` (partial reads) |
| `server/index.ts:11932` (the saved place of a new bot) | `:11913`, still `localComputerMcp === true` (partial read) |
| `server/drivers/pi.ts:67`, `:863` (`PI_PROMPT_RE_ANCHOR_TURNS`, item 4 of "Changes up to `551b3a887f`") | `server/drivers/pi-prompt.ts:9`, `:23` |
| `server/drivers/pi.ts:293` (the credential strip of pi, item 10 of "Changes up to `26a102f16`") | `server/drivers/pi-models.ts:195` |
| `server/drivers/claude.ts:1198`, `:1544` (item 1 of "Changes up to `551b3a887f`") | `:1211`, `:1543` |
| `server/drivers/claude-prestart.ts:50` | `:52` |
| `server/drivers/chat-mcp-tools.ts:772` | `:782` |
| `packages/phone-protocol/src/runtime-events.ts:50`, `:57` | `:52`, `:59` |
| `server/contracts.ts:303-305`, `server/local-routing.ts:17-20`, `server/drivers/acp/capabilities.ts:17`, `server/drivers/acp/core.ts:99`, `:861-863` | no move |

Commits that touch a cited file and change no statement here:
`57feef2329` and `a02dbd270e` (`server/harness/registry.ts`),
`3ae5232968` (`server/drivers/claude.ts`; its change of
`server/runtime/capabilities.ts` is item 5), `c241ac559c` (a new ACP engine in
`server/drivers/builtIn.ts`, `server/runtime/capabilities.ts` and
`server/drivers/acp/core.ts`), `b63feddff4` (`server/drivers/acp/core.ts`)
and the other `server/index.ts` commits of the range. These are not owned
here and were read only for line moves.

## 2. Files read completely

Six subagents read the files, one for each group. I checked the key
findings against the code: the lines that this file cites for the contract,
the busy checks, the stop paths, the fake driver, the registry view of the
flags, the name tables and the steer gate in the UI.

**The contract and its documents.** `server/contracts.ts` (663),
`server/runtime/capabilities.ts` (66) and its test (99),
`server/drivers/acp/capabilities.ts` (23), `server/drivers/builtIn.ts` (66),
`server/drivers/native.ts` (118), `packages/phone-protocol/src/runtime-events.ts`
(213), `docs/runtime-contract.md` (144), `docs/custom-engines.md` (235),
`shared/runtime-events.ts` (1), `packages/phone-protocol/src/turn-progress.ts`
(68), `packages/phone-protocol/src/approval-mode.ts` (112),
`server/runtime/level.ts` (37) and its test (94),
`server/harness-capabilities.ts` (60), `server/turn-context.ts` (81),
`server/drivers/claude-auth-recovery.ts` (105),
`server/drivers/acp/startup-recovery.ts` (21), `server/drivers/retry.ts` (258).

**The ACP core.** `server/drivers/acp/core.ts` (1611, in two ranges, 1-800
and 800-1611), `acp/host.ts` (374), `acp/steer.ts` (190) and its test (161),
`acp/turn-state.ts` (138) and its test (114), `acp/driver-hooks.ts` (119),
`acp/rpc-error.ts` (51) and its test (54), `acp/custom.ts` (55),
`acp/config-decode.ts` (13), `acp/host.test.ts` (91),
`acp/shared-process.test.ts` (371), `acp/tool-log.ts` (71),
`server/engine-stop.ts` (21).

**The other drivers.** `server/drivers/claude.ts` (2016, in five ranges),
`server/drivers/codex.ts` (1585, in four ranges), `server/drivers/pi.ts`
(1014, in four ranges), `server/drivers/engine-errors.ts` (234),
`codex-errors.ts` (147), `codex-process.ts` (132), `claude-limits.ts` (130),
`codex-update.ts` (38), `codex-login.ts` (66), `codex-mcp-mount.ts` (77),
`codex-questions.ts` (58), `pi-session.ts` (29),
`shared/tool-scope-support.ts` (24).

**The callers.** `server/harness/registry.ts` (595), `server/tested-ai.ts` (346),
`server/default-model-selection.ts` (99), `server/host/room-sessions.ts` (404),
`server/engine-check.ts` (65), `server/member-turn.ts` (27),
`server/automatic-recovery.ts` (33).

**The fakes and the tests.** `server/testing/fake-driver.ts` (100),
`server/testing/registry.ts` (49), `server/runtime/testing/fake-runner.ts` (343),
`server/runtime/testing/fake-clock.ts` (28), `server/testing/stream-script.ts`
(72), `server/testing/fake-claude-cli.ts` (1415, in two ranges),
`server/harness/registry.test.ts` (789), `server/harness/registry-start-read.test.ts`
(248), `evals/providers/mock/scripted-plan.ts` (47) and its test (53),
`scripts/control-omb.ts` (556), `server/testing/events.ts` (46),
`server/testing/live-reply-cases.ts` (59), `server/testing/room-handoff-agent.ts`
(269), `server/testing/fakes-self-contained.test.ts` (45),
`fake-claude-cadence.test.ts` (54), `fake-claude-dump.test.ts` (138),
`server/testing/oversized-tool-schema.ts` (80), `server/testing/host-timeout.ts`
(10), the six `*-clock-hooks.mjs` files (16 to 30 each),
`server/harness/text-items.testkit.ts` (53), `server/drivers/capability-fields.test.ts`
(84), `server/drivers/acp/live-reply-matrix.test.ts` (81),
`server/drivers/acp/approval-matrix.test.ts` (125),
`server/drivers/claude-live-reply.test.ts` (55),
`server/drivers/tool-scope-coverage.test.ts` (18).

**The UI.** `DESIGN.md` (420), `server/routes/instances.ts` (597),
`src/components/Composer.tsx` (980), `ComposerQueuedMessages.tsx` (173),
`composer-simple.ts` (87), `shared/follow-up.ts` (37), `src/lib/follow-up.ts`
(72), `PendingApproval.tsx` (373), `src/lib/stop-turn.ts` (106),
`src/state/turn-status.ts` (123), `thread-approval.tsx` (60),
`model-picker-reasoning.ts` (61), `ModelPicker.tsx` (1017),
`ModelPickerBusyMenu.tsx` (25), `src/lib/approval-mode-options.ts` (83),
`EngineLibrary.tsx` (134), `src/lib/engine-rail.ts` (67),
`EnginesSettings.tsx` (602), `EngineSetup.tsx` (737).

**Read in ranges, or with long lines cut.** A file in this list was not read
completely. Its facts are marked with the range.

- `server/index.ts` (15,276): all of `beginTurn` (7424-8521) at full width.
  These ranges with each line cut at 300 to 700 characters: 1380-1392,
  2175-2275, 2484-2494, 2560-2656, 2720-2736, 3746-3756, 4236-4250,
  4362-4372, 4733-5060, 5756-5770, 5895-6100, 6925-7260, 8599-8900,
  9062-9072, 9485-10500, 11695-11895, 15220-15240.
- `server/drivers/acp/acp.test.ts` (3727): 1-120, 243-467, 1225-1253,
  1609-2067, 2194-2686, 2759-3727.
- `server/procs.ts` (735): 406-436, 472-542, 600-735.
- `server/drivers/openai-chat.ts` (999): 200-219, 510-549, 940-999.
- `server/engine-memory.ts` (929): 45-58, 820-929. 980 lines at `eb9059671`, where only 440-480 and 878-980 were read again.
- `server/turn-dispatch-guard.ts` (178): 11-51, 105-170.
- `src/state/store.tsx` (3278): 380-520, 1010-1110, 1300-1360, 1595-1630,
  1725-1745, 2285-2345, 2415-2515, 2725-2835, 3175-3245, lines cut at 500
  to 600 characters.
- `server/routes/bot-messages.ts` (872): 380-440, 670-872, lines cut at 450
  to 500 characters.
- Lines cut at 330 to 400 characters: `ComposerSendButton.tsx` (79),
  `EngineAccounts.tsx` (360), `DeviceSignIn.tsx` (271),
  `ApprovalModeSelector.tsx` (202), `ModelSection.tsx` (163),
  `ModelPickerFull.tsx` (211), `SimpleModelMenu.tsx` (354),
  `simple-model-menu.ts` (235).
- Small ranges: `server/drivers/acp/quiet-status.ts` (17-37, 325-370),
  `server/tool-count-limit.ts` (92-120), `server/runtime/types.ts` (60-80,
  237-386), `server/runtime/runtime.test.ts` (12-77), `server/workspace.ts`
  (1-40), `server/routes/channels.ts` (535-630), `src/components/ChatView.tsx`
  (160-215, 995-1040), `src/components/ActivityPanel.tsx` (55-110),
  `src/lib/inspector.ts` (85-115).

**The read of the update to `54a74441f`.** The notes of five subagents are
in `.research/` of this worktree. The writer read at `54a74441f`:
`server/drivers/acp/tool-call-details.ts` (32, completely),
`server/drivers/acp/core.ts` (418-424, 493-525, 554-690, 940-972),
`server/drivers/permission-command.ts` (55-75, 128-136),
`server/drivers/retry.ts` (60-120, 200-227), `server/contracts.ts` (the net
diff, 130-134, 609-626, and the anchors of the table),
`server/drivers/pi.ts`, `server/drivers/claude.ts`,
`server/routes/bot-messages.ts` and `server/runtime/types.ts` (the net
diffs), `server/drivers/codex-errors.ts` (14-18, 90-94, 137-170),
`server/drivers/codex.ts` (1278-1292), `server/testing/fake-claude-cli.ts`
(532-562), `src/components/ModelPickerBusyMenu.tsx` (19, completely) and
`src/components/ModelPicker.tsx` (38-72, 446-456). It read the net
`git diff --stat` of each file that this file cites, except
`server/index.ts`.

The update to `551b3a887f` (batch 25) read the diffs of `bfefcb28e6`,
`3da8392808` and `37e62952ef` for the driver files. It read completely at
`551b3a887f`: `server/drivers/pi-direct-mcp.ts` (200),
`server/drivers/chat-direct-mcp.ts` (198),
`server/drivers/claude-startup.ts` (20) and `server/perf/engine-start.ts`
(85). It read these ranges at `551b3a887f`: `server/drivers/pi-mcp-servers.ts`
14-32, `server/drivers/chat-mcp-tools.ts` 90-111 and 765-775,
`server/drivers/pi.ts` 62-67 and 560-575, `server/drivers/claude-sdk.ts`
18-23, `server/drivers/pi-mcp-extension.ts` 1-14 and 845-853,
`server/drivers/grok-build/driver.ts` 72-76, 194-195 and 225-226,
`server/contracts.ts` 303-305, `server/local-routing.ts` 17-20, and the
`server/index.ts` lines of "Lines that moved". It ran `git log` over the
cited driver files for the range.

The update to `3597bf62b6` (batch 26) read the whole diffs of
`ccc00ac386`, `4110a54ce2`, `b0b1bb2148` and `42a90fbdc0`, with their
tests. A second read of batch 26 read the new test file
`server/drivers/grok-build/agent-store.test.ts` (776) of `4110a54ce2`
completely, with `server/drivers/grok-build/agent-host.ts` 38-66 and
130-290, `server/drivers/grok-build/driver.ts` 180-210 and
`server/drivers/acp/core.ts` 1170-1185. It read completely at `3597bf62b6`: `server/drivers/pi.ts` (750),
`server/drivers/pi-warm.ts` (116), `server/drivers/pi-process.ts` (188),
`server/drivers/pi-launch.ts` (134), `server/drivers/pi-models.ts` (197),
`server/drivers/pi-session.ts` (30),
`server/drivers/grok-build/agent-store.ts` (524) and
`server/stdio-lines.ts` (41). It read these ranges:
`server/drivers/grok-build/bridge.ts` 76-137,
`server/drivers/grok-build/driver.ts` 74-78 and 186-207,
`server/contracts.ts` 346 and 372-378, `server/drivers/acp/core.ts` 409-410,
464 and 1380, and the `server/index.ts` lines of "Lines that moved".

## 3. How it works

### 3.1 The three layers (checked: `contracts.ts:253-364`, `:597-657`)

1. `ProviderDriver<Config>` (`:640-657`) has `driverKind`, `metadata`
   (`displayName`, `supportsMultipleInstances?`, `access?`, `cliVersion?`),
   `install?`, `models`, `decodeConfig`, `defaultConfig` and `create`.
   - `decodeConfig` "throw[s] on invalid (→ shadow)" (`:651`).
   - `create` "must reject, never throw synchronously" (`:655`). The registry
     catches both a throw and a rejection (`registry.ts:207-219`), so this rule
     has no effect.
2. `ProviderInstance` (`:597-632`) has the models and the model refresh
   (`:602-612`), `snapshot()`, the optional sign-in hooks (`:613-622`), the
   one-shot calls `generateText?`, `generateMemoryText?` and
   `reviewPermission?` (`:626-630`), `dispose()` (`:631`) and `adapter`.
   `reviewPermission` is separate "so no security capability is inferred from
   a generic helper" (`:629`).
3. `ProviderAdapter` (`:253-364`) has `provider`, `capabilities`, and these
   methods:
   - `sendTurn(input): Promise<{turnId}>` (`:311`)
   - `interruptTurn(threadId, turnId?)` (`:312`)
   - `respondToRequest(threadId, requestId, {behavior, message?, always?})`,
     which "never throws for a vanished ask" (`:313-323`)
   - `steer?(threadId, text, images?)` (`:324-329`)
   - `hasSession(threadId)`, `enginePid?(threadId)`, `stopAll()`,
     `onEvent(listener)`, which returns an unsubscribe function (`:330-334`)
   - optional extras: `cacheKeepWarm`, `compactSession`, `prestart`,
     `contextBreakdown` (`:339-363`).
4. The 31 built-in drivers are in `server/drivers/builtIn.ts:34-66`.
   (changed in v0.1.194: 30 drivers at `builtIn.ts:33-64`. See "Changes up to `26a102f16`", item 1.)
   (changed after v0.1.198: 32 drivers at `builtIn.ts:35-68`. See "Changes up to `741b0e8684`", item 1.)
   - 18 use the ACP core (`createAcpDriver`).
   - 9 use the chat runtime (`createOpenAIChatRuntime`).
   - 4 have their own protocol: `claudeAgent` (stream-json), `codex`
     (app-server JSON-RPC), `piAgent` (RPC) and `museCode` (an SDK).
     (changed in v0.1.195: `claudeAgent` runs on the official agent SDK. See
     "Changes up to `26a102f16`", item 4.)
   - The family of each driver comes from a search for the factory name.
     The driver files of the 27 small drivers were not read.

### 3.2 Create an instance (checked: `registry.ts:198-206`)

1. The registry disposes an old instance with the same id (`registry.ts:178`).
2. An unknown driver name gives a shadow (`:179-192`).
3. `decodeConfig(entry.config)`, or `defaultConfig()` when the entry has no
   config (`:194`).
4. `driver.create(...)` inside six wrappers: `withTurnScope`,
   `withEngineMemory`, `withBotMemoryCap`, `withEngineHomes`,
   `withUnaskedStops`, `withLocalContext` (`:198-204`). Then `shareSnapshot`
   (`:205`) and an optional `decorate` (`:206`).
   (corrected in batch 23: seven wrappers at `2bd09a761d` and eight at
   `68e42e6e61`, `registry.ts:261-267`. See "Changes up to `68e42e6e61`",
   items 1 and 4.)
5. A throw or a rejection in step 3 or 4 gives a shadow with
   `reason: e.message` (`:207-219`).
6. Claude, Codex and pi start no engine process at create. For the ACP core
   this was not checked. Claude and pi wait for the
   model catalog (`claude.ts:731-736`, `pi.ts:373-378`). The ACP core keeps the
   model refresh as a promise, and `sendTurn` awaits it (`acp/core.ts:357-366`,
   `:913`).
7. The ACP core builds the environment of the child process from all of
   `process.env`, then deletes a list of known credential keys
   (`acp/core.ts:333-346`). This is a deny-list.

### 3.3 Send a turn

The common rule: one turn for each thread. Each driver has a map `active`
from thread to turn, and refuses a second turn with an untyped error:

| Driver | Check | Busy state written | Awaits between |
|---|---|---|---|
| ACP | `acp/core.ts:922`, again at `:1022` on the new-session path | `:1105` | `:937` (sign-in check), `:961` (command). The await at `:1020` is before the second check |
| Claude | `claude.ts:951` | `:1168` (warm process) or `:1784` | `:990` (model), `:992-993` (CLI version), `:1162` (tool list), and more on the path to `:1784` (changed in v0.1.195: `:674`, `:1543`) |
| Codex | `codex.ts:408` | `:420` or `:1169` | not read (see section 9) |
| pi | `pi.ts:413` | `:589` | none. At `3597bf62b6`: the check at `pi.ts:189`, awaits at `:184`, `:211` and `:212`, a second check at `:213`, the write at `:311`, and no await between the second check and the write (see "Changes up to `3597bf62b6`", changed in v0.1.201) |
| chat | `openai-chat.ts:518` | not read | not read |

The host prevents the race. `beginTurn` checks `threadBusy` at
`index.ts:7504` and sets `directTurnDispatchClaims` at `:7658`, with no await
between them. `threadBusy` reads that claim (`:2179-2181`). Room turns check
`bot.busy` two times (`:9562-9577`, `:9780-9794`). So the driver race is
latent: a second caller without these checks gets it.

**Flow of `sendTurn` in the ACP core** (`acp/core.ts:911-1476`):

1. Wait for the model refresh and for the background work of the thread.
   Check that the instance is not shutting down (`:912-914`).
2. Parse the tool scope. On an error, throw (`:915-920`).
3. Busy check: throw (`:922`).
4. The approval mode of the turn overrides the `fullAuto` config
   (`:923-925`). Local computer control with `fullAuto` but without an
   explicit "full" mode throws (`:926-929`).
5. If the engine must be signed in before the spawn and it is not: emit
   `turn.started`, `runtime.error {setup: true}`, `turn.completed {ok: false,
   stopReason: "auth_required"}`, and return `{turnId}` (`:933-945`). No
   throw.
6. If the command cannot be resolved: the same three events with
   `"setup_required"` (`:958-974`).
7. Build the process contract (command, arguments, a hash of the environment,
   the folder) and the session key (`:977-1001`). The session key is the
   MCP server list, with its tokens, as JSON text in memory.
8. Reuse a pooled session with the same contract, or close it and wait for
   admission, then check busy again (`:1007-1025`).
9. Write `active`, emit `turn.started`, and run the rest in a detached block
   (`:1105-1109`).
10. The detached block:
    - `initialize`, 300 s, one time for each process (`:1122-1139`)
    - `authenticate` (`:1140-1155`)
    - `session/load` or `session/resume` (120 s), else `session/new` (300 s)
      (`:1172-1235`)
    - `session.started` (`:1324`)
    - `session/prompt` with no hard limit and an idle limit of 15 minutes
      (`:1362-1373`; `quiet-status.ts:17-23`)
    - the stop reason of the answer settles the turn (`:1405-1416`).
11. Return `{turnId}` (`:1475`). With `startupRecovery`, return a held
    acknowledgement instead (`:1038-1043`).

**What `sendTurn` returns, by driver:**

| Driver | Returns when | A failure after that |
|---|---|---|
| ACP | after `turn.started`, before the handshake (`acp/core.ts:1475`) | events only |
| Claude | after the prompt is written to stdin (`claude.ts:1787-1791`) | events only (changed in v0.1.195: before the CLI starts; a failed write ends the turn, `claude.ts:1546-1556`) |
| Codex | before the process starts: `void launchAttempt(0)` (`codex.ts:1394-1395`) | events only |
| pi | after the handshake and the model, before the prompt is accepted (`pi.ts:914`; at `3597bf62b6` after `await begin`, `pi.ts:604`) | events. One path emits `turn.completed` and also throws (`pi.ts:856-862`; at `3597bf62b6` the tool-selection check, `:540-545`) (see "Changes up to `3597bf62b6`", changed in v0.1.201) |
| chat | after the turn starts (`openai-chat.ts:520`, from `turn-flow-comparison.md`) | events only |

The host notes that "an adapter may emit the whole turn before it resolves"
(`index.ts:8319`). So events of a turn can arrive before the host knows its
id. Proposal P2 (the runtime makes the `TurnId`) closes this.

### 3.4 A turn that never started (checked: `contracts.ts:40-49`, `index.ts:8399-8401`)

1. `TurnNotStartedError {turnId}` says "the attempt never reached a prompt or
   client-side action and its process stopped, so the harness may recover
   it" (`contracts.ts:40`). Two subclasses add `known`:
   `TurnAuthenticationRefusedError` (`:51-61`) and
   `TurnUsageLimitRefusedError {resetsAt?, scope, known}` (`:63-79`).
2. A driver holds its acknowledgement and rejects with it when the host set
   `startupRecovery` (`contracts.ts:153-154`). The memory wrapper of the
   registry also throws it, with no `startupRecovery`:
   `new TurnNotStartedError(newId(), "stopped while waiting for memory")`
   (`engine-memory.ts:893`). The wrapper is the second of the six
   (`registry.ts:198`). It acts for the engine kinds in its list
   (`engine-memory.ts:53-57`, `:847`).
   - Claude holds all events except `turn.started` and `session.started`
     until the first model activity. On a sign-in or limit refusal it stops
     the process and rejects (`claude-auth-recovery.ts:63-87`). The wait at
     `:97` has no timer.
   - ACP stops the process tree, then rejects (`acp/core.ts:1442-1445`). If
     the process does not stop, it emits `runtime.error` and
     `turn.completed` instead (`:1447-1450`). A failure is recoverable only
     when it is transient, the prompt was not sent, and it is not a JSON-RPC
     shape error (`acp/startup-recovery.ts:13-21`).
3. The host: "Only the driver can prove a task was never submitted; an error
   string is not that proof" (`index.ts:8399`). It then tries each backup
   engine one time, on the direct path only (`:8452-8496`). A room turn
   stores any rejection as a failed row, with no backup (`:10239-10253`).
4. Before the dispatch, a known limit or sign-out throws a made-up refusal
   with an id `limit-<uuid>` or `signed-out-<uuid>` (`index.ts:8325`). The
   memory wrapper uses `newId()` (`engine-memory.ts:893`). Neither id belongs
   to a turn. At `eb9059671` the wrapper uses the turn id of its owner when
   it knows it, and `newId()` only before that
   (`server/engine-memory.ts:937`, train Z1 `52e796a492`) (changed in
   v0.1.193).
5. `ProviderError` (`contracts.ts:30-38`) is never constructed. A search of
   `server/`, `shared/`, `packages/` and `src/` found no `new ProviderError`.

### 3.5 Stop (`interruptTurn`)

| Driver | What it does | Uses `turnId` | Waits for the end | Last event |
|---|---|---|---|---|
| ACP | `session/cancel`, then after 5 s closes the session or stops the process tree (`acp/core.ts:1091-1104`, `:427-445`) | no (`:1572`) | no | `ok: true, "cancelled"`, or `ok: false, "stop_failed"` |
| Claude | closes stdin and stops at once (`claude.ts:1963`) | no | no | `ok: false, "interrupted"` (`:1654`) (changed in v0.1.195: an interrupt that keeps the process, then a stop after 10 s, `claude.ts:1561-1590`) |
| Codex | `turn/interrupt`, 750 ms, then stops the tree (`codex.ts:646-666`) | no (`:1551-1553`) | yes | from the settle |
| pi | `abort`, then stops the tree (`pi.ts:563-568`; at `3597bf62b6` `:285-291`, and a stopped turn never keeps its process) | no (`:697`) | yes | `ok: true, "cancelled"` (`:290`) (see "Changes up to `3597bf62b6`", changed in v0.1.201) |
| chat | aborts the HTTP request (`openai-chat.ts:961-966`) | yes | yes | `ok: false, "interrupted"` |

Edge cases:

- On a shared ACP process, a stop that times out closes the sessions of the
  other threads too. Each of their turns ends `"exit_before_result"`
  (`acp/core.ts:431-440`). A test shows that Stop takes at least 5.5 s when
  the agent confirms the close (`acp/shared-process.test.ts:323`).
- If the process tree cannot be confirmed stopped:
  - pi throws inside its settle and keeps the thread in `active`
    (`pi.ts:529`, `:542-545`). At `3597bf62b6` it emits a `runtime.error`
    and settles the turn when the process exits after all (`pi.ts:262-267`)
    (see "Changes up to `3597bf62b6`", changed in v0.1.201)
  - Claude returns before it settles (`claude.ts:1645-1649`). That the turn
    then stays in `active` is inferred.
- The host calls `interruptTurn` from about 14 places. Most of them drop a
  rejection with `.catch(() => {})` (group D, table F5).
- The UI sends the `turnId` that it saw start (`src/lib/stop-turn.ts:64-92`).
  The server answers `already-stopped` when that turn is over
  (`routes/bot-messages.ts:825`, `:864`). But the driver does not use the id.

### 3.6 Requests to the person (`respondToRequest`)

1. ACP (`acp/core.ts:622-751`; `:565-686` at `54a74441f`):
   - With no running turn, the driver answers `cancelled` itself
     (`:583-590`; the function `refuse`, `:518-525` at `54a74441f`).
   - It picks only an `allow_once` option, then any `allow*` option, never by
     position (`:637-641`; `:572-575` at `54a74441f`).
   - It arms a 15-minute limit and emits `request.opened` (`:730-750`;
     `:665-685` at `54a74441f`).
   - At `54a74441f` the `tool` of the card comes from the request alone.
     Its `summary` comes from the earlier `tool_call` and
     `tool_call_update` of the same call in the turn, with the fields of
     the request on top (`:592`, `:601-604`). A question keeps its own text
     (changed in v0.1.190, item 1 of the section "Changes up to
     `54a74441f`").
2. `finish` (`acp/core.ts:678-729`; `:613-664` at `54a74441f`) runs one
   time only (`:684`; `:619`). It sends the answer and emits
   `request.resolved`. It returns `"allowed-once"` for an allow, also when
   `always` was granted (`:728`; `:663`).
3. A turn that settles cancels each open request with source `system`
   (`acp/core.ts:565`; `:500` at `54a74441f`). Dispose goes through the
   same settle (`:1602`).
4. The limits by driver:
   - 15 minutes for a permission in each driver (Claude `:448`, Codex
     `:838`, pi `:677-686`)
   - no limit for a question in Claude, Codex and pi (Claude `:511`).
5. `always` is honoured by Claude (allow only, `claude.ts:575`). Codex and pi
   ignore it.
6. The host (`index.ts:4742-4818`):
   - It sends the answer to the engine that runs the turn
     (`runningTurnEngines`, `:4761`).
   - A throw becomes `"unavailable"` (`:4767-4769`).
   - On `"unavailable"`, it dismisses the card and stores the row "Couldn't
     deliver that answer — the request is no longer open, so the action was
     not run" (`:4800-4816`).

### 3.7 Steer

Section 3.12 of [`queue-and-steer.md`](queue-and-steer.md) has the steer of
each driver. New facts:

- Claude returns `"steered"` when the stdin write succeeds
  (`claude.ts:1809-1814`). It never returns `"indeterminate"`. The driver
  holds the result while a steer waits (`:1593-1611`). If the CLI stops
  before a model call reads the text, the text is lost, but the driver
  reported it as delivered (inferred).
- At `54a74441f` pi answers `"refused"` to a steer until pi accepts the
  prompt of the turn, so the server keeps the words for the next turn
  (`server/drivers/pi.ts:538`, `:872`; commit `54588180f`) (changed in
  v0.1.190).
- A Codex question is answered with a steer. A `"refused"` steer gives
  `"unavailable"`. An `"indeterminate"` steer gives `"answered"`
  (`codex-questions.ts:35-40`). An answer that maybe did not arrive is
  reported as delivered.
- When the engine says `"steered"` but the turn ended during the call, the
  host returns 409 "the running turn ended before the steered message could
  be recorded" and stores no row (`index.ts:7211-7216`). The engine has the
  words, and the transcript does not.
- The UI decides "Steer" from `queueing` on the **selected** instance
  (`src/components/Composer.tsx:153-157`). The server decides from `queueing`
  and the presence of `steer` on the **running** instance
  (`routes/bot-messages.ts:404-405`). The two can differ after a backup
  engine takes the turn.

### 3.8 The end of a turn

Each driver ends a turn that started with one `turn.completed {ok,
stopReason, cost, usage?}`, with an optional `runtime.error` before it.
(Changed in v0.1.201: the Claude driver also emits `subagent.completed`
with `failed` for each running child before `turn.completed`. See
"Changes up to `3597bf62b6`", item 6.) The ACP core has one `settle` (`acp/core.ts:558-579`). It does these steps:

1. It returns if the turn is already settled (`:560`).
2. It cancels each open request (`:565`) and fails the pending RPC calls
   (`:566`).
3. It removes the turn from `active` before the last events, because "a
   listener may start the next turn synchronously" (`:567-569`).
4. It emits the optional `runtime.error` and then `turn.completed`
   (`:571-572`).

The stop reasons of the ACP core (group B, table F12) are:

- `ok: true`: `null` and `"cancelled"`
- `ok: false`: `"tool_call_fragment"` (changed after v0.1.187, see the
  section "Changes up to `fa1a92378`"), `"empty_turn"`,
  `"ended_after_tools"`, `"exit_before_result"`, `"spawn_error"`,
  `"stop_failed"`, `"auth_required"`, `"setup_required"`, `"rpc_error"`,
  `"quota"`, and the agent's own reason.
- At `eb9059671` an `end_turn` with no item gives `"auth_required"` with
  `setup: true` in place of `"empty_turn"` when the driver hook
  `signInLost` reports a lost sign-in. That turn has no `unsent`
  (`server/drivers/acp/turn-state.ts:178-182`;
  `server/drivers/acp/core.ts:500`, `:502`; `cd3cb098f4`) (changed in
  v0.1.193).

Five more emit sites are outside `settle` (`acp/core.ts:940-943`, `:965-973`,
`:1318-1319`, `:1426-1427`, `:1449-1451`). The retry after `LiveSwitchRefused`
runs `sendTurn` again with the same turn id. Then `session.started` can come
two times (`:1314`, `:1317`, `:1324`). This is inferred from the code. No
test shows it.

### 3.9 Status, stop all and dispose

- The `snapshot()` of the ACP core does not throw, except when its sign-in
  check throws (inferred). The registry turns any throw into
  `{state: "unavailable", reason: e.message}` (`registry.ts:472-474`).
  - The ACP core runs `cli --version` with an 8 s limit, and maps an error
    to a plain reason. It never shows the CLI output (`acp/core.ts:1478-1502`).
  - pi always says `authenticated: true`, because "pi manages its own
    credentials" (`pi.ts:943-944`; at `3597bf62b6` `:662-663`).
  - The registry shares one read, reuses it for 3 s, and stops waiting
    after 60 s (`registry.ts:71-87`, `:225-239`). It does not stop the probe
    process (inferred).
- `hasSession` is `active.has(threadId)` in each driver. It means "a turn
  runs", not "a native session exists" (`acp/core.ts:1581`; Claude
  `:1974`, Codex `:1565`, pi `:998`, chat `:975`). At `3597bf62b6` pi is
  at `pi.ts:717`, and a kept idle pi process does not count as a session
  (see "Changes up to `3597bf62b6`", changed in v0.1.201). The host does not call it.
- `stopAll` stops each turn. Claude does not wait. pi throws the first
  failure again (`pi.ts:389-393`; at `3597bf62b6` `:142-147`, and it also
  closes each kept process, `pi-warm.ts:111-113`, changed in v0.1.201). The host does not call it.
- `dispose`:
  - ACP sets `disposing`, stops each turn, settles each session as
    "cancelled", clears the listeners, and stops each process tree: EOF,
    500 ms, SIGTERM, 1.5 s, SIGKILL (`acp/core.ts:1595-1607`
    `engine-stop.ts:5-20`).
  - After dispose, `sendTurn` throws "shutting down" (ACP, `:370-373`) or
    "This provider was removed" (Codex, `:351`).
  - The registry has no limit on `dispose` and `disposeAll`
    (`registry.ts:579-595`).

### 3.10 Waits and their limits

| Wait | Limit | Where |
|---|---|---|
| `guardTurnDispatch` awaits `sendTurn` | none | `turn-dispatch-guard.ts:16` |
| pi session handshake | none: `awaitResponse(command, Infinity)`. At `3597bf62b6`: still none for a turn (`openSession`, default `Infinity`), 30 s for a prestart (changed in v0.1.201) | `pi.ts:793`; at `3597bf62b6` `pi.ts:168`, `:520`, `:52`, `:621` |
| ACP `session/prompt` | none hard; 15 min idle | `acp/core.ts:1362-1373` |
| ACP idle timer while a tool runs | stays armed with no end | `acp/host.ts:276`, `acp/core.ts:514` |
| Claude startup hold | none | `claude-auth-recovery.ts:97` |
| ACP admission, model refresh | none | `acp/core.ts:913-914`, `:1020` |
| dispose | none | `registry.ts:579-595` |
| A question to the person | none | `claude.ts:511` |
| A permission | 15 min | `acp/core.ts:733` |
| The watchdog of the host | 20 min for a turn, 2 h with a tool | `index.ts:4922-4924` |
| ACP startup calls | 120 s to 300 s | `acp/core.ts:273-277` |
| Codex RPC calls | 60 s, 180 s at startup | `codex-process.ts:69-74` |
| A steer | Codex 10 s, pi 20 s, ACP request 15 s | `codex.ts:705-721`, `pi.ts:572-588`, `acp/core.ts:275` |
| Status read | 60 s | `registry.ts:71` |
| The connection check of `tested-ai` | 90 s | `engine-check.ts:13`, `:44-50` |

The watchdog of the host is the outer limit for a turn
(`index.ts:4940-5007`). On a stall it calls `interruptTurn`, stores a failed
row, and frees the thread after 6 s.

### 3.11 How the server uses the contract (old note, section 5, checked again)

- Flags gate mounts and refusals:
  - `queueing` and `steer` give `engineCanSteer` (`index.ts:7191`)
  - `effortLevels` (`:7566`)
  - `guestTurns` (`:7528-7531`, 409 `guest_engine`).
- Many decisions use the driver name (section 8, problem 8).
- `ProviderError` is never constructed (section 3.4).
- `TurnNotStartedError` is the only proof of a turn that never started
  (`index.ts:8399-8401`).
- A permission request: `request.opened`, a card, `respondToRequest`, then
  `request.resolved`. The chat driver has a 15-minute limit for a permission
  (`server/drivers/chat-tool-approval.ts:68`).
- Steer: "steered" is recorded, "refused" is queued, and "indeterminate" is
  treated as delivered and never sent again (`index.ts:7180-7249`, `:7217`).
- No shared contract test exists for all drivers (section 6).

### 3.12 The connection check (`tested-ai.ts`)

The check runs in the background, one instance at a time, for the person's
own instances, and only while no default model is saved (`tested-ai.ts:62-66`,
`:125`, `:242-263`). It does not call `sendTurn`. It calls `generateText ??
generateMemoryText` with the prompt "This is a connection check. Reply with
the single word OK." and a 90 s limit (`engine-check.ts:12-13`, `:36-65`). A
regular expression over the CLI text decides "signed out"
(`engine-check.ts:14`). So a pass says nothing about the path of a turn.

## 4. The data

### 4.1 The capability flags (checked: `contracts.ts:255-310`)

There are 26 fields. One is mandatory: `sessionModelSwitch: "in-session" |
"unsupported"`. No production code reads it. A search found it only where
drivers set it and in tests. There is no flag for streaming, interrupt or
approvals.

| Group | Flags | Main readers |
|---|---|---|
| Tool mounts | `agentsMcp`, `computerMcp`, `composioMcp`, `phoneMcp`, `browserMcp`, `dataMcp`, `emailMcp`, `deviceMcp`, `localComputerMcp`, `customMcp`, `hooks`, `mcpToolsFoundByName` | `index.ts` integration block (7792-8252), room turns, `automatic-recovery.ts:28` |
| Media | `images`, `nativeImageInput`, `nativeVideoBytes` | `Composer.tsx:292`, `turn-images.ts:187-219` |
| Model | `effortLevels`, `modelVariants`, `sessionModelSwitch` | `index.ts:7566`, `member-turn.ts:4-15`, `default-model-selection.ts:69-76` |
| Steer | `queueing`, `steerImages` | `index.ts:6095`, `:7191`, `routes/bot-messages.ts:405` |
| Session | `strictResume`, `nativeCompaction`, `contextReading`, `engineAdmission` | `index.ts:6939`, `:6977`, `:7725`, `engine-memory.ts:898` |
| Guests and questions | `guestTurns`, `askTool` | `index.ts:7529`, `:9370`, `:9550`, `:4020` |

Facts about the flags:

- Each driver writes its own block: Claude `claude.ts:1938-1959`, Codex
  `codex.ts:1531-1547`, pi `pi.ts:960-975`, chat `openai-chat.ts:951-959`. All
  18 ACP drivers share `acp/capabilities.ts:4-23`. (changed in v0.1.194: 15
  drivers of `./acp/*`, Antigravity and the SDK coding engine.)
- Claude's `strictResume` is a getter that depends on the CLI version
  (`claude.ts:1955-1957`). The value can change between a read and a turn.
- The doc of `localComputerMcp` says that a full-auto instance "must leave
  this false" (`contracts.ts:290`). Each driver sets it to true with no
  condition (`acp/capabilities.ts:17`, `claude.ts:1958`, `codex.ts:1537`).
  (changed in v0.1.194: the SDK coding engine sets it to `false`. See
  "Changes up to `26a102f16`", item 3.)
  Claude and pi refuse host control under full auto inside `sendTurn`
  (`claude.ts:958-961`, `pi.ts:414-419`). A check for Codex was not found.
- The table of flags by driver is in the group C report. For example,
  `queueing` is true in Claude, Codex, pi and chat, and in ACP only when the
  engine has a steer method.

### 4.2 The second table by driver name (checked: `runtime/capabilities.ts:15-20`, `level.ts:16-21`)

- `ENGINES` has 31 rows of `{resume, transcript?}` (`runtime/capabilities.ts:17-49`).
- `engineCapabilities(kind)` adds `nativeReviewer`, `full`, `edits` and
  `subagents: false` from the name lists of `approval-mode.ts:22-45`.
  (At `3597bf62b6` `subagents` is `driverKind === "claudeAgent"`. See
  "Changes up to `3597bf62b6`", item 5.)
- No production code calls `engineCapabilities`. The level rule calls the
  name lists directly (`runtime/level.ts:16-21`). Only a test keeps the two
  in agreement (`level.test.ts:67-86`).
- `docs/runtime-contract.md:116` says: "Engine drivers declare capabilities
  … The level rule and the continuation rule read these flags, never driver
  names." The code does not do this.

### 4.3 The input of a turn (`SendTurnInput`, `contracts.ts:125-231`)

About 40 fields. The ones that change the contract:

- `threadId`, `text`, `images?`, `videos?`, `model?`, `effort?`, `variant?`
- `resumeCursor?: unknown`, `sessionReset?` (wins over the cursor), and
  `recoveryText?` (sent one time when the engine refuses the cursor)
  (`:150-160`)
- `startupRecovery?`: hold the acknowledgement, and permit
  `TurnNotStartedError` (`:153-154`)
- `engineAdmission?(start, joining?)`: the driver asks for a slot of memory
  itself (`:155-158`)
- `approvalMode?`, `approvalModeNow?()`, `toolScope?`, `guestConfined?`
- `transcript?`, `system?`, `systemStable?`, `systemVolatile?`
- `integrations?` with the MCP servers. Their `env`, `headers` and
  `hooks.token` are credentials (`:177-214`). Remote headers are "never on
  argv" (`:240`)
- `mcpCallTimeoutMs?`, 10 minutes by default (`:227`).

The turn id is not an input. The driver makes it (`acp/core.ts:930`:
`turnId = retryOf ?? newId()`).

### 4.4 Outcomes and errors

- `RequestOutcome = "allowed-once" | "rejected" | "answered" | "unavailable"`
  (`contracts.ts:122`).
- `SteerOutcome = "steered" | "refused" | "indeterminate"` (`:382`).
- `ProviderErrorCode` (`:20-28`): `missing_cli`, `invalid_credentials`,
  `inactive_subscription`, `insufficient_funds`,
  `quota_or_region_restriction`, `upstream_outage`, `model_catalog_outage`.
- The busy refusal and most refusals before a turn are plain `Error` with
  text.
- Error classification:
  - `classifyError` decides retry or stop from text and status
    (`retry.ts:188-214`): 3 tries, 1 s, 3 s, 8 s, ±25%.
  - `engineFailureKind` names the failure (`engine-errors.ts:90-100`).
  - Codex has its own `codex-errors.ts`. pi passes raw text. Neither calls
    `engine-errors.ts`.
  - At `54a74441f`: when the text names an explicit status, `classifyError`
    hides each other 400 to 404 or 422 before its terminal patterns
    (`server/drivers/retry.ts:110-117`, `:200-227`). `codex-errors.ts` has
    one more text: a conversation that another Codex process holds
    (`codex-errors.ts:15-17`, `:93`, `:142-144`). It still does not call
    `engine-errors.ts` (changed in v0.1.190, items 4 and 5 of the section
    "Changes up to `54a74441f`").
  - At `eb9059671`: "reached your specified API usage limits" is `quota`,
    before the `400` row (`server/drivers/retry.ts:55`, `:70`, `:75`,
    `a224fc748b`) (changed in v0.1.193).

### 4.5 The events

`RuntimeEvent` is one type, in `packages/phone-protocol/src/runtime-events.ts`.
`shared/runtime-events.ts:1` and `contracts.ts:6-17` export it again. It has
21 values of `type`. The base fields are `eventId`, `provider`,
`providerInstanceId?`, `threadId`, `createdAt`, `turnId?`, `itemId?`,
`requestId?`, `raw?` and `synthetic?` (`:24-38`). The live-only kinds
`item.output` and `turn.progress` are in the same union as the stored kinds
(`:116-121`). [`event-bus-fold.md`](event-bus-fold.md) section 4.1 has the
full list. At `eb9059671` `request.opened` has `declinable?: boolean` for a
question that the person may decline (an MCP elicitation form)
(`packages/phone-protocol/src/runtime-events.ts:155-157`, `fae1b3d895`)
(changed in v0.1.193). At `3597bf62b6` the union has three more values:
`subagent.started`, `subagent.updated` and `subagent.completed`
(`runtime-events.ts:140-158`) (changed in v0.1.201). See "Changes up to
`3597bf62b6`", item 6.

### 4.6 What the client gets

`registry.describe()` copies 13 flags by hand into the instance list
(`registry.ts:542-558`):

- the tool mounts: `computerMcp`, `agentsMcp`, `composioMcp`, `phoneMcp`,
  `deviceMcp`, `dataMcp`, `emailMcp`, `browserMcp`, `localComputerMcp`
- `images`, `effortLevels`, `modelVariants`, `queueing`.

It also makes two values from the presence of methods: `approvalReview` and
`backgroundText`. A shadow gets three false flags (`:524`). The client does
not get `sessionModelSwitch`, `steerImages`, `guestTurns`, `strictResume`,
`nativeImageInput` and the other fields. (changed in v0.1.198: the client gets
`nativeImageInput`, and the block is at `registry.ts:722-738`. See "Changes
up to `68e42e6e61`", item 3.)

## 5. The UI

The UI never sees an adapter. It reads `GET /api/instances`, which gives
`{instances: InstanceInfo[]}` (`server/routes/instances.ts:119-126`,
`src/state/store.tsx:415-468`).

**Effort and variants** (`src/components/ModelPicker.tsx:54-196`):

- `modelVariants` shows the variant row (`:72-74`).
- No `effortLevels` hides the effort control (`:75-76`).
- The compact form is a select, "Reasoning effort", with "Default".
- The full form is pills: "Send no effort level and let the provider decide"
  and "Ask for {level} reasoning effort".
- While a turn runs, the menu shows "Reasoning level applies from the next
  message" and "Stop this thread's turn before changing its model"
  (`ModelPickerBusyMenu.tsx:5-24`).
- The UI blocks each model change while a turn runs (`ModelPicker.tsx:466`).
  It never sees `sessionModelSwitch`.

**Steer or queue** (`Composer.tsx:153-157`, `:530`; `composer-simple.ts:57-87`):

- `canSteer` reads `queueing` of the selected instance.
- With steer:
  - the button says "Send into the running turn", or "Add this to what
    {name} is doing" in the Simple mode
  - the menu has "Steer now", "Queue" and "Restart turn".
- Without steer, the button says "Queue message", with the hint "Sends when
  the current turn finishes".
- In the strip of queued messages:
  - an engine without `queueing` gets "Stop and send", which stops the turn
    (`Composer.tsx:446-448`, `:756`)
  - an engine with `queueing` gets "Steer" and "Steering…"
  - the steering state clears after 20 s in the client
    (`Composer.tsx:483-491`).

**The approval card** (`src/components/PendingApproval.tsx:47-373`):

- The card comes from stored messages of kind `options`, not from the
  `request.opened` event (`:47-62`).
- The text field is locked with "Answer the approval above to continue"
  (`Composer.tsx:906`).
- The buttons are "Allow once", "Deny", "Always allow", "Allow for this
  session" and "Cancel turn". "Cancel turn" calls `interruptTurn`
  (`:319-323`).
- The headline uses the tool name of the engine (`Bash`, `shell`, `Read`,
  `Write`, `Edit`) (`:107-119`).
- An "Always allow" grant is saved before the answer is sent
  (`store.tsx:2436-2446`).

**Stop**:

- The button has the label "Stop this turn" (`Composer.tsx:524-526`,
  `:928-944`).
- `sendStop` ignores a second press within 1 s and sends the `turnId` of the
  live turn (`stop-turn.ts:64-92`).
- A room stop drops an engine error and answers `{ok: true}`
  (`routes/bot-messages.ts:852`).

**Engine state**:

- `needsCli` is `state !== "available"`, and `needsSignIn` is "available" and
  `authenticated === false` (`EngineSetup.tsx:22-33`).
- `engineReady` has a special case by name: `clineAgent` needs
  `authenticated === true` (`EngineLibrary.tsx:11-17`).
- The texts are "Setup required", "Sign-in required" and "No model provider
  apps detected yet.".
- The raw `snapshot.reason` is shown in an alert (`EngineSetup.tsx:631-670`).

**Decisions by driver name in the UI**:

- approval levels (`approval-mode.ts:22-45`, `approval-mode-options.ts:28-82`)
- variant labels (`model-picker-reasoning.ts:13-16`)
- the sign-in texts (`DeviceSignIn.tsx:21-28`)
- the account groups (`EngineAccounts.tsx:20-26`)
- the update button (`EnginesSettings.tsx:277`).

## 6. The tests

- **The fake driver** (`server/testing/fake-driver.ts:12-100`):
  - The options are `kind`, `failCreate`, `failSnapshot`, `hangSnapshot`,
    `holdSnapshot`, `answer` and `effortLevels`.
  - The handle records `created` (with an `emit` function),
    `decodedConfigs`, `disposed` and `probes`.
  - `sendTurn` returns `{turnId: "fake-turn"}` and emits nothing (`:79`).
  - `hasSession` is always false. `respondToRequest` returns
    `"unavailable"`. There is no `queueing` and no `steer`.
  - After `dispose`, all methods still work.
  - Tests push events through `emit` (`harness/bus.test.ts:23-50`).
- **The registry tests** (`registry.test.ts`, `registry-start-read.test.ts`)
  check these behaviours with the fake driver:
  - an unknown driver, a bad config and a failed create become shadows
    (`:77-114`)
  - creation is concurrent, in config order (`:116-159`)
  - a dispose during a load does not bring the instance back (`:161-180`)
  - concurrent probes merge (`:347-362`), and the 60 s limit holds
    (`:243-262`)
  - effort levels are forwarded (`:265-281`).
- **The fake engine** (`fake-claude-cli.ts`):
  - It acts as the Claude CLI in the stream-json mode and in the one-shot
    mode. (changed in v0.1.195: it speaks the SDK's control protocol. See
    "Changes up to `26a102f16`", item 13.)
  - About 100 `FAKE_CLAUDE_*` variables script it. `FAKE_CLAUDE_MODE` has
    17 values, for example `happy`, `hang`, `exit-early`, `usage-limit`,
    `not-logged-in` and `malformed`.
  - Files on disk act as gates (`RELEASE`, `FINISH_GATE`, `STEER_GATE`).
  - The header (`:2-102`) lists only a part of the variables.
  - It decides some calls from the words of the prompt, for example "This is
    a connection check." (`:506-540`).
  - At `54a74441f` a title call with no scripted reply exits with 1 and
    prints no result. The failed connection check still prints a made-up
    usage and a cost (`fake-claude-cli.ts:534`, `:558-561`; commit
    `b57f40e4d`) (changed in v0.1.190).
  - Each dump writes all of `process.env` to a file (`:451`, `:919`).
  - `scripts/control-omb.ts:133-271` starts a server with this engine in a
    sealed environment, and passes only the fake variables through.
- **The fake runner** (`server/runtime/testing/fake-runner.ts`) is the fake
  `TurnRunner` of the runtime, not a driver. It runs scripts (`complete`,
  `fail`, `hang`, `handOut`), records calls, and can throw one time to test
  "no method may throw into the runtime" (`runtime/types.ts:309`).
- **Tests across drivers.** No single suite runs the contract on all
  drivers.
  - The live reply cases (`live-reply-cases.ts:18-44`) run on 14 ACP drivers,
    Claude, Codex, the chat providers and pi. Only the `stop` action takes
    part. `steer` is left out (`acp/live-reply-matrix.test.ts:40`).
  - The approval matrix runs on 7 ACP drivers
    (`acp/approval-matrix.test.ts:35-124`).
  - `capability-fields.test.ts:74-83` creates each built-in driver and checks
    one absent field.
  - No test runs `hasSession`, `stopAll`, the outcomes of `steer`, an
    interrupt with no turn, or a call after `dispose` on each driver.
- **Time** is controlled in five ways:
  - `vi.useFakeTimers`
  - `FakeClock` (`fake-clock.ts:3-28`)
  - gate files
  - `--import` hooks that rewrite source at fixed text anchors
    (`stall-clock-hooks.mjs:17-21`)
  - `hostTimeout`, which doubles a limit on Windows (`host-timeout.ts:5-10`).

## 7. Ours compared

Our state: `crates/bot-engine/src/lib.rs` has only its doc line.
`crates/bot-protocol/src/event.rs` has `Event`, `EventKind` (`TurnStarted`,
`TurnCompleted { outcome }`) and `Outcome` (`Completed`, `Failed`,
`Interrupted`). Step 2.5 adds the other three kinds of D20.

| Part | Reference | Ours (plan, step 3) | Crate and module |
|---|---|---|---|
| Layers | Driver, instance, adapter (`contracts.ts:253-657`) | One `Driver` trait. The registry (step 4) makes the instances | `bot-engine::driver` |
| Start a turn | `sendTurn(input) -> {turnId}`. The driver makes the id. Events go to listeners (`:311`, `:334`) | `send_turn(TurnRequest)` returns a stream of events. With P2 the runtime makes the `TurnId` | `bot-engine::driver` |
| Stop | `interruptTurn(threadId, turnId?)`, mandatory. Four of five drivers ignore the id | `interrupt`, gated by a flag in PR 3.5 | `bot-engine::driver` |
| Requests | `respondToRequest`, mandatory, never throws | not in step 3 | later step |
| Steer | `steer?` and `queueing` | not in step 3 | step 7 or 8 |
| Flags | 26 fields, one mandatory and not read; a second table by name | `Capabilities` with streaming, interrupt, approvals, tools (PR 3.2) | `bot-engine::capabilities` |
| Refusals | `TurnNotStartedError` and two subclasses; the rest are text | `DriverError`, which names the missing capability (PR 3.2) | `bot-engine::error` |
| End of a turn | `turn.completed {ok, stopReason}`, with different values for a stop | `turn.completed { outcome }` (D20) | `bot-protocol::event` |
| Fake | `fake-driver.ts`: fixed id, no events | A fixed list of events and flags that the test sets (PR 3.4) | `bot-engine::fake` |
| Fake engine | `fake-claude-cli.ts`, about 100 variables | step 9 (P41) | `bot-engine`, step 9 |

Where we differ, and whether it is better:

- **The stream of events from `send_turn`.** This is better: the events of a
  turn cannot reach a consumer before the turn is known, as they can in the
  reference (`index.ts:8319`). Together with P2, it also removes the
  quarantine of early events.
- **Flags for streaming, interrupt and approvals.** This is a difference
  with no reason from the reference. Each driver of the reference must have
  `interruptTurn` and `respondToRequest`, and must stream through `onEvent`.
  A stop is a promise of the contract, not an option. See P52.
- **`DriverError` that names a capability.** This is better than plain
  text, if it also has a busy refusal and a "not started" refusal. See P54
  and P55.
- **An engine that raises no requests (v0.1.195).** D22 says each driver
  answers a request. The SDK coding engine of the reference never raises
  one (item 2 of "Changes up to `26a102f16`"). It agrees with D22: it
  answers each request, and there are none. But the reference needs two
  facts outside its capability record for it: a flag patched after
  `create`, and a list of driver names (item 3). See P1423 of the plan.
- **The Claude adapter (v0.1.195).** The reference now reaches Claude
  through the official agent SDK and the CLI's control protocol (item 4).
  Our plan for the Claude adapter (steps 9 and later) was written for the
  stream-json flags. See P1425 of the plan.

## 8. Where we can be better

Each point has a reason: a wrong state that the compiler refuses, less code,
or a problem of the reference that we do not copy.

1. **P52. Make interrupt mandatory, and remove the flags with no reference
   basis.** Reason: in the reference, each driver has `interruptTurn` and
   `respondToRequest` (`contracts.ts:311-323`). A Stop that the engine can
   refuse is a turn that does not end. Keep the flags that the reference
   reads, when a step reads them.
2. **P53. `interrupt(thread, turn)` with a required `TurnId`.** Reason: Claude,
   Codex, pi and ACP ignore the id (`claude.ts:1963`, `codex.ts:1551-1553`,
   `pi.ts:563-568`, `acp/core.ts:1572`). A late Stop can stop the next turn.
   Only the chat driver checks it (`openai-chat.ts:961-966`). This extends
   P35 down to the trait.
3. **P54. A typed busy refusal, and a busy slot that is taken before the first
   await.** Reason: five drivers throw the same text
   (`acp/core.ts:922`, `claude.ts:951`, `codex.ts:408`, `pi.ts:413`,
   `openai-chat.ts:518`). In ACP and Claude, awaits come between the check
   and the write. An entry API of a map, or a guard that frees the slot on
   `Drop`, refuses the race at compile time.
4. **P55. One meaning of `send_turn`.** It returns `Ok` when the engine took the
   prompt, or `Err(NotStarted)` when no work was done. After `Ok`, a failure
   comes only as events. A failure never comes as both. Reason: Codex
   returns before the process starts (`codex.ts:1394`). pi emits
   `turn.completed` and also throws (`pi.ts:856-862`). Only the driver can
   prove that no work was done (`index.ts:8399`). `NotStarted` carries no
   made-up id: the reference makes ids that belong to no turn
   (`engine-memory.ts:893`, `index.ts:8325`). With P2 the runtime already has
   the `TurnId`.
5. **P56. One outcome for a stop.** A stop ends with `Outcome::Interrupted`, in
   each driver. Reason: pi and ACP report `ok: true, "cancelled"`, Claude
   `ok: false, "interrupted"` (`pi.ts:567`, `claude.ts:1654`). D20 has the
   enum. The contract test must check it.
6. **P57. One `Capabilities` struct, and each field has a reader.** No getter, and
   no second table by name. Reason: `sessionModelSwitch` has no reader. Claude's
   `strictResume` is a getter (`claude.ts:1955-1957`). The runtime has a table
   by name that only a test keeps correct (`runtime/capabilities.ts:17-49`,
   `level.test.ts:67-86`). The registry copies 13 fields by hand
   (`registry.ts:542-558`). With `serde`, the client view is the same struct.
7. **P58. An optional method exists only with its flag.** For example
   `fn steer(&self) -> Option<&dyn Steer>`. Reason: the host checks both
   `queueing` and `steer` (`index.ts:7191`, `routes/bot-messages.ts:405`).
   The UI checks only `queueing`, of another instance (`Composer.tsx:153-157`).
8. **P59. A fake driver that obeys the contract.** It uses the `TurnId` of the
   request, emits a script of events in order, keeps a busy state for each
   thread, and refuses calls after dispose. Reason: the fake of the reference
   returns `"fake-turn"` for each turn and emits nothing (`fake-driver.ts:79`).
   So it cannot test the correlation of turns or the busy rule.
9. **P60. One contract test for all drivers.** A function
   `driver_contract(make_driver)` checks these points:
   - the order of events ends with one `turn.completed`
   - a stop gives `Interrupted`
   - a stop with no turn is `Ok`
   - a second turn on a thread gets the busy refusal
   - a call after dispose gets a refusal.

   It runs on the fake now and on the chat driver in step 5. Reason: the
   reference repeats tests for each family and never tests some methods
   (section 6).
10. **No wait without a limit** (extends P6, no new number). New lines of the reference:
    `pi.ts:793` (`Infinity`), `turn-dispatch-guard.ts:16`,
    `registry.ts:579-595` (dispose), `claude-auth-recovery.ts:97`,
    `acp/host.ts:276` (the idle timer is armed again while a tool runs).
11. **P61. An environment allow-list for an engine process.** Reason: the ACP core
    copies all of `process.env` and deletes known keys
    (`acp/core.ts:333-346`). An unknown secret reaches the engine. Step 9.
12. **P62. Readiness as one enum**, for example `Ready`, `NeedsSignIn`,
    `NeedsInstall`, `Unavailable { reason }`. Reason: the UI derives it in
    four places, with a special case by name (`EngineLibrary.tsx:11-17`). pi
    always says signed in (`pi.ts:943-944`). Step 4.
13. **P63. A fake engine with one typed script file**, not about 100 environment
    variables, and no routing by the words of a prompt. Reason:
    `fake-claude-cli.ts:2-102` lists only part of the variables, and it
    routes on prompt text (`:506-540`). Step 9.
14. **P64. "Steered" only after the engine confirms it.** A pipe write is
    `Indeterminate`. The host stores each `Steered` and `Indeterminate` text
    as a row, also when the turn ended during the call. Reason: Claude returns
    `"steered"` after a stdin write (`claude.ts:1796-1815`). Codex reports an
    `"indeterminate"` question answer as `"answered"`
    (`codex-questions.ts:35-40`). The host returns 409 and stores no row
    after `"steered"` (`index.ts:7211-7216`). Step 7 or 8, with P34.
15. **P1423 to P1426 (v0.1.195).** One fact in the driver's record for an
    engine that decides its own actions (P1423). A stop with a deadline, and
    the fold drops what a stopped turn says (P1424). The Claude adapter as a
    client of the CLI's control protocol (P1425). Sign-in methods as one
    typed set (P1426). Reasons: items 3 to 8 of "Changes up to
    `26a102f16`". The plan file has each one.

### The problems of `changelog.md` section 5 in this feature

| Problem | In the reference here | Evidence |
|---|---|---|
| A turn or a wait that does not end | yes | Section 3.10. `pi.ts:793`, `turn-dispatch-guard.ts:16`, `acp/host.ts:276`, `registry.ts:579-595`. A question to the person has no limit (`claude.ts:511`) |
| The same work done two times, or lost | yes | `"indeterminate"` reported as `"answered"` (`codex-questions.ts:35-40`). 409 with no row after `"steered"` (`index.ts:7211-7216`). `session.started` two times on a retry, inferred (`acp/core.ts:1314-1324`). Guards: `TurnNotStartedError` (`index.ts:8399`), `mayResendTurn` (`retry.ts:216-223`) |
| Sign-in and engine CLIs that change | yes | Flags by CLI version (`claude.ts:199-260`), a getter flag (`:1955-1957`), version pins in comments (`claude-auth-recovery.ts:21-37`), sign-out found by a regular expression (`engine-check.ts:14`), no sign-in probe in pi (`pi.ts:943-944`) |
| Process control on Windows | yes | `taskkill /PID <pid> /T /F` with a fallback to `child.kill()` (`procs.ts:688-704`). Claude waits for the old process because "taskkill is asynchronous on Windows" (`claude.ts:946-950`). pi keeps the thread busy when a stop is not confirmed (`pi.ts:542-545`). At `3597bf62b6` it keeps it busy until the process exits (`pi.ts:262-267`, changed in v0.1.201) |
| A secret in the wrong place | yes | The deny-list of the environment (`acp/core.ts:333-346`). MCP tokens as JSON in the session key (`:1001`). Raw stderr in `runtime.error` (`claude.ts:1661`, `codex.ts:1156`). A raw `snapshot()` error saved and shown (`registry.ts:473`). The fake engine dumps the environment (`fake-claude-cli.ts:451`) |
| "Busy" and races | yes | The busy check before awaits (section 3.3). `hasSession` means "a turn runs". The UI and the server read the steer flag of different instances (section 3.7) |
| The size of the tool list | partly | A limit learned from a refusal, with one retry (`acp/core.ts:947-949`, `:1423-1427`). Claude puts MCP tools behind tool search (`claude.ts:1006-1009`, `:1125-1126`). No capability for a tool limit |
| A decision by driver name | yes | About 22 places. The main ones: `runtime/capabilities.ts:17-49`, `approval-mode.ts:22-45`, `engine-memory.ts:839` (`SESSION_KINDS` next to the `engineAdmission` flag for the same decision), `index.ts:6998`, `:7774`, `workspace.ts:16-18`, `tool-schema-profile.ts:46` (`kimiAgent`), `room-sessions.ts:12-17`. At `eb9059671` also `ACCOUNT_ONLY_DRIVERS` (`limit-failover.ts:16`) and `SUBSCRIPTION_DRIVERS` (`shared/limit-backup.ts:2`) for Antigravity (changed in v0.1.193). At `26a102f16` the engine's own reviewer is a name list with `grokBuild` (`approval-mode.ts:45`), and a personal Claude sign-in is found by `driverKind !== "claudeAgent"` (`server/engine-homes/own-claude.ts:22-23`) (v0.1.195) |
| A feature added, then removed or reversed | yes (v0.1.195) | Two ACP engines removed and one SDK engine added in one release (`08555d2757`, `b9f47c2692`). The Claude driver changed its transport a third time (`963b643762`). Its stop changed from a kill to an interrupt that keeps the process (`server/drivers/claude.ts:1561-1590`) |

## 9. Not verified

- Batch 26: the error text of `@cursor/sdk` for a line of
  `agents.ndjson` that is not JSON. The test expects a
  `CorruptCheckpointError` (`agent-store.test.ts:358-362`). So the text
  matches `CORRUPT_CHECKPOINT_RE` (`agent-store.ts:25`). The SDK was not
  read.
- Batch 26: whether a store lock older than 60 s can belong to a live
  writer of the SDK coding engine. The comment says one lock covers one
  file rewrite (`agent-store.ts:23-24`). A rewrite that takes longer would
  let a second writer in. Not run.
- Batch 26: what the six other users of `readStdioLines` do with a frame
  whose bad bytes `TextDecoder` changed to U+FFFD.
- **Codex race.** Whether the Codex path between the busy check and
  `active.set` has an await (`warm.take`, `codexConfigMcp` and
  `codexSpawnContract` were not read).
- **The chat driver.** Where it writes `active` (`openai-chat.ts`, only the
  ranges in section 2 were read).
- **The 27 small drivers.** Their family comes from a search for the factory
  name. Their files were not read.
- **Redaction.**
  - Whether the stderr text in `runtime.error` is redacted before it is
    stored or shown.
  - The inside of `redactSecrets`.
  - The lists `PROVIDER_CREDENTIAL_ENV` and `WORKSPACE_CREDENTIAL_ENV`
    (`credential-env.ts`, not read).
- **Inferred, with no test.**
  - That a Claude turn stays in `active` after a stop that is not
    confirmed (`claude.ts:1645-1649`).
  - That the 60 s limit of a status read does not stop the probe process.
  - That a Claude steer can be lost after a successful pipe write.
- **Room interrupts.** The interrupt sites outside `index.ts` were found
  only by a search and read as single lines.
- **The six wrappers.** How they change errors and events (see
  [`newer-config-unavailable.md`](newer-config-unavailable.md) for what is
  known).
- **Flag readers.** They were found by a search for `capabilities.X`. A
  reader that destructures the object is missed, so the counts are lower
  limits. The finding that no code reads `sessionModelSwitch` was checked
  with a search for the name in all of `server/`, `src/`, `shared/` and
  `packages/`.
- **Other fake engines.** The ACP, Codex and pi fake engines
  (`fake-acp-cli.ts`, `fake-codex-app-server.ts`, `fake-pi-cli.ts`) were not
  read.
- **Tests not read.** `claude.test.ts`, `codex.test.ts`, `pi.test.ts` and
  `engine-errors.test.ts`.
- **Long lines.** The lines of the files in section 2 that were read with
  long lines cut can hide statements.
- **The update to `54a74441f`.** Read in the code and not run:
  - that a request with no `rawInput` reaches the path that answers alone
    for any current caller (item 1);
  - that "Allow for this session" keeps no grant for a request with no
    `rawInput` when the engine has no `allow_always` option (item 1);
  - that an Antigravity bot whose MCP bearer changes each turn starts a
    new process each turn (item 3);
  - whether the other holder of a Codex writer lock can be one of our own
    warm or left-behind Codex processes (item 4).
  - The commits from `d6660e2` to `238f2c67e` are not read. So the lines
    of this file that come from `d6660e2` and that the section "Changes up
    to `54a74441f`" does not map can be wrong.
- The update to `eb9059671` (v0.1.193):
  - The rest of the diff of `server/drivers/acp/core.ts` in the range
    (about 100 lines, other commits). Only `:246-250` and `:488-505` were
    read.
  - The driver side of `declinable` (the elicitation of Claude and the MCP
    form). Only the event field and the card were read.
  - Whether the sign-in check of Kimi at the end of a turn can be slow.
    It reads files with synchronous calls.
- The update to `26a102f16` (v0.1.195):
  - What the UI shows at the level Ask for the SDK coding engine. The
    backend sends no signal (item 3). `src/` was not read.
  - Whether a Rust library for the CLI control protocol of Claude exists.
  - Some older citations of `server/drivers/codex.ts` that this file has
    from `d6660e2` were not mapped one by one.
  - The rows marked "by meaning" in the table of moved lines: the code at
    the old line changed, so the new line is the line that does the same
    work.
- The update to `551b3a887f` (batch 25):
  - Whether the app reads `engineStart` and `startup`. `src/` was not
    read.
  - Whether a Claude session from before `3da8392808`, resumed with no
    title, still makes a title call for each turn.
  - How the 24,000-character limit of Pi and the tenth of the context
    window of `planToolMenu` work together. `server/mcp-tool-menu.ts` was
    not read again.
  - The test `server/drivers/pi-direct-mcp.test.ts` was not read.
