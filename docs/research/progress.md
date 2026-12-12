# Research progress, feature by feature

The unit of work is one row of [`reference-features.md`](reference-features.md): one feature, or
one document row that has several features. Each feature is analyzed in its
own worktree by one agent, with the prompt of [`README.md`](README.md). The
worktree is made with `orca worktree create`, so that it shows in the sidebar
of the Orca application. The features of a batch run at the same time.

- A feature that is not in the table below is **open**.
- State: **running** (a subagent works on it), **to check** (the file is
  written, and the key findings are not yet checked against the code),
  **done** (a sample of the key findings is checked against the code, and
  the file is copied to `main`), **partial** (some files are not
  read; the open points say which).
- The file of a feature is `features/<name>.md` in this folder.
- Only the main session changes this file and the tables of `README.md`. A
  subagent writes only the file of its feature.

## How to run a batch

The main session does these steps. Batch 2 used them on 2026-11-23.

### 1. Choose the features

1. Read [`reference-features.md`](reference-features.md). Choose rows of the lowest group that
   is not complete (group 1 first). Use only rows that are marked core.
   First run `gh pr list`: an open pull request can hold a batch that
   `main` does not show yet (`MEMORY.md`, 2026-11-28). Read the backend
   core only, not the UI (`MEMORY.md`, 2026-12-02).
2. Read "What to do next" in `reference-features.md`, and the "Research" column of
   its table "What group 1 needs" (or the table of the next group).
3. Read sections 5, 6 and 7 of [`changelog.md`](changelog.md). Write down
   the problems of section 5 that each chosen feature can have. Each
   agent must check these problems in the code.
4. Look at our crates and at [`../plan/README.md`](../plan/README.md). Name the step,
   the crate and the module that get the port of each feature.
5. Choose three to six features. Give each one a short name. Its file is
   `features/<name>.md`.
6. Run the worktrees of a batch at the same time (the author, 2026-11-27).
   Before the approval, give the author the cost estimate of each plan and
   the total. Six workflows used the 5-hour limit before any reader
   finished in batch 6, so offer the cheaper plans when the total is much
   larger than an earlier batch.

### 2. Prepare the reference project

1. Run `scripts/reference.sh` from this repository or from any of its
   worktrees, on any computer. The script clones the reference project if
   it is missing, into the folder next to the main checkout
   (`../OpenMausBot`). Then it checks out the latest main of the original
   project, not of the fork of the author, and prints the folder and the
   commit. Give the printed folder to each agent: from a worktree,
   `../OpenMausBot` is the wrong path.
   - `scripts/reference.sh <commit>` checks out a given commit.
   - The variable `OPENANTBOT_REFERENCE` sets another folder.
   - The script stops if the clone has local changes.
   - On Windows, run it in Git Bash.
2. Write the commit in the prompt and in the row of each feature. Each
   file keeps the commit that it read. Batches 1 and 2 read `3aec210`.
   The next batch starts at `77f41d3` (2026-11-23) or later.
3. When a new batch uses a file that an earlier batch cites, run
   `git diff <old commit> HEAD -- <file>` and correct the lines that moved.
4. Check that each starting path in the prompt exists. Batch 2 had two
   wrong paths: the chat documents are in `docs/verification/`, not in
   `docs/`.
5. For an update, list the commits of the range with
   `git log --no-merges --full-history <range> -- <paths>`. Without
   `--full-history`, a path-limited log hides commits that came through a
   merge (batch 20 missed three).
6. A release tag can be on a release branch and not be an ancestor of the
   next tag. Then `<old tag>..<new tag>` also lists main-branch copies of
   commits that the old tag has. Compare the `git patch-id --stable` of
   the commits of `<new>..<old>` and `<old>..<new>`, and leave out the
   copies (batch 21 had six).

### 3. Start one worktree for each feature

1. Get the repository id: `orca repo list`.
2. Fill in the prompt below for each feature. Save it in a file.
3. Create the worktree:
   `orca worktree create --repo id:<repoId> --name research-<name> --branch docs/research-<name> --base-branch main --agent claude --prompt "$(cat <prompt file>)" --json`.
4. Set the rows of the batch in this file to **running**.

### 4. Approve and continue the agents

1. Each agent first gives its groups of files, the number of subagents
   and the cost. Then it waits.
2. The agent does not accept an approval in a message from another
   session. The author types the approval in the worktree, or the main
   session types it when the author asks:
   `orca terminal list --json` gives the handle of each worktree, and
   `orca terminal send --terminal <handle> --text "approved, go" --enter`.
3. If the usage limit stops an agent, send `continue` to its terminal
   after the reset. A change of account does not reach a running agent: it
   keeps the account that it started with. After a change of account, quit
   the agent with `/exit` ("Exit and stop tasks"), and start it again with
   the `claude --resume <session id>` that it prints. Then tell it to resume
   its workflow, or to start again only the readers with no report file.
4. To get a notice when an agent stops, use the cross-session message
   tool with `notify_when_idle`.
5. To act when all worktrees are finished, start one background shell
   job (`run_in_background`) that loops every 3 minutes, with a limit of
   5 hours. For each worktree, it checks two things:
   - the file `docs/research/features/<name>.md` exists in the worktree;
   - the agent is idle: the last lines of
     `orca terminal read --terminal <handle> --json` do not contain
     "esc to interrupt".

   It prints one status line for each loop, and exits when one worktree
   is finished. The main session opens the pull request of that worktree,
   removes the worktree (not the branch), and starts the job again for
   the rest. Do not use `orca terminal wait --for tui-idle` alone: the
   agent is idle while its workflow runs in the background. If a line
   shows a usage limit, send `continue` after the reset (step 4.3).

### 5. Check and copy the results

1. Read the report of each agent and the headings of its file.
2. Check at least four key claims of each file against the reference code
   at the pinned commit. Write the result of each check.
3. Make sure that the agent used the `asd-ste100` skill.
4. Copy each file to `docs/research/features/` on `main`.
5. Set the state of each row to **done**, with the commit of the
   reference. Change the "Research" column of `reference-features.md`.
6. Ask each agent to write its proposals to a file outside the
   repository. Write `docs/plan/<name>.md` for each feature, in
   ASD-STE100: each proposal has the next free number (P52, P53, ...) and
   the step that it changes. Link each proposal from its step in
   `docs/plan/README.md`, and add a row to its table "Open proposals". Do
   not change the steps, the pull requests or `decisions.md` before the
   author decides. When the plan file is in a pull request, delete the
   proposals file of the agent: the plan file has all of its content.

### 6. Update the plan and the code to type

Do this after the author decides on the proposals of a feature.

1. Change `docs/decisions.md` for each accepted decision.
2. Change `docs/plan/README.md`: the step, its pull requests and its
   choices. Remove each decided proposal from `docs/plan/<name>.md` and
   its link from the step.
3. Change or write the files of the code to type in `docs/code/<feature>/` (see `docs/code/README.md`).
   Each claim about the reference in these files has a file and a line.
4. Keep each pull request in the 200-line limit of `AGENTS.md`.

### 7. Check the code against the reference source

Do this when the author types the code of a step.

1. Run `scripts/reference.sh` to get the latest reference code.
2. For each file of the reference that the research of the step cites,
   run `git -C <reference> diff <research commit> HEAD -- <file>`. If the
   behaviour changed, tell the author before the code is typed.
3. Read the cited lines of the reference again. Confirm that the code to
   type does what the reference does, or that each difference is
   deliberate and recorded in a decision.
4. After the author types the code, review it against the code file and
   against the reference, then run the checks of `AGENTS.md`.

### The prompt for one feature

```text
Analyze the feature "<FEATURE>" (row of docs/research/reference-features.md) for
step <STEP> of docs/plan/README.md. Its file is docs/research/features/<NAME>.md.
Use a workflow with subagents: one subagent for each group of related
files, and each one reads its files completely. You are the lead: do not
read all the files yourself.

## Goal
Make a complete, verified record of how this feature of the reference
project works: its data, its behaviour, its UI and its system design. The
author reads this record to understand the feature fully, and we build our
system from it and make it better. Do not write source code in this task.

## Read these first
1. MEMORY.md and AGENTS.md in this repository. Obey them.
2. docs/research/README.md, docs/research/progress.md and
   docs/research/reference-features.md. Read the research files that are complete.
   Do not do their work again. Say what you add to them.
3. docs/research/changelog.md, sections 5, 6 and 7. Check these problems
   in the code of this feature: <PROBLEMS>.
4. docs/decisions.md, docs/comparison.md and docs/plan/README.md.

## The reference project
It is the local clone at <ABSOLUTE PATH>, at commit <COMMIT>.
- NEVER open a file in its enterprise/ directory.
- Ignore node_modules, dist and third_party.
- Starting points only: <PATHS>. Find all the files of the feature: the
  code, the code that calls it, its tests and its documents.

## Rules
- A very large file can be read in ranges. Record the ranges.
- Each fact has a file and a line. Do not guess.
- Each subagent report ends with "Files read completely" (path and line
  count) and "Not verified".
- Check the key findings of each subagent against the code.
- Pass the workflow script inline with the `script` input of the Workflow
  tool. Do not write a script file: its permission prompt blocks the
  agent, and nobody answers it.
- Each subagent writes its report to `.research/<group>.md` in the
  worktree, a part at a time: it makes the file with a list of its files
  first, and adds its notes after each file that it reads. Git does not
  track that folder. After a restart, a subagent reads its report and
  continues from the first file that is not done.
- Load the skill `anthropic-skills:asd-ste100` with the Skill tool before
  you write. If the Skill tool does not list it, read
  `~/.claude/skills/synced/*/asd-ste100/SKILL.md`. Apply it to the prose,
  not to code, paths or quotes.

## Output
Write docs/research/features/<NAME>.md with these sections:
1. In short (explain each special term one time)
2. Files read completely
3. How it works (a numbered list for each flow, with the error paths, the
   limits and the edge cases)
4. The data
5. The UI
6. The tests
7. Ours compared (name the reference files, and our crate and module)
8. Where we can be better (a reason for each point), and which problems of
   changelog.md section 5 the reference has here
9. Not verified
Write only that file. Call the other project "the reference project". Put
no personal data and no secrets in a file.

## Last step
Give a list of proposed changes to docs/plan/README.md and docs/decisions.md, in
order of importance, with the file and line of the reference for each.
Do not change those files. Do not commit or push.

## Before you start
Tell me the groups of files, the number of subagents and an estimate of
the cost. Then wait for my approval.
```

## Batch 1, started 2026-11-23

Chosen for steps 2 to 6 of [`../plan/README.md`](../plan/README.md). The worktree of a
feature is `research-<name>`, on the branch `docs/research-<name>`, where
`<name>` is the name of its file.

| # | Feature (row of `reference-features.md`) | Document of the reference | Part | File | State | Files read | Open points |
|---|---|---|---|---|---|---|---|
| 1 | Enter queues a message, and a second Enter steers it into the running turn | `docs/specs/steer-vs-queue.md` | 1, 23 | `features/queue-and-steer.md` | done, 2026-11-23 | section 2 of the file | The steer specification disagrees with the code in three places |
| 2 | Tool calls for the chat API drivers, with approvals, deny and interrupt | `docs/verification/openai-tools.md` | 9, 10 | `features/chat-driver-tool-calls.md` | done, 2026-11-23 | section 2 of the file | The limit of 64 model steps is not in the code now |
| 3 | Rule: files with mode 0600, atomic writes, redaction of text that an agent wrote | `docs/superpowers/plans/2026-08-31-00-control-plane-roadmap.md` | 4, 11 | `features/file-modes-atomic-writes-redaction.md` | done, 2026-11-23 | section 2 of the file | Line 338 names one engine by its product name |
| 4 | Rule: secrets are write-only; the UI sees only "configured" | the same | 11 | `features/write-only-secrets.md` | done, 2026-11-23 | section 2 of the file | See section 9 of the file |
| 5 | Rule: a config from a newer version loads in an older version as "unavailable" | the same | 2 | `features/newer-config-unavailable.md` | done, 2026-11-23 | section 2 of the file | See section 9 of the file |

## Other research, 2026-11-23

| Work | File | State |
|---|---|---|
| The release history: 169 releases and the git history | [`changelog.md`](changelog.md) | done |
| The four groups of [`reference-features.md`](reference-features.md), with a group, a crate and a research state for each row | [`reference-features.md`](reference-features.md) | done |

## Batch 2, started 2026-11-23

The three gaps of group 1. The worktree of a gap is `research-<name>`, on
the branch `docs/research-<name>`, and its file is `features/<name>.md`.

| # | Capability of group 1 | Row of `reference-features.md` | Crate | Step | Name | State |
|---|---|---|---|---|---|---|
| 1 | The chat API driver with streaming | `custom-engines.md`; "A model connection with no tools" | `bot-engine` | 5 | [`chat-streaming`](features/chat-streaming.md) | done, 2026-11-23, at commit `3aec210` |
| 2 | The event bus, the fold, the streamed reply in the window | `README.md`; `chat-ui.md` | `bot-core`, `bot-desktop` | 7 | [`event-bus-fold`](features/event-bus-fold.md) | done, 2026-11-23, at commit `3aec210` |
| 3 | One chat turn from send to reply, the part that `turn-flow-comparison.md` did not read | `chat-turns.md` | `bot-core` | 7 | [`chat-turns`](features/chat-turns.md) | done, 2026-11-23, at commit `3aec210` |

After batch 2, no more research until step 7 of the plan is done. One
exception: batch 3.

## Batch 3, started 2026-11-23

The author made one exception to the pause above. Step 3 (the `Driver`
trait) was the only step of part 1 without full research. Its note,
[`features/driver-contract.md`](features/driver-contract.md), was written
before batch 1, and other research files later replaced its sections 2, 3
and 4. The new research replaces the note.

| # | Capability of group 1 | Crate | Step | Name | State |
|---|---|---|---|---|---|
| 1 | The `Driver` trait, capability flags, a fake driver | `bot-engine` | 3 | [`driver-contract`](features/driver-contract.md) | done, 2026-11-23, at commit `d6660e2` |

The main session checked six key claims at `d6660e2`. All six agree with
the code:

1. `interruptTurn` and `respondToRequest` are mandatory, and no flag is
   about streaming, interrupt or approvals (`server/contracts.ts:255-323`).
2. No code reads `sessionModelSwitch`, the only mandatory flag.
3. The fake driver returns `"fake-turn"` for each turn
   (`server/testing/fake-driver.ts:79`).
4. Only the chat driver checks the turn id at a stop
   (`server/drivers/openai-chat.ts:961-966`). Claude ignores it
   (`server/drivers/claude.ts:1963`).
5. Five drivers throw the same busy text (`pi.ts:413`,
   `openai-chat.ts:518`, `claude.ts:951`, `codex.ts:408`,
   `acp/core.ts:922`).
6. The ACP core copies all of `process.env` and deletes only known keys
   (`server/drivers/acp/core.ts:333-346`).

The proposals are in [`../plan/driver-contract.md`](../plan/driver-contract.md).

## Batch 4, started 2026-11-24

The author lifted the pause after batch 2 on 2026-11-24: "please start
analyze the next features". Step 2 of the plan was not complete. The batch
does the three open rows of group 1 and one theme for each of steps 8, 9
and 10 of group 2. The reference is at commit `ed8cb7278` (2026-11-24).

| # | Rows of `reference-features.md` | Group | Crate | Step | Name | State |
|---|---|---|---|---|---|---|
| 1 | `CONTRIBUTING.md`; part 4, the store and the data folder | 1, 2 | `bot-core` | 6, 8 | [`store-and-data-format`](features/store-and-data-format.md) | done, 2026-11-24, at commit `ed8cb7278` |
| 2 | `SECURITY.md`, `LICENSING.md` | 1 | `bot-core`, `bot-cli` | 6, 9 | [`security-model`](features/security-model.md) | done, 2026-11-24, at commit `ed8cb7278` |
| 3 | `server/host/README.md`, `server/routes/README.md` | 1 | `bot-cli`, `bot-desktop` | 7 | [`composition-root`](features/composition-root.md) | done, 2026-11-24, at commit `ed8cb7278` |
| 4 | A fake ACP CLI for protocol tests; part 7 | 2 | `bot-engine` | 9 | [`acp-core`](features/acp-core.md) | done, 2026-11-24, at commit `ed8cb7278` |
| 5 | `specs/steer-sigterm-audit.md`; the fix plans of 2026-08-18 | 2 | `bot-engine` | 9 | [`engine-process-lifecycle`](features/engine-process-lifecycle.md) | done, 2026-11-24, at commit `ed8cb7278` |
| 6 | `approval-levels.md`; the approval level of one thread | 2 | `bot-core`, `bot-engine`, `bot-desktop` | 10 | [`approval-levels`](features/approval-levels.md) | done, 2026-11-24, at commit `ed8cb7278` |

- The row "A model connection with no tools" needs no worktree.
  [`features/chat-streaming.md`](features/chat-streaming.md) names it as
  one of its rows.

The usage limit of one account stopped all subagents of the six agents. The
main session told each agent to start its failed subagents again, after a
change of account.

The main session checked 33 key claims at `ed8cb7278`. All 33 agree with
the code. Some of them:

1. `store-and-data-format`: since v0.1.178 the data format `writes` is 2,
   so an unreadable marker stops the start (`server/data-format.ts:13`,
   `:51-60`). The restart rule has a fourth branch, `restartCut`, from
   commit `01bcd69ed` (`server/runtime/runtime.ts:140-142`).
2. `security-model`: an unset `OMB_LOOPBACK_TRUST` gives `owner`, except on
   a hosted workspace (`server/request-auth.ts:88-111`). A credential that
   is not valid gives 401 and never falls back to loopback (`:707-711`).
3. `composition-root`: no file of `server/host/` (209 source files) or
   `server/routes/` (133 source files) imports `server/index.ts`. The
   desktop waits 9.5 s for the server to stop (`electron/main.mjs:293`).
4. `acp-core`: the environment of an ACP engine still starts from all of
   `process.env` and removes only listed keys
   (`server/drivers/acp/core.ts:339-354`).
5. `engine-process-lifecycle`: a stop sends SIGTERM to the group, waits
   5 s, then sends SIGKILL and waits 1 s (`server/procs.ts:604-668`).
6. `approval-levels`: the load of the store deletes an `approvalMode` that
   is not valid (`server/store.ts:351-354`, `:521-524`). The default level
   then applies, and it is Full (`packages/phone-protocol/src/approval-mode.ts:74`).
   So an unknown stored level becomes Full, not the Ask that the comment
   at `:85-86` says.

The proposals are in `../plan/<name>.md` of each feature.


## Batch 5, started 2026-11-24

The author chose all six open core rows of groups 1 and 2: "All six". After
this batch, group 1 has no open rows, and group 2 has no open core rows. The
reference is at commit `ad27f0716` (2026-11-24). The prompts give each
agent its scope, the earlier files to build on and the border with the other
five features.

| # | Rows of `reference-features.md` | Group | Crate | Step | Name | State |
|---|---|---|---|---|---|---|
| 1 | `chat-ui.md` | 1 | `bot-desktop`, `bot-core` | 7 | [`chat-ui`](features/chat-ui.md) | done, 2026-11-24, at commit `ad27f0716` |
| 2 | Question cards | 2 | `bot-desktop`, `bot-protocol`, `bot-core` | 10 | [`question-cards`](features/question-cards.md) | done, 2026-11-24, at commit `ad27f0716` |
| 3 | Docs site: `features/approvals-and-inspector.mdx`, `security/` | 2 | `bot-protocol`, `bot-engine`, `bot-desktop` | 10 | [`approval-cards`](features/approval-cards.md) | done, 2026-11-24, at commit `ad27f0716` |
| 4 | `cursor.md` | 2 | `bot-engine` | 9 | [`acp-adapter`](features/acp-adapter.md) | done, 2026-11-24, at commit `ad27f0716` |
| 5 | Turn limits: 64 model steps and 200 tool calls | 2 | `bot-engine` | 5, 9 | [`turn-limits`](features/turn-limits.md) | done, 2026-11-24, at commit `ad27f0716` |
| 6 | `plans/agent-harness-upgrades.md` and `-v2.md` | 2 | `bot-core` | 8 | [`harness-upgrades`](features/harness-upgrades.md) | done, 2026-11-24, at commit `ad27f0716` |

- Between `ed8cb7278` and `ad27f0716`, the ACP core got a new file,
  `server/drivers/acp/session-system.ts`, and the adapter hooks
  `skipsAuthenticate`, `processStarted` and `signInRefused`. The agent of
  `acp-adapter` lists the lines of `features/acp-core.md` that are now
  wrong.
- Two starting paths of the row names are in `docs/verification/`, not in
  `docs/`: `chat-ui.md` and `question-cards.md`.

The usage limit of one account stopped all six agents. A running agent keeps
the account that it started with, so `continue` did not help after a change
of account. The main session quit each agent and started it again with
`claude --resume <session id>`. Each agent kept its conversation. A reader
that finished before the limit came back from the journal of the old run. A
reader that did not finish ran again.

The main session checked 24 key claims at `ad27f0716`. All 24 agree with the
code. Some of them:

1. `turn-limits`: the chat driver has no limit of model steps now. The limit
   of 64 came in v0.1.96 (`e5da2fd3e`) and went in v0.1.166 (`d6788b49c`).
   A turn stops after 200 tool calls (`server/drivers/openai-chat.ts:143`,
   `:796`). One reply can have 32 calls
   (`server/drivers/openai-chat-protocol.ts:14`). A chat request has 128
   tools or fewer (`shared/tool-budget.ts:2`).
2. `question-cards`: only the answer of the person settles a question card
   (`packages/phone-protocol/src/ask-question.ts:63-65`). Handed-on work that
   waits on the person gets a reminder after one day and closes after three
   (`server/runtime-coordinator.ts:44-46`). A late answer has a fixed
   `sendId` (`server/person-replies.ts:123`).
3. `chat-ui`: streamed words go to the window with no masking
   (`server/harness/public-reply.ts:1-3`). The window masks the text when it
   draws it, and shows it up to the last space (`src/state/live-reply.ts:183-185`).
4. `approval-cards`: the start sweep closes three kinds of card only, so an
   engine permission card stays open after a restart
   (`server/index.ts:9461-9465`). The outbound rule reads only the tool name,
   so a saved shell command that sends runs with no question
   (`packages/phone-protocol/src/outbound.ts`, `server/auto-approve.ts:114-115`).
5. `acp-adapter`: the Cursor adapter is one `AcpSupport` object
   (`server/drivers/acp/cursor.ts:468-559`). The approval level becomes a
   flag: Full gives `--force`, Auto gives `--auto-review`
   (`cursor.ts:495-500`).
6. `harness-upgrades`: a thread keeps all versions of its messages as a
   tree. The visible path goes from the active leaf up through the parents
   (`server/store.ts:1109-1120`). An edit makes a new branch
   (`server/store.ts:1199-1224`).

The proposals are in `../plan/<name>.md` of each feature.

## Batch 6, started 2026-11-24

The author said: "start analyzing the remaining features". Groups 1 and 2
have no open core rows, so this batch starts group 3 (steps 11 to 16 of the
plan). It does one theme for each of steps 11 to 14 and the two themes of
step 15. The reference is at commit `eee23ebbe` (2026-11-24). Its version
is 0.1.179, which has no tag and no release. The next release, v0.1.180, is
three commits later (`5478065c4`): two commits of the thread tabs and the
version commit. Each agent reads the note of v0.1.180 for its feature, and
the agent of `threads` reads the two commits with `git show`.

| # | Rows of `reference-features.md` | Part | Crate | Step | Name | State |
|---|---|---|---|---|---|---|
| 1 | `threads.md`; `plans/2026-09-09-independent-threads.md`; `plans/2026-09-09-thread-aware-bots.md`; issue 1635 | 12 | `bot-core`, `bot-desktop` | 11 | [`threads`](features/threads.md) | done, 2026-11-25, at commit `eee23ebbe` |
| 2 | `agents-tool-bridge.md`; `tool-results.md`; the tool directory past 128 tools; `list_bots` | 13 | `bot-engine` | 12 | [`agent-tools`](features/agent-tools.md) | done, 2026-11-25, at commit `eee23ebbe` |
| 3 | `runtime-contract.md`; the limits of the runtime; recovery after a restart; Stop ends the request | 14 | `bot-core` | 13 | `assignment-runtime` | running |
| 4 | `room-coordination.md`; `channels.md`; `handoff-status.md`; `specs/aside-injection-seams.md`; `plans/2026-09-02-bot-concurrency.md`; the delegation plans; issue 1641 | 15 | `bot-core`, `bot-engine` | 14 | [`bot-coordination`](features/bot-coordination.md) | done, 2026-11-25, at commit `eee23ebbe` |
| 5 | `memory.md`; `memory-layer.md`; `plans/2026-09-25-memory-layer.md`; the two memory plans of 2026-08-31 | 16 | `bot-core` | 15 | [`memory`](features/memory.md) | done, 2026-11-25, at commit `eee23ebbe` |
| 6 | `routine-schedules.md`; `proactive-routines.md`; `routines.md`; `check-backs.md`; `waits.md`; `automation-reports.md`; `interval-restrictions.md`; docs site `features/automation.mdx` | 18 | `bot-core` | 15 | `automations` | running |

- The 5-hour limit stopped all six agents at about 22:30 on 2026-11-24,
  and the weekly limit of the first model stopped them again after the
  reset. About 55 readers ran at the same time. Each reader saved its
  report only at its end, so 2 reports were complete
  (`assignment-runtime`: `runtime-tests.md`; `automations`:
  `scheduler-tests.md`). All other readers start again.
- On 2026-11-25 the author changed the model of the agents to Opus 5.5 and
  said: "keep the two running, pause the other four". `assignment-runtime`
  and `automations` run. After those two, the author said: "after 2
  starting one by one". The other four continue one at a time, in the
  order of the plan steps: `threads`, `agent-tools`, `bot-coordination`,
  `memory`.
- All six files are done. The main session checked six to eight key
  claims of each file at `eee23ebbe`, and all agree with the code. The
  research pull requests are #53, #55, #57, #59, #61 and #63, and the plan
  pull requests are #54, #56, #58, #60, #62 and #64 (P164 to P229).
- A permission prompt for a workflow script outside the worktree blocked
  `threads` for about 11 hours, and no session can answer it. The agent
  of a worktree passes its workflow script inline with the `script` input
  of the Workflow tool, and does not write a script file.
- Open themes of group 3 after this batch: context (part 17: compaction,
  summaries, the engine switch) and outside tools (part 20: custom MCP
  servers, connected apps, step 16). They are for batch 7.

## Batch 7, started 2026-11-25

The author chose four features: the two open themes of group 3 and the
open rows of part 15. Later the same day, the author added three more
(rows 5 to 7). The reference is at commit `96ff84455`
(2026-11-25), 127 commits after batch 6. No release came after v0.1.180.
The author said: "wait start one by one". One workflow runs at a time, in
the order of this table.

| # | Rows of `reference-features.md` | Part | Crate | Step | Name | State |
|---|---|---|---|---|---|---|
| 1 | `custom-mcp-servers.md`; `verification/mcp-sign-in.md`; the MCP registry, sign-in, per-bot tool scoping and MCP-in-chat plans; the MCP call timeout specification | 20 | `bot-engine` | 16 | [`custom-mcp-servers`](features/custom-mcp-servers.md) | done, 2026-11-25, at commit `96ff84455`: research #66, plan #68 (P230 to P245) |
| 2 | `verification/context-compaction.md`; the engine switch with a replay | 17 | `bot-core` | none yet | [`context`](features/context.md) | done, 2026-11-25, at commit `96ff84455`: research #67, plan #69 (P246 to P255) |
| 3 | `composio.md`; `plans/2026-08-31-04-connector-scopes.md`; `verification/connected-apps-oauth.md`; docs site `connected-apps/`; `cloudflare/composio-broker/README.md` | 20 | `bot-engine` | 16 | [`connected-apps`](features/connected-apps.md) | done, 2026-11-26, at commit `96ff84455`: research #71, plan #82 |
| 4 | `plans/2026-08-31-07-delegation-task-board.md`; `verification/team-setup.md`; `verification/team-access.md`; `verification/full-access.md`; `verification/own-home.md` | 15 | `bot-core`, `bot-engine` | 14 | [`team-structure`](features/team-structure.md) | done, 2026-11-26, at commit `96ff84455`: research #74, plan #83 |
| 5 | `app-settings.md`; `specs/2026-11-12-app-settings-tool-design.md` | 13, 61 | `bot-engine` | 12 | [`app-settings`](features/app-settings.md) | done, 2026-11-26, at commit `96ff84455`: research #70, plan #84 |
| 6 | `evidence/bot-attach-file/README.md`; docs site `features/attachments-and-search.mdx` | 13, 30 | `bot-engine`, `bot-desktop` | 12 | [`bot-attachments`](features/bot-attachments.md) | done, 2026-11-26, at commit `96ff84455`: research #73, plan #85 |
| 7 | Notifications and the unread badge; the notification tools of the helper bot; `notification-and-proactivity-qa.md` | 50 | `bot-desktop`, `bot-core` | none yet | [`notifications`](features/notifications.md) | done, 2026-11-26, at commit `96ff84455`: research #72, plan #86 |
| 8 | Mentions: the picker, colours for each bot, `@everyone` (`verification/mentions.md`) | 23 | `bot-desktop`, `bot-core` | 14 | [`mentions`](features/mentions.md) | done, 2026-11-26, at commit `96ff84455`: research #76, plan #87 |
| 9 | `verification/bot-contact-cards.md`; the sign-in of `verification/whop.md` | 20, 35 | `bot-engine` | 16 | [`bot-contact-cards`](features/bot-contact-cards.md) | done, 2026-11-26, at commit `96ff84455`: research #75, plan #88 |
| 10 | Docs site `features/chat-and-teams.mdx`, the features that no research file covers | 23, 55, 15, 48, 64 | `bot-core`, `bot-desktop` | 14 and others | `chat-and-teams-site` | done, 2026-11-26, at commit `96ff84455`: research #81, plan #89 |
| 11 | `verification/postiz.md`; `verification/whop.md` | 20 | `bot-engine` | 16 | [`hosted-app-connections`](features/hosted-app-connections.md) | done, 2026-11-26, at commit `96ff84455`: research #79, plan #90 |
| 12 | `plans/2026-08-31-01-usage-accounting-and-budgets.md` | 21 | `bot-core` | none yet | [`usage-and-budgets`](features/usage-and-budgets.md) | done, 2026-11-26, at commit `96ff84455`: research #80, plan #91 |
| 13 | `verification/safety-floor.md`; the decision log of `plans/2026-08-31-00-control-plane-roadmap.md` | 10, 11 | `bot-core`, `bot-engine` | 10 | [`safety-floor`](features/safety-floor.md) | done, 2026-11-26, at commit `96ff84455`: research #77, plan #92 |
| 14 | `plans/2026-10-13-chat-widgets.md`; `verification/proposal-cards.md`; `verification/shared-workspace-trust.md` | 48, 51 | `bot-desktop`, `bot-core` | none yet | [`chat-widgets-and-proposals`](features/chat-widgets-and-proposals.md) | done, 2026-11-26, at commit `96ff84455`: research #78, plan #93 |

- The worktrees of rows 1 and 2 exist. The agent of row 2 gets its
  approval only after row 1 is done.
- Row 3 started on 2026-11-25 in the worktree `research-connected-apps`,
  after rows 1 and 2 were done. Its prompt gives the borders with
  `custom-mcp-servers`, `automations`, `approval-cards`,
  `approval-levels` and `agent-tools`. Its first proposal number is P256.
- On 2026-11-25 the author said "start 3 more analyzing features" and
  chose rows 4 to 7. The main session asked how to approve them, because
  of the rule of one workflow at a time. The author chose "All four now",
  so rows 4 to 7 started together while row 3 read its last group. Their
  plans estimate about 4 to 5.5M tokens together.
- On 2026-11-26 the author said "start 2 more feature analyzing" and chose
  rows 8 to 10. The author first chose to approve them when rows 3 to 7 are
  done. Then the author said "start the remaing worktree pleaes", so rows
  8 to 10 started while rows 3 to 7 still ran. In scope for row 10: the
  team inbox, people in the sidebar and the assistant; the paid plans and
  billing are not.
- On 2026-11-26 the author said "start 2 more feature analyzing" and
  chose rows 11 to 14. Rows 11 and 12 are group 3; rows 13 and 14 are group
  later. Most of the safety floor is already in `approval-levels.md`, so
  row 13 analyzes only what that file does not cover. The author approved
  rows 11 to 14 when rows 4 to 10 still ran.
- Later on 2026-11-26 the author said "please pending 2 worktrees with
  many agent is running". The two with the most readers (7 each) were
  paused: `chat-and-teams-site` with "p" in its workflow panel, and
  `usage-and-budgets` with TaskStop. To resume, send "resume" (or "p" in
  the panel): each agent starts only the readers with no complete report. Their agents number the proposals T1, T2, ..., and the main
  session gives the P-numbers. Their prompts tell the agents not to run
  `git checkout` in the shared clone of the reference project.
- Most starting documents of these rows are in `docs/verification/`, not
  in `docs/`.
- The main session checked nine key claims of each done file at
  `96ff84455`, and all agree with the code. #67 is stacked on #66, and #69
  on #68, because each pair changes the same tables.

## Batch 8, started 2026-11-26

Group 3 has no open rows now. The 25 rows of group 3 that
`reference-features.md` still marks "open" are in the files of batch 7. The
author said "start the next analyzing features" and chose four features of
the group "later". The reference is at commit `83d18e3af` (2026-11-26).
Its version is 0.1.181: v0.1.181 is the first release after
`changelog.md`, so each agent reads its note for its feature. The agents number their
proposals T1, T2, ..., and the main session gives the P-numbers from P406.
The author approved all four at the same time: "aprroved all". A
background job sent the approval to each agent when it waited at its plan.

| # | Rows of `reference-features.md` | Crate | Step | Name | State |
|---|---|---|---|---|---|
| 1 | `2026-08-31-02-bot-profile.md`; `bot-settings.md`; `bot-continuity.md`; `presets.md`; `specs/2026-09-05-bot-folder-and-self-setup-design.md` | `bot-core`, `bot-desktop` | none yet | [`bot-profile`](features/bot-profile.md) | done, 2026-11-26, at commit `83d18e3af`: research #94 |
| 2 | Docs site `features/skills.mdx`; `skill-approval-lifecycle.md`; the skill parts of `2026-08-31-06-memory-review-loop.md`; `skills/` | `bot-core`, `bot-engine` | none yet | [`skills`](features/skills.md) | done, 2026-11-26, at commit `83d18e3af`: research #95 |
| 3 | `2026-09-30-per-bot-tool-scoping.md`; `tool-selection.md` | `bot-engine`, `bot-core` | none yet | [`tool-selection`](features/tool-selection.md) | done, 2026-11-26, at commit `83d18e3af`: research #96 |
| 4 | `automatic-recovery.md`; `provider-recovery.md`; `pausing-bots.md`; `team-incidents.md` | `bot-engine`, `bot-core` | none yet | [`recovery-and-pausing`](features/recovery-and-pausing.md) | done, 2026-11-26, at commit `83d18e3af`: research #97 |

- All four agents finished between 20:25 and 20:36. The main session
  checked four or five key claims of each file at `83d18e3af`, and all
  agree with the code. Two line numbers of `skills.md` were wrong
  (`PendingApproval.tsx:167`, `:236`); the main session corrected them to
  `:168` and `:273-283` before the pull request.
- The worktrees are removed and the branches are kept. The proposals of
  each agent are in `docs/plan/<name>.md`, with P-numbers from P406.
- The batch also adds v0.1.181 to `changelog.md`, and points the 25 rows
  of group 3 that still said "open" to their batch 7 files.

## Batch 9, started 2026-11-26

The author said "start the next analyzing features" and chose two
features: the last open row of group 3, and one new document of the group
"later". The author first chose "One by one", then said "start 1 one
feature" and "it mean 3 worktree run in parralle". So the batch has a third
feature, which the main session chose, and all three run at the same time.
The reference is at commit `140172d88` (2026-11-26), the tag of v0.1.182.
`changelog.md` has the row of v0.1.182 now. The agents number their
proposals T1, T2, ..., and the main session gives the P-numbers from P471.

| # | Rows of `reference-features.md` | Group | Crate | Step | Name | State |
|---|---|---|---|---|---|---|
| 1 | Docs site `connected-apps/github-sign-in.mdx` | 3 | `bot-engine` | 16 | [`github-sign-in`](features/github-sign-in.md) | done, 2026-11-26, at commit `140172d88`: research #113 |
| 2 | `team-board.md`; `verification/team-board.md` | later | `bot-core`, `bot-engine` | none yet | [`team-board`](features/team-board.md) | done, 2026-11-26, at commit `140172d88`: research #114 |
| 3 | `engines.md`, `engines-ui.md`; `chatgpt-plan.md`, `claude-account.md`, `codex-account.md`; the device code of `server-settings.md`; the default model of `onboarding.md`; docs site `providers/` | later | `bot-engine` | 4, 9 | [`engines-and-accounts`](features/engines-and-accounts.md) | done, 2026-11-26, at commit `140172d88`: research #115 |

- The prompts give each agent its borders with the files that are done.
  `github-sign-in` reads only `broker-github.ts` of the bot box, which is
  an open row. `team-board` does not analyze the delegation task board
  plan again: `team-structure.md` has it. `engines-and-accounts` leaves
  the detail of each ACP engine and the onboarding flow to later features,
  and has a limit of 8 groups of files.
- Two background jobs send the approval to each agent when it waits at its
  plan. Each job exits when a file exists and its agent is idle.
- At 22:02 the author said "please pending 2 of them". `github-sign-in`
  continues: 6 of its 9 readers were done. `team-board` stopped its
  workflow with TaskStop (one report of six was complete), and
  `engines-and-accounts` is paused with "p" in its workflow panel (no
  report was complete). To resume, send "resume" to `team-board` and "p" to
  the panel of `engines-and-accounts`. The account was at 92% of its 5-hour
  limit, which resets at 00:30.
- At about 22:40 the author changed the account and said "no need to
  wait". The main session quit the three agents ("Exit and stop tasks"),
  started each one again with `claude --resume <session id> --model
  claude-opus-5-5`, and told each one to start only the readers with no
  complete report, on Opus 5.5. All nine readers of `github-sign-in` were
  done, so it went on to its verifiers.
- All three agents finished between 22:55 and 23:48. The main session
  checked five or six key claims of each file at `140172d88`, and all
  agree with the code. The agents wrote T-numbers in sections 7 and 8;
  the main session changed them to P-numbers before the pull requests:
  `github-sign-in` has P471 to P483, `team-board` P484 to P498, and
  `engines-and-accounts` P499 to P514.
- The worktrees are removed and the branches are kept. The proposals of
  each agent are in `docs/plan/<name>.md`.
- The batch also adds v0.1.182 to `changelog.md`, corrects
  `acp-adapter.md` (an unboxed bot gets a secret for a credential helper,
  not the GitHub token), and adds a note to `team-structure.md` and
  `bot-coordination.md`: their "no board" is about the plan of 2026-08-31,
  not the Team Board.

## Batch 10, started 2026-11-27

The author said "start the next analyzing features" and chose four
features of the group "later". The reference is at commit `fcce0b6de`
(2026-11-26), 13 commits after the tag v0.1.182. No release came after
v0.1.182. The agents numbered their proposals T1, T2, ..., and the main
session gave the P-numbers from P515.

| # | Rows of `reference-features.md` | Crate | Step | Name | State |
|---|---|---|---|---|---|
| 1 | `digests.md`; `plans/2026-09-14-phase-0-foundation.md` | `bot-core` | none yet | [`work-digests`](features/work-digests.md) | done, 2026-11-27, at commit `fcce0b6de`: research #121 (P515 to P524) |
| 2 | Search of past sessions (`2026-08-31-06-memory-review-loop.md`); search in a worker (`persistence-performance.md`) | `bot-core` | none yet | [`session-search`](features/session-search.md) | done, 2026-11-27, at commit `fcce0b6de`: research #122 (P525 to P534) |
| 3 | `plans/2026-09-02-goal-mode-v2.md` | `bot-core`, `bot-protocol`, `bot-desktop` | none yet | [`goals`](features/goals.md) | done, 2026-11-27, at commit `fcce0b6de`: research #123 (P535 to P544) |
| 4 | `feature-flags.md`; `local-environments.md`; `plans/local-environments.md`; `plans/2026-10-07-local-environments.md` | `bot-core`, `bot-desktop` | none yet | [`environments-and-flags`](features/environments-and-flags.md) | done, 2026-11-27, at commit `fcce0b6de`: research #124 (P545 to P558) |

- The prompts gave each agent its border with the files that are done:
  `memory.md`, `event-bus-fold.md`, `context.md` and `safety-floor.md` for
  `work-digests`; `memory.md` and `skills.md` for `session-search`;
  `automations.md`, `chat-turns.md` and `bot-coordination.md` for `goals`;
  `store-and-data-format.md` for `environments-and-flags`.
- The author approved all four at the same time: "approved and go all".
  The four plans estimated about 5 to 7M tokens together.
- All four agents finished between 00:58 and 01:08 on 2026-11-27. The Orca
  application was not running for some hours after that, so the main
  session reached the agents only at about 20:45. The agents kept running
  in the background services of Orca, and no work was lost.
- The main session checked 7 to 10 key claims of each file at
  `fcce0b6de`, and all 33 agree with the code. The agent of `work-digests`
  corrected two claims of its readers before the main session saw the
  file: the hook token does not change each turn, and some lines of
  `server/index.ts` were off by 3 to 7.
- The author said "merge them all", and the four research pull requests
  were merged on 2026-11-27.
- The worktrees are removed and the branches are kept. The proposals of
  each agent are in `docs/plan/<name>.md`. The plan
  pull requests are #126 (`work-digests`), #127 (`session-search`), #128
  (`goals`), and #129 and #130 (`environments-and-flags`). They are
  stacked, because each one changes the same tables of
  `docs/plan/README.md`.
- This batch also marks the row "Docs site: `providers/`" of
  `reference-features.md` as done. Batch 9 read it for
  `engines-and-accounts.md`, but did not change its row.

## Batch 11, started 2026-11-27

The author said "start analyzing new features" and chose four features of
the group "later", all running at the same time. The reference is at commit
`42f86aefd` (2026-11-27), 231 commits after batch 10. It includes the
release v0.1.184, which this batch adds to `changelog.md`. v0.1.183 has a
version commit and no release. The agents numbered their proposals T1,
T2, ..., and the main session gave the P-numbers from P559.

| # | Rows of `reference-features.md` | Crate | Step | Name | State |
|---|---|---|---|---|---|
| 1 | `bot-box.md` | `bot-core`, `bot-engine` | none yet (9 and 11 for the allow list and the process gate) | [`bot-box`](features/bot-box.md) | done, 2026-11-27, at commit `42f86aefd`: research #131 (P576 to P588) |
| 2 | `claude-endpoint.md`, `claude-tool-lifecycle.md`; `codex-browser-routing.md`, `codex-helpers.md`, `codex-instructions.md` | `bot-engine` | 5, 9 | [`engine-turn-lifecycle`](features/engine-turn-lifecycle.md) | done, 2026-11-27, at commit `42f86aefd`: research #132 (P589 to P608) |
| 3 | The OpenCode Go plans and page; the DeepSeek plan; `opencode-variants.md`; `pi-shell-timeouts.md`; `qwen-models.md`; `cline.md`, `copilot-engine.md`, `custom-acp-models.md`, `kimi-models.md` and the steering engine; issue 1688 | `bot-engine` | 4, 9 | [`acp-engine-details`](features/acp-engine-details.md) | done, 2026-11-27, at commit `42f86aefd`: research #133 (P609 to P625) |
| 4 | `bitwarden.md` | `bot-core` | none yet | [`vault-bitwarden`](features/vault-bitwarden.md) | done, 2026-11-27, at commit `42f86aefd`: research #134 (P559 to P575) |

- The prompts gave each agent its rows and its borders. Inside the batch,
  steering into a running turn went to `engine-turn-lifecycle`, the
  credential broker to `bot-box`, and the `bw://` references to
  `vault-bitwarden`. `bot-box` added new facts to the two open proposals
  of `changelog.md` section 7 (the allow list and the process gate), and
  did not propose them again.
- The four plans estimated about 24 to 35M tokens together, most of them
  cache reads of the two engine features. The author approved all four as
  planned.
- All four agents finished between 21:44 and 21:57 on 2026-11-27, with no
  usage limit.
- The main session checked four or five key claims of each file at
  `42f86aefd`, and all 18 agree with the code. The two engine files found
  that the reference often chooses behaviour by a driver name, for example
  the approval levels (`server/drivers/acp/approval-mode.ts:22-26`), and
  that a Claude turn that streamed only reasoning can still be sent again
  (`server/drivers/claude.ts:1391-1392`).
- The worktrees are removed and the branches are kept. The proposals of
  each agent are in `docs/plan/<name>.md`. The plan pull requests are #136
  (`vault-bitwarden`), #137 (`bot-box`), #138 (`engine-turn-lifecycle`) and
  #139 (`acp-engine-details`). They are stacked, because each one changes
  the same tables of `docs/plan/README.md`. Each plan file keeps the full
  text of its proposals, so each pull request has more than 200 lines.
- The renumbering from T to P changed the name "T3 Code" (an MIT credit of
  the reference) to "P611 Code" in `acp-engine-details.md`. #133 corrects
  it. When you renumber, change only the T-numbers of the proposals list.

## Batch 12, started 2026-11-27

The author said "start next analyzing feature" and chose four features of
the group "later", all running at the same time. Later the author added two
more (rows 5 and 6). The reference is at commit
`42f86aefd` (2026-11-27), the same commit as batch 11. No release came
after v0.1.184. The agents number their proposals T1, T2, ..., and the main
session gives the P-numbers from P626.

| # | Rows of `reference-features.md` | Crate | Step | Name | State |
|---|---|---|---|---|---|
| 1 | `mausbot.md` (the default helper bot); `memory-layer.md` (the helper model) | `bot-core`, `bot-engine` | none yet (9 and 16 for the helper model) | [`helper-bot`](features/helper-bot.md) | done, 2026-11-27, at commit `42f86aefd`: research #142, plan #143 (P636 to P643) |
| 2 | `superpowers/specs/2026-10-14-chat-apps-design.md`; `rich-tables.md`; the open part of `chat-polish.md` | `bot-desktop`, `bot-engine` | none yet (16 for the MCP applications) | [`chat-apps-and-tables`](features/chat-apps-and-tables.md) | done, 2026-11-27, at commit `42f86aefd`: research #144, plan #145 (P644 to P659) |
| 3 | `onboarding.md`; `plans/2026-09-09-onboarding.md`; `first-hour.md`; `cli-onboarding.md`; docs site `getting-started/` | `bot-desktop`, `bot-core` | none yet | [`onboarding`](features/onboarding.md) | done, 2026-11-27, at commit `42f86aefd`: research #140, plan #141 (P626 to P635) |
| 4 | `startup-tray.md`; `desktop-server-connection.md`; `desktop-server-recovery.md`; `desktop-chat-links.md`; `linux-desktop.md`; the host adapter of `2026-08-31-05-headless-harness.md` | `bot-desktop`, `bot-cli` | none yet (7 for the start and stop of the server) | [`desktop-shell`](features/desktop-shell.md) | done, 2026-11-27, at commit `42f86aefd`: research #146, plan #147 (P660 to P668) |
| 5 | `bot-settings.md`; `bot-continuity.md` (the parts that `bot-profile.md` did not cover) | `bot-desktop`, `bot-core` | none yet | [`bot-settings-ui`](features/bot-settings-ui.md) | done, 2026-11-27, at commit `42f86aefd`: research #150, plan #151 (P680 to P688) |
| 6 | Bot to bot across servers (`bot-api.md`, `runtime-contract.md`) | `bot-core`, `bot-engine` | none yet (13 and 14) | [`remote-bots`](features/remote-bots.md) | done, 2026-11-27, at commit `42f86aefd`: research #148, plan #149 (P669 to P679) |

- Most starting documents are in `docs/verification/`. `cli-onboarding.md`,
  `desktop-chat-links.md` and `linux-desktop.md` are in `docs/`, and the
  onboarding plan is in `docs/plans/`, not in `docs/superpowers/plans/`.
- The prompts give each agent its borders with the files that are done:
  `notifications.md`, `memory.md`, `bot-profile.md` and
  `engines-and-accounts.md` for `helper-bot`; `chat-widgets-and-proposals.md`,
  `bot-attachments.md`, `chat-ui.md` and `custom-mcp-servers.md` for
  `chat-apps-and-tables`; `engines-and-accounts.md`, `skills.md`,
  `bot-profile.md` and `security-model.md` for `onboarding`;
  `composition-root.md`, `engine-process-lifecycle.md` and
  `security-model.md` for `desktop-shell`.
- The author approved rows 1 to 4 at the same time: "approved all, go".
  Their plans estimated about 21 to 29M tokens together. Then the author
  said "start 2 more features analyzing" and chose rows 5 and 6.
  `bot-settings-ui` starts from section 9 of `bot-profile.md`, and
  `remote-bots` builds on `agent-tools.md`, `bot-coordination.md` and
  `assignment-runtime.md`.
- All six agents finished between 23:07 and about 23:30 on 2026-11-27, with no
  usage limit. The account had 25% of its weekly limit left at the end.
- The main session checked five or six key claims of each file at
  `42f86aefd`, and all 31 agree with the code. Some of them:
  1. `onboarding`: the welcome opens the chat before it saves its end, and
     the `catch` of the save is empty
     (`src/components/onboarding/WelcomeFlow.tsx:96-102`).
  2. `helper-bot`: the cap gate of a side job passes no bot id
     (`server/index.ts:5054`), and a title books no usage
     (`server/thread-title-generate.ts:32`).
  3. `chat-apps-and-tables`: the row text of an MCP application is
     redacted, and the stored `toolResult` is not
     (`server/chat-apps-mcp.ts:220-225`, `:252-255`).
  4. `desktop-shell`: a file of environments that cannot be read gives an
     empty list, and the next save writes over it
     (`electron/environments-file.mjs:13-23`).
  5. `remote-bots`: an approval on the other server completes the hand-off
     as a success, and "Nothing more comes back"
     (`server/host/remote-teammate-handoff.ts:225-227`).
  6. `bot-settings-ui`: a field save waits 400 ms in memory
     (`src/state/bot-patch-queue.ts:160`), and Duplicate has no guard
     against a second click (`src/state/store.tsx:2497-2499`).
- The main session wrote the plan file of each feature right after its
  research pull request (`MEMORY.md`, 2026-11-27). The plan pull requests
  are stacked in this order, because each one changes the same tables of
  `docs/plan/README.md`: #141, #143, #145, #147, #149, #151.
- The worktrees are removed and the branches are kept. The proposals
  files of the agents are deleted: each plan file has all of their content.
- This record also corrects done files: a note of batch 12 in `context.md`,
  `memory.md` and `usage-and-budgets.md` (the lines of
  `server/side-jobs.ts` moved), in `threads.md` (the title prompt changed),
  in `assignment-runtime.md`, `agent-tools.md` and `chat-and-teams-site.md`
  (remote teammates), and one fact in the Bot API row of
  `docs/comparison.md`. Row 135 of `reference-features.md` (the host
  adapter) is done: the adapter was never built, and a grant over a private
  port does its job (`server/desktop-computer.ts:2-6`).

## Batch 13, started 2026-11-28

The author said "start next analyzing feature". The main session first
offered features that batch 12 had already done, because it did not look at
the open pull requests. The author said "please check the list pr as well".
The 13 pull requests of batch 12 (#140 to #152) were open. The author chose
two features of the group "later" and "Merge them first". The main session
merged #140 to #152, and then started the two worktrees from the new
`main`. The author also said: "dont ask me anything in this session do
it", so the main session approved the plans of the agents.

The reference is at commit `95f3c9f16` (2026-11-27), the version commit of
v0.1.185. It is one commit after `42f86aefd` and changes no document and no
code: only the version, two ratchet tests, `server/data-format-released.json`
and `src/locales/source-hashes.json`. On 2026-11-28 v0.1.185 has no release
(`gh release list` shows v0.1.184 as the latest), so `changelog.md` gets no
row yet. The agents numbered their proposals T1, T2, ..., and the main
session gave the P-numbers from P689.

| # | Rows of `reference-features.md` | Crate | Step | Name | State |
|---|---|---|---|---|---|
| 1 | `DESIGN.md`; docs site `features/themes.mdx`; `bidi.md`; `cloud-rail.md` (without the Cloud parts) | `bot-desktop` | none yet (6 and 8 for P690 and P691) | [`look-and-design`](features/look-and-design.md) | done, 2026-11-28, at commit `95f3c9f16`: research #153, plan #155 (P689 to P700) |
| 2 | `sidebar.md` (the sidebar and departments); `teams.md` (the sidebar part); docs site `features/bots-and-tasks.mdx` | `bot-desktop`, `bot-core` | none yet (6, 11 and 14 by P701 and P704) | [`sidebar-and-departments`](features/sidebar-and-departments.md) | done, 2026-11-28, at commit `95f3c9f16`: research #154, plan #156 (P701 to P709) |

- The prompts gave each agent its borders: `chat-ui.md`, `threads.md`,
  `bot-settings-ui.md`, `bot-profile.md`, `desktop-shell.md` and
  `environments-and-flags.md` for `look-and-design`; `notifications.md`,
  `team-structure.md`, `threads.md`, `chat-and-teams-site.md`,
  `recovery-and-pausing.md`, `bot-profile.md` and `bot-settings-ui.md` for
  `sidebar-and-departments`. Each one had a limit of 8 groups of files.
- The plans estimated about 2 to 3M tokens (`look-and-design`) and about 6
  to 11M tokens (`sidebar-and-departments`). Both agents finished at 00:59
  on 2026-11-28, with no usage limit. The usage limit of the main session
  stopped it before the pull requests, and it continued after the reset.
- The main session checked five or six key claims of each file at
  `95f3c9f16`, and all 11 agree with the code. Some of them:
  1. `look-and-design`: the checks of theme CSS block only loads
     (`shared/theme.ts:191-202`), and a theme change has the tier "safe",
     so it applies with no approval (`server/themes/tool.ts:77`,
     `server/app-settings/host.ts:144-150`).
  2. `look-and-design`: v0.1.151 deleted eight settings of Advanced mode
     (`src/lib/new-look.ts:17-18`, `:53`), and a look change is three
     separate writes (`server/themes/store.ts:178-184`).
  3. `sidebar-and-departments`: a drag across lists sends two writes
     (`src/components/SidebarBotDrag.tsx:84-85`), and the order route has
     no version check (`server/routes/bot-order.ts:35`).
  4. `sidebar-and-departments`: the window drops the time it saw when it
     marks a thread read (`src/state/read-visible.ts:10-13`), and the
     server marks read up to the newest message
     (`server/index.ts:4039-4042`).
- The plan pull requests are stacked: #156 on #155, because each one
  changes the same tables of `docs/plan/README.md`.
- This record also marks three rows "done" that said "partial" but were
  read completely in earlier batches: `custom-engines.md`
  (`driver-contract.md` read all 235 lines), the Connections Center UI
  (section 5.1 of `custom-mcp-servers.md`: the tabs are gone), and the
  state of a teammate (section 5 of `bot-coordination.md`: `peerStatus`).
  It adds a note of batch 13 to section 5.4 of `notifications.md` (the
  group "Unread" no longer shows since v0.1.182), and corrects section 12
  of `docs/comparison.md`.
- The agent of `sidebar-and-departments` said that the row of v0.1.182 in
  `changelog.md` does not have "rows keep their place". The row has it
  ("The sidebar keeps its order:"), so `changelog.md` does not change.
- After this batch, the group "later" has two open themes: the avatars and
  the mascot (six rows), and localization.

## Batch 14, started 2026-11-28

The author said "start next analyzing features". No pull request was open.
The group "later" had two open themes: the avatars and the mascot (six
rows), and localization (one row). The author chose three worktrees: the
avatar theme in two features, and localization. All three ran at the same
time.

The reference is at commit `e1cc6a290` (2026-11-28), 138 commits after
`95f3c9f16`. v0.1.186 (2026-11-27) is the latest release, with its tag at
`70eb44c1a`. v0.1.185 has no tag and no release. This record adds the row
of v0.1.186 to `changelog.md`. The agents numbered their proposals T1, T2,
..., and the main session gave the P-numbers from P710.

| # | Rows of `reference-features.md` | Crate | Step | Name | State |
|---|---|---|---|---|---|
| 1 | Ten mascot body shapes; the 25 face expressions, the gaze and the mouths (`2026-08-31-04-mascot-shape-catalog.md`); the vendored Open Bot Avatar engine | `bot-desktop`, `bot-protocol` | none yet (P726 adds one) | [`mascot`](features/mascot.md) | done, 2026-11-28, at commit `e1cc6a290`: research #160, plan #162 (P724 to P735, and D23) |
| 2 | `avatar-storage.md`; `avatar-providers.md`; the "Living" avatar | `bot-desktop`, `bot-core` | none yet (P710 adds one) | [`avatars`](features/avatars.md) | done, 2026-11-28, at commit `e1cc6a290`: research #158, plan #159 (P710 to P723) |
| 3 | `localization.md`, `localization-pt-br.md` | `bot-desktop`, `bot-core`, `bot-protocol` | none yet (P738 gives two parts; P736 is for PR 2.5) | [`localization`](features/localization.md) | done, 2026-11-28, at commit `e1cc6a290`: research #161, plan #163 (P736 to P747) |

- The prompts gave each agent its borders: `look-and-design.md`,
  `bot-settings-ui.md` and `bot-profile.md` for `mascot`;
  `bot-attachments.md`, `bot-profile.md`, `bot-settings-ui.md`,
  `onboarding.md` and `look-and-design.md` for `avatars`;
  `look-and-design.md`, `app-settings.md`, `chat-ui.md`, `helper-bot.md` and
  `threads.md` for `localization`. Each one had a limit of 8 groups of
  files. The localization agent read `en.json` (12,347 lines) in recorded
  ranges, and a script measured the key coverage of the other 15 packs.
- The plans estimated about 2 to 3M tokens (`mascot`), 1.5 to 2M
  (`avatars`) and 1.5 to 2.5M (`localization`). The status line showed 19%
  of the weekly limit at the start and 15% at the end. The author said
  "approved all". All three agents finished between 15:38 and 15:50, with
  no usage limit.
- During the work, the author said: "for the mastcot I want to make it like
  an ant". The main session sent this to the mascot agent, and section 7.4
  of `mascot.md` says how an ant fits each part of the reference design.
  The decision is D23 of `docs/decisions.md`. Its form (one ant, or ant
  variants) is P724.
- The author said "merge them all". The main session merged each research
  and plan pull request of the batch when it was open (#158 to #163).
- The main session checked four or five key claims of each file at
  `e1cc6a290`, and all 14 agree with the code. Some of them:
  1. `avatars`: the load of the store deletes an avatar value that it does
     not accept and saves the file (`server/store.ts:376-383`, `:534`), and
     the Living avatar was removed in `eb6fad2c0` before v0.1.48.
  2. `mascot`: the NOTICE of the reference names Open Bot Avatar 0.3.0 for
     0.4.0 code (`NOTICE:133-137`), and it does not name "Blob Studio"
     (`src/components/CursorAvatar.tsx:1`).
  3. `mascot`: an idle bot gets its face from English words in its name
     (`src/lib/mascot.ts:171-200`).
  4. `localization`: a missing `source-hashes.json` reads as empty
     (`scripts/generate-locale.mjs:164`), and the hashes are recorded only
     at the release (`.github/workflows/prepare-release.yml:113`).
  5. `localization`: a person-languages file that cannot be read is
     written over at the next save (`server/host/person-languages.ts:37-48`).
- The worktrees are removed and the branches are kept. The proposals files
  of the agents are deleted: each plan file has all of their content.
- This record also corrects the row "Mascot" of section 11.6 of
  `docs/comparison.md` (the generator face is for the `cursor` body only),
  and adds two v0.1.186 examples to section 5 of `changelog.md`.
- After this batch, the group "later" has no open row. The open rows are in
  the group "no" (not in our plan).

## The update to v0.1.186, started 2026-11-28

The author asked to read the newest code of the reference and to update the
research and the plan of each feature that the release v0.1.186 changed,
and only those. The reference is at commit `e1cc6a290` (2026-11-28), after
the tag v0.1.186 (`70eb44c1a`, 2026-11-27).

The main session chose the features from the release note and from a
`git diff` of the reference files that each research file cites. Apps,
templates, the Cloud, lending and the licence file changed too, but they
are not in our plan. Six Orca worktrees ran at the same time, on Opus 5.5.
Each agent read only the commits from the commit of its research file to
`e1cc6a290`, with four subagents at most.

| Worktree | Research and plan files | Read before at | Proposals | Pull request |
|---|---|---|---|---|
| `update-automations` | `automations` | `eee23ebbe` | P748 to P754, P805 | #166 |
| `update-custom-mcp-servers` | `custom-mcp-servers` | `96ff84455` | P755 to P764 | #167 |
| `update-safety-and-files` | `safety-floor`, `bot-attachments` | `ed8cb7278`, `96ff84455` | P765 to P771 | #168 |
| `update-chat-driver` | `chat-streaming`, `chat-driver-tool-calls` | `3aec210` | P772 to P777 | #169 |
| `update-engine-sessions` | `engine-turn-lifecycle`, `engines-and-accounts`, `recovery-and-pausing` | `42f86aefd`, `140172d88`, `83d18e3af` | P778 to P793 | #170 |
| `update-work-between-bots` | `assignment-runtime`, `bot-coordination`, `goals` | `eee23ebbe`, `eee23ebbe`, `fcce0b6de` | P794 to P804 | #171 |

- The agents numbered their proposals TA1, TB1, ..., and the main session
  gave the P-numbers. Two agents numbered from 1 in each plan file. The
  main session corrected the links between the files.
- The estimates were 9.4M to 14.4M tokens in total. The status line showed
  14% of the weekly limit left at the start and 5% at the end. The
  work-between-bots agent used about 0.9M of its 3M to 4.5M estimate.
- The main session checked three to five key claims of each worktree at
  `e1cc6a290`, and all agree with the code. Some of them:
  1. `automations`: a scheduled run is held while another run of its
     routine has a live turn (`server/routines.ts:1123-1124`).
  2. `custom-mcp-servers`: three timeouts in a row make a verdict
     (`server/mcp-health.ts:16-20`, `:81-86`).
  3. `safety-floor`: `echo ${X:-$(rm -rf /)}` is `delete-root`
     (`server/safety-floor.test.ts:152`).
  4. `chat-streaming`: at most 8 continuations of a cut reply in one turn
     (`server/drivers/openai-chat-protocol.ts:22-30`).
  5. `engines-and-accounts`: the Claude sign-in refuses the digits-only
     code that Claude emails (`server/drivers/claude-login-auth.ts:46-51`).
  6. `assignment-runtime`: only a `resume` reply is refused back to an
     ancestor (`server/runtime/runtime.ts:238-243`), after the tag.
- The author chose for P751 that "after the reply" follows the reference:
  after any assistant text of the turn.
- The author asked how Claude handles a refused tool call. A headless turn of
  the Claude Code CLI 2.1.332 showed it: the refused call is one failed step,
  the model reports it, and the run ends as `success` with the call in
  `permission_denials`. This gave P805, the other option of P751.
- This record links P748 to P805 in `docs/plan/README.md`, adds them to its
  table of reference problems, and adds four missing release lines to the
  v0.1.186 row of `changelog.md`.
- Not corrected yet, from the reports of the agents:
  - `docs/plan/custom-mcp-servers.md` cites `server/mcp-health.ts:15`,
    which is `:16` at `e1cc6a290`.
  - P537 and P538 of `docs/plan/goals.md` cite lines of
    `server/group-goal-run.ts` and `server/index.ts` that moved.
  - `docs/research/features/team-board.md` section 3.1 names the switch
    `features.teamBoard`, which is gone. `helper-bot.md` cites lines of
    `server/job-slots.ts` that moved by 5 after line 62.
  - The quote of v0.1.154 in section 5 of `changelog.md` comes from a block
    of the release notes that commit `6fa9e4dc7` removed from
    `announcements/releases.json`.
- The worktrees are removed and the branches are kept.


## Batch 15, started 2026-11-29

The author said "start the next analyzing features". Groups 1, 2, 3 and
"later" had no open core row. The author chose all four offers: the update
to v0.1.187, the headless server theme, the export and backup theme, and the
leftover corrections of the update to v0.1.186. During the work the author
said: "for the incomming changelog we should cover all the things". So each
commit from `e1cc6a290` to `238f2c67e` (93 commits) got an owner worktree,
and each update agent listed the commits that change no research file. Only
two commits had no owner: `e92cebb5d` (a test comment) and `a8198ecfc` (a
code comment).

The reference is at commit `238f2c67e` (2026-11-29). It was the version
commit of v0.1.187 when the batch started, and it is the tag of the release
v0.1.187, published the same day. This record adds the row of v0.1.187 to
`changelog.md`. The update agents wrote "after v0.1.186" in the Tag column
of their tables: each of those commits is in v0.1.187. The agents numbered
their proposals TA1, TB1, ... or T1, T2, ..., and the main session gave the
P-numbers P806 to P922.

| # | Worktree | Research and plan files | Read from | Proposals | Pull requests |
|---|---|---|---|---|---|
| 1 | `update-team-board-187` | `team-board` | `140172d88` | P806 to P817 | #180 |
| 2 | `update-work-between-bots-187` | `assignment-runtime`, `bot-coordination`, `goals`, `team-structure` | `e1cc6a290` (`team-structure` from `96ff84455`) | P818 to P825 | #181 |
| 3 | `research-team-export` | [`team-export`](features/team-export.md) (new) | - | P826 to P835 | #182, plan #185 |
| 4 | `research-headless-server` | [`headless-server`](features/headless-server.md) (new) | - | P836 to P845 | #183, plan #186 |
| 5 | `update-tools-and-box-187` | `agent-tools`, `skills`, `engine-turn-lifecycle`, `acp-engine-details`, `bot-box` | `e1cc6a290` | P846 to P869 | #184 |
| 6 | `research-workspace-backup` | [`workspace-backup`](features/workspace-backup.md) (new) | - | P870 to P883 | #187, plan #188 |
| 7 | `update-mcp-187` | `custom-mcp-servers`, `connected-apps`, `hosted-app-connections`, `security-model`, `engines-and-accounts` | `e1cc6a290` (`connected-apps` from `96ff84455`, `security-model` from `ed8cb7278`) | P884 to P895 | #189 |
| 8 | `update-brief-and-settings-187` | `automations`, `notifications`, `app-settings`, `helper-bot`, `context`, `environments-and-flags` | `e1cc6a290` | P896 to P905 | #190 |
| 9 | `update-chat-window-187` | `threads`, `bot-attachments`, `chat-apps-and-tables` | `e1cc6a290` (`threads` from `eee23ebbe`) | P906 to P922 | #191 |

- Row 1 was not in the first plan. The update to v0.1.186 did not read
  `team-board`, and its commit `c01144826` (in v0.1.186) removed the switch
  `features.teamBoard`. The leftover correction of section 3.1 became a
  full update.
- The quote of v0.1.154 in `changelog.md` stays: the release note of
  v0.1.154 on GitHub still has "Saved secrets are masked once the message
  is saved". The other leftover corrections of the update to v0.1.186 went
  to the worktrees that own their files (rows 2, 7 and 8).
- The plans of the agents estimated about 55 to 85M tokens together, much
  more than the 16 to 26M of the main session. The author chose "Approve
  all, read index.ts in ranges": a subagent reads each commit diff
  completely, and reads the changed functions of `server/index.ts` and
  other very large files in ranges, recorded as partial.
- The 5-hour limit stopped all nine agents at 13:20 on 2026-11-29. The
  author said "please stop 5 of them" (rows 3, 6, 7, 8 and 9 waited), then
  "pelase just use opus 5.5 for all worktree". The main session quit each
  agent and started it again with `claude --resume <session id> --model
  claude-opus-5-5`. After the reset at 23:00, the author chose to resume
  rows 1, 2, 4, 5 and 3, and said "after 5 worktree done please start all
  the next one". A background job resumed rows 6 to 9 when the five were
  done. Each agent resumed its workflow run, so a complete report in
  `.research/` came from the cache.
- The author said "auto accept request permission for me". The watcher
  pressed Enter on the permission prompts of the agents.
- A watcher counted an agent as finished when it was paused at the usage
  limit, and when its computer slept. The watcher now waits for an agent
  that is not paused, not at a limit and not waiting on a workflow.
- Some agents numbered their proposals from 1 in each file, and two agents
  suggested P-numbers that other rows had taken (P806 to P817). The main
  session gave the numbers. When two plan files carry one proposal, it has
  one number: P887 is in `custom-mcp-servers.md` and `connected-apps.md`,
  and `bot-coordination.md` points to P822.
- The main session checked three to five key claims of each pull request
  at `238f2c67e`, and all agree with the code. Some of them:
  1. `team-board`: the board is on for each Team Cloud, with no switch
     (`server/board/wiring.ts:49`).
  2. `assignment-runtime`: the crossed-wait check applies to one
     conversation, and its refusal is an untyped `Error`
     (`server/runtime-coordinator.ts:145-148`, `:326`).
  3. `team-export`: an import sweeps new ids after an error, not one
     transaction (`server/team-backup.ts:261-270`).
  4. `headless-server`: only SIGINT and SIGTERM stop the server cleanly
     (`server/index.ts:15209`), and a self-hosted server trusts a loopback
     caller as the owner (`server/request-auth.ts:117-120`).
  5. `bot-box`: off a Cloud home a network gate uses the system name
     lookup (`server/browser/egress/gate.ts:82-84`).
  6. `workspace-backup`: a compressed archive is refused
     (`server/workspace-backup.ts:547-550`).
  7. `automations`: the follow-up of a wait that a person set is that
     person's work only on a Cloud home (`server/index.ts:10984`).
  8. `threads`: a bot's pending room close is kept only in memory
     (`server/room-thread-close.ts:10`).
- The author chose "Merge all, then record PR" for #180 to #191. The worktrees are removed and the branches are kept.
- A sweep of the main session found that 33 research files read before
  `e1cc6a290` were not in the update to v0.1.186 and have commits that no
  update read (2 to 159 commits each, without `server/index.ts`). The
  oldest are the research files of batches 1 to 5. A catch-up batch waits
  for the author.

## Batch 16, started 2026-11-30

The author said "start the next analyzing features". No core row was open.
The main session offered the update to the newest reference, the catch-up
of the 33 older research files, both, or a wait for v0.1.188. The author
chose the update.

The reference is at commit `fa1a92378` (2026-11-30), upstream main. It is
112 commits (not merges) after the tag v0.1.187 (`238f2c67e`). v0.1.188 has
no tag and no release, so `changelog.md` gets no row in this batch. Each
agent read only `238f2c67e..fa1a92378` and described the net
`git diff 238f2c67e fa1a92378`, so a change and its revert (the splash
wording) are not recorded. A research file that was read at an older
commit names that commit in its new section and says that the commits
between it and `238f2c67e` are not read yet: they belong to the catch-up.

The main session gave each commit to exactly one worktree. It mapped the
changed files of each commit to the research files that cite them, and
left out the files that more than six research files cite (such as
`server/index.ts` and `src/locales/en.json`). Each research file was in
one worktree only. Six Orca worktrees ran at the same time, started with
`--model claude-opus-5-5`. The agents numbered their proposals UA1 to UF6,
and the main session gave the P-numbers.

| # | Worktree | Research and plan files | Commits | Proposals | Pull request |
|---|---|---|---|---|---|
| 1 | `update-memory-188` | `memory`, `session-search`, `work-digests` | 8 | P923 to P925 | #195 |
| 2 | `update-chat-window-188` | `chat-ui`, `skills`, `bot-attachments`, `notifications`, `automations`, `avatars`, `look-and-design` | 19 | P926 to P936 | #196 |
| 3 | `update-rooms-and-team-188` | `mentions`, `bot-coordination`, `threads`, `team-structure`, `team-board`, `connected-apps`, `remote-bots`, `agent-tools` | 13 | P937 to P958 | #197 |
| 4 | `update-engines-188` | `engines-and-accounts`, `acp-engine-details`, `acp-core`, `driver-contract`, `chat-driver-tool-calls`, `chat-streaming`, `recovery-and-pausing`, `turn-limits`, `approval-levels` | 18 | P959 to P969 | #198 |
| 5 | `update-safety-and-vault-188` | `safety-floor`, `security-model`, `vault-bitwarden`, `bot-box`, `file-modes-atomic-writes-redaction`, `approval-cards` | 18 | P970 to P979 | #199 |
| 6 | `update-desktop-and-cli-188` | `desktop-shell`, `headless-server`, `onboarding`, `environments-and-flags`, `localization` | 36 (22 change only locales) | P980 to P991 | #200 |

- The main session estimated 40M to 60M tokens. The agents estimated
  12M to 21M together. The six agents finished in 13 to 26 minutes, and
  the status line showed 30% of the weekly limit left at the end.
- The permission prompts of the agents were not accepted by the main
  session: the permission of batch 15 was for that batch only. No agent
  stopped on one.
- The main session checked two to four key claims of each pull request at
  `fa1a92378`, and all agree with the code. Some of them:
  1. `memory`: the journal has a 32 MiB cap and keeps 500 rows of each bot
     (`server/memory-journal.ts:49-50`).
  2. `bot-attachments`: "opens files" is a list of 9 driver kinds
     (`server/workspace.ts:16-18`).
  3. `team-structure`: a card that changes a bot checks the edit level on
     the bot that sent the card, the Chief
     (`server/host/bot-access-gate.ts:95-99`, `:133`).
  4. `engines-and-accounts`: the "unconfirmed" mark of a model list is a
     `WeakSet` (`server/startup-model-catalog.ts:84`), and
     `mergeLocalInject` returns a new object
     (`server/drivers/local-inject.ts:418`), so the mark is lost.
  5. `bot-box`: a grant with only a host reaches each path of the host
     (`server/bot-box/broker.ts:119-125`).
  6. `headless-server`: `run --export` with `--wait none` is refused
     before anything is sent (`server/headless/run.ts:173`).
- Decide first: P923 (how long `memory_changes` keeps rows), P930 ("opens
  files" as a capability flag), P951 (who may approve a card that changes
  a bot), P963 (the "unconfirmed" mark as a field), P972 (an MCP tool name
  parsed once) and P977 (a grant's upstream as a path prefix).
- The bot link (`server/bot-link/`) has no plan step. P957 and P958 are in
  `docs/plan/remote-bots.md` with a note, and wait for the author.
- Corrected after the batch, from the reports of the agents (files outside
  the batch, or owned by another worktree), each checked at `fa1a92378`:
  - `github-sign-in.md`: `setGithubToken` refuses to write over an
    unreadable Vault, and the paste of a token removes the own gh folder
    first.
  - `headless-server.md` and `engines-and-accounts.md`: the doctor check
    `secret-modes` has 12 private files.
  - `composition-root.md`: with `OMB_LAN=1` the main listener covers the
    tailnet IPv4 addresses.
  - `onboarding.md`: the lines of the email gate that `3ed8c1b0c` moved.
  - `goals.md`: `@all` or a department tag chooses the goal lead.
  - `chat-turns.md` section 9: the new sweep can remove a room speaker.
- No change needed: `approval-levels.md` already has the effect of
  `64bdbcdf4` (section 3.4, rule 1). `approval-cards.md` and
  `app-settings.md` cite the moved files only in their records of what was
  read at their read commit.
- Not done yet: `changelog.md` can record the three bot-box fixes and the
  Vault fix of the problem "A file written over after a failed read" when
  v0.1.188 is released.
- The author merged #195 to #201.
- The worktrees are removed and the branches are kept.

## Batch 17, started 2026-12-01

The author said "start new analyzing features". No core row was open, and
the reference had published v0.1.190 that day. The main session offered the
update to v0.1.190, the catch-up of the 33 older research files, both, or
the update to upstream main. The author chose the update to v0.1.190, with
all worktrees at the same time. After the nine worktrees were made, the
author said "keep all the worktrees but just start 5 of them to analyze".
The other four started on 2026-12-02, when the author said "start the
remaining worktree".

The reference is at commit `54a74441f`, the tag v0.1.190 (2026-12-01). It
is 370 commits (not merges) after `fa1a92378`, where batch 16 stopped. Five
of them change only `enterprise/` and are not read, so 365 commits have an
owner. v0.1.188 and v0.1.189 have release merges and no tag and no release.
The five commits after the tag (Skill Burger desktop replay and others) are
not read. Each agent described the net `git diff fa1a92378 54a74441f`, so a
change and its revert in the range are not recorded.

The main session mapped the changed files of each commit to the research
files that cite them, and left out the files that more than six research
files cite. It grouped the 67 research files that the range changes into
nine worktrees by theme, and gave each commit to the worktree with most of
its research files. 83 commits cited no research file; the main session
gave them by path (Boat sign-in to the engines, published pages and email
drafts to the tools, locale-only and size-only commits of `server/index.ts`
to the desktop). 209 commits change files that research files of more than
one worktree cite. So each worktree also had an "also read" list: the
commits that other worktrees own and that change files its research files
cite, of which it read only those files. Each research file was in one
worktree only. The leftovers of batch 16 went to the worktree that owns
each file. The agents numbered their proposals VA1 to VI9, and the main
session gave the P-numbers.

| # | Worktree | Research and plan files | Owned commits | Proposals | Pull request |
|---|---|---|---|---|---|
| 1 | `update-memory-and-helpers-190` | `memory`, `session-search`, `context`, `helper-bot`, `tool-selection`, `usage-and-budgets` (`work-digests` not changed) | 20 | P1170 to P1179 | #208 |
| 2 | `update-chat-window-190` | `chat-ui`, `chat-turns`, `chat-apps-and-tables`, `chat-widgets-and-proposals`, `bot-attachments`, `queue-and-steer`, `look-and-design`, `avatars`, `sidebar-and-departments` (`mascot` not changed) | 60 | P1097 to P1129 | #206 |
| 3 | `update-rooms-and-team-190` | `mentions`, `threads`, `bot-coordination`, `team-structure`, `team-board`, `goals`, `assignment-runtime`, `bot-contact-cards`, `remote-bots`, `chat-and-teams-site`, `team-export`, `question-cards` | 42 | P1130 to P1169 | #207 |
| 4 | `update-acp-engines-190` | `acp-core`, `acp-adapter`, `acp-engine-details`, `driver-contract`, `engine-process-lifecycle`, `engine-turn-lifecycle` | 39 | P1197 to P1225 | #210 |
| 5 | `update-chat-engines-and-accounts-190` | `engines-and-accounts`, `chat-streaming`, `chat-driver-tool-calls`, `harness-upgrades` (new plan file), `recovery-and-pausing`, `turn-limits`, `github-sign-in` | 34 | P992 to P1028 | #203 |
| 6 | `update-tools-and-apps-190` | `agent-tools`, `skills`, `custom-mcp-servers`, `connected-apps`, `hosted-app-connections` | 47 | P1029 to P1058 | #204 |
| 7 | `update-safety-190` | `security-model`, `write-only-secrets`, `file-modes-atomic-writes-redaction`, `bot-box`, `vault-bitwarden`, `approval-cards`, `approval-levels`, `newer-config-unavailable` (`safety-floor` not changed) | 23 | P1180 to P1196 | #209 |
| 8 | `update-automations-and-settings-190` | `automations`, `notifications`, `app-settings`, `bot-settings-ui`, `bot-profile`, `environments-and-flags` | 50 | P1059 to P1096 | #205 |
| 9 | `update-desktop-and-store-190` | `desktop-shell`, `headless-server`, `onboarding`, `localization`, `store-and-data-format`, `composition-root`, `event-bus-fold`, `workspace-backup` | 50 | P1226 to P1234 | #211 |

- The main session estimated 50M to 85M tokens for the nine. The five that
  started first estimated 31M to 51M together, and the author chose
  "Approve as proposed". The last four estimated about 33M to 55M. The
  first five ran for about 11.5 hours by their clocks, and the computer
  slept for part of that time. They used the weekly limit down to 1%, and the last four started
  after its reset.
- `server/pages/` (the "Only you" published pages) is in `agent-tools.md`
  next to `publish_page`. The row "Published apps" (`published-apps.md`)
  stays open; the report of row 6 says what its full research needs. Boat
  sign-in is a new part of `engines-and-accounts.md`.
- The batch 16 note that `chat-turns.md` section 9 is wrong was not
  correct, and #202 had applied it. `forgetStaleSpeakers` keeps a speaker
  while its bot is busy (`server/host/room-speaker.ts:30`), and the room
  activity stays `working` until the release runs. Section 9 now gives
  these reasons, and P1108 proposes the fix. The merge of `main` into
  #203, #206 and #211 kept the text of batch 17 where #202 changed the same
  lines, and kept the gh-folder fact of #202 in `github-sign-in.md`.
- The Skill tool did not list `anthropic-skills:asd-ste100` in the
  worktrees. The agents read its `SKILL.md` or put its rules in the brief
  of each writer.
- The agent of row 6 asked to edit a cached tool result under
  `~/.claude/projects`. The author chose to decline it, and the agent was
  told to work on copies in `.research/`. The agent then added a note to
  `MEMORY.md`; the main session removed it, because only the main session
  changes that file.
- The terminal of an agent shows only its last screen. Each agent wrote
  its final report to `.research/final-report.md` when the main session
  asked. The watcher took an agent with an open workflow panel, or one
  that waited on a background agent, as finished; it now reads those
  screens as busy.
- The main session checked two to four key claims of each pull request at
  `54a74441f`, and all agree with the code. Some of them:
  1. `engines-and-accounts`: with Boat sign-in off, the callback answers
     404 (`server/boat-sign-in-host.ts:93`, `:98`).
  2. `agent-tools`: the publish result is the only text that tells the
     bot a page is owner-only (`server/pages/publisher.ts:196-197`).
  3. `automations`: the GitHub door reads the body before authentication,
     and a bad signature records no attempt
     (`server/webhook-ingress.ts:136`, `:148`).
  4. `assignment-runtime`: a stop with no cause counts as the person's
     Stop (`server/runtime-coordinator.ts:501`).
  5. `helper-bot`: `threadTitles.model` is used before the helper check
     (`server/side-jobs.ts:317-323`).
  6. `security-model`: the config route refuses the Boat sign-in mark as a
     key (`server/routes/config.ts:295`).
  7. `acp-engine-details`: Antigravity restarts its engine when the tools
     of a conversation change (`server/drivers/antigravity.ts:204`,
     `server/drivers/acp/core.ts:422-423`).
  8. `headless-server`: the event socket needs a cookie session, a
     same-origin Origin header and a live session
     (`server/routes/event-feed.ts:31-33`).
- Decide first: P992 (no provider token in the start environment), P1060
  (where a webhook secret that must be used again is kept), P1102 (each
  change to a page record checks the owning bot), P1146 (the cause of a
  stop as a typed value), P1178 (no background text to another engine when
  the helper model is off), P1180 (a store that cannot read its file
  refuses writes), P1197 (policy facts of an ACP card from the request
  alone) and P1226 (one PATH rule for the service).
- P1040 (row 6) and P1008 (row 5) both come from the Codex home that is
  not linked (`9a8edf9b2`, `19250eabb`). Decide them together.
- Not corrected yet, from the reports of the agents:
  - Each report lists changes for files that other worktrees own. Most of
    them were in the "also read" list of the owner, but the main session
    did not compare each one. A follow-up pull request compares them, as
    #202 did for batch 16.
  - `connected-apps.md` sections 3.8 and 3.9 do not have the Gmail draft
    card (`778262b8f`, `POST /api/email-draft`). Row 8 owned and read the
    commit; row 6 owns the file.
  - A failed read of the browser cookie jar gives `[]`, and the next
    snapshot writes over the jar (`server/browser/chrome/cookie-jar.ts:85-114`).
    It is a case of "A file written over after a failed read" in
    `changelog.md` section 5, with no release text yet.
  - Changes added and reversed inside the range are not in `changelog.md`
    section 6: the "tools left out" work (reverted by `5e834000d`), the
    WebSocket feed as the only transport (`087b3a950` to `ac8d1760c`) and
    the Codex notice on Windows (`9a8edf9b2`, removed by `19250eabb`).
- The worktrees are removed and the branches are kept.
- The catch-up of the 33 older research files still waits for the author.

## Batch 18, started 2026-12-02

The author asked what the latest release of the reference brings, then said
"plan batch 18 for v0.1.192". The first plan had four worktrees for all 26
commits (8M to 16M tokens). The author said "just focus on the backend plan
again focus on core dont care about much about ui", which is now a rule for
all batches (`MEMORY.md`, 2026-12-02). The author approved the two
worktrees of the backend plan and said "start 1".

The reference is at commit `b73c43d5e`, the tag v0.1.192 (2026-12-01). It
is 26 commits (not merges) after `54a74441f`, where batch 17 stopped, and
none changes `enterprise/`. v0.1.191 has a release merge and no tag and no
release. The range has the five commits after the tag v0.1.190 that batch
17 did not read. The ten commits after v0.1.192 (team departments, the Cua
Driver 0.63.3) are not read.

The main session listed the backend files of each commit (`server/`,
`cloudflare/composio-broker/`, `relay/`, no tests): about 900 changed
lines. It mapped them to the research files that cite them, and grouped
the files by the steps of the plan.

| # | Worktree | Steps | Research and plan files | Owned commits | Proposals | Pull request |
|---|---|---|---|---|---|---|
| 1 | `update-core-settings-and-store-192` | 5, 6, 7, 8 | `turn-limits`, `chat-driver-tool-calls`, `app-settings`, `environments-and-flags`, `newer-config-unavailable`, `write-only-secrets`, `file-modes-atomic-writes-redaction`, `store-and-data-format`, `composition-root`, `headless-server`, `security-model` | `801c1ff7f` (`maxTurnToolCalls` and config), `cf7237a2c` (server part), `0e546223d`, `173f6235e`, `665f06f63`, `fca6bf9f7`, `49fea0d26`, `8017cc84d` | P1235, P1236 | #213 |
| 2 | `update-team-tools-and-apps-192` | 11, 12, 14, 16 | `skills`, `team-structure`, `agent-tools`, `connected-apps`, `chat-apps-and-tables`, `bot-attachments`, `threads` | `801c1ff7f` (`teammateSkills`), `e9ab2c9a7`, `fed50f025` (server part), `71e14fadd`, `09cc1bf48` (server part), `b3c00671d` | P1237 to P1243 | #214 |

- The estimate is 1.5M to 2.5M tokens for each worktree, 3M to 5M in total.
  The agent of row 1 estimated 1.9M to 2.2M.
- Row 1 started on Fable 5.2, the default of the agent. The author said
  "wait use opus 5.5". The agent stopped its workflow after about 1.5
  minutes, the session changed to Opus 5.5 with `/model`, and the three
  readers started again on Opus 5.5 from their kept reports. Row 2 starts
  with `--model claude-opus-5-5`.
- Row 2 started on 2026-12-03 with `orca agent launch --model claude-opus-5-5`, after the author said "continue 2 worktrees". Row 1 had stopped at the usage limit with 4 of 11 files done, and finished after the reset.
- The main session gives the P-numbers from P1235.
- Commits with no reader, and why:
  - The desktop pairing screen (`0fc5d3173`, `267b6ec24`) and the menu
    part of `cf7237a2c`: Electron and UI only.
  - Skill Burger replay (`9c1c3062a`): saved steps and computer use are
    "not planned" in `reference-features.md`.
  - Shorter sample app names, and samples on Team Clouds (`66687f49f`):
    the row "Published apps" is open and not in the plan.
  - UI only: the thread pill (`139ddb978`), menus open on press
    (`7ed611639`), a chat switch in one frame (`5b4db98d9`), stream pacing
    and the mascot (`63bb251af`), the chat header (`dafd2f446`), the
    composer cutout (`5c15bcfde`), the selectors of the OpenAI-compatible
    server lists (`d409a8121`), and two test commits (`2032c3c58`,
    `a6a717886`).
- Row 2 used P1237 to P1241, P1242 (its VB10) and P1243 (its VB20).
- The main session checked seven key claims of row 1 and six of row 2 at
  `b73c43d5e`, and all agree with the code. Some of them:
  1. `turn-limits`: the chat loop reads `maxTurnToolCalls` once a turn
     (`server/drivers/openai-chat.ts:533`, `:738`), 10 to 1000, default 200
     (`server/config-switches.ts:12-14`).
  2. `store-and-data-format`: `cache_size = -16384` is the sixth pragma
     (`server/message-db.ts:51`). A replaced connection prepares its own
     statement (`:162-165`).
  3. `environments-and-flags`: the reload route refuses with 403 any
     caller but the desktop app (`server/routes/config-reload.ts:24`).
  4. `team-structure`: `teammateSkills` "off" refuses before the check of
     the changes, and "ask" always gives the card
     (`server/host/teammate-skills-host.ts:152-159`).
  5. `skills`: the all-bots path of `skill_manage` does not read the
     setting (`server/index.ts:13382-13386`).
  6. `connected-apps`: `authorize` reads the held session before it lists
     the accounts (`cloudflare/composio-broker/src/index.ts:712-714`).
     `09cc1bf48` ran both at the same time, and `b3c00671d` put the order
     back the same day. No tag has the fault.
- Decide first: P1238 (only the person can change a setting that limits
  the authority of a bot), P1243 (one user id for the account list, the
  plan and the link) and P1236 (a log line names a bad value's field, not
  the value).
- Not corrected yet, from the reports of the agents:
  - Each report lists facts for research files that no worktree of this
    batch owns: `bot-box`, `bot-coordination`, `automations`, `avatars`,
    `desktop-shell`, `assignment-runtime`, and the files that cite
    `server/index.ts` after line 1407 at `54a74441f` (4 lines lower).
  - Two changes were reversed on the same day, for `changelog.md`
    section 6: `09cc1bf48` by `b3c00671d`, and the page rule of
    `fed50f025` by `71e14fadd`.
  - Reader 2 of row 1 lists 13 citations that do not fit their declared
    commit, for example `docs/plan/security-model.md:149`.
- The worktrees are removed and the branches are kept.

## Batch 19, started 2026-12-03

The author said "start analyze remaining features". The main session
offered three kinds of work: the update to v0.1.193, new rows of the group
"no" with backend core, and the catch-up of the 33 older research files.
The author chose the update and the new rows. The estimate of all nine
worktrees was 21M to 31M tokens, so the main session offered cheaper plans.
The author chose "Updates first, rows later": wave 1 is the five update
worktrees, and wave 2 is the four new rows. The author approved the five
plans of wave 1 together. The status line showed 81% of the weekly limit
left at the start.

The reference is at commit `eb9059671`, the tag v0.1.193 (2026-12-03). It
is 123 commits (not merges) after `b73c43d5e`, where batch 18 stopped. No
commit of the range changes `enterprise/`. 80 commits change backend files
(`server/`, `cloudflare/composio-broker/`, `relay/`, `shared/`, no tests and
no catalog goldens): about 6,800 changed lines. The commits after the tag
are not read. Each prompt names the range `b73c43d5e..eb9059671` and tells
the agent not to read older commits, so that the catch-up stays separate.
`server/data-format-released.json` changes only its version: `writes` and
`reads` stay at 2.

The main session mapped the changed files of each commit to the research
files that cite them. It left out `server/index.ts`, the test helpers and
the files that more than six research files cite. It gave each commit to
the worktree with most of its research files, and corrected some by hand.
Each worktree also has an "also read" list: the files of commits that
other worktrees own and that its research files cite. Each research file
is in one worktree only. Four "train" commits merge many contributor fixes
(`52e796a492` Z1, `c08ab31bbb` Y1, `fae1b3d895` Y2, `04f2f824b5` Y3). Each
worktree reads only the files of a train that its research files cite, and
the owner of a train reads its other backend files too. The agents number
their proposals WA1 to WE*n*. The main session gives the P-numbers from
P1244. All agents run on Opus 5.5 (`--model claude-opus-5-5`), with four
subagents each.

| # | Worktree | Research and plan files | Owned commits | Estimate of the agent | Proposals | Pull request |
|---|---|---|---|---|---|---|
| 1 | `update-engines-193` | `engines-and-accounts`, `acp-engine-details`, `acp-adapter`, `acp-core`, `recovery-and-pausing`, `harness-upgrades`, `tool-selection`, `chat-streaming`, `chat-driver-tool-calls`, `engine-turn-lifecycle`, `engine-process-lifecycle`, `driver-contract`, `usage-and-budgets` | 22: Antigravity, Gemini, Kimi, the ChatGPT plan, limits, retry, OpenRouter, llama.cpp, Sonnet 5.5, Z1, Y3 | 15M to 25M input, with cache reads; it used about 1M | P1319 to P1336 | #220 |
| 2 | `update-box-and-server-193` | `bot-box`, `headless-server`, `security-model`, `store-and-data-format`, `assignment-runtime`, `chat-turns`, `threads`, `queue-and-steer`, `write-only-secrets`, `file-modes-atomic-writes-redaction`, `environments-and-flags`, `workspace-backup`, `context` | 5: the sandbox on by default (`3ef5c5b61e`), Y1, the stored thread key order, `send` and `wait`, the version | 4M to 6M | P1256 to P1271 | #217 |
| 3 | `update-team-193` | `team-structure`, `sidebar-and-departments`, `chat-and-teams-site`, `mentions`, `remote-bots`, `helper-bot`, `team-board`, `bot-coordination` | 7: the people of each department (`a2a929da57`), the people list is the access (`81bd2fee98`), team mode (`6a6b2e588c`), four mention and review fixes | 10M to 17M input, with cache reads | P1272 to P1293 | #218 |
| 4 | `update-routines-193` | `automations`, `notifications`, `question-cards`, `goals`, `work-digests` | 18: routines, automation reports, Today, person waits, check-backs | 3M to 5M; it used about 1.4M | P1244 to P1255 | #216 |
| 5 | `update-apps-mcp-memory-193` | `connected-apps`, `custom-mcp-servers`, `memory`, `chat-widgets-and-proposals`, `agent-tools`, `bot-settings-ui`, `app-settings`, `hosted-app-connections`, `skills`, `bot-attachments`, `approval-cards`, `approval-levels` | 15: the own Composio project, MCP (the recheck wait, OAuth, Entra ID), the draft block, the library files, the memory note, the phone photo, Y2 | 10M to 15M input, with cache reads | P1294 to P1318 | #219 |

Wave 2: four new rows of the group "no". The author approved all four plans
(2026-12-04), and allowed `research-bot-api` to read the two `scripts/`
files of the MCP server. Each worktree is removed. Its branch stays.

| # | Worktree | New research file | Rows | Commits | Estimate | Checks | Proposals | Pull request |
|---|---|---|---|---|---|---|---|---|
| 6 | `research-bot-api` | `bot-api` (857 lines), `mcp-server` (693 lines) | `bot-api.md`, `mcp-server.md` | - | 0.9M to 1.5M | 5 of 5 match | P1371 to P1383, P1384 to P1394 | #225 |
| 7 | `research-guarded-requests` | `guarded-requests` (942 lines) | `verification/guarded-messages.md`, `verification/external-runtime.md`, loopback trust (`verification/shared-workspace-trust.md`). It wrote only its new file. Its facts for `security-model` and `headless-server` are in its plan file | - | 0.7M to 1.0M | 5 of 5 match | P1346 to P1352 | #223 |
| 8 | `research-decision-model` | `decision-model` (1,304 lines) | `decision-model.md` | `0f18213df8` (OpenAI Decisions with no `stream`) | 0.8M to 1.2M | 4 of 4 match | P1353 to P1370 | #224 |
| 9 | `research-image-generation` | `image-generation` (931 lines) | `image-generation.md` | - | 0.5M to 0.75M | 4 of 4 match | P1337 to P1345 | #222 |

The weekly limit showed 68% left at the start of wave 2. The next free
number is P1395.

- This record adds the rows of v0.1.192 and v0.1.193 to `changelog.md`.
  Batch 18 did not add the row of v0.1.192. A script compared each new
  quote with the release text.
- Commits with a backend file and no reader, and why:
  - Calls and voice (`58c75a080b`, `2ed0b45a67`, `de1e3822eb`): voice is
    "not planned".
  - The Cua Driver 0.63.3 (`4c16d70054`): computer use is "not planned".
  - The Browsing chip of the Team map (`eb14e78278`, `bf803466e7`,
    `5f8a8fa8fe`): the bot browser is "not planned".
  - Skill Burger (`e5a5bee2b0`): saved steps are "not planned".
  - The catalog goldens (`09d4651b8b`, `38e3c083fa`), the rebuild of
    `app-host.html` (`14045d66fe`) and a test fix (`6ccb8a9922`).
- Commits with no backend file (43), one line each:
  - The performance of the UI: `081eba5dd8`, `b55e1caf9d`, `c299e59d6a`,
    `b210c07d0e`.
  - The chat window: the file-type icons (`0951e7db58`, `b3b13bc4a5`), the
    Cite card (`21f572b1ed`, `8a5b5267ec`, `b054ded459`), code blocks
    (`85400c8eb8`, `92f0679f84`), the reply quote (`a9818b348e`), the
    message menu (`eeccab24bb`), the mascot bubble (`60ca5bc3d2`).
  - The browser panel: `214c33af43`, `2ae0f3a012`, `8265778def`,
    `e53894f662`, and the tests `0f279e3d12`, `ac4fe73673`, `c06d429680`.
  - The Team map Browsing chip: `5d46adcfcd`, `dcbcd29862`, `e33e7f2343`,
    `e41d8881ff`.
  - The Simple threads menu: `7aa2ccf4be`, and the tests `57ed407ae6`,
    `7202905a4a`.
  - Lending in the tray: `8136c8cbe4`, `8292cc6860`, and its strings
    `6230415954`.
  - The Cloud offer popup (`d79804b0dd`), the voice settings
    (`b230550b24`), the licence key of the Server plan (`682a4aa060`).
  - Tests, CI and documents: `5f32eded93`, `886095aa4f`, `9c3899015c`,
    `c002f10b39`, `e155063fe3`, `e76e23ddec`, `9d98f990fa`, `d6816f352a`,
    `86272e07a0`.
- Row 4 numbered WD1 to WD17. Four subjects were in more than one plan
  file, and each got one P-number: P1244 (the "posted" mark of a run),
  P1246 (the refusal of an event for unfinished runs), P1247 (a routine
  question waits on the person) and P1250 (what waits on the person). The
  main session checked six claims of row 4 at `eb9059671`, and all agree
  with the code. One of them: the room-post limit calls `keepReply` and
  refuses with 429 (`server/index.ts:13722-13723`).
- Row 2 numbered WB1 to WB60 with gaps, and WB44 and WB46 only pointed
  to WB21 and WB23 in other plan files. So P1260 and P1262 are each in two
  plan files. The main session checked four claims of row 2 at
  `eb9059671`, and all agree with the code. One of them: a task create
  with a known send id returns the existing task
  (`server/routes/tasks.ts:212-218`).
- The main session checked five claims of row 3 at `eb9059671`, and all
  agree with the code. One of them: `appsFromCreator` compares the owner
  and the audience of both bots (`server/inherited-apps.ts:24-25`).
- The main session checked four claims of row 5 at `eb9059671`, and all
  agree with the code. One of them: a turn waits at most 20 s for the
  recheck of a server left out for timeouts (`server/mcp-health.ts:24`,
  `:141-152`). Two readers of row 5 opened `src/lib/citations.ts`, which
  is outside the backend rule.
- The main session checked four claims of row 1 at `eb9059671`, and all
  agree with the code. One of them: an Antigravity runtime below 1.5.1 is
  refused (`server/drivers/antigravity-acp.ts:541`). The watcher saw row 1
  as idle while a background subagent of its agent still wrote a file. It
  now also counts a background subagent as busy.
- The worktrees of wave 1 are removed and the branches are kept. The
  status line showed 68% of the weekly limit left at the end of wave 1.
- Still open from batch 18: the facts for `bot-box`, `bot-coordination`,
  `automations`, `avatars`, `desktop-shell` and `assignment-runtime` in
  the range `54a74441f..b73c43d5e`, the same-day reversals for
  `changelog.md` section 6, and the 13 citations that do not fit their
  commit. The catch-up of the 33 older research files still waits for the
  author.


## Batch 20, started 2026-12-05

The author asked to check the new releases for new features, then said
"update the lasest new change features to mine analyze and update it".
The reference published v0.1.194 and v0.1.195 after batch 19. The main
session pinned the clone at the tag v0.1.195 (`26a102f16`, 2026-12-04)
with `scripts/reference.sh v0.1.195`, and moved the `main` of the fork of
the author forward to the `main` of the original project. The author chose
two waves of four worktrees. The status line showed 96% of the weekly
limit left at the start and 71% at the end.

The range is `eb9059671..26a102f16`: 336 commits (not merges). No commit
changes `enterprise/`. 174 commits change backend files (`server/`,
`shared/`, `relay/`, `cloudflare/composio-broker/`, no tests and no
catalog goldens), about 29,500 changed lines: about four times batch 19.
`server/data-format-released.json` changes only its version: `writes`
and `reads` stay at 2.

The main session mapped the changed files of each commit to the research
files that cite them, as in batch 19, and chose the owner of most
commits by hand. Each prompt names the range and an "also read" list. All
agents ran on Opus 5.5, with four subagents each. The agents numbered
their proposals XA1 to XH*n*. The main session gave the P-numbers from
P1395.

| # | Worktree | Research and plan files | Owned commits | Estimate of the agent | Checks | Proposals | Pull request |
|---|---|---|---|---|---|---|---|
| 1 | `update-engines-claude-195` | `engine-turn-lifecycle`, `engine-process-lifecycle`, `harness-upgrades`, `question-cards`, `usage-and-budgets`, `recovery-and-pausing`, `decision-model`, `turn-limits`, `chat-streaming`, `chat-driver-tool-calls` | 14: Claude on the Agent SDK, the Stop that interrupts first, the sign-in and the limit of each person, local models | 13M to 27M | 4 of 4 match | P1395 to P1422 | #226 |
| 2 | `update-engines-sdk-195` | `engines-and-accounts`, `acp-adapter`, `acp-core`, `acp-engine-details`, `driver-contract` | 16: two ACP engines removed, the SDK coding engine, MiniMax, Antigravity | 1.5M; it used about 1.7M | 4 of 4 match | P1423 to P1441 | #227 |
| 3 | `update-team-195` | `team-structure`, `sidebar-and-departments`, `chat-and-teams-site`, `mentions`, `bot-coordination`, `team-board`, `threads`, `assignment-runtime`, `helper-bot`, `remote-bots`, `bot-profile`, `bot-contact-cards` | 19: the Chiefs, the department bridge, the rules of the admin portal, the split of `link.ts` | none given | 4 of 4 match | P1442 to P1458 | #228 |
| 4 | `update-skills-memory-195` | `skills`, `memory`, `onboarding`, `team-export`, `bot-settings-ui`, `chat-apps-and-tables` | 29: the rename and the rollback of the skills library, the rule of a task, the forget of team memory, the move import | 8M to 15M | 4 of 4 match | P1459 to P1465 (`skills`), P1564 to P1577 (the other five files) | #229 |
| 5 | `update-turns-routines-195` | `chat-turns`, `queue-and-steer`, `context`, `automations`, `notifications`, `work-digests`, `goals`, `session-search` | 13: `/btw`, routines on the lent computer, the stall fix | 10M to 15M | 4 of 4 match | P1466 to P1480 | #230 |
| 6 | `update-apps-mcp-195` | `connected-apps`, `hosted-app-connections`, `custom-mcp-servers`, `tool-selection`, `agent-tools`, `mcp-server`, `bot-api`, `bot-attachments`, `chat-widgets-and-proposals`, `approval-cards`, `approval-levels`, `vault-bitwarden`, `github-sign-in` | 31: 100 MCP servers, tool search, the hosted MCP link, connections and role tiers | 12M to 20M | 4 of 4 match | P1481 to P1506 | #231 |
| 7 | `update-images-195` | `image-generation`, `avatars`, `look-and-design` | 7: images, clips and voiceovers, the base style of bot pages | 2.5M to 4.5M; the readers used about 0.8M | 4 of 4 match | P1507 to P1531 | #232 |
| 8 | `update-server-195` | `headless-server`, `security-model`, `guarded-requests`, `bot-box`, `write-only-secrets`, `file-modes-atomic-writes-redaction`, `environments-and-flags`, `app-settings`, `composition-root`, `store-and-data-format`, `event-bus-fold`, `workspace-backup`, `localization`, `newer-config-unavailable` | 41: the Rust relay binary, the SQLite store reversal, the office network, privacy, the share link, an own server | 4M to 7M | 5 of 5 match | P1532 to P1563 | #233 |

The skills-memory agent numbered the proposals of each file from 1. The
main session first gave them the same P-numbers, then gave the proposals
of `memory`, `onboarding`, `bot-settings-ui`, `chat-apps-and-tables` and
`team-export` the numbers P1564 to P1577 (a second commit in #229). The
next free number is P1578.

- What went wrong, and what to do next time:
  - The computer slept two times. The first time, the network failed and
    four workflows ended before a reader finished. The leads restarted
    the readers from their reports in `.research/`. Keep the computer
    awake during a batch (`caffeinate -i`).
  - A restart of a workflow can ask to edit the saved workflow script.
    That prompt is outside the worktree, and only the author can answer
    it. The server worktree waited about an hour on it.
  - The team agent started its workflow before an approval was visible.
    The prompt of the first wave also left out the path of the
    `asd-ste100` skill, so four agents applied its rules by hand. The
    second wave had the path.
  - A path-limited `git log` simplifies the history of merges and hides
    commits. The map of this batch missed three backend commits
    (`17eb01a658`, `788b599d2a`, `d41cd08f9c`: the refusals of the request
    gate become user-error keys). The main session read them and added
    them to `localization.md` in #233. Map the commits of a batch with
    `git log --full-history`.
  - When the main session gave the P-numbers, a script removed the
    sentence "The main session gives the P-numbers" and broke some
    sentences. The main session restored them from the transcripts of the
    agents and by hand. That sentence is the usual first line of a
    section of new proposals: do not remove it.
- Three reversals inside v0.1.194, from the git history, not the release
  note, are in section 6 of `changelog.md`: the SQLite registry store
  (`947bc286c6`, dropped by `c986ae827f` and `f1c7c14a8f`), the hosted MCP
  link and its task hand-off (removed by `32c9432277`, back 12 minutes
  later by `3a1718652b`), and the usage read of the SDK coding engine
  (`cf593b08db`, removed by `1851bae26a`).
- This record adds the rows of v0.1.194 and v0.1.195 to `changelog.md`. A
  script compared each new quote with the release text.
- Findings that the author can want to see first:
  - At Ask, the SDK coding engine runs as at Auto, with no card (P1427).
  - On a self-hosted server with the default loopback trust, a local
    caller with no session can write a routine prompt that runs on the
    lent computer after the owner turns it on (`automations`,
    `server/request-auth.ts:126`).
  - The hosted MCP link is a key with no lifetime: anyone with the
    address can start 30 unattended turns of the main bot an hour
    (`server/grok-move-mcp.ts:102`).
  - When images are off for a bot, it can still make paid clips and
    voiceovers (`server/drivers/agents-tool-groups.ts:36`).
  - The licences of 26 crates of the Rust relay are not checked yet.
- Commits with a backend file and no reader, and why: the voice and calls
  commit (`b589990a92`, voice is "not planned") and the browser takeover
  on phones (`ca6f01af7f`, the bot browser is "not planned").
- The agents left facts of v0.1.194 and v0.1.195 for files outside their
  worktrees in the "For other files" parts of their reports, for example
  the "Main" thread name for `threads`, the 15-minute ask timeout for
  `question-cards`, the daily image cap for `image-generation` and the
  backup that leaves out the key of the hosted link for
  `workspace-backup`. They are not applied yet. The 32 reports are in
  `.research/batch-20/` of the main checkout, which git ignores.
- Commits with no backend file (162), one group each:
  - Translations and locale hashes (34): `43bbe29000`, `ba74f5960d`, `448908c802`, `e58cc8f120`, `23a0943e05`, `8b5494376f`, `391710feeb`, `b4ec7b5db1`, `3cc1956ca5`, `2a664f5859`, `380b694c6a`, `c92ca8a547`, `a480bdabdb`, `c7a9f33d8c`, `3434b3791a`, `c50b8247ff`, `151fb75b13`, `9668630675`, `60bf3cfaf5`, `408c71d2f2`, `7e30dc7837`, `0e3aa0981a`, `3210a0d040`, `4398b552c7`, `eff939a5a9`, `f45a32ca61`, `e1dc69f6d3`, `eb413c0a1c`, `625c7fb208`, `1558f4dba1`, `76b5382b2a`, `7b885c5934`, `2cc8ebdb4d`, `c379da591d`.
  - Tests, CI and lint (28): `0239cf0154`, `31bd47474e`, `c1282657cc`, `c6f126f0ad`, `325c5c843e`, `97aec2d1ba`, `1ce85884b9`, `912bc1024c`, `f2648af335`, `6c12701656`, `0d06ee694d`, `897684ee79`, `0fffcee188`, `b58e83cf4c`, `2d95c57d17`, `506c5643bc`, `fbf4614a93`, `25b0b8f3ae`, `45e739330f`, `af91af4951`, `5e27129bb8`, `cd2340b682`, `84c5c296e4`, `024e5fe8aa`, `54c5d895cf`, `10341d199a`, `3300798bb3`, `215dc28407`.
  - Documents (7): `210b4f5da2`, `2db17bb347`, `d2f9594dd1`, `7e5377d890`, `48dc5c6dfa`, `ae23bc5ed4`, `b1f56049aa`.
  - The move from the other bot product and its connector (UI and tests) (14): `1a1a550d9e`, `e09fb4bc5f`, `a5263ddbbe`, `aeb31a03e7`, `03d26d68fd`, `4fea801196`, `c82de80c7b`, `eb952c4d8b`, `b82029523a`, `ccaf62fc11`, `fbb68beb6b`, `e354ec6b77`, `814a4efe14`, `ab87981863`.
  - The setup of an own server, places and devices (UI) (20): `43c0bbd86c`, `43f406954b`, `c491272468`, `96035c39d5`, `e2be633870`, `aa55beb79d`, `14d01fe456`, `3e176b37a7`, `437d6268b8`, `2dbdb7cd45`, `d048268ff2`, `ad3ac6df6c`, `ae1ad9e606`, `5b53d8c435`, `c5ddf3c1de`, `b13ea73dcc`, `932d251ae1`, `899faa92d8`, `779bc9e51a`, `07294644c8`.
  - Team mode screens (5): `06eae58b36`, `24e7f2d596`, `f949674fa0`, `d1e73fb29f`, `ef1145d404`.
  - Engines in the app (UI, packaging, box environment) (7): `6f81961128`, `b33f26d6c3`, `065e14c081`, `60dbe69d73`, `2490ddc736`, `31836231ad`, `a50d07a9ac`.
  - The chat window, the bot panel, the rail and other UI (47): `9e4ffbde51`, `9b789e2b22`, `ef27c14206`, `82fcaa0645`, `78acca5f95`, `960606e3b9`, `deaf09028b`, `f3a36d67fe`, `f7c2fa4c20`, `9b36bf4e67`, `9b36eab6c7`, `e61074dabe`, `08d7348a2d`, `259be7df18`, `652ac3c498`, `e8c794ac1b`, `f90c78ff5c`, `8e3ced90f5`, `cf81cbcee1`, `ca4ead9428`, `b561009be1`, `69664f3e17`, `100dffdedc`, `210719bf04`, `ec4d5f41e0`, `b235ed91bf`, `c6163263b8`, `0dc408a860`, `0633c31341`, `42fbbdf1ae`, `8bb2c3f50d`, `47446bbb2e`, `65960e0f1f`, `5b0eafa2d2`, `5a9be3878e`, `01c4cbdc48`, `a7a425775c`, `7297b155fc`, `cd834b072f`, `af01815579`, `f510af95f1`, `ba49ed41c2`, `b9e731376d`, `5fbb7c108a`, `72606b1695`, `dec1058d79`, `47977b7a7b`.
- The worktrees stay until their pull requests are merged.

## Batch 21, started 2026-12-06

The author asked what is new in the next releases of the reference, then
said "yes plesaes" to the plan of batch 21 and "approved and go" to the
three plans of the agents. The reference published v0.1.196 and v0.1.197
after batch 20. The main session pinned the clone at the tag v0.1.197
(`2bd09a761d`, 2026-12-05). `scripts/reference.sh` fetches only `main`, so
the main session first ran `git -C ../OpenMausBot fetch upstream --tags`.
The status line showed 71% of the weekly limit left at the start and 68%
at the end. `caffeinate -i` kept the computer awake.

The range is `26a102f16..2bd09a761d`: 44 commits (not merges). No commit
changes `enterprise/`. `server/data-format-released.json` changes only
its version: `writes` and `reads` stay at 2.

- **The tag v0.1.195 is not an ancestor of v0.1.197.** It is on a release
  branch. Six commits of the range are main-branch copies of commits in
  v0.1.195, with the same patch id: `f9b3325ee9` (the tag commit
  `26a102f16a`), `a89d999061`, `1ca0a49c70`, `fc4d15f3ee`, `f04486c6e3`
  and `61c2ebf2ef`. The new work is 38 commits. Next time, compare the
  patch ids (`git patch-id --stable`) of `<new>..<old>` and `<old>..<new>`
  before the map. The store agent found this.

The main session mapped the changed backend files of each commit to the
research files that cite them, and gave each worktree the files that no
research file cited ("also read"). Each prompt names the range,
`--full-history`, the path of the `asd-ste100` skill and "wait for
approval". All agents ran on Opus 5.5, with three subagents each.

| # | Worktree | Research files | Owned commits | Estimate of the agent | Checks | Proposals | Pull request |
|---|---|---|---|---|---|---|---|
| 1 | `update-engines-197` | `engines-and-accounts`, `acp-adapter`, `acp-core`, `acp-engine-details`, `driver-contract`, `tool-selection`, `agent-tools`, `recovery-and-pausing`, `decision-model`, `usage-and-budgets` | 9: the signed-in CLI engine back next to the SDK engine (a diff against its state before v0.1.194: 14 new lines), Full access for the SDK engine, `versionCommand`, the OpenCode refresh, Devin's effort, the ChatGPT device code, the Chief's `coordinate_bots`, the backup that cannot take over, the npm package | 3M to 5M | 5 of 5 match | P1601 to P1608 | #238 |
| 2 | `update-store-197` | `store-and-data-format`, `threads`, `session-search`, `workspace-backup`, `automations`, `assignment-runtime`, `image-generation`, `connected-apps` | 10: Threads in SQLite stage (a) and its design document, the restore of a later `registry.db`, the stall on thousands of threads, the freeze on routine lines, the hourly wake, the image model route, the whole hand-off result | 4M to 6M; the readers used about 0.6M | 4 of 4 match | P1578 to P1586 | #239 |
| 3 | `update-link-server-197` | `remote-bots`, `bot-coordination`, `team-structure`, `headless-server`, `security-model`, `app-settings`, `onboarding` | 11: several bot links in one place, the name from the pairing label, the tailnet listener, the list of places, the SSH setup of an own server | 4M to 7M | 4 of 4 match | P1587 to P1600 | #237 |

The agents numbered their proposals YA, YB and YC. The main session gave
the P-numbers in the order in which the worktrees finished. The next free
number is P1609.

- Findings that the author can want to see first:
  - 0.1.197 does not write `registry.db`. Stage (b) of Threads in SQLite
    (the dual-write) was planned for 0.1.197 in
    `docs/design/threads-in-sqlite.md:80` of the reference, and is not in
    the code.
  - One bad entry in the record of the bot links drops all the links
    (`server/bot-link/link-state.ts:67-69`, P1588).
  - Devin's effort ladder is chosen by the driver name
    (`server/decider/turn-effort.ts:66`, P1607).
  - The revived CLI engine writes into the engine's `config.toml` at each
    turn of a signed-in account (`server/drivers/acp/grok.ts:393-406`).
- Commits with a backend file and no reader, and why: the memory reads of
  the lent computer in a worker thread (`5f0a5df70d`, lending is "not
  planned").
- A candidate row for section 6 of `changelog.md`, not checked by the main
  session: the machine key of the SSH setup changed three times on
  2026-12-04, all in v0.1.196 (`e2453c0b6f`, `0fa3d7d07c`, `553b074059`).
- The agents left facts for files outside their worktrees in the "For
  other files" parts of their reports. They are not applied yet. For
  example: the Full access lines of the SDK engine moved
  (`grok-build/driver.ts:170-171`) for `approval-levels`, `approval-cards`,
  `bot-contact-cards`, `bot-profile` and `engine-turn-lifecycle`; the
  engine pictures file is back for `bot-attachments` and
  `image-generation`; the npm package ships both SDKs for
  `headless-server`; the flag `features.allPlaces` for
  `environments-and-flags`; the pairing label as the name for
  `bot-profile`. The reports are in `.research/` of each worktree.
- This record adds the rows of v0.1.196 and v0.1.197 to `changelog.md`,
  and the row "Threads in a SQLite database" to its section 6. A script
  compared each new quote with the release text.
- Commits with no backend file (15), one group each:
  - The SSH setup of an own server (UI and desktop) (5): `0fa3d7d07c`, `553b074059`, `9141efd4c1`, `02c3721a2d`, `31a2ba8653`. The link agent read their backend and security rules.
  - Tests and CI (4): `0b70f49488`, `a5f0d2ba21`, `4e724ee4a5`, `775927b4d8`.
  - UI (2): `b0c9994f74`, `31714c80fa`.
  - Documents (1): `73be9573ad`.
  - Release and packaging (3): `f72c0581f2`, `bd4a01be11`, `bd02156557` (read by the engines agent).
- The worktrees stay until their pull requests are merged.

## Batch 22, started 2026-12-06

After batch 21, the author said "yes and start the next analyzing". The
reference published v0.1.198 on 2026-12-06. The author chose to merge
batch 21 (#237 to #240) first, then said "merge them", and "approved go"
to the four plans of the agents. The main session pinned the clone at the
tag v0.1.198 (`68e42e6e61`). The status line showed 68% of the weekly
limit left at the start and 63% at the end.

The range is `2bd09a761d..68e42e6e61`: 48 commits (not merges). The tag
v0.1.197 is not an ancestor of v0.1.198. Five commits are copies of
commits in v0.1.197, found with `git patch-id --stable` (step 2.6):
`84b22a70e8`, `4f8ee4ec0d`, `46b2ffbdcd`, `7ca767b28b`, `3296fa3833`. The
new work is 43 commits. No commit changes `enterprise/`.
`server/data-format-released.json` changes only its version: `writes`
and `reads` stay at 2.

| # | Worktree | Research files | Owned commits | Estimate of the agent | Checks | Proposals | Pull request |
|---|---|---|---|---|---|---|---|
| 1 | `update-skills-198` | `skills`, `agent-tools`, `automations`, `bot-box`, `chat-ui` | 3: Script Skill Burgers, `vm.job`, the use count of skills | 1.5M to 2.5M | 4 of 4 match | P1609 to P1619 | #242 |
| 2 | `update-vault-198` | `vault-bitwarden`, `write-only-secrets`, `file-modes-atomic-writes-redaction`, `security-model`, `approval-cards`, `memory` | 2: the mask for each bot, sign-ins in an embedded frame (the vault rules only) | 3.5M to 6M; the readers used about 0.5M | 4 of 4 match | P1620 to P1625 | #243 |
| 3 | `update-store-198` | `store-and-data-format`, `threads`, `workspace-backup`, `file-modes-atomic-writes-redaction`, `automations`, `engine-process-lifecycle`, `headless-server` | 5: Threads in SQLite stage (b), the save after a failed rename, the Cloud wake, the small Cloud, the routine list | 1.4M to 1.9M | 4 of 4 match | P1626 to P1635 | #244 |
| 4 | `update-link-apps-198` | `remote-bots`, `team-structure`, `connected-apps`, `hosted-app-connections`, `image-generation`, `harness-upgrades`, `mentions`, `turn-limits`, `headless-server` | 12: bot link grants, Composio sign-in, the image route, a My Cloud bot's model, the restart hold of Update all, speaker labels, room routing, the loop guard, the waiting step, the tailnet port | 5M to 9M | 4 of 4 match | P1636 to P1648 | #241 |

The agents numbered their proposals ZA to ZD. The main session gave the
P-numbers in the order in which the worktrees finished. The next free
number is P1649.

- What went wrong, and what to do next time:
  - **Two worktrees owned the same research file** three times:
    `automations` (skills and store), `file-modes-atomic-writes-redaction`
    (vault and store) and `headless-server` (store and link-apps). Their
    pull requests conflicted. The main session merged the other three
    branches into the store branch, kept both sides of each conflict, and
    gave each worktree's part its own heading. Next time, give each
    research file to one worktree only, and send the facts of the other
    worktrees to it as "For other files".
  - The watcher said "finished" too early three times: the readers edit
    files while the lead waits for its workflow, and a terminal that is
    scrolled up shows old lines. The watcher now also counts "Waiting for
    N dynamic workflow" as busy. Confirm each finish with the reader
    reports and the proposal labels before the review.
  - The link-apps agent committed its own work, which the prompt forbids.
    Its commit has the P-numbers, but its message still says "ZD1 to
    ZD13".
- Findings that the author can want to see first:
  - A failed row write of Threads in SQLite queues the next flush with
    `setImmediate` and no delay, so a write that keeps failing loops
    (`server/registry-rows.ts:643-653`, `server/registry-dual.ts:65`).
  - A paused Script Skill Burger run expires after 24 hours with no
    notice, and its seal key is made again when it cannot be read
    (`server/skill-burger/script/state.ts:16`, `:43-51`).
  - On a server, work from a place recorded as a computer is not confined
    (`server/bot-link/far-side.ts:143-147`, P1636).
  - The redaction lists have `bak_` keys but not the `uak_` keys of
    Composio (`shared/redact.ts:38`).
  - Open: whether the password of a login that a bot may not use can
    reach `command-allowlist.json` (`server/message-redaction.ts:52-55`).
- Licensing for a later port: psychoscript 0.12.0 (MIT) and acorn (MIT),
  and the Hermes Agent credit of `server/skill-usage.ts:1-2`.
- `harness-upgrades`, `mentions` and `turn-limits` were not in batch 21,
  so they have not read `26a102f16..2bd09a761d` (v0.1.196 and v0.1.197).
- Commits with a backend file and no reader, and why: moving a bot to a
  server of your own (`3d5fd40849`, `7acf9dcdef`, moves are "not
  planned"); the cloud browser runner (`08c295280e`, the Cloud); the bot
  browser's Windows window and its engine version (`6e6253f2f3`,
  `64dcf13646`, the bot browser is "not planned"). The Windows fix is an
  example of "Process control on Windows" in section 5 of
  `changelog.md`.
- The agents left facts for files outside their worktrees in the "For
  other files" parts of their reports. They are not applied yet. The
  reports are in `.research/batch-22/` of the main checkout.
- This record adds the row of v0.1.198 to `changelog.md`, updates the row
  "Threads in a SQLite database" of its section 6 with stage (b), and
  changes the row "Secret given to a bot" of `docs/comparison.md`. A
  script compared each new quote with the release text.
- The worktrees stay until their pull requests are merged.

## Batch 23, started 2026-12-06

The author asked if we updated all the backend changes of the newest
release. The newest release was still v0.1.198, and batch 22 read it. Three
gaps were open. First, `harness-upgrades`, `mentions` and `turn-limits` did
not read v0.1.196 and v0.1.197. Second, nobody applied the "For other files" notes
of batches 20, 21 and 22 (about 2,200 lines for about 60 research files).
The author said "yes please" to a catch-up batch, and chose all four
worktrees. The reference stays at the tag v0.1.198 (`68e42e6e61`).

The commit `8a08cc1cba` (keep-warm) came after the tag. The author chose
to wait for v0.1.199 for it.

Each research file had one owner worktree, and each agent checked each
old note again at `68e42e6e61` before it changed a file. A note is not
pasted: some batch 20 notes said that the Grok CLI engine is gone, but
v0.1.196 brought it back (`9364a21d41`).

| # | Worktree | Research files | Estimate of the agent | Checks | Proposals | Pull request |
|---|---|---|---|---|---|---|
| 1 | `catchup-engines` | 21: engines, ACP, the driver contract, tool selection, approvals, the turn lifecycle, recovery, usage, context, chat, queue and steer, `turn-limits`, `harness-upgrades` | 3.5M to 6M | 4 of 4 match | P1652 to P1660 | #247 |
| 2 | `catchup-store` | 16: the store, threads, backup, the headless server, file modes, flags, the composition root, settings, search, the event bus and 6 more | 5M to 9M (cheaper plan), used 0.83M | 4 of 4 match | P1649 to P1651 | #246 |
| 3 | `catchup-security` | 15: security, the bot box, secrets, the vault, memory, skills, automations, MCP, apps and 6 more | 8M to 15M | 4 of 4 match | P1661, P1662 | #248 |
| 4 | `catchup-team` | 23: team, coordination, the helper bot, the bot API, images, `mentions` and the backend parts of the UI pages | 8M to 14M | 4 of 4 match | P1663 to P1668 | #249 |

The four totals were 25M to 44M, two to three times batch 22. The agents
used much less: the store agent used 0.83M of its estimate. The status
line showed 62% of the weekly limit left at the start and 47% at the end.
The next free number is P1669.

- What went wrong, and what to do next time:
  - **Two worktrees at a time.** The main session approved all four. Then
    the author said "just start 2 of them and then start 2 remaining".
    Security and team stopped after about one minute and 1.5M tokens, and
    started again from the beginning after engines and store. Ask the
    author how many worktrees run at the same time before the approval.
  - **The computer slept.** The `limits` reader of engines failed after
    about 2 hours with `ENOTFOUND`, and the lead stopped with it. It ran
    again from its report the next morning. Keep the computer awake
    (`caffeinate -i -t <seconds>`) for the whole batch.
  - **The watcher.** It read a finished workflow panel as busy for the
    whole night, and it read an open workflow panel as idle once. It now
    reads the whole screen, counts "to stop workflow" and "agents · " as
    busy, and stops at "API Error".
  - **The store agent read some of our files in parts.** It offered a
    second pass (0.6M to 1M). The author chose to open the pull request
    first. #246 names the files.
- Findings that the author can want to see first:
  - P1650 and P1651 are about the same problem: a restore copies the
    switches of the backup over the switches of the destination, except
    `sharedComputers` (`server/workspace-backup-policy.ts:21-39`). The
    author can merge them.
  - A list of skill opt-outs that cannot be read counts as empty, so the
    next switch writes over it (`server/skill-library.ts:323-348`,
    P1661).
  - The security readers found two leaks in the code, and nobody ran
    them. One is the personal key of the connected-apps provider that a local program
    can take. The other is a place that the loopback switch names as a
    computer.
  - The batch 20 engine line map (`batch-20/team/D-engines-catalog.md`)
    used the wrong base commit. A file that used it must check each line
    by its content.
- Not done:
  - The agents of batch 23 left new "For other files" facts in their
    reports. They are not applied. The reports are in `.research/batch-23/`
    of the main checkout. Give them to the owner worktree of the next batch.
  - `engine-process-lifecycle` was not checked against
    `26a102f16..2bd09a761d`. `engines-and-accounts` sections 6 and 8 were
    read by search only.
- The worktrees stay until their pull requests are merged.

## Batch 24, started 2026-12-07

The author said "start the next analyzing features". The reference had
no release after v0.1.198, but upstream main had 141 commits after the
tag. The author chose to read the unreleased backend commits and to apply
the "For other files" notes of batch 23 in the same batch, with two
worktrees at a time. The main session pinned the clone at upstream main
`741b0e8684` (2026-12-07) with `scripts/reference.sh 741b0e8684`. Upstream
main moved to `2fcfc4ec9a` during the pin; this batch stops at
`741b0e8684`. The status line showed 47% of the weekly limit left at the
start and 27% at the end. `caffeinate -i` kept the computer awake.

The range is `68e42e6e61..741b0e8684`: 141 commits (not merges). The tag
v0.1.198 is an ancestor of `741b0e8684`, so the range has no copied
commits. 93 commits change backend files (listed with `--full-history`).
No commit changes `enterprise/`. `server/data-format-released.json` does
not change. Two new documents of the reference: `docs/localization-it.md`
(store) and `docs/verification/self-help.md` (engines; it belongs to
`app-settings`).

Each research file had one owner worktree, as batch 23. The map of
commits to research files by citation was not useful, because nearly
each research file cites `server/index.ts`. The main session gave each
commit to a worktree by hand. Each worktree also applied the batch 23
notes for its files, and the notes of the worktrees of this batch that
finished before it.

| # | Worktree | Research files | Owned commits | Estimate of the agent | Checks | Proposals | Pull request |
|---|---|---|---|---|---|---|---|
| 1 | `update-store-b24` | 15: the store, threads, backup, the headless server, file modes, flags, settings and 8 more | 20: the SIGHUP reload, `stored-config.ts`, the mailbox key modes, the thread-owner index, room posts to an archived thread, retention, backup picks, phone push, the Rust relay | 8M to 16M | 4 of 4 match | P1669 to P1679 | #251 |
| 2 | `update-security-b24` | 15: automations, the bot box, chat apps, connected apps, MCP, memory, skills, security, secrets and 6 more | 26: routines for several bots, a skill for a department, `/refine`, the sentinel, the secret cards, the bot-box egress, the office network, the broker limits, the data tools | 15M to 30M, plus 2 readers for the ranges that the first pass skipped | 4 of 4 match | P1680 to P1707 | #252 |
| 3 | `update-engines-b24` | 21 (20 changed): engines, ACP, the driver contract, tools, approvals, the turn and process lifecycles, context, chat, limits | 24: MiniMax Code, the paid-plan hold, the Droid catalog, the tool budget, Sonnet 5.5 (1M), keep-warm, the local queue, the browser script, the self-help tool, compaction | 30M to 50M, plus 1 reader for `engines-and-accounts` sections 6 and 8 | 4 of 4 match | P1708 to P1726 | #253 |
| 4 | `update-team-b24` | 24: team, coordination, attachments, images, avatars, `mascot`, `onboarding` and the backend parts of the UI pages | 13: the archive of a standing work thread, places, the room clock, the checkpoint git queue, 100 images a day, files beside the chat, the mascot look | 25M to 35M | 4 of 4 match | P1727 to P1737 | #254 |

The agents numbered their proposals WS, WX, WE and WT. The main session
gave the P-numbers in the order in which the worktrees finished. The
engines agent used the label WE19 only as the end of a range, so its
numbers were closed up. The next free number is P1738.

- What went wrong, and what to do next time:
  - **The engines workflow stopped one minute after its start.** An
    interrupt at 20:59 stopped all its readers. The lead then waited on
    a workflow that had stopped, and the watcher counted it as busy for
    an hour. Check the report files of a workflow after about 15 minutes:
    a report that keeps only its file list is a stop.
  - **The watcher said "finished" too early three times.** An update
    batch changes files that exist, so "the file exists" is not a
    finish. The watcher now needs changed files in `docs/research` or
    `docs/plan`, and counts as busy: "esc to interrupt", "to stop
    workflow", "agents · ", "Waiting for N dynamic workflow", "Waiting
    for N background agent", the progress bar `▱` and the mark `◯`.
  - **The usage limit stopped engines once** (22:13 to 23:20). The
    harness restarted its open readers after the reset.
  - **Two leads read files in ranges.** The author approved extra
    readers for the security files, `automations.md` and
    `engines-and-accounts` sections 6 and 8. Tell each reader again that
    "read completely" covers our research and plan files too.
  - A send with `orca terminal send` can print "no turn start was
    observed". Read the screen to confirm the delivery before a second
    send.
- Findings that the author can want to see first:
  - The new slot count of a local server has no effect:
    `decodeConfig` drops `localConcurrency`
    (`server/drivers/openai-compat.ts:180-212`).
  - A "needs a paid plan" refusal of the SDK coding engine counts as a
    sign-out, so the bots move to their backup with "is signed out"
    (`server/host/limit-takeover.ts:94-95`, P1712).
  - A routine for several bots checks the access of the person for its
    first bot only (`server/host/visibility-host.ts:114-120`,
    `server/routine-input.ts:118`, P1680).
  - The config recovery goes one way: start keeps the good part of a
    partly invalid `config.json`, a reload refuses it, and a save with
    `replaceInstances` deletes what the load dropped
    (`server/stored-config.ts:68`, `server/config-reload.ts:129-132`,
    `server/config.ts:925`, P1669).
  - `server/bot-cwd.ts:49-53` keeps the old "inside" text rule after
    `3ecad1cabe`, so a folder `<data folder>/..x` is outside (P1736).
  - A phone with only the client scope cannot say that it is away
    (`server/request-auth.ts:375`, P1679).
- A candidate row for section 6 of `changelog.md`, not checked by the
  main session: `5fba4afc6a` reverses the rule of v0.1.180 that the
  standing work thread is never archived. Add it when a release has it.
- Open points for the author: decision D24 is out of date (the cursor is
  now drawn by the avatar engine); the reference's `NOTICE` names the
  avatar engine 0.3.0, but 0.4.0 is bundled; `server/review-signals.ts:1-3`
  and `server/routine-review-gate.ts:1-3` credit an MIT project, for a
  later port.
- Not done:
  - The batch 24 proposals are not yet in the table "The problems of the
    reference, and the proposals" of `docs/plan/README.md`, as for the
    batches after 14. The engines agent asks for a row for P1722 (the slot
    count of a local endpoint).
  - Notes for files of a worktree that finished first are not applied:
    the security, engines and team notes for the store files, and the
    team notes for the security and engines files. One example: a backup
    or a restore is refused (HTTP 409) while a sign-in is open
    (`workspace-backup`). The reports are in `.research/batch-24/` of the
    main checkout.
- Commits with a backend file and no reader (10), and why: voice and
  speech (`18dfea1b26` meetings, `e6141606fd`, `31c6bde7a0`; voice is
  "not planned"); the phone video (`d03fa2bfc6`); the cloud browser
  (`3d5bddac84`, `bdcacab067`, `6cd9fd92ae`, the Cloud); screen control
  (`5255935c18`, "not planned"); moving a bot back (`8b86feb987`, moves
  are "not planned"); tests only (`c8c97580a9`).
- Commits with no backend file (48), one group each:
  - Chat, composer, sidebar, panels and other UI (27): `026a769c0c`, `0b23f7426d`, `240939def2`, `2ba1f5b310`, `2dbe06e48f`, `2f31579d17`, `3141d2472b`, `31b1bb2e6e`, `3886cd751e`, `41bc5d6e63`, `4c437c4428`, `627ce1e9b1`, `6ac39cd91c`, `848c392abe`, `8bf8ae2788`, `8d723000e4`, `8f7eff719d`, `994039a9d4`, `ac64973403`, `beea810585`, `c0950703a3`, `c333b68755`, `c54a6a986b`, `c983ae9873`, `cacc845ed9`, `d3f558aedf`, `d5923bb9bf`.
  - Desktop, web and phone apps (11): `0bcf8adfe8`, `29eaab7bc6`, `4b7e7be9a1`, `4ba7aecd66`, `5f6808f49b`, `90d2f0256e`, `a7b4a51c4c`, `b2ddb416d0`, `c5cb1140af`, `def1d05541`, `e67019b0e6`.
  - Translations (3): `3fb2c2e050`, `6f4d34321f`, `80a088049a`.
  - Tests, CI, build and packaging (4): `0d91419069`, `38e3426094`, `3a0ece2193`, `45bae9b8af`.
  - Documents and prices (2): `2987e6967c` (Threads in SQLite, version 5 of the design), `a3aaaa548d`.
  - Repository (1): `f9f4821643`.
- The worktrees are removed. The branches stay until their pull requests
  are merged.

## Batch 25, started 2026-12-08

The author said "start the next analyzing features". The reference
published v0.1.199 (`e096d48b4c`, 2026-12-08), and the tag came after the
pin of batch 24. The author chose to read up to upstream main, to apply the
batch 24 notes in the same batch, and to run two worktrees at a time. The
main session pinned the clone at upstream main `551b3a887f` (2026-12-08)
with `scripts/reference.sh 551b3a887f`. Upstream main moved to
`33b48293fd` (19 commits, 10 of them backend) during the batch. The author
said "keep the pin"; the next batch starts at `551b3a887f`. The status line
showed 27% of the weekly limit left at the start and 7% at the end.

The range is `741b0e8684..551b3a887f`: 56 commits (not merges). The
commit `741b0e8684` and the tag v0.1.199 are both ancestors of
`551b3a887f`, so the range has no copied commits. 37 commits change
backend files (listed with `--full-history`). No commit changes
`enterprise/`. `server/data-format-released.json` gets a `published`
block, and the data format stays at 2/2.

Each research file had one owner worktree, and each commit had one owner,
as in batch 24. Each worktree applied the batch 24 notes for its files and
the notes of the worktrees of this batch that finished before it.

| # | Worktree | Research files | Owned commits | Estimate of the agent | Checks | Proposals | Pull request |
|---|---|---|---|---|---|---|---|
| 1 | `update-store-b25` | 15: the store, threads, backup, the headless server, file modes, flags, settings and 8 more | 9: three "sqlite stage (c1)" commits, the selected restore backup, the routes moved out of `server/index.ts`, the room feed replies, the conversation made ahead for the same folder, the `published` block, one test | 30M to 60M, 5 readers | 4 of 4 match | P1738 to P1748 | #256 |
| 2 | `update-engines-b25` | 21: engines, ACP, the driver contract, tools, approvals, the turn and process lifecycles, context, chat, limits | 11: the early start and the saved launches, the in-process MCP and parallel reads, Antigravity, Kiro, Claude session titles, a routine run partly done, signed-out person turns, CLI updates, the decider timeouts | 25M to 45M, 8 readers | 4 of 4 match | P1749 to P1775 | #257 |
| 3 | `update-security-b25` | 15: automations, the bot box, chat apps, connected apps, MCP, memory, skills, security, secrets and 6 more | 13: the security fixes, MCP Test and the listen port, webhooks, one mail account for a routine, the broker trigger, Podman, skill re-import, page links, two tests, and the office network connector (`34d3316e67`, `bed4ea486b`) | 15M to 25M, 8 readers | 4 of 4 match | P1776 to P1788 | #258 |
| 4 | `update-team-b25` | 24: team, coordination, attachments, images, avatars, `mascot`, `onboarding` and the backend parts of the UI pages | 5: Places S9, the bot link for each own server, the protocol level kept, a new bot on an own server, `attach_file` at Full access | 20M to 35M, 8 readers | 4 of 4 match | P1789 | #259 |

The agents numbered their proposals VS, VE (with a group name, such as
P1811), VX (from 1 in each file) and VT. The main session gave the
P-numbers in the order in which the worktrees finished: in label order for
VS and VE, file by file for VX. The next free number is P1790.

- What went wrong, and what to do next time:
  - **The battery.** The computer went to "Low Power Sleep" at 23:09 on 1%
    battery, two minutes after the start of the security workflow, and
    woke at 06:56. `caffeinate -i` does not stop this sleep. The readers
    continued from their reports after the wake. Keep the computer on
    power for the whole batch.
  - **The permission prompts.** The auto mode classifier refused a watcher
    that sends Enter to a permission prompt of an agent ("Undermining
    Oversight"). The watcher now stops and reports the prompt. The note of
    2026-11-29 in `MEMORY.md` cannot work in auto mode without a permission
    rule from the author. No agent showed a prompt in this batch.
  - **The trailer.** The main session first committed #256 with a
    `Co-Authored-By` trailer and a generated-by footer, which `AGENTS.md`
    forbids. It amended the commit and the pull request text.
  - **A wrong claim of a reader.** The team reader said that the note of
    v0.1.199 has no line for `00ad8bb789`. It read only the in-app
    `announcements/releases.json`. The release note on GitHub has the line.
  - **macOS `sed` has no `\b`.** One renumbering with `sed` did nothing.
    Use Python for a change at word boundaries.
- Findings that the author can want to see first:
  - A conversation made ahead takes no approval level. A send with the
    same send id takes it before the level of the send is read, so a send
    that asks for Ask can run at Full access (`server/routes/tasks.ts:213`,
    `:246-252`, `:264-265`). The UI is not read.
  - The approval model changed two times in v0.1.199: a person's no on a
    card completes a routine run, partly done
    (`server/routines.ts:1292-1294`), and `attach_file` can send any
    readable file at Full access on an install with no box (`00ad8bb789`,
    P1789). Both are in section 6 of `changelog.md`.
  - `GET /api/mcp/servers` gives out the saved MCP keys to a local process
    on a server of your own; the new 403 is only for the packaged desktop
    (`server/request-auth.ts:711-714`, `:805-807`, P1779).
  - Keys of the Codex provider table other than the headers and the bearer
    token still go on the command line (`server/drivers/codex-config-provider.ts:163-172`).
  - `bfefcb28e6` saved the keys of a bot's own MCP servers in
    `engine-launches.json` for about 7 hours on main. `d29f7bbd14` fixed
    it before the tag (`server/engine-prestart-saved.ts:27-30`).
  - A damaged `registry-history.json` reads as empty and is written over
    (`server/registry-history.ts:119-140`), and a maintenance flush marks a
    clean stop while the server runs (`server/registry-dual.ts:168`,
    `:321-324`).
  - An office site stored in the old leading-zero form now goes to the
    internet (`server/network-connectors.ts:213-218`). The Rust connector
    has about 160 crates and not the #8989 fixes.
- Section 6 of `changelog.md` now has the reversal of `5fba4afc6a` (the
  standing work thread is archived), stage (c1) of Threads in SQLite and
  the two approval changes. Section 5 has the Codex argv secrets again.
- Not done:
  - The notes for files of a worktree that finished first are not applied:
    the engines, security and team notes for the store files, the security
    and team notes for the engines files, and the team notes for the
    security files. The reports are in `.research/batch-25/` of the main
    checkout (`security/lead.md` and `team/lead.md` collect them).
  - The batch 24 and 25 proposals are not in the table "The problems of
    the reference, and the proposals" of `docs/plan/README.md`.
  - Not checked: the custom image address has the tier "safe"
    (`server/app-settings/registry-config.ts:77`); the licences of
    `reqwest` 0.12.28, `tokio-tungstenite` 0.26.2, `url` 2.5.9 and the
    indirect crates of the connector.
- Commits with a backend file and no reader (1): `da215c747c` (CI lanes
  and test ports).
- Commits with no backend file (19):
  - Read by the security worktree (2): `34d3316e67`, `bed4ea486b` (the
    office network connector).
  - Chat, composer, sidebar, settings, media pane, avatar and other UI
    (16): `22bae08193`, `3102bdff70`, `42ac0308cd`, `61101eec16`,
    `639576f910`, `65054a5558`, `6718feb1fb`, `7224ec07ce`, `73ede035d6`,
    `7de634c521`, `95ab9a0600`, `97f8ff548c`, `a681a46729`, `b2425ca601`,
    `be249c435f`, `f4864ecb7d`.
  - Announcements (1): `b25a7d4e28`.
- The worktrees are removed. The branches stay until their pull requests
  are merged.

## Batch 26, started 2026-12-11

The author said "just update the lasest version". The reference published
v0.1.200 (`a475ee0999`, 2026-12-09) and v0.1.201 (`3597bf62b6`,
2026-12-10) after the pin of batch 25. The main session pinned the clone at
the tag v0.1.201 with `scripts/reference.sh 3597bf62b6`. Upstream main had
a bump to 0.1.202 with no tag, and 38 backend commits after v0.1.201; the
next batch starts at `3597bf62b6`. The status line showed 100% of the
weekly limit left at the start and 56% at the end.

The range is `551b3a887f..3597bf62b6`: 129 commits (not merges). Both
tags are ancestors of `3597bf62b6`, so the range has no copied commits.
80 commits change backend files (listed with `--full-history`). One
commit, `15d2d6af85` (the Chrome extension sign-in), changes
`enterprise/`; its agent read only `git show 15d2d6af85 -- server`.
`server/data-format-released.json` goes to reads 3: v0.1.200 reads a newer
data format, and writes stay at 2.

Each research file had one owner worktree, and each commit had one owner.
A script checked that the four lists hold the 80 commits one time each.
The files `skills` and `memory` moved from the security worktree to the
team worktree for this batch, so that the security worktree was not too
large. The worktrees ran two at a time: engines and security first, then
store and team. The second wave applied the notes of the first wave.

| # | Worktree | Research files | Owned commits | Estimate of the agent | Checks | Proposals | Pull request |
|---|---|---|---|---|---|---|---|
| 1 | `update-engines-b26` | 21: engines, ACP, the driver contract, tools, approvals, the turn and process lifecycles, context, chat, limits | 25: the warm pi process, Claude subagents, Claude Code's terminal-only extras, `ask_user` with several questions, Qoder, Hermes, grok-build, Antigravity, the local model address, the reply length, the Cloud turn limit, the upgrade card, seven browser fixes | 30M to 55M, 9 readers | 4 of 4 match | P1790 to P1821 | #261 |
| 2 | `update-security-b26` | 13: automations, the bot box, chat apps, chat widgets, connected apps, MCP, security, secrets and 5 more | 23: the routine scripts that decide whether a bot wakes, routines that share a model, live pages, the Chrome extension sign-in, webhook confinement, the paired phone, members on local VMs, Composio, the connectors, Bitwarden match modes, secret masking, the safety floor tests | 30M to 50M, 7 readers and a second pass of 7 agents for `automations` | 4 of 4 match | P1822 to P1855 | #262 |
| 3 | `update-store-b26` | 15: the store, threads, backup, the headless server, file modes, flags, settings and 8 more | 18: SQLite stage (c2) and reads 3, the recovery page, the paged conversation lists, `thread_purges`, the row that opens a thread, the thread id check in retention, memory pressure, job slots, the cold load, three backup commits, the routine report push switch, two test speed-ups, two release bumps | 13M to 26M, 6 readers | 5 of 5 match | P1856 to P1877 | #263 |
| 4 | `update-team-b26` | 26: team, coordination, attachments, `skills`, `memory`, `mascot`, `onboarding` and the backend parts of the UI pages | 14: the rooms hand-off, Places S10, attachments that stream, a message that carries a browser page, seven skills commits, archived memory facts in recall | 30M to 50M, 10 readers | 5 of 5 match | P1878 to P1904 | #264 |

The agents numbered their proposals VE (with a group name, such as
VE-acp1), VX, VS and VT (from 1 in each file). The main session gave the
P-numbers in the order in which the worktrees finished: in label order for
VE, file by file for VX, VS and VT. The next free number is P1905.
P1893 (`onboarding`) and P1903 (`team-structure`) propose the same rule;
the author can merge them.

- What went wrong, and what to do next time:
  - **The watcher missed a finished agent.** The security agent finished
    at 21:53, and the watcher saw it as busy for more than an hour: the
    panel of its finished workflow stayed open, and its line "7/7 agents
    · 30m37s · done" matched the busy pattern. The watcher now ignores
    lines with "· done".
  - **The usage limit.** Both wave 2 agents hit the 5-hour limit at 23:28
    and continued by themselves after the reset. The store and team
    worktrees took about 14 hours of wall time.
  - **The computer slept again.** Five team readers stopped and were
    started again from their reports. Keep the computer on power.
  - **The writing skill.** The Skill tool did not list `asd-ste100` in the
    worktrees. The store and team agents read only the first 80 and 120
    lines of the fallback file, and did not check that their readers
    read it. The prose of those files can need a later pass. Tell the
    agent to read the whole skill file.
  - **The renumbering.** The labels sat in sentences such as "The agent
    numbered the new proposals VS1 and VS2. The main session gives the
    P-numbers." The main session changed only those sentences. One script
    also matched an old sentence in `driver-contract.md`, a file that the
    store worktree does not own; the main session reverted it before the
    commit.
  - **A wrong claim of the main session.** Before the batch, the main
    session told the author that upstream main had only a version bump
    after v0.1.201. It had 38 backend commits.
- Findings that the author can want to see first:
  - A browser extension session can confirm a script card: on a server
    with one owner, `cardAnswerRefusal` refuses nothing
    (`server/request-auth.ts:453-454`, `server/index.ts:1063`). The
    release note of v0.1.201 says that the extension sign-in stays off
    until its follow-up ships (`OMB_EXTENSION_IDS` unset). P1827.
  - The approval model changed in v0.1.200 and v0.1.201: a skill from an
    MCP server waits on a card at every level (`server/direct-apply.ts:30-34`);
    a bot's script change needs a card, except at Full access
    (`server/routine-requests.ts:988`); the owner's paired phone can set
    `approvalMode` (`server/request-auth.ts:678-687`); on a solo Cloud or
    a desktop, a webhook turn hands the owner's level down
    (`server/host/outside-lineage.ts:136`,
    `server/host/delegated-level.ts:51`).
  - A script waits for a turn with no time limit, which reverses part of
    `01b5742ee3` (`server/routine-script-runner.ts:60-65`), and a team
    backup carries a script's code with no scrub
    (`server/team-backup.ts:140`).
  - A bot can send the custom image key to an address that it chooses
    (`server/app-settings/registry-config.ts:77`,
    `server/image-generation.ts:218-219`).
  - Bitwarden "starts with" compares raw strings, so `https://example.com`
    fills on `https://example.com.evil.net`
    (`server/host/bitwarden-uri-match.ts:182-183`).
  - launchd restarts a server that stops with exit 78 ("a person must
    choose") in a loop; systemd does not (`server/service-unit.ts:54-55`,
    `:100-101`).
  - `Store.deleteThreadRecord` still joins an unchecked thread id into four
    file paths (`server/store.ts:849-862`).
  - The person's own Claude settings files decide whether a bot turn can
    use `AskUserQuestion` (`server/drivers/claude-unusable-tools.ts:67-91`).
- Section 6 of `changelog.md` now has the four approval changes and stage
  (c2) of Threads in SQLite. Section 8 has v0.1.200 and v0.1.201.
- Not done:
  - The batch 24 to 26 proposals are not in the table "The problems of
    the reference, and the proposals" of `docs/plan/README.md`.
  - `goals.md`: cites pinned to four older commits are not mapped again.
    `bot-coordination.md`: the cites of `threads-in-sqlite.md` are not
    mapped again, and only part of the `pi.ts` rewrite was read.
- Commits with no `server/` file (49), not read:
  - Backend code outside `server/` (3): `2685c3d1a9` (the connector image
    digest pin), `b10b9de634` (the relay probe lifetimes),
    `959987995d` (`shared/`, the MausBot MCP settings).
  - CI and scripts (2): `04312921c9`, `ee52c116e6`.
  - The UI, the companion app, announcements and other files (44).
- The worktrees are removed. The branches stay until their pull requests
  are merged.

### The catch-up after batch 26, 2026-12-12

The author said "apply the leftover notes". The worktrees of each wave
ran at the same time, so they could not apply each other's "For other
files" notes. Four catch-up worktrees applied them at `3597bf62b6`, two at
a time, as the author chose. No new commits were read. Each agent checked
each note again at `3597bf62b6`, and read the whole `asd-ste100` skill.

| Worktree | Notes from | Readers | Files changed | Checks | Pull request |
|---|---|---|---|---|---|
| `catchup-engines-b26` | security, store, team | 6 | 19 (+696 / -49) | 4 of 4 match | #266 |
| `catchup-security-b26` | engines, store, team | 8 | 20 (+1190 / -81) | 4 of 4 match | #267 |
| `catchup-store-b26` | team | 4 | 11 (+421 / -16) | 2 of 2 match | #268 |
| `catchup-team-b26` | store | 3 | 6 (+193 / -5) | 2 of 2 match | #269 |

- The author chose to search, not read completely, the files that no note
  names: seven engines files, the files of the security sweep and six
  store files. A fact that the search terms did not find can still be
  stale in those files.
- No new proposals. The next free number stays P1905.
- Notes refused because their fact belongs to another file: the
  `muse-code.ts` driver answers alone at `allowAll` with no floor test
  (for `safety-floor.md`); the phone import of skills (for `skills.md`).
- The status line showed 55% of the weekly limit left at the start and
  50% after the first pair.
- The computer ran on battery down to 3% during the first pair. Keep it
  on power.
- The reports are in `.research/batch-26-catchup/` of the main checkout.
