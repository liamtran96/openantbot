# Plan: Automations

The proposals from the research file
[`../research/features/automations.md`](../research/features/automations.md)
(batch 6, reference commit `eee23ebbe`, with the changes up to `e1cc6a290`
after the release v0.1.186: P174 and P177 are corrected, P748 to P754 are
new, and P805 is the other option of P751). Updated on 2026-12-05 to commit
`26a102f16`, the tag v0.1.195: only the changes of `eb9059671..26a102f16`
are read, and P1471 to P1474 are new. Batch 23 checked the notes of
batches 20 to 22 at `68e42e6e61` (v0.1.198): the section "New facts at
`68e42e6e61` (v0.1.198) from the notes of batches 20 to 22" has the new
facts and the lines that moved. Batch 24 read six commits after v0.1.198,
up to `741b0e8684`: the section "New proposals from the update to
`741b0e8684` (after v0.1.198)" has P1680 to P1688, and the section "New facts
at `741b0e8684` for proposals that exist" has new facts for P177, P180,
P748, P752, P1059, P1066, P1247, P1473 and P1474. Batch 25 read two commits
of v0.1.199, up to `551b3a887f`: the section "New proposals from the update
to `551b3a887f` (v0.1.199 and after)" has P1776 and P1777 and new facts for
P180, P1471, P1473, P1680, P1685 and P1687. Batch 26 read the commits of
v0.1.200 and v0.1.201 that change automations, up to `3597bf62b6`: the
section "New proposals from the update to `3597bf62b6` (v0.1.200 and
v0.1.201)" has P1822 to P1828, and the section "New facts at `3597bf62b6` for
proposals that exist" has new facts for P175, P180, P749, P751, P805, P896,
P1471, P1473, P1680, P1681 and P1687. The catch-up after batch 26 checked
the notes of the store, team and engines worktrees at `3597bf62b6`. It added
facts for P176, P177, P896, P1247, P1822 and P1825 to the same section, and
moved lines of P898 and P1071. The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. All paths below are in the reference project.

- **Steps:** 15, and a part after step 16 for proactive routines.
- **State:** all open.
- **The main finding:** the reference keeps automations in eleven files, each
  with its own write order. This gives six places where work is lost or done
  two times. Two files (`waits.json`, `check-backs.json`) load as empty
  after a failed read, and the next save writes over them
  (`server/waits.ts:169-179`, `:459-463`; `server/host/check-backs.ts:87-97`).

## Proposals

- **P173 (decision, step 15). Where the webhook receiver goes.** Decision
  D10 has no HTTP server in the core, and a webhook needs a listener.
  - Option a: the listener goes in `bot-cli`. The records and the rules stay
    in `bot-core`.
  - Option b: webhooks leave step 15.
  - Source: `server/webhook-ingress.ts:9`; `server/index.ts:9362-9374` (at
    `e1cc6a290` `:9363-9375`).
  - **Changed by v0.1.190:** the receiver has a second door for signed
    GitHub deliveries. It reads up to 256 KiB of the body before it
    authenticates, and it needs the secret itself, not only its hash, to
    check the signature (`server/webhook-ingress.ts:120`, `:133-140`;
    `server/webhooks.ts:625-634` at `54a74441f`). The choice of the
    receiver must cover that door. P1060 asks where the secret is kept.
- **P174 (decision, step 15). The records of automations go in the SQLite
  store of step 8, with one transaction for each change.** A unique key
  `(routine_id, due_at)` replaces the ledger file and its leases. A foreign
  key to the bot replaces the clean-up at start.
  - **Problem in the reference:** A damaged `bots.json` loads as no bot, and
    the start then makes a default bot. The clean-up that runs after it
    finds one bot and deletes the automations of all the other bots
    (`server/store.ts:299-303`, `:2248-2253`; `server/index.ts:2808`,
    `:9349`; `server/bot-automations.ts:33-37`). The release problem: "A
    file written over after a failed read" (v0.1.103, v0.1.107).
  - At `e1cc6a290` the chain is still present. The failed load still gives
    no bot (`server/store.ts:299-303`). The seed is at
    `server/store.ts:2247-2252` and `server/index.ts:2809`. The clean-up is
    at `server/index.ts:9357`. `server/bot-automations.ts` did not change.
  - Why: better than the reference. Six places lose or double work: the
    routine file is saved before the ledger; a post to a chat and a post to
    a room happen before their receipt is saved; a wait is deleted before
    its follow-up is queued; a check-back saves `startingAt` before the
    start; the holds stay in memory after a failed save. And a corrupt
    `bots.json` deletes automations: the start seeds a default bot when no
    bot loads (`server/store.ts:2249-2253`, `server/index.ts:2808`), so the
    clean-up that runs after it (`:9356`) finds one bot and removes the
    automations of all the others (`server/bot-automations.ts:31-37`).
  - At `e1cc6a290`: the reference did not repair these problems. After the
    tag, it writes the busy marks of one scheduler pass in one write of the
    whole file (`server/save-batch.ts:21-36`, `server/routines.ts:1138`,
    commit `2d156d909`). This lowers the cost of whole-file saves and does
    not change the write order. With one transaction for each change, the
    port does not need that batch (P753).
  - Source: `server/routines.ts:934-936`, `:1516-1552`;
    `server/routine-occurrences.ts:192-239` (at `e1cc6a290` `:195-242`);
    `server/webhooks.ts:746`,
    `:766`, `:812`, `:819`; `server/waits.ts:386-387`;
    `server/host/check-backs.ts:153`.
  - **Changed by v0.1.190:** the reference repaired one of the six places.
    A fired wait now keeps its record until its follow-up starts, and a
    refused start is tried again 5 times (`server/waits.ts:424-430`,
    `:487-514` at `54a74441f`, commit `32b5127e9`). The source
    `server/waits.ts:386-387` is out of date. Two new places of the same
    kind are in the range: a wait and its card are two writes
    (`server/waits.ts:235-253`, P1064), and the pin of a run conversation is
    a second save after `createTask` (`server/index.ts:8677`, P1059). This
    proposal stays needed.
- **P175 (question for the author). Is model text that the store kept
  "stored data"?** `AGENTS.md` says that text that opens a delegated turn
  is built from stored data, never from model output. Four openings of the
  reference use model text of an earlier turn: the follow-up of a wait, the
  note of a check-back, the carried report of a run with `continuity`, and
  the instructions that a bot writes with its tool.
  - Option a: the text is stored data.
  - Option b: open the turn with fixed text from the record (id, label,
    time), and give the model text as a quoted, marked note.
  - Option c: leave `continuity` out.
  - Source: `server/wait-host.ts:132-144`;
    `server/host/check-backs.ts:65-71`; `server/routine-execution.ts:23`,
    `:77-89`.
- **P176 (step 15). Dependencies and pull requests.** Step 15 needs steps 8
  (the store), 12 (the tools) and 13 (a run is a root assignment). The pull
  requests, each 200 lines or fewer: the schedule types as pure functions;
  the tables and the tick with the `Clock` trait; the start of a run
  through the runtime; catch-up and missed rows; run limits and the busy
  miss; failure spacing; check-backs; waits, with the probes as a trait;
  webhooks (after P173); the Automations page.
  - Source: `server/routine-schedules.ts:113-199`;
    `server/due-timer.ts:21`, `:43-104`; `server/routine-execution.ts:29-33`;
    `server/routine-catch-up.ts:16-21`; `server/routine-bounds.ts:64-99`;
    `server/routine-failure-spacing.ts:23-25`; `server/wait-probes.ts:176-178`.
- **P177 (step 15). A deadline for each queued or waiting item.**
  - Why: the problem "a turn or a wait that does not end". The reference
    has no deadline for: webhook, manual and check runs behind a busy bot
    (`server/routine-recovery.ts:232-234`); a waiting run of a one-time or
    webhook routine (`server/routines.ts:1035-1040`); the end of a wait whose
    chat stays busy (`server/waits.ts:380-389`); a check-back for a busy
    chat or a paused bot (`server/host/check-backs.ts:157`, `:178`); a held
    report for a busy chat (`server/automation-reports.ts:230`).
  - At `e1cc6a290`: the reference repaired none of these cases. The lines
    moved: `server/routine-recovery.ts:235-237`, `server/routines.ts:1038-1043`
    and `server/automation-reports.ts:231`. v0.1.186 adds one more case with
    no deadline: a scheduled run that waits while the conversation of an
    earlier run of its routine is live, also a completed run that works a
    follow-up. Its busy time does not count, so it is never given up
    (`server/routines.ts:1123-1125`, `:1136`;
    `server/routine-bounds.ts:90-95`; commit `681bc6f50`, in the tag). P748
    ports this hold, and this proposal gives it its deadline.
  - **Changed by v0.1.190:** the end of a wait whose chat stays busy still
    has no deadline. The post is at `server/waits.ts:421-423` and the busy
    check at `server/wait-host.ts:141` (at `54a74441f`). Only the start of
    the follow-up is now bounded, to 5 tries 60 s apart
    (`server/waits.ts:27-29`, `:496`). This proposal stays needed.
  - At `3597bf62b6`: one more case with no deadline, on a Cloud home in
    the mode `on` of `706bcccac4` only. See "New facts at `3597bf62b6`
    for proposals that exist".
- **P178 (step 15). One newtype for each bounded field.**
  - Why: the reference checks one field with two ranges. The run limit is 5
    to 240 minutes in the bot tool and 5 to 1,440 in the service. The note
    of a check-back is 2,000 characters in the route, and the store cuts it
    to 1,000 with no message. The hours of a wait are checked in the route
    only.
  - Source: `server/drivers/agents-call-triggers.ts:237-241`;
    `server/routine-requests.ts:216-222`; `server/routes/check-backs.ts:17-22`;
    `server/host/check-backs.ts:193`; `server/waits.ts:210`;
    `server/routes/waits.ts:117-121`.
- **P179 (step 15). The payload of a webhook never gives the
  instructions.** With no stored instructions, a `task` or `message` field
  of the payload becomes an "[AUTHENTICATED WEBHOOK TASK]" block, so a
  sender with the secret gives the bot a task. Build the opening from the
  stored instructions only, and keep the payload in the data block.
  - Why: a secret or an access right in the wrong place.
  - Source: `server/webhooks.ts:352-357`.
- **P180 (plan). Proactive routines come after step 16 and part 20.** When
  they come, a capability flag of the driver replaces the list of fenced
  engines.
  - Why: `AGENTS.md` forbids a gate on a driver name. The reference fences
    one engine by its name.
  - Source: `server/host/proactive.ts:36`, `:133-136`.
- **P181 (step 15). Follow the reference in these points.**
  - After downtime only the newest occurrence runs, and only up to 12 hours
    late. One missed row counts the others (`server/routine-catch-up.ts:16-21`,
    `:88-100`).
  - No switch-off after failures: after 3 failures the runs are spaced by
    1 hour, then 4 hours (`server/routine-failure-spacing.ts:1-5`, `:23-25`).
  - A run cut by a restart is queued again one time only
    (`server/routines.ts:374-392`, `server/routine-restarts.ts:30-32`).
  - A run limit counts only work time, with at most 2 minutes for each pass
    (`server/routine-bounds.ts:13-84`).
  - An automation never raises the approval level
    (`server/index.ts:3015-3024`, at `e1cc6a290` `:3016-3025`).
  - The page check of a wait reaches public addresses only, and checks
    again at each redirect (`server/wait-probes.ts:254-292`).

## Proposals from the changes up to `e1cc6a290` (v0.1.186)

The main session gives these proposals their P-numbers. Each line number
below is at `e1cc6a290`. "In the tag" means in the release v0.1.186 (tag
`70eb44c1a`).

- **P748 (step 15). Hold a scheduled occurrence while the conversation of an
  earlier run of its routine still works.** Follow the reference.
  - In v0.1.186 the next occurrence waits while the turn of another run of
    the routine is live, of any status (`server/routines.ts:1123-1125`;
    `server/routine-turn-live.ts:19-22`; commit `681bc6f50`, in the tag).
  - This includes a completed run whose conversation works a follow-up of
    the person. The release note says: "a scheduled run waits while an
    earlier run of the same routine is still working."
  - In our port the runtime owns all work state, so "a turn is live in the
    conversation of an earlier run" is a query on the store, not a call to
    the host.
  - The reference gives this wait no deadline (`server/routines.ts:1136`,
    `server/routine-bounds.ts:90-95`). P177 gives it one.
  - Why: the problem "'Busy' and races between bots" of
    `changelog.md` section 5. Before v0.1.186, two turns of one routine
    worked at the same time.
  - Test: the test `server/routines.test.ts:175-192` with the fake driver
    and the in-memory store.
- **P749 (step 15). The Undo of a change by a bot keeps the earlier state,
  and it is written in the same transaction as the change.**
  - **Problem in the reference:** in v0.1.186 the Undo of a pause sets the
    routine to on, and the Undo of a resume sets it to off, whatever the
    state was before. So when a bot pauses a routine that is already
    paused, Undo turns it on (`server/routine-requests.ts:1136` at
    `eee23ebbe`). The reference repaired this after the tag
    (`server/routine-requests.ts:1019-1021`, `:1136`, commit `b63ecc7cb`).
    These parts are still present at `e1cc6a290`:
    - a card with no snapshot still gets the opposite of the action. This
      occurs for an old card, and for a snapshot that fails the schema
      (`server/routine-requests.ts:908`, `:1136`);
    - the Undo of a webhook pause or resume does not put back
      `verificationPending`, which the action set to `false`
      (`server/webhook-requests.ts:184`, `:263`; `server/webhooks.ts:524`);
    - the snapshot of a pause must copy the name and the instructions of
      the routine, masked and cut, only to pass the schema
      (`server/routine-requests.ts:890-909`).
  - No theme of `changelog.md` section 5 has this problem, so this is a
    judgment call. The author can keep the reference.
  - Option a: one Rust enum for each kind of Undo, for example
    `Toggle { was_enabled, was_pending }`, `Update { before }`,
    `Delete { before }` and `Create { id }`. A toggle then keeps no text of
    the routine.
  - Option b: follow the reference at `e1cc6a290`: a full snapshot for each
    action, and the opposite of the action when it has none.
- **P750 (step 15). One schedule type for the store, the request card, the
  bot tool and a backup, with strict parsing.**
  - **Problem in the reference:** until v0.1.186, the team backup had its
    own schedule schema with three types: `once`, `daily` and an
    `interval` with two fields (`shared/team-backup.ts:69-72` at
    `eee23ebbe`). The export checks the whole document and stops at the
    first error (`shared/team-backup.ts:179-184`). The release note of
    v0.1.186 says that team backups now "keep cron and limit-reset
    routines" (`shared/team-backup.ts:73-86`, commit `24a632800`, in the
    tag). The copies still differ at `e1cc6a290`: the backup accepts a
    `once` time that is negative or not a whole number
    (`shared/team-backup.ts:76`), and the request card refuses it
    (`server/routine-request-schemas.ts:78`).
  - No theme of `changelog.md` section 5 has this problem, so this is a
    judgment call. The release fix shows the cost of separate copies.
  - How: one `Schedule` enum with `#[serde(deny_unknown_fields)]` on each
    variant, so a field is never dropped with no message. The instant
    newtype of P178 checks the `once` time.
  - Follow the reference in one point: an import computes the time of a
    `limit_reset` routine again on the destination, and each imported
    routine starts paused (`server/team-backup.ts:256-258`,
    `server/routines.ts:954-958`).
  - Test: a round trip of each variant through export and import (compare
    `server/team-backup.test.ts:203-306`).
- **P751 (step 15). The end of a run is one enum, and "partly done" comes
  from facts that the runtime owns.** Follow the reference rule of v0.1.186.
  A failed step fails the run. One case completes the run as partly done:
  each failed call of the turn was a block of the safety floor, after
  earlier reply text. The run keeps the error of the step
  (`server/routines.ts:1292-1300`; commits `48b93742f` to `ba5c2c50e`, in
  the tag). (Changed in v0.1.199 by `9ad7c8677e`: a person's "no" on a
  card also counts. See "New facts at `551b3a887f` for proposals that
  exist".)
  - The reference shows three end states with two flags: completed;
    completed with `partial` and an error; failed with `partial`. Its wire
    comment still says that `partial` is for a failed run
    (`packages/phone-protocol/src/routines.ts:236-237`). A Rust enum
    (`Completed`, `CompletedPartly { step_error }`,
    `Failed { reply_came }`) gives each state one form.
  - Only the chat-completions runtime of the reference sets the fact
    `blockedAfterReply` (`server/drivers/openai-chat.ts:761`). In our port
    the runtime sets it from the tool results. A capability flag of the
    driver says if its tool results show a block of the safety floor
    (`AGENTS.md`: never a gate on a driver name).
  - "After the reply" follows the reference: after any assistant text of
    the turn, also text beside a tool call
    (`server/drivers/openai-chat.ts:735-737`). The author chose this on
    2026-11-28.
  - The other option is P805: no "partly done" state, as in Claude Code.
- **P752 (step 15). The reason why an approval waited is kept on the stored
  ask, as a typed cause.**
  - **Problem in the reference:** in v0.1.186 (`65780d818`) the reason is
    in a map in memory, with at most 500 entries
    (`server/routine-held-reasons.ts:3-15`). Many approval cards in other
    conversations can push out the reason of a routine before its timeout.
    Then the stop line has no reason. A restart loses the map. The run
    drops its ask at a restart anyway (`server/routines.ts:377`), so that
    loss is small.
  - What the reference does: the stop line of a run whose approval nobody
    answered ends with the reason of the approval card. An example is
    "This sends something on your behalf, so it asks you first."
    (`server/routine-waits.ts:56`, `server/auto-approve.ts:150-167`).
  - No theme of `changelog.md` section 5 has this problem, so this is a
    judgment call.
  - How: an enum such as `HeldCause { Outbound, ProviderRequires,
    WidensLimits, Confined }` on the ask row, written in the transaction
    that opens the ask. The stop is
    `ApprovalUnanswered { subject, held: Option<HeldCause> }`, and the UI
    writes the words.
- **P753 (step 15). The busy time of a queued run needs no save batch.**
  The reference writes the whole routines file for each change, so after
  the tag it groups the busy-minute marks of one pass in one write
  (`server/save-batch.ts:21-36`, `server/routines.ts:1138`, commit
  `2d156d909`). With one transaction for each change (P174), each mark is
  a small update. Follow the reference in two points:
  - a stamp that the app shows (the deferral, the deferral notice, a moved
    occurrence, a wake retry) is committed before its event goes out
    (`server/routines.ts:1103-1105`, `:1128-1135`, `:1144`);
  - `busy_ms` is a total, and the last count time is in memory only. A
    crash then loses at most one pass of busy time and never counts it two
    times (`server/routine-bounds.ts:30-37`).
  - Test: compare `server/server-writes.test.ts:142-170`: two queued runs
    on a busy bot, a restart, and each run with its stamp and its busy
    time.
- **P754 (step 15, and the desktop). Only the `done` notice of a scheduled
  run has the mark of a scheduled report.** Follow the reference of
  v0.1.186. A run is scheduled when its trigger is `schedule`
  (`server/routine-occurrences.ts:28-29`). The mark is kept only on a
  `done` notice (`server/notify.ts:76`). The desktop shows a marked notice
  under its own per-device switch (`src/lib/notify.ts:41`,
  `src/lib/notification-preferences.ts:130-137`). Commits `4b2f021e6` and
  `81f2821c0`, in the tag.
  - The switch is a setting of the desktop (`bot-desktop`). `bot-core`
    only sets the mark, and `bot-protocol` gives it as a field of the done
    notice.
  - The reference has two marks with one name: the routing option
    `{ routine: true }` for each routine run, and the notice field for a
    scheduled run only (`server/index.ts:5554`). Give them two names in
    Rust.
  - The reference computes the trigger with a fallback for old rows:
    `triggerSource ?? (manual ? "manual" : "schedule")`
    (`server/routine-occurrences.ts:29`). Our store has no old rows, so the
    trigger is a required column with no fallback.

- **P805 (step 15, the other option of P751). The end of a run comes from
  how its turn ended, and each refused tool call is listed on the run.** The
  author chooses P751 (the reference) or P805.
  - **Problem in the reference:** a tool call that failed after the reply
    was delivered marked the run failed, so a coordinator ran the thread
    again and repeated work that was finished (commit `48b93742f`, issue
    #7186, v0.1.186). The repair added a third end state, "partly done",
    with a narrow rule. The rule needs two facts that only the
    chat-completions runtime knows (`server/routines.ts:1292-1300`,
    `server/drivers/openai-chat.ts:761`). The release problem: "The same
    work done or delivered two times, or lost".
  - The proposal: a run has two end states.
    - `Completed { refused_calls }`: the turn ended normally, with the
      final answer of the model.
    - `Failed { cause }`: the turn itself broke, for example at the turn
      limit, at the budget limit, at an engine error or at a crash.
    - A refused or failed tool call is one step of the turn. The model gets
      the error as the result of that call and continues: it tries another
      way, or it tells the person. The call does not end the run.
    - The runtime stores each refused call on the run: the tool name, the
      call id and a short summary of the input. The summary is redacted
      before it is stored (`AGENTS.md`).
    - Nothing runs a completed run again, so the problem of `48b93742f`
      cannot come back. No driver needs to report `blockedAfterReply`.
  - Evidence from Claude Code, version 2.1.332 of the CLI on the computer
    of the author:
    - The result message has the subtype `success` with the field
      `permission_denials`, a list of `tool_name`, `tool_use_id` and
      `tool_input`. The error subtypes are `error_during_execution`,
      `error_max_turns`, `error_max_budget_usd` and
      `error_max_structured_output_retries`. No error subtype is "a tool
      was refused". The text of the CLI says: "result.permission_denials
      is the authoritative record."
    - A test on 2026-11-28: one headless turn, with no saved permission
      rules, was asked to run `date > denied-test.txt`. The call was
      refused, and the tool result had `is_error: true` with the reason
      "needs approval". The model then wrote that the command was blocked
      and that the file was not created. The run ended with `subtype:
      "success"`, `is_error: false`, `stop_reason: "end_turn"`, and one
      entry in `permission_denials`.
    - The Claude driver of the reference reads a turn the same way: a
      refused call is a failed tool step (`server/drivers/claude.ts:1459`),
      and the result of the turn comes only from the final result message
      (`:1500`).
  - What it changes: it replaces the "partly done" rule of P751, and the
    enum of P751 has two states, not three. The run page shows the refused
    calls of a completed run, so the person sees what did not run.
  - Open points:
    - A run can end "completed" when the step that mattered most was
      refused. The person sees it only in the list of refused calls and in
      the answer of the bot.
    - The CLI says that some refusals are not in `permission_denials`, for
      example a refusal by a hook. Our runtime owns the approvals, so it
      records each refusal itself and does not depend on the engine for
      the list.
    - The test covered one turn in one permission mode. Nobody tested a
      refusal by a hook or by the safety floor.

## Notes

- After the tag, the reference scopes an OpenCode usage limit to the
  provider that hit it (`server/drivers/acp/opencode-go.ts:788-799`,
  commit `645566fe8`). The clock records a refusal only for a limit of the
  whole engine (`server/limit-resets.ts:217-218`). So a provider limit no
  longer gives a reset time to a `limit_reset` routine on that engine
  (`server/limit-resets.ts:141-146`). When the port has `limit_reset`
  routines, say which scope of a limit a routine waits for. This belongs
  with the usage-limit topic.

- `../comparison.md`, section 5: the ledger of the reference also has a
  mark file and leases (`server/routine-ledger.ts:66-69`,
  `server/routine-occurrences.ts:14-15`).

## Proposals from the changes up to `238f2c67e` (v0.1.187)

The main session gives these proposals their P-numbers. Each line number
below is at `238f2c67e`. v0.1.187 has no tag and no release, so each commit
below is after v0.1.186.

- **P896 (step 15, with P175). Whose own turn set a wait, and the authority
  of its follow-up.**
  - **Problem in the reference:** on a person's own computer, the follow-up
    of the person's own wait is outside work while it runs. When it hands
    work to a teammate, `carry` marks the thread of the teammate for good
    (`server/host/outside-lineage.ts:113-115`, "nothing clears it" at
    `:54-58`). That thread then never hands a level down a hand-off
    (`:118`). This comes from a read of the code. No test covers it.
  - Changed by `fc917b752e` (#9223, v0.1.201): the reference removed the
    marks, `carry` and `settle`. Only a Team Cloud confines the work of an
    outside event: the turn that the event started and the work that it
    hands on (`server/host/outside-lineage.ts:1-6`, `:78`, `:100-103` at
    `3597bf62b6`). The conversation keeps no mark, so a person's later line
    there runs at their own level (`:3-4`). Off a Cloud and on a Cloud that
    only its owner used, the work of an outside event runs at the owner's
    level (`:4-5`). Its turn hands its level down a hand-off
    (`handsNoLevel`, `:136`, used by `server/host/delegated-level.ts:49-57`).
    So the problem above is gone on a person's own computer. The text
    above is correct at `238f2c67e`.
  - What the reference does after v0.1.186 (commit `41d5e8626`): on a Cloud
    home, a wait records whose turn set it, `"owner"` or `"person"`, from
    the records of the server only (`server/wait-host.ts:54-71`,
    `server/waits.ts:43-51`, `:209`). The follow-up run carries the word
    (`server/wait-host.ts:161`, `server/routines.ts:789`). With the word,
    the run is not an outside event (`server/host/outside-lineage.ts:21-24`):
    its conversation and its results chat get no outside mark, and a routine
    made there is not written as outside work. A wait with no word stays an
    outside event. At `3597bf62b6`: `outsideEvent` is at
    `server/host/outside-lineage.ts:24-27`. No conversation gets a mark any
    more. A routine that the turn of an outside event makes is written as
    outside work only on a Cloud that someone besides its owner used
    (`routineFromOutside`, `:119-122`).
  - Off a Cloud home no wait gets the word (`server/index.ts:10984`). So on
    a person's own computer, a follow-up run in the person's chat is an
    outside event while it is active (`server/host/outside-lineage.ts:75`).
    While it runs, it hands no level down a hand-off (`:118`), and `carry`
    marks for good each thread that it hands work to (`:113-115`). This
    comes from a read of the code. No test covers it. At `3597bf62b6` the
    wait still gets no word off a Cloud home (`setBy: () => CLOUD_HOME ?
    waitSetBy(...) : undefined`, `server/index.ts:10945`), so the follow-up
    is still an outside event (`server/host/outside-lineage.ts:26-27`,
    `eventTurn` at `:75`). But off a Cloud nothing confines it
    (`cloudGuestDriven` returns false at `:87`), and it hands its level
    down (`handsNoLevel`, `:136`). No `carry` exists.
  - The word comes from records, not from the text. A turn that a person
    started and that read an untrusted page or email still gives
    `"person"`, and its follow-up text is model text (P175).
  - No theme of `changelog.md` section 5 has this problem, so this is a
    judgment call.
  - Option a: follow the reference on a person's computer. A wait
    follow-up is outside work while it runs, and the wait row has no
    `set_by`.
  - Option b: follow the Cloud rule of the reference everywhere. The wait
    row stores `set_by` from the stored origin of the turn (a person
    started it, and the conversation has no outside mark), in the
    transaction that writes the wait. A follow-up with `set_by` is that
    person's work, and the outside mark does not follow it. With P175
    option b, the follow-up text stays a quoted note.
  - Changed by `fc917b752e`: the options now differ only on a Cloud that
    someone besides the owner used. On a Team Cloud a follow-up with no
    word is confined while it runs, and the work that it hands on stays
    confined (`server/host/outside-lineage.ts:91`, `:100-103` at
    `3597bf62b6`). On any such Cloud a routine that it makes is outside
    work (`:119-122`), and its turn hands no level down (`:136`). Option a
    is now: no `set_by` off a Cloud, because there an outside event is not
    confined. Option b is now: store `set_by` everywhere, so that on a
    Team Cloud the confinement does not follow a follow-up that has it.
    The words "the outside mark" in the options are from `238f2c67e`. No
    mark exists now.
  - Test: compare `server/wait-follow-up-lineage.e2e.test.ts:105-181` with
    the fake driver and the in-memory store: a person's wait, its follow-up,
    a routine made in it, and a wait with no `set_by`.
- **P897 (the part after step 16 for proactive routines, P180). The email
  rows of the brief follow the mail.** Follow the reference after
  v0.1.186 (commits `e3fbb218a`, `973fbef87`, `5842b2c23`, `3ebfe3203`):
  - no row for mail that the person has read, or from a no-reply,
    do-not-reply, mailer-daemon or postmaster address
    (`server/host/brief.ts:422-432`, `server/host/check-plan.ts:161-164`);
  - a header with no read state keeps its row. Gmail gives the state from
    the `UNREAD` label, Outlook from `isRead`
    (`server/connected-reads.ts:264-266`, `:349`);
  - on each check and after each watch run, at most 10 reads, rows that wait
    on a reply first. A read or gone message, or a later line of the person
    in the thread, removes the row. An earlier line of the person makes the
    row Important, not "Waiting on your reply". A read error stops only the
    reads of that app (`server/host/brief.ts:452-487`).
  - Two points are a choice. No theme of `changelog.md` section 5 has them,
    so they are judgment calls:
    - **Problem in the reference:** no-reply mail still goes to the model in
      the batch of a watch run (`server/host/check-plan.ts:153-159`), and
      only the row is refused afterwards (`server/host/brief.ts:426`). So
      a run can use its 5 picks and its tokens on mail that can never show.
      Option: drop automated senders in the plan of the batch, before the
      model.
    - **Problem in the reference:** after a watch run, the card is posted
      with a notice before the follow-up runs (`server/host/brief.ts:515-517`).
      So the notice can name an email that the person has already read,
      and the row then leaves with no notice. Option: run the follow-up
      before the render and the notice. It then costs up to 10 reads before
      the notice.
  - Test: compare `server/host/brief.test.ts:413-515` and
    `server/host/check-plan.test.ts:80-97`.
- **P898 (step 15, with the context part, P247). A check-back after a
  compaction gets a fixed continuation line.** Follow the reference after
  v0.1.186 (commit `1eeba78a5`).
  - When a compaction reset the context, a card continuation or a turn with
    no text starts a fresh engine session. Its text ends with the fixed line
    "[Continue the pending work in this conversation using the earlier
    context and any new results. Follow the user's standing instructions
    and respond in their language.]", and an inline replay ends with
    "[Current continuation:]", not "[Now reply to the user's latest
    message:]" (`server/turn-context.ts:39-42`, `:74-86`;
    `server/index.ts:7737`).
  - A check-back starts its turn as a card continuation
    (`server/index.ts:8822`), so it gets the line. A routine run and a wait
    follow-up start with their prompt and get no line
    (`server/index.ts:8713`).
  - In our port the line is fixed text of `bot-core`, so the opening is
    still built from stored data. The choice of the line is a capability
    of the turn ("continues after a reset"), not of the engine.
  - Test: compare `server/check-backs.e2e.test.ts:62-73` and
    `server/turn-context.test.ts:37-47`.
  - **Changed by v0.1.190:** the check-back start is now at
    `server/index.ts:8806`, and it also passes `ownRoot: true` (commit
    `3ffcd56eb`). The continuation line does not change. P1071 ports the
    root.

## Proposals from the changes up to `fa1a92378` (after v0.1.187)

The research file has the section "Changes up to `fa1a92378` (after
v0.1.187)". Each line number below is at `fa1a92378`. v0.1.188 has no tag
and no release yet. The main session gives the P-numbers.

- **P926 (plan, step 15). "Pause all" and "Resume all" on the Automations
  page.** Follow the reference after v0.1.187 (commit `e27a81dbe`) for the
  behaviour that the person sees:
  - the button shows in the list view only, when two or more listed
    automations have a switch (`src/components/TriggersPage.tsx:82`,
    `:199-202`).
  - "Pause all" turns off each listed automation that is on, with no
    question, and shows "Paused {count} automations." with "Undo" for 6 s
    (`:210-218`, `src/components/UndoToast.tsx:7`).
  - "Resume all" and "Undo" turn back on only the automations that "Pause
    all" turned off and that are still off (`:205-209`). A click on the
    switch of a row makes that automation the person's again (`:160`,
    `:222`).
  - each switch waits while it writes (`src/components/automations/app-actions.ts:8-9`,
    `src/components/TriggersPage.tsx:160`).
  - **Problem in the reference:** the set of "Pause all" is only in the
    `sessionStorage` of one window
    (`src/components/automations/paused-by-all.ts:3-19`). Another window,
    another device or a new session of the browser cannot "Resume all", and
    nothing shows which automations "Pause all" turned off. The theme is
    "State lost at a restart or a crash" of `changelog.md` section 5.
  - **Problem in the reference:** the window writes one PATCH for each
    automation and stops at the first refusal
    (`src/components/automations/app-actions.ts:36-48`). There is no
    transaction, so a refusal partway leaves the list half paused. This is
    a judgment call: no theme of section 5 has it.
  - **Problem in the reference:** only the switch of a row removes an id
    from the set (`src/components/TriggersPage.tsx:160`, `:222`). The
    "Pause" and "Resume" button of the panel does not
    (`src/components/automations/AutomationPanel.tsx:153`). So "Resume all"
    can turn on an automation that the person paused by hand in the panel.
    This comes from a read of the code. No test covers it. This is a
    judgment call.
  - Option a: follow the reference. The window loops over the single
    commands and keeps the set in its own storage.
  - Option b: one command of `bot-core`, `SetEnabled { ids, enabled }`,
    writes each row and its event in one transaction, and returns a typed
    refusal for each id that it cannot change. The store keeps for each
    automation who paused it ("Pause all" with its batch id, or the person).
    Each single switch, in the row, the panel or the chat card, clears
    that mark. "Resume all" then works from any window.
  - Test: compare `src/components/automations/automations.test.ts:277-456`,
    with the fake driver and the in-memory store: a pause of three, an
    "Undo", one already off that stays off, a switch by hand in between, a
    refusal partway, and one set for each list.
- **P927 (plan, step 15). A refused delete keeps the panel open.** Follow
  the reference after v0.1.187 (commit `e27a81dbe`) for a webhook and an
  app automation. A refused delete of these gives `false`, so the panel
  stays open with the refusal (`src/components/automations/actions.ts:61-65`,
  `src/components/automations/app-actions.ts:57-65`,
  `src/components/automations/AutomationPanel.tsx:155`). Before, the panel
  closed and hid the refusal.
  - **Problem in the reference:** a schedule delete still dispatches
    `deleteRoutine` and gives `true` at once
    (`src/components/automations/actions.ts:56-59`). So the panel closes
    before the server answers, and a refusal shows only as a global notice
    (research section 5.4, Delete flow, item 6). No theme of
    `changelog.md` section 5 has this problem, so this is a judgment call.
  - Option a: follow the reference. Only a webhook and an app automation
    wait for the answer, and a schedule delete stays fire-and-forget.
  - Option b: the delete command of each kind returns a typed refusal, and
    the window closes the panel only on success.
  - Test: compare `src/components/automations/app-actions.test.ts:67-80`.

## Proposals from the changes up to `54a74441f` (v0.1.190)

The research file has the section "Changes up to `54a74441f` (v0.1.190)".
Each line number below is at `54a74441f`, the tag v0.1.190 (released on
2026-12-01). The main session gives the P-numbers. The release also has the
"Pause all" commit `e27a81dbe`, so P926 and P927 now follow a released
behaviour.

- **P1059 (step 15). A routine keeps the computer of the chat where it was
  made, and the run conversation gets its pin in one transaction.**
  - **Problem in the reference:** the host makes the run conversation
    (`store.createTask`, a save of the bot record at `server/store.ts:2134`)
    and then writes its pin in a second save (`server/index.ts:8677`,
    `server/store.ts:2010-2020`). A stop between the two saves leaves a run
    conversation with no pin. A retry keeps the run's `threadId`, so the
    turns of the run then work on the Works on setting, not on the computer
    that the routine shows. This comes from a read of the code. No test
    covers it. The theme is "State lost at a restart or a crash" of
    `changelog.md` section 5. The problem came in v0.1.190 (commit
    `4184d865e`).
  - What the reference does (commits `4184d865e` to `12dc85702`):
    - a routine has an optional `computer`: `local`, `vm`, `cloud` or
      `browser` (`packages/phone-protocol/src/routines.ts:144-146`, `:198`).
      Only a bot routine that does not run on the cloud desktop keeps it
      (`server/routine-computer.ts:7-10`).
    - the confirm of a create card keeps the computer that the person chose
      for that chat, not an Auto pick, and only for the chat's own bot
      (`server/routine-requests.ts:1389-1392`,
      `server/routine-computer.ts:20-23`).
    - an update with no value keeps it, and `null` clears it
      (`server/routines.ts:628`, `:653`).
    - a run copies it when the run is made
      (`server/routine-run-definition.ts:27`, `:41`). A run that starts a
      new conversation pins it there. A run that continues a conversation
      keeps the pin of that conversation (`server/index.ts:8491-8499`,
      `:8677`).
    - for a bot on its team's computer, only `cloud` is accepted
      (`server/routine-computer.ts:12-18`, `server/routines.ts:568`, `:631`).
  - In our port the runtime writes the run conversation, its pin and their
    event in one transaction, as `AGENTS.md` asks. The kept computer is a
    column of the routine row and of the run row.
  - Test: the fake driver and the in-memory store. A routine with
    `computer: vm`, a run now, the new conversation has the pin, and a
    restart before the turn keeps it. Compare
    `server/routine-computer.test.ts:103`, `:120`.
- **P1060 (decision, step 15, with P173 and P19). Where the port keeps a
  webhook secret that it must use again.** The author decides.
  - What the reference does: the store keeps a hash of the secret for the
    bearer door, and a sealed copy (AES-256-GCM) for Copy address. The key
    of the seal is the file `webhook-key` beside `webhooks.json`
    (`server/webhooks.ts:443`). Since v0.1.190 the GitHub door unseals the
    copy at each call, because an HMAC check needs the secret itself
    (`server/webhooks.ts:630-633`, commit `08f12726e`). So the GitHub door
    is a second reason to keep a secret that the server can read again.
  - Our rule: `AGENTS.md` says "Never log or persist secrets." P19 puts the
    API key in the keychain of the system only.
  - Option a: keep the webhook secret in the keychain, keyed by the
    endpoint id, as P19 does for an API key. The store keeps only the hash.
    The GitHub door and Copy address read the keychain.
  - Option b: follow the reference. A sealed copy in the store and a key
    file with mode 0600. This needs a recorded exception to the rule of
    `AGENTS.md`.
  - Option c: no signed GitHub door and no Copy address. The store keeps
    only the hash. GitHub cannot send a bearer header, so a GitHub sender
    must put the secret in the URL.
  - Why: the theme "A secret or an access right in the wrong place" of
    `changelog.md` section 5. The GitHub door keeps the secret out of the
    URL (`server/webhook-address.ts:40`), so options a and b answer that
    theme better than option c.
- **P1061 (step 15, after P1060). A signed door for GitHub deliveries.**
  Follows the reference (commits `08f12726e`, `8d1ef0d69`):
  - the path `/hooks/<id>/github` (`server/webhook-ingress.ts:120`).
  - `X-GitHub-Delivery` and `X-GitHub-Event` are required, and they alone
    give the delivery id and the event name (`:121-125`, `:135`).
  - HMAC-SHA256 over the raw bytes, before any decode, with a compare in
    constant time (`server/webhooks.ts:625-634`).
  - then the same admission as the bearer door: pause, event types,
    deduplication, queue limit and rate limit (`server/webhook-ingress.ts:147`,
    `:155-160`).
  - the address for a bot has `githubUrl` with no secret in it, and a note
    that says not to add `/github` to an address that has the secret
    (`server/webhook-address.ts:40`, `:42`).
  - a 400 or a 413 is recorded only after the call is authenticated
    (`server/webhook-ingress.ts:166-168`).
  - a secret that the server cannot read fails closed with a reason that
    tells the person to replace the address (`server/webhooks.ts:793`).
  - Why: a GitHub retry is a duplicate by its own delivery id, also when
    another header changes (`server/webhook-ingress.ts:124`). This answers
    "The same work done or delivered two times, or lost" for GitHub.
  - Test: compare `server/webhook-github.test.ts:59`, `:75`, `:96`, `:104`,
    `:129`, `:183`, `:202`.
- **P1062 (step 15, with P174). A refused start of a wait follow-up is tried
  again with the decided result.** Follows the reference (commits
  `32b5127e9`, `8bd999ca7`):
  - the post loop starts the follow-up before it removes the wait
    (`server/waits.ts:424-430`).
  - a refused start is tried again 5 times, 60 s apart, and the retry state
    is on the row (`followUpTries`, `followUpRetryAt`,
    `server/waits.ts:27-29`, `:59-61`, `:487-501`).
  - the retry does not ask the condition again. The decided ending stays
    (test `server/waits.test.ts:640`).
  - after the last try, a "stopped" line with its own key
    `waitFollowUpLost` says that the work did not run
    (`server/waits.ts:503-514`, `server/wait-notice-text.ts:16-19`).
  - Why: the theme "The same work done or delivered two times, or lost" of
    `changelog.md` section 5. Before v0.1.190, a refused start or a stop
    between the save and the start lost the follow-up. In our port the
    follow-up run and the removal of the wait are one transaction (P174),
    so a stop cannot lose it. The retry is still needed for a refusal.
- **P1063 (step 15, with P1062). The line of a follow-up that never started is
  a stored ending.**
  - **Problem in the reference:** when the post of the "work did not run"
    line throws, `followUpLost` only logs it (`server/waits.ts:506-510`)
    and removes the wait anyway (`:511`). Then the person reads only "done"
    and never learns that the work did not run. The theme is "The same work
    done or delivered two times, or lost" of `changelog.md` section 5
    (v0.1.74, v0.1.108, v0.1.186 among others). The problem came in
    v0.1.190 (commit `32b5127e9`).
  - In our port the last failed try writes a new ending `FollowUpLost` on
    the wait row with its event, in one transaction. The normal post step
    posts it, and it removes the row in the same transaction as the post.
    A failed post keeps the row for the next pass.
  - Test: a fake driver that refuses the start 5 times, and a store whose
    first append of the line fails. The line must appear on the next pass.
- **P1064 (step 15, with P174). A wait and its card are written in one
  transaction.**
  - **Problem in the reference:** `create` saves the wait
    (`server/waits.ts:235`), then writes the card (`:239`), then saves the
    card id (`:252`). Since v0.1.190 a throw from the card takes the wait
    out again (`:240-249`, commit `705d21f49`). But a stop between the save
    and the removal, or a failed removal, still leaves a wait with no card
    (`:244-249`). The person cannot cancel that wait, and the model may ask
    again, so two waits fire. The theme is "The same work done or
    delivered two times, or lost" of `changelog.md` section 5.
  - In our port the wait row, the card message and their events are one
    transaction. A refusal leaves nothing.
  - Test: compare `server/waits.test.ts:289`, `:300`, with a store that
    fails the write of the card.
- **P1065 (step 15). One function gives the computer of a run, for the turn,
  the start check and the keep-awake check.**
  - **Problem in the reference:** two functions must agree on the computer
    of a run: `turnSurfacePlan` for the turns (`server/index.ts:5928-5940`)
    and `runCloudComputerOwner` for the start check
    (`server/routine-computer.ts:41-46`). In this range they did not agree
    for a time: after `4184d865e`, a run that keeps the Local VM waited for
    the bot's cloud computer, and `3833a7416` repaired it.
  - What the reference does: the start check of a run waits for the bot's
    cloud computer only when the run uses it. The order is the pin of the
    conversation that the run continues, then the kept computer, then the
    Works on setting (`server/routine-computer.ts:38-46`,
    `server/index.ts:5605-5610`, commits `3833a7416`, `b40a7bff8`). The
    turn path (`turnSurfacePlan`, `server/index.ts:5928-5940`) and the gate
    path (`runCloudComputerOwner`) are two functions that must agree.
  - In our port one function of `bot-core` gives the computer of a run, and
    the turn, the start check and the keep-awake check call it.
  - Judgment call. The nearest theme is "A turn or a wait that does not
    end": in the range, `4184d865e` made a run that keeps the Local VM wait
    for the cloud computer, and `3833a7416` repaired it. One function
    avoids a second such mismatch. The author can keep the reference.
- **P1066 (step 15). "Runs on" shows the computer that the turns use.**
  - **Problem in the reference:** the refusal for a bot on its team's
    computer runs only at a create, at an edit that sets a computer and at
    a change of bot (`server/routines.ts:568`, `:631`). A routine saved
    before its bot joined a team computer keeps its computer. Each turn
    ignores it and uses the team computer (`server/index.ts:5929`,
    `:5939`). The details still show the kept computer, for example "The
    bot's private desktop" (`src/lib/routine-display.ts:75`). The person
    reads one computer, and the bot works on another. This comes from a
    read of the code. No test covers the label.
  - Judgment call: no theme of `changelog.md` section 5 has this problem.
    The author can keep the reference.
  - In our port the details take the computer from the function of P1065.
    A stale kept computer shows as "not used: this bot works on its team's
    computer".
  - Test: a routine with `computer: vm`, then the bot joins a team
    computer. The view gives the team computer and the note, and the turn
    uses the team computer.
- **P1067 (step 15). A computer that the routine cannot keep is refused, not
  dropped.**
  - **Problem in the reference:** a `computer` on a room goal or on a cloud
    run is dropped with no message (`server/routine-computer.ts:8`,
    `server/routine-input.ts:96`). A bot that asks for `vm` on a cloud run
    gets a saved routine with no computer and no word about it. The
    refusals that exist are English text in a plain `Error`
    (`server/routine-input.ts:95`, `server/routine-computer.ts:13`).
  - Judgment call: no theme of `changelog.md` section 5 has this problem.
  - In our port the runtime returns a typed refusal, for example
    `RoutineRefusal::ComputerNotKept { reason }` with the reasons
    `RoomGoal`, `CloudRun`, `TeamComputer` and `Unknown`. The UI writes the
    words. The editor still clears the value before a cloud save, as the
    reference does (`src/components/RoutineCalendarPage.tsx:499`).
- **P1068 (step 15, with P1062). The follow-up starts before the "fired" line
  and its notification.**
  - **Problem in the reference:** the "fired" line and its `wait`
    notification go out first (`server/waits.ts:422`,
    `server/wait-host.ts:148`). The start of the follow-up comes after it
    (`server/waits.ts:425-426`). When the start is refused, the person
    reads "done", and about 4 minutes later "the work did not run".
  - Judgment call. The nearest theme is "The same work done or delivered
    two times, or lost". The author can keep the reference.
  - In our port one transaction queues the follow-up run, writes the
    "fired" line, removes the wait and writes their events. A refusal
    (a paused bot, a usage cap) keeps the wait with its decided result, as
    P1062 says, and no "fired" line goes out until the start is done.
- **P1069 (step 15, after P1061). Refuse an unknown endpoint before the body of
  a GitHub call is read.**
  - **Problem in the reference:** the GitHub door reads up to 256 KiB
    before it checks that the endpoint exists
    (`server/webhook-ingress.ts:135-136`, and the look-up at
    `server/webhooks.ts:628-629`). Any sender can make the server read that
    much on any `wh_` path. The bearer door does not have this problem,
    because it authorizes before it reads (`server/webhook-ingress.ts:147`,
    `:152`).
  - Judgment call: no theme of `changelog.md` section 5 has this problem.
  - In our port the receiver looks up the endpoint and checks that its
    secret is available before it reads the body. Then it reads the body
    and checks the signature.
- **P1070 (step 15, after P1061). Count the refused GitHub signatures, apart
  from the history.**
  - **Problem in the reference:** a GitHub call with a wrong signature
    records nothing (`server/webhook-ingress.ts:148`). So a webhook with a
    wrong secret in GitHub leaves no trace on the Automations page. The
    person sees the failure only in the list of deliveries of GitHub. The
    reference chose this so that a sender with no secret cannot push
    accepted attempts out of the history (`server/webhook-github.test.ts:155`,
    `:183`).
  - Judgment call: no theme of `changelog.md` section 5 has this problem.
    The author can keep the reference.
  - In our port one counter row for each endpoint keeps the count, the
    time of the first and the last refusal and the last delivery id. It is
    separate from the history and never pushes an attempt out. The page
    shows "N refused signatures since <time>".
- **P1071 (step 15, with step 13). A check-back turn is its own root.**
  Follows the reference (commit `3ffcd56eb`). The check-back start passes
  `ownRoot: true`, and the turn begins its own coordinator root with the
  stored origin of the check-back (`server/index.ts:7629-7634`, `:8806`).
  So the turn can give work to a teammate with `coordinate_bots`.
  - In our port the start of a check-back makes a root assignment of the
    runtime, with the stored origin as its owner (P898 gives its line).
  - Test: compare `server/check-backs.e2e.test.ts:79-81`.
- **P1072 (step 15). The end of a wait is an event, for every way it ends.**
  - What the reference does (commit `1fc1e3602`): the host callback `ended`
    runs after a cancel, a removal for a deleted bot, a posted ending and a
    lost follow-up (`server/waits.ts:309`, `:327`, `:432`, `:513`). The
    close of a hand-off thread looks again then
    (`server/index.ts:8806`). The release note says: "**A conversation a
    bot opened for one hand-off** also closes when that work fails or is
    stopped."
  - **Problem in the reference:** the callback does not run when the tick
    drops a wait whose bot or chat is gone (`server/waits.ts:364-368`). So
    the close of a hand-off thread does not look again at that time. This
    comes from a read of the code. No test covers it.
  - Judgment call: no theme of `changelog.md` section 5 has this problem.
  - In our port the removal of a wait row writes a `wait.ended` event in
    the same transaction, also for the drop of a gone chat. The close of a
    hand-off thread reads the event.
- **P1073 (step 15, the window). The caption of a run's line is a
  boundary.** Follows the reference (commit `66ab76ebb`): the name, the
  time, the state word and "See run" in one chip, a rule line after it, and
  a run row that never joins the row above it
  (`src/components/RoutineRunCard.tsx:152-171`,
  `src/components/chat-bubble.ts:110`, `:137`). The release note says:
  "**Routine replies start with a clear header**". This is for our
  TypeScript desktop. `MEMORY.md` forbids a coloured line on the left edge
  of a component, and this caption has none.
  - Test: compare `src/components/ChatView.automation.test.ts:130`.
- **P1074 (step 15, with step 16). The page of routines explains the tools
  and the approvals of a routine.** Follows the docs page of the reference
  (`apps/docs/content/docs/features/automation.mdx:31-59`, commit
  `44cf678d4`) once our tool selection and approval levels exist. The text
  that is true for one engine only, such as `ToolSearch` and `CronCreate`,
  goes behind a capability flag of the driver, not the engine name
  (`AGENTS.md`).
- **P1075 (the part after step 16, with P180). The Gmail draft of a
  read-and-draft run shows as a card.** Follows the reference (commit
  `778262b8f`). The fence of the run still allows only
  `GMAIL_CREATE_EMAIL_DRAFT` (`server/index.ts:14204`,
  `server/read-and-draft.ts:48`). After the relay saves the draft, the
  card shows in the run's own conversation (`server/index.ts:14271`,
  `server/email-draft-card.ts:120-125`). The card itself belongs to the
  plan of the connected apps. This proposal only says that the run of a
  proactive routine uses it.

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the section "Changes up to `eb9059671` (v0.1.193)".
Each line number below is at `eb9059671`, the tag v0.1.193 (released on
2026-12-03). The numbers are P1244 to P1249. The research file stops at `54a74441f` for the commits
before `b73c43d5e`, so these proposals do not cover v0.1.191 and v0.1.192.

- **P1244 (step 15, with P174). A run that posted its report into a room or
  another thread writes no second copy, and the mark is stored with the
  run.**
  - What the reference does (commits `fc2b726eba`, `3d311f3d8b`,
    `3f0562e09e`): the host takes the active run of the conversation before
    the post awaits, and a person's own turn gives no run
    (`server/index.ts:13655`, `:13708`). A post that succeeds marks the run
    `"posted"` (`:13806`, `server/automation-reports.ts:360-362`). A refused
    room post that tells the bot to say it in its reply marks the run
    `"kept"`, and that mark wins (`server/index.ts:13723`, `:13726`,
    `:13734`, `:13756`, `:13761`, `server/automation-reports.ts:364-366`).
    At the end, a `"posted"` run whose reply asks nothing, sends no file and
    shows no widget writes no line (`:176-180`). The release note says: "a
    run that posts into a room or another thread no longer repeats it in the
    bot's chat."
  - **Problem in the reference:** the marks are a map in memory only
    (`server/automation-reports.ts:134`). At the first flush after a start,
    each run with a pending report is queued again (`:293-300`), and the
    reply is read again with no mark (`:179`). A posted run is held in a
    few cases only: after an earlier failure line of its routine, or with an
    app note (`:381`). The held line waits only while the results chat is
    busy. In those cases a stop before the flush posts the full reply as a
    second copy. This comes from a read of the code. No test
    covers it. The themes are "The same work done or delivered two times,
    or lost" (v0.1.83 "send each teammate result once", v0.1.108, v0.1.150)
    and "State lost at a restart or a crash" (v0.1.24, v0.1.107) of
    `changelog.md` section 5.
  - In our port the run row has a typed column `report_mark` with the
    values `None`, `PostedElsewhere` and `KeepReply`. The room post or the
    thread post, its message and the change of the mark are one
    transaction. The report step reads the column.
  - Test: the fake driver and the in-memory store. A run posts into a room,
    its routine had a failure line before, the store stops before the
    flush, and a restart must write the recovery line only.
  - Same subject as P1244 in `notifications.md`.
- **P1245 (the part after step 16 for proactive routines, P180). The result
  of the checks of a watch is a typed value, and the quiet line comes from
  it.**
  - What the reference does (commits `03b9d8e9b9` to `3261c3d7de`): the
    check gives `read`, the sources that it read (`server/host/routine-checks.ts:221`,
    `:241`, `:308`, `:349`). With no hold, it gives no `read` when the
    engine cannot fence the run or the helper models left the mail unsorted
    (`:379`). The line names the sources, says that the findings
    of a brief watch go to the brief, or says that work waits for another
    active run (`server/routine-lines.ts:141-146`, `server/routines.ts:1257`).
  - **Problem in the reference:** two flags (`report.unfenced`,
    `unjudged`) decide whether a line may say "checked", and only the
    calendar and mail branches set them (`server/host/routine-checks.ts:258-260`,
    `:328-330`, `:338`). A routine that is not a brief, with the check
    `runs` and read-and-draft access, on an engine that cannot fence, keeps
    new results of other routines back (`:355-358`). Its Run now still says
    "Checked your other automations' results: nothing new needed the AI, so
    no run started." This comes from a read of the code. No test covers it.
    Five commits in one day corrected this one line, and two of them
    removed a false "checked" for a blocked check.
  - Judgment call: no theme of `changelog.md` section 5 has this problem.
    The author can keep the reference.
  - In our port the check returns
    `CheckOutcome { read: Vec<Source>, held: Vec<(Source, HeldBy)> }`, with
    `HeldBy` one of `OtherRun`, `CannotFence` and `HelperModelsSilent`. The
    line is a pure function of this value. A source with a `held` entry is
    never named as checked.
  - Test: each source with each `HeldBy` value, and the case of the problem
    above.
- **P1246 (step 15). The refusal of an event for unfinished runs is a typed
  reason, and Today reads the reason, not the English text.**
  - What the reference does (commits `6087245787`, `b80ca948f1`): a waiting
    run of a webhook starts, and then the webhook refuses an event with 429
    for unfinished runs. Today then changes the question item of that run
    to "{name} refuses new events until you answer: {question}"
    (`server/today.ts:347-357`, `server/chat-notices.ts:61`). The release
    note says: "Today says when a webhook automation is refusing new events
    until you answer its question".
  - **Problem in the reference:** Today finds the refusal with the regular
    expression `/unfinished/` on the English reason text
    (`server/today.ts:348`). The text is made at `server/webhooks.ts:749`.
    A change of that text stops the notice with no error. An app event that
    is skipped for the same cause is recorded in another list, with the
    reason "it already had 3 runs waiting" (`server/app-triggers.ts:575-577`).
    Today does not read that list, so it never names an app automation.
    This comes from a read of the code. No test covers the app case.
  - Judgment call. `AGENTS.md` asks for typed refusals. The nearest theme
    is "A turn or a wait that does not end": the notice is the only sign of
    a stalled automation.
  - In our port the admission of an event returns
    `EventRefusal::QueueFull { pending, limit }` for a webhook and for an
    app event. The attempt row stores the variant. Today reads the variant.
  - Same subject as P1246 in `question-cards.md`.
- **P1247 (step 15, with the Needs you proposals of `notifications.md`). A
  routine's NEEDS INPUT question is a stored wait on the person, and the
  next completed run of the routine settles it.**
  - What the reference does (commits `19fe17442e`, `3e1006ec6d`): a report
    line with `automation.needsYou` and no `copyOf` waits on the person,
    under Needs you, for 7 days or until the person writes
    (`server/host/person-waits.ts:30-49`, `:62-70`). A later report line of
    the same routine with no question settles it (`:45`). At a start, a
    partial index finds these conversations (`server/message-db.ts:28`,
    `:77`, `:558-565`). The release note says: "a routine that ends on a
    question waits under Needs you until you answer".
  - **Problem in the reference:** only a later report line settles the
    question. A quiet run writes no line, so a routine that asked yesterday
    and found nothing today stays under Needs you for up to 7 days. The
    commit message of `3e1006ec6d` says: "A routine that asked yesterday
    and ran fine today no longer stays under Needs you." The code does this
    only when the later run writes a line. Also the wait is found again by a
    scan of the conversation (`:38-49`), not read from a row. This comes
    from a read of the code. No test covers the quiet case.
  - Judgment call. The nearest theme is "A turn or a wait that does not
    end" (v0.1.153: work waiting on you "closes after three, instead of
    waiting forever"). The author can keep the reference.
  - In our port the question is a person-wait row with
    `{ routine_id, run_id, message_id }`, written in the same transaction
    as the report line. The end of the next run of the same routine, quiet
    or not, closes it in its own transaction. A message of the person also
    closes it.
  - Same subject as P1247 in `notifications.md` and P1247 in `question-cards.md`. The three agree: a later report line of the same routine with no question ends the wait (P1247 tests it), and a quiet run that writes no line does not end it in the reference (P1247 and P1247 close the wait at the end of the next run).
- **P1248 (decision, step 15). Where a routine with no chosen chat reports:
  the chat of its last report, or the main chat.** The author decides.
  - What the reference does at v0.1.193 (commit `c08ab31bbb`): with no
    chosen chat, a routine on a desktop reports into the chat of its last
    posted report. That is `routine.lastReportedThreadId`, else the chat of
    the newest posted run. The chat must not be archived, closed or a run
    conversation (`server/automation-destinations.ts:25-32`, `:76-80`,
    `server/routines.ts:553-558`). A change of the main chat does not move
    the reports (`server/routine-results.e2e.test.ts:84-86`). A chosen
    legacy "· Results" chat is kept (`:95-99`). Webhooks and app events off
    a Cloud also remember their chat, and the person can choose one
    (`server/webhooks.ts:831-832`, `:846`, `server/app-triggers.ts:396-399`).
    A Team Cloud does not remember the chat (`server/index.ts:8678`). On a
    Cloud, the main chat is the fallback only for a routine that the owner
    wrote. Else the routine gets a chat of its own
    (`server/automation-destinations.ts:73`, `:81-83`). The release
    note says: "**Automation reports go back to the thread they last posted
    in**".
  - Option a: follow the reference. The routine row has
    `last_reported_thread`, written in the same transaction as the report
    line.
  - Option b: keep the rule of v0.1.190: the chosen chat, else the main
    chat. A change of the main chat moves the reports.
  - Why a decision: `changelog.md` section 6 lists "Results chats for each
    routine became the main chat" as a change of direction. This change
    moves part of the way back. Option a follows the reference. Option b
    is simpler to explain to the person.
- **P1249 (step 15, the window). A widget that a run showed is copied into
  the chat that the run reports to.** Follows the reference (commit
  `52e796a492`) in three points (`server/automation-reports.ts:169-172`,
  `:271-283`, `:321-326`):
  1. The report step copies the widgets of the run conversation since the
     start of the run under the report line, with `automation.copyOf`.
  2. A run with only a widget writes no text line.
  3. A later change of the original widget patches the copy.

  This needs the widget rows of the chat feature. In our port the copy and
  the report line are one transaction.

### New facts for existing proposals

- **P177 (a deadline for each queued or waiting item).** v0.1.193 shows the
  stall of a waiting webhook run, and it does not end it. A run that waits
  on a card counts as unfinished (`server/routines.ts:843-846`), so the
  webhook refuses each new event with 429 until the person answers
  (`server/webhooks.ts:746-751`). Today now names the automation and the
  question (`server/today.ts:347-357`, commit `6087245787`). It reads only
  the runs of the last 7 days (`:349`, commit `b80ca948f1`), so a run that
  started earlier waits with no notice. This proposal stays needed.
- **P180 (proactive routines after step 16).** The quiet line of a Run now
  is new in v0.1.193. P1245 gives its typed form.

### Corrections for our documents

- The section "Notes" above cites `server/limit-resets.ts:217-218` and
  `:141-146` at `e1cc6a290`. At `eb9059671` the lines are `:214-215` and
  `:139-144`. v0.1.193 removes Antigravity from the usage meters
  (`server/limit-resets.ts:21`, commit `3d08bc5a9c`). This does not change
  the reset time of a `limit_reset` routine.

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the section "Changes up to `26a102f16` (v0.1.195)".
Each line number below is at `26a102f16`, the tag v0.1.195 (released on
2026-12-04). All the automation changes of this range came in v0.1.194. The
numbers are P1471 to P1474. The main session gives the P-numbers.

- **P1471 (step 15). A right that a routine holds for its owner is a column
  of the routine row with the person who gave it, and a change by any other
  actor clears it in the same transaction.**
  - What the reference does (commits `a5ca849be1`, `bbf4a57d2d`,
    `280a64720d`, `6f0a991450`): on a server that only its owner uses, a bot
    routine with `useLentComputer` may use the computer that the owner lends
    to the server (`server/routines.ts:62`). Only the owner's session turns
    it on, and only the owner's session may change such a routine. Anyone
    may turn it off, pause it or resume it (`server/routine-lending.ts:75-82`,
    `server/index.ts:14331-14334`). The proof that the owner wrote the
    routine is a SHA-256 fingerprint in a second file,
    `phones.routineAuthors` (`server/cloud-lending.ts:169-175`,
    `server/index.ts:896`). The release note says: "this is off by default
    and only you can turn it on."
  - **Problem in the reference:** the opt-in and the record of the author
    are in two stores with two different checks. The opt-in needs a session
    of the owner (`server/routine-lending.ts:77`). The record of a POST or a
    PATCH needs only `ownerOrAdmin` (`server/index.ts:14342`, `:14372`,
    `server/host/phones.ts:171-172`), and a loopback caller with no session
    passes it (`server/request-auth.ts:83-85`). The commit message of
    `6f0a991450` says that such a caller "can be a bot's shell". So that
    caller can write the prompt of a routine with no opt-in, and the record
    says that the owner wrote it. A later `{ useLentComputer: true }` of the
    owner keeps the record (`server/index.ts:14360`), and the run lends with
    those words. The owner sees the prompt in the editor. This comes from a
    read of the code. No test covers it. One commit added this right on
    2026-11-30, and three more corrected it by 2026-12-03. They closed six
    gaps and made two unreachable cases explicit. The
    theme is "A secret or an access right in the wrong place" of
    `changelog.md` section 5 (v0.1.113 "Web pages no longer get owner
    access", v0.1.178 "Automations stay within the accounts each bot may
    use", v0.1.192 "account checks always follow the signed-in user").
  - In our port the routine row has `granted_by: Option<PersonId>` and
    `granted_revision: u64` for each right that a routine holds for its
    owner. One function in the host maps a request to its actor. The update
    of the routine clears each right in the same transaction when the actor
    is not `granted_by`, unless the change is only "on" or "off". Lending is
    not planned (`../research/reference-features.md`, the rows "My Chrome"
    and "Lending"), so no step has this right now. The rule is ready for the
    first such right, for example a routine that may send at Full access.
  - Test: the fake driver and the in-memory store. A request with no person
    changes the prompt of a routine. The owner then turns the right on with
    no other change. The run must not get the right until the owner saves
    the prompt again.
- **P1472 (step 15, with P1471). A run copies the right of its routine when
  it is queued, and the proof at the turn checks the run against the routine
  as it is now.** Follows the reference
  (`server/routine-run-definition.ts:43`, `:69-79`,
  `server/routine-lending.ts:31-49`):
  1. The copy is set when the run is queued, only for a bot routine that is
     on and has the right. An uncheck clears the copy of each queued run in
     the same transaction, and the cards of those runs change
     (`server/routines.ts:666`, `:674`).
  2. A routine that a chat card made never has the right, and a card never
     changes it (`server/routines.ts:587`, `:628`).
  3. At the turn, each condition fails closed: the current generation of the
     request, the run of this conversation in `running` or `waiting`, a bot
     run that is not an event run, no continued conversation, no `limit_reset`
     schedule, no card routine, no package routine, and the prompt and the
     bot of the run equal to those of the routine
     (`server/routine-lending.ts:33-47`).

  In our port the runtime row of the run has the copy, and the proof is one
  pure function of the run row and the routine row. `AGENTS.md` asks that
  text that opens a delegated turn is built from stored data, and this check
  makes sure that the stored text is the owner's.
- **P1473 (step 15). Each check of the routine input returns a typed
  refusal.**
  - What the reference does (commit `5f9aa04f70`): the refusal "A
    limit-reset routine already continues its conversation" is now a
    `RoutineScheduleError` with status 400 (`server/routine-input.ts:91`,
    `server/routine-schedules.ts:107-109`).
  - **Problem in the reference:** the other checks of `sanitizeInput` still
    throw a plain `Error` (`server/routine-input.ts:55-90`, `:99`). The catch
    of `handleRequest` gives 500 for an error with no `status`
    (`server/index.ts:14929`). So "Give the routine a name" is a server
    error, not a refusal of the input. The text still reaches the person
    (`:14933`). This comes from a read of the code. No test checks those
    statuses.
  - Judgment call: no theme of `changelog.md` section 5 has this problem.
    `AGENTS.md` asks the runtime to return typed refusals. The author can
    keep the reference.
  - In our port `validate_routine` returns
    `Result<RoutineDraft, RoutineRefusal>`, with one variant for each check.
    The host maps each variant to its status.
- **P1474 (step 15). "Keep one conversation per routine" follows the
  reference, with its exclusions in one validated type.** Follows the
  reference (commits `5f9aa04f70`, `ba49ed41c2`):
  1. With the setting on, each run continues the conversation of the run
     before. With it off, each run gets a new conversation. When it is on
     again, the next run continues the last conversation
     (`server/routine-same-conversation.e2e.test.ts`).
  2. An update with no value keeps the setting, and `false` clears it
     (`packages/phone-protocol/src/routines.ts:294-295`).
  3. It is refused for a room goal, with the lent computer and with a
     `limit_reset` schedule (`server/routine-input.ts:84`, `:85`, `:91`).

  In our port the routine has
  `conversation: RunConversation { Fresh, Continue }`. The schedule type
  `LimitReset` and the room-goal target take no `Continue`, so the check is
  in the type, with the refusal of P1473 for the input.

### New facts for existing proposals, from v0.1.194

- **P500 (`engines-and-accounts.md`, `DriverError` has a `SignedOut`
  variant).** v0.1.194 shows the same problem in routines.
  `classifyRoutineFailure` took any reason `auth` (a 401, a 403,
  "forbidden") as a sign-out. Now it needs the host fault `signed_out`, or
  the sign-in words of Codex (`server/routine-recovery.ts:120`, commit
  `8c372723c1`). It still reads the words of Codex in the failure text. With
  P500 the routine reads the typed variant only.
- **P1248 and P1244.** Their citations at `eb9059671` moved. At
  `26a102f16`: `server/index.ts:13655` is `:13654`, `:13708` is `:13707`,
  `:13806` is `:13805`, `:13723` is `:13722`, `:13726` is `:13725`,
  `:13734` is `:13733`, `:13756` is `:13755`, `:13761` is `:13760`,
  `:8678` is `:8671`, and `server/routines.ts:553-558` is `:552-557`. The
  behaviour did not change.

## New proposals from the update to `2bd09a761d` (v0.1.197)

The update read the owned commits of batch 21 in `26a102f16..2bd09a761d`
(v0.1.196 and v0.1.197, both published on 2026-12-05). The research file
has the facts in its section "Changes up to `2bd09a761d` (v0.1.197)". Each
line of the reference here is at `2bd09a761d` (the tag v0.1.197), unless a
line names another commit. The agent numbered the proposals with the
prefix YB. The main session gives the P-numbers.

- **P1579 (step 15). A lookup of one routine never computes its health.
  Health has its own read, over an index of runs.**
  - Kind: better than the reference.
  - **Problem in the reference:**
    - `listRoutines()` computes the health of every routine, and each
      health reads all the stored runs three times (`server/routines.ts:406`,
      `:420-427`). A check that ran for each line of a conversation called
      it to find one routine (`server/host/cloud-lending-turns.ts:235` at
      `26a102f16`). One read of a conversation cost lines × routines × runs.
      The release note of v0.1.197: "A Cloud with many routines no longer
      freezes. A check that ran for every routine line of a conversation
      ... listed every routine each time, holding the Cloud for minutes,
      and the freeze came back after a restart." The release problem: "One
      slow or stuck part blocks all the others" (v0.1.195, v0.1.196,
      v0.1.197).
    - The fix adds `routineHeld(id)` (`server/routines.ts:408`). 34 calls
      outside the tests still use `listRoutines().find(...)` to get one
      routine (grep of `server` and `shared`), for example
      `server/index.ts:970`, `:977`, `:999` and
      `server/host/visibility-host.ts:100`.
    - The first fix had a cache for one microtask. It was removed 18
      minutes later, because a routine that changed in the same turn of the
      event loop could still read as the owner's (`b723d1de79`,
      `2bd09a761d`). The release problem: "A secret or an access right in
      the wrong place".
  - What:
    1. `RoutineStore::get(id)` reads one routine row and nothing else.
    2. `RoutineStore::health(ids)` reads the runs through an index on
       `(routine_id, finished_at)`. It reads only the runs it needs: the
       failure streak stops at the first success, and the count of the
       week uses a range of time.
    3. The list of the UI calls `health` once for the page.
    4. No function returns every routine to find one. No cache keeps an
       answer of a security check.
  - Done when: a test with 100 routines and 50,000 runs shows that `get(id)`
    reads no run row, and that `health` for one routine reads only the runs
    of its window (the query plan uses the index).
  - Source: `server/routines.ts:404-427`;
    `server/host/cloud-lending-turns.ts:230-241`.

- **P1584 (proactive routines, after step 16, with P180, judgment call). The
  next check comes from a typed state of the source, and "not known" has an
  end.**
  - Kind: better than the reference.
  - **Problem in the reference:**
    - Before v0.1.196 every routine with checks asked for a wake one hour
      after each check, also with nothing to read. So a sleeping Cloud woke
      about once an hour forever (the message of `9105c89f62`). The release
      note of v0.1.196: "Clouds with no connected apps wake far less
      often." The release problem: "A turn or a wait that does not end".
    - The fix has four states (`server/routine-due.ts:23`, `:31-35`). A
      state that is not known counts as connected
      (`server/host/routine-checks.ts:411`). A lookup that fails keeps the
      old state (`:240`). So while the connected-apps service fails, the
      home still wakes each hour.
    - The state is only in memory (`server/host/routine-checks.ts:153`,
      `server/composio-inventory-cache.ts:19-20`). The release problem:
      "State lost at a restart or a crash".
  - What:
    1. An enum `SourceState`: `Readable`, `NotConnected { checked_at }`,
       `LocalOnly`, `Nothing`, `Unknown { since, failed_lookups }`. The
       store keeps it with the check state of the routine.
    2. The scheduler maps it to the next check: `Readable` 1 hour,
       `NotConnected` 6 hours, `LocalOnly` only after another routine's run
       ended, `Nothing` never, `Unknown` 1 hour for at most 3 failed
       lookups, then 6 hours.
    3. A pending sign-in counts as `Readable` only for 30 minutes after a
       start that the store recorded.
  - Option b: follow the reference. Our product is a desktop app (D10), and
    a plain check never keeps the desktop awake (`server/routine-due.ts:24`).
    Then "not known counts as connected" costs only a check, not a wake.
  - Done when: a test with a lookup that always fails shows the interval
    grow to 6 hours after 3 tries, and a restart keeps the state.
  - Source: `server/routine-due.ts:17-47`;
    `server/host/routine-checks.ts:28-33`, `:236-245`, `:403-415`.

### New facts at `2bd09a761d` for proposals that exist

- **P180 (proactive routines after step 16).** A Cloud home makes the
  default routine "Keep an eye on my day". Its hourly wake now depends on
  the apps that the checks may read (`server/routine-due.ts:31-35`,
  `server/host/routine-checks.ts:406-415`). The product doc
  `docs/proactive-routines.md` did not change with the code.
- **The outside marks at start.** `settle` writes all its marks in one
  batched save. A failed save keeps the marks in memory, and the next start
  sets them again (`server/host/outside-lineage.ts:149-153`,
  `server/save-batch.ts:38-49`). Our rule "Every state change in the
  runtime writes the row and its event in one transaction before anything
  acts on it" (`AGENTS.md`) already covers this. A done-when test for step
  15: a start pass that marks 5,000 run threads uses one transaction, and a
  failed commit starts no turn. Removed in `fc917b752e` (v0.1.201): the
  reference no longer stores outside marks, so there is no `settle` at
  start. `server/host/outside-lineage.ts` has no `settle`, `mark` or
  `carry`, and `server/index.ts` calls none of them at `3597bf62b6`. The
  done-when test of 5,000 marks has no subject now. The rule of
  `AGENTS.md` still covers any batched write.

## New proposals from the update to `68e42e6e61` (v0.1.198)

The update read the owned commits of batch 22 in `2bd09a761d..68e42e6e61`
(v0.1.198). The research file has the facts in its section "Changes up to `68e42e6e61` (v0.1.198)". Each
line of the reference here is at `68e42e6e61` (the tag v0.1.198), unless a
line names another commit. The agent numbered the proposals with the
prefix ZA. The main session gives the P-numbers.

- **P1633 (step 15). A look-up gives a borrowed routine, and the window gets
  a separate view type.** `RoutineStore::get(id)` returns a borrowed
  `&Routine`. The compiler does not let a caller keep it or change it. The
  window and the API get a `RoutineView` with no package stamp. A function
  that sends a routine out takes only a `RoutineView`.
  - Kind: better than the reference.
  - **Problem in the reference:** `heldRoutineOf` gives callers the stored
    object, with the package stamp on it. The only guard is a comment:
    "Never changed, kept, sent anywhere or handed to code that might"
    (`server/routine-list.ts:75-81`). The type is `Readonly<Routine>`,
    which does not stop a copy that a caller keeps. The release problem:
    "A secret or an access right in the wrong place" of section 5 (for
    example v0.1.178: "Automations stay within the accounts each bot may
    use."). No release names this case.
  - Done when: the code compiles only if each function that sends a
    routine takes a `RoutineView`. A test checks that a `RoutineView` has
    no package stamp.
  - Why: the rule of the comment becomes a rule of the type.

## New facts at `68e42e6e61` (v0.1.198) for proposals that exist

- **P1579 (a look-up of one routine never computes its health).**
  `464a8dcacc` does a part of P1579 in the reference:
  - The list reads the runs one time and groups them by routine
    (`server/routine-list.ts:44-48`, `server/routines.ts:399`). Before, it
    read all runs three times for each routine.
  - `runById` finds one run in one pass (`server/routines.ts:455-462`,
    `server/routine-list.ts:52-56`).
  - The look-ups of one routine, `routineById` and `routineWhere`, still
    compute its health from all runs (`server/routines.ts:401-402`,
    `:416`). So a loop of look-ups still costs items × runs: the Cloud
    home start (`server/cloud-home-settle.ts:46-48`, `:80-82`), the library
    releases (`server/org-library-releases.ts:224-227`) and the move-in
    (`server/team-move-in.ts:251-253`).
  - Some checks need only a yes or a no, but get the health of the routine
    that they find (`server/index.ts:8482`, `:8625`,
    `server/host/proactive.ts:145`).
  - The guard against a pick from the whole list is a test that counts a
    regular expression in 13 named files
    (`server/routine-list.test.ts:441-470`). Three files with such picks
    are not in its list: `server/host/meetings-host.ts:128`,
    `server/routes/limit-resets.ts:78` and
    `server/routine-run-window.ts:46`.
  - These facts support point 4 of P1579: no function gives every routine
    to find one, so the compiler, not a test, stops the pattern.

## New facts at `68e42e6e61` (v0.1.198) from the notes of batches 20 to 22

Batch 23 checked the notes that batches 20, 21 and 22 left for this file.
The research file has the facts in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line of the reference here is at
`68e42e6e61`. No note makes a proposal of this file wrong, and batch 23
makes no new proposal.

- **P174 (the records of automations go in the SQLite store).** The
  reference now names the same move as later work. Its design document of
  Threads in SQLite keeps `routines.json` and `webhooks.json` out of its
  stages (`docs/design/threads-in-sqlite.md:102`), and lists "Routine runs
  as a table" and "Webhook attempts as a table" as follow-ups (`:980-981`).
  Its audit gives "`routines.json` is 8.4 MB at its 2,000-run cap; a save
  is 19 ms p50, every 5 s while a run is active." (`:129`). The 5 s window
  is in the code (`RUN_PROGRESS_WINDOW_MS`,
  `server/routine-progress-save.ts:9`), and each save "rewrites every
  routine and up to 2,000 runs" (`:1-3`). The audit numbers are not
  measured here.
- **P174 and P1579 (an index of runs).** The SQLite rows of threads in
  v0.1.198 have a virtual column `routine_run_id` with a partial index
  (`server/registry-db.ts:37`, `:40`). Our `threads` table can have the
  same column, so a run finds its conversation by key.
- **P1471 (a right that a routine holds for its owner).** The problem in
  the reference is still there at `68e42e6e61`. `ownerOrAdmin` still lets a
  loopback caller with no session pass (`server/request-auth.ts:83-85`,
  `:92-94` at `3597bf62b6`).
  Loopback trust is still `owner` by default on a server that is not a
  hosted workspace (`:126`, `:135` at `3597bf62b6`). The record of the owner is written at the POST
  (`server/index.ts:14341`) and renewed at the PATCH (`:14371`). The files
  of the lending rule did not change after `26a102f16` (`git diff --stat`
  of `server/routine-lending.ts`, `server/routine-input.ts`,
  `server/routine-run-definition.ts`, `server/own-home.ts`,
  `server/cloud-lending.ts`).
- **P500 (from the notes of v0.1.194).** The note of batch 20 says that a
  routine is "signed out" only on "the engine's own sign-in words". The
  code reads the host fault `signed_out`, or the words of Codex only
  (`server/routine-recovery.ts:120`). The text of P500 above is correct.

Lines of this file that moved, at `68e42e6e61` (each checked by the text of
the line):

- P1244 and P1248 (cited at `eb9059671`, moved at `26a102f16`):
  `server/index.ts:13654` is `:13653`, `:13707` is `:13706`, `:13805` is
  `:13804`, `:13722` is `:13721`, `:13725` is `:13724`, `:13733` is
  `:13732`, `:13755` is `:13754`, `:13760` is `:13759`, `:8671` is
  `:8670`, and `server/routines.ts:552-557` is `:543-548`.
- P1471 to P1474 (cited at `26a102f16`): `server/routines.ts:587` is
  `:578`, `:628` is `:619`, `:666` is `:657`, `:674` is `:665`. `:62` does
  not move. `server/index.ts:896` is `:895`, `:14331-14334` is
  `:14330-14333`, `:14342` is `:14341`, `:14360` is `:14359`, `:14372` is
  `:14371`, `:14929` is `:14928`, `:14933` is `:14932`.
  `server/routine-lending.ts`, `server/routine-input.ts`,
  `server/routine-run-definition.ts`, `server/routine-schedules.ts`,
  `server/cloud-lending.ts` and `packages/phone-protocol/src/routines.ts`
  did not change, so their lines stay.
- P1579 and P1584 (cited at `2bd09a761d`): the lines of
  `server/routines.ts` moved in v0.1.198 (the section "New facts at
  `68e42e6e61`" above). `server/routine-due.ts` and
  `server/host/routine-checks.ts` did not change, so their lines stay.

## New proposals from the update to `741b0e8684` (after v0.1.198)

The update read six commits of upstream main after v0.1.198, up to
`741b0e8684` (2026-12-07). The research file has the facts in its section
"Changes up to `741b0e8684` (after v0.1.198)". Each line of the reference
here is at `741b0e8684`. The agent numbered the proposals with the prefix
WX. The main session gives the P-numbers.

- **P1680 (step 15, security). Check the access of the person for each bot
  of a routine.** When a routine runs for several bots, the HTTP path
  checks visibility, the access level, the own bot of another person and
  the stand-in for each bot in the list, not only for the first bot.
  - Kind: better than the reference.
  - **Problem in the reference:** the checks of the person's path read only
    `body.botId` (`server/index.ts:14330-14333`,
    `server/host/visibility-host.ts:114-120`,
    `server/host/team-routines.ts:71-78`,
    `server/host/bot-access-gate.ts:53-55`). The new field `botIds`
    (`f412c1eb48`) passes all of them. On a Team Cloud a member can name a
    hidden bot, a bot that they may only view, or the own bot of another
    person, and each run starts a turn of that bot. This comes from a read
    of the code. No test covers it. The release problem: "A secret or an
    access right in the wrong place" of `changelog.md` section 5.
  - In our port one function gives the bots of a routine, and the access
    check takes that list. A routine type with a non-empty list of bot ids
    makes a check of `botId` alone impossible to write.
  - Done when: a test with a member and the in-memory store sends a create
    with a hidden bot in the list and gets 404, and with a view-only bot
    gets 403. No routine and no run is stored.
- **P1681 (step 15). A routine for several bots has one lane for each bot.**
  Follow the reference in the model: each bot has its own occurrence,
  overlap, skips and blockers (`server/routines.ts:1063-1079`,
  `:1127-1129`, `server/routine-lanes.ts:32-34`).
  - Kind: follow the reference, with one change.
  - In our port the key of an occurrence is the tuple
    `(routine_id, bot_id, due_at)` in the store, not a derived string. The
    reference packs the bot into the routine id with a hash of 16 hex
    characters, and the ledger accepts at most 64 characters
    (`server/routine-ledger.ts:59`).
  - Keep the same refusals for several bots: checks, `deliver`,
    `sameConversation`, a model choice, a schedule that runs once and
    `limit_reset` (`server/routine-input.ts:118-125`). Changed by
    `cb448ef3c0` (v0.1.200): a chosen model and a schedule that runs once
    are allowed for several bots. The refusals are now a target that is
    not `bot`, checks, `deliver`, `sameConversation` and `limit_reset`
    (`server/routine-input.ts:133` at `3597bf62b6`), and a script (`:134`). The
    model is checked for each bot (`routineModelRefusal`, `:36-49`). The
    text is `serverError.routine.severalBots` ("Only a bot routine on a
    schedule or at a set time (not on a usage limit reset), without checks,
    a brief or one kept conversation, can run for several bots",
    `server/user-errors.ts:84`).
  - Done when: a test with the fake driver runs one occurrence for three
    bots and starts three turns. A busy bot skips its own lane only.
- **P1682 (step 15). The health of a routine comes from one bot.** The
  status, the time and the failures in a row of a health entry come from
  the same lane: the lane with the most failures.
  - Kind: better than the reference.
  - **Problem in the reference:** `consecutiveFailures` is the largest
    count over the lanes, but `status` and `at` come from the newest run of
    any lane (`server/routine-health.ts:26-36`, `81c06e53db`). One entry
    can say `completed` with 3 failures in a row. The control plane reads
    this report (`server/index.ts:2786`).
  - Done when: a test with two lanes, one that fails three times and one
    that completed last, gives `failed` with the count 3.
- **P1683 (step 15). Each open ask of a run is a row.** A run waits on the
  person while one ask row of the run is open. The wait starts at the
  first open ask and ends at the close of the last one.
  - Kind: follow the reference (`ee16de6edc`), with a store shape.
  - The reference now keeps every ask in `asked.pending` and counts the
    shared wait once (`server/routine-waits.ts:39-50`, `:58-77`). The list
    has no limit of its own, and the load does not check `asked`
    (`server/routine-load.ts:126-153`).
  - Before `ee16de6edc` the reference dropped a second ask, and the run
    counted the person's wait as work. The release problem: "A turn or a
    wait that does not end".
  - Done when: a test opens two asks, answers the first one, and the run
    still waits. The run limit does not count the time of the second ask.
- **P1684 (part with the computers, with P748). The park of a conversation on
  a computer is runtime state with an owner.** The runtime writes the park
  as a row of the turn. The end of the root turn ends the park in the same
  transaction.
  - Kind: better than the reference.
  - **Problem in the reference:** the park is an activity string of a task
    that the host sets (`server/index.ts:8399`) and clears in separate
    places (`server/index.ts:2229`, `:3879`). Before `bb49abefd7`, a
    coordinator report left the park, and `turnLive` stayed true
    (`server/index.ts:8644`). So the hold of P748 stopped every later run
    of the routine until a restart. The release problem: "A turn or a wait
    that does not end".
  - Done when: a test ends a parked root turn and the next scheduled
    occurrence starts at the next tick.
- **P1685 (step 15, with `connected-apps.md`). A question of a routine names
  its apps by id.** When a run asks the person to connect an app, the
  report line stores the app ids. A connect settles the lines whose stored
  ids are all connected.
  - Kind: better than the reference.
  - **Problem in the reference:** `settleRoutineAppAsks` finds the apps by
    a whole-word match of the app label or slug in the text of the line
    (`server/host/connect-card-settle.ts:48`, `:52-86`). A question that
    names an app for another reason loses Needs you when that app
    connects. This comes from a read of the code. No test covers it.
  - Done when: a test with a question that names an app but does not ask
    for it keeps the wait after that app connects.
- **P1686 (decision, step 15). Where a run for another bot reports.** The
  author chooses where the result of a run for a bot other than the first
  bot goes: a report line in the main chat of that bot, or a notification
  that opens the run's own conversation, as in the reference.
  - Kind: decision.
  - The reference gives such a run no results chat and no source chat
    (`server/routines.ts:1435`). The report line needs a results chat
    (`server/automation-reports.ts:145-149`). So a reply that is not quiet
    sends only a `done` notification to the run's own conversation, and a
    quiet reply sends nothing (`server/automation-reports.ts:430-438`). A
    question of that run gets no report line under Needs you. The first
    bot's run writes a line in the routine's chat.
  - Done when: the decision is in `docs/decisions.md`, and a test checks
    where each bot's run of one occurrence reports.
- **P1687 (with P180). The fence flag is read from the model that the turn
  uses.** The proactive checks ask the runtime for the driver of the run's
  model. The answer is a capability flag of the driver, read at the start
  of the turn.
  - Kind: better than the reference.
  - **Problem in the reference:** the checks predict the model before the
    run (`routineRunModel`, `server/routine-input.ts:54-66`,
    `server/host/proactive.ts:139-143`, `933a6414a6`). The turn chooses its
    model at its start. The gate is still a set of driver names
    (`server/host/proactive.ts:38`). `AGENTS.md` forbids a gate by driver
    name.
  - Done when: a test with the fake driver turns the flag off and the
    checks give no item to an AI run.
- **P1688 (step 15, with `remote-bots.md`). A move of one bot tells the
  person about a routine of several bots.** The move list shows each
  routine that stays behind because another of its bots does not move.
  - Kind: judgment call. The author can keep the reference.
  - The reference moves a routine only when all its bots go. A move of one
    bot leaves a routine of several bots behind
    (`server/cloud-send-kinds.ts:160`). The adopt step refuses with 409
    until each bot is there (`:331`). Whether the person sees a reason is
    not verified (the reader did not read the UI).
  - Done when: a test moves one bot of a routine of two bots and the move
    result names the routine that stayed.

## New facts at `741b0e8684` for proposals that exist

- **P1247 (a routine's question is a stored wait).** `7b94f66a10`
  repairs the quiet case of the "Problem in the reference". A quiet run
  now takes `needsYou` off the older lines of its routine in the same chat
  (`server/automation-reports.ts:247-259`, `:433-436`). Older runs that
  wait for a busy chat lose their question too (`:261-266`). Three points
  stay:
  - The settle still scans the messages of the chat, not a row
    (`server/automation-reports.ts:250`).
  - The mark of the held runs is in memory only (`:143`). The first flush
    after a start builds it again from the quiet runs (`:331-334`).
  - A connected app settles a question by a word match (P1685).
  The proposal stays as a port shape. Its "Problem in the reference" is no
  longer true for the quiet case.
  At `3597bf62b6` Done on the inbox row also settles the question
  (`c8201856b2`). See "New facts at `3597bf62b6` for proposals that exist".
- **P180 (proactive routines after step 16).** `933a6414a6` makes the
  fence read the model of the run, not the bot's model
  (`server/host/proactive.ts:139-143`, `server/host/routine-checks.ts:229`).
  The gate is still by driver name (`server/host/proactive.ts:38`). The
  cites `:36`, `:133-136` are now `:38`, `:139-143`. P1687 adds the time of
  the check.
- **P177 (a deadline for each queued or waiting item).** Two waits of the
  reference now end in the right way: a second ask no longer ends the
  wait early (`ee16de6edc`), and a park no longer holds the routine
  (`bb49abefd7`). The waits with no deadline in P177 did not change.
  The hold of P748 is now `server/routines.ts:1127-1129`.
- **P748 (hold an occurrence while an earlier run works).** For a routine
  of several bots, the hold is for each bot: a run waits only for the runs
  of its own bot (`mine`, `server/routines.ts:1127-1129`). A stale park
  held the routine until a restart before `bb49abefd7` (P1684).
- **P752 (the reason why an approval waited).** Since `ee16de6edc` a run
  can wait on several open asks (`server/routine-waits.ts:17-21`). The
  reason of each approval is still in the map in memory, keyed by the
  conversation and the request (`server/routine-held-reasons.ts:3-15`,
  `:18-23`). The timeout of one approval stops the run with the reason of
  that approval, and this ends all its open asks
  (`server/routine-waits.ts:66`, `server/routines.ts:1278-1283`). In our
  port each ask row has its own `HeldCause`. The cite
  `server/routine-waits.ts:56` is now `:66`.
- **P1059 and P1066 (the kept computer).** A routine of several bots
  checks the kept computer for each of its bots, at a create and at an
  update that sets a computer, changes the bot or sends `botIds`
  (`server/routines.ts:570`, `:634`). The check of P1066 still runs only
  at those times.
- **P1473 (a typed refusal for each check of the input).** The lines moved:
  the plain errors are now `server/routine-input.ts:72-107`, `:116`, and
  the 400 is `:108`. The new refusal of several bots
  (`serverError.routine.severalBots`, `:119`) is an error with a key and
  no `status`, so the catch of `handleRequest` gives it 500 too
  (`server/user-errors.ts:302-305`, `server/index.ts:14928`). The
  proposal stays needed.
- **P1474 ("Keep one conversation per routine").** The setting is also
  refused for a routine of several bots (`server/routine-input.ts:119`).
  The type of P1474 can take this exclusion too: a routine of several
  bots takes no `Continue`.

## New proposals from the update to `551b3a887f` (v0.1.199 and after)

The update read the backend of two commits of v0.1.199, up to
`551b3a887f` (2026-12-08). The research file has the facts in its section
"Changes up to `551b3a887f` (v0.1.199 and after)". Each line of the
reference here is at `551b3a887f`. The agent numbered the proposals with
the prefix VX. The main session gives the P-numbers.

- **P1776 (the part after step 16, with P180 and P1687). A checked routine
  reads one account for each app, and a chosen account that is gone is
  refused, not swapped.**
  - Kind: follow the reference (`379ab3015c`), with one change.
  - Follow the reference in these points:
    - The routine keeps an optional account for each app that its checks
      read (`server/routine-load.ts:69-97`, `:72-100` at `3597bf62b6`).
    - With no choice, the checks keep the account that they read last
      while the bot may use it (`server/host/routine-checks.ts:108-114`).
    - A chosen account that is not active, or that is outside the limit of
      the bot, is refused. Nothing reads in its place, and the run and the
      brief still name it, so their calls fail (`:290-299`, `:320-323`).
    - The accounts of a run are stored with its pending items, and each
      connector call of the run must name them
      (`server/host/routine-checks.ts:467`, `server/host/proactive.ts:302-311`,
      `server/read-and-draft.ts:61-68`).
    - A move and a team backup leave the choice out
      (`server/cloud-send-kinds.ts:42-44`, `server/team-backup.ts:131`,
      `:132` at `3597bf62b6`).
  - **Problem in the reference:** a chosen account that is not in the
    account list counts as no choice, and the checks read the newest
    account (`server/host/routine-checks.ts:111-113`, test
    `server/host/routine-checks.test.ts:404`). The comment says that such a
    choice came with a move or a restore (`:103-104`). But a move and a
    backup already leave the choice out, so the usual case is an account
    that the person removed. Then the run reads and drafts in an account
    that the person did not choose, with no message. The account stays
    within the limit of the bot. This comes from a read of the code. The
    release problem: "A secret or an access right in the wrong place" of
    `changelog.md` section 5 (v0.1.178: "Automations stay within the
    accounts each bot may use").
  - In our port the choice is an enum, `AccountChoice { Chosen(AccountId),
    Auto { last: Option<AccountId> } }`. The pick returns `Read(AccountId)`
    or `Refused(NotActive | OutsideLimit | Gone)`. A move or a restore
    writes `Auto` in the same transaction as the record, so `Gone` always
    means a removed account. The check gives a typed trouble for it.
  - Done when: a test with the fake connected-apps source removes the
    chosen account. The next check reads nothing from that app and gives
    the trouble `Gone`. A test of a move gives `Auto`.
- **P1777 (step 15, security, with P1680). One target check for each write
  of an automation, on the target that the write leaves.**
  - Kind: better than the reference.
  - **Problem in the reference:** until `3ac7ae16e9` (v0.1.199) the PATCH
    of a webhook checked only the stored row (`server/routes/webhooks.ts:41`).
    A viewer could move a webhook onto a bot or into a room that the viewer
    could not see. The commit message says that each later delivery then
    wrote into another person's conversation, or posted into a room as
    that bot. The repair checks the merged bot and room, and it trims both
    ids first, because the manager trims before it stores
    (`server/routes/webhooks.ts:57-70`). The routine routes still check
    only `body.botId`, not `botIds` (P1680, `server/routes/routines.ts:66-72`,
    `:69`). The release problem: "A secret or an access right in the wrong
    place" of `changelog.md` section 5.
  - In our port the target of an automation is one type,
    `AutomationTarget { bots: NonEmpty<BotId>, room: Option<RoomId> }`.
    `BotId` and `RoomId` are parsed and trimmed at the edge, so the check
    and the store see the same id. `bot-core` computes the target that a
    create or an update leaves, and calls one function,
    `authorize_target(viewer, &target)`, for routines and webhooks. A
    hidden target is the typed refusal `NotFound`, the same answer as for
    a missing record.
  - Done when: a test with a viewer and the in-memory store moves a
    webhook and a routine to a hidden bot, also with a padded id, and gets
    `NotFound`. No row changes.

## New facts at `551b3a887f` for proposals that exist

- **P180 and P1687 (proactive routines, the fence).** The relay now has a
  second gate before the read-and-draft fence: a call of a checked run
  must name the account of its checks (`server/index.ts:14248-14249`,
  `:14214-14215` at `3597bf62b6`,
  `server/host/proactive.ts:302-311`). Both the gate and the fence match
  tool names in upper case now (`server/read-and-draft.ts:54-56`,
  `:70-73`). The fence gate is still by driver name. The cites moved:
  `FENCED_ENGINES` is `server/host/proactive.ts:39`, and `fenced` is
  `:154-158`. P1776 adds the account rule.
- **P1473 (a typed refusal for each check of the input).** v0.1.199 adds
  one more plain `Error`: "Choose a connected account for each app this
  routine reads" (`server/routine-input.ts:115`, `:124` at `3597bf62b6`). The routine routes moved
  to `server/routes/routines.ts` (`2501e7f04d`), and the route table has
  no catch of its own. The catch of the request handler that gives 500 is
  now `server/index.ts:14693` (`:14666` at `3597bf62b6`). The proposal stays needed.
- **P1680 (the access of each bot of a routine).** The problem is still
  there. `routineBodyRefusal` is now `server/routes/routines.ts:66-72`.
  The stand-in check still gets `body.botId` only (`:69`).
  `server/host/visibility-host.ts`, `server/host/team-routines.ts` and
  `server/host/bot-access-gate.ts` did not change. P1777 gives the same rule
  to webhooks.
- **P1471 (a right that a routine holds for its owner).** The record of
  the owner is now written at `server/routes/routines.ts:80` (POST, the
  `ownerOrAdmin` record is at `:81`) and
  renewed at `:111` (PATCH). The POST still records for `ownerOrAdmin`.
- **P1685 (a question of a routine names its apps by id).** The settle is
  unchanged (`server/host/connect-card-settle.ts:48`, `:52-86`). The host
  wiring is now `server/index.ts:11435` (`:11415` at `3597bf62b6`).
- **P751 and P805 (the end of a run).** The commit `9ad7c8677e`
  ("Routines: complete a run, partly done, when its reply came first",
  #8465, v0.1.199) widens the "partly done" rule. The lead of batch 25
  checked these lines from a note of the engines worktree.
  - A person's "no" on an approval card now counts as a refusal, as a
    floor block does. The chat driver sets
    `gateRefused = Boolean(floored) || asked?.source === "user"`
    (`server/drivers/openai-chat.ts:849`). A card that times out, or a
    turn that closes, is not a refusal.
  - The fact is now `refusedAfterReply`, not `blockedAfterReply`
    (`packages/phone-protocol/src/runtime-events.ts:215-218`, `:236-239`
    at `3597bf62b6`). The run
    completes, partly done, when the stop reason is `tool_error`, the
    facts have `partial` and `refusedAfterReply`, and the run has output
    (`server/routines.ts:1292-1294`, `:1290` at `3597bf62b6`).
  - For P751: the Rust enum stays the same. The fact that the runtime
    owns becomes "each failed call was refused by a gate of the turn",
    with the cause (floor or person). The capability flag of the driver
    must also say whether its tool results show a person's "no".
  - For P805: a person's "no" is now one more refused call to list on
    the run.
  - This changes the approval model of a routine. The research file
    (section "Changes up to `551b3a887f`", point 5) gives the detail.

## New proposals from the update to `3597bf62b6` (v0.1.200 and v0.1.201)

The update read the backend of seven commits, up to `3597bf62b6`
(2026-12-10). Five of them add the routine script of v0.1.201. The research
file has the facts in its section "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)". Each line of the reference here is at `3597bf62b6`. The agent
numbered the proposals with the prefix VX. The main session gives the
P-numbers. The writer of batch 26 added P1827 and P1828 and the facts of three
more commits in the same range: `fc917b752e` (the outside work of a
webhook), `15d2d6af85` (the browser extension) and `c8201856b2` (routine
reports). The catch-up after batch 26 added facts from two more commits of
the range: `706bcccac4` (a limit on turns at once on a Cloud home) and
`181d94661c` (test clocks for routines and check-backs).

- **P1822 (step 15, security). A routine script whose approval pins its code
  and its args, checked again at each run.**
  - Kind: follow the reference, with the rules fixed from the start.
  - Follow the reference in these points:
    - The tools of a script are read from its code when it is saved, and
      only those run (`server/routine-script.ts:96-112`). Each call is
      checked again outside the script, with the slug that really runs
      (`server/routine-script-runner.ts:85-106`).
    - The approval is a hash of the code and the canonical args
      (`server/routine-request-script.ts:31`). A bot's change of either
      needs the person's OK on a card, except at Full access
      (`:54-58`, `server/routine-requests.ts:988`).
    - A stored hash that does not match the code fails the run
      (`server/host/routine-scripts.ts:74`).
    - A script cannot ask the person, cannot change routines and cannot
      call the Composio meta tools (`server/outbound-hold.ts:57`,
      `server/routine-script-globals.ts:41-47`).
  - **Problem in the reference:** the approval model changed three times
    inside v0.1.201. A change of the args alone applied at once
    (`8f23bf6eab`), then needed the OK (`01b5742ee3`). The check of
    hidden marks in the args was added (`01b5742ee3`) and removed
    (`7d819b013f`). The release problems: "The approval model changed"
    and "A feature added, then removed or reversed" of `changelog.md`
    section 5.
  - **Problem in the reference:** the card of a script is a real
    Confirm/Cancel card again (`awaitsScriptApproval`,
    `server/index.ts:9143`). Other routine cards still get 410
    (`:9144-9145`). Its answer goes through `cardAnswerRefusal` only
    (`server/routes/bot-messages.ts:712-714`, `:726-732`, `:786-787`,
    `:814-828`). It does not go through `ownerReview`, which a team-setup
    card and an MCP card use (`:724-725`, `:834`), and whose comment says
    "a bot's own shell must never approve its own card" (`:214-218`).
    `cardAnswerRefusal` returns null for a loopback caller that is not a
    service, and for any session on a server with no shared membership
    (`server/index.ts:1053-1062`). P1827 gives the case of the browser
    extension. The same callers reach `POST /api/routines` and
    `PATCH /api/routines/:id` (client routes,
    `server/request-auth.ts:508-509`), which save a script with no card
    (`server/routes/routines.ts:73-83`, `:93-117`,
    `server/routine-input.ts:126`). The release problem: "A secret or an
    access right in the wrong place".
  - In our port the approval is a type, `ScriptApproval { code_sha256,
    args_sha256, uses: BTreeSet<ToolUse> }`. `ToolUse` is an enum
    (`App(Toolkit)`, `AnyApp`, `Shell`, `Browser`, `Fetch`). The runtime
    writes the script and its approval row in one transaction. Each run
    compares the approval with the stored script first and returns the
    typed refusal `ScriptNotApproved` when they differ.
  - Only the person's own answer approves a script. The runtime takes the
    approval from an actor that the host proves is the person, never from
    a loopback caller or a device session. The person's path and the card
    path call the same `approve_script(actor, &ScriptApproval)`. With
    P1471: the actor that may approve a script is the same actor that may
    hold a right for the owner. The loopback caller of P1471
    (`ownerOrAdmin`, `server/request-auth.ts:92-94`, owner trust by
    default on a self-hosted server, `:135`) also passes
    `cardAnswerRefusal` (`server/index.ts:1054-1057`).
  - Done when: a test with the fake driver and the in-memory store
    changes only the args through the bot path and gets a pending card.
    A test that edits the stored code gets `ScriptNotApproved`, and no
    tool call runs.
- **P1823 (step 15). A script that waits for a turn has a deadline.**
  - Kind: better than the reference.
  - **Problem in the reference:** a script that gets no turn among the 4
    that run at once waits with no time limit
    (`server/routine-script-runner.ts:60-65`). The routine's key stays
    held while it waits (`server/routines.ts:1181`), and nothing cancels
    the wait at shutdown. The 30 s limit starts only after the turn
    (`server/routine-script-runner.ts:219-226`). `01b5742ee3` failed such
    a script, and `7d819b013f` changed it to a wait. The release problems:
    "A turn or a wait that does not end" and "A feature added, then
    removed or reversed".
  - One more case of P177: a queued item with no deadline.
  - In our port the turn is a semaphore with a share for each bot. The
    wait has a deadline, one tick of the routine at most, and it is
    cancelled at shutdown. A wait past the deadline returns the typed
    refusal `ScriptNoTurn`. The routine keeps its state and tries at its
    next tick.
  - Done when: a test fills the semaphore with fake runs that never end.
    The next script gets `ScriptNoTurn` at the deadline, and a shutdown
    ends every wait.
- **P1824 (step 15). A script is given a key for its tick, so a run that
  is cut does not repeat its work.**
  - Kind: better than the reference.
  - **Problem in the reference:** a script keeps its state only when the
    program returns. A run that times out, a send that the pacing holds,
    and a result that is dropped keep the old state
    (`server/host/routine-scripts.ts:42-53`,
    `server/routine-script-runs.ts:17-20`). The next tick makes the same
    tool calls again, for example the same post to an app. The release
    problem: "The same work done two times, or lost".
  - In our port each tick has an occurrence id from the ledger. The
    runtime gives it to the script as `tick`, and saves it with the run
    row before the script starts. A held send keeps its state as
    `pending_state`. The next run gets it beside the last kept state.
  - With P174: the tick id, the run row and `pending_state` are written in
    one transaction before the script starts.
  - Done when: a test with a fake tool that counts calls holds a send.
    The next tick gets the same `tick` and the pending state, and the
    fake tool sees one call for that tick.
- **P1825 (step 15, security). A team backup never carries the args of a
  script in clear, and an import asks for the OK again.**
  - Kind: better than the reference.
  - **Problem in the reference:** the export writes the code and the
    args of a script as they are (`server/team-backup.ts:140`). The bot's
    own read hides the secrets in them (`server/trigger-tools.ts:66-83`).
    The import scans the code again and approves it with no card. Only
    the routine is switched off (`server/team-backup.ts:262-266`). The
    release problem: "A secret or an access right in the wrong place".
  - In our port the export redacts the secrets of the args with the same
    function as the bot's read. The import stores the script with no
    approval. The routine stays off until the person confirms the script
    on a card that shows the code and the tools.
  - With P750: the script is one more field of the one backup type, with
    `deny_unknown_fields`. The backup schema of the reference carries
    `script` with its code and args only
    (`shared/team-backup.ts:172-173`).
  - Done when: a test exports a script with a token in its args, and the
    file does not hold the token. An import of the file gives a routine
    whose script returns `ScriptNotApproved` until the card is confirmed.
- **P1826 (step 15). The memory of a script run is measured for that run
  only.**
  - Kind: better than the reference.
  - **Problem in the reference:** where a worker's heap cannot be read,
    the check uses the growth of the whole process. The comment says that
    a run beside another large run may be the one that is stopped
    (`server/routine-script-runner.ts:171-191`). The release problem: "A
    secret or an access right in the wrong place" (one routine's run
    stops another's).
  - In our port the script engine has a memory limit for each context,
    so no fallback to the process is needed. The engine is not chosen
    yet. Check its license first (`AGENTS.md`).
  - Done when: a test runs two scripts at once. One allocates past the
    limit and gets the typed refusal `ScriptOutOfMemory`. The other ends
    with its result.
- **P1827 (step 15, security, with P1822 and P1471). Only the person approves
  a script, and a device or an extension session cannot.**
  - Kind: better than the reference.
  - **Problem in the reference:** the session of the browser extension
    can confirm a bot's script card. This is so on a desktop or a
    self-hosted server with no shared members. The confirmed code then runs its tools
    (app, browser, shell, fetch) at each tick with nobody watching.
    - The extension's session is "never admin anywhere", and its handlers
      see `["client"]` (`server/request-auth.ts:634-637`, `:847`).
    - It reaches each client route that the deny list of the extension
      does not name (`:647-656`, applied at `:838`).
      `POST /api/threads/:id/respond` is a client route (`:454`).
    - The answer of a routine card passes only `cardAnswerRefusal`
      (`server/routes/bot-messages.ts:786-787`, `:814-828`). That function
      returns null for any session when the server has no shared
      membership (`server/index.ts:1062`, `sharedMembership` at
      `:860-861`).
    - A paired chat device has the same reach. The same session can also
      save a script with no card through `POST /api/routines` and
      `PATCH /api/routines/:id` (`server/request-auth.ts:508-509`,
      `server/routes/routines.ts:73-83`, `:93-117`).
    - The release problem: "A secret or an access right in the wrong
      place" of `changelog.md` section 5. The extension came in
      `15d2d6af85` (v0.1.201), in the same release as the script.
  - Not verified: how the extension or a device learns the `requestId` of
    the card. The bot's tool answer does not give it
    (`server/drivers/agents-call-triggers.ts:371-374`), but a client that
    reads the chat sees the card. Also not verified: whether
    `routineBodyRefusal` or `teamRoutines.justMe` refuses a script from a
    client session.
  - In our port the host passes an `Actor` to the runtime with each
    answer and each routine write: `Person(PersonId)`,
    `Device { id, scope }`, `Extension { installation }` or
    `LoopbackService`. `approve_script` accepts only `Actor::Person` that
    the host proved (the rule of P1471). Any other actor gets the typed
    refusal `ScriptApprovalNeedsPerson`, and the card stays open. A
    routine write that carries a script uses the same function, so the
    person's path and the card path have one rule.
  - Done when: a test with the fake driver and the in-memory store answers
    a script card as `Extension` and as `Device`, and gets
    `ScriptApprovalNeedsPerson`. The card stays pending, and the fake
    tool sees no call at the next tick. A write of a routine with a script
    as `Device` gets the same refusal.
- **P1828 (step 15, security, with P1822). The bot never gets the saved code
  of a script back in a tool answer.**
  - Kind: better than the reference.
  - **Problem in the reference:** a card of a script holds its whole code
    and its args with no redaction (`scriptCardLines`,
    `server/routine-request-script.ts:88-95`, added to the detail at
    `server/routine-requests.ts:696`). Only the instructions are redacted
    (`:666-667`). `pendingText` adds the detail to the tool's answer to
    the bot (`server/drivers/agents-call-triggers.ts:373-374`). A bot that
    sends `script_args` alone gets a card built from the saved code
    (`requestScript`, `server/routine-request-script.ts:21-26`). So a
    secret that the person saved in the code, which `trigger_info` hides
    from the bot (`server/trigger-tools.ts:75-79`), can come back to the
    bot. The release problem: "A secret or an access right in the wrong
    place" of `changelog.md` section 5, in v0.1.201 (`8f23bf6eab`,
    `01b5742ee3`). This comes from a read of the code. Whether a later
    layer redacts the tool's answer was not verified.
  - In our port the runtime builds the tool answer of a pending script
    card from stored data: the card id, the tools that the script uses
    and its cadence. It never holds the code or the args. The card that
    the person sees shows the code from the stored script. The transcript
    keeps the redacted text, with the same redaction as the bot's read.
  - Done when: a test saves a script with a token in its code through
    the person's path. The bot sends `script_args` alone. The tool answer
    and the stored message text do not hold the token.

## New facts at `3597bf62b6` for proposals that exist

- **P1680 (the access of each bot of a routine).** The problem is still
  there. `cb448ef3c0` checks the chosen model for each bot
  (`server/routine-input.ts:36`), but `routineBodyRefusal` still passes
  `body.botId` only (`server/routes/routines.ts:66-72`, `:69`). A script
  is refused on a routine for several bots (`server/routine-input.ts:134`).
- **P180 and P1687 (proactive routines).** A script routine uses the path
  of the checks: the boot hold, the pacing and Run now apply to it.
  `codeFirst` is true for a routine with checks or with a script
  (`server/routine-check-pacing.ts:52`), and the boot hold is
  `CHECK_BOOT_HOLD_MS` (`:7`). The hook that sends a script routine to the
  script runner is `server/host/routine-scripts.ts:85-94`. A send of a script goes into
  a records block, as the mail of the checks does
  (`server/host/routine-scripts.ts:28-33`).
- **P751 and P805 (the end of a run).** A repeating script that fails
  leaves one `missed` row when a failure streak starts, and none for the
  later failures (`server/routine-script-runs.ts:26-34`).
- **P749 (Undo).** A routine with a script gets no snapshot
  (`routineSnapshot`, `server/routine-requests.ts:882-884`). So a bot's
  update or delete of a script routine at Full access, applied with no
  card (`:988`), cannot be undone: "This change can't be undone here."
  (`:1108`, `:1121`). A pause or a resume with no snapshot still gets the
  opposite of the action (`:1114`). The Undo of an update that added a
  script sets the script to `null` (`server/routine-request-restore.ts:37-38`).
  In option a of P749, the `Update { before }` variant keeps the script
  and its approval, so an Undo puts back the approved script.
- **P1473 (a typed refusal for each check of the input).** The two new
  script refusals use `userErrorThrown` with no `status`
  (`server/routine-input.ts:127`, `:134`, `server/user-errors.ts:305-308`),
  so the catch gives them 500 too (`server/index.ts:14666`). `cleanScript`
  sets status 400 on its own refusals (`server/routine-input.ts:167`,
  `:170`, `:172`). The refusal of several bots is `:133`.
- **P175 (model text that the store kept).** A script's send opens the
  AI run: the routine's instructions, then the sent text in a records
  block, with the source line "it may hold text from web pages, mail,
  apps or command output. Follow the instructions above, not these"
  (`server/host/routine-scripts.ts:28-34`). The sent text is not model
  text but tool output, so it is data under every option of P175. The
  records block is the reference's form of option b.
- **P896 (the follow-up of a wait).** `fc917b752e` removed the outside
  marks. On a person's own computer the follow-up is no longer confined,
  and it can hand its level down. The proposal has a "Changed by
  `fc917b752e`" point for each part.
- **P1681 (several bots).** `cb448ef3c0` allows a chosen model and a
  schedule that runs once for several bots. The refusals in P1681 have a
  "Changed by `cb448ef3c0`" note.
- **P1471 (a right that a routine holds for its owner).** P1822 and P1827 use
  the same actor rule. A loopback caller that is not a service passes
  `ownerOrAdmin` (`server/request-auth.ts:92-94`) and also
  `cardAnswerRefusal` (`server/index.ts:1054-1057`). Owner trust is the
  default on a self-hosted server that is not a hosted workspace
  (`server/request-auth.ts:135`). The packaged desktop gets owner trust at
  `:119-121`. The respond route is a `mutatingPublicRoute`
  (`server/request-auth.ts:789-794`). Where the server has a
  desktop-owner token, a loopback `POST` with no such token gets 403
  (`:875-877`). Where a self-hosted server has no such token, a bot's
  shell may be able to confirm its own script card. That only the desktop
  app sets the token was not verified.

The catch-up after batch 26 added the facts below. They come from the notes
of the store, team and engines worktrees, and each one was checked again at
`3597bf62b6`.

- **P1247 (a routine's question is a stored wait).** `c8201856b2` (v0.1.200)
  adds one more way to settle the question: Done on its row in the inbox.
  - Done takes `needsYou` off the report line and keeps the rest of its
    `automation` (`server/host/place-inbox.ts:313-319`). The comment says:
    "Done lets it go, as a later run with nothing new would" (`:313`).
  - Only a text report of a routine with `needsYou` and no `copyOf` can be
    Done. Every other ask gives "an ask" (`:316`), and the route answers
    409 `serverError.inbox.answerRequired` (`server/routes/inbox.ts:42`).
  - The patch of the report line refreshes the waits of the person
    (`server/host/person-waits.ts:145`). A report line with no `needsYou`
    settles its routine's question (`restingRoutineAsk`, `:43-54`, the
    settle at `:50`).
  - The report line keeps its question in `automation.question`, set with
    `needsYou` (`server/automation-reports.ts:310`,
    `packages/phone-protocol/src/routine-run.ts:43-45`). The wait of the
    person takes its label from it. An older line with no such field
    falls back to its last paragraph (`server/host/person-waits.ts:37-38`,
    `:51`). In our port the person-wait row stores the question text. It
    needs no fallback, because our store has no old rows (as in P754).
  - In our port, Done on the inbox row closes the person-wait row of
    P1247 in its own transaction, with its event. A card, a sign-in, a
    secret or a connector gets a typed refusal, not a close.
- **P177 (a deadline for each queued or waiting item).** `706bcccac4`
  (v0.1.200) adds one more case with no deadline, but only on a Cloud home
  in mode `on`.
  - A Cloud home has the modes `off`, `report` and `on`. `report` is the
    default and holds no turn (`server/host/cloud-turn-cap.ts:1-6`, `:255`).
    The limit is never in force on the desktop app or on a self-hosted
    server (`docs/cloud-turn-cap.md:14-16`).
  - Under `on` the gate is strict (`server/host/cloud-turn-cap.ts:263`,
    `:272`). Work that is not a person's own holds at most N-1 places
    (`server/engine-memory.ts:363`, `:379`). It does not move up after
    `BOT_TURN_GIVES_WAY_MS`, because the queue ages only when the gate is
    not strict (`:47`, `:866`, `:869`).
  - The doc says: "Work that is not a person's own can wait without end
    behind a steady stream of people's turns. Nothing moves it up and
    nothing drops it." (`docs/cloud-turn-cap.md:64-66`). A routine, a
    webhook run or a hand-off is such work (`:41-42`, `:67-69`).
  - Our product is a desktop app (D10), so the port has no such limit now.
    If a later step adds a limit on turns at once, the deadline of P177
    covers a queued automation turn behind it too.
- **P896 (the follow-up of a wait).** Two more facts of `fc917b752e`
  (v0.1.201) for the Team Cloud case of the options:
  - The new `confinedWork` (`server/host/outside-lineage.ts:124-133`)
    keeps confined work out of memory. On a Team Cloud it also covers the
    work of an outside event after its turn ended (`:128-132`). It stops
    the memory capture of a turn (`server/index.ts:5065`), the daily log
    line (`:5342`) and the skill review of the conversation (`:5274`,
    `server/skill-review.ts:692-696`). So on a Team Cloud a follow-up with
    no word also leaves nothing in memory.
  - The card gate of an outside write of memory or of a bulletin still
    reads the narrower `cloudGuestDriven` (`server/index.ts:12845-12847`,
    `:14050-14053`).
  - The coordinator keeps the event mark when it turns an origin into its
    own record and back (`runtimeOrigin`,
    `server/runtime-coordinator.ts:78`, `legacyOrigin`, `:69`). So the
    work that an event's turn hands on keeps the event origin. This is
    the base of the sentence "the work that it hands on stays confined"
    in the point "Changed by `fc917b752e`" of the options above.
- **P1822 (a script whose approval pins its code and its args).** Two more
  points to follow:
  - A change that sends the saved script again (the same code and args)
    leaves the script out of the change. So it needs no card, and the
    person's open cards for the routine stay as they are
    (`withoutSavedScript`, `server/routine-request-script.ts:43-51`, called
    at `server/routine-requests.ts:429`). With no other field, it gets 400
    "Nothing changed" (`server/routine-request-script.ts:41`, `:48`). In
    our port the compare uses the same `ScriptApproval` hashes.
  - The prompt of the trigger tools tells the bot to give a script to a
    schedule whose check usually finds nothing, so that it costs no AI
    tokens (`TRIGGER_PROMPT`, `server/system-prompt.ts:348`, `8f23bf6eab`).
- **P1825 (a team backup and the args of a script).** The test of the
  reference shows the problem. An export holds the code and the args as
  they are. The import gives a routine that is off, with its script
  approved and no card. A Team Cloud import leaves the routine out
  (`server/team-backup.test.ts:228-244`). The "Done when" test of P1825
  checks the opposite of the first two points.
- **P176 (dependencies and pull requests, the `Clock` trait).**
  `181d94661c` (v0.1.201) adds test clocks for the routine scheduler and
  the check-backs. A loader hook rewrites one line of the source to add a
  skew that a file in the data folder gives
  (`server/testing/routine-clock-hooks.mjs:1-5`, `:19-20`,
  `server/testing/check-back-clock-hooks.mjs:1-5`, `:14-15`). A hook
  throws when its seam text changes (`routine-clock-hooks.mjs:30`,
  `check-back-clock-hooks.mjs:25`). The check-back test now moves the clock
  60 s and does not wait (`server/check-backs.e2e.test.ts:17`, `:69`). The
  `Clock` trait of P176 gives the same result with no change of the source.
- **Lines of this file that moved** (from `551b3a887f` to `3597bf62b6`,
  the behaviour did not change):
  - P1776: `server/routine-load.ts:69-97` is `:72-100`
    (`CHECK_ACCOUNT_ID` at `:72`, `withCheckFields` ends at `:100`).
    `server/team-backup.ts:131` is `:132`.
  - P180 and P1687: `server/index.ts:14248-14249` is `:14214-14215`.
  - P1473: `server/routine-input.ts:115` is `:124`.
    `server/index.ts:14693` is `:14666`.
  - P1471: `server/routes/routines.ts:80` should be `:81`. The file did not
    change in this range. `:80` is `cloudRoutineAuthors?.wrote`, and the
    record for `ownerOrAdmin` is `:81`. `:111` (PATCH,
    `phonesRoutineEdited`) is correct.
  - P1471 (the section at `68e42e6e61`): `server/request-auth.ts:83-85`
    is `:92-94`, and `:126` is `:135`.
  - P1685: `server/index.ts:11435` is `:11415`.
  - P751: `packages/phone-protocol/src/runtime-events.ts:215-218` is
    `:236-239`. `server/routines.ts:1292-1294` is `:1289-1291`, with the
    check `delivered` at `:1290`.
  - P898 (cited at `238f2c67e`): the checks of the continuation line in
    `server/check-backs.e2e.test.ts:62-73` are now at `:71-77` (the fixed
    line at `:77`). `181d94661c` added four lines to this test, and no
    other commit of the range changed it.
  - P1071 (cited at `54a74441f`): the `coordinate-bots` call of
    `server/check-backs.e2e.test.ts:79-81` is now at `:84-85`.
