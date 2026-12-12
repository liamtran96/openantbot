# Plan: Queue and steer

The proposals from the research file
[`../research/features/queue-and-steer.md`](../research/features/queue-and-steer.md).
The steps, the pull requests and the order are in
[`README.md`](README.md). The author decides each proposal. Then it
becomes a decision, a pull request or a choice, and its text leaves this
file.

- **Steps:** 7, 8.
- **State:** open. No proposal is decided.
- **Updated on 2026-12-02 to reference commit `54a74441f`** (v0.1.190).
  New proposals: P1111 to P1113, in the section "Proposals of v0.1.190". P34
  has new facts. The labels P1111 to P1113 are labels of batch 17. The main
  session gives the P-numbers.
- **Updated on 2026-12-05 to reference commit `26a102f16`** (v0.1.195).
  This update read only `eb9059671..26a102f16`. New proposals: P1466, P1468
  and P1469, in the section "Proposals of v0.1.195". P34, P1112 and P1113
  have new facts. P1467 and P1470 are in [`chat-turns.md`](chat-turns.md). The
  main session gives the P-numbers.
- **Updated on 2026-12-07 to reference commit `741b0e8684`** (upstream
  `main` after v0.1.198). New proposal: P1724, in the section "Proposals of
  the update to `741b0e8684`". P34 has new facts. The label P1724 is a
  label of batch 24. The main session gives the P-number.

## Gaps that have no step

- **P34. The person sends while the bot works.** Now the composer refuses a
  send during a turn. Queue by default. An `admit` pure function returns
  `Admission { Start, Queue { reason }, Refuse(code) }`, and `Steer` later.
  In step 8 the queue is a table with a position column, read in the same
  transaction as the turn start. Steer comes when a driver has a round
  boundary.
  - Why: less code (no memory copy of the queue), and two known problems.
    The reference loses the order at a restart. It can run a steered message
    two times.
  - Source: `queue-and-steer.md` 8.1, 8.2, 8.3, 8.4, 8.7, 8.8.
    `bot-messages.ts:429-430`, `:464-465`.
  - Changes: step 7 keeps the composer off. A new PR in step 8. A new
    decision.
  - (Changed in v0.1.190) The reference repaired the first known problem:
    the order of the queue now stays after a restart
    (`server/steer-queue.ts:61-94` at `54a74441f`). The position column
    stays the better choice (P1111). The second problem stands: the queue
    steer route still puts a late `steered` result back in the queue and
    drains it (`server/routes/bot-messages.ts:494-495` at `54a74441f`).
    Person first no longer queues an `indeterminate` steer again
    (`server/index.ts:7210`), see P1112.

## Proposals of v0.1.190

Lines are at `54a74441f`.

- **P1111 (step 8, with P34). Keep the position column of P34.** The
  reference repaired the order of its queue at a restart in v0.1.190. It
  did not add a column. It keeps two hints in the JSON of each row. One
  function puts each item in place for a live send and for a restore
  (`server/steer-queue.ts:61-94`, `:155-161`).
  - **Problem in the reference:** Before v0.1.190 a message that the person
    put first lost its place at a restart. The repair needed a second
    commit. A row with no time took the time of each restart, so a later
    `first` message moved in front of it (`server/steer-queue.ts:88-90`,
    test `server/steer-queue.test.ts:344`). Rows of an older build still
    have no hints. The release problem: "State lost at a restart or a
    crash" (v0.1.165, v0.1.190).
  - Why: better than the reference. A position column is one integer that
    the store reads in order. No rule must rebuild the order from hints.
  - Source: `queue-and-steer.md`, point 1 of the section "Changes up to
    `54a74441f`", and 8.4.
  - Changes: P34 (the table of step 8).

- **P1112 (step 8, when steer comes). An uncertain steer that a stop ends
  gets a visible state.** The runtime never sends an `Indeterminate` steer
  again. When the turn stops before the engine answers it, the runtime
  marks the user row "maybe not read" and the window offers "Send again".
  The person decides.
  - **Problem in the reference:** Person first can stop a turn after an
    uncertain steer. It does not put those words back in the queue
    (`server/index.ts:7210`, `server/host/person-first.ts:98-104`). If the
    engine never read them, no turn answers them, and no notice tells the
    person. The user row stays with `steered: true`
    (`server/index.ts:7196-7206`). The release problem: "The same work done
    or delivered two times, or lost" (v0.1.108, v0.1.182, v0.1.190).
  - Why: better than the reference. The reference chose "maybe lost" over
    "maybe run two times" with no sign to the person. The person can
    choose with one button.
  - Source: `queue-and-steer.md`, point 2 of the section "Changes up to
    `54a74441f`".
  - Changes: the steer part of P34. An outcome enum where only `Steered`
    has a requeue makes "requeue an uncertain steer" a compile error.

- **P1113 (step 3). A driver refuses a steer until the engine accepts the
  prompt of the turn.** Follows the reference. The Pi driver gives
  `refused` until Pi answers the `prompt` command
  (`server/drivers/pi.ts:442`, `:538`, `:872`). The words then stay in the
  queue for the next turn. We put this rule in the contract of `steer` for
  every driver, with a fake-driver test.
  - Why: follows the reference. The commit message of `54588180f` says
    that a steer before the prompt started its own run in Pi, and Pi
    refused the queued turn. The release problem: "The same work done or
    delivered two times, or lost". To make it a rule for every driver is a
    small judgment call. We did not check the other drivers of the
    reference.
  - Source: `queue-and-steer.md`, point 3 of the section "Changes up to
    `54a74441f`". Test `server/drivers/pi.test.ts:1524`.
  - Changes: the doc comment of `steer` when a driver gets it (P34 says
    steer comes later).

## Proposals of v0.1.195

Lines are at `26a102f16`. The facts are in the research file, section
"Changes up to `26a102f16` (v0.1.195)".

- **P1466 (no step). Do we build the `/btw` side question, and if yes, as
  the reference does?** The reference added it in v0.1.194. A person asks
  a question beside a chat, also while the bot works. The answer is not
  added to the chat.
  - Kind: follows the reference. The author decides the scope first.
  - What the reference does, and what we copy if we build it:
    1. A tool-free one-off call on the engine of the thread, never on a
       helper, and never queued (`server/index.ts:11886`,
       `server/side-jobs.ts:119`, `:352`).
    2. It reads the last 10 text rows up to an anchor, each cut to 2,000
       characters (`shared/side-question.ts:29-30`, `:42-54`).
    3. The side conversation is not in the transcript. The model of the
       main thread never reads it (`server/side-conversations.ts:38`).
    4. 20 pairs at most, refused before the call when full
       (`server/routes/side-question.ts:66-67`).
    5. One follow-up at a time (`server/routes/side-question.ts:68`).
    6. A fork copies the side turns from the record of the server, never
       from the client (`server/routes/tasks.ts:185-193`).
  - Where: a `side` module of `bot-core` and a Tauri command in
    `bot-desktop`. It needs the one-off text call of P1468 in the driver
    contract (step 3), and P34 for the window.
  - Choice for the author: keep a side conversation in memory as the
    reference does (a restart ends it), or store it as rows that are not
    in the transcript. The reference chose memory on purpose. To store it
    answers "State lost at a restart or a crash", but it is a judgment
    call, because the reference loses nothing that the person did not
    choose to drop.

- **P1468 (step 3, with P1466). The output cap of a one-off call is a
  capability of the driver.**
  - Kind: better than the reference.
  - **Problem in the reference:** A side answer has a cap of 4,000 output
    tokens (`shared/side-question.ts:35`,
    `server/routes/side-question.ts:83`). Only the Claude one-off call and
    the chat API engine read the cap (`server/drivers/claude.ts:1648`,
    `server/drivers/openai-chat.ts:245`). On Codex and ACP engines the
    side question runs the background call, which does not read it
    (`server/side-jobs.ts:111-116`, `server/drivers/codex.ts:1418`,
    `server/drivers/acp/core.ts:1423`). So the bound that commit
    `5ad6223a86` names ("an answer is capped at 4,000 output tokens") is
    not real on those engines. The release problem: "Usage and cost
    numbers corrected" (v0.1.90, v0.1.178): the cost of a call is larger
    than the code says.
  - What: the one-off call of the driver contract takes `max_output_tokens`.
    A capability flag says if the driver can apply it. The runtime does
    not start a side call on a driver that cannot, or it says to the
    person that the answer has no cap. A fake-driver test checks both.
  - Why: `AGENTS.md` gates engine behaviour by capability flags.

- **P1469 (with P1466). A limit for side calls that run at the same time.**
  - Kind: better than the reference.
  - **Problem in the reference:** The lock covers only a follow-up of one
    side conversation (`server/routes/side-question.ts:41-42`, `:68`,
    `:75`). A new side question (no `sideId`) has no lock and no count. Each
    one starts a model call that never waits for a slot
    (`server/side-jobs.ts:119`). On Codex and ACP engines each call starts
    a process (`server/side-jobs.ts:43-44`). A client that sends many new
    side questions starts as many processes. The release problem: "Memory
    and the number of processes" (v0.1.110, v0.1.165).
  - What: the runtime counts the side calls of each person and bot. Over
    the limit (for example 2), it returns a typed refusal `SideBusy`. The
    limit is a constant with a test.
  - Why: a cheap rule that stops a cost with no end.

## New facts at `26a102f16` (v0.1.195) for proposals that exist

- **P34 (the person sends while the bot works):** the queued receipt of a
  send now carries the time of the queue, `at`
  (`server/direct-send.ts:31`; `server/index.ts:7061`, `:7123`, `:7218`;
  `server/routes/channels.ts:524`, `:566`). The train line says "preserve
  queued send wait cursor". Our position column (P1111) can give the
  receipt the row id and the position, so that a waiter has an exact
  cursor. The reference also has a fourth answer, the side question
  (P1466), which P34 does not cover.
- **P1112 (an uncertain steer that a stop ends):** the Claude driver now
  answers `steered` while its process starts, before the write ends
  (`server/drivers/claude.ts:1604-1611`). That `steered` is as uncertain
  as an `indeterminate` result. If we take P1112, a steer that the driver
  holds before start-up needs the same visible state.
- **P1113 (a driver refuses a steer until the engine accepts the
  prompt):** the Claude driver now does the opposite. It accepts a steer
  before start-up and holds it in order behind the prompt
  (`server/drivers/claude.ts:1604-1611`). It refuses a steer after a Stop
  was asked (`:1594`). So the reference has two rules for one case. P1113
  stays a judgment call. The rule "refuse" is simpler to test. The rule
  "hold in order" keeps the words in the running turn.

## New facts at `68e42e6e61` (v0.1.198) for proposals that exist

- **P1466 (the `/btw` side question):** the side wiring is now at
  `server/index.ts:11885` (was `:11886`). Its refusal has no check of the
  restart hold, but `beginTurn` has one (`server/index.ts:7435`). The busy
  count of the hold does not count side questions (`server/index.ts:673`).
  So a side question can start during a restart hold, and the restart
  does not wait for it. If we build P1466, the side call goes through the
  same admit check as a turn (point 11 of section 8 of the research file).
  The research file has the facts in item 5 of the section of batch 23.

## Proposals of the update to `741b0e8684` (after v0.1.198)

Lines are at `741b0e8684`. The research file has the facts in the section
"Changes up to `741b0e8684` (after v0.1.198)".

- **P1724 (step 8, with P34). The kind of a queued message is a field, and
  a press is never steered.**
  - **Problem in the reference:** a steered press did not become the
    current message of the turn. The current message stayed the earlier
    one, so a replay or a later turn kept only the summary line of the
    press, without the pressed action and its payload (the commit message
    of `81a5674fea`). The reference repaired the send route only: it
    gives a press `followUp: "queue"`
    (`server/routes/bot-messages.ts:426`). The steer route of the queue
    still takes the whole queue of the thread, with no check for a press
    (`server/steer-queue.ts:321-327`,
    `server/routes/bot-messages.ts:461-539`). A queue item has no field
    that marks a press. So "Steer all" can still steer a queued press. The
    release problem: "The same work done or delivered two times, or lost".
  - Our way: the queue row of P34 has a `kind` column (typed message,
    press, teammate ask, unattended). `admit` takes the kind and returns
    `Queue` for a press on each surface, also for a manual steer. With
    point 6 of section 8 of the research file (a steer request names its
    ids), a steer request that names a press gets a typed refusal. A
    table test of `admit` covers each kind.
  - Why: one rule in one pure function, not a flag on one route. The
    compiler makes each match handle the press kind.
  - Source: research file section 8, point 16; item 2 of the section
    "Changes up to `741b0e8684`".
  - Changes: the PR of step 8 that adds the queue table of P34 (one more
    column and one more case of `admit`). No new decision. It goes with
    P394 to P396 of [`chat-widgets-and-proposals.md`](chat-widgets-and-proposals.md)
    when the press of a card comes.

## New facts at `741b0e8684` (after v0.1.198) for proposals that exist

- **P34 (the person sends while the bot works):** in the reference a
  chosen queue registers no person-first wait
  (`server/index.ts:7214`). A press is now a chosen queue on an engine
  that can steer, so it never stops the running turn. On an engine that
  cannot steer, the same press can stop the turn after 60 s of one tool
  call. So one press acts in two ways by a capability of the engine. If
  P34 adds person first, the rule for a press is the same for each driver.

## Update to `551b3a887f` (v0.1.199 and after), batch 25

The research file has the facts in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f`.

- **P1775 (plan, step 8, `bot-core`). The answer check reads the
  pointed items of the stored message, not the request.** A queued
  message keeps its pointed items in its row. When it drains, the
  runtime gives the turn the stored message. The check that keeps a line
  with pointed items from answering a parked question reads that row.
  - **Problem in the reference:** a queue item keeps `pointedRefs`, and
    the drained row gets `pointed` (`server/steer-queue.ts:41-42`,
    `:248`). But the drain starts the turn with no `app`
    (`server/index.ts:7015-7020`). The guard reads only
    `opts.app.pointed` (`:7552`). Inferred, not run: a queued line with
    pointed items can count as the answer to a parked question when it
    drains. The release problem: "The same work done two times or lost".
  - A table test drains a queued message with pointed items while a
    question waits, and checks that the question still waits.
  - Importance: low.

### New facts at `551b3a887f` for proposals that exist

- **P34 and P1724 (the press of a card):** since `db1507639c`
  Antigravity is an engine that can steer, by a static flag
  (`server/drivers/acp/capabilities.ts:20`). So a press on Antigravity is
  a chosen queue and never stops the running turn
  (`server/admission.ts:106-107`, `server/index.ts:7214`). This is true
  also on the packaged server, where each steer is refused. The two ways
  of one press now follow a static flag, not what the engine can do.
  P1772 of [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md)
  removes that gap.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201), batch 26

The research file has the facts in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference here is
at `3597bf62b6`. The proposal P1821 is from batch 26.

- **P1821 (plan, step 8, `bot-core`). The answer to a steer of the
  queue names the next action as a typed outcome.** When the engine
  cannot take the pictures of the queue, the runtime answers
  `StopAndSend` (or `Queued` in a room). The client shows the outcome and
  does not decide it from the flags.
  - **Problem in the reference:** the server answers `200 { queued:
    true, blockedBy: "images" }` for such a queue
    (`server/routes/bot-messages.ts:497-499`). The rule has four parts
    (`server/index.ts:6065-6068`). The client has only `steerImages`
    since `a02dbd270e` (`server/harness/registry.ts:738`). It chooses
    "Stop and send" from that flag (UI not read). Before
    `a02dbd270e`, "Send now" did nothing (commit text). So the client and
    the server each hold one copy of the rule, and they can disagree
    again. Judgment call: no release names this. It is close to "The
    same work done or delivered two times, or lost", because the person's
    send did nothing.
  - Options: (a) a typed outcome from `admit` (proposed). (b) send all
    four flags to the client. (c) keep the reference rule.
  - Files of ours: `crates/bot-core` (the admission enum),
    `crates/bot-protocol` (the answer type).
  - Importance: low.

### New facts at `3597bf62b6` for proposals that exist

- **P1775 (the answer check reads the stored message):** the gap is
  still open. The drain starts the turn with no `app`
  (`server/index.ts:7005-7010`). The guard is now at `:7542`. Since
  `e6447a8aed`, the guard also reads `opts.app.attachedPage`, and the
  queue options carry no `attachedPage` (`server/steer-queue.ts:136`).
  So a drained line with an attached page has the same gap. P1775 must
  store the attached page with the queued message too.
- **P34 and P1724:** `personsOwn` now tests only `app.fromApp`
  (`server/index.ts:7135`, `e6447a8aed`). A person's own message with
  pointed items now goes to the head of the queue (`:7202`), and person
  first watches it (`:7204`). Inferred, not run.
- **P34 (the person sends while the bot works), catch-up of batch 26:**
  the reference now has two rules for "the person's own words". Person
  first tests only `app.fromApp` (`server/index.ts:7135`). The typed stop
  tests `Boolean(app) && !app?.onlyTab` (`:7132`, `72ec5f7865`, v0.1.201;
  `server/host/person-stop.ts:71`). So a typed "stop" with a pick or a
  page goes to the head of the queue, but it does not stop the turn.
  Inferred, not run. If P34 adds a typed stop, one field of the send
  (for example `sent_by: Person | App`) decides both, and the `admit`
  table test covers a "stop" with pointed items. The research file has
  the facts in item 2 of its section "Changes up to `3597bf62b6`".
