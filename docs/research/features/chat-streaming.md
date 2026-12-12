# The chat API driver with streaming

Batch 2, gap 1 of [`../progress.md`](../progress.md): "The chat API driver
with streaming". Rows of [`../reference-features.md`](../reference-features.md):
`custom-engines.md` and "A model connection with no tools". Step 5 of
[`../../plan/README.md`](../../plan/README.md), crate `bot-engine`.

Read on 2026-11-23, at commit 3aec210 of the reference project. Updated on
2026-11-28 to commit `e1cc6a290`. That commit is after release v0.1.186
(tag commit `70eb44c1a`). The section "Changes up to `e1cc6a290`
(v0.1.186)" lists the changes of this feature. This file is correct at
`e1cc6a290` for the changes that that section names. A statement that
this update corrected starts with "Update (v0.1.186)", and its line
numbers are at `e1cc6a290`. All other parts were read at `3aec210`, and
their line numbers are at `3aec210`. The section "Changes up to
`fa1a92378` (after v0.1.187)" checks the commits from `238f2c67e`
(v0.1.187) to `fa1a92378` (2026-11-30). All paths are in the reference
project unless a line says "ours". The `enterprise/` directory was not
opened.

Updated on 2026-12-01 to commit `54a74441f` (2026-12-01, the tag
v0.1.190). The section "Changes up to `54a74441f` (v0.1.190)" lists the
changes of this feature from `fa1a92378` to `54a74441f`. Its lines are at
`54a74441f`. The commits from `e1cc6a290` to `238f2c67e` (v0.1.187) are
still not read for this file. They belong to the catch-up batch.

Updated on 2026-12-03 to commit `eb9059671` (the tag v0.1.193). The
section "Changes up to `eb9059671` (v0.1.193)" lists the changes of this
feature from `b73c43d5e` (v0.1.192) to `eb9059671`. Its lines are at
`eb9059671`. The commits from `54a74441f` to `b73c43d5e` are not read for
this file.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The
section "Changes up to `26a102f16` (v0.1.195)" lists the changes of this
feature from `eb9059671` to `26a102f16`. Its lines are at `26a102f16`. In
v0.1.194 a local model got four changes: room for the reply, one
recovery from a reply that the window cut, a retry when the shared cache
of the server is full, and one request at a time to each local server. A
mark "(changed in v0.1.194)" in an older section points to that section.

Updated on 2026-12-07 to commit `741b0e8684` (upstream `main`, after
v0.1.198). The section "Changes up to `741b0e8684` (after v0.1.198)" has
two commits: the slot count of a local server, and the join of streamed
reasoning details. A mark "(Changed after v0.1.198)" in an older section
points to that section.

Updated on 2026-12-08 to commit `551b3a887f` (upstream `main`, the tag
v0.1.199 and after). The section "Changes up to `551b3a887f` (v0.1.199
and after)" has two commits. They add a bounded wait for the tool servers
and a stable order of the tool list. They rename a field of
`runtime.error` to `refusedAfterReply`. A mark "(changed in v0.1.199)" in an older section
points to that section.

Updated on 2026-12-11 to commit `3597bf62b6` (the tag v0.1.201). The
section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" has two
commits of the Claude driver. A frame of a sub-agent no longer reaches
the reply of the parent turn, and each sub-agent gets its own row. A
mark "(changed in v0.1.200)" or "(changed in v0.1.201)" in an older
section points to that section.

This file adds to three earlier files and does not repeat them:

- [`driver-contract.md`](driver-contract.md) section 4 has a short
  summary of the chat driver. It gives the config, the request, the end of
  the stream, the retry numbers and the rejected key. This file gives the full
  flow, the error paths, the limits and the tests.
- [`../turn-flow-comparison.md`](../turn-flow-comparison.md) section 2 has
  the order of the events of a turn. This file adds the order for each
  error path, and `turn.retrying`.
- [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md) has the tool
  loop. This file touches tool calls only where they change the stream:
  the fragments of a streamed call, and the text that is held back.

Short names used below:

| Short name | Path |
|---|---|
| `chat.ts` | `server/drivers/openai-chat.ts` |
| `compat.ts` | `server/drivers/openai-compat.ts` |
| `responses.ts` | `server/drivers/openai-responses.ts` |
| `protocol.ts` | `server/drivers/openai-chat-protocol.ts` |
| `refusals.ts` | `server/drivers/openai-chat-refusals.ts` |
| `retry.ts` | `server/drivers/retry.ts` |
| `events.ts` | `packages/phone-protocol/src/runtime-events.ts` |
| `bus.ts` | `server/harness/bus.ts` |
| `index.ts` | `server/index.ts` |
| `live-reply.ts` | `src/state/live-reply.ts` |

## 1. In short

A chat API is a web service that runs a language model. The program sends
the conversation in one HTTP request, and the service sends the reply back.
Many services use the same request form, first made by OpenAI: a `POST` to
`<address>/chat/completions`. The reference project calls a service of this
form "OpenAI-compatible". OpenRouter, Groq, Mistral, a local Ollama server
and many others accept it.

**Streaming** means that the service does not wait until the reply is
complete. It sends the reply in small pieces while the model writes it. The
person sees the words appear one by one, and a long reply does not look
like a frozen program.

The pieces come as **server-sent events (SSE)**. SSE is a text format. Each
piece is a line that starts with `data: ` and holds one JSON object (a
**chunk**). The last line is `data: [DONE]`. A piece of new text in a
chunk is a **delta**.

A model that **reasons** writes hidden "thinking" text before its answer.
Some services send this text in the same stream, in a separate field
(`reasoning_content` or `reasoning`). The reference project keeps the two
kinds apart: answer text and reasoning text.

The driver of the reference project does these things:

1. It sends the conversation with `stream: true`.
2. It reads the SSE lines, and changes each chunk into an event
   `content.delta`, with a **stream kind**: `assistant_text` or
   `reasoning_text`.
3. When the stream ends, it sends the full reply in one event
   `item.completed`. That is the text the server saves. The deltas are only
   for the live display.
4. When something goes wrong before any text was shown, it may **retry**:
   send the same request again after a short wait (**backoff**). It sends a
   `turn.retrying` event first. It never retries after text was shown,
   because the person would then see two answers joined. Update
   (v0.1.186): a request that the service cut before any delta is also
   sent again after earlier tool rounds of the turn (`chat.ts:713-715`).
   A reply that the service cut at the output limit is continued with a
   new request, and the window shows the pieces as one message
   (`chat.ts:745-750`).
5. When the service stops sending for too long (an **idle timeout**), it
   stops the request and reports an error.
6. When the person presses Stop, it **aborts** the request (cancels the
   HTTP request) and ends the turn as "interrupted".
7. Each turn ends with exactly one `turn.completed`.

The reference has one shared runtime for all chat services
(`createOpenAIChatRuntime`, `chat.ts:203`). Each service has a small file
that gives options: the address, the body of the request, the timeout,
whether reasoning text is shown (section 3.9).

## Changes up to `e1cc6a290` (v0.1.186)

Four subagents read the commits from `3aec210` to `e1cc6a290` for the
files of this feature. The main session checked the key lines against the
code. Their reports are not in the repository. All the changes below are
in the tag v0.1.186 (`git merge-base --is-ancestor <commit> 70eb44c1a`).
No commit after the tag changes this feature. Lines are at `e1cc6a290`.
Short names as in the table above. New short names: `cut.ts` is
`server/drivers/cut-reply-text.ts`, `halves.ts` is
`server/drivers/secret-halves.ts`.

| Change | Commit | Tag | File and line | Sections that it changes |
|---|---|---|---|---|
| A reply that the service cut at the output limit (`finish_reason: "length"`) is continued. The driver sends the cut text and a note to continue, at most 8 times in one turn | `9a8c5667c`, `f97e0f741` | in v0.1.186 | `protocol.ts:22-47`, `chat.ts:665`, `:745-753`. Tests `openai-chat.test.ts:1169-1384` | 1, 3.7, 3.13, 6, 8.8 |
| The pieces of a continued reply go out as one `item.completed`. This also occurs when the turn fails or stops in the chain, for the pieces that finished | `f97e0f741`, `8130a91b8`, `7a9e1e9f0` | in v0.1.186 | `cut.ts:33-45`, `chat.ts:590`, `:736-738`, `:889`. Tests `openai-chat.test.ts:1186`, `:1350` | 3.7, 3.11, 3.13, 5, 8.8, 8.11 |
| The tail that is held back for secrets goes into the next request only when the reply continues. Each other end of a message releases it | `fc8f55f96`, `918aa2c75`, `8130a91b8`, `7a9e1e9f0`, `459da558f`, `f909454a2` | in v0.1.186 | `halves.ts:1-13`, `cut.ts:9-31`, `chat.ts:641-644`, `:665-668`, `:736`. Tests `openai-chat.test.ts:1203-1334`, `secret-halves.test.ts` | 3.7, 8.10 |
| The Responses API path continues a reply cut by `max_output_tokens` in the same way | `9a8c5667c`, `918aa2c75`, `8130a91b8`, `f909454a2` | in v0.1.186 | `responses.ts:190-215`, `:242-247`, `chat.ts:216`. Tests `openai-responses.test.ts:515`, `:539`, `:563` | 3.10 |
| A stream that the service cuts is sent again also after earlier tool rounds of the turn. It is never sent again when this request already streamed a delta | `a91ee14e1`, `b0b545aa3` | in v0.1.186 | `retry.ts:17`, `:47-48`, `chat.ts:713-719`. Tests `retry.test.ts:79-87`, `openai-chat-stream-retry.test.ts:69-78`, `:80-135` | 1, 3.8, 3.13, 6, 8.1 |
| A cut Responses stream with no delta is now sent again (a side effect of the row above; from the code, no test) | `a91ee14e1` | in v0.1.186 | `responses.ts:265`, `retry.ts:48`, `chat.ts:715` | 3.10, 8.6 |
| Two conversations that change the route of the same model at the same time no longer fail | `f0bcf6840` | in v0.1.186 | `chat.ts:462-474`. Tests `openai-responses.test.ts:251-273`, `:275-311` | 3.10 |
| A connection at its own address does not take the workspace model and provider pin | `4a62e5856` | in v0.1.186 | `server/credential-env.ts:70-74`, `compat.ts:167`, `:180-186`, `server/config.ts:1186-1187`. Tests `openai-compat.test.ts:123-141`, `server/config.test.ts:1320-1333` | 3.9 |
| `runtime.error` gets `blockedAfterReply: true` beside `partial: true` when each failed call was a safety-floor block after the reply | `ba5c2c50e` | in v0.1.186 | `chat.ts:761`, `:904`, `events.ts:205-207` | 3.12, 4 |
| An HTTP error of the chat request is a `ChatHttpError` with the status. The retry classifier still reads only the words of the message | `978076bd9`, `957f3a0f2` | in v0.1.186 | `chat.ts:305`, `refusals.ts:37-51`, `:116-125`, `retry.ts:191-217` | 3.3, 8.2 |
| `turn.completed` gets `unsent?: true`. The chat driver does not set it | `a8e42cacf` | in v0.1.186 | `events.ts:65-67` | 4 |

Two lines of the release note do not change this feature:

- "an image in the conversation no longer makes every later message
  fail" (`e60bfef8a`). The repair is for the ACP engines. The chat driver
  builds the earlier messages of a thread as text (`chat.ts:501-507`), so
  one image fails one turn only. This was already so at `3aec210`. The
  commit adds a failure kind `image_content` (`engine-errors.ts:24`,
  `:37-40`, `:102`). The plain sentence for it does not reach a turn of the
  generic service, because that service has the label `upstream` and the
  driver then sends the raw line (`chat.ts:902`).
- "a provider's brief throttle reads as a rate limit, not the plan's
  quota" (`c7b2af0bb`). The commit changes only
  `server/drivers/acp/grok-signals.ts` and its test. It does not change
  `retry.ts`, `engine-errors.ts` or the chat driver.

**The problems of `changelog.md` section 5 that v0.1.186 repairs in this
feature.** The theme of each row is the main session's reading, not a
statement of the release note.

| Theme of section 5 | What v0.1.186 repairs | Commit and line |
|---|---|---|
| The same work done or delivered two times, or lost | "A reply cut at the output limit is continued and shown as one message, instead of failing." Before, the person got the cut reply and then an error. Also: "A stream the provider cuts is retried, also after earlier tool steps." Before, a cut after a tool round failed the whole turn. The rule "never send again after a delta" stays, so a reply is not shown two times (`b0b545aa3`) | `9a8c5667c`, `a91ee14e1`, `b0b545aa3`; `chat.ts:715`, `:747-750` |
| A secret or an access right in the wrong place | A configured credential that the output limit cuts in two is not shown in halves. In the same release, `459da558f` carried the hold across every request, and the last characters of one message went into the next message ("Let me check the logs" lost its "s"). `f909454a2` repaired that before the tag | `fc8f55f96`, `f909454a2`; `chat.ts:665-668` |
| "Busy" and races between bots | "Two conversations switching the same model's route at once no longer fail." | `f0bcf6840`; `chat.ts:463`, `:471` |

## Changes up to `fa1a92378` (after v0.1.187)

This file was read before at `e1cc6a290`. The commits from `e1cc6a290` to
`238f2c67e` (v0.1.187) are not read yet for this file. This section checks
four commits from `238f2c67e` to `fa1a92378` (2026-11-30) that change a
file of this feature. None of them changes the stream, the retry or the
events of this feature. `server/drivers/openai-chat.ts` has no net change
in this range.

- `ad13c289b` and `541eab5b3` change the Chinese detector of
  `announcesAction` (`server/drivers/chat-announcement.ts:5-17`). It
  decides only if the driver sends a nudge after a reply with no tool call
  (`chat.ts:764`). That is the tool loop: see
  [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md), "Changes up to
  `fa1a92378`".
- `712b7a455` and `7d44583f8` fail an ACP turn whose reply ends on
  tool-call markup (`server/drivers/acp/turn-state.ts:139-148`, `:158-166`).
  The chat driver does not use this check. Its own hold of text for a tool
  call written as text (section 3.7) does not change. See
  [`acp-core.md`](acp-core.md), "Changes up to `fa1a92378`".

## Changes up to `54a74441f` (v0.1.190)

Three readers read the commits from `fa1a92378` to `54a74441f`
(2026-12-01, the tag v0.1.190) for the files of this feature. The main
session checked the key lines against the code. The table has 16 changes
from 10 commits. No tag v0.1.188 or v0.1.189 is in the range, so each
commit is first in v0.1.190 (`git tag --contains`). Each line number in
this section is at `54a74441f`. A "new fact" is a fact that this file did
not have before, also when the code is older than the range. The commits
from `e1cc6a290` to `238f2c67e` (v0.1.187) are still not read for this
file. Other update groups own the commits of the custom request headers
(`62f14341f`, `80d569e28`), the ModelGo list (`98c3dce01`), the live
events (`087b3a950`, `0b5948099`), the compaction thread id (`ce17166c5`),
the thread titles (`0897f8978`) and the runtime store (`b9bc3f6b4`). This
section describes them only as far as they change this feature. New short
names: `replay.ts` is `server/drivers/openai-chat-replay.ts` (new, 113
lines), `headers.ts` is `server/drivers/openai-compat-headers.ts`, `size.ts`
is `server/drivers/chat-size-limit.ts`. The line `openai-chat.ts` "has no
net change" of the section above is true only up to `fa1a92378`. In this
range `05f3a389a`, `76bc99a4c`, `a4d0bd238` and the header commits change
it (957 lines now).

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A conversation's requests only grow at the end. Each earlier user message goes again as it was first sent, with its context note and its automatic recall. For the same model, each earlier turn that ended well goes again as sent: its tool calls, tool results, nudges and final reply. Section 5: none for the cache itself (prompt-cache reuse is a new theme). It reverses an older design: "A feature added, then removed or reversed" (recall left out of the replay, under a 24 KB bound since `6f377a6e1`, v0.1.107). It adds to "State lost at a restart or a crash": the kept turns are in memory only | `05f3a389a` | v0.1.190 | `replay.ts:38-113`, `chat.ts:435-452`, `:546-547`, `:849-850`. Tests `server/openai-prefix.e2e.test.ts:29-95`, `server/drivers/openai-chat-prefix.test.ts:135-244`, `server/drivers/openai-compat.test.ts:1060` | 1, 3.1, 4 |
| The replay records, the repeat counter and the session grants are keyed by thread and bot, not by thread. Section 5: "Busy" and races between bots (the fix pattern of v0.1.76, "scope broker socket by bot id, not threadId alone"), and "A secret or an access right in the wrong place" (one bot's tool results could reach another bot's request) | `76bc99a4c` | v0.1.190 | `chat.ts:435-436`, `:440`, `:487`, `:576`. Test `openai-chat-prefix.test.ts:167-205` | 3.1, 4 |
| A reply cut at the output limit and continued is replayed on the next turn as sent: the cut piece, the `CUT_REPLY_NOTE` user message, then the rest. The app stores it as one reply. Section 5: none | `76bc99a4c` | v0.1.190 | `chat.ts:531`, `replay.ts:65-67`. Test `openai-chat-prefix.test.ts:167-205` | 3.7 |
| The native log line `out` gets `repeats: { messages, of, tools }`: how much of the previous request this one starts with. `<PRODUCT>_LOG_CHAT_REQUESTS=1` also logs the full messages and tools. Section 5: none | `05f3a389a` | v0.1.190 | `chat.ts:576-577`, `replay.ts:103-111` | 4 |
| `thread.token-usage.updated` can carry, as `contextWindow`, the window that a local server refused a request with (llama.cpp `n_ctx`). The driver keeps it for each model until a larger request goes through. Section 5: none | `05f3a389a` | v0.1.190 | `size.ts:30-34`, `:43-53`, `chat.ts:178`, `:633`, `:675-676`. Test `openai-chat-prefix.test.ts:135-165` | 3.7, 4 |
| A smaller resend drops an earlier assistant tool call together with its tool results. A tool result is never dropped alone. Before, a resend could send a result without its call, which OpenAI and Groq refuse (comment at `size.ts:128`), so the turn failed. Section 5: none | `05f3a389a` | v0.1.190 | `size.ts:128-132`, `:139-140`. Test `server/drivers/chat-size-limit.test.ts:103` | 3.8 |
| A server on this computer or network gets `chat_template_kwargs: { preserve_thinking: true }`, so the Qwen3.6 template keeps earlier thinking. Section 5: none | `05f3a389a` | v0.1.190 | `compat.ts:49-52`, `:458`. Test `openai-chat-prefix.test.ts:215` | 3.2 |
| The classifier masks a bare 400-404 or 422 in the text when the text also names its status in an explicit form. "HTTP 429: retry after 400 seconds" is now `rate_limited` and is retried. Section 5: none (the problem of 8.2, partly fixed) | `09800c87c` | v0.1.190 | `retry.ts:110-117`, `:202`, `:209`, `:219`. Tests `server/drivers/retry.test.ts:6-28`, `server/drivers/openai-chat.test.ts:1180-1193` | 3.8, 8.2 |
| Background text (`generateText`) uses the bot's own model (`fallback.model`) before the catalog default. Before, memory upkeep and skill review wrote with the catalog's first model (commit message). Section 5: "Usage and cost numbers corrected" (the text was written and billed on a model that the person did not pick) | `a4d0bd238` | v0.1.190 | `chat.ts:933-934`, `server/contracts.ts:629-631`. Test `openai-chat.test.ts:114` | 3.9 |
| A chat request carries the custom request headers of the connection, before `authorization` and `content-type`, so the two fixed headers always win. With any custom header the request refuses redirects. Section 5: "A secret or an access right in the wrong place" | `62f14341f` | v0.1.190 | `chat.ts:245-249` | 3.2 |
| The secret list of a turn has the secret custom header values: static values and resolved values of 8 or more characters. A static secret value under 8 characters is refused at save. Section 5: "A secret or an access right in the wrong place" | `62f14341f`, `80d569e28` | v0.1.190 | `chat.ts:467-469`, `:479`, `headers.ts:171-175`, `:275-294` | 3.1 |
| A required custom header whose runtime variable is empty throws `CustomHeaderError` before any request. The retry gate never retries it: the gate has eight conditions now. Section 5: none (the error is a setup error, never transient) | `62f14341f` | v0.1.190 | `headers.ts:259-264`, `chat.ts:660` | 3.8, 8.1 |
| `generateText` masks its reply and its error with the header secrets. Its header context has only `threadId` (when the caller passes it) and `providerInstanceId`. Section 5: "A secret or an access right in the wrong place" | `62f14341f`, `ce17166c5` | v0.1.190 | `chat.ts:937-948`, `headers.ts:296-314`, `server/compaction-summary.ts:44`, `:75` | 3.9 |
| The model list, the LM Studio list, the context probe, the liveness probe and the list check after a change of address send only `authorization`, no custom header. Section 5: none (judgment call) | `62f14341f` | v0.1.190 | `compat.ts:315-316`, `:342-343`, `:382`, `chat.ts:196`, `server/openai-compat-endpoints.ts:102-103` | 3.6 |
| ModelGo asks for its model list again on each status read while no model is listed. Section 5: none | `98c3dce01` | v0.1.190 | `server/drivers/modelgo.ts:100-117` | 3.9 |
| A web browser that opens the server directly gets live events over an authenticated WebSocket. The desktop app and the relay keep `EventSource`. Section 5: none | `087b3a950`, `0b5948099` | v0.1.190 | `src/lib/live-events.ts:2`, `:190`, `:239-253` | 5 |

`0b5948099` removed an SSE fallback that `087b3a950` added in the same
range. The fallback is not recorded.

**The replay: a conversation's requests only grow at the end
(`05f3a389a`, `76bc99a4c`).** The aim: each request of a conversation is
the previous request plus new messages at the end. A prompt cache (OpenAI,
OpenRouter, DeepSeek cached input, llama.cpp KV reuse) then reuses all of
the earlier request. A hybrid local model (Qwen3.6, Granite 4) reuses
nothing once a byte before the end changes
(`docs/verification/openai-tools.md:199-239`).

At `fa1a92378` the driver replayed only the user message as sent, with
its context note, under a budget of 24,000 extra bytes
(`MAX_REPLAY_EXTRA_BYTES`). It left the automatic recall out. It replayed
each assistant reply as stored text, so the tool calls and results of
earlier turns were lost. The harness slid a 24,000-byte window over the
history each turn. Each of these changed the start of the prompt. The
test "leaves automatic recall out of the replay and keeps the added bytes
bounded" became "replays each turn's automatic recall and changing
context as sent, so every request starts with the last"
(`openai-compat.test.ts:1060`).

The flow of one turn on an OpenAI-style chat engine:

1. The host builds the transcript. For an engine that replays natively,
   `replayInputs` sizes the text budget by the model window:
   `max(24,000, window × 2)` bytes, no message limit, and stable cut points
   (`server/host/resume-check.ts:11-12`, `:41-44`). A `rebuildBytes`
   setting of the person still wins (`:44`). The details are in
   [`harness-upgrades.md`](harness-upgrades.md), "Changes up to
   `54a74441f`".
2. The driver resolves the model and calls `messagesFor(turn, model)`
   (`chat.ts:437-452`, call at `:546`).
3. `conversations.replay(conversationKey(turn), transcript, model)`
   (`chat.ts:440`, `replay.ts:78-92`). The key is
   `JSON.stringify([threadId, botId ?? null])` (`chat.ts:436`). The
   comment: "Thread ids may coincide across bots, so what one bot sent is
   never replayed to another" (`:435`).
4. `replayDelivered` walks the transcript from the end (`replay.ts:38-57`).
   It matches each user message to a kept record by its text, or by a
   record whose text ends with a blank line and the message
   (`replay.ts:51`). The record must also have the SHA-256 fingerprint of
   the message before it (`after`, `replay.ts:48`, `:52`).
5. A matched user message goes as its stored `sent` text: the context note
   and the recall exactly as sent the first time (`replay.ts:62`).
6. The record can hold a kept turn. The driver replays the turn's sent
   messages in place of the stored replies when three things are true
   (`replay.ts:65-67`, `:83-84`):
   1. The kept turn has the model of this turn.
   2. The transcript entries right after the user message are assistant
      entries.
   3. Their texts, trimmed, equal the kept `replies` (`replay.ts:29-30`).

   Then the history has every assistant tool call, tool result, nudge and
   final reply of that turn. A message that the app stored after the
   replies (for example a summary of the work) follows it.
7. Another model gets only the stored reply text. It never gets the first
   model's reasoning or tool messages (`replay.ts:12-14`, test
   `openai-chat-prefix.test.ts:218-230`).
8. `record(...)` keeps the new user message (`replay.ts:86-90`,
   `chat.ts:449`):
   - `text`: the text without the recall (`chat.ts:448`).
   - `sent`: the text with the note and the recall.
   - `volatile`: the context note, when one went.
   - `after`: the fingerprint of the last transcript entry.

   The records that did not match are dropped (`replay.ts:88`). At most
   256 conversations are kept (`replay.ts:18`, `:23-27`).
9. The request is `[system?, ...history, user]` (`chat.ts:451`). `request`
   points at the last message (`chat.ts:547`).
10. The tools mount. A local model waits for every MCP server before the
    first request. A hosted model waits for the servers that this bot
    listed last turn (`chat.ts:554-557`). (changed in v0.1.199) With no
    list from last turn, a hosted model waits at most 3 s for the other
    servers. See "Changes up to `551b3a887f` (v0.1.199 and after)". The tool loop is in
    [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md), "Changes up
    to `54a74441f`".
11. Each round logs `repeats` to the native log (`chat.ts:576`,
    `replay.ts:103-111`).
12. Each spoken reply goes into `replies` through `ContinuedReply`, so a
    reply cut and continued is one entry (`chat.ts:531`). The final reply
    now also goes into `messages` (`chat.ts:729`), so a kept turn ends
    with it.
13. In `finally`, the driver keeps the servers that the bot listed
    (`chat.ts:839`). If the turn ended `ok`, `keepTurn` stores
    `messages.slice(asked + 1)` with the model and the replies
    (`chat.ts:849-850`, `replay.ts:93-102`). The assistant messages carry
    their reasoning text in `reasoning_content` (or `reasoning`), so the
    same model gets its earlier reasoning back (`chat.ts:166-168`).

Limits and error paths:

- A failed or stopped turn is not kept (`chat.ts:850`). The next turn
  replays its stored text, so the start of the request changes one time.
- An image in a kept turn becomes the text "[A screenshot from an earlier
  turn, not kept.]" (`replay.ts:21`, `:32-34`).
- Kept turns over 64 MiB in total are dropped, the conversations used
  longest ago first (`replay.ts:20`, `:96-101`).
- The data is in memory only: the maps `delivered` and `lastSent`
  (`replay.ts:75-76`), `listedServers` and `refusedWindows`
  (`chat.ts:176-178`). An app restart loses all kept turns. The
  verification document names "an app restart" as one cause of a changed
  start (`docs/verification/openai-tools.md:199-239`).
- A steer text during a turn goes into the kept messages as a user
  message. The stored transcript then has a user entry after the replies,
  so the check of step 6 probably fails, and the turn replays as text.
  Inferred, not tested.
- No test checks two bots with one thread id. The test of `76bc99a4c`
  covers the continued reply only.
- `generateText` uses its own request and does not touch the replay maps
  (`chat.ts:933-940`). So a title job with the real thread id does not
  change the kept turns.

**The window from a refusal (`05f3a389a`).** `refusedWindow(body)` reads
llama.cpp's `n_ctx` from a refusal body (`size.ts:30-34`).
`RequestTooLargeError` carries it as `window` (`size.ts:43-53`). The
driver keeps it for each model (`chat.ts:178`, `:633`) and sends it as
`contextWindow` in `thread.token-usage.updated` (`chat.ts:676`). It
forgets it when a request larger than the window goes through
(`chat.ts:675`). The compaction of the server then times its folds by this
window (test `openai-chat-prefix.test.ts:135-165`).

**The smaller resend (`05f3a389a`).** `smallerResend` is now
`size.ts:108-157`. Its steps, in order: remove images, shorten long tool
output of this turn, drop earlier messages, then remove older tool output
of this turn. An earlier message that is an assistant tool call goes
together with each tool result after it (`dropWithResults`,
`size.ts:128-132`, `:139-140`). The step "drop earlier messages" never
picks a tool result by itself (`size.ts:139`). The newest round stays
whole (comment at `size.ts:106-107`). `resendsAllowed` is now `size.ts:57`.

**The retry classifier (`09800c87c`).** `terminalPatternText(text)`
(`retry.ts:110-117`) finds the explicit status forms `(status NNN`,
`HTTP NNN` and `API Error: NNN`. When one exists, it replaces each other
bare 400, 401, 402, 403, 404 or 422 with "?". `classifyError` tests the
terminal patterns against this masked text (`retry.ts:202`, `:209`,
`:219`). The transient patterns and `httpStatusVerdict` still read the
original text. Examples:

- "HTTP 429: retry after 400 seconds" gives `rate_limited`, not
  `invalid_request`.
- "HTTP 503: request 401 could not be completed" gives `server_error`, not
  `auth`.
- A text with no status form keeps the old reading. "unexpected status
  401" stays `auth`. "400 invalid request body" stays `invalid_request`.
- Words still decide. "HTTP 503: invalid API key" stays `auth`. "weekly
  limit reached" stays `quota`. A second explicit status, such as
  "upstream returned HTTP 401", still counts.

A 429 and a 503 with a terminal-looking number in the body are retried one
time, and the turn then answers (`openai-chat.test.ts:1180-1193`).

**Custom request headers on the chat request (`62f14341f`, `80d569e28`).**
The data, the window and the save rules are in
[`engines-and-accounts.md`](engines-and-accounts.md). For this feature:

1. `completeOn` resolves the headers of the connection with the header
   context of the turn: `{ threadId, botId, turnId, providerInstanceId }`
   (`chat.ts:245`, `:468`).
2. A required header whose variable is empty throws `CustomHeaderError`
   before any request (`headers.ts:259-264`). An optional header with an
   empty variable is left out (`headers.ts:265`). A resolved value with an
   unsafe character throws (`headers.ts:267-269`).
3. The headers go first, then `authorization` and `content-type`, so the
   two fixed headers always win (`chat.ts:249`).
4. With any custom header, the request has `redirect: "error"`. Before,
   only a request with an image did (`chat.ts:248`).
5. The 16 protected names (`authorization`, `content-type`, `host`,
   `cookie` and others) are refused at save (`headers.ts:68-85`).
6. The secret values go on the secret list of the turn (`chat.ts:469`).
   `safeText` masks them, then runs the pattern redaction (`chat.ts:479`).
   The mask is `[redacted]`.
7. The retry gate stops at once on a `CustomHeaderError` (`chat.ts:660`).
8. A helper call (`generateText`) has only `threadId`, when the caller
   passes it, and `providerInstanceId` (`chat.ts:937`). A required header
   with `{botId}` or `{turnId}` makes each helper call on that engine
   throw before it sends: titles, compaction, summaries. The test asserts
   the throw for a missing `{threadId}`
   (`openai-compat.test.ts:1493-1496`). Compaction now passes the thread id
   (`server/compaction-summary.ts:44`, `:75`,
   `server/host/conversation-compaction.ts:66`, `:129`).

Only the chat request sends the custom headers. The model list
(`compat.ts:315-316`, `:342-343`), the context probe (`compat.ts:382`),
the liveness probe (`chat.ts:196`) and the list check after a change of
address (`server/openai-compat-endpoints.ts:102-103`) send only
`authorization`. A gateway that needs a header on each route then gives no
model list. `stripSensitiveCustomHeaders` has one caller
(`server/openai-compat-endpoints.ts:93`). So a change of the workspace
address keeps the secret headers of the built-in instance, and they go to
the new host. Inferred from code, not tested.

**Background text keeps the bot's model (`a4d0bd238`).** `generateText`
picks `named ?? options.generateModel?.() ?? fallback?.model ??
options.models().default` (`chat.ts:934`). `SmallModelFallback.model` is
"The bot's own model on this instance" (`server/contracts.ts:629-631`).
Before, the commit message says, memory upkeep and skill review on ModelGo
wrote with the catalog's first model, not with the bot's
`deepseek-v4.1-flash`. Which callers pass `fallback.model` was not traced.

Cited lines that move by `54a74441f`. The code of each row is the same at
the new line, unless the row says "(inferred from the shift)":

| Cite in this file | Line at `54a74441f` |
|---|---|
| `chat.ts:713-715` (table of v0.1.186, sections 1, 3.8) | `:658-660` |
| `chat.ts:745-750`, `:747-750` (sections 1, 3.7) | `:692-697` |
| `chat.ts:736-753` (P772) | `:683-700` |
| `chat.ts:717` (the reason `stream_truncated`) | `:662` |
| `chat.ts:701` (the copy for a refused tool call) | `:646` |
| `chat.ts:590` (`new ContinuedReply`) | `:531` |
| `chat.ts:961-966` (`interruptTurn`, section 3.11) | `:908-913` |
| `chat.ts:517-518` (refusals of `sendTurn`, section 3.1) | `:455-456` |
| `retry.ts:191-217`, `:188-214` (`classifyError`) | `:200-227` |
| `retry.ts:225-229` (`computeBackoff`) | `:238-242` |
| `retry.ts:205-209`, `:208-212` (terminal words first, 8.2) | `:218-220` |
| `size.ts:101-144` (`smallerResend`, section 3.8) | `:108-157` |
| `size.ts:50` (`resendsAllowed`) | `:57` |
| `compat.ts:440` (`retryScale`) | `:469` |
| `server/contracts.ts:161-162` (`transcript`, section 3.1) | `:171` |
| `server/drivers/acp/turn-state.ts:139-148`, `:158-166` (section "Changes up to `fa1a92378`") | `:148-157`, `:167-175` |
| `src/lib/live-events.ts:134-144` (`tapLiveFrame`, section 5) | `:158-168` |
| `src/components/ChatMarkdown.tsx:870-885` (section 5, item 9) | `:886-901` |
| `src/components/TurnPresence.tsx:74-82` (section 5) | `:69-73`. It now uses `useSharedClock` (`2f8dffd9b`) |
| `docs/verification/openai-tools.md:195-197` (section 4) | the same. The document adds "A conversation's requests only grow at the end" at `:199-239` |

## Changes up to `eb9059671` (v0.1.193)

One reader read the commits from `b73c43d5e` (v0.1.192) to `eb9059671`
(2026-12-03, the tag v0.1.193) that its group owns, and the files of the
trains `52e796a492` and `fae1b3d895` that this feature cites. Each commit
below is in the tag v0.1.193 and in no earlier tag (`git tag --contains`).
Each line number in this section is at `eb9059671`, except the lines of
`chat.ts`. The update to v0.1.195 moved those to their lines at
`26a102f16`, and the table "Cited lines that move by `26a102f16`" in the
next section gives the old lines. The commits from
`54a74441f` to `b73c43d5e` are not read for this file. The short names are
those of the table at the top. `free.ts` is
`server/drivers/openrouter-free.ts`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| OpenRouter models whose listing gives their input kinds without `image` are text-only. A turn to such a model sends no image: an attached image becomes a note, and a tool screenshot is dropped with a note. Before, each such turn with browser or computer tools failed with "HTTP 404: No endpoints found that support image input" (commit message). Section 5: none names it. It answers a part of P776 of the plan | `004bcf8d4` | v0.1.193 | `free.ts:57-64`, `compat.ts:264`, `:376`, `:443`; `chat.ts:438-452`, `:825-828`. Test `server/drivers/openai-compat-openrouter-images.test.ts:10-54` | 3.9 |
| A bot whose model name is not in the list of a llama.cpp server that serves one model gets the window that `/props` gave for that one model. A failed `/props` gives no window. Before, the window was the default 128,000 tokens, so the compaction used the wrong size (commit message). Section 5: none | `1083d7fdf`, `cda9510d9` | v0.1.193 | `compat.ts:377-402`; `server/context-budget.ts:5`, `:8-14`; `chat.ts:697-700`. Tests in `server/drivers/openai-context-window.test.ts` | 3.9, 4 |
| `fetchPastLimit` takes `Agent` and `fetch` from the default export of `undici`. The named import failed in the split server bundle (commit line "Fix Undici Agent loading in the split server bundle"). Section 5: none | `52e796a49` | v0.1.193 | `server/drivers/openai-chat-fetch.ts:9`, caller `chat.ts:248`. Test `server/drivers/openai-chat-fetch-bundle.test.ts` | 3.2 |

**Text-only OpenRouter models (`004bcf8d4`).** The flow:

1. `fetchModels` reads `GET <address>/models`. For OpenRouter only, it
   keeps the set `textOnly` (`compat.ts:376`). `openRouter` is true when
   the connection has a key, has no fixed model list, and has the origin
   `https://openrouter.ai` (`compat.ts:259`, `free.ts:38-44`).
2. `textOnlyModels` puts a model in the set when its row has
   `architecture.input_modalities` as an array without `"image"`
   (`free.ts:57-64`).
3. `imageInput(model)` is `fact(model)?.vision ?? !textOnly.has(model)`
   (`compat.ts:443`). The facts of an Ollama server still decide first.
4. `seesImages` reads `imageInput`, and its default is `true`
   (`chat.ts:438-439`). For a text-only model, the user message gets
   `TEXT_ONLY_ATTACHMENT_NOTE` in place of the image (`chat.ts:449-452`,
   `server/drivers/openai-chat-prompts.ts:9`). The images of a tool result
   are dropped, and the result text gets `TEXT_ONLY_SCREENSHOT_NOTE`
   (`chat.ts:825-828`, `openai-chat-prompts.ts:11`).

Limits, from the code:

- The set is empty until the first model list arrives, and it stays empty
  when the list fails or is empty (`compat.ts:347`, `:375-376`). In that
  time each model counts as one that sees images.
- A row with no `architecture.input_modalities` counts as one that sees
  images. The test asserts this for `unlisted/model`
  (`openai-compat-openrouter-images.test.ts:21`, `:38`).
- Other gateways and remote servers still count each unknown model as one
  that sees images (`compat.ts:443`).
- `openRouterFailure` still has no plain sentence for the 404 of an image
  (`free.ts:106-118`).

**The window of an unlisted llama.cpp model name (`1083d7fdf`,
`cda9510d9`).** The flow:

1. For each row with `owned_by: "llamacpp"`, `fetchModels` asks
   `<origin>/props?model=<id>&autoload=false` for 3 s (`compat.ts:379-385`).
2. A positive `default_generation_settings.n_ctx` becomes the window of
   that option, and goes into the map `servingWindows`
   (`compat.ts:378`, `:388-393`).
3. When the bot's `config.model` is not in the list, the driver adds it
   as a custom option. When the server lists exactly one row, and that
   row is llama.cpp, the option gets the window from `servingWindows`
   (`compat.ts:398-401`). The comment: "A single-model llama.cpp server
   answers any model name with the one model it serves" (`:399`).
4. `cda9510d9` copies only a window that `/props` confirmed. The window
   that the `/models` row advertises (`context_length`) is not copied.
   When `/props` fails, the option has no window. A server with two or
   more models gives no window (tests in
   `server/drivers/openai-context-window.test.ts`).
5. `contextWindowFor` takes a reported window first, then the window of
   the catalog, then a window known for the model name, then 128,000
   (`server/context-budget.ts:5`, `:8-14`). The chat driver sends the
   catalog window as `contextWindow` in `thread.token-usage.updated` when
   it has no window from a refusal (`chat.ts:697-700`).

**The HTTP client past 300 s (`52e796a49`).** The driver uses
`fetchPastLimit` only when the idle limit of the connection is more than
300,000 ms (`chat.ts:248`, `server/drivers/openai-chat-fetch.ts:5`). This
is so for Meta (600 s) and for a `replyWaitMinutes` of 6 or more. The fix
reads `(await import("undici")).default` (`openai-chat-fetch.ts:9`). A new
test builds an esbuild bundle with split chunks and fetches through it.
That the request failed before in the shipped server is an inference from
the commit line and the test. Nobody here ran the old bundle.

Cited lines that move by `eb9059671`. Only `compat.ts` and `free.ts`
change among the files of this section. The code at each new line is the
same:

| Cite in this file | Line at `eb9059671` |
|---|---|
| `compat.ts:315-316`, `:342-343` at `54a74441f` (the model lists send only `authorization`) | `:316-317`, `:343-344` |
| `compat.ts:382` at `54a74441f` (the context probe) | `:385` |
| `compat.ts:458` at `54a74441f` (`onThisNetwork` in the body) | `:466` |
| `compat.ts:469` at `54a74441f` (`retryScale`) | `:477` |
| `compat.ts:49-52` at `54a74441f` (`preserve_thinking`) | the same |
| `openrouter-free.ts:118-152` (the wrapper, section 3.9) | `free.ts:130-162` |

## Changes up to `26a102f16` (v0.1.195)

One reader read the commits from `eb9059671` (v0.1.193) to `26a102f16`
(2026-12-04, the tag v0.1.195) that change the chat driver. The writer
checked each fact below against the code at `26a102f16`. Each commit of
the table is first in the tag that the table names (`git tag --contains`).
Each line number in this section is at `26a102f16`. New short names:
`room.ts` is `server/drivers/chat-context-room.ts` (new, 118 lines),
`queue.ts` is `server/drivers/local-server-queue.ts` (new, 40 lines),
`size.ts` is `server/drivers/chat-size-limit.ts` and `holdback.ts` is
`server/drivers/chat-text-tool-calls.ts`. The tool menu of `dfd5e0fe70`
and the server limit of `b13a408317` are in
[`chat-driver-tool-calls.md`](chat-driver-tool-calls.md). This section
names them only where they touch the stream. `openai-compat.ts`,
`openai-chat-protocol.ts` and `retry.ts` do not change in the range.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A local model keeps room for the reply. Before each request, the driver estimates the prompt in tokens. When the estimate is more than the window minus the reply room, the driver shrinks the prompt to 70 % of that budget. A model with no known window is not trimmed. Section 5: none directly | `cef239717f`, `367bcff4ab` | v0.1.194 | `room.ts:11`, `:44-46`, `:78`, `:103-107`; `chat.ts:553`, `:589-590`. Tests `server/drivers/openai-chat-local-context.test.ts:142-147`, `:155`, `:183` | 3.7, 3.8 |
| A local model with tools whose reply ends with `finish_reason: "length"` gets one recovery between two tool rounds. No call of the cut reply runs. The prompt shrinks to half of the budget, a user note asks for smaller parts, and `turn.retrying { reason: "context_full" }` goes out. A second cut fails the turn with a plain message about the full window. Before v0.1.194 such a turn failed at the first cut with "provider did not finish the response (length)". Section 5: "A turn or a wait that does not end" (the recovery has a limit) and "The same work done or delivered two times, or lost" (half of a call never runs) | `cef239717f` | v0.1.194 | `chat.ts:313`, `:403`, `:606-607`, `:616`, `:706-716`, `:771`; `room.ts:12`, `:48-55`, `:113-116`; `holdback.ts:159-161`; `server/perf/turn-record.ts:26`. Tests `openai-chat-local-context.test.ts:214-225`, `:227-234` | 3.7 (items 9.1 and 9.8), 3.13, 4 |
| A local server whose shared KV cache is full gets the same request again: at most 2 retries in a round, with a backoff, only before answer text, and only when the prompt fits the whole window. Only the model call goes again. No finished tool runs again. The check reads the words of llama.cpp b12110. Section 5: "Sign-in to an engine, and engine CLIs that change" (a match of the words of one server build) | `cef239717f` | v0.1.194 | `room.ts:57-62`, `:108-111`; `chat.ts:587`, `:655-662`; `retry.ts:6`, `:9`. Test `openai-chat-local-context.test.ts:238` | 3.8 |
| One model request at a time goes to each local server, by URL origin, first in first out, for all bots, threads and engine instances of the process. A text job (a title, a summary) waits in the same line. The idle timer starts only after the wait. Section 5: "One slow or stuck part blocks all the others" (worse for a shared local server, and fixed for the full shared cache that stopped all requests) and "A turn or a wait that does not end" (the wait has no limit of its own) | `cef239717f`, `367bcff4ab` | v0.1.194 | `queue.ts:1-4`, `:10-12`, `:15-40`; `chat.ts:219-230`, `:410`, `:976`. Tests `openai-chat-local-context.test.ts:260`, `:274`, `:296` | 3.6 |
| `smallerResend` takes the option `newestLast`. With it, the long tool output of the newest round, which the model has not read yet, is shortened last. The room uses the option. The resend after a refusal for size does not. The token estimate is never scaled down below the raw count | `367bcff4ab` | v0.1.194 | `size.ts:106-115`, `:136-148`; `room.ts:86`, `:99`; `chat.ts:646`. Test `openai-chat-local-context.test.ts:167-181` | 3.8 (item 3) |
| The window of a model is one function, `windowOf`: the window from a refusal, else the window of the catalog. The usage event, the room and the tool menu read it. Section 5: none | `cef239717f`, `dfd5e0fe70` | v0.1.194, v0.1.195 | `chat.ts:181`, `:553`, `:563`, `:697` | 4 |
| ModelGo lists only models whose output is text and nothing else. A 400 with `model_protocol_not_offered` or "does not offer this inbound protocol" becomes a plain sentence: "ModelGo does not offer this model for chat: it makes images, video or speech. ..." The comment says that the answer of the vendor was read live on 2026-12-02. Before, a model that writes text and images was in the list, and a turn to it failed with HTTP 400. Section 5: "Sign-in to an engine, and engine CLIs that change" (an answer of a vendor, found by a regular expression) | `a4f3367465` | v0.1.194 | `server/drivers/modelgo.ts:41-44`, `:54-58`, `:97`, `:119` | 3.9 |
| The tool-limit notices no longer go out at the start of each turn. They go out once in a turn, when the model calls a tool that the limit left out. The release note: "OpenAI-compatible chat models show the tool-limit notice only when the model reaches for a tool the limit left out." Section 5: none | `6315200f50` | v0.1.194 | `chat.ts:566`, `:632`, `:844-847`; `server/drivers/chat-mcp-notices.ts:60-66` | 3.13 |

**Room in a local model's window (`cef239717f`, `367bcff4ab`).** The room
exists only when `options.localModel` is true. `openai-compat` sets it
when `servesLocalModel(config)` is true: the connection has `local:
true`, or its address is on this computer or network (`compat.ts:122-126`,
`:473`). A hosted service never gets the room. The flow:

1. At the start of a turn, the driver makes one room for the turn. The
   room reads the window from `windowOf(model)` (`chat.ts:553`).
2. Before each request, the driver calls `room.fit`. It does not call it
   during a resend after a refusal for size (`chat.ts:589`).
3. The reply room is `round(min(max(8192, window × 0.15), window / 4,
   32768))` (`room.ts:42-46`). In words: the larger of 8,192 tokens and
   15 % of the window, but at most a quarter of the window and at most
   32,768 tokens. The test gives 65,536 → 9,830, 32,768 → 8,192, 4,096 →
   1,024 and 262,144 → 32,768 (`openai-chat-local-context.test.ts:142-147`).
4. The prompt budget is the window minus the reply room (`room.ts:78`).
   With no known window, `fit` does nothing (`room.ts:104-105`).
5. When the estimate is more than the budget, the driver shrinks the
   prompt in place to 70 % of the budget (`KEPT_AFTER_TRIM`, `room.ts:11`,
   `:106`). The comment gives the reason for the large margin: "the next
   rounds of the turn add to a stable prefix instead of trimming again"
   (`room.ts:10`).
6. Each shrink round turns the token goal into a share of the bytes, and
   calls `smallerResend` with `newestLast` (`room.ts:83-86`). At most 6
   rounds run (`MAX_TRIMS`, `room.ts:13`).
7. A trim writes the native log line `out` with `trimmed: "reply_room"`,
   `tokensBefore` and `tokensAfter` (`chat.ts:590`). No event goes to the
   window.

The estimate of the prompt:

- A Latin word counts one token for each 4 letters. Each letter of another
  script counts one token. Each digit and each other mark counts one
  token. One space counts 0 (`room.ts:18-27`). The comment: Qwen's
  tokenizer "gives every digit its own token", so a quarter of the
  characters undercounts CSV, figures and OCR text "several times"
  (`room.ts:15-17`).
- Each message adds 8 tokens for the chat template (`room.ts:9`). An image
  part counts 2,048 tokens, never its base64 bytes (`room.ts:7`, `:32`).
  Tool calls, reasoning text and reasoning details count too
  (`room.ts:33-35`). The tool list counts as the text of its JSON
  (`room.ts:74-76`).
- After each reply, `room.measured` keeps the `prompt_tokens` of the
  server and the messages that went (`chat.ts:694`, `room.ts:95-101`).
  When the next request only adds messages at the end (the same message
  objects and the same tool list), the estimate is the count of the
  server plus the estimate of the new messages (`room.ts:71-75`).
- Else the estimate is the raw count times a density,
  `max(1, promptTokens / guessed)` (`room.ts:76`, `:99`). So the density
  can only make the estimate larger. In `cef239717f` the lowest density
  was 0.8. `367bcff4ab` changed it to 1.
- The room is not sent to the server as `max_tokens`. The only output
  limit in a request is the `maxOutputTokens` of a text job
  (`chat.ts:245`). Inferred from the code: the model can still write past
  the room, and only a shorter prompt keeps the room.

**What the shrink drops first (`367bcff4ab`).** With `newestLast`, the
steps of `smallerResend` come in this order (`size.ts:136-148`):

1. Remove each image.
2. Shorten each long tool output of this turn (more than 4,000 bytes,
   `size.ts:69`) that the model already read, to 1,000 bytes and a note
   (`size.ts:70`, `:102-103`).
3. Drop earlier history messages. An assistant tool call goes with its
   tool results (`size.ts:130-134`, `:143-144`).
4. Replace the older tool output of this turn with the "omitted" note
   (`size.ts:145-146`).
5. Last, shorten the long tool output of the newest round, which the
   model has not read yet (`size.ts:138`, `:147`).

The system message and the request of the turn are never shrunk
(`size.ts:135`). Without `newestLast`, step 5 is part of step 2, as before
(`size.ts:142`). The resend after a refusal for size passes no option
(`chat.ts:646`). A test reads three files, the last one of 110 rows. It
checks that the last read stays whole while older history goes
(`openai-chat-local-context.test.ts:167-181`).

**A cut reply of a local model with tools (`cef239717f`).**

1. When `finish_reason` is `length` on a local model, the completion has
   no tool calls (`chat.ts:313`, `:403`). The comment says why: "running
   half of one is worse than saying so" (`chat.ts:605`).
2. `cutOff` is true when the room exists, the turn has tools and the
   finish reason is `length` (`chat.ts:606`). The reply text becomes only
   the text that the hold-back already showed (`holdback.said()`,
   `chat.ts:607`, `holdback.ts:159-161`). The held tail is not shown
   (`chat.ts:616`).
3. The shown text goes out as `item.completed`, because `answer.end()`
   runs before the check (`chat.ts:706`, `:708`).
4. At the first cut since the last tool round, the driver:
   1. appends the shown text as an assistant message (`chat.ts:710`).
   2. shrinks the prompt to 50 % of the budget (`KEPT_AFTER_CUT_OFF`,
      `room.ts:12`, `:113-116`). With no known window, it shrinks the
      prompt to half of its estimate.
   3. writes the native log line `in` with `cutOff: "length"`
      (`chat.ts:712`).
   4. appends the user note `CUT_OFF_NOTE` (`chat.ts:713`).
   5. emits `turn.retrying { attempt: 1, delayMs: 0, reason:
      "context_full" }` (`chat.ts:714`). Then the next round starts.
5. The note, quoted: "[<product>: your last reply was cut off before it
   finished: the model ran out of room for it. Earlier tool output was
   shortened to make room. If you were writing your answer, continue
   exactly where it stopped. If you were calling a tool, nothing ran:
   call it again, and write any large content in smaller parts, several
   tool calls that each write one part.]" (`room.ts:48`).
6. A second cut before the next tool round fails the turn with
   `cutOffMessage` (`chat.ts:709`). When the input and the output together
   are less than 90 % of the window, the message says that the reply
   "reached its output limit". Else it says that the context window "was
   full", and it ends with "or start a new chat for a fresh context"
   (`room.ts:50-55`). The test checks the text "context window (32,768
   tokens) was full" (`openai-chat-local-context.test.ts:227-234`).
7. The counter `cutOffs` goes back to 0 after each round with tool calls
   (`chat.ts:534`, `:771`). So the limit is one recovery between two tool
   rounds, not one for each turn. The release note says "a reply cut off
   by a full context is retried once".
8. `context_full` is a new retry code of the turn record
   (`server/perf/turn-record.ts:26`). `stream_cut` is still not in that
   list, so the record still writes it as `other`.
9. A local model without tools still gets the continuation of v0.1.186
   (`protocol.ts:26-30`). The comment at `protocol.ts:26-27` ("stays a
   failure") is now true only for the check of the continuation. The cut
   reply of a local model with tools takes the path above.

**A local server whose shared cache is full (`cef239717f`).**

1. `serverOutOfRoom(error)` matches "context size has been exceeded",
   "failed to find a memory slot" (also a free or KV slot) and "no free
   slots available" in the error message (`room.ts:60-62`). The comment:
   llama.cpp (b12110) "cancels every request in flight" when the requests
   at one time fill the KV cache that its slots share, "though each fits
   its own window" (`room.ts:57-59`).
2. The driver sends the same request again when all of these are true
   (`chat.ts:656`):
   - The turn has a room (a local model).
   - The error matches.
   - No answer text streamed in this request.
   - The turn is not stopped.
   - Fewer than 2 such retries ran in this round (`busyRetries`,
     `chat.ts:587`).
   - The estimate fits the whole window (`room.fitsWindow`,
     `room.ts:108-111`).
3. It emits `turn.retrying { attempt, delayMs, reason: "overloaded" }`,
   then waits `computeBackoff(busyRetries)` times `retryScale`, in a wait
   that a Stop ends (`chat.ts:657-660`). The bases are 1 s and 3 s, with a
   random spread of 25 % (`retry.ts:9`, `:239-243`).
4. Only the model call goes again. A finished tool does not run again
   (comment at `chat.ts:655`, test
   `openai-chat-local-context.test.ts:238`).

**One request at a time to each local server (`cef239717f`,
`367bcff4ab`).**

1. For a local model, `completeOn` first calls `localServerTurn(apiUrl,
   signal)` (`chat.ts:219`). The idle timer and the liveness probe start
   after the wait (`chat.ts:220-230`). The `finally` of the request frees
   the slot (`chat.ts:410`).
2. The key is the URL origin (scheme, host and port), or the raw URL when
   it does not parse (`queue.ts:10-12`).
3. One request runs at a time (`AT_ONCE = 1`, `queue.ts:4`). The comment
   names llama.cpp (b12110, `--kv-unified`) as the reason
   (`queue.ts:1-3`). The limit is the same for Ollama and LM Studio.
   `367bcff4ab` removed a sentence that said that those servers "queue a
   second request themselves". (Changed after v0.1.198.) `6e4b15e01c`
   adds a config field `localConcurrency` that raises the slots, but the
   decode of the config drops it, so one slot stays. See "Changes up to
   `741b0e8684`".
4. First in, first out. The release gives the slot straight to the next
   request that waits (`queue.ts:28`, `:36-37`). With no request waiting,
   the entry goes at 0 (`queue.ts:38`).
5. A signal that is already stopped throws at once (`queue.ts:16`). A
   waiting request that is stopped leaves the line and rejects with the
   reason of the signal (`queue.ts:24-27`). A second call of the release
   does nothing (`queue.ts:33-35`).
6. The map is module state. So all bots, threads and engine instances of
   the process that use one origin share the line (test
   `openai-chat-local-context.test.ts:260`). A text job goes through
   `completeOn` too (`chat.ts:976`), so a title or a summary waits in the
   same line. Inferred from the code.
7. The wait has no time limit of its own and sends no event. It ends when
   the request ahead ends or the turn stops. Each request ahead has its
   own idle timer, so the wait ends in practice. Inferred.
8. A request to a provider on the internet does not wait (test
   `openai-chat-local-context.test.ts:296`).

**Cited lines that move by `26a102f16`**

The code at each new line is the same, unless the row says otherwise.
The rows at `54a74441f` were mapped by their code, not by an offset.

| Cite in this file | Line at `26a102f16` |
|---|---|
| `chat.ts:432-446`, `:432-433`, `:443-446` at `eb9059671` (section "Changes up to `eb9059671`", now moved there) | `:438-452`, `:438-439`, `:449-452` |
| `chat.ts:793-796` at `eb9059671` (the same) | `:825-828` |
| `chat.ts:675-678` at `eb9059671` (the same) | `:697-700`. The window lookup is now `windowOf` (`:181`, `:697`) |
| `chat.ts:243` at `eb9059671` (the same) | `:248` |
| `chat.ts:178` at `54a74441f` (`refusedWindows`, section "Changes up to `54a74441f`") | `:180` |
| `chat.ts:633` at `54a74441f` (the window of a refusal is kept) | `:645` |
| `chat.ts:675`, `:676` at `54a74441f` (the window is forgotten, then sent) | `:696`, `:697-700` |
| `chat.ts:554-557` at `54a74441f` (a local model waits for every server) | `:560-563` |
| `size.ts:108-157` at `54a74441f` (`smallerResend`) | `:109-162` |
| `size.ts:128-132`, `:139-140`, `:139` at `54a74441f` (`dropWithResults`) | `:130-134`, `:143-144`, `:143` |
| `size.ts:106-107` at `54a74441f` (the comment "the newest round is kept whole") | `:106-108`. The comment now adds the rule of `newestLast` |
| `server/drivers/chat-size-limit.ts:133` (section 9, the request is never replaced) | `:135` |
| `size.ts:57`, `:30-34`, `:43-53` at `54a74441f` | the same |

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section has the notes that batch 20 left for this file. `68e42e6e61`
is the tag v0.1.198. Each line number in this section is at `68e42e6e61`.
The tag of each commit is the first tag that contains it
(`git tag --contains`).

1. **The chat driver did not change.** `server/drivers/openai-chat.ts`,
   `openai-compat.ts`, `chat-size-limit.ts`, `chat-context-room.ts` and
   `local-server-queue.ts` have no change from `26a102f16` to
   `68e42e6e61` (`git diff --stat`). The lines of the section "Changes
   up to `26a102f16`" stay correct for these files.
2. **The output limit of a text job.** `maxOutputTokens` is a field of
   the options of a text job (`server/contracts.ts:636-637`). Only two
   drivers read it:
   1. The chat driver sends it as `max_completion_tokens` to an OpenAI
      address, else as `max_tokens` (`server/drivers/openai-chat.ts:245`).
   2. The Claude driver passes it to its one-off call
      (`server/drivers/claude.ts:1644`, `:1648`).
   3. The other drivers do not read it. Two callers set it: the side
      question (`server/routes/side-question.ts:83`) and the title of a
      thread, 512 tokens (`server/thread-title-generate.ts:28`).
   4. The statement of "Changes up to `26a102f16`" stays true: a turn
      sends no output limit. Only a text job can.
3. **New texts in `server/chat-notices.ts`, not from the chat driver.**
   The file has 225 lines (209 at `3aec210`).
   1. `chat.notice.acpQuietConnectionOpen` and its `Stop` form (`:120-121`)
      come from the quiet check of the ACP engines
      (`server/drivers/acp/quiet-status.ts:469-470`, `48ded2b7d6`,
      v0.1.194).
   2. `chat.notice.engineOwnSignIn` and its `Shared` form (`:138-139`)
      are the plain text of a start failure
      (`server/start-failure-text.ts:12-13`, `680813cc4b`, v0.1.194).
   3. `chat.notice.imageRouteFallback` (`:12`, `b376a3cea9`, v0.1.198)
      says that a turn used the main model, because the image model is
      not available. The server writes it as an activity row in
      `beginTurn` (`server/index.ts:7551`).
      [`bot-attachments.md`](bot-attachments.md) owns the image route.
   4. The chat driver emits none of these texts.

## Changes up to `741b0e8684` (after v0.1.198)

Batch 24 read two commits of `68e42e6e61..741b0e8684` that change the
chat driver. `741b0e8684` is the upstream `main` of 2026-12-07. No tag
contains the two commits (`git tag --contains`), so they are in no
release yet. Each line number in this section is at `741b0e8684`.

The statement of the batch 23 section "The chat driver did not change" is
true only up to `68e42e6e61`. In this range `6e4b15e01c` adds 3 lines at
`server/drivers/openai-chat.ts:133-135`, so each cite of that file after
line 132 at `68e42e6e61` moves down by 3. `c35180ff2f` adds 13 lines to
`server/drivers/openai-chat-protocol.ts` at `:88-117`, so each cite of
that file after line 88 moves too. This section changes only the cites
that it names. It does not renumber the other cites.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A connection of the generic service gets the config field `localConcurrency`: the number of requests that its local server serves at one time. The runtime option of the same name raises the slots of the line for each local server. The default stays 1. The commit message says that the full shared cache is a llama.cpp behaviour (b12110, `--kv-unified`), and that oMLX and vLLM serve requests in parallel themselves. From the code: the field never reaches the runtime (see below). Section 5: "One slow or stuck part blocks all the others" (the aim of the commit), and "Sign-in to an engine, and engine CLIs that change" (one server build decides the default). This is our reading | `6e4b15e01c` | none yet | `server/drivers/local-server-queue.ts:1-7`, `:20`, `:25`; `server/drivers/openai-chat.ts:133-135`, `:222`; `server/drivers/openai-compat.ts:121-124`, `:477`. Tests `server/drivers/local-server-queue.test.ts:5-42` | 3.6 (item 6), "Changes up to `26a102f16`" (the line for each local server) |
| The stream reader joins the fragments of streamed reasoning details into whole blocks. The tool loop sends the blocks back to the provider, so [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md) has the details | `c35180ff2f` | none yet | `server/drivers/openai-chat.ts:355`, `server/drivers/openai-chat-protocol.ts:90-117` | none (3.5 stays true) |

**The slots of a local server (`6e4b15e01c`).** The flow in the code:

1. `localServerTurn(url, signal, atOnce)` takes a third argument. Its
   default is `AT_ONCE`, which is still 1 (`local-server-queue.ts:7`,
   `:20`).
2. A request takes a slot when `running < Math.max(1, atOnce)`
   (`:25`). So 0 or a negative value gives one slot (test
   `local-server-queue.test.ts:33-42`). Else the request waits in the
   line, first in, first out, as before (`:26-36`).
3. The chat runtime passes `options.localConcurrency` to each call
   (`openai-chat.ts:222`). A text job (a title, a summary) goes through
   the same call, so it gets the same slots.
4. The generic service sets the runtime option only for a server that
   gets local-model handling, and only when the config value is truthy
   (`openai-compat.ts:477`). The comment of the config field names oMLX
   (`max_concurrent_requests`) and vLLM (`:121-123`).
5. The other chat services (Groq, Mistral and the others of section 3.9)
   do not set the option.

**The field does not reach the runtime.** From the code, not run:

1. `decodeConfig` builds a new config object from the saved entry. It
   copies `tools`, `managedModels`, `reasoningEfforts`,
   `replyWaitMinutes`, `local`, `customHeaders`, `url`, `apiKeyEnv`,
   `catalog`, `key`, `model` and `provider`. It does not copy
   `localConcurrency` (`openai-compat.ts:180-212`).
2. The registry makes each instance from the decoded config
   (`server/harness/registry.ts:257`, `:261-266`), and `create` reads
   that config (`openai-compat.ts:231-232`).
3. So `config.localConcurrency` is always `undefined` at
   `openai-compat.ts:477`, and each local origin keeps one slot.
4. The new tests call `localServerTurn` directly
   (`local-server-queue.test.ts:5-42`). No test goes from a saved config
   to the line.
5. No route and no window writes the field. Only the files in
   `server/drivers/` name it (`git grep` at `741b0e8684`).

Two more limits, from the code. They have no effect while the decode
drops the field:

- The key of the line is still the URL origin, and the map is still
  module state (`local-server-queue.ts:11-15`). Two instances with one
  origin and two values share one `running` count. Each request compares
  that count with the value of its own instance. So an instance with 4
  can fill four slots of a server that another instance gave 1.
- Nothing checks the value. A fraction such as 2.5 gives 3 slots
  (`:25`).

**Streamed reasoning details (`c35180ff2f`).** For this file:

1. The stream reader calls `details.add(delta?.reasoning_details, true)`
   (`openai-chat.ts:355`). The JSON reader calls it with no flag
   (`:307-308`), so a reply that came as one JSON body keeps its blocks
   as they came (test `server/drivers/openai-chat-protocol.test.ts:221-226`).
2. The size bound did not change. `add` counts the JSON of each delta
   before it joins the fragments (`openai-chat-protocol.ts:99-100`). So the
   limit of 4,000,000 characters still counts the type, the format and
   the index that each delta repeats (`:17-19`). Section 3.5 stays true.
3. The comment of the class links an upstream issue:
   `https://github.com/OpenRouterTeam/ai-sdk-provider/issues/519`
   (`:88-89`).

## Changes up to `551b3a887f` (v0.1.199 and after)

Batch 25 read two commits of `741b0e8684..551b3a887f` that change the
chat driver: `9ad7c8677e` and then `37e62952ef`. `551b3a887f` is the
upstream `main` of 2026-12-08. The tag v0.1.199 (`e096d48b4c`) contains
both commits. Each line number in this section is at `551b3a887f`. The
tool loop parts of both commits are in
[`chat-driver-tool-calls.md`](chat-driver-tool-calls.md), "Changes up to
`551b3a887f` (v0.1.199 and after)". This section has the parts that touch
the start of a request, the end of a turn and the events. It changes only
the cites that it names.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| On the first turn of a bot, a hosted model waits at most 3 s for the servers that start, before its first request | `37e62952ef` | v0.1.199 | `server/drivers/openai-chat.ts:566-568`, `server/drivers/chat-mcp-tools.ts:94`, `:114-118`, `:814` | Changes up to `54a74441f` step 10 |
| The servers that the bot listed last turn keep their order in the tool list, so the start of the request stays the same | `37e62952ef` | v0.1.199 | `openai-chat.ts:181`, `:876`, `server/mcp-tool-menu.ts:27-29`, `:67-72` | Changes up to `54a74441f` step 10 |
| `runtime.error` has `refusedAfterReply` in place of `blockedAfterReply` | `9ad7c8677e` | v0.1.199 | `openai-chat.ts:893-894`, `packages/phone-protocol/src/runtime-events.ts:215-218` | 3.12, 4 |
| A Stop aborts the in-process tool calls of the built-in servers. The agents server does not get the signal | `37e62952ef` | v0.1.199 | `server/drivers/chat-direct-mcp.ts:66-70`, `:181-183`, `server/drivers/agents-mcp.ts:26` | 3.11 |

**The wait before the first request.** The mount options now have three
parts (`openai-chat.ts:566-568`):

1. `pinnedServers` is the ordered list of the servers that this key
   listed last turn. The key is `turn.botId ?? turn.threadId` (`:472`).
2. With a list, the driver waits for those servers, as before. They are
   also `pinned`, so the menu lists them first, in that order.
3. With no list, the driver sets `graceMs` to 3,000. The first request
   then waits until the other servers settle, or 3 s pass, or the turn
   stops (`chat-mcp-tools.ts:114-118`, `:814`).
4. A local model still waits for every server.

The commit message says that this lists "what starts quickly ... from
step one again". The cost is a wait of at most 3 s before the first
token on the first turn of a bot. The comments say "a conversation's
first turn", but the key is the bot. So a second conversation of the
same bot gets no grace, and it gets the servers and the order of the
first one. Inferred from the code. Section 5 of `changelog.md`: "One slow
or stuck part blocks all the others". The wait now has a bound of 3 s.

**The pinned order.** At the end of a turn the driver keeps the servers
that the turn listed, in order (`openai-chat.ts:876`). The menu sorts
the servers that are not core first by this order, then by the rank of
use, then by size (`server/mcp-tool-menu.ts:67-72`). The option comment
says that this stops a change of use from reordering the tools "and
invalidate the prompt cache" (`mcp-tool-menu.ts:27-28`). Section 5 of
`changelog.md`: "The size of the tool list of one turn".

**The end of a turn.** `runtime.error` now has `partial: true` for each
`tool_error` stop. `refusedAfterReply: true` comes with it only in one
case. Each failed call was a refusal of the gate, and the reply came in
the message of the refused call (`openai-chat.ts:893-894`). A refusal of the gate is a
block of the safety floor, or a person's "no" on a card
(`openai-chat.ts:849`). The event comment says that such a run
"completes, partly done" (`runtime-events.ts:215-218`). The routine side
belongs to the limits reader.

**A Stop.** A Stop aborts the signal of the turn, as before. An
in-process client aborts each call in flight when it closes
(`chat-direct-mcp.ts:66-70`). A harness call gets the signal on its fetch
(`server/harness-mcp-request.ts:66`, `:99`). The agents handler takes no
signal (`agents-mcp.ts:26`). So the agents work continues after the turn
ends. See open risk 1 in
[`chat-driver-tool-calls.md`](chat-driver-tool-calls.md).

**Not in this range.** The commit message of `37e62952ef` names a
"micro-compaction" of the replay. The same pull request removed it before
the merge: "replay is append-only again". The replay files did not change
in this range. The prompt change of the commit (`server/system-prompt.ts`,
`server/index.ts:8216`) is for the prompt reader.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

Batch 26 read two commits of `551b3a887f..3597bf62b6` that change the
stream of a Claude turn: `c699f80144` and then `3ae5232968`. `3597bf62b6`
is the tag v0.1.201 (2026-12-10). The tag v0.1.200 (`a475ee0999`) has
only `c699f80144`. Each line number in this section is at `3597bf62b6`.
The chat driver (`openai-chat.ts`, `bus.ts`) has no change in this
range. These commits change the Claude driver and the host, and so they
change section 3.14 and section 4. The turn facts of `3ae5232968` belong
to the turn-lifecycle reader. One more commit, `c449571814` of the
generic service, changes which servers get local-model handling. See "A
local model is an address, not a name" below.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A frame of a sub-agent (a frame with `parent_tool_use_id`) of type `assistant`, `user`, `stream_event`, `system` or `result` does not reach the events of the parent turn. The native log still keeps it | `c699f80144` (rule), `3ae5232968` (now routes it) | v0.1.200, v0.1.201 | `server/drivers/claude.ts:1157-1161` | 3.14 |
| The sign-in recovery and the refusal reader run after that check. So a child's "Not logged in" does not start the sign-in recovery of the parent. Before, they read each frame first | `c699f80144` (moved them), `3ae5232968` (keeps the order for routed frames) | v0.1.200 | `claude.ts:1163-1164` | 3.14 |
| Three new events: `subagent.started`, `subagent.updated` and `subagent.completed` | `3ae5232968` | v0.1.201 | `packages/phone-protocol/src/runtime-events.ts:140-158`, `packages/phone-protocol/src/subagents.ts:1-30`, `server/thread-events.ts:125-130`, `:206-212` | 4 |
| The host makes one message of kind `subagent` for each child and patches it for each event | `3ae5232968` | v0.1.201 | `server/host/subagent-messages.ts:44-115`, `server/index.ts:6223` | 3.14 |
| The host redacts each `subagent.*` event before it goes to the clients | `3ae5232968` | v0.1.201 | `server/harness/public-reply.ts:14` | 3.14 |
| The child's live text goes out as `subagent.updated` with `liveText`, the whole text up to now. It is not a `content.delta` | `3ae5232968` | v0.1.201 | `server/drivers/claude-subagents.ts:112-116`, `:135-137` | 3.14, 4 |
| Only the `claudeAgent` engine says that it has sub-agents | `3ae5232968` | v0.1.201 | `server/runtime/capabilities.ts:66` | 4 |

**The problem before `c699f80144`.** The Claude CLI puts
`parent_tool_use_id` on each frame of a sub-agent. Before the fix, only
a `stream_event` frame of a child stopped early (`if
(o.parent_tool_use_id) break;`, at `c699f80144^`). A complete
`assistant` frame of a child became an `item.completed` of the parent.
So the child's report became a reply of the bot. A `result` frame had
no check for a child (`claude.ts:1298-1345` at `c699f80144^`). The
sign-in recovery and the refusal reader read each frame, also a frame of
a child, before any other step (`claude.ts:1149-1150` at `c699f80144^`).
The release note of v0.1.200 says: "keep subagent transcripts out of parent
chats" (#9112). The driver test sends five long child reports and one
late report. It expects one reply only, "hello from fake claude"
(`server/drivers/claude-subagent.test.ts`, 62 lines). Section 5 of
`changelog.md`: "The same work done or delivered two times, or lost",
and "Sign-in to an engine, and engine CLIs that change".

**The path of a frame now** (`claude.ts:1155-1176`):

1. The driver writes each frame to the native log first (`:1157`).
2. A frame with `parent_tool_use_id` and of type `assistant`, `user`,
   `stream_event`, `system` or `result` stops here (`:1158-1161`):
   1. A `user` frame goes to `handleClaudeUserFrame`. It finds the child
      that owns each `tool_result` and updates the child's row. It sends
      no `item.completed` of the parent for a child frame
      (`claude-subagents.ts:157-162`).
   2. Another type goes to `claudeSubagentFrame`, but not after a Stop
      (`claude.ts:1160`).
3. Then the sign-in recovery and the refusal reader read the frame
   (`:1163-1164`).
4. After a Stop, the driver drops `assistant` and `stream_event` frames
   (`:1170-1173`).
5. `claudeSubagentFrame` takes the other frames of a known child, for
   example `tool_progress` (`:1174`). It returns `false` only for a frame
   with no parent and for a `tool_progress` of an unknown child
   (`claude-subagents.ts:129-133`). So a frame of an unknown child is
   dropped, but its heartbeat still becomes the parent's `item.updated`
   (`claude.ts:1293-1296`).

**Where a child comes from.** Each `tool_use` of the parent named
`Agent` or `Task` starts a child. The child's id is the id of that tool
call (`claude.ts:1269`, `claude-subagents.ts:33-49`). The parent still
sends `item.started` for the call, so the person sees the step
(`claude.ts:1268`). A child's own `Agent` call makes a sibling row under
the same step (`claude-subagents.ts:70-75`).

**The events of a child** (`claude-subagents.ts:60-125`):

1. `subagent.started` has the description, the type, the model and a
   preview of the prompt (`:42-47`). Each text is redacted and cut to
   100 or 200 characters (`:14-16`).
2. A complete `assistant` frame of the child sends `subagent.updated`
   with its text and tool entries, its model and its usage (`:60-86`).
   `liveText: ""` clears the live text (`:84`).
3. A `text_delta` of the child sends `subagent.updated` with
   `liveText`. `liveText` is the whole text since the last complete
   frame, not the new part (`:112-116`).
4. A `tool_result` for the child's own call sends `subagent.completed`,
   `done` or `failed` (`:93-101`). An API error of the child sends
   `failed` (`:87-90`).
5. At the end of the turn, `settle` sends `failed` for each child that
   still runs (`:118-125`, called at `claude.ts:1125`).

**The host** (`server/host/subagent-messages.ts`):

1. It is its own listener on the bus (`server/index.ts:6223`). The
   listener drops events of retired or cancelled turns, but not
   `subagent.completed` and `turn.completed` (`subagent-messages.ts:64-65`).
2. `subagent.started` appends a message `{ role: "bot", kind:
   "subagent" }` with the turn id (`:74-88`).
3. `subagent.updated` patches the row. It merges tool entries by id,
   keeps the last 500 entries and adds the usage (`:7`, `:25-42`,
   `:90-101`). The patch redacts the whole record (`:52-54`).
4. `turn.completed` marks each row of the turn that still runs as
   `failed` (`:66-72`). At a start of the server, each row that still
   runs becomes `failed` (`:106-111`, `server/message-db.ts:469`).
5. The main fold of the host sends each event to the clients through
   `publicReplyEvent` (`index.ts:6284-6285`). That function redacts a
   `subagent.*` event (`public-reply.ts:14`). A `content.delta` still
   goes out as the engine wrote it (`public-reply.ts:3`).
6. For a goal coordinator turn, the fold does not send `subagent.*`
   events to the clients (`index.ts:6264`). But the listener of step 1
   has no such check. It still appends and patches the row, and the
   store sends each new or patched row to the clients
   (`index.ts:4471-4476`). Inferred from the code. No test was read for
   this case.

**The cost of the live text of a child.** The bus joins only
`content.delta` events for 50 ms (`server/harness/bus.ts:159-167`). It
writes each other event to the event log of the thread, redacted
(`bus.ts:202-214`). So each `text_delta` of a child does these things:

1. One `subagent.updated` with the whole text up to now
   (`claude-subagents.ts:112-116`).
2. One line in the event log with that whole text (`bus.ts:211-214`).
3. One search through all messages of the thread
   (`subagent-messages.ts:49-50`).
4. One redaction of the whole record and one SQLite update
   (`subagent-messages.ts:52-54`, `server/store.ts:1215-1222`).
5. One `message.patch` to each client (`store.ts:1227`) and one
   `runtime` event to each client (`index.ts:6285`).

The bytes written grow with the square of the length of the child's
text. Inferred from the code. Nobody measured it. When the queue of the
log is full, the bus drops the log line of an event that is not
terminal (`bus.ts:215-217`). The listeners still get the event
(`bus.ts:202-205`). So the text of a child can push the log lines of
other events out of the event log.

**Two small facts.**

- A child's `compact_boundary` now returns at `claude.ts:1161`. So the
  check `if (!o.parent_tool_use_id)` at `:1215` never sees a child frame.
- The usage of a child goes only to its row (`claude-subagents.ts:18-22`,
  `subagent-messages.ts:16-23`). It is not a `thread.token-usage.updated`
  of the parent. Whether the parent's `result` (cost and usage) includes
  the tokens of the children is not verified.
- The parent merges the usage of one model call by its message id
  (`itemId`, `claude.ts:1272-1276`, `runtime-events.ts:222-223`). The
  child path adds the usage of each `assistant` frame with no such key
  (`claude-subagents.ts:78`, `subagent-messages.ts:16-23`, `:98`). If the
  CLI sends one call in more than one frame, the usage of the row is too
  high. Not verified.

**A local model is an address, not a name** (`c449571814`, v0.1.200,
from the engines reader of this batch).

1. `onThisNetwork` gives true for a loopback host and for a `.local`
   name (`server/drivers/openai-compat.ts:37`). For other hosts it gives
   true only when the host is a literal IP address in `10.*`,
   `192.168.*`, `172.16-31.*` or IPv6 `fc`/`fd` (`:39-40`).
2. Before, the check compared the start of the host name. So a public
   name such as `10.example.com` counted as a server on this network.
   The test now has `10.example.com`, `192.168.1.20.example.com` and
   `172.20.example.com` as false
   (`server/drivers/openai-compat-idle.test.ts:121`).
3. `servesLocalModel` calls `onThisNetwork` (`openai-compat.ts:134-136`).
   So such a public name no longer gets the options of `:482`:
   `livenessEveryMs` (the liveness probe) and `localModel` (the room in
   the window and the one-slot queue of the local server). The commit message says that such a server
   also lost its request timeouts before.
4. The body field `chat_template_kwargs` (`preserve_thinking`) uses
   `onThisNetwork` too. It is now at `:475`.
5. `decodeConfig` still drops `localConcurrency` (`:185-218`). `:482`
   still reads it. So each local origin still keeps one slot.

**Lines of older sections that moved in this range:**

| Cite at `551b3a887f` (section) | At `3597bf62b6` |
|---|---|
| `runtime-events.ts:215-218` (section "Changes up to `551b3a887f`", 4) | `:236-238` |
| `server/drivers/claude.ts:1644`, `:1648` (section "Changes up to `68e42e6e61`", item 2) | `:1643`, `:1647` |
| `chat-mcp-tools.ts:114-118`, `:94` | No change |
| `chat-mcp-tools.ts:814` (section "Changes up to `551b3a887f`") | `:824` (`181d94661c`, see [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md)) |
| `index.ts:6256-6840` (3.14, the listener) | `:6224-6794` |
| `index.ts:6311-6316` (3.14, to all clients) | `:6284-6285` |
| `index.ts:6618-6624`, `:6626`, `:6637-6642` (3.14) | `:6574`, `:6578`, `:6589` (first line of each) |
| `openai-compat.ts:466` (`onThisNetwork` in the body, table after "Changes up to `54a74441f`") | `:475` |
| `openai-compat.ts:121-124`, `:180-212`, `:477` (section "Changes up to `741b0e8684`") | `:126-129`, `:185-218`, `:482` |

The other cites of `index.ts` in this file are not checked at
`3597bf62b6`. `index.ts` changed in 445 lines in this range.

**Not verified in the update to `3597bf62b6`:**

- Whether the Claude CLI sends `rate_limit_event` or another frame type
  outside the list of `claude.ts:1158` with `parent_tool_use_id`. Such a
  frame still reaches the sign-in recovery and the refusal reader
  (`:1163-1164`).
- How the window shows a `subagent` row, or the badge of running
  children. That is UI code (`src/`), not read.
- Whether a person in a room sees the rows of a goal coordinator's
  children. Step 6 of "The host" is inferred. The `item.started` of the
  parent's `Agent` call, with a preview of the prompt, is not filtered
  for a coordinator turn either (`claude.ts:1268`, `index.ts:6244-6264`).
- Whether the CLI sends one model call of a child in more than one
  `assistant` frame.
- The size of the cost of the live text of a child.

## 2. Files read completely

Seven subagents read these files, each line. The main session then
checked the key findings against the code. It read these ranges a second
time:

- `chat.ts:236-456`, `:512-530`, `:636-760`, `:880-970`
- `retry.ts:60-70`, `:216-258`
- `compat.ts:17-28`, `:419-440`
- `responses.ts:250-270`
- `bus.ts:15-50`, `:101-170`, and `server/harness/public-reply.ts` (all)
- `index.ts:6286-6296`, `:6616-6642`
- `live-reply.ts:83-123`, `:178-186`, `:230-242`
- `src/state/turn-status.ts:66-70`, `src/lib/activity-runs.ts:1-60`,
  `src/components/StatusActivityRow.tsx` (all)
- `server/first-reply-rescue.ts:9-24`, `server/room-turn-timeout.ts:9-12`
- `docs/verification/chat-ui.md:214-224`
- the tests `openai-chat-stream-retry.test.ts:58-70` and
  `openai-compat.test.ts:1178-1230`

**The streaming core** (in `server/drivers/`): `openai-chat.ts` (999, 957
at `54a74441f`, 956 at `eb9059671`, 992 at `26a102f16`, the diff of the
range read in full; 995 at `741b0e8684`, the diff of batch 24 and lines
160-182, 214-240, 296-360 read, and 995 at `551b3a887f`, the diffs of
`9ad7c8677e` and `37e62952ef` and lines 176-184, 468-474, 560-572 and
704-900 read), `openai-chat-fetch.ts` (24), `openai-chat-protocol.ts`
(188, 230 at `54a74441f`; 243 at `741b0e8684`, lines 1-30 and 80-120
read),
`openai-chat-refusals.ts` (119), `chat-text-tool-calls.ts` (164, the diff
of the range read), `chat-context-room.ts` (118, new in v0.1.194, all
read), `local-server-queue.ts` (40, new in v0.1.194, all read; 45 at
`741b0e8684`, all read),
`chat-announcement.ts` (42), `runtime-notice-error.ts` (15).

**Retry and errors:** `server/drivers/retry.ts` (258, 271 at `54a74441f`),
`server/drivers/engine-errors.ts` (234), `server/drivers/chat-size-limit.ts`
(148, 161 at `54a74441f`), `server/drivers/session-idle.ts` (239), `server/chat-notices.ts`
(209, 225 at `68e42e6e61`), `server/key-rejections.ts` (47), `server/turn-continuation.ts` (88),
`server/turn-outcome.ts` (157), `shared/provider-safety.ts` (7),
`shared/request-too-large.ts` (13).

**The services** (in `server/drivers/`): `openai-compat.ts` (456, 486 at
`54a74441f`, 494 at `eb9059671`; 498 at `741b0e8684`, lines 100-140,
180-236 and 425-490 read),
`openai-responses.ts` (282), `ollama.ts` (187), `ollama-context.ts` (142),
`groq.ts` (103), `cerebras.ts` (106), `mistral.ts` (120), `minimax.ts`
(168), `modelgo.ts` (123), `meta.ts` (121), `greenference.ts` (124),
`grok.ts` (64), `openrouter-free.ts` (139, 162 at `eb9059671`).
`openai-chat-fetch.ts` (24 at `eb9059671`) and
`server/context-budget.ts` (lines 1-25 at `eb9059671`) were read for
the update to v0.1.193.

**The contract, the callers and the docs:** `server/contracts.ts` (663),
`packages/phone-protocol/src/runtime-events.ts` (213),
`server/runtime/capabilities.ts` (66), `server/first-reply-rescue.ts`
(175), `server/room-turn-timeout.ts` (189), `server/harness/bus.ts` (312),
`server/harness/public-reply.ts` (17, now 18 at `3597bf62b6`), `docs/custom-engines.md` (235),
`docs/verification/openai-tools.md` (212),
`docs/verification/provider-recovery.md` (129).

**The tests:** in `server/drivers/`: `retry.test.ts` (224),
`retry-delay.test.ts` (55), `engine-errors.test.ts` (329),
`runtime-notice-error.test.ts` (72), `openai-chat.test.ts` (1160),
`openai-chat-stream-retry.test.ts` (135), `openai-chat-protocol.test.ts`
(252; 286 at `741b0e8684`, lines 205-265 read), `local-server-queue.test.ts`
(43, new after v0.1.198, all read), `openai-responses.test.ts` (658), `openai-compat.test.ts` (1336),
`openai-compat-reasoning.test.ts` (91), `openai-compat-idle.test.ts` (122),
`openai-compat-reply-wait.test.ts` (28), `openai-context-window.test.ts`
(96), `ollama.test.ts` (537), `ollama-context.test.ts` (299). Also
`server/turn-outcome.test.ts` (181), and the helpers in `server/testing/`:
`fake-openai-live.ts` (247) and its test (175), `sse.ts` (101),
`stream-script.ts` (72).

**The UI:** `src/state/live-reply.ts` (370) and its test (322),
`src/state/turn-status.ts` (123) and its test (112),
`src/components/ChatView.live-reply.test.ts` (211),
`ChatView.live-status.test.ts` (244), `GroupView.live-reply.test.ts` (68),
`TurnPresence.tsx` (256), `RoomTextMessage.tsx` (245),
`SidebarWorkingStep.tsx` (39), `PartlyDoneRow.tsx` (23),
`CancelledTurnRow.tsx` (31), `InspectorPanel.tsx` (270), `ActivityPanel.tsx`
(185), `StatusActivityRow.tsx` (39), all in `src/components/`. In `src/lib/`:
`live-activity.ts` (209), `friendly-activity.ts` (54), `failed-turn.ts`
(51), `stop-turn.ts` (106), `turn-tail.ts` (29), `inspector.ts` (197).
Also `shared/client-cancel.ts` (79), `shared/failed-turn.ts` (1),
`shared/runtime-events.ts` (1).

**Read in ranges only:**

- `server/index.ts` (15,276): 1470-1500, 2225-2330, 4225-4250, 4920-5060,
  5190-5260, 6250-6840, 7000-7060, 7700-7740, 8290-8379, 8595-8660,
  8735-8760, 9870-9890, 10080-10259, 11765-11790, 14726-14765.
- `server/turn-watchdog.ts`: 40-75.
- `src/components/ChatView.tsx` (1227): 150-459, 600-744, 815-934,
  1110-1189. `ChatMarkdown.tsx` (983): 855-983. `GroupView.tsx` (989):
  705-729, 915-944. `MessageActions.tsx` (316): 70-81, 215-229.
  `NowCard.tsx` (71): 47-71.
- `src/lib/live-events.ts` (413): 80-149. `src/lib/activity-runs.ts`:
  1-60. `src/state/store.tsx`: 2033-2045, 3145-3157.
- `src/locales/en.json`: the keys at 2603-2619, 2895-2911, 2934,
  2970-2977.
- `docs/verification/chat-ui.md` (359): 180-359. `DESIGN.md` (420):
  290-354.

## 3. How it works

### 3.1 The start of a turn

1. The host calls `adapter.sendTurn(input)` (`index.ts:8326-8355`). The
   input has the thread, the text, the model, and the earlier messages as
   `transcript` (`server/contracts.ts:161-162`). Chat drivers get the
   conversation this way because they keep no session
   (`server/runtime/capabilities.ts:15`, `:40-48`). Update (v0.1.190):
   the OpenAI-style driver no longer sends the transcript as text only. It
   replays each earlier user message as first sent, and for the same model
   each kept turn as sent, with its tool calls and results
   (`server/drivers/openai-chat-replay.ts:78-92`,
   `server/contracts.ts:171`). See "Changes up to `54a74441f`".
2. `sendTurn` refuses at once, with no event, when there is no key or when
   a turn already runs on the thread: `"a turn is already running on this
   thread"` (`chat.ts:517-518`). The host then saves a failure row itself
   (see `turn-flow-comparison.md` section 2).
3. It makes the turn id and a new `AbortController` for the turn. It also
   makes the list of secrets to hide (`chat.ts:519-536`). The list has the
   API key. It also has each environment value of an integration whose name
   has `key`, `token`, `password`, `secret` or `authorization`. A value
   goes on the list only if it has 8 or more characters. Update
   (v0.1.190): the list also has the secret custom header values of the
   connection, static and resolved, of 8 or more characters
   (`chat.ts:467-480`, `server/drivers/openai-compat-headers.ts:275-294`).
4. It returns `{ turnId }` at once. The turn runs on in the background
   (`chat.ts:930`).
5. It emits `turn.started` (`chat.ts:581`) and `session.started { sessionId:
   null, model }` (`chat.ts:609`).

### 3.2 The request

`completeOn` (`chat.ts:252-296`) sends one request:

1. It starts the idle timer (section 3.6) before anything else
   (`chat.ts:262-271`). So the timer also covers the wait for the model and
   for the first byte.
2. It joins the turn's abort signal and the idle timer's signal into one
   signal with `AbortSignal.any` (`chat.ts:275-277`). A test checks that
   this happens one time for each request (`openai-compat.test.ts:529`).
3. It builds the body with the service's own `requestBody` function
   (`chat.ts:280`). For the generic service it is (`compat.ts:419-430`):

   ```json
   { "model": "...", "messages": [...], "stream": true,
     "stream_options": { "include_usage": true } }
   ```

   plus the reasoning effort when the person chose one. The comment says
   "Local servers (oMLX in particular) emit stream usage only with
   stream_options.include_usage" (`openai-compat.test.ts:761`).
4. It sends `POST <address>/chat/completions` with the headers
   `authorization: Bearer <key>` and `content-type: application/json`
   (`chat.ts:289-296`). When a message has an image, the request refuses
   redirects (`redirect: "error"`). Update (v0.1.190): the headers are the
   custom request headers of the connection first, then `authorization`
   and `content-type`. The request also refuses redirects when it sends
   any custom header (`chat.ts:245-252`).
5. When the timeout is longer than 300 s, it uses its own HTTP agent with
   no header or body limit (`fetchPastLimit`). The reason: Node's `fetch`
   (undici 7.29 in Electron 43, 8.9 in Node 26) fails a request after 300 s
   with no bytes (`openai-chat-fetch.ts:3-12`).

### 3.3 An HTTP error

When the status is not 2xx (`chat.ts:297-312`):

1. The driver reads the body as text. A failure to read gives `""`.
2. It builds the message `<label> HTTP <status>: <detail>`. The label is the
   service name, or `upstream` for a generic address. The detail is the
   service's own message, cut to 500 characters, with ` (<code>)` when the
   body has a code (`refusals.ts:25-33`).
3. It then looks for a special case, in this order:
   1. a sentence of the service's own (`plainRefusal`, for example
      ModelGo's "balance has run out", `modelgo.ts:45-50`)
   2. a refused route (section 3.10)
   3. a rejected key (`rejectsKey`). The driver then marks the key as
      rejected.
   4. a request that is too large
   5. a refused `tools` parameter
   6. a refused tool call
   7. a refused replay of reasoning text

   Anything else is a plain error. Update (v0.1.186): anything else is a
   `ChatHttpError` with a field `status` (`chat.ts:305`). The message is
   the same. The retry classifier does not read `status` (section 3.8).
4. A 2xx answer marks the key as accepted (`chat.ts:313`).

The driver keeps the rejected key in memory only, as the address and the first 32
hex characters of the SHA-256 of the key. The key itself is never stored
(`server/key-rejections.ts:1-10`). A restart forgets it.

### 3.4 Reading the stream

`chat.ts:361-448`:

1. No body: an error (`chat.ts:361-363`).
2. A loop reads the body piece by piece. For each piece:
   1. Reset the idle timer (`chat.ts:433`).
   2. Decode the bytes as UTF-8 and add them to a buffer.
   3. If the buffer is longer than 2,000,000 characters, stop with
      `"provider stream frame exceeded the size limit"` (`chat.ts:434`).
   4. Take each complete line (up to `\n`) off the buffer, trim it (so
      `\r\n` also works) and read it (`chat.ts:436-441`).
3. Reading one line (`sseData`, `refusals.ts:110-119`):
   - A line that starts with `error:` is an error. If its JSON has a number
     `code`, it is read as an HTTP error with that status. The comment:
     llama.cpp before b7200 (seen on b6500) refuses a streamed request with
     HTTP 200 and an `error:` event.
   - A line that starts with `data:` gives its text.
   - Any other line (`event:`, `id:`, a comment, a blank line) is skipped.
   - A `data:` field on more than one line is not joined. Each line is read
     as its own JSON.
4. Reading one chunk (`consumeDataLine`, `chat.ts:376-414`):
   1. `[DONE]` ends the stream.
   2. JSON that does not parse sets a flag "malformed frame", and the
      reader goes on (`chat.ts:383-386`). The turn fails later, at the end
      of the stream (`protocol.ts:162`). The reader ignores a part that
      does not parse at the very end of the stream. The comment calls it
      "an incomplete frame (stop, abort, drop), not a malformed one".
   3. An `error` field in the chunk is an error, also with HTTP 200. So is
      MiniMax's `base_resp.status_code` other than 0 (`refusals.ts:9-20`).
   4. Choice 0 is used: the choice with `index` 0 or with no `index`.
      Other choices are ignored (`chat.ts:390`).
   5. Tool-call fragments go to `ChatToolCalls` (section 3.5).
   6. The last `finish_reason` that is not empty is kept (`chat.ts:396`).
   7. Reasoning text is `delta.reasoning_content ?? delta.reasoning`. It is
      always kept for the next request of the same turn. It is shown only
      when the service's option `reasoning` is on (`chat.ts:397-401`).
   8. Answer text is `delta.content`, or what the service's `contentText`
      makes of it (Mistral can send a list of typed parts,
      `mistral.ts:41-46`).
   9. Reasoning goes out first, then the answer text (`chat.ts:403-410`).
   10. Usage is `chunk.usage`, or `chunk.x_groq.usage` for Groq. A later
       usage replaces an earlier one (`chat.ts:411-412`).
5. The end of the stream (`chat.ts:418-431`):
   1. Read what is left in the buffer as a last line.
   2. If that line is `data: [DONE]`, or a `finish_reason` came, the stream
      ended well. The comment: MiniMax's `api.minimax.io/v1` closes the
      connection after the `finish_reason` chunk and never sends `[DONE]`.
   3. If no choice came at all, try to read the rest of the buffer as one
      JSON error body. This catches a service that answers 200 with a JSON
      error and an event-stream content type (tests
      `openai-chat.test.ts:816-829`).
   4. Otherwise: `StreamTruncatedError("Stream ended before completion")`.
6. The reader is always cancelled at the end (`chat.ts:443-445`).
7. After the loop: if the turn was aborted, throw. If no choice came:
   `"provider returned no streaming completion choice"` (`chat.ts:446-447`).
8. A response with the type `application/json`, although streaming was
   asked for, is read as one JSON reply (`chat.ts:320-359`).

### 3.5 Tool-call fragments

A streamed tool call comes in fragments: the name and the arguments are cut
into pieces across chunks. `ChatToolCalls` joins them (`protocol.ts:79-188`):

- A fragment goes to the slot of its `index`. With no `index` (Gemini sends
  each call whole), it goes to the slot with the same `id`, or to a new
  slot (`protocol.ts:152-158`).
- `null` or `""` in a later fragment counts as "not sent", because
  DashScope/Qwen sends the id only in the first one (`protocol.ts:111-113`).
- A changed id is an error. A `type` other than `function` is an error.
- Limits: 32 calls in one reply, 256,000 characters of arguments in total,
  64 characters for a name, 4,000,000 characters of `reasoning_details`
  (`protocol.ts:14-18`).
- At the end, a `finish_reason` other than `null`, `tool_calls`,
  `function_call` or `stop` with calls (for example `length`) is "provider
  tool calls were truncated or malformed" (`protocol.ts:160-187`).

### 3.6 The idle timeout and the liveness probe

1. The idle timer is `setTimeout(timeoutMs)`. When it fires, it aborts the
   request with `"Streaming idle timeout elapsed"` (`chat.ts:264-269`).
2. It restarts on each piece of the body. So a slow reply that keeps
   sending is never stopped (test `openai-compat.test.ts:1232-1294`: three
   pieces 100 s apart pass a 180 s limit).
3. There is no limit on the total time of a reply.
4. The values are in section 3.9. Most services use 180 s. The xAI service uses
   120 s. Meta uses 600 s ("Muse reasons privately and streams nothing
   until it answers", `meta.ts:112-113`). The generic service takes
   `OPENMAUS_OPENAI_COMPAT_IDLE_TIMEOUT_MS` (1,000 to 2,147,483,647), or the
   per-connection setting `replyWaitMinutes` (a whole number from 1 to 60),
   which wins (`compat.ts:17-23`, `:107-113`, `:434`).
5. For a server on this computer or this network (loopback, `.local`,
   `10.*`, `192.168.*`, `172.16-31.*`, IPv6 `fc`/`fd`. Changed in
   v0.1.200: these ranges match only a literal address, not a name such
   as `10.example.com`, see "Changes up to `3597bf62b6`"), the driver also
   runs a **liveness probe**: each 30 s it asks `GET <address>/models`
   (`compat.ts:24-34`, `:435`, `chat.ts:239-250`).
   - Any HTTP answer, a 5xx too, resets the count of misses.
   - After 3 misses in a row, it stops the reply with the notice "The model
     server at <host> stopped answering, so the reply was stopped." (key
     `chat.notice.modelServerStoppedAnswering`).
   - This error is never retried (`chat.ts:726`).
   - So the probe does not stop a local model that is slow to send its
     first word, while the server still answers (test
     `openai-compat-idle.test.ts:95-113`).
   - The probe stops a server that froze soon, long before the idle limit
     (`:75-93`).
6. (changed in v0.1.194) For a local model, each request first waits for
   its turn at the local server: one request at a time for each URL
   origin, for all bots of the process (`server/drivers/local-server-queue.ts:4`,
   `:15-40` at `26a102f16`). The idle timer and the liveness probe start
   only after that wait, and the wait has no limit of its own
   (`server/drivers/openai-chat.ts:219-230` at `26a102f16`). See "Changes
   up to `26a102f16` (v0.1.195)". (Changed after v0.1.198.) The call is
   now `openai-chat.ts:222`, and it passes a slot count. The count never
   comes from the saved config. See "Changes up to `741b0e8684`".

### 3.7 From deltas to events

`chat.ts:636-680`:

1. For each attempt, the driver keeps two flags: `streamed` (any delta
   came, reasoning too) and `answerStreamed` (answer text came).
2. **Text held back for tool calls written as text.** This applies only
   to a local model with tools (`chat-text-tool-calls.ts:139-156`).
   (changed in v0.1.194) `TextCallHoldback.said()` gives the text that
   was already shown. A cut reply of a local model with tools keeps only
   that text (`server/drivers/chat-text-tool-calls.ts:159-161`,
   `server/drivers/openai-chat.ts:607` at `26a102f16`).
   - `TextCallHoldback` shows nothing while the reply starts with `{` or a
     backtick. Such a reply may be one tool call written as JSON.
   - It holds back a tail that may be the start of `<tool_call>` or
     `<function=`.
3. **Text held back for secrets.** `delta()` adds the new text to the
   text it held. It replaces each whole secret with `[redacted]`. Then it
   holds back the longest tail that could be the start of a secret. The comment: "A
   configured credential can straddle chunks: hold any suffix that could be
   its prefix" (`chat.ts:643-657`). Update (v0.1.186): the hold is now in
   `maskSecretHalves` (`halves.ts:1-13`) and in the class `MaskedDeltas`,
   with one held tail for each stream kind (`cut.ts:11-31`). Each attempt
   makes a new `MaskedDeltas` and starts it with the tail that a cut
   reply carried (`chat.ts:641-644`).
4. It emits `content.delta { streamKind, delta }` with the visible part
   (`chat.ts:656`).
5. After a good stream, it releases what was held and flushes both kinds
   (`chat.ts:666-679`). Update (v0.1.186): it flushes only when the reply
   does not continue (`chat.ts:667`). When the reply continues (step 9),
   the held tail goes into the next request. The driver computes it again
   from the full text, so a reply that came as one JSON body carries it
   too (`chat.ts:668`). A tail is never carried across any other end of a
   message: a tool round, a steer text, a nudge. `459da558f` carried it
   there, and the last characters of a message then went into the next
   message. `f909454a2` removed this in the same release.
6. Usage: the driver adds the round's usage to the turn's totals and emits
   `thread.token-usage.updated` with the totals and `contextTokens` = this
   round's input + output (`chat.ts:733-744`).
7. The reply text is the answer text. If the answer is empty and there is
   no tool call, the reasoning text becomes the reply (`chat.ts:746`, test
   `openai-compat.test.ts:597-638`).
8. If the reply is not empty: `item.completed { itemType: "assistant_text",
   text }` (`chat.ts:747`).
9. Then two checks: an empty reply with no tool call is `"provider returned
   an empty response"`, and a `finish_reason` other than `stop` is
   `"provider did not finish the response (<reason>)"` (`chat.ts:754-758`).
   These come after `item.completed`, so the window gets the reply and then
   an error for the same round.

   Update (v0.1.186), the flow of a reply with `finish_reason: "length"`
   (`chat.ts:665`, `:735-753`, `protocol.ts:22-47`):

   1. The driver continues the reply only when all of these are true:
      the finish reason is `length`, the answer text is not blank
      (reasoning text does not count), the model is not a local model with
      tools, and the turn used fewer than 8 continuations
      (`protocol.ts:28-31`). The comment for the local model: "a cut reply
      there may be half a call and stays a failure" (`protocol.ts:26-27`).
      (changed in v0.1.194) The local model with tools is still not
      continued, but its turn no longer fails at the first cut. It gets
      one recovery between two tool rounds: a shorter prompt, the note
      `CUT_OFF_NOTE` and `turn.retrying { reason: "context_full" }`. A
      second cut fails the turn with a plain message about the full
      window. See "Changes up to `26a102f16` (v0.1.195)".
   2. The driver does not send `item.completed` yet. The class
      `ContinuedReply` keeps the masked text of each piece
      (`cut.ts:35-45`, `chat.ts:590`, `:736-738`).
   3. It appends the cut text as an `assistant` message, then a `user`
      message `CUT_REPLY_NOTE`: `"[<product>: your reply was cut at the
      output limit. Continue exactly where you stopped.]"`
      (`protocol.ts:22`, `chat.ts:747-750`). Then it sends the next
      request.
   4. Each piece emits its own `content.delta` events and its own
      `thread.token-usage.updated` (`chat.ts:724-733`).
   5. The limit is 8 continuations for each turn, for all the replies of
      the turn together (`protocol.ts:23-24`). So one chain has at most 9
      requests.
   6. When the chain ends with `stop` or with tool calls, the driver sends
      one `item.completed` with the text of all pieces (`chat.ts:738`).
   7. At the limit, the item with all 9 pieces goes out, then the error
      `The reply was still cut at the output limit after 8 continuations;
      the turn was stopped.` (`protocol.ts:41-42`, test
      `openai-chat.test.ts:1376`). This error does not match `CAP_STOP`
      (`server/turn-continuation.ts:83`), so no handoff file is written.
   8. The order "item, then error" stays in four cases, because
      `answer.end()` (`chat.ts:738`) runs before the checks at
      `chat.ts:747` and `:751-752`: the limit, a local model with tools,
      a cut with reasoning text only (from the code, the test at
      `openai-chat.test.ts:1368` checks only the error), and a finish
      reason that is not `stop` or `length`.
      (changed in v0.1.194) For a local model with tools, the item of the
      shown text still goes out before the cut is handled
      (`server/drivers/openai-chat.ts:706`, `:708` at `26a102f16`). Then
      a retry with `context_full` follows, or, at the second cut, the
      error of `cutOffMessage` and not "provider did not finish the
      response (length)".

The bus of the server then joins the deltas of one stream that come
within 50 ms (`DELTA_MERGE_MS`, `bus.ts:116-126`). It sends a waiting delta
before any other event of the thread. This part belongs to gap 2 of
batch 2.

### 3.8 Retry

The decision is in the `catch` of each attempt (`chat.ts:681-731`). The
cases are tried in this order:

1. **Too many tools** (nothing streamed, no call handled, not aborted): list
   fewer tools, emit `runtime.notice`, then `turn.retrying { attempt: 1,
   delayMs: 0, reason: "tool_limit" }`, and send again.
2. **Reasoning replay refused** (nothing streamed): remove
   `reasoning_content` from all messages and send again, with no event.
3. **Request too large** (status 413, or a "too large" or
   `context_length_exceeded` body). The driver builds a smaller request
   (`chat-size-limit.ts:101-144`). It removes images first, then long tool
   output, then the oldest messages. It emits `turn.retrying { attempt:
   <count of resends>, delayMs: 0, reason: "request_too_large" }` and sends
   again. At
   most 1 resend, or 2 when the service gave its window size
   (`chat-size-limit.ts:50`). Update (v0.1.190): an earlier message that
   is an assistant tool call is dropped together with its tool results,
   and a tool result is never dropped alone (`chat-size-limit.ts:128-132`,
   `:139-140`). The driver also keeps the window of a llama.cpp refusal
   for the model (`chat.ts:633`). (changed in v0.1.194) For a local model,
   the driver also trims the prompt before each request, to keep room
   for the reply. The trim uses `smallerResend` with the option
   `newestLast`, so the tool output that the model has not read yet goes
   last (`server/drivers/openai-chat.ts:589-590`,
   `server/drivers/chat-size-limit.ts:136-148` at `26a102f16`). The
   resend after a refusal still uses the old order. See "Changes up to
   `26a102f16` (v0.1.195)".

   **Local server out of room** (changed in v0.1.194). At `26a102f16` the
   driver tries one more case after this one. A local server whose shared
   KV cache is full gets the same request again, at most 2 times in a
   round, with a backoff, and `turn.retrying { reason: "overloaded" }`.
   The driver does this only before answer text streams, and only when the
   prompt fits the window. The check reads
   the words of llama.cpp b12110 (`server/drivers/openai-chat.ts:655-662`,
   `server/drivers/chat-context-room.ts:57-62` at `26a102f16`).
4. **Tool call refused** (Groq `tool_use_failed`, oMLX `invalid_tool_call`
   or `incomplete_tool_call`): if no answer text streamed, `turn.retrying {
   reason: "tool_use_failed", delayMs: 0 }` and send again with no wait.
   Reasoning text alone does not stop this retry (test
   `openai-chat.test.ts:861-879`).
5. **Tools parameter refused**, when only the question tool was offered:
   drop the tools and send again, with no event.
6. **Backoff retry.** The driver gives up (throws) when any of these is
   true (`chat.ts:725-726`):
   - The service did not opt in (`retryScale` undefined), and the error is
     not a truncated stream.
   - The turn was aborted.
   - Any delta streamed in this attempt, reasoning too.
   - A tool call ran in this turn.
   - The error is the liveness notice.
   - Update (v0.1.190): the error is a `CustomHeaderError` (`chat.ts:660`).
     This is an eighth condition.
   - The error is not a truncated stream, and it is a protocol error or the
     classifier says it is not transient.
   - The attempt count is 2 or more.

   Otherwise: `delayMs = computeBackoff(attempt++)`, emit `turn.retrying {
   attempt, delayMs, reason }`, wait `delayMs * retryScale` in a wait that a
   Stop ends at once (`interruptibleDelay`), then send again
   (`chat.ts:727-730`).

   Update (v0.1.186): the gate is now `chat.ts:715`, and the wait is
   `chat.ts:716-719`. Two of the seven conditions changed:
   - "A tool call ran in this turn" now stops the retry only when the
     reason is not `stream_cut`.
   - "It is a protocol error" now stops the retry only when the reason is
     not `stream_cut`.

   The comment: "Never resend once this call streamed (the person already
   saw or heard it). A stream cut ran nothing upstream, so it resends after
   earlier tool rounds too (their results are in the request)"
   (`chat.ts:713`). `attempt` starts at 0 in each round (`chat.ts:634`), so
   a cut round after tool rounds has its own 3 requests. A round that
   streams only the fragments of a tool call sends no delta, so it can be
   sent again too. None of its calls ran. `a91ee14e1` first permitted a
   resend after streamed text too. `b0b545aa3` removed that in the same
   release: a resend would show the reply two times in the open bubble and
   read it two times aloud (commit message).

   | Error | A delta in this request | A tool ran earlier in the turn | Service with `retryScale` | Other services |
   |---|---|---|---|---|
   | `StreamTruncatedError` | no | no | retry, reason `stream_truncated` | retry |
   | `StreamTruncatedError` | no | yes | retry (new) | retry (new) |
   | `terminated` read error, or a chunk `streaming completion error: terminated` | no | any | retry (new), reason `stream_cut` | no retry |
   | Any of the above | yes | any | no retry | no retry |
   | HTTP 429, 503 and the other transient errors | no | yes | no retry | no retry |

   The new reason `stream_cut` is not in the list of reasons of the turn
   record (`server/perf/turn-record.ts:24-26`). The record writes it as
   `other`.

The numbers (`retry.ts:6-9`, `:225-229`):

- `RETRY_MAX_ATTEMPTS = 3`. The backoff retry and the tool-call retry share
  one counter, so together they send at most 3 requests. The other resends
  (too many tools, reasoning replay, request too large, tools parameter) do
  not use this counter. So one turn can send more than 3 requests.
  (changed in v0.1.194) The retry of a full local cache has its own
  counter, `busyRetries`, at most 2 in a round
  (`server/drivers/openai-chat.ts:587`, `:656` at `26a102f16`).
- Backoff bases 1 s, 3 s, 8 s, with ±25% random spread. Attempt 0 waits
  0.75-1.25 s, attempt 1 waits 2.25-3.75 s. The chat driver never reaches
  the 8 s step, because it stops at attempt 2.

Only `openai-compat` and `grok` set `retryScale` (`compat.ts:439`,
`grok.ts:55`). The value comes from a test environment variable
(`FAKE_OPENAI_COMPAT_RETRY_SCALE`, `FAKE_GROK_RETRY_SCALE`) and is 1 when it
is not set. So Groq, Cerebras, Mistral, MiniMax, ModelGo, Meta and
Greenference retry only a truncated stream, and never a 429 or a 5xx.

**The classifier** (`classifyError`, `retry.ts:188-214`) reads the error
message as text:

1. A safety block of the service ("blocked by our safety systems" and
   similar, `shared/provider-safety.ts:3`) is never retried, even inside a
   503.
2. The classifier reads the terminal words next (`retry.ts:60-76`):
   - `401`, `403`, "unauthorized", "invalid api key" give `auth`.
   - Usage-limit words, `402`, "quota", "billing", "subscription" give
     `quota`.
   - "model not found" gives `unknown_model`.
   - `400`, `422`, "malformed" give `invalid_request`.
   - `404` gives `not_found`.
   - "interrupted", "cancelled by user" give `interrupted`.

   Update (v0.1.190): the terminal patterns now read a masked text. When
   the text names a status as `HTTP NNN`, `(status NNN` or `API Error:
   NNN`, each other bare 400-404 or 422 becomes "?" (`retry.ts:110-117`,
   `:209`, `:219`). So a number such as `401` or `400` gives `auth` or
   `invalid_request` only when it is the named status, or when the text
   names no status. The words still decide.
3. Then it reads the HTTP status in the forms `HTTP 409`,
   `(status 409 ...)` or `API Error: 409` (`retry.ts:105`). 429 gives
   `rate_limited`, and 408 gives `timeout`. 409 gives `server_error` only at
   OpenAI's own address, because OpenAI's SDK retries a 409
   (`retry.ts:143-184`).
4. Then transient words: `429`, "rate limit", "overloaded", any number from
   500 to 599, "ECONNRESET", "fetch failed", "socket hang up", "timed out"
   (`retry.ts:34-46`). Update (v0.1.186): the last transient pattern gives
   `stream_cut` for "streaming completion error: terminated", a message
   that starts with "terminated", and "stream ended before completion"
   (`retry.ts:47-48`). The comment names undici as the source of the bare
   word "terminated" (`retry.ts:47`). It names no version.
5. Nothing matched: terminal, reason `unknown`.

The reason is a plain `string` (`retry.ts:31`). The values in the events
are listed in `server/perf/turn-record.ts:24-26`.

### 3.9 The services

All of these call `createOpenAIChatRuntime` and use `/chat/completions`.

| Service | File | Reasoning shown | `stream_options` | Idle limit | Retries a 429 or 5xx |
|---|---|---|---|---|---|
| Generic, OpenRouter, OpenAI, Gemini, local servers | `compat.ts` | yes | yes | 180 s, or 1-60 min | yes |
| Groq | `groq.ts` | yes, replayed as `reasoning` | no (usage in `x_groq.usage`) | 180 s | no |
| Cerebras | `cerebras.ts` | yes, replayed as `reasoning` | yes | 180 s | no |
| Mistral | `mistral.ts` | no | no | 180 s | no |
| MiniMax | `minimax.ts` | yes, with `reasoning_split: true` | yes | 180 s | no |
| ModelGo | `modelgo.ts` | yes | no | 180 s | no |
| Meta | `meta.ts` | yes | yes | 600 s | no |
| Greenference | `greenference.ts` | yes | no | 180 s | no |
| xAI | `grok.ts` | no | no | 120 s | yes |

`openrouter-free.ts` makes no runtime. It wraps the instance of the generic
service (`openrouter-free.ts:94-139`). A first turn with no model waits up
to 4 s for the model list. The wrapper changes each `runtime.error` message
into a plain sentence for credits, privacy, tools and the free-model
limit.

With no `reasoning` option (Mistral, xAI), the reasoning deltas of the
service are dropped with no notice (`chat.ts:399`).

Update (v0.1.186): a connection of the generic service with no key of its
own takes the workspace model and provider pin (`OPENAI_COMPAT_MODEL`,
`OPENAI_COMPAT_PROVIDER`) only when it has no address, or when its address
is the workspace address (`OPENAI_COMPAT_URL`, else
`https://openrouter.ai/api/v1`) (`server/credential-env.ts:70-74`,
`compat.ts:167`, `:180-186`). The list of instances uses the same rule
(`server/config.ts:1186-1187`). Before, an added server such as LM Studio
listed the workspace model as its default and sent it to a server that did
not have it. That server answered HTTP 400. The wrapper of
`openrouter-free.ts` is now at `openrouter-free.ts:118-152`.

### 3.10 The Responses API

OpenAI has a second API, `POST /responses`, with a different event format.
The reference uses it only in one case: at the address
`https://api.openai.com/v1`, when a reasoning model refuses tools on
`/chat/completions` (`responses.ts:35-70`). At any other address it sends
`reasoning_effort: "none"` on `/chat/completions` instead. A model only
moves forward (`chat` → `responses` → `chat-reasoning-off`), so the resend
cannot loop.

Update (v0.1.186): the driver keeps the route on which it sent the
request (`chat.ts:463`). When the service refuses and another turn already
moved the model to a later route, the driver sends again on that route and
does not fail (`chat.ts:471`). Before, the second turn failed with "This
model can only use tools through OpenAI's Responses API". One race stays,
from the code with no test: two turns that both get `summaries-refused`.
The second call of `advance` returns false (`responses.ts:54-57`), and
that turn fails.

The reader (`readResponsesStream`, `responses.ts:157-282`):

- `response.output_text.delta` and `response.refusal.delta` give
  `assistant_text`. `response.reasoning_summary_text.delta` gives
  `reasoning_text`.
- `response.completed` and `response.incomplete` end the stream. Update
  (v0.1.186): `response.incomplete` with the reason `max_output_tokens`
  gives `finishReason: "length"` (`responses.ts:242-247`), and the turn
  loop continues the reply as in section 3.7. `finish` adds each item of
  `response.output` that the stream did not finish, so the next request
  replays the cut message one time (`responses.ts:201-215`). A tool call
  cut in this way is still refused and does not run
  (`openai-responses.test.ts:584`).
- `response.failed` and `error` become an HTTP-like error: 429 for
  `rate_limit_exceeded`, 500 for `server_error`, else 400.
- Tool calls come whole, from `response.output_item.done`.
- Frame limit 16,000,000 characters, because `response.created` repeats
  the instructions and the tools.
- An early end is a protocol error, `"Stream ended before completion"`
  (`responses.ts:257`), not `StreamTruncatedError`. So a cut Responses
  stream is never retried, while a cut chat stream is. Update (v0.1.186):
  the error is now at `responses.ts:265`. The classifier reads its words
  as `stream_cut` (`retry.ts:48`), and the gate lets a protocol error
  with that reason through (`chat.ts:715`). So a cut Responses stream
  with no delta is now sent again. Only the generic service uses this
  route, and it sets `retryScale` (`compat.ts:440`). This is from the
  code: the one test of a cut Responses stream sends a delta first
  (`openai-responses.test.ts:665-670`).

Our plan does not have this API (section 7).

### 3.11 Stop (abort)

1. The person presses Stop. The window calls `stopLiveReply` (later deltas
   are ignored) and `POST /api/bots/:id/requests/:requestId/interrupt`
   (`src/lib/stop-turn.ts:70`, `index.ts:14730-14754`).
2. The host calls `adapter.interruptTurn(threadId)` with no turn id
   (`index.ts:2229-2245`).
3. The driver aborts the turn's controller and waits until the turn is over
   (`chat.ts:961-966`). There is no limit on this wait.
4. The request, the read and the backoff wait all stop at once.
5. The turn's `catch` sets `stopReason = "interrupted"` (`chat.ts:887-890`).
6. No `runtime.error` is sent, unless the tools could not be closed
   (`chat.ts:904`). (changed in v0.1.199) Some built-in servers now run in
   the server process. An agents call there does not stop at a Stop.
   See "Changes up to `551b3a887f` (v0.1.199 and after)".
7. No `item.completed` is sent for the partial text. The tail held back for
   secrets is never sent. Update (v0.1.186): this is still true for one
   reply. In a chain of continued pieces (section 3.7), the `finally`
   block calls `answer.end()` (`chat.ts:889`). It sends one
   `item.completed` with the pieces that finished, with no mark, before
   `runtime.error` (`chat.ts:904`). The piece that was streaming is not in
   it. The test `openai-chat.test.ts:1350` covers a failure in the chain.
   No test covers a Stop in the chain.
8. `turn.completed { ok: false, stopReason: "interrupted" }` (`chat.ts:923`).
9. If the person sent a message during the turn that the model did not
   read, `runtime.notice` with `chat.notice.unreadMessage` comes before it
   (`chat.ts:903`).

### 3.12 The end of a turn

`chat.ts:887-927`:

1. On an error, `failure` is the redacted message, cut to 2,000
   characters.
2. The driver sends `runtime.error` when there is a failure and the turn
   was not aborted. It also sends it after a Stop when the tools could not
   be closed (`chat.ts:904`):

   ```json
   { "type": "runtime.error", "message": "...", "text": { "key": "..." },
     "terminal": true, "partial": true }
   ```

   `message` is the raw line for a generic address, else a plain sentence
   (`plainFailure`, `server/drivers/engine-errors.ts:212-215`). `text` is
   there only for a notice error. `terminal` is `!aborted`. So it is false
   only after a Stop with a failed tool cleanup. `partial` is there only for `stopReason: "tool_error"`.
   Update (v0.1.186): `blockedAfterReply: true` comes with `partial` when
   each failed call of the last tool rounds was a block of the safety
   floor after the bot gave its answer text (`chat.ts:761`, `:904`,
   `events.ts:205-207`). A routine run then ends as partly done
   (`server/routines.ts:1293`). (changed in v0.1.199) The field is now
   `refusedAfterReply`. A person's "no" on a card counts too, and only a
   reply in the message of the refused call counts. See "Changes up to `551b3a887f` (v0.1.199 and after)".
3. When the model-step limit was spent, a handoff file is written and
   `cap.exhausted` is sent (`chat.ts:910-921`). This file is not redacted
   (`server/turn-continuation.ts:42-69`).
4. `turn.completed { ok, stopReason, cost: null, usage? }`. `stopReason` is
   `null`, `"error"`, `"interrupted"`, `"tool_error"` or
   `"incomplete_action"`. `cost` is always `null` when streaming. `usage` is
   there only when the service sets `includeUsageInCompleted`, or a tool
   ran.

### 3.13 The order of events

| Case | Events |
|---|---|
| Success | `turn.started`, `session.started`, `content.delta` × n, `thread.token-usage.updated`, `item.completed`, `turn.completed { ok: true }` |
| Retry before any delta | `turn.started`, `session.started`, `turn.retrying`, (wait), `content.delta` × n, ... as success |
| Error after a delta, or an error that is not retried | `content.delta` × n, `runtime.error { terminal: true }`, `turn.completed { ok: false, stopReason: "error" }` |
| `finish_reason: "length"` | `content.delta` × n, `thread.token-usage.updated`, `item.completed`, `runtime.error "provider did not finish the response (length)"`, `turn.completed { ok: false }` |
| Stop | `content.delta` × n, (`runtime.notice`), `turn.completed { ok: false, stopReason: "interrupted" }` |
| Refused before the turn | No event. `sendTurn` rejects |
| Update (v0.1.186): `finish_reason: "length"` with answer text, before the limit | For each piece: `content.delta` × n, `thread.token-usage.updated`. Then one `item.completed` with all pieces, then the same end as success. The row `finish_reason: "length"` above is now only for the four cases of section 3.7 |
| Update (v0.1.186): at the limit of 8 continuations | The same, then `runtime.error "The reply was still cut at the output limit after 8 continuations; ..."`, `turn.completed { ok: false }` |
| Update (v0.1.186): an error or a Stop in a chain of pieces | `content.delta` × n, then `item.completed` with the pieces that finished, then (`runtime.error`), `turn.completed { ok: false }` |
| Update (v0.1.186): a cut stream after tool rounds | ..., `turn.retrying { reason: "stream_truncated" }` or `"stream_cut"`, (wait), the same request again |
| (changed in v0.1.194) a local model with tools, the first `finish_reason: "length"` since the last tool round | `content.delta` × n (only the text that the hold-back showed), `thread.token-usage.updated`, `item.completed` with the shown text if it is not blank, `turn.retrying { attempt: 1, delayMs: 0, reason: "context_full" }`, then the next round with the note `CUT_OFF_NOTE` (`server/drivers/openai-chat.ts:706-715` at `26a102f16`) |
| (changed in v0.1.194) the same, the second cut before a tool round | The same first events, then `runtime.error` with the text of `cutOffMessage`, `turn.completed { ok: false }` (`openai-chat.ts:709` at `26a102f16`) |
| (changed in v0.1.194) a local server whose shared cache is full, before answer text | ..., `turn.retrying { reason: "overloaded" }`, (wait 1 s or 3 s, with a spread), the same request again (`openai-chat.ts:656-661` at `26a102f16`) |

### 3.14 The host

The host handles the driver's events in one listener
(`index.ts:6256-6840`):

- Each event goes to all clients as `{ kind: "runtime", event }`
  (`index.ts:6311-6316`). The final text of `item.completed` is redacted
  again. The deltas go out "as the engine writes them"
  (`server/harness/public-reply.ts:1-3`): the host does not redact them, so
  only the driver's own redaction (section 3.7) protects them.
  (changed in v0.1.201) The host now redacts each `subagent.*` event
  (`public-reply.ts:14` at `3597bf62b6`). `content.delta` is still not
  redacted. The listener is now at `index.ts:6224-6794`. See "Changes up
  to `3597bf62b6` (v0.1.200 and v0.1.201)" for the moved lines.
- `content.delta` never becomes a message. The bus writes the joined
  deltas to the thread's event log, redacted (`bus.ts:159-170`).
- `item.completed` becomes the saved reply (`index.ts:6382-6384`).
- `turn.retrying` becomes a saved activity row with the name `retrying —
  attempt <attempt + 1>/3 in <seconds>s — <reason>`
  (`index.ts:6618-6624`).
- `runtime.notice` becomes a saved row `notice: <message>`, cut to 400
  characters (`index.ts:6626`).
- `runtime.error` becomes a saved failure row, or a "stopped" row when the
  person stopped the turn (`index.ts:6627-6636`).
- `thread.token-usage.updated` is kept in memory, and the last one replaces
  the one before (`index.ts:6637-6642`). It is used only when
  `turn.completed` has no `usage` (`index.ts:6714`).

Three timers of the host watch a turn:

- **First-reply notice:** after 20 s with no output of the AI, a row says
  that the bot is still waiting (`server/first-reply-rescue.ts:11-24`).
  `turn.retrying` does not count as output, so a long retry shows this
  notice.
- **Room turn limit:** 5 min with no progress (60 min while a tool runs).
  `turn.retrying` is not progress (`server/room-turn-timeout.ts:9-12`).
- **Direct-turn watchdog:** 20 min with no event, 2 h with a tool running
  (`index.ts:4922-4997`).

## 4. The data

**The event union** (`events.ts:24-211`). The base of each event, quoted:

```ts
interface RuntimeEventBase {
  eventId: string; provider: DriverKind; providerInstanceId?: InstanceId; threadId: ThreadId;
  createdAt: string; turnId?: TurnId; itemId?: string; requestId?: string;
  raw?: { source: string; payload: unknown };
  synthetic?: boolean;
}
```

The members that this feature sends:

| Event | Fields | Line |
|---|---|---|
| `content.delta` | `streamKind: "assistant_text" \| "reasoning_text"`, `delta: string`, `botId?` (the room member that speaks) | `:128` |
| `turn.retrying` | `attempt` ("1-based: the retry about to be launched"), `delayMs`, `reason: string` | `:53-60` |
| `item.completed` | `itemType: "assistant_text"`, `text` | `:123` |
| `thread.token-usage.updated` | `input`, `output`, `cachedInput?`, `contextTokens?`, `contextWindow?`, `reasoning?` | `:181-190` |
| `runtime.error` | `message`, `partial?`, `setup?`, `terminal?`, `stalled?`, `limitResetsAt?`, `limit?`, `text?`, and more | `:191-203` |
| `runtime.notice` | `message`, `text?` | `:204-206` |
| `turn.completed` | `ok`, `stopReason?`, `cost?`, `denials?`, `usage?` | `:61-71` |

Update (v0.1.186): `runtime.error` has a new field `blockedAfterReply?`
(`events.ts:205-207`, section 3.12). (changed in v0.1.199) It is now
`refusedAfterReply?` (`runtime-events.ts:215-218` at `551b3a887f`). See "Changes up to `551b3a887f` (v0.1.199 and after)". `turn.completed` has a new field
`unsent?: true` for `stopReason: "auth_required"`, when the prompt never
reached the model (`events.ts:65-67`). The chat driver does not set
`unsent`. `turn.retrying` can now have the reason `stream_cut`.

(changed in v0.1.201) The union has three new members for the
sub-agents of a Claude turn: `subagent.started`, `subagent.updated` and
`subagent.completed` (`runtime-events.ts:140-158` at `3597bf62b6`). The
chat driver does not send them. See "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)".

Update (v0.1.190): the chat driver can now set `contextWindow` of
`thread.token-usage.updated` to the window that a local server refused a
request with (llama.cpp `n_ctx`), until a larger request goes through
(`chat.ts:675-676`).

(changed in v0.1.194) `turn.retrying` has two more reasons from the chat
driver: `context_full` (a cut reply of a local model with tools, always
`attempt: 1`) and `overloaded` (a full shared cache of a local server).
`context_full` is a new value of the list of the turn record
(`server/perf/turn-record.ts:26` at `26a102f16`). The native log line
`out` can have `trimmed: "reply_room"` with `tokensBefore` and
`tokensAfter`, and the line `in` can have `cutOff: "length"`
(`server/drivers/openai-chat.ts:590`, `:712` at `26a102f16`). The data
of the room is in memory only, for one turn
(`server/drivers/chat-context-room.ts:64-70`). The line of each local
server is in memory only, for the process
(`server/drivers/local-server-queue.ts:8`).

**A chunk of the stream**, as the tests send it
(`openai-chat-stream-retry.test.ts:24-25`, `openai-chat.test.ts:841-843`):

```text
data: {"choices":[{"index":0,"delta":{"reasoning_content":"user said hi"}}]}

data: {"choices":[{"index":0,"delta":{"content":"hi"}}]}

data: {"choices":[{"index":0,"delta":{},"finish_reason":"stop"}],"usage":{"prompt_tokens":1,"completion_tokens":1}}

data: {"choices":[],"usage":{"prompt_tokens":5,"completion_tokens":9}}

data: [DONE]
```

**The result of one request** (`chat.ts:56-64`):

```ts
interface Completion { text: string; reasoning: string; usage: Usage | null; toolCalls: ChatToolCall[];
  finishReason: string | null; protocolReasoning: string; protocolReasoningDetails: Record<string, unknown>[];
  responseOutput?: ResponseItem[]; }
interface Usage { input: number; output: number; cachedInput?: number; }
```

**What is stored and where:**

- The reply: one chat message for each `item.completed` (see
  `turn-flow-comparison.md` section 1).
- The deltas: no message. The joined deltas are in the thread's event log
  `events/<threadId>.ndjson`, redacted, mode 0600 (`bus.ts:159-170`).
- The retry and the notice: an activity row each (section 3.14).
- The raw request and reply: the redacted native log `native/<thread>.ndjson`
  (`docs/verification/openai-tools.md:195-197`).
- The rejected key: in memory only (section 3.3).
- The route of each model (section 3.10): in memory only, for the life of
  the instance (`responses.ts:46`).
- The reasoning text of a round: kept in the messages of the same turn
  only, so the next request can send it back (`chat.ts:216-220`). It is not
  saved. Update (v0.1.190): after a turn that ended well, its messages,
  with their reasoning text, stay in memory as a kept turn. The next turns
  on the same model get them back (`chat.ts:166-168`, `:849-850`,
  `server/drivers/openai-chat-replay.ts:93-102`). They are still not
  saved, and a restart loses them.
- Update (v0.1.190): the native log line `out` has `repeats: { messages,
  of, tools }` for each round (`chat.ts:576`).

## 5. The UI

The window keeps the streamed text outside its main store, in two small
stores (`src/lib/live-events.ts:134-144`):

**The live reply** (`live-reply.ts`):

1. Only `content.delta` with `assistant_text` is kept. Reasoning text is
   dropped here (`live-reply.ts:88`).
2. The text grows in an item of the thread, keyed by `itemId`. A new item
   drops the earlier items that are not done: "The server opens a message
   only once the one before it is over" (`live-reply.ts:96-99`).
3. An event seen before is ignored, so a replayed stream does not double
   the text (`live-reply.ts:65-70`).
4. The window shows the text only up to the last space or new line, and
   redacts it (`live-reply.ts:182-186`). The comment: "The last word waits
   for the space after it, so a secret is masked whole or not shown".
5. A text that is only a client-cancel sentence ("operation was aborted"
   and similar) shows nothing (`shared/client-cancel.ts:22-31`).
6. `item.completed` replaces the text with the final text and marks it
   done. The live row stays until the saved message is in the transcript,
   and is then dropped in the same render. The saved bubble does not play
   its entrance animation again (`live-reply.ts:100-105`, `:246-263`).
7. `turn.completed`, `cap.exhausted`, `session.exited` and `runtime.error`
   with `terminal: true` drop every item that was not saved
   (`live-reply.ts:78-80`). So a stopped or failed reply disappears from the
   window. Update (v0.1.186): `live-reply.ts` did not change. But in a
   chain of continued pieces, the driver now sends `item.completed` for the
   pieces that finished, also on a failure or a Stop (section 3.11), and
   the host saves it as a message (`server/index.ts:6380-6382`). So the
   window keeps those pieces as a normal reply with no mark. The words of
   the piece that was streaming disappear, because `item.completed`
   replaces the text of the open item (`live-reply.ts:104`). A failure in
   the first request still removes all the text. The chat driver sends no
   `itemId` (`chat.ts:226-232`), so the window completes "the last open
   item" of the turn (`live-reply.ts:118-123`). This is from the code: no
   window test covers a continued reply.
8. Limits: 32 items for each thread, 200 threads, 4096 seen events
   (`live-reply.ts:37-42`).
9. While a reply streams, its actions are hidden and inert, and the
   Markdown is parsed one block at a time (`src/components/ChatMarkdown.tsx:870-885`).

**The status line** (`src/state/turn-status.ts`):

- A `reasoning_text` delta sets the status "thinking". An `assistant_text`
  delta sets "reply" (`turn-status.ts:68-69`).
- The text (`src/locales/en.json`): "Thinking" (2895), "Writing a reply"
  (2934), "Working" (2897). Simple mode shows "Typing…" (2898) or a
  friendly phrase such as "Thinking it through" (2908).
- A line "nothing new for N min" is added after a silence
  (`src/components/TurnPresence.tsx:74-82`).

**The states:**

| State | What the window shows |
|---|---|
| Empty, before the first delta | The working line: "Working · 1m 12s" |
| Busy, reasoning | "Working · 1m 12s · Thinking". The reasoning text itself is not shown |
| Busy, writing | The bubble grows word by word. The line says "Writing a reply" |
| Retrying | A saved row `retrying — attempt 2/3 in 1s — rate_limited`. It is an activity row that is not a notice. So the transcript treats it as a done tool step, and may fold it into the turn's run of steps (`src/lib/activity-runs.ts:17-24`, `:33-38`). The live stores ignore `turn.retrying` |
| Notice | A grey pill with an info icon and the text (`src/components/StatusActivityRow.tsx:32-37`) |
| Error | The live bubble disappears (Update (v0.1.186): except the finished pieces of a continued reply, item 7 above). A saved failure row in a danger colour, with "Details" and "Retry" (`ChatView.tsx:139-210`) |
| Partly done | "Partly done. The reply came back, but a step didn't work, ..." (`en.json:2618`) |
| Stopped | The live bubble disappears. "Stopped" and "You stopped this." (`en.json:2604-2605`) |

The reasoning text is visible only in the developer Inspector, folded to a
119-character preview (`src/lib/inspector.ts:26`, `:157-170`).

`docs/verification/chat-ui.md:216-223` says that the desktop shows a reply
only once it is finished. That is wrong: the same file at `:264-299` and the
code stream the words live.

## 6. The tests

The chat tests replace `fetch` with a function that returns a fixed SSE
string (`openai-chat.test.ts:20`). One test sends a body in two pieces by
hand (`:738-777`). The idle tests use a real `node:http` server
(`openai-compat-idle.test.ts:8-51`) or fake timers
(`openai-compat.test.ts:1178-1230`). The Responses tests have a real server
that can keep a stream open (`openai-responses.test.ts:98-153`). There is
no shared fake chat server.

What the tests guarantee:

**The end of the stream** (`openai-chat.test.ts:714-851`):

- End of the body after `finish_reason`, with no `[DONE]`, is a good end
  (`:715`).
- A last frame with no new line is read (`:727`), also when it is split
  across two pieces (`:738`).
- A frame cut after `finish_reason` is a good end. The driver drops the
  cut part (`:789`).
- `[DONE]` alone, with no `finish_reason`, is a good end (`:810`).
- A 200 answer whose body is a JSON error is an error (`:816`, `:824`).
- End of the body before `finish_reason` is `runtime.error "Stream ended
  before completion"` and `stopReason: "error"`, not "interrupted" (`:831`).
- Reasoning then answer: the stream kinds are `reasoning_text`, then
  `assistant_text`, and a usage chunk after `finish_reason` is still read
  (`:839`).
- `<think>` tags in the content stay in the reply text (`:715-721`).

**Retry** (`openai-chat-stream-retry.test.ts`, `openai-chat.test.ts`):

- A truncated stream is sent again, with one `turn.retrying { attempt: 1,
  reason: "stream_truncated" }`, and the turn ends well (`:50`).
- After 3 truncated attempts: attempts `[1, 2]`, 3 requests, then the error
  (`:60`).
- No resend after answer text streamed (`:69`), and no resend after a tool
  ran in the turn, so the tool runs once (`:80`). Update (v0.1.186): no
  resend after answer text streamed, for a plain cut and for a
  `terminated` chunk (`:69-78`). A cut in a round after a tool ran is sent
  again: 3 requests, one `turn.retrying { attempt: 1, reason:
  "stream_truncated" }`, the tool runs once, and the turn ends with `ok:
  true` (`:80-135`). The classifier test covers the `terminated` forms
  (`retry.test.ts:79-87`). No test sends them through the driver.
- Update (v0.1.186), the continuation of a cut reply
  (`openai-chat.test.ts:1169-1384`): one item for two pieces (`:1186`), the
  pieces that finished are kept when the next request fails (`:1350`), a
  blank cut reply fails (`:1360`), a cut with reasoning text only fails
  (`:1368`), and the limit of 8 (`:1376`). Tests `:1203-1334` cover the
  held tail of a secret across the cut.
- A refused tool call is sent again with `delayMs: 0`, at most 3 requests,
  and never after answer text (`openai-chat.test.ts:868-916`).
- The driver retries a 429, and a 409 only from `api.openai.com`. Three
  429 answers end with the last error (`:1133-1160`).
- The liveness notice is not retried (`:1071`).
- A network error and a 503 are retried (`openai-compat.test.ts:324-346`).
- The backoff: exact at the middle, spread within ±25%, and a Stop during
  the wait releases the timer (`retry.test.ts:172-190`,
  `retry-delay.test.ts`).

**Timeouts** (`openai-compat.test.ts`, `openai-compat-idle.test.ts`):

- 185 s with no new piece ends the turn with `ok: false` (`:1178`).
- Pieces 100 s apart never time out (`:1232`).
- A JSON answer with no body, a 400, a truncated stream and a Stop all end
  in 5 s, with no `item.completed` (`openai-compat-idle.test.ts:8-51`).
- A frozen local server ends the turn soon. A slow first word on a live
  server does not (`:75-113`).

**Reasoning** (`openai-compat.test.ts:534-638`): reasoning text is a
`reasoning_text` delta and is not in `item.completed`, except when the
answer is empty.

**The window** (`src/state/live-reply.test.ts`,
`src/components/ChatView.live-reply.test.ts`):

- The window leaves out the reasoning text.
- The last word waits for the space after it.
- The window does not show a half-typed secret.
- A replayed frame does not double the text.
- The end of a turn and a terminal error remove an unsaved reply.
- The saved bubble replaces the live one with no second animation.

**Not tested:**

- an idle timeout on the chat stream with a real server (only fake timers
  and Responses)
- a Stop in the middle of a streamed chat reply
- a 5xx retry on the chat path other than through `compat.ts`
- `\r\n` line ends
- a malformed frame in the middle of a stream
- more than one choice
- `finish_reason: "length"` on the chat path. Update (v0.1.186): now
  tested (`openai-chat.test.ts:1169-1384`)
- a truncation after reasoning text only

## 7. Ours compared

**What we have** (ours):

- `bot-protocol`: `Event` (thread, turn, kind) and `EventKind` with
  `turn.started` and `turn.completed { outcome }`
  (`crates/bot-protocol/src/event.rs`). Decision D20 adds `content.delta`
  with a stream kind, `item.completed` and `runtime.error` with a code, in
  step 2.
- `bot-engine`: empty (`crates/bot-engine/src/lib.rs`).
- `bot-core`, `bot-cli`, `bot-desktop`: an echo. No driver, no bus.

**What we plan:**

- Step 3: the `Driver` trait, with `send_turn` that returns a stream of
  events, and `interrupt`.
- Step 5, in
  [`../../plan/README.md`](../../plan/README.md).
  It has six pull requests:
  - 5.1: the wire types
  - 5.2: an SSE parser with no I/O
  - 5.3: `reqwest` and a fake server
  - 5.4: the driver
  - 5.5: failures as `runtime.error`
  - 5.6: the registry entry

**Where each part goes:**

| Reference | Ours |
|---|---|
| `chat.ts:361-448` (reading the stream), `refusals.ts:110-119` (`sseData`) | `bot-engine`, `chat/sse.rs` (5.2) |
| `chat.ts:41-76` (message and chunk types), `compat.ts:419-430` (body) | `bot-engine`, `chat/wire.rs` (5.1) |
| `chat.ts:252-296`, `:516-930` (request, turn, deltas) | `bot-engine`, `chat/driver.rs` (5.4) |
| `chat.ts:297-312`, `refusals.ts`, `engine-errors.ts` (errors) | `bot-engine`, `chat/driver.rs` (5.5), and an error type |
| `retry.ts` (classify, backoff, wait) | `bot-engine`, a new `chat/retry.rs` (not in the plan yet) |
| `chat.ts:643-657` (secret hold-back) | `bot-engine`, with the redaction of step 6 in `bot-core` |
| `compat.ts:17-28`, `:94-113` (config, timeouts) | `bot-engine`, `config.rs` and `registry.rs` (5.6) |
| `live-reply.ts`, `turn-status.ts` | `bot-desktop/ui`, step 7.5 |
| `index.ts:6616-6642` (rows for retry and notice) | `bot-core`, step 8 (the store) |

**Where we differ:**

- **The end event.** Same rule: `turn.completed` is always last, a Stop
  sends no `runtime.error`. D20 already chose one `outcome` in place of
  `ok` and `stopReason`.
- **`turn.retrying`.** The reference has it. D20 does not. Without it, a
  retry is a silent wait of up to 4 s.
- **`thread.token-usage.updated`.** The reference has it. D20 does not. D20
  has no usage at all yet.
- **`runtime.notice`.** The reference has it. D20 does not.
- **The Responses API, the route of each model, MiniMax, Groq's
  `x_groq`, Ollama aliases, the liveness probe, `fetchPastLimit`.** Not in
  our plan. The plan has one generic chat service.
- **The text held back for tool calls written as text.** Not needed until
  tools (step 12).
- (changed in v0.1.194) **The room in a local model's window, the
  recovery of a cut reply, the retry of a full local cache and the line
  for each local server.** Not in our plan. The first chat driver of step
  5 has no tools, so it has no cut tool call. The room and the line help
  a local server with any request, so they can come with step 5 or with
  P33. The plan file has the proposals.
- **Error codes.** D20 has `setup`, `engine_failed`, `internal`. The
  reference has a free message, three flags and a reason string.

## 8. Where we can be better

1. **The retry rule as a type, not a 7-part condition.** The reference
   decides on one line with seven conditions (`chat.ts:726`), and the
   tool-call retry has its own copy with `answerStreamed` in place of
   `streamed` (`chat.ts:712`). An attempt can carry a state `NothingShown`
   or `Shown`, set by the code that sends the first delta. Only
   `NothingShown` can be retried. The compiler then refuses a retry after
   text, and the rule is in one place. Update (v0.1.186): the problem
   stays. The gate is now `chat.ts:715`, and the copy is `chat.ts:701`.
   The gate still has seven conditions, and two of them now have an
   exception for `stream_cut`. The reference now sends a cut request
   again after earlier tool rounds, when that request showed nothing.
   Update (v0.1.190): the gate has eight conditions now. The new one is a
   `CustomHeaderError` (`chat.ts:660`). The copy for a refused tool call
   is at `chat.ts:646`.
2. **Classify errors by their kind, not by the words of the message.** The
   reference matches regular expressions on the message text. It reads the
   terminal words before the status. So it reads
   `HTTP 503: ... subscription ...` as `quota`, and does not retry it
   (`retry.ts:205-209`). It also reads any number from 500 to 599 in a
   body, for example "max 500 tokens", as a server error
   (`retry.ts:37`). In Rust the error is an enum from the
   start: `Http { status, body }`, `Connect`, `Idle`, `Truncated`,
   `Protocol`. The status decides, and the body is only for the message.
   Less code, and the bug cannot happen. Update (v0.1.186): the problem
   stays. The reference now keeps the status in `ChatHttpError.status`
   and `ChatCompletionError.status` (`chat.ts:305`,
   `refusals.ts:37-51`), but `classifyError` still reads only the message
   (`retry.ts:191-217`). The lines are now `retry.ts:38` and `:208-212`.
   The new reason `stream_cut` is also found by the words of the message
   (`retry.ts:48`). Update (v0.1.190): numbers in the body no longer
   decide when the text names its status (`09800c87c`,
   `retry.ts:110-117`). Words still do. "HTTP 503: ... subscription ..."
   still gives `quota` (`retry.ts:70`, `:218-220`).
3. **One reason type.** The reference's `reason` is a `string`
   (`retry.ts:31`). The classifier returns `"provider_safety"`, but that
   value is not in its own union (`retry.ts:191`). An enum with `serde` gives the same JSON and a
   closed list.
4. **One attempt counter, and the real wait in the event.** In the
   reference, `tool_limit` always says attempt 1, `request_too_large`
   counts its own resends, and the others share `attempt`
   (`chat.ts:689`, `:706`, `:714`). `delayMs` is the wait before it is
   multiplied by `retryScale` (`chat.ts:728-729`). The host prints
   `attempt + 1` of 3, so the first retry reads "attempt 2/3"
   (`index.ts:6622`). One counter in the driver, and an event that says
   "attempt 2 of 3, wait 1.2 s" with the real numbers. Update (v0.1.186):
   the problem stays. The lines are now `chat.ts:678`, `:695`, `:702`,
   `:717-718` and `index.ts:6609`. (changed in v0.1.194) The problem is
   larger. A round now has four counters: `attempt`, `resends`,
   `busyRetries` and, for the turn, `cutOffs`
   (`server/drivers/openai-chat.ts:534`, `:585-587` at `26a102f16`).
   `context_full` always says attempt 1 (`:714`), and `overloaded`
   counts its own retries (`:657-658`).
5. **All services retry the same way.** In the reference, only the generic
   service and the xAI service retry a 429 or a 5xx (`compat.ts:439`, `grok.ts:55`).
   They opt in through a test environment variable in production code. The
   other seven never retry a 429. We have one service type. Give it one
   policy. Give the test its delays through the constructor, not an
   environment variable. Update (v0.1.186): the problem stays. The line
   is now `compat.ts:440`. The other seven services also do not send
   again a `terminated` cut (section 3.8).
6. **The same end rule for every stream.** A cut chat stream is retried, a
   cut Responses stream is not (`responses.ts:257`). If we add a second
   format, its parser gives the same `Truncated` error. Update (v0.1.186):
   the reference now sends a cut Responses stream again too, but only
   because the words of its error match the new pattern
   (`responses.ts:265`, `retry.ts:48`, section 3.10). The point stays for
   us: one error type from each parser, not a match of words.
   (changed in v0.1.194) One more case reads words: a full shared cache of
   a local server is found by the words of llama.cpp b12110
   (`server/drivers/chat-context-room.ts:57-62` at `26a102f16`). A server
   build with other words gets no retry.
7. **Fail at the first bad frame.** The reference keeps reading after a
   frame that does not parse, shows the text, and fails only at the end
   (`chat.ts:385`, `protocol.ts:162`). Our parser can return an error at
   once. Update (v0.1.186): no change. The lines are now `chat.ts:380` and
   `protocol.ts:189`.
8. **Do not send `item.completed` and then fail the same round.** For
   `finish_reason: "length"` the reference sends the reply as complete,
   then a terminal error (`chat.ts:747`, `:756-757`). Decide the outcome
   first. A reply cut by the length limit can be an `item.completed` with
   a mark, or no item. Update (v0.1.186): the reference now continues a
   reply cut by the length limit (section 3.7). The problem stays in four
   cases: the limit of 8 continuations, a local model with tools, a cut
   with reasoning text only, and a finish reason that is not `stop` or
   `length`. In each one, `answer.end()` sends the item (`chat.ts:738`)
   before the error (`chat.ts:747`, `:751-752`). The lines `chat.ts:747`
   and `:756-757` of `3aec210` are now `chat.ts:737-738` and `:751-752`.
   (changed in v0.1.194) A local model with tools no longer fails at the
   first cut, but the order stays: the item of the shown text goes out
   (`server/drivers/openai-chat.ts:706` at `26a102f16`), then a retry
   with `context_full`, or at the second cut the error (`:708-715`).
   Inferred from the order of the code: a recovered reply shows as two
   items, the shown part and then the rest.
9. **Separate limits for the first byte and between pieces.** The
   reference has one idle timer that also covers the wait for the model
   and the headers (`chat.ts:271`). A local model that loads slowly then
   needs a long idle limit for the whole reply. Separate `tokio` timeouts
   say what each one is for: the time to connect, the time to the first
   piece, and the time between pieces. The plan's open choice for 5.4 names
   only a connection timeout and a timeout between pieces. It does not
   cover the wait for the first piece, which is the long wait of a local
   model or of Meta (600 s). Update (v0.1.186): no change. The line is now
   `chat.ts:266`.
10. **Redact the live text in one place.** The reference uses three
    places:
    - The driver redacts the configured secrets with a held-back tail
      (`chat.ts:643-657`).
    - The host does not redact deltas (`public-reply.ts:1-3`). (changed in
      v0.1.201) It redacts only the `subagent.*` events (`:14` at
      `3597bf62b6`).
    - The window redacts again and holds the last word
      (`live-reply.ts:182-186`).

    We can redact once in the driver, before the event leaves
    `bot-engine`. At the end, the driver then sends or drops the held tail
    on purpose, also after an error. The reference drops it after an
    error, because the code reaches `chat.ts:678-679` only on success.
    Update (v0.1.186): the driver hold is now in `halves.ts:1-13` and
    `cut.ts:11-31`. The flush is at `chat.ts:667`, still only on success.
    The hold now also crosses into a continued request (section 3.7). The
    rule of the hold changed two times in one release (`459da558f`, then
    `f909454a2`), and the first change moved characters into the wrong
    message.
11. **Decide what happens to the partial reply.** In the reference, text
    shown before an error or a Stop is not saved, and the window then
    removes it (`live-reply.ts:78-80`, test
    `openai-compat-idle.test.ts:43`). The person sees words vanish. Choose
    on purpose: keep the partial text as an item with a mark, or remove
    it. D20 does not say. Update (v0.1.186): the reference now has a third
    behaviour for a chain of continued pieces. It keeps the pieces that
    finished as a normal reply with no mark, and removes the piece that
    was streaming (`chat.ts:737`, `:889`, section 5 item 7). For one reply,
    the words still vanish.
12. **No product name in prompt text or settings.** The reference's
    environment variables and prompt text carry its own product name
    (`compat.ts:17-28`, `openai-compat.test.ts:871`). Our names follow
    `AGENTS.md`.
13. **Tests that pin what the reference leaves open.** Our plan's own fake
    server (5.3) can hold a stream open and send pieces by hand. The
    reference's `fetch` stubs cannot. Test these cases:
    - an idle timeout on a real chat stream
    - a Stop in the middle of a streamed reply
    - `\r\n` line ends
    - a frame split in the middle of a UTF-8 character
    - a malformed frame in the middle of a stream
    - more than one choice
    - a truncation after reasoning text only

## 9. Not verified

- Whether `await turn.done` in `interruptTurn` (`chat.ts:965`) can wait
  forever, for example when a tool process does not close.
- How the window draws the saved `retrying —` row. The transcript code
  treats it as a done tool step (`src/lib/activity-runs.ts:33-38`). Nobody
  read the component that draws a tool step for this case.
- How MiniMax sends its reasoning with `reasoning_split: true`: the code
  reads `reasoning_content` and the test sends it, but no MiniMax document
  was read.
- `server/drivers/compat-reasoning.ts`, `redactSecretsInText`,
  `prepareChatModel` beyond its signature, `TextItems.stamp` (how the bus
  gives an `itemId` to a delta) and `ProgressGate`.
- Whether the tests that write to the native log use the person's real
  data folder (`openai-chat.test.ts:882-885`). Nobody read the config that
  sets the folder in tests.
- Whether a real Responses stream sends `data: [DONE]`: the reader would
  fail on it (`responses.ts:265-268`).
- The "ACP quiet watch at 60 s and 180 s" in the comment of
  `server/first-reply-rescue.ts:4-5`.
- The service behaviours stated only in comments: MiniMax with no
  `[DONE]` (`chat.ts:422-424`), llama.cpp `error:` lines
  (`refusals.ts:110`), DashScope ids (`protocol.ts:111-113`), Node's 300 s
  limit (`openai-chat-fetch.ts:3-5`). A comment gives a version where it
  has one. Nobody checked these behaviours against the services.

**Not verified in the update to v0.1.186:**

- These are from the code, with no test:
  - the item, then the error, for a cut with reasoning text only
  - the item of the finished pieces on a Stop in a chain
  - the resend of a cut Responses stream with no delta
  - the race of two `summaries-refused` answers
  - the window effect of a continued reply
- A steer text during a chain: the code puts the steer text after the
  note to continue (`chat.ts:625-628`, `:748`), and the answer joins the
  same item. No test.
- How a real service answers the note to continue. The tests use a fake
  server.
- Whether a real service sends `{"error":"terminated"}`, and which undici
  version ends a cut read with "terminated". Only the comment at
  `retry.ts:47` says so.
- The test files of the range were read only at the lines that this file
  names.
- The line numbers of the parts of this file that the update did not
  change are at `3aec210`. Many of them moved.

**Not verified in the update to v0.1.190:**

- Two bots with one thread id. No test covers the key of `76bc99a4c`.
- A steer text in a turn probably stops the replay of that kept turn as
  sent (the check at `server/drivers/openai-chat-replay.ts:65-66`).
  Inferred from the code.
- After a smaller resend, `messages.indexOf(request)` (`chat.ts:849`)
  should still find the request, because `smallerResend` never replaces
  the request (`server/drivers/chat-size-limit.ts:133`). Inferred.
- Which callers pass `fallback.model` to `generateText`.
- That a workspace address change sends the saved secret headers of the
  built-in instance to the new host. Inferred from code, not tested.
- How a real llama.cpp, vLLM or SGLang server treats `preserve_thinking`.
  Only the comment at `server/drivers/openai-compat.ts:49-51` says so.

**Not verified in the update to v0.1.193:**

- `server/retry.ts` changes in `a224fc748` (an Anthropic spend limit
  counts as a usage limit). Another group owns that commit. Nobody here
  read its diff, so the cites of `retry.ts` in this file are not checked
  at `eb9059671`.
- How a real OpenRouter listing fills `architecture.input_modalities` for
  each model. Only the test data and the commit message say so.
- How a real llama.cpp server answers a model name that is not in its
  list. Only the comment at `server/drivers/openai-compat.ts:399` says so.
- That the shipped server failed on the named `undici` import. Inferred
  from the commit line and the new bundle test.
- The lines of `chat.ts` (`server/drivers/openai-chat.ts`) did not change
  in the range. Its other cites are not checked again.

**Not verified in the update to v0.1.195:**

- That a recovered cut reply shows as two items in the window. No test
  counts the items (`server/drivers/openai-chat-local-context.test.ts:214-225`
  checks only the last one).
- How a real llama.cpp, Ollama or LM Studio server acts with one request
  at a time. The reference states its llama.cpp facts for build b12110
  only (`server/drivers/local-server-queue.ts:1-3`,
  `server/drivers/chat-context-room.ts:57-59`).
- Whether a path between `localServerTurn` and the `try` of `completeOn`
  can throw and keep the slot (`server/drivers/openai-chat.ts:219-231`).
  The lines start a timer and an optional probe. Inferred: a low risk.
- How often a local model has no known window, so that the room does
  nothing. Only the code says that `fit` needs a window
  (`server/drivers/chat-context-room.ts:104-105`).
- The cites of this file at `3aec210` and `e1cc6a290` in `chat.ts` are
  not mapped to `26a102f16`. Only the cites at `54a74441f` and
  `eb9059671` are in the table of the section "Changes up to
  `26a102f16`".

**Not verified in the update to `741b0e8684`:**

- That `decodeConfig` drops `localConcurrency`. This is from the code
  (`server/drivers/openai-compat.ts:180-212`). Nobody ran it, and no test
  of the reference covers it.
- How a real oMLX, vLLM or llama.cpp server acts with more than one
  request at a time. Only the commit message and the comment at
  `server/drivers/local-server-queue.ts:1-6` say so.
- The cites of `openai-chat.ts` after line 132 and of
  `openai-chat-protocol.ts` after line 88 that this section does not name
  are not mapped to `741b0e8684`.

**Not verified in the update to `551b3a887f`:**

- How long the servers of a real setup take to start, so how often the
  grace of 3 s is spent in full. The commit gives no numbers.
- That a second conversation of a bot gets no grace. This is from the
  key at `openai-chat.ts:472`. No test runs two conversations of one bot.
- How much of the prompt cache the pinned order saves. Nobody measured
  it.
- The cites of `openai-chat.ts` that the new section does not name are
  not mapped to `551b3a887f`.
- `server/index.ts` changed in this range by other commits, among them
  `2501e7f04d`, which moves about 300 lines into `server/routes/`. The
  cites of `index.ts` in this file are not checked at `551b3a887f`.
