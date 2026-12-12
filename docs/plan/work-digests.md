# Plan: Work digests

The proposals from the research file
[`../research/features/work-digests.md`](../research/features/work-digests.md)
(batch 10, reference commit `fcce0b6de`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** none yet. The digest needs the store (step 8) and the tool rows
  (step 12). The file list needs checkpoints, which we do not plan. The
  hooks need a Claude adapter, and step 9 is an ACP adapter.
- **State:** all open. P925 comes from the update to `fa1a92378` (after
  v0.1.187) and waits for its P-number.
- **Update of 2026-12-03:** the research file has the section "Changes up
  to `eb9059671` (v0.1.193)". The new proposal is P1254.
- **Update of 2026-12-05:** updated to commit `26a102f16`, the tag
  v0.1.195. Only the changes of `eb9059671..26a102f16` are read. The
  research file has the section "Changes up to `26a102f16` (v0.1.195)".
  The new proposal is P1476. 
- **Update of 2026-12-07 (batch 23):** checked against `68e42e6e61`, the
  tag v0.1.198. No new proposal. The new facts are at the end of this
  file.
- **Update of 2026-12-08 (batch 24):** checked against `741b0e8684`, after
  v0.1.198. One commit changes the checkpoint (`066e487773`). No new
  proposal. The new facts are at the end of this file.
- **Update of 2026-12-09 (batch 25):** checked against `551b3a887f`
  (upstream `main` after the tag v0.1.199). No commit changes the digest,
  the hooks or the checkpoint. No new proposal. The new facts are at the
  end of this file.
- **Update of 2026-12-12 (batch 26):** checked against `3597bf62b6` (the
  tag v0.1.201; v0.1.200 is `a475ee0999`). No commit changes the digest,
  the hooks or the checkpoint. One new proposal, P1904. The new facts are
  at the end of this file.
- **The main finding:** a digest is a short record of what a turn did: its
  tools, its files and its memory changes. The reference builds it after
  the turn ends, from four maps in memory, and removes the maps first. A
  crash between the turn end and the digest write loses the digest, and no
  code makes it again at start (`server/index.ts:5445-5451`). Only the hooks
  of Claude Code give full tool results, so every other engine gets a
  digest "from tool previews" (`server/digest.ts:120-122`).

## Proposals

- **P515 (plan, after steps 8 and 12). The digest is written in the
  transaction of `turn.completed`.** The core builds it from stored rows,
  with no file list. The file list is a later patch with its own receipt.
  It goes with P37 and P124.
  - **Problem in the reference:** the inputs of the digest are in four maps
    in memory, and the code removes them before it writes the digest
    (`server/index.ts:5445-5451`, `:5467-5476`). A crash between the two
    loses the digest. The release problem: "State lost at a restart or a
    crash" (v0.1.107, v0.1.165).
  - If accepted, a new decision: a turn digest is a stored message kind, as
    in the reference (`server/message-db.ts:23`). The patch of the file list
    uses a receipt, as `withCommandReceipt` does
    (`server/message-db.ts:254-272`).
- **P516 (plan, with P515). "Busy" ends before the file diff.** The thread
  is idle at once, and the diff patches the digest later.
  - **Problem in the reference:** a 1:1 turn in a project folder holds
    "busy" and the queue until the diff ends, up to 3 s
    (`server/index.ts:5483-5496`, `:6759-6761`).
  - Judgment call: the wait has a limit, so no release names this.
- **P517 (plan, only with checkpoints). A time limit on the snapshot before
  dispatch.**
  - **Problem in the reference:** dispatch waits for the snapshot with no
    limit of its own (`server/index.ts:8152-8154`). Each git call can take
    120 s (`server/checkpoints.ts:113`), and all git work of one folder is
    in one queue (`:263-276`). A slow git delays the next turn. The release
    problems: "One slow or stuck part blocks all the others" (v0.1.114,
    v0.1.177) and "A turn or a wait that does not end" (v0.1.132).
- **P518 (plan, with P515). No copy of the usage in the digest.** A reader
  gets the usage row of P124 and P380 by the turn id.
  - **Problem in the reference:** the room digest drops `cachedInput`
    (`server/index.ts:6797`), but the ledger of the same turn keeps it
    (`:6778`). The copy is never corrected (`server/digest.ts:89`).
  - Judgment call: no code reads `digest.usage`, so nobody sees the wrong
    number today.
- **P519 (decision, extends D22). A driver capability says that the driver
  gives full tool results.** The digest never infers it from the name of
  the engine.
  - **Problem in the reference:** only the Claude hook sets `fullResult`
    (`server/index.ts:5425-5426`). The chat API driver gives its tool rows
    an `itemId` (`server/drivers/openai-chat.ts:816`, `:877`; `:852`,
    `:856` at `68e42e6e61`), so its turns
    are always "from tool previews" (`server/digest.ts:120-122`).
  - Judgment call: no release names this.
- **P520 (plan, with a Claude adapter). Keep no full-output file that
  nothing reads.** Keep only the flag and the length.
  - **Problem in the reference:** each hook result goes to a file that
    nothing reads back (`server/host/tool-results-sweep.ts:5-6`). The sweep
    runs on a Cloud home only (`:169-172`), so on a desktop the files stay.
    The redaction knows only fixed key shapes (`shared/redact.ts:12-14`), so
    the output of `cat credentials.json` can stay on disk. The release
    problem: "A secret or an access right in the wrong place" (v0.1.154,
    v0.1.182).
- **P521 (plan, only with checkpoints). Secret file names stay out of the
  digest.** One deny list with a test covers the checkpoint copy and the
  digest, and paths go through the redaction.
  - **Problem in the reference:** the diff lists each path that `EXCLUDES`
    does not name (`server/checkpoints.ts:27-109`), for example
    `credentials.json` or `id_rsa`. The path goes into a row that is stored,
    searched and replayed, and the patch does not redact
    (`server/store.ts:1234-1246`). The release problem: "A secret or an
    access right in the wrong place" (v0.1.101, v0.1.182).
  - If we port the checkpoints, `NOTICE` gets the credits of Cline,
    Roo-Code and Gemini CLI (Apache-2.0), which `server/checkpoints.ts:5-9`
    names. The `NOTICE` of the reference does not have them.
- **P522 (plan, with P515). No reply sentence in the digest line.** The line
  that goes into a context window has the tools, the files and the memory
  only.
  - **Problem in the reference:** `digestPromptLine` puts the first sentence
    of the reply into each context window (`server/digest.ts:138`,
    `:147-151`). The room window already shows the reply line of the speaker
    (`server/host/room-transcript.ts:56-66`), so the sentence is there two
    times.
  - Judgment call: no release names this.
- **P523 (plan, with a Claude adapter). A random hook token for each
  turn.** How to keep the token from the Bash tool is open.
  - **Problem in the reference:** the bearer stays the same for each bot,
    thread and grant set (`server/index.ts:1650-1652`). The token file is
    mounted into the sandbox, and its path is on the environment allow list
    (`server/drivers/claude.ts:1267`, `server/bot-box/env.ts:31`). The
    sandbox is for Linux only. So a shell command of the bot can probably
    post a `PostToolUse` for its own tool ids and mark the turn `full` with
    false text. Not verified: whether the Bash tool gets that variable. The
    release problem: "A secret or an access right in the wrong place"
    (v0.1.181).
- **P524 (plan, only with checkpoints). The file list says that a change can
  come from somebody else.**
  - **Problem in the reference:** the diff compares the commit before the
    turn with the folder after it (`server/checkpoints.ts:905`). An edit of
    the person or of another thread during the turn shows as work of the
    bot.
  - Judgment call: no release names this.

## Notes

These texts of the reference are out of date. Our docs page for the feature
says what the code does:

- `server/hooks/omb-hook.ts:3` and `server/drivers/claude.ts:1083-1084` say
  that the token changes each turn. It does not (P523).
- `scripts/bundle-server.mjs:53-54` names a `Stop` hook.
- `docs/verification/digests.md:55` says 600,000 ms. The code has one day
  (`server/system-prompt.ts:296`; the constant is at `:305` at
  `741b0e8684` and at `551b3a887f`, and at `:322` at `3597bf62b6`).

## Proposals of the update after v0.1.187

The update to `fa1a92378` (2026-11-30, after v0.1.187, with no tag and no
release) gives this proposal. The research file has the facts in its
section "Changes up to `fa1a92378` (after v0.1.187)". Each line of the
reference here is at `fa1a92378`. The main session gives the P-number.

- **P925 (plan, only with checkpoints, next to P517, P521 and P524). Delete
  the temp pack files that a stopped repack leaves.** Before each snapshot
  and each collection, in the queue of the folder, delete the
  `objects/pack/tmp_pack_*` files that are older than one git call can
  last. The sweep never throws. Tests: an old temp file goes, a new temp
  file and a real pack stay, and the next snapshot holds the edit.
  - Why: follows the reference. `git gc --prune` never removes these
    files, so they stay on disk (`server/checkpoints.ts:114-117`,
    `:744-758`, `:768`, `:819`; test `server/checkpoints.test.ts:528-549`).
    No step of [`README.md`](README.md) builds checkpoints, so no step
    changes now.
  - Not verified: whether each git version names its temp files
    `tmp_pack_*`. Other temp names are not swept.

## New proposals from the update to `eb9059671` (v0.1.193)

The update read `b73c43d5e..eb9059671` for the files that the research
file cites. The research file has the facts in its section "Changes up to
`eb9059671` (v0.1.193)". Each line of the reference here is at
`eb9059671`.

- **P1254 (plan, with a Claude adapter, next to P520 and P523). The
  shell-timeout hint gives an unknown outcome for each stopped command.
  Only a simple disk search is the exception.** Follow the reference. The hint
  has three parts: the output was lost, the outcome is unknown and the
  bot must check the real state before it runs the command again, and the
  advice for a disk search or for a larger time limit. Only a command that
  is `find /` with at most one `-name` or `-iname` pattern drops the
  second part. The tests of the reference are the specification: 14
  commands keep the warning, and 4 simple searches drop it.
  - Why: follows the reference. The release problem: "The same work done
    or delivered two times, or lost". Before `c08ab31bbb`, a disk search
    that also deleted or wrote, such as `find / -name x -delete`, was told
    that it changed nothing. So the bot could run it two times.
  - The reference: `server/shell-timeout-hint.ts:5-6`, `:10-12`,
    `:17-25`. Tests: `server/shell-timeout-hint.test.ts:55-85`. The warning
    came in commit `e9b81c01e5`, which this update did not read.

## New proposals from the update to `26a102f16` (v0.1.195)

The update read `eb9059671..26a102f16` for the files that the research
file cites. The research file has the facts in its section "Changes up to
`26a102f16` (v0.1.195)". Each line of the reference here is at
`26a102f16`.

- **P1476 (choice, no step yet). If we add a check of access fields, it
  reads one list.** We do not build a "safety digest": each change of
  access writes its row and its event in one transaction (`AGENTS.md`). If
  a later step adds a check that compares the access fields of a bot or a
  thread, the check reads the fields from one constant. A test fails when
  a field of the type is not in the constant.
  - **Problem in the reference:** `botSafetyDigest` skips a thread when
    seven fields that it names by hand are all `undefined`, and then
    writes each of them by name (`server/bot-safety-digest.ts:47-54`,
    `:56-62`). The list `THREAD_SAFETY_FIELDS` (`:13-15`) is a separate
    copy. A field added only to the list never reaches the digest. The
    digest is how a narrowed write of `bots.json` finds a change of access
    that no save named (`server/bots-text.ts:4-6`, `:43-44`). So a revoke
    made in place of only that field stays out of the file until the next
    whole write, and a crash in between brings the old access back. The release problem: "A secret or an access
    right in the wrong place" (v0.1.113, v0.1.178, v0.1.181, v0.1.192).
    This is a judgment call: the fault came in `947bc286c6` (v0.1.194) as a
    risk, and no release had the fault yet. The author can keep the
    reference.

## New facts for existing proposals (v0.1.195)

- **P523 (a hook token that the shell cannot read).** v0.1.195 runs the
  Claude engine on the Claude Agent SDK (`963b643762`). The token path,
  the write and the read-only mount do not change: the token file
  (`server/drivers/claude.ts:302-307`), the write (`:825-828`), the two
  variables (`:829-830`), the mount (`:1020`) and the allow list
  (`server/bot-box/env.ts:34`). The comment "refreshed every turn" is now at
  `claude.ts:821-822`. The section "Notes" above cites `:1083-1084`.
- **P523 and the person's own hooks.** Since v0.1.194,
  `OMB_CLAUDE_USER_HOOKS=1` in the environment of the server adds the hooks
  of `~/.claude/settings.json` to a Claude turn
  (`server/drivers/claude-hooks.ts:35-54`, `server/drivers/claude.ts:839-845`).
  It is off by default, and a guest turn never gets it. We have no Claude
  adapter yet, so no proposal. When a step adds one, the row "The person's
  own engine config reaches the bots" of section 7 of `changelog.md`
  applies to it.
- **P925 (delete the temp pack files).** v0.1.194 adds two calls of the
  sweep: at `takeOver` (`server/checkpoints.ts:394-395`), and one time for
  a folder whose checkpoints are off for the session, `STALE_PACK_TEMP_MS`
  + 60 s later (`:133`, `:147-149`). P925 cites `:114-117`, `:744-758`,
  `:768`, `:819` at `fa1a92378`. At `26a102f16` the constant is at
  `:129-133`, the sweep starts at `:767`, and its calls are at `:789` and
  `:840`. The test is at
  `server/checkpoints.test.ts:528-549`, and the range adds 27 lines of tests
  to that file (not read).
- **The list of what a checkpoint never copies (section 4.5 of the research
  file).** v0.1.194 adds disk and VM images, app packages and installers
  (`server/checkpoints.ts:101-116`). We do not plan checkpoints, so no
  step changes.

## New facts at `68e42e6e61` (v0.1.198) for proposals that exist

Batch 23 read the notes of batches 20 to 22 for this file. The research
file has the section "Changes up to `68e42e6e61` (v0.1.198), batch 23".

- **P522 (no reply sentence in the digest line).** The digest now masks
  its reply sentence and its error under the scope of the bot
  (`server/digest.ts:87-88`, commit `6a5d8a1370`). Before, every held
  value was masked. The sentence still goes into each context window, so
  P522 stands.
- **P519 (full results as a capability).** `server/drivers/openai-chat.ts`
  did not change after `26a102f16`. Its tool rows get the `itemId` at
  `:852` and `:856`.
- **P523 (the person's own hooks).** `server/drivers/claude-hooks.ts` did
  not change after `26a102f16`. The cite `:35-54` holds.

## New facts at `741b0e8684` (after v0.1.198) for proposals that exist

Batch 24 read `68e42e6e61..741b0e8684`. The research file has the section
"Changes up to `741b0e8684` (after v0.1.198)". No new proposal.

- **P517 (a time limit on the snapshot before dispatch).** Commit
  `066e487773` makes the queue of a folder shared by all the bots of that
  folder (`server/checkpoints-worktree.ts:39-68`). The snapshot runs inside
  it (`server/checkpoints.ts:842-851`). On Windows a collection that has
  started is not stopped, and the turn waits for it (`:774-778`). So the
  turn of one bot can now wait for the `git gc` of another bot. Each git
  call still has 120 s (`:131`), and the wait in the queue has no limit of
  its own. The problem of P517 is now larger, and P517 stands. The cite
  `server/checkpoints.ts:113` of P517 is `:131` at `741b0e8684`, and the
  queue `:263-276` is `:285-291` plus the folder queue.
- **P925 (delete the temp pack files).** The sweep and its constant moved
  to `server/checkpoints-worktree.ts:5-24`, with no change of behaviour.
  The calls are at `server/checkpoints.ts:147`, `:387`, `:782` and `:843`.
  The test is `server/checkpoints.test.ts:528-550`.
- **P519 (full results as a capability).** The tool rows of
  `server/drivers/openai-chat.ts` get the `itemId` at `:855` and `:859`.
- **P521 and P524.** `EXCLUDES` is `server/checkpoints.ts:30-126`. The
  diff from the commit before the turn is `:964`.
- **P1476 (one list of access fields).** A note of batch 23, checked at
  `741b0e8684`: the reference has a test for the risk that P1476 names.
  Its case "names every listed field" sets each field of
  `THREAD_SAFETY_FIELDS` on a thread with no other safety field and expects
  the digest to move (`server/bot-safety-digest.test.ts:129-141`, from
  `e61074dabe`, v0.1.194). So a field added only to the list fails that
  test. P1476 asks for the same guard, so it follows the reference now. The
  author can close it, or keep it as the rule for a check that we add.

## New facts at `551b3a887f` (v0.1.199 and after) for proposals that exist

Batch 25 read `741b0e8684..551b3a887f`. The research file has the section
"Changes up to `551b3a887f` (v0.1.199 and after)". No new proposal.

- **P519 (full results as a capability).** Commit `37e62952ef` runs the
  read-only tool calls of a chat API turn at the same time. All tool rows
  now end in `recordOutcome` (`server/drivers/openai-chat.ts:789-799`),
  with the `itemId` at `:792`. The driver still sets no `fullResult`, so
  its turns stay "from tool previews". P519 stands.
- **P523 (a hook token that the shell cannot read).** The cites hold: the
  token file `server/drivers/claude.ts:306`, the variables `:829-830`, the
  allow list `server/bot-box/env.ts:34`. The comment "refreshed every
  turn" is at `claude.ts:822-823`. Commit `bfefcb28e6` starts more spare
  Claude processes (while the person types, and after a restart). A spare
  does not write the token file (`claude.ts:828`). What token a spare
  uses is still not verified.
- **P517, P521, P524 and P925.** `server/checkpoints.ts` and
  `server/checkpoints-worktree.ts` have no commit in the range. The cites
  of batch 24 hold. The snapshot before dispatch is at
  `server/index.ts:8133` (`:8152-8154` at `fcce0b6de`).
- **P515 and P516.** The cites of `scheduleTurnDigest` at `fcce0b6de`
  (`server/index.ts:5432-5505`) are at the same lines at `551b3a887f`.

## New proposals from the update to `3597bf62b6`

The research file has the facts in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference here is
at `3597bf62b6`. The main session gives the P-numbers.

- **P1904 (plan, with P515, when an engine can start subagents). The digest
  counts the work of a subagent.** A digest has a part for each subagent
  of the turn: its tool counts and its failed counts, with the same limits
  as the tools of the turn. The parent tool call that started it stays one
  tool of the turn.
  - **Problem in the reference:** until v0.1.199 the tools of a Claude
    subagent became activity rows of the parent turn
    (`server/drivers/claude.ts:1257` at `551b3a887f`), so the digest
    counted them. Since `c699f80144` (v0.1.200) the driver keeps each
    frame of a subagent out of the parent turn, and since `3ae5232968`
    (v0.1.201) the host keeps the subagent in a row of kind `subagent`
    (`server/drivers/claude.ts:1158-1161`;
    `server/host/subagent-messages.ts:77-78`). `buildTurnDigest` reads
    only rows of kind `activity` (`server/digest.ts:55`). So a turn that
    gives most of its work to a subagent now gets a digest with few
    tools, and the next context window gets that short line
    (`server/digest.ts:147-151`). A full result of a subagent tool finds
    no activity row and is ignored (`server/index.ts:5411`). This is
    inferred from the code. No test covers it, and neither commit names
    the digest. The release problem: none. This is a judgment call: the
    fix of the parent chat was right, and the digest lost a reader on
    the way.
  - What: the digest reads the stored tool rows of the turn, also the
    rows of its subagents, by the turn id. One test runs a turn with a
    subagent that calls two tools, and the digest counts them.
  - Source: `server/drivers/claude.ts:1158-1161`;
    `server/drivers/claude-subagents.ts:129-140`, `:159-162`;
    `server/host/subagent-messages.ts:77-78`; `server/digest.ts:52-57`;
    `server/index.ts:5411`.

## New facts at `3597bf62b6` (v0.1.200 and v0.1.201) for proposals that exist

Batch 26 read `551b3a887f..3597bf62b6`.

- **P1476 (one list of access fields).** `fc7eb31a5b` (v0.1.200) adds
  `threadSafetyPart` for the row layout of the registry. Its fast path
  names the seven thread fields by hand a third time
  (`server/bot-safety-digest.ts:81-89`). The test of the fast path
  (`server/bot-safety-digest.test.ts:129-141`) calls only
  `botSafetyDigest`, and the file has no line with `threadSafetyPart`.
  The new function runs only on a data folder that is flipped to rows
  (`server/registry-dual.ts:294-297`). So the risk that P1476 names is
  back for that layout. P1476 stands as the rule for a check that we add.
- **P517 (a time limit on the snapshot before dispatch).** Each git call
  of a checkpoint waits for one of 4 slots for all bots
  (`server/job-slots.ts:98`, `OMB_CHECKPOINT_GIT_MAX`;
  `server/checkpoints.ts:22`, `:260`). Since `048a7c9ca9` (v0.1.200) a
  job whose signal stopped while it waited does not start
  (`server/job-slots.ts:75`). The wait for a slot still has no limit of
  its own. The snapshot before dispatch is at `server/index.ts:8122`.
  P517 stands.
- **P515 and P516.** `scheduleTurnDigest` is at `server/index.ts:5423`
  (`:5432` at `551b3a887f`). The code did not change.
- **P519 and P523.** `server/drivers/openai-chat.ts` has no commit in the
  range. The cites of P523 in `server/drivers/claude.ts` hold (`:306`,
  `:822-823`, `:828`, `:829-830`), and `server/bot-box/env.ts:34` holds.
