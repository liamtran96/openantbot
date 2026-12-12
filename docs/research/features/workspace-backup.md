# The full backup of the workspace, encrypted, and its restore

Updated on 2026-12-12 to commit `3597bf62b6` (the tag v0.1.201, batch 26). The section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" holds the new facts, with lines at that commit: a restore moves paths of the old home folder, the limit is 50 GiB, and a correction on the crash guard of the server. The catch-up after batch 26 adds item 7: a backup carries the script of a routine with no mask.

Updated on 2026-12-08 to commit `551b3a887f` (upstream main after v0.1.199, batch 25). The tag v0.1.199 is `e096d48b4c`. The section "Changes up to `551b3a887f` (v0.1.199 and after)" holds the new facts and the batch 24 notes, with lines at that commit. A mark "(changed in v0.1.199)" points to it. Five commits change the backup modules in this range.

Updated on 2026-12-07 to commit `741b0e8684` (upstream main after v0.1.198, batch 24). The section "Changes up to `741b0e8684` (after v0.1.198)" holds the new facts and the batch 23 notes, with lines at that commit. The backup modules do not change in this range.

Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198, batch 23. The section "Changes up to `68e42e6e61` (v0.1.198), batch 23" checks the notes that batches 20, 21 and 22 left for this file, with lines at `68e42e6e61`. It has two corrections (sections 3.3 and 4.4) and four other points.

Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198. The section "Changes up to `68e42e6e61` (v0.1.198)" reads the owned commits of batch 22 in `2bd09a761d..68e42e6e61`, with lines at `68e42e6e61`. A mark "(changed in v0.1.198)" points to it.

Updated on 2026-12-06 to commit `2bd09a761d`, the tag v0.1.197. The section "Changes up to `2bd09a761d` (v0.1.197)" reads the owned commits of batch 21 in `26a102f16..2bd09a761d`, with lines at `2bd09a761d`. A mark "(changed in v0.1.196)" points to it. The section "Changes up to `26a102f16` (v0.1.195)" reads the commits from `eb9059671` to `26a102f16` that change the backup modules or a file that this file cites, with lines at `26a102f16`.

The feature is two rows of [`../reference-features.md`](../reference-features.md):
"A full backup of the workspace, encrypted, and its restore"
(`workspace-backups.md`) and "The workspace export runs in a worker thread"
(`backup-responsiveness.md`). Both rows are in the group "no" (part 44). The
author chose to analyze them on 2026-11-29. The plan has no step for them.
The nearest step is step 8 (the store and the data folder).

The reference project is the local clone next to this repository, at commit
`238f2c67e` (2026-11-29, the version commit of v0.1.187, with no release
yet). The section "Changes up to `54a74441f` (v0.1.190)" reads the commits
from `238f2c67e` to `54a74441f` (the tag v0.1.190), with lines at
`54a74441f`. The section "Changes up to `eb9059671` (v0.1.193)" reads the
commits from `b73c43d5e` to `eb9059671` (the tag v0.1.193), with lines at
`eb9059671`. A mark "(changed in v0.1.193)" points to it. The commits from
`54a74441f` to `b73c43d5e` were not read for this file. A line with the
mark "(changed in v0.1.190)", "(new in v0.1.190)",
"(lines at `54a74441f`)" or "(at `54a74441f`)" was corrected by that
update. All paths in this file are
relative to its root, unless a path starts with `crates/` or `docs/`, which
are ours. Nobody opened its `enterprise/`
directory. Some quoted error texts contain the name of the reference
project. They are quotes, and they stay as they are.

What this file adds to the earlier research:

- [`store-and-data-format.md`](store-and-data-format.md) read
  `server/workspace-backup.ts` in ranges only. Its section 9 lists lines
  126-611 and 761-875 as not verified. This file reads all 1,000 lines and
  closes that point. It confirms its section 3.12: the backup leaves out
  `data-format.json`, and the restore compares the application version only.
- [`newer-config-unavailable.md`](newer-config-unavailable.md) 3.7 says that
  the backup carries nine config keys. This file confirms the list
  (`server/workspace-backup-policy.ts:7-10`) and adds the merge rule at
  restore (section 3.6). Since v0.1.190 the backup also carries one sub-key,
  `threadTitles.followUp` (`:15-18`) (changed in v0.1.190).
- [`write-only-secrets.md`](write-only-secrets.md) and
  [`environments-and-flags.md`](environments-and-flags.md) have the dated
  copies of `config.json`. This file adds the full code of
  `server/config-backup.ts`, the CLI, the doctor check and two gaps
  (section 3.12).
- New in this file: the archive format byte by byte, the walk of the data
  folder, the links, the login-storage check, the SQLite snapshot, the
  worker thread, the maintenance gate, the eight HTTP routes, the staged
  restore at the next start with its journal, the UI, the tests and the
  five commits of 2026-11-28.
- **Shared code.** `server/workspace-backup-paths.ts` (the path rewrite) is
  also used by `server/cloud-chat-merge.ts:13`, `server/cloud-send-kinds.ts:34`,
  `server/cloud-send-files.ts:18` and `server/moved-paths-repair.ts:8`.
  `omittedFromWorkspaceBackup` is used by `server/cloud-send-files.ts:41`
  and `:73`. (These lines moved, and since `3e98032cd6` the file list of a
  move fails when it cannot read a file: items 1 and 2 of the section
  "Changes up to `741b0e8684`".) The team backup (`server/team-backup.ts`, analyzed in
  `team-export.md`, which another agent writes at the same time) shares no code with this feature: a
  grep of its imports finds none of the backup modules. The two features
  share only the words "backup" and "export".

## 1. In short

A person can save the whole workspace of the reference project in one
encrypted file, and later put it back on the same computer or on another
one. The workspace is the data folder: the bots, the conversations, the
files, the memory, the skills, the routines and the settings that are not
secret. Saved logins and keys stay out. The file has a password. Nobody can
recover a lost password.

These are the main facts:

1. **Export.** The server pauses its own work, makes a consistent copy of
   each SQLite database, copies the files of the data folder into a
   staging folder, and writes one encrypted file. A worker thread does this
   work, so the server still answers other requests. The file waits on the
   server for one hour, and the browser downloads it.
2. **What stays out.** A fixed list of folders and files leaves the backup:
   credentials, machine identity, caches, live sockets, the lease. The
   settings file goes with 9 of its keys and, since v0.1.190, one sub-key
   (`threadTitles.followUp`). Webhook secrets are removed.
   When the folder of an engine login is inside the files that the backup
   carries, the backup stops.
3. **Restore.** The person uploads the file and types the password. The
   server decrypts it into a staging folder and checks each file against its
   hash. The person reads a summary and types `REPLACE`. The server then
   writes only a "pending" marker. The data is replaced at the next start of
   the server, before any store opens. The old data moves to a safety copy.
   An archive with a `registry.db` of a later release restores without that
   file (changed in v0.1.196).
4. **Crash safety of the restore.** A journal records the swap. A crash in
   the middle of the swap puts the old data back at the next start.
5. **Limits.** 10 GiB of file content, 100,000 entries, a password of at
   least 12 characters (changed in v0.1.200: 50 GiB, section "Changes up to `3597bf62b6`").
6. **Weak points.** Section 8 lists them. These are the main ones:
   - The clear-text staging and safety copies stay on the disk.
   - The restore work blocks the server thread.
   - The swap uses plain renames with no retry on Windows.
   - Two states of the folder stop the server at each start.
   - The rule for links changed five times in one day.

Terms used in this file:

- **Data folder:** the folder that holds all data, `~/.openmausbot` by
  default (`OMB_DATA_DIR` overrides it).
- **Workspace backup, archive:** the encrypted file, extension `.ombbackup`.
- **Job:** one export or one restore. Its folder is `.backups/<id>` in the
  data folder, where `<id>` is a UUID v4.
- **Snapshot:** a consistent copy of a SQLite database, made with the online
  backup API of SQLite.
- **Staging (staged copy):** the decrypted and checked content of an
  archive, in `.backups/<id>/staged/`.
- **Safety copy:** the old data folder content after a restore, in
  `.backups/safety-<id>/data/`.
- **Journal:** the file `.backups/restore-journal.json`. It says which phase
  the swap is in.
- **Maintenance gate:** an object in the server that lets one backup or
  restore own a quiet workspace. While it is closed, all other changes get
  status 503.
- **Login storage:** the folders of engine logins named by environment
  variables such as `CODEX_HOME` or `CLAUDE_CONFIG_DIR`.
- **Followed link:** a symbolic link or a Windows junction at the top of the
  data folder that points outside it. The export copies what it points to.
- **AEAD, GCM, AAD:** authenticated encryption. AES-256-GCM encrypts and
  makes a 16-byte tag. A wrong password or a changed byte makes the tag check
  fail. The AAD ("additional authenticated data") is data that the tag
  covers but that is not encrypted, here the file header.
- **scrypt:** a key derivation function that makes a password slow and
  memory-costly to guess.
- **Client state:** browser preferences and drafts from `localStorage` that
  go into the backup, from an allowlist of 16 keys.
- **Dated copy of the config:** `config.json.bak.<date>-<time>`, a copy of
  the settings file before each save. It is a separate small feature, in
  section 3.12.

## Changes up to `54a74441f` (v0.1.190)

This file was read at `238f2c67e` (v0.1.187). Batch 16 (`238f2c67e` to
`fa1a92378`) did not update it. So this section covers `238f2c67e` to
`54a74441f`, the tag v0.1.190 (2026-12-01). The clone has no tag v0.1.188
or v0.1.189, so each commit after v0.1.187 is in v0.1.190. Lines are at
`54a74441f`.

- **From `238f2c67e` to `fa1a92378`:** `git diff` is empty for each file of
  section 2.1 that the update checked (the backup modules, the HTTP routes,
  the UI, the move freeze, the config copies, `server/atomic.ts`,
  `electron/diagnostics.mjs` and `companion/src/routes.ts`). These commits
  move only lines of `server/index.ts`, `electron/main.mjs` and
  `server/request-auth.ts` that this file cites. A search of those diffs
  for "backup", "restore", "maintenance" and "workspace" finds no change to
  this feature. Sections 3 to 8 have the moved lines in place, with the
  mark "(at `54a74441f`)".
- **From `fa1a92378` to `54a74441f`:** `server/workspace-backup.ts` has no
  diff. Only `server/workspace-backup-policy.ts` changes (156 to 164
  lines), with its test.

The changes:

1. **A backup carries one sub-key of the settings: `threadTitles.followUp`**
   (`0897f8978`). `portableWorkspaceConfig` adds it to the 9 portable keys
   (`server/workspace-backup-policy.ts:15-18`). A restore first deletes the
   `threadTitles` of the destination (`:28`). Then it puts back the
   destination's own `threadTitles.model` (`:30-31`), because the model of
   the titles names a connection of that computer. A test checks the three
   cases (`server/workspace-backup-policy.test.ts:36-45`). So the
   allowlist of the settings is no longer a list of whole keys: one
   section is split by hand.
2. **`boat-sign-in.json` never goes into a backup** (`2576853d6`,
   2026-12-01). It is the 14th credential rule, with its temporary files
   (`server/workspace-backup-policy.ts:47-48`). The same commit adds the
   name to the private files of the doctor
   (`server/doctor/checks/secret-modes.ts:17`) and the variable
   `OMB_BOAT_SIGN_IN` to the mask list of the diagnostics
   (`electron/diagnostics.mjs:23`). So one new secret file needs three
   lists by hand. This is the problem "A secret or an access right in the
   wrong place", and it is the case that P871 is for.
3. **The worker is now a chunked entry point** (`19f7c6d43`). The server
   bundle uses esbuild code splitting, and `workspace-backup.worker.ts` is
   one of the entry points that share chunks (`scripts/bundle-server.mjs:45-78`,
   `:95-110`). The build first deletes `dist-server` (`:16`). That the
   packaged worker still loads was not run.
4. **The server's own SQLite connections wait 5 s on a lock** (`b9bc3f6b4`).
   `messages.db`, `runtime.db` and `bursts.db` now set
   `busy_timeout = 5000` (section 3.5). The snapshot of section 3.5 already
   had its own 5 s timeout.
5. **A queued message keeps its place after a restart** (`c639a6fa2`).
   The `chat_followups` payload now has `first` and `aheadOfOthers`
   (`server/steer-queue.ts:62`, `:155-160`). A restore still marks each
   pending follow-up `interrupted` (`server/workspace-backup.ts:849-850`),
   so the new fields change nothing in a restore.
6. **Lines that moved in files of section 2.2.** `companion/src/routes.ts`
   gets one line at `:186` (`f42402d85`), so `isCompanionNotice` is at
   `:278-325`. `electron/diagnostics.mjs` gets one line at `:23`, so its
   `uncaughtExceptionMonitor` line is `:243`.

No owned commit of the range changes this file. The reader of the store
and the backup found the changes of points 1 and 2 in commits of other
owners (`0897f8978`, `2576853d6`). Points 3 to 6 come from `19f7c6d43`,
`b9bc3f6b4`, `c639a6fa2`, `f42402d85` and `2576853d6`.

## Changes up to `68e42e6e61` (v0.1.198)

This section reads the backup part of stage (b) of Threads in SQLite
(`37ad3184ba`, #8810, first in v0.1.198). Lines are at `68e42e6e61`.
`server/workspace-backup.ts` still has 1000 lines.
`server/workspace-backup-policy.ts` has 187 lines. A mark "(changed in
v0.1.198)" points to this section.

1. **0.1.198 writes `registry.db`, and a backup leaves it out.** This
   closes the gap of point 2 of the section "Changes up to `2bd09a761d`".
   The file and its rows are in
   [`store-and-data-format.md`](store-and-data-format.md), section
   "Changes up to `68e42e6e61` (v0.1.198): the thread rows".
   - `EXCLUDED` gets `registry.db`, `registry.db-wal`, `registry.db-shm`,
     `registry.db-journal`, `registry.generation`,
     `bots.before-rows.json`, `groups.before-rows.json` and
     `registry-backups`, on one existing line, so the file stays at 1000
     lines (`server/workspace-backup.ts:41`).
   - A new rule `setAsideRegistryCopy(name)` is true for names that start
     with `bots.json.unaccepted-`, `groups.json.unaccepted-` or
     `registry.db.damaged-`, in any case
     (`server/workspace-backup-policy.ts:59-61`). `excluded()` uses it
     (`server/workspace-backup.ts:108`).
   - `threadRowsFile(path)` now names all of these by the top part of the
     path (`server/workspace-backup-policy.ts:48-57`). So an older archive
     that carries one of them is not refused
     (`server/workspace-backup.ts:110-114`) and is restored without it
     (`:729`). The destination's own copies are not kept in place, and go
     into the safety copy (`preserved`, `:115-119`).
   - Only `registry.db` and its sidecars exist in stage (b). The other
     names are for later stages (the commit message).
   - The test checks that an archive restores when a release leaves
     `registry.db` out (`server/workspace-backup-thread-rows.test.ts:70`).
2. **The Cloud backup stage takes a snapshot of `registry.db`.** A new
   list `CLOUD_STAGE_DATABASES` is `SNAPSHOT_DATABASES` plus
   `registry.db` as `registry-snapshot.db`
   (`server/workspace-backup-databases.ts:22-24`). Only the Cloud stage
   uses it (`server/cloud-backup-stage.ts:62`), so a workspace backup never
   takes the file. The label of the file in messages is "thread rows"
   (`server/workspace-backup-databases.ts:20`).
   - The design plans to stage the JSON pair with the snapshot and to
     accept the set only when the hashes of both files are in the history
     of the snapshot. The same line says that "An unflipped folder needs no
     match" (`docs/design/threads-in-sqlite.md:850` of the reference at
     `2bd09a761d`). The code does no match, because in stage (b) no folder
     is flipped and the JSON wins at a restore
     (`server/cloud-backup-stage.ts:13-14`). (Changed in v0.1.199: a
     flipped folder now stages a matched set, item 2 of the section
     "Changes up to `551b3a887f`".)
3. **The maintenance flush closes the rows.** Before a snapshot, the
   server closes `messages.db` and now also the rows
   (`server/index.ts:11874`, `:11873` at `551b3a887f`). The close commits what is owed, then runs a
   PASSIVE checkpoint that does not wait for a reader such as the Cloud
   stage's snapshot (`server/registry-rows.ts:342-347`). The next save
   opens the rows again and compares them with the files, because a
   restore can replace both (`:334-336`).
4. Section 5 of `changelog.md`, "A secret or an access right in the wrong
   place": the design says that `registry.db` "can hold private threads
   inline". 0.1.198 is the first release that writes the file, and its
   backup leaves the file out (point 1). The Cloud stage copies it, but
   that copy stays with the Cloud volume backup.
5. **`room-usage.json`** is a new file in the data folder since
   `c84d30bc90` (`server/group-thread-usage.ts:103`). It keeps the usage
   totals of the room threads for each month file of the ledger, as far as
   the server read them. No name in `EXCLUDED` and no rule of
   `workspace-backup-policy.ts` leaves it out
   (`server/workspace-backup.ts:34-66`, the filters at `:108`, `:349` and
   `:999`, and `server/workspace-backup-policy.ts:54-97`). So a backup
   carries it. It
   keeps the inode numbers of the month files of the source computer
   (`server/group-thread-usage.ts:106`). Not verified: what the first read
   after a restore does with these inode numbers. The file is a cache, so a
   restore without it only makes the server read the ledger whole again.

Lines of the section "Changes up to `2bd09a761d`" that moved:

| Cite at `2bd09a761d` | Line at `68e42e6e61` |
|---|---|
| `server/workspace-backup-policy.ts:48-52` (`threadRowsFile`) | `:48-57` |
| `server/workspace-backup-policy.ts:62-64` (`grok-connector-key`) | `:71-73` |
| `server/workspace-backup-policy.ts:65-66` (the mailbox rule) | `:74-75` |
| `server/workspace-backup.ts:110-114` (the archive check) | `:110-114` (same) |

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section covers the range `551b3a887f..3597bf62b6`. The tag v0.1.200
is `a475ee0999` and v0.1.201 is `3597bf62b6` (2026-12-10). Each line is at
`3597bf62b6`. Only the backend was read. `server/workspace-backup.ts`
still has 1000 lines. `server/workspace-backup-paths.ts` has 146 lines. A
mark "(changed in v0.1.200)" or "(changed in v0.1.201)" points here.

1. **A restore moves paths in the old home folder to the new home folder**
   (`1f20d01e0c`, #8917, in v0.1.200).
   - `movedHome(source, destination)` gives the two home folders when both
     data folders are `<home>/.openmausbot`, and both homes are of one kind:
     `/Users/<name>`, `/home/<name>` or `<drive>:\Users\<name>`. It gives
     null when the homes differ only in case, or for a Cloud home or a data
     folder at another place (`server/workspace-backup-paths.ts:122-131`).
   - `restoreWorkspacePaths` runs `restorePaths` for the data folder first.
     Then it runs a second `restorePaths` from the old home to the new home
     (`:133-146`). The `leftBehind` list comes from the first pass only
     (`:144`).
   - The second pass checks the rest of a path with `sameKindRelative`
     (`:27-28`). This check refuses only NUL, an empty part, `.` and `..`.
     It does not refuse names that Windows reserves, because the two
     computers are of one kind. `restorePaths` takes this check as a new
     third argument (`:30`).
   - Only the restore calls it (`server/workspace-backup.ts:16`, `:743`,
     `:909`). The move to a Cloud, the chat merge and the repair of moved
     paths still call `restorePaths` alone
     (`server/cloud-send-kinds.ts:81`, `server/cloud-chat-merge.ts:262`,
     `server/moved-paths-repair.ts:98`).
   - The restore does not copy the working folders. It only changes the
     paths. The site page tells the person to copy those folders
     (`apps/docs/content/docs/self-hosting/data-and-backups.mdx:110-115`).
   - Before this change, a restore onto a second account of the same
     computer kept each working folder under `/Users/<old name>`, which is
     the home of another person (inference from the code at `551b3a887f`).
     Now the paths point at the new home. On Linux `/home/ada` and
     `/home/Ada` are two persons, but `movedHome` gives null for them
     (`:130`), so the paths stay in the other home (inference, no test).
   - The receipt sets `pathsRewritten: true` always
     (`server/workspace-backup.ts:914`). It does not say if the home pass
     ran.
   - The test file is `server/workspace-backup-paths.test.ts` (67 lines,
     read completely). It shows that `resumeCursors` stay when a home path
     moves (`:9-17`). So the engine sessions of the old home are not moved
     (inference).
2. **The limit is now 50 GiB** (`2f85adffac`, #8730, in v0.1.200). This
   corrects the limit of 10 GiB in sections 1, 2.3, 3.3, 3.6, 4.1 and 8.
   - `MAX_WORKSPACE_BACKUP_BYTES = 50 * 1024 ** 3`. The comment says that
     one AES-256-GCM stream encrypts the whole archive, "~64 GiB max per
     IV" (`server/workspace-backup.ts:25`). The upload limit is that plus
     256 MiB (`:27`).
   - The texts say "50 GB" (`server/workspace-backup-databases.ts:91-95`,
     `server/workspace-backup-http.ts:231`, `server/user-errors.ts:160`).
   - The test `server/workspace-backup-databases.test.ts` checks 50 GiB and
     that the upload stays below the GCM limit of NIST SP 800-38D.
   - The commit text says that 50 GB is "as far as the current format
     goes". So the next raise needs a new format (P877).
   - The format, scrypt and the entry limit do not change.
   - Problems of `changelog.md` section 5 that get larger:
     - "One slow or stuck part blocks all the others": the export holds
       the gate for the whole copy with no time limit, and the restore
       hashes up to 50 GiB on the server thread three times (P875, P876).
     - Disk: no code of the export or the restore checks the free space.
       A restore can hold the upload, `archive.tar`, `staged/`, `apply/`
       and the safety copy, so up to about 250 GiB (inference). The Cloud
       stage checks free space (`server/cloud-backup-stage.ts:298-300`);
       the workspace backup does not.
     - An archive over 10 GiB made by 0.1.200 cannot be restored on 0.1.199
       or older: the old upload limit gives 413 (inference from the code
       at `551b3a887f`).
3. **The restore at start is outside the crash guard** (found while
   reading `05ea0cdd45`, #9339, in v0.1.201).
   - The commit moves the timer that primes lent memory to after the open
     of the store (`server/index.ts:2749`, after `:2745-2746`). Before, a
     start longer than 10 s ran the timer before `store` existed, and the
     server exited at each start (commit text). This is not a backup
     change.
   - Correction: sections 2.3 and 3.8 say that the server has no
     `uncaughtException` handler. That is wrong. `server/crash-guard.ts`
     (`:94-128`) exists since `d4108c8b05` (v0.1.165).
   - But `installCrashGuard` runs at the last line of `server/index.ts`
     (`:14888`). The restore at start runs at `:671-675`, much earlier. So
     a throw of the restore is still outside the guard, and the conclusion
     of section 3.8 stays.
   - `restartPolicy` restarts only on exit code 75 or a crash code (70,
     134 to 139) (`server/restart.ts:14-17`, `:32-38`). An uncaught throw
     at the top level gives exit code 1 in Node. So a launcher with this
     policy does not start the server again (inference; which launcher a
     Cloud uses was not read).
4. **`e4923b46b5` (#9277, in v0.1.201) is a test change only.** It sets
   the time limit of the `beforeAll` hook of
   `server/cloud-send-big.test.ts` to `hostTimeout(120_000)`, which doubles
   on Windows or with many workers (`server/testing/host-timeout.ts:5-10`).
   It is the setup time of the test of a big move, not the backup limit and
   not a size limit of a move.
5. **Other commits of the range that move lines this file cites.**
   - `706bcccac4` adds `cloud-limits.json` to `EXCLUDED`
     (`server/workspace-backup.ts:43`). `EXCLUDED` is still `:34-66`, and
     the four names of item 4 of the next section are still at `:49-50`.
   - `fc7eb31a5b` adds `registry-stop.json` to `threadRowsFile`
     (`server/workspace-backup-policy.ts:56`). `setAsideRegistryCopy` also
     takes the prefixes `.aside-` and `.placing-` (`:59-62`). So
     `excludedWorkspaceAuthPath` is now `:64-91`. The Cloud stage lines move
     up by one: `isFlippedForBackup` `server/cloud-backup-stage.ts:150-159`,
     `stageMatchedRegistrySet` `:162-273`, the throw `:272`.
   - `2a11ff3dfe`: the team-private filter also deletes the
     `thread_purges` rows (`server/workspace-backup-team-private.ts:179-180`).
   - The maintenance flush that closes the thread rows is now
     `server/index.ts:11853`.
6. **Batch 25 notes, checked at `3597bf62b6`.** The four names of the
   machine's own files and `registry-history.json` are already in this
   file. The note on the `accounts` of a routine is for the team backup and
   the move, not for this feature.
7. **Notes of the team worktree (catch-up after batch 26): the script of a
   routine.** v0.1.201 adds routines that run a script (`8f23bf6eab`,
   #8940, and `01b5742ee3`, #9275). Both are in v0.1.201 (`git tag --contains`
   gives it).
   - The note is about the team backup, which is a different feature
     ([`team-export.md`](team-export.md)). A team backup writes the code
     and the arguments of a script as they are
     (`server/team-backup.ts:139-140`). It masks only the memory files
     (`:16-29`). A Team Cloud import leaves a script routine out
     (`:263-264`). The test is `server/team-backup.test.ts:228-244`.
   - The statement of the introduction stays true at `3597bf62b6`: the
     team backup imports no module of this feature (a grep of the imports
     of `server/team-backup.ts`).
   - For this feature: a workspace backup copies `routines.json` whole. It
     filters the file only on a Team Cloud, for the private chats
     (`server/workspace-backup.ts:416`, `:419`). So the archive holds the
     `script` of each routine (`code`, `args`, `sha256`, `uses`) and its
     `scriptRun` (`state`, `output`)
     (`packages/phone-protocol/src/routines.ts:86-104`). No mask runs on
     them.
   - The restore sets `enabled` to false, gives a new `updatedAt` and
     changes the paths in the prompt. It does not change `script` or
     `scriptRun` (`server/workspace-backup.ts:784-791`).
   - The load keeps the saved `sha256` and `uses` as they are. A code that
     does not match its hash does not run (`server/routine-load.ts:160-170`).
     So a restored script keeps the approval of the source computer
     (inference, the restore was not run). The team import instead reads
     the code again and approves it (`shared/team-backup.ts:172`).
   - This corrects nothing in section 3.3 item 9: that item lists only
     `config.json`, `webhooks.json` and the databases, and it stays
     correct. It did not say what happens to a script, because no script
     existed before v0.1.201.

## Changes up to `551b3a887f` (v0.1.199 and after)

This section covers the range `741b0e8684..551b3a887f` (upstream main on
2026-12-08). The tag v0.1.199 is `e096d48b4c`, inside the range. Each line
is at `551b3a887f`. Only the backend was read. All commits below come
before the tag, so a mark "(changed in v0.1.199)" points here.

Five commits change the backup modules in this range: `c4ec7ec5c6`,
`13808e49bb`, `a9229c37c4`, `d29f7bbd14` and `a0a5de52d4` (`git log` of
`server/workspace-backup*.ts`, `server/cloud-backup-stage.ts`,
`server/config-backup.ts` and `shared/workspace-backup.ts`).

1. **The export writes `bots.json` and `groups.json` with their threads
   inline** (`c4ec7ec5c6`, stage (c1) of threads in SQLite).
   - The export reads the registry through `readRegistryFolder`
     (`server/workspace-backup.ts:20`). For a flipped folder this function
     builds the threads of each record from `registry.db`
     (`server/registry-folder.ts:93-135`). An unflipped folder gives the
     JSON text as it is (`:117-129`).
   - The two files go into the archive in "format 2": threads inline, no
     `threadsIn`, and no `registry.db` (`server/workspace-backup.ts:415`,
     test at `server/registry-c1-backups.test.ts:117`).
     The source is `options.inlineRegistry`, else the materialized records
     (`materializedRegistryRecords`, `server/registry-folder.ts:184`).
   - `inlineRegistry` is declared at `server/workspace-backup.ts:92`. No
     caller passes it at `551b3a887f` (a search of the tree). It is an
     option for a later stage.
   - The team-private filter now runs on the built records, so it strips
     private threads of a flipped folder too (`:339`, `:415`, `:419`).
   - A flipped folder with no `registry.db` makes the export throw, not
     pack an empty list (`server/registry-folder.ts:46-50`). The test is
     `server/registry-c1-backups.test.ts:148` (207 lines, read completely).
   - At `551b3a887f` no code writes a flip marker. The only layout write
     is "json" (`server/registry-rows.ts:589`). So the new path does not
     run on a real folder yet.
2. **The Cloud backup stage takes the registry as one matched set**
   (`c4ec7ec5c6`). This corrects item 2 of the section "Changes up to
   `68e42e6e61` (v0.1.198)", which says that the code does no match.
   - On a flipped folder, `stageMatchedRegistrySet` stages `registry.db`,
     `bots.json`, `groups.json` and `registry.generation` from one moment
     (`server/cloud-backup-stage.ts:163-274`). It takes no lock.
   - Each try reads the generation and the stamps (size, time, inode) of
     the files before and after the copy (`:163-274`). It tries 5 times,
     1 s apart (`:34-35`). Then it throws, so the stage never packs a
     mixed set (`:273`, the comment at `:13-19`).
   - A flipped folder skips the plain snapshot of `registry.db`
     (`:290-293`). The matched set runs after the other databases
     (`:315-325`).
   - "Flipped" here is `isFlippedForBackup` (`:151-160`). It counts the
     file `registry.generation` as a marker, which the two other rules do
     not (`server/registry-folder.ts:70-91`,
     `server/registry-state.ts:104`). `dbIsFlipped` returns false on any
     error (`server/registry-folder.ts:87-88`). Three rules for one state
     can disagree (inference, no test compares them).
3. **The thread rows' history stays out of a backup** (`13808e49bb`).
   - `registry-history.json` keeps the flip-gate history and the
     load-compare results outside `registry.db`, so they survive a rebuild
     (`server/registry-history.ts:1-11`). It holds only codes, counts and
     dates (`:4-5`).
   - The name is in `EXCLUDED` (`server/workspace-backup.ts:41`) and in
     `threadRowsFile` (`server/workspace-backup-policy.ts:54-57`).
   - `preserved()` is false for a thread-rows file
     (`server/workspace-backup.ts:115-119`). So a restore moves the
     destination's own history into its safety copy, as the comment says
     (`server/workspace-backup-policy.ts:48-53`). The restored folder
     starts with no history (inference, the restore was not run).
4. **Four more names that a backup leaves out** (`a9229c37c4`,
   `d29f7bbd14`). The comment says "This machine's own, made again as it is
   used" (`server/workspace-backup.ts:49-50`):
   - `listen-url.json`, the port that the server bound (`a9229c37c4`).
   - `engine-launches.json`, the engine processes started ahead,
     `prepared-threads.json`, the conversations made ahead, and
     `mcp-lists`, the cached tool lists (`d29f7bbd14`).
   - `EXCLUDED` is still `:34-66`. This adds to section 4.4.
5. **A config restore keeps its source copy** (`a0a5de52d4`). This closes
   the first gap of section 3.12.
   - `pruneConfigBackups` now skips the copy that the person restores
     (`server/config-backup.ts:141-146`). `writeConfigBackup` passes it
     on (`:107`), and the restore calls it with that name (`:186`).
   - The final write still has no `try` (`:194`). The source copy now
     survives, so a second try works.
   - The test is `server/config-restore-retention.test.ts` (64 lines).
   - The second gap stays: `writeConfigBackup` checks the name with
     `existsSync` and then writes (`:101-103`).
6. **Batch 24 notes, checked at `551b3a887f`.**
   - A backup carries `skills-library/department-skills.json`
     (`server/skill-library.ts:224`, `:636`,
     `server/department-skills.ts:29`) and `skill-review-routines.json` at
     the top of the data folder (`server/index.ts:5275`). Neither
     `EXCLUDED` (`server/workspace-backup.ts:34-66`) nor
     `excludedWorkspaceAuthPath` (`server/workspace-backup-policy.ts:63`)
     names them (inference from the rules, the export was not run).
   - The team backup keeps `botIds` (`server/team-backup.ts:134`). That
     is the team backup, not this feature, so this file does not take it.
7. **Lines that moved.** The maintenance flush that closes `messages.db`
   and the rows is at `server/index.ts:11873` (was `:11874`). The lines of
   `excludedWorkspaceAuthPath` (`:63-90`), `threadRowsFile` (`:54-57`) and
   `setAsideRegistryCopy` (`:61`) do not move.

**Not verified in this section.** The matched set was not run. Which
release first writes a flip marker. What a restore of a format-2 archive
does on an older server.

## Changes up to `741b0e8684` (after v0.1.198)

This section covers the range `68e42e6e61..741b0e8684` (141 commits,
upstream main on 2026-12-07, no tag after v0.1.198). It reads the one owned
commit of batch 24 that touches this feature and checks the notes that
batch 23 left for this file. Each line is at `741b0e8684`. Only the backend
was read.

`server/workspace-backup.ts` and `server/workspace-backup-policy.ts` do not
change in this range. Of the other backup modules (`server/workspace-backup-*.ts`,
`shared/workspace-backup.ts`, `server/config-backup.ts`,
`server/cloud-backup-stage.ts`), none changes. A `git log` of these paths
in the range gives no commit.

1. **The file list of a move now fails when it cannot read a file**
   (`3e98032cd6`, #8900). The move of a bot to another place uses the
   shared code of this feature (`omittedFromWorkspaceBackup`,
   `validRelative`).
   - `listBotFiles` (`server/cloud-send-files.ts:67-94`) skips a folder or
     a file that is gone (`ENOENT`). Any other error of `readdir` or
     `lstat` now goes to the caller (`:71-74`, `:79-82`).
   - Before: a folder or a file that the server could not read was left
     out with no sign, from the file list and from the manifest of the
     move. The manifest is how the desktop checks that a move carried all
     files (`server/cloud-send-manifest.ts:1-3`, `:83`).
   - The route is `server/routes/cloud-send.ts:105`. The test
     `server/cloud-send-file-inventory.test.ts` (94 lines) expects status
     500 (`:75`). The 500 comes from the harness of the test, which sends
     the error message to the client (`:61`). The real server was not
     checked.
   - `node_modules` is skipped by name before the `lstat` (`:77`). The
     other folders that the move leaves out are read with `lstat` first,
     and an error on them now stops the list (inference from `:78-83`).
   - This is the theme "the same work done two times, or lost" of
     `changelog.md` section 5. The fix fails closed, as P883 of the plan
     asks.
2. **Lines of the shared code that moved.** Section 1 cites
   `server/cloud-send-files.ts:18`, `:41` and `:73`. At `741b0e8684`:
   `omittedFromWorkspaceBackup` is imported at `:17` and `validRelative`
   at `:18`. `movedFilePath` uses both at `:41-43`, and `walksInto` uses
   `omittedFromWorkspaceBackup` at `:46`. The other users of
   `server/workspace-backup-paths.ts` import it at
   `server/cloud-chat-merge.ts:14`, `server/cloud-send-kinds.ts:36` and
   `server/moved-paths-repair.ts:8`.
3. **A backup carries the link grants and the link peers** (a batch 23
   note, checked here). Neither the list `EXCLUDED`
   (`server/workspace-backup.ts:34-66`) nor `excludedWorkspaceAuthPath`
   (`server/workspace-backup-policy.ts:63-90`) names these files:
   - `bot-link-commands.json`, the list of other places that may run
     commands on this place, kept "in this place's own data folder"
     (`server/bot-link/link-grants.ts:1-3`, `:14`).
   - `bot-link.json` and `bot-link-ended.json`
     (`server/bot-link/link-peers.ts:11-12`).
   - `skills-library/usage.json`, the use count of the skills library
     (`server/skill-usage.ts:24-25`, `server/skill-library.ts:223-224`).

   So by the rules a backup carries them, and a restore puts them on the
   new computer (inference, the restore was not run). The first file is a
   grant of rights to run commands. A restore on a second computer then
   gives the same places the right to run commands there. The effect after
   a restore is not verified. This is the same kind of fact as
   `daily-checkin.json` in P1563 of the plan, and a grant of access in the
   wrong place (theme of `changelog.md` section 5).
4. **The lines of the credential rules** (batch 23 notes, checked here).
   Section 4.4 cites `server/workspace-backup-policy.ts:43-67` at
   `54a74441f`. At `741b0e8684`:

   | What | Line at `741b0e8684` |
   |---|---|
   | `excludedWorkspaceAuthPath` | `:63-90` |
   | the regex of logins, with the connector key of one engine | `:71-73` |
   | the mailbox store and its key | `:43-46`, `:74-75` |
   | the GitHub rules | `:82-83` |
   | `threadRowsFile` (its comment at `:48-53`) | `:54-57` |
   | `setAsideRegistryCopy` | `:59-61` |
   | `EXCLUDED` | `server/workspace-backup.ts:34-66` |

   The file does not change after `68e42e6e61`, so the batch 23 section
   holds at `741b0e8684` too.

**Not verified in this section.** The status code that a real server sends
when the file list fails, and whether the text of the file system error,
with its full path, reaches the client. The effect of a restored
`bot-link-commands.json`.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section checks the notes that the readers of batches 20, 21 and 22
left for this file. Each line is at `68e42e6e61`, unless a line names
another commit. Only the backend was read.

1. **Correction: no file `perm-<id>.sock` is made now.** Section 3.3 item 1
   says that the walk skips a `perm-<id>.sock`. The rule is still there
   (`server/workspace-backup.ts:108`). But `8b015a5728` (first in v0.1.195)
   removed the unused path of the broker socket. At `68e42e6e61` no file of
   `server/`, `shared/` or `electron/` makes a name `perm-`. So the rule
   matches no file of this release. It is a rule that nobody removes when
   its file goes (P871).
2. **`GROK_HOME` in the login check is live.** A reader of batch 20 said
   that the name at `server/workspace-backup.ts:180` was left over from an
   engine that was removed. At `68e42e6e61` the engine is there: its driver
   sets `homeEnv: "GROK_HOME"` (`server/drivers/acp/grok.ts:77`, `:33-35`),
   and the list of engine homes names it for the driver `grokAgent`
   (`server/engine-homes/layout.ts:68`). The list of section 3.3 stays correct.
3. **The list of credential rules in section 4.4 is at `54a74441f`.** At
   `68e42e6e61` the rule also names `grok-connector-key`
   (`server/workspace-backup-policy.ts:71-73`) and the mailbox store and
   its key (`:74-75`, `:43-46`). The sections "Changes up to `26a102f16`"
   and "Changes up to `eb9059671`" record when each one came.
4. **A restore carries the settings of the places.** A restore takes every
   key of `features` from the archive, except `sharedComputers`, which
   stays as the destination has it (`server/workspace-backup-policy.ts:7-10`,
   `:22`, `:32-39`). The flags of the places are in `features`
   (`server/config.ts:214`). `placesWorkTogether` came in `2bd1249da9`
   (v0.1.198). The list of flags says that `placesWorkTogether` is read
   "from each place's own `config.json`", and that `allPlaces` and
   `moveBetweenPlaces` are read "from this computer's own `config.json`
   only" (`docs/feature-flags.md:62-64`). So a restore on a second computer
   turns these flags on or off as on the source computer. This is the
   same kind of fact as `daily-checkin.json` in P1563 of the plan.
5. **The memory in a backup is masked for its own bot only**
   (`6a5d8a1370`, first in v0.1.198). The server masks each write of a
   bot's `MEMORY.md` with `redactSecretsInText(text, botId)`. The comment
   says that memory "travels in backups" (`server/workspace.ts:197-203`).
   The mask leaves raw a saved login value that only other bots may use
   (`shared/redact.ts:149-157`). The same rule masks the stored bot
   messages (`server/message-redaction.ts:6-10`). So a backup can carry,
   in the memory or the messages of a bot, a login value of another bot
   in clear text. The archive is encrypted.
6. **History: the first registry database was dropped for its backups.**
   `c986ae827f` (in v0.1.194) dropped an earlier SQLite registry store. Its
   message gives five reasons. One is: "backups copied private threads
   raw". The design of v0.1.198 leaves `registry.db` out of the backup for
   the same reason (point 1 of the section "Changes up to `68e42e6e61`
   (v0.1.198)").

## Changes up to `2bd09a761d` (v0.1.197)

This section reads the owned commits of batch 21 in the range
`26a102f16..2bd09a761d` (v0.1.196 and v0.1.197, both published on
2026-12-05). Lines are at `2bd09a761d`. `26a102f16` is not an ancestor of
`2bd09a761d` (it is on a release branch), so the line moves come from
`git diff 26a102f16 2bd09a761d`.
`server/workspace-backup.ts` still has 1000 lines, but it changed.
`server/workspace-backup-policy.ts` has 178 lines.

1. **A backup that carries a later release's `registry.db` restores**
   (`744cd23460`, #8729, first in v0.1.196). The release note: "Restoring a
   backup from a later version no longer fails on its new data file."
   - The reason: a later release plans to keep threads in
     `<data>/registry.db` and to put that name in `EXCLUDED`
     (`docs/design/threads-in-sqlite.md:846`). `forbiddenArchivePath`
     refuses every excluded name, so that later release would refuse an
     archive that holds the file. The rule must ship before the release
     that writes the file.
   - The new rule `threadRowsFile(path)` is true when the top part of the
     path is `registry.db`, `-wal`, `-shm` or `-journal`, in any case
     (`server/workspace-backup-policy.ts:48-52`).
   - The check of the archive does not refuse these names
     (`server/workspace-backup.ts:110-114`, used at `:352` and `:498`).
   - The restore installs none of them, also a folder with the name
     `registry.db` (`:729`).
   - The destination does not keep its own `registry.db`: `preserved` is
     false for it (`:116-119`). It goes into the safety copy with the rest
     of the old data (test `server/workspace-backup-thread-rows.test.ts:42-51`).
   - `EXCLUDED` is now exported, so a test can add the names that a later
     release will exclude (`server/workspace-backup.ts:34`, test `:64-73`).
   - This is the second hand-written exception of the check, after the
     mailbox files of v0.1.193 (`:112`, `:729`). A release before 0.1.196
     has no such rule, so it would install a raw `registry.db` from an
     archive (inferred from the code at `26a102f16`, not run).
2. **A 0.1.197 backup still carries a `registry.db` when the folder has
   one.** The name is not in `EXCLUDED` (`server/workspace-backup.ts:34-66`),
   and the walk skips only excluded names (`:346`). The design says that
   the file "can hold private threads inline", so it may not be carried
   (`docs/design/threads-in-sqlite.md:846`). That exclusion is planned for
   stage (b), which is not in 0.1.197 (v0.1.198 adds stage (b) and the
   exclusion, changed in v0.1.198). No release before v0.1.198 writes the file (see
   [`store-and-data-format.md`](store-and-data-format.md), section "Changes
   up to `2bd09a761d`", point 2). So this is a gap of the plan, not a leak
   today.
3. **The backup reads the registry through `readRegistryFolder`**
   (`eedc095d87`, #8728, first in v0.1.196). The roster counts, the
   attachment search and the rewrite of restore paths read `bots.json` and
   `groups.json` through it (`server/workspace-backup.ts:261`, `:339`,
   `:416`, `:419`, `:744`). The team-private filter takes
   `{ starters, registry }` (`server/workspace-backup-team-private.ts:38`,
   `:158-161`). The guarded read (no link, a regular file, a size limit)
   does not change. `privateJson` now calls the new `privateText` and then
   `JSON.parse`, so `readRegistryFolder` can use the same guarded read
   (`server/workspace-backup.ts:159-166`, `:261`).
4. **What the design plans for backups** (not built at 0.1.197,
   `docs/design/threads-in-sqlite.md:843-854`):
   - Stage (b) adds `registry.db*`, `registry.generation`, the
     `before-rows` copies and `registry-backups/` to `EXCLUDED`. A restore
     moves the copies that the server set aside into the safety copy.
   - A backup always writes `bots.json` and `groups.json` with the threads
     inline, from memory, so that "every backup restorable into 0.1.195"
     stays true (design:849). Backups have no format marker on purpose.
   - The Cloud backup stage gets its own list of databases with
     `registry.db`, and copies the JSON pair with it, matched by a hash
     (design:850).
5. Section 5 of `changelog.md` has no row for a backup that cannot be
   restored. The reference fixes such a case one release early, with a name
   rule (point 1). The row "A secret or an access right in the wrong place"
   fits point 2. The row "A feature added, then removed or reversed" fits
   the SQLite registry that comes back as a plan.

The lead checked these claims at `2bd09a761d`:

| Claim | Where | Result |
|---|---|---|
| `threadRowsFile` matches the four names in any case | `server/workspace-backup-policy.ts:48-52` | Correct |
| The archive check, `preserved` and the install filter use it | `server/workspace-backup.ts:110-119`, `:729` | Correct |
| The walk refuses a protected name with the same check | `server/workspace-backup.ts:352` | Correct |
| The two name rules moved by six lines | `server/workspace-backup-policy.ts:62-66` | Correct |

Lines of the section "Changes up to `26a102f16` (v0.1.195)" that moved:

| Cite at `26a102f16` | Line at `2bd09a761d` |
|---|---|
| `server/workspace-backup-policy.ts:56-58` (`grok-connector-key`) | `:62-64` |
| `server/workspace-backup-policy.ts:59-60` (the mailbox rule) | `:65-66` |

The other lines of `server/workspace-backup-policy.ts` before line 48 do
not move. Six lines came in at `:47-52`.

## Changes up to `26a102f16` (v0.1.195)

This section covers the commits from `eb9059671` (the tag v0.1.193) to
`26a102f16` (the tag v0.1.195, 2026-12-05). Lines are at `26a102f16`.
`server/workspace-backup.ts` does not change (1000 lines).
`server/workspace-backup-policy.ts` has 172 lines.

1. **The key of the hosted MCP link never leaves the computer.** The net
   change of the range is one more name in the credential rule:
   `grok-connector-key` (`server/workspace-backup-policy.ts:56-58`).
   - The file is `<data>/grok-connector-key`, mode `0600`. It holds the
     secret of the hosted link that lets other agents hand tasks to the
     bots (`server/grok-link.ts:5`, `:33`).
   - Three commits change the rule. `92cc5af53a` (dated 2026-11-16, merged
     in this range) adds the name. `32c9432277` (2026-12-03) removes the
     hosted link and the name. `3a1718652b` (the same day) brings both
     back. All three are in v0.1.194. Section 5 of `changelog.md`: "A
     feature added, then removed or reversed".
   - This is the 16th credential rule. It is again a name added by hand
     (P871).
2. **New files that the backup carries.** No list leaves them out
   (`EXCLUDED`, `server/workspace-backup.ts:34-40`, and
   `excludedWorkspaceAuthPath`):
   - `daily-checkin.json`: the random id of the daily check-in and the day
     of the last one (`server/daily-checkin.ts:17`, v0.1.195). The backup
     leaves out `environment-id` (`server/workspace-backup.ts:36`), but the
     check-in id, which the code keeps apart from the environment id
     (`server/daily-checkin.ts:1-5`), goes with it. So a restore on a
     second computer gives two installs one check-in id, and a check-in
     made that day on the source stops the one of the destination.
   - `devs-reports.json`: the @devs reports that wait to go.
   - `restored-archive-slots.json` in the skills library: the skill copies
     that a rollback put back (`server/skills-library-migration.ts:253`).
3. **The settings that a restore carries do not change.**
   `PORTABLE_CONFIG_KEYS` is the same nine keys (`:7-10`). The new
   sections `privacy`, `minimax` and `videoGen` are not carried. So a
   restore keeps the privacy choice of the destination.
4. **Cited files that changed.** `server/steer-queue.ts` returns
   `queuedAt` (one more line after `:121`). `server/runtime/store.ts` has
   two new reads (`:99-100`, `:250-253`, `:340-345`). The open, the WAL
   setting and the snapshot of 3.5 do not change.
5. **Lines that moved.** `server/workspace-backup-policy.ts:58-59` (at
   `eb9059671`) is now `:59-60`. The other cited lines of the two backup
   modules do not move. `server/request-auth.ts` has 13 more lines after
   `:281` (`44a070fd18`): the cites of 3.1 after that line are not mapped,
   because they are at older commits.

## Changes up to `eb9059671` (v0.1.193)

This section covers the commits from `b73c43d5e` (the tag v0.1.192) to
`eb9059671` (the tag v0.1.193, 2026-12-03). Lines are at `eb9059671`.

The commits from `54a74441f` to `b73c43d5e` were not given to this file.
`git diff --stat 54a74441f b73c43d5e` is empty for
`server/workspace-backup.ts` and `server/workspace-backup-policy.ts`. The
commit of this section, `52e796a492`, was not given to this file either.
It is recorded here because no other file owns these two modules.

1. **A backup never holds the mailbox store and its key**
   (`52e796a492`, 2026-12-03). The commit text says "keep mailbox
   passwords and their key on this computer".
   - `legacyMailboxCredentialPath` matches `email.json.enc`, `email-key`
     and their temporary files, in any case
     (`server/workspace-backup-policy.ts:43-46`).
   - `excludedWorkspaceAuthPath` uses it, so the export leaves the files
     out (`server/workspace-backup-policy.ts:58-59`,
     `server/workspace-backup.ts:107-109`). A comment says that the store
     and the key "together ... would restore its passwords in the clear".
   - This is the 15th credential rule.
2. **An archive made before this change still restores.** The commit text
   says "still open older archives that carry the mailbox store".
   - `forbiddenArchivePath` does not refuse these names
     (`server/workspace-backup.ts:110-114`). Every other credential name
     in an archive makes the restore refuse it.
   - The restore does not install them (`:729`). The destination keeps
     its own copies, because `preserved` keeps each excluded name
     (`:115-119`).
   - The journal accepts these names, so a swap that lists them is still
     valid (`:692`).
   - So an archive made before v0.1.193 still holds the store and the key
     together. The change does not touch such an archive.
3. This is the problem "A secret or an access right in the wrong place" of
   section 5 of `changelog.md`. It is the case that P871 is for: one more
   secret file needed one more rule by hand. Not verified: whether the
   private files of the doctor and the mask list of the diagnostics name
   the mailbox files.

`server/workspace-backup.ts` has 1000 lines and
`server/workspace-backup-policy.ts` has 171.

## 2. Files read completely

Eight subagents read the files, one group each. Each one wrote its notes to
a report file after each file that it read. The lead checked the key claims
against the code (section 2.3).

### 2.1 Read completely

| Group | File | Lines |
|---|---|---|
| Core | `server/workspace-backup.ts` | 1000 |
| | `server/workspace-backup.worker.ts`, `shared/workspace-backup.ts`, `shared/workspace-backup-client.ts` | 11, 38, 22 |
| | `server/atomic.ts`, `server/secret-folder.ts` | 142, 11 |
| | `git show` of 670e47c53, 8ea0c6f8a, e4be59b5d, 12a8bf6e6, 413ce5078 | diffs |
| Policy and helpers | `server/workspace-backup-policy.ts`, `-policy.test.ts` | 156, 117 |
| | `server/workspace-backup-paths.ts` | 117 |
| | `server/workspace-backup-databases.ts`, `-databases.test.ts` | 94, 333 |
| | `server/workspace-backup-maintenance.ts`, `-maintenance.test.ts` | 39, 25 |
| | `server/workspace-backup-team-private.ts`, `-team-private.test.ts` | 190, 190 |
| Tests | `server/workspace-backup.test.ts` | 1094 |
| | `server/workspace-backup-worker.test.ts`, `-workflow.test.ts` | 108, 59 |
| HTTP | `server/workspace-backup-http.ts`, `-http.test.ts` | 289, 326 |
| | `server/move-freeze.ts`, `move-freeze.test.ts`, `server/routes/move-freeze.ts` | 149, 221, 74 |
| | `server/routes/README.md`, `server/body-deadline.ts` | 17, 27 |
| Config copies and doctor | `server/config-backup.ts`, `config-backup.test.ts`, `config-backup-clock.test.ts` | 195, 203, 61 |
| | `server/config-cli.ts`, `server/unreadable-aside.ts` | 117, 22 |
| | `server/doctor/backup.ts`, `server/doctor/checks/settings-file.ts`, `server/testing/doctor-folders.ts` | 147, 32, 46 |
| | `server/moved-paths-repair.ts` | 142 |
| UI | `src/components/WorkspaceBackupSettings.tsx`, `.test.ts` | 312, 389 |
| | `src/components/WorkspaceBackupRecovery.tsx` | 107 |
| | `src/lib/workspace-backup-client.ts`, `.test.ts` | 33, 67 |
| | `src/components/settings/pages/DataPages.tsx`, `src/components/AdminOnly.tsx` | 64, 14 |
| | `src/state/api.ts`, `src/lib/random-uuid.ts`, `src/lib/server-error.ts` | 97, 19, 20 |
| Desktop | `electron/one-home-again.mjs`, `.node-test.mjs`, `electron/one-home-main.mjs` | 84, 66, 398 |
| | `electron/clean-workspace.mjs`, `clean-workspace.node-test.mjs` | 163, 425 |
| | `scripts/bundle-server.mjs`, `electron/server-child-launch.mjs`, `server/graceful-shutdown.ts` | 183, 14, 37 |
| Documents and scripts | `docs/verification/workspace-backups.md`, `backup-responsiveness.md`, `persistence-performance.md`, `external-runtime.md` | 102, 85, 144, 64 |
| | `apps/docs/content/docs/self-hosting/data-and-backups.mdx` | 156 |
| | `scripts/verify-workspace-backup.ts`, `scripts/testing/workspace-backup-ui.e2e.test.ts` | 264, 156 |
| | `scripts/bench-workspace-maintenance.ts`, `scripts/testing/verification-docs.test.ts` | 73, 121 |

### 2.2 Read in ranges

The author asked: for a very large file, read each commit diff completely,
then read the changed functions and their callers in ranges.

- `server/index.ts` (15,210): 520-522, 652-690, 1225-1300, 5293-5297, 5402,
  7440-7450, 8755-8768, 9350-9366, 9484-9494, 11860-11912, 12360-12560,
  14975-15000, 15072, 15084, 15130-15210.
- `server/config.ts` (1,227): 543-547, 694-734, 866-999.
- `server/request-auth.ts` (781): 149-153, 199-202, 244-248, 535-555,
  654-677, 686-781. `server/request-auth.test.ts` (987): 160-175, 709-775.
- `server/perf/disk-categories.ts` (324): 1-214, 300-324.
- `electron/main.mjs` (3,124): 160-200, 288-365, 1000-1260, 1555-1625,
  2185-2270, 2336-2345, 2394-2436, 2518-2540, 2576-2584, 2810-2850,
  3040-3124. `electron/preload.cjs` (870): 118-150, 380-390, 450-460,
  600-642, 750-770. `electron/one-home.mjs` (833): 560-700.
  `electron-builder.yml` (279): 1-20, 30-100.
- `scripts/smoke-packaged-server.mjs` (548): 1-140, 270-340, 460-548.
  `server/managed-desktop.test.ts` (340): 1-32, 70-95.
- `src/App.tsx` (609): 40, 590-609. `src/locales/en.json`: 2216, 2240,
  4102, 6196, 6628-6670, 10276-10280, 11232-11234, 11495, 11528-11532.
  `src/components/settings/settings-index.ts`: 54, 63-84.
  `src/components/lazy-screens.test.ts`: 255-296. `src/types/ogb.d.ts`:
  170-192, 341, 417. `electron/save-file.mjs`: 5-20, 226-242.
- `server/user-errors.ts`: 109-113, 253-264. `server/save-batch.ts`: 96-111.
  `server/restart.ts`: 1-40. `server/harness/http.ts`: 38-81.
  `server/schema.ts`: 1-17. `companion/src/routes.ts`: 277-324.
- `docs/verification/README.md`: 90-110, 322-336, 355-370.
  `desktop-server-connection.md`: 170-192. `desktop-library.md`: 60-127.
  `command-allowlist.md`: 1-25, 75-94. `chat-turns.md`: 155-175.
  `docs/team-cloud.md`: 25-40, 84-90, 210-216, 342-349, 528-540, 570-588,
  784-806. `docs/composio.md`: 18-28.
- `git log` of the five server files (103 commits), and `git show --stat` of
  834c5fe39, d87487b74, 89d33f8bc and 05088509d.

### 2.3 Claims that the lead checked against the code

| Claim | Where | Result |
|---|---|---|
| Limits 10 GiB, 100,000 entries, upload 10 GiB + 256 MiB, metadata 16 MiB, magic `OMB-WORKSPACE-1\n`, header 44 bytes, tag 16 bytes | `server/workspace-backup.ts:25-31` | Correct |
| scrypt N 131,072, r 8, p 1, 32-byte key, maxmem 256 MiB, password at least 12 characters, at most 1024 bytes | `server/workspace-backup.ts:202-211` | Correct |
| The parent makes the job id, starts the worker, has no timeout, and removes the job folder in `finally` | `server/workspace-backup.ts:286-315` | Correct |
| The archive is written under its final name with `wx`, header first, tag last, and no rename | `server/workspace-backup.ts:456-465` | Correct |
| A failed decryption gives one message for a wrong password and for a damaged file | `server/workspace-backup.ts:534-539` | Correct |
| Commit writes only `pending-restore.json`. The swap is at the next start, with plain `renameSync` | `server/workspace-backup.ts:667-677`, `:970-974` | Correct |
| A safety copy with data and no journal throws at each start | `server/workspace-backup.ts:944-950`, `server/workspace-backup.test.ts:1000-1021` | Correct. `server/index.ts:663-669` has no `try`, and a grep finds no `uncaughtException` handler in `server/index.ts`. (Corrected at `3597bf62b6`: `server/crash-guard.ts` has one, installed at the last line of `server/index.ts`, after the restore; section "Changes up to `3597bf62b6`", item 3.) |
| The gate refuses (409), never waits, has no timeout, and stays shut after a committed restore | `server/workspace-backup-maintenance.ts:19-38` | Correct |
| The restore is done at start, before config, store and sessions | `server/index.ts:662-669` | Correct |
| `restart` exists only on a Cloud home | `server/index.ts:11908` | Correct |
| A top-level link gets `[]` for the followed list, and `carriedTwice` looks only at or above the new target | `server/workspace-backup.ts:378`, `server/workspace-backup-policy.ts:139-141` | Correct by reading. Not run |
| The team-private filter reads each file with "null on any error", so an unreadable `thread-starters.json` gives no private threads | `server/workspace-backup-team-private.ts:26-28`, `:41-44` | Correct |
| `forget()` of a frozen copy deletes `.backups` | `server/move-freeze.ts:39-41`, `:130-134` | Correct |
| The site page says that Data tables are not in a backup. The code carries `data.duckdb` | `apps/docs/content/docs/self-hosting/data-and-backups.mdx:103-104`, `server/workspace-backup-policy.ts:69-70` | The page is out of date (v0.1.176 added the Data tables) |

## 3. How it works

### 3.1 The export, from the click to the file

The UI uses the job route. The order of the code:

1. The person opens Settings, "Import & export", "Export…", types the
   password two times and clicks the button. The UI makes a job id (a UUID)
   and saves it in `sessionStorage` before the request
   (`src/components/WorkspaceBackupSettings.tsx:163-164`).
2. The UI sends `POST /api/workspace-backup/export-jobs/<id>` with the JSON
   body `{ password, clientState }` and a timeout of 10 s (`:166-169`). The
   password is in the body only, never in the URL or in browser storage.
3. The auth gate of the server lets in an admin only. A session needs the
   scope `admin` (`server/request-auth.ts:552-559`, `:722-725`). A loopback
   caller with no session is the owner, with the scopes `admin` and `client`
   (`:775`). When the desktop set a mutation token, a non-GET loopback
   request needs it (`:658-681`, `:754-756`) (lines at `54a74441f`).
4. The route checks the caller again (`check`), reads the body (at most
   2 MiB + 8 KiB), and keeps only the 16 allowed client keys. Client state
   over 2 MiB gives 413 "Saved drafts exceed the 2 MB backup preference
   limit." (`server/workspace-backup-http.ts:123-128`).
5. A job that already exists under `<owner>/<id>` answers 202 with its state.
   The password of this second request is not used, and no second export
   starts (`:192-200`). So a lost answer does not start a second export.
6. When another operation runs, or the gate is busy, or a restore is
   pending: 409 "Another backup operation is in progress. Wait for it to
   finish." (`:202-205`).
7. The route stores `{ state: "running" }`, starts the export without
   waiting for it, and answers 202 at once (`:206-213`).
8. The export takes the one operation flag (`operate`, `:118-122`), then the
   maintenance gate (section 3.4). Inside the gate it checks the caller
   again, removes expired files, and refuses a fifth file: 409 "There are
   already four backup files in progress. Restart or wait an hour before
   creating another." (`:131-136`).
9. `createWorkspaceBackup` runs (section 3.2). When it ends, the gate opens
   and the paused work starts again.
10. The route checks the caller a third time. A revoked session makes the
    route delete the new archive (`:138-146`). Else it records the file for
    1 hour (`EXPIRES_MS`, `:25`) and sets the job to `ready` with the file
    name `OpenMausBot-<YYYY-MM-DD>.ombbackup` (`:140-142`, `:149-158`).
11. The UI polls `GET /export-jobs/<id>` each 2 s (`WorkspaceBackupSettings.tsx:109-112`).
    At `ready` it clicks a hidden link to `GET /api/workspace-backup/download/<id>`
    (`:113-123`). The server streams the file with `content-disposition:
    attachment` (`server/workspace-backup-http.ts:215-227`). The file stays
    on the server until it expires, so a second download works.
12. One hour after `ready`, a timer deletes the file, the job folder and the
    job record (`:149-158`).

Error paths and edge cases:

- A network error, a timeout, 408, 429 or a status of 500 or more on the
  first POST counts as "maybe started". The UI polls anyway
  (`WorkspaceBackupSettings.tsx:170-175`). A poll error of that kind retries
  each 3 s with no limit and no cancel (`:129-133`).
- A 404 on the first poll retries one time. A second 404 shows "This backup
  is no longer available. Start another export and enter your backup
  password." (`:135-143`).
- After a reload of the page, the job id comes back from `sessionStorage`.
  The UI shows a link "Download {filename}" and does not download by itself
  (`:71`, `:236`).
- A restart of the server loses the job records, which are in memory only
  (`server/workspace-backup-http.ts:61-63`). The file stays on the disk
  until a later start reclaims job folders older than 1 hour (`:78-96`).
- A second route, `POST /api/workspace-backup/export`, does the same export
  in one request and answers 200 with `{ id, filename, bytes, summary }`
  (`:181-185`). It replaces the earlier download of the same owner. The
  desktop "come home" flow and the verify script use it
  (`electron/one-home-again.mjs:39`, `scripts/verify-workspace-backup.ts:154`).

### 3.2 The export inside the worker thread

`createWorkspaceBackup(dataDir, options)` (`server/workspace-backup.ts:288-315`):

1. `flushLaterSaves()` writes each deferred save now, on the main thread
   (`:289`).
2. The parent makes the job id before the worker starts, "even if it
   crashes before reporting back" (`:291-292`).
3. It starts `new Worker(workspace-backup.worker.ts or .js, { workerData:
   { dataDir, options, jobId }, execArgv: [] })` (`:296-298`). The data folder
   path, the password, the client state, the app version and the job id
   cross to the worker. Only `{ id, path, summary }` or an error text comes
   back (`server/workspace-backup.worker.ts:5-10`). The comment says: "Never
   send the password or options back." (`:7`).
4. It waits for the first message. An `error` event, an `exit` or an empty
   message rejects with "The backup worker stopped before completing. Try
   again." (`server/workspace-backup.ts:299-308`).
5. `finally`: terminate the worker, and remove `.backups/<jobId>` when the
   export did not complete (`:311-314`).

There is no timeout. The packaged desktop finds the worker as a real file
beside the server bundle: `scripts/bundle-server.mjs:52` makes
`dist-server/workspace-backup.worker.js`. Since `19f7c6d43` it is one of
the entry points of one esbuild build with code splitting, so it shares
chunk files with `index.js` (`scripts/bundle-server.mjs:43-78`, `:95-110`)
(changed in v0.1.190). `electron-builder.yml:89-90`
copies `dist-server` outside `app.asar`. The packaged smoke test exports and
downloads through HTTP and checks the first 16 bytes of the file
(`scripts/smoke-packaged-server.mjs:275-294`).

`createWorkspaceBackupSnapshot` runs in the worker (`server/workspace-backup.ts:317-472`):

1. `options.credentials` present: "Workspace backups do not transfer
   credentials." (`:318`).
2. Read the top-level links that point outside the data folder
   (`topLevelLinksOut`, `server/workspace-backup-policy.ts:154-164`, lines at
   `54a74441f`), before
   the walk.
3. Check the login storage (section 3.3). A refusal comes before the job
   folder exists, so it leaves nothing (`server/workspace-backup.ts:320`).
4. Make a new 16-byte salt and derive the key with scrypt (`:321-322`).
5. Make `.backups/<id>` (mode 0700, no `recursive`, so an id in use fails)
   and `snapshot/data` (`:147-151`, `:323-325`).
6. Snapshot the SQLite databases (section 3.5).
7. On a Team Cloud only, compute and strip the private chats of members
   (`:339-344`, section 3.9).
8. Walk the data folder and copy each file into `snapshot/data` (section 3.3).
9. Add warnings with counts, build the summary, write `manifest.json` and
   check it again from the disk (`:436-455`).
10. Write the header to `workspace.ombbackup` (mode 0600, flag `wx`), stream
    `tar → AES-256-GCM → file`, append the 16-byte tag and `fsync`
    (`:456-465`).
11. Remove `snapshot/` and return (`:466-467`). On any error remove the job
    folder (`:468-470`). Always zero the key (`:471`).

The cost of the worker, measured by the reference on macOS arm64 with
Node 26.7.0 (`docs/verification/backup-responsiveness.md:28-33`): an export
of 1,104 files and 227,046,854 bytes took about 6 s with or without the
worker. The longest pause of the event loop was 5,419 to 5,440 ms in the
main thread and 7.95 to 10.81 ms with the worker. About 4.9 s of the time is
`fsync` (`:35`). The bench asserts only the number of messages, not the
other numbers (`scripts/bench-workspace-maintenance.ts:65`). The document
says that the restore still blocks: "it does not ... make restores
nonblocking" (`backup-responsiveness.md:7-8`).

### 3.3 The walk: what goes in, what stays out, and links

For each name of each folder, sorted (`server/workspace-backup.ts:345-434`):

1. At the top only: skip a name of `EXCLUDED` (`:34-66`), a lease or lock
   with a suffix, a `perm-<id>.sock`, and `bursts.db-wal` / `-shm`
   (`:107-109`, `:347`).
2. At any depth: skip a credential path (14 rules since v0.1.190, 15
   since v0.1.193 (changed in v0.1.193),
   `server/workspace-backup-policy.ts:43-67`), `hook-tokens/` and
   `sessions.json.open` (`:73-75`), the org library catalog and blobs
   (`:69-71`), and `bots/<id>/data-tmp/` (`:79-81`) (lines at `54a74441f`).
   Skip team-private paths on a Team Cloud (`server/workspace-backup.ts:350`).
3. Stop when a name differs only in case from a protected name, for example
   `Providers` or `Config.json`: "A workspace filename conflicts with a
   protected authentication or runtime path." (`:110-114`, `:352`). The
   reason: on Windows and macOS that name is the protected one.
4. Stop when a name cannot exist on each platform (`:`, `\`, NUL, a final dot
   or space, `CON`, `AUX`, `COM1` and the others): "Cannot back up a name
   that cannot be restored on every supported platform, ... rename it first:
   <path>" (`:353`, `server/workspace-backup-paths.ts:16-20`).
5. Skip `node_modules`, a Python virtual environment (a folder with
   `pyvenv.cfg`), `__pycache__`, and a Chromium profile below the top level
   (a folder with a file `Local State`). Count each one for a warning
   (`server/workspace-backup.ts:356-361`, `server/workspace-backup-policy.ts:96-116`
   at `54a74441f`).
6. A link under `team-files/` or `task-workspaces/` is skipped, never
   followed (`server/workspace-backup.ts:364-371`).
7. Any other link (`:372-401`):
   1. A link to nothing: under `workspaces/` it is left out and named in a
      warning. Elsewhere: "Cannot back up dangling symbolic link: <path>".
   2. A top-level link to outside the data folder is followed. Its content
      is saved as regular files under the link's name. A warning names it
      (`:378-379`, `:438`).
   3. A nested link to outside: left out under `workspaces/`, else "Cannot
      back up symbolic link outside the workspace: <path>" (`:381`).
   4. A link inside the data folder: allowed only when the link and its
      target are both in the same `workspaces/<ws>/`. The app's own skill
      links (`.claude|.agents|.grok/skills/<name>`) are skipped. Any other
      link: "Cannot back up user-created symbolic link; replace it with
      regular files first: <path>" (`:384-392`).
   5. A loop (the target holds a folder of the current chain, or the target
      is the filesystem root): the user error
      `serverError.backup.recursiveLink` (`:394-396`).
   6. A second top-level link at or above a target that is already followed:
      the "user-created symbolic link" error (`:397`).
8. More than 100,000 entries: "The workspace exceeds the 100,000-entry
   backup limit." (`:402`). Two names that differ only in case: an error
   that names both (`:403-405`).
9. A file: `config.json` is cut to its portable keys. `webhooks.json` loses
   `secretHash` and `sealedSecret`. The three databases come from their
   snapshots. All other files go through `copyRegular`: open with
   `O_NOFOLLOW`, copy in 1 MiB pieces with SHA-256, then compare size,
   times, inode and device with the first stat. A change gives "A workspace
   file changed during backup. Stop its writer and retry." (`:214-246`,
   `:411-431`). (Since v0.1.201 `routines.json` can hold the code of a
   script, and the export copies it with no mask: item 7 of the section
   "Changes up to `3597bf62b6`".)
10. Over 10 GiB in total: "The workspace exceeds the 10 GB backup limit.",
    or a user error that says how much of it is Data tables
    (`server/workspace-backup-databases.ts:88-91`) (changed in v0.1.200: 50 GiB, section "Changes up to `3597bf62b6`").
11. A socket, a FIFO or a device: "Cannot back up special or live runtime
    file: <path>" (`server/workspace-backup.ts:432`).

**Login storage** (`assertLocalAuthOutsideSnapshot`, `:175-201`). The check
reads 11 environment fields (`HOME`, `USERPROFILE`, `CLAUDE_CONFIG_DIR`,
`CODEX_HOME`, `GROK_HOME`, `KIMI_CODE_HOME`, `HERMES_HOME`,
`FACTORY_HOME_OVERRIDE`, `XDG_CONFIG_HOME`, `XDG_DATA_HOME`, `LOCALAPPDATA`)
from the process and from the `environment` of each engine instance in
`config.json`, plus `config.configDir` of each `claudeAgent` instance. For
each folder it finds every path under which the backup would carry it, also
through followed links (`server/workspace-backup-policy.ts:135-144` at
`54a74441f`). A
carried path stops the backup: "Provider authentication storage (<field>) is
inside backed-up workspace files. Move that login storage into the excluded
providers folder or outside this workspace before backing up or restoring."
(`server/workspace-backup.ts:189`). The restore runs the same check on the
destination (`:724`).

**The five commits of 2026-11-28.** Before 670e47c53, each link to outside
stopped the export. After a person moved a top-level folder such as
`events` to another drive with a link or a junction, the export stopped.
Four fixes followed on the same day:

| Commit | Change | Result at `238f2c67e` |
|---|---|---|
| 670e47c53 | A top-level link to outside is followed and named in a warning. A second link to the same place is refused | `server/workspace-backup.ts:378-400`, `:438` |
| 8ea0c6f8a | The link helpers moved to the policy module, to keep the file at 1,000 lines. No change of behaviour | `server/workspace-backup-policy.ts:111-141` |
| e4be59b5d | The login check also looks under followed links. A link to the filesystem root is a loop | `server/workspace-backup.ts:189`, `:394`, `server/workspace-backup-policy.ts:146-156` |
| 12a8bf6e6 | The login check uses every path that carries a folder, not the first. It also sees a followed link that points inside a login folder | `server/workspace-backup-policy.ts:127-136` |
| 413ce5078 | The followed links are read before the walk, so a nested link is judged the same whatever the names | `server/workspace-backup.ts:319`, `:378` |

**A gap that stays (from reading, not run).** A top-level link is judged
against an empty list (`server/workspace-backup.ts:378`), and
`carriedTwice` is true only when an earlier target is at or under the new
one (`server/workspace-backup-policy.ts:147-149` at `54a74441f`). Take two
top-level links
`a → /x` and `b → /x/sub`. In name order, `a` comes first and is followed.
Then `b` is not "at or above" `/x`, so it is followed too, and `/x/sub` is
in the archive two times. With the names the other way round (`a → /x/sub`,
`b → /x`), the second link is refused. The result depends on the names,
which is the problem that 413ce5078 fixed for nested links. No test covers
this case.

### 3.4 The maintenance gate

`WorkspaceBackupMaintenance` (`server/workspace-backup-maintenance.ts:1-39`):
"A backup owns one quiet workspace. Never interrupt a turn to obtain it."

1. When the gate is shut, `assertAvailable` throws 503: "A workspace backup
   is in progress. Try again when it finishes." or, after a committed
   restore, "A workspace restore is ready. Fully quit and reopen OpenMausBot
   (or restart the hosted server) to finish." (`:7-11`).
2. Each HTTP request under `/api/`, except the event stream, health, long
   polls and three session routes, counts itself with `request()`
   (`server/index.ts:12528-12530`). Webhooks count too (`:9348`). A turn
   start calls `assertAvailable` (`:7446`) (lines at `54a74441f`).
3. `run(work, hooks, keepLocked)` (`server/workspace-backup-maintenance.ts:19-38`):
   1. A request in flight or work not idle: 409 "Wait for bot turns,
      approvals, sign-ins, and computer actions to finish before backing up
      or restoring." It refuses. It never waits.
   2. Shut the gate. `pause` stops routines, calendar calls, waits,
      check-backs, the team board, the watchdog and memory upkeep
      (`server/index.ts:11876` at `54a74441f`).
   3. `flush` writes the in-memory logs and ledgers, closes each bot's Data
      engine, then closes the message search and the message database "for
      a consistent snapshot" (`:11878-11883` at `54a74441f`).
   4. Not idle again: 409 "The workspace is still finishing background
      work. Try again shortly."
   5. Run the work.
   6. Open the gate and resume, unless the work was a restore commit
      (`keepLocked`). Then the gate stays shut until the process ends.
4. `idle` is false while other work runs: a turn, a routine
   run, a sign-in, a provider reload, a Local VM job, a team computer in
   use, and others (`server/index.ts:11868-11875` at `54a74441f`).

The gate has no timeout and no queue. Its state is in memory only.

### 3.5 The SQLite snapshot

`snapshotDatabase` (`server/workspace-backup-databases.ts:38-52`), for
`messages.db`, `runtime.db` and `bursts.db` in turn (`:17`, `:29-35`):

1. Refuse a database file that is a link.
2. Open it read-only with a busy timeout of 5,000 ms (`:42`). Without it, a
   second connection makes the backup fail at once. Since `b9bc3f6b4` the
   server's own connections to the three databases also set
   `busy_timeout = 5000` (`server/message-db.ts:51`,
   `server/runtime/store.ts:236`, `server/burst/store.ts:80`) (changed in
   v0.1.190).
3. Start an empty 25 ms timer during the copy: "Node 26's native backup
   completion can wait on unrelated event-loop activity after an async
   scrypt" (`:43-44`).
4. Call the SQLite online backup in one step (`rate: 2_147_483_647` pages).
   A backup in steps "starts again whenever another connection writes
   between them" (`:45-48`).
5. Set the copy to `journal_mode = DELETE`, so it is one file with no WAL
   (`:50-51`).

A workspace backup does not take `registry.db`. Since v0.1.198 only the
Cloud backup stage takes a snapshot of it, from its own list
`CLOUD_STAGE_DATABASES` (`server/workspace-backup-databases.ts:22-24`,
`server/cloud-backup-stage.ts:62` at `68e42e6e61`) (changed in v0.1.198).
On a flipped folder the Cloud stage skips this snapshot and takes a matched
set instead (`server/cloud-backup-stage.ts:290-293`, `:315-325`) (changed
in v0.1.199, item 2 of the section "Changes up to `551b3a887f`").

The live `-wal` and `-shm` files never go into the archive. A test writes
to the three databases each 1 ms during an export, and the restored copies
pass `integrity_check` (`server/workspace-backup-databases.test.ts:70-102`).
The bots' DuckDB files (`bots/<id>/data.duckdb`) are copied as plain files
after the gate closed the Data engine (`:78-85`). A query that does not stop
gives 409 with the bot's name.

### 3.6 Upload, decryption and staging

1. The UI sends the raw file to `POST /api/workspace-backup/upload` as
   `application/octet-stream`, with no timeout and no progress
   (`src/components/WorkspaceBackupSettings.tsx:189-196`).
2. The route needs a `content-length` between 1 and 10 GiB + 256 MiB, else
   413 "Select a backup containing no more than 10 GB of workspace data."
   (`server/workspace-backup-http.ts:230-231`) (changed in v0.1.200: 50 GiB, section "Changes up to `3597bf62b6`"). It removes the owner's
   earlier upload and staged job, refuses a fifth file (409), and refuses a
   `.backups` or `uploads` folder that is a link (`:232-239`).
3. It streams the body to `.backups/uploads/<uuid>.ombbackup` (mode 0600,
   flag `wx`) through a byte counter. Too many bytes: 413 "The backup is too
   large." A count that differs from the header: "The upload was incomplete.
   Select the file again." (`:240-253`). The upload holds the operation
   flag, not the maintenance gate.
4. The person types the password. `POST /preview { id, password }` calls
   `stageWorkspaceBackup` (`:257-267`, `server/workspace-backup.ts:624-650`):
   1. Make a new job folder.
   2. Decrypt to `archive.tar` (mode 0600, `wx`). A file under 60 bytes or
      over the limit: "Invalid or oversized workspace backup file." A wrong
      magic: "This is not a supported encrypted workspace backup." Any
      failure of the stream: "The backup password is incorrect, or the
      backup file is damaged. Nothing was restored." (`:520-541`). The
      plaintext is on the disk before GCM checks the tag, but "Nothing is
      parsed until GCM final() authenticates the whole file." (`:628`).
   3. List the tar (`inspectTar`, `:543-579`). Only files and folders under
      `data/`, plus `manifest.json`. No `\`, no `..`, no absolute path, no
      link, no hard link, no device, no duplicate, no case twin. A gzip or
      zstd payload: "Compressed payloads are not supported in this
      workspace backup version." (`:547-550`).
   4. Extract with `strict`, `preservePaths: false`, `umask 0o077`,
      `noChmod` (`:634`).
   5. `validateStaged` (`:580-622`) checks these points:
      - The manifest is valid.
      - Each file on the disk is in the manifest, and no entry is a link.
      - Each type, size and SHA-256 matches.
      - The bot and group counts match.
      - `config.json` holds only portable keys, and `webhooks.json` holds no
        secret.
      - `messages.db` passes `quick_check`, and its counts match.
   6. A backup from a newer app version: "This backup was made by a newer
      OpenMausBot version. Update the app before restoring it." The check
      runs only when both versions look like `x.y.z` (`:636-642`). The data
      format number is not compared.
   7. Remove `archive.tar`, write `ready.json`, and return the new id with
      the summary.
5. Any error removes the job folder. The uploaded file stays, so the person
   can type the password again without a new upload (`server/workspace-backup-http.ts:260`).
6. On success the route deletes the upload and records the staged job for
   1 hour under the new id (`:262-265`).

### 3.7 Confirm and commit

1. The UI shows the summary, the warnings and the exclusions, and a field
   "Type REPLACE to confirm". The button stays disabled unless the text is
   exactly `REPLACE` (`src/components/WorkspaceBackupSettings.tsx:296-306`).
2. Before the request the UI writes the marker
   `omb-pending-workspace-restore = <id>` to `localStorage` (`:208-210`).
3. `POST /restore { id, confirmation: "REPLACE" }`. No password: the server
   holds the checked staging. Any other text: 400 (`server/workspace-backup-http.ts:269`).
4. `server/index.ts:12522-12524` (at `54a74441f`) refuses with 409 when a team computer is
   assigned. The route takes the operation flag and the gate with
   `keepLocked` (`server/workspace-backup-http.ts:271-274`).
5. `commitPendingWorkspaceRestore` (`server/workspace-backup.ts:667-677`):
   1. A pending restore exists: "A workspace restore is already waiting for
      restart."
   2. A safety copy for this id exists: "This restore was already attempted.
      Preview the backup again to create a fresh restore attempt."
   3. Check the staging again (all hashes again).
   4. Build the adapted copy (`prepareRestore`, section 3.8) as a test run:
      "a broken legacy file must not trap later boots".
   5. Write `.backups/pending-restore.json = { id }`.
6. The gate stays shut. Every change now gets 503. On a Cloud home the
   server restarts itself after the answer closes, with exit code 75
   (`server/index.ts:11887` at `54a74441f`, `server/restart.ts:1-2`).
   Anywhere else the person must restart the app.
7. The UI shows a restart notice. In the desktop app the button "Restart and
   restore" calls `window.ogb.relaunch()` → IPC `desktop:relaunch` →
   `app.relaunch()` and `app.quit()` after 250 ms
   (`src/components/WorkspaceBackupRecovery.tsx:40-49`, `electron/main.mjs:2333-2337`,
   `:2398-2407`). On quit the desktop stops the server child and waits up to
   9.5 s (`:294`, `:343-359`) (lines of `main.mjs` at `54a74441f`).

### 3.8 The swap at the next start

`server/index.ts:663-670` (at `54a74441f`), after the data folder lease and before config,
store, sessions and the doctor: when `.backups` exists, call
`applyPendingWorkspaceRestore` (`server/workspace-backup.ts:922-982`):

1. A journal exists:
   1. Phase `applying` (the last start died during the swap): roll back,
      write phase `rolled-back`, remove the pending file, report
      `rolledBack` (`:928-933`).
   2. Phase `committed` and the pending file has the same id (the last start
      died just after the swap): finish the restore (`:934-939`).
2. No pending file: nothing to do (`:941-942`).
3. A safety copy for this id exists: with an empty `data` folder (a start
   that died before the journal), remove the pending file and report
   `rolledBack`. Else throw "A safety copy already exists for this restore.
   Original files have not been changed." (`:943-953`).
4. Check the staging again and build `<job>/apply/data` again (`:954-956`):
   1. Copy each staged file except `hook-tokens/` and `sessions.json.open`.
   2. Rewrite absolute paths from the old data folder to the new one in
      `bots.json`, `groups.json`, `config.json`, `routines.json`,
      `calendar-calls.json`, the instruction files and the message records.
      A Windows source restored on another system clears the paths that it
      cannot map and lists up to 20 of them as "left behind"
      (`server/workspace-backup-paths.ts:27-117`). (Changed in v0.1.200:
      a second pass moves paths of the old home folder to the new one,
      section "Changes up to `3597bf62b6`", item 1.)
   3. `config.json` = the destination's connection sections + the 9
      portable keys of the backup. The destination keeps its own
      `features.sharedComputers`. Since `0897f8978` the backup also gives
      `threadTitles.followUp`, and the destination keeps its own
      `threadTitles.model` (`server/workspace-backup-policy.ts:24-41`, lines
      at `54a74441f`; test `server/workspace-backup-policy.test.ts:36-45`)
      (changed in v0.1.190).
   4. Keep the destination's browser profiles of the Local VM homes
      (`server/workspace-backup.ts:769-783`).
   5. Turn off each routine, webhook, app trigger and calendar call. Fail
      queued and running runs with "This queued or active run was not
      resumed after workspace restore." Empty `delegations.json` and
      `browser-cleanups.json` (`:784-824`).
   6. Give each webhook the destination's secret hash for the same id, or a
      new random one (`:801-814`).
   7. In `messages.db`, mark pending chat follow-ups `interrupted`. In
      `runtime.db`, fail each open assignment with "Not resumed after
      workspace restore." and an event row (`:831-886`).
5. Make `safety-<id>/data`. The journal lists `existing` (the top-level
   names of the data folder, except the names that stay in place) and
   `incoming` (`:957-962`).
6. Check each name. A bad one: "Unsafe workspace restore target." (`:964-966`).
7. Write the safety manifest, a copy of the last receipt, and the journal
   with phase `applying` (`:967-969`).
8. Rename each old name into the safety copy, then each new name into the
   data folder. Write the receipt `last-restore.json`, then the journal with
   phase `committed` (`:970-974`).
9. An error in step 8: roll back, write phase `rolled-back`, remove the
   pending file, and throw "The workspace restore failed and the previous
   workspace was recovered." (`:975-980`).
10. Write the receipt again and remove the pending file (`:981`).

The names that stay in place are the excluded names (credentials, lease,
locks, machine identity) except the old database sidecars and `waits.json`,
which go to the safety copy (`:115-122`). The rollback moves new data back
into `apply`, never deletes it, and refuses to put an old name over a live
one: "Restore rollback found conflicting files. Both copies are preserved
for recovery." (`:696-721`).

| The start stops at | State on the disk | Next start |
|---|---|---|
| Staging | A job folder with no `ready.json` | Ignored. Removed 1 hour after its time (`server/workspace-backup-http.ts:78-96`) |
| After commit, before the restart | `pending-restore.json`, old data in place | Step 4 onward |
| After step 5, before the journal | An empty safety copy | The restore is cancelled. The staged id can never be committed again (`server/workspace-backup.ts:670`) |
| During the renames | Journal `applying` | Rollback |
| After all renames, before `committed` | Journal `applying`, new data in place | Rollback: the finished restore is undone |
| After `committed` | Journal `committed`, the pending file | The restore is finished |
| The rollback finds a conflict | Journal `applying` | The rollback throws again, at each start |
| Safety data present, journal missing | Moved files, no journal | Throws at each start (`server/workspace-backup.test.ts:1000-1021`) |

The last two rows throw out of the top level of `server/index.ts`
(`:664-670` at `54a74441f` has no `try`). A grep of `server`, `scripts` and
`electron` (tests left out) finds no `uncaughtException` handler in the
server. The only one is the crash record of the Electron main process
(`electron/diagnostics.mjs:243` at `54a74441f`). (Corrected at
`3597bf62b6`: the server has a crash guard since v0.1.165, but it is
installed after the restore, so the conclusion stays. Section "Changes up
to `3597bf62b6`", item 3.) Both rows need a change from outside: the
journal is written before the first rename (`server/workspace-backup.ts:969`)
and never deleted, and a conflict needs a file that something made during
the swap. So the server does not start until a person
repairs the folder by hand. The renames have no `fsync` of the folder after
them.

### 3.9 After the restart

1. `server/index.ts:669` (at `54a74441f`) keeps the last receipt, so `GET /status` gives
   `lastRestoreId` and `safetyCopyPath` after later starts too.
2. In the browser that started the restore, `WorkspaceBackupRecovery` wraps
   the whole app (`src/App.tsx:608`). It sees the marker and calls
   `/status` (`src/components/WorkspaceBackupRecovery.tsx:62-107`):
   1. Still pending: show the restart notice.
   2. `lastRestoreId` is another id: remove the marker and show the app.
   3. Else `POST /client-state { restoreId }` gives the browser state of the
      backup. `applyWorkspaceClientState` replaces the 16 allowed keys, with
      a rollback on a storage error (`src/lib/workspace-backup-client.ts:15-33`).
      Remove the marker and reload.
   4. An error: show it, with "Retry" and "Continue without restoring
      drafts".
3. Other browsers keep their own drafts.

On a Team Cloud, the export leaves out what belongs to one member: private
chats, a member's own bot, member memory layers, attachments that only
private chats use, all Data tables, and the routines of private chats
(`server/workspace-backup-team-private.ts:33-188`). It deletes the rows from
the snapshot copies, rebuilds the search indexes and runs `VACUUM`, "so
neither a search index nor a freed page still holds their words" (`:124-135`).
The filter reads its files with "null on any error" (`:26-28`). An
unreadable `thread-starters.json` gives no private threads (`:41-44`), and
the note "Members' private chats are theirs alone and are not in this
export" is still added (`server/workspace-backup.ts:341-343`).

### 3.10 What a frozen copy does with the backup

After a move to a Cloud, the local copy is frozen. It refuses all changes
except a list, which includes `/api/workspace-backup/` (`server/move-freeze.ts:35`).
The backup routes run before the freeze check anyway (`server/index.ts:12525`
at `54a74441f`).
`forget()` deletes the data folder except a list of device files, and
`.backups` is not in that list (`server/move-freeze.ts:39-41`, `:130-134`).
So it deletes the safety copies too. The Cloud move is out of scope here.

### 3.11 The documents of the reference

- `docs/verification/workspace-backups.md` and the site page
  `apps/docs/content/docs/self-hosting/data-and-backups.mdx` promise what
  sections 3.1 to 3.9 describe. They say that the staging and safety folders
  are not encrypted (`workspace-backups.md:23-25`, `data-and-backups.mdx:78-83`)
  and that "Unknown external writers cannot be frozen"
  (`workspace-backups.md:75-76`).
- The site page is out of date in one point. It says that Data tables
  (`bots/<id>/data.duckdb`) are not in a workspace backup
  (`data-and-backups.mdx:103-104`). Since v0.1.176 ("full backups include
  the Data tables", `docs/research/changelog.md` row v0.1.176) the code
  carries them (`server/workspace-backup-policy.ts:77-78` at `54a74441f`).
- The site gives one data folder for each kind of install: `~/.openmausbot`
  for the desktop and npm, `/data/.openmausbot` in Docker,
  `/opt/openmausbot/data/.openmausbot` for the installer (`:9-11`).
- The manual recipe: close the app, then copy the whole data folder. Such a
  copy holds credentials too (`:112-122`).

### 3.12 Dated copies of the settings file

`server/config-backup.ts` (195 lines) is a separate small feature. It is not
part of the workspace backup, and the backup leaves its files out
(`server/workspace-backup-policy.ts:61-63` at `54a74441f`).

1. Each `saveConfig` reads `config.json` first. A file that cannot be read,
   or that is not a JSON object, refuses the save with 503. An invalid file
   is first copied aside as `config.json.unreadable-<12 hex>` (at most 5)
   (`server/config.ts:847-848` at `54a74441f`, `server/config-backup.ts:43-79`,
   `server/unreadable-aside.ts:11-22`).
2. Before each write, the old text goes to `config.json.bak.<YYYYMMDD-HHMMSS>[-n]`
   (UTC, mode 0600, atomic). A copy that cannot be written refuses the save
   with 503 (`server/config.ts:953` at `54a74441f`, `server/config-backup.ts:88-111`).
3. Only the 10 newest copies stay, ordered by name, never by file time. The
   copy just written is never removed, also after a clock correction
   (`:141-152`, `server/config-backup-clock.test.ts:18-54`).
4. The CLI `openmausbot config backups` lists them. `openmausbot config
   restore NAME|latest [--dry-run]` puts one back after a schema check, and
   keeps the replaced file as a new dated copy (`server/config-cli.ts:79-117`,
   `server/config-backup.ts:162-195`). The CLI takes no lock and tells the
   person to stop the server first (`server/config-cli.ts:18-19`).
5. The doctor only reports a broken `config.json` and tells the person to
   run that CLI (`server/doctor/checks/settings-file.ts:8-29`).

Two gaps (from reading, not run): when 10 copies exist and the person
restores the oldest, retention deletes that source copy before the final
write, and the final write has no `try` (`server/config-backup.ts:185`,
`:193`). And `writeConfigBackup` checks a name with `existsSync` and then
renames, so two processes in the same second can pick the same name
(`:101-103`). (Changed in v0.1.199: retention now keeps the restore source,
so the first gap is closed. The final write still has no `try`, at
`server/config-backup.ts:194`. The second gap stays. Item 5 of the section
"Changes up to `551b3a887f`".)

## 4. The data

### 4.1 The archive file

| Offset | Size | Content | Where |
|---|---|---|---|
| 0 | 16 | ASCII `OMB-WORKSPACE-1\n` | `server/workspace-backup.ts:29` |
| 16 | 16 | scrypt salt, new for each export | `:321` |
| 32 | 12 | AES-GCM nonce, new for each export | `:457` |
| 44 | n | AES-256-GCM of one uncompressed tar | `:459-463` |
| end − 16 | 16 | GCM tag | `:465` |

- The AAD is the whole 44-byte header (`:460`, `:532`).
- The key is scrypt(password, salt), 32 bytes, N = 131,072, r = 8, p = 1,
  maxmem 256 MiB (`:207`). By the scrypt formula 128 · N · r, that is
  128 MiB of memory for each key (computed, not measured).
- The tar has two roots: `manifest.json` and `data/` (`:463`). Only regular
  files and folders. `portable: true` (package `tar` 7.5.22).
- The smallest valid file is 60 bytes. The largest upload is 10 GiB +
  256 MiB (`:27`) (changed in v0.1.200: 50 GiB, section "Changes up to `3597bf62b6`").
- The file name is `OpenMausBot-<YYYY-MM-DD>.ombbackup`
  (`server/workspace-backup-http.ts:142`).
- The format has no version outside the magic text. The manifest has
  `format` and `version: 1`.

### 4.2 The manifest

```text
{
  "summary": {
    "format": "openmaus.workspace-backup", "version": 1,
    "id": "<uuid v4>", "createdAt": "<ISO time>", "appVersion": "<x.y.z or unknown>",
    "files": n, "directories": n, "bytes": n,
    "bots": n, "groups": n, "threads": n, "messages": n,
    "exclusions": ["<fixed text>", ...], "warnings": ["<text>", ...]
  },
  "sourceDataDir": "<absolute path of the source data folder>",
  "clientState": { "<one of 16 keys>": "<string>" },
  "entries": [ { "path": "a/b", "type": "file" | "directory",
                 "size": n, "mode": 384 | 448, "sha256": "<64 hex, files only>" } ]
}
```

(`server/workspace-backup.ts:78-82`, `:443-455`, `shared/workspace-backup.ts:2-17`.)
`validateManifest` refuses an unknown key at the top level or in `summary`,
so a manifest with `credentials` or `includesCredentials` is refused
(`:474-518`). The mode is 0600, or 0700 when the owner may run the file
(`:220`). `sourceDataDir` is the absolute path on the source computer. It
is used to rewrite paths at restore.

The 16 client keys (`shared/workspace-backup-client.ts:3-20`): drafts, draft
attachments, draft send ids, draft channel modes, skin, thread display, run
card display, send key, user bubble colour, chat width, four sidebar
settings, the analytics opt-out and the remote voice setting. "Never include
cookies, authentication tokens, connection caches or unknown keys." (`:1-2`).

### 4.3 Files under `<data>/.backups`

All folders 0700, all files 0600.

| Path | What | Made at | Removed |
|---|---|---|---|
| `<id>/snapshot/` | Export staging and the three `*-snapshot.db` | `server/workspace-backup.ts:324` | At the end of the export (`:466`) |
| `<id>/workspace.ombbackup` | The archive | `:456` | 1 hour after `ready`, or at a later start |
| `uploads/<uuid>.ombbackup` | An uploaded archive | `server/workspace-backup-http.ts:241` | After a preview, at expiry, or at a later start when older than 1 hour |
| `<id>/archive.tar` | The decrypted tar (clear text) | `server/workspace-backup.ts:626` | After the checks (`:643`) |
| `<id>/staged/` | The checked backup (clear text) | `:631` | At expiry, unless committed. The job of the last restore cannot be removed (`:987-992`) |
| `<id>/ready.json` | `{ id, summary }` | `:644` | With the job |
| `<id>/apply/data/` | The adapted copy for the swap | `:726` | Moved into place by the swap |
| `<id>/left-behind.json` | Paths that a cross-system restore could not map | `:888` | With the job |
| `pending-restore.json` | `{ id }` | `:675` | At the end of the swap |
| `restore-journal.json` | `{ id, phase, existing[], incoming[] }` | `:969` | Never. The next restore writes over it |
| `last-restore.json` | The receipt: id, safety path, summary, client state, `pathsRewritten`, `leftBehind` | `:916` | Never |
| `safety-<id>/data/` | The old workspace (clear text) | `:957` | Never by this code |
| `safety-<id>/manifest.json`, `previous-restore.json` | The old names and the old receipt | `:967-968` | Never |

The disk use of the restore is high. At the same time the disk can hold the
upload, `archive.tar`, `staged/`, `apply/` and, later, the safety copy. The
site page asks for extra free space (`data-and-backups.mdx:78-83`). No code
checks the free space.

### 4.4 What the backup leaves out

The `EXCLUDED` top-level names (`server/workspace-backup.ts:34-66`), in
groups, with the reason that the code gives:

- **Machine identity and live runtime:** `environment-id`, `sessions.json`,
  `tunnel-account.json`, `team-computers.json`, `cloud-owner.json`,
  `openmausbot-server.lease`, `box-create-requests.lock`, `.openmausbot-server-child`,
  `box` ("live sockets and seccomp filter"), `engine-runs`, `sync` ("the
  machine's own"), the live `messages.db-wal/-shm` and `runtime.db-wal/-shm`.
- **Caches and downloads:** `tools`, `browser`, `agent-browser-profiles`,
  `cache`, `.cache`, `tmp`, `.tmp`, `dist-native`, `tunnel-runtime`,
  `evidence`, `decider-log`.
- **This machine's own history:** `team-slack-messages.json`, `.removing`,
  `orphan-sweep.json`, `idle-reclaim.json`, `doctor-backups`,
  `doctor-state.json`, `backup-stage`.
- **Logins:** `engine-homes` (CLI login homes on a Team Cloud),
  `claude-user-skills` (a link to the person's own skills).
- **Short-lived:** `waits.json` ("waits end within a week").
- **Made again as it is used** (added in v0.1.199,
  `server/workspace-backup.ts:49-50`): `listen-url.json`,
  `engine-launches.json`, `prepared-threads.json`, `mcp-lists` (item 4 of
  the section "Changes up to `551b3a887f`").
- **The format marker:** `data-format.json` ("would stop an older server").
- **The backups themselves:** `.backups`.
- **The thread rows and their copies** (new in v0.1.198, lines at
  `68e42e6e61`): `registry.db`, `-wal`, `-shm`, `-journal`,
  `registry.generation`, `registry-history.json` (added in v0.1.199),
  `bots.before-rows.json`, `groups.before-rows.json`,
  `registry-backups` (`server/workspace-backup.ts:41`), and by name prefix
  `bots.json.unaccepted-`, `groups.json.unaccepted-`, `registry.db.damaged-`
  (`server/workspace-backup-policy.ts:59-61`). The reason: `bots.json` and
  `groups.json` hold every thread (`:48-53`) (changed in v0.1.198).

The 14 credential rules at any depth (`server/workspace-backup-policy.ts:43-67`
at `54a74441f`, `:63-90` at `741b0e8684`, see item 4 of the section
"Changes up to `741b0e8684`"; 13 at `238f2c67e`; 15 at `eb9059671`, with
`email.json.enc` and `email-key` at `:58-59`) (changed in v0.1.193):
the secret folder `.openmausbot-secrets`, `command-allowlist.json`,
`mcp-oauth.json`, `boat-sign-in.json` (new in `2576853d6`, `:47-48`,
changed in v0.1.190), `remote-teammates.json`, `logins.json.enc`,
`member-secrets.json.enc`, `logins-key`, `webhook-key`,
`connected-apps-installation.json`, `team-policy.json`, `people-connections/`,
`github/`, the dated and unreadable copies of `config.json`, `providers/`,
`caddy/`, `chrome-profile/`, `.agent-browser/`, `workspace-credentials.json`,
`external-runtimes.json`, `browser-engine-key`, the temporary files of
these, and the browser profiles of the Local VM homes.

This is a list of names that the reference grew one release at a time. The
git history shows separate commits for token files (2026-09-21), the
command allowlist (2026-09-24), the HighLevel sign-in (2026-10-16), the
dated config copies (2026-11-15), the Bot API keys of remote teammates
(2026-11-23), the GitHub sign-in (2026-11-24) and the Boat sign-in
(2026-12-01, `2576853d6`), and the mailbox store and key (2026-12-03,
`52e796a492`). A credential file that is not on the list goes
into the backup. The settings file is the opposite: an allowlist of 9 keys
(`:7-10`), plus the sub-key `threadTitles.followUp` since `0897f8978`
(`:17`).

## 5. The UI

**Where.** Settings → "Import & export" (`settings.page.importExport`). The
page shows only for an admin and not on a client
(`src/components/settings/settings-index.ts:54`, `:78`). `AdminOnly` wraps
it (`src/components/settings/pages/DataPages.tsx:28`). This is a UI gate
only. The routes check the right themselves. The page has two groups:
"Bring things in" with the import row, and "Take things out" with the export
row (`:29-36`).

**Export row** (`src/components/WorkspaceBackupSettings.tsx:233-244`):

- Title "Export full backup". Text "Password-protected. Saved logins are not
  included." and "Learn more", which shows three texts:
  - "A password-protected backup of this installation: bots, conversations,
    instructions, local files, and non-secret settings. Drafts and
    preferences from this browser are included."
  - "Saved account credentials and connections are not included. ..."
  - "Chats, drafts, and user files are not automatically redacted and may
    contain pasted secrets. Keep this backup private and save its password
    safely; it cannot be recovered." (`src/locales/en.json:6628-6630`)
- Button "Export…". It is disabled while any operation runs or a restore is
  pending (`:225`).
- The dialog: the hint "Use a password of at least 12 characters. You will
  need it to import this backup.", two password fields ("Backup password",
  "Confirm backup password", `minLength=12`, `maxLength=1024`,
  `autoComplete="new-password"`), Cancel, and the submit button (`:249-268`).
  The submit button stays disabled until both fields are equal and 12 to
  1,024 characters long. No text says that they differ. There is no
  strength meter.
- States of the row:
  - Busy: "Creating encrypted backup…".
  - Reconnecting: "Reconnecting to check your backup…".
  - Ready: a link "Download {filename}".
  - Failed: the server text in an alert.
  - Another operation: "An installation backup operation is already
    running." with "Retry".
  - No status yet: "Checking backup availability…".
- The only progress display is one line of text. There is no bar, no byte
  count and no cancel.

**Import dialog** (`:269-308`):

1. The hint "Choose an encrypted .ombbackup file and validate it before
   changing anything. Backups support up to 10 GB of installation data. ..."
2. A hidden `<input type="file" accept=".ombbackup">`, a button "Choose
   file…" and the file name or "No file chosen". The desktop app uses the
   same browser file picker. There is no IPC.
3. "Password for this backup" (no minimum on import) and "Validate backup"
   ("Validating backup…" while busy).
4. After validation: the box "Validated backup" with Created, App version,
   Bots, Groups, Threads, Messages, Files and "Uncompressed bytes". Then the
   warnings, and "Not included" with the exclusions (`:36-52`).
5. In danger colour: "This replaces everything in this installation; it does
   not merge. A recoverable safety backup of the current installation is
   kept before replacement. Restart is required." and "Only restore backups
   you trust: instructions, skills, and bot permissions are restored too.
   ..." (`en.json:6655-6656`).
6. "Type REPLACE to confirm", then the danger button "Replace installation"
   ("Preparing replacement…" while busy).

**After the commit** (`src/components/WorkspaceBackupRecovery.tsx:12-56`):

- Desktop: "Your backup is ready. Restart {app} to finish restoring it.
  Closing this window will not restart the server." with the button "Restart
  and restore". A failure shows "Could not restart {app}. Fully quit the app
  and reopen it to finish restoring."
- Browser or self-hosted: "The backup is ready to restore. Fully quit {app}
  and reopen it to finish. For a self-hosted server, restart the server
  process, then reload this browser. Do not just close this window."
- A server that restarts itself: a spinner and "{app} is restarting to
  finish it. This page carries on by itself in a minute or two." It polls
  `/status` each 3 s. After 180 s it adds "This is taking longer than usual.
  ..." and keeps waiting.
- The recovery gate around the whole app: "Restoring this browser's saved
  drafts and preferences…", with "Retry" and "Continue without restoring
  drafts" on an error.

**Download.** A plain browser link. In the desktop app the
`will-download` handler saves the file into the Downloads folder with a name
that does not collide, and shows it in the folder. There is no save dialog
(`electron/main.mjs:2809-2813` at `54a74441f`, `electron/save-file.mjs:230-238`).

**What the UI does not show.** The `leftBehind` list of a cross-system
restore is in the receipt (`shared/workspace-backup.ts:21-26`) but no UI file
shows it. The safety copy path is in `/status` but no UI text shows it.

## 6. The tests

**Core** (`server/workspace-backup.test.ts`). The test writes its
own archive with the same format (`:92-101`), so the format is fixed by the
test.

- **Round trip** (`:156-272`): an export with a WAL database, a 2 MiB binary
  file, drafts and ids, then stage, commit and apply. It proves the path
  rewrite, the kept destination identity and connections, the old WAL in
  the safety copy, follow-ups `interrupted`, routines off, webhooks off with
  a new secret hash, open assignments failed, and the receipt.
- **What stays out** (`:119-154`, `:367-470`, `:924-959`): waits, sync,
  hook tokens, the box sockets, the org library downloads, 20 credential
  paths, and the person's skills link.
- **Hostile archives** (`:519-622`): 18 forbidden files or case variants,
  and 9 tar attacks (traversal, absolute path, backslash, link, hard link,
  FIFO, duplicate, case twin, gzip). Each one is refused and leaves an empty
  `.backups`.
- **Wrong password and a changed tag** (`:350-365`).
- **Links** (`:652-923`): the five commits, dependency folders, browser
  profiles, the app's skill links, loops.
- **Login storage** (`:584-605`, `:719-760`): inside the workspace, under a
  followed link, under two links, a link to a file.
- **Crashes of the restore** (`:961-1060`): 8 crash points of the
  preparation, a missing journal, a linked safety folder, and an interrupted
  swap.
- **Others:** a changed staged file (`:1062-1071`), the password length, the
  client keys, a newer version (`:1073-1080`), and the cleanup refusals
  (`:1082-1093`).

**Worker** (`server/workspace-backup-worker.test.ts`):

- The main event loop runs timers during the copy (`:23-45`).
- The snapshot waits for a locked database (`:48-82`).
- A terminated worker removes only its own job folder, and the next export
  works (`:84-108`).

**Real server** (`server/workspace-backup-workflow.test.ts`). The first
test starts a server after an interrupted preparation and finds the original
data (`:11-49`). The second runs the full flow through HTTP with a fake
engine, by `scripts/verify-workspace-backup.ts` (`:51-59`). That script checks ids,
transcript, attachment bytes, skills, memory, the exclusion of the source
credentials, the kept destination credentials, the client-key allowlist and
the safety copy. It also proves that a write after the commit gets 503 and
changes nothing until the restart (`scripts/verify-workspace-backup.ts:209-210`).

**Other test files:** HTTP (12 tests, with the archive code mocked:
lost answer, revoked session, expiry, session routes during an export,
restart on a Cloud), policy (13), databases (9), maintenance (1),
team-private (4), the client state (8), the settings UI (20, with the React
hooks mocked), a browser e2e test with all backup routes mocked
(`scripts/testing/workspace-backup-ui.e2e.test.ts`), the dated config copies
(18 + 4), and the packaged smoke export.

**What no test covers** (from the readers' searches for each error text):

- The 100,000-entry and 10 GiB limits through an export. A password over
  1,024 bytes. A wrong magic. A truncated file, or a changed byte in the
  middle of the ciphertext or in the header.
- The checksum branch: the only tamper test changes the size, so the size
  check fires first (`server/workspace-backup.test.ts:1062-1071`).
- A failed rename during the swap, the rollback conflict, "Unsafe workspace
  restore target.", the `committed` phase with the pending file, and the
  commit refusals of a second restore.
- "A workspace file changed during backup." and the special-file refusal.
- The order-dependent double carry of followed links (section 3.3).
- An unreadable file in the team-private filter.
- A crash of the whole process during an export.
- On Windows: a restore with a file held open, and disk full.
- Several symlink tests are skipped on Windows (`:290`, `:624`, `:748`), and
  the file-mode checks run off Windows only (`:267-270`).
- The UI: the endless reconnect, the busy state, the password limits.

## 7. Ours compared

We have nothing of this feature yet. The plan has no step for it, and
[`docs/comparison.md`](../../comparison.md) has one row (line 226). This
table names where each part of the reference would go in our structure.

| Reference | What it does | Our crate and module | Notes |
|---|---|---|---|
| `server/workspace-backup.ts:317-472`, `server/workspace-backup-policy.ts` | The walk, the exclusions, the manifest, the archive | `bot-core`, a new module `backup/` (`backup/export.rs`, `backup/policy.rs`, `backup/manifest.rs`) | Logic stays in the library (D10). Later in `bot-store` when D8 splits it |
| `server/workspace-backup.ts:520-650` | Decrypt, list, extract, check | `bot-core`, `backup/stage.rs` | |
| `server/workspace-backup.ts:667-982`, `server/index.ts:663-670` (at `54a74441f`) | Commit, and the swap at the next start | `bot-core`, `backup/restore.rs`, called from the open of `DataDir` (step 6, `data_dir.rs`) before any store opens (step 8) | The order of the reference: after the lease (P546), before the format marker stamp (P74) and before the stores |
| `server/workspace-backup-databases.ts:38-52` | The SQLite snapshot | `bot-core`, the store module of step 8 (`store.rs`), with the online backup API of SQLite | The `backup` feature of `rusqlite` is the candidate. Check it before the step |
| `server/workspace-backup.worker.ts`, `server/workspace-backup.ts:288-315` | The worker thread | `bot-core`: a blocking task (`tokio::task::spawn_blocking`) or a plain thread | Rust has no event loop to protect in the same way. The UI thread and the async runtime must not run the copy and the hashes |
| `server/workspace-backup-maintenance.ts` | The gate | `bot-core`, the runtime (step 13) or the store, as a lock that a turn start and each write take | Our turns run in the runtime of `bot-core`. The gate there can refuse a new turn with a typed refusal (`AGENTS.md`) |
| `server/workspace-backup-http.ts` | 8 HTTP routes, files for 1 hour, owner by session | `bot-desktop`: Tauri commands. `bot-cli`: `openantbot backup export` and `backup restore` | D10 has no HTTP server. So the session owner, `local-owner`, the 4-file map and the 1-hour expiry have no equivalent. The desktop can write the archive straight to a path that the person chose with a save dialog |
| `server/workspace-backup-paths.ts` | The path rewrite | `bot-core`, `backup/paths.rs` | Needed only when stored data holds absolute paths. Our store can keep paths relative to `DataDir` (see section 8) |
| `server/workspace-backup-team-private.ts` | The privacy filter of a Team Cloud | None | We have no Team Cloud (D10) |
| `src/components/WorkspaceBackupSettings.tsx`, `WorkspaceBackupRecovery.tsx`, `src/lib/workspace-backup-client.ts` | Settings rows, dialogs, the recovery gate, the client keys | `bot-desktop/ui/src/features/settings/` (a backup section) | Our window keeps its preferences in the store or the settings file, not only in `localStorage`. The client-key allowlist can then go away |
| `electron/main.mjs:2333-2337`, `:2398-2407` (at `54a74441f`) | Relaunch after a commit | `bot-desktop`: `tauri::AppHandle::restart` | |
| `server/config-backup.ts`, `server/config-cli.ts` | Dated copies of the settings file | `bot-core`, `settings.rs` (step 6) | Already covered by P22, P76 and P77. Section 8 adds two facts |

Where we differ by design:

- **Secrets.** If P19 is accepted, the API key is in the keychain and never
  in the data folder. Then most of the 14 credential rules have nothing to
  match, and a backup that copies the data folder cannot carry a key.
- **One process.** The desktop runs the core in its own process (D10). A
  restore at the next start then means a restart of the whole app, which
  the reference already does on the desktop (`desktop:relaunch`).
- **No absolute paths in the store.** If our store keeps paths relative to
  `DataDir`, the restore needs no path rewrite for its own data. The
  reference needs one because it stores absolute paths
  (`server/workspace-backup-paths.ts:6`).

`docs/comparison.md:226` says "An encrypted archive; key files and service
tokens are never included", with `tar`, `flate2` and `aes-gcm`. The
reference uses no compression and refuses a compressed payload
(`server/workspace-backup.ts:547-550`), and it derives the key with scrypt
(`:207`). The row names `flate2` and no key derivation. It needs a
correction (proposal list, at the end).

## 8. Where we can be better

Each point has a reason. The proposals are P870 to P883, and their full text is in `docs/plan/workspace-backup.md`.

1. **Add the feature to the plan, as a step after step 8 (P870).** Reason: a
   person with a team of bots has months of conversations and memory in one
   folder. One encrypted file is the only safe way to move it or keep it.
   The reference added it in v0.1.72. Up to 2026-11-28, 103 commits touch
   its five main server files, with the dated config copies (section 4.4
   names six of them). Most of those changes are exclusions and link
   rules. If our data folder is designed for it from step 6, the step is
   small.
2. **Carry an allowlist of our own folders, not a denylist of credential
   names (P871).** Reason: the reference grew its denylist one secret at a
   time (section 4.4). A new secret file that nobody adds to the list goes
   into the archive. This is the theme "A secret or an access right in the
   wrong place". With P19 (keys in the keychain) and P18 (one private write
   path), `DataDir` knows each file that it writes. The backup can carry
   only the kinds that `DataDir` marks as portable.
3. **A state of the folder that stops the start must not stop it forever
   (P872).** Reason: two states throw at each start: a rollback conflict and a
   safety copy with no journal (section 3.8). Nothing in the server catches
   the throw. Both states need a change from outside the code: the journal
   is written before the first rename and never deleted (`:969`, `:971`),
   so a missing journal means that something removed it. A conflict needs a
   live file that something made during the swap. The theme "State lost at
   a restart or a crash". Ours: a typed refusal from
   the open of `DataDir`, and a recovery screen in the window with the
   paths and the choices.
4. **Retry the renames of the swap on Windows (P873).** Reason: the swap and
   the rollback use plain `renameSync` (`server/workspace-backup.ts:704`,
   `:711`, `:971-972`). The reference has a retry for `EPERM`, `EACCES` and
   `EBUSY` (`server/atomic.ts:26-51`) but does not use it here. A virus
   scanner that holds a file makes the restore roll back. Theme: "Process
   control on Windows" (v0.1.57 "EPERM unlink").
5. **Make the export file and the swap durable (P874).** Reason: the archive
   is written under its final name with no rename (`:461-465`), and the swap
   does no folder `fsync`. A crash leaves a file that looks done but fails
   at restore, with the message for a wrong password. Theme: "State lost at
   a restart or a crash".
6. **Do the restore work off the UI and async threads, and hash once for each
   step (P875).** Reason: the staging and the commit hash every file on the
   server thread, up to 10 GiB (50 GiB since v0.1.200), and the start does it a third time
   (`:635`, `:672`, `:955`). The reference document admits it
   (`backup-responsiveness.md:7-8`). Theme: "One slow or stuck part blocks
   all the others".
7. **A time limit on the export and on the gate (P876).** Reason: the export
   and the gate have no timeout (`server/workspace-backup.ts:299-308`,
   `server/workspace-backup-maintenance.ts:19-38`). A stuck worker keeps
   every change at 503 until a restart. Themes: "A turn or a wait that does
   not end" and "One slow or stuck part blocks all the others".
8. **Encrypt in authenticated chunks (P877).** Reason: one GCM over 10 GiB
   (50 GiB since v0.1.200, near the limit of the format)
   checks the tag only at the end. So the reference writes the whole
   unauthenticated plaintext to `archive.tar` before it knows that the file
   is good (`:626-629`). With a chunked AEAD (the STREAM construction), each
   piece is checked before it is written. This is a judgment call: the
   reference parses nothing before the tag check, and no release had a
   problem here.
9. **Follow no links, or a fixed rule that does not depend on names (P878).**
   Reason: the link rules changed five times on 2026-11-28 and one
   order-dependent case is still there (section 3.3). Link-following was
   also how login storage reached the archive (e4be59b5d). Theme: "A secret
   or an access right in the wrong place".
10. **Tell the person about the clear-text copies, and let them remove them
    (P879).** Reason: `staged/` and `safety-<id>/` hold the whole workspace
    in clear text with no end date. `removeWorkspaceBackupJob` refuses the
    job of the last restore (`:987-992`). Theme: "A secret or an access
    right in the wrong place".
11. **Put the data format number in the manifest and compare it (P880).**
    Reason: the reference leaves out `data-format.json` and compares only
    the app version, and only when both look like `x.y.z` (`:636-642`).
    With P74, our data folder has a format number. A backup in a newer
    format must be refused by the format, not by a version string. Judgment
    call, with P23 and P74.
12. **Keep the SQLite snapshot of the reference (P881).** It follows the
    reference: the online backup in one step, a busy timeout, `journal_mode
    = DELETE` on the copy (`server/workspace-backup-databases.ts:38-52`).
    New fact for P78 and point 6 of [`store-and-data-format.md`](store-and-data-format.md)
    8 (the busy timeout): the backup is a second connection, and it needs
    the busy timeout. Since v0.1.190 the reference sets the busy timeout on
    each connection of its own too (section 3.5).
13. **A limit on each wait of the UI (P882).** Reason: the export poll
    retries each 3 s forever on a 5xx, and the recovery gate has no timeout
    (`src/components/WorkspaceBackupSettings.tsx:129-133`,
    `src/components/WorkspaceBackupRecovery.tsx:75`). Theme: "A turn or a
    wait that does not end".
14. **A filter that decides what to leave out must fail closed (P883).**
    Reason: the team-private filter exports private chats when its file
    cannot be read (`server/workspace-backup-team-private.ts:26-28`). We have
    no Team Cloud, so this is a rule for our exclusion code, not a port.
    Theme: "A secret or an access right in the wrong place".

New facts for existing proposals:

- **P20, P21:** the reference zeroes the derived key (`:471`, `:540`) but
  copies the password string into the worker and never clears it (`:297`).
  A `Secret` type for the backup password, cleared after the key is made,
  fits P20.
- **P76, P77:** the dated copies of the settings file have two gaps
  (section 3.12): retention can delete the source copy of a restore before
  its write, and the name check is not exclusive.
- **P74, P23:** the backup must not carry the format marker, as the
  reference does, but the manifest must carry its number (point 11).
- **P546:** the swap runs after the lease is held (`server/index.ts:660`,
  `:666-667` at `54a74441f`). Our restore must also run under the lease.

### 8.1 The problems of `changelog.md` section 5 in this code

| Problem | What the reference does here | Our answer |
|---|---|---|
| A secret or an access right in the wrong place | A denylist of credential names that grew in many commits. Clear-text staging and safety copies stay. The admin scope, not the owner, can export and replace a workspace on a team server (`server/request-auth.ts:552-559` at `54a74441f`). The team-private filter fails open. The password stays in two threads. Good: the password is never in a URL or a log, the settings file is an allowlist, webhook secrets are stripped, login storage stops the export | P871, P878, P879, P883, P19, P20 |
| State lost at a restart or a crash | The swap has a journal and a rollback, and a commit only writes a marker. But the archive has no temporary name, the swap has no folder `fsync`, two states stop the start at each try, the job records are in memory only, and a crash after all renames undoes a finished restore | P872, P874 |
| A file written over after a failed read | Not found. Each rewrite reads with a throw first and works on a copy. The settings save refuses a file that it could not read, and keeps it aside | Follows the reference (P76) |
| One slow or stuck part blocks all the others | The export is in a worker. The restore hashes and copies on the server thread, three times. The gate refuses all changes with no timeout. A stuck Data query stops all backups until a restart | P875, P876 |
| A turn or a wait that does not end | The export, the gate and two UI waits have no time limit | P876, P882 |
| Process control on Windows | Plain renames in the swap. `O_NOFOLLOW` with no platform branch, although `server/atomic.ts:88` says that Windows has none. File modes mean nothing on Windows. Good: names that Windows cannot hold are refused at export, and junctions are handled | P873 |
| Memory and the number of processes | Not found. The archive is streamed, buffers are 1 MiB, one worker for each export. But the disk can hold four copies of the workspace during a restore, with no free-space check | P877, and a free-space check in P875 |
| A feature added, then removed or reversed | The link rule: refuse all, then follow top-level links, then four fixes in one day | P878 |

- At `26a102f16` (v0.1.195): the check-in id goes with a backup while the
  environment id stays (`server/workspace-backup.ts:34-36`,
  `server/daily-checkin.ts:17`). P1563 in the plan.
- At `68e42e6e61` (v0.1.198), "A secret or an access right in the wrong
  place": the first release that writes `registry.db` also leaves it out
  of the workspace backup (`server/workspace-backup.ts:41`). The rule of
  v0.1.196 that accepts and drops the file at a restore shipped two
  releases before (section "Changes up to `68e42e6e61`", point 1).
- At `741b0e8684` (after v0.1.198), "A secret or an access right in the
  wrong place": a backup carries `bot-link-commands.json`, a grant of the
  right to run commands (`server/bot-link/link-grants.ts:1-3`, `:14`). P871
  and P1563 in the plan.
- At `741b0e8684`, "The same work done two times, or lost": the file list
  of a move now fails when it cannot read a file
  (`server/cloud-send-files.ts:71-74`, `:79-82`). Before, the move left the
  file out with no sign. P883 in the plan.
- At `551b3a887f` (v0.1.199), "The same work done two times, or lost": the
  Cloud stage takes the registry as one matched set and throws when it
  cannot (`server/cloud-backup-stage.ts:163-274`). But `dbIsFlipped`
  returns false on any error (`server/registry-folder.ts:87-88`). Then an
  export of a flipped folder with no `threadsIn` on a record would pack
  the JSON as it is, with no threads (inference from `:117-129`). No code
  writes a marker yet (`server/registry-rows.ts:589`). P1743 in the plan.
- At `551b3a887f`, "State lost at a restart or a crash": a config restore
  keeps its source copy now, so a failed final write can be tried again
  (`server/config-backup.ts:141-146`, `:194`).

## 9. Not verified

- In the catch-up after batch 26: whether `scriptRun.output` is masked
  before it is saved (no `redact` in `server/routine-script-runs.ts`, the
  writers in `server/routines.ts` not traced). Whether a restored script
  routine runs its code with no new approval when the person turns it on.
- In the update to `3597bf62b6`: the home pass of a restore was not run.
  Which launcher a Cloud uses after an exit code 1. The free disk space
  that a restore of 50 GiB needs. What a server of 0.1.199 does with an
  archive over 10 GiB (from the code at `551b3a887f` only).

- In the update to `551b3a887f`: the matched set of the Cloud stage was not
  run. Which release first writes a flip marker. What an older server does
  with a format-2 archive. Whether the three rules for "flipped" give the
  same answer on one folder (`server/cloud-backup-stage.ts:151-160`,
  `server/registry-folder.ts:70-91`, `server/registry-state.ts:104`). That
  a restore leaves the destination with no `registry-history.json`
  (`server/workspace-backup.ts:115-119`). That a backup carries the two
  skills files of item 6.

- In the update to `741b0e8684`: the status code and the error text that
  a client gets when the file list of a move fails, and the effect of a
  restored `bot-link-commands.json` on the second computer.
- No test of the reference was run. Every claim comes from reading.
- The order-dependent double carry of two followed links (section 3.3), and
  the two gaps of the dated config copies (section 3.12): from reading only.
  (In v0.1.199 a test covers the first gap and the code closes it,
  `server/config-restore-retention.test.ts`. The second gap is still from
  reading only.)
- What the desktop window shows when the server child exits at each start
  because of a throw of the restore. [`desktop-shell.md`](desktop-shell.md)
  has the start of the desktop, but nobody followed this case.
- How Electron's `utilityProcess.kill()` acts on Windows, so whether the
  server's 8 s graceful shutdown runs before the relaunch.
- Whether `fs.constants.O_NOFOLLOW` has no effect on Windows in the Node of
  the reference. The source is the comment at `server/atomic.ts:88`.
- Whether `lstatSync().isSymbolicLink()` is true for a Windows junction, and
  whether `path.relative` compares without case on Windows, as
  `pathUnder` needs.
- What `tar` 7.5.22 does with `portable`, `strict`, `noChmod` and `umask`.
- Whether a portable config key (`billing`, `rooms`, `threads`, `localVm`,
  `features`, `browserProfiles`) can hold a secret. `parseStoredConfig` was
  read only at `server/config.ts:543-547`.
- Whether the server's own connections to `runtime.db` and `bursts.db` are
  closed before the snapshot. The flush closes only the message database
  (`server/index.ts:11881-11882` at `54a74441f`).
- The file mode that Chromium gives a downloaded archive, and
  `collisionFreeDownloadPath`.
- Which HTTP request timeout of Node applies to a long upload. The server
  sets only `connectionsCheckingInterval` (`server/due-timer.ts:41`).
- The numbers of `backup-responsiveness.md` (sizes, times, the counts of 115
  and 53 tests) were not run again.
- Whether `beginAdminAudit` records a backup or a restore.
- For our side: whether `rusqlite` has the online backup API under its
  `backup` feature, and whether a Rust crate gives a streaming AEAD (the
  `aead` crate's `stream` module, or `age`). Check each one, with its
  license, before the step.
- For the update to v0.1.193: whether the private files of the doctor and
  the mask list of the diagnostics name `email.json.enc` and `email-key`,
  and whether the restore UI says that an old archive holds them. The
  commits from `54a74441f` to `b73c43d5e` were not read for this file.

- At `26a102f16`: the cites of `server/request-auth.ts` after `:281` are at
  older commits and are not mapped.
- At `26a102f16`: whether a restored `devs-reports.json` sends the reports
  of the source computer from the destination.
- Batch 23: whether a restore makes the flags of the places act at once,
  or only after a restart. The readers of `features` were not read.
- Batch 23: whether a person can put a login value of one bot into the
  memory of another bot in real use. The mask rule was read
  (`shared/redact.ts:149-157`), No test of it was read.
- Batch 23: what the first read after a restore does with the inode numbers
  of `room-usage.json`. This stays open from the section "Changes up to
  `68e42e6e61` (v0.1.198)".
