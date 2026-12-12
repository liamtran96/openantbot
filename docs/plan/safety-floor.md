# Plan: Safety floor

The proposals from the research file
[`../research/features/safety-floor.md`](../research/features/safety-floor.md)
(batch 7, reference commit `96ff84455`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project, under `server/` unless a path starts with another
folder.

- **Steps:** 8, 9 and 10, a note under D10, and later (P392).
- **State:** all open.
- **Updated on 2026-11-28 to reference commit `e1cc6a290`** (after v0.1.186,
  tag commit `70eb44c1a`). The reference repaired two holes in its reader of
  a shell line (P765). It repaired no "Problem in the reference" of this file.
  A line number at `e1cc6a290` says so. The other line numbers are at
  `96ff84455`.
- **Updated on 2026-11-30 to reference commit `fa1a92378`** (after v0.1.187,
  tag commit `238f2c67e`). The reference reads three more forms of a
  prefix or a wrapper (P970, P971). It repaired no "Problem in the reference"
  of this file. A line number at `fa1a92378` says so. The commits from
  `e1cc6a290` to `238f2c67e` are not read yet.
- **Updated on 2026-12-07 to reference commit `68e42e6e61`** (the tag
  v0.1.198, batch 23). The floor files have no change, and no proposal
  changes. The part "Update to `68e42e6e61` (v0.1.198), batch 23" at the end
  says why.
- **Updated on 2026-12-07 to reference commit `741b0e8684`** (the upstream
  main after v0.1.198, batch 24). The ten files of the floor, the decision
  log and the digest have no change, and none from `e1cc6a290` to
  `238f2c67e`. No proposal changes. The part "Update to `741b0e8684` (after
  v0.1.198)" at the end says why.
- **Updated on 2026-12-09 to reference commit `551b3a887f`** (the upstream
  main after the tag v0.1.199, batch 25). The floor files have no change
  again. A chat turn now counts a person's "no" on a card like a floor
  block. The cited lines of `index.ts` and four other files are mapped
  from `96ff84455`. No new proposal. The part "Update to `551b3a887f`
  (v0.1.199 and after)" at the end has the facts.
- **Updated on 2026-12-11 to reference commit `3597bf62b6`** (the tag
  v0.1.201, batch 26). The floor code has no change. A new test runs each
  rule class through the three gate functions. New proposals P1843 and P1844
  are in the part "Update to `3597bf62b6` (v0.1.200 and v0.1.201)" at the
  end.
- **The main finding:** the safety floor is a fixed list of shell commands
  that the server never allows by itself. It changes only an automatic
  allow, it is off by default, and it does nothing on a Windows server. The
  decision log is an append-only record of approval decisions. A row does
  not always say what happened: one writer records the click, another the
  result, and one writes `user-approved` after the person pressed Deny
  (`safety-floor-gate.ts:36-39`; `host/mcp-requests.ts:112-113`;
  `index.ts:11195-11208`).

## Proposals

- **P386 (decision, before steps 8 and 10). The log row: in the
  transaction, or best effort.** Option a: the row goes in the same
  transaction as the state change, as the rule of `AGENTS.md` says. A failed
  log write then stops the change. Option b: best effort, as the reference
  does. This breaks the `AGENTS.md` rule for this one table.
  - Why: the reference ignores a write error, so a full disk does not deny a
    tool. Plan table row: "A file written over after a failed read".
  - Source: `decision-log.ts:124-141`;
    `docs/superpowers/plans/2026-08-31-00-control-plane-roadmap.md:54-56`;
    `approval-levels.md` 3.13 item 5.
- **P387 (plan, step 10, `bot-protocol`). The row stores the answer and the
  result in two fields.** The person's answer (allow, deny) and the result
  (applied, failed) are two separate enums. Then the code cannot write a
  wrong row.
  - **Problem in the reference:** One field holds the click or the result,
    and each writer picks one. One writer records `user-approved` after the
    person pressed Deny, so the log says that the person allowed a change
    that they refused (`host/mcp-requests.ts:112-113`;
    `host/outside-writes.ts:81`; `index.ts:9125-9126`, `:11180-11198`). The
    release problem: none; this is a judgment call.
  - Why: better than the reference. One writer there records the click,
    two record the result, and one writes `user-approved` after the person
    pressed Deny. Plan table row: "The approval model changed".
  - Source: `host/mcp-requests.ts:112-113`; `host/outside-writes.ts:81`;
    `index.ts:9132-9133`, `:11195-11208`.
  - New at `e1cc6a290`: not repaired. The new connector gate (`3529752e9`,
    in v0.1.186) is one more writer where the value means the result for
    some calls and the permission for others. A call that went out and then
    failed is written as `auto-approved`, with the summary
    `ran, <reason>` (`connector-gate.ts:178-192` at `e1cc6a290`).
- **P388 (plan, step 9, `bot-engine`, `acp` module). The ACP floor reads
  each spelling alone.** The floor reads each spelling of a command as its
  own line.
  - Why: the reference joins two spellings of a command with a newline. A
    first spelling that ends with a backslash hides the second one:
    `{command: "ls \\", CommandLine: "rm -rf ~"}` reads as clear. Plan table
    row: "The approval model changed".
  - Source: `drivers/permission-command.ts:70-73`, `:79-80`;
    `safety-floor.ts:238-241` (`:254-257` at `e1cc6a290`).
  - At `e1cc6a290`: not repaired. `drivers/permission-command.ts` did not
    change, and it still joins the spellings with a newline (`:78-81`). The
    line `ls \`, a newline and `rm -rf ~` still reads as clear.
- **P389 (plan, step 10). A list of tools writes no row.** Only a call
  writes a decision row.
  - Why: in the reference a phone `tools/list` calls `authorize` for each
    tool, and each call writes a row. An email `tools/list` writes none. Plan
    table row: "The approval model changed".
  - Source: `phones/rpc.ts:37`; `phones/host.ts:110-112`;
    `phones/rpc.test.ts:114-116`; `email/host.ts:151-154`.
- **P390 (plan, step 10). A test checks that a key never reaches the log.**
  The test gives a fake key to the driver and then reads the rows.
  - Why: the reference test gives a fake key to the driver but does not
    check the rows. Plan table row: "A secret or an access right in the
    wrong place".
  - Source: `drivers/openai-chat-safety-floor.test.ts:98-99`, `:175-177`.
- **P391 (choice, step 10, `bot-desktop`). A view of the decision log on
  the desktop.** The author decides whether the desktop shows the log.
  - Why: the reference shows the log page only in a browser, never in the
    desktop application. The desktop person sees only the Activity panel of
    each bot. Plan table row: none.
  - Source: `src/components/settings/pages/DataPages.tsx:49`;
    `src/components/ActivitySection.tsx:64-82`;
    `src/components/ActivityPanel.tsx:21`, `:42`.
- **P392 (later, under D10). One read function with a viewer.** Each read
  of the log goes through one store query that takes the viewer.
  - **Problem in the reference:** The activity route of a bot reads its
    decision rows by bot only, and it does not use the privacy filter. On a
    team Cloud an admin can read the summary and the thread id of a decision
    in the private chat of another person (`activity.ts:334`;
    `routes/status.ts:246-248`). The release problem: "A secret or an access
    right in the wrong place" (v0.1.125).
  - Why: better than the reference. There one of four routes skips the
    privacy filter: the activity receipt of a bot reads the rows of all its
    threads, also the private ones. Plan table row: "A secret or an access
    right in the wrong place".
  - Source: `activity.ts:333`; `routes/status.ts:246-248`, against
    `routes/status.ts:189`, `:198`, `:233` and
    `host/private-records.ts:47-56`.
- **P393 (decision, a note under D10). No admin activity log while the
  product is desktop only.**
  - Why: follows the reference. Its desktop also records nothing in that
    log. Plan table row: none.
  - Source: `index.ts:746`, `:1214-1216`;
    `docs/verification/shared-workspace-governance.md:40`.

## New facts for proposals that exist

- **P46 (step 10):** an "allowed" row must come after the last check. Three
  writers log `auto-approved` before later refusals or failures
  (`phones/host.ts:110-112`, with the test `phones/rpc.test.ts:176-180`;
  `email/host.ts:164`, later failures at `:166-186`;
  `index.ts:14207-14216`, six checks after the row at `:14236-14260`). Plan
  table row: "The approval model changed".
  - New at `e1cc6a290`: the new connector gate (`3529752e9`, in v0.1.186)
    writes its row after all checks, as P46 asks. But it writes
    `auto-approved` for a call that went out and then failed
    (`connector-gate.ts:178-192` at `e1cc6a290`). So P46 alone is not
    enough: P387 is also necessary to keep the permission and the result
    apart.
- **P49 and P97 (steps 10 and 12):** the full Windows reader exists and is
  tested. Only the gate turns it off. The test file says "THE WINDOWS ROWS
  ARE NOT USED BY THE GATE YET". These commands read as clear:
  `rm -rf /{etc,usr}`, `rm -rf /e*`, `rm -rf $'/'`, `pwsh -EncodedCommand`,
  `pwsh –Command` (en dash), `Remove-Item -Recurse:$true /`,
  `Remove-Item -Recurse C:\Windows\System32`, `su -c`, `echo ... | sh`,
  `tee /dev/sda`, `diskutil secureErase`,
  `Get-ChildItem C:\ | Remove-Item -Recurse -Force`. Our floor treats a
  brace, a glob at the root, `$'...'` and `-EncodedCommand` as unreadable,
  so they get a card. This extends the rule of the reference ("a line not
  read to its end is never clear"). P49 goes up in priority, because the
  work computer of the author runs Windows (`MEMORY.md`)
  (`safety-floor-gate.ts:36-39`; `safety-floor.test.ts:19-23`, `:572`,
  `:577`; `safety-floor.ts:1-3`, `:133-139`, `:342-355`, `:518-520`, `:552`,
  `:574`, `:596`, `:613`, `:630-637`). Plan table rows: "Process control on
  Windows", "The approval model changed".
  - At `e1cc6a290`: not repaired. Each example above still reads as clear.
    The gate is still off on Windows (`safety-floor-gate.ts:36-39`, no
    change). The cited lines of `safety-floor.ts` moved: `:133-139` is now
    `:156-162`, `:342-355` is `:358-371`, `:518-520` is `:534-536`, `:552`
    is `:568`, `:574` is `:590`, `:596` is `:612`, `:613` is `:629`, and
    `:630-637` is `:646-653`. In `safety-floor.test.ts`, `:572` is now
    `:582` and `:577` is `:587`. `safety-floor.ts:1-3` and
    `safety-floor.test.ts:19-23` did not move. The reader of the reference
    now also reads substitutions that it skipped before (P765).
- **P117 (step 10):** a change of the level of a thread writes no admin row
  and no decision row. On a self-hosted shared server, a member can raise a
  thread to Full with no record. This comes from reading the guards; no test
  covers it. Ours: each level change writes a row with the old level and the
  new level, in the same transaction (`request-auth.ts:380`;
  `admin-audit-plan.ts:29-30`; `routes/tasks.ts:272-277`, `:380-386`, with
  no `appendDecision` in the file). Plan table row: "A secret or an access
  right in the wrong place".

## New proposals from the update to `e1cc6a290` (v0.1.186)

The main session gives these proposals their P-numbers. Line numbers are at
`e1cc6a290`.

- **P765 (plan, step 10, `bot-core`, `approval/floor.rs`; with P49 and P97).
  Our floor reads a substitution inside `${…}` and inside a word-paren, and
  each substitution has its own heredoc list.** Follow the reference of
  v0.1.186:
  1. Read a `$(…)` or a back quote inside `${…}` as commands. In a
     double-quoted part of `${…}`, a single quote is literal, so the
     substitution after it is read too (`safety-floor.ts:118-144`,
     `:150-155`).
  2. Read a substitution inside a `(` in a word, such as `name=( … )`, as
     commands. A literal array with no substitution stays data
     (`safety-floor.ts:295-301`).
  3. Give each nesting level of the reader its own list of pending heredocs.
     A heredoc opened in a substitution and not closed there makes the line
     unreadable (`safety-floor.ts:107-117`). The reference keeps one shared
     list, sets it aside and puts it back around each substitution
     (`:109`, `:116`). In Rust, the list is a field of the reader of one
     level, so two levels cannot share it by mistake.
  4. The PowerShell and cmd readings do not do this (`safety-floor.ts:121`).
  - Why: the release note of v0.1.186 says: "shell commands are read more
    strictly" (`announcements/releases.json:90`). Up to v0.1.184,
    `echo ${X:-$(rm -rf /)}`, `files=( $(mkfs.ext4 /dev/sda1) )` and
    `: <<EOF $(printf ok\n); ( rm -rf ~\nEOF\n)` read as clear, so an
    automatic allow could run them (`dfe3b0fee`, `c3967e541`, both in the
    tag). Plan table row: "The approval model changed".
  - Source: `safety-floor.ts:107-144`, `:150-155`, `:295-301`; tests
    `safety-floor.test.ts:151-158`, `:463-464`, `:634-635`.
- **P766 (plan, step 10, the tests of `approval/floor.rs`). Port the new
  rows of the reference, and add the rows that it does not pin.** Port the
  six blocked rows (`safety-floor.test.ts:151-158`), the two allowed rows
  (`:463-464`) and the changed row `echo $((1 << 2))\nrm -rf /` →
  `delete-root` (`:635`). Add three rows: `ls logs/($(rm -rf /))` blocks,
  `echo "${X:-'$(rm -rf /)'}"` blocks, and `echo ${X:-'$(rm -rf /)'}` stays
  clear.
  - **Problem in the reference:** the code reads a substitution in a
    word-paren and after a literal `'` inside `"${…}"`
    (`safety-floor.ts:135`, `:137`, `:295-301`), but no test pins these
    two cases. A later change can open the hole of v0.1.184 again with no
    red test. A reader of this update ran the three rows on a copy of the
    file. The release problem: the floor holes that v0.1.186 repaired
    ("The approval model changed"). Also, `dfe3b0fee` itself opened a new
    hole for `${…}` beside an outer heredoc, which `c3967e541` closed the
    same day. A test row would show such a hole at once.
  - Source: `safety-floor.ts:128-144`, `:295-301`;
    `safety-floor.test.ts:151-158`, `:624-635`.

## Update to `fa1a92378` (after v0.1.187)

The research file has the facts in its section "Changes up to `fa1a92378`
(after v0.1.187)". Each line of the reference here is at `fa1a92378`. The
main session gives the P-numbers.

- **P970 (plan, step 10, `bot-core`, `approval/floor.rs`; with P765). Our
  floor reads past a lone `-` and each `=` operand of `env`, and past a
  leading `--` of `eval`.** Follow the reference:
  1. After the options of `env`, skip one lone `-`. GNU env reads it as
     `-i` (`safety-floor.ts:363`, `:463`).
  2. Then skip each word that holds `=`, whatever its name. GNU env sets
     each such operand. A shell-style assignment before the command keeps
     its own, narrower rule (`safety-floor.ts:363`, `:371`, `:412`, `:464`).
  3. Before `eval` joins its words into a new line, drop one leading `--`
     (`safety-floor.ts:640`).
  4. In Rust, `loneDash` and `assigns` are fields of the prefix table, as
     in the reference (`safety-floor.ts:359`). Only `env` sets them.
  - Why: up to v0.1.187, `env - rm -rf /`, `env 'X-Y=1' rm -rf /etc` and
    `eval -- 'rm -rf /'` read as clear, so an automatic allow could run
    them (`9729f2734`, `4d501e86e`, `ae78c3d7f`, after the tag). This
    follows the reference. Plan table row: "The approval model changed".
  - Open question for the author: `sudo` has no `assigns`
    (`safety-floor.ts:361`), so `sudo 'X-Y=1' rm -rf /etc` reads as clear.
    A run of the floor shows this. Whether `sudo` sets such a word and
    runs the command after it is not verified. Check `sudo` before step 10,
    and add it to P970 only if it does.
  - Source: `safety-floor.ts:356-364`, `:463-464`, `:640`.
- **P971 (plan, step 10, the tests of `approval/floor.rs`; with P766). Port
  the new rows of the reference, and add three rows that it does not
  pin.** Port the seven blocked rows (`safety-floor.test.ts:112-116`,
  `:144-145`) and the three allowed rows (`:393-394`, `:398`). Add
  `env -u FOO - rm -rf /` (blocks), `command eval -- 'rm -rf /'` (blocks)
  and `env -i -- X-Y=1 rm -rf /etc` (blocks).
  - Why: the ported rows follow the reference. The three added rows are a
    judgment call. The code of the reference blocks each of them (a run of
    `floorReading` at `fa1a92378`). But no test pins these three forms: a
    lone `-` after an option that takes a value, `eval --` after a prefix,
    and an `=` operand after `--`. Plan table row: "The approval model changed".
  - Source: `safety-floor.ts:463-464`, `:640`; `safety-floor.test.ts:112-116`,
    `:144-145`, `:393-394`, `:398`.

**New facts for proposals that exist:**

- **P49 and P97:** not repaired at `fa1a92378`. Each example of P49 still
  reads as clear, and the gate is still off on Windows
  (`safety-floor-gate.ts:36-39`, no diff from `238f2c67e`). The cited lines
  of `safety-floor.ts` moved again. At `fa1a92378`, `:358-371` is
  `:359-372`, `:534-536` is `:537-539`, `:568` is `:571`, `:590` is `:593`,
  `:612` is `:615`, `:629` is `:632`, and `:646-653` is `:649-656`. `:1-3`
  and `:156-162` did not move. In `safety-floor.test.ts`, `:582` is now
  `:592` and `:587` is `:597`. `:19-23` did not move.
- **P388:** not repaired. `drivers/permission-command.ts` has no diff from
  `238f2c67e` to `fa1a92378`.

## Update to `68e42e6e61` (v0.1.198), batch 23

The research file has the section "Changes up to `68e42e6e61` (v0.1.198),
batch 23". Each line of the reference here is at `68e42e6e61`.

- The floor, the decision log, the automatic allow and the admin activity
  log have no diff from `fa1a92378` to `68e42e6e61`
  (`safety-floor.ts`, `safety-floor-gate.ts`, `decision-log.ts`,
  `drivers/permission-command.ts`, `auto-approve.ts`, `admin-activity.ts`,
  `admin-audit-plan.ts`, `routes/status.ts`). Each proposal stays open as it
  is, and the line numbers in these files stay true. The cites of
  `index.ts` and of other files were not mapped.
- The bot safety digest is faster (`bot-safety-digest.ts:17-66`,
  `947bc286c6`), and `bots-text.ts` is now the class `RegistryText`
  (`37ad3184ba`). Both now have tests. This file has no proposal on the
  digest, because our store writes each bot row in a transaction. No new
  proposal.

## Update to `741b0e8684` (after v0.1.198)

The research file has the section "Changes up to `741b0e8684` (after
v0.1.198)". Each line of the reference here is at `741b0e8684`.

- `git diff` is empty from `68e42e6e61` to `741b0e8684`, and from
  `e1cc6a290` to `238f2c67e`, for `safety-floor.ts`,
  `safety-floor-gate.ts`, `decision-log.ts`,
  `drivers/permission-command.ts`, `auto-approve.ts`, `admin-activity.ts`,
  `admin-audit-plan.ts`, `routes/status.ts`, `bot-safety-digest.ts` and
  `bots-text.ts`. So the open item "the commits from `e1cc6a290` to
  `238f2c67e` are not read yet" is closed for these ten files. Each
  proposal stays open as it is, and the line numbers in these files stay
  true.
- The cases of `bot-safety-digest.test.ts` and `bots-text.test.ts` are now
  in the research file. `bots-text.test.ts:98` tests that a moved safety
  field writes the whole bot. Our store writes each bot row in a
  transaction, so we need no digest (research section 7). No new
  proposal.
- `index.ts`: each line from 453 to 8077 moves by -1. The cites of other
  files were not mapped.

## Update to `551b3a887f` (v0.1.199 and after)

The research file has the section "Changes up to `551b3a887f` (v0.1.199
and after)". Each line of the reference here is at `551b3a887f` (the
upstream main after the tag v0.1.199 = `e096d48b4c`).

- `git diff` is empty from `741b0e8684` to `551b3a887f` for the ten files
  of the floor, for `activity.ts` and for `connector-gate.ts`. Each
  proposal stays open as it is.
- **P117** (a change of the level of a thread writes a row): still true.
  `routes/tasks.ts` has no call of `appendDecision`. The cites move:
  `request-auth.ts:380` is `:428`, `routes/tasks.ts:272-277` is
  `:324-329`, and `:380-386` is `:433-439`. `admin-audit-plan.ts:29-30`
  holds.
- **P390** (a test checks that a key never reaches the log): still open.
  The test lines `:98-99` and `:175-177` hold. The test of the "no" on a
  card (below) also does not read the rows for the key.
- **A note for the step of routines, not a proposal.** Since `9ad7c8677e`
  (v0.1.199) the chat gate counts a person's "no" on a card like a floor
  block. A routine run whose reply came beside the refused step then
  completes, partly done, and does not fail (`drivers/openai-chat.ts:849`,
  `routines.ts:1293`, now `:1290`: see the part "Update to `3597bf62b6`").
  A timeout of the card or a closed turn still fails
  the run (`drivers/chat-tool-approval.ts:40-67`). The reference stores
  this as one flag, `refusedAfterReply`. When our routines come, the
  record of a refused step names who refused it (the floor, a person, a
  timeout) as an enum, so a later rule can tell them apart. This adds a
  fact to P387 (the answer and the result are two enums): the runtime
  event and the facts of a routine run carry one flag,
  `refusedAfterReply`, for a floor block and for a person's "no" alike
  (`packages/phone-protocol/src/runtime-events.ts:215-218`, now `:236-239`,
  `routine-recovery.ts:41-44`).
- The cited lines of `index.ts` (batch 24 note ON7), `request-auth.ts`,
  `routes/tasks.ts`, `read-and-draft.ts`, `host/proactive.ts` and the chat
  gate test are mapped from `96ff84455` in the research file, part "Lines
  that moved". For the cites of this file: `index.ts:746` is `:751`,
  `:1214-1216` is `:1216-1218`, `:9125-9126` is `:9091-9092`,
  `:9132-9133` is `:9098-9099`, `:11195-11208` is `:11155-11168`,
  `:14207-14216` is `:14221-14230`, and `:14236-14260` is
  `:14249-14273`. `:11180-11198` (P387) was not mapped.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the section "Changes up to `3597bf62b6` (v0.1.200
and v0.1.201)". Each line of the reference here is at `3597bf62b6` (the
tag v0.1.201). The tag v0.1.200 = `a475ee0999` is in the range. The new
proposals are P1843 and P1844.

- `git diff` is empty from `551b3a887f` to `3597bf62b6` for the floor,
  the gate, the decision log, `drivers/permission-command.ts`,
  `auto-approve.ts` and the chat gate. Each proposal stays open as it is.
- `b96a9964bf` (v0.1.200) adds the test "every never-list class on every
  automatic path" (`safety-floor-gate.test.ts:464-512`). It calls the
  three gate functions (`denyAtSafetyFloor`, `floorBlockForToolCall`,
  `safetyFloorClears`) with one command for each of the six classes. It
  does not run a caller: the fold in `index.ts:6430`, `:6468`, the chat
  gate (`drivers/chat-tool-approval.ts:72-75`) or the drivers that answer
  by themselves (`drivers/codex.ts:797`, `drivers/muse-code.ts:468`,
  `drivers/acp/core.ts:581`, `:588`).

### New proposals

- **P1843 (plan, step 10, `bot-core`, `approval/`). Each automatic allow
  goes through one function that takes the path as an enum.**
  - Kind: better than the reference. The theme is "The approval model
    changed": each new path that allows by itself must not forget the
    floor.
  - **Problem in the reference:** an automatic allow is made in six
    places, and each place calls the gate in its own way: the fold calls
    `heldAtSafetyFloor` and then `denyAtSafetyFloor` (`index.ts:6430`,
    `:6468`), the chat gate calls `floorBlockForToolCall`
    (`drivers/chat-tool-approval.ts:72-75`), and three drivers call
    `answersAlone` or `acpAnswersAlone` (`drivers/codex.ts:797`,
    `drivers/muse-code.ts:468`, `drivers/acp/core.ts:581`, `:588`). A new
    path that does not call one of them is not checked, and no test or
    type finds it. The test of `b96a9964bf` checks the gate functions
    only (`safety-floor-gate.test.ts:464-512`).
  - What: `AutoAllow` is an enum of the paths (level, saved command, saved
    tool, own-file read, session allow, engine self-answer). The only
    function that returns an allow with nobody looking takes an
    `AutoAllow` and the command, and runs the floor first. The type of an
    allow has no public constructor, so a driver cannot make one in
    another way. Our rule in `AGENTS.md`: engine behaviour is gated by
    capability flags, so a driver tells the runtime that it can answer by
    itself, and the runtime decides.
- **P1844 (plan, step 10, the tests of `approval/floor.rs`, with P766).
  One table test runs each rule class through each path.**
  - Kind: better than the reference.
  - **Problem in the reference:** the drivers have floor tests for one
    class only (`drivers/self-answer-safety-floor.test.ts`, `rm -rf /`),
    and the driver `muse-code.ts` has none. The argv form of a Codex
    request and the two ACP keys are not tested for each class.
  - What: a test iterates over all values of the rule enum and of the
    `AutoAllow` enum of P1843, with a fake driver, and checks one deny and
    one log row for each pair. A new value of either enum adds cases by
    itself.

### Lines that moved

- `index.ts`: `:6440` is `:6430` and `:6478` is `:6468`. `:787` is
  `:791`. The other cites of this file are not mapped again.
- `routines.ts:1293` is `:1290`.
  `packages/phone-protocol/src/runtime-events.ts:215-218` is `:236-239`.
- `routes/status.ts`: from 154, +1, and from 176, +2 (`372ee8c9fb`). So
  `:189` is `:191`, `:198` is `:200`, `:233` is `:235` and `:246-248` is
  `:248-250`.
