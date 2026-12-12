# Work digests

The record of how the reference project sums up the work of each bot turn
(the work digest), how Claude Code engine hooks deliver full tool results to
the server, and how the window shows the result as a receipt.

- Reference: the reference project at commit `fcce0b6de` (13 commits after
  the tag v0.1.182). Each path below is relative to its clone.
- Updated to `eb9059671` (the tag v0.1.193, 2026-12-03): the section
  "Changes up to `eb9059671` (v0.1.193)" and each statement marked
  "(changed in v0.1.193)" have lines at `eb9059671`. The commits from
  `fcce0b6de` to `238f2c67e` are still not read for this file.
- Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195: the
  section "Changes up to `26a102f16` (v0.1.195)" and each statement marked
  "(changed in v0.1.195)" or "(changed in v0.1.194)" have lines at
  `26a102f16`. Only the changes of `eb9059671..26a102f16` are read.
- Updated on 2026-12-08 to commit `741b0e8684` (after v0.1.198): the
  section "Changes up to `741b0e8684` (after v0.1.198)" has lines at
  `741b0e8684`.
- Updated on 2026-12-09 to commit `551b3a887f` (upstream `main` after
  the tag v0.1.199): the section "Changes up to `551b3a887f` (v0.1.199
  and after)" has lines at `551b3a887f`. It also corrects some older
  cites. Each corrected line has a pointer to that section.
- Updated on 2026-12-12 to commit `3597bf62b6` (the tag v0.1.201;
  v0.1.200 is `a475ee0999`), batch 26, backend only: the section
  "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" has lines at
  `3597bf62b6`. No commit changes the digest, the hooks or the
  checkpoint.
- Rows of [`reference-features.md`](../reference-features.md), group
  "later":
  - `digests.md`: "Work summaries (digests and receipts) on each reply;
    engine hooks; a hint after a shell timeout" (part 62).
  - `plans/2026-09-14-phase-0-foundation.md`: "A work digest for each turn;
    engine hooks; typed turns with an output schema; a global launch budget;
    commands with receipts; metrics; replay by bytes and a manual compact
    route; a benchmark driver" (parts 62, 17, 8).
- For no step yet of [`../../plan/README.md`](../../plan/README.md). The
  digest needs the store (step 8), tool rows (steps 5 and 12), the memory
  journal (step 15) and a folder snapshot that we do not plan (section 7).
- Six subagents read the files in groups: `core`, `host-wiring`,
  `engine-hooks`, `e2e-tests`, `ui` and `docs`. With the lead, they read 37
  files completely and 22 files in ranges (section 2).
- The lead checked 30 key claims at the cited lines. 28 agree with the code.
  Two claims of the readers were wrong, and this file has the corrected form:
  - Two readers wrote that the hook token "rotates per turn", as the
    comments say (`server/hooks/omb-hook.ts:3`,
    `server/drivers/claude.ts:1083-1084`). The code keeps one bearer for
    each bot, thread, kind and grant set. Only the record behind it is for
    one turn (`server/index.ts:1650-1652`, `:1664-1673`). The token file is
    written again only when the token changes (`claude.ts:1089`).
  - The `docs` reader cited `server/index.ts` lines that are off by 3 to 7
    lines (for example `:5380`, `:5432`, `:5503`). This file uses the lines
    that the lead printed.
- The lead also read five small files that no group had:
  `server/shell-timeout-hint.ts`, `server/host/room-transcript.ts:40-60`,
  `server/held-unread.ts`, `server/message-db-attention.ts` and
  `server/index.ts:8150-8168`.

What this file adds to the research files that are done:

- [`memory.md`](memory.md) section 3.15 has the memory lines of the digest.
  This file does not repeat them. It only says where they enter
  (section 3.2, step 1).
- [`event-bus-fold.md`](event-bus-fold.md) sections 3.9 and 3.10 have the
  wait of `settleDirectTurn` on the digest and the 3 s race. This file adds
  what the digest does inside that wait, and why the wait exists.
- [`context.md`](context.md) has the compaction chips in `DigestChip.tsx`
  and replay by bytes. This file adds the digest chip, the re-send of
  digests after an engine compaction, and the digest line in a context
  rebuild.
- [`safety-floor.md`](safety-floor.md) section 3.7 has the bot safety
  digest. Section 1 of this file says how it differs.
- New: the engine hooks of Claude Code, the late-result window, the spill of
  full tool results, the shell-timeout hint, the file list from the
  checkpoint diff, and the state of each item of the phase-0 plan.

## 1. In short

After each bot turn, the reference project writes one extra message into the
conversation: a **work digest**. A digest says what the turn did, from rows
that the server saw. It does not say if the task succeeded. The document of
the reference says: "records observed work, not proof that a task succeeded"
(`docs/verification/digests.md:3-5`).

A digest holds:

- the tools the bot called, with a count and a failed count for each tool
  (the busiest 8)
- the files that changed in the project folder during the turn (at most 20
  paths)
- the memory files that the bot changed (at most 20)
- the first sentence of the reply (at most 200 characters)
- the error, when the turn failed (at most 300 characters)
- the usage of the turn
- a **coverage** value: did the server get the full output of each tool?

Special terms, each explained one time:

- **Receipt.** The window name for a message that records work and is not a
  reply: a digest, a compaction record or a call record
  (`src/lib/receipts.ts:1-3`). A receipt never becomes the last-message
  preview, the Retry target or the "working" signal.
- **Engine hook.** A command that Claude Code runs at fixed events of its
  own, for example after each tool call. The reference project registers a
  small helper program as that command. The helper sends the event to the
  server (`server/drivers/claude-hooks.ts:1-19`; `:5-23` at `68e42e6e61`,
  `server/hooks/omb-hook.ts:1-83`).
- **Full result.** The complete output of one tool call. Without hooks, the
  server sees only a preview that the driver cut. With hooks, the server
  gets the full output, removes secrets from it and writes it to a file.
  The tool row then gets `fullResult: true`.
- **Coverage** (`hookCoverage`). `full`: each tool row of the turn has a full
  result. `preview`: the server saw tools, but only previews. `none`: the
  turn had no tool rows (`server/digest.ts:1-2`, `:12-20`).
- **Checkpoint.** A commit of the project folder in a private ("shadow") git
  repository, made before the turn starts. The file list of the digest is
  the difference between that commit and the folder after the turn
  (`server/checkpoints.ts:1-3`, `:882-923`).
- **Command receipt.** A row in the table `command_receipts` with a kind and
  a key. The store writes it in the same transaction as the change, so a
  repeated command does nothing (`server/message-db.ts:89-95`, `:254-272`).
  The digest uses the kinds `digest.append`, `digest.files` and
  `hook.ingest`.
- **Late result.** A full result that arrives after the turn ended. Claude
  Code sends `PostToolUse` in the background, so it can arrive late. The
  server accepts it for 60 s (`server/host/late-tool-results.ts:3-4`).

Who reads a digest:

1. **The model, first.** A context rebuild turns each digest into one line,
   `[What <bot> did in an earlier turn: …]` (`server/digest.ts:147-151`,
   `server/index.ts:6933`). A room window does the same for each member
   (`server/host/room-transcript.ts:50-51`). After Claude Code compacts its
   own context, the server sends the last 2 digests back to it
   (`server/index.ts:5389`, `:5402-5409`). When a bot changes engine, the
   new engine gets the digests (`server/digest.e2e.test.ts:152-161`).
2. **Search.** Digest text is in the full-text index. A search ranks digests
   after text rows (`server/message-db.ts:826-858`).
3. **The Today page and the attention list** read digest rows
   (`server/message-db.ts:495-550`).
4. **The person, only on request.** The window shows the digest chip only
   when the feature `showToolCalls` is on, and it is off by default
   (`src/components/ChatView.tsx:676-677`, `src/lib/feature-flags.ts:59-61`).
   The chip shows the time, the number of tool calls and the number of
   files. It does not show names, the reply, the error, the usage or the
   coverage (`src/components/DigestChip.tsx:20-47`).

How the **bot safety digest** differs: `server/bot-safety-digest.ts` makes a
string of the access fields of each bot (25 fields of a bot, 7 of a thread).
A save compares it with the last write, so a permission that was revoked in
place always reaches the disk (`server/bot-safety-digest.ts:1-30`). It has no
turn, no message, no UI and no hook. Only the word "digest" is the same.

The plan of the digest is the "phase-0 foundation" plan. The plan says at its
top that only part of it shipped (`docs/plans/2026-09-14-phase-0-foundation.md:3-8`).
Built: the digest, the Claude hooks, command receipts and replay by bytes.
Not built: typed turns with an output schema, the launch budget, metrics and
the benchmark driver (section 3.9).

## Changes up to `fa1a92378` (after v0.1.187)

This file was read at `fcce0b6de`. The commits from `fcce0b6de` to
`238f2c67e` are not read yet for this file. For `server/checkpoints.ts`
there are none: `git log fcce0b6de..238f2c67e` on it is empty, and it has
923 lines at both commits.

From `238f2c67e` (the tag v0.1.187) to `fa1a92378` (2026-11-30, the main
branch of the reference, with no tag and no release), one commit changes
this feature. Each line number in this section is at `fa1a92378`. "Tag" is
"after v0.1.187", because no release has this commit yet. The net change
from `238f2c67e` to `fa1a92378` is the same as this commit.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The checkpoint deletes the `tmp_pack_*` files that a stopped `git gc` or repack leaves in `.git/objects/pack`, when they are older than 10 minutes. It runs at the start of each snapshot and of each collection, in the queue of the folder. It never throws | `d0d33734e` | after v0.1.187 | `server/checkpoints.ts:114-117`, `:744-758`, `:768`, `:819` | 3.2, 4.2, 4.4 |
| A new test: a temp file of 11 minutes ago is deleted, a new temp file and a real pack keep their content, and the next snapshot holds the edit | `d0d33734e` | after v0.1.187 | `server/checkpoints.test.ts:528-549` | 6 |

**Why.** The comment of the constant says that `git gc --prune` never
removes these files. They are not loose objects, so they never make a
collection due (`server/checkpoints.ts:114-116`). The age of 10 minutes is
"Longer than one git call" (`:114`). One git call has a limit of 120 s
(`:113`).

**The sweep** (`sweepStalePackTemps`, `:744-758`):

1. It reads `<shadow>/.git/objects/pack`. When the folder is missing, it
   returns with no error (`:749`).
2. It looks only at names that start with `tmp_pack_` (`:751`). It never
   touches a real `pack-*` file.
3. It keeps a file that changed less than 10 minutes ago, because a git can
   still write it (`:754`). It deletes an older file with `rmSync` and
   `force` (`:755`).
4. It ignores an error on one file (`:756`). So it never throws into the
   turn (`:745`).
5. It uses only file system calls and adds no git call.

Both calls are in the queue of the folder: the snapshot at `:816-819`,
and `collectObsolete` (`:763-798`) through `releaseCollection`
(`:701-706`). A collection that tries again runs the sweep two times,
which does no harm (`:776-781`). `prime`, `release` and the diff do not
call it. The commit changes no sentence of this file except the cell of
section 4.4. Section 3.2, item 6 ("`snapshot` never throws") stays true.

**Lines that moved.** The line numbers in the other sections of this file
are at `fcce0b6de`, which is the same as `238f2c67e` for
`server/checkpoints.ts`. Lines up to `:113` do not move. Later lines move
by 4 to 22:

| Old | New |
|---|---|
| `:131-141` | `:135-145` |
| `:160-187` | `:164-191` |
| `:263-276` | `:267-280` |
| `:279-282`, `:354-377` | `:283-286`, `:358-381` |
| `:439-476` | `:443-480` |
| `:714-741` | `:718-742` |
| `:786-823` | `:807-844` |
| `:882-923` | `:904-945` |
| `:905` | `:927` |

At `fa1a92378`, `server/checkpoints.ts` has 945 lines and
`server/checkpoints.test.ts` has 737. Section 2 keeps the count at
`fcce0b6de`.

## Changes up to `eb9059671` (v0.1.193)

One reader read the commits from `b73c43d5e` (the tag v0.1.192) to
`eb9059671` (the tag v0.1.193, 2026-12-03) on the backend files that this
file cites. Each line in this section is at `eb9059671`. Each commit of
the range is first in the tag v0.1.193. `changelog.md` has no row for
v0.1.193 yet. The commits from `fcce0b6de` to `238f2c67e` are still not
read for this file. The update to v0.1.190 found no change for this file,
and the update to v0.1.192 did not assign it. This section does not fill
the gap.

1. **The shell-timeout hint keeps its warning of an unknown outcome for
   each disk search that can do more than search.**
   1. At `eb9059671` the hint has three parts (`server/shell-timeout-hint.ts:19-25`):
      "That command hit the shell time limit and its output was lost. Do
      not rerun it the same way.", then the warning `UNKNOWN_OUTCOME`
      (`:10-12`), then the advice for a disk search or for a larger
      `timeout`.
   2. The warning says that a stopped command "may already have taken
      effect" (`:10-12`). The bot must check the real state before it runs
      the command again. It came in commit `e9b81c01e5` (first in the tag
      v0.1.187), inside the gap from `fcce0b6de` to `238f2c67e`. That
      commit is not read here. Section
      3.8 does not have the warning, because the catch-up is not done.
   3. At `b73c43d5e` each command that `DISK_SCAN` matched lost the
      warning. `DISK_SCAN` also matches `sudo find /`, a `find /` after
      `;`, `&`, `|` or `(`, and a `find /` with `-delete` or `-exec`
      (`:5`).
   4. Now only `SIMPLE_DISK_SCAN` drops the warning (`:6`, `:18`, `:21`).
      It matches a command that is only `find /`, with at most one `-name`
      or `-iname` and one plain pattern.
   5. The advice of `mdfind` or a folder with `-maxdepth` still follows
      `DISK_SCAN` (`:17`, `:22-23`). So `sudo find / -name x` now gets the
      warning and the `mdfind` advice.
   6. Tests: 14 commands keep the warning, for example
      `find / -name x -delete`, `find / -name x | tee results.txt`,
      `find / -name "$(some-command)"` and `find / -type f -name x`
      (`server/shell-timeout-hint.test.ts:55-77`). Four simple searches do
      not get it (`:79-85`).
   7. Commit `c08ab31bbb` (v0.1.193), a train of contributor pull requests.
      Another worktree owns the commit. Section 3.8. Problem of
      `changelog.md` section 5: "The same work done or delivered two times,
      or lost". A search that also deletes or writes was told that it
      changed nothing, so a bot could run it again. The commit fixes that
      case.
2. **A new partial index next to the Today indexes.** `messages.db` has
   the new index `messages_routine_asks` on routine questions
   (`server/message-db.ts:27-28`, `:77`). It does not cover digest rows.
   The digest rows of Today still use `messages_work_at`
   (`:25`, `:71`, `:505-513`, `:535-546`). Commit `19fe17442e` (v0.1.193).
   Section 4.3. See [`question-cards.md`](question-cards.md) for the
   routine questions.

Lines of `server/message-db.ts` that this file cites. These are read at
`eb9059671`. They are not the old line plus a count, because the file
changed before `b73c43d5e` too. The file has 992 lines.

| Cited as (at `fcce0b6de`) | At `eb9059671` |
|---|---|
| `:21-23` (the kinds of the Today rows) | `:23-25` |
| `:40-50` (the pragmas) | `:53` |
| `:51-60` (the table `messages`) | `:55-64` |
| `:67` (the partial index of the Today rows) | `:71` |
| `:89-95` (`command_receipts`) | `:93-99` |
| `:254-272` (`withCommandReceipt`) | `:261-276` |
| `:495-550` (the Today and attention rows) | `workRows` `:505-513`, `attentionRows` `:535-546` |
| `:516` (the digest at `$.digest`) | `:511` |
| `:826-858` (search ranks digests after text rows) | `:828-829` |

Not read for this section: commit `52e796a492` changes 4 lines and removes
1 in `server/message-db.ts`. Another worktree owns it. The lines of
`server/index.ts` that this file cites are not mapped to `eb9059671`.

Read for this section: `server/shell-timeout-hint.ts` (31, completely),
`server/shell-timeout-hint.test.ts` (ranges 28-46, 55-85),
`server/message-db.ts` (992, ranges 20-30, 54-100, 258-285, 500-570, and lines
828-829 by a search), and the diffs of `c08ab31bbb` (this file only) and
`19fe17442e`.

## Changes up to `26a102f16` (v0.1.195)

One reader read the commits from `eb9059671` (the tag v0.1.193) to
`26a102f16` (the tag v0.1.195, 2026-12-05) on the backend files that this
file cites. Each line number in this section is at `26a102f16`. v0.1.194
(2026-12-04) and v0.1.195 (2026-12-05) are the two tags of the range. No
commit of the range changes `server/digest.ts`, `server/hooks/omb-hook.ts`
or `server/shell-timeout-hint.ts`. The gap from `fcce0b6de` to `238f2c67e`
stays open.

1. **The Claude engine runs on the Claude Agent SDK, and the hooks stay the
   same** (`963b643762`, first in v0.1.195). The release note says: "Claude
   bots now run on Anthropic's official Claude Agent SDK, using the Claude
   Code you installed." The commit removes the hand-written stream-json
   client, the permission broker and the `permission-proxy` MCP server
   (`server/proxy-paths.ts`). The hook path of section 3.6 does not change
   its behaviour:
   1. The token file is
      `<data>/hook-tokens/<24 hex of sha256(bot \0 thread)>/token`
      (`server/drivers/claude.ts:302-307`).
   2. The driver makes the folder with mode `0700`. It writes the file with
      mode `0600`, only when the value changed, and not for a prestarted
      spare (`:825-828`).
   3. It sets `OMB_HOOK_URL` and `OMB_HOOK_TOKEN_FILE` (`:829-830`). The
      variable stays on the allow list of the sandbox
      (`server/bot-box/env.ts:34`).
   4. It puts the hooks into its own settings (`:838`). The settings go
      into a private `settings.json` with mode `0600` (`:925-929`). The
      driver gives its path to the SDK as the option `settings` (`:1011`).
   5. The sandbox mounts the token folder read-only (`:1020`).
   6. Only the Claude driver declares `hooks: true` (`:1721`). The new SDK
      coding engine (`server/drivers/grok-build/`, v0.1.194) does not.
   7. The comment that says the token is "refreshed every turn" is now at
      `:821-822`. It is still out of date (P523).
2. **The person's own Claude Code hooks can join a turn**
   (`5ffaf742b3`, first in v0.1.194). The release note says: "starting the
   server with `OMB_CLAUDE_USER_HOOKS=1` lets Claude bots run your own
   Claude Code hooks".
   1. With `OMB_CLAUDE_USER_HOOKS=1` in the environment of the server
      process, the driver reads the hooks of `~/.claude/settings.json`. It
      adds them after the hooks of the helper, event by event
      (`server/drivers/claude-hooks.ts:35-54`,
      `server/drivers/claude.ts:839-845`).
   2. Only a turn with project settings only gets them. A guest turn never
      gets them. A saved engine environment cannot turn this on, because
      the driver reads only its own process environment (`claude.ts:839-841`).
   3. A missing or bad file is ignored (`claude-hooks.ts:41-46`).
   - Section 5 of `changelog.md`: "The person's own engine config reaches
     the bots" (v0.1.104, v0.1.170, v0.1.175). Here it is an opt-in, off by
     default. The hooks of the person are in the same settings as the hooks
     of the helper, so Claude Code may send them the same tool events
     (section 9).
3. **The checkpoint leaves out more files, and cleans up pack temps**
   (`8c372723c1`, first in v0.1.194). The release note says: "Checkpoints
   leave installers and disk images out, and clean up leftover files."
   1. `EXCLUDES` also has disk and VM images, app packages and installers:
      `*.img`, `*.vhd`, `*.vmdk`, `*.qcow2`, `*.vdi`, `*.apk`, `*.xapk`,
      `*.aab`, `*.ipa`, `*.exe`, `*.msi`, `*.deb`, `*.rpm`, `*.AppImage`,
      `*.AppDir`, `*.flatpak` (`server/checkpoints.ts:101-116`).
   2. A folder whose checkpoints are off for the session gets one sweep of
      old `tmp_pack_*` files, `STALE_PACK_TEMP_MS` + 60 s later
      (`:133`, `:147-149`). Before, a folder that was off never swept
      again.
   3. `takeOver` also sweeps them (`:394-395`). The sweep itself
      (`sweepStalePackTemps`, `:767`) does not change. P925 has the sweep.
   - The digest lists only the files that the checkpoint copies, so these
     files no longer show in the file list of a digest.
4. **The bot safety digest is built in another way** (`947bc286c6`, first
   in v0.1.194).
   1. `botSafetyDigest` now builds one string with `encodeValue`
      (`server/bot-safety-digest.ts:18-33`, `:34-66`).
   2. A fast path skips a thread when its seven access fields are all
      `undefined` (`:47-54`). Then it writes each field by its name
      (`:56-62`).
   3. The fast path and the writes repeat the list `THREAD_SAFETY_FIELDS`
      (`:13-15`) by hand. A field that a later change adds to the list, and
      not to the fast path, is never in the digest. Then a narrowed write
      of `bots.json` misses a change of only that field
      (`server/bots-text.ts:4-6`, `:43-44`, from a read of the code, P1476).
   4. The digest runs for every bot at each narrowed write
      (`server/bots-text.ts:42-44`), so its cost grows with the number of
      threads. The commit title says "optimize bot safety digest".
   5. The same commit lets a change of one thread copy only that thread for
      the rollback (`server/registry-save.ts:15-37`,
      `server/store.ts:629-631`). Before, each change copied every thread
      of the bot.
   - A reversal inside v0.1.194: `947bc286c6` also added a SQLite registry
     store (`server/registry-sqlite.ts`, 875 lines). `c986ae827f` removed it
     on the same day, and `f1c7c14a8f` put the store back to the JSON
     registry only. At `26a102f16` only the new digest and the rollback of
     one thread stay.

Where the cited code is at `26a102f16`. The left column is the line that
this file cites, at its own commit. The right column is checked at
`26a102f16`.

| Cited as | At `26a102f16` |
|---|---|
| `server/drivers/claude.ts:1083-1084` (the comment about the token) | `:821-822` |
| `server/drivers/claude.ts:376-381`, `:1085-1089` (the token file and its write) | `:302-307`, `:825-828` |
| `server/drivers/claude.ts:1089` (a spare does not write) | `:828` |
| `server/drivers/claude.ts:1090-1091` (the two variables) | `:829-830` |
| `server/drivers/claude.ts:1099-1108` (the hooks in the settings file) | `:838`, `:925-929` |
| `server/drivers/claude.ts:1267` (the read-only mount) | `:1020` |
| `server/drivers/claude.ts:1932` (`hooks: true`) | `:1721` |
| `server/drivers/claude-hooks.ts:13-18` (the hook list) | `:17-22` |
| `server/bot-box/env.ts:31` | `:34` |
| `server/contracts.ts:198-199`, `:307-308` (the hooks contract) | `:203-204`, `:313` |
| `server/checkpoints.ts:27-109` (`EXCLUDES`) | `:28-124` |
| `server/checkpoints.ts:113`, `:114-117` (`STALE_PACK_TEMP_MS`) | `:133`, `:129-133` |
| `server/checkpoints.ts:744-758`, `:768`, `:819` (the sweep and its calls) | `:767`, `:789`, `:840` |
| `server/checkpoints.ts:439-476` (`CACHEDIR.TAG`) | from `:464` |
| `server/workspace-backup-policy.ts:65-66` (`hook-tokens` left out of backups) | `:82`. The citation was already wrong before this range. (`:82` is wrong too: it is `:97` at `741b0e8684`. See "Changes up to `551b3a887f`".) |
| `server/request-auth.ts:372` (the compact route) | `:412` |
| `server/mcp-gate.ts:197-221` (`outputSchema`) | `:211-235` |
| `packages/phone-protocol/src/wire.ts:439-445` (`WireMessage` and `digest`) | the same lines (`:439`, `:445`). They were 2 lines lower at `eb9059671` |

Each row above was read at `26a102f16`. The other lines of
`server/checkpoints.ts` that this file cites (for example `:131-141`,
`:160-187`, `:263-276`, `:354-377`, `:882-923`) moved by 16 to 21 lines in
this range, but they were cited at `fcce0b6de` and are not checked here
(section 9).

The lines of `server/store.ts`, `server/message-db.ts`, `server/system-prompt.ts`
and of the cited tests do not move in this range. The lines of
`server/index.ts` are not mapped (section 9).

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section checks the notes of batches 20 to 22 that name this file. Each
line is at `68e42e6e61` (the tag v0.1.198). `server/drivers/claude-hooks.ts`
(54 lines) and `server/drivers/openai-chat.ts` did not change in
`26a102f16..68e42e6e61`.

1. **The digest masks the reply and the error under the bot's scope**
   (`6a5d8a1370`, #8718, first in v0.1.198). `buildTurnDigest` now calls
   `redactSecretsInText(input.reply, input.botId)` and the same for the
   error (`server/digest.ts:87-88`). With a bot id, only the held values of
   that bot and of the bots that share its browser are masked. Before, every
   held value was masked (`shared/redact.ts:149-157`). The pattern masks do
   not change. The lines of `server/digest.ts` do not move, so
   `:120-122` and `:138`, `:147-151` still hold.
2. **Cites of the hooks file corrected in place.** At `26a102f16` the file
   has 54 lines, and four lines at its top moved each cite of the function
   by +4 (`claude-hooks.ts:1-3` are the imports). The function is `:5-23`,
   the comment on `args` is `:8-13`, the comment on the background hook is
   `:14-16`, the hook list is `:17-22`, and `PostToolUse` is `:18`. The
   person's own hooks are `:35-54`. Each old cite of the file has a note in
   place.
3. **The cite of the chat API driver.** The tool rows get an `itemId` at
   `server/drivers/openai-chat.ts:852` and `:856`. The cite `:816`, `:877`
   in section 8 is at `fcce0b6de`, and it has a note in place.
4. **No problem of section 5 of `changelog.md` is new.** Item 1 narrows a
   mask. It is the theme "A secret or an access right in the wrong place"
   only if a reply holds a value that is held for another bot.

## Changes up to `741b0e8684` (after v0.1.198)

Batch 24 read the range `68e42e6e61..741b0e8684` (the main branch of the
reference on 2026-12-07, after the tag v0.1.198, with no tag and no
release). Each line in this section is at `741b0e8684`. One commit
changes the checkpoint: `066e487773` (#8860, "serialize shadow-git
operations per shared workspace"). It does not change `server/digest.ts`,
the hooks or the digest schedule.

1. **One heavy git operation at a time for each folder, across bots.**
   Each bot has its own shadow repository for a folder. Before this
   commit, the only queue was the queue of one shadow (`serialize`,
   `server/checkpoints.ts:285-291`). So two bots in one folder ran their
   git work on that folder at the same time.
   1. The new file `server/checkpoints-worktree.ts` (168 lines) has
      `serializeWorktree`. It runs one operation at a time for each
      folder path (`:39-68`). On Windows the key is the path in lower
      case (`:26`).
   2. `snapshot`, `prime`, `diffWorkingTree` and `collectObsolete` now run
      their git work inside `serializeWorktree`, inside the queue of the
      shadow (`server/checkpoints.ts:842-851`, `:883-886`, `:956-976`,
      `:788-808`). The order of the two locks is always the shadow first,
      then the folder.
   3. A waiter whose signal stops while it waits does not run. Its slot is
      freed only after the operation before it ends, so the order of the
      queue stays (`server/checkpoints-worktree.ts:28-37`, `:54-67`).
   4. A new test runs two snapshots of two bots on one folder at the same
      time. Both give a commit hash (`server/checkpoints.test.ts:844-854`).
      Five more tests cover the queue and the collections (`:767-948`).
2. **A turn also stops the collection of another bot in the same
   folder.** `yieldCollection` stops the collection of its own shadow, as
   before. Now it also stops a running collection of each other shadow of
   the folder (`server/checkpoints.ts:731-739`,
   `server/checkpoints-worktree.ts:131-141`). Those collections start
   again only when no snapshot or diff holds the folder (`takeYielded`,
   `:155-168`; `resumeYieldedCollections`, `server/checkpoints.ts:741-745`).
   `snapshot` and `diffWorkingTree` call it in `finally` (`:868-870`,
   `:981-985`).
3. **The collection after the diff waits for the folder.**
   `releaseCollection` (`server/checkpoints.ts:710-729`) now returns at
   once when the bot is in `quiet()`, when nothing is pending, or when a
   snapshot or a diff holds the folder (`deferYielded`,
   `server/checkpoints-worktree.ts:148-153`). In `diffWorkingTree` the
   call moved from before the diff to `finally`, after the diff
   (`server/checkpoints.ts:981-985`). So in step 9 of section 3.3 the
   pending collection now waits until the diff ends. Step 12, the release
   of the pin by the host, does not change.
4. **The marker of a collection is in the lock of the folder.** It is
   written and removed inside `serializeWorktree` (`:788-808`). A
   collection that is stopped is pending again (`:801-803`, `:810-813`).
5. **`quiet(botId)`** marks the shadows of the bot, drops their resume
   marks, stops their collections and waits for their queues
   (`:899-910`). At shutdown, `stopCollections` drops all resume marks
   (`:913-916`). The resume marks are in memory only
   (`server/checkpoints-worktree.ts:70-73`), as `pendingCollections` was
   before (`server/checkpoints.ts:703-704`).
6. **The sweep of `tmp_pack_*` files moved.** `STALE_PACK_TEMP_MS` (10
   minutes) and `sweepStalePackTemps` are now in
   `server/checkpoints-worktree.ts:5-8` and `:10-24`, with no change of
   behaviour. `server/checkpoints.ts:19-20` imports them and exports them
   again. The snapshot calls the sweep inside the lock of the folder
   (`:843`), the collection at `:782`, `takeOver` at `:387`, and a folder
   whose checkpoints are off at `:147`.
7. **A note of batch 23, checked again: a test guards the fast path of the
   bot safety digest.** `server/bot-safety-digest.test.ts` (218 lines) came
   in `e61074dabe` (first in v0.1.194) and does not change in this range.
   Its case "names every listed field" sets and changes each field of
   `BOT_SAFETY_FIELDS` and of `THREAD_SAFETY_FIELDS`, also on a thread with
   no other safety field, and expects the digest to move
   (`server/bot-safety-digest.test.ts:129-141`). So a field added to
   `THREAD_SAFETY_FIELDS` and not to the fast path
   (`server/bot-safety-digest.ts:47-54`) fails this test. Section 9 had
   "no test checks it" as not verified. It is not true.

Problems of section 5 of [`changelog.md`](../changelog.md):

- **One slow or stuck part blocks all the others.** Now a slow git of one
  bot makes a second bot in the same folder wait before its turn. On
  Windows a started collection is not stopped. The turn waits for it
  (`server/checkpoints.ts:774-778`). So on Windows the snapshot of a
  second bot can wait for the `git gc` of the first bot. Each git call has
  a limit of 120 s (`:131`, `:270`), so the wait ends. The wait in the
  queue has no limit of its own, apart from the signal of the caller. This
  makes P517 stronger (section 8, item 3).
- **The same work done two times, or lost.** The commit is a fix of this
  kind: two bots that write the same folder no longer run git there at
  the same time. The commit message gives no failure. The test name says
  "without contention errors" (`server/checkpoints.test.ts:844`).
- **State lost at a restart.** No change. A restart drops the resume
  marks, the pending collections and the owed count, as before. A later
  snapshot makes a collection due again (`server/checkpoints.ts:748-772`).

Where the cited lines of `server/checkpoints.ts` are at `741b0e8684`.
Each row is checked by its content.

| Cited as | At `741b0e8684` |
|---|---|
| `:113` (`GIT_TIMEOUT_MS`, at `fcce0b6de`) | `:131` |
| `:27-109`, `:28-124` (`EXCLUDES`) | `:30-126` |
| `:101-116` (images and installers, at `26a102f16`) | `:103-118` |
| `:129-133`, `:133` (`STALE_PACK_TEMP_MS`) | `server/checkpoints-worktree.ts:5-8` |
| `:131-141` (folder off, failures in a row, at `fcce0b6de`) | `:141-162` |
| `:147-149` (one sweep for a folder that is off) | `:147` |
| `:160-187` (the refused folders, at `fcce0b6de`) | `:182-208` |
| `:263-276` (the queue of one shadow, at `fcce0b6de`) | `:285-291` |
| `:394-395` (the sweep in `takeOver`) | `:387` |
| `:439-476` (`CACHEDIR.TAG`) | from `:456` |
| `:714-741` (the collection, at `fcce0b6de`) | `:703-745` |
| `:744-758`, `:767` (`sweepStalePackTemps`) | `server/checkpoints-worktree.ts:10-24` |
| `:768`, `:789` (the sweep of a collection) | `:782` |
| `:786-823` (`snapshot`, at `fcce0b6de`) | `:830-871` |
| `:819`, `:840` (the sweep of a snapshot) | `:843` |
| `:882-923` (`diffWorkingTree`, at `fcce0b6de`) | `:947-986` |
| `:905` (the diff from the commit before the turn) | `:964` |
| `server/checkpoints.test.ts:528-549` (the sweep test) | `:528-550` |

Other cited files that the range changed. Each row is checked by its
content.

| Cited as | At `741b0e8684` |
|---|---|
| `server/drivers/openai-chat.ts:852`, `:856` (tool rows with `itemId`) | `:855`, `:859` |
| `server/contracts.ts:203-204`, `:313` (the hooks contract) | `:204-205`, `:314` |
| `server/request-auth.ts:412` (the compact route) | `:417` |
| `server/message-db.ts:505-513` (`workRows`) | `:507-514` |
| `server/message-db.ts:535-546` (`attentionRows`) | `:536-547` |
| `server/message-db.ts:261-276` (`withCommandReceipt`) | `:262-277` |
| `server/message-db.ts:828-829` (search ranks digests last) | `:832-833`. The old cite was already off at `68e42e6e61` |

`server/drivers/claude.ts` changed only at `:180-190`, so the cites of
section "Changes up to `26a102f16`" hold. `packages/phone-protocol/src/wire.ts`
changed only after `:930`, and `server/system-prompt.ts` only at `:324`,
so `wire.ts:439-445` and `system-prompt.ts:296` hold. (`system-prompt.ts:296`
was already wrong: the constant is at `:305`. See "Changes up to
`551b3a887f`".) `server/message-db.ts:23-99`
holds. The lines of `server/index.ts` and `server/store.ts` that this file
cites at older commits are still not mapped (section 9).

Read for this section: the backend diff of `066e487773` (completely),
`server/checkpoints-worktree.ts` (168 lines, completely),
`server/checkpoints.ts` (986 lines: ranges 1-30, 125-215, 280-300,
370-390, 700-986), `server/checkpoints.test.ts` (948 lines: ranges
528-561, 767-948), and the `-U0` hunks of `68e42e6e61..741b0e8684` for
each other cited path. Not verified: what failed when two bots ran git
in one folder at the same time. The commit message gives no failure.

## Changes up to `551b3a887f` (v0.1.199 and after)

Batch 25 read the range `741b0e8684..551b3a887f`. The tag v0.1.199
(`e096d48b4c`) is inside the range. Each line in this section is at
`551b3a887f`.

1. **No commit changes the digest, the hooks or the checkpoint.** This
   command gives no output:
   `git log 741b0e8684..551b3a887f -- server/digest.ts server/hooks server/drivers/claude-hooks.ts server/checkpoints.ts server/checkpoints-worktree.ts server/host/late-tool-results.ts server/host/tool-results-sweep.ts server/tool-result-spill.ts server/message-db.ts server/bot-safety-digest.ts server/shell-timeout-hint.ts`.
   The diff of `server/index.ts` in the range has no line with "digest",
   "checkpoint" or "fullResult". Its only lines with "hook" are the
   `teamMoveIn` and bot-move lines, and there the word is part of
   `webhooks`. That is not the engine hooks. The release note of v0.1.199 has
   no item for this feature.
2. **The chat API driver still gives only previews.** Commit `37e62952ef`
   ("Pi-style speedups") runs the read-only tool calls of one round at the
   same time, and runs the agents tools in the server process. All tool
   rows now end in one function, `recordOutcome`
   (`server/drivers/openai-chat.ts:789-799`). It emits `item.completed`
   with `itemId: call.id` at `:792`. The rows start at `:806` (the
   parallel path), `:821`, `:844` and `:863`. No code of the driver sets
   `fullResult`. Only the hook route sets it (`server/index.ts:5425-5426`).
   So a turn of a chat API engine is still `preview`, and P519 holds.
3. **More prestarted Claude processes.** Commit `bfefcb28e6` starts the
   engine of a new conversation while the person types its first message.
   It also keeps the last launch of each bot across a restart, with each
   bearer replaced by a placeholder. A spare process still does not write
   the hook token file (`server/drivers/claude.ts:828`). So the open
   question of section 9 (the token of a spare) now applies to more turns.
   The same commit marks `turn.started` with `engineStart` (`"cold"`,
   `"warm"` or `"prestarted"`, `claude.ts:897-900`, `:1544`). The digest
   does not read this field. Only `server/perf/turn-timings.ts:182` reads
   it.
4. **A new name on the sandbox allow list.** `OMB_MCP_CLOCK_DIR` joins
   the list (`server/bot-box/env.ts:32`, `bfefcb28e6`). The hook names
   stay at `:34`.

Lines that moved or were wrong. Each row is checked by its content at
`551b3a887f`.

| Cited as | At `551b3a887f` |
|---|---|
| `server/drivers/openai-chat.ts:855`, `:859` (tool rows, at `741b0e8684`) | `:792` (completed), `:806`, `:821`, `:844`, `:863` (started) |
| `server/mcp-gate.ts:211-235` (`outputSchema`, at `26a102f16`) | `:213-237` |
| `server/drivers/claude.ts:821-822` (the comment "refreshed every turn") | `:822-823` |
| `server/system-prompt.ts:296` (`BASH_MAX_TIMEOUT_MS`) | `:305`. It was also `:305` at `741b0e8684`, so the batch 24 line "`system-prompt.ts:296` hold" was wrong |
| `server/workspace-backup-policy.ts:65-66`, `:82` (`hook-tokens` left out of backups) | `:97`. It was also `:97` at `741b0e8684`, so the cite `:82` was wrong then |
| `server/index.ts:8152-8154` (the snapshot before dispatch, at `fcce0b6de`) | `:8133` |
| `server/index.ts:12715-12822` (the hook route, at `fcce0b6de`) | the capability kind `:12751`, the route `:12841-12844` |
| `server/index.ts:6933` (the digest line in a context rebuild, at `fcce0b6de`) | `:6922` |
| `server/index.ts:6724-6735` (the fold calls `scheduleTurnDigest`, at `fcce0b6de`) | `:6713`, and the room call at `:6780` |
| `server/index.ts:5379-5384` (`clearTurnDigestState`) | `:5378` |

The cites of `server/index.ts:5387-5505` at `fcce0b6de`
(`TOOL_RESULT_SPILL_MAX`, `ingestEngineHook`, `scheduleTurnDigest`) are at
the same lines at `551b3a887f`: `:5387`, `:5390`, `:5432`. The other cites
of `server/drivers/claude.ts` in section "Changes up to `26a102f16`" hold
(`:306`, `:829-830`, `:839-845`, `:1011`, `:1721`). The commits
`3da8392808` and `bfefcb28e6` change only other lines of that file.
`server/request-auth.ts:417` holds, because the range changes only lines
after `:711`.

Problems of section 5 of [`changelog.md`](../changelog.md): none is new
here. Item 3 makes the open question of P523 about a spare process apply
to more turns. It is not a fault that a release has seen.

### Notes from other groups and worktrees

- No note of batch 25 names this file. The note of
  `batch-25/security/bot-box.md:46` refuses a batch 24 note on
  `server/checkpoints.ts` for `bot-box.md`. It does not change this file.
- The batch 24 note on the tool rows of the chat API driver
  (`batch-23/store/notes-for-other-files.md:1627`) is applied again: the
  rows moved (table above).

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

Batch 26 read the range `551b3a887f..3597bf62b6`, backend only. The tag
v0.1.200 is `a475ee0999`, and v0.1.201 is `3597bf62b6`. Each line in
this section is at `3597bf62b6`. No commit of the range was given to
this file. The work was a check of each citation and of the notes of
other groups.

This command lists the commits that change a file that this file or its
plan cites:

```
git log --oneline --no-merges --full-history 551b3a887f..3597bf62b6 -- <the 88 cited paths>
```

It gives 53 commits. 27 of them change only window files or only
`server/index.ts` among the cited files. The other 26 change another
cited backend file. The items below have each one that touches this
feature.

1. **No commit changes the digest, the hooks or the checkpoint.** This
   command gives no output:
   `git log 551b3a887f..3597bf62b6 -- server/digest.ts server/hooks server/drivers/claude-hooks.ts server/checkpoints.ts server/checkpoints-worktree.ts server/host/late-tool-results.ts server/host/tool-results-sweep.ts server/tool-result-spill.ts server/shell-timeout-hint.ts packages/phone-protocol/src/digest.ts server/commands.ts`.
   The diffs of `server/index.ts` and `server/drivers/claude.ts` in the
   range have no added or removed line with "digest", "checkpoint",
   "fullResult", "hookCoverage", "ingestEngineHook", "hook-tokens" or
   "OMB_HOOK". In `server/drivers/claude.ts` the hook import line changed
   only because `03a0dc19fc` added an import next to it
   (`withoutSessionNaming`, which sets `CLAUDE_CODE_DISABLE_TERMINAL_TITLE`,
   `server/drivers/claude-session-naming.ts:1-5`).
2. **Since v0.1.200 the work of a Claude subagent is not in the digest**
   (`c699f80144`, first in v0.1.200, and `3ae5232968`, first in
   v0.1.201).
   - Before: at `551b3a887f` the driver dropped only the stream text of a
     subagent (`server/drivers/claude.ts:1209` at `551b3a887f`). An
     `assistant` frame of a subagent still gave `item.started` for each
     `tool_use` block (`:1257` at `551b3a887f`). So the tools of a
     subagent became activity rows of the parent turn, and the digest
     counted them.
   - `c699f80144` stops each `assistant`, `user`, `stream_event`,
     `system` and `result` frame that has `parent_tool_use_id` before the
     parent turn reads it. The reason of the commit: the reports of a
     subagent got into the parent chat
     (`docs/verification/claude-subagents.md:3-7`).
   - `3ae5232968` sends these frames to the subagent part
     (`server/drivers/claude.ts:1158-1161`). The host keeps each
     subagent in its own row of kind `subagent`, with its tool calls as
     entries of that row (`server/host/subagent-messages.ts:77-78`).
     `handleClaudeUserFrame` gives no `item.completed` for the result of
     a subagent tool (`server/drivers/claude-subagents.ts:159-162`).
   - `buildTurnDigest` counts only rows of kind `activity`
     (`server/digest.ts:55`). So since v0.1.200 the tools that a subagent
     calls do not count in `tools` or `toolCalls`. A full result of a
     subagent tool also finds no activity row, so the hook route ignores
     it: "tool not observed in this turn" (`server/index.ts:5411`).
     Whether Claude Code sends `PostToolUse` for the tools of a subagent
     was not checked.
   - The tool call that starts the subagent comes from a frame of the
     parent with no `parent_tool_use_id`, so it is still a tool row of
     the parent turn (`server/drivers/claude.ts:1158`).
   - This is inferred from the code. No test of the digest with a
     subagent was found (`server/claude-subagents.e2e.test.ts` and
     `server/claude-subagent-chat.e2e.test.ts` have no line with
     "digest"). Neither commit message names the digest.
3. **The checkpoint git pool is now known, and a cancelled job does not
   run** (`048a7c9ca9`, first in v0.1.200).
   - Each git call of a checkpoint runs through `checkpointGitSlots`
     (`server/checkpoints.ts:22`, `:260`). The pool has 4 slots, or
     `OMB_CHECKPOINT_GIT_MAX` (`server/job-slots.ts:98`). This closes one
     item of section 9.
   - After a job gets its slot, `run` now checks the stop signal before
     it starts the job (`server/job-slots.ts:75`). So a git call whose
     turn stopped while it waited for a slot does not start. Before, it
     ran once it got the slot.
4. **A third copy of the thread fields of the bot safety digest**
   (`fc7eb31a5b`, first in v0.1.200). The new `threadSafetyPart` gives one
   thread's part of the digest for the row layout of the registry
   (`server/bot-safety-digest.ts:79-97`). Its fast path names the seven
   fields by hand again (`:81-89`). The write itself reads the list
   (`:91-95`). `botSafetyPart` gives the bot's own part (`:68-77`). Only the "flipped" registry uses them
   (`server/registry-flipped.ts:39`, `:266`;
   `server/registry-flipped-load.ts:196`), and the server makes that
   registry only when the data folder is flipped to rows
   (`server/registry-dual.ts:294-297`). The test of batch 24
   (`server/bot-safety-digest.test.ts:129-141`) calls only
   `botSafetyDigest`: the test file did not change in the range and has
   no line with `threadSafetyPart`. So a field added to
   `THREAD_SAFETY_FIELDS` and not to the fast path of `threadSafetyPart`
   fails no test of that file. The `registry-c2-*` tests were not read.
   This is new for P1476.
5. **The other cited files that changed change only lines of other
   features.** `server/system-prompt.ts` (`8f23bf6eab`, `d60a95ba58`),
   `server/request-auth.ts` (`15d2d6af85`, `372ee8c9fb`, `4af3a242ed`),
   `server/workspace-backup-policy.ts` (`fc7eb31a5b`, more registry
   files left out of backups), `server/bot-box/env.ts` (`c241ac559c`, the
   prefix `QODER_`), `server/perf/turn-timings.ts` (`706bcccac4`),
   `server/message-db.ts` (`2a11ff3dfe`, `3ae5232968`, `40a8fdb3ae`,
   `181d94661c`), `server/store.ts` and `scripts/bundle-server.mjs`
   (`36f5e324bc`). The two end-to-end tests of this feature changed only
   their environment (`NODE_COMPILE_CACHE`, `181d94661c`;
   `server/digest.e2e.test.ts:85`, `server/hooks.e2e.test.ts:74`).
6. **Lines that moved.** Each new line was checked by its text.

   | Cited as (at `551b3a887f`, unless named) | At `3597bf62b6` |
   |---|---|
   | `server/system-prompt.ts:305` (`BASH_MAX_TIMEOUT_MS`) | `:322` |
   | `server/workspace-backup-policy.ts:97` (`hook-tokens` left out of backups) | `:98` |
   | `server/request-auth.ts:417` (the compact route) | `:433` |
   | `server/index.ts:8133` (the snapshot before dispatch) | `:8122` |
   | `server/index.ts:12751` (the capability kind), `:12841-12844` (the hook route) | `:12708`, `:12798-12801` |
   | `server/index.ts:6922` (the digest line in a context rebuild) | `:6912` |
   | `server/index.ts:6713`, `:6780` (the calls of `scheduleTurnDigest`) | `:6703`, `:6770` |
   | `server/index.ts:5378` (`clearTurnDigestState`) | `:5369` |
   | `server/index.ts:5387`, `:5389`, `:5390`, `:5432` (`TOOL_RESULT_SPILL_MAX`, `DIGESTS_AFTER_COMPACTION`, `ingestEngineHook`, `scheduleTurnDigest`) | `:5378`, `:5380`, `:5381`, `:5423` |
   | `server/index.ts:5425-5426` (the spill and `fullResult`) | `:5416-5417` |
   | `server/drivers/claude.ts:1544` (`engineStart: "cold"`), `:1721` (`hooks: true`) | `:1543`, `:1720` |
   | `server/message-db.ts:25`, `:71`, `:77` (the Today kinds and the two partial indexes) | `:27`, `:73`, `:79` |
   | `server/message-db.ts:93-99` (`command_receipts`) | `:95-101` |
   | `server/message-db.ts:262-277` (`withCommandReceipt`) | `:250-265` |
   | `server/message-db.ts:507-514` (`workRows`), `:536-547` (`attentionRows`) | `:493-500`, `:522-533` |
   | `server/message-db.ts:832-833` (search ranks digests last) | `:821-822` |
   | `packages/phone-protocol/src/wire.ts:439-445` (`WireMessage` and `digest`) | `:441-448` |
   | `scripts/bundle-server.mjs:53-54` (the `Stop` hook in a comment, at `fcce0b6de`) | `:69` (`:67` at `551b3a887f`) |

   These cites hold at `3597bf62b6`: `server/drivers/claude.ts:302-307`,
   `:306`, `:822-823`, `:828`, `:829-830`, `:838`, `:839-845`, `:880`,
   `:897-900`, `:925-929`, `:1011`, `:1020`;
   `server/drivers/openai-chat.ts` (no diff in the range);
   `server/bot-box/env.ts:32`, `:34`; `server/perf/turn-timings.ts:182`;
   `server/mcp-gate.ts:213-237`. The comment "rotates per turn" is still
   in `server/hooks/omb-hook.ts:3`. A cite in an older section stays
   correct for the commit of that section.

### Notes from other groups (batch 26)

- Engines worktree, batch 26 (`context.md:71`, `lead.md:36`, `:48`,
  `engines.md:50`, `:94`): `BASH_MAX_TIMEOUT_MS` is
  `server/system-prompt.ts:322` at `3597bf62b6`, for this file at
  `:587`, `:646`, `:1076` and the plan at `:144`. Checked and applied:
  the row in item 6, and the pointer of section 3.8 item 3 and of the
  plan now name `:322`. The lines `:587` and `:646` are in the sections
  of `741b0e8684` and `551b3a887f`. Each is correct for its own commit,
  and `:587` already has a pointer, so they get no second note.
- The advisor of this batch named `048a7c9ca9` (`server/job-slots.ts`)
  and `fc7eb31a5b` (`server/bot-safety-digest.ts`). Both are in items 3
  and 4.

Problems of section 5 of [`changelog.md`](../changelog.md):

- **One slow or stuck part blocks all the others.** Item 3 makes it a
  little smaller: a stopped turn no longer starts a git call that
  waited for a slot. The pool has 4 slots for all bots, so the snapshot
  of one turn can wait for the git calls of other folders. P517 stands.
- **A secret or an access right in the wrong place.** Item 4 adds one
  more hand copy of a list of access fields, with no test that names it.
  It is a risk, not a fault that a release had (P1476).

## 2. Files read completely

Line counts are the lengths of the files. "Ranges" means that only those
lines were read.

### Group `core`

| File | Lines |
|---|---|
| `server/digest.ts` | 164 |
| `shared/digest.ts` | 1 |
| `packages/phone-protocol/src/digest.ts` | 40 |
| `packages/phone-protocol/src/wire.ts` | ranges 1-20, 420-500, 520-532 of 1000 |
| `packages/phone-protocol/src/wire-tool.ts` | 23 |
| `server/turn-outcome.ts` | 157 |
| `server/digest.test.ts` | 268 |
| `server/tool-results.ts` | 71 |
| `shared/redact.ts` | 168 |
| `shared/tool-name.ts` | 22 |

### Group `host-wiring`

| File | Lines |
|---|---|
| `server/index.ts` | ranges 55-70, 1560-1830, 2325-2350, 5020-5050, 5360-5515, 6340-6362, 6630-6815, 6920-6940, 7795-7810, 8115-8170, 8380-8400, 8988-9005, 9585-9620, 12078-12132, 12705-12845 of 15253 |
| `server/host/late-tool-results.ts` | 91 |
| `server/host/tool-results-sweep.ts` | 218 |
| `server/tool-result-spill.ts` | 12 |
| `server/checkpoints.ts` | 923 |
| `server/message-db.ts` | ranges 1-130, 165-198, 212-285, 495-560, 700-860 of 1000 |
| `server/commands.ts` | 35 |
| `server/store.ts` | ranges 1100-1145, 1215-1250 |
| `server/contracts.ts` | ranges 196-200, 300-312 |

### Group `engine-hooks`

| File | Lines |
|---|---|
| `server/hooks/omb-hook.ts` | 83 |
| `server/hooks/omb-hook.test.ts` | 142 |
| `server/hooks.e2e.test.ts` | 250 |
| `server/proxy-paths.ts` | 31 |
| `server/bot-box/env.ts` | 94 |
| `server/drivers/claude-hooks.ts` | 19 (54 at `26a102f16` and at `68e42e6e61`) |
| `server/drivers/claude-bot-settings.test.ts` | 113 |
| `server/drivers/claude.ts` | ranges 300-400, 1060-1140, 1260-1270, 1920-1945 of 1989 |
| `server/drivers/codex.ts` | ranges 67, 560-568, 1172-1200, 1340-1346, 1525-1583 of 1583 |
| `server/request-auth.test.ts` | range 700-800 of 969 |
| `scripts/bundle-server.mjs` | range 30-80 of 180 |
| `server/workspace-backup-policy.ts` | range 60-68 |

### Group `e2e-tests`

| File | Lines |
|---|---|
| `server/digest.e2e.test.ts` | 199 |
| `server/digest-control.e2e.test.ts` | 72 |
| `server/provider-error-digest.e2e.test.ts` | 73 |
| `server/cancelled-turn.e2e.test.ts` | 134 |
| `server/index.test.ts` | ranges 11892-11993, 13797-13872 of 15166 (no work-digest test, section 6) |
| `scripts/control-omb.ts` | ranges 125-176, 289-390 of 556 |

### Group `ui`

| File | Lines |
|---|---|
| `src/components/DigestChip.tsx` | 84 |
| `src/components/DigestChip.test.ts` | 97 |
| `src/lib/receipts.ts` | 11 |
| `src/lib/transcript-derivations.ts` | 64 |
| `src/components/CompactionChip.dom.test.ts` | 56 |
| `src/components/sidebar-preview.ts` | 112 |
| `src/state/store.tsx` | ranges 20-35, 110-135 of 3258 |
| `src/components/ChatView.tsx` | ranges 50-95, 640-700, 825-845 of 1180 |
| `src/components/GroupView.tsx` | ranges 15-30, 145-175, 270-295 of 625 |
| `src/locales/en.json` | ranges 2820-2840, 4570-4580, 8708-8716 |
| `src/lib/feature-flags.ts`, `src/components/chat-bubble.ts` | ranges 59-66, 60-75 |

### Group `docs`

| File | Lines |
|---|---|
| `docs/verification/digests.md` | 114 |
| `docs/plans/2026-09-14-phase-0-foundation.md` | 448 |
| `docs/verification/context-compaction.md` | ranges 40-105, 215-275, 295-312, 334-342 of 459 |
| `server/bot-safety-digest.ts` | 30 |
| `server/system-prompt.ts` | range 290-300 |
| `docs/announcements.md` | range 1-20, the rest by search |

### Read by the lead

`server/shell-timeout-hint.ts` (21 lines), `server/held-unread.ts` (14),
`server/message-db-attention.ts` (7), `server/host/room-transcript.ts`
(range 40-60), `server/index.ts` (ranges 1650-1685, 5386-5505, 6724-6800,
8150-8168).

### Release notes

`git log v0.1.182..HEAD` has 13 commits. None of them touches digests, hooks
or receipts. The release card of 0.1.182 and `docs/announcements.md` do not
name them either. There is no release note for this feature after v0.1.182.

## 3. How it works

### 3.1 What is kept in memory during a turn

The server keeps four maps for each thread. All four are in memory only
(`server/index.ts:5035`, `:5366-5370`):

| Map | Value | Set at |
|---|---|---|
| `turnStartedAt` | the start time | `turn.started` (`:6357`) |
| `turnCheckpoints` | bot, folder, commit hash, pin | before dispatch (`:8160`) |
| `liveTurnByThread` | the turn id of the engine | each event with a turn id (`:6350`) |
| `memoryRowsByThread` | the memory journal rows of the turn | `turn.completed` or `session.exited` (`:5034-5045`) |

`clearTurnDigestState` removes all four. A cancel before dispatch, a failed
set-up and the delete of a bot call it (`:2344`, `:8391`, `:8999`,
`:5379-5384`).

### 3.2 The checkpoint before a turn

1. The checkpoint folder is the folder of the turn, unless that folder is the
   private workspace of the bot (`server/index.ts:7803`).
2. Right before dispatch, the server waits for
   `checkpoints.snapshot(...)` with a pin named after the dispatch claim
   (`:8152-8154`). The comment says: "the engine must not edit the project
   until it settles". This wait has no time limit of its own. Each git
   call has a limit of 120 s (`server/checkpoints.ts:113`).
3. If the claim is no longer current, the server releases the pin and stops
   the set-up (`server/index.ts:8155-8158`).
4. Else the server stores the commit hash in `turnCheckpoints` (`:8159-8160`).
5. Room turns never set a checkpoint. So a room digest has no file list
   (`docs/verification/context-compaction.md:234-236`).
6. `snapshot` never throws. A git timeout turns checkpoints off for that
   folder. Three failures in a row turn them off for the bot
   (`server/checkpoints.ts:786-823`, `:131-141`).
7. At the start of each snapshot, in the queue of the folder, the sweep
   deletes old `tmp_pack_*` files. It never throws (changed after
   v0.1.187, `server/checkpoints.ts:744-758`, `:819` at `fa1a92378`).
   (At `741b0e8684` the snapshot also waits for the git work of other
   bots in the same folder, and stops their collections. See "Changes up to `741b0e8684`".)

### 3.3 The digest of a direct turn (`scheduleTurnDigest`)

The source is `server/index.ts:5432-5505`.

1. The fold gets `turn.completed`. It calls `scheduleTurnDigest` when it has
   a turn id (`:6724-6735`). The input has the reply, the error of a failed
   turn, the usage and `isCurrent`. `isCurrent` is true while the direct
   generation of the thread has not changed and the task exists
   (`:6663-6664`).
2. The function takes and deletes the start time, the checkpoint and the
   memory rows of the thread first (`:5445-5451`). So the state is gone even
   when the digest is not written.
3. If the turn is no longer current, it stops. No digest (`:5453`).
4. It builds the digest from the active path of the thread
   (`buildTurnDigest`, section 3.4). The duration is 0 when the start time is
   not known (`:5460`).
5. It sets the coverage from what it saw: `full` when each tool row of the
   turn has `fullResult: true`, `preview` when the turn has tool rows,
   `none` when not (`:5465`, `server/digest.ts:12-20`). The engine name is
   not used. The comment says: "Evidence is observed, never inferred from a
   provider's brand" (`server/digest.ts:12`).
6. It appends the digest message with the command receipt
   `digest.append` and the key `<thread>:<turn>` (`:5467-5476`). A repeat of
   the same key returns the first row and appends nothing
   (`server/store.ts:1138-1139`).
7. For a direct turn, it records the digest as "handed" to the engine of
   that instance (`:5477-5481`). So the same engine does not get the digest
   again in its next prompt (`server/digest-control.e2e.test.ts:35-36`).
8. With no checkpoint, it stops here (`:5482`).
9. Else it runs `checkpoints.diffWorkingTree` in a race against a 3,000 ms
   timer. The timer aborts the git work and gives `null` (`:5483-5496`).
10. When the diff gave files, the turn is still current and the row exists,
    it builds the digest again with the files. It keeps the coverage of the
    stored row, because a late hook can have changed it. It patches the row
    with the receipt `digest.files` (`:5497-5499`).
11. An error anywhere is written to the log and dropped (`:5500-5501`). So
    the promise always resolves.
12. At the end, it releases the pin of the checkpoint without a wait
    (`:5502-5504`).

The direct turn ends "busy" only after this promise. That wait is in
[`event-bus-fold.md`](event-bus-fold.md) 3.9 and 3.10
(`server/index.ts:6759`, `:6761`). The longest step is the diff, so a 1:1
turn in a project folder can hold "busy" and the queue for up to 3 s after
the reply.

Error paths and edge cases:

- A timeout of the diff gives a digest with no file list, and no message
  says why (`:5496-5497`).
- A crash between the turn end and step 6 loses the digest. The inputs were
  in memory (section 3.1). Nothing builds a missing digest at start. The
  readers found no such path.
- A crash during the turn loses the checkpoint hash, so the next digest has
  no file list. The pin is also a git ref on disk, and the next process
  removes it on first use (`server/checkpoints.ts:279-282`, `:354-377`).
- A failed turn gets a digest too, with the error and
  `turnSucceeded: false` (`server/provider-error-digest.e2e.test.ts:56-63`).
- A turn that the provider cut off keeps its partial text as the reply of
  the digest (`server/cancelled-turn.e2e.test.ts:86-98`).

### 3.4 Building the digest (`buildTurnDigest`)

The function is pure: no I/O and no wait (`server/digest.ts:52-93`).

1. It takes the activity rows of this turn that have a tool with an
   `itemId` (`:54-55`). A row of another turn, a row with no tool and a chip
   with no `itemId` do not count (`server/digest.test.ts:86-93`).
2. It groups them by tool identity, not by the title of the chip
   (`:56-57`). A name with a space or a `/` becomes `shell`
   (`shared/tool-name.ts:12-22`). The reason is a bug of the past: some
   engines put the whole command in the title, and the title went into a
   stored, searched and replayed row (`server/digest.test.ts:50-51`).
3. For each tool: the count, the failed count (`ok === false` only) and a
   sample. The sample is the first summary that the driver gave, at most
   300 bytes (`:58-62`). The digest does not redact the sample. It trusts
   that the driver did (`:61`).
4. It sorts the tools by count and keeps 8. `toolsDropped` is the number of
   other tools. `toolCalls` is the sum of all calls, with the dropped tools
   (`:65-67`, `:81-82`).
5. It takes at most 20 memory rows and maps `edited` to `updated`
   (`:69-72`).
6. The file list has one budget of 20 paths for changed, then added, then
   deleted. The paths over the budget go into `truncated` (`:95-108`). So a
   turn with 20 changed files shows no added or deleted path.
7. The reply: redact, then cut at the first sentence end (`.`, `!` or `?`
   before a space), then cut to 200 UTF-16 units (`:87`, `:110-115`).
8. The error: redact, put on one line, cut to 300 UTF-16 units (`:88`).
9. The usage is copied as it came (`:89`).

### 3.5 The text of a digest (`renderDigest`, `digestPromptLine`)

1. `renderDigest` joins parts with ` · ` after `[digest]`
   (`server/digest.ts:117-140`):
   1. `turn failed: <error>`, when there is an error.
   2. `tools: Bash ×12 (1 failed), …, +N more`, then
      ` (from tool previews)` when the coverage is `preview`.
   3. With no tools: "no tool activity observed in this turn" (`none`) or
      "no tool calls".
   4. `files: changed …; added …; deleted …; +N more paths`, or
      `files: none changed`, only when the digest has files.
   5. `memory: <kind> <path>, …` and `+N more memory changes`.
   6. `reply: <first sentence>`.
2. The whole text is at most 1,500 bytes, cut on a code point with ` […]`
   (`:139`, `:153-164`).
3. The text has no usage, duration or samples.
4. The phone apps split the tools part at `×N` and `(N failed)`. This is a
   text contract (`:121`).
5. `digestPromptLine` removes `[digest]` and gives one line:
   `[What <bot> did in an earlier turn: <body>]` (`:147-151`). The body
   includes the `reply:` part, which is model output.

### 3.6 The engine hooks of Claude Code

Only the Claude driver declares the capability `hooks: true`
(`server/drivers/claude.ts:1932`). The contract says: "hooks observe and
inject context, never decide state" (`server/contracts.ts:198-199`,
`:307-308`).

Set-up of a turn:

1. The server adds hooks when the adapter has the capability and
   `OMB_HOOKS` is not `0` (`server/index.ts:1810`, `:8133-8135`, room turns
   `:9603-9605`).
2. `hooksIntegration` makes an internal capability of kind `hooks` for the
   bot, thread and turn. It gives the engine `{ url: http://127.0.0.1:PORT,
   token }` (`:1811-1823`).
3. The token is the session bearer of the bot, thread, kind and grants. It
   stays the same from turn to turn. The record behind it is for one turn
   only (`:1650-1652`, `:1664-1673`). A new random token is made only for
   `perTurn` capabilities (`:1673`).
4. The driver writes the token to
   `<data>/hook-tokens/<24 hex of sha256(bot \0 thread)>/token`, mode
   `0600`, in a folder of mode `0700`. It writes only when the value
   changed, and a prestarted spare process does not write
   (`server/drivers/claude.ts:376-381`, `:1085-1089`).
5. It sets `OMB_HOOK_URL` and `OMB_HOOK_TOKEN_FILE` for the CLI
   (`:1090-1091`). The token is never in the arguments or the environment.
6. It writes the hook list into the private `--settings` file
   (`:1099-1108`). Since v0.1.195 the driver gives the path of that file to the
   Claude Agent SDK as its option `settings`
   (`server/drivers/claude.ts:1011` at `26a102f16`, changed in v0.1.195). The list (`server/drivers/claude-hooks.ts:13-18`;
   `:17-22` at `68e42e6e61`):

   | Event | Matcher | Mode | Claude Code limit |
   |---|---|---|---|
   | `PostToolUse` | all tools | in the background (`async`) | 60 s |
   | `PostToolUseFailure` | `Bash` | waits | 5 s |
   | `PreCompact` | all | waits | 5 s |
   | `SessionStart` | `compact` | waits | 5 s |

   `PostToolUse` runs in the background because Claude Code holds a tool
   result until each waiting hook exits, and each hook is a new process.
   Version 2.1.308 kills a background hook at its limit, so it gets 60 s
   (`claude-hooks.ts:10-12`; `:14-16` at `68e42e6e61`).
7. On POSIX the command is one shell line with single quotes. On Windows it
   uses `args`, which needs Claude Code 2.1.139 (`claude-hooks.ts:4-9`;
   `:8-13` at `68e42e6e61`).
8. The token folder is mounted read-only into the sandbox of the bot
   (`claude.ts:1267`). `OMB_HOOK_TOKEN_FILE` is on the allow list of the
   sandbox environment (`server/bot-box/env.ts:31`).
9. A bot's own `.claude/settings.json` cannot remove these hooks.
   `disableAllHooks` is dropped, and the hooks of the bot run next to ours
   (`server/drivers/claude-bot-settings.test.ts:38-54`, `:91-106`).
10. On/off of hooks is part of the process key, so a change starts a new
    CLI process (`claude.ts:1112-1134`). At `26a102f16` the key is at
    `server/drivers/claude.ts:872-889`, with `hooks` at `:880` (changed in
    v0.1.195).

The helper (`server/hooks/omb-hook.ts`):

1. It always exits with code 0 (`:1`, `:14-18`).
2. Its time budget is `OMB_HOOK_TIMEOUT_MS`, at most 4,000 ms. A fuse timer
   exits at the budget (`:8-9`, `:19-20`).
3. It reads stdin. Over 1 MiB, it exits and forwards nothing (`:10`,
   `:22-31`).
4. It exits when the JSON is bad, when the event name is missing, when the
   URL is not `http(s)://127.0.0.1[:port]` or when the token file is missing
   or empty (`:38-55`).
5. It posts `{ event, payload }` to `/api/internal/hook` with
   `Authorization: Bearer <token>`, no redirects, and an abort after the
   budget minus 300 ms (`:56-65`).
6. It prints `hookSpecificOutput` when the server gives it. It prints plain
   `context` only for `SessionStart` and `UserPromptSubmit`, because Claude
   Code reads plain output as context only for those events (`:68-74`).
7. Any other answer or error: exit 0 and print nothing (`:75-80`).

### 3.7 The hook route and what the server does with each event

The route (`server/index.ts:12715-12822`):

1. It accepts a live capability (constant-time compare), or the bearer of
   an ended turn that still owes results (`:12716`,
   `server/host/late-tool-results.ts:34-38`). Else 401.
2. The capability must be of kind `hooks` (`:12729-12747`). The bot and
   thread in the query must match the record (`:12750-12760`). Else 403.
3. It calls `ingestEngineHook` and answers with its JSON (`:12821`).

`ingestEngineHook` (`server/index.ts:5390-5430`):

1. After the turn ended, only `PostToolUse` counts (`:5394`).
2. `PreCompact`: the room session of that member is no longer trusted, and
   a chip "context compaction started (manual|auto)" is added
   (`:5396-5401`).
3. `SessionStart` with `source: "compact"`: a chip "context compacted —
   re-sent the last N digest(s)", and the answer `context` has the last 2
   digests since the last fresh start, as prompt lines (`:5402-5410`).
4. `PostToolUseFailure`: the shell-timeout hint (section 3.8).
5. `PostToolUse`:
   1. It needs `tool_use_id` and a `tool_response` (`:5413-5415`).
   2. It finds the activity row of that tool id in the live turn, or in an
      ended turn that owes it (`:5418-5419`). With no row, it does nothing.
      So a hook cannot make a row (`:5420`).
   3. With the key `<thread>:<turn>:<tool id>` and no `hook.ingest`
      receipt yet, it redacts the text, writes it to
      `<data>/tool-results/<thread>/<sha256(key)>.txt` (at most 512 KiB,
      file `0600`, folder `0700`), and patches the row with
      `fullResult: true` when the whole text fit (`:5421-5427`,
      `server/tool-result-spill.ts:6-12`).
   4. For a late result, it marks the tool id as saved. When each tool row
      of that turn now has a full result, it patches the digest to `full`
      and renders the text again (`:5428`, `server/digest.ts:22-28`). This
      patch has no command receipt.
6. Nothing reads the result files back. The row keeps only the flag
   (`server/host/tool-results-sweep.ts:5-6`). Only the Claude hook sets
   `fullResult` anywhere in the code.
7. A sweep removes old result files, but only on a Cloud home and only when
   `OMB_TOOL_RESULTS_SWEEP` is set (`server/host/tool-results-sweep.ts:43-48`,
   `:169-172`). On a desktop, the files stay.

The late-result window (`server/host/late-tool-results.ts`):

1. At the end of a turn, the server keeps the unsaved tool ids and the
   bearer of the turn for 60 s (`:3-4`, `:39-42`, `server/index.ts:1740-1746`).
2. The security invariant: "an ended turn's hooks bearer is honoured for
   nothing but saving the full output of that turn's own tool calls, each
   once, until LATE_TOOL_RESULT_MS after the turn ended" (`:24-25`).
3. Each tool id is accepted one time (`:79-81`). After all are in, the
   bearer gets 401 (`server/hooks.e2e.test.ts:171-174`).
4. A revoked generation keeps its bearer for this use. At most 64 are kept
   (`:5`, `:48-52`).
5. The window is in memory. A restart ends it, and the digest stays
   `preview`.

### 3.8 The shell-timeout hint

1. Claude Code 2.1.296 reports a Bash call that hit its limit as
   `PostToolUseFailure` with "Command timed out after …"
   (`server/shell-timeout-hint.ts:3-4`).
2. The server answers with `additionalContext`: do not run it again the same
   way. At `eb9059671` the answer also has a warning that the outcome is
   unknown, except for a simple `find /` search
   (`server/shell-timeout-hint.ts:6`, `:10-12`, `:18-21`) (changed in
   v0.1.193, and before it in `e9b81c01e5`). For a `find /` command, it names `mdfind -name` or a `find` with
   `-maxdepth`. Else it names a larger `timeout`, up to the cap
   (`:7-16`, `:18-21`).
3. The cap is one day: `BASH_MAX_TIMEOUT_MS = 24 * 60 * 60_000`
   (`server/system-prompt.ts:296`; `:305` at `741b0e8684` and at
   `551b3a887f`, see "Changes up to `551b3a887f`"; `:322` at
   `3597bf62b6`, see "Changes up to `3597bf62b6`"). The document says 600,000 ms
   (`docs/verification/digests.md:55`). The document is out of date.

### 3.9 The phase-0 plan against the code

| Item of the plan | State | Evidence |
|---|---|---|
| 0.1 A work digest for each turn | Built, changed | `server/digest.ts`, `server/index.ts:5432-5505`. Coverage is `full`/`preview`/`none`, not `chips`. Files come from one diff with a 3 s limit, not a second snapshot. The digest also has `error`, `toolCalls`, `toolsDropped` and `memoryDropped` |
| 0.2 `PostToolUse`: redact, write, dedupe | Built | `claude-hooks.ts:14` (`:18` at `68e42e6e61`), `index.ts:5413-5427` |
| 0.2 `PreToolUse` filters for noisy commands | Not built | No `PreToolUse` in `claude-hooks.ts:13-18` (`:17-22` at `68e42e6e61`) |
| 0.2 `PreCompact` guidance | Partly | A chip only (`index.ts:5396-5401`). The plan found that `PreCompact` cannot add context (plan `:380-385`) |
| 0.2 `SessionStart` re-send of digests | Built | `index.ts:5402-5410` |
| 0.2 `Stop` hook | Not built | `digests.md:37`. The comment in `scripts/bundle-server.mjs:53-54` still names `Stop`. It is out of date |
| 0.2 A 5 s timer in the helper | Changed | 4 s helper, 5 s Claude Code limit, 60 s for `PostToolUse` |
| 0.3 Typed turns with an output schema | Not built | No `outputSchema` in `server/index.ts` or `server/contracts.ts`. It is only in MCP tool schemas (`server/mcp-gate.ts:197-221`) |
| 0.4 A global launch budget | Not built | No `server/launch-budget.ts`. Only a test uses `launch.acquire` (`server/commands.test.ts:64-73`) |
| 0.5 Commands with receipts | Built | `server/commands.ts:1-35`, `server/message-db.ts:89-95`, `:254-272` |
| 0.6 Metrics | Not built as planned | No `server/metrics.ts`, no `prompt-shape` (search only) |
| 0.7 Replay by bytes | Built | 24,000 bytes (`server/context-rebuild.ts:157`). See [`context.md`](context.md) |
| 0.7 Compaction record and a manual compact route | Built, other shape | `POST /api/bots/:id/compact` (`server/request-auth.ts:372`) |
| 0.8 A benchmark driver | Not built | No `scripts/bench/` |

The plan made a claim that the code does not keep: "secrets in paths are
not a concern, contents never are read" (plan `:136-137`). The diff lists
paths only, but the checkpoint copies the contents of each file that is not
excluded into the shadow repository (section 8, P521).

## 4. The data

### 4.1 The digest type

`packages/phone-protocol/src/digest.ts:2-40`. `shared/digest.ts:1` only
exports it again, so the server, the window and the phone apps share it.

```ts
type HookCoverage = "full" | "preview" | "none";
interface DigestFiles { changed: string[]; added: string[]; deleted: string[]; truncated?: number }
interface DigestTool { name: string; count: number; failed: number; sample?: string }
interface TurnDigest {
  turnId: string; botId: string; threadId: string;
  at: number; durationMs: number;
  tools: DigestTool[]; toolCalls?: number; toolsDropped?: number;
  files?: DigestFiles;
  memory: Array<{ path: string; kind: "created" | "updated" | "deleted" }>; memoryDropped?: number;
  reply: string; error?: string;
  usage?: { input: number; output: number; cachedInput?: number; costUsd?: number | null };
  hookCoverage: HookCoverage;
}
```

`files` is absent when no diff ran. It is not an empty list. The window keeps
that difference: it never says "0 files changed"
(`src/components/DigestChip.tsx:24`).

### 4.2 The limits

| Limit | Value | Unit | Source |
|---|---|---|---|
| `MAX_TOOLS` | 8 | tools | `server/digest.ts:30` |
| `MAX_FILES` | 20 | paths, one budget for 3 lists | `:31`, `:95-108` |
| `MAX_MEMORY` | 20 | rows | `:32` |
| `REPLY_CHARS` | 200 | UTF-16 units, no marker | `:33`, `server/tool-results.ts:13-17` |
| `ERROR_CHARS` | 300 | UTF-16 units, no marker | `:34` |
| `RENDER_BYTES` | 1,500 | UTF-8 bytes, marker ` […]` | `:35`, `:153-164` |
| Tool name | 160 | bytes | `:58` |
| Sample | 300 | bytes | `:62` |
| Memory path, file path | 512 | bytes | `:70`, `:99` |
| Digests re-sent after a compaction | 2 | messages | `server/index.ts:5389` |
| File diff | 3,000 | ms | `server/index.ts:5492` |
| One git call | 120 | s | `server/checkpoints.ts:113` |
| Age of a `tmp_pack_*` file before the sweep deletes it (changed after v0.1.187) | 10 | min | `server/checkpoints.ts:117` at `fa1a92378` |
| Hook helper | 4,000 | ms | `server/hooks/omb-hook.ts:9` |
| Hook input | 1 | MiB | `omb-hook.ts:10` |
| Late result window | 60 | s | `server/host/late-tool-results.ts:4` |
| One full result file | 512 | KiB | `server/index.ts:5387` |

Two units are mixed: the reply and the error count UTF-16 units, and the
other limits count UTF-8 bytes.

### 4.3 Where it is stored

1. A digest is a row of the table `messages` in `<data>/messages.db` with
   `kind = 'digest'`. `text` is the rendered line. `json` has the full
   message, with the digest at `$.digest` (`server/message-db.ts:51-60`,
   `:516`). The file is mode `0600`, WAL, `synchronous = NORMAL` (`:40-50`).
2. A partial index covers `activity`, `digest` and `options` rows for the
   Today page (`:21-23`, `:67`).
3. `command_receipts(kind, key, at, result)` has the primary key
   `(kind, key)` (`:89-95`). The receipt and the change commit in one
   transaction (`:254-272`). The reading of the readers found no code that
   removes receipts.
4. The append passes the row through `redactBotAuthored`
   (`server/store.ts:1136`). The patch with the file list does not redact
   (`:1234-1246`).
5. The message on the wire has `kind: "digest"`, `text`, `digest`,
   `turnId`, `requestMessageId`, `turnSucceeded` and, in a room, `from`
   (`packages/phone-protocol/src/wire.ts:439-445`, `server/index.ts:5467-5476`).
6. The tool row has `tool.itemId` and `tool.fullResult`. The comment says:
   "Private server-local spill paths are not exposed to clients"
   (`packages/phone-protocol/src/wire-tool.ts:18-22`).

### 4.4 Files on disk

| Path | Content | Mode | Removed |
|---|---|---|---|
| `<data>/checkpoints/<bot>/<16 hex of sha256(folder)>/` | The shadow git repository | `0700` | Garbage collection (`server/checkpoints.ts:714-741`). Also, each snapshot and each collection delete `tmp_pack_*` files older than 10 minutes (changed after v0.1.187, `:744-758`, `:768`, `:819` at `fa1a92378`) |
| `<data>/tool-results/<thread>/<sha256(key)>.txt` | One full tool result, redacted | `0600` | Cloud home with the sweep on, else never |
| `<data>/hook-tokens/<24 hex>/token` | The hook bearer | `0600` | No removal found in `server/drivers/claude.ts`. Left out of backups (`server/workspace-backup-policy.ts:65-66`; `:97` at `741b0e8684` and `551b3a887f`) |

### 4.5 What the checkpoint never copies

`EXCLUDES` (`server/checkpoints.ts:27-109`): version-control folders,
`.openmausbot-secrets/`, dependency, build and cache folders, logs,
`*.env*`, `.env`, `.env.*`, `*.pem`, `*.key`, pictures, media, archives,
databases and model weights. Since v0.1.194 it also has disk and VM images, app
packages and installers (`server/checkpoints.ts:101-116` at `26a102f16`,
changed in v0.1.194). A folder with a valid `CACHEDIR.TAG` is also
left out (`:439-476`). The checkpoint refuses the filesystem root, the home
folder, Desktop, Documents and Downloads (`:160-187`). Every other file is
copied, for example a `credentials.json`.

## 5. The UI

### 5.1 The digest chip

`src/components/DigestChip.tsx:20-47`.

1. No digest on the message: nothing.
2. The label is "Worked for {duration}" when the duration is over 0, then a
   work phrase when the turn did work, joined by ` · ` (`:28-30`).
3. The work phrase: "Did {tools} tool calls · {files} files changed" and
   its singular forms (`src/locales/en.json:2823-2824`, `:8711-8714`).
4. The tool number is `toolCalls`. Without it, it is the sum of the counts
   with a `+` when tools were dropped: "Did 12+ tool calls" (`:26`).
5. The file number is changed + added + deleted + truncated. With no
   `files`, the phrase has no file part (`:24`).
6. Memory work makes the chip show, but the label does not count it
   (`:25`).
7. An empty label: nothing (`:31`).
8. A "View trace" button opens the trace dialog of the turn (`:40-44`).
9. The tooltip (`title`) is the full digest text, or "What this turn did"
   (`:35`).

Not shown: tool names, failed counts, samples, paths, the reply, the
error, the usage and the coverage. No locale text names the coverage.

Accessibility: the button is a real `<button>`. The icon has no
`aria-hidden`. The full text is only in a tooltip, which a keyboard or a
touch screen does not show well. The label can be cut by `truncate`
(`:35-42`).

### 5.2 Where the chip shows

1. In a 1:1 chat, only when `features.showToolCalls` is on, and in the
   Advanced mode only when the activity toggle for tools is on too
   (`src/components/ChatView.tsx:676-677`, `:791`).
2. In a room, only when `showToolCalls` is on (`src/components/GroupView.tsx:145`,
   `:285-286`).
3. When the chip is hidden, the digest row is a quiet row
   (`src/components/chat-bubble.ts:65-71`).

### 5.3 Receipts in the rest of the window

1. The "working" state reads the last message that is not a receipt
   (`ChatView.tsx:835`). So a late digest does not start the working dots
   again.
2. The Retry button skips receipts (`src/lib/transcript-derivations.ts:27`).
   A room skips only digests and compactions, so a call record can be the
   Retry target there (`GroupView.tsx:157-165`).
3. The sidebar preview skips receipts (`src/components/sidebar-preview.ts:19-22`,
   `:43-58`).
4. A digest does not end the "marked unread" state of a conversation,
   because it is not a reply (`server/held-unread.ts:4-7`).

### 5.4 The phone apps

The document says that the desktop and Android apps hide an empty receipt.
The phone parsers stop at the last `reply:`, even when the reply has ` · `
(`docs/verification/digests.md:73-95`). The readers did not read the phone
code.

## 6. The tests

| Test file | What it guarantees |
|---|---|
| `server/digest.test.ts` (19 cases) | Counts by tool identity, the failed count, the first sample, the order (`:32-48`). Command titles become `shell` and no command text is in the line (`:50-84`). Rows of other turns do not count (`:86-93`). 8 tools kept, `toolCalls` = 55 (`:95-104`). Memory `edited` → `updated` (`:106-118`). First sentence and 200 units (`:120-125`). Error on one line, a key masked, 300 units (`:127-138`). No lone surrogate (`:140-147`). A webhook secret masked (`:149-154`). 30 files → 20 and `truncated` 10 (`:156-161`). Byte limits stay valid UTF-8 (`:163-174`). The text stays under 1,500 bytes (`:200-207`). Coverage depends only on what was seen, for 8 engine kinds (`:225-240`). The late upgrade runs once (`:242-255`) |
| `server/hooks/omb-hook.test.ts` | Large answers are fully written before exit. Input over 1 MiB is not sent. A redirect is not followed. Bad input and no server give exit 0. The bearer and body are right. A server that never answers: exit in under 5 s. `context` printed only for `SessionStart` (`:50-141`) |
| `server/hooks.e2e.test.ts` | Full results written per call, mode `0600`, no path on the row, digest `full` (`:113-137`). A forged bearer gets 401 (`:140-143`). Late results: the digest is `preview` first, then `full`. The ended bearer gets 403 for another bot or thread, and 401 after all results are in (`:146-175`). Compaction: two chips and the re-sent digest line (`:181-204`). The shell-timeout hint (`:208-233`). `OMB_HOOKS=0` gives `preview` (`:236-249`) |
| `server/digest.e2e.test.ts` | One digest per turn for ACP, Claude, Codex and Pi fakes. Its counts equal the tool rows (`:109-131`). A file added during the turn is listed, and an edit of the person before the turn is not (`:133-150`, `:165-196`). The digest reaches another engine after a switch (`:152-161`) |
| `server/digest-control.e2e.test.ts` | Two turns give two digests. The same engine does not get them again. `full` with hooks. A reused tool id gets its own file. No data folder path on the wire. Room digests name the speaker. Two `digest.append` receipts in the database (`:30-63`) |
| `server/provider-error-digest.e2e.test.ts` | A 429 or 503 gives a digest with the error and `turnSucceeded: false`. The key is not in the digest or the log. The log has the class and status only (`:50-68`) |
| `server/cancelled-turn.e2e.test.ts` | A turn cut off by the provider keeps its partial reply in the digest (`:86-98`) |
| `server/drivers/claude-bot-settings.test.ts` | A bot cannot turn our hooks off. Symlinks and a FIFO are refused or skipped (`:38-87`) |
| `src/components/DigestChip.test.ts` | The label rules, singular forms, `12+`, no "0 files", the tooltip (`:19-96`) |

Not tested (from the reports):

- the shared file budget across the three lists
- a restart during or after a turn
- a diff that times out
- secret file names in the diff
- the usage in a digest
- the digest of the automatic retry of a failed turn
- the chip on Windows (the end-to-end suites are POSIX only)
- `server/index.test.ts` has no work-digest test

## 7. Ours compared

What we have now: `bot-protocol` has `event.rs`, `ids.rs` and `message.rs`.
`bot-core` and `bot-engine` have only `lib.rs`. We have no digest, no
receipt, no hook and no checkpoint. No step of the plan names them.
Decision D20 gives each turn one `turn.completed` as the last event, and P37
and P124 ask for the turn end and the usage in one transaction. The digest
fits after those.

| Part of the reference | Reference files | Our crate and module | Step | State |
|---|---|---|---|---|
| The digest type and message kind | `packages/phone-protocol/src/digest.ts`, `wire.ts:439-445` | `bot-protocol`, `message.rs` (a `Digest` kind) | 8 or later | Not planned |
| Build and render (pure) | `server/digest.ts` | `bot-core`, `digest.rs` | after 8 | Not planned |
| The schedule, the receipts | `server/index.ts:5432-5505`, `server/commands.ts`, `server/message-db.ts:89-95` | `bot-core`, `digest.rs`, the store of step 8 | after 8 | Not planned. Our store write with an id of the caller (D17) gives the dedupe |
| The memory lines | `server/index.ts:5034-5045` | `bot-core`, `memory` | 15 | See [`memory.md`](memory.md) 3.15 |
| The checkpoint and the file diff | `server/checkpoints.ts` | none | none | Not planned. If we port it, the credits of Cline, Roo-Code and Gemini CLI (`checkpoints.ts:5-9`) go into our `NOTICE`. The `NOTICE` of the reference does not have them |
| Claude Code hooks | `server/drivers/claude-hooks.ts`, `server/hooks/omb-hook.ts` | `bot-engine`, a Claude adapter | none | Not planned. Step 9 has one ACP adapter, and in the reference no ACP driver has hooks |
| The hook route and the late window | `server/index.ts:5390-5430`, `:12715-12822`, `server/host/late-tool-results.ts` | `bot-core` | none | D10: no HTTP. A hook would reach the core another way |
| The shell-timeout hint | `server/shell-timeout-hint.ts` | `bot-engine`, the Claude adapter | none | Not planned |
| The re-send after a compaction | `server/index.ts:5402-5410` | `bot-core`, context | new step of P247 | See [`context.md`](context.md) |
| The digest line in context | `server/digest.ts:147-151`, `server/index.ts:6933`, `server/host/room-transcript.ts:50-51` | `bot-core`, context | new step of P247 | Not planned |
| The chip and receipts | `src/components/DigestChip.tsx`, `src/lib/receipts.ts` | `bot-desktop`, `ui/src/features/chat/` | after 8 | Not planned |
| Typed turns with an output schema | none (plan 0.3 only) | none | none | Not built in the reference |

Where we differ by design:

1. We have no HTTP server (D10). A hook helper of a Claude adapter would
   reach the core through a local socket or a pipe, not a route. The
   loopback check and the redirect refusal of the helper then change form.
2. Our chat API driver (step 5) runs the tools itself, so the core holds
   each full result. In the reference, only Claude hooks give `full`
   (section 3.7, step 6).

## 8. Where we can be better

Each point has a reason. A point that answers a problem of section 5 of
[`changelog.md`](../changelog.md) names it. The numbers P515 to P524 are the
proposals of this file.

1. **P515. The digest in the same transaction as the turn end.** Problem in
   the reference: a crash between the end of a turn and the digest write
   loses the digest. Its inputs are in four maps in memory, which are
   removed first (`server/index.ts:5445-5451`), and no code makes a missing
   digest at start. We build the digest without files from stored rows and
   write it in the transaction of `turn.completed` (P37, P124). The file
   list is a later patch. Changelog problem: "State lost at a restart or a
   crash" (v0.1.107, v0.1.165).
2. **P516. "Busy" ends before the file diff.** Problem in the reference: a 1:1
   turn in a project folder holds "busy" and the queue until the diff ends,
   up to 3 s (`server/index.ts:5483-5496`, `:6759-6761`). The wait has a
   limit, so the reference does not have a release problem here. With P515,
   the thread can be idle at once and the diff patches the digest later.
   This is a judgment call.
3. **P517. A time limit on the snapshot before dispatch.** Problem in the
   reference: dispatch waits for `checkpoints.snapshot` with no limit of its
   own (`server/index.ts:8152-8154`). Each git call can take 120 s
   (`server/checkpoints.ts:113`), and all git work of one folder is in one
   queue (`:263-276`). (At `741b0e8684` that queue is also shared by all
   bots of the folder, and on Windows a started collection of another bot
   is not stopped. See "Changes up to `741b0e8684`".) A slow git delays the start of the next turn. The
   number of git calls in one snapshot is not verified. Changelog problems:
   "One slow or stuck part blocks all the others" (v0.1.114, v0.1.177) and
   "A turn or a wait that does not end" (v0.1.132). Only when we build
   checkpoints.
4. **P518. No copy of the usage in the digest.** Problem in the reference:
   the digest holds a second copy of the usage that can disagree with the
   ledger. The room digest drops `cachedInput` (`server/index.ts:6797`),
   but the ledger of the same turn keeps it (`:6778`). The copy is never
   corrected (`server/digest.ts:89`). A search found no code that reads
   `digest.usage`, so nobody sees the wrong number today. We leave `usage`
   out, and a reader gets it from the usage row of P124 and P380 by the
   turn id. This is a judgment call: no harm now.
5. **P519. Full-result evidence is a capability of the driver.** Problem in
   the reference: only the Claude hook sets `fullResult`
   (`server/index.ts:5425-5426`). The chat API driver gives each tool row an
   `itemId` (`server/drivers/openai-chat.ts:816`, `:877`; `:852`, `:856` at
   `68e42e6e61`; `:792` at `551b3a887f`, see "Changes up to
   `551b3a887f`", item 2), so its turns are
   always `preview`, and the digest says "from tool previews"
   (`server/digest.ts:120-122`). The server ran those tools itself. Whether
   it keeps each whole result is not verified. A capability flag
   (for example `full_tool_results`) says that the driver gives full
   results. AGENTS.md asks for capability flags. This is a judgment call:
   no release problem.
6. **P520. Keep no full result that nothing reads.** Problem in the
   reference: each hook result is written to a file that nothing reads
   back (`server/host/tool-results-sweep.ts:5-6`). On a desktop the files
   stay forever (`:169-172`). The redaction knows only fixed key shapes
   (`shared/redact.ts:12-14`), so the output of `cat credentials.json` can
   stay on disk. The row in `messages.db` already has the preview, so the
   file adds only the rest of the output. We keep only the flag and the
   length. Changelog problem:
   "A secret or an access right in the wrong place" (v0.1.154, v0.1.182).
7. **P521. Secret file names stay out of the digest.** Problem in the
   reference: the diff lists each path that `EXCLUDES` does not name
   (`server/checkpoints.ts:27-109`). A `credentials.json` or `id_rsa` goes
   by name into a stored, searched and replayed row. The patch with the
   file list does not redact (`server/store.ts:1234-1246`), and the
   checkpoint copies the file contents too. When we build checkpoints, one
   deny list with a test applies to the copy and the digest, and paths go
   through the redaction. Changelog problem: "A secret or an access right
   in the wrong place" (v0.1.101, v0.1.182).
8. **P522. No reply sentence in the digest line.** Problem in the reference:
   `digestPromptLine` puts the first sentence of the reply into each context
   window (`server/digest.ts:138`, `:147-151`). The room window already
   shows the reply line of the speaker (`server/host/room-transcript.ts:56-66`),
   so the sentence is there two times and costs bytes. The line has the
   tools, files and memory only. The AGENTS.md rule on delegated turns does
   not apply: a context window does not open a delegated turn. This is a
   judgment call: no release problem.
9. **P523. A hook token that the shell of the bot cannot read.** Problem in
   the reference: the bearer stays the same for each bot and thread
   (`server/index.ts:1650-1652`). The token file is mounted into the sandbox
   of the bot, and its path is on the environment allow list
   (`server/drivers/claude.ts:1267`, `server/bot-box/env.ts:31`). The
   sandbox is for Linux only. On other systems the shell runs as the same
   user, so mode `0600` does not stop a read. So a shell command of the bot
   can probably post a `PostToolUse` for its own tool ids and mark the turn
   `full` with false text. It cannot make rows (`server/index.ts:5420`) or
   reach another bot (403). Whether the Bash tool gets that variable is not
   verified. A random token for each turn makes a token useless after its
   turn. Claude Code starts the hook and the Bash tool, so the fix that
   keeps the token from the Bash tool is open. Changelog problem: "A secret
   or an access right in the wrong place" (v0.1.181). Only when we build a
   Claude adapter.
10. **P524. The file list says whose changes it has.** Problem in the
    reference: the diff compares the commit before the turn with the folder
    after it (`server/checkpoints.ts:905`). An edit of the person or of
    another thread in the same folder during the turn is listed as work of
    the bot. A digest field "changed during the turn, maybe not by this
    bot" is honest. This is a judgment call: no release problem.

11. **P1476 (changed in v0.1.194). The access digest reads one list of
    fields.** Problem in the reference: the bot safety digest checks seven
    thread fields by hand, next to the list `THREAD_SAFETY_FIELDS`
    (`server/bot-safety-digest.ts:13-15`, `:47-54`, `:56-62` at
    `26a102f16`). A field that a later change adds to the list, and not to
    the fast path, never reaches the digest. The digest is how a narrowed
    write of `bots.json` finds a change of access that no save named
    (`server/bots-text.ts:4-6`, `:43-44`). So a revoke made in place of
    only that field stays out of the file until the next whole write, and
    a crash in between brings the old access back. The digest is there so that
    a revoked permission always reaches the disk. (A test of the reference
    guards this: `server/bot-safety-digest.test.ts:129-141`. See "Changes
    up to `741b0e8684`", item 7.) This is the problem "a
    secret or an access right in the wrong place" of changelog.md section 5
    (releases v0.1.113, v0.1.178, v0.1.181, v0.1.192). It is a judgment
    call: no release had this fault yet. Proposal: we have no such digest,
    because each change of access writes its row and its event in one
    transaction. If we add a check of this kind, it reads the fields from
    one list, and a test fails when a field of the type is not in it.

Other points that need no proposal:

- The comments that say the token rotates each turn
  (`server/hooks/omb-hook.ts:3`, `server/drivers/claude.ts:1083-1084`), the
  `Stop` hook in `scripts/bundle-server.mjs:53-54` and the 600,000 ms in
  `docs/verification/digests.md:55` are out of date. Our docs page for the
  feature says what the code does.
- Two units of length (UTF-16 units and UTF-8 bytes) are in one type
  (section 4.2). We use one unit.

The problems of section 5 of `changelog.md` that the reference has here:

| Problem | Here | Proposal |
|---|---|---|
| A turn or a wait that does not end | No. Each wait has a limit: 3 s diff, 4 s helper, 60 s late window. The snapshot before dispatch has only the 120 s limit of each git call | P517 |
| State lost at a restart or a crash | Yes: the four maps, the late window, the hook capabilities | P515 |
| One slow or stuck part blocks all the others | Partly: one git queue for each folder, the snapshot wait. At `741b0e8684` the queue of a folder is shared by all its bots (see "Changes up to `741b0e8684`") | P517 (P516 is a judgment call) |
| A secret or an access right in the wrong place | Partly: the result files, secret file names, the hook token in the sandbox | P520, P521, P523 |
| Usage and cost numbers corrected | No harm now: the room digest drops cached input, but nothing reads the digest usage | none (P518 is a judgment call) |

## 9. Not verified

- Whether the Bash tool of Claude Code inside the sandbox gets
  `OMB_HOOK_TOKEN_FILE` (P523).
- The number of git calls in one snapshot, and the size of the global git
  slot pool (`server/job-slots.ts` was not read). (Batch 26: the pool has
  4 slots, `server/job-slots.ts:98` at `3597bf62b6`. See "Changes up to
  `3597bf62b6`", item 3. The number of git calls is still not verified.)
- Whether another limit stops a turn set-up that waits for the snapshot. A
  search of `server/turn-watchdog.ts` found none (P517).
- What a prestarted spare Claude process uses as its token, because the
  spare does not write the file (`server/drivers/claude.ts:1089`). (At
  `551b3a887f` spares are more common, see "Changes up to `551b3a887f`",
  item 3. Still not verified.)
- Whether `tool.summary` and `tool.output` are redacted before they are
  stored. The digest trusts the summary (`server/digest.ts:61`).
- Whether the automatic retry of a failed turn gets its own digest
  (`server/provider-error-digest.e2e.test.ts:46`).
- The phone code that hides empty receipts and splits the tools part
  (`docs/verification/digests.md:73-95`).
- What the trace dialog shows for a turn (`src/components/lazy-screens`).
- That `git add -A` uses the `.gitignore` of the folder under
  `GIT_WORK_TREE`. This is the normal behaviour of git, not checked in code.
- The fake engines of the end-to-end tests (`server/testing/fake-*.ts`).
- Other test files that name the digest kind (for example
  `server/person-stop.e2e.test.ts`, `server/today.test.ts`,
  `server/delta-context.test.ts`) were found by search and not read.
- Whether something removes old rows of `command_receipts`.
- (changed in v0.1.194) Whether Claude Code sends the same tool events to
  the hooks of the person that `OMB_CLAUDE_USER_HOOKS=1` adds as to the
  hooks of the helper. This is a behaviour of Claude Code, not checked.
- (changed in v0.1.195) How the Claude Agent SDK gives the option
  `settings` to the CLI. The driver gives a file path
  (`server/drivers/claude.ts:1011`). The SDK code was not read.
- (changed in v0.1.194) That no test checks that the fast path of
  `botSafetyDigest` and `THREAD_SAFETY_FIELDS` name the same fields.
  `server/bot-safety-digest.test.ts` was not read. (Batch 24 read it: a test checks this. See
  "Changes up to `741b0e8684`", item 7.)
- The lines of `server/index.ts` that this file cites at `fcce0b6de` and
  `eb9059671`. They are not mapped to `26a102f16`.
- The other lines of `server/checkpoints.ts` that this file cites at
  `fcce0b6de` (for example `:131-141`, `:160-187`, `:263-276`, `:354-377`,
  `:786-823`, `:882-923`). The range moved them by 16 to 21 lines, and some
  were already off before it. They are not mapped. (Batch 24 mapped most of
  them to `741b0e8684` by content, see "Changes up to `741b0e8684`". `:279-282` and
  `:354-377` are still not mapped.)
- (batch 25) The diff of `server/index.ts` in `741b0e8684..551b3a887f`
  was searched for the words of this feature and not read line by line.
  The diff of `server/drivers/openai-chat.ts` was read only at the tool
  rows. No test was run.
- (batch 26) Whether Claude Code sends `PostToolUse` to the hooks for the
  tool calls of a subagent (item 2 of "Changes up to `3597bf62b6`"). No
  test was run.
- (batch 26) The `registry-c2-*` tests of the flipped registry: whether
  one of them guards the fast path of `threadSafetyPart`
  (`server/bot-safety-digest.ts:81-89`). They were not read.
- (batch 26) The diff of `server/index.ts` in `551b3a887f..3597bf62b6`
  was searched for the words of this feature and mapped by its hunks. It
  was not read line by line.
