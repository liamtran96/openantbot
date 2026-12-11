# Plan: The chat API driver with streaming

The proposals from the research file
[`../research/features/chat-streaming.md`](../research/features/chat-streaming.md).
The steps, the pull requests and the order are in
[`README.md`](README.md). The author decides each proposal. Then it
becomes a decision, a pull request or a choice, and its text leaves this
file.

- **Steps:** 2, 5.
- **State:** open. No proposal is decided.
- **Reference checked at:** `e1cc6a290` (after release v0.1.186) for the
  changes that the research file lists in "Changes up to `e1cc6a290`
  (v0.1.186)". A line "Update (v0.1.186)" in a proposal says what the
  reference does now. Updated on 2026-12-01 to `54a74441f` (the tag
  v0.1.190) for the changes of the section "Changes up to `54a74441f`
  (v0.1.190)". A line "Update (v0.1.190)" or "New facts (v0.1.190)" is
  at `54a74441f`. Updated on 2026-12-03 to `eb9059671` (the tag
  v0.1.193): see the sections of that update. Updated on 2026-12-05 to
  commit `26a102f16`, the tag v0.1.195: the last two sections have the new
  proposals and the new facts of the local model changes of v0.1.194.
  Updated on 2026-12-07 to `741b0e8684` (upstream `main`, after
  v0.1.198): the last section has new facts for P1420 and P14, and P1722.
  Updated on 2026-12-08 to `551b3a887f` (upstream `main`, the tag v0.1.199
  and after): the last section has new facts for P1022 and P995, and
  P1756. Updated on 2026-12-11 to `3597bf62b6` (the tag v0.1.201): the
  last section has new facts for P1756 and P7, and P1796 to P1798.

## Proposals

- **P5 (step 2). What happens to a partial reply.** One rule for text that the window
  showed before an error, a Stop or a length limit. Option a:
  `item.completed` with a mark `partial: true`, and the store keeps the
  text. Option b: no `item.completed`, and the window removes the live text,
  as the reference does. In both options, the driver decides the outcome
  before it sends `item.completed`. It never sends a complete item and then
  fails the same round.
  - Why: in the reference the person sees words vanish. For
    `finish_reason: "length"` the reference sends the reply as complete, then
    a terminal error.
  - Source: `chat-streaming.md` 8.8, 8.11. `chat.ts:747`, `:756-757`,
    `src/state/live-reply.ts:78-80`.
  - Changes: PR 2.5, D20, PR 5.4, PR 7.5. Recommendation: a.
  - Update (v0.1.186): the reference changed the case of the length
    limit, but the proposal still has a reason.
    - The reference now continues a reply cut at the output limit with a
      new request, at most 8 times in a turn, and sends the pieces as one
      `item.completed` (`server/drivers/openai-chat-protocol.ts:22-47`,
      `server/drivers/openai-chat.ts:736-738`, `:747-750`). See P772.
    - "Item, then error" stays in four cases: the limit of 8, a local
      model with tools, a cut with reasoning text only, and a finish reason
      that is not `stop` or `length`. In each one, `answer.end()`
      (`openai-chat.ts:738`) runs before the error (`:747`, `:751-752`).
      The lines `chat.ts:747` and `:756-757` above are now
      `openai-chat.ts:737-738` and `:751-752`.
    - A failure or a Stop in a chain of pieces now keeps the pieces that
      finished as a normal reply with no mark (`openai-chat.ts:889`, before
      `runtime.error` at `:904`). The words of the piece that was
      streaming still vanish. For one reply, all the words still vanish.
      `live-reply.ts:78-80` did not change.
    - So option a now also covers a chain: one item for the chain, and
      `partial: true` on it when the chain fails or stops. The driver
      decides the outcome of a reply (complete, continue, cut) before it
      sends the item.

- **P13 (step 5). An error enum by kind.** `Http { status, body }`, `Connect`, `Idle`,
  `Truncated`, `Protocol`. The status decides the class. The body is only for
  the message.
  - Why: the reference reads the words of the message, so
    `HTTP 503: ... subscription ...` becomes `quota`, and "max 500 tokens"
    becomes a server error.
  - Source: `chat-streaming.md` 8.2, 8.3. `retry.ts:37`, `:205-209`.
  - Changes: PR 5.5.
  - Update (v0.1.186): the problem stays. The reference now keeps the
    HTTP status in `ChatHttpError.status` (`server/drivers/openai-chat.ts:305`)
    and `ChatCompletionError.status`
    (`server/drivers/openai-chat-refusals.ts:37-51`), but `classifyError`
    still reads only the message (`server/drivers/retry.ts:191-217`). A new
    cut reason, `stream_cut`, is also found by words
    (`retry.ts:47-48`). The lines above are now `retry.ts:38` and
    `:208-212`.
  - New facts (v0.1.190): the proposal is still needed. `09800c87c` masks
    each bare 400-404 or 422 when the text names its status as `HTTP
    NNN`, `(status NNN` or `API Error: NNN` (`server/drivers/retry.ts:110-117`).
    So "HTTP 429: retry after 400 seconds" is now `rate_limited`. But the
    words still decide first: "HTTP 503: ... subscription ..." is still
    `quota` (`retry.ts:70`, `:218-220`). With `Http { status, body }`, the
    status decides and the masking is not needed. A `CustomHeaderError`
    (`server/drivers/openai-compat-headers.ts:259-264`) is a setup error:
    a kind such as `Setup` that is never retried. The lines are now
    `retry.ts:38` and `:218-220`.

- **P14 (step 5). Three timeouts.** One to connect, one to the first piece, one
  between pieces.
  - Why: the reference has one idle timer, so a slow local model needs a
    long limit for the whole reply.
  - Source: `chat-streaming.md` 8.9. `chat.ts:271`.
  - Changes: answers the choice of the timeouts.
  - Update (v0.1.186): no change in the reference. The line is now
    `server/drivers/openai-chat.ts:266`.

- **P15 (step 5). Fail at the first bad frame.** The parser of 5.2 returns an error
  at once.
  - Why: the reference keeps reading and fails only at the end.
  - Source: `chat-streaming.md` 8.7. `chat.ts:385`.
  - Changes: PR 5.2.
  - Update (v0.1.186): no change in the reference. The line is now
    `server/drivers/openai-chat.ts:380`.

- **P16 (step 5). Retry.** A retry is possible only while nothing is shown. An
  attempt state `NothingShown` or `Shown` makes this a type rule. One
  counter. The test gives the delays through the constructor, not an
  environment variable. A `turn.retrying` event tells the window "attempt 2
  of 3, wait 1.2 s".
  - Why: the reference decides with a 7-part condition and two copies of it.
  - Source: `chat-streaming.md` 8.1, 8.4, 8.5. `chat.ts:712`, `:726`,
    `compat.ts:439`.
  - Option a: a new PR 5.7, `chat/retry.rs`, and a new event kind. Option b:
    no retry in part 1, and a failure is a `runtime.error`. Recommendation:
    b for part 1, a after step 7.
  - Update (v0.1.186): the reference changed its rule, and the problem
    stays.
    - A request that the service cut before any delta is now sent again
      also after tool rounds of the turn. The earlier tool results are in
      the request, so no tool runs again (`a91ee14e1`, `b0b545aa3`,
      `server/drivers/openai-chat.ts:713-715`). A request that streamed a
      delta is still never sent again. So `NothingShown` is a state of one
      request, not of the turn. See P773.
    - The gate still has seven conditions, and two of them now have an
      exception for `stream_cut` (`openai-chat.ts:715`). The copy for a
      refused tool call is at `:701`. The lines above are now
      `openai-chat.ts:701`, `:715` and `server/drivers/openai-compat.ts:440`.
  - New facts (v0.1.190): the gate has an eighth condition now: the error
    is a `CustomHeaderError` (`server/drivers/openai-chat.ts:660`). The
    copy for a refused tool call is at `openai-chat.ts:646`, and
    `retryScale` is at `server/drivers/openai-compat.ts:469`. The
    proposal stays: one more condition makes the 7-part rule an 8-part
    rule.

- **P17 (step 5). The tests that the reference does not have.** Add these tests to
  PR 5.2, 5.4 and 5.5:
  - an idle timeout on a real stream
  - a Stop in the middle of a reply
  - `\r\n` line ends
  - a frame split inside a UTF-8 character
  - a bad frame in the middle
  - more than one choice
  - a cut after reasoning text only

  Source: `chat-streaming.md` 8.13.

  Update (v0.1.186): the reference added tests for a reply cut at the
  output limit (`server/drivers/openai-chat.test.ts:1169-1384`) and for a
  cut after a tool round (`openai-chat-stream-retry.test.ts:80-135`). The
  seven cases above are still not tested in the reference. With P772, add:
  a Stop in a chain of pieces, and a steer text in a chain. The reference
  has no test for them.

## Proposals from the update to v0.1.186

The main session gives these their P-numbers.

- **P772 (step 5). Continue a reply cut at the output limit.** Follow the
  reference. When the reply ends with `finish_reason: "length"` and has
  answer text, the driver appends the cut text as an `assistant` message
  and a `user` note to continue, and sends a new request. At most 8
  continuations for each turn. A local model with tools is not continued,
  because a cut reply there can be half a tool call. The pieces are one
  item (P5). The note has no product name (P50 of
  [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md)).
  - Kind: follow the reference.
  - Why: the reference added this in v0.1.186: "A reply cut at the output
    limit is continued and shown as one message, instead of failing."
    Before, the turn failed after the reply showed.
  - Source: `chat-streaming.md` 3.7, 3.13.
    `server/drivers/openai-chat-protocol.ts:22-47`,
    `server/drivers/openai-chat.ts:665`, `:736-753`, `:889`,
    `server/drivers/cut-reply-text.ts:33-45`. Tests
    `server/drivers/openai-chat.test.ts:1169-1384`.
  - Changes: PR 5.4 (the turn loop of the driver), and the outcome of P5.
    Our first chat driver has no tools, so the case of a local model with
    tools comes with P33.
  - New facts (v0.1.190): the reference now replays a continued reply on
    the next turn as it was sent: the cut piece, the `CUT_REPLY_NOTE` user
    message, then the rest (test
    `server/drivers/openai-chat-prefix.test.ts:167-205`). The window still
    shows one item. So our design keeps the pieces as separate messages
    for the replay (P1022), and the store keeps one reply. The source lines
    `openai-chat.ts:736-753` are now `:683-700`, and `:889` is now
    `:838`.

- **P773 (step 5). One error kind for a cut stream, and one reason on the
  wire.** Every parser returns the same `Truncated` error for a stream
  that ends early, and a read that the connection ends is a `Connect`
  error (P13). The retry of P16 sends again a request in the state
  `NothingShown` that ended with one of these errors, also after tool
  rounds, as the reference now does. The `turn.retrying` event has one
  enum value for a cut.
  - Kind: better than the reference.
  - **Problem in the reference:** The reference finds a cut by the words of
    the message (`server/drivers/retry.ts:47-48`), and it has two reasons
    for one fact (`stream_truncated`, `stream_cut`,
    `server/drivers/openai-chat.ts:717`). The list of reasons of the turn
    record does not have `stream_cut`, so each such retry is recorded as
    `other` (`server/perf/turn-record.ts:24-26`). A cut Responses stream
    is now sent again only because its error words match the pattern
    (`server/drivers/openai-responses.ts:265`), with no test. Before
    v0.1.186, a cut after a tool round failed the whole turn ("A stream
    the provider cuts is retried, also after earlier tool steps."). Theme
    of `changelog.md` section 5: "The same work done or delivered two
    times, or lost".
  - Why: one error type and one reason value give the same resend with no
    match of words, and the record of the turn gets each reason.
  - Source: `chat-streaming.md` 3.8, 3.10, 8.2, 8.3, 8.6.
  - Changes: P13, P16, PR 5.5.
  - New facts (v0.1.190): no change of the two reasons. The line
    `openai-chat.ts:717` is now `:662`.

- **P774 (step 5). The secret hold belongs to one message.** One type owns
  the text of one message and its held tail. The tail crosses only into
  the continuation of the same message (P772). Each other end of a
  message releases it. A unit test has a key that starts with "s" and the
  reply "Let me check the logs".
  - Kind: better than the reference.
  - **Problem in the reference:** In v0.1.186 `459da558f` carried the held
    tail across every request of the turn. The last characters of one
    message then went into the next message: "Let me check the logs" lost
    its "s" when the key started with "s". `f909454a2` repaired this
    before the tag. The rule is spread over
    `server/drivers/openai-chat.ts:641-644`, `:665-668` and `:736`, and
    the window redacts again (`src/state/live-reply.ts:182-186`). Theme
    of `changelog.md` section 5: "A secret or an access right in the
    wrong place".
  - Why: a held tail that crosses the end of a message moves text into the
    wrong message. A type that owns one message makes that impossible.
  - Source: `chat-streaming.md` 3.7, 8.10.
    `server/drivers/secret-halves.ts:1-13`,
    `server/drivers/cut-reply-text.ts:9-31`.
  - Changes: PR 5.4.

- **P775 (step 5). A connection takes its model only from its own
  entry.** The `chat` entry of the registry has its own address, model
  and key. No field of one entry fills a field of another entry. A test
  has two entries at two addresses and checks that each one sends its own
  model.
  - Kind: better than the reference.
  - **Problem in the reference:** An added server at its own address took the
    workspace model and sent it to a server that did not have it, and the
    server answered HTTP 400 ("An added server at its own address keeps
    its own models.", v0.1.186). The repair compares the addresses as
    text in two places (`server/credential-env.ts:70-74`,
    `server/drivers/openai-compat.ts:167`, `:180-186`,
    `server/config.ts:1186-1187`). No theme of `changelog.md` section 5
    fits. This is a judgment call: the author can keep the rule of the
    reference.
  - Why: each connection sends only a model that it names itself.
  - Source: `chat-streaming.md` 3.9.
  - Changes: PR 5.6.
  - New facts (v0.1.190): two more facts of the same kind.
    - `generateText` wrote background text with the catalog's first model,
      not the bot's model, until `a4d0bd238` added `fallback.model` to its
      chain (`server/drivers/openai-chat.ts:934`). See P1009.
    - The workspace `customHeaders` now fill the `customHeaders` of
      another `openai-compat` entry that does not own its routing
      (`server/config.ts:1146`, `:1156`). This is one more field of one
      entry that fills a field of another entry. P775 covers it.

- **P776 (step 5). A refused image is a typed failure.** When the service
  refuses an image part, the driver sends `runtime.error` with a code
  `image_not_supported`, and keeps a flag for that model in memory. With
  the flag, the next turn sends a text note in place of the image, as the
  reference does for a model that it knows is text-only.
  - Kind: better than the reference.
  - **Problem in the reference:** The generic service counts an unknown
    remote model as one that sees images
    (`server/drivers/openai-compat.ts:408`). Each turn with an image to a
    text-only model fails with the raw line `upstream HTTP 400`, because
    the driver does not use the plain sentence for the label `upstream`
    (`server/drivers/openai-chat.ts:902`). The driver does not learn that
    the model is text-only. v0.1.186 added the failure kind
    `image_content` (`server/drivers/engine-errors.ts:37-40`, `:102`) and
    repaired the thread only for the ACP engines. No theme of
    `changelog.md` section 5 fits. This is a judgment call.
  - Why: the person reads why the turn failed, and the next turn with an
    image does not fail in the same way.
  - Source: `chat-streaming.md`, "Changes up to `e1cc6a290`
    (v0.1.186)". `server/drivers/openai-chat.ts:477-489`, `:845-848`.
  - Changes: PR 5.5. Our driver builds the earlier messages from stored
    text, as the reference does (`openai-chat.ts:501-507`), so one image
    fails one turn only.
  - Update (v0.1.190): the "Changes" line is partly wrong now. The
    reference no longer builds the earlier messages from stored text only.
    For the same model it replays each kept turn as sent (P1022). But each
    image of a kept turn becomes the text "[A screenshot from an earlier
    turn, not kept.]" (`server/drivers/openai-chat-replay.ts:21`,
    `:32-34`), and the user message is kept as text only
    (`server/drivers/openai-chat.ts:449`). So one image still fails one
    turn only, and the proposal is still needed. The lines are now
    `openai-chat.ts:449-451`.

## New proposals from the update to `54a74441f` (v0.1.190)

The main session gives these proposals their P-numbers. Each line in this
section is at `54a74441f`. The source is the section "Changes up to
`54a74441f` (v0.1.190)" of
[`../research/features/chat-streaming.md`](../research/features/chat-streaming.md).

- **P1022 (plan, step 5, with P772). Requests of a conversation only grow
  at the end.** Follows the reference: each request of a conversation is
  the request before it plus new messages at the end, so a prompt cache
  (a hosted cache or the KV cache of a local server) reuses all of it.
  The parts, each behind a capability flag of the driver or the
  connection, never a driver kind or a URL test:
  - Stable cut points and a budget sized by the window, for a driver
    that sends the history with each request (`server/context-rebuild.ts:180-198`,
    `:242-247`, `server/host/resume-check.ts:41-44`). The reference
    gates this by `replaysNatively(driverKind)`
    (`server/host/resume-check.ts:41`, `server/turn-context.ts:4-6`).
  - Each earlier user message goes again as first sent, with its context
    note and recall (`server/drivers/openai-chat-replay.ts:62`).
  - A fixed tool list for each conversation. A flag says that a changed
    tool list costs a full read of the prompt (a local model). Then the
    driver waits for every server before the first request. Else it waits
    for the servers that the bot listed last turn
    (`server/drivers/openai-chat.ts:554-557`,
    `server/drivers/chat-mcp-tools.ts:805-810`).
  - The window learned from a refusal (llama.cpp `n_ctx`,
    `server/drivers/chat-size-limit.ts:30-34`), and sent in the usage event
    (`openai-chat.ts:675-676`).
  - `chat_template_kwargs.preserve_thinking` for a connection whose flag
    says so (`server/drivers/openai-compat.ts:49-52`). The reference uses
    the URL test `onThisNetwork` (`openai-compat.ts:458`).
  - A debug log field "repeats N of M messages, tools same" for each
    request (`openai-chat-replay.ts:103-111`), and an end-to-end test
    that each request starts with the one before it
    (`server/openai-prefix.e2e.test.ts:29-95`).
  - Where the kept rounds live is P994 of
    [`harness-upgrades.md`](harness-upgrades.md).
  - Why: on a local hybrid model (Qwen3.6, Granite 4) a changed byte
    before the end makes the server read the whole prompt again, minutes
    for each step (comment at `openai-chat.ts:554-555`,
    `docs/verification/openai-tools.md:199-239`).
  - Changes: PR 5.4, P772 (the pieces of a continued reply stay separate
    messages in the replay), and the step that adds a rebuild.
- **P995 (plan, steps 2 and 5). One `ConversationKey { thread, bot }` for
  every cache of a conversation.** Each map that holds state of one
  conversation in the driver takes this type as its key: the kept turns,
  the session grants, the servers listed last turn, the repeat counter.
  The type has no constructor from a thread id alone.
  - **Problem in the reference:** the caches of one conversation use three
    keys. The replay records and the session grants use
    `[threadId, botId]` (`server/drivers/openai-chat.ts:436`, `:487`). The
    listed servers use `botId ?? threadId` (`:464`). The refused windows
    use the model only (`:178`). Before `76bc99a4c` the replay records
    used the thread id only. "Thread ids may coincide across bots"
    (`:435`), so one bot could get the kept turn of another bot, with its
    tool calls and tool results, as its own history. The text match of
    the replay made this unlikely, but not impossible. No test checks two
    bots on one thread id. Section 5 of `changelog.md`: "Busy" and races
    between bots ("scope broker socket by bot id, not threadId alone",
    v0.1.76), and "A secret or an access right in the wrong place" (one
    bot's tool results in another bot's request, fixed in v0.1.190).
  - A test has two bots with the same thread id and checks that no kept
    message of one reaches the request of the other.
  - Changes: PR 2 (the identifier types), PR 5.4.
- **P1009 (plan, step 5, with P775). A text call takes a required model.**
  The function that writes background text (titles, summaries, memory
  upkeep) has a `model` argument that is not optional. The caller, a side
  job, decides the model. No catalog default fills it.
  - **Problem in the reference:** `generateText` falls back to the first
    model of the catalog when the caller names none
    (`server/drivers/openai-chat.ts:934`). Before `a4d0bd238`, memory
    upkeep and skill review on ModelGo wrote with the catalog's first
    model, not with the bot's `deepseek-v4.1-flash` (commit message). The
    person paid for a model that they did not pick. The fix added one more
    fallback, `fallback.model`, before the catalog default. A caller that
    passes neither still gets the catalog default. Section 5 of
    `changelog.md`: "Usage and cost numbers corrected" (v0.1.90, v0.1.178,
    and this fix in v0.1.190).
  - Changes: PR 5.4, P775, and the side jobs of step 15.
- **P994 (plan, steps 5 and 8).** P994 of
  [`harness-upgrades.md`](harness-upgrades.md) is the same proposal. It
  has one number in both files.

## New proposals from the update to `eb9059671` (v0.1.193)

The main session gives these proposals their P-numbers. Each line in this
section is at `eb9059671`. The source is the section "Changes up to
`eb9059671` (v0.1.193)" of
[`../research/features/chat-streaming.md`](../research/features/chat-streaming.md).

- **P1336 (plan, step 5, with P1022). A context window carries its
  source.** The window of a model is a type with two fields: the number
  of tokens and where it came from (a refusal, the server's own report
  such as llama.cpp `/props`, the catalog of the connection, a table of
  known model names, or the default). The compaction and the usage event
  take this type. When the source is the default, the driver writes one
  debug log line with the model and the connection, and the settings show
  "window not known" next to the model.
  - **Problem in the reference:** the window is a plain number, and
    `contextWindowFor` falls back to 128,000 tokens with no mark
    (`server/context-budget.ts:5`, `:8-14`). Before `1083d7fdf` and
    `cda9510d9`, a bot whose model name was not in the list of a
    single-model llama.cpp server got that default, and the compaction ran
    at the wrong size (commit message). Nothing showed that the number was
    a guess. No theme of `changelog.md` section 5 fits. This is a judgment
    call.
  - Why: a wrong window is silent. It shows only as a refusal for size or
    as a compaction that comes too early. A source on the value lets a
    test and a person see a guess.
  - Source: `server/drivers/openai-compat.ts:377-402`;
    `server/drivers/openai-chat.ts:675-678`; tests in
    `server/drivers/openai-context-window.test.ts`.
  - Changes: PR 5.4 (the usage event), the window field of the catalog in
    step 5.

## New facts from the update to `eb9059671` (v0.1.193)

Each line in this section is at `eb9059671`.

- **P776.** The reference now knows that some OpenRouter models are
  text-only (`004bcf8d4`). An OpenRouter listing whose
  `architecture.input_modalities` has no `"image"` puts the model in a
  text-only set (`server/drivers/openrouter-free.ts:57-64`,
  `server/drivers/openai-compat.ts:376`). `imageInput` is now
  `fact(model)?.vision ?? !textOnly.has(model)` (`openai-compat.ts:443`,
  cited above as `:408`). For such a model the driver sends a note in
  place of an attached image, and drops a tool screenshot with a note
  (`server/drivers/openai-chat.ts:443-446`, `:793-796`). Before, each
  such turn failed with "HTTP 404: No endpoints found that support image
  input". So the problem line of P776 is partly wrong now. It still holds in these cases:
  - for each gateway and remote server that is not OpenRouter.
  - for an OpenRouter row with no `input_modalities` field
    (`server/drivers/openai-compat-openrouter-images.test.ts:21`, `:38`).
  - before the first model list arrives, and when the list fails
    (`openai-compat.ts:347`, `:375-376`).
  - for a connection with a fixed model list (`openai-compat.ts:259`).
  - for a refusal of an image: the driver still does not learn from it,
    and `openRouterFailure` has no plain sentence for the 404
    (`openrouter-free.ts:106-118`).
  So P776 is still needed. Our port can also take the input kinds from a
  listing that gives them, as the reference now does for OpenRouter. That
  fact goes in the catalog of the connection, behind a capability, not a
  URL test.
- **P1022.** A second source of the window. For a bot whose model name is
  not in the list of a llama.cpp server that serves one model, the window
  now comes from that server's `/props` `n_ctx`
  (`server/drivers/openai-compat.ts:378-401`, `1083d7fdf`, `cda9510d9`).
  Only a window that `/props` confirmed is copied. The line of the usage
  event is now `openai-chat.ts:675-678`. The cite
  `openai-compat.ts:458` (`onThisNetwork`) is now `:466`. P1336 builds on
  this.
- **P14.** For an idle limit over 300 s the reference uses a second HTTP
  client, `undici` (`server/drivers/openai-chat.ts:243`,
  `server/drivers/openai-chat-fetch.ts:3-9`). In v0.1.193 the import of
  that client broke in the split server bundle and was fixed
  (`52e796a49`, new test `server/drivers/openai-chat-fetch-bundle.test.ts`).
  Our port has one HTTP client with three timeouts, so no second path
  exists that only long limits take.

## New proposals from the update to `26a102f16` (v0.1.195)

The main session gives these proposals their P-numbers. Each line in this
section is at `26a102f16` (the tag v0.1.195). The source is the section
"Changes up to `26a102f16` (v0.1.195)" of
[`../research/features/chat-streaming.md`](../research/features/chat-streaming.md).

- **P1420 (plan, step 5, with P14 and P133). A wait slot for each local
  endpoint, with a limit and an event.** A request to a model server on
  this computer or network first takes a slot of that endpoint. The
  number of slots is a capability of the endpoint in the catalog of the
  connection: 1 for a llama.cpp server with one shared KV cache, more for
  a server that queues requests itself. The wait is our `Wait` type, with
  a limit and a reason (`changelog.md` section 7, row "A wait that does
  not end"). While a request waits, the driver emits a status event
  "waiting for the local server", and the window shows it. A Stop leaves
  the line at once. The idle timer of the request starts after the wait,
  as in the reference.
  - Kind: better than the reference.
  - **Problem in the reference:** one long turn on a local server holds
    every other model request to the same origin: the turns of all bots,
    threads and engine instances of the process, and the text jobs
    (titles, summaries). The wait has no limit of its own and sends no
    event, so the window shows a turn that does nothing
    (`server/drivers/local-server-queue.ts:4`, `:20-30`,
    `server/drivers/openai-chat.ts:219-230`, `:976`). The line came in
    v0.1.194 (`cef239717f`) and fixed the other side of the problem: two
    requests at one time could fill the shared cache of llama.cpp b12110,
    and the server then stopped both
    (`server/drivers/chat-context-room.ts:57-59`). The capacity is one
    for every local server, also for Ollama and LM Studio. Themes of
    `changelog.md` section 5: "One slow or stuck part blocks all the
    others" (v0.1.114, v0.1.136, v0.1.153, v0.1.177, v0.1.178,
    v0.1.184), and "A turn or a wait that does not end" (6 of 6 periods).
  - Option, a judgment call: a turn of the person goes before a text job
    in the line. The reference serves first in, first out
    (`local-server-queue.ts:28`, `:36`). No release problem names this.
  - Why: the person sees why the turn waits, and a stuck request ahead
    cannot hold the line for ever.
  - Changes: PR 5.4 (the driver), the endpoint fields of the catalog in
    step 5, and the wait of P14.
- **P1421 (plan, step 5, with P33 and P772). The context room of a local
  model.** Follows the reference. A local model keeps room for the reply
  in its window:
  - The reply room is the larger of 8,192 tokens and 15 % of the window,
    at most a quarter of the window and at most 32,768 tokens
    (`server/drivers/chat-context-room.ts:42-46`).
  - Before each request, the driver estimates the prompt. The estimate
    starts from the token count that the server gave for the request
    before, when the new request only adds messages at the end
    (`chat-context-room.ts:71-75`, `:95-101`). The density only makes the
    estimate larger (`:99`). A digit counts one token (`:15-27`).
  - Over the budget, the driver shrinks the prompt to 70 % of the budget,
    in at most 6 rounds (`:10-13`, `:103-107`). The order drops the tool
    output that the model has not read yet last
    (`server/drivers/chat-size-limit.ts:136-148`).
  - With no known window, nothing is trimmed (`chat-context-room.ts:104-105`).
  - With tools (P33), a reply cut at the length limit runs no tool call.
    It gets one recovery between two tool rounds: half of the budget, a
    note to write in smaller parts, and `turn.retrying` with the reason
    `context_full`. A second cut fails the turn with a plain message
    (`server/drivers/openai-chat.ts:606-607`, `:706-716`, `:771`,
    `chat-context-room.ts:48-55`, `:113-116`). The note has no product
    name (P50 of [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md)).
    The reference note has it (`chat-context-room.ts:48`).
  - Sub-option, a judgment call: also send the reply room as the output
    limit of each request (`max_tokens`). **Problem in the reference:**
    the room is only a shorter prompt. The only output limit in a request
    is the one of a text job (`server/drivers/openai-chat.ts:245`), so
    the model can still write past the room, and a second cut fails the
    turn (`:709`). No theme of `changelog.md` section 5 names this. The
    author can keep the reference.
  - Why: the reference added this in v0.1.194: "Local models finish long
    and parallel jobs. Long jobs leave room for the reply, a reply cut
    off by a full context is retried once". Before, a local model with
    tools failed at the first cut, and a full window failed the request.
    The code retries one time for each tool round, not one time for each
    turn (`openai-chat.ts:771`).
  - Tests of the reference to port as cases:
    `server/drivers/openai-chat-local-context.test.ts:142-147` (the room),
    `:149` (the digits), `:167-181` (the unread output stays whole),
    `:214-225` and `:227-234` (one recovery, then the plain message).
  - Changes: PR 5.4 for the room, P33 for the cut tool call, and the
    window of P1336.

## New facts from the update to `26a102f16` (v0.1.195)

Each line in this section is at `26a102f16`.

- **P5.** A local model with tools no longer fails at the first cut. The
  order "item, then error" stays for it: `answer.end()` sends the item of
  the shown text (`server/drivers/openai-chat.ts:706`) before the check of
  the cut (`:708`). Then a retry with `context_full` follows, or at the
  second cut the error of `cutOffMessage` (`:709`). So the four cases of
  P5 are still four cases. Only the error text of the local case changed.
  Option a covers it: the driver decides "recover or fail" before it
  sends the item.
- **P772.** "A local model with tools is not continued" stays true
  (`server/drivers/openai-chat-protocol.ts:26-30`). The turn no longer
  just fails: P1421 has the recovery. The continuation of a hosted model
  did not change.
- **P16.** The reference has four retry counters now: `attempt`,
  `resends`, `busyRetries` for each round, and `cutOffs` for the turn
  (`server/drivers/openai-chat.ts:534`, `:585-587`). `context_full`
  always says attempt 1 (`:714`). `overloaded` counts its own retries
  (`:657-658`). The proposal of one counter has one more reason.
- **P13 and P773.** One more error is found by its words: a full shared
  cache of a local server matches the words of llama.cpp b12110
  (`server/drivers/chat-context-room.ts:57-62`). In our enum it is a kind
  such as `ServerOutOfRoom`, which the HTTP adapter sets. The turn record
  now has `context_full` in its list of reasons, but still not
  `stream_cut` (`server/perf/turn-record.ts:26`). So the problem line of
  P773 still holds.
- **P14.** For a local model, each request first waits for its slot at
  the local server, and the idle timer starts only after that wait
  (`server/drivers/openai-chat.ts:219-230`). That wait has no limit
  (`server/drivers/local-server-queue.ts:20-30`). P1420 gives it one. The
  line of the idle timer is now `openai-chat.ts:222-227`.
- **P1336.** The window decides more now. With no known window, the
  context room trims nothing (`server/drivers/chat-context-room.ts:104-105`).
  The tool menu takes 10 % of the window as its share, and 128,000 tokens
  when the window is not known (`server/mcp-tool-menu.ts:9-11`, `:36-39`).
  The driver gives the menu `windowOf(model) ?? modelContextWindow(model)`
  (`server/drivers/openai-chat.ts:181`, `:563`). So a guessed window now
  also decides whether the prompt is trimmed and how many tools are
  listed. A window with its source shows these guesses.
- **P1022.** Two more parts keep the start of a request the same:
  - The order of the servers that the bot used is read one time for each
    conversation and then kept, because "a tool list that changes
    mid-conversation makes the model read the whole prompt again"
    (`server/tool-usage.ts:129-139`, used at
    `server/drivers/openai-chat.ts:563`).
  - The trim of the context room goes to 70 % of the budget, so the next
    rounds add to a stable start (`server/drivers/chat-context-room.ts:10-11`).
- **Lines that moved.** `server/drivers/openai-chat.ts` grew by 36 lines.
  The cites of the sections of the update to `eb9059671` move:
  - `openai-chat.ts:675-678` (P1336, P1022) is now `:697-700`.
  - `openai-chat.ts:443-446` and `:793-796` (P776) are now `:449-452` and
    `:825-828`.
  - `openai-chat.ts:243` (P14) is now `:248`.
  - `openai-chat.ts:554-557` at `54a74441f` (P1022) is now `:560-563`.

## New facts and proposals from the update to `741b0e8684` (after v0.1.198)

Each line in this section is at `741b0e8684` (upstream `main`,
2026-12-07). The two commits of the range are in no tag yet. The source
is the section "Changes up to `741b0e8684` (after v0.1.198)" of
[`../research/features/chat-streaming.md`](../research/features/chat-streaming.md).
The main session gives the P-numbers.

### New facts for proposals that exist

- **P1420.** The reference took one part of this proposal, and the part
  does not work yet.
  - `6e4b15e01c` adds a config field `localConcurrency` to a connection
    of the generic service: the number of requests that its local server
    serves at one time (`server/drivers/openai-compat.ts:121-124`). The
    line for each local server takes it as its slot count
    (`server/drivers/local-server-queue.ts:20`, `:25`,
    `server/drivers/openai-chat.ts:222`). The default stays 1
    (`local-server-queue.ts:7`). This is the "number of slots for each
    endpoint" of P1420, but it is a field of the config, not a fact of
    the catalog.
  - From the code: `decodeConfig` does not copy the field
    (`openai-compat.ts:180-212`), and the registry makes each instance
    from the decoded config (`server/harness/registry.ts:257`, `:261-266`).
    So each local origin still has one slot. P1722 below covers this.
  - The rest of the problem line of P1420 stays true: the wait has no
    limit of its own and sends no event (`local-server-queue.ts:26-36`),
    and a text job waits in the same line.
  - The cite `server/drivers/local-server-queue.ts:4` of P1420 is now
    `:7`, and `:20-30` is now `:26-36`. The cite
    `server/drivers/openai-chat.ts:219-230` is now `:222-233`.
- **P14.** The idle timer still starts after the wait for a slot. The
  call is now `server/drivers/openai-chat.ts:222`. The timer is at
  `:225-230` (`:222-227` at `26a102f16`), and it starts at `:232`.

### New proposals

- **P1722 (plan, step 5, with P1420). The slot count of a local endpoint
  is one checked value, and a test goes from the saved config to the
  line.**
  - Kind: better than the reference.
  - **Problem in the reference:** a person who sets
    `localConcurrency: 8` for an oMLX or vLLM server still gets one
    request at a time. The config type has the field and the runtime
    reads it (`server/drivers/openai-compat.ts:121-124`, `:477`), but
    `decodeConfig` builds a new object without it
    (`openai-compat.ts:180-212`). The new tests call the line directly
    (`server/drivers/local-server-queue.test.ts:5-42`), so no test sees
    the drop. Also, two instances with the same origin share one count,
    and each request compares the count with the value of its own
    instance (`local-server-queue.ts:11-15`, `:25`). So one instance with
    a high value can pass the one slot that another instance needs for a
    llama.cpp server. Theme of `changelog.md` section 5: "One slow or
    stuck part blocks all the others" (v0.1.114, v0.1.136, v0.1.153,
    v0.1.177, v0.1.178, v0.1.184): the commit aims at it, and the
    dropped field leaves it open. The dropped field itself is in no
    release note. This part is a judgment call.
  - What:
    1. The slot count is a field of the endpoint in the catalog of the
       connection (P1420), an integer from 1 to a fixed maximum. The
       decode refuses another value with a typed error.
    2. The line has one count and one value for each origin. Two
       connections that name one origin with two values are a typed
       error at load, not a silent mix.
    3. A test loads a saved config with a slot count of 4, starts five
       requests against a fake server, and checks that four run and one
       waits.
  - Why: a setting that is saved and then dropped looks like a fix to
    the person and does nothing. Our decode of a config is one typed
    function, so a test can cover the whole path.
  - Changes: P1420, PR 5.4, the endpoint fields of the catalog in step 5.

## New facts and proposals from the update to `551b3a887f` (v0.1.199 and after)

Each line in this section is at `551b3a887f` (upstream `main`,
2026-12-08). The commits `9ad7c8677e` and `37e62952ef` are in the tag
v0.1.199. The source is the section "Changes up to `551b3a887f` (v0.1.199
and after)" of
[`../research/features/chat-streaming.md`](../research/features/chat-streaming.md).
The label P1756 is a label of batch 25. The main session gives the
P-numbers.

### New facts for proposals that exist

- **P1022.** Two more parts keep the start of a request the same:
  - The servers that the bot listed last turn keep their order at the
    top of the tool list (`server/drivers/openai-chat.ts:181`, `:876`,
    `server/mcp-tool-menu.ts:27-29`, `:67-72`). A change of the rank of
    use no longer moves them.
  - With no list from last turn, a hosted model waits at most 3 s for the
    servers before its first request
    (`openai-chat.ts:566-568`, `server/drivers/chat-mcp-tools.ts:94`,
    `:814`). So fewer servers join in the middle of the first turn.
  - The cite `openai-chat.ts:560-563` of the update to `26a102f16` is now
    `:566-568`.
- **P995.** The key of the servers listed last turn now decides two more
  things: the start grace and the pinned order. It is still
  `turn.botId ?? turn.threadId` (`openai-chat.ts:472`). The comments of
  the reference say "a conversation's first turn"
  (`chat-mcp-tools.ts:93`, `:143`) and "an earlier turn of this thread"
  (`mcp-tool-menu.ts:27`). The code keys by bot. So a new conversation of
  a bot gets the order and the wait of its last conversation. Inferred,
  no test. A `ConversationKey` makes the choice clear in the type.
- **P7** of [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md) has
  the new field `refusedAfterReply` of `runtime.error`
  (`packages/phone-protocol/src/runtime-events.ts:215-218`).

### New proposals

- **P1756 (plan, step 5, with P1022 and P995). A bounded wait for the
  tool servers before the first request of a conversation.** On the
  first turn of a conversation, our chat driver waits at most a fixed
  time for the tool servers that are still starting. The bound is a
  field of the config with a default, and the key is the
  `ConversationKey` of P995.
  - Kind: follows the reference for the wait. The key is a judgment call.
  - The reference: 3,000 ms (`chat-mcp-tools.ts:94`). The wait ends when
    all servers settle, when the time passes, or at a Stop
    (`chat-mcp-tools.ts:114-118`). A server that is still starting joins
    later. A local model waits for every server.
  - Why: the commit message says that this lists "what starts quickly ...
    from step one again". The wait has a bound, so one slow server does
    not hold the turn. Section 5 of `changelog.md`: "One slow or stuck
    part blocks all the others".
  - The choice of the key is for the author. Option a: the conversation,
    as the comments of the reference say. Option b: the bot, as the code
    of the reference does. With option b, a bot that works in two
    conversations keeps one tool list, so its cache stays the same across
    them.
  - Changes: P1022, P995, PR 5.4.

## New facts and proposals from the update to `3597bf62b6`

Batch 26 read `c699f80144` (v0.1.200) and `3ae5232968` (v0.1.201) of the
Claude driver. The research file has the facts in "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line number here is at
`3597bf62b6`. The labels P1796 to P1798 are labels of batch 26.
The main session gives the P-numbers.

### New facts for older proposals

- **P1756.** The cite `chat-mcp-tools.ts:814` is now `:824`
  (`181d94661c`). `:94` and `:114-118` do not move. No change to P1756.
- **P7** of [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md):
  the cite `runtime-events.ts:215-218` is now `:236-238`.
- **P1420 and P1722.** `c449571814` (v0.1.200) moved the lines of
  `server/drivers/openai-compat.ts`. The field `localConcurrency` is now
  at `:126-129`. `decodeConfig` is now at `:185-218`, and it still does
  not copy the field. The line that reads the field is now `:482`. That
  line gives `livenessEveryMs`, `localModel` and `localConcurrency` only
  when `servesLocalModel` is true (`:134-136`). This is the case for a
  connection with `local: true`, a loopback name, a `.local` name or a
  private address written as an IP literal. A public name such as
  `10.example.com` without `local: true` no longer gets the one-slot
  line (`:34-41`). P1722 stays true. See the research file,
  "Changes up to `3597bf62b6`", the paragraph "A local model is an
  address, not a name".

### New proposals

- **P1796 (plan, step 5, the driver contract). The events of a
  sub-agent are a separate typed stream.** A driver event has an owner:
  the turn, or one sub-agent of the turn. Only an event that the turn
  owns can make a reply, a usage figure, a sign-in state or the end of
  the turn. The type of the event makes this sure, not a list of frame
  types in each driver.
  - Kind: better than the reference.
  - **Problem in the reference:** one list of five frame types decides
    which frames of a child stop before the parent
    (`server/drivers/claude.ts:1158`).
    1. Before v0.1.200 the reports of a child became replies of the bot.
       The release note of v0.1.200 says: "keep subagent transcripts out
       of parent chats" (#9112).
    2. Before v0.1.200 the sign-in recovery and the refusal reader read
       each frame first, also a frame of a child
       (`claude.ts:1149-1150` at `c699f80144^`). So a child's "Not
       logged in" could start the sign-in recovery of the parent.
       `c699f80144` moved them after the check. Its test sends a child
       "Not logged in" (`server/drivers/claude-subagent.test.ts`).
    3. A frame outside the list with `parent_tool_use_id`, for example a
       `rate_limit_event`, still reaches the sign-in recovery and the
       refusal reader of the parent (`claude.ts:1163-1164`). Whether the
       CLI sends such a frame is not verified.
  - Section 5 of `changelog.md`: "The same work done or delivered two
    times, or lost" and "Sign-in to an engine, and engine CLIs that
    change". Both fixes came in v0.1.200 and v0.1.201.
  - Options:
    1. A field `owner: Owner` on each event, with `enum Owner { Turn,
       SubAgent(SubAgentId) }`. Simple, but each consumer must check it.
    2. Two enums: `TurnEvent` and `SubAgentEvent`, in one wrapper
       `DriverEvent::{Turn(TurnEvent), SubAgent(SubAgentId,
       SubAgentEvent)}`. `SubAgentEvent` has no variant for a reply, a
       usage or an end of the turn, so the compiler stops a wrong use.
       Recommended.
  - Files: ours `bot-protocol` (the event types), the `Driver` trait in
    `bot-engine`, the Claude driver. Reference
    `packages/phone-protocol/src/runtime-events.ts:140-158`,
    `server/drivers/claude-subagents.ts:129-141`.
  - Changes: P5, step 5.
- **P1797 (plan, step 5, with P1796). A sub-agent has the
  visibility of its turn.** When a turn is private (for example the turn
  of a goal coordinator), each row and each event of its sub-agents is
  private too. The runtime decides this once, for the turn, and all
  consumers read the same decision.
  - Kind: better than the reference.
  - **Problem in the reference:** two rules do not agree.
    1. The main listener does not send a `subagent.*` event of a goal
       coordinator turn to the clients (`server/index.ts:6264`).
    2. The sub-agent listener is a separate listener with no such check
       (`index.ts:6223`, `server/host/subagent-messages.ts:63-104`). It
       appends and patches the row, and the store sends each row to the
       clients (`index.ts:4471-4476`).
    3. The preview of the prompt already goes out with the `item.started`
       of the parent's `Agent` call, which is not filtered
       (`server/drivers/claude.ts:1268`). The new content is the
       transcript and the report of the child.
    Inferred from the code. No test read.
  - Section 5 of `changelog.md`: none names this case. It is a judgment
    call. The nearest theme is "A secret or an access right in the
    wrong place".
  - Options:
    1. Each consumer checks the visibility of the turn. This is the
       design of the reference, and one consumer can forget it.
    2. The runtime stores the visibility on the turn row, and the
       broadcast reads it for each row and event of the turn.
       Recommended.
  - Files: ours `bot-core` (the turn row), the broadcast in `bot-cli`.
    Reference `index.ts:6223`, `:6264`, `:4471-4476`.
- **P1798 (plan, step 5, with P5). The live text of a sub-agent is
  live only.** The driver sends the new part of the text of a child, not
  the whole text up to now. The bus joins these parts as it joins
  `content.delta`. The store writes the text of a child only at a
  complete message of the child and at its end.
  - Kind: better than the reference.
  - **Problem in the reference:** each `text_delta` of a child sends one
    `subagent.updated` with the whole text up to now
    (`server/drivers/claude-subagents.ts:112-116`). The bus joins only
    `content.delta` (`server/harness/bus.ts:159-167`). So each piece
    writes one line with the whole text to the event log
    (`bus.ts:211-214`), redacts the whole record and updates its SQLite
    row (`subagent-messages.ts:52-54`, `:90-101`,
    `server/store.ts:1215-1222`). The bytes grow with the square of the
    length of the text. Nobody measured it. When the log queue is full,
    the bus drops the log lines of events that are not terminal
    (`bus.ts:215-217`). So the text of a child can push other log lines
    out.
  - Section 5 of `changelog.md`: "One slow or stuck part blocks all the
    others". This case is a judgment call: no release note names it.
  - Options:
    1. Keep the reference: simple, but the cost grows with the text.
    2. Send the new part only, and mark it live only (as `item.output`
       of the reference, which the bus never logs). Store the text at a
       complete message. Recommended.
    3. Cut the live text at a fixed size. Simple, but the person loses
       the start of a long text.
  - Files: ours the bus in `bot-core`, the Claude driver. Reference
    `claude-subagents.ts:112-116`, `bus.ts:159-167`,
    `subagent-messages.ts:90-101`.
