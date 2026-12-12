# Plan: The assignment runtime

The proposals from the research file
[`../research/features/assignment-runtime.md`](../research/features/assignment-runtime.md)
(batch 6, reference commit `eee23ebbe`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. All paths below are in the reference project.

- **Steps:** 13 and 14.
- **State:** all open.
- **Update of 2026-11-28:** the research file was corrected for the
  reference at `e1cc6a290` (v0.1.186 is the tag `70eb44c1a`). Each
  proposal that the changes touch has an "Update (v0.1.186)" line. Its
  lines are at `e1cc6a290`. The other lines of a proposal are at
  `eee23ebbe`. The new proposals are P794 to P797. The main session gives
  them their P-numbers.
- **Update of 2026-11-29:** the research file was corrected for the
  reference at `238f2c67e` (the version commit of v0.1.187, which has no
  tag and no release). Each proposal that the changes touch has an "Update
  (v0.1.187)" line. Its lines are at `238f2c67e`. The new proposals are
  P818 and P819.
- **Update of 2026-12-01:** the research file was corrected for the
  reference at `54a74441f` (the tag v0.1.190). A proposal that the changes
  touch has a "Note (v0.1.190)" line. Its lines are at `54a74441f`. The new
  proposals are P1146 to P1151. The main session gives them their
  P-numbers.
- **Update of 2026-12-03:** the research file was corrected for the
  reference at `eb9059671` (the tag v0.1.193). The new proposals are P1264
  to P1267, and their lines are at `eb9059671`. The commits from
  `54a74441f` to `b73c43d5e` were not read for this file.
- **Update of 2026-12-05:** updated on 2026-12-05 to commit `26a102f16`,
  the tag v0.1.195. The update covers only the range
  `eb9059671..26a102f16`. It has no new proposal of its own. New facts
  for P168 and a link to P1448 of [`threads.md`](threads.md) are at the
  end of this file.
- **Update of 2026-12-07 (batch 23):** checked against `68e42e6e61`, the
  tag v0.1.198. The runtime, its store and the coordinator did not change
  in `26a102f16..68e42e6e61`. No new proposal. The new facts and moved
  lines are at the end of this file.
- **Update of 2026-12-08 (batch 24):** checked against `741b0e8684`, after
  v0.1.198. The runtime does not change. One engine row and moved lines
  are at the end of this file. No new proposal.
- **Update of 2026-12-09 (batch 25):** checked against `551b3a887f`,
  after v0.1.199. The runtime does not change. Moved lines are at the end
  of this file. No new proposal.
- **Update of 2026-12-12 (batch 26):** checked against `3597bf62b6`, the
  release v0.1.201. The host gate of a queued room node, the webhook origin
  and a cache of prepared lists change. The section "New facts at
  `3597bf62b6` (v0.1.200 and v0.1.201)" at the end of this file adds facts
  to P169, P164, P168 and P167. No new proposal: P1880 of
  [`bot-coordination.md`](bot-coordination.md) has the gate.
- **The main finding:** the product does not use the defaults of the
  runtime. It sets 64 requests and 96 turns for each root, not 24 and 48
  (`server/runtime-coordinator.ts:48-49`, `:180`;
  `server/runtime/types.ts:374-386`). Stop cancels the running children
  too (`server/runtime/runtime.ts:675-693`), and the contract document
  still says that they keep running (`docs/runtime-contract.md:48`).

## Proposals

- **P164 (step 13). The limits as named settings, with the product values
  as defaults.** Depth 4, 64 requests and 96 turns for each root, 48 wakes,
  300 turns in all and 5 failures in a row for unattended roots, and four
  clocks: the queue 24 h, the stall of a tree 4 h, the reminder 24 h, the
  close 72 h. The shell reads them from the settings of step 6. Decide who
  owns the stall of one turn (see P133): the runtime sets 24 h, and the
  watchdog of the host stops a turn after 20 minutes.
  - Why: follows the reference, but with one set of values. The reference
    has two sets, and the merge of the defaults under the options decides
    which one applies.
  - Source: `server/runtime-coordinator.ts:41-49`, `:180`;
    `server/runtime/types.ts:374-386`; `server/runtime/runtime.ts:100`;
    `server/runtime/handoff-limits.ts:3-14`; `server/index.ts:4915`.
  - Also: correct the row "Limits of the runtime: depth 4, 24 requests for
    each root" in `../research/reference-features.md`.
  - Update (v0.1.186): the values did not change. The lines moved:
    `server/runtime-coordinator.ts:188`, `server/runtime/runtime.ts:104`,
    `server/index.ts:4928`. One host clock changed: the 4-hour limit of an
    unattended turn now uses a monotonic clock, because a clock set forward
    or a computer asleep is not time that a turn worked
    (`server/host/unattended-turns.ts:91-92`, commit `b0b8cdf0f`, in the
    tag). This is the same problem as the row "A quiet engine" of section 6
    of `../research/changelog.md` ("a room turn no longer counts the
    computer's sleep as silence", v0.1.178). So each limit of our settings
    names its clock: monotonic for "how long it worked", wall clock for
    "how old it is".
- **P165 (step 13). Typed refusals.** One enum for the refusals of
  `enqueue`, `answer`, `begin` and `end`, with the values as fields. The
  coordinator maps the enum to the text for the model.
  - Why: `AGENTS.md` says that the runtime returns typed refusals. The
    reference gives a free-text reason, a bare `false` from `answer` and a
    throw from `begin` on a repeated identifier. The coordinator then reads
    the text with a regular expression.
  - Source: `server/runtime/types.ts:237-239`;
    `server/runtime/runtime.ts:172-175`, `:645`;
    `server/runtime-coordinator.ts:309-312`.
  - Update (v0.1.186): the reference still gives free text and reads it
    with regular expressions (`server/runtime-coordinator.ts:339-342`;
    `server/runtime/runtime.ts:176-179`, `:687`). One refusal changed:
    since `c47a9d772` (after the tag) the ancestor refusal applies only to
    a reply of `resume` (`server/runtime/runtime.ts:238-243`). So the enum
    value carries the reply, for example `Ancestor { reply }`. See P795.
  - Update (v0.1.187): the regular expressions are at
    `server/runtime-coordinator.ts:342-345`. The crossed-wait refusal is
    still free text, and it now has two texts
    (`server/runtime-coordinator.ts:149-154`). So the enum value carries
    the place of the request that waits. See P818.
- **P166 (step 13). Stop follows the code.** Stop cancels the running
  children too, and our contract says so. One hand-off can also be stopped
  alone.
  - Why: follows the code of the reference, not its old document.
  - Source: `server/runtime/runtime.ts:675-693`;
    `server/runtime-coordinator.ts:474-486`; `docs/runtime-contract.md:48`.
  - **Note (v0.1.190):** the proposal stands, and the order changed. A
    stop now ends the request first, then each open child, parent before
    child (`stopTree`, `server/runtime/runtime.ts:720-735`, `:797-804` at
    `54a74441f`). A failure still ends the children first (`:787-795`).
    Our contract states this order. See P1147.
- **P167 (step 13, with P84). The restart policy covers roots.** Each
  running row runs again one time, roots too. Five branches, in this order:
  it gave out work, it did an outward action, it was cut two times, the host
  hook `restartCut` (the freeze for want of memory, published in v0.1.180),
  else it runs again. The host blocks the rerun of a person's root after a
  follow-up in its thread.
  - Why: follows the reference. The row of `reference-features.md` says "a
    cut turn of a teammate", but the code runs the turns of the person
    again too.
  - Source: `server/runtime/runtime.ts:109-158`, `:140-142`;
    `server/index.ts:4022-4030`.
- **P168 (step 13). An index for each read of the runtime.** Add to the
  row "The runtime scans all ended work" of section 7 of
  `../research/changelog.md` the three full reads that the reference still
  has, and give each an index in our port.
  - Why: a known problem of the reference ("the server could use all its
    CPU re-checking the queue", v0.1.149).
  - Source: `server/runtime/runtime.ts:157` (all rows at the start),
    `:429-431` (all rows of a thread); `server/runtime-coordinator.ts:717`
    (`all({openSince})`).
  - Update (v0.1.187): `all({openSince})` is at
    `server/runtime-coordinator.ts:750`. The crossed-wait check is one
    more read of all open rows, on each direct hand-off (`:781`,
    `:736-738`). See P819.
- **P169 (step 13). The pace of the tick counts only rows that can start,
  and a tick that fails waits longer.** In the reference three cases keep
  the pace at "busy" (4 ticks each second) for ever: a queued row that
  `canStart` always refuses, a tick that throws, and the set
  `parkedNodesToReconcile`. Each tick reads all open rows two times. No
  test covers these cases.
  - Why: a known problem of the reference (the same CPU problem as P168).
  - Source: `server/runtime/runtime.ts:276-283`, `:319`, `:380`,
    `:418-420`; `server/handoff-ticks.ts:5`, `:33-38`;
    `server/index.ts:9385`, `:9398`.
  - Update (v0.1.186): the three cases are still there
    (`server/runtime/runtime.ts:285-292`, `:330`, `:391`, `:429-431`;
    `server/index.ts:9386`, `:9399`). A fourth case is new by design. When
    the store refuses a settlement five times, the runtime drops the result
    (`server/runtime/runtime.ts:557-561`). The row stays `running` with no
    handle, so `pace()` stays "busy" (`:289`) until the tree stall ends the
    root after 4 h (test `server/runtime/runtime.test.ts:1769`). Before
    v0.1.186 a lost result left the same row, so the window is not new, but
    the commit text now names it as the intended path. P794 removes it.
- **P170 (step 13). Redact the brief, the question and the result before
  the store write.**
  - Why: a secret in the wrong place (section 5 of the changelog). The
    reference redacts an answer only when it is longer than 12,000
    characters, and it stores and sends the brief and the result with no
    redaction.
  - Source: `server/runtime/runtime.ts:647-648`;
    `server/runtime/envelope.ts:140`, `:183`; `server/index.ts:3920`.
  - **Note (v0.1.190):** still true. Pull request #7853 redacted each
    result, and `5e834000d` reverted it in the same range. At `54a74441f`
    only an answer over 12,000 characters is redacted
    (`server/runtime/runtime.ts:689`).
- **P171 (steps 13 and 14). The split between the steps.**
  - Step 13: the runtime, the two ports (`TurnRunner`, `Clock`), the store,
    the invariant checks, a fake runner and a fake clock.
  - Step 14: the coordinator with one check for duplicates, views that keep
    `needs_input`, and a stop by the person that stays after a restart.
  - The shell: the timer of the tick.
  - Why: the reference has the same border. `server/runtime/` imports
    nothing of the host.
  - Source: `server/runtime/index.ts:1-8`;
    `server/runtime-coordinator.ts:97-125`, `:160`, `:281-283`, `:561`;
    `server/runtime/runtime.ts:237-239`; `server/handoff-ticks.ts:1-61`.
- **P172 (step 14, with P120). The person decides a question that only the
  person can answer, in every language.** The reference sends a child's
  question to the person when it asks for a sign-in, a payment or a secret.
  It finds these with English and German words only, so a question in
  another language goes to a bot.
  - Why: a wrong decision that depends on the language of the model.
  - Source: `server/runtime/questions.ts:7-21`.
  - Update (v0.1.186): `questions.ts` did not change. Since `d184bc6f9`
    (after the tag) the question comes from the full reply as a field
    (`server/runtime-coordinator.ts:97-103`), but the runtime still clips
    the parked question to 12,000 characters
    (`server/runtime/runtime.ts:606`). See P797.
  - **Note (v0.1.190):** the clip is at `server/runtime/runtime.ts:605`
    (at `54a74441f`). No other change.

## New proposals from v0.1.186 (P794 to P797)

- **P794 (step 13, with P83 and P169). A settlement that the store refuses
  is kept as data, and a node whose settlement cannot be written fails
  with a typed outcome.** The runtime holds a typed
  `PendingSettlement { id, executions, result, attempts }` and retries it
  first in each tick, with the guards of the reference (the node is still
  `running`, with the same `executions`). A retry writes the row and its
  event in one transaction. When the retries end, the runtime fails the
  node with its own outcome, for example `StoreUnavailable`.
  - **Problem in the reference:** v0.1.186 keeps the result only in the
    in-memory map `pendingSettlements` (`server/runtime/runtime.ts:90-91`).
    A crash in the retry window loses it, and `open()` then sees a
    `running` row and can run the turn again (`:113-162`). After the fifth
    failure the result is dropped (`:557-561`), and the row waits 4 h for
    the tree stall with the pace at "busy" (`:289`, test
    `server/runtime/runtime.test.ts:1769`). The release problem: "The same
    work done or delivered two times, or lost" (v0.1.83, v0.1.108,
    v0.1.150, and v0.1.186 itself: "a result the store couldn't save is
    kept and retried.").
  - Follow the reference in: the retry before the windows of the tick
    (`server/runtime/runtime.ts:325-327`), the drop of an entry for a node
    that left `running` or was dispatched again (`:548-551`), and the
    exemption from the tree stall while an entry waits (`:363`).
  - Options:
    - a. Follow the reference: the map in memory, 5 retries, then the tree
      stall.
    - b. The typed entry in memory, and a typed failure after the retries.
      No 4-hour wait and no "busy" loop.
    - c. Option b, and the result also goes to a small durable journal, so
      a restart settles it and does not run the turn again.
  - Tests to port: `server/runtime/runtime.test.ts:1706`, `:1731`, `:1753`,
    `:1769`, with a fake store that refuses a transaction.
- **P795 (step 13, with P165 and P221). The ancestor rule is one function
  that uses the reply.** Follow the reference: work back to an ancestor is
  refused only when its reply is `resume`. A reply of `none` or `poll`
  cannot close a wait cycle (commit `c47a9d772`, after the tag;
  `server/runtime/runtime.ts:232-243`). Our version: one pure function in
  `bot-core` computes the reply that applies, checks the ancestors and the
  crossed wait together, and returns `Ancestor { reply }` or
  `CrossedWait { request }`. Our contract states the rule.
  - **Problem in the reference:** the rule and the reply are computed in
    two places. Only the coordinator changes the reply to `poll` under a
    `poll` root (`server/runtime-coordinator.ts:307-308`), and the runtime
    does not (`server/runtime/runtime.ts:232`). The crossed check still
    refuses a `poll` ask back to the bot that delegated
    (`server/runtime-coordinator.ts:322-323`, `:775-782`), so through the
    tools the new path is mostly a one-way notice. The contract was not changed (`docs/runtime-contract.md:36`).
  - Update (v0.1.187): the reply is computed at
    `server/runtime-coordinator.ts:310-311`, and the crossed check is at
    `:325-326` and `:777-791`. The crossed check now applies to one
    conversation (commit `16eabc3ac`). A `poll` ask back to the bot that
    delegated is still refused, with the new "in this conversation" text
    (`:149-151`). So the function of this proposal gets the two addresses,
    not only the two bots. See P818.
  - Judgment call: no theme of section 5 names this. The reference fixed
    it as issue #6539, after v0.1.186.
- **P796 (step 13, with P171). The shell builds every port before the
  runtime opens.** `bot-cli` builds the store, the `TurnRunner` and each
  host part, then calls `open()` one time, before a routine or a tick
  starts.
  - **Problem in the reference:** `runtime.open()` can run inside the
    constructor of `RoutineManager`, while `server/index.ts` still builds
    the host objects. The report of a settled child then read
    `ownThreads` before it existed, threw, and the row was reported later
    (commit `a15f6ab26`, after the tag; `server/index.ts:3845-3857`; test
    `server/coordinator-restart-report.e2e.test.ts:16`).
  - Judgment call: it came at a restart, but no theme of section 5 names a
    start order. In Rust most of this is a compile error, and the explicit
    order makes it testable.
- **P797 (step 13, with P172). The question of a turn result is a typed
  field, set before any clip.** `RunResult` gets `question:
  Option<String>` from the driver or from one parser, set from the full
  reply. The clip to 12,000 characters applies to the summary text only.
  - Follow the reference: since commit `d184bc6f9` (after the tag) the
    question comes from the full reply as its own field
    (`server/runtime-coordinator.ts:97-103`, `:724`;
    `server/coordinator.ts:97`). Before, the host clipped the reply to
    12,000 characters before it read the `NEEDS INPUT:` line, so a
    question at the end of a long reply was lost and the child ended
    `completed`.
  - Judgment call: the reference still parses the question from free text
    in three places, the host, the coordinator and the private hand-back
    (`server/host/acting-person.ts:185-199`), and a field that is not set
    falls back to a parse of the clipped text
    (`server/runtime-coordinator.ts:101-103`). One typed field set at one
    place removes that fallback. No theme of section 5 names the fault,
    and no release note names its fix yet.

## New facts for proposals that exist

- **P83 (one transaction for each restart decision).** Three more places
  with two writes:
  - The park of a child's question and its wake are two transactions. The
    start parks the child again but never sends the wake again. A crash
    between them leaves the requester waiting with no question.
  - `report()` calls the host before it writes `reportedAt`, and the wake
    of a result is a third transaction. A crash can give a second report,
    or lose the wake of a requester that polls.
  - The branch "outward action" and the branch "cut two times" of the start
    are two writes each.
  - Source: `server/runtime/runtime.ts:134-139`, `:568`, `:572`,
    `:795-803`, `:805-826`, `:855-856`.
  - Update (v0.1.186): the three places are still there, at
    `server/runtime/runtime.ts:138-143`, `:610`, `:614`, `:837-845`,
    `:847-868`, `:897-898`. A fourth case changed: a settlement whose
    transaction throws is no longer lost. It is kept in memory and retried
    on the next 5 ticks (`:540-564`, commits `dc668ab6c`, `14b421cdd`,
    `827c728bf`, in the tag). It is still lost at a crash (P794).
- **P85 (the invariant checks).** The checker reads all rows, and I10 has
  no check (`server/runtime/invariants.ts:37-126`). Also correct
  `../comparison.md`, which says "nine invariant checks": the contract has
  ten (`docs/runtime-contract.md:101-110`).
  - Update (v0.1.186): a store write that throws at settle now has four
    tests (`server/runtime/runtime.test.ts:1705-1790`). Two of them call
    `checkInvariants` (`:1727`, `:1750`). The test of the give-up (`:1769`)
    does not, and its end state is an I1 gap: a `running` row with no live
    owner until the tree stall. Enqueue throws still have no test.
- **P138 (a limit for a question).** A parked root has no time limit and is
  never pruned. A test keeps one for 40 days
  (`server/runtime/types.ts:366-368`; `server/runtime/runtime.ts:859-861`;
  `server/runtime-coordinator.test.ts:1854`).

## New proposals from v0.1.187 (P818 and P819)

No commit of this range is in a release. The lines are at `238f2c67e`.

- **P818 (step 14, with P165 and P795). Choice: the crossed wait applies to
  one conversation, and its refusal is typed.** Bot B must not ask bot A
  for work while A waits on an answer from B. Follow the reference: the
  check refuses only in two cases. In the first case, the request that
  waits is held in the conversation that B asks from. In the second case,
  the new request goes to the conversation where A waits. A request from
  another conversation of B goes through. Our version: the function of
  P795 gets the two addresses and returns
  `CrossedWait { request, place }`, where `place` is `Here` or `There`.
  The coordinator builds the text for the model from the stored request
  and this value.
  - **Problem in the reference:** until commit `16eabc3ac` the check
    matched the two bots, in all their conversations. A bot that waited on
    a teammate blocked each request from that teammate, also from a chat
    of another person. The fix needed three commits: the scope
    (`16eabc3ac`), a text for the "here" case (`e910fe3eb`), and the
    order when two requests match (`35f3b0755`). The refusal is still
    free text, with five wordings in one expression
    (`server/runtime-coordinator.ts:149-154`).
  - Follow the reference in: the conditions of a candidate (the same two
    bots, a reply that is not `none`, not room work, a parent that is
    still open; `server/runtime-coordinator.ts:782`, `:785-786`), the two
    cases (`:783-784`), a "here" match before a "there" match
    (`:787-790`), and no check for a thread of the bot's own, for
    `mode: "notify"` and for room work (`:325`). The text does not repeat
    the words of the request that waits, because that request can come
    from a private chat of another person (`:145-148`).
  - Options:
    - a. Follow the reference: the check for two bots in one
      conversation.
    - b. Option a, and the typed value `CrossedWait { request, place }`.
      One function with P795.
    - c. Option b, and a check of the full wait graph: follow the open
      `resume` requests from the target, and refuse when the path comes
      back to the conversation that asks. This also finds a circle of
      three bots.
  - Judgment call: the reference has no test with three bots
    (`server/runtime-coordinator.test.ts:562-644`), and the research did
    not verify that such a circle can occur
    (`../research/features/assignment-runtime.md`, section 9). The tree
    stall of 4 h ends a circle that the check does not find. The release
    problem is "two bots no longer wait on each other forever"
    (v0.1.141).
  - Tests to port: `server/runtime-coordinator.test.ts:569`, `:581`,
    `:589`, `:597`, `:612`, `:622`, `:633`;
    `server/crossed-handoffs.e2e.test.ts:16`.
- **P819 (step 14, with P168). Plan: the crossed-wait check reads an
  index, not all open rows.** The store gets a read of the open requests
  by the pair (assignee bot, requester bot). The check of P818 uses it.
  - **Problem in the reference:** `waitingOn` reads all open rows on each
    direct hand-off, and it reads the parent of each candidate one at a
    time (`server/runtime-coordinator.ts:781`, `:785`, `:736-738`). This
    is the fourth full read of P168.
  - Why: a known problem of the reference ("the server could use all its
    CPU re-checking the queue", v0.1.149).

## New proposals from the update to `54a74441f` (v0.1.190)

The update read `fa1a92378..54a74441f`. The research file has the facts in
its section "Changes up to `54a74441f` (v0.1.190)". Each line of the
reference here is at `54a74441f`. The main session gives the P-numbers.

- **P1146 (step 13, with P165 and P166). The cause of a stop is a typed
  value, and each caller must give it.** `bot-core` gets
  `StopCause { Person, WithRequest, BeforeStart, BeforeResume, TurnCut,
  System(SystemStop) }`. `SystemStop` names the stops of the server: a
  deleted bot, a turn that could not start, the end of a goal run. Each
  stop call takes a `StopCause` with no default. Only `Person` makes the
  coordinator remember the stop. Follow the reference in the rule: only
  the person's stop is remembered for 24 h, and inside a stop under way a
  cut turn is that stop (`server/runtime-coordinator.ts:495-505`,
  `:535-543`).
  - **Problem in the reference:** the cause is free text, and a call with
    no cause means the person's stop
    (`server/runtime-coordinator.ts:501`; `server/runtime/types.ts:63-64`).
    Until v0.1.190 six host calls gave no cause: a deleted bot, a turn that
    could not start, the end of a goal run and the abort of a coordinated
    turn (`server/index.ts:2267`, `:3798`, `:3992`, `:7928`, `:8585`,
    `:11706` now). So the coordinator remembered a stop of the server as
    the person's stop. For one day `coordinate_bots` then refused the same
    request to those bots with `STOPPED_AGAIN`
    (`server/runtime-coordinator.ts:313`). The fix needed two commits
    (`37f28ab40`, `1fc1e3602`). The person's route still gives no cause
    (`server/index.ts:14627`), so the next caller that forgets a cause
    brings the fault back. The host finds whose stop it was with a walk
    over text causes (`server/host/finished-work.ts:69-89`). The release
    problem: "The same work done or delivered two times, or lost" (here
    lost: a request that the person did not stop was refused for a day).
    No release note was read for this case.
  - Why: `AGENTS.md` asks for typed refusals. With no default, the
    compiler finds each caller that forgets the cause.
  - Tests to port: `server/runtime/runtime.test.ts:562-563`, and the tests
    of `server/host/finished-work.test.ts` and
    `server/host/finished-work-restart.test.ts` (changed by `37f28ab40`;
    not read line by line).
- **P1147 (step 13, with P166). A stop ends the request before its work,
  and each report carries its cause.** Follow the reference: `stop`
  settles the stopped request first, then each open child, parent before
  child (`server/runtime/runtime.ts:711-716`, `:720-735`, `:797-804`). A
  failure ends the children first (`:787-795`). Better: the event of each
  settled child carries the resolved `StopCause` of P1146, so the host does
  not read the parent to learn whose stop it was.
  - **Problem in the reference:** the host learns whose stop it was when
    it walks up the text causes of the parents, in the same call
    (`server/host/finished-work.ts:69-89`). So the correct result depends
    on the order of the writes. Inside the range, a first change ended the
    children first, and the close of a one-shot thread after the person's
    Stop then read no cause. Commits `33753589d` and `1f692a276` fixed the
    order before the tag, so no release had the fault. This is a judgment
    call. No release note names it.
- **P1148 (step 13, with P83 and P224 of `bot-coordination.md`). A fired
  wait and the start of its follow-up are one transaction.** The runtime
  writes the end of the wait, its event and the queued follow-up in one
  transaction. Follow the reference in the rules around it: the result of
  a wait is decided one time and not asked again
  (`server/waits.ts:418-421`). A wait whose card cannot be written is
  taken out, and the tool call fails (`:237-250`). A hook runs when a wait
  leaves the list (`:85-86`, `:516-519`).
  - **Problem in the reference:** the wait list and the queue are two
    stores. When the enqueue of the follow-up throws, the wait keeps the
    follow-up and tries again each 60 s, up to 5 times
    (`server/waits.ts:27-29`, `:487-500`). After the fifth failure the work
    is lost, and the chat gets only the notice
    `chat.notice.waitFollowUpLost` (`:505-514`). The release problem: "The
    same work done or delivered two times, or lost" (v0.1.108, "never
    append or rerun a queued send twice after a crash").
  - Options:
    - a. Follow the reference: 5 retries, then a notice.
    - b. One transaction, so an enqueue cannot fail after the fire.
    Recommendation: b.
- **P1149 (step 13, the store of the runtime). The SQLite settings of the
  runtime store.** Follow the reference: on disk the store sets a lock
  wait of 5,000 ms, WAL, `synchronous = NORMAL`, a journal limit of
  64 MiB and temporary tables in memory. The in-memory store of the tests
  sets none of them (`server/runtime/store.ts:235-240`, commit
  `b9bc3f6b4`). Better: one test opens the store on a temporary file and
  reads each setting back.
  - **Problem in the reference:** no test checks the settings, and the
    in-memory store of the tests has none of them
    (`server/runtime/store.ts:235`). A change that drops one is not found.
    This is a judgment call. No theme of section 5 names it.
  - Why: a write that waits 5 s for a lock does not fail at once when a
    second writer holds the file ("'Busy' and races between bots"), and
    the journal limit keeps the disk use bounded ("Memory and the number
    of processes").
- **P1150 (step 13, with P171). The origin of a turn decides if it begins a
  root.** Follow the reference: a bot's own check-back begins a root, so
  the bot can hand work on in that turn (`server/index.ts:7439-7440`,
  `:7629`, `:8806`; test `server/check-backs.e2e.test.ts:79-81`; commit
  `3ffcd56eb`). Our version: the turn has a typed origin, for example
  `Person`, `CheckBack`, `GoalStep`, `CardAnswer`, and one function maps
  the origin to "begins a root".
  - **Problem in the reference:** the reference decides with three flags
    (`!cardContinuation || goalRunId || ownRoot`, `server/index.ts:7629`).
    A new kind of turn that forgets a flag gets the typed refusal
    `NO_TURN` (`server/runtime-coordinator.ts:26`), as a check-back did
    before v0.1.190. This is a judgment call. No theme of section 5 names
    it.
- **P1151 (step 14, the host of unattended turns). The sweep of the
  unattended limits runs only while a tracked turn runs.** Follow the
  reference: the first tracked turn starts the 30-second sweep, and the
  last one stops it. The limits stay 4 h, 400 requests and 5 denials
  (`server/host/unattended-turns.ts:19`, `:21`, `:100-118`, `:149`,
  `:155-161`; commit `af71d3169`). In `bot-cli` this is a task that the
  first turn starts and the last turn cancels.
  - Why: an idle server does no work ("Memory and the number of
    processes"). This follows the reference.

## New proposals from the update to `eb9059671` (v0.1.193)

The update read `b73c43d5e..eb9059671` (the tag v0.1.193, 2026-12-03). The
research file has the facts in its section "Changes up to `eb9059671`
(v0.1.193)". Each line of the reference here is at `eb9059671`. The labels 

- **P1264 (step 13, with P165). A usage limit on a node is a typed field,
  and `admit` uses it.** Follow the reference: a failed node keeps the
  limit that stopped it, with the reset time and the engine
  (`server/runtime/types.ts:94`, `:121`; `server/runtime/runtime.ts:637-638`).
  Better: `admit` refuses a new hand-off to the same bot on the same
  engine before the reset with the typed refusal
  `UsageLimited { bot, engine, resets_at }`. The coordinator maps it to the
  text for the model.
  - **Problem in the reference:** nothing in `admit` or `enqueue` reads
    the stored limit. Only the resume text tells the Chief that a resend
    "is refused the same way" (`server/runtime/envelope.ts:254-260`). So a
    resend before the reset starts one more turn, and the engine refuses
    it. This is a judgment call. No release note was read for this case.
    The nearest theme is section 6, row "A bot at a usage limit".
  - Why: `AGENTS.md` asks for typed refusals. A rule in the runtime does
    not depend on the model reading a sentence.
  - Test: with the fake driver, a child fails with a limit that resets in
    one hour. A second hand-off to the same bot and engine gets
    `UsageLimited`. After the fake clock passes the reset, it is admitted.
- **P1265 (step 13). The resume asks the host about a wake with a time
  limit.** Follow the reference: on a resume, the coordinator asks the
  host one time for each child that a limit stopped. The host answers
  whether the conversation wakes by itself after the reset
  (`server/coordinator.ts:166`). Better: the call takes the abort signal
  of the turn and a time limit, for example 10 s. At the limit the answer
  is "no wake", and the resume text says that the work waits.
  - **Problem in the reference:** `run()` awaits `host.usageLimited` with
    no time limit and no abort signal before `host.run`
    (`server/runtime-coordinator.ts:715-719`, `:732`). The host function
    applies the routine at once and does not wait on the person
    (`server/routine-requests.ts:957-960`). It awaits a readiness check
    only for a routine that runs in the cloud (`:1178-1197`). So a stuck
    resume needs a fault in that path. This is a judgment call. The theme
    is "A turn or a wait that does not end".
  - Test: a fake host that never answers `usage_limited`. The resume
    starts after the time limit, with the text that the work waits.
- **P1266 (step 14). "Wakes by itself" is true only when the wake is
  stored.** Follow the reference: only a root conversation that the
  person sees wakes by itself, and only with an engine and a reset in the
  future (`server/host/continue-after-limit.ts:57-60`). Better: the port
  returns `WakeSetUp { routine_id }` or `NoWake(reason)`. The resume says
  "picks it up again by itself" only for `WakeSetUp`.
  - **Problem in the reference:** `continueAfterReset` returns `ok: true`
    with `routine` undefined when the new routine id is not found in the
    list (`server/routes/limit-resets.ts:76-80`). `usageLimited` returns
    `made.ok` (`server/host/continue-after-limit.ts:65`). So the Chief can
    tell the person that the work continues by itself when no routine
    exists. Not verified: whether `submit` can return with no result id.
    This is a judgment call. The nearest theme is "The same work done or
    delivered two times, or lost".
- **P1267 (step 13, with P170). The reset time in the resume text is
  written in the time zone of the person.** Follow the reference: the
  resume names each teammate that a limit stopped, with its reset time,
  and the text comes from stored data
  (`server/runtime-coordinator.ts:715-719`,
  `server/runtime/envelope.ts:254-260`). Better: the store keeps the reset
  as an instant, and the text writes it in the time zone of the person,
  with the zone name.
  - **Problem in the reference:** `resetClock` writes the wall clock of
    the host, in the time zone of the host
    (`server/limit-failover.ts:36-43`). For a server in another zone the
    time in the text is not the time of the person. This is a judgment
    call. No release note names it.

## New facts at `eb9059671` (v0.1.193) for proposals that exist

- **P165 (typed refusals):** the reference adds one more rule that only
  text carries: "Sent to that teammate again before its limit resets, it
  is refused the same way" (`server/runtime/envelope.ts:259`). P1264 makes
  it a typed refusal.
- **P170 (redaction):** still true. Only an answer over 12,000 characters
  is redacted (`server/runtime/runtime.ts:690-691`). The new limit line
  holds names and a time only, so it adds no secret.
- **P171 (the split between the steps):** the new port `usageLimited` is
  optional on `CoordinatorHost` (`server/coordinator.ts:166`). The
  runtime in `server/runtime/` stores the limit and does not call the
  port. So the border of P171 holds: step 13 stores the field, step 14
  owns the wake.
- **P794 (a settlement that the store refuses):** the settle write now
  also carries `usageLimit` (`server/runtime/runtime.ts:637-640`). It is
  one more field of the same write, so no new write path.
- **P1146 (the cause of a stop):** a usage limit is not a stop cause. The
  reference keeps it in its own field, beside `fault`
  (`server/runtime/types.ts:118-121`). Our `StopCause` needs no new
  value for it.

## Corrections to our documents

- Lines of the reference moved in the range. `server/runtime/runtime.ts`
  after `:636` moves by 2, so P170's `:689` is `:691` and P1147's
  `:711-716`, `:720-735`, `:787-795` and `:797-804` are `:713-718`,
  `:722-737`, `:789-797` and `:799-806`. `server/runtime-coordinator.ts`
  after `:12` moves by 1, so P1146's `:495-505`, `:501`, `:535-543` and
  `:313` are `:496-506`, `:502`, `:536-544` and `:314`.
- No statement of this plan file is wrong because of the range.

## New facts at `26a102f16` (v0.1.195) for proposals that exist

The update read `eb9059671..26a102f16`, backend only. The research file
has the section "Changes up to `26a102f16` (v0.1.195)". Each line of the
reference here is at `26a102f16`. No new proposal: the one change of
behaviour (the end of a parked question with its thread) is P1448 of
[`threads.md`](threads.md).

- **P168 (an index for each read of the runtime).** The reference fixed two
  of the three full reads in v0.1.194 (`5ffaf742b3`; the release note:
  "Servers with a long history of bot hand-offs start faster").
  - The start reads only the ids of the ended rows that are not reported,
    with one query (`server/runtime/runtime.ts:160`;
    `server/runtime/store.ts:250-251`). The query uses the index on
    `status` (`:134`), but it still reads the JSON of each ended row,
    because `reportedAt` has no column.
  - The rerun check is one query with `LIMIT 1` on the index
    `(assignee_thread_id, created_at)` (`server/runtime/runtime.ts:403`;
    `server/runtime/store.ts:138`, `:252-253`).
  - The third read stays: `all({ openSince })` in `answeredElsewhere`,
    which looks for the same request asked by another requester
    (`server/runtime-coordinator.ts:760-765`).
  - So P168 now follows the reference for two reads. For the first read it
    adds a `reported_at` column with an index, and for the third read an
    index.
- **P1448 of [`threads.md`](threads.md) (the archive ends a parked
  question).** In the reference the runtime learns of the archive only as
  a cancel from the host (`server/runtime-coordinator.ts:449-452`,
  `:830-832`). `activeDirect` can now leave out work that waits on the
  person (`:558-561`). P1448 makes the archive a command of `bot-core`, so
  the end of the question and its event are in the transaction of the
  archive.
- **The engines that can resume.** One row of the SDK coding engine
  replaces two rows of ACP engines (`server/runtime/capabilities.ts:18-38`).
  The restart rule does not change.
- **Cites that moved.** `server/bot-link/link.ts` was split in v0.1.195
  (`1c68b23155`). The ranges of section 2.5 of the research file are now
  `link.ts:1-15`, `:204-220`, `:234-243`, `:260-274` and `:336-350`.
  `server/runtime/runtime.ts:637-638` → `:635-636`;
  `server/runtime-coordinator.ts:713-719` → `:718-724`, `:732` → `:737`.

## New proposals from the update to `2bd09a761d` (v0.1.197)

The update read the owned commits of batch 21 in `26a102f16..2bd09a761d`
(v0.1.196 and v0.1.197, both published on 2026-12-05). The research file
has the facts in its section "Changes up to `2bd09a761d` (v0.1.197)". Each
line of the reference here is at `2bd09a761d` (the tag v0.1.197), unless a
line names another commit. The agent numbered the proposals with the
prefix YB. The main session gives the P-numbers.

- **P1581 (step 13, with P170 and P200). A stored hand-off result carries its
  cut mark, and every view reads that one value.**
  - Kind: better than the reference.
  - **Problem in the reference:**
    - The runtime cuts a result to 12,000 characters with a plain `slice`
      and no mark (`server/runtime/tree.ts:67`,
      `server/runtime/runtime.ts:55`, `:583`, `:616`, `:811-813`).
    - Three views of one result differ:
      - `assignment_status` shows up to 12,000 characters with no
        redaction (`server/drivers/agents-call.ts:103`,
        `server/index.ts:13596`).
      - The result row in the thread shows 2,000 redacted characters
        (`server/index.ts:3922`).
      - The task hand-off to another app shows 4,000
        (`server/grok-move-mcp.ts:381`).
    - The release note of v0.1.196: "A teammate's hand-off result is shown
      whole when a bot checks on it." That fix removes only the cut at
      2,000. An earlier pull request (#7853) kept the whole report and
      marked a cut, and it was reverted (`5e834000d`). The release problem:
      "A feature added, then removed or reversed", and "The same work done
      or delivered two times, or lost" (the text past 12,000 is lost with
      no mark).
  - What:
    1. The assignment row has `result`, `result_truncated: bool` and
       `result_len: u64` (the length before the cut). The runtime writes
       them with the event of the result, in one transaction.
    2. The tool text, the row of the thread and the resume text read that
       one stored value. When the flag is set they show "cut at N of M
       characters".
    3. A long result is read in pages from the stored row, by assignment
       id and offset. No second copy and no cache with a lifetime.
    4. The text that opens a delegated turn is still built from the stored
       row (`AGENTS.md`).
  - Done when: a test stores a result of 20,000 characters and checks
    that every view shows the same head and the same mark, and that a read
    by pages gives the stored text.
  - Source: `server/drivers/agents-call.ts:79-145`;
    `server/drivers/agents-result.ts:16-31`; `server/runtime/runtime.ts:55`.

## New facts at `2bd09a761d` (v0.1.197) for proposals that exist

- **P170 (redaction).** Since v0.1.196 `assignment_status` sends up to
  12,000 characters of a stored result to the model with no redaction.
  Before, it sent 2,000 (`server/drivers/agents-call.ts:103`,
  `server/index.ts:13596`). The tool cap redacts only an answer over 24,000
  characters (`server/drivers/agents-result.ts:16-31`). So the text of a
  result that P170 must redact is six times longer. The release problem:
  "A secret or an access right in the wrong place".
- **P200 (large tool results).** The cap of the agents tools almost never
  fires for a hand-off result, because the stored result is at most 12,000
  characters and the cap starts at 24,000
  (`server/drivers/agents-result.ts:16-31`). Under an outside runtime the
  save of the cap throws on purpose (`server/drivers/agents-call.ts:138-142`).

## New facts at `68e42e6e61` (v0.1.198) for proposals that exist

Batch 23 read the notes of batches 20 to 22 for this file. The research
file has the section "Changes up to `68e42e6e61` (v0.1.198), batch 23".
Each line of the reference here is at `68e42e6e61`.

- **P170 (redaction) and P1581 (one stored result).** Since v0.1.198 the
  result row in the requester's thread masks held values only under the
  scope of the child bot (`server/index.ts:3922`; `shared/redact.ts:149-157`;
  commit `6a5d8a1370`). Before, it masked every held value. So the three
  views of one result now have three mask rules: `assignment_status` masks
  nothing (`server/index.ts:13594`), the thread row masks the child's held
  values, and the overflow path of the tool cap masks every held value
  (`server/drivers/agents-result.ts:18`). P1581 stores one value that every
  view reads, so the mask is applied one time, before the store write, as
  P170 asks.
- **P168 (an index for each read).** `server/runtime/runtime.ts` and
  `server/runtime/store.ts` did not change after `26a102f16`. The facts of
  "New facts at `26a102f16`" hold at `68e42e6e61`.
- **P167 (the restart policy).** One more CLI engine row can resume a cut
  turn (`server/runtime/capabilities.ts:25`, commit `9364a21d41`,
  v0.1.196). The rule does not change. (Batch 24 corrected the version
  from v0.1.197: `git describe --contains` gives `v0.1.196~3`.)
- **Cites that moved.** `server/index.ts:13596` (P1581, P170 at
  `2bd09a761d`) is `:13594`. `server/index.ts:3922` did not move.
  `server/runtime/capabilities.ts:18-38` is `:18-39`.
- **The research file.** Its section "Changes up to `2bd09a761d`" said that
  the runtime directory did not change in `26a102f16..2bd09a761d`. That
  was wrong: `9364a21d41` changed `server/runtime/capabilities.ts`. The
  text is corrected in place.
- **A plan of the reference.** The design document of threads in SQLite plans tables
  for routine runs and webhook attempts
  (`docs/design/threads-in-sqlite.md:980-981`). No code for them exists at
  `68e42e6e61`, so no proposal of this file changes.

## New facts at `741b0e8684` (after v0.1.198) for proposals that exist

Batch 24 read `68e42e6e61..741b0e8684`. The research file has the section
"Changes up to `741b0e8684` (after v0.1.198)". Each line of the reference
here is at `741b0e8684`.

- **P167 (the restart policy).** One more ACP engine row can resume a cut
  turn: `minimaxCodeAgent` (`server/runtime/capabilities.ts:37`, commit
  `38138f8d0e`). The table is `:18-40`, with 23 rows. The rule does not
  change.
- **P1146 and P1147 (typed stop causes, the order of a stop).** The causes
  and the walk over them do not change. Only the lines move:
  `stoppedByPerson` is `server/host/finished-work.ts:83-100` (with the list
  of causes that go with a request at `:80-81`), and `SYSTEM_STOP` is
  `:102-112`. The same file now also archives the standing work thread
  when its handed work is done (`5fba4afc6a`). That is product state, see
  [`bot-coordination.md`](bot-coordination.md).
- **P170 and P1581.** `server/index.ts:3922` is `:3921`. `:13594` does not
  move.

## New facts at `551b3a887f` (v0.1.199 and after) for proposals that exist

Batch 25 read `741b0e8684..551b3a887f`. The research file has the section
"Changes up to `551b3a887f` (v0.1.199 and after)". Each line of the
reference here is at `551b3a887f`. The runtime, its store and the
coordinator do not change, so no proposal is new or overtaken.

- **P167.** `server/runtime/capabilities.ts:18-40` does not move.
- **P1146 and P1147.** `server/host/finished-work.ts` does not change, so
  `:83-100` and `:102-112` hold.
- **P170 and P1581.** `server/index.ts:3921` is `:3920`, and `:13594` is
  `:13647`.
- The host now clears `waiting-on-you` only when its own card wait ended,
  and a wait on a sign-in keeps the mark
  (`server/host/person-waits.ts:26`, `:58`, `:85-91`; commit `8dfc8b0f8d`,
  in v0.1.199). This is product state of threads, not runtime state. It
  changes when a standing work thread can go to the archive
  (`server/host/finished-work.ts:32-36`).

## New facts at `3597bf62b6` (v0.1.200 and v0.1.201)

Batch 26 read `551b3a887f..3597bf62b6`. The research file has the section
"Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the
reference here is at `3597bf62b6`. `server/runtime/runtime.ts`,
`server/runtime/types.ts`, `server/coordinator.ts` and
`server/handoff-ticks.ts` do not change. No proposal is new or overtaken.

- **P169 (the pace counts only rows that can start).** The first case of
  P169, a queued row that `canStart` refuses, now has one more source and
  one less. Since `116c494a4b` (#9036, in v0.1.200) the host refuses a
  room node while the room gate of its member is shut, not while the bot
  is busy anywhere (`server/index.ts:3866-3872`, `:3868`;
  `server/runtime-coordinator.ts:674-677`). Each refusal keeps the pace
  "busy" (`server/runtime/runtime.ts:284-291`), a tick each 250 ms
  (`server/handoff-ticks.ts:5`), until the gate opens or the queue clock
  ends the row after 24 h (`server/runtime/runtime.ts:335-336`). The
  `held` event is written once for each reason (`:648-653`). So the case
  stands, and it is shorter in practice.
- **P164 (the limits as named settings).** The two thread limits of the
  host are verified: `maxConcurrentBotThreads` (1 on Starter, else
  `threads.maxConcurrentPerBot`, else a default of 3 to 16 from the memory)
  and `maxConcurrentChildThreads` (16 on Starter, else the same)
  (`server/bot-thread-limits.ts:5`, `:15-30`; bounds 1 to 16 at
  `server/config.ts:256`). A room hand-off counts against the first, a
  direct hand-off against the second (`server/index.ts:3868`,
  `:2193-2195`). If our limits become named settings, name which one each
  kind of work uses. See P1880 of
  [`bot-coordination.md`](bot-coordination.md).
- **P168 (an index for each read).** `706bcccac4` (#9186, in v0.1.200)
  keeps one prepared statement for each shape of filter of `all`
  (`server/runtime/store.ts:247-254`, `:346`). The comment says that some
  lists are asked "for every running turn". The new turn limit of a Cloud
  asks `outstandingFor(thread)` for each other running turn
  (`server/engine-memory.ts:355-365`; `server/index.ts:2795`;
  `server/runtime-coordinator.ts:387-393`). This is one more full read of
  open rows on a hot path. The cache saves the parse of the SQL, not the
  read.
- **P167 (the restart policy).** One more ACP engine row can resume a cut
  turn: `qoderAgent` (`server/runtime/capabilities.ts:38`). The table is
  `:17-51` and has 24 rows that can resume. `subagents` is now true for `claudeAgent` (`:66`).
- **The level rule.** `docs/runtime-contract.md:55` now says that the work
  of an outside event passes a level on a Cloud that only its owner uses
  and on a desktop (`fc917b752e`, in v0.1.201;
  `server/host/outside-lineage.ts:136`). The coordinator maps a webhook
  origin to `OUTSIDE_EVENT` (`server/runtime-coordinator.ts:69`, `:78`).
- **Moved lines.** `server/runtime/store.ts:250-253` is `:258-261`, and
  `:340-345` is `:348-353`. `server/index.ts:3920` is `:3931`, `:13647` is
  `:13613`, and `:4899` is `:4890`. `server/host/person-waits.ts:58`,
  `:85-91` are `:61`, `:88-94`.
