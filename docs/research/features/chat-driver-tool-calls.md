# Tool calls for the chat API drivers

Read on 2026-11-23, at commit `3aec210` of the reference project. Updated
on 2026-11-28 to commit `e1cc6a290`, which is after release v0.1.186 (tag
commit `70eb44c1a`). The section "Changes up to `e1cc6a290` (v0.1.186)"
lists the changes of this feature. This file is correct at `e1cc6a290` for
the changes that that section names. A statement that this update
corrected starts with "Update (v0.1.186)", and its line numbers are at
`e1cc6a290`. All other parts were read at `3aec210`, and their line
numbers are at `3aec210`. The section "Changes up to `fa1a92378` (after
v0.1.187)" reads the commits from `238f2c67e` (v0.1.187) to `fa1a92378`
(2026-11-30) that change a file of this feature, and its line numbers are
at `fa1a92378`. This file is
for the feature row "Tool calls for the chat API drivers, with approvals,
deny and interrupt" of [`reference-features.md`](../reference-features.md) (parts 9 and 10 of
[`README.md`](../README.md)). All paths are in the reference project unless a
line says "ours". The `enterprise/` directory, the ACP drivers and the CLI
drivers were not read.

Updated on 2026-12-01 to commit `54a74441f` (2026-12-01, the tag
v0.1.190). The section "Changes up to `54a74441f` (v0.1.190)" lists the
changes of this feature from `fa1a92378` to `54a74441f`. Its lines are at
`54a74441f`. The commits from `e1cc6a290` to `238f2c67e` (v0.1.187) are
still not read for this file. They belong to the catch-up batch.

Updated on 2026-12-02 to commit `b73c43d5e` (2026-12-02, the tag
v0.1.192). The section "Changes up to `b73c43d5e` (v0.1.192)" lists the
changes from `54a74441f` to `b73c43d5e`, with lines at `b73c43d5e`. A mark
"(changed in v0.1.192)" in an older section points to it.

Updated on 2026-12-03 to commit `eb9059671` (the tag v0.1.193). The
section "Changes up to `eb9059671` (v0.1.193)" lists the changes from
`b73c43d5e` to `eb9059671`, with lines at `eb9059671`.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The
section "Changes up to `26a102f16` (v0.1.195)" lists the changes from
`eb9059671` to `26a102f16`, with lines at `26a102f16`. The tool list now
comes from one tool menu that lists what fits and puts every other tool
behind the tool search (v0.1.195). A turn can mount 100 configured MCP
servers, 8 of them start at one time (v0.1.195), and a local model with
tools gets one recovery from a cut reply (v0.1.194). A mark "(changed in
v0.1.194)" or "(changed in v0.1.195)" in an older section points to that
section.

Updated on 2026-12-07 to commit `741b0e8684` (upstream `main`, after
v0.1.198). The section "Changes up to `741b0e8684` (after v0.1.198)" has
one commit: the stream reader joins the fragments of streamed reasoning
details before the tool loop sends them back. A mark "(Changed after
v0.1.198)" in an older section points to that section.

Updated on 2026-12-08 to commit `551b3a887f` (upstream `main`, the tag
v0.1.199 and after). The section "Changes up to `551b3a887f` (v0.1.199
and after)" has two commits. Read-only calls run at the same time, and
built-in servers run in the server process. A refusal beside the reply
has a new rule.
A mark "(changed in v0.1.199)" in an older section points to that
section.

Updated on 2026-12-11 to commit `3597bf62b6` (the tag v0.1.201). The
section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" has one
change of the MCP client: the frame limit counts bytes as they arrive.
The Claude sub-agent commits of this range do not change the chat
driver. A mark "(changed in v0.1.201)" in an older section points to
that section.

Two files are complete and are not repeated here:
[`driver-contract.md`](driver-contract.md) (the request with no tools, the
stream parser, the retry rules, redaction) and
[`turn-flow-comparison.md`](../turn-flow-comparison.md) (the events of a turn
with no tool, the stored reply, the chat UI).

Short names in this file:

| Short | File |
|---|---|
| `chat.ts` | `server/drivers/openai-chat.ts` |
| `proto.ts` | `server/drivers/openai-chat-protocol.ts` |
| `mcp.ts` | `server/drivers/chat-mcp-tools.ts` |
| `approval.ts` | `server/drivers/chat-tool-approval.ts` |
| `events.ts` | `packages/phone-protocol/src/runtime-events.ts` |
| `index.ts` | `server/index.ts` |

Some texts in the code contain the product name. This file writes
`<product>` in its place.

## 1. In short

A **chat API driver** talks to a model through an HTTP endpoint of the form
`POST /chat/completions`. Such a model cannot do work by itself. It can only
answer with text, or ask the caller to run a **tool**: a named function with
JSON arguments. So the driver does four jobs that an agent CLI does for the
other drivers:

1. It gives the model the list of tools with each request.
2. It reads a **tool call** (a tool name and arguments) from the reply.
3. It asks the person for permission, when the approval level needs that.
4. It runs the tool, gives the result to the model, and sends the next
   request. This repeats until the model answers with text only. One request
   and its reply is a **round** (the reference also says "step").

Terms that this file uses:

- **MCP server:** a separate program that offers tools through the Model
  Context Protocol. The driver starts it as a child process and talks to it
  with one JSON object for each line. Almost all tools of a chat driver come
  from MCP servers.
- **Approval level:** the setting that says how much a bot can do with no
  question: `ask`, `edits`, `auto`, `full` or `custom`.
- **Card:** the box in the chat with the buttons Allow and Deny (a
  permission card) or with a question (a question card).
- **Request:** the driver side of a card. The driver opens a request, waits,
  and gets an answer.
- **Session grant:** the answer "Always allow this session". The driver then
  runs the same tool with no card.
- **Safety floor:** a list of destructive shell commands that the server
  never approves automatically.
- **Denial:** a tool call that did not run because the person, a time limit
  or the safety floor said no.

The feature exists because a plain chat model is only useful as a bot when it
can act. The reference keeps this loop in one shared runtime
(`createOpenAIChatRuntime` in `chat.ts`), and each chat driver (the generic
OpenAI-compatible one and the named providers) reuses it with option flags.

The most important rules of the design:

- A tool never runs two times for one call. Many error texts say "execution
  outcome may be uncertain", and the driver stops instead of a replay.
- A "no" from the person fails the turn, also when the model then writes a
  good reply.
- A failed tool does not fail the turn if the model then uses tools again.
- The model always gets an answer for each tool call, also for a call that
  did not run.

## Changes up to `e1cc6a290` (v0.1.186)

Four subagents read the commits from `3aec210` to `e1cc6a290` for the
files of this feature and of
[`chat-streaming.md`](chat-streaming.md). The main session checked the key
lines against the code. Their reports are not in the repository. All the
changes below are in the tag v0.1.186
(`git merge-base --is-ancestor <commit> 70eb44c1a`). No commit after the
tag changes a tool call of a chat driver. The commits after the tag that
were checked change question cards of handed-on work (`8e2e3223c`,
`d184bc6f9`), add a send option that refuses while a card waits
(`6b7ca34a3`), change skills of teammates (`718d02334`, `d23997fc9`) and
change styles (`67f085195`). Lines are at `e1cc6a290`.

| Change | Commit | Tag | File and line | Sections that it changes |
|---|---|---|---|---|
| A reply that the service cut at the output limit is continued in a new request, and its pieces are one `item.completed`. The limit is 8 continuations for each turn. Details in `chat-streaming.md` section 3.7 | `9a8c5667c`, `f97e0f741`, `8130a91b8` | in v0.1.186 | `proto.ts:22-47`, `chat.ts:736-738`, `:745-753`, `:889` | 3.6, 3.11, 3.13, 4.1 |
| A request that the service cut before any delta is sent again also after a tool ran in the turn. The earlier tool results are in the request, so no tool runs again | `a91ee14e1`, `b0b545aa3` | in v0.1.186 | `chat.ts:713-715`, `server/drivers/retry.ts:47-48`. Test `openai-chat-stream-retry.test.ts:80-135` | 3.12, 8 (the list of things to keep) |
| `runtime.error` gets `blockedAfterReply: true` beside `partial: true` | `ba5c2c50e` | in v0.1.186 | `chat.ts:761`, `:904` | 3.9 |
| A turn with no shell (a guest turn, or work that came over a bot link while the commands grant is off) uses no session grant | `980229b87` | in v0.1.186 | `chat.ts:551`, `server/drivers/shell-off.ts:1-5` | 3.9 |
| In such link-limited work, the server denies at once a permission request that its capped check does not allow. No card shows | `980229b87` | in v0.1.186 | `index.ts:6444-6446`, `:6537`, `server/bot-link/far-side.ts:26` | 3.9 |
| The error for arguments that do not match the schema names the tool and at most 8 problems | `3f15b33c4` | in v0.1.186 | `mcp.ts:494-496`, `:831`, `:838-841`, `server/mcp-schema-validator.ts:140-149`. Test `chat-mcp-tools.test.ts:204-205` | 3.7 |
| The host computer stand-in takes one place in the tool budget, not two | `2b5394ce2` | in v0.1.186 | `mcp.ts:678`, `:692-693`. Test `chat-host-computer.test.ts:149-157` | 3.3 |
| A start check of an MCP server that only ran out of time keeps the server in turns, until three time-outs in a row. A time-out is checked again after 60 s | `e375e704e`, `c887e11ab` | in v0.1.186 | `server/mcp-health.ts:16-20`, `:81-97`, `server/host/mcp-servers-host.ts:130` | 3.2 |
| In the preview of a tool call, the value of an `error` key is kept as redacted text of at most 500 characters, also when the rest of the preview is cut | `19de57f43`, `af317f79f`, `1a4deaba8` | in v0.1.186 | `server/tool-summary.ts:9-57`, `:74-80`. Tests `server/tool-summary.test.ts:37-64` | 3.7, 3.11 |
| A line that the person types in the bot's own chat answers the one waiting question card that takes words | `daac62594` to `804af2752` (8 commits) | in v0.1.186 | `server/host/ask-cards.ts:31`, `:66-70`, `:325-382` | 3.14 |
| A repeated `request.opened` for the same request makes no second card | `e68308207` | in v0.1.186 | `index.ts:6437` | 5.1 |
| The texts for the model between rounds moved to one file. The note to continue a cut reply is in another file | `f909454a2`, `9a8c5667c` | in v0.1.186 | `server/drivers/openai-chat-prompts.ts:3-11`, `proto.ts:22` | 8 (point 17) |
| An announcement with a curly apostrophe ("I’ll check") is recognised | `36070c08d` | in v0.1.186 | `server/drivers/chat-announcement.ts:28` | none |

The MCP image filter for a text-only model (`e60bfef8a`) acts only for the
ACP engines. Only `acpMcpServers` sets the variable that turns it on
(`server/drivers/turn-mcp.ts:118-125`). The chat driver does not use it.

**The problems of `changelog.md` section 5 that v0.1.186 repairs in this
feature.** The theme of each row is the main session's reading, not a
statement of the release note.

| Theme of section 5 | What v0.1.186 repairs | Commit and line |
|---|---|---|
| One slow or stuck part blocks all the others | "A server whose start check only timed out stays on, unless that happens three times in a row." Before, one slow check removed the server from the turns of the bot for 30 minutes | `e375e704e`, `c887e11ab`; `server/mcp-health.ts:81-86` |
| The size of the tool list of one turn | The stand-in of the host computer was counted two times, so a server that fitted exactly went behind the directory tools | `2b5394ce2`; `mcp.ts:678`, `:692-693` |
| The same work done or delivered two times, or lost | A cut stream after a tool round failed the whole turn. Now the request is sent again, and the tool does not run again. A repeated `request.opened` no longer makes a second card and a second notification | `a91ee14e1`, `b0b545aa3`, `e68308207`; `chat.ts:715`, `index.ts:6437` |

## Changes up to `fa1a92378` (after v0.1.187)

This file was read before at `e1cc6a290`. The commits from `e1cc6a290` to
`238f2c67e` (v0.1.187) are not read yet for this file. This section reads
the net diff from `238f2c67e` to `fa1a92378` (2026-11-30). v0.1.188 has no
tag and no release, so each commit below is "after v0.1.187"
(`git merge-base --is-ancestor <commit> 238f2c67e` is false). Lines are at
`fa1a92378`. Only `chat-announcement.ts` and its test change. The chat
driver (`chat.ts`), `proto.ts`, `mcp.ts`, `approval.ts`,
`server/drivers/retry.ts`, `server/drivers/openai-compat.ts` and
`server/drivers/chat-text-tool-calls.ts` have no net change in this range.
The caller of the detector does not change: the driver nudges only when
the flag `nudgeAnnouncedAction` is on and the turn has tools, and the limits
of section 3.10 stay (`chat.ts:764-775`).

Two commits change the Chinese detector of `announcesAction`
(`server/drivers/chat-announcement.ts:5-17`). The detector runs only when
the reply has a Han character or a full-width `？` (`:34`). Section 3.10
does not describe this detector. It came in a commit before `238f2c67e`
that is not read. At `fa1a92378` it does these steps:

1. It takes the last paragraph (the text after the last blank line). A
   paragraph of more than 400 characters is not an announcement (`:6-7`).
2. If a line of the paragraph starts with `>` (a quote), the reply is not
   an announcement (`:8`).
3. It joins the lines of the paragraph, and it replaces each quoted text in
   `“”`, `「」`, `『』` or `""` with `…` (`:9`).
4. It takes the last sentence: the text after the last `。` or `！`
   (`:10`).
5. The sentence must start with "I will", "I first", "I now", "let me" and
   similar words, with an optional "OK," or "next," before them (`:11`).
6. The words after that must start with an action verb (open, read, check,
   run, create, and so on), or with "put ... into ..." (`:15`). A verb
   followed by a mark of a finished action (`了`, `过`, `完`) is a report,
   not an announcement (`:16`).

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The detector reads the last sentence of the last paragraph, not the whole paragraph. So "The last reply only gave the plan. I will now check the project files." is an announcement | `ad13c289b` | after v0.1.187 | `server/drivers/chat-announcement.ts:10`; test `server/drivers/openai-chat-announcement.test.ts:31-32` | 3.10 |
| Quoted text (`“”`, `「」`, `『』`, `""`) becomes `…` before the split into sentences, so a sentence inside a quote is not read as the last sentence | `ad13c289b` | after v0.1.187 | `chat-announcement.ts:9`; tests `openai-chat-announcement.test.ts:32`, `:54` | 3.10 |
| A paragraph with a quoted line (`>`) is not an announcement. `ad13c289b` checked only the last line. `541eab5b3` checks each line of the paragraph | `ad13c289b`, `541eab5b3` | after v0.1.187 | `chat-announcement.ts:8`; tests `openai-chat-announcement.test.ts:23`, `:53`, `:61` | 3.10 |
| The lines of a paragraph are joined before the check, so an announcement that the model wrapped on two lines is found | `541eab5b3` | after v0.1.187 | `chat-announcement.ts:9`; test `openai-chat-announcement.test.ts:22` | 3.10 |
| More openings: "I go" (`我去`), and "I switch to X, first" (`我切到X，先`) | `ad13c289b` | after v0.1.187 | `chat-announcement.ts:11`; tests `openai-chat-announcement.test.ts:33-34` | 3.10 |
| A lead-in "following X," (`按X，`) before the verb is skipped | `ad13c289b` | after v0.1.187 | `chat-announcement.ts:13`; tests `openai-chat-announcement.test.ts:30`, `:51` | 3.10 |
| More action verbs: "have a look" (`看看`), "confirm" (`确认`), and "put ... count" (`把...清点`) | `ad13c289b` | after v0.1.187 | `chat-announcement.ts:15`; tests `openai-chat-announcement.test.ts:30`, `:33-34` | 3.10 |
| A sentence "I now confirm: ... already / complete / no need" (`确认：...已/完毕/无需`) is a final report, not an announcement. "Confirm" is also an action verb now (`:15`) | `541eab5b3` | after v0.1.187 | `chat-announcement.ts:14`; test `openai-chat-announcement.test.ts:62` | 3.10 |

What a wrong answer of the detector does: a missed announcement ends the
turn with `ok: true` and no tool run. A false announcement sends one more
request with the nudge text, and a second one with no new tool call fails
the turn with `incomplete_action` (`chat.ts:764-775`). The two commits
repair missed announcements (rows 1, 4, 5, 6, 7) and false announcements
(rows 2, 3, 8). The tests at `fa1a92378` have 18 Chinese replies that are
announcements (`openai-chat-announcement.test.ts:20-41`) and 21 that are
not (`:43-67`).

The commits `712b7a455` and `7d44583f8` of the same range change only the
ACP driver. They are in [`acp-core.md`](acp-core.md). The chat driver does
not use `endsOnToolCallMarkup` (`git grep` at `fa1a92378` finds one caller,
`server/drivers/acp/turn-state.ts:159`).

## Changes up to `54a74441f` (v0.1.190)

Three readers read the commits from `fa1a92378` to `54a74441f`
(2026-12-01, the tag v0.1.190) for the files of this feature and of
[`chat-streaming.md`](chat-streaming.md). The main session checked the key
lines against the code. The table has 8 changes from 5 commits. No tag
v0.1.188 or v0.1.189 is in the range, so each commit is first in
v0.1.190 (`git tag --contains`). Each line number in this section is at
`54a74441f`. A "new fact" is a fact that this file did not have before,
also when the code is older than the range. The commits from `e1cc6a290`
to `238f2c67e` (v0.1.187) are still not read for this file. Other update
groups own the redaction of the question card (`80d569e28`), the Pi
extension (`e5843ea27`, `ec39f5a5f`) and the start budget of an `npx`
server (`d92aa550c`). This section describes them only as far as they
change this feature. The line of the section above that `chat.ts`,
`proto.ts`, `retry.ts` and `openai-compat.ts` "have no net change" is true
only up to `fa1a92378`. The streaming side of the range is in
[`chat-streaming.md`](chat-streaming.md), "Changes up to `54a74441f`".
New short names: `replay.ts` is `server/drivers/openai-chat-replay.ts`
(new), `content.ts` is `server/mcp-tool-content.ts` (new, 51 lines),
`pi-mcp.ts` is `server/drivers/pi-mcp-extension.ts`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The tool calls and tool results of an earlier turn go to the model again on the next turn: same model, a turn that ended well, while the app runs. Before, the next turn had only the reply texts. Section 5: none (it changes what the model knows, so it repeats fewer lookups) | `05f3a389a` | v0.1.190 | `replay.ts:65-67`, `:83-84`, `chat.ts:849-850` | 4.2, 4.3 |
| The final reply of a turn now goes into the provider messages too, so a kept turn ends with it. Section 5: none | `05f3a389a` | v0.1.190 | `chat.ts:729` | 3.6 |
| A local model waits for every MCP server before its first request. A hosted model mounts in the background, but waits for the servers that the bot listed last turn. Section 5: "One slow or stuck part blocks all the others" (a local turn now waits for its slowest server, up to the start budget of that server. It is a trade for a fixed tool list) | `05f3a389a` | v0.1.190 | `chat.ts:464`, `:554-557`, `:839`, `mcp.ts:65`, `:115-117`, `:805-810`, `:961`. Tests `server/drivers/openai-chat-prefix.test.ts:232`, `server/drivers/chat-mcp-tools.test.ts:1697` | 3.2, 3.6 |
| A smaller resend drops an earlier tool call together with its results. Section 5: none | `05f3a389a` | v0.1.190 | `server/drivers/chat-size-limit.ts:128-132`, `:139-140` | 3.12 |
| The question, the header, each option label and each option description of an `ask_user` card are masked with `safeText` before the card opens. The answer of the person goes to the model as typed. Section 5: "A secret or an access right in the wrong place" (before, the API key could reach a question card if the model wrote it there) | `80d569e28` | v0.1.190 | `proto.ts:218-230`, `chat.ts:767-768`, `:773`. Test `server/drivers/openai-compat.test.ts:1556-1610` | 3.7, 4.1 |
| The Pi extension converts each content block of a tool result with a shared module, one output for each input. The chat driver keeps its own switch, so one tool result differs by engine. Section 5: "The same work done or delivered two times, or lost" (a result block was lost to the model. `e5843ea27` fixed it for Pi only) | `e5843ea27`, `ec39f5a5f` | v0.1.190 | `content.ts:1-51`, `pi-mcp.ts:12`, `:298-316`, `mcp.ts:904-918` | 3.8 |
| The Pi MCP client now advertises the MCP Apps extension at `initialize`, sends a second `initialize` without it only after a JSON-RPC error, and does not offer an app-only tool to the model. The chat driver did this before the range. Section 5: none | `e5843ea27` | v0.1.190 | `pi-mcp.ts:245-264`, `:727-729`, `mcp.ts:332-342`, `:354` | 3.2 |
| A configured server that starts through `npx` joins a background turn after the 8 s start budget, while its start check runs. A turn that waits for every server (a local model now) still skips it after 8 s. Section 5: "One slow or stuck part blocks all the others" | `d92aa550c` | v0.1.190 | `server/drivers/chat-mcp-tools.test.ts`, "Chat MCP startup budgets" (the source change is in `mcp.ts` and `server/mcp-start-time.ts`, read by another group) | 3.2 |

`ec39f5a5f` took back two parts of `e5843ea27` (an `outputSchema` on each
Pi tool). They are not recorded.

**Earlier tool calls go to the model again (`05f3a389a`).** The full flow
is in [`chat-streaming.md`](chat-streaming.md), "Changes up to
`54a74441f`". For the tool loop:

1. At the end of a turn that ended `ok`, the driver keeps the provider
   messages after the user message: each assistant message with its
   `tool_calls`, each `tool` message, each screenshot message, each nudge
   and the final reply (`chat.ts:849-850`, `replay.ts:93-102`).
2. An image in these messages becomes the text "[A screenshot from an
   earlier turn, not kept.]" (`replay.ts:21`, `:32-34`).
3. On the next turn, for the same model, the driver puts these messages in
   place of the stored reply texts, when the stored replies still equal
   the kept ones (`replay.ts:65-67`, `:83-84`).
4. So the model sees which tools ran, with which arguments, and what each
   one returned. The tool rows of the store are still not in the
   transcript (`server/delta-context.ts:33-35`). The kept turn comes from
   the memory of the driver.
5. The model gets only the reply texts in these cases: another model, a
   failed or stopped turn, a restart of the app, and kept turns of more
   than 64 MiB in total (`replay.ts:20`, `:96-101`).

A failed or stopped turn can have run tools. The next turn does not show
them to the model. The model then does not know that they ran. Inferred,
not tested.

**The tool mount (`05f3a389a`).** The comment: "The tool list leads the
prompt: a server joining mid-turn makes a local hybrid model (Qwen3.6)
read all of it again, minutes per step, so a local model waits for every
server and others wait for the ones this bot used last turn"
(`chat.ts:554-555`).

1. `serversKey` is `turn.botId ?? turn.threadId` (`chat.ts:464`).
2. The mount gets `background: !options.localModel` and `waitFor:
   listedServers.get(serversKey)` (`chat.ts:557`).
3. With `background`, a server is waited for when the turn must have it,
   when it is a built-in that is not optional, when two servers share its
   name, or when it is in `waitFor` (`mcp.ts:805-809`). The other servers
   join between rounds (`chat.ts:574`).
4. In `finally`, the driver keeps the servers that have a tool listed now
   (`chat.ts:839`, `listedServers()` at `mcp.ts:65`, `:961`).

For a hosted model, a server that joins in the middle of a turn changes
the tool list once, and the next request misses the prompt cache once.

**The question card is masked (`80d569e28`).** `redactAskQuestions`
(`proto.ts:218-230`) runs `safeText` on the question, the header, each
option label and each option description. The card keeps its structure.
`safeText` covers the API key, the secret environment values of the
integrations, the secret custom header values and the pattern redaction
(`chat.ts:467-479`). The summary and the questions of `request.opened` are
the masked text (`chat.ts:767-768`). The answer goes to the model as typed
(`chat.ts:773`). The `ask_user` block is now `chat.ts:755-775`.

**The content of a tool result: Pi and the chat driver differ
(`e5843ea27`).** The shared module says that every adapter uses it: "A new
engine adapter imports this instead of copying a per-driver switch"
(`content.ts:1-3`). At `54a74441f` only the Pi extension imports it
(`pi-mcp.ts:12`). The two mappings:

| Block | Pi (`content.ts:18-46`, `pi-mcp.ts:298-316`) | Chat driver (`mcp.ts:904-918`) |
|---|---|---|
| `text` | The text | The text |
| `image` | Kept when `data` and `mimeType` are strings, else "[unsupported MCP content image]" | Kept only with computer use, else counted as unsupported |
| `audio` | "[audio <mimeType> omitted]" | Counted as unsupported |
| `resource_link` | "<name>: <uri>" | Counted as unsupported |
| `resource` with text | The text | Counted as unsupported |
| `resource` with an image blob | An image | Counted as unsupported |
| Another block | "[unsupported MCP content <type>]" | Counted as unsupported |
| Any unsupported block | The result stays `ok` | One line "[<n> unsupported MCP content item(s) omitted. ...]" and `ok: false` (`mcp.ts:914`, `:917`) |
| `structuredContent` | As JSON only when the result has no text and no image (`pi-mcp.ts:304-308`) | Always added as JSON (`mcp.ts:913`) |
| Order of text and images | All text first, then the images (`pi-mcp.ts:299-310`) | Images go in a separate message after the batch (section 3.8) |
| `isError` | Throws with the joined text only, so `structuredContent` and `_meta` are lost (`pi-mcp.ts:762-769`) | `ok: false`, with the text and `structuredContent` |

So an embedded text resource is text for a Pi bot and a failed step for
a chat bot. A chat turn reports a failure for a tool that did its work.

Cited lines that move by `54a74441f`. The code of each row is the same at
the new line:

| Cite in this file | Line at `54a74441f` |
|---|---|
| `chat.ts:713-715` (table of v0.1.186, sections 3.12, 8) | `:658-660` |
| `chat.ts:811-831` (`ask_user`, section 3.7) | `:755-775` |
| `chat.ts:551` (no session grant without a shell, section 3.9) | `:492` |
| `mcp.ts:494-495` (the refusal of bad arguments, section 3.7) | `:528` |
| `server/drivers/acp/turn-state.ts:159` (section "Changes up to `fa1a92378`") | `:168` |

## Changes up to `b73c43d5e` (v0.1.192)

This section reads the net `git diff 54a74441f b73c43d5e` of
`server/drivers/openai-chat.ts` and of the config files that commit
`801c1ff7f` adds. Each line number in this section is at `b73c43d5e`
(2026-12-02, the tag v0.1.192). The clone has no tag v0.1.191. No other
commit of the range changes the chat tool loop.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The limit of tool calls in one turn is the config field `maxTurnToolCalls`: default 200, an integer from 10 to 1000, read one time at the start of each turn. The constant `MAX_TURN_TOOL_CALLS` is gone. The check stays before the batch. The stop text names the limit that was used: "Stopped after N tool calls without a final answer. The steps so far already ran, so ask only for what's left." The handoff and `cap.exhausted` do not change. A change of the field applies from the next turn, with no restart. [`turn-limits.md`](turn-limits.md) has the details. Section 5: "A turn or a wait that does not end", as before | `801c1ff7f` | v0.1.191 | `server/config-switches.ts:12-14`, `:45-54`; `server/drivers/openai-chat.ts:533`, `:738`, `:857-867`; test `server/drivers/openai-chat-tools.test.ts:1392-1414` | 3.6 (item 2), 3.11 (the limits table and "At 200 calls"), 4.1 |

The file `server/drivers/openai-chat.ts` lost one line (the constant at
`54a74441f:144`). Each line after it moves up by one.

**Cited lines that move by `b73c43d5e`**

Only the citations at `54a74441f` are in this table.

| Cite | Line at `b73c43d5e` |
|---|---|
| `server/drivers/openai-chat.ts:554-557` (plan, P1022) | `:553-556` |
| `server/drivers/openai-chat.ts:767-768`, `:773` (plan, the question card) | `:766-767`, `:772` |

## Changes up to `eb9059671` (v0.1.193)

One reader read the commits `cda9510d9`, `1083d7fdf` and `004bcf8d4` in
full, and these files of two release trains: `chat-announcement.ts`,
`chat-mcp-tools.ts`, `openai-chat-fetch.ts`, `local-inject.ts`,
`mcp-gate.ts` and `mcp-trim.ts` of `52e796a49`, and `mcp-tool-schema.ts`,
`provider-tool-allow.ts`, `tool-list-budget.ts` and
`tool-schema-profile.ts` of `fae1b3d89`. Each commit is in the tag
v0.1.193 and in no earlier tag. Each line number in this section is at
`eb9059671` (2026-12-03), except the lines of `chat-mcp-tools.ts`,
`credential-env.ts`, `tool-schema-profile.ts` and `openai-chat.ts`. The
update to v0.1.195 moved those to their lines at `26a102f16`, and the
table "Cited lines that move by `26a102f16`" in the next section gives
the old lines. `server/drivers/openai-chat.ts` does not change in the
range `b73c43d5e..eb9059671`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A Chinese reply that waits for the person is not an announcement, but the check first replaces quoted text with `…`. So "The old hint was 'waiting for your confirmation'. I now check the project log." (in Chinese) is an announcement again. The wait check `CHINESE_WAIT` matches "after confirm / authorise / approve / agree", "wait for you" and "you need to confirm first" (`确认后`, `等你`, `需要你先授权`, and the traditional forms). This file did not describe that check before. Section 5: none. It is the fourth repair of this detector since v0.1.186 | `52e796a49` | v0.1.193 | `server/drivers/chat-announcement.ts:3-4`, `:37`; tests `server/drivers/openai-chat-announcement.test.ts:32`, `:48` | 3.10 |
| Each MCP server child of the chat driver now starts without the workspace keys and without the provider keys of the host. Before, the driver took out only the control-plane keys (`OMB_LICENSE_KEY`, `OMB_INSTALLATION_CREDENTIAL` and each `OMB_CLOUD_` key). The entry's own environment is still applied last. Section 5: "A secret or an access right in the wrong place" (v0.1.19, v0.1.92, v0.1.101, v0.1.181) | `52e796a49` | v0.1.193 | `server/drivers/chat-mcp-tools.ts:160-165`, used at `:190`; `server/credential-env.ts:5-45`, `:48-68`, `:92-` | 3.2 |
| An OpenRouter model whose listing has input kinds without `image` gets no tool screenshot. The driver drops the images of the tool result and adds a note to its text. Details are in [`chat-streaming.md`](chat-streaming.md) | `004bcf8d4` | v0.1.193 | `server/drivers/openai-chat.ts:825-828`, `server/drivers/openai-compat.ts:443`, `server/drivers/openrouter-free.ts:57-64` | 3.8 (item 4) |
| When the tool list is over its budget, `fitToolList` cuts the schema of the protected tools last (the option `keep`). The protected tools now include `request_credential` and the three `COMPOSIO_*` entry tools. This acts only under a profile with a list budget (`gemini`, 56 KB). The chat driver gets the `moonshot` profile for a Moonshot host or an OpenRouter `moonshotai/` model, and that profile has no list budget. So the chat driver does not change | `fae1b3d89` | v0.1.193 | `server/mcp-tool-schema.ts:108-138`, `:116-118`; `server/tool-list-budget.ts:44-47`; `server/tool-schema-profile.ts:27`, `:32`, `:54-60`, `:357-390`; caller `chat-mcp-tools.ts:502-506`, `:591` | 3.3 |

**The environment of an MCP child (`52e796a49`).** `chatMcpEnvironment`
copies the environment of the host, sets `PATH`, then calls
`stripWorkspaceCredentialEnv` and `stripProviderCredentialEnv`
(`chat-mcp-tools.ts:160-165`). The first takes out each name of
`WORKSPACE_CREDENTIAL_ENV` and the control-plane keys
(`credential-env.ts:59-62`). The second takes out each name of
`PROVIDER_CREDENTIAL_ENV` (`credential-env.ts:65-67`, `:92-`). Names
compare without case. (changed in v0.1.194) Both now call the shared
`stripCredentialEnv`, with the same rule of names without case
(`credential-env.ts:72-75`), and the workspace list has one more key,
`OMB_MINIMAX_API_KEY` (`credential-env.ts:8`, `03369a9ec0`). The rule is still a deny-list: a key that is in
neither list reaches the child.

**Cited lines that move by `eb9059671`**

Only `chat-announcement.ts` and `chat-mcp-tools.ts` are in this table.
The code at each new line is the same.

| Cite | Line at `eb9059671` |
|---|---|
| `chat-announcement.ts:5-17` (section "Changes up to `fa1a92378`") | `:6-18` |
| `chat-announcement.ts:8`, `:9`, `:10`, `:11`, `:13`, `:14`, `:15` (the same section) | `:9`, `:10`, `:11`, `:12`, `:14`, `:15`, `:16` |
| `chat-announcement.ts:28` (section "Changes up to `e1cc6a290`", the curly apostrophe) | `:33` |
| `mcp.ts:332-342`, `:354` at `54a74441f` (section "Changes up to `54a74441f`") | `:334-344`, `:356` |

## Changes up to `26a102f16` (v0.1.195)

One reader read the commits from `eb9059671` (v0.1.193) to `26a102f16`
(2026-12-04, the tag v0.1.195) that change the chat tool loop, and the
changes of the range to `chat-mcp-tools.ts`, `mcp-gate-config.ts`,
`mcp-gate.ts`, `mcp-remote-proxy.ts`, `mcp-http.ts`, `tool-list-budget.ts`
and `tool-schema-profile.ts`. The writer checked each fact below against
the code at `26a102f16`. Each commit of the table is first in the tag that
the table names (`git tag --contains`). Each line number in this section
is at `26a102f16`. New short names: `menu.ts` is `server/mcp-tool-menu.ts`
(new, 71 lines), `notices.ts` is `server/drivers/chat-mcp-notices.ts`
(new, 66 lines), `room.ts` is `server/drivers/chat-context-room.ts`. The
stream side of the local model changes is in
[`chat-streaming.md`](chat-streaming.md), "Changes up to `26a102f16`".

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| One tool menu decides the tool list. Core servers come first, as far as the count allows. Then the servers that the bot used, most used first, then the smallest, each one whole or not at all, while they fit the count and a share of the window. Every tool that is not listed goes behind the tool search, also the rest of a built-in server over its share. Before, `directServers` listed the smallest configured servers whole, and the tools of a built-in server past its share were not offered at all. The title of the commit: "tool search on every engine, so no tool is ever cut off". Section 5: "The size of the tool list of one turn" (v0.1.101, v0.1.111, v0.1.120, v0.1.141, v0.1.182, v0.1.184), fixed again | `dfd5e0fe70` | v0.1.195 | `menu.ts:1-3`, `:9-11`, `:35-39`, `:45-71`; `mcp.ts:103`, `:631-660`; `chat.ts:563`; `server/tool-usage.ts:129-139`. Test `server/mcp-tool-menu.test.ts:10-13` | 3.3, 3.11 |
| The limit of servers in a turn is 100 configured servers (`MAX_MCP_SERVERS_TOTAL`). The built-in servers do not count. Configured servers start 8 at a time, the servers that the turn waits for first. The built-in servers start at once. Before, a turn had at most 32 servers in all, the built-in servers too. The release note: "A bot can use up to 100 MCP servers, up from 20 per bot". The 20 was the limit of the bot settings tool, not of the chat driver. Section 5: "Memory and the number of processes" (one turn can now start up to 100 server processes, inferred, not measured) | `b13a408317` | v0.1.195 | `mcp.ts:88`, `:556`, `:742-744`, `:773-775`; `server/mcp-registry.ts:117`; `server/start-slots.ts:1-17`; `server/drivers/agents-catalog.ts:417` | 3.2 (items 2 and 7) |
| The tool-limit lines ("listed N of M tools up front", "reached through the tool search") no longer go out as `runtime.notice` at the start of each turn. They go out once in a turn, when a call fails because its tool is not in the list. A refit after a refusal of the provider counts as shown. Section 5: none | `6315200f50` | v0.1.194 | `chat.ts:566`, `:632`, `:844-847`; `mcp.ts:53`, `:809`, `:907-913`; `notices.ts:7-11`, `:22-31`, `:60-66` | 3.3, 3.9 |
| A local model with tools whose reply ends with `length` runs no call of that reply. It gets one recovery between two tool rounds, then the turn fails. A full shared cache of a local server gets at most 2 retries in a round. Details in [`chat-streaming.md`](chat-streaming.md). Section 5: "The same work done or delivered two times, or lost" (half of a call never runs) | `cef239717f` | v0.1.194 | `chat.ts:313`, `:403`, `:534`, `:587`, `:606-607`, `:656`, `:708-716`, `:771`; `room.ts:48-55` | 3.5, 3.6, 3.11, 3.12 |
| A trim of a local prompt shortens the tool output that the model has not read yet last (`newestLast`). The resend after a refusal for size keeps the old order | `367bcff4ab` | v0.1.194 | `server/drivers/chat-size-limit.ts:106-115`, `:136-148`; `room.ts:86`; `chat.ts:646` | 3.12 |
| `skill_manage` joins the protected tools of the list budget. Under a profile with a list budget, two last steps came: a short description for the media tools, then no top-level `additionalProperties: true`. The chat driver passes no engine name, so it gets the `moonshot` profile or none (`server/tool-schema-profile.ts:54-60`). Neither has a list budget, so the chat driver does not change | `c9de4d9379`, `a4f3367465` | v0.1.194 | `server/tool-list-budget.ts:44-47`; `server/tool-schema-profile.ts:27`, `:32`, `:392-399`, `:439-458` | 3.3 |
| The menu of a remote MCP server and of a command server behind the gate can search from the start (`always`) and keep its whole tool list in a file for the next menu (`record`). A selection that cannot be read still fails closed. The chat driver gives the search setting only to a remote server | `dfd5e0fe70` | v0.1.195 | `server/mcp-gate-config.ts:126-128`, `:196-198`, `:227-231`; `server/mcp-gate.ts:41-53`, `:302-320`; `server/mcp-remote-proxy.ts:94-107`; `mcp.ts:550` | 3.1 |

**The tool menu (`dfd5e0fe70`).** The flow of `layout` for one turn
(`mcp.ts:634-692`):

1. The count room is the tool limit of the provider minus the places of
   the runtime's own tools (`ask_user`) and of the stand-in of the host
   computer (`mcp.ts:644`, `RUNTIME_TOOLS = 1` at `:138`). A provider with
   no limit gives no count room.
2. Each server gets a core rank: the agents server 0, a server that the
   turn must have 1, and the core built-in servers `computer`, `browser`,
   `composio` and the own-apps server 2 (`mcp.ts:103`, `:631`). Other
   servers have no rank.
3. `planToolMenu` gets each server with the size of each tool in
   characters, the count room, the window and the bot's server rank
   (`mcp.ts:642-644`). The driver gives the window as
   `windowOf(model) ?? modelContextWindow(model)` and the rank as
   `conversationServerRank(botId, threadId)` (`chat.ts:563`).
4. When all tools fit the count room, and the tools of the servers with
   no core rank fit the share of the window, every tool is listed
   (`menu.ts:50`).
5. Else the 3 search tools take their places first. The core servers
   follow in rank order, as far as the count allows. A core server past
   the count is listed in part (`menu.ts:52-58`).
6. Then the other servers: the servers that the bot used, most used
   first, then the smallest, each one whole or not at all, while they fit
   the count and the share (`menu.ts:59-69`). (changed in v0.1.199) The
   servers that the bot listed last turn now come first, in their old
   order. See "Changes up to `551b3a887f` (v0.1.199 and after)".
7. The share is 10 % of the window, at 4 characters for each token, at
   most 100,000 characters. A window that is not known counts as 128,000
   tokens (`menu.ts:8-11`, `:36-39`, `server/mcp-directory.ts:21`). The
   comment: "Claude Code's own automatic tool search starts where MCP
   tools pass a tenth of the context window" (`menu.ts:8`). The test
   gives 8,000 tokens → 3,200 characters and 128,000 tokens → 51,200
   characters (`server/mcp-tool-menu.test.ts:10-13`).
8. The tools that are not listed go behind the search: the rest of a
   built-in server (`mcp.ts:651-654`) and each configured server that is
   not listed whole (`mcp.ts:660-661`). The model reaches them with the
   three directory tools (`mcp.ts:668-690`).
9. The rank of a conversation is read on its first turn and then kept, at
   most for a fixed number of conversations. The comment: "a tool list
   that changes mid-conversation makes the model read the whole prompt
   again, so a conversation keeps its order and a new one takes the
   latest" (`server/tool-usage.ts:129-139`).

So a provider with no count limit (Venice, MiniMax) can now get the tool
search too, when the tools pass the share of the window. Inferred from
the code: `planToolMenu` uses the share also when `limit` is null
(`menu.ts:46-50`).

**The servers of one turn (`b13a408317`).**

1. More than `MAX_MCP_SERVERS_TOTAL` (100) configured servers fail the
   turn with "MCP server count exceeds the 100-server limit" (`mcp.ts:556`,
   `server/mcp-registry.ts:117`). Before, the test was `servers.length >
   32` for all servers (`chat-mcp-tools.ts:628` at `eb9059671`).
2. The built-in servers start at once. Configured servers go through
   `startSlots(8)`. The servers that the turn waits for take their slots
   first, then the others (`mcp.ts:742-744`, `:773-775`).
3. A slot that ends gives its place straight to the next start that waits
   (`server/start-slots.ts:1-17`).
4. Two remote servers with the same address and the same headers are
   still one server. The test moved to `sameRemoteServerKey` with no
   change (`server/mcp-http.ts:77-83`, used at `mcp.ts:543`).

**The tool-limit notices (`6315200f50`).**

1. Before the first request, `chatToolNotices` gives only the merged and
   the skipped servers (`notices.ts:60-66`). The driver keeps
   `limitNoticeShown = false` for the turn (`chat.ts:566`).
2. When a tool call fails and its tool is not in the list (an
   `UnlistedToolError`, `mcp.ts:53`, `:809`, or a name that is not in the
   definitions), the driver sends the lines of `toolLimitNotices` one
   time (`chat.ts:844-847`).
3. A refit after a refusal of the provider sends its lines at once, and
   then counts as shown (`chat.ts:631-632`).
4. A server that joins late gives only the notice of a newly skipped
   server (`mcp.ts:907-913`).

**Cited lines that move by `26a102f16`**

The code at each new line is the same, unless the row says otherwise.

| Cite in this file | Line at `26a102f16` |
|---|---|
| `server/drivers/chat-mcp-tools.ts:148-153`, `:178` at `eb9059671` (section "Changes up to `eb9059671`", now moved there) | `:160-165`, `:190` |
| `chat-mcp-tools.ts:574-578`, `:663` at `eb9059671` (the same) | `:502-506`, `:591` |
| `server/credential-env.ts:47-68`, `:58-62`, `:65-68`, `:85-` at `eb9059671` (the same) | `:48-68`, `:59-62`, `:65-67`, `:92-` |
| `server/tool-schema-profile.ts:25`, `:30`, `:52-58`, `:355-388` at `eb9059671` (the same) | `:27`, `:32`, `:54-60`, `:357-390` |
| `server/drivers/openai-chat.ts:793-796` at `eb9059671` (the same) | `:825-828` |
| `mcp.ts:334-344`, `:356` at `eb9059671` (the app-only filter, section "Changes up to `eb9059671`") | `:348-356`, `:368` |
| `server/drivers/chat-size-limit.ts:128-132`, `:139-140` at `54a74441f` (sections 3.12 and "Changes up to `54a74441f`") | `:130-134`, `:143-144` |
| `chat.ts:554-557` at `54a74441f` (a local model waits for every server) | `:560-563` |
| `server/tool-list-budget.ts:44-47` | the same. The list now has `skill_manage` (`:45`) |
| `mcp.ts:678`, `:692-693` at `e1cc6a290` (`directServers` and the stand-in, section 3.3) | removed. The count room is now `mcp.ts:644`. `directServers` is gone |

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section has the notes that batch 20 left for this file, and the
cites that moved. `68e42e6e61` is the tag v0.1.198. Each line number in
this section is at `68e42e6e61`. The tag of each commit is the first tag
that contains it (`git tag --contains`).

1. **The chat tool loop did not change.** These files have no change from
   `26a102f16` to `68e42e6e61`: `server/drivers/openai-chat.ts`,
   `server/drivers/chat-mcp-tools.ts`, `server/drivers/chat-size-limit.ts`,
   `server/drivers/chat-context-room.ts`, `server/mcp-tool-menu.ts`,
   `server/mcp-gate-config.ts` and `server/tool-schema-profile.ts`
   (`git diff --stat`).
2. **The tool list of the other engines** (a note of batch 20, checked
   again).
   1. Three engines use `planToolMenu`: the chat driver
      (`server/drivers/chat-mcp-tools.ts:642`), the tool search of Codex
      (`server/drivers/codex-tool-search.ts:31`) and the Pi extension
      (`server/drivers/pi-mcp-extension.ts:772`).
   2. The Claude driver marks tools as deferred, so that the Claude CLI
      keeps them behind its own tool search
      (`server/drivers/agents-claude-defer.ts:1-7`).
   3. The native Antigravity CLI gets a list fitted to a share of a byte
      budget (`server/tool-list-budget.ts:1-11`, `:19`, `:239-258`).
3. **A list over its byte share leaves out tools** (changed in v0.1.196,
   `d127b14d0d`, `server/tool-list-budget.ts` only).
   1. Before, a list at its shortest kept every tool. The protected tools
      stayed whole, so they became the largest tools. The CLI then left
      them out first. The commit title says: "a Chief never loses
      coordinate_bots to the CLI's tool cut".
   2. Now a list still over its share makes the protected tools smaller,
      then leaves out its largest other tools until it fits (`:243-256`).
      A protected tool stays, also when the protected tools alone are
      over the share (`:236-238`).
   3. The result names the tools that it left out (`left`, `:233-234`).
      The server writes one log line, `unfitNote` (`:261-264`, `:275`).
      The agents server still checks a call against its full list. The
      comment says: "A share of the session's tool budget fits only what
      is shown" (`server/drivers/agents-mcp.ts:22`).
   4. `skill_manage` is still a protected tool. The list is now at
      `:51-54`.
   5. `TOOL_KEEP_HEADROOM` (2,000 bytes, `:24`) lets a session pass the
      budget by that much before a list leaves out a tool (`:21-23`).
   6. The commit message says: "Only sessions with a tool budget change:
      the native Antigravity CLI." The chat driver has no list budget (row
      of `c9de4d9379` in "Changes up to `26a102f16`"), so it does not
      change.
4. **ModelGo has a third plain refusal** (a note of another group,
   checked at `68e42e6e61`). Section 3.12 does not name the hook
   `plainRefusal`.
   1. A provider can give the chat driver a `plainRefusal` hook
      (`server/drivers/openai-chat.ts:98`). When the hook returns a
      sentence, the turn fails with that sentence (`:258`).
   2. ModelGo has two refusals for billing: 402 `billing_insufficient`
      and 403 `first_recharge_required`
      (`server/drivers/modelgo.ts:48-53`).
   3. The chat driver of ModelGo adds a third. A 400 with
      `model_protocol_not_offered` or "does not offer this inbound
      protocol" gives "ModelGo does not offer this model for chat: it
      makes images, video or speech. ..." (`:56-58`, `:119`).
   4. The media code of ModelGo uses only the two billing refusals
      (`server/modelgo-media.ts:195`).

**Cited lines that move by `68e42e6e61`**

The code at each new line is the same, unless the row says otherwise.
Sections 3 to 9 cite lines at `3aec210`. A batch 20 note added 3 to the
`server/contracts.ts` lines. That is wrong for these cites, because they
are at `3aec210`, not at `26a102f16`.

| Cite in this file | Line at `68e42e6e61` |
|---|---|
| `server/contracts.ts:177-214` (section 3.1, item 1, the integrations of a turn) | `:189-226` |
| `server/contracts.ts:122` (section 3.9, `RequestOutcome`) | `:123` |
| `server/contracts.ts:320` (section 8, point 4, "the app keeps no grant of its own") | `:333` |
| `server/mcp-gate-config.ts:135-164`, used at `mcp.ts:585` (section 3.1, item 3, the proxy of a remote server) | `:139-169`, used at `chat-mcp-tools.ts:550` |
| `server/tool-list-budget.ts:44-47` (sections "Changes up to `eb9059671`" and "Changes up to `26a102f16`") | `:51-54`, `skill_manage` at `:52` |
| `server/drivers/pi.ts:595-604` (section 9, v0.1.190) | the same |

## Changes up to `741b0e8684` (after v0.1.198)

Batch 24 read `c35180ff2f` ("fix(openai-chat): reassemble streamed
reasoning details (#8906)"). `741b0e8684` is the upstream `main` of
2026-12-07. No tag contains the commit, so it is in no release yet. Each
line number in this section is at `741b0e8684`. The statement of the
batch 23 section "The chat tool loop did not change" is true only up to
`68e42e6e61`. `server/drivers/openai-chat.ts` now has 3 more lines at
`:133-135` (`6e4b15e01c`, the slots of a local server, in
[`chat-streaming.md`](chat-streaming.md)). `openai-chat-protocol.ts` has
13 more lines at `:88-117`. This section changes only the cites that it
names.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The fragments of streamed reasoning details are joined into whole blocks before they go back to the provider. Before, each delta gave one block, so the next request of a tool round sent each fragment as its own block. A strict provider can refuse that request after the tool ran. The test fixture of the commit refuses it with an HTTP 400. Section 5: "Sign-in to an engine, and engine CLIs that change" (the stream format of a gateway). This is our reading, and the commit names no release problem | `c35180ff2f` | none yet | `server/drivers/openai-chat-protocol.ts:88-117`; `server/drivers/openai-chat.ts:174`, `:307-308`, `:355`. Tests `server/drivers/openai-chat-protocol.test.ts:210-265`, `server/drivers/openai-chat-tools.test.ts:929-977`, `:1031-1033` | 4.2 |

**What a reasoning detail is.** OpenRouter can send the reasoning of a
model as `reasoning_details`: a list of typed blocks. The types in the
tests are `reasoning.text` (with `text`), `reasoning.summary` (with
`summary`) and `reasoning.encrypted` (with opaque `data`). A block can
also have `id`, `format`, `index` and `signature`. The driver keeps the
blocks of a reply and puts them on the assistant message
(`openai-chat.ts:171-178`), so the next request of the turn sends them
back. A turn that ends well keeps its messages as a kept turn
(`openai-chat.ts:888`, `server/drivers/openai-chat-replay.ts:93`), so the
blocks also go to the next turn on the same model.

**The join (`ChatReasoningDetails.add`, `openai-chat-protocol.ts:94-116`).**
For each block of a delta, the stream reader joins the block to the last
block when all of these are true (`:104-106`):

1. The call is from the stream reader (`streaming` is true). The stream
   reader passes `true` (`openai-chat.ts:355`). The JSON reader does not
   (`:307-308`).
2. The block is `reasoning.text` or `reasoning.summary`, and the last
   block has the same type (`:103-104`). An encrypted block is never
   joined.
3. The last block has no `signature` (`:104`). So a signature closes a
   block. A later delta with the same index starts a new block (test
   `openai-chat-protocol.test.ts:237-243`).
4. The two text parts are each a string or absent (`:105`).
5. For each of `index`, `id` and `format`, one side is absent or the two
   values are equal (`:106`). Two values that differ start a new block
   (test `:228-235`).

The joined block has the text of the last block and then the new text
(`:107`). A field that the new delta leaves out keeps its old value. This
applies to `index`, `id`, `format` and `signature` (`:108-110`). So a late
delta with only a signature closes the block that it continues (test
`:245-253`). Else the block goes at the end of the list as before
(`:113`).

What the tests check:

- 8,000 deltas of "think" give one block with the whole text
  (`openai-chat-protocol.test.ts:213-219`). Through a real stream and a
  tool round, the next request sends one block
  (`openai-chat-tools.test.ts:1031-1033`). Before, it sent 8,000 blocks.
- A summary in two deltas and then an encrypted block with the same index
  give two blocks (`openai-chat-tools.test.ts:931`). A signed empty block
  at index 0 and a block at index 1 whose signature comes last give two
  signed blocks (`:943`).
- The fixture of the provider answers HTTP 400 "Reasoning blocks or
  signatures do not match the previous response." when the blocks of the
  next request differ from the expected blocks (`:964-966`). This text is
  from the test, not a quote of a real provider.

Limits, from the code:

- The size bound counts the JSON of each delta before the join
  (`openai-chat-protocol.ts:99-100`). So the limit of 4,000,000 characters
  still counts the metadata that each delta repeats (`:17-19`).
- Two separate unsigned blocks of one type that have no `index`, no `id`
  and no `format` are joined into one block. Only those fields keep two
  blocks apart. No test covers this case. Inferred.
- The room of a local model counts the JSON of the reasoning details of
  each message (`server/drivers/chat-context-room.ts:35`). A long trace
  now counts its metadata one time, not one time for each delta.

### Facts from the other readers of batch 24

The lead added these facts from the reports of the other readers of
this batch, and checked each cited line at `741b0e8684`.

1. **The xAI chat driver turns on `computerUse`** (`6f0b98ce58`, found
   by the tools-context reader; `server/drivers/grok.ts:49-50`). The chat
   runtime then gives the computer, local computer and browser servers
   when tools are on (`server/drivers/openai-chat.ts:936-937`), and
   `mountChatTools` mounts them (`server/drivers/chat-mcp-tools.ts:515-516`).

## Changes up to `551b3a887f` (v0.1.199 and after)

Batch 25 read two commits of `741b0e8684..551b3a887f` that change the
chat tool loop: `9ad7c8677e` and then `37e62952ef`. `551b3a887f` is the
upstream `main` of 2026-12-08. The tag v0.1.199 (`e096d48b4c`) contains
both commits (`git tag --contains`). Each line number in this section is
at `551b3a887f`. `server/drivers/openai-chat.ts` has 995 lines at both
ends of the range, but the lines of the tool loop moved. This section
changes only the cites that it names.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A run of 2 or more calls in a row that are read-only and need no card runs at the same time. Each other call runs alone, in order | `37e62952ef` | v0.1.199 | `server/drivers/chat-parallel-tools.ts:25-53`, `:70-126`, `server/drivers/openai-chat.ts:801-808` | 3.6, 3.7, 3.13, 4.1 |
| A tool is read-only when its server sets `annotations.readOnlyHint`, or when it is the search or describe tool of the directory | `37e62952ef` | v0.1.199 | `server/drivers/chat-mcp-tools.ts:624`, `:869-878` | 3.7 |
| The agents server and five harness proxies run in the server process. They are not child processes now | `37e62952ef` | v0.1.199 | `server/drivers/chat-direct-mcp.ts:54-172`, `:176-198`, `chat-mcp-tools.ts:771` | 3.2, 3.13 |
| On the first turn of a bot, the first request waits at most 3 s for the servers outside its wait list | `37e62952ef` | v0.1.199 | `chat-mcp-tools.ts:94`, `:114-118`, `:814`, `openai-chat.ts:566-568` | 3.2 |
| The servers that the bot listed last turn keep their order at the top of the menu | `37e62952ef` | v0.1.199 | `openai-chat.ts:181`, `:568`, `:876`, `chat-mcp-tools.ts:146-147`, `:664`, `server/mcp-tool-menu.ts:27-29`, `:67-72` | 3.3 |
| `runtime.error` has `refusedAfterReply` in place of `blockedAfterReply`. A person's "no" on a card now counts as a refusal. Only a reply in the message of the refused call counts | `9ad7c8677e` | v0.1.199 | `openai-chat.ts:710`, `:780-782`, `:793`, `:849`, `:893-894`, `packages/phone-protocol/src/runtime-events.ts:215-218` | 3.9, 4.1 |
| The stop text says "The reply was already delivered" when the bot replied before the failed call | `9ad7c8677e` | v0.1.199 | `server/drivers/tool-failure.ts:17-18`, `:28`, `openai-chat.ts:744` | 3.9 |
| The approval gate returns the source of each answer | `9ad7c8677e` | v0.1.199 | `server/drivers/chat-tool-approval.ts:41-67`, `:76-77` | 3.9 |

**How a batch of calls runs now.** `dispatchToolBatch` replaces the
loop that ran each call in order (`openai-chat.ts:801-865`).

1. Before any call runs, the driver checks each call of the batch
   (`chat-parallel-tools.ts:75-93`). A call can run in parallel only if
   all of these are true:
   - It is not `ask_user`.
   - The repeat guard does not refuse it.
   - Its arguments parse and pass `tools.validate`.
   - `tools.isReadOnly` is true.
   - The safety floor does not block it.
   - The level is `full`, or the tool does not ask.
2. Two or more such calls in a row make one parallel group. One such call
   alone runs as a normal call (`chat-parallel-tools.ts:25-53`).
3. The driver runs the groups in order. A normal call takes the old path
   of 3.7 (`openai-chat.ts:809-865`).
4. For a parallel group, the driver first emits `item.started` for each
   call (`chat-parallel-tools.ts:101`). Then all calls run with
   `Promise.all` (`:102-121`).
5. An error gives the result "Tool interrupted; ..." after a stop, or else
   the error text cut at 2,000 characters (`:107-118`). A
   `ChatToolSessionError` becomes fatal.
6. When all calls end, the driver records each result in the order of the
   batch (`:122-124`). Each record emits `item.completed` and adds the
   tool message (`openai-chat.ts:789-799`).
7. A record throws when the turn stops, when the result is fatal, or when
   the repeat guard stops the turn (`openai-chat.ts:796-798`).

The tests cover the partition and the order of the results only
(`server/drivers/chat-parallel-tools.test.ts:14`, `:22`). No test runs a
parallel group through `openai-chat.ts`, a Stop in a group, or a change of
level during a batch.

**Which tools are read-only.** `isReadOnly` returns false for the
stand-in tool. It returns true for the directory tools for search and
describe. For `mcp_call_tool` it takes the flag of the tool that the call
names. Else it takes the flag of the listed tool (`chat-mcp-tools.ts:869-878`).
The flag is `annotations.readOnlyHint === true` from the server's own
list (`:624`). The flag existed before this range. It kept a server open
after a read-only call timed out (`:904`). Now it also decides a parallel
run. The agents tools set the hint (`server/agent-tool-policy.ts:23`).
Connected app tools set it from their action (`server/connector-app-tools.ts:217`).
A configured MCP server sets it for its own tools. So at level `full` a
third-party server decides which of its calls run in parallel. This
changes only when a call runs, not if it needs a card.

**The in-process servers.** `tryCreateDirectMcpClient` works only when
the command of the server is the server's own executable
(`chat-direct-mcp.ts:180`).

- The agents server becomes `new InProcessMcpClient(agentsMcp(env))`
  (`:181-183`).
- `harnessMcp` with the kinds `browser`, `computer`, `data`, `email` and
  `device` calls `harnessMcpRequest` in the process (`:184-196`,
  `server/harness-mcp-request.ts:14`).
- The file comment says that this "avoids spawning ... up to six
  Node/Electron child processes per turn" (`chat-direct-mcp.ts:1-4`).
- The client keeps a set of controllers for the calls in flight. `close()`
  aborts each one (`:59`, `:66-70`).
- A timeout or an error closes the client, unless `keepOnTimeout` is set
  and the error is a timeout (`:119-123`). The driver sets `keepOnTimeout`
  for a read-only tool (`chat-mcp-tools.ts:883`).
- A JSON-RPC error becomes `DirectMcpRequestRefused` with a refusal text
  (`chat-direct-mcp.ts:115`).
- `harnessMcpRequest` now takes the signal of the call. Its fetch ends at
  a stop or at the time limit (`harness-mcp-request.ts:66`, `:72`, `:99`).
- The commit message says: "Stop cancels in-process built-in tool calls".

`composio` and the own apps server start as a child process at the
first mount and the driver keeps their tool list. A later mount, while
the list is in the cache, starts no process until the first call
(`chat-mcp-tools.ts:111`, `:772-783`, `:795-798`,
`server/drivers/mcp-lazy-catalog.ts`). The facts of the cache are in
[`agent-tools.md`](agent-tools.md).

**The start grace.** `FIRST_TURN_START_GRACE_MS` is 3,000 ms
(`chat-mcp-tools.ts:94`).

1. The driver gives the grace only when it has no list of servers from an
   earlier turn (`openai-chat.ts:566-568`).
2. Then the first request waits until the other servers settle, or 3 s
   pass, or the turn stops (`chat-mcp-tools.ts:114-118`, `:814`).
3. A server that is still starting after 3 s joins later, as before.
4. The key of the list is `turn.botId ?? turn.threadId`
   (`openai-chat.ts:472`). So the grace is for the first turn of a bot
   after a server start, not for the first turn of each conversation.
   The comments say "a conversation's first turn" (`chat-mcp-tools.ts:93`,
   `:143`). Inferred from the code. The test passes `graceMs` directly
   (`server/drivers/chat-mcp-tools.test.ts:1809-1815`).

**The pinned order.** `listedServers` now keeps an ordered list for each
key (`openai-chat.ts:181`). The menu puts those servers first, in that
order, before the rank of use (`server/mcp-tool-menu.ts:27-29`, `:67-72`).
The comment of the option says "already listed on an earlier turn of this
thread". The key is the bot, as in item 4 above. The menu facts are in
[`agent-tools.md`](agent-tools.md).

**A refusal beside the reply** (`9ad7c8677e`).

1. `askWithSource` returns `{ allowed, source }`
   (`chat-tool-approval.ts:41-67`). `ask` is now a wrapper of it (`:76`).
   A kept session grant and a closed gate give the source `system`. A time
   limit gives `timeout`.
2. A call is a gate refusal when the floor blocked it, or when a person
   said no on its card (`openai-chat.ts:849`). A time limit is not a gate
   refusal.
3. `replied` is true when the model message that carried the calls had
   text (`openai-chat.ts:710`). Before, `spoke` stayed true after any
   earlier reply of the turn, a preamble too.
4. Each failed call sets `repliedBeforeFailure` when `replied` is true. A
   gate refusal sets `refusedAfterReply`. Each other failure adds 1 to
   `unrefused` (`openai-chat.ts:793`).
5. A later reply after the failure clears `refusedAfterReply`
   (`openai-chat.ts:782`).
6. At the end, `runtime.error` gets `partial: true` for each `tool_error`
   stop. It gets `refusedAfterReply: true` only when no failure was
   outside the gate (`openai-chat.ts:893-894`).
7. The stop text uses `repliedBeforeFailure` (`openai-chat.ts:744`). With
   it, the text says "The reply was already delivered". Else it says "The
   bot's reply isn't proof the work was done" (`tool-failure.ts:28`).
8. The event comment says that such a run "completes, partly done"
   (`runtime-events.ts:215-218`). The routine side belongs to the limits
   reader. The card side is in [`approval-cards.md`](approval-cards.md).
9. A deny that the server sends with no card also gets the source
   `user`. Each `deny` through `respondToRequest` calls `finish("user")`
   (`chat-tool-approval.ts:103-104`). In link-limited work the server
   denies in this way (`server/index.ts:6512`). So that deny counts as a
   person's "no" for `refusedAfterReply`. Inferred from the code, no
   test.

The tests are `server/drivers/openai-chat-safety-floor.test.ts:180` and
`server/drivers/openai-chat-tools.test.ts:330`.

**Open risks found in this update.**

1. **A Stop does not reach an in-process agents call.** `agentsMcp(env)`
   returns a handler that takes a message and no signal
   (`server/drivers/agents-mcp.ts:26`). `tools/call` runs `callTool` to
   its end (`agents-mcp.ts:68`). The loopback requests of `callTool` get
   no signal of the turn, except two reads with a 3 s limit
   (`server/drivers/agents-call.ts:140`, `:245`). So a Stop, a close or a
   time limit ends the wait of the driver, but the work continues. The
   commit message claims a cancel for all in-process calls. Its test
   covers the browser proxy only
   (`server/drivers/chat-direct-mcp.test.ts:169`). Section 5 of
   `changelog.md`: "A turn or a wait that does not end". What the old
   child process did at a Stop is not verified (section 9).
2. **A Stop or a fatal error in a parallel group loses the results of the
   calls after it.** Each call of the group got `item.started`, and each
   call ran. The first record that throws ends the loop
   (`openai-chat.ts:796-798`, `chat-parallel-tools.ts:122-124`). The other
   calls get no `item.completed` and no tool message. A stop of the
   repeat guard has the same effect. Inferred from the code, no test.
   Section 5 of `changelog.md`: "The same work done or delivered two
   times, or lost".
3. **The driver reads the level and the floor before the batch runs.**
   Before, the driver read the level right before each call (3.7 item 6).
   Now the partition reads it for the whole batch
   (`chat-parallel-tools.ts:89-91`).
   A change to a lower level while an earlier call of the batch runs does
   not reach the parallel group after it. Inferred from the code, no test.
   Section 5 of `changelog.md`: "The approval model changed".
4. **The approval model changed for routines.** A person's "no" beside the
   reply now completes a routine run, partly done. A deny of the server
   in link-limited work counts as a "no" too (item 9 above). Section 5 of
   `changelog.md`: "The approval model changed".

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

Batch 26 read the range `551b3a887f..3597bf62b6`. `3597bf62b6` is the tag
v0.1.201 (2026-12-10). The tag v0.1.200 is `a475ee0999`. Each line number
in this section is at `3597bf62b6`. `openai-chat.ts`, the other
`chat-*.ts` files of the driver and `server/mcp-tool-menu.ts` have no
change in this range. One commit changes `chat-mcp-tools.ts`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The MCP client counts the bytes of a piece with no line end. It no longer measures the whole buffer again for each piece | `181d94661c` | v0.1.201 | `server/drivers/chat-mcp-tools.ts:191`, `:282-288`, `:315-316` | none (a new fact) |
| The two Claude sub-agent commits do not change the tool loop of the chat driver | `c699f80144`, `3ae5232968` | v0.1.200, v0.1.201 | `server/drivers/claude.ts:1158-1161` | none |
| The shared line reader of the stdio proxies, `readStdioLines`, decodes with `TextDecoder`, not with `node:string_decoder`. The comment says that `node:string_decoder` aborts the process (SIGABRT) on Node 24.22. The MCP gate and the proxies use this reader. It has no limit on the length of a line: it adds each piece to one string until a `\n` comes. The MCP client of the chat driver has a frame limit, but it does not use this reader | `b0b1bb2148` | v0.1.200 | `server/stdio-lines.ts:3-4`, `:8`, `:9`, `:14`, `:23-25`; callers `server/mcp-remote-proxy.ts:369`, `server/mcp-gate.ts:409`, `:416`, `server/connector-proxy.ts:443`, `server/drivers/dweb-proxy.ts:173`, `server/drivers/agents-proxy.ts:20`, `server/drivers/phone-proxy.ts:740` | none (a new fact) |

**The frame limit of an MCP server** (`chat-mcp-tools.ts:279-317`):

1. The client adds each piece of output to its buffer (`:281`).
2. A piece with no line end only adds its own bytes to `bufferBytes`.
   Over the frame limit, the client fails (`:282-288`).
3. A piece with a line end goes to the old loop. That loop parses each
   whole line and checks the size of each line (`:289-314`).
4. After the loop, `bufferBytes` gets the size of the rest of the buffer
   again (`:315-316`).

The comment says that the old way was "quadratic (seconds of this thread
for one big screenshot)" (`:282-283`). The commit message is about the
speed of the tests. It names no release line for this change. Section 5
of `changelog.md`: "One slow or stuck part blocks all the others". Our
reader of a line-based stream must count the bytes of a frame as they
arrive (see the plan, P1798).

**The Claude sub-agents.** A child's `tool_use` is not an item of the
parent turn. It goes to the child's row (`claude-subagents.ts:60-76`).
A `tool_progress` frame of a known child no longer becomes the parent's
`item.updated` (`claude-subagents.ts:132`, `:139`). The facts are in
[`chat-streaming.md`](chat-streaming.md), section "Changes up to
`3597bf62b6`".

**Old note 1 of batch 25, checked again.** Each failed tool row still
ends in `recordOutcome` (`openai-chat.ts:789-799`). It emits
`item.completed` at `:792`. It sets `refusedAfterReply` only for a
refusal of the gate (`:793`). The end of the turn reads it at
`:893-894`. These lines are the same as at `551b3a887f`.

**Lines of the section "Changes up to `551b3a887f`" that moved:**

| Cite at `551b3a887f` | At `3597bf62b6` |
|---|---|
| `chat-mcp-tools.ts:93`, `:94`, `:111`, `:114-118`, `:146-147` | No change |
| `chat-mcp-tools.ts:624` | `:634` |
| `chat-mcp-tools.ts:664` | `:674` |
| `chat-mcp-tools.ts:771`, `:772-783`, `:795-798` | `:781`, `:782-793`, `:805-808` |
| `chat-mcp-tools.ts:814` | `:824` |
| `chat-mcp-tools.ts:869-878`, `:883` | `:879-888`, `:893` |
| `packages/phone-protocol/src/runtime-events.ts:215-218` | `:236-238` |

In general, a line of `chat-mcp-tools.ts` after `:312` at `551b3a887f`
is now 10 lines lower. A line from `:191` to `:311` moves by 1 to 9
lines. A line before `:191` does not move.

**Not verified in the update to `3597bf62b6`:** the time that one large
frame took before `181d94661c`. Only the comment gives "seconds". No
test of the commit was read for it.

## 2. Files read completely

Five subagents read these files, each line. The key findings were then
checked against the code by a second read of `chat.ts:544-633` and
`:750-929`, `approval.ts` (all), and `mcp.ts:70-126` and `:820-893`.

**The turn loop:** `server/drivers/openai-chat.ts` (999, 957 at
`54a74441f`; 995 at `741b0e8684`, lines 160-182 and 296-360 read),
`openai-chat-protocol.ts` (188, 230 at `54a74441f`; 243 at
`741b0e8684`, lines 1-30 and 80-120 read), `openai-chat-refusals.ts` (119),
`chat-announcement.ts` (42, 47 at `eb9059671`), `chat-repeat-guard.ts` (71),
`chat-text-tool-calls.ts` (164), `tool-failure.ts` (28), `tool-progress.ts`
(150), `agents-tool-limit.ts` (4), `chat-size-limit.ts` (148, 161 at `54a74441f`),
`runtime-notice-error.ts` (15), all in `server/drivers/`. Also
`server/tool-summary.ts` (73), `server/turn-continuation.ts` (88) and
`packages/phone-protocol/src/runtime-events.ts` (213).

**The tools:** `server/drivers/chat-mcp-tools.ts` (950, 991 at
`54a74441f`, 1000 at `eb9059671`), `turn-mcp.ts` (129),
`chat-images.ts` (79), `chat-host-computer.ts` (128), `own-mcp-http.ts` (81),
`openai-compat.ts` (456, 486 at `54a74441f`, 494 at `eb9059671`), `openai-responses.ts` (282), `grok.ts` (64),
`minimax.ts` (168), `cerebras.ts` (106). Also `server/mcp-failure.ts` (78),
`shared/tool-budget.ts` (19), `server/tool-budgets.ts` (20),
`server/mcp-directory.ts` (565), `server/tool-count-limit.ts` (138),
`server/mcp-schema-validator.ts` (185), `server/mcp-tool-schema.ts` (191,
196 at `eb9059671`, lines 100-145 read),
`server/computer-tool-list.ts` (27), `server/tool-groups.ts` (14),
`server/mcp-result-budget.ts` (32) and
`packages/phone-protocol/src/ask-question.ts` (400).

**The approval path:** `server/drivers/chat-tool-approval.ts` (122),
`permission-command.ts` (83), `server/auto-approve.ts` (165),
`server/safety-floor-gate.ts` (177), `server/decision-log.ts` (275),
`packages/phone-protocol/src/approval-mode.ts` (112),
`server/request-card.ts` (34), `server/card-dismissal.ts` (18) and
`docs/approval-levels.md` (428).

**The tests:** `server/drivers/openai-chat-tools.test.ts` (1688; 1822 at
`741b0e8684`, the diff of `c35180ff2f` and lines 926-1034 read),
`server/openai-tools.e2e.test.ts` (291), `openai-chat-protocol.test.ts`
(252; 286 at `741b0e8684`, lines 205-265 read), `openai-chat-announcement.test.ts` (86, 103 at `eb9059671`), `chat-repeat-guard.test.ts`
(71), `chat-text-tool-calls.test.ts` (105), `tool-failure.test.ts` (29),
`tool-progress.test.ts` (128), `chat-mcp-tools.test.ts` (1671),
`turn-mcp.test.ts` (125), `chat-images.test.ts` (50),
`chat-host-computer.test.ts` (189), `openai-chat-local-model.test.ts` (279),
`chat-tool-approval.test.ts` (246), `permission-command.test.ts` (58),
`openai-chat-safety-floor.test.ts` (237),
`self-answer-safety-floor.test.ts` (292), `server/auto-approve.test.ts`
(221), `server/auto-approve-undelivered.test.ts` (24), and the test helpers
`server/testing/events.ts` (46), `fake-http-mcp-server.ts` (375),
`cua-driver-tools.ts` (75), `stream-script.ts` (72), `live-reply-cases.ts`
(59), `cleanup.ts` (62).

**The stored rows and the UI:** `server/person-stops.ts` (70),
`server/request-card.ts` (34), `server/turn-context.ts` (81),
`packages/phone-protocol/src/wire-tool.ts` (23), `failed-turn.ts` (58),
`shared/client-cancel.ts` (79), `src/state/turn-status.ts` (123), and in
`src/components/`: `ApprovalCard.tsx` (598), `PendingApproval.tsx` (373),
`AskCard.tsx` (363), `ToolActivity.tsx` (82), `ActivityRun.tsx` (57),
`StatusActivityRow.tsx` (39), `ChatRows.tsx` (51), `CancelledTurnRow.tsx`
(31), `OptionsCardRow.tsx` (51), `TurnNarrationRun.tsx` (42),
`ToolActivity.test.ts` (39). In `src/lib/`: `activity-runs.ts` (190),
`approval-summary.ts` (98), `tool-liveness.ts` (19), `friendly-activity.ts`
(54).

**Read for the update to `551b3a887f`, at `551b3a887f`:**

- Read completely: `server/drivers/chat-parallel-tools.ts` (126, new),
  `chat-parallel-tools.test.ts` (69, new), `chat-direct-mcp.ts` (198,
  new), `server/drivers/mcp-lazy-catalog.ts` (151, new),
  `chat-tool-approval.ts` (125), `tool-failure.ts` (30).
- Read as the diff of `9ad7c8677e` and `37e62952ef`, with the lines
  around each hunk: `openai-chat.ts` (995), `chat-mcp-tools.ts` (977),
  `server/harness-mcp-request.ts` (116), `server/mcp-tool-menu.ts` (81),
  `packages/phone-protocol/src/runtime-events.ts` (231),
  `tool-failure.test.ts` (34), `openai-chat-safety-floor.test.ts` (279),
  `openai-chat-tools.test.ts` (1841), `chat-mcp-tools.test.ts` (1902).
- Read in ranges: `chat-direct-mcp.test.ts` (199) 80-199,
  `server/drivers/agents-mcp.ts` (81) by search lines 4-13, 26, 55
  and 68, `server/drivers/agents-call.ts` by search lines 140 and 245,
  `server/drivers/agents-client.ts` by search lines 1-52, `openai-chat.ts` 176-184,
  468-474, 560-572, 704-900.

**Read in ranges only:** `server/index.ts` (lines 1040-1129, 2225-2256,
4690-5021, 6235-6738, 6945-6965, 7612-7625, 7780-8019, 8140-8219,
8738-8758), `server/store.ts` (1060-1294), `src/components/ChatView.tsx`
(150-299, 520-769, 860-912), `src/components/Composer.tsx` (150-179,
415-444, 715-764, 836-950), `src/state/store.tsx` (1210-1304, 2395-2534),
`src/lib/live-activity.ts` (100-209), `DESIGN.md` (45-66),
`src/components/ApprovalCard.test.ts` (523-557, 753-822, all test names),
`server/routes/bot-messages.ts` (585-838), `server/contracts.ts` (1-400),
`server/safety-floor.ts` (1-60, 676-724), `server/mcp-gate.ts` (1-70),
`server/routes/instances.ts` (462-531).

## 3. How it works

### 3.1 Where the tools come from

The server decides which tool servers a turn can use. The driver starts them
and decides what the model sees.

1. The server builds `SendTurnInput.integrations`: a set of MCP server
   descriptors (`server/contracts.ts:177-214`). It adds a descriptor only
   when the capability flag of the adapter is true, for example `customMcp`
   (`index.ts:7808-7811`) and `agentsMcp` (`index.ts:7621`).
2. The driver mounts the servers in this order: `computer`, `browser`,
   `agents` (the tools of the reference server itself), `composio`, the
   own-apps server, `data`, `email`, `device`, then each server that the
   person configured (`mcp.ts:550-559`).
3. A remote MCP server (HTTP or SSE) is not called by HTTP from the driver.
   It becomes a child process that runs a proxy script
   (`server/mcp-gate-config.ts:135-164`, used at `mcp.ts:585`). So the
   driver has one transport: stdio.
4. The driver adds its own tool `ask_user`, by which the model asks the
   person a question (`chat.ts:618-622`). This tool has no MCP server.
5. A chat driver has no file tools and no shell tool of its own. On the host
   desktop, the computer bridge supplies file tools (`mcp.ts:947-950`).

All of this is off when the instance has `tools: false`, or when the model
list says that the model has no tool use (`chat.ts:613`). Then no process
starts and the request has no `tools` field (`chat.ts:287`).

### 3.2 The start of the tool servers

1. `mountChatTools` runs one time for each turn (`chat.ts:614`). The session
   closes when the turn ends (`chat.ts:895`). No process stays warm between
   turns.
2. Each server is one child process. (changed in v0.1.199) The agents
   server and five harness proxies now run in the server process.
   `composio` and the own apps server start at the first call when their
   tool list is in the cache from an earlier mount. See "Changes up to `551b3a887f` (v0.1.199 and after)".
   The rest of this item is true for the other servers. All start at the same time, and the
   results are used in configuration order, so that tool names stay stable
   (`mcp.ts:767-768`). (changed in v0.1.195) The built-in servers start
   at once. Configured servers start 8 at a time, the servers that the turn
   waits for first (`chat-mcp-tools.ts:88`, `:742-744`, `:773-775` at
   `26a102f16`). See "Changes up to `26a102f16` (v0.1.195)".
3. The driver sends `initialize` (protocol `2024-11-05`), then
   `notifications/initialized`, then `tools/list` with pages
   (`mcp.ts:299-327`).
4. One time limit covers the start and the list: 8 s by default, 20 s for
   the agents server and for built-in servers on Windows, 30 s on a Cloud
   home and for a remote server (`mcp.ts:77-100`, `server/mcp-http.ts:41`).
5. The first request does not wait for a slow optional server. That server
   joins between rounds (`mcp.ts:796-802`, `chat.ts:632`). Update
   (v0.1.190): this is true now only for a hosted model and a server that
   the bot did not list last turn. A local model waits for every server
   before its first request. A hosted model waits for the servers that the
   bot listed last turn (`chat.ts:557`, `mcp.ts:805-810`).
6. A server that fails to start:
   - An optional server is skipped. The person sees the notice `MCP server
     "<name>" was skipped for this turn: <reason>` (`mcp.ts:381-383`).
   - A server that the turn must have (the agents server, a Local VM) fails
     the turn: `MCP server "<name>" didn't start: ...` (`mcp.ts:741`).
   - Update (v0.1.186): before the turn, the server leaves out a
     configured command server whose start check failed
     (`server/host/mcp-servers-host.ts:173`). A check that only ran out of
     time keeps the server in, until three time-outs in a row
     (`server/mcp-health.ts:20`, `:83-84`). A time-out is checked again
     after 60 s, other failures after 30 minutes (`server/mcp-health.ts:16`,
     `:18`, `:85-86`). The first request of the driver still does not wait
     for a slow server: `e375e704e` added that wait, and `c887e11ab`
     removed it in the same release.
7. Limits: 32 servers, 2,000 tools for one server, 100 pages, a 64 KB schema
   for one tool, a 1 MB catalog, a 2 MiB line (32 MiB for a server that
   sends screenshots), 10,000 response lines for one server in a turn
   (`mcp.ts:115-126`, `:591`). (changed in v0.1.195) The limit of 32
   servers in all is gone. A turn now has at most 100 configured servers,
   and the built-in servers do not count (`chat-mcp-tools.ts:556`,
   `server/mcp-registry.ts:117` at `26a102f16`).

### 3.3 The tool list that the model sees

- **Name:** `<server>_<tool>` in lower case, each other character becomes
  `_`, cut at 64 characters. A collision gets `_2`, `_3`
  (`mcp.ts:74-76`, `:517-521`).
- **Entry:** `{ "type": "function", "function": { "name", "description",
  "parameters" } }` (`mcp.ts:37-40`). `parameters` is the input schema of the
  MCP tool, almost unchanged. A tool with no description gets `"Configured
  MCP tool"`.
- **Check of the schema:** the root must be an object. The driver compiles
  the schema with a JSON Schema validator and never fetches an outside
  `$ref` (`server/mcp-schema-validator.ts:79-103`).
- **The limit of 128 tools** for one request (`shared/tool-budget.ts:2`):
  1. One slot is kept for `ask_user`.
  2. Built-in servers come first. The agents server keeps all its tools. A
     built-in server over its share lists only its first tools.
  3. Configured servers come next, the smallest first. If all do not fit, 3
     slots go to the **directory tools** `mcp_search_tools`,
     `mcp_describe_tool` and `mcp_call_tool`, and the servers that do not
     fit are reached through them (`mcp.ts:668-726`,
     `server/mcp-directory.ts`).
  (changed in v0.1.195) `planToolMenu` now makes this layout
  (`server/mcp-tool-menu.ts:45-71` at `26a102f16`). A built-in server over
  its share is listed in part, and the rest of its tools go behind the
  search. Before, those tools were not offered. A configured server is now
  also searched when the listed tools would pass 10 % of the context
  window, also for a provider with no count limit. The servers that the
  bot used come first. See "Changes up to `26a102f16` (v0.1.195)".
  4. When a provider refuses a request and names a lower limit, the driver
     reads the number from the refusal, lists the tools again and sends the
     request one more time (`server/tool-count-limit.ts:58-90`,
     `chat.ts:685-691`).
- Update (v0.1.186): the stand-in tool of the host computer takes one
  place of the budget. Before, the driver took its place out two times, so
  a server that fitted exactly went behind the directory tools. Now
  `directServers` runs before the stand-in goes into the list
  (`mcp.ts:678`, `:692-693`, test `chat-host-computer.test.ts:149-157`).
  (changed in v0.1.195) `directServers` is gone. The count room is now
  `limit - RUNTIME_TOOLS - (standIn ? 1 : 0)`, taken out one time before
  `planToolMenu` (`chat-mcp-tools.ts:644` at `26a102f16`).
- (changed in v0.1.194) The lines of the tool limit ("listed N of M tools
  up front", "reached through the tool search") go out only when the model
  calls a tool that is not in the list, one time in a turn
  (`openai-chat.ts:566`, `:844-847` at `26a102f16`).
- **The tool budget:** the last layout of each bot is kept in memory and
  served by `GET /api/bots/:id/tool-budget`
  (`server/tool-budgets.ts:3-12`, `server/routes/mcp-servers.ts:85-89`).

### 3.4 The request

The body is the body of a plain turn plus one field: `tools`, when the list
is not empty (`chat.ts:284-288`). The driver never sends `tool_choice` or
`parallel_tool_calls`. The same list goes with each round
(`chat.ts:659-664`).

### 3.5 How a tool call is read from the stream

A provider sends a tool call in pieces: `delta.tool_calls[]`, each piece with
an `index`, and the `id`, the name and the arguments text in fragments.
`ChatToolCalls.add` joins them (`proto.ts:108-150`).

1. The slot of a piece is its `index`. If there is no index, it is the slot
   of the call with the same `id`, else a new slot (`proto.ts:154-158`).
2. A field that is absent, `null` or `""` in a later piece means "no change"
   (`proto.ts:113`).
3. Name and arguments fragments are appended as text.
4. When the reply ends, `finish` checks the calls (`proto.ts:160-187`). Each
   of these fails the turn with one request and no tool run:
   - an index of 32 or more: `provider returned an invalid tool-call index`;
   - an id that changes: `provider changed or omitted a tool-call ID`;
   - a missing id, two calls with one id, or a name that does not match
     `/^[A-Za-z0-9_-]{1,64}$/`: `provider returned an incomplete or
     duplicate tool call`;
   - `finish_reason` `tool_calls` with no call: `provider ended for tool
     calls without a complete call`;
   - calls with a finish reason such as `length`: `provider tool calls were
     truncated or malformed`;
   - more than 256,000 characters of arguments in one reply (the sum of all
     calls): `provider tool calls exceeded the size limit`.
5. The arguments text is parsed as JSON only when the call runs
   (`proto.ts:29-36`). Bad JSON does not fail the turn. It becomes the
   result of that call: `tool arguments are not complete JSON; you sent N
   characters: ...`. Empty arguments are `{}`.
6. An id that an earlier reply of the same turn used stops the turn before a
   call runs: `provider reused a tool-call ID; refusing to repeat an
   operation` (`chat.ts:792-795`).

**Text that looks like a tool call.** Some local models write a call as text,
for example `<tool_call>{...}</tool_call>`. The driver reads this only for a
local model (`chat.ts:641`, `chat-text-tool-calls.ts`). It becomes a normal
call with the same checks and the same approval. For a hosted model, such
text stays text and nothing runs.

(changed in v0.1.194) A local model reply with tools that ends with
`length` runs no call, neither from the stream nor from the text
(`openai-chat.ts:313`, `:403` at `26a102f16`). The text that the hold-back
already showed stays. The held tail is not shown
(`openai-chat.ts:606-607`, `:616`).

### 3.6 The loop of one turn

1. `sendTurn` refuses if there is no key or a turn already runs on the
   thread. Then it emits `turn.started` and returns `{ turnId }`. The loop
   runs in the background (`chat.ts:517-583`).
2. The driver builds `messages`, emits `session.started`, mounts the tools
   and emits a `runtime.notice` for each skipped server (`chat.ts:602-622`).
3. **Start of a round.** The driver checks for a stop. It moves each steer
   text (a message that the person sent during the turn) into one `user`
   message. It lets late servers join (`chat.ts:623-633`).
4. It sends the request and streams the reply as `content.delta`.
5. If the reply has usage numbers, it emits `thread.token-usage.updated`.
6. If the reply has text, it emits `item.completed` with `itemType:
   "assistant_text"`. This occurs also in a round that has tool calls
   (`chat.ts:746-747`). Update (v0.1.186): the pieces of a reply that the
   service cut at the output limit wait, and go out as one item when the
   chain ends (`chat.ts:735-738`).
7. **If the reply has no tool call,** the final checks run, in this order
   (`chat.ts:754-788`):
   1. An empty reply fails the turn.
   2. A finish reason that is not `stop` fails the turn. Update
      (v0.1.186): a reply with `length` and answer text is first continued
      with a new request, at most 8 times in a turn (`chat.ts:747-750`,
      `chat-streaming.md` section 3.7). The checks are now at
      `chat.ts:745-784`.
   3. A tool failure is pending: see 3.9.
   4. The reply only announces an action: see 3.10.
   5. A steer text arrived: go to step 3.
   6. If not, the turn is a success.
8. **If the reply has tool calls:**
   1. The ids of the full batch are checked against the turn
      (`chat.ts:792-795`).
   2. The limit of 200 calls for a turn is checked (`chat.ts:796`).
   3. The assistant message is appended: `{ role: "assistant", content,
      tool_calls }` (`chat.ts:797`).
   4. Each call runs, **one after the other, in order** (`chat.ts:803`).
      There is no parallel run. (changed in v0.1.199) Two or more
      read-only calls in a row that need no card now run at the same
      time. See "Changes up to `551b3a887f` (v0.1.199 and after)".
   5. After the batch, all screenshots go in one `user` message
      (`chat.ts:885`).
   6. Go to step 3.

The loop has no limit on the number of rounds (`chat.ts:623`). See 3.11.
At `26a102f16` the round loop is at `openai-chat.ts:572`.

(changed in v0.1.194) **A local model reply cut by a full context.** The
first cut between two tool rounds shrinks the prompt to 50 % of its room,
adds a note for the model and emits `turn.retrying` with `reason:
"context_full"`. The round then runs again. A second cut before the next
tool round fails the turn. Its message says that the reply reached the
output limit, or that the context window was full (`openai-chat.ts:534`, `:708-716`, `:771`,
`server/drivers/chat-context-room.ts:48-55` at `26a102f16`).

### 3.7 One tool call

For each call of the batch (`chat.ts:803-884`):

1. Check for a stop.
2. Parse the arguments. Make a preview of them: pretty JSON, secrets
   replaced by `[redacted]`, cut at 6,000 characters
   (`server/tool-summary.ts:5-40`). Update (v0.1.186): the value of a key
   that starts with `error` is redacted and then cut at 500 characters.
   When the preview runs out of room, the first `error` value below is
   still shown (`server/tool-summary.ts:9-57`, `:74-80`). The model gets
   the tool message, not this preview (`chat.ts:874`). The chat driver
   makes the output preview from `{ ok, result: <text> }` (`chat.ts:871`),
   so this rule acts on its input preview and on a result whose object has
   an `error` key. The commit message of `19de57f43` says that before, "the
   bot saw a failure with no cause". That is about another path: the chat
   driver gives the model the full text, cut at 2,000 characters for an
   error.
3. The repeat guard can refuse the call (local models only, see 3.11).
4. `tools.validate`: the tool must be in the list of this turn, the tool
   selection of the bot must permit it, and the arguments must match the
   full schema of the tool (`mcp.ts:822-839`). Update (v0.1.186): the
   refusal text names the tool and at most 8 problems: `Tool arguments do
   not match the advertised input schema: <tool>: <problems>.`
   (`mcp.ts:494-495`, `server/mcp-schema-validator.ts:140-149`). A problem
   has the path of the argument (key names that the model sent) and the
   message of the validator. It has no value of an argument.
5. `tools.view` says how to show the call and if it asks
   (`mcp.ts:840-855`):
   - A tool of the agents server never asks.
   - The directory tools for search and describe never ask.
   - Each other MCP tool asks. `mcp_call_tool` shows the real tool, not
     itself.
   - This is decided by where the tool comes from. A `readOnlyHint` from
     an MCP server is not used. (changed in v0.1.199) This is still true
     for the card. But `readOnlyHint` now decides if a call runs in
     parallel. See "Changes up to `551b3a887f` (v0.1.199 and after)".
6. The driver reads the approval level **now**, not the level at the start
   of the turn (`chat.ts:839`). So a change of level in the middle of a turn
   applies to the next call. (changed in v0.1.199) A call of a parallel
   group gets the level that the driver read before the batch ran.
   See "Changes up to `551b3a887f` (v0.1.199 and after)".
7. The safety floor check, then the approval (`chat.ts:840-842`):
   - Level `full`: the call runs with no card.
   - Each other level (`ask`, `edits`, `auto`, `custom`): the driver asks.
     A chat driver has no automatic reviewer, so these four levels are the
     same for it.
   - A session grant covers the call: no card.
8. Check for a stop. Emit `item.started` (`chat.ts:844-846`). This event
   comes **after** the answer to the card.
9. If allowed, `tools.execute` runs the tool (see 3.8). If not, the result
   is the denial text (see 3.9).
10. An error in steps 2 to 9 becomes the result `{ ok: false, text }`, with
    the error message cut at 2,000 characters (`chat.ts:867-872`).
11. Emit `item.completed` with `ok` and a preview of the result.
12. Append the tool message for the model (`chat.ts:879`):
    `{ "role": "tool", "tool_call_id": "<id>", "content":
    "{\"ok\":true,\"result\":\"<text>\"}" }`. The content is always this
    JSON envelope, as a string.

`ask_user` takes a shorter path (`chat.ts:811-831`). It skips the level and
the safety floor, because "Full would auto-run an unanswered ask, Ask would
show Allow/Deny". The driver opens a question request and waits with no time
limit. The answer text goes to the model unchanged. Update (v0.1.190): the
driver masks the question, the header, each option label and each option
description with `safeText` before it opens the question request, so the
card shows no configured secret. The answer still goes to the model
unchanged (`chat.ts:755-775`, mask at `:767-768`,
`server/drivers/openai-chat-protocol.ts:218-230`).

### 3.8 The run of a tool and its result

1. `tools/call` goes to the MCP server with the abort signal of the turn and
   a time limit of 10 minutes (`mcp.ts:114`, `:860`). The server can set
   another limit with `mcpCallTimeoutMs`.
2. The content parts of the result (`mcp.ts:864-875`):
   - `text` parts are joined.
   - An `image` part is kept only for a driver that has computer use. It
     must be PNG, JPEG, WebP or GIF, at most 20 MiB, and its bytes must
     match its type (`chat-images.ts:7-48`).
   - Each other part (a resource, audio) is left out, a line says so, and
     the result is `ok: false`, also when the tool did its work.
   - `structuredContent` is added as JSON text.
3. A result over 50 KB is cut. If the turn has a work folder, the full text
   is saved to a file and the model gets the file name (`mcp.ts:400-442`).
4. Images do not go in the tool message. After the batch, one `user` message
   has `"Screenshot result from tool call <id>:"` and the image for each
   call (`chat-images.ts:77-79`). All images of a turn share a budget of
   32 MiB. Over it, the turn stops.
5. Failures (`mcp.ts:879-891`):
   - `isError: true` from the tool: `ok: false`, the turn continues.
   - A JSON-RPC error: `ok: false`, the server stays. The model gets a fixed
     text, never the error message of the server.
   - A time limit, a dead process or a bad line: that server is stopped for
     the remainder of the turn, "so a call whose outcome is uncertain can't
     run twice on it". The other servers continue.
   - A stop, or a failure of a server that the turn must have: the full
     tool session closes and the turn ends.

### 3.9 Approval, deny and a failed tool

**The request.**

1. `approval.ask` puts a card in its `pending` map **before** it emits
   `request.opened`, because a listener can answer at once
   (`approval.ts:1`, `:70-72`).
2. The request id is a random UUID. The model cannot supply it.
3. The driver waits. A permission request has a time limit of 15 minutes
   (`approval.ts:68`). A question has none.
4. The server makes the card from the event: title `"Approval needed"`,
   subtitle = the arguments preview, options `["Allow", "Deny"]`
   (`index.ts:6540-6556`, `server/request-card.ts:10-34`).
5. The server can answer in place of the person (`server/auto-approve.ts`):
   for example when a saved "always allow" rule matches the tool. It never
   answers a question.

**The answer.** The window sends the answer to `POST
/api/threads/:id/respond` (`src/state/store.tsx:2428-2440`). A second route,
`POST /api/bots/:id/respond`, takes the same body: `requestId`, `behavior`
(`allow`, `deny` or `answer`), `message` and `always`
(`server/routes/bot-messages.ts:596-798`). The server calls
`respondToRequest`, which returns one of four outcomes
(`server/contracts.ts:122`, `approval.ts:97-116`):

| Input | Outcome | Effect |
|---|---|---|
| `deny` | `rejected` | The call does not run |
| `allow` on a permission | `allowed-once` | The call runs |
| `allow` with `always: true` | `allowed-once` | The call runs, and the grant is kept |
| `answer` with text on a question | `answered` | The text goes to the model |
| An unknown or old request, an ended turn, a wrong kind of answer | `unavailable` | Nothing |

Who can answer: a local service can only deny, and in a shared workspace
only the person who started the conversation or an admin can answer
(`index.ts:1047-1061`). For an unknown request the route still answers HTTP
200 with `outcome: "unavailable"`, and the chat gets the row `Couldn't
deliver that answer — the request is no longer open, so the action was not
run` (`index.ts:4800-4815`).

**The session grant.** The key is `[server, a hash of how the server is
started, tool]` (`mcp.ts:843`). It is kept in the memory of the driver, for
each pair of thread and bot, for at most 256 pairs (`chat.ts:226`,
`:548-552`). A restart of the server forgets it. A changed command or
environment of the MCP server makes a new key. A guest turn gets no grant.
Update (v0.1.186): a turn of link-limited work (work that came over a bot
link while the commands grant is off) also gets no grant
(`chat.ts:551`, `server/drivers/shell-off.ts:1-5`). For such work the
server also denies at once each permission request that its capped
automatic check does not allow, with no card, and no saved grant applies
(`index.ts:6444-6446`, `:6452`, `:6537`). The driver then gets a deny, as
for the person's "no".

**Deny.** A deny by the person, a time limit, and a closed gate all give the
model the same tool result (`approval.ts:21`):

> Permission denied or expired; the tool was not executed. Tell the person
> in one line what you did not do, offer the simplest other way (for a file:
> drag it into the chat or paste its text), and say what you will deliver
> once you have it.

1. The driver emits `request.resolved` with `behavior: "deny"`.
2. It emits `item.started` and `item.completed` with `ok: false`.
3. It adds the tool title to the `denials` list of the turn.
4. The loop continues: the next call of the batch runs, and the model gets
   one more round to explain.
5. The reply of the model is emitted as text.
6. Then the turn fails: `stopReason: "tool_error"`, `runtime.error` with
   `partial: true`, and the text `Stopped because the tool call “<name>”
   wasn't allowed. The bot's reply isn't proof the work was done; that step
   didn't run.` (`chat.ts:759-767`, `tool-failure.ts:17-28`). Update
   (v0.1.186): `runtime.error` also gets `blockedAfterReply: true` when
   each failed call was a block of the safety floor after the bot gave its
   answer text (`chat.ts:761`, `:904`). (changed in v0.1.199) The field is
   now `refusedAfterReply`. A person's "no" on a card counts too, and only
   a reply in the message of the refused call counts. When the bot replied
   first, the text says "The reply was already delivered". See "Changes up to `551b3a887f` (v0.1.199 and after)".

After a denial, the model gets no second attempt: "A person's 'no' is never
answered with another attempt" (`chat.ts:760`).

**A failed tool** (not a denial) sets the same pending flag, with two
differences (`chat.ts:798-801`, `:761`):

- If the model calls tools again after the failure, the flag is cleared. The
  failed step still shows as failed, but the turn can succeed.
- If the model answers directly after the failure, a local model gets up to
  2 **corrective rounds**: a `user` message that tells it to run the failed
  operation again. A hosted model gets none by default. Then the turn fails
  with `stopReason: "tool_error"` and `Stopped because the tool call “x”
  failed. ...`.

**The safety floor.** It applies only when no person looks at the call: at
level `full`, or when a session grant covers the call
(`approval.ts:44-47`). It reads the `command` or `cmd` argument and blocks a
command of its never-list (for example a delete of the root folder), and
also a command that it cannot read. The model gets `Blocked by the safety
floor: ...`, the call counts as a denial, and the person sees a notice. The
floor is off by default and does nothing on a Windows server
(`server/safety-floor-gate.ts:14-39`). A card that a person allows is never
checked.

**The decision log** (`<data>/decisions/YYYY-MM.ndjson`) gets a row when a
card shows, when a person allows or denies, when the server allows
automatically, and when the floor blocks. It gets no row for a call that
runs at level `full`, for a call that a session grant covers, or for a time
limit or a stop.

### 3.10 A model that says it will act and does not

Some models answer "Let me check the file" and call no tool. For drivers
with the flag `nudgeAnnouncedAction`, the driver detects such a reply
(`chat-announcement.ts`): a short reply that ends with `:` or `...`, or that
starts with words such as "let me" or "I'll" plus an action verb, with no
question mark.

1. The driver appends the reply, then a `user` message: `You said what you
   would do next but called no tool. Use your tools for only the remaining
   work, ... Never repeat an operation that succeeded, was denied, or may
   already have taken effect; ...` (`chat.ts:191`).
2. At most 3 nudges for a turn. After that the turn fails with `Stopped
   after 3 announcement nudges without a verified final answer. ...`.
3. Each nudge must be followed by a new tool call. A second announcement
   with no tool call between fails the turn.
4. Both failures have `stopReason: "incomplete_action"`.

A denial or a pending tool failure has priority: no nudge then.

### 3.11 The limits

| Limit | Value | Where | When it is reached |
|---|---|---|---|
| Rounds for a turn | none | `chat.ts:623` | See the note below |
| Tool calls for a turn | 200; (changed in v0.1.192) the default of the config field `maxTurnToolCalls`, 10 to 1000 | `chat.ts:143`; at `b73c43d5e` `server/config-switches.ts:12-14` | The batch that would pass 200 runs no call. `runtime.error`, then `turn.completed` with `ok: false`, `stopReason: "error"` |
| Tool calls for one reply | 32 | `proto.ts:14` | The turn fails, no call runs |
| Arguments of one reply | 256,000 characters | `proto.ts:15` | The turn fails, no call runs |
| Tool name | 64 characters | `proto.ts:181` | The turn fails |
| Tools for one request | 128 | `shared/tool-budget.ts:2` | The directory tools are used |
| (changed in v0.1.195) Listed tools beyond the core servers | 10 % of the context window, 4 characters a token, at most 100,000 characters | `server/mcp-tool-menu.ts:9-11`, `:36-39` (at `26a102f16`) | The rest goes behind the tool search |
| (changed in v0.1.195) Configured MCP servers in a turn | 100, built-in servers not counted (was 32 servers in all) | `server/mcp-registry.ts:117`, `chat-mcp-tools.ts:556` (at `26a102f16`) | The turn fails |
| (changed in v0.1.195) Configured servers that start at one time | 8 | `chat-mcp-tools.ts:88` (at `26a102f16`) | The next start waits |
| (changed in v0.1.194) Recoveries from a reply cut by a full context, local model | 1 between two tool rounds | `openai-chat.ts:534`, `:709`, `:771` (at `26a102f16`) | The turn fails |
| (changed in v0.1.194) Retries of a full shared cache of a local server | 2 in a round | `openai-chat.ts:587`, `:656` (at `26a102f16`) | The error goes on |
| (changed in v0.1.194) Trim rounds that make room for the reply, local model | 6 | `server/drivers/chat-context-room.ts:13` (at `26a102f16`) | The prompt goes as it is |
| One tool call | 10 minutes | `mcp.ts:114` | `ok: false`, that server stops for the turn |
| Wait for a permission | 15 minutes | `approval.ts:68` | The same as a deny |
| Wait for a question | none | `approval.ts:75-96` | |
| Tool result text | 50 KB | `mcp.ts:116` | Cut, or saved to a file |
| Error text of one call | 2,000 characters | `chat.ts:871` | Cut |
| Preview in an event | 6,000 characters | `server/tool-summary.ts:39` | Cut |
| One image, all images of a turn | 20 MiB, 32 MiB | `chat-images.ts:7-9` | The turn stops |
| Announcement nudges | 3 | `chat.ts:144` | The turn fails |
| Corrective rounds, local model | 2 | `chat.ts:194` | The turn fails |
| Resend after a refused tool call | 3 attempts | `chat.ts:710-717` | The turn fails |
| Update (v0.1.186): continuations of a reply cut at the output limit | 8 for each turn, for all replies together | `proto.ts:23-24` (at `e1cc6a290`) | The joined item, then `runtime.error`, `ok: false` |
| Update (v0.1.186): an `error` value in a preview | 500 characters | `server/tool-summary.ts:9-57` (at `e1cc6a290`) | Cut |
| Update (v0.1.186): start checks of an MCP server that run out of time | 3 in a row | `server/mcp-health.ts:20` (at `e1cc6a290`) | The server counts as not starting and leaves the turns |

**The limit of 64 model steps does not exist now.** The verification record
`docs/verification/openai-tools.md` says "One turn stops after 64 model
steps". Commit `e5da2fd3e` (2026-10-05) added `MAX_CHAT_ROUNDS = 64`. Commit
`d6788b49c` (2026-11-16, "Remove the 64-step cap from chat-engine turns")
removed it, and the record was not updated. A test shows a turn with 100
requests and 99 tool calls that ends with `ok: true`
(`openai-chat-tools.test.ts:1427-1436`). The limit of 200 tool calls is now
the only limit on the length of a turn. (changed in v0.1.192) 200 is the
default of the config field `maxTurnToolCalls`, and the stop text names the
limit that was used. See "Changes up to `b73c43d5e` (v0.1.192)".

**At 200 calls** the text is `Stopped after 200 tool calls without a final
answer. The steps so far already ran, so ask only for what's left.` The
driver also writes a **handoff file** with the task and the steer texts, and
emits `cap.exhausted` with the path, so that the server can offer "Continue"
(`chat.ts:910-920`, `server/turn-continuation.ts:83-88`).

**The repeat guard** (local models only, `chat-repeat-guard.ts`). The key of
a call is the tool name plus the arguments with sorted keys.

1. The 3rd time that the same call fails in the same way, a note is added to
   the result: this call will not run again.
2. The next same call does not run.
3. The second such refusal in a turn stops the turn.
4. The same successful answer gets a note from the 3rd time, and the turn
   stops at the 10th.
5. The stop has `stopReason: "incomplete_action"`.

### 3.12 Refusals from the provider

- **The provider refuses a tool call** (for example the code
  `tool_use_failed`: the model named a tool that it was not given). Nothing
  ran, so the driver sends the same request again, at most 3 attempts in
  all, with a `turn.retrying` event each time. If answer text already
  streamed, the turn fails instead (`chat.ts:710-717`).
- **The provider refuses the `tools` field** (HTTP 400 or 422 with a clear
  "tools not supported" message). Only when the list has `ask_user` alone,
  in the first round, with nothing streamed, the driver sends the request
  one time with no tools (`chat.ts:719-723`). A tool that the person mounted
  is never removed silently.
- **A general error after a tool ran** (for example HTTP 503) is never
  retried: "Never replay a handled call" (`chat.ts:724-726`). Update
  (v0.1.186): still true for HTTP 503
  (`openai-chat-tools.test.ts:1318-1331`), but the quoted comment is
  gone. A request that the service cut before any delta is now sent again
  also after a tool ran in an earlier round (`chat.ts:713-715`). The
  earlier tool results are in the request, so no tool runs again (test
  `openai-chat-stream-retry.test.ts:80-135`). Details in
  `chat-streaming.md` section 3.8.
- **A request that is too large:** the driver shortens old tool outputs and
  sends again (`chat-size-limit.ts`). Update (v0.1.190): when it drops an
  earlier assistant tool call, it drops the tool results of that call
  with it. It never drops a tool result alone
  (`server/drivers/chat-size-limit.ts:128-132`, `:139-140`). At
  `26a102f16` these lines are `:130-134`, `:143-144`. (changed in
  v0.1.194) The trim that makes room for the reply of a local model
  shortens the tool output that the model has not read yet last
  (`newestLast`, `chat-size-limit.ts:106-115`, `:136-148` at
  `26a102f16`). The resend after a refusal for size keeps the old order
  (`openai-chat.ts:646`).
- (changed in v0.1.194) **A local server out of room.** When a llama.cpp
  server says that its shared cache is full, and the prompt fits the
  window, the driver waits and sends again, at most 2 times in a round
  (`openai-chat.ts:656-661`, `chat-context-room.ts:57-62`, `:108-111` at
  `26a102f16`).

### 3.13 Interrupt

`interruptTurn` aborts the signal of the turn and waits for the turn to end
(`chat.ts:961-966`). What follows depends on the state:

| State | What occurs |
|---|---|
| The reply streams | The HTTP request is aborted. The text that streamed gets no `item.completed`. Update (v0.1.186): in a chain of continued pieces, the pieces that finished get one `item.completed` from the `finally` block (`chat.ts:889`, from the code, no test) |
| A card waits | The card closes: `request.resolved` with `behavior: "deny"`, `source: "system"`. The call did not run, but it gets the result `Tool interrupted; an operation already dispatched may have taken effect. Verify its state before retrying.` and `item.completed` with `ok: false` |
| A tool runs | The driver sends `notifications/cancelled` and closes all MCP processes. The call gets the same "Tool interrupted" result. The driver does not know if the operation took effect |
| The other calls of the batch | No event and no tool message. (changed in v0.1.199) The calls of a parallel group all got `item.started` and all ran. The calls after the first one that throws get no `item.completed`. See "Changes up to `551b3a887f` (v0.1.199 and after)", open risk 2 |
| A tool runs in the server process (since v0.1.199) | The client aborts its own wait. An agents call does not get the signal, so its work continues. See "Changes up to `551b3a887f` (v0.1.199 and after)", open risk 1 |

In each state, the end is the same: no `runtime.error`, then one
`turn.completed` with `ok: false`, `stopReason: "interrupted"`. A late answer
to the old card gets `unavailable`. On the server, the `request.resolved`
event sets the permission card to `answered: "deny", dismissed: true`, and
`closeOpenApprovals` closes each card that is still open as `answered:
"unavailable"` (`index.ts:6604-6611`, `:4872-4886`). A question card stays,
and can take a late answer. The window shows the card as `Denied` (section
5.2).

If the tool processes cannot be stopped, the driver emits `runtime.error`
with `Tool processes could not be stopped; their execution state is
uncertain.` (`chat.ts:894-908`).

### 3.14 A message from the person during a tool turn

`steer` puts the text in a list and returns `"steered"` (`chat.ts:969-974`).
The text goes to the model at the start of the next round, never in the
middle of a batch (`chat.ts:625-630`). If it arrives while the model writes
its last reply, the loop does one more round (`chat.ts:783-786`).

Update (v0.1.186): a line that the person types in the bot's own chat can
answer a question card instead (`server/host/ask-cards.ts:342-382`). All
of these must be true:

1. The thread is not a room, and the line is not a stop command.
2. Exactly one question card waits, and the driver still waits on it
   (`ask-cards.ts:359-360`).
3. The card takes words: one question, not multiple choice, a free answer
   permitted, no fixed options (`ask-cards.ts:66-70`).
4. The line has no attachment. It replies to the card, or the card showed
   1,500 ms or more before the line (`CARD_SETTLE_MS`,
   `ask-cards.ts:31`, `:362-363`).

Then the server answers the request with `behavior: "answer"` and the
text, and stores the line as a reply to the card (`ask-cards.ts:373-380`).
If that answer fails, the line goes on as a steer text. A card that takes
only a tap is never answered by a line. For the chat driver this is an
`ask_user` card.

### 3.15 A restart of the server

The waiting requests, the session grants and the map from request to card
are in memory only (`approval.ts:36`, `chat.ts:226`, `index.ts:4728`). The
card is in the stored transcript. After a restart the card still shows. An
answer then gets `unavailable`, and the card becomes `answered:
"unavailable"`. No code was found that closes open permission cards at
start-up.

## 4. The data

### 4.1 The events of a tool call

Each event has the base fields `eventId`, `provider`, `threadId`, `turnId`
and `createdAt`. The order for one round with one tool call, at level `ask`
(`chat.ts`, lines in brackets):

1. `content.delta`, 0 or more (`:656`)
2. `thread.token-usage.updated`, if the reply has usage (`:735-744`)
3. `item.completed` with `assistant_text`, if the reply has text (`:747`).
   Update (v0.1.186): now `chat.ts:738`, through `ContinuedReply`. A cut
   reply that continues sends it only when its chain ends
4. `request.opened` (`:556-559`)
5. `request.resolved` (`:560-563`)
6. `item.started` with `itemType: "tool"` (`:844-846`)
7. `item.completed` with `itemType: "tool"` (`:877`)

(changed in v0.1.199) For a parallel group the order is: `item.started`
for each call, then `item.completed` for each call, in the order of the
batch. No request event comes, because these calls need no card.
See "Changes up to `551b3a887f` (v0.1.199 and after)".

At the end of the turn: `runtime.error` on a failure (`:908`),
`cap.exhausted` at the limit of 200 (`:919`), then `turn.completed`
(`:923-926`).

For `ask_user` the order is `item.started`, `request.opened`,
`request.resolved`, `item.completed`.

Examples, built from the code (the ids are invented, and the base fields are
left out):

```json
{ "type": "request.opened", "requestType": "permission", "requestId": "<uuid>",
  "tool": "mcp__files__read_file", "summary": "{\n  \"path\": \"notes.txt\"\n}",
  "allowSession": true }

{ "type": "request.resolved", "requestId": "<uuid>", "behavior": "allow", "source": "user" }

{ "type": "item.started", "itemType": "tool", "itemId": "call_abc",
  "title": "files_read_file", "input": "{\n  \"path\": \"notes.txt\"\n}" }

{ "type": "item.completed", "itemType": "tool", "itemId": "call_abc", "ok": true,
  "output": "{\n  \"ok\": true,\n  \"result\": \"hello\"\n}" }

{ "type": "request.opened", "requestType": "question", "requestId": "<uuid>",
  "tool": "ask_user", "summary": "Which branch?",
  "questions": [{ "question": "Which branch?", "options": [{ "label": "main" }, { "label": "dev" }] }],
  "choices": ["main", "dev"] }

{ "type": "turn.retrying", "attempt": 1, "delayMs": 0, "reason": "tool_use_failed" }

// (changed in v0.1.194) a local model reply cut by a full context
{ "type": "turn.retrying", "attempt": 1, "delayMs": 0, "reason": "context_full" }

{ "type": "turn.completed", "ok": false, "stopReason": "tool_error", "cost": null,
  "usage": { "input": 2400, "output": 90 }, "denials": ["files_read_file"] }
```

Field notes:

- `itemId` of a tool item is the id of the tool call from the provider.
- `tool` in `request.opened` is `mcp__<server>__<tool>`. `title` in
  `item.started` is the name that the model sees, `<server>_<tool>`. The two
  can differ.
- `summary`, `input` and `output` are text previews for the person, not
  data: redacted, and cut at 6,000 characters. Update (v0.1.190): in the
  `ask_user` example, `summary`, `questions` and `choices` are the masked
  text (`chat.ts:767-768`).
- `behavior` is `allow`, `deny` or `answer`. `source` is `user`, `timeout`
  or `system`.
- `stopReason` values of this driver: `null` (success), `"error"`,
  `"interrupted"`, `"tool_error"`, `"incomplete_action"`.
- `itemType` in the contract: `tool`, `reasoning`, `assistant_text`,
  `assistant_image` (`events.ts:103-127`). This driver emits `tool` and
  `assistant_text` only.
- The chat driver emits no progress event for a tool (`turn.progress`,
  `item.output`, `item.updated`). Those are for the CLI and ACP engines.

### 4.2 The messages for the provider

```json
{ "role": "assistant", "content": null,
  "tool_calls": [{ "id": "call_abc", "type": "function",
    "function": { "name": "files_read_file", "arguments": "{\"path\":\"notes.txt\"}" } }] }

{ "role": "tool", "tool_call_id": "call_abc",
  "content": "{\"ok\":true,\"result\":\"hello\"}" }

{ "role": "user", "content": [
  { "type": "text", "text": "Screenshot result from tool call call_abc:" },
  { "type": "image_url", "image_url": { "url": "data:image/png;base64,..." } }] }
```

- The tool messages come directly after the assistant message, in call
  order. The screenshot message comes after the full batch.
- Arguments that are not JSON are sent back as `"{}"`, because a strict
  server refuses bad JSON in the history (`proto.ts:43-58`).
- Extra fields of a provider go back unchanged: `extra_content` of a call
  (one provider needs its signature), `reasoning_content` and
  `reasoning_details`. (Changed after v0.1.198.) The stream reader now
  joins the fragments of a streamed `reasoning.text` or
  `reasoning.summary` block into one block before they go back. An
  encrypted block, or a block that already has a signature, is never
  joined. A late delta with only a signature joins the open block and
  closes it (`server/drivers/openai-chat-protocol.ts:94-116` at
  `741b0e8684`). See "Changes up to `741b0e8684`".
- These messages live only in the memory of the turn. See 4.3. Update
  (v0.1.190): after a turn that ended well, the driver keeps them in
  memory as a kept turn, for at most 256 conversations and 64 MiB of kept
  turns in total (`server/drivers/openai-chat-replay.ts:18`, `:20`,
  `:75`). The next turn on the same model gets them again.

### 4.3 What is stored

| Data | Where | Life |
|---|---|---|
| The provider messages of the turn (4.2) | Memory of the driver | The turn. Update (v0.1.190): a turn that ended well is kept until a restart, for 256 conversations and 64 MiB in total (`server/drivers/openai-chat-replay.ts:18`, `:20`, `:93-102`) |
| Waiting requests | `pending` map (`approval.ts:36`) | The turn |
| Session grants | `sessionGrants` map (`chat.ts:226`) | Until a restart, 256 conversations |
| Request to card, tool item to row | `askMessageByRequest`, `toolMessageByItem` (`index.ts:4727-4728`) | Until a restart |
| The card | A stored message row of kind `options` (section 5.1) | Permanent |
| The tool row | A stored message row of kind `activity` with `tool.ok` and `tool.output` (section 5.1) | Permanent |
| The decision rows | `<data>/decisions/YYYY-MM.ndjson`, mode 0600, redacted | 180 days |
| The tool budget of a bot | Memory, 1,000 bots (`server/tool-budgets.ts`) | Until a restart |
| A large tool result | `<work folder>/mcp-results/result-<tool>-<time>-<hex>.txt` | The 20 newest files |
| The handoff of a stopped turn | A file, named in `cap.exhausted` | Not verified |
| Each refusal of a tool call by a provider | `native/<thread>.ndjson`, redacted | Not verified |

Tool rows and cards are not in the transcript that the model gets on the
next turn: the filter accepts kinds such as `text` and not `activity` or
`options` (`server/delta-context.ts:33-35`). So on the next turn the model
sees the reply texts of the bot, and not the tool calls or their results.
Update (v0.1.190): this is now wrong for the OpenAI-style chat driver. It
replays the tool calls and tool results of each earlier turn that ended
well, to the same model, while the app runs
(`server/drivers/openai-chat-replay.ts:65-67`, `:83-84`,
`server/drivers/openai-chat.ts:849-850`). Another model, a failed or
stopped turn, a restart, or more than 64 MiB of kept turns gives the old
behaviour: reply texts only.
One exception is off by default: the setting `replayToolHistory` adds one
line `[ran: <name>: <detail> — ok]` for each tool row, "Never the call's
result" (`server/context-rebuild.ts:70-111`).

After a restart the two memory maps are empty. A tool row whose
`item.completed` then arrives stays without `ok`, and shows "No result".

### 4.4 The config and the capability flags

- `tools?: boolean` on a chat instance. `PATCH /api/instances/:id` with
  `{"tools": false}` sets it. The string `"false"` is refused with HTTP 400
  (`openai-tools.e2e.test.ts:145-151`).
- Capability flags of the adapter (`chat.ts:951-959`), all equal to "tools
  are not off": `agentsMcp`, `customMcp`, `composioMcp`, `dataMcp`,
  `emailMcp`, `deviceMcp`, and `askTool: { kind: "native", name: "ask_user"
  }`. Only a driver with computer use also has `computerMcp`,
  `localComputerMcp`, `browserMcp` and `nativeImageInput`.
- Option flags of the shared runtime, set by each driver: `tools`,
  `toolUse(model)`, `computerUse`, `localModel`, `nudgeAnnouncedAction`
  (`chat.ts:112-128`).

### 4.5 A second wire protocol

`openai-responses.ts` translates the same loop to the Responses API of one
provider. It is used only after the chat endpoint refuses a model with a
specific error. A tool there is `{ type: "function", name, description,
parameters, strict: false }`, a call is an item `function_call`, and a
result is an item `function_call_output`. The mount, the checks, the
approval and the run are the same.

## 5. The UI

### 5.1 What the server stores from the events (the fold)

The fold is the handler in `server/index.ts` that turns each driver event
into stored message rows (`index.ts:6256`, the `switch` at `:6370`). A row is
added with `store.appendMessage` (`server/store.ts:1131-1149`). A row is
changed with `store.patchMessage`, which writes the database before memory:
"a failed write must not mark a card answered that a restart shows pending"
(`server/store.ts:1244-1258`).

| Event | What the fold does | Code |
|---|---|---|
| tool `item.started` | Adds an activity row with `tool: { name, input, itemId, summary }` and no `ok`. No `ok` means "running". Puts `<thread>:<itemId>` → row id in the memory map `toolMessageByItem` | `index.ts:6426-6437` |
| tool `item.completed` | Finds the row through the map, replaces the full `tool` object with `ok` and `output`, and removes the map entry. If the map has no entry, nothing changes | `index.ts:6403-6415` |
| `item.updated` | Nothing. There is no case for it | |
| `request.opened` | Tries an automatic answer first. If the person must answer: adds a row of kind `options` with a `card`, puts the request in the memory map `askMessageByRequest`, writes a `card-shown` decision row, sets the activity of the task to `waiting-on-you`, and sends a notification of kind `approval`. Update (v0.1.186): a second `request.opened` for a request that `askMessageByRequest` already has makes no second card and no second notification (`index.ts:6437`). The chat driver makes a new id for each request, so this is for a provider that sends the event again | `index.ts:6438-6587` |
| `request.resolved` | Patches the card: see the table below. Sets the activity back to `working` | `index.ts:6588-6617` |
| `runtime.error` | Adds a failure row `error: <cause>`, unless the person stopped the turn | `index.ts:6627-6636` |
| `turn.completed` after a stop | Adds one row `stopped: You stopped this.` | `index.ts:6643-6663`, `server/person-stops.ts` |

Stored rows, built from the code:

```json
{ "id": "<id>", "at": 1700000000000, "parentId": "<leaf>", "role": "bot", "kind": "activity",
  "turnId": "<turn>",
  "tool": { "name": "files_read_file", "input": "{\n  \"path\": \"notes.txt\"\n}",
            "itemId": "call_abc", "ok": true, "output": "{\n  \"ok\": true, ... }" } }

{ "id": "<id>", "at": 1700000000000, "parentId": "<leaf>", "role": "bot", "kind": "options",
  "card": { "title": "Approval needed", "subtitle": "<summary>", "options": ["Allow", "Deny"],
            "requestId": "<uuid>", "requestType": "permission", "tool": "mcp__files__read_file",
            "allowSession": true } }
```

The card row has no `turnId`. The tool row has one.

How `request.resolved` changes the card (`index.ts:6604-6611`):

| Case | Card fields after the patch |
|---|---|
| The person allows | `answered: "allow", dismissed: false` |
| The person denies | `answered: "deny", dismissed: false` |
| A stop or a close (`source: "system"`) | `answered: "deny", dismissed: true` |
| The time limit (`source: "timeout"`) | `answered: "deny", dismissed: true, expired: true` |

Two more writers close a card. After a stop, `closeOpenApprovals` sets each
card that is still open to `answered: "unavailable", dismissed: true`
(`index.ts:4872-4886`). When an answer arrives for a request that the driver
no longer has, `answerRequest` does the same and adds the row `Couldn't
deliver that answer — the request is no longer open, so the action was not
run` (`index.ts:4800-4816`).

The fold does not tell "failed" from "denied by the person". Both are a tool
row with `ok: false`.

### 5.2 The approval: two parts

One approval shows in two places.

**The panel above the message box** (`src/components/PendingApproval.tsx`,
drawn by `Composer.tsx:733-746`). It has the buttons:

```
+--------------------------------------------------------------+
| (bot face) Dev wants to run a command         [1 of 2]  [v]  |
| +----------------------------------------------------------+ |
| | git status --short          (monospace, 3 lines at most) | |
| +----------------------------------------------------------+ |
| [Show all]                                                   |
| (!) <note, when the server held the request>                 |
|                     [Always allow]  [Deny]  [Allow once]     |
| -- behind the chevron --                                     |
| <the full detail, in a block that scrolls>                   |
| [Cancel turn]                                                |
+--------------------------------------------------------------+
```

| Element | Text | What it sends |
|---|---|---|
| Header | `"{name} wants to {action}"`. The action is a plain phrase: `"run a command"`, `"read a file"`, `"use a tool"`, or `"<server> · <tool words>"` for an MCP tool | |
| Detail | The exact command, if the server found one, else the summary of the driver. Cut at 3 lines with `Show all` | |
| Counter | `"{index} of {count}"`, only when more than one approval waits | |
| `Allow once` | The one primary button, in the colour of the bot | `{ requestId, behavior: "allow" }` |
| `Deny` | Neutral, not red | `{ requestId, behavior: "deny", message: "Denied by the user." }` |
| `Always allow` | Shown when a saved rule is possible | First saves the rule for the bot, then `{ requestId, behavior: "allow" }`, or `rememberCommand: true` for an exact command |
| `Allow for this session` | Shown in place of `Always allow` when no rule is possible and `allowSession` is true. Tooltip: `"The provider stops asking about this action until the session ends"` | `{ requestId, behavior: "allow", always: true }` |
| `Cancel turn` | Behind the chevron | The same action as the Stop button, not an answer |

All answers go to `POST /api/threads/<threadId>/respond`
(`src/state/store.tsx:2428-2440`). The panel shows each card that has a
`requestId` and a `tool` and is not answered, dismissed or expired
(`PendingApproval.tsx:47-62`). So the UI finds an open approval from the
stored rows only.

While an approval waits, the message box is disabled, with the text `"Answer
the approval above to continue"` (`Composer.tsx:913`). There are no keyboard
shortcuts.

**The line in the transcript** (`CompactApprovalRow`,
`src/components/ApprovalCard.tsx:356-441`). While the panel is open, this
line is for a screen reader only. After the answer it shows:

| State | Line |
|---|---|
| Allowed | Green check, `"<header> [detail] · Allowed"` |
| Denied, and also after a stop | X, `"<header> [detail] · Denied"` |
| Time limit | Clock, `"· No answer in time. It did not run"` |
| Answered by voice or by a reaction | The outcome, then `"· by voice"` or `"· by reaction"` |

Each answer that is not `allow` shows as `Denied` for a tool card
(`ApprovalCard.tsx:98`). So a card that a stop closed says "Denied", although
the person did not deny it. The wire type has a field `card.stopped`, but
this path does not set it and the UI does not read it.

States with no special look: there is no "sending" state and no guard
against a second click. An error from the server goes to the general error
display, not to the panel (`store.tsx:2459-2463`).

### 5.3 The tool row

`ToolActivity` (`src/components/ToolActivity.tsx:17-61`) is a small chip that
opens:

```
[icon] <label>  <summary, Advanced mode only>   [>]
```

| State | Icon | Status word |
|---|---|---|
| Running (`ok` absent, the turn is live) | Moving dots | `Running` |
| No result (`ok` absent, the turn ended) | Circle | `No result` |
| Success | Green check | `Completed` |
| Failed, and also denied | X, danger colour | `Failed` |

- The label in Simple mode is a plain phrase such as `"Run a command"`. In
  Advanced mode it is the tool name in monospace.
- Open, the chip shows `Tool`, `Input`, `Result` (each in a block that
  scrolls), and the footer `"Shortened, automatically redacted preview.
  Review before sharing."`.
- A denied tool has no own look. It is a failed row.
- A tool that was running at a stop keeps no `ok`, so after the turn it
  shows `No result`.

Grouping (`src/lib/activity-runs.ts`): two or more successful steps in
sequence become one pill, `"{count} steps · {tools}"`. When the turn has its
final text, all its successful steps go behind one pill `"Worked for
{elapsed}"`. A running or failed step is never folded.

### 5.4 The status line and other places

- The status line shows texts such as `"Running a command"` or `"Reading a
  file"` from the tool row that runs (`src/lib/live-activity.ts:120-171`).
  `request.opened` clears the status (`src/state/turn-status.ts:73-74`), and
  the chat hides the "Working" line while the activity is `waiting-on-you`
  (`ChatView.tsx:869`). So while a card waits, the panel is the only sign in
  the chat.
- Outside the chat: the sidebar row of the thread shows `"Waiting"`
  (`SidebarThreadRow.tsx:288`), a notification is sent, the Inbox shows the
  same buttons (`src/components/inbox/InboxCard.tsx:38-41`), and a screen
  reader hears `"{name} needs your approval"` (`ChatView.tsx:900-905`).
- After a deny: the line says `Denied`, the tool row is `Failed`, and the
  driver then fails the turn (section 3.9), so a failure row with Retry
  follows.
- After a stop with an open card: the panel goes, the line says `Denied`, and
  one quiet row says `"You stopped this."` with Retry. There is no error row.

### 5.5 Accessibility

The panel is a `region` with the label `"Pending approval"`, and its header
has `aria-live="polite"`. The chevron has `aria-expanded` and
`aria-controls`. The buttons have a focus ring and a larger size on touch
screens. For a tool approval no code moves the focus to the panel. The tool
row is a `<details>` element with the label `"{name} · {status} · Tool
details"`.

### 5.6 The rules of `DESIGN.md`

`DESIGN.md` has no section for these components. Two rules apply:

- "**No new asks.** No new permission asks, approval cards, confirm dialogs,
  nags or waits that interrupt the person, and no default below Full
  access." (`DESIGN.md:57-59`)
- "**No count badges and no "needs you" summaries** above the sidebar list or
  in the header." (`DESIGN.md:50-51`)

## 6. The tests

The tests use real parts where they can: a real HTTP server on the loopback
address as the provider, and a real child process as the MCP server. Only
the model is fake: a test gives a script function that writes the stream
pieces for each round. The side effect of a tool is a line in a file, so a
test can prove "the tool did not run".

**What they guarantee** (`T` = `server/drivers/openai-chat-tools.test.ts`,
`E` = `server/openai-tools.e2e.test.ts`, `L` =
`openai-chat-local-model.test.ts`, `M` = `chat-mcp-tools.test.ts`, `AP` =
`chat-tool-approval.test.ts`, `P` = `openai-chat-protocol.test.ts`):

- **Allow:** before the answer there is no effect and one provider request.
  After it the effect exists, the tool message has the id of the call, and
  a second request is made (`T:808-837`, `E:167-206`).
- **Deny:** `respondToRequest` returns `rejected`. No effect. The model gets
  a tool message that matches `/denied/`. A second request is made. The
  turn is `ok: false`, also when the model says "I successfully wrote the
  receipt." (`T:1240-1252`, `E:207-211`).
- **Interrupt** at four moments (arguments half received, card open, tool
  running, second reply streaming): exactly one `turn.completed` with `ok:
  false`, `stopReason: "interrupted"`. The MCP process is dead. A late allow
  returns `unavailable` (`T:1470-1500`).
- **Session grant:** it applies to the same tool, the same bot, the same
  thread and the same start of the server. A changed `env` of the server
  asks again. A guest turn asks each time (`T:409-500`, `M:870-883`).
- **A request belongs to its thread:** a wrong thread, an unknown id, or
  `answer` on a permission card returns `unavailable` and has no effect
  (`T:1254-1267`).
- **Level `full`:** no `request.opened` (`T:1216-1228`).
- **The agents tools never ask**, and a configured server with the name
  `agents` still asks (`T:388-407`, `M:885-891`).
- **Bad calls:** bad JSON, arguments that are not an object, arguments
  outside the schema, and an unknown tool give `item.completed` with `ok:
  false` and a tool message, with no card and no effect (`T:1269-1283`).
- **Bad streams:** a duplicate id, a missing id, a changed id, a cut call:
  one request, no card, no effect, a `runtime.error` (`T:1285-1299`).
- **No replay:** HTTP 503 after a tool ran gives no retry
  (`T:1319-1331`). A used call id in a later round is refused before a
  second effect (`T:1352-1361`).
- **Limits:** 40 and 99 tool rounds finish with success. 200 calls stop the
  turn with the exact text, also when 25 calls come in one reply: the 9th
  batch runs no call (`T:1363-1452`). 32 calls for a reply and 256,000
  argument characters are the exact limits (`P:63-79`).
- **128 tools:** the exact layouts and notices (`T:1587-1650`,
  `M:998-1132`).
- **A hosted model that writes a call as text:** nothing runs
  (`T:839-852`, `T:1178-1187`). A local model: it runs, and asks first at
  level `ask` (`L:102-124`).
- **A failed tool:** a hosted model that continues with tools ends with
  success (`L:243-258`). One that answers after the failure ends with
  `tool_error` (`L:272-278`).
- **Secrets:** a tool that returns the API key does not put it in a tool
  message, an event or a log (`T:1163-1176`).
- **The gate:** a time limit denies with source `timeout`, a stop denies
  with source `system`, a question stays open after 72 hours
  (`AP:10-41`, `AP:157-174`).
- **The safety floor:** at level `full` with the floor on, a never-list
  command does not reach the tool and one decision row is written. At level
  `ask`, a card that the person allows is not blocked
  (`openai-chat-safety-floor.test.ts`).
- **The UI:** a waiting command is one hidden line in the transcript and the
  panel above the message box; a denied card says `· Denied`; an expired
  card is not in the list of open approvals
  (`src/components/ApprovalCard.test.ts`). `Allow once` is the one primary
  button and `Deny` is neutral; `Cancel turn` is behind the chevron
  (`PendingApproval.command-allowlist.test.ts`). A tool row starts closed,
  and shows `Running`, `No result`, `Failed` or `Completed`
  (`ToolActivity.test.ts`).

**What no test asserts:**

1. The complete order of the events of a tool turn. Each assertion is on one
   event. The order of `request.opened` and `item.started` is not tested.
2. `tool_choice` and `parallel_tool_calls` (the driver never sends them).
3. A reply with two calls where the person allows one and denies the other.
4. A stop between two calls of one batch.
5. The tool result and the turn state after a time limit of a card, at the
   level of the driver.
6. The exact envelope `{"ok":true,"result":...}` of a normal successful
   result. It is asserted exactly only for `ask_user` and for bad arguments.

## 7. Ours compared

We have no code for this feature. `crates/bot-engine/src/lib.rs` (ours) is
one doc comment, and `crates/bot-protocol` (ours) has only the identifier
types. So this section compares the reference with our plan and decisions.

| Topic | The reference | Ours |
|---|---|---|
| Who runs the tool loop of a chat driver | The driver (`chat.ts`) | No step of `docs/plan/README.md` says it. Step 5 is a chat driver with streaming only. `docs/comparison.md` section 3 notes "The server runs the tool loop" |
| Where tools come from | The driver is an MCP client. It starts each MCP server as a child process | D8: "The server exposes its own tools to engines as an MCP server". Step 12: "An engine lists the bots through the tool". This fits an ACP engine, which is an MCP client itself. A chat API is not |
| Events of a tool | `item.started`, `item.completed` with `itemType: "tool"`, `request.opened`, `request.resolved`, `runtime.notice`, `turn.retrying`, `cap.exhausted` | D20 has five events. Its open risk says: "`item.completed` is for reply text only ... The tool steps must extend it" |
| The end of a turn | `ok`, `stopReason` (5 values), `denials` | D20: one `outcome`: `completed`, `failed`, `interrupted`. The error codes are `setup`, `engine_failed`, `internal`. None says "a tool failed" or "the person said no" |
| Roles | The stored message has 2 roles. The provider messages have 4: `system`, `user`, `assistant`, `tool` | D18: 2 roles in `Message`. Its open risk says: "A tool result has no role" |
| Approval levels | 5 names. A chat driver compares with `full` only | D8: `ask < edits < auto < full`. Step 10 builds "the permission request path and the approval box", after the ACP driver of step 9 |
| The answer to a request | `respondToRequest` returns `allowed-once`, `rejected`, `answered` or `unavailable` | Step 3.2 has a capability flag `approvals`. No type yet |
| Capability flags | Many flags for the kinds of MCP server, and `askTool` | Step 3.2: `streaming`, `interrupt`, `approvals`, `tools` |
| Limits | Constants in the code. "There is no per-bot or per-thread setting" | D10: "No setting is a constant in the code" |
| Outside tools | Custom MCP servers, with the driver as the client | Step 16 and D12: custom MCP servers, through "a proxy of ours ... between the engine and the tool server" |
| State of a waiting request | In the memory of the driver | `AGENTS.md` (ours): "The runtime in `bot-core` owns all work state" and "Every state change in the runtime writes the row and its event in one transaction" |

The main difference: our plan gives tools to an engine through MCP, and
that works only for an engine that is an MCP client. The first engine of our
plan is a chat API (D14). With the plan as it is, a bot on the chat driver
cannot use a tool at any step.

## 8. Where we can be better

Each point names a problem of the reference, with the line, and what we can
do in its place.

1. **One typed result for a tool call.** The reference has `ok: boolean`
   and a text. A deny, a time limit and a closed gate give the same text
   (`approval.ts:21`). On a stop while a card waits, a call that never ran
   gets `Tool interrupted; an operation already dispatched may have taken
   effect` (`chat.ts:869-871`), which is not true for it. An enum such as
   `Succeeded`, `Failed`, `Denied { by: Person | Timeout | Floor }`,
   `NotRun`, `Interrupted { dispatched: bool }` lets the compiler refuse the
   wrong combination, and the model gets a true sentence.
2. **The outcome of a turn says why.** The reference needs three fields to
   say "the person denied a call": `ok: false`, `stopReason: "tool_error"`
   and `denials`. The same `stopReason` also means "a tool failed". Our D20
   has one `outcome` enum. We can add the reason to the failed case, for
   example `tool_failed`, `tool_denied`, `limit_reached`, `incomplete`, and
   the window can then choose the correct row: a red error for a failure,
   and a neutral row for the person's own "no".
3. **A tool row that shows while the card waits.** The reference emits
   `item.started` after the answer to the card (`chat.ts:841-846`). Before
   that, the only sign of the call is the card. We can emit the start of the
   item first, with a state `waiting_for_approval`, so that the request
   always belongs to a visible item, and the order of the events has one
   rule.
4. **The answer "always for this session" has its own outcome.** The
   reference returns `allowed-once` for it (`approval.ts:107-108`), and the
   contract comment says "the app keeps no grant of its own"
   (`server/contracts.ts:320`) while the chat driver keeps one
   (`chat.ts:226`). A separate enum value, and the grant in our runtime
   store, removes both contradictions.
5. **Waiting requests in the store.** In the reference they are in memory
   (`approval.ts:36`). After a restart the card still shows, and a click
   gets "Couldn't deliver that answer". Our rule is that the runtime owns
   all work state and writes the row and its event in one transaction. Then
   start-up can close each open request with a clear state.
6. **A typed refusal for an answer that has no request.** The reference
   route answers HTTP 200 with `outcome: "unavailable"`
   (`index.ts:4800-4815`). Our runtime returns typed refusals
   (`AGENTS.md`), so "no such request", "already answered" and "the turn
   ended" can be three cases.
7. **A decision row for each allow.** The reference writes no row when a
   call runs at level `full` or under a session grant. The audit log then
   has no record of most tool runs. One row for each call that runs, with
   the reason for the allow, costs one insert.
8. **Limits as settings.** The reference had a limit of 64 rounds, then
   removed it, and its document still names it. Its other limits are
   constants. Our D10 already says that no setting is a constant in the
   code. A `TurnLimits` struct with defaults (200 calls, 32 for a reply,
   15 minutes for a card, 10 minutes for a call) makes each limit visible
   and testable.
9. **A safety floor that works on Windows.** The reference floor does
   nothing on a Windows server and reads only the keys `command` and `cmd`
   (`server/safety-floor-gate.ts:14-39`, `:147-153`). Our author works on
   Windows. Do not copy the floor as it is. Design it with the tools that we
   give to a bot, where we know which argument is a command.
10. **The `tools` setting by a capability flag.** The reference permits it
    by a list of nine driver names (`server/routes/instances.ts:504`). Our
    rule gates behaviour by capability flags, never by a driver's name.
11. **"Partly shown" is not "failed".** In the reference, a result with one
    content part that the driver cannot show is `ok: false`, also when the
    tool did its work (`mcp.ts:877`). That can fail a turn whose work was
    done. A separate flag keeps success and completeness apart.
12. **A test of the full event order.** No reference test asserts the
    complete order of the events of a tool turn. With our fake driver and
    an in-memory store, one test for each path (allow, deny, time limit,
    stop, tool error, limit) can assert the full list.
13. **The limit on arguments is for each call.** The reference counts the
    sum of all calls of one reply (`proto.ts:135-147`), so many small calls
    fail in the same way as one very large call.
14. **A stopped card says "Stopped", not "Denied".** In the reference a stop
    closes the card as `answered: "deny"` or `"unavailable"`, and the UI
    shows each of these as `Denied` (`ApprovalCard.tsx:98`). The person then
    reads that they said no. A card state enum (`Open`, `Allowed`,
    `Denied`, `Expired`, `Closed { reason }`) in place of three optional
    fields (`answered`, `dismissed`, `expired`) makes the wrong label
    impossible.
15. **A denied tool row is not a failed tool row.** The fold stores both as
    `ok: false`, and the row shows `Failed` in the danger colour
    (`ToolActivity.tsx:34-36`). With the typed result of point 1, the row can
    say "Not allowed".
16. **Tool rows link to their item in the store, not in memory.** The
    reference finds the row through a memory map (`index.ts:6405`), so after
    a restart a row stays "running" for ever. If the row key is the turn and
    the call id, no map is necessary.
17. **No product name in the text for the model.** The reference texts for
    the model start with the product name in brackets (`chat.ts:190`,
    `:193`, `chat-repeat-guard.ts:43`). Build these texts from one place,
    with no name in them. Update (v0.1.186): the problem stays. The texts
    between rounds moved to `server/drivers/openai-chat-prompts.ts:3-11`
    (`f909454a2`). A new text with the product name, the note to continue
    a cut reply, is in another file (`proto.ts:22`). The new refusal of
    bad arguments is a third place (`mcp.ts:494-495`).

Things to keep as they are, because they are correct and tested:

- Register the request before the event is sent.
- Check the ids of the full batch before a call runs.
- Never retry a request after a tool ran, and stop a server after a call
  with an uncertain outcome. Update (v0.1.186): the reference now sends
  again a request that the service cut before any delta, also after a tool
  ran (`chat.ts:713-715`). The rule to keep is: never send again a request
  whose reply already streamed, and never run a tool call two times.
- Read the approval level before each call.
- A question skips the level and has no time limit.
- A hosted model's text that looks like a call never runs.
- Always answer each tool call of the model with a tool message.

## 9. Not verified

**The UI, open points:**

- What the person sees when a second device answers first. The server code
  for the voice path returns 409; the end of the HTTP route
  (`server/routes/bot-messages.ts` after line 720) was not read.
- How the general error display shows an error from `/respond`.
- The default of the switch `showToolCalls`.
- `PartlyDoneRow` and the code that sets `tool.partial`.
- The room view (`GroupView.tsx`): only search lines.
- The tests of the UI other than `ToolActivity.test.ts` were read by name
  and in ranges only.

**Other open points:**

- No start-up code was found that closes open permission cards. A sweep in
  another module can exist.
- `server/mcp-gate.ts`: lines 1-70 only. Its part in a tool call of a chat
  driver is not confirmed.
- `server/safety-floor.ts`: the patterns of the never-list were not read.
- The other chat drivers that the `tools` setting names (`mistral`, `groq`,
  `greenference`, `modelgo`, `meta`): not read.
- `shared/tool-scope.ts` (the tool selection of a bot), `server/procs.ts`
  (how a process tree is stopped), `server/mcp-remote-proxy.ts` (the HTTP
  side of a remote MCP server): not read.
- `server/drivers/openai-chat.test.ts` has more tests about approvals
  (`:213-221`, `:265`). The earlier session read it for the plain turn. Its
  tool tests were not listed again.
- The value of `turn.toolErrorCorrectiveRounds` for a hosted model
  (`server/host/loop-guard.ts`).
- Who reads `turn.completed.denials` on the server.
- How long a handoff file and the native log are kept.
- The event examples in 4.1 are built from the code. They are not from a
  run. No test was run.
- If a tool operation stops on the side of the MCP server after a stop. The
  driver only closes the process.

**Not verified in the update to v0.1.186:**

- The link-limited deny was not followed into the chat driver by a test.
  The tests of `980229b87` and `e68308207` were not read.
- `startCheckTimeout` (`server/host/mcp-servers-host.ts:129`) and the
  check of a remote server (`server/host/mcp-url-checks.ts`) were not read.
- The item of the finished pieces after a Stop in a chain is from the
  code, with no test.
- The line numbers of the parts of this file that the update did not
  change are at `3aec210`. Many of them moved.

**Not verified in the update to v0.1.190:**

- That a failed or stopped turn whose tools ran makes the model run a tool
  again on the next turn. Inferred from the code: such a turn is not kept
  (`server/drivers/openai-chat.ts:850`).
- That the Pi host passes `details.meta` or `structuredContent` to
  anything that renders an MCP app. The Pi driver shows only a preview of
  the result (`server/drivers/pi.ts:595-604`).
- That a real server that refuses the MCP Apps extension answers with a
  JSON-RPC error and does not close the pipe. Only the fake server of the
  test does so.
- The source change of `d92aa550c` in `server/drivers/chat-mcp-tools.ts`.
  Only its test was read.

**Not verified in the update to v0.1.193:**

- `fae1b3d89` also changes `server/drivers/chat-mcp-tools.ts`. Another
  group owns that part, and nobody here read its diff. Its commit message
  and a search of the file show that a call to a tool with
  `annotations.readOnlyHint: true` that runs out of time keeps its server
  open for the turn (`chat-mcp-tools.ts:76`, `:321`, `:905`, `:926`). A
  required server still ends the turn. This changes item 5 of 3.8 ("that
  server is stopped for the remainder of the turn") for read-only tools.
  Not checked by a full read or a test.
- The other files that this feature cites and that other commits of the
  range change were not read: `server/delta-context.ts`,
  `server/turn-context.ts`, `server/store.ts`, `server/mcp-health.ts`,
  `server/host/mcp-servers-host.ts`, `server/computer-tool-list.ts`,
  `server/request-card.ts`, `packages/phone-protocol/src/ask-question.ts`,
  `packages/phone-protocol/src/runtime-events.ts`,
  `server/routes/bot-messages.ts` and `server/index.ts`. Their cites are
  not checked at `eb9059671`.
- Which keys still reach an MCP child. Nobody compared the two deny-lists
  with the keys that the host sets.

**Not verified in the update to `26a102f16` (v0.1.195):**

- Whether a recovered cut reply shows as two answer items. The code ends
  the answer before the cut branch (`openai-chat.ts:706`, `:708-716`).
  No test counts the items. Inferred.
- How much memory and how many processes a turn with 100 configured
  servers uses. Nobody measured it.
- The tool menu of the other engines: the Codex tool search
  (`server/drivers/codex.ts:447`) and the Pi menu
  (`pi-mcp-extension.ts:772`) were read only by search lines.
- The gate side of `always` and `record` (`server/mcp-gate.ts:302-320`)
  was read only in the lines cited. The file that `record` writes was not
  followed.
- `server/tool-usage.ts`: only `conversationServerRank` (`:129-139`) was
  read. How `recentServers` counts a use was not read.

**Not verified in the update to `741b0e8684`:**

- How a real provider answers a request with the reasoning fragments of
  before the fix. The HTTP 400 of the tests is a fixture
  (`server/drivers/openai-chat-tools.test.ts:964-966`). The commit message
  quotes no provider.
- Which providers stream two separate unsigned blocks with no `index`,
  `id` or `format`. The join would make them one block. No test covers
  it.
- The cites of `openai-chat.ts` after line 132 and of
  `openai-chat-protocol.ts` after line 88 that the new section does not
  name are not mapped to `741b0e8684`.

**Not verified in the update to `551b3a887f`:**

- What the old agents child process did at a Stop. The driver killed the
  process, and that closed its loopback requests. Nobody checked if the
  routes of `/api/internal/*` stop their work when the request closes. So
  open risk 1 is sure for the new path only.
- The in-process handlers run on the event loop of the server. A slow
  handler can then delay other work of the server. Inferred, not
  measured.
- A call that the floor blocks goes to the normal path, and the normal
  path asks the floor again (`chat-parallel-tools.ts:90`,
  `openai-chat.ts:839`). The comment of `floored` says that the block is
  "already logged" (`chat-tool-approval.ts:70`). So the decision log can
  get two rows for one block. Inferred, not tested.
- How often models send two or more read-only calls in one batch, and how
  much time the parallel run saves. The commit gives no numbers.
- The cites of `openai-chat.ts` and `chat-mcp-tools.ts` that the new
  section does not name are not mapped to `551b3a887f`.
- These cited files changed in this range by commits that batch 25 did
  not give to this reader: `server/index.ts` (`bfefcb28e6`, `8dfc8b0f8d`,
  `897e11112c`, `2501e7f04d` and others), `server/routes/instances.ts`
  (`74723688cc`), `server/routes/tasks.ts`, `server/mcp-gate.ts` and
  `server/local-computer-proxy.ts` (`bfefcb28e6`). Their cites in this
  file are not checked at `551b3a887f`.
