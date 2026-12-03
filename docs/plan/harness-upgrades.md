# Plan: Harness upgrades

The proposals from the research file
[`../research/features/harness-upgrades.md`](../research/features/harness-upgrades.md).
The steps, the pull requests and the order are in
[`README.md`](README.md). The author decides each proposal. Then it
becomes a decision, a pull request or a choice, and its text leaves this
file.

- **Steps:** 5, 8.
- **State:** open. No proposal is decided.
- **Reference checked at:** `ad27f0716` for the research file. Updated on
  2026-12-01 to `54a74441f` (the tag v0.1.190) for the changes of the
  section "Changes up to `54a74441f` (v0.1.190)". The commits from
  `ad27f0716` to `fa1a92378` are not read yet for this feature. They
  belong to the catch-up batch.

The older proposals of this feature are in section 8 of the research file and are not in a plan file yet. Item 13 there (a window-sized rebuild) is now "follow": the reference builds it for engines that replay natively (`server/host/resume-check.ts:41-44`).

## New proposals from the update to `54a74441f` (v0.1.190)

The main session gives these proposals their P-numbers. Each line in this
section is at `54a74441f`. The source is the section "Changes up to
`54a74441f` (v0.1.190)" of
[`../research/features/harness-upgrades.md`](../research/features/harness-upgrades.md)
and of [`../research/features/chat-streaming.md`](../research/features/chat-streaming.md).

- **P994 (plan, steps 5 and 8, with P33). `bot-core` stores the request
  messages of each round with the turn.** For a driver that sends the
  history with each request, `bot-core` stores the messages of each round
  as the driver sent them, after redaction. The key is the thread, the
  bot, the engine instance and the model. A failed or stopped turn keeps
  its complete rounds: each tool call with its results. A round that did
  not complete is not kept. The driver gets the earlier rounds through its
  turn input from the store, not from its own memory. The redaction runs
  before the bytes go to the provider, so the stored bytes and the sent
  bytes are the same, and no secret reaches the store.
  - **Problem in the reference:** the kept turns are two maps in the
    memory of the process (`server/drivers/openai-chat-replay.ts:75-76`).
    The driver keeps a turn only when it ended `ok`
    (`server/drivers/openai-chat.ts:850`). So after an app restart, a
    failed turn or a stopped turn, the next request has only the stored
    reply text. The model does not see which tools ran and what they
    returned. It can run a tool with a side effect again. Inferred, not
    tested. The start of the request also changes, so the prompt cache
    misses one time (`docs/verification/openai-tools.md:199-239` names
    "an app restart"). Section 5 of `changelog.md`: "State lost at a
    restart or a crash" (v0.1.24, v0.1.165, v0.1.180) and "The same work
    done or delivered two times, or lost" (v0.1.150, v0.1.182).
  - A test stops a turn after a tool round, starts the server again, and
    checks that the next request has the round as sent.
  - P994 of [`chat-streaming.md`](chat-streaming.md) is the same proposal.
    It has one number in both files.
  - Changes: step 8 (the store of threads and messages), PR 5.4, P33.
- **P1015 (plan, step 8, with P994). A kept turn is keyed by the message
  id.** Each entry of the transcript that a driver gets carries the id of
  its message. A kept turn is keyed by the id of its user message. The
  replay finds it by that id, with no text match.
  - **Problem in the reference:** the transcript has no message ids
    (`server/contracts.ts:171`). So the replay finds a kept record by the
    text of the user message, or by a record whose text ends with it, and
    by a SHA-256 hash of the message before it
    (`server/drivers/openai-chat-replay.ts:45-56`). It then checks that the
    stored replies still equal the kept ones (`:65-66`). A steer text in a
    turn adds a user entry after the replies, so this check probably fails,
    and the turn goes again as text only. Inferred, not tested. Judgment
    call: no section 5 row names this problem. An id removes the guess.
  - Changes: step 8, P994.
- **P1016 (plan, step 8, with P994 and P1022). The replay budget counts the
  stored round bytes.** The budget of the replay counts the text of the
  conversation and the bytes of the stored rounds (P994) that go with it.
  So the first request after a long tool turn fits the window.
  - **Problem in the reference:** the budget counts only the text of the
    conversation. The comment says so: "the engine's replayed tool calls
    and results come on top, and compaction, timed by the whole request's
    size, folds both" (`server/host/resume-check.ts:39-40`). The kept
    turns can hold up to 64 MiB in total
    (`server/drivers/openai-chat-replay.ts:20`). Only a compaction, which
    the usage of the last turn times, or a refusal of the provider catches
    the growth. After a refusal, the smaller resend drops earlier messages
    (`server/drivers/chat-size-limit.ts:139-140`), so the start of the
    request changes. Inferred, not tested. Judgment call: no section 5 row
    names this problem.
  - Changes: step 8, the step that adds a rebuild.
- **P1022 (plan, step 5).** P1022 of [`chat-streaming.md`](chat-streaming.md)
  is the same proposal. It has one number in both files. For this feature
  it holds the stable cut points and the budget sized by the window, each
  behind a capability flag of the driver, not a driver kind
  (`server/context-rebuild.ts:180-198`, `:242-247`,
  `server/host/resume-check.ts:41-44`).

## New proposals from the update to `eb9059671` (v0.1.193)

The main session gives this proposal its P-number. The WA label is
temporary and shares one sequence with
[`acp-engine-details.md`](acp-engine-details.md) and
[`acp-core.md`](acp-core.md). Each line in this section is at
`eb9059671` (the tag v0.1.193). The source is the section "Changes up to
`eb9059671` (v0.1.193)" of
[`../research/features/harness-upgrades.md`](../research/features/harness-upgrades.md).

- **P1329 (plan, step 8, with P1016). The replay text of a message is its
  own function in `bot-core`, and it drops each part that only the window
  uses.** A stored message can hold data for the window only, for example
  a hidden payload of a quote. One function makes the text that an engine
  reads. The replay, the budget of P1016 and the resume record use only
  that function.
  - Kind: follows the reference. Its `contextText` removes the hidden
    citation payloads before a replay
    (`server/delta-context.ts:23-32`; `fae1b3d895`). Judgment call: no
    problem of `changelog.md` section 5. The gain is prompt space.
  - Importance: low.
