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
