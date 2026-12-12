# Plan: The ACP core

The proposals from the research file
[`../research/features/acp-core.md`](../research/features/acp-core.md)
(batch 4, reference commit `ed8cb7278`, P968 at `fa1a92378`, and the
proposals P1197, P1199, P1204, P1216, P1222 and P1223 at `54a74441f`, v0.1.190).
Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.
Updated on 2026-12-11 to commit `3597bf62b6`, the tag v0.1.201: see the
section "Changes from the update to `3597bf62b6` (v0.1.200 and v0.1.201)".
P1222 comes from
[`../research/features/acp-adapter.md`](../research/features/acp-adapter.md).
The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file.

- **Steps:** 9, 10.
- **State:** all open.
- **The main finding:** one core (`server/drivers/acp/core.ts`) serves 17
  adapters and the Antigravity driver. The core copies all of
  `process.env`. Off a Team Cloud, each engine keeps the home folder of the
  person, so it reads the config and the instructions of the person
  (`core.ts:339-354`, `server/engine-homes/engine-homes.ts:1-3`).

## Proposals

- **P102 (step 9). The one adapter of step 9 is the custom adapter.** Model
  discovery comes in a later pull request.
  - Kind: follows the reference.
  - Why: it has 55 lines, no sign-in and no engine bug. Its own test drives
    the fake CLI, so it tests the core. It reads no model list at create.
  - Source: `server/drivers/acp/custom.ts:18-34`, `:28`,
    `server/drivers/acp/custom.test.ts:81-101`.
- **P103 (step 9). An engine home that the app owns.** Each engine gets a
  home folder of the app, not the home folder of the person. An adapter
  writes only into that folder, with mode 0600, and never into a config
  file of the person.
  - Kind: better than the reference.
  - **Problem in the reference:** Off a Team Cloud, each engine uses the
    home folder of the person (`server/engine-homes/engine-homes.ts:1-3`,
    `:109-111`). Adapters write the plain key of a local model server into a
    config file of the person, mostly with no file mode
    (`server/drivers/acp/opencode-go.ts:416`, `droid.ts:88`, `grok.ts:250`,
    `kimi.ts:455`, `hermes.ts:86`). When Qwen cannot parse its settings
    file, it writes a new file over it, and the settings of the person are
    lost (`server/drivers/acp/qwen.ts:109-114`, `:146`). The release
    problem: "A file written over after a failed read" (v0.1.103, v0.1.151)
    and "The person's own engine config reaches the bots" (v0.1.104,
    v0.1.175).
  - Why: six adapters write the key of a local model server into the config
    of the person, five with no file mode. Qwen writes `{}` over a settings
    file that does not parse.
  - Source: `server/engine-homes/engine-homes.ts:108-111`,
    `server/drivers/acp/opencode-go.ts:416`, `droid.ts:88`, `grok.ts:250`,
    `kimi.ts:455`, `hermes.ts:84`, `qwen.ts:109-114`, `:146`.
  - Related: P61, which takes the env part.
- **P104 (step 9). One engine process for each thread.** A shared process is
  a later option, with its own test.
  - Kind: a subset of the reference.
  - Why: on a shared process, a stop that the engine does not confirm in
    5 s kills the turns of other threads. The reference shares a process
    only for two engines.
  - Source: `server/drivers/acp/core.ts:285`, `:438-447`, `:533-549`,
    `server/drivers/acp/shared-process.test.ts:272-295`.
- **P105 (step 9). A maximum length for a line from the engine,** and for
  the buffer.
  - Kind: better than the reference, whose ACP host has no limit. Two other
    readers of the reference use 1 MiB for a line and 8 MiB in all.
  - **Problem in the reference:** The ACP host adds each stdout chunk to one
    buffer with no limit. An engine that sends a very long line, or no new
    line, makes the server memory grow with no end
    (`server/drivers/acp/host.ts:165-182`). The release problem: "Memory and
    the number of processes" (v0.1.118, v0.1.180).
  - Source: `server/drivers/acp/host.ts:165-182`,
    `server/drivers/acp/custom-model-catalog.ts:14-15`.
- **P106 (step 9). A choice: JSON-RPC by hand on a line codec, as the
  reference, or the `agent-client-protocol` crate.** The client must send
  and receive methods that are not in the protocol, for example
  `_session/steering`. Check the license of the crate first.
  - Source: `server/drivers/acp/host.ts:126-388`, `core.ts:258-275`,
    `steer.ts:16-21`.
  - Changes: [`../comparison.md`](../comparison.md) assumes the crate.
- **P107 (step 10). An adapter confirms the approval mode from the reply of
  the engine.** If the value did not change, the turn fails before the
  prompt.
  - Kind: follows two adapters of the reference. Three others do not check.
  - Source: `server/drivers/acp/devin.ts:126-136`,
    `server/drivers/antigravity.ts:237-258`, `kiro.ts:117-125`,
    `droid.ts:204-209`, `command-code.ts:26-28`.
- **P108 (steps 8 and 9). The protocol log cuts the tool input and output
  of each engine,** not only of one.
  - Kind: better than the reference, where 17 engines log full tool data
    with only pattern redaction.
  - **Problem in the reference:** Only one engine sets the flag that cuts
    tool payloads (`server/drivers/antigravity.ts:219`). The other 17
    engines write full tool input and output to the protocol log on disk, so
    a secret that the patterns do not match stays in the log
    (`server/drivers/acp/core.ts:488`, `server/drivers/acp/tool-log.ts:70`).
    The release problem: "A secret or an access right in the wrong place"
    (v0.1.19, v0.1.154).
  - Source: `server/drivers/antigravity.ts:163`, `server/drivers/acp/tool-log.ts:30-71`,
    `core.ts:220`, `:488`.
  - Note (v0.1.190): at `54a74441f` the flag is at
    `server/drivers/antigravity.ts:223`. Antigravity is still the only
    engine that sets it. The problem stays.
- **P109 (step 9). A cache of an adapter is keyed by the instance id,** not
  by the CLI path.
  - Kind: better than the reference, where two OpenCode instances with
    different keys share one model cache.
  - **Problem in the reference:** The OpenCode model caches use the CLI path
    as the key. Two instances with different keys share one result, so an
    instance can show models or a "can run" answer that come from the key of
    the other instance (`server/drivers/acp/opencode-go.ts:55`, `:62`,
    `:299-308`). The release problem: "Sign-in to an engine, and engine CLIs
    that change" (v0.1.153, v0.1.177).
  - Source: `server/drivers/acp/opencode-go.ts:55-62`, `:293-310`.

## New facts for proposals that exist

- **P53, P54, P61 and P6** cite lines of `d6660e2`. At `ed8cb7278`:
  `acp/core.ts:1572` is `:1534`, `:922` is `:868` and `:973`, `:333-346` is
  `:339-354`, and `acp/host.ts:276` is `host.ts:275-299`. The behaviour is
  the same, except that the idle timer now ignores the time that the
  computer sleeps (`host.ts:22`, `:285`).
- **P6:** the idle limit of 15 minutes starts again with no end while a
  tool or a question is open. The value `0`, or a value that is not valid,
  turns it off. The prompt, the admission and the startup model read have
  no limit (`host.ts:275-299`, `core.ts:858`, `:886`, `:910`, `:1306-1319`).
- **P63:** a fake ACP CLI keeps its state for each session, writes one log
  line for each request, and stops when its parent stops. The reference
  keeps global slots, so two sessions cannot wait at the same time
  (`server/testing/fake-acp-cli.ts:181-191`, `:563-589`).
- The core tests of step 9 use the `Clock` of section 7 of
  [`changelog.md`](../research/changelog.md). The core tests of the
  reference use real timers and sleeps (`server/drivers/acp/acp.test.ts:2278`).
- "Engine behaviour by a capability flag, not a driver name" for the
  approval levels is in P113.

## Proposals from the update to `fa1a92378` (after v0.1.187)

The main session gives these their P-numbers. The source is the section
"Changes up to `fa1a92378` (after v0.1.187)" of
[`../research/features/acp-core.md`](../research/features/acp-core.md).
These commits of the reference are after v0.1.187 and are in no release
yet.

Note (v0.1.190): each commit of this section is now in the release
v0.1.190 (`54a74441f`, 2026-12-01), the first release after v0.1.187.

- **P968 (step 9). A reply that ends on tool-call markup fails the turn.**
  Follow the reference. At the end of an ACP turn with `end_turn`, the
  core checks the text that it did not send yet. When that text ends on
  `</parameter>`, `</invoke>`, `<tool_call>` or an open `<parameter` with
  no `>`, outside an open code fence, and no tool ran in the turn, the core
  sends the text, then ends the turn as failed. The failure is a variant
  of our typed turn end, `ToolCallFragment`, with a notice that names the
  engine. Its place in the order: after the person's stop and the error
  body of a provider, before an empty turn.
  - Kind: follow the reference.
  - Why: before `7d44583f8`, a model that wrote its tool call as text
    ended the turn with `ok: true`, and nothing was done. The person saw a
    success.
  - Tests: port the table of the reference as fixtures. It has four tails
    that fail and the replies that must stay a success: plain JSON,
    `Promise<Parameter>`, `Promise<parameter>`, "a <Parameter> element", an
    announcement, a running or an ended tool, and an open fence
    (`server/drivers/acp/turn-state.test.ts:118-161`). The three type
    names came with `712b7a455`, the same day: the first check compared
    without case and failed a correct reply that ended on a type name.
  - Open choice for the author: the reference turns the check off when one
    tool ended in the turn (`server/drivers/acp/turn-state.ts:158`), and it
    does not list `</tool_call>` (`:139`). Option a: the same as the
    reference. Option b: check the words after the last tool, and add
    `</tool_call>`. Option b is a judgment call. No release problem of
    `changelog.md` section 5 names it, and the reference has no test for
    these two cases.
  - Source: `server/drivers/acp/turn-state.ts:139-148`, `:155-170`,
    `server/chat-notices.ts:94`, `server/drivers/acp/core.ts:505-507`.
  - Changes: step 9 (the end of a turn in `bot-engine::acp`). It is one
    more reason of a failed turn for P7 of
    [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md) (step 2).
  - P968 of [`driver-contract.md`](driver-contract.md) is the same
    proposal, seen from the contract: an enum variant of the turn end and
    its retry rule. It has one number in both files.
  - Note (v0.1.190): the lines moved, and the behaviour did not. At
    `54a74441f`: `server/drivers/acp/turn-state.ts:148-157` (cited
    `:139-148`), `:164-179` (cited `:155-170`), `:167` (cited `:158`) and
    `:148` (cited `:139`). The test table is
    `server/drivers/acp/turn-state.test.ts:120-163` (cited `:118-161`).
    The option b stays a judgment call: the range adds no test for the two
    cases.

New facts at `fa1a92378` for proposals that exist. Other groups of this
update own these commits. See "Changes up to `fa1a92378`" of the research
file.

- **P103:** OpenCode, Droid and Hermes now write their config file with
  the key of a local model server in mode 0600 (`9d238a0a2`,
  `server/drivers/acp/opencode-go.ts:458-460`, `droid.ts:47-52`,
  `hermes.ts:88-93`). Kimi and the xAI CLI still set no mode (`kimi.ts:456`,
  `:458`, `grok.ts:251`). The problem of P103 stays: the files are still
  the config files of the person.
- **P107:** two more adapters now set the approval mode on each session
  and fail the turn when the engine rejects it: Kimi (`kimi.ts:589-599`)
  and Mistral Vibe (`mistral-vibe.ts:206-221`). They do not read back the
  mode that the engine applied. Mistral Vibe 3.1.2 answers success for a
  mode that it does not offer, so the adapter first checks the list of
  offered modes (`mistral-vibe.ts:208-213`). That is a reason for P107: a
  success answer alone does not confirm the mode.
  - Note (v0.1.190): commit `872c5e3ab` added three lines at the top of
    `mistral-vibe.ts`. At `54a74441f`, `configureSession` is
    `mistral-vibe.ts:209-224` (cited `:206-221`), and the check of the
    offered modes is `:213-216` (cited `:208-213`). The behaviour is the
    same.

## Proposals from the update to `54a74441f` (v0.1.190)

The lead gives these their P-numbers. The source is the section "Changes
up to `54a74441f` (v0.1.190)" of
[`../research/features/acp-core.md`](../research/features/acp-core.md),
and of [`../research/features/acp-adapter.md`](../research/features/acp-adapter.md)
for the subsection below. Each commit is in the release v0.1.190
(2026-12-01). A problem number is a row of section 5 of
[`changelog.md`](../research/changelog.md), counted in the order of its
table.

- **P1197 (steps 9 and 10). The decision reads the request; the card
  text reads a record of the turn's tool calls.** The ACP core keeps one
  record of tool calls for each turn, keyed by the call id. A pure fold
  over `tool_call` and `tool_call_update` fills it: a missing or `null`
  field keeps the earlier value, and a new `tool_call` with the same id
  starts again. The core turns a permission request into two values:
  `PolicyFacts`, made from the request alone, and `CardText`, made from
  the request over the record. The decision function of step 10 takes
  only `PolicyFacts`, so merged text can never reach a decision. A
  question keeps its own text.
  - Kind: follows the net result of the reference, with two types.
  - **Problem in the reference:** the first version put the merged `kind`
    into the tool name, which drives the automatic verdict, the saved
    grants and the decision log. A second commit took it back about two
    hours later (`6e082e4cb`, `a52947e7b`, both in v0.1.190;
    `server/drivers/acp/core.ts:592`, `:600-604`). The DeepSeek adapter
    still merges its own record into the request before the decision, and
    sets `kind: "execute"` for a command
    (`server/drivers/acp/deepseek.ts:388-399`). The release problems: "A
    feature added, then removed or reversed" (#6) and "The approval model
    changed" (#9).
  - Why: an engine can send a permission request with only the call id
    (Mistral Vibe 3.1.2) or with no `kind` and no `rawInput` (Kimi Code
    2.4.1) (`server/drivers/acp/tool-call-details.ts:1-4`). Without the
    record the card shows "tool" and no command.
  - Tests: port the cases of `server/drivers/acp/acp.test.ts:1698-1762`
    and `tool-call-details.test.ts:4-27` as fixtures. The record keeps at
    most 256 calls (`tool-call-details.ts:6`, `:22`).
  - Source: `acp-core.md`, "Changes up to `54a74441f`", item 1, and
    section 3.9 item 5.
  - Importance: medium.
  - The same idea as P1198 in
    [`acp-engine-details.md`](acp-engine-details.md). The main session
    decides if they merge.
- **P1199 (step 10). A request with no command input never gets an
  answer with no card.** When a permission request has no `rawInput`, the
  core takes the command from the record of P1197 for the safety check. When
  no command is known, the core shows the card.
  - Kind: better than the reference. A judgment call: no release names
    this case.
  - **Problem in the reference:** for a request with only an id,
    `acpAnswersAlone(undefined)` finds no command and gives `true`
    (`server/drivers/permission-command.ts:58-61`, `:69-74`). So on the
    path that answers with no card (`server/drivers/acp/core.ts:587`),
    the never-list does not see the command that the earlier `tool_call`
    named. The reach is small: `allowsAlone` (only Antigravity, a file
    edit at the level Edits, `server/drivers/antigravity.ts:283-284`) or
    an old `fullAuto` instance with no approval level. The nearest release
    problems: "A secret or an access right in the wrong place" (#5) and
    "The approval model changed" (#9). Not run.
  - Source: `acp-core.md`, "Changes up to `54a74441f`", item 1.
  - Related: P386 to P391 (the safety floor), P1197.
  - Importance: high (a safety check that does not run).
  - The same idea as P1200 in
    [`acp-engine-details.md`](acp-engine-details.md). The main session
    decides if they merge.
- **P1204 (step 9, with the attachment store of P301). The app's own
  screenshots stay with the model, by the origin of each server.** When
  the composition root mounts the MCP servers of a turn, it gives each one
  an origin: the app's own computer, browser or lent computer, a custom
  server, or a server from the engine's own config. A driver gives each
  tool call as a typed `ToolRef { server, tool }`. An ACP adapter states
  by a capability flag how its engine names an MCP call, with the version
  that the test used. One pure function decides "attach to the reply" or
  "for the model only". The bot always gets the image in its tool result.
  - Kind: follows the aim of the reference, with a different input.
  - **Problem in the reference:** a picture of the person's desktop or
    browser went into the chat reply. The fix (`7c2ed6857`, v0.1.190) first
    matched the server name alone, and a second commit 30 minutes later
    limited it to the servers that the app mounted (`02451863a`). For ACP
    the rule reads the free-text title of the call
    (`server/drivers/acp/tool-items.ts:26`, `core.ts:767`,
    `turn-state.ts:98`). ACP does not define that title, so for an engine
    with other titles the screenshots still go into the reply. No test
    runs the rule through the ACP core. The release problems: "A secret or
    an access right in the wrong place" (#5) and "A feature added, then
    removed or reversed" (#6).
  - Tests: a fake ACP CLI turn with a screenshot from an own server, from
    a custom server and from a server of the same name that the app did
    not mount.
  - Source: `acp-core.md`, "Changes up to `54a74441f`", item 2, and
    sections 3.8 and 4.2.
  - Importance: medium.
  - The same idea as P1205 in
    [`acp-engine-details.md`](acp-engine-details.md). The main session
    decides if they merge.
- **P1216 (step 9). A capability flag "a resumed session keeps its
  first MCP set".** With the flag, the core starts a new process when the
  MCP set of a thread, with its bearer, changes. The flag changes only
  the reuse of a process. The stop of a process that leaves is the same
  for each engine.
  - Kind: follows the reference (`be32e53f6`, v0.1.190), with one change.
    The change is a judgment call: no release names it.
  - **Problem in the reference:** the same flag `restartOnMcpChange` also
    picks how a leaving child stops: retire with it, stop the tree without
    it (`server/drivers/acp/core.ts:421-423`). So a flag about MCP sets
    changes the stop of a process.
  - Why: the CLI of Antigravity keeps the MCP servers that it opened first
    on `session/resume`, so an old bearer gets HTTP 401
    (`server/drivers/antigravity.ts:202-204`).
  - Related: P599 keeps one bearer for each thread, so the process stays
    warm. A computer gets a new bearer in each turn (P599). With this flag
    that means a cold start in each turn, for an engine with an expensive
    start (`antigravity.ts:205-206`). Not run.
  - Source: `acp-core.md`, "Changes up to `54a74441f`", item 3.
  - Importance: low.
  - The same idea as P1214 in
    [`acp-engine-details.md`](acp-engine-details.md) and P1215 in
    [`engine-process-lifecycle.md`](engine-process-lifecycle.md). The
    main session decides if they merge.
- **P1223 (step 9). A guard value owns each fake engine process of a
  test.** The guard stops the process when it goes out of scope, so a
  test helper that makes several engines cannot leave one alive.
  - Kind: better than the reference.
  - **Problem in the reference:** the cleanup hook knew only the last
    instance, so each extra permission card of a test left a fake ACP
    child alive until the test worker stopped. Commit `9500ff2e8`
    (v0.1.190) fixed it by hand in the helper
    (`server/drivers/acp/acp.test.ts:1679-1686`). The release problem:
    "Tests that fail by chance, and a red main branch" (#10).
  - Source: `acp-core.md`, "Changes up to `54a74441f`", item 6.
  - Importance: low.

### From `acp-adapter.md`

The source of these proposals is the section "Changes up to `54a74441f`
(v0.1.190)" of
[`../research/features/acp-adapter.md`](../research/features/acp-adapter.md).
The adapter has no plan file of its own.

- **P1222 (step 9, and the window step of the failed turn). A dropped
  stream is a typed end of the turn.** The adapter maps the error of an
  engine for a stream that stopped before the end of the turn to a typed
  stop reason, with a flag "tools may have run". The window chooses its
  guidance from that type, never from the words of the error.
  - **Changed by v0.1.194:** the Cursor ACP engine, its only evidence, is
    removed. The proposal stands. See the section "New proposals from the update to `26a102f16` (v0.1.195)".
  - Kind: better than the reference.
  - **Problem in the reference:** the window finds the Cursor error
    "Stream ended without turnEnded" by a pattern on its words, keeps Retry
    and adds a line that says to check what already ran
    (`src/components/FailedTurnFix.tsx:26-28`, commits `c5a052504` and
    `458856dc8`, v0.1.190). A new wording of the CLI removes the guidance,
    and nothing fails. The release problems: "Sign-in to an engine, and
    engine CLIs that change" (#4), and "The same work done or delivered two
    times, or lost" (#2), because a plain retry can run tools again.
  - Source: `acp-adapter.md`, "Changes up to `54a74441f`", item 5.
  - Importance: low.

The other changes of `acp-adapter.md` give no new proposal. The order of
the backups (`8db3a211b`) does not change the path of a sign-out, and the
rule for own screenshots is P1204.

New facts at `54a74441f` for proposals that exist:

- **P43** ([`chat-driver-tool-calls.md`](chat-driver-tool-calls.md)): the
  reference offers "for this session" on each ACP permission card
  (`server/drivers/acp/core.ts:684`). For a request with no input the
  session key is `null` (`server/drivers/permission-command.ts:130-134`),
  so when the engine offers no `allow_always` the grant is not kept, and
  the person is not told (`core.ts:636-640`). This supports P43: offer the
  choice only when the store can keep its key.
- **P63:** the fake ACP CLI of the reference got one more knob and one more
  global flag, `permissionPriorSent`
  (`server/testing/fake-acp-cli.ts:46-47`, `:587`). The cited range is now
  `:576-603` (cited `:563-589`), and the global slots are `:586-603`.
- **P598** ([`engine-turn-lifecycle.md`](engine-turn-lifecycle.md)): the
  reference added a "tools left out" block to each prompt (`63292208c`)
  and reverted it in the same release, because its tests failed in CI
  (`5e834000d`). At `54a74441f` the reference still writes only a log line
  for the tools that it cuts. P598 stays a gap.
- **P599** ([`engine-turn-lifecycle.md`](engine-turn-lifecycle.md)):
  Antigravity now starts a new process when its bearer changes
  (`server/drivers/antigravity.ts:202-204`). See P1216.
- The `Clock` note of "New facts for proposals that exist": a test of the
  reference had to replace `Date.now` to control the admission wait,
  because the core reads the global clock there
  (`server/drivers/acp/core.ts:964-966`, commit `702161edc`). Our core
  takes the wait from the `Clock` too.

## New proposals from the update to `eb9059671` (v0.1.193)

The lead gives these their P-numbers. The WA labels are temporary and
share one sequence with [`acp-engine-details.md`](acp-engine-details.md)
and [`harness-upgrades.md`](harness-upgrades.md). The source is the
section "Changes up to `eb9059671` (v0.1.193)" of
[`../research/features/acp-core.md`](../research/features/acp-core.md),
and of [`../research/features/acp-adapter.md`](../research/features/acp-adapter.md)
for the subsection below. Each commit is in the release v0.1.193. A
problem number is a row of section 5 of
[`changelog.md`](../research/changelog.md), counted in the order of its
table.

- **P1327 (step 9). A retry owns the thread from its start to the new
  turn.** The core makes a typed owner value for the retry before the
  old turn lets the thread go. The owner holds the turn id. A Stop of
  that id ends the retry as "cancelled". After each await of the
  preparation, the retry checks that it still owns the thread. Only the
  new turn takes the place of the owner. In Rust the owner is a guard in the
  thread map.
  - Kind: follows the reference (`server/drivers/acp/retry-preparation.ts:12-52`,
    `core.ts:1053-1064`, `:844-850`; `52e796a492`).
  - The problem that the reference fixed: before, the contract retry and
    the retry under the tool limit removed the turn from the map, so a
    Stop during the preparation found nothing. The release problems: #1 "A
    turn or a wait that does not end" (a chat "marked busy with nothing
    running, and Stop couldn't clear it", v0.1.151) and #7 "Busy" and
    races between bots.
  - Importance: medium.
- **P1328 (step 9, with P61). The env of an engine process compares key
  names without case on each OS.** The deny list (or the allow list of
  P61) of the core matches names in upper case, as the strip of the
  control-plane keys does.
  - **Overtaken by v0.1.195, in part:** the reference now deletes the
    keys in each letter case (`server/drivers/acp/core.ts:342`, commit
    `29c1044b86`). See the section "New proposals from the update to `26a102f16` (v0.1.195)".
  - Kind: better than the reference.
  - **Problem in the reference:** the ACP core deletes the provider and
    workspace keys by their exact name (`core.ts:341-343`). Only the
    control-plane keys are compared without case (`core.ts:344`,
    `server/credential-env.ts:50-55`). The train `52e796a492` made
    `stripWorkspaceCredentialEnv` compare without case for the other
    spawns (`credential-env.ts:58-62`), but the core does not call it. On
    Windows a key such as `Gemini_Api_Key` reaches an ACP engine. Inferred
    from the code, not run. The release problems: #5 "A secret or an
    access right in the wrong place" ("Cloud secrets over a pipe, not the
    environment", v0.1.92; secrets "no longer visible to a Codex bot's
    shell commands", v0.1.101) and #3 "Process control on Windows"
    ("EPERM unlink", v0.1.57; ".cmd wrappers" did not start, v0.1.129).
  - Importance: high.

### From `acp-adapter.md`

The section "Changes up to `eb9059671` (v0.1.193)" of
[`../research/features/acp-adapter.md`](../research/features/acp-adapter.md)
gives no new proposal. The Cursor files have no diff. The core changes
that reach Cursor are P1327 and the constant `clientInfo` (P1325 of
[`acp-engine-details.md`](acp-engine-details.md)).

### New facts at `eb9059671` for proposals that exist

- **P53:** the reference now stops a turn by its id: `interruptTurn`
  interrupts only the turn with that id (`core.ts:1493`, `52e796a492`).
  So P53 now follows the reference.
- **P63:** the fake ACP CLI got the mode `kimi-log`, which writes a Kimi
  session log (`7dc7efbdba`), and the knob `FAKE_ACP_KIMI_TURN_ENDED=0`,
  which leaves out the end record (`18dc199a03`;
  `server/testing/fake-acp-cli.ts:108-113`, `:785`). Only the diff of
  `18dc199a03` was read for this file.

## New proposals from the update to `26a102f16` (v0.1.195)

The research files have the changes in their sections "Changes up to
`26a102f16` (v0.1.195)" of
[`../research/features/acp-core.md`](../research/features/acp-core.md) and
[`../research/features/acp-adapter.md`](../research/features/acp-adapter.md).
Each line of the reference here is at `26a102f16`, the tag v0.1.195. The
main session gives the P-numbers. Commit `08555d2757` (v0.1.194) removes
the Cursor ACP engine and the engine of `server/drivers/acp/grok.ts` ("the
xAI CLI" in the research file).

- **P1430 (step 9, `bot-engine::acp`, with P63). Each optional capability of
  an adapter has a contract test on the fake ACP CLI, through a test-only
  adapter. A capability with no real adapter and no such test is
  removed.** A unit test lists each optional method and flag of the
  adapter record, and fails when one has no contract test. So the removal
  of the last adapter of a capability is a choice: keep the capability
  with its test, or delete it with its code path.
  - Problem in the reference: after `08555d2757` and `fa2ecbac98`, eleven
    hooks of the core keep their code paths with no adapter and no test:
    `questionRequests` (`server/drivers/acp/core.ts:98`, read at `:512`,
    `:556`), `toolScopeSessionParams` and `toolScopeCacheKey` (`:100-103`),
    `acceptsUnadvertisedImages` (`:132`), `oneShotModel` (`:160`),
    `skipAuthenticateWhenAuthenticated` (`:237`, read at `:1097`), and
    `replyFailure`, `initializeMeta`, `cancelMeta`, `promptCompletion`,
    `loadReplayQuietMs` (`server/drivers/acp/driver-hooks.ts:56-69`). Only
    `oneShotModel` is still named in a test. With no
    `toolScopeSessionParams`, each ACP engine now refuses native tool
    narrowing (`core.ts:852-853`). A judgment call: no row of section 5
    names dead code. The nearest is "A feature added, then removed or
    reversed" (v0.1.194): the removal took the engines and left their
    hooks.
  - Importance: low.

- **P1431 (step 9, with P61 and P508). The telemetry opt-out of the engines
  follows the app's usage-data switch through the env.** Follows the
  reference: when usage data is off, each ACP engine's env gets the
  vendor's opt-out names (`core.ts:345`, `server/privacy.ts:34-45`: Gemini,
  Qwen, Kimi). In our allow-list env (P61), these are values that the core
  adds from one table, never values from the person's env.
  - Kind: follows the reference. Release problem: none. Importance: low.

- **P1432 (step 9, `bot-engine`, with P615 of
  [`acp-engine-details.md`](acp-engine-details.md)). An adapter states, as
  data, what an open connection of a quiet engine means, and a fixed note
  for each prompt.** Follows the reference: `quietConnection: "model" |
  "unknown"` and `promptNote` are fields of the adapter
  (`server/drivers/acp/quiet-status.ts:400-410`;
  `server/drivers/antigravity.ts:227-228`), not a check of its name. In
  Rust: two fields of the adapter record. The note is a `&'static str` of
  the adapter, so the text that goes into a turn is stored data, never
  model output (`AGENTS.md`). The quiet notice takes its words from the
  field. A test with a fake engine that holds a connection open with no
  output shows the "connection open" notice and the stop at the idle
  limit.
  - Kind: follows the reference. Release problem: "A turn or a wait that
    does not end" (v0.1.15, v0.1.85, v0.1.132): the note only asks the
    model, and the 15-minute guard still ends the turn
    (`quiet-status.ts:19`). Importance: low.

### Proposals that the range changes (v0.1.195)

- **P1328: overtaken by v0.1.195, in part.** The reference fixed the
  problem in commit `29c1044b86` (v0.1.194): the core deletes the provider
  and workspace keys in each letter case (`core.ts:342`,
  `server/credential-env.ts:72-75`), and so do the Settings probe
  (`server/cli-probe.ts:73`) and Muse Code (`server/drivers/muse-code.ts:281`).
  So the rule of P1328 now follows the reference. What is left is a
  judgment call: a name that the adapter keeps in `credentialEnv` passes
  only in its exact spelling. So a key that the adapter needs, in another
  case on Windows, is deleted (the safe side). The proposal text stays for
  the author.
- **P1222:** its only evidence is the Cursor ACP engine's error words in
  the window (`src/components/FailedTurnFix.tsx:26-28`). That engine is
  removed in v0.1.194. Whether the window still matches the words for
  another engine is not verified (UI not read). The proposal stands,
  because a typed end of a dropped stream is general. Its reference
  evidence is now "engine removed in v0.1.194".
- **P103:** the problem cites `grok.ts:250`, `:40`, `:51` and the note
  cites `grok.ts:251`: removed code. The problem stays for OpenCode, Droid,
  Kimi, Hermes and Qwen (not checked again). "Six adapters write the key,
  five with no file mode" is now five adapters, and of the two with no
  mode only Kimi is left.
- **P63:** the fake ACP CLI lost 204 lines of the modes of the removed
  engines (`fa2ecbac98`), and got the mode `dsh-log`
  (`server/testing/fake-acp-cli.ts:101-106`, `5ffaf742b3`). The generic
  cases now run on a test-only adapter (`server/drivers/acp/acp.test.ts:52-62`).
  This is the model of P63 and P1430.
- **P6:** the 15-minute idle guard still ends an Antigravity turn that
  holds a connection for its own timer or background command. The
  reference only asks the model not to do it
  (`server/drivers/antigravity.ts:71-72`) and changes the words of the
  notice (`quiet-status.ts:433-436`).
- **P1216:** the cited `antigravity.ts:202-204` is `:207-209`.
- **The note "From `acp-adapter.md`" of the update to `eb9059671`:** "the
  core changes that reach Cursor" no longer has a subject. The Cursor ACP
  engine is removed in v0.1.194. See P1430.

## New proposals from the update to `2bd09a761d` (v0.1.197)

The research file has the changes in its section "Changes up to
`2bd09a761d` (v0.1.197)". Each line of the reference here is at
`2bd09a761d`, the tag v0.1.197. The main session gives the P-numbers.

- **P1608 (step 9, extends P102). The custom adapter takes `version_args`,
  not a second whole command.** The config of a custom ACP instance has an
  optional `version_args: Vec<String>`, with the default `["--version"]`.
  The probe runs the program of `cli` with `version_args` in place of the
  agent arguments. So the probe always checks the program that runs a
  turn.
  - Problem in the reference: commit `9f2894e7fb` (v0.1.196) adds
    `config.versionCommand`, a separate whole command
    (`server/drivers/acp/version-probe.ts:16`;
    `server/drivers/acp/custom.ts:44-50`). Nothing checks that it names the
    program of `cli`. A good answer from one program can show the instance
    as available while `cli` names a program that is missing. The custom
    adapter has no sign-in check (`custom.ts:33`), so the instance also
    shows as signed in, and the first turn fails at spawn. Read from the
    code, not run. The release problem: "Sign-in to an engine, and engine
    CLIs that change" (changelog section 5: v0.1.14, one engine "could
    never come online").
  - Importance: low.

### Proposals that the range changes (v0.1.197)

- **P1430:** its evidence shrinks. The restored xAI CLI adapter
  (`9364a21d41`, v0.1.196) sets 9 of the 11 hooks again
  (`server/drivers/acp/grok.ts:508`, `:515`, `:537-539`, `:561`, `:566`,
  `:569`, `:576`). Only `skipAuthenticateWhenAuthenticated` and
  `replyFailure` still have no adapter. The proposal stands: the return
  shows that a capability can lose its last adapter and get it back two
  releases later, and a contract test keeps its code path tested in
  between.
- **The cited lines of the core:** the version probe left the core for
  `server/drivers/acp/version-probe.ts:8-47`, and `core.ts` is pinned at
  1514 lines (`scripts/testing/file-size-ratchet.test.ts:25`).

## Changes from the update to `68e42e6e61` (v0.1.198), batch 23

The research files have the changes in their sections "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line of the reference here is at
`68e42e6e61`, the tag v0.1.198.

### Proposals that the range changes (v0.1.198)

- **P103:** the note of v0.1.195 is wrong again. The xAI CLI adapter came
  back in v0.1.196 (commit `9364a21d41`). It writes the plain key of a
  local model server into `config.toml` (`server/drivers/acp/grok.ts:248`)
  with no file mode (`grok.ts:252`, cited `:250` and `:251`). Kimi also
  writes with no mode (`kimi.ts:479`, `:481`, cited `:455`). So six
  adapters write the key again, and two of them set no mode: Kimi and the
  xAI CLI. The problem of P103 stays. The Cursor ACP engine stays removed.
- **P102, P1222 and the other proposals from `acp-adapter.md`:** no change.
  The device sign-in has two ACP users again, Kimi and the xAI CLI
  (`kimi.ts:583`, `grok.ts:534`).

### New proposals of batch 23

- **P1652 (step 9, extends P611). Start-time model reads run under a memory
  budget, not a timer.** On a small machine the engine layer starts one
  model read of an engine CLI at a time. The next read starts when the
  last one ends or fails, with a hard limit of its own on each read. A
  turn whose model is not in the saved list moves its engine's read to the
  front, as in the reference.
  - Kind: better than the reference.
  - **Problem in the reference:** commit `8520873f20` (v0.1.198) puts the
    start-time model reads in one queue on a box with 2.5 GiB or less
    (`server/box-memory.ts:21-22`). The next read starts when the one
    before it ends, or after 15 s, even when that read still runs
    (`server/startup-model-catalog.ts:129-132`, `:136-140`, `:167`).
    The comment says that one read takes 190 to 300 MB for several
    seconds (`:155`). So a slow CLI can still overlap the next read. Read
    from the code, not run. The release problem: "One slow or stuck part
    blocks the others" (changelog section 5).
  - Why: the 15 s limit makes "one at a time" true only for fast reads. A
    read that ends with its own deadline gives the same order with no
    overlap.
  - Source: `server/startup-model-catalog.ts:129-187`,
    `server/drivers/acp/core.ts:845-847`, `server/box-memory.ts:18-22`.
  - Importance: low. Judgment call: our first targets are desktops, not a
    small Cloud.
  - Related: P611, P963.

## Changes from the update to `741b0e8684` (after v0.1.198)

The research files have the changes in their sections "Changes up to
`741b0e8684` (after v0.1.198)". Each line of the reference here is at
`741b0e8684` (upstream main on 2026-12-07). The main session gives the
P-numbers.

### Proposals that the range changes (after v0.1.198)

- **P103:** two new facts.
  - Hermes now writes its local provider only inside the section
    `providers:` (commit `33d60c78b6`,
    `server/drivers/acp/hermes.ts:39-62`). A line regex finds the header
    (`:42`). A header with a comment or an inline value does not match, and
    then the adapter appends a second top-level `providers:` key
    (`:43-45`). The write is still not atomic (`:85-90`). The problem of
    P103 stays: the adapter edits a config file of the person.
  - The new MiniMax Code engine reads its sign-in from the data folder of
    the person (`$MINIMAX_DATA_DIR`, else `~/.minimax`,
    `server/drivers/acp/minimax-code.ts:35-37`). The CLI also loads its own
    user `mcp.json` and the workspace `.mcp.json`
    (`shared/tool-scope-support.ts:8`). The adapter does not turn them off.
    So off a Team Cloud, a turn with no tool selection gets the MCP servers
    of the person. Read from the code, not run. An engine home that the
    app owns (P103) closes this too.
- **P1608:** the version probe now returns a reason code next to the
  English text, but not for a custom `versionCommand`
  (`server/drivers/acp/version-probe.ts:27-32`, `:28`). The proposal
  stands: with `version_args`, the custom adapter has no separate command,
  so it can get the same typed reason as the others. The cited lines move:
  `version-probe.ts:16` is now `:17`.

### New proposals (after v0.1.198)

- **P1708 (step 9). The model check before the prompt reads the answer of
  the engine.** When an adapter sets the model of a session, the core
  counts the model as set only when a reply of the engine names it: the
  current value of the `model` config option, or the `currentModelId` of a
  reply. When the engine sends no such reply, the adapter declares this in
  its record, and the core reports the model as "asked for, not
  confirmed". The core never writes the request into the confirmed state.
  - Kind: better than the reference.
  - **Problem in the reference:** after `session/set_model`, the core writes
    the `modelId` of the request into `currentModelId`
    (`server/drivers/acp/core.ts:1231`). Commit `da5d00b65c` makes
    `confirms` fall back to that value when the adapter has no
    `selectModel` (`server/drivers/acp/session-model-controls.ts:65-73`).
    So for Droid on the `set_model` path, the check before the prompt
    (`core.ts:1280-1281`) compares the request with itself. It confirms only
    that `set_model` returned no error. Read from the code, not run. The
    release problem: "Sign-in to an engine, and engine CLIs that change"
    (changelog section 5): a CLI that accepts `set_model` and keeps another
    model runs the turn on a model the person did not pick.
  - Why: the check exists to stop a turn on the wrong model. A check that
    reads our own request cannot fail.
  - Source: `core.ts:1231`, `:1233`, `:1280-1281`;
    `session-model-controls.ts:69-71`; `server/drivers/acp/droid.ts:235-239`.
  - Importance: medium.
  - Related: P612 ([`acp-engine-details.md`](acp-engine-details.md)). P612
    asks that the engine confirms a switch. P1708 says what counts as a
    confirmation on its `SetModel` channel.
- **P1710 (step 9). Tool selection support is a capability of the adapter
  record, and the core checks it at each turn.** Each adapter declares one
  of three values: native and MCP tools, MCP tools only, or none. The core
  checks a saved selection against it at each turn and at save. An adapter
  that does not declare it counts as "none". An engine that loads MCP
  servers from its own config declares "none" until its adapter turns
  those servers off.
  - Kind: better than the reference.
  - **Problem in the reference:** the support is a table keyed by driver
    name, apart from the adapter (`shared/tool-scope-support.ts:4-11`).
    The core turn checks it only when the table gives `"none"` for its
    `DRIVER_KIND` (`server/drivers/acp/core.ts:852`, commit `38138f8d0e`).
    So a kind that is not in the table is refused at save
    (`server/headless/team-apply.ts:217`), but its saved selection is not
    refused at the turn. At `741b0e8684` each ACP adapter kind is in the table, so
    this gap has no user now. The main problem is the second table by name. `AGENTS.md` forbids rules by driver name. The
    release problem: "The size of the tool list of one turn" (changelog
    section 5): MiniMax Code loads servers that a selection cannot filter.
  - Why: one record holds all that the core needs to know about an engine.
    A new adapter cannot forget an entry in a second table.
  - Source: `shared/tool-scope-support.ts:4-23`; `core.ts:852`;
    `server/drivers/acp/minimax-code.ts:85-128`.
  - Importance: medium.
  - Related: P103.

## Changes from the update to `551b3a887f` (v0.1.199 and after)

The research files have the changes in their sections "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f` (upstream main on 2026-12-08). The main session gives the
P-numbers.

### New proposals (v0.1.199 and after)

- **P1750 (step 9). A prompt steer is on only from a declared engine
  release.** An adapter that steers with a second prompt declares the
  first release that takes it. The core reads the version that the engine
  reports in `initialize`. It allows the steer only for an `x.y.z` at or
  above that release. A version with no `x.y.z` stops the steer. The
  message then waits in the queue for the next turn.
  - Kind: follows the reference.
  - Source: `server/drivers/acp/steer.ts:30-32`, `:189-192`, and
    `server/drivers/antigravity-acp.ts:834-845` (commit `db1507639c`).
  - Why: the comment of the reference says this. A CLI with no known
    release can queue a steer and run it as a separate turn
    (`antigravity-acp.ts:836-837`). The engine then runs the message after
    the turn of the app ended, and no turn of the app owns that work.
    Inferred, not run. The release problem: "The same work done twice or
    lost" (changelog section 5).
  - The reference does this in a function of the adapter. Here the
    release is data of the adapter record, as P1324 asks for the minimum
    version ([`acp-engine-details.md`](acp-engine-details.md)).
  - Importance: low. It matters only for an adapter with a prompt steer.
  - Related: P106, P1324.

### Proposals that the range changes (v0.1.199 and after)

- **P106:** the cited `steer.ts:16-21` does not change. The prompt steer
  has a new hook, `supported(initializeResult)` (`steer.ts:30-32`).
- **P107:** the cited `kiro.ts:117-125` is `:123-131`. The cited
  `antigravity.ts:237-258` is old. At `551b3a887f` the mode check of
  Antigravity is `configureSession`, `server/drivers/antigravity.ts:332-352`.
  It stops the turn unless the reply echoes the mode (`:351`).
- **P108:** `sanitizeToolPayload` of Antigravity is
  `server/drivers/antigravity.ts:229`. It is still the one engine that
  sets it (a grep of `server/drivers` for `sanitizeToolPayload: true`).

## Changes from the update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research files have the changes in their sections "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference here is
at `3597bf62b6`, the tag v0.1.201 (2026-12-10). The tag v0.1.200 is
`a475ee0999`. The main session gives the P-numbers. P1792 is in
[`acp-engine-details.md`](acp-engine-details.md), because it changes one
adapter.

### New proposals (v0.1.200 and v0.1.201)

- **P1790 (step 9, extends P61 and P1328). Each secret key of an engine
  has one owner in one table, and the env strip and the box both read
  it.** The adapter record declares the secret keys that its engine reads.
  The core builds one table from all records: key name to owner engine.
  The env of a spawn keeps a secret key only when the spawn's adapter owns
  it. The box of the spawn gets the same list. No name prefix lets a
  secret key through. A test checks each key of the table against each
  adapter: only its owner gets it.
  - Kind: better than the reference.
  - **Problem in the reference:** one new token needs five lists. The
    Qoder token is in `credentialEnv` (`server/drivers/acp/qoder.ts:78`),
    in the provider keys (`server/credential-env.ts:113`), in the keys with
    no broker (`server/bot-box/broker-env.ts:34`) and in the new list
    `BOX_ENV_OWN_ENGINE_ONLY` (`server/bot-box/env.ts:67`). The prefix
    `QODER_` lets all other `QODER_` names into each box (`env.ts:52`). So
    the box needs a special case for the token (`env.ts:73-80`). The
    commit message says that one state of the pull request gave the token
    to each boxed engine, a Codex turn among them. Review found it before
    the merge, so no release had it. Other keys of the provider list are
    still let into each box by a prefix, for example `CLINE_API_KEY`
    through `CLINE_` (`env.ts:51`). For an ACP engine the strip before the
    spawn deletes them (`server/drivers/acp/core.ts:341-344`). That the
    other drivers strip them too is not verified. The release problem: #5
    "A secret or an access right in the wrong place" (credentials in
    "process arguments", v0.1.19; "Cloud secrets over a pipe, not the
    environment", v0.1.92; "each bot reaches only its own AI account's
    sign-in, not other engines' or accounts' logins", v0.1.181).
  - Why: one table cannot disagree with itself. A new engine adds one
    line, and the test shows each place that the key reaches.
  - Options: (a) one table in the record of each adapter, read by the
    core and the box (this proposal). (b) Keep the lists, and add a test
    that each key of the provider list is in no box prefix. (b) is
    smaller, but each new key still needs edits in many places.
  - Source: `server/bot-box/env.ts:45-108`; `broker-env.ts:31-35`;
    `credential-env.ts:92-114`; `core.ts:341-344`, `:353`, `:529`,
    `:1422`.
  - Importance: medium.
  - Related: P61, P1328, P1431. The part of the box is also a fact for
    [`bot-box.md`](bot-box.md).
- **P1791 (step 9, with P103). The extra read roots of an engine are
  for one session and read only.** When the client file system of step 9
  is on, an adapter may declare one more read root: a folder that the
  engine writes for the current session, as a pattern with the session id.
  The core accepts a session id only of the form `[A-Za-z0-9_-]+`. It
  resolves the root with `realpath` at the time of the call. It refuses a
  write into the root, a link out of the root, and the folder of another
  session.
  - Kind: follows the reference
    (`server/drivers/antigravity-profile-paths.ts:6-11`;
    `server/drivers/acp/client-path.ts:12-19`, `:31-34`;
    `server/drivers/acp/core.ts:206`, `:554`; commit `b63feddff4`).
  - Why: before this fix, Antigravity told the model to read its own
    saved output, and the core refused the read. The model tried again
    until the loop guard stopped the turn (commit message of
    `b63feddff4`). The loop guard ended the turn, so the turn did end.
    Whether this counts as #1 "A turn or a wait that does not end" is a
    judgment call. The folder layout is a fact of the Antigravity CLI with
    no version in the code (`antigravity-profile-paths.ts:6-11`). So the
    release problem is #4 "Sign-in to an engine, and engine CLIs that
    change" ("recover after upgrading", v0.1.54; "failed on Codex 0.160",
    v0.1.101). Our adapter records the CLI version where the layout was
    seen.
  - The test of the reference shows each case: the output of this session
    is read, and the output of another session, a notes file and a write
    are refused (`server/drivers/antigravity.test.ts:865-871`,
    `:888-891`, `:968-972`).
  - Options: (a) extra read roots as written here, for one session and
    read only. (b) No extra roots: the core refuses the read with a final
    error that tells the model not to try again, and the engine reads its
    own file with its own tools. (b) keeps the core smaller, but the model
    loses the full tool output.
  - Importance: low. It matters only for an adapter with a client file
    system.
  - Related: P103.

### Proposals that the range changes (v0.1.200 and v0.1.201)

- **The main finding:** the core now serves 18 adapters in
  `server/drivers/acp/` (Qoder is new, `server/drivers/builtIn.ts:20`,
  `:50`) and the Antigravity driver.
- **P61:** new facts. The core now gives the box of each spawn the keys
  of `credentialEnv` that are on `BOX_ENV_OWN_ENGINE_ONLY`
  (`core.ts:353`, `:529`, `:1422`; `server/bot-box/env.ts:104-108`). See
  P1790.
- **P63:** the fake ACP CLI has one more knob,
  `FAKE_ACP_EXTRA_CONFIG_ERROR`: each set of an extra option answers with
  a given error (`server/testing/fake-acp-cli.ts:94`, `:1415-1418`).
- **P103:** new facts. Qoder reads its config folder from
  `$QODER_CONFIG_DIR`, else `.qoder` under `$QODER_CLI_HOME` or the home
  folder (`server/drivers/acp/qoder.ts:33-35`). It loads MCP servers and a
  start mode from the person's settings (`qoder.ts:11-13`). The adapter
  writes no file. It sets the mode on each turn instead.
- **P106:** follows the reference for line framing. The core splits the
  output of an engine only on `\n` (`server/drivers/acp/host.ts:166-169`,
  no change). The bridge of the SDK coding engine used `node:readline`,
  which also ends a line at U+2028, U+2029 and a lone CR. A prompt with
  such a character did not parse. Commit `b0b1bb2148` moved it to
  `readStdioLines` (`server/stdio-lines.ts:1-41`;
  `server/drivers/grok-build/bridge.ts:120`). Our line codec splits only
  on `\n`, and a test sends U+2028 inside a JSON string.
- **P107:** Qoder is a new example of what P107 asks. It sets the mode on
  each turn and stops the turn before the prompt unless the reply echoes
  the mode (`qoder.ts:90-103`; `qoder.test.ts:140-146`). A sign-in
  refusal of the mode call keeps its code, so the turn ends as
  `auth_required` (`qoder.ts:96-98`).
- **P108:** `sanitizeToolPayload` of Antigravity is now
  `server/drivers/antigravity.ts:232` (was `:229`). The text did not
  change.
- **P1710:** stronger. Qoder is the second adapter with the value `"none"`,
  because it loads MCP servers from its own settings
  (`shared/tool-scope-support.ts:10-11`). It is a second entry in the
  table by driver name, apart from the record. The core check
  (`core.ts:852`) did not change.
- **P1750:** the cited `steer.ts:30-32` and `:189-192` do not change. The
  steer of Antigravity is `server/drivers/antigravity.ts:234` (was
  `:231`).
