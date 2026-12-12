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
- Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. This
  update covers only `eb9059671..26a102f16`. The reference tried a SQLite
  registry and returned to `bots.json`, and a `/btw` side question can
  now become a fork. The section "New proposals from the update to
  `26a102f16` (v0.1.195)" has three proposals, P1410 to P1412. No earlier
  proposal is overtaken.
- Updated on 2026-12-11 to commit `3597bf62b6`, the tag v0.1.201, in
  batch 26, for the section "Notes from the update to `3597bf62b6`" only.
  It has no new proposal.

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
    (`server/contracts.ts:171`, `:174` at `68e42e6e61`). So the replay finds a kept record by the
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

## New proposals from the update to `26a102f16` (v0.1.195)

The P-numbers share one sequence with
[`engine-process-lifecycle.md`](engine-process-lifecycle.md). Each line in
this section is at `26a102f16` (the tag v0.1.195). The source is the
section "Changes up to `26a102f16` (v0.1.195)" of
[`../research/features/harness-upgrades.md`](../research/features/harness-upgrades.md).
The problem numbers count the rows of section 5 of
[`../research/changelog.md`](../research/changelog.md) from 1.

- **P1410 (plan, step 8, `bot-core`, with P38 and P81). A fork and the
  messages that it starts with are one transaction.** When a fork takes
  turns that are not in the store yet (in the reference, the turns of a
  side conversation), the new thread, its rows and its leaf are written in
  one transaction with the event of the fork. A failure leaves no thread.
  - Kind: better than the reference.
  - **Problem in the reference:** a fork from a side conversation calls
    `forkTask`, then one `appendMessage` for each side turn. If an append
    throws, the route deletes the new thread
    (`server/routes/tasks.ts:185-198`). These are separate writes. Inferred:
    a crash between them leaves a fork with a part of the side turns, and
    the side conversation is lost, because it lives in memory only
    (`server/side-conversations.ts:38`). The release problem: 8 "State
    lost at a restart or a crash" (v0.1.194, the `/btw` side questions).
  - Why: our store writes the row and its event in one transaction
    (`AGENTS.md`). One transaction for the fork needs no clean-up code.
  - Importance: low. A side fork is rare, and the crash window is short.
  - Changes: step 8, the fork method of the store.
- **P1411 (plan, step 8, `bot-core`, with P1230 of
  [`store-and-data-format.md`](store-and-data-format.md)). A store test for
  each risk that made the reference drop its SQLite registry.** Before a
  store format changes, a test shows each of these: a commit is on disk
  when the call returns, a stale export never replaces newer rows at the
  next start, a switch back to the old format keeps every row, another
  reader never sees stale data, and a backup does not copy private threads
  in plain form.
  - Kind: better than the reference.
  - **Problem in the reference:** the reference added a SQLite registry
    for `bots.json` in `947bc286c6` and dropped it in `c986ae827f`, both in
    v0.1.194. The commit text lists the five risks: "commits were not
    synced to disk, a rewritten bots.json replaced newer rows on the next
    start, turning it off lost everything since, other readers of
    bots.json saw stale data, and backups copied private threads raw". The
    store makes a `JsonRegistry` again (`server/store.ts:269`). The release
    problem: 6 "A feature added then reversed" (v0.1.194).
  - Why: these five checks are cheap with an in-memory store and a fake
    clock. They catch a format change that is not safe before a release.
  - Importance: medium. It overlaps with P1230, which may hold these tests.
    The author decides where they go.
  - Changes: step 8, the tests of the store.
- **P1412 (choice, later, the Claude adapter, `bot-engine`, with P601 of
  [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md)). The CLI update
  notice comes from a list of version floors and the settings of the
  bots.** The driver keeps one list of pairs: a version floor and the
  effect that a CLI below it loses. Each effect has a condition on the
  settings of a bot, for example "tool search is on". The notice names
  each effect that the installed CLI lacks and that at least one bot of
  this engine would use, with the settings of that bot's own folder. The
  notice names those bots. One test checks each floor.
  - Kind: better than the reference. A judgment call: it answers the
    problem only in part.
  - **Problem in the reference:** the notice reads the tool search
    setting of the home folder only. The engine check passes `homedir()`
    as the folder (`server/drivers/claude.ts:1632`). A turn reads the
    setting of its own folder (`claude.ts:757`, with `turn.cwd`), from the
    local settings, the project settings, the person's own settings and
    then the environment (`server/drivers/claude-tool-search.ts:105-119`).
    Inferred: a person who turns tool search off for the folder of one
    bot still sees "Update Claude Code for smaller turns". One function
    maps the version and this one flag to one of two notices, and the
    first range that matches wins
    (`server/drivers/claude-cli-version.ts:45-72`). Commit `5d0fc31c64`
    adds the floor 2.1.285 and the notice for Claude Code 2.1.267 to
    2.1.284. Commit `688e846e1d` adds the tool search check. Both are in
    v0.1.194. The release problems: 4 "Sign-in to an engine, and engine
    CLIs that change" (the reference adds one hand-made floor for each
    CLI behaviour, `claude-cli-version.ts:8-20`, `:28`, `:33`), and 11
    "The size of the tool list of one turn" (a CLI below 2.1.285 sends
    each tool whole, `:31-33`).
  - Why: a snapshot belongs to one engine instance, but the settings that
    decide an effect belong to each bot folder. A notice that reads the
    folders of the bots gives no false alarm, and a new floor is one new
    pair, not one more branch.
  - Importance: low. A false notice costs only one needless update.
  - Changes: the version module of the Claude adapter, and the engine
    status of the window.

## New proposals from the update to `68e42e6e61` (v0.1.198)

Each line in this section is at `68e42e6e61` (the tag v0.1.198). The
source is the section "Changes up to `68e42e6e61` (v0.1.198)" of
[`../research/features/harness-upgrades.md`](../research/features/harness-upgrades.md).
That update read only the owned commits `b376a3cea9` and `339aad71f2` of
worktree `update-link-apps-198`. The proposal has the prefix ZD of
the worktree. The main session gives the P-number. The
problem numbers count the rows of section 5 of
[`../research/changelog.md`](../research/changelog.md) from 1.

- **P1644 (plan, step 8, `bot-core`, with P1582 of
  [`image-generation.md`](image-generation.md)). A turn that runs on
  another engine for one turn does not make the thread "switched".** The
  store records the engine of each turn. A turn on the main engine after
  a routed turn resumes the main engine's session and sends only the
  turns that it did not see. The preamble "the user switched this bot
  over to you" is only for a real change of the thread's model.
  - Kind: better than the reference. A judgment call: no release names
    it.
  - **Problem in the reference:** `markTaskDispatched` stores the engine
    of a picture turn as `lastInstanceId` (`server/index.ts:8335-8336`).
    The next text turn on the main engine is then "fresh"
    (`server/turn-context.ts:29`; `server/resume-plan.ts:23`). It does not
    resume, and on an engine with no native replay it sends the whole
    history after "[You are joining this conversation mid-thread (the
    user switched this bot over to you). The conversation so far:]"
    (`server/turn-context.ts:36-37`, `:84-88`). So each change between a
    picture turn and a text turn sends the whole history again, with a
    preamble that is not true (derived, not run). The nearest release
    problem: 13 "Usage and cost numbers corrected". This is real input,
    not a wrong count.
  - Why: the reference already keeps a cursor for each engine
    (`resumeCursors`) and a delta for the engines that resume strictly
    (`server/resume-plan.ts:25-27`). A routed turn can use the same delta.
  - Importance: low until we have an image route.
  - Changes: step 8, the turn record and the resume plan.

### Notes from v0.1.198 for proposals that exist

- No proposal of this file changes. The model of a My Cloud thread that
  this computer's page sets (`339aad71f2`) goes through the place's own
  route (`server/places/place-proxy.ts:12-13`, `:56`), so the rebuild
  rules of section 3.6 apply on the place.

### New proposals of batch 23

Each line in this section is at `68e42e6e61`.

- **P1660 (plan, step 8, the store, with item 1 of section 8 of the
  research). A change of a thread record and its rollback are one typed
  transaction.**
  - Kind: better than the reference, a judgment call.
  - **Problem in the reference:** `commitRegistryChange` copies only the
    record and the tasks that the caller lists in `touched`, then runs a
    change that edits memory in place (`server/registry-save.ts:18-28`).
    A change that edits another task is caught only under Vitest or with
    `OMB_BOTS_SAVE_CHECK=1` (`:27-32`, `:59`). On a production server
    such an edit is not rolled back after a failed save. Inferred from
    the code, not tested. The nearest release problem: 6 "A feature
    added then reversed" (the SQLite registry of `947bc286c6` was
    dropped because a rewritten `bots.json` replaced newer rows).
  - Why: the AGENTS.md rule says each state change writes the row and its
    event in one transaction before anything acts on it. A SQLite
    transaction rolls back each row it touched, with no list from the
    caller.
  - Importance: medium. A wrong `rewound` or `resumeCursors` after a
    failed save gives a turn that resumes the wrong session.
  - Changes: step 8. The store changes a thread only through a
    transaction that takes the thread ids it may change. A write to
    another thread is a typed refusal, in each build, not only in tests.
  - Done when: a test with an in-memory store makes the save of a thread
    change fail. Every field of every thread is the same as before the
    change, and a change that writes a thread it did not name is refused.
  - Source: `server/registry-save.ts:18-38`, `:59`, `:62-75`;
    `server/registry-store.ts:104`.

## New proposals of batch 25 (update to `551b3a887f`)

The research file has the facts in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f`. The agent numbered the proposal with the prefix VE-proc.
The main session gives the P-number. Updated on 2026-12-08 to commit
`551b3a887f` (batch 25) for this section only.

- **P1768 (step 8, `bot-store` and `bot-core`). A conversation made
  ahead is a state of the thread row.** When the app makes a conversation
  before the first message, the store writes the thread with the state
  `prepared` and its event in one transaction. The lists read the state.
  The first message changes the state to `open` in the same transaction
  as the message. At start, the runtime removes each `prepared` thread
  with no message.
  - Kind: better than the reference.
  - **Problem in the reference:** the thread is a normal task in the
    store (`server/routes/tasks.ts:267-268`). The fact "made ahead" is in
    a second file, `prepared-threads.json`, written with no fsync
    (`server/prepared-threads.ts:30`, `:46-50`). A system crash or a power
    loss after the task is saved and before that file is on disk leaves a blank conversation
    that is not in the file. Then `restore` does not remove it (`:73-82`)
    and the lists show it. From reading, not run. Release problem 8:
    "State lost at a restart or a crash".
  - Why: the `AGENTS.md` rule says each state change writes the row and
    its event in one transaction. One row with one state has no second
    file to lose.
  - Done when: a test with an in-memory store makes a prepared thread,
    stops the runtime before the first message, starts it again, and
    finds no thread. A second test checks that a thread with a message is
    never removed.
  - Importance: low. The cost of the failure is one empty conversation in
    a list.
  - Source: research "Changes up to `551b3a887f`", item 1.

## Notes from the update to `3597bf62b6` (batch 26)

The research file has the facts in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference here is
at `3597bf62b6`. This update has no new proposal for this file. The
commits `b0b1bb2148` and `42a90fbdc0` change nothing here.

- **P1768.** The cites moved: `restore` is at
  `server/prepared-threads.ts:81-90`, not `:73-82`. The write is still
  `durable: false` (`:30`). `3e5879251c` (not owned) adds `unlisted`, so
  the lists do not show a conversation while `retire` removes it (`:32`, `:41-44`, `:59-62`). The problem of P1768 (a crash
  before the file is on disk) did not change.
- **P1644.** A reset or a rewind on pi now also ends the kept pi process
  (`server/drivers/pi.ts:212`, `server/drivers/pi-warm.ts:61-62`,
  `:102`). The resume rules of `server/resume-plan.ts` and
  `server/turn-context.ts` did not change in the range.
- **Section 3.6 of the research (resume or rebuild).** Two more cases
  use the recovery text. A pi cursor whose file is missing starts a new
  session with it (`server/drivers/pi-session.ts:22-30`,
  `server/drivers/pi.ts:209-210`). A broken saved session of the SDK
  coding engine starts a new session with it, and the ACP core never
  resumes the broken one again (`server/drivers/grok-build/driver.ts:189-198`,
  `server/drivers/acp/core.ts:464`, `:1380`). So two more engines
  rebuild a session that they cannot load. This supports item 13 of
  section 8 of the research (a rebuild sized to the window).
