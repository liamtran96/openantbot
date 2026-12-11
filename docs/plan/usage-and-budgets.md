# Plan: Usage and budgets

The proposals from the research file
[`../research/features/usage-and-budgets.md`](../research/features/usage-and-budgets.md)
(batch 7, reference commit `96ff84455`; updated to `54a74441f`, the tag
v0.1.190, to `eb9059671`, the tag v0.1.193, and on 2026-12-05 to
`26a102f16`, the tag v0.1.195). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 2, 5 and 8, a new step after 15 for caps (P381), and later
  (P383). P1179 (the update to v0.1.190) goes to step 8 with P380.
- **State:** all open. The update to `26a102f16` adds P1414 to P1416
  and P1419.
- **The main finding:** the reference writes one row to a usage ledger for
  each settled turn, through one function, `bookTurnUsage`. The Usage page,
  the caps and the bot's `usage_limits` tool read this ledger. A failed write
  loses the row, and a stalled turn or a failed dispatch writes no row. Caps
  are checked only before a turn starts, so a running turn always finishes
  (`server/index.ts:1342-1351`, `:4958`, `:7480`;
  `server/usage-ledger.ts:129-140`).

## Proposals

- **P378 (plan, steps 2 and 5, `bot-protocol`). Usage on `turn.completed`.**
  `TurnCompleted` gets an optional `usage: Option<TurnUsage>`
  (`crates/bot-protocol/src/event.rs:26-27`). `TurnUsage` has `fresh_input`,
  `cache_read`, `cache_write`, `output` and `reasoning`, each an
  `Option<u64>`, and none overlaps another. It also has
  `cost: Option<Cost>`. This amends decision D20. With no usage, the JSON
  leaves the field out, so the test of step 2.4 (`event.rs:66-77`) still
  passes.
  - **Problem in the reference:** The word `input` has three meanings, so
    the live and the settled Claude figures for one turn disagree
    (`server/drivers/claude.ts:1475`, `:1552`). The ledger can store a
    cached count larger than the input
    (`server/drivers/openai-chat-cached-input.test.ts:32`). The release
    problem: "Usage and cost numbers corrected" (v0.1.92, v0.1.170).
  - Why: follows the reference, which puts one usage figure for each turn
    on the last event. Better than the reference: the token fields are
    separate. The reference has three meanings of `input`, and it stores a
    cached count larger than the input.
  - Source: `packages/phone-protocol/src/runtime-events.ts:61-71`;
    `shared/usage-insights.ts:1-7`; `server/drivers/claude.ts:1503`,
    `:1579`; `server/drivers/openai-chat-cached-input.test.ts:32`.
- **P379 (plan, step 5, `bot-engine`). The chat driver reports usage.**
  PR 5.1 adds `stream_options: { include_usage: true }` to the request and a
  `usage` field to a chunk. PR 5.4 accepts a last chunk that has `usage` and
  no `choices`. It adds up the rounds of one turn and puts the total on
  `turn.completed`. A driver always gives the figures of one turn, so the
  core needs no capability flag for the ledger. If a later trace of each step
  needs the kind of report, it is a driver capability, not an engine name.
  - **Problem in the reference:** The trace recorder reads the token updates
    by engine name, so an engine that is not on its lists gets no tokens for
    its steps (`server/usage-trace/recorder.ts:87-90`). The release problem:
    "Usage and cost numbers corrected" (v0.1.90, v0.1.170).
  - Why: follows the reference. Better than the reference: its recorder
    chooses by engine name, which `AGENTS.md` forbids.
  - Source: `server/drivers/openai-compat.ts:423`;
    `server/drivers/openai-compat.test.ts:746`;
    `server/drivers/openai-chat.ts:130-136`, `:411-412`, `:735-744`;
    `server/usage-trace/recorder.ts:87-90`.
- **P380 (plan, step 8, `bot-core`, amends P124). The ledger table.** A
  `turn_usage` table with a unique `(thread_id, turn_id)`, written in the
  same transaction as the end of the turn. A stalled turn and a failed
  dispatch also write a row, with what they reported. The totals of a thread
  are a query of this table, not a second store.
  - **Problem in the reference:** A failed append loses the usage row
    (`server/usage-ledger.ts:129-140`). A stalled turn and a failed dispatch
    delete their tokens and write no row (`server/index.ts:4958`, `:8395`).
    The thread totals in `bots.json` are a second store, so two pages can
    show different totals for one bot (`server/store.ts:1804-1841`). The
    release problem: "Usage and cost numbers corrected" (v0.1.90, v0.1.178).
  - Why: follows the reference, which writes one row for each settled turn,
    for a success or a failure. Better than the reference: there a failed
    write loses the row, the stall path and the failed dispatch drop the
    tokens, nothing stops a second row for one turn (the trace adds such
    rows), and the thread totals in `bots.json` are a second store.
  - Source: `server/index.ts:6714-6731`, `:4958`, `:8403`;
    `docs/verification/usage-ledger.md:130-133`;
    `server/usage-ledger.ts:129-140`; `server/usage-trace/build.ts:99-108`;
    `server/store.ts:1805-1842`.
- **P381 (plan, new step after 15, `bot-core`). The cap gate.** Caps for
  each day and each month (UTC), in dollars and in tokens, for the workspace
  and for each bot. `stops` is `unattended` (the default) or `everything`. A
  token cap counts fresh input plus output. The gate is a pure check before
  each turn starts, and it gives a typed refusal. A run that already started
  is not checked again, and a running turn is never cut. Each cap and period
  has one notice, kept on disk. A refused hand-off gets its text from stored
  data.
  - **Problem in the reference:** The cap totals come from a file cache and
    a set in memory. When an append fails, the turn leaves the totals, so
    its spend does not count against a cap (`server/usage-caps.ts:157-174`,
    `server/spend.test.ts:86-91`). The release problem: "Usage and cost
    numbers corrected" (v0.1.92, v0.1.165).
  - Why: follows the reference. Better than the reference: the totals are a
    SQL sum with an index on `(bot_id, at)`. The reference reads a file cache
    again every 15 s, with a set in memory to stop a double count.
  - Source: `server/usage-caps.ts:54-57`, `:85-174`, `:224-262`;
    `server/index.ts:7444`, `:7480`, `:9598`;
    `server/host/usage-cap-gate.ts:116-175`; `docs/usage-caps.md:58-62`.
- **P382 (decision). One cap system.** Keep only the caps of P381. Do not
  port the separate monthly spend limit.
  - **Problem in the reference:** Two limit systems refuse with the same
    `spend_cap` code but use different rules. The monthly limit stops a
    person who waits, and the usage caps let that person's turn start
    (`server/spend.ts:47-60`, `server/usage-caps.ts:259-262`). The release
    problem: none; this is a judgment call.
  - Why: better than the reference: less code, and one rule for a person who
    waits. The reference has two systems with the same `spend_cap` code and
    different rules. The monthly limit exists only with the `budgets`
    entitlement.
  - Source: `server/spend.ts:35-36`, `:47-60`;
    `server/usage-caps.ts:259-262`.
- **P383 (later, a new step or with P381, `bot-core`). Cost and billing
  mode.** The cost source is `Reported`, `Estimated` or `Notional`, and the
  row stores the billing mode of the engine at the time of the turn. Use the
  list price with dated changes, then the operator's own prices, in the order
  of the reference. An unknown price stays `None` and never shows as $0. A
  partial sum carries the count of rows with no price.
  - **Problem in the reference:** The server decides "not billed" from the
    sign-in of today, so a change of sign-in changes past figures
    (`server/routes/usage.ts:49-62`). The client sum skips unknown costs and
    shows the result as the total (`src/lib/usage.ts:11-23`). The release
    problem: "Usage and cost numbers corrected" (v0.1.155, v0.1.178).
  - Why: follows the reference for the price order. Better than the
    reference: it decides "not billed" from today's sign-in. It prices a
    cache write as fresh input, but its own cost split weights a cache write
    at 1.25 times fresh input. The sum in the client skips unknown costs and
    does not say so.
  - Source: `server/model-prices.ts:17-54`; `server/prices.ts:19-37`;
    `server/routes/usage.ts:49-62`; `server/usage-trace/build.ts:243-244`;
    `src/lib/usage.ts:11-23`.
- **P384 (plan, the table "The problems of the reference").** Add P378,
  P379 and P383 to "Usage and cost numbers" (next to P124). Add P380 to "The
  same work done two times, or lost" and to "State lost at a restart". Add
  P381 to "A turn or a wait that does not end".
  - Why: P380 answers the state that the reference keeps only in memory:
    `turnUsage`, the recorder state and the attribution map. It also writes
    the Claude cost base with no durability. P381 follows the reference.
  - Source: `server/index.ts:4912`;
    `server/usage-trace/recorder.ts:131-137`;
    `server/usage-attribution.ts:7`;
    `server/drivers/claude-cost-history.ts:36`; `docs/usage-caps.md:58-62`.
- **P385 (plan, "Gaps that have no step").** Usage and budgets (part 21)
  puts its type in steps 2 and 5 (P378, P379) and its store in step 8
  (P380). It needs a new step after step 15 for caps (P381).
  - Why: caps refuse work in the runtime (step 13), in hand-offs (step 14)
    and in routines (step 15).
  - Source: `server/index.ts:7480`, `:3846`, `:8661`.

## New facts for proposals that exist

- **P251 and `changelog.md` section 7 ("Usage and cost numbers
  corrected"):** the text "input includes the cached tokens" is not at
  `runtime-events.ts:61-71`. It is at `server/drivers/claude.ts:1576-1586`,
  `server/drivers/codex.ts:1048-1049` and
  `server/drivers/openai-chat.ts:130-136`. For Claude and pi, `input` also
  includes cache writes (`claude.ts:1579`, `pi-usage.ts:47`). The lines
  `recorder.ts:87-90` choose by engine name how to read the token updates of
  each trace step. The turn total in the ledger comes from
  `turn.completed.usage` (`server/index.ts:6696`).
- **P124:** P380 folds into it and does not repeat it.

### Facts of the update to v0.1.190

The update read the reference from `fa1a92378` to `54a74441f` (v0.1.190).
The commits from `96ff84455` to `fa1a92378` are not read yet for this
feature. Each line is at `54a74441f`.

- **P381 (the cap gate):** thread titles now check the caps. The title
  gate checks the monthly limit and `usageCapGate.assertTurn(bot.id,
  false)` (`server/index.ts:7387`), and each title call checks again with
  the bot id (`server/side-jobs.ts:177-178`, wired at
  `server/index.ts:5063`). So a title counts as work that no person waits
  for: each reached cap of the server and of the bot stops it, whatever
  `stops` says (`server/usage-caps.ts:259-261`). The other side jobs give
  no bot id and "person waiting" true. So the reference has two rules for
  one question. P639 of [`helper-bot.md`](helper-bot.md) proposes one
  rule for each background call.
- **P380 (the ledger table) and [P354](chat-and-teams-site.md) (one usage
  table with a kind for each row):** a title row is a background row with
  the thread id of the conversation, or of the room
  (`server/side-jobs.ts:179`, `server/index.ts:10706`). The room total
  counts each row of its thread as one turn, and the newest row gives the
  last turn and the last speaker (`server/group-thread-usage.ts:15`,
  `:20-24`). So a title row counts as a room turn, as a keep-warm row
  already does (read from the code, not run). The kinds of P354 (turn,
  keep-warm, compaction, helper) need a kind for a title, or one kind for
  each background job. Side-job rows book with an empty trace, so a title
  row does not take the trace of the turn in the same thread
  (`server/index.ts:1346`, `:5064`).
- **[P251](context.md) (each model call books its own usage):** titles
  book now, through the side-job booking (`server/side-jobs.ts:189-203`).
  The engine check and the decide and extract models still book nothing.
  A title call can take the Responses route of the HTTP runtime. That
  route books a call that ends well and books nothing for a failed one
  (`server/drivers/openai-chat.ts:270-275`, `:940`). Before v0.1.190 a
  text call never took that route
  (`server/drivers/openai-responses.ts:49`).
- **[P255](context.md) (keep-warm, later):** keep-warm also runs on a
  custom Claude endpoint that has `cacheKeepWarm: true`
  (`server/claude-endpoints.ts:68-82`, `server/index.ts:5166-5172`).
  Before v0.1.190 it ran only on a Claude subscription sign-in. The
  comment says that the person vouches for a one-hour cache (`:68`,
  `:78-79`), and the code reads only the flag. On a metered endpoint each
  ping costs money, and a wrong flag pays for pings on a cache that lives
  five minutes. If we port keep-warm, the driver can state the cache
  lifetime as a capability. This is a judgment call, with no problem of
  section 5 by name.
- No proposal of this file becomes wrong or not needed in this range.
  The cited lines of `server/index.ts` in P380, P381, P384 and P385 moved
  before and in the range. They stay at `96ff84455` until the catch-up
  batch reads that file.

## Proposals of the update to v0.1.190

The main session gives the P-numbers.

- **P1179 (plan, step 8 with P380, `bot-core`). A background row for a
  thread carries the person of that thread.** When a background job (a
  title, memory upkeep, a summary, a skill review) books a row for a
  thread that a person started, the row gets the person of that thread,
  as a delegated turn does. Usage grouped by person then shows the cost of
  a person's own titles and upkeep as theirs.
  - **Problem in the reference:** the side-job booking sets no `email`
    and no `parent` on the row (`server/side-jobs.ts:189-202` at
    `54a74441f`). `createUsageAttribution` fills a person only for a
    `routine` row or for a row with a `parent`
    (`server/usage-attribution.ts:29-37`), and `personOf` reads only
    `trigger.email` (`:44-46`). So, grouped by person, the title of a
    person's own message shows as "Bot to bot" or "Helper model", not as
    that person (`server/usage-ledger.ts:301-340`). The title is the case
    that came with v0.1.190: the commit `e3df8bf5c` "Attribute title
    generation usage to its original private conversation" gives the row
    the thread id, not the person. The release problem: "Usage and cost
    numbers corrected": v0.1.86 had to "book turns to who started them"
    (`../research/changelog-check.md` section 6).
  - Why: better than the reference. The server already knows the trigger
    of each thread (`threadTrigger: (threadId) => turnTriggers.get(threadId)`,
    `server/index.ts:1346`), so the row can get the person when it is
    written.
  - Options:
    - a. A background row for a thread takes the person of that thread
      (this proposal).
    - b. Follow the reference: a background row has no person, and the bot
      carries the cost.
  - Source: `server/side-jobs.ts:174-206`;
    `server/usage-attribution.ts:18-46`; `server/usage-ledger.ts:301-340`
    (all at `54a74441f`); commit `e3df8bf5c`.

## New proposals from the update to `eb9059671` (v0.1.193)

The update read the commits of batch 19 that change the booking, from
`b73c43d5e` to `eb9059671` (2026-12-03, the tag v0.1.193). The range from
`54a74441f` to `b73c43d5e` is not read for this file. Each line is at
`eb9059671`. The WA labels run once across the plan files of this update, so this
file starts at P1323.

- **P1323 (plan, step 5 and the ACP adapter, later, `bot-engine`). A driver
  whose engine gives no usage in its answer reads it from the engine's
  own record, through a typed hook, with a fixed wait.** The driver part
  is in [`acp-engine-details.md`](acp-engine-details.md). The adapter gets
  the tokens of one turn from the engine's log and puts them on
  `turn.completed` (P378), not on a later update. The result is a type
  with three cases: `Counted(TurnUsage)`, `NotReported` and
  `Unreadable { why }`. A field that one step leaves out is `None` for that
  step only, and the turn sums the steps that have it, with a mark that the
  sum is partial. The wait for the end record has a limit that the driver
  states as a capability, and the turn settles when the limit ends.
  - Follows the reference: Kimi Code gives only a `stopReason` in its
    answer, so the driver reads the appended bytes of its session log, with
    no link and a size limit, and sums the steps of the main agent's turn
    and of its subagents (`server/drivers/acp/kimi-usage.ts:1-6`, `:17`,
    `:35-39`, `:64-86`, `:164-178`; commit `7dc7efbdba`). A turn that a
    Stop settled books nothing from the log (`server/drivers/acp/core.ts:1321`;
    commit `18dc199a03`).
  - **Problem in the reference:** one step with no `inputCacheRead` makes
    the cached input of the whole turn unknown (`kimi-usage.ts:128`). The
    check waits up to 40 times 50 ms for `turn.ended` before the settle,
    so a turn can end up to 2 s later (`:32`, `:155-163`). The driver sends
    the tokens as `thread.token-usage.updated`, and no ACP `turn.completed` has
    `usage` (`core.ts:502`, `:1060`, `:1369`), so the ledger depends on
    the order of the events (`core.ts:1320`: "a later context-only
    usage_update would zero them"). Read from the code, not run. The
    release problem: "Usage and cost numbers corrected" (each Kimi turn was
    booked as 0 tokens before v0.1.193).

### New facts for existing proposals (v0.1.193)

- **P378. New facts (v0.1.193):** the ACP driver of the reference still
  gives no `usage` on `turn.completed` (`server/drivers/acp/core.ts:502`,
  `:1060`, `:1369`). The Kimi tokens come as the last
  `thread.token-usage.updated` before the settle (`:1321`). This answers
  the open question of section 9 of the research file. It supports P378:
  the usage of a turn belongs on the event that ends it.
- **P379. New facts (v0.1.193):** the Kimi hook is a driver hook
  (`server/drivers/acp/driver-hooks.ts:49`, set in
  `server/drivers/acp/kimi.ts:634`), not a check by engine name. This is
  the form that P379 asks for.
- No proposal of this file becomes wrong or not needed in this range. The
  ledger, caps and price files have no change in the commits that this
  update read.

## New proposals from the update to `26a102f16` (v0.1.195)

The update read the commits of `eb9059671..26a102f16` (2026-12-05, the tag
v0.1.195) that change the booking, the price or the reading of the ledger.
The research file has them in its section "Changes up to `26a102f16`
(v0.1.195)". Each line of the reference here is at `26a102f16`. The XA
labels of this update start at P1414.

- **P1414 (later, the cap step of P381, `bot-core`). The owner chooses if a
  dollar cap counts plan value.**
  - **Problem in the reference:** since v0.1.194 Spending splits billed
    spend from plan value (`server/usage-insights.ts:64-93`;
    `server/usage-ledger.ts:372-384`), but the caps do not read `billing`.
    A grep of `server/usage-caps.ts`, `server/spend.ts` and
    `server/host/usage-cap-gate.ts` for `billing`, `onPlan` and
    `isOnPlanRow` finds nothing. So a cap can stop work at a figure that
    Spending shows as not billed. The release problem: 13 "Usage and cost
    numbers corrected" (v0.1.194). This is a judgment call: a cap on plan
    value also guards a subscription limit.
  - Ours: a dollar cap has a field `counts: Billed | BilledAndPlan`. The
    cap check sums the rows whose billing mode of P383 matches. A row with
    the mode `Unknown` counts as billed, and the cap view says how many such
    rows it counted.
  - Options:
    - a. Follow the reference: every dollar cap counts plan value.
    - b. The field `counts`, with `BilledAndPlan` as the default.
    - c. The field `counts`, with `Billed` as the default.
  - Importance: low. It matters only with a subscription engine and a
    dollar cap.
- **P1415 (plan, steps 2 and 5, and the Claude driver later, `bot-protocol`
  and `bot-engine`, with P378). An interrupted turn carries its usage and
  its cost together.**
  - **Problem in the reference:** a stopped Claude turn books the cost of
    the `result` with no usage (`server/drivers/claude.ts:1308-1311`,
    commit `963b643762`). The driver drops the assistant messages after
    Stop (`:1157-1161`), and only those messages send
    `thread.token-usage.updated` (`:1263`). The ledger then takes the last
    update (`server/index.ts:6679`, `:6755`). Inferred: the row has the
    cost of all calls and the tokens of the calls before Stop. Before
    v0.1.195 the cost was `null`. The release problem: 13 "Usage and cost
    numbers corrected" (v0.1.90, v0.1.195).
  - Ours: `TurnCompleted { outcome: Interrupted, usage, cost }` takes the
    usage and the cost from the same report of the engine. When the engine
    gives a cost but no tokens, the usage is `None` and the row has a mark
    that the tokens are partial. The contract test of P60 checks that a
    stop with a cost never books tokens of fewer calls than the cost covers
    with no mark.
  - Importance: low. It changes only the figures of stopped turns.
- **P1416 (later, the pricing module of P383, `bot-core` and
  `bot-engine`). The driver gives the price key of a model.**
  - **Problem in the reference:** the price rule picks the base model by
    the driver name, now for three drivers: `codex`, `antigravityAgent`
    and, since v0.1.194, `deepseekAgent` (`server/model-prices.ts:37-39`,
    commit `5ffaf742b3`). Each new engine with tiers adds a branch. This is
    a judgment call: no release problem names it. `AGENTS.md`: engine
    behaviour is gated by capability flags, never by a driver's name.
  - Ours: the driver states the base model to price, as a method of the
    adapter or a field of the model list. The pricing module never reads a
    driver name.
  - Importance: low.
- **P1419 (later, waits for P351 of
  [`chat-and-teams-site.md`](chat-and-teams-site.md), `bot-engine` and
  `bot-core`, with P1417 and P1418 of
  [`recovery-and-pausing.md`](recovery-and-pausing.md)). A sign-in of one
  person serves only the conversations of that person.** The owner of a
  sign-in is the `Shared | Person(id)` value of P1417. This proposal adds
  three parts:
  - A driver capability says that a subscription sign-in of this engine
    serves one person only. The account code reads that flag, never a
    driver name.
  - The runtime refuses a turn when the owner of the conversation is not
    the owner of the sign-in. The refusal is typed, for example
    `NotStarted { reason: SignInOfOtherPerson }`. A shared chat with no
    single owner gets the same refusal, and the window tells an admin to
    connect a key.
  - A call outside any conversation (a title, a permission review) never
    runs on a sign-in of one person. It gets the same typed refusal, and
    the runtime picks another engine.
  - P1418 keeps the case of an account that is not ready.
  - **Problem in the reference:** until v0.1.194 one person's Claude
    subscription sign-in served every member of a Team Cloud. The old rule
    said "Engine sign-ins on a Team Cloud are the team's ... it serves
    every member" (`server/engine-limits.ts:54` at `eb9059671`). Commit
    `680813cc4b` (v0.1.194) moves the sign-in into each person's home. A
    decorator wraps the engine and checks each turn
    (`server/engine-homes/own-claude.ts:89`, the refusal `:141-146`, the
    turn `:164-172`). A call outside a conversation throws, because it
    "serves only their own chats" (`:150`, `:160-161`). Each part finds
    the engine by its name: `own-claude.ts:23`,
    `server/engine-homes/layout.ts:66` and
    `server/routes/own-sign-in.ts:60` each name `claudeAgent`. The
    release problem: 5 "A secret or an access right in the wrong place"
    (v0.1.194).
  - Why: `AGENTS.md` gates engine behaviour by capability flags, never by
    a driver's name. A typed refusal lets the runtime choose the next step
    for each case.
  - Importance: low. It matters only when several people share one
    server. P351 proposes one person only.

### New facts for existing proposals (v0.1.195)

- **P383. New facts (v0.1.194):** the reference now stores the billing
  mode on the row: `billing?: "subscription" | "metered"`
  (`server/usage-ledger.ts:12`, `:38-39`; commits `fb24da1df6`,
  `34d2ee2a73`). A stored value wins over the sign-in of today
  (`:372-384`). This supports P383. Two parts stay better in P383: the
  reference takes the value from the last cached status read of the engine
  (`server/index.ts:1350`), and a row has no value when the engine is not
  live (`server/harness/registry.ts:433-434`), so that row still reads the
  sign-in of today. P383 takes the mode from the driver at the turn end
  and keeps `Unknown` as a value of its own. The cited
  `server/routes/usage.ts:49-62` is `:50-62`, and its comment at `:50-51`
  is now out of date.
- **P378. New facts (v0.1.195):** a stopped Claude turn now books a cost
  but no usage (`server/drivers/claude.ts:1308-1311`). See P1415.
- **P378 and P1323. Cited lines that move:** `server/drivers/acp/core.ts`
  `:502`, `:1060`, `:1321` and `:1369` at `eb9059671` are `:500`,
  `:1058`, `:1319` and `:1367` at `26a102f16`. `:1320` is `:1318`.
- No proposal of this file becomes wrong or not needed in this range. None
  is overtaken by v0.1.195.

### New proposals of batch 23

Each line of the reference here is at `68e42e6e61`.

- **P1658 (plan, step 8 with P380, `bot-core`). The totals of a room
  thread are a query of the ledger table, with no cache file.**
  - **Problem in the reference:** the totals of a room thread are summed
    from the month files of the JSONL ledger. Since `c84d30bc90`
    (v0.1.198) a second file, `room-usage.json`, keeps the place read up
    to and the totals of each month (`server/group-thread-usage.ts:102-106`).
    The reader must check the size, the inode and the last 64 bytes of
    each month file to trust that place (`:58-62`, `:86-100`). The file is
    saved at most each 5 minutes and not synced (`:105`, `:127`,
    `:144-153`). So the totals live in three places: the ledger, the
    cache file and memory. The release problem: 13 "Usage and cost
    numbers corrected". The fix came for a slow first minute of a Cloud
    server. Inferred, not measured.
  - Ours: P380 already stores each turn as a row of `turn_usage`. The
    totals of a room thread are one `SELECT ... GROUP BY thread_id` with
    an index on `thread_id`. Nothing is cached in a file, and the store
    has no second copy of the totals.
  - Done when: a test with an in-memory store writes 10,000 rows for 50
    room threads, and the totals of one thread equal the sum of its rows.
    A restart of the store gives the same totals with no file other than
    the database.
  - Source: `server/group-thread-usage.ts:102-128`, `:144-153`,
    `:155-198`; `server/index.ts:4040`.
  - Importance: low. It follows from P380, and it only removes a cache.

- **P380. New facts (batch 23):** the side question checks the usage caps
  of its bot before the call, as a person's own line
  (`server/index.ts:11885`). Its usage is booked for the bot
  (`server/side-jobs.ts:181`). The ledger table of P380 books such a row
  with the trigger `bot`.

### New facts at `741b0e8684` (after v0.1.198)

Each line of the reference here is at `741b0e8684`. The research file has
the facts in the section "Changes up to `741b0e8684` (after v0.1.198)".

- **P378. New facts:** the Claude keep-warm parser gives 0 for each token
  field that the `result` frame does not have
  (`server/drivers/claude-keepwarm.ts:72`, `:78-83`). Since `8a08cc1cba`
  the host reads a result of 0 cache reads and 0 cache writes as a failed
  request and retries it one time (`server/cache-keepwarm.ts:145-150`). It
  books the row before that check (`:131-134`), so a failed request can
  give two rows. With the `Option<u64>` fields of P378, "no report" is
  `None` and not 0, and the runtime can refuse to book a ping with no
  usage.
- **P381. New facts:** a keep-warm ping of the reference checks only the
  caps of the server and the monthly limit, never the caps of its bot
  (`server/index.ts:5167`; `server/host/usage-cap-gate.ts:141-142`;
  `server/usage-caps.ts:246`). The end text says "monthly spend limit" for
  a cap too (`server/cache-keepwarm.ts:120`). If we port keep-warm
  ([P255](context.md)), its check goes through the gate of P381 with the
  bot id, as an unattended job.
- No proposal of this file becomes wrong or not needed in this range.

### New facts at `551b3a887f` (v0.1.199 and after), batch 25

Each line of the reference here is at `551b3a887f`. The research file has
the facts in the section "Changes up to `551b3a887f` (v0.1.199 and
after)". The lead gives the new proposal its P-number.

- **P1762 (plan, step of the turn record, `bot-core` and the
  `Driver` trait). Engine start timings are a capability of the driver,
  and the report says which engines do not give them.**
  - **Problem in the reference:** a judgment call. Only the Claude driver
    sends `engineStart` and `startup` (`server/drivers/claude.ts:897`,
    `:900`, `:1198`, `:1544`). The report gives p50 and p95 of each step
    with no word about the engines left out
    (`server/perf/perf-report.ts:112-116`, `:146`). Inferred: on a bot
    with two engines, `init`, the tool server times and `how` describe
    only the Claude turns, while `firstToken` counts each engine.
    Our rule: engine behaviour goes by capability flags, never by the
    name of a driver.
  - What: the `Driver` capabilities get `reports_start_timings: bool`. A
    driver with the flag sends `EngineStart { how: Cold | Warm |
    Prestarted, init_ms, tool_servers: Vec<(ToolServerKind, u32)> }` once
    for each turn. The turn record keeps these numbers. A tool server that
    the person added is always `ToolServerKind::Custom`, never its name.
    The report counts turns of engines without the flag as "not
    reported", apart from the percentiles.
  - Follows the reference: fixed step names (`driver`, `init`,
    `firstToken`, `sendToFirstToken`, `mcpSlowest`), the kinds of tool
    servers, "custom" for a person's own server, and only whole numbers
    that are not negative (`server/perf/engine-start.ts:5-62`). The
    folder of the timing files does not reach the person's own server
    (`server/mcp-gate.ts:246`).
  - Done when: a fake driver without the flag gives turn records with no
    start numbers, and the report line counts those turns as "not
    reported". A fake driver with the flag gives the percentiles.
  - Importance: low. It is a diagnosis aid, not a usage number that a
    person pays for.
- No proposal of this file becomes wrong or not needed in this range.

### New facts at `3597bf62b6` (v0.1.200 and v0.1.201), batch 26

Each line of the reference here is at `3597bf62b6`. The research file has
the facts in the section "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)". This range gives no new proposal for this file.

- **New facts for [P639](helper-bot.md) (one rule for each background
  call) and [P251](context.md) (each model call books its own usage):
  the one-shot calls of Claude** (`03a0dc19fc`, another reader). A side
  job on Claude now sends a one-line system prompt
  (`server/drivers/claude-background.ts:11`, `:26`). Every Claude process,
  side jobs included, gets the setting that stops the CLI's own session
  naming call (`server/drivers/claude-session-naming.ts:3-5`;
  `server/drivers/claude.ts:126`, `:425-426`, `:1647`). The commit text
  gives about 2,500 tokens less for each side job, and about 2,000 tokens
  less for each new thread. Not measured here. Before this commit, one
  side job on Claude could make a second model call that nobody booked
  as a side job of its own. The reference fixed it with an environment
  setting of the CLI (`claude-session-naming.ts:1-5`). This file adds no
  proposal for it.
- **A new reason of a wait in the turn record** (`706bcccac4`):
  `cloud-limit`, beside `plan-limit` and `memory`
  (`server/perf/turn-record.ts:14`, `:18`). It is a timing, not a cost.
  P1807 of [`turn-limits.md`](turn-limits.md) makes the cause of a
  wait one typed value.
- **The upgrade prompts at a Cloud plan's limits** (`f711f7bbf6`). They
  stay out of this plan, with the Cloud plan usage (research section 2).
- No proposal of this file becomes wrong or not needed in this range.
