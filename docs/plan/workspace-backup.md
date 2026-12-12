# Plan: The workspace backup

Updated on 2026-12-12 to commit `3597bf62b6` (the tag v0.1.201, batch 26). The section "New proposals from batch 26 at `3597bf62b6` (v0.1.200 and v0.1.201)" adds P1876 and P1877 and new facts for P872, P875, P877 and P1629.

Updated on 2026-12-08 to commit `551b3a887f` (upstream main after v0.1.199, batch 25). The section "New proposals from batch 25 at `551b3a887f` (v0.1.199 and after)" adds P1743, and the section after it has new facts for P871, P874, P876, P879, P1578 and P1629.

Updated on 2026-12-07 to commit `741b0e8684` (upstream main after v0.1.198, batch 24). The section "New facts at `741b0e8684` (after v0.1.198) for proposals that exist, batch 24" has new facts for P871, P883, P1563 and P1629. It adds no proposal.

Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198, batch 23. The section "New proposals from batch 23 at `68e42e6e61` (v0.1.198)" adds P1650 and new facts for P871, P1563 and P1629, with lines at `68e42e6e61`. The sections of batches 21 and 22 are at `2bd09a761d` and `68e42e6e61`.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The section "New proposals from the update to `26a102f16` (v0.1.195)" adds P1563 and new facts for P871, with lines at `26a102f16`.

The proposals from the research file
[`../research/features/workspace-backup.md`](../research/features/workspace-backup.md)
(batch 15, reference commit `238f2c67e`, the version commit of v0.1.187;
updated on 2026-12-02 with the commits from `238f2c67e` to `54a74441f`, the
tag v0.1.190, and on 2026-12-03 with the commits from `b73c43d5e` to
`eb9059671`, the tag v0.1.193. The commits from `54a74441f` to `b73c43d5e`
were not read for this file).
The steps, the pull requests and the order are in [`README.md`](README.md).
The author decides each proposal. Then it becomes a decision, a pull request
or a choice, and its text leaves this file. A path that starts with
`crates/`, `docs/plan/`, `docs/research/`, `docs/decisions.md` or
`docs/comparison.md` is ours. All other paths are in the reference project.

- **Steps:** none yet. P870 proposes a backup step after step 8. P871 and
  P872 change step 6, and P881 adds a fact to P78 of step 8.
- **State:** all open. Decide P870 first.
- **The main finding:** the backup is an uncompressed tar, encrypted with
  AES-GCM under a scrypt key (`server/workspace-backup.ts:207`), and a
  compressed archive is refused (`:547-550`). The rule for links into
  followed folders changed five times in one day, and one case still
  depends on names (`server/workspace-backup-policy.ts:139-141`; `:147-149`
  at `54a74441f`).

## Proposals

### P870 (decision, plan). Add the workspace backup to the plan, as a step after step 8

- **Problem in the reference:** none for this point. It is a decision of
  scope. The feature exists since v0.1.72 (`docs/research/changelog.md`
  row v0.1.72), and the reference changed it in many commits after that
  (`git log` of `server/workspace-backup.ts`).
- **Proposal:** a new step "Export and restore the data folder" after step
  8, in `bot-core` (`backup/`), with Tauri commands in `bot-desktop` and two
  CLI commands in `bot-cli`. Record it as a new decision in
  `docs/decisions.md` (it widens D10's "all data is in one folder" with "and
  one encrypted file can carry it").
- **Options:** a) the step after step 8 (recommended): the store exists, and
  P871, P872 and P881 shape steps 6 and 8 at low cost. b) later, after step 15,
  when memory and routines exist. c) not planned: the person copies the
  folder by hand (the manual recipe of the reference,
  `apps/docs/content/docs/self-hosting/data-and-backups.mdx:112-122`).
- **Steps it touches now:** 6 (the `DataDir` knows which files are
  portable, P871, and the restore at open, P872) and 8 (the snapshot, P881).

### P871 (step 6, then the backup step). Carry an allowlist of portable kinds, not a denylist of credential names

- **Problem in the reference:** a credential file that is not on the
  denylist goes into the archive. The list is 13 rules of exact names
  (`server/workspace-backup-policy.ts:37-59`; 14 rules at `:43-67` at
  `54a74441f`, see the new facts below) plus 38 top-level names
  (`server/workspace-backup.ts:34-66`), and it grew in separate commits for
  token files (2026-09-21, v0.1.86 "token files out of backups"), the
  command allowlist, the HighLevel sign-in, the dated config copies, the
  Bot API keys of remote teammates and the GitHub sign-in (2026-11-24).
  Theme "A secret or an access right in the wrong place" (6 of 6 periods).
- **Proposal:** each file kind that `DataDir` writes (P18) has a mark:
  portable or local. The backup carries only portable kinds and refuses an
  unknown file at the top of the folder with a typed refusal that names it.
  Secrets are in the keychain (P19), so no secret kind is portable.
- **Reason:** a new secret kind is local by default, not portable by
  default. The settings file of the reference already works this way: an
  allowlist of 9 keys (`server/workspace-backup-policy.ts:7-10`).
- **Crate:** `bot-core`, `data_dir.rs` (the marks) and `backup/policy.rs`.

### P872 (step 6). A folder state that stops the start gives a typed refusal and a recovery screen, not a crash at each start

- **Problem in the reference:** two states make the start throw again at
  each try: a rollback that finds a conflict
  (`server/workspace-backup.ts:710`) and a safety copy with data but no
  journal (`:947-949`, test `server/workspace-backup.test.ts:1000-1021`).
  `server/index.ts:663-669` has no `try`, and `server/index.ts` has no
  `uncaughtException` handler. (Corrected at `3597bf62b6`: a crash guard
  exists, but it is installed at `server/index.ts:14888`, after the
  restore at `:671-675`. The problem stays. See the batch 26 section.) The server does not start until a person
  repairs `.backups` by hand. Both states need a change from outside the
  code: the journal is written before the first rename and never deleted
  (`server/workspace-backup.ts:969`, `:971`), so a missing journal means
  that something removed it, and a conflict needs a live file that
  something made during the swap. From reading, not run. Theme "State lost
  at a restart or a crash" (6 of 6 periods, and v0.1.74 "recover the
  embedded server after a crash").
- **Proposal:** the restore at open returns `Result<RestoreOutcome,
  RestoreRefusal>`. A refusal does not stop the app: the window shows a
  recovery screen with the paths of the safety copy and of the new data,
  and two choices: keep the old data, or keep the new data. The data stays
  untouched until the person chooses.
- **Crate:** `bot-core`, `backup/restore.rs`, called by the open of
  `DataDir`. The screen is in `bot-desktop`.

### P873 (backup step). Retry each rename of the swap and of the rollback on Windows

- **Problem in the reference:** the swap and the rollback use plain
  `renameSync` (`server/workspace-backup.ts:704`, `:711`, `:971-972`). The
  reference has `renameWithRetry` for `EPERM`, `EACCES` and `EBUSY`
  (`server/atomic.ts:26-51`: "Windows refuses a rename ... while a virus
  scanner or the indexer holds a handle") but does not use it here. A held
  file makes the restore roll back, and a held file during the rollback
  leaves the folder in the state of P872. Theme "Process control on Windows"
  (6 of 6, and v0.1.57 "EPERM unlink").
- **Proposal:** one `rename_with_retry` in `bot-core` (the same delays as
  the reference: 5, 10, 20, 40, 80 ms), used by the atomic write of P18 and
  by the swap. A test on Windows holds a file open during a swap.

### P874 (backup step). Durable export and swap

- **Problem in the reference:** the archive is written under its final
  name `workspace.ombbackup`, header first and tag last, with no temporary
  name (`server/workspace-backup.ts:461-465`). A crash leaves a file that
  looks complete. At restore it fails with "The backup password is
  incorrect, or the backup file is damaged." (`:538`), which sends the
  person to the wrong cause. The swap does no `fsync` of the data folder
  after the renames (`:970-974`). Theme "State lost at a restart or a
  crash" (v0.1.74 "recover the embedded server after a crash", v0.1.165 "a
  crash restarts cleanly and interrupted turns run again").
- **Proposal:** write `<name>.partial`, `fsync`, rename, `fsync` the folder.
  Separate the errors: a wrong password (the first chunk fails, with P877) and
  a damaged or short file are two typed refusals. `fsync` the data folder
  after the renames, before the journal says `committed`.

### P875 (backup step). Restore work off the UI and async threads, hashed once for each step, with a free-space check

- **Problem in the reference:** the staging and the commit hash every file
  with synchronous reads on the server thread, up to 10 GiB (50 GiB since
  v0.1.200), and the start
  does it a third time (`server/workspace-backup.ts:635`, `:672`, `:955`).
  The commit also copies every file synchronously (`:733`). The reference
  says: "it does not ... make restores nonblocking"
  (`docs/verification/backup-responsiveness.md:7-8`). Before the worker,
  an export paused the event loop for 5.4 s (`:28-33`). No code checks the
  free disk space, although a restore can hold four copies (section 4.3 of
  the research file). Theme "One slow or stuck part blocks all the others"
  (3 of 6: v0.1.114, v0.1.136).
- **Proposal:** each backup step runs in `spawn_blocking`. The stage
  verifies the hashes once. The commit and the start check only that the
  staged folder did not change (sizes and times of the manifest, or a hash
  of the manifest file). Check the free space before the staging and before
  the commit, with a typed refusal.

### P876 (backup step). A time limit on the export and on the maintenance lock

- **Problem in the reference:** `createWorkspaceBackup` waits for the
  worker with no timeout (`server/workspace-backup.ts:299-308`), and the
  gate has no timeout (`server/workspace-backup-maintenance.ts:19-38`).
  While it is shut, every change gets 503 and no turn starts
  (`server/index.ts:7448`, `:12548-12550`). A stuck export keeps the app in
  that state until a restart. Themes "A turn or a wait that does not end"
  (6 of 6, v0.1.132 "A stuck engine stops in minutes, not 15.") and "One
  slow or stuck part blocks all the others" (v0.1.114).
- **Proposal:** the lock holds a deadline from the size of the folder (or a
  fixed limit with a setting), and a cancel that the window can send. At the
  deadline the export stops, removes its job folder and opens the lock.

### P877 (backup step). Authenticated chunks instead of one GCM tag at the end

- **Problem in the reference:** one AES-256-GCM over up to 10 GiB (50 GiB
  since v0.1.200, see the batch 26 section) checks
  the tag only at `final()`. The whole plaintext tar is written to
  `archive.tar` before the reference knows that the file is good
  (`server/workspace-backup.ts:626-629`, `:535-536`). This is a judgment
  call: the reference parses nothing before the tag check (`:628`), and no
  release had a problem here.
- **Proposal:** the STREAM construction: a header with the salt and a nonce
  prefix, then chunks of 64 KiB to 1 MiB, each with its own tag and a final
  flag on the last one. Candidates: the `stream` module of the `aead` crate
  with `aes-gcm`, or the `age` format. Keep scrypt, with the parameters of
  the reference (N 2^17, r 8, p 1). Check each crate, its license and its
  API before the step.

### P878 (backup step). A link rule that does not depend on names: follow no links, or one fixed rule

- **Problem in the reference:** the link rule changed five times on
  2026-11-28 (670e47c53, 8ea0c6f8a, e4be59b5d, 12a8bf6e6, 413ce5078). One
  of them fixed login storage that reached the archive through a followed
  link (e4be59b5d). One order-dependent case remains: two top-level links
  where the second points below the first are both followed, and the folder
  is in the archive two times. With the names the other way round, the
  export is refused (`server/workspace-backup.ts:378`,
  `server/workspace-backup-policy.ts:139-141`, `:147-149` at `54a74441f`,
  from reading, not run). Theme
  "A secret or an access right in the wrong place": in v0.1.182 a saved
  file step "can no longer write through a link out of the conversation's
  folder". Also section 6 of the changelog (a feature changed and
  reversed).
- **Options:** a) follow no link: a link is a typed refusal that names it,
  except the app's own skill links, which the app makes again (simplest).
  b) follow a top-level link, and compute all followed targets before the
  walk, refusing any two that overlap in either order.
- **Recommendation:** a. Our data folder has no reason to hold links,
  because we make it ourselves.

### P879 (backup step). Tell the person about the clear-text copies, and let them remove them

- **Problem in the reference:** after a restore, `.backups/<id>/staged/`
  and `.backups/safety-<id>/data/` hold the whole workspace in clear text
  with no end date. `removeWorkspaceBackupJob` refuses the job of the last
  restore (`server/workspace-backup.ts:987-992`), and no UI shows the path
  or removes it (`src/components/WorkspaceBackupRecovery.tsx`). Theme "A
  secret or an access right in the wrong place" (v0.1.113 "Web pages no
  longer get owner access", v0.1.181 "each bot reaches only its own AI
  account's sign-in").
- **Options:** a) a "Remove the safety copy" action in Settings, with the
  path and the size, after the person checked the restore. b) a) plus a
  removal of the staged copy at the end of the swap (the receipt keeps the
  summary). c) keep the safety copy encrypted with the same password.
- **Recommendation:** b.

### P880 (backup step, with P74). The manifest carries the data format number, and the restore compares it

- **Problem in the reference:** the backup leaves out `data-format.json`
  (`server/workspace-backup.ts:58-63`), and the restore compares only the
  app version, and only when both versions look like `x.y.z` (`:636-642`).
  An `appVersion` of `unknown` skips the check. Judgment call: no release
  problem is known.
- **Proposal:** `format: <the writes number of P74>` in the manifest. A
  restore refuses a format above its own `reads` with a typed refusal. Drop
  the app version check, or keep it as information in the summary.

### P881 (step 8). The SQLite snapshot follows the reference

- **Follows the reference** (`server/workspace-backup-databases.ts:38-52`):
  a read-only connection with a busy timeout of 5 s, the online backup in
  one step, then `journal_mode = DELETE` on the copy. Never copy the live
  `-wal` and `-shm` files.
- **New fact for P78 and point 6 of `store-and-data-format.md` section 8
  (the busy timeout):** the backup is a second connection. Without a busy
  timeout it fails at once ("database is locked", comment at `:41`).
- **Check:** the online backup API in `rusqlite` (its `backup` feature)
  before step 8.

### P882 (backup step, window). Each wait of the backup UI has a limit

- **Problem in the reference:** the export poll retries each 3 s with no
  limit and no cancel on a 5xx or a network error, and both rows stay
  disabled meanwhile (`src/components/WorkspaceBackupSettings.tsx:129-133`,
  `:150`, `:225`). The recovery gate around the whole app calls `/status`
  with no timeout (`src/components/WorkspaceBackupRecovery.tsx:75`), so a
  stuck server shows no error and no way out. Theme "A turn or a wait that
  does not end" (6 of 6: v0.1.123 "waits forever on 'Reserving your
  machine'", v0.1.186 a refused sign-in no longer sits on "Waiting…").
- **Proposal:** with Tauri commands (D10) there is no poll over HTTP. The
  command streams progress events and ends with a result. The window shows
  a cancel button and a time limit with a retry.

### P883 (rule, backup step). A filter that decides what to leave out fails closed

- **Problem in the reference:** the team-private filter reads its files
  with "null on any error" (`server/workspace-backup-team-private.ts:26-28`).
  An unreadable `thread-starters.json` gives no private threads (`:41-44`),
  so members' private chats go into the Owner's export, and the note that
  says they are left out is still added (`server/workspace-backup.ts:341-343`).
  Theme "A secret or an access right in the wrong place" (v0.1.181 "each
  bot reaches only its own AI account's sign-in, not other engines' or
  accounts' logins"). We have no Team Cloud, so this is a rule, not a
  port.
- **Proposal:** in our backup code, a predicate that leaves data out
  returns `Result`. A read error stops the export with a typed refusal. A
  test reads a damaged file for each predicate.

## Proposed changes to other files

- `docs/comparison.md:226`: the Rust column says `tar, flate2, aes-gcm`. The
  reference uses no compression and refuses a compressed payload
  (`server/workspace-backup.ts:547-550`), and it derives the key with
  scrypt (`:207`). Proposed: `tar`, `scrypt`, `aes-gcm` (and the STREAM
  crate of P877 if accepted), no `flate2`.
- `apps/docs` of the reference is out of date on Data tables
  (`data-and-backups.mdx:103-104` against
  `server/workspace-backup-policy.ts:69-70`, `:77-78` at `54a74441f`). This
  is a fact of the
  reference, for the research file only.

## New facts at `54a74441f` for proposals that exist

The source is the section "Changes up to `54a74441f` (v0.1.190)" of
[`../research/features/workspace-backup.md`](../research/features/workspace-backup.md).
It covers the commits from `238f2c67e` to `54a74441f`. Each line of the
reference here is at `54a74441f`. The update gives no new proposal: each
change of the range is a new fact for a proposal that exists.

- **P871:** two more cases for an allowlist of portable kinds.
  1. The denylist grows again. `2576853d6` (2026-12-01) adds
     `boat-sign-in.json` as the 14th credential rule
     (`server/workspace-backup-policy.ts:47-48`). The same commit adds the
     name to the private files of the doctor
     (`server/doctor/checks/secret-modes.ts:17`) and the variable
     `OMB_BOAT_SIGN_IN` to the mask list of the diagnostics
     (`electron/diagnostics.mjs:23`). One new secret file needs three
     lists by hand. The release problem: "A secret or an access right in
     the wrong place" (v0.1.190).
  2. The allowlist of the settings is no longer a list of whole keys.
     `0897f8978` carries the sub-key `threadTitles.followUp`
     (`server/workspace-backup-policy.ts:15-18`). A restore keeps the
     destination's `threadTitles.model`, because it names a connection of
     that computer (`:28-31`, test
     `server/workspace-backup-policy.test.ts:36-45`). With P871, the mark
     "portable" or "local" can be on each field of the settings type, so
     a new field that names a connection is local by default.
- **P881:** since `b9bc3f6b4` the server's own connections to
  `messages.db`, `runtime.db` and `bursts.db` also set
  `busy_timeout = 5000` (`server/message-db.ts:51`,
  `server/runtime/store.ts:236`, `server/burst/store.ts:80`). The snapshot
  keeps its own 5 s timeout (`server/workspace-backup-databases.ts:42`).
  P78 of [`store-and-data-format.md`](store-and-data-format.md) now follows
  the reference with no change.
- **P872:** the restore at start is at `server/index.ts:663-670`, still
  with no `try`, and the server still has no `uncaughtException` handler.
  The only one is in the Electron main process
  (`electron/diagnostics.mjs:243`).
- **The worker (P875):** since `19f7c6d43` the worker file is one of the
  entry points of one esbuild build that splits code into shared chunks
  (`scripts/bundle-server.mjs:45-78`, `:95-110`). Nobody ran the packaged
  export at `54a74441f`.

## New proposals from the update to `eb9059671` (v0.1.193)

The source is the section "Changes up to `eb9059671` (v0.1.193)" of
[`../research/features/workspace-backup.md`](../research/features/workspace-backup.md).
It covers the commits from `b73c43d5e` to `eb9059671` (2026-12-03, the
tag v0.1.193). Each line of the reference here is at `eb9059671`. The main session gives the P-numbers.

- **P1270 (backup step, with P871 and P879). A restore that finds a
  secret in an archive tells the person.** When a restore finds a file of
  a local kind (P871) in an archive, it does not install it. The summary
  before the restore names each such file and says that the archive file
  holds it. It advises the person to delete the old archive after the
  restore.
  - **Problem in the reference:** v0.1.193 keeps the mailbox store and
    its key out of a new backup (`server/workspace-backup-policy.ts:43-46`,
    `:58-59`). A comment says that the two "together ... would restore its
    passwords in the clear". An archive made before that still holds both.
    The restore accepts it (`server/workspace-backup.ts:110-114`) and does
    not install the two files (`:729`). The person is not told that the
    old archive holds the passwords and their key. Not verified: whether
    the UI shows such a note. The release problem: "A secret or an access
    right in the wrong place" (v0.1.193, commit `52e796a492`).
  - Why: the person keeps old archives. Only the restore sees which of
    them hold a secret.
  - Test: an archive with a file of a local kind restores with no error.
    The file is not installed. The summary names it.

## New facts at `eb9059671` (v0.1.193) for proposals that exist

- **P871:** the denylist grows again. `52e796a492` adds
  `email.json.enc`, `email-key` and their temporary files as the 15th
  credential rule (`server/workspace-backup-policy.ts:43-46`, `:58-59`).
  The rule also needs an exception in three more places: the check of a
  forbidden archive path (`server/workspace-backup.ts:110-114`), the list
  of installed entries (`:729`) and the check of the journal (`:692`). So
  one new secret file needed four changes by hand. The release problem:
  "A secret or an access right in the wrong place" (v0.1.193).
- **P883:** the archive check now has its first exception. Each other
  credential name in an archive makes the restore refuse the archive. The
  mailbox names pass, and the restore leaves them out
  (`server/workspace-backup.ts:110-114`, `:729`). So two predicates must
  agree on these names. With P883 and P871, one predicate on the file
  kind gives the answer for the export, the archive check and the
  install.

## New proposals from the update to `26a102f16` (v0.1.195)

The facts are in the research file, section "Changes up to `26a102f16`
(v0.1.195)". Each line number here is at `26a102f16`.

### P1563 (backup step, with P871). An identity of this install stays on this install

- **Problem in the reference:** the backup leaves out `environment-id`
  (`server/workspace-backup.ts:36`), but it carries `daily-checkin.json`,
  the random id of the daily check-in (`server/daily-checkin.ts:17`,
  v0.1.195). The code keeps that id apart from the environment id
  (`server/daily-checkin.ts:1-5`). After a restore on a second computer,
  two installs send one id, and a check-in of the source that day stops
  the one of the destination. Judgment call: no release names this. It
  is near "State in many places": the list of per-install files is a
  separate copy in each module.
- Proposal: a file kind "this install only" in the allowlist of P871. The
  check-in id, the environment id and the lease are of that kind, and the
  export leaves the kind out. A test lists each data file and its kind.

### New facts at `26a102f16` for proposals that exist

- **P871:** the denylist grows again. `grok-connector-key`, the key of the
  hosted MCP link, is the 16th credential rule
  (`server/workspace-backup-policy.ts:56-58`). It was added, removed and
  added back by three commits of v0.1.194 (`92cc5af53a`, `32c9432277`,
  `3a1718652b`). Three new data files go into a backup by default:
  `daily-checkin.json`, `devs-reports.json` and the skills library's
  `restored-archive-slots.json`.

## Corrections to our documents

- P871: its problem text says "14 rules at `:43-67` at `54a74441f`". At
  `eb9059671` there are 15 rules. The claim of P871 stays true.
- No other statement of this plan file is wrong because of the range.

## New proposals from the update to `2bd09a761d` (v0.1.197)

The update read the owned commits of batch 21 in `26a102f16..2bd09a761d`
(v0.1.196 and v0.1.197, both published on 2026-12-05). The research file
has the facts in its section "Changes up to `2bd09a761d` (v0.1.197)". Each
line of the reference here is at `2bd09a761d` (the tag v0.1.197), unless a
line names another commit. The agent numbered the proposals with the
prefix YB. The main session gives the P-numbers.

### P1578 (backup step, with P871, P880 and P883). A restore drops a file by its kind in the manifest, and a backup never carries a database that the store can make again

- Kind: better than the reference.
- **Problem in the reference:**
  - A later release plans to keep threads in `registry.db`
    (`docs/design/threads-in-sqlite.md:66-71`). To restore an archive that
    holds that file, v0.1.196 adds a hand-written name rule,
    `threadRowsFile` (`server/workspace-backup-policy.ts:48-52`), and three
    exceptions: the check of the archive (`server/workspace-backup.ts:112`),
    `preserved` (`:118`) and the install filter (`:729`). The rule must ship
    before the release that writes the file. A release before 0.1.196 has no
    rule (inferred, not run). The release note of v0.1.196: "Restoring a
    backup from a later version no longer fails on its new data file." No
    row of section 5 of `changelog.md` names a backup that cannot be
    restored. The nearest row is "A feature added, then removed or
    reversed": a SQLite registry in v0.1.194, and again as a plan from
    v0.1.196 (`changelog.md` section 6).
  - This is the second name exception after the mailbox files of v0.1.193
    (`server/workspace-backup.ts:112`, `:729`).
  - A 0.1.197 backup still carries a raw `registry.db` when the folder has
    one, because the name is not in `EXCLUDED` (`:34-66`, `:346`). The
    design says the file can hold private threads, so "none of them may be
    carried" (`docs/design/threads-in-sqlite.md:846`). The exclusion is
    planned for a stage that is not in 0.1.197. The release problem: "A
    secret or an access right in the wrong place".
- Proposal:
  1. Each file kind of `DataDir` (P871) also says "truth" or "can be made
     again". A database or an index that the store can make again from
     the truth has the second kind.
  2. The export leaves out every file of the second kind. It writes the
     truth only.
  3. The manifest lists each entry with its kind and the data format
     (P880).
  4. A restore never installs an entry of the second kind, also under a
     name that this build does not know. It moves the destination's own
     files of that kind into the safety copy.
  5. A restore refuses an archive only by the format number (P880), never
     for an unknown name. So no release must guess the name of a file of a
     later release.
- Done when: a test restores an archive with an unknown name of the kind
  "can be made again". The restore does not install the file, and the old
  file is in the safety copy. A test shows that an archive with a format above
  `reads` gets a typed refusal.

### New facts at `2bd09a761d` for proposals that exist

- **P880:** the reference keeps backups with no format marker on purpose,
  so that a backup of a later release restores into 0.1.195. Its plan is
  that each later backup writes the threads inline in the old shape
  (`docs/design/threads-in-sqlite.md:849`). P880 refuses a newer format
  instead. The two goals differ: P880 refuses, and the reference must write
  the old shape for as long as an old release can restore.
- **P883:** the check of the archive has a second exception,
  `threadRowsFile` (`server/workspace-backup.ts:112`). The name rules of the
  policy file moved by six lines: the rule of `grok-connector-key` is now
  `server/workspace-backup-policy.ts:62-64`, and the mailbox rule `:65-66`.
- **P871:** the readers of the backup now read `bots.json` and
  `groups.json` through `readRegistryFolder`
  (`server/workspace-backup.ts:261`, `:339`, `:416`, `:419`, `:744`). The
  credential list does not change.

## New proposals from the update to `68e42e6e61` (v0.1.198)

The update read the owned commits of batch 22 in `2bd09a761d..68e42e6e61`
(v0.1.198). The research file has the facts in its section "Changes up to `68e42e6e61` (v0.1.198)". Each
line of the reference here is at `68e42e6e61` (the tag v0.1.198), unless a
line names another commit. The agent numbered the proposals with the
prefix ZA. The main session gives the P-numbers.

- **P1629 (step 8, with P1533). Each store file states if a backup carries
  it.** The module that owns a file in the data folder declares its backup
  rule: carry it, carry it through a snapshot, or leave it out. The backup
  reads these rules. A test lists the files that the store can make and
  fails for a file with no rule.
  - Kind: better than the reference.
  - **Problem in the reference:** the backup leaves files out by a list of
    names that a person keeps by hand. v0.1.198 adds eight names to one
    line of that list (`server/workspace-backup.ts:41`), and a second rule
    of name prefixes (`server/workspace-backup-policy.ts:54-61`). The Cloud
    stage has its own list (`server/workspace-backup-databases.ts:22-24`).
    A new file that nobody adds to a list goes into the backup. The same
    release gives an example: the new cache `room-usage.json`
    (`server/group-thread-usage.ts:103`) is in no list, so a backup carries
    it, with the inode numbers of the source computer (`:106`). The release
    problem: "A secret or an access right in the wrong place" of section 5
    (v0.1.193: "a full workspace backup no longer carries the mailbox
    passwords or the key that opens them").
  - Done when: a test adds a new file kind with no rule, and the build of
    the tests fails.
  - Why: nobody can add a store file without a backup rule.

## New facts at `68e42e6e61` (v0.1.198) for proposals that exist

- **P1533 (a backup reads the store through the store).** The workspace
  backup leaves out `registry.db`, its `-wal`, `-shm` and `-journal`
  files, `registry.generation`, the copies made before the rows and
  `registry-backups` (`server/workspace-backup.ts:41`). The reason in the
  code is that `bots.json` and `groups.json` hold every thread, and the
  filter of private threads rewrites only those two files
  (`server/workspace-backup-policy.ts:48-53`). The Cloud stage copies the
  rows database for its own backup of the volume
  (`server/workspace-backup-databases.ts:22-24`,
  `server/cloud-backup-stage.ts:62`). This is the problem that P1533
  names: a second file of the same records needs its own filter.

## New proposals from batch 23 at `68e42e6e61` (v0.1.198)

The main session gives the P-numbers. The agent numbered the proposals with
the prefix ZF. The facts are in the research file, section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line of the reference here is at
`68e42e6e61`.

- **P1650 (backup step, with P1563). Each setting states if a restore
  carries it.** The schema of each setting names its scope: this
  workspace, or this computer. A restore takes only the settings of the
  workspace. A test lists each setting and fails for one with no scope.
  - Kind: better than the reference.
  - **Problem in the reference:** a restore takes every key of `features`
    from the archive. Only `sharedComputers` stays as the destination has
    it, by a list of one name that a person keeps by hand
    (`server/workspace-backup-policy.ts:7-10`, `:22`, `:32-39`). The list
    of flags says that `allPlaces` and `moveBetweenPlaces` are read "from
    this computer's own `config.json` only" (`docs/feature-flags.md:63-64`),
    but a restore on a second computer copies them from the source. Judgment
    call: no release names this. It is near "State in many places" of
    section 5: the scope of a setting is in a document and in a second list
    in the backup.
  - Done when: a test restores an archive with a setting of the computer,
    and the destination keeps its own value.
  - Why: nobody can add a setting without a rule for the restore.

## New facts at `68e42e6e61` (v0.1.198) for proposals that exist, batch 23

- **P871:** a rule of the skip list can stay after its file goes. The walk
  still skips `perm-<id>.sock` (`server/workspace-backup.ts:108`), but
  `8b015a5728` (v0.1.195) removed the path of that socket, and no code at
  `68e42e6e61` makes such a name. The name `GROK_HOME` of the login check
  (`:180`) is live: the driver of that engine uses it
  (`server/drivers/acp/grok.ts:77`).
- **P1563:** the flags of the places in `features` go with a restore
  (`server/workspace-backup-policy.ts:32-39`, `server/config.ts:214`). P1650
  proposes the rule for settings.
- **P1629:** the memory file travels in backups, and the server masks it
  only for its own bot (`server/workspace.ts:197-203`,
  `shared/redact.ts:149-157`). So a backup can carry a login value of
  another bot in clear text inside the memory. The rule of P1629 covers
  files, not the text inside them. The secret masks of our stored text
  must mask every held value before a backup reads it.

## New facts at `741b0e8684` (after v0.1.198) for proposals that exist, batch 24

The facts are in the research file, section "Changes up to `741b0e8684`
(after v0.1.198)". The backup modules do not change in
`68e42e6e61..741b0e8684`. This batch adds no proposal.

- **P871 and P1563:** a backup carries `bot-link-commands.json`, the list
  of other places that may run commands on this place
  (`server/bot-link/link-grants.ts:1-3`, `:14`). It also carries
  `bot-link.json` and `bot-link-ended.json`
  (`server/bot-link/link-peers.ts:11-12`) and
  `skills-library/usage.json` (`server/skill-usage.ts:24-25`). No rule of
  `EXCLUDED` (`server/workspace-backup.ts:34-66`) or of
  `excludedWorkspaceAuthPath` (`server/workspace-backup-policy.ts:63-90`)
  names them. So a restore on a second computer gives the same places the
  right to run commands there (inference from the rules, not run). This is
  a grant of access, the same kind of fact as `daily-checkin.json` in
  P1563. An allowlist of portable kinds (P871) leaves a grant out until a
  rule names it.
- **P1629:** each store file states if a backup carries it. The files
  above are a test case: the module that owns a grant of this place
  declares the rule "leave it out".
- **P883:** the file list of a move now fails when it cannot read a file
  (`server/cloud-send-files.ts:71-74`, `:79-82`, `3e98032cd6`). Before, the
  move left the file out with no sign, and the manifest that the desktop
  checks did not name it (`server/cloud-send-manifest.ts:1-3`). The
  reference now fails closed here, as P883 asks for the archive check.

## New proposals from batch 25 at `551b3a887f` (v0.1.199 and after)

The facts are in the research file, section "Changes up to `551b3a887f`
(v0.1.199 and after)". Each line of the reference here is at `551b3a887f`,
upstream main on 2026-12-08. The tag v0.1.199 is `e096d48b4c`.

- **P1743 (step 8 and the backup step, with P1578). The store has one
  owner of the threads, so a backup has no "flipped" state to detect.** Our
  threads live in the SQLite store from the first release (P189 of the
  threads plan). No JSON copy holds them, and no marker says which copy
  is the truth. A backup takes one snapshot of the store with the SQLite
  backup API (P881). When the store cannot be read, the backup returns a
  typed refusal.
  - Kind: better than the reference.
  - **Problem in the reference:** in stage (c1) the threads can live in
    the JSON files or in `registry.db`, and three functions decide which:
    `folderState` (`server/registry-state.ts:104`), `dbIsFlipped`
    (`server/registry-folder.ts:70-91`) and `isFlippedForBackup`
    (`server/cloud-backup-stage.ts:151-160`). Only the third counts the
    file `registry.generation`. `dbIsFlipped` returns false on any error
    (`server/registry-folder.ts:87-88`). Then the export reads the JSON as
    it is, with no threads for a record that has none inline (`:117-129`,
    inference). To stage one moment, the Cloud stage compares file stamps
    before and after, with 5 tries 1 s apart
    (`server/cloud-backup-stage.ts:34-35`, `:163-274`). At `551b3a887f` no
    code writes a marker (`server/registry-rows.ts:589`), so this risk is
    latent. The release problem: "The same work done two times, or lost"
    of `changelog.md` section 5.
  - What:
    1. No dual layout and no flip markers in our store.
    2. The backup reads the threads through the store (P1533), from the
       snapshot, in one read transaction.
    3. An error of the read is a typed refusal of the backup, never an
       empty list of threads.
  - Done when: a test makes the store unreadable during an export, and the
    export fails with the typed refusal.
  - Why: one rule, one owner, and a failure that stops the backup.

## New facts at `551b3a887f` (v0.1.199 and after) for proposals that exist, batch 25

- **P871 and P1629:** the list of names grows again. v0.1.199 adds
  `registry-history.json` (`server/workspace-backup.ts:41`,
  `server/workspace-backup-policy.ts:54-57`), `listen-url.json`,
  `engine-launches.json`, `prepared-threads.json` and `mcp-lists`
  (`server/workspace-backup.ts:49-50`). Each one is a separate edit of the
  hand-kept list, in three commits (`13808e49bb`, `a9229c37c4`,
  `d29f7bbd14`). The batch 24 notes add two files that no rule names, so a
  backup carries them: `skills-library/department-skills.json`
  (`server/skill-library.ts:224`, `:636`) and `skill-review-routines.json`
  (`server/index.ts:5275`) (inference from the rules). P1629 makes each
  module state its rule.
- **P1578:** the export of a flipped folder now writes `bots.json` and
  `groups.json` with the threads inline and carries no `registry.db`
  (`server/workspace-backup.ts:415`, test
  `server/registry-c1-backups.test.ts:117`). This is the shape that P1578
  asks for: a backup never carries a database that the store can make
  again. The option `inlineRegistry` (`server/workspace-backup.ts:92`) has
  no caller at `551b3a887f`.
- **P1578 and P879:** a restore moves the destination's
  `registry-history.json` into its safety copy, because `preserved()` is
  false for a thread-rows file (`server/workspace-backup.ts:115-119`). The
  restored folder starts with no flip-gate history (inference).
- **P876:** the Cloud stage of a flipped folder has a limit: 5 tries, 1 s
  apart, then a throw (`server/cloud-backup-stage.ts:34-35`, `:273`). The
  export and the maintenance lock still have none.
- **P874 and the dated config copies:** `a0a5de52d4` keeps the restore
  source out of the retention (`server/config-backup.ts:141-146`,
  `:186`). The final write still has no `try` (`:194`). The name race at
  `:101-103` stays. Our store writes one config copy with a unique
  temporary name and a rename, so neither gap applies.

## New proposals from batch 26 at `3597bf62b6` (v0.1.200 and v0.1.201)

The facts are in the research file, section "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)". Each line of the reference here is at
`3597bf62b6`. The new proposals are from batch 26.

### P1876 (backup step, with P875). Check the free disk space before an export, a staging and a commit

- Kind: better than the reference.
- **Problem in the reference:** v0.1.200 raises the limit from 10 GiB to
  50 GiB (`server/workspace-backup.ts:25`, `:27`). No code of the export or
  the restore checks the free space. A restore can hold the upload,
  `archive.tar`, `staged/`, `apply/` and the safety copy at one time, so up
  to about five copies (inference from section 4.3 of the research file).
  The Cloud stage of the same project checks the free space
  (`server/cloud-backup-stage.ts:298-300`). A full disk in the middle of a
  restore stops the other writes of the server too. The release problem:
  "One slow or stuck part blocks all the others" of `changelog.md`
  section 5.
- **Proposal:** before each step, compute the bytes that the step needs
  from the manifest (the export: the size of the folder; the staging: the
  archive size; the commit: the staged size). Compare them with the free
  space of the volume plus a margin. When the space is too small, return a
  typed refusal that gives the two numbers. Do not start the step.
- **Done when:** a test with a fake volume of small free space gets the
  typed refusal, and no file is written.

### P1877 (backup step, with P871). A restore on another account changes only the paths that the store holds, and says which paths it changed

- Kind: better than the reference.
- **Problem in the reference:** since v0.1.200 a restore moves each path in
  the old home folder to the new home folder, also outside the data folder
  (`server/workspace-backup-paths.ts:133-146`). It does not copy these
  folders, so a working folder can point at an empty or a wrong folder. The
  receipt always says `pathsRewritten: true`
  (`server/workspace-backup.ts:914`) and lists only the paths that the
  first pass could not map (`server/workspace-backup-paths.ts:144`). Two
  Linux homes that differ only in case get no move (`:130`), so their
  paths stay in the home of another person (inference). The release
  problem: "A secret or an access right in the wrong place" of
  `changelog.md` section 5.
- **Proposal:** our store keeps paths relative to `DataDir` (section 7 of
  the research file). A path outside `DataDir` is a working folder that the
  person chose. A restore does not rewrite it. It lists each such path in
  the summary before the restore and marks each one that does not exist on
  the new computer. The person then chooses a new folder for each one.
- **Done when:** a test restores an archive with a working folder outside
  `DataDir`. The summary lists it, and the store still holds the old path
  until the person chooses.

## New facts at `3597bf62b6` (v0.1.200 and v0.1.201) for proposals that exist, batch 26

- **P872:** the server has a crash guard since v0.1.165
  (`server/crash-guard.ts:94-128`). It is installed at the last line of
  `server/index.ts` (`:14888`). The restore at start runs at `:671-675`,
  before it, so a throw of the restore still stops the start. The same
  kind of early fault happened in v0.1.201: a timer read `store` before the
  store was open, and the server exited at each start (`05ea0cdd45`, the
  timer is now at `server/index.ts:2749`).
- **P875:** the restore hashes and copies up to 50 GiB on the server
  thread now (`server/workspace-backup.ts:25`). P1876 adds the free-space
  check.
- **P877:** the commit text of `2f85adffac` says that 50 GB is as far as
  the current format goes. The comment gives about 64 GiB for one IV
  (`server/workspace-backup.ts:25`). A chunked AEAD has no such ceiling.
- **P1629:** the list of names grows again: `cloud-limits.json`
  (`server/workspace-backup.ts:43`, `706bcccac4`) and `registry-stop.json`
  (`server/workspace-backup-policy.ts:56`, `fc7eb31a5b`).
- **P1629 and P1620** (catch-up after batch 26, note of the team
  worktree): since v0.1.201 a routine can hold a script. The workspace
  backup copies `routines.json` with the `code`, `args`, `sha256` and
  `uses` of each script, and its `scriptRun`, with no mask
  (`server/workspace-backup.ts:416`,
  `packages/phone-protocol/src/routines.ts:86-104`). The restore turns the
  routine off but keeps the script and its hash
  (`server/workspace-backup.ts:784-791`, `server/routine-load.ts:160-170`).
  The team backup also writes the code as it is
  (`server/team-backup.ts:139-140`). P1620
  ([`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md))
  already asks that each backup export masks every saved value, and P1629
  asks that each store file states its backup rule. No new proposal.
