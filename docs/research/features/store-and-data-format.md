# The store and the data folder, with the data format marker and stores that repair themselves

The feature is the row `CONTRIBUTING.md` of
[`../reference-features.md`](../reference-features.md) (part 4, the store and
the data folder). It is for steps 6 and 8 of
[`../../plan/README.md`](../../plan/README.md): settings and the data folder,
and the SQLite store with the event log of a thread.

Updated on 2026-12-12 to commit `3597bf62b6` (upstream main after the
tag v0.1.201) by batch 26. It reads stage (c2) of Threads in SQLite
(`fc7eb31a5b`, `eaf93fb281`) and the release commits of v0.1.200 and
v0.1.201, and it checks the notes of batches 25 and 26 again. The section
"Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" has them, and a mark
"(changed in v0.1.200)" points to it.

Updated on 2026-12-08 to commit `551b3a887f` (upstream main after the
tag v0.1.199) by batch 25. It reads stage (c1) of Threads in SQLite
(`aa5a77820f`, `13808e49bb`), the release commit `e096d48b4c` and the
materialized readers of `c4ec7ec5c6`, and it checks the notes of batch 24
again. The section "Changes up to `551b3a887f` (v0.1.199 and after)" has
them, and a mark "(changed in v0.1.199)" points to it. Its point 11 maps
the lines of `server/index.ts` that moved.

Updated on 2026-12-07 to commit `741b0e8684` (upstream main after
v0.1.198) by batch 24. It reads three commits and the notes of batch 23.
The section "Changes up to `741b0e8684` (after v0.1.198)" has them, and a
mark "(changed after v0.1.198)" points to it.

Updated again on 2026-12-06 at commit `68e42e6e61` by batch 23. It applies
the notes that batches 20, 21 and 22 left for this file, each checked at
`68e42e6e61`. The section "Changes up to `68e42e6e61` (v0.1.198), batch 23"
has them, and a mark "(batch 23)" points to it.

Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198. The update
reads only the owned commits of batch 22 in `2bd09a761d..68e42e6e61`. Two sections
have the changes, with lines at `68e42e6e61`: "Changes up to `68e42e6e61`
(v0.1.198): the thread rows" and "Changes up to `68e42e6e61` (v0.1.198):
the start reads less of `messages.db`". A mark "(changed in v0.1.198)"
points to them.

Updated on 2026-12-06 to commit `2bd09a761d`, the tag v0.1.197. The update
reads only the owned commits of batch 21 in `26a102f16..2bd09a761d`.

The reference project is the local clone next to this repository, at commit
`ed8cb7278`. The section "Changes up to `2bd09a761d` (v0.1.197)" reads the
owned commits of v0.1.196 and v0.1.197, with lines at `2bd09a761d`. A mark
"(changed in v0.1.196)" or "(changed in v0.1.197)" points to it. The
section "Changes up to `26a102f16` (v0.1.195)" reads the
commits from `eb9059671` to `26a102f16` (the tag v0.1.195), with lines at
`26a102f16`. A mark "(changed in v0.1.195)" points to it. The section
"Changes up to `eb9059671` (v0.1.193)" reads the
commits from `b73c43d5e` to `eb9059671` (the tag v0.1.193), with lines at
`eb9059671`. A mark "(changed in v0.1.193)" or "(new in v0.1.193)" points
to it. The section "Changes up to `b73c43d5e` (v0.1.192)" reads the
commits from `54a74441f` to `b73c43d5e` (the tag v0.1.192), with lines at
`b73c43d5e`. A mark "(changed in v0.1.192)" or "(new in v0.1.192)" points
to it. The section "Changes up to `54a74441f` (v0.1.190)" reads the
commits from `fa1a92378` to `54a74441f` (the tag v0.1.190), with lines at
`54a74441f`. A line with the mark "(changed in v0.1.190)", "(new in v0.1.190)",
"(lines at `54a74441f`)" or "(at `54a74441f`)" was corrected by that
update. All paths in this file are
relative to its root, unless a path starts with `crates/` or `docs/`, which
are ours. Nobody opened its `enterprise/` directory.

What this file adds to the earlier research:

- [`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md)
  has the atomic write, the file modes and the mode repair (its sections
  3.1 to 3.4). This file does not repeat them. It adds only one fact about
  modes: the marker file has no mode (section 4.1).
- [`newer-config-unavailable.md`](newer-config-unavailable.md) and
  [`write-only-secrets.md`](write-only-secrets.md) have the load and the save
  of `config.json` and its dated copies. This file confirms their main
  finding at `ed8cb7278` and adds the paths that write with no dated copy
  (section 3.11).
- [`event-bus-fold.md`](event-bus-fold.md) has the event log of a thread,
  `events/<threadId>.ndjson`. This file does not repeat it.
- New in this file: the data format marker and the doctor. The open and the
  repair of the main store, of `messages.db` and of `runtime.db`. The restart
  rule at `ed8cb7278`. The four problems of the changelog in this code.

## 1. In short

The reference project keeps all its data in one folder, the data folder.
Three kinds of store keep data in it:

- JSON files: `bots.json`, `groups.json`, `config.json` and about 40 more.
- The SQLite database `messages.db`: the transcripts.
- The SQLite database `runtime.db`: the work that bots give to each other.
 The project has no numbered migrations. Each
store looks at its files when it opens them and repairs or extends them. A
folder-wide number, the data format marker, stops an older version from
running on data that only a newer version understands.

These are the main facts:

1. At start, before any store opens, the server reads `data-format.json`.
   Maybe a newer version wrote the data in a format that this version cannot
   read. Then the server writes one line and stops with exit code 1. It
   changes nothing. (changed in v0.1.200: a flipped folder that cannot
   load also stops the start, with exit 74 or 78; point 6 of the section
   "Changes up to `3597bf62b6`".)
2. A format change takes two releases: first a release that can read the new
   format, then a release that writes it. A test fails the build on any other
   step.
3. On the first start of each new version, a "doctor" checks the folder and
   does safe repairs. It copies each thing that it changes into a backup
   folder first.
4. Each store repairs its own files when it opens them. It decides by looking
   at the data: a missing column, a legacy file, or a marker file.
5. The repairs are not all safe. A corrupt `bots.json` loads as "no bots",
   and the start then writes a new default bot over the corrupt file
   (section 3.6). (changed in v0.1.200: not in a flipped folder, where a
   file that does not read as a list stops the start as
   `records_unreadable`; point 6 of the section "Changes up to
   `3597bf62b6`".)
6. `runtime.db` writes each state change with its event in one transaction.
   At a restart, one function decides from the stored rows what happens to
   each turn that was running.

Terms used in this file:

- **Data folder:** the folder that holds all data. It is `OMB_DATA_DIR`, or
  a dot folder named after the product in the home folder
  (`server/data-dir.ts:45-55`).
- **Data format marker:** the file `data-format.json` in the data folder. It
  holds the newest format that a version left the folder in.
- **`writes` and `reads`:** two numbers in the code of each version.
  `writes` is the format that the version writes. `reads` is the newest
  format that it can read (`server/data-format.ts:9-13`).
- **Two-release rule:** a change to the stored format first raises `reads`
  in one release, then raises `writes` in the next release
  (`CONTRIBUTING.md:145-150`).
- **Marker file:** an empty or small file whose presence means "this one-time
  repair is done", for example `thread-model-copies-cleared`.
- **Doctor:** the module `server/doctor/` that checks and repairs the data
  folder.
- **WAL (write-ahead log):** a SQLite mode. A commit goes to a side file
  (`-wal`) first. Readers do not block the writer.
- **`synchronous = NORMAL` and `FULL`:** SQLite settings. With WAL and
  `NORMAL`, a power loss can lose the last commits, but the file stays
  whole. With `FULL`, each commit reaches the disk before the commit
  returns.
- **Deferred save:** a save that waits up to 1 s, so that many small changes
  give one write (`server/save-batch.ts:44-56`).
- **Cut turn:** a turn that was running when the server stopped. At the next
  start, the runtime decides to run it again, to wait, or to fail it.

## Changes up to `54a74441f` (v0.1.190)

This file was read before at `ed8cb7278`. The commits from `ed8cb7278` to
`fa1a92378` are not read yet for this file. They belong to the catch-up
batch. This section reads the net diff from `fa1a92378` to `54a74441f`, the
tag v0.1.190 (2026-12-01). The clone has no tag v0.1.188 or v0.1.189, so
each commit of the range is in v0.1.190. Lines are at `54a74441f`. One fact
also names `9439adb87`, which is before `fa1a92378`: batch 16 left the list
of private files as a correction for this file.

1. **The data format did not change.** The released record is
   `{ "version": "0.1.190", "writes": 2, "reads": 2 }`
   (`server/data-format-released.json:1-5`). `DATA_FORMAT` is still
   `{ writes: 2, reads: 2 }` (`server/data-format.ts:13`), with no diff in
   the range. The three release commits `a81454074`, `65a5e2070` and
   `5cc232f68` change only the version text.
2. **Two new optional fields take no new format.** Rule 1 of section 3.4
   allows this:
   - A task can have `titleMode: "automatic" | "manual"` (`0897f8978`,
     `server/store.ts:115`, set at `:988`, `:2012`, `:2054`, read at
     `:1000`, `:2201`).
   - A queued follow-up keeps `first` and `aheadOfOthers` in its payload
     JSON in `chat_followups` (`c639a6fa2`, `server/steer-queue.ts:62`,
     `:155-160`). The schema of the table (section 4.3) does not change.
3. **New pragmas on each database** (`b9bc3f6b4`, 2026-11-30). Each of
   `messages.db`, `runtime.db` and `bursts.db` now sets these pragmas:
   - `busy_timeout = 5000`;
   - `journal_size_limit = 67108864` (64 MiB);
   - `temp_store = MEMORY`.

   The lines are `server/message-db.ts:51`, `server/runtime/store.ts:236-240`
   and `server/burst/store.ts:79-85`. `bursts.db` also gets
   `synchronous = NORMAL` for the first time (`:82`). `runtime.db` and
   `bursts.db` set them only for a file, not for `:memory:`
   (`server/runtime/store.ts:235`, `server/burst/store.ts:79`).
   - A second writer now waits up to 5 s before `SQLITE_BUSY`. Before, it
     failed at once. This touches the problem "One slow or stuck part
     blocks all the others".
   - After a checkpoint, SQLite cuts the WAL file to 64 MiB. The doctor
     check folds a WAL over 64 MiB too (`server/doctor/checks/messages-db.ts:17`,
     `:75`), so both use the same number.
   - The three stores write the pragmas in three forms: one `exec` with
     five pragmas, five `exec` calls, and five `exec` calls behind a
     `:memory:` check.
4. **`server/message-db.ts` stays under 1,000 lines.** `5f976c5bf` puts the
   five pragma lines of `b9bc3f6b4` into one line (`server/message-db.ts:51`).
   The file is 991 lines. The release commit `a81454074` lowers ten line
   caps of the ratchet test. `message-db.ts` is not in its list, so the
   general cap of 1,000 lines applies to it
   (`scripts/testing/file-size-ratchet.test.ts:15-16`).
5. **The list of private files has 13 names**
   (`server/doctor/checks/secret-modes.ts:10-18`). The doctor sets mode 0600
   on them (section 3.5):
   - eight names at `ed8cb7278` (`:11`);
   - `logins-key`, `logins.json.enc`, `member-secrets.json.enc` and
     `mcp-oauth.json`, from `9439adb87` (2026-11-28, after v0.1.187)
     (`:13`, `:15`);
   - `boat-sign-in.json`, from `2576853d6` (v0.1.190) (`:17`).

   The list still names `messages.db` but not its `-wal` and `-shm` files.
   This is the problem "A secret or an access right in the wrong place": a
   new secret file needs a line in a list by hand.
6. **The order of a queued message comes back after a restart** (`c639a6fa2`,
   `ee822b57e`). This fixes one case of "State lost at a restart or a
   crash":
   - The live queue and the restore use one function to place a message
     (`server/steer-queue.ts:67-71`, called at `:82` and `:161`).
   - A row from an older build has no `queuedAt`. It now gets `0`, not
     `Date.now()` at each start (`:90`). So it stays before each newer row.
7. **A table that came and went.** Four commits of 2026-11-27 (`c9625dbd8`,
   `da551afba`, `7073221ea`, `e89e75c83`) added a table `assignment_results`
   to `runtime.db` and masked secrets in each teammate result. `5e834000d`
   (2026-11-30) reverted all four: "Revert #7853 from the train: its own
   tool-budget and coordination tests fail in CI". The net diff of
   `server/runtime/store.ts` has only the three pragma lines, and the
   schema of section 4.4 holds. This is the problem "A feature added, then
   removed or reversed". After the revert, the runtime still keeps a
   teammate result cut to 12,000 characters with no masking
   (`server/runtime/runtime.ts:55`, `:585`, `:618`). Only an answer to a
   question that is longer than 12,000 characters is masked (`:688-689`).
   Not verified: whether a caller masks the text before the runtime gets
   it. A search of `server/runtime-coordinator.ts` and
   `server/coordinator.ts` finds no call of `redactSecretsInText`. The file
   `assignment-runtime.md` owns this finding.
8. **Lines that moved in the files of this research.** Sections 3 to 8 cite
   `server/store.ts`, `server/config.ts`, `server/runtime/runtime.ts` and
   `server/index.ts` at `ed8cb7278`. Those files changed in the catch-up
   commits and in this range. Their text was not re-pointed line by line.
   These anchors are at `54a74441f`, found by their text:

   | Code | At `ed8cb7278` | At `54a74441f` |
   |---|---|---|
   | `Store` constructor, the load of `bots.json` and `groups.json` | `server/store.ts:280`, `:299`, `:304` | `:273`, `:292`, `:297` |
   | `recoverThreadGrantsOnce` | `server/store.ts:427` | `:420` |
   | `needsSeed`, `seedIfEmpty` | `server/store.ts:2249`, `:2252` | `:2244`, `:2247` |
   | `ensureDirs`, `loadConfig` and its warning | `server/config.ts:684`, `:698`, `:708` | `:648`, `:662`, `:672` |
   | The refused save, the dated copy | `server/config.ts:885`, `:989` | `:848`, `:953` |
   | `instanceConfigs` | `server/config.ts:1135` | `:1099` |
   | `Runtime.open()`, the restart rule | `server/runtime/runtime.ts:109-158` | `:112-162`, with the same branches |
   | The check, the lease, the stamp at start | `server/index.ts:654`, `:656`, `:666` | `:658`, `:660`, `:670` |
   | `const cfg = loadConfig()`, `new Store(` | `server/index.ts:771`, `:2731` | `:775`, `:2735` |
   | The seed at start, the coordinator | `server/index.ts:2808`, `:3844` | `:2814`, `:3850-3851` |
   | `batchSaves`, `replaceInstances: true` | `server/index.ts:7423`, `:11799` | `:7399`, `:11747` |
   | `closeMessageDb` at exit | `server/index.ts:15259` | `:15140` |

   The behaviour of each anchor is the same as in sections 3.1 to 3.11. A
   corrupt `bots.json` still loads as no bots (`server/store.ts:291-295`),
   and the seed still writes over it.

**Commits of the range that this file owns.** The reader of the store and
the backup read them completely.

| Commit | What it changes | Effect on this file |
|---|---|---|
| `a81454074`, `65a5e2070`, `5cc232f68` | The version 0.1.188, 0.1.189, 0.1.190, and the release record. `a81454074` lowers ten caps of the ratchet test | Point 1, and section 4.1 |
| `5f976c5bf` | The five pragmas of `messages.db` on one line | Points 3 and 4, sections 3.8, 4.5, 8 |
| `c639a6fa2`, `ee822b57e` | The place of a queued message after a restart | Points 2 and 6. No older line changes |
| `a25d0b49b` | The serial queue of the cache sweep no longer gives an unhandled rejection (`server/cache-sweep/sweeper.ts:296-301`) | None. This file does not cover the cache sweep |

Commits of other owners that change this file: `b9bc3f6b4` (point 3),
`2576853d6` (point 5), `0897f8978` (point 2), and the revert `5e834000d`
with its four commits (point 7). `72a7b7e41` adds two lines to
`server/testing/setup.ts` (now 48 lines). Section 2.2 read lines 1-45 of
it, and no fact of this file changes.

## Changes up to `b73c43d5e` (v0.1.192)

This section reads the backend commits from `54a74441f` to `b73c43d5e`
(2026-12-02, the tag v0.1.192) of the store and the release record. The
clone has no tag v0.1.191: commit `49fea0d26` makes the version 0.1.191,
and the merge `9d0bcbf76` brings it in. Each line number in this section
is at `b73c43d5e`. The UI parts of `173f6235e` and `665f06f63` were not
read.

1. **The data format did not change.** The released record is
   `{ "version": "0.1.192", "writes": 2, "reads": 2 }`
   (`server/data-format-released.json:1-5`). `49fea0d26` and `8017cc84d`
   change only the version. `DATA_FORMAT` is still `{ writes: 2, reads: 2 }`
   (`server/data-format.ts:13`). Only the test reads the record
   (`server/data-format.test.ts:16`, `:32`, `:36`).
2. **A sixth pragma on `messages.db`** (`173f6235e`). The one line of
   pragmas ends with `PRAGMA cache_size = -16384`, a page cache of 16 MiB
   for each connection (`server/message-db.ts:51`). `runtime.db` and
   `bursts.db` do not change. The read-only connection of the search
   worker sets no pragma (`server/message-search.worker.ts:9`). No commit
   message and no comment gives a measured gain.
3. **More statements come from the statement cache** (`173f6235e`). The
   cache is not new: a `Map` from the SQL text to a prepared statement
   (`server/message-db.ts:36`).
   - `prepared(sql)` is now `preparedOn(db(), sql)` (`:164-170`). About 40
     more call sites use it, for example the command receipts (`:264`,
     `:268`), the notification log (`:296-326`), the follow-ups
     (`:329-361`) and `deleteThreads` (`:646-651`).
   - SQL that has one `?` for each item of an input stays out of the
     cache: `:574`, `:660-661`, `:814-815`, `:855-856`.
   - The cache has no size limit and no eviction. It is emptied when
     `db()` opens a new handle (`:155`) and in `closeMessageDb()` (`:983`).
     The backup flush of the workspace calls `closeMessageDb()`
     (`server/index.ts:11876-11878`).
4. **The guard of the cache** (`665f06f63`). A connection that `db()` has
   replaced prepares its own statement, with no cache:
   `if (database !== handle) return database.prepare(sql);`
   (`server/message-db.ts:162-165`). Without it, a `transaction()` or
   `writeFollowups()` that holds the old connection while `db()` opens a
   new one could put an old statement in the new cache, or run a new
   statement outside its own transaction (`:173-201`, `:233-241`).
   - `173f6235e` and `665f06f63` came to main in one merge, `7f049de63`.
     Neither is on the first-parent line of main before that merge, so no
     release had the cache without the guard.
   - Tests: the same statement until close, an old statement throws after
     close, and new statements on a new file after the file is deleted
     (`server/message-db.test.ts:717-724`, `:726-738`, `:741-757`). No test
     drives the guard branch itself.
5. Section 5 of `changelog.md`: "The same work done or delivered two
   times, or lost" is avoided by the guard. "Memory and the number of
   processes": the page cache adds up to 16 MiB for each connection of
   `messages.db`. "Tests that fail by chance": `665f06f63` also makes two
   tests of `server/outside-lineage.e2e.test.ts` wait for the report turn
   (`:323`, `:611`).

`server/message-db.ts` has 984 lines (991 at `54a74441f`). Its lines up to
161 do not move. `server/index.ts` has 4 fewer lines from
`54a74441f:1402` (`0e546223d`).

| Cite at `54a74441f` | Line at `b73c43d5e` |
|---|---|
| `server/message-db.ts:145-159` (`db()`, section 3.8) | `:145-160` |
| `server/message-db.ts:152-158` (close and open again) | `:152-159`; `:155` also empties the cache |
| `server/message-db.ts:170-199` (`transaction()`) | `:172-201` |
| `server/message-db.ts:255-273` (`withCommandReceipt`) | `:256-272` |
| `server/message-db.ts:230-239` (follow-ups with `FULL`) | `:232-241` |
| `server/message-db.ts:275`, `:295-304` (the notification log) | `:274`, `:294-303` |
| `server/message-db.ts:51`, `:4`, `:37`, `:38`, `:42-117`, `:43-49`, `:52-111`, `:112-113`, `:136-140`, `:147`, `:148-151` | same lines |
| `server/index.ts:2735` (`new Store(`) | `:2731` |
| `server/index.ts:15136` (`closeMessageDb` at stop) | `:15132` |

## Changes up to `eb9059671` (v0.1.193)

This section reads the backend commits from `b73c43d5e` to `eb9059671`
(2026-12-03, the tag v0.1.193) that touch the store and the release record.
The commit `178c9c6475` makes the version 0.1.193. Each line number in this
section is at `eb9059671`. Points 5 and 6 come from commits that were not
given to this file (`19fe17442e`, `52e796a492`). They are recorded here
because they change `server/message-db.ts`.

1. **The data format did not change.** The released record is
   `{ "version": "0.1.193", "writes": 2, "reads": 2 }`
   (`server/data-format-released.json:1-5`). `server/data-format.ts` and
   `CONTRIBUTING.md` have no diff in the range.
2. **A new optional field on a thread: `creationKey`** (`c08ab31bbb`,
   `62f65afba0`).
   - A client can send a `sendId` with the request that makes a thread.
     The key is the SHA-256 of the JSON `[ownerId, caller, sendId]`, in
     base64url (`server/send-idempotency.ts:16-24`). A `sendId` has 16 to
     80 characters (`:6`). A bad `sendId` gives status 400 (`:8-13`).
   - `createTask` and `createGroupTask` take the key as a new last
     argument (`server/store.ts:2123-2128`, `:946-949`). The task record in
     `bots.json` or `groups.json` stores it.
   - A second create with the same key answers 200 with the thread that
     exists (`server/routes/tasks.ts:212-218`, rooms at
     `server/routes/channels.ts:200-207`). This check comes before the check
     of the folder (`server/routes/tasks.ts:219-225`).
   - So this receipt is in the JSON registry. It is not in the table
     `command_receipts` of `messages.db` (section 4.3). The lookup reads
     the tasks in memory. The key is only on the task, so a deleted thread
     takes its key with it (inferred from the code).
   - The field is optional, so it follows rule 1 of `CONTRIBUTING.md`
     (`CONTRIBUTING.md:129-134`). Not verified: whether the release before
     keeps the field when it writes the task again.
   - Clients get the key: it is in the wire type `TaskCreation`
     (`packages/phone-protocol/src/task-provenance.ts:41-46`), and it is
     not in `TaskWirePrivateKeys` (`server/store.ts:95`).
3. **The key order of a new thread is fixed** (`62f65afba0`).
   `newTaskIdentity(title, creationKey)` gives `threadId`, `title`,
   `createdAt`, `updatedAt` and then the key
   (`server/task-record.ts:15-19`). Its comment says that this is the order
   that `bots.json` and `groups.json` "have always stored". `buildTask`
   puts these keys first (`:45-48`). `createGroupTask` uses it as the whole
   new record (`server/store.ts:949`). The behaviour does not change. Only
   the order of the keys in the JSON text changes back.
4. **One more optional field in `runtime.db`: `usageLimit`**
   (`c08ab31bbb`). The schema of the record has
   `usageLimit: { resetsAt?, engine? }` as optional
   (`server/runtime/store.ts:58`). The record is the JSON of the row, so
   the table does not change. The row schema is a plain `zod` object, so
   the release before strips the field when it reads the row. The field
   and its use are in [`assignment-runtime.md`](assignment-runtime.md).
5. **A new partial index on `messages.db`** (`19fe17442e`, not given to
   this file). `messages_routine_asks ON messages(at)` covers the report of
   a routine that ends on a question for the person
   (`server/message-db.ts:28`, `:77`). `threadsWithCardsSince` reads it
   (`:558-566`). An index is a change of rule 1, so no new format.
6. **A rollback empties the name index of attachments** (`52e796a492`, not
   given to this file). Each `ROLLBACK` of `transaction()`,
   `writeFollowups()` and the import of a legacy thread now first calls
   `attachmentNameIndex.reset()` (`server/message-db.ts:187`, `:200`,
   `:244`, `:432`). Before, only a new handle emptied it (`:159`). So a
   name from a write that rolled back no longer stays in memory.
7. Section 5 of `changelog.md`: point 2 fixes one case of "The same work
   done or delivered two times, or lost". A retry of a create made a
   second conversation.

Other changes of `server/store.ts` in the range add optional fields of
other features: `defaultKind` and `crossDepartment` on a room, and `owner`
on a room thread (`a2a929da57`, `6a6b2e588c`). They were not read for this
file.

`server/message-db.ts` has 992 lines (984 at `b73c43d5e`).
`server/store.ts` has 2246 lines.

| Cite at `b73c43d5e` | Line at `eb9059671` |
|---|---|
| `server/message-db.ts:51` (the pragmas) | `:53` |
| `server/message-db.ts:36` (the statement cache) | `:38` |
| `server/message-db.ts:145-160` (`db()`) | `:148-163`, and `:158-159` empty the caches |
| `server/message-db.ts:162-170` (`preparedOn`) | `:167-174` |
| `server/message-db.ts:172-201` (`transaction()`) | `:176-206` |
| `server/message-db.ts:232-241` (follow-ups with `FULL`) | `:238-246` |
| `server/message-db.ts:256-272` (`withCommandReceipt`) | `:262-277` |
| `server/message-db.ts:983` (`closeMessageDb`) | `:984` |
| `server/index.ts:2731` (`new Store(`) | `:2732` |
| `server/index.ts:2810` (the seed) | `:2811` |
| `server/index.ts:11876-11878` (the backup flush) | `:11877` |
| `server/index.ts:15132` (`closeMessageDb` at stop) | `:15135` |
| `server/store.ts:2244-2248` (`needsSeed`, `seedIfEmpty`) | `:2239-2246` |
| `server/store.ts:420` (the grant recovery) | `:420` |

## Changes up to `26a102f16` (v0.1.195)

This section reads the backend commits from `eb9059671` to `26a102f16`
(2026-12-05, the tag v0.1.195) that touch the store, the data format and
the release record. Each line number in this section is at `26a102f16`,
unless a line names another commit. The commits `96d23c7fb9` and
`fdc03aea58` make the versions 0.1.194 and 0.1.195.

1. **The data format did not change.** The released record is
   `{ "version": "0.1.195", "writes": 2, "reads": 2 }`
   (`server/data-format-released.json:1-5`). Both version commits change
   only `version`. `server/data-format.ts` has no diff in the range.
   `CONTRIBUTING.md` changes one row of its table of folders (the drivers),
   not its format rules.
2. **A SQLite registry store was added and dropped on the same day**
   (2026-12-03). It never shipped: it is not at the tag, and no release
   note names it.
   - `947bc286c6` added `server/registry-sqlite.ts` (875 lines). It kept
     each bot, room and thread as one row of JSON text in `registry.db`,
     with the tables `meta`, `bots`, `bot_threads`, `groups` and
     `group_threads` (`60b2dfbb04:server/registry-sqlite.ts:175-208`).
   - The pragmas were WAL, `synchronous = NORMAL`, `busy_timeout = 5000`,
     a 64 MiB journal limit and a 16 MiB cache (`:172`). The file had mode
     0600 (`:33-40`, `:168-169`).
   - It was on only with `OMB_REGISTRY_STORAGE=sqlite`. The default stayed
     the JSON registry (`:24-31`).
   - It imported `bots.json` at the first start. It imported it again when
     the signature of `bots.json` changed after its last import
     (`:308-312`, `:362-384`).
   - Its header gives the aim: one change writes "one ~400 B row instead
     of serializing, joining, writing, and fsyncing a multi-megabyte
     bots.json whole" (`:1-4`).
   - `8e8f7944a5` fixed two lint warnings in it. `60b2dfbb04` typed room
     threads as room records, because "pnpm typecheck failed".
   - `c986ae827f` deleted the file and its test. Its message gives the
     reason: "It was off by default and not safe to turn on: commits were
     not synced to disk, a rewritten bots.json replaced newer rows on the
     next start, turning it off lost everything since, other readers of
     bots.json saw stale data, and backups copied private threads raw. The
     faster digest and one-thread rollback stay."
   - `f1c7c14a8f` puts back `new JsonRegistry()`
     (`server/store.ts:269`). A search of `server/` at the tag finds no
     `registry.db` and no `OMB_REGISTRY_STORAGE`.
   - The lines of the dropped file are at `60b2dfbb04`, because the file
     is not at the tag.
3. **What stays from `947bc286c6`: a faster safety digest.**
   - `botSafetyDigest` now writes a string, a boolean, a number or an array
     of strings with a length prefix instead of `JSON.stringify`. Other
     objects, and array items that are not strings, still use
     `JSON.stringify` (`server/bot-safety-digest.ts:17-32`).
   - A thread with none of the seven thread fields is skipped
     (`:45-54`). The seven names are written out by hand in the code
     (`:47-53`, `:56-62`). They repeat the list `THREAD_SAFETY_FIELDS`
     (`:13-15`).
   - The digest keeps the security rule of `:1-4`: a save that writes
     only some bots compares the digest of each other bot, and writes again
     each bot whose digest moved. `server/bots-text.ts:43` calls it.
   - Inferred, not tested: a field added to `THREAD_SAFETY_FIELDS` and not
     to the hand-written checks is left out of the digest. A change of that
     field in place is then not saved until its bot is named. (Corrected
     in the section "Changes up to `3597bf62b6`", "Notes of the team
     worktree": a test covers each listed field.)
4. **What stays from `947bc286c6`: a rollback of one thread.**
   - `commitRegistryChange` takes an optional `touchedTask`. Then the
     rollback copies the record fields and that one task, not every task of
     the bot (`server/registry-save.ts:15-46`, the branch at `:32-38`).
   - Nine calls in `Store` pass the task (`server/store.ts:629-630`,
     `:1839`, `:1850`, `:1856`, `:1863`, `:2015`, `:2153`, `:2175`,
     `:2184`, `:2200`).
   - The rule that the change edits only the record fields and that task is
     a comment (`server/registry-save.ts:15-17`). No check enforces it.
   - `commitBotChange` now also passes the thread id to `saveBotThread`
     (`server/store.ts:630`, `:637`). `JsonRegistry.upsertThread` ignores it
     (`_threadId`, `server/registry-store.ts:146`). So nothing changes on
     disk.
5. **A lookup of a thread by its id uses an index** (`26a102f16a`, the tag
   commit). `taskByThread` calls `taskIn` (`server/store.ts:1972`).
   - `server/thread-lookup.ts` (new, 38 lines) keeps a map from thread id to
     position for each tasks array, in a `WeakMap` (`:6-14`). A hit is
     checked against the array. A miss scans the array, as before
     (`:18-30`).
   - `busyThreads` counts the busy threads in one pass (`:34-38`). The
     capacity check uses it (`server/index.ts:2192`).
   - The commit message gives the cause: a bot that routines or webhooks
     drive "opens a thread for every run, and none are removed, so a bot can
     hold 10,000+ threads". The old check took "about 250 ms per check at
     10,000 threads" and "pegged the main thread".
   - The release note of v0.1.195: "Clouds with many routine or webhook
     runs no longer freeze."
   - So the registry has no limit on the threads of one bot, and each run
     adds one to `bots.json` (from the commit message, not measured).
   - The keyed create of v0.1.193 still scans all threads of the bot
     (`server/routes/tasks.ts:228`) or of the room
     (`server/routes/channels.ts:205`).
6. **The restart of `runtime.db` reads less** (`5ffaf742b3`, a train
   commit not given to this file; its part "Avoid loading assignment
   history during restart recovery").
   - Two new reads of the store: `unreportedTerminalIds()`, a `SELECT` of
     ended rows whose JSON has no `reportedAt`
     (`server/runtime/store.ts:99`, `:250-251`, `:340-342`), and
     `hasOtherRootInThreadSince()`, which uses the index
     `assignments_assignee_thread` (`:100`, `:252-253`, `:343-345`, index
     `:138`).
   - The restart takes the report-due rows from the first read
     (`server/runtime/runtime.ts:160`). Before, it read every row. The
     rerun check of a cut turn uses the second read (`:403-406`). Before,
     it read all rows of that one thread.
   - The restart rule of section 3.10 does not change, only how it reads.
   - `reportedAt` is only in the JSON of the row. So the first read still
     reads the JSON of each ended row: no column or index has it (inferred
     from the schema, `:132-143`).
   - The release note of v0.1.194: "Servers with a long history of bot
     hand-offs start faster."
7. **`messages.db`: one more stable order** (`c2145a5773`). The query of
   the latest bot replies orders a tie on `at` by `rowid DESC`
   (`server/message-db.ts:902-910`). The notification log has the same rule
   (`:305`, `:323`). The schema does not change. At `741b0e8684` these
   lines are `:906-914`, `:306` and `:324` (changed after v0.1.198, point 5).
8. **`server/index.ts` is 15,151 lines** (15,152 at `eb9059671`), the
   number of its ratchet (`scripts/testing/file-size-ratchet.test.ts:19`).
   `server/store.ts` is still 2,246 lines, and `server/message-db.ts` 992.
9. Section 5 of `changelog.md`:
   - Point 2 is a case of "A feature added, then removed or reversed", on
     one day, before a release.
   - Points 5 and 6 fix two cases of "One slow or stuck part blocks all the
     others" (v0.1.194, v0.1.195). The cause of both is history that grows
     with no limit, read with a scan.

Lines of section "Changes up to `eb9059671` (v0.1.193)" that moved in this
range (found by the hunks of `git diff`, and the text checked at the tag):

| Cite at `eb9059671` | Line at `26a102f16` |
|---|---|
| `server/routes/tasks.ts:212-218` (a known key answers 200) | `:227-233` |
| `server/routes/tasks.ts:219-225` (the check of the folder) | `:234-240` |
| `server/routes/channels.ts:200-207` (the same for a room) | `:204-211` |
| `server/index.ts:2732` (`new Store(`) | `:2733` |
| `server/index.ts:2811` (the seed) | `:2812` |
| `server/index.ts:11877` (the backup flush) | `:11875` |
| `server/index.ts:15135` (`closeMessageDb` at stop) | `:15134` |

The other lines of that section do not move: `server/store.ts`,
`server/message-db.ts` up to line 906, `server/runtime/store.ts` up to line
98, `server/task-record.ts` and `server/send-idempotency.ts`.

## Changes up to `2bd09a761d` (v0.1.197)

This section reads the owned commits of batch 21 in the range
`26a102f16..2bd09a761d` (v0.1.196 and v0.1.197, both published on
2026-12-05). Each line number in this section is at `2bd09a761d`, unless a
line names another commit. A mark "(changed in v0.1.196)" or "(changed in
v0.1.197)" in sections 1 to 8 points to it.

**A note on the range.** `26a102f16` (the tag v0.1.195) is on a release
branch. It is not an ancestor of `2bd09a761d`. The merge base is
`7a003176a6`. So `git log 26a102f16..2bd09a761d` also lists the main-branch
copies of the six release commits of v0.1.195. For example, `f9b3325ee9`
is the copy of the tag commit `26a102f16a`, which batch 20 recorded. The net
change is still `git diff 26a102f16 2bd09a761d`.

1. **The data format did not change.** `DATA_FORMAT` is still
   `{ writes: 2, reads: 2 }` (`server/data-format.ts:13`). The released
   record is `{ "version": "0.1.197", "writes": 2, "reads": 2 }`
   (`server/data-format-released.json:1-5`). The version commits
   `f72c0581f2` (0.1.196) and `bd4a01be11` (0.1.197) change only `version`.
2. **Does 0.1.197 write `registry.db`? No.** It only meets one in a backup,
   or in the folder that a restore replaces.
   - The only hits of `registry.db` in `server/`, `shared/`, `scripts/`,
     `electron/` and `packages/` are `server/workspace-backup-policy.ts:48-52`
     and its test `server/workspace-backup-thread-rows.test.ts`. The lead
     ran the search again at `2bd09a761d`.
   - No code has `OMB_REGISTRY_STORAGE`, `OMB_THREAD_ROWS`,
     `registry-sqlite` or `bot_threads`. The files `server/registry-db.ts`
     and `server/registry-rows.ts` do not exist. `JsonRegistry` is the only
     `RegistryStore` (`server/registry-store.ts:109`).
   - What 0.1.197 does with a `registry.db` that it finds:
     - A backup of a folder that holds one carries it raw. The name is not
       in `EXCLUDED` (`server/workspace-backup.ts:34-66`), and the walk
       skips only excluded names (`:346`).
     - A restore accepts an archive that holds `registry.db`, `-wal`,
       `-shm` or `-journal` (`:112`, used at `:498`). It installs none of
       them (`:729`).
     - The old folder's own copy is not kept in place. It goes into the
       safety copy of the restore with the rest of the old data
       (`preserved`, `:118`; test
       `server/workspace-backup-thread-rows.test.ts:42-51`).
   - The design says that the file "can hold private threads inline", so
     "none of them may be carried" (`docs/design/threads-in-sqlite.md:846`).
     That exclusion is planned for stage (b), which is not in 0.1.197
     (v0.1.198 adds stage (b) and the exclusion, changed in v0.1.198). So
     a 0.1.197 backup still carries the file when it exists. No release
     writes it yet, so this is a gap between the plan and the code, not a
     leak today.
   - For our store decision (D9): the reference keeps the JSON registry as
     its only store at v0.1.197. Its SQLite threads are a plan.
3. **Threads in SQLite, stage (a): every registry change names its
   threads** (`eedc095d87`, #8728, first in v0.1.196). The design document
   is `docs/design/threads-in-sqlite.md` (1,037 lines, version 4,
   2026-12-05).
   - The plan: move the `tasks` lists of `bots.json` and `groups.json` into
     a `threads` table of a new file `<data>/registry.db`, one row for each
     thread, with the record as JSON text. Bot and room records stay in
     the JSON. The objects in memory do not change (design:66-71).
   - Until a folder is "flipped", the JSON is the only truth and the rows
     are a checked copy. The flip happens once for each folder
     (design:73-75).
   - The goals (design:88-94):
     - The cost of a thread change does not grow with the number of
       threads.
     - Nothing is lost beyond what is lost today.
     - Each stage can go back one release.
     - The off switch is on the server side.
   - The measured base, at 11,168 threads: `bots.json` is 10,689 KB, and
     each thread change writes 10.7 MB. A create takes 72.7 ms at the
     median (design:112-124). These are numbers of the design's own audit.
     The lead did not measure them.
   - The four stages (design:77-82, the release table at :784-790):

     | Stage | Planned release | What | `DATA_FORMAT` |
     |---|---|---|---|
     | (a) the seam | 0.1.196 | No change of behaviour, nothing new on disk | 2/2 |
     | (b) dual-write | 0.1.197 | Rows written after `bots.json`, a verifier each 30 min, a switch `OMB_THREAD_ROWS` and later a remote flag | 2/2 |
     | (c) the reader | 0.1.198 | Load and compare, the code that reads format 3, `RegistryLoadError` | writes 2, reads 3 |
     | (d) the flip | 0.1.200 or later | A flip for each folder, `bots.before-rows.json`, a daily `VACUUM INTO` copy | 3/3 |

   - **The plan slipped.** Stage (b) was planned for 0.1.197. 0.1.197 has
     no stage (b) code (point 2). v0.1.198 has it (changed in v0.1.198).
   - What stage (a) does in the code:
     - `commitBotChange` and `commitGroupChange` take a required
       `ThreadChange` (`server/store.ts:629-635`). A `ThreadChange` is
       `{ ids, touched, gone? }` (`server/registry-threads.ts:9-18`).
       Empty `ids` means "only the owner record". Empty `touched` means "no
       task edited in place" (changed in v0.1.196).
     - Create and fork name the new thread with `threadAdded`
       (`server/store.ts:2129`, `:2144` for a bot, `:950`, `:963` for a
       room). A delete uses `threadsGone` (`:2226`, `:1026`). Their rollback
       now copies no task (`server/registry-save.ts:40-49`). Before, these
       calls copied every task of the bot.
     - A check in test mode, under `VITEST` or `OMB_BOTS_SAVE_CHECK=1`,
       copies every other task and throws when a change edited a task that
       it did not name (`server/registry-save.ts:59-75`). Production has no
       check.
     - `RegistryStore` gets `upsertThreads`, `deleteThreads`,
       `changedInPlace` and `close` (`server/registry-store.ts:52-68`).
       `JsonRegistry` maps them to the old calls (`:188-210`). Nothing calls
       `close()` yet.
     - A new reader, `readRegistryFolder(dataDir)`, gives the readers
       outside the `Store` the text and the records of `bots.json` and
       `groups.json` (`server/registry-folder.ts:10-48`). It does no check
       and no repair. Its users are the backup
       (`server/workspace-backup.ts:261`, `:339`, `:416`, `:419`, `:744`),
       the team-private filter (`server/workspace-backup-team-private.ts:158`),
       the chat merge of a Cloud (`server/cloud-chat-merge.ts:166`) and the
       sentinel (`server/sentinel/sources.ts:35`). From stage (c) it will
       fill the threads from the rows (`server/registry-folder.ts:3-5`).
     - A known change in place gets a name: `task.outside = true` in
       `server/cloud-chat-merge.ts:251` calls `threadChangedInPlace`
       (`server/store.ts:637`). (Since v0.1.201 no code reads `outside`.
       See the section "Changes up to `3597bf62b6`", "Notes of the team
       worktree".)
     - A bench (`scripts/bench-registry.ts`) counts bytes, syncs and CPU for
       each operation. Its gate never uses the wall time (the commit
       message). A test compares the bytes of `bots.json` and `groups.json`
       with a recorded file (`server/registry-bytes.test.ts`). The lead did
       not read these two files.
   - What still grows with the number of threads after stage (a):
     - Each thread change still writes the whole `bots.json`
       (`server/registry-store.ts:137-154`). `RegistryText` (`server/bots-text.ts:150`
       at `741b0e8684`, named `BotsText` here before) keeps one text for
       each bot, so one change writes the bot with all its threads. A text
       for each task was built and held back to stage (b), because it cost
       10 to 15 % more CPU with no reader (design:288-298).
     - `patchTask` reads every thread of the bot for the unread mark
       (`server/store.ts:2014`). A delete reads them again
       (`:2227-2232`, `:1027-1029`). `noteThreadActivity` still walks every
       bot and room (`:546-552`). Since `6d20303b69` it uses an index of
       the owner, and only a miss walks every bot and room (changed after
       v0.1.198, point 4).
4. **How stage (a) relates to the reversal of v0.1.194.** Batch 20
   recorded that `947bc286c6` added a SQLite registry store and that
   `c986ae827f` and `f1c7c14a8f` dropped it on the same day (point 2 of the
   section "Changes up to `26a102f16`").
   - The goal is the same: a thread change must not write a file of
     megabytes (design:90).
   - The path is new. The dropped store kept bots, rooms and threads as
     rows, behind a setting. The plan keeps the bot and room records in the
     JSON, moves only threads, and keeps the JSON as the truth until the
     flip (design:66-75).
   - The design answers each reason of the drop (the message of
     `c986ae827f`), but it does not name the drop. A search of the design
     for "0.1.194", `947bc`, `c986ae` and `OMB_REGISTRY_STORAGE` finds
     nothing.
     - "commits were not synced to disk": `synchronous = FULL` after the
       flip (design:176-179).
     - "a rewritten bots.json replaced newer rows": before the flip the JSON
       always wins and the rows are made again (design:465-469). After the
       flip a history of file hashes decides (design:567-578).
     - "turning it off lost everything since": no switch turns rows off in
       a flipped folder (design:506).
     - "other readers of bots.json saw stale data": `readRegistryFolder`
       (design:381-403).
     - "backups copied private threads raw": `registry.db*` goes into
       `EXCLUDED`, and a backup always writes the threads inline
       (design:846, :849). Not built at 0.1.197 (point 2).
   - The design is also a case of "State lost at a restart or a crash".
     After the flip, a folder cannot go back to stage (b) or older. "A
     desktop has no copy" (design:865).
5. **A restore of a backup with a later release's `registry.db`**
   (`744cd23460`, #8729, first in v0.1.196). The release note: "Restoring
   a backup from a later version no longer fails on its new data file." The
   facts are in point 2 and in
   [`workspace-backup.md`](workspace-backup.md). The rule must ship before
   the release that writes the file. A release before 0.1.196 has no rule.
   It would install a raw `registry.db` from an archive (inferred from the
   code at `26a102f16`, not run).
6. **The data format is reported outside the server** (`bcfe0b7768`, first
   in v0.1.196).
   - Image labels: a publish step runs
     `node scripts/record-data-format.mjs --labels`
     (`.github/workflows/docker.yml:647-650`). It gives two lines, one label
     `...data-format.reads=N` and one label `...data-format.writes=N`,
     with the reverse-domain prefix of the product
     (`scripts/record-data-format.mjs:17-22`, `:34-36`). They go on the
     server image (`docker.yml:655`) and the Cloud home image (`:706`). They
     are image config labels, not a `LABEL` of the Dockerfile, so no layer
     changes (`docker.yml:648`).
   - The script reads the numbers from the source with a regular
     expression (`scripts/record-data-format.mjs:8`, `:11-15`).
   - The Cloud health report gets
     `dataFormat: { marker, reads, writes }` (`server/cloud-health.ts:369`).
     The report stays `v: 1` (`:361`). The commit message says that the
     Admin "drops keys it does not know, so this ships first".
   - `marker` comes from the new `folderDataFormat`
     (`server/data-format.ts:45-49`): 1 when the folder has no marker,
     `null` when the marker cannot be read. It never throws or logs. It is
     a third reader of the marker, beside `readDataFormat` (`:57-66`) and
     `checkDataFormat` (`:69-72`).
   - The rules of the marker do not change. An older server still stops at
     start when the marker is newer than its `reads`
     (`server/data-format.ts:69-79`). The report lets the Admin keep a Cloud
     off an image that cannot read its data (`docs/cloud-pro.md:1831-1836`).
     What the Admin does is not in the clone.
7. **A bot stores an optional image model route** (`f655fd89e6`, first in
   v0.1.196). It is a new optional field of a bot,
   `imageModelSelection?: ModelSelection`
   (`packages/phone-protocol/src/wire.ts:303`), saved in `bots.json` with
   the bot (`server/store.ts:154`). It changes no format: an optional JSON
   field needs no new format (`CONTRIBUTING.md:129-135`). The facts are in
   [`image-generation.md`](image-generation.md).
8. **The sentinel reads the registry through `readRegistryFolder`**
   (`eedc095d87`). The sentinel is a separate diagnostic process. It runs
   each 120 s (`server/service-unit.ts:142`, `:162-164`). It reads the
   owners of threads from `bots.json` (`server/sentinel/sources.ts:30-51`,
   `:35`), failed tool calls from `messages.db` (`:60-90`), turns from
   `events/*.ndjson` (`:106-146`) and queue waits from `runtime.db`
   (`:185-210`). It opens each database read-only and closes it after one
   query (`:15-23`). Its fingerprint stats `bots.json` but not
   `groups.json` (`server/sentinel/scan.ts:95`). The design says that the
   fingerprint must take in `registry.db` and its WAL before stage (c)
   (design:390).
9. Section 5 of `changelog.md`:
   - "A feature added, then removed or reversed": a SQLite registry comes
     back as a plan in four stages (points 3 and 4).
   - "One slow or stuck part blocks all the others": the whole file write
     of 10.7 MB for each thread change is still there (point 3).
   - No row of section 5 names a data format that a later release
     changes. The reference plans its first step from format 2 to 3 over
     four releases (design:782-797). The step rule refuses 2/2 to 3/3
     (`dataFormatStepProblem`, `server/data-format.ts:118`). The nearest row
     is "State lost at a restart or a crash": after the flip a folder cannot
     go back (point 4).
   - No row of section 5 names a backup that cannot be restored. Point 5
     fixes such a case of a later release, with a second name exception
     beside the mailbox files.

Text for the main session, to paste into section 6 of `changelog.md`:

| What | First | Then |
|---|---|---|
| Threads in a SQLite database | A SQLite registry store of bots, rooms and threads behind `OMB_REGISTRY_STORAGE=sqlite` (`947bc286c6`), dropped on the same day (`c986ae827f`, `f1c7c14a8f`), all in v0.1.194, never on by default | A plan in four stages for threads only, with the JSON as the truth until a flip for each folder (`docs/design/threads-in-sqlite.md`). Stage (a), the seam, and a restore that drops a later `registry.db` (`eedc095d87`, `744cd23460`, v0.1.196): "Restoring a backup from a later version no longer fails on its new data file." Stage (b) was planned for 0.1.197 and is not in it. Stages (c) and (d) are planned for 0.1.198 and 0.1.200 or later |

Lines of the section "Changes up to `26a102f16` (v0.1.195)" and of
sections 3 and 4 that moved in this range (found with `git diff 26a102f16
2bd09a761d`, and the text checked at `2bd09a761d`):

| Cite at `26a102f16` | Line at `2bd09a761d` |
|---|---|
| `server/registry-save.ts:15-46` (the save with a rollback) | `:18-57` |
| `server/registry-save.ts:32-38` (the copy of one task) | `:43-49` |
| `server/registry-save.ts:16-25` (the "now" save, section 3.7) | `:18-38` |
| `server/registry-store.ts:146` (`_threadId`) | `:160` |
| `server/store.ts:629-631` (`commitBotChange`) | `:629-635` |
| `server/data-format.ts:55-59` (an unreadable marker) | `:61-65` |
| `server/data-format.ts:63-66` (`checkDataFormat`) | `:69-72` |
| `server/data-format.ts:80-100` (`stampDataFormat`) | `:86-106` |
| `server/data-format.ts:128-137` (`dataFormatAtStart`) | `:134-143` |
| `scripts/record-data-format.mjs:21-26` (the raise from 1 to 2) | `:27-32` |
| `scripts/record-data-format.mjs:28-37` (the write of the record) | `:34-45` |
| `server/cloud-health.ts:265-290` | `:266-291` |

The lines of `server/data-format.ts` up to 44 do not move. Every hunk of
`git diff 26a102f16 2bd09a761d -- server/store.ts` keeps its size, so no
line of `server/store.ts` moves.

## Changes up to `68e42e6e61` (v0.1.198): the thread rows

This section reads two commits of batch 22 in the range
`2bd09a761d..68e42e6e61`: stage (b) of Threads in SQLite (`37ad3184ba`,
#8810) and the registry write after a failed rename (`b2881446e3`,
#8794). Each line number in this section is at `68e42e6e61`. A mark
"(changed in v0.1.198)" in sections 1 to 8 points to it.

1. **The data format did not change.** The released record changes only
   its version to `0.1.198`. `writes` and `reads` stay at 2
   (`server/data-format-released.json:1-5`). The rows of stage (b) need no
   new format, because the JSON stays the only truth.
2. **0.1.198 writes `registry.db`.** This corrects point 2 of the section
   "Changes up to `2bd09a761d`" for this release. Stage (b), planned for
   0.1.197, is in 0.1.198 and is on by default.
   - The file: `<data>/registry.db`, mode 0600, made at the first open
     (`server/registry-db.ts:11`, `:63-67`). Schema version 1 in
     `user_version` (`:14`, `:71-83`). Version 2 since 0.1.199 (changed in
     v0.1.199, point 2 of the section "Changes up to `551b3a887f`").
   - The pragmas: `busy_timeout = 100`, WAL, `synchronous = NORMAL`,
     `fullfsync`, `checkpoint_fullfsync`, `journal_size_limit` 16 MiB,
     `wal_autocheckpoint = 0` (`server/registry-db.ts:18-26`).
   - Table `threads`: `thread_id` (primary key), `owner_kind` (`bot` or
     `group`), `owner_id`, `seq`, `record` (valid JSON text), and a virtual
     column `routine_run_id` from `$.routineRunId`. Two indexes: on
     `(owner_kind, owner_id, seq)`, and a partial index on
     `routine_run_id` (`server/registry-db.ts:31-40`).
   - Table `registry_meta (key, value)`. The keys are `identity.bots`,
     `identity.groups`, `backfill`, `written_by`, `layout` (`"json"`)
     (`server/registry-rows.ts:295`, `:542-543`), `verify` and
     `flip_blocked` (`server/registry-verify.ts:289-290`). Since 0.1.199
     `flip_blocked` is in `registry-history.json` (changed in v0.1.199,
     point 7 of the section "Changes up to `551b3a887f`").
   - Table `tombstones`: made, and not used until stage (c)
     (`server/registry-db.ts:28-29`, `:42-47`).
   - One row for each thread of each bot in `bots.json` and of each room
     in `groups.json`. The `record` is the exact text that the thread has
     in the file (`server/registry-rows.ts:1-4`, `server/bots-text.ts:1-4`).
     A thread id that is repeated in one owner has no second row
     (`server/registry-rows.ts:90`, `:112`).
   - `seq` keeps the list order. A kept row keeps its seq. New threads at
     the start count down, new threads at the end count up, a deletion
     leaves a gap, and any other change of order numbers the owner again
     (`server/registry-rows.ts:86-91`, `:121-125`).
   - The identity of a file is a sha256 that is folded from the hash of
     each owner. The hash of an owner comes from its own text and the
     sha256 of each thread text (`server/bots-text.ts:116-138`).
3. **When the rows are written.**
   1. `writeBots` writes `bots.json` with an atomic rename. If the write
      throws, it throws again before it tells the rows
      (`server/registry-store.ts:157-162`). After a write, or after a skip
      of the same text, it calls `written("bots", texts)` (`:169-170`).
      `writeGroups` does the same (`:173-179`).
   2. `DualRegistry.written` keeps the texts, marks the file as owed, and
      queues one flush with `setImmediate`
      (`server/registry-dual.ts:171-179`, `:137-141`).
   3. In the next turn of the event loop, one SQLite transaction holds the
      rows of every file that this turn wrote. So the four bookkeeping
      saves of one turn are one commit (`server/registry-dual.ts:103-121`,
      `docs/design/threads-in-sqlite.md:425-429` of the reference).
   4. The flush writes only the owners whose text changed, and the new
      identity of the file. All of it is one `BEGIN IMMEDIATE ... COMMIT`
      (`server/registry-rows.ts:272-311`, `:362-371`).
   5. The record of what the rows hold (`held`) moves only after a commit
      that succeeds (`server/registry-rows.ts:306-308`).
   - So a row is always written after the JSON rename, in a later turn.
     Nothing reads the rows in 0.1.198 (`server/registry-dual.ts:1-5`).
     The JSON stays the truth until the flip of a folder, stage (d), which
     is not built (`server/registry-db.ts:1-4`).
4. **The start of the rows.** The listen line of the server calls
   `startThreadRows()` (`server/index.ts:15017`). The rows start 5 s
   later, so that they do not meet the health probes of a fresh start
   (`server/registry-dual.ts:257-269`).
   1. The first start (no `backfill` marker): `DELETE FROM threads`, then
      every row. It commits every 200 rows, and the marker and the
      identities are in the last commit (`server/registry-rows.ts:201`,
      `:504-544`).
   2. A later start trusts a file whose stored identity is equal to the
      identity of the file. It compares the other file owner by owner
      with the rows and writes the differences (`:509-513`).
   3. Rows of an owner that is in neither file are deleted only when both
      files were read without an error (`:531-541`).
   4. All this work runs in slices of about 5 ms, one slice in each turn
      (`:196-197`, `:435-468`). The text read at load is split into
      records and threads a few hundred kilobytes at a time, and is never
      given to one `JSON.parse` (`server/registry-dual.ts:217-241`). A save
      during this work waits, and its rows go when the work ends
      (`server/registry-rows.ts:273-274`, `server/registry-dual.ts:65`,
      `:122`).
5. **A crash between the JSON rename and the row commit.** The stored
   identity is then not equal to the file. At the next start the file is
   not trusted, and its owners are compared and written again
   (`server/registry-rows.ts:510`, `:513`). A crash inside the first
   backfill leaves no marker, so the backfill starts again
   (`:495-503`). The tests kill a child process at these two points
   (`server/registry-rows-faults.test.ts:1-4`).
6. **Failures of the rows never stop a save.**
   - A commit that fails is rolled back. The file is marked stale,
     `writeFailures` goes up, and one log line is written for each run of
     failures (`server/registry-rows.ts:297-304`, `:643-654`).
   - A damaged file (SQLite codes 11 and 26) is removed and made again
     from the JSON in a later turn (`server/registry-db.ts:102-108`,
     `server/registry-rows.ts:470-480`, `:637-648`). Since 0.1.199 it is
     moved aside and kept (changed in v0.1.199, point 3 of the section
     "Changes up to `551b3a887f`").
   - A file that is deleted or replaced under the server: a flush looks at
     the inode at most once a second, then builds the file again
     (`server/registry-rows.ts:59-60`, `:617-627`).
   - An open or a start that fails: the state is `failed`, and it tries
     again after 1 minute, then after two times as long each time, up to
     6 hours (`server/registry-rows.ts:663-683`).
   - A file of a later release (`user_version` above 1, above 2 since
     0.1.199): the rows stay off for this run, and the file is not touched
     (`server/registry-db.ts:50-57`, `server/registry-rows.ts:257`).
   - Checkpoints: PASSIVE each 30 s when the WAL is above 1 MB and no
     commit came in the last second, forced at 16 MB, and PASSIVE at close
     (`server/registry-rows.ts:61-64`, `:411`, `:689-702`, `:342-347`).
   - The maintenance flush and the stop close the rows
     (`server/index.ts:11874`, `:15133`). The close commits what is owed,
     then drops the rest. The next save opens the rows again and compares
     them with the files, because a restore can replace both
     (`server/registry-dual.ts:143-150`, `server/registry-rows.ts:273`,
     `:334-353`).
7. **The verifier** compares the rows with memory, not with the file.
   - A pass starts when the rows are ready, then every 30 minutes
     (`server/registry-dual.ts:63`, `server/registry-verify.ts:81`,
     `:270-273`). It reads 100 rows at a time in slices of 5 ms, one slice
     in each turn (`:62`, `:80`, `:134-163`). It waits while a batch of
     saves is open (`server/save-batch.ts:25-26`,
     `server/registry-verify.ts:118`).
   - It skips a thread that a save named and did not write yet, and an
     owner whose last row write failed (`server/registry-verify.ts:192-198`).
   - When it finds a difference, it writes one log line, sets the clean
     streak to 0, writes `flip_blocked = "mismatch"` and its counts in
     `registry_meta`, and writes each owner that differs again from memory
     (`server/registry-verify.ts:259-269`, `:286-292`). After the repair of
     a bot it queues a whole save of `bots.json` (`:282`,
     `server/registry-dual.ts:61`).
     Since 0.1.199 the block and the counts go to `registry-history.json`
     (changed in v0.1.199, point 7 of the section "Changes up to
     `551b3a887f`").
   - It does not turn the rows off, does not fall back and does not tell
     the doctor. Its counts go to the Cloud health report
     (`server/registry-dual.ts:158-163`, `:287-291`,
     `server/cloud-health.ts:371-372`).
8. **The switch.** `threadRowsSwitch` decides in this order
   (`server/thread-rows-switch.ts:17-25`):
   1. `OMB_THREAD_ROWS=off` or `shadow` in the environment. The value
      `shadow` wins over a remote `off` (`:19`).
   2. The remote flag: off for the versions in `rowsOff`, or for all with
      `"*"` (`server/thread-rows/flag.ts:63-66`).
   3. The release default, `shadow` (`server/thread-rows-switch.ts:13`).
   - The Store reads it when it makes its registry
     (`server/store.ts:269`, `server/registry-dual.ts:248-255`). With
     `off`, the Store uses the plain `JsonRegistry`, and `registry.db` is
     never opened (`server/registry-dual.ts:252-254`).
   - The remote flag is `announcements/thread-rows.json` on the main
     branch of the reference, with the shape
     `{ updatedAt, rowsOff, flipHold }` (`server/thread-rows/flag.ts:18-23`).
     The copy in the release has `rowsOff: []` and `flipHold: false`
     (`announcements/thread-rows.json:1-5`). Stage (b) does not use
     `flipHold`.
   - It is asked for at a random time in the first minute after the
     listen, then each hour plus or minus 5 minutes
     (`server/thread-rows/flag.ts:75-95`). Each `GET /api/announcements`
     also asks, unless the environment says off
     (`server/routes/announcements.ts:19-21`). The timer runs only while
     the rows are on and announcements are not disabled
     (`server/registry-dual.ts:263`).
   - A new copy that says off for this version stops the rows at once,
     with no restart. A new copy never turns the rows on
     (`server/registry-dual.ts:271-280`).
9. **Other files of the store.**
   - The doctor has a new check, `registry-db`, after the check of
     `messages.db` (`server/doctor/run.ts:25`). At server start it does
     not read the file (`server/doctor/checks/registry-db.ts:41`). With
     `doctor --data` it runs `PRAGMA quick_check(20)`. The fix of a
     damaged file copies `registry.db`, `-wal` and `-shm` to the doctor
     backup and removes the files (`:15-29`, `:43-56`).
   - `registry.db` is a private file for the mode check
     (`server/doctor/checks/secret-modes.ts:11`).
   - The scanner fingerprint adds `registry.db` and its WAL
     (`server/sentinel/scan.ts:95`). This is the change that the design
     asked for before stage (c).
   - A workspace backup leaves out `registry.db` and its copies, and a
     Cloud backup stage takes a snapshot of it. The facts are in
     [`workspace-backup.md`](workspace-backup.md).
   - A narrowed save of `bots.json` now writes again only the named
     threads of a named bot. `groups.json` is built from one text for each
     room thread too, and is always whole (`server/bots-text.ts:149-200`,
     `server/registry-store.ts:173-179`). The facts are in
     [`threads.md`](threads.md).
10. **A save that failed just after its rename** (`b2881446e3`).
    - Before: if `writeFileAtomic` threw after its rename took effect,
      `commitRegistryChange` put memory back
      (`server/registry-save.ts:33-37`), but the disk kept the change.
      `OwnedFile` still had the text from before the failed write, so the
      next save of memory had the same text and was skipped. A restart
      then loaded the change that memory had undone (the commit message).
    - Now: `OwnedFile.write` forgets its last text when the write throws,
      so the next save writes its text (`server/atomic.ts:136-148`). The
      test is `server/owned-file.test.ts:21-37`.
    - Still open: the disk is ahead of memory until the next save of that
      file. `commitRegistryChange` queues no new save after the rollback
      (`server/registry-save.ts:33-37`). If the server stops before the
      next save, the next start loads the undone change.
    - The rows do not get the failed change, because `written()` is not
      called after a throw (`server/registry-store.ts:157-162`).
11. Section 5 of `changelog.md`:
    - "A file written over after a failed read": the rows keep this rule.
      They never delete the rows of owners that are absent when a file was
      not read (`server/registry-rows.ts:531-533`). They write nothing to
      the JSON, except the whole save of `bots.json` that a verifier
      repair asks for (`server/registry-verify.ts:282`), which writes
      memory, as each save does.
    - "State lost at a restart or a crash": the rows add no loss, because
      the JSON is still the truth and a crash makes a rebuild (point 5).
      `b2881446e3` fixes one case in which a restart loaded a change that
      memory had undone. The case stays open when no save comes before the
      stop (point 10).
    - "One slow or stuck part blocks all the others": the rows keep the
      whole write of `bots.json` (the rows are a copy, not a reader). Each
      start and repair step runs in slices of 5 ms, and the lock wait is
      100 ms (points 2 and 4). A possible loop, read in the code and not
      run: a failed flush that is not a damaged file calls `onSettled`
      (`server/registry-rows.ts:653`), which marks both files as owed
      again and queues a new flush (`server/registry-dual.ts:65`,
      `:137-141`). So a lasting `SQLITE_FULL`, or a lock that another
      process holds, makes a new try in each turn of the event loop, and
      each try with a held lock waits up to 100 ms. The tests call
      `flushRows()` one time for each step, so they do not show it
      (`server/registry-rows-faults.test.ts:173-196`).
    - Work that grows with the number of threads: a thread change no
      longer makes the whole text of the bot again, only the named threads
      (`server/bots-text.ts:73-114`). The file is still written whole. The
      end of each verifier pass walks every thread of every owner in one
      step (`server/registry-verify.ts:215-248`).

Lines of the section "Changes up to `2bd09a761d`" that moved in this range
(found with `git diff 2bd09a761d 68e42e6e61`):

| Cite at `2bd09a761d` | Line at `68e42e6e61` |
|---|---|
| `server/registry-store.ts:109` (`JsonRegistry`) | `:119` |
| `server/registry-store.ts:137-154` (the write of `bots.json`) | `:152-171` |
| `server/registry-store.ts:52-68` (the new calls of `RegistryStore`) | `:50-69` |
| `server/registry-store.ts:188-210` (the map to the old calls) | `:185-237` |
| `server/cloud-health.ts:369` (`dataFormat`) | `:370` |
| `server/atomic.ts:132-141` (the skip of the same text, section 3.7) | `:132-148` |

The hunks of `server/workspace-backup.ts` and `server/store.ts` in this
range keep their size, so their lines do not move.

## Changes up to `68e42e6e61` (v0.1.198): the start reads less of `messages.db`

This part reads `c84d30bc90` (a Cloud's wake reads less and stalls less in
its first minute) and the data engine part of `8520873f20`. Each line number
is at `68e42e6e61`. A mark "(changed in v0.1.198)" in section 3.5 or 3.8
that names this part points to it. No change here touches the data format:
no new table, no new column, no new file in the data folder of the store.

1. **The doctor checks `messages.db` after the listener** (`c84d30bc90`).
   [`headless-server.md`](headless-server.md), section "Changes up to
   `68e42e6e61` (v0.1.198): a small Cloud's start", item 1, has the flow.
   For the store:
   - The check is left for later only at a start, on the first look, when
     the file and its log are at most `START_CHECK_MAX_BYTES` (256 MiB) and
     the log is at most `LARGE_WAL_BYTES` (64 MiB)
     (`server/doctor/checks/messages-db.ts:15`, `:17`, `:99-104`). A larger
     log still gets the check before the fix that folds it back. The reason
     in the comment: "a damaged file is never folded back" (`:59-61`).
   - The later check is the same read-only `PRAGMA quick_check(20)` with a
     5,000 ms busy time (`:30-47`, `:64`). It runs on a worker thread 10 s
     after the listener (`server/doctor/start.ts:58`, `:121`,
     `server/doctor/quick-check-thread.ts:16-38`).
   - The verdict "held by another connection" is new: SQLite codes 5
     (`SQLITE_BUSY`) and 6 (`SQLITE_LOCKED`) give `busy: true`
     (`messages-db.ts:23`, `:27-28`, `:43`). The start tries such a file 4
     times, 30 s apart, then reports "Could not check messages.db"
     (`start.ts:60`, `:84-91`). Codes 11 and 26 stay "damaged" (`:26`,
     `:42`).
   - The finding of the later check takes the place of the first finding
     in the report, and the counts are made again (`start.ts:112-114`,
     `server/doctor/run.ts:53-63`, `:152-159`). Then the version is
     written to `doctor-state.json` (`start.ts:116`, `:72-82`).
   - The doctor still never rewrites `messages.db`. The finding for a
     damaged file still tells the person to put back the copy from before
     the update or a workspace backup (`messages-db.ts:70-72`).
2. **The live pages after a restart read the app index** (`c84d30bc90`).
   `liveAppRows` now uses `LIVE_APP_ROWS_SQL`, with
   `INDEXED BY messages_app` (`server/message-db.ts:679-684`). The comment:
   without it, `ORDER BY rowid` makes SQLite 3.53 and 3.54 read the whole
   table backwards. `messages_app` is the partial index
   `ON messages(at) WHERE kind = 'app'` (`:76`). The rows and their order do
   not change, and the limit stays 100. The commit text: this read ran 5 s
   after each start and took 2.8 s cold on a 100 MB file. Test:
   `server/message-db.test.ts`, "reads the live pages through the app rows'
   index, in the order a whole-table read gives".
3. **The name index of attachments is built in slices that yield**
   (`c84d30bc90`). The index maps a stored upload name (`<uuid>.<ext>`) to
   the threads whose messages name it. It lives in memory and is built from
   every row of `messages` (`server/message-db-attachment-names.ts:1-17`,
   `:28`, `:52-55`).
   - A slice is now 128 rows, not 512 (`ROWS_PER_PASS`, `:29-31`). The
     comment: a build that yields between slices "holds the server about
     100 ms at most on an eighth of a core".
   - `ready()` starts a build that yields with `setImmediate` after each
     slice, or joins the build under way. It returns null when the index
     is built. A failed slice is dropped, and the next query builds as
     before (`:133-135`, `:155-160`). The store exports it as
     `attachmentNamesReady` (`server/message-db.ts:687`).
   - `threadsFor` still finishes a build at once when a query cannot wait
     (`:128-131`, `:151-154`).
   - A row written during a build goes through `written`. A slice that
     reaches it later reads it again (`:13-17`, `:138-141`).
   - A reopened database clears the maps and starts the build again from
     rowid 0 (`:100-108`). Before, the build threw "messages.db was
     reopened during the attachment-name index build".
   - The one caller of `ready()`: a request of a Team Cloud member for an
     attachment that the picture of a visible bot does not decide
     (`server/index.ts:12507`, `server/bot-visibility.ts:361-377`). After the
     wait, a session that ended gets 401.
   - The commit text: the old build held the server 2.5-6.9 s at an eighth
     of a CPU. The longest wait is now 0.1-0.2 s in most runs.
   - Tests: `server/message-db-attachment-names.test.ts`, the four cases of
     "the attachment-name index built in slices".
4. **The data engine (DuckDB of each bot) loads later and uses less on a
   small box.** DuckDB is not part of the store, but it keeps a database
   file for each bot in the bot folder.
   - `c84d30bc90`: a status read no longer loads the binding 5 s after
     each start. When the binding files are in place, the first statement
     loads it, and a load that fails then tells the listeners
     (`server/data/engine.ts:836`, `:851-862`). When the files are not
     found, one timer of `CONFIRM_INSTALLED_MS` (5,000 ms, `:82`) loads it
     to confirm. tools/list of the data tools needs no database, so it is
     answered with no load (`server/data/rpc.ts:15-17`,
     `server/index.ts:12914`). A turn offers the data tools from the same
     file check (`server/index.ts:2371`).
   - `8520873f20`: on a box of 2.5 GiB or less
     (`server/box-memory.ts:21-22`), each bot's DuckDB gets
     `memory_limit` 192 MiB (`SMALL_BOX_DUCKDB_MIB`) and at most 2 threads.
     Else a quarter of the memory, from 256 MiB to 2 GiB, and at most 4
     threads (`server/data/engine.ts:96-110`). `OMB_DUCKDB_MEMORY_LIMIT`
     still wins (`:107`). Test: `server/data/engine.test.ts`.
5. Section 5 of `changelog.md`:
   - "One slow or stuck part blocks all the others" (v0.1.114 to
     v0.1.197): items 1, 2 and 4 take three reads off the first seconds of
     the server. Item 3 keeps a full read of `messages.db` at the first
     need after each start, now in slices, and a query that cannot wait
     still reads it all at once (`message-db-attachment-names.ts:151-154`).
   - "Work that grows with the number of threads or runs": item 2 removes
     a whole-table read. Item 3 still reads every message row once for
     each start, because the index is not stored.
   - "State lost at a restart or a crash": item 1 fails safe. A stop before
     the later check records no version, so the doctor runs again.
   - "A file written over after a failed read": not added in the store.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

Batch 23 applies the notes that the readers of batches 20, 21 and 22 left
for this file in the "For other files" parts of their reports. Each fact was
read again at `68e42e6e61`. Each line number in this part is at
`68e42e6e61`. A mark "(batch 23)" in sections 3 to 8 points to it.

1. **The restart of `runtime.db` reads with indexes** (`5ffaf742b3`,
   v0.1.194). Point 6 of the section "Changes up to `26a102f16`" has the
   change. Section 3.10 still cites the lines of `ed8cb7278`. At
   `68e42e6e61`:
   - The report-due set is filled from `unreportedTerminalIds()`
     (`server/runtime/runtime.ts:160`). The query selects the ended rows
     whose JSON has no `reportedAt`, in the order of `created_at` and
     `rowid` (`server/runtime/store.ts:250-251`, `:340-342`).
   - The "superseded" check of a cut turn asks
     `hasOtherRootInThreadSince` (`server/runtime/runtime.ts:403`). It is one
     `SELECT 1 ... LIMIT 1` on `assignee_thread_id` and `created_at`
     (`server/runtime/store.ts:252-253`, `:343-345`), which the index
     `assignments_assignee_thread` covers (`:138`).
   - `report()` still calls `runner.report` before it writes `reportedAt`
     (`server/runtime/runtime.ts:841-850`). A failed report goes back into
     the report-due set (`:847`).
   - `server/runtime/runtime.ts` and `server/runtime/store.ts` have no diff
     from `26a102f16` to `68e42e6e61`.
2. **The registry is no longer the JSON registry only.** A note of batch 20
   said that at `26a102f16` the store uses `JsonRegistry` only. At
   `68e42e6e61` the `Store` makes its registry with
   `createRegistry(() => this)` (`server/store.ts:269`). That gives a
   `DualRegistry` (the rows of stage (b) beside the JSON) unless the switch
   says `off`, and `JsonRegistry` only then
   (`server/registry-dual.ts:248-255`, `server/thread-rows-switch.ts:20-26`).
   The section "Changes up to `68e42e6e61` (v0.1.198): the thread rows",
   point 8, has the switch.
3. **The doctor leaves a `registry.db` of a later release alone.** The check
   gives "ok" with "Written by a later release (schema N); this release
   leaves it alone and keeps rows off" when the `user_version` of the file is
   above 1 (`server/doctor/checks/registry-db.ts:48`). This adds to point 9
   of the section "the thread rows".
4. **Stored message rows are masked for the bot that wrote them**
   (`6a5d8a1370`, v0.1.198). `appendMessage` and `insertMessageAfter` give
   `redactBotAuthored` the bot id of a bot message: its `from.botId`, or
   else the bot of the thread (`server/store.ts:1122`, `:1144`).
   - A held value (a saved login or card value) that is kept for other bots
     stays as it is in the text of this bot. Bots that share a browser
     profile mask the values of each other (`shared/redact.ts:140-156`).
   - A message with no bot id (a person's message, or a bot message with no
     `from` and no bot of the thread) masks every held value
     (`shared/redact.ts:148-149`).
   - The patterns of key shapes are not scoped to a bot
     (`shared/redact.ts:159-175`).
   - So the text that `messages.db` keeps now depends on the bot of the
     message. A row written before v0.1.198 keeps its old mask.
5. **Two new JSON files in the data folder** (v0.1.198). Neither changes
   the data format: a new file needs no new format (`CONTRIBUTING.md:129-135`).
   - `bot-link-commands.json` (`2bd1249da9`): the places that the person
     lets run commands on this server or Cloud. The shape is
     `{ v: 1, places: { <8 hex key>: { at } } }`, written with
     `writeFileAtomic` and mode 0600. An empty list removes the file
     (`server/bot-link/link-grants.ts:14-16`, `:24-27`).
     - A file that does not parse, or that fails the schema, reads as no
       grants (`:20-22`). The next change writes the file from that empty
       list (`:34-39`). So a damaged file loses its grants. A lost grant
       turns a permission off, not on.
     - A failed write puts the list in memory back and throws (`:39`).
   - `skills-library/usage.json` (`00fe3defab`): the use count of each
     skill of the library, `{ version: 1, skills: { <name>: { uses,
     lastUsedAt?, lastBotId? } } }` (`server/skill-usage.ts:12-20`). The
     folder is `<data>/skills-library` (`server/skill-library.ts:222-224`).
     The file is written whole with `writeFileAtomic`, mode 0600, in a
     folder with mode 0700 (`server/skill-usage.ts:38-41`).
     - A missing file is an empty record (`:33`). A file that cannot be
       read or that fails the schema gives an error (`:28-36`), and
       `recordSkillUses` then writes nothing (`:51`). So the file is never
       written over, but no use is counted until a person repairs it.
6. **The routines store refuses a save while its file is unreadable.**
   `routines.json` has mode 0600 (`server/routines.ts:351`). When it cannot
   be read at start, the manager logs one line, keeps a copy aside, and
   runs no routine (`:357-362`). Each change then fails with status 503
   "Saved routines could not be read. Repair routines.json before changing
   them." (`:1493-1495`). The comment: "Saves are refused while unreadable,
   so an empty state never overwrites the file" (`:341`). The store keeps
   at most 2,000 runs (`MAX_RUNS`, `:312`).
7. **A queued room message answers with its stored queue time**
   (`8c372723c1`, v0.1.194). A room send that waits in the queue answers
   `at: queued.queuedAt` (`server/routes/channels.ts:528`, `:570`).
   `queueSteer` returns `{ id, queuedAt }` (`server/steer-queue.ts:120-123`,
   `:165`). So the time that the client shows is the time that the queue
   stores and that point 6 of the section "Changes up to `54a74441f`"
   puts back after a restart.
8. Section 5 of `changelog.md`:
   - "A file written over after a failed read": the new stores of
     v0.1.198 use two rules. `usage.json` and `routines.json` refuse to
     write. `bot-link-commands.json` writes over a damaged file (point 5).
   - "A secret or an access right in the wrong place": point 4 masks a
     held value only for the bots that may use it.
   - "One slow or stuck part blocks all the others": point 1 is the fix of
     v0.1.194 ("Servers with a long history of bot hand-offs start
     faster.").

One note was not applied: the no-downgrade rule of the server install is in
`electron/server-install.mjs`. A batch does not read `electron/`
(`MEMORY.md`, 2026-12-02).

## Changes up to `741b0e8684` (after v0.1.198)

Batch 24 reads three commits of `68e42e6e61..741b0e8684` (upstream main,
2026-12-07, after the tag v0.1.198, no release yet; (changed in v0.1.199)
the tag v0.1.199 has all three, see the section "Changes up to
`551b3a887f`"): `1796a926ac` (the step
rule against the last published release), `ae6bcd3537` (the load of a
`config.json` with bad values) and `6d20303b69` (an index of the owner of a
thread). It also applies the notes that batch 23 left for this file. Each
line number in this section is at `741b0e8684`. A mark "(changed after
v0.1.198)" in sections 1 to 9 points to this section.

1. **The data format did not change.** `DATA_FORMAT` is still
   `{ writes: 2, reads: 2 }`, and the released record is still
   `{ "version": "0.1.198", "writes": 2, "reads": 2 }`
   (`server/data-format-released.json:1-5`). No version commit is in the
   range.
2. **The release check now uses the last published release**
   (`1796a926ac`, #8849). Before, the workflow "Prepare next release"
   compared the new numbers only with the record of the last version bump.
   It read a published tag only when the record was `reads` 2 and `writes`
   1, and only the tag of the version before. Now:
   1. It asks for the list of releases and picks the highest tag
      `vX.Y.Z` that is not a draft and not a prerelease
      (`.github/workflows/prepare-release.yml:104`,
      `scripts/record-data-format.mjs:54-73`, `:94-101`).
   2. It reads `server/data-format.ts` of that tag and makes
      `{ version, writes, reads }` from it. If that file is not in the tag,
      it takes the tag's `server/data-format-released.json`
      (`prepare-release.yml:105-110`, `record-data-format.mjs:102-105`).
   3. It runs the script with `--published <file>`
      (`prepare-release.yml:111`). The script first applies the old one-time
      raise of `writes` from 1 to 2 (`enableLargeVaultWrites`, `:83-88`). Then
      `checkPublishedFormatStep` throws "Refusing release bump against last
      published release ..." when the numbers break the step rule. It throws
      before it writes a file (`:44-48`, `:116-118`).
   4. The record gets an optional field `published` with the version and
      the numbers of that release (`server/data-format.ts:112`,
      `record-data-format.mjs:75-81`). When the field is there,
      `server/data-format.test.ts:37-39` checks the record against it. At
      `741b0e8684` the record has no `published` field, because no version
      bump came after the commit. Since `e096d48b4c` (v0.1.199) it has one
      (point 1 of the section "Changes up to `551b3a887f`").
   - The step rule is now in two copies: `dataFormatStepProblem` in
     `server/data-format.ts:120-129`, and a copy in the script, "so
     prepare-release.yml runs without installing dependencies"
     (`record-data-format.mjs:26-41`). A test compares the two copies on
     seven cases (`scripts/testing/record-data-format.test.ts:56-68`).
   - A version bump by hand runs the script with no argument, so no check of
     the published release runs (`record-data-format.mjs:45`). The test of
     the server still compares the numbers with the record of the last bump.
   - The pages of the list are joined with a regular expression that turns
     `] [` into `,` (`record-data-format.mjs:98`). This can also change the
     text of a release note, but not a tag name (read in the code).
   - `CONTRIBUTING.md:165-174` now says that the rule is between published
     releases, "not merely the last version bump, since a bumped version can
     go unpublished". `CONTRIBUTING.md:152-163` replaces the list of formats
     that the Cloud Admin kept with the image labels and the health report
     of v0.1.196 (point 6 of the section "Changes up to `2bd09a761d`"). The
     Admin raises its highest known format only after a release that reads
     it has cleared its canary on the Clouds. The Admin is not in the
     clone. `CONTRIBUTING.md:181` still says "all of it format 1".
   - Why it matters: the design of Threads in SQLite names this change "A3"
     and says that 0.1.188, 0.1.189 and 0.1.191 "were bumped and never
     published" (`docs/design/threads-in-sqlite.md:1078-1082`). With the old
     check, a release could raise `writes` past a reader that no person ever
     got. The design plans A3 before the release that reads format 3
     (`:111-112`, `:1345`). Its line `:111-112` still says "not built".
3. **A `config.json` with bad values keeps the rest** (`ae6bcd3537`, #8587).
   The load drops each bad value, in memory only, and keeps the other
   settings (`server/stored-config.ts:68-113`, `:130-144`). A file that is
   not JSON or not an object still gives the defaults
   (`server/config.ts:668-679`). The save does not change: it reads the raw
   file, so a section that the save merges keeps the bad value on disk, but
   a save of the instances, or of a section that a save replaces whole,
   writes the value away (`server/config.ts:855-866`, `:925-935`). The
   full facts are in [`newer-config-unavailable.md`](newer-config-unavailable.md),
   section "Changes up to `741b0e8684` (after v0.1.198)". This changes
   section 3.11 item 3 and point 4 of section 8.
4. **An index of the owner of each thread** (`6d20303b69`, #8850).
   - `noteThreadActivity` runs at each message write
     (`server/store.ts:1088`, `:1134`, `:1154`, `:1204`, `:1231`). Before, it
     made one array of all bots and rooms and asked each one for the thread
     (point 3 of the section "Changes up to `2bd09a761d`"). Now it asks
     `threadOwners.visit` (`:546-553`).
   - `createThreadOwnerIndex` keeps a map from a thread id to the bot or
     room that holds it, with its place in the list, or to a list of such
     owners (`server/thread-lookup.ts:63-136`). It is a field of the `Store`
     (`server/store.ts:266`).
   - **Its life.** It is in memory only. Nothing saves it, and nothing builds
     it at start. After a restart it is empty, and the first lookup of each
     thread fills it. So it cannot disagree with `bots.json`,
     `groups.json` or `registry.db` after a restart.
   - **Its checks.** A remembered owner is used only when it is still at the
     same place in the same list and `taskIn` still finds the thread there
     (`thread-lookup.ts:78-104`). A new bots or rooms array, or a new length,
     clears the whole map (`:71-77`). The store makes a new array in some
     changes (`server/store.ts:876`, `:1366`, `:1398`, `:1418`).
   - **Its limits.** At 50,000 entries it clears the whole map (`:54`,
     `:133`). A miss asks every bot, then every room (`:106-122`). For a bot
     that does not hold the thread, `taskIn` reads its whole list
     (`:23-26`). So a miss reads every thread of every owner. A thread that
     no owner holds is not remembered, so each lookup of it is a full read
     (`:131`).
   - `taskIn` now also serves `activeTask`, `switchTask`, `switchGroupTask`
     and the revoke of a thread grant at load (`server/store.ts:1966-1969`,
     `:2180-2183`, `:968-970`, `:352`), and three room helpers
     (`server/group-task-state.ts:11`, `:15`, `:38`).
   - Still a full read: `workThread` (`server/store.ts:1975-1978`) and the
     count of busy threads (`server/thread-lookup.ts:34-38`).
   - The reference now has two caches of the owner of a thread, with two
     rules. `createThreadBotIndex` holds bots only and keeps the first owner
     (`server/thread-bot-index.ts:27-50`). `createThreadOwnerIndex` holds
     bots and rooms, and all owners. Both clear all at 50,000 entries
     (`thread-bot-index.ts:19`, `:45`).
   - The test counts the reads of each list, not the time: 10,000 lookups
     read at most 20,000 lists (`server/thread-lookup.test.ts:107-129`).
5. **Notes of batch 23 for this file, checked at `741b0e8684`.**
   - The text class of `server/bots-text.ts` is `RegistryText`
     (`server/bots-text.ts:150`), not `BotsText`. The files
     `server/bots-text.test.ts` and `server/bot-safety-digest.test.ts` exist.
     They were not read.
   - `server/save-batch.ts` (123 lines): `batchSaves` is at `:10-17`.
     `savesOpen()` is at `:26`, and the verifier of the rows waits on it
     (`server/registry-verify.ts:118`). A failed batched save writes one log
     line and keeps the change in memory (`writePending`, `:41-52`). The
     deferred delay is `min(1000, max(50, 10 × last write time))` ms
     (`:59-71`). The exit rule and its comment on a kill on Windows are at
     `:90-99`. A failed deferred save tries again each 1000 ms, up to 5
     times (`:119-122`).
   - `commitRegistryChange` is at `server/registry-save.ts:18-39`, with
     `touched` (`:24-25`). The copy for the rollback is `snapshot`
     (`:41-57`). The check of the named threads runs only under `VITEST` or
     `OMB_BOTS_SAVE_CHECK=1` (`:59`, `server/registry-store.ts:104`). The
     callers are `commitBotChange` and `commitGroupChange`
     (`server/store.ts:629`, `:633`).
   - The latest bot replies: `LATEST_SAID_BY_BOT_SQL` is at
     `server/message-db.ts:906-914`, and its ties on `rowid DESC` are at
     `:911` and `:914`. The notification log orders by `at DESC, rowid DESC`
     at `:306` and `:324`. The lines moved by +1 from `68e42e6e61`, because
     `3f823c0fb7` adds the optional field `pointedRefs` to the payload of a
     follow-up (`:221`). An optional field needs no new format.
   - The backup rule of the thread rows: `threadRowsFile` names
     `registry.db` and its `-wal`, `-shm` and `-journal`,
     `registry.generation`, `bots.before-rows.json`,
     `groups.before-rows.json` and `registry-backups`
     (`server/workspace-backup-policy.ts:54-57`). `setAsideRegistryCopy`
     names the copies that the server sets aside, for example
     `registry.db.damaged-` (`:61`). Most of these names are for later
     stages.
   - The design keeps the virtual column `routine_run_id` and its partial
     index (`docs/design/threads-in-sqlite.md:241`, `:251`, `:288`). Stage
     (b) built both (point 2 of the section "the thread rows").
6. **Other commits of the range that touch this file** (not read in full):
   - `2987e6967c` (#8856): the design of Threads in SQLite, version 5
     (1,569 lines, it was 1,056). It splits stage (c) into (c1), a compare at
     format 2/2, and (c2), the reader at `reads` 3. `user_version` becomes a
     ladder: 1 for stage (b), 2 for (c1), 3 for a flipped database
     (`docs/design/threads-in-sqlite.md:11-16`). It adds a release plan with
     gates (`:1481`). The `design:NN` cites of this file are at version 4
     (`2bd09a761d`) and are not mapped to version 5.
   - `acc5b71bd6`: the doctor sets mode 0600 on the mailbox store and its
     key too (`server/doctor/checks/secret-modes.ts`).
     [`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md)
     owns it.
   - `5fba4afc6a`: `workThread` also gives a thread that was archived when
     its result came back (`server/store.ts:1977`).
   - `4632e41b01`: a reload of `config.json` on `SIGHUP`. It uses the strict
     check of the reload.
7. Section 5 of `changelog.md`:
   - "One slow or stuck part blocks all the others": point 4 removes one
     more read of every thread from each message write. It is one more fix
     of this kind (v0.1.195, v0.1.196). The first lookup of each thread
     after a start, and each lookup of a thread that no owner holds, still
     read every thread.
   - "A file written over after a failed read": point 3 narrows the case of
     `config.json`. An instance that the load dropped is still deleted at
     the next save of an instance.
   - "State lost at a restart or a crash": the index of point 4 holds no
     state, so a restart cannot leave it wrong. Point 2 closes a path to a
     rollback onto a release that cannot read the data.

## Changes up to `551b3a887f` (v0.1.199 and after)

Batch 25 reads the commits of `741b0e8684..551b3a887f` (upstream main,
2026-12-08) that change this file: `aa5a77820f` and `13808e49bb` (stage
(c1) of Threads in SQLite), `e096d48b4c` (the release v0.1.199: the
`published` block and the ratchet tests), and the materialized readers of
`c4ec7ec5c6`. The tag v0.1.199 holds `aa5a77820f`, `13808e49bb` and
`c4ec7ec5c6`. It does not hold `551b3a887f`, which changes only the room
feed (`server/message-db-thread-summaries.ts`). All lines in this section
are at `551b3a887f`, unless a line says another commit.

1. **The data format stays 2/2, and the record now names the published
   release** (`e096d48b4c`).
   - `server/data-format-released.json` is now `{"version": "0.1.199",
     "writes": 2, "reads": 2, "published": {"version": "0.1.198",
     "writes": 2, "reads": 2}}`. This is the first record with the
     `published` field (point 2 of the section "Changes up to
     `741b0e8684`" said that no record had it).
   - `DATA_FORMAT` is still `{ writes: 2, reads: 2 }`
     (`server/data-format.ts:13`) (changed in v0.1.200: see point 1 of the section "Changes up to `3597bf62b6`"). The type of the field is at `:112-113`.
     `server/data-format.test.ts:36-39` checks the record against
     `published`. The test also looks for the strings
     `--select-published` and `--published` in the release workflow.
   - So stage (c1) needs no new format. A person can go back from 0.1.199
     to 0.1.198 and the marker does not stop the start. Point 5 says what
     0.1.198 then does with `registry.db`.
   - The file-size ratchet of the release
     (`scripts/testing/file-size-ratchet.test.ts`): `server/index.ts`
     goes from 15,150 to 14,915 lines. `server/store.ts` stays at 2,246
     and `server/config.ts` at 1,191. The route ratchet of `index.ts` goes
     from 79 to 73 for `path === "/` and from 22 to 8 for `path.match(`.
2. **`registry.db` has schema version 2** (`aa5a77820f`). This corrects
   point 2 of the section "Changes up to `68e42e6e61` (v0.1.198): the
   thread rows" (version 1) and the tables of 4.2 and 4.5.
   - `REGISTRY_DB_VERSION = 2` (`server/registry-db.ts:20`). The comment
     at `:19` gives the ladder: 1 is stage (b), 2 is stage (c1), 3 is a
     flipped folder.
   - The pragmas do not change (`server/registry-db.ts:24-32`):
     `busy_timeout` is still 100 ms.
   - The table `threads` gets seven virtual columns from the record:
     `order_at`, `archived_at`, `closed_at`, `deleted_at`, `pinned`,
     `opened_by` and `creation_key` (`server/registry-db.ts:43-50`). They
     have no type, and the table is not STRICT, "so an odd value inside a
     JSON record never refuses a row commit that the JSON file accepts"
     (`:34-35`).
   - Three new indexes (`server/registry-db.ts:54-57`): `threads_list`
     on `(owner_kind, owner_id, order_at DESC, seq)` for the rows that are
     not deleted, not archived and not from a routine run; `threads_opened_by`;
     and `threads_creation_key` on `(owner_kind, owner_id, creation_key)`.
     The last one is not UNIQUE, so two threads of one owner can have the
     same creation key in the rows.
   - Nothing reads the new columns yet. The reader is stage (c2), at
     `reads` 3. (changed in v0.1.200: the reader reads `deleted_at`, see
     point 5 of the section "Changes up to `3597bf62b6`".)
   - **The upgrade from version 1 drops all the rows.** A version-1 file
     is upgraded in one transaction: `DROP TABLE threads`, then the keys
     `backfill`, `identity.bots` and `identity.groups` are deleted from
     `registry_meta` (`server/registry-db.ts:102-116`). So the first start
     of 0.1.199 writes every row again, as a first backfill does. Before
     the upgrade, `openRegistryDb` refuses when the folder is flipped or
     when `bots.json` or `groups.json` cannot be read (`:92-101`). That
     refusal is a plain `Error`, so the rows go to `failed` and try again
     with the backoff of point 6.
   - A file with a higher version still throws `RegistryDbVersionError`,
     and the rows stay off for the run (`server/registry-db.ts:68-74`,
     `:90`, `server/registry-rows.ts:263`).
3. **A damaged `registry.db` is moved aside, not deleted.** This corrects
   point 6 of the section "the thread rows" ("removed and made again") and
   the 4.2 table.
   - `moveDamagedRegistryDb` renames the file to
     `registry.db.damaged-<ms>`, with `-<n>` when that name is taken, and
     removes the WAL and SHM sidecars (`server/registry-db.ts:136-150`).
     Its doc comment says "never deleting it". The detection is unchanged:
     SQLite codes 11 and 26 (`:154-158`).
   - Nothing prunes the `registry.db.damaged-*` copies. Each damage leaves
     one more full copy of the threads in the data folder. The workspace
     backup sets them aside (`server/workspace-backup-policy.ts:61`; `:62`
     at `3597bf62b6`, which also sets aside `*.aside-*` and `*.placing-*`).
   - The doctor check: when the file is damaged and `mayDiscardRows` is
     false, the finding is a problem with `fixable: false`, and the fix
     refuses with "Left registry.db alone..."
     (`server/doctor/checks/registry-db.ts`).
4. **The state of the folder fences every path that can discard rows**
   (`13808e49bb`, new file `server/registry-state.ts`, 133 lines).
   - `inspectRegistryDb` opens `registry.db` read-only, with a timeout of
     100 ms, and reads `user_version` and `layout`
     (`server/registry-state.ts:36-63`). A file that it cannot read gives
     "unreadable".
   - `inspectRegistryFiles` reads `bots.json` and `groups.json` whole with
     `readFileSync` and gives each to `JSON.parse`. It looks for a record
     with `threadsIn` (`server/registry-state.ts:66-99`). A DM room does
     not count.
   - `folderState` says that the folder is flipped when `user_version` is
     3 or more (changed in v0.1.200: see point 4 of the section "Changes up to `3597bf62b6`"), when `layout` is not `"json"`, or when a record has
     `threadsIn` (`server/registry-state.ts:103-115`). `mayDiscardRows`
     is false for a flipped folder and for files that cannot be read
     (`:121-133`).
   - The fences in `server/registry-rows.ts`: the delete of an owner in a
     flush (`:298-299`), the open (`:486-493`), the check of `layout` in a
     rebuild (`:523-524`), the clear of a fresh backfill (`:554-555`), the
     delete of owners that are in neither file (`:580`, which now also
     needs `held.size > 0`), the repair (`:611-612`), the same-file check
     (`:676-678`), the reset (`:694-702`) and the failure path
     (`:711-716`). Each one leaves the rows in place: it skips the delete, or
     it stops the rows with a reason.
   - The switch of the rows reads the folder state first. In a flipped
     folder it always gives `shadow`, with the source "flipped folder". It
     ignores `OMB_THREAD_ROWS=off` with one log line and ignores the remote
     `rowsOff` flag (`server/thread-rows-switch.ts`).
   - **`folderState` parses both JSON files in full each time it runs,
     on the event loop.** It runs at the start (`server/registry-dual.ts:287`),
     at each refresh of the hourly flag (`:313`), at each Cloud health
     report (`:340`, called from `server/cloud-health.ts:372`), and in a
     flush that deletes an owner (`server/registry-rows.ts:299`). On a
     large `bots.json` each of these calls blocks the server for the time
     of one full parse. Stage (b) took care to never give the whole file to
     one `JSON.parse` (point 4 of the section "the thread rows").
5. **What 0.1.198 does with a version-2 file** (read at `v0.1.198`).
   0.1.198 has `REGISTRY_DB_VERSION = 1`. It throws
   `RegistryDbVersionError` for a higher version, and the rows stay `off`
   for the run. The file is not touched (`server/registry-db.ts:3-4`,
   `:72` and `server/registry-rows.ts:257`, both at `v0.1.198`). Its doctor
   check does not remove a file of a higher version. So a person who goes
   back to 0.1.198 keeps `registry.db`. When 0.1.199 starts again, the
   stored identity of each file that 0.1.198 wrote does not match, and
   those owners are compared and written again. The design names this
   rollback (`docs/design/threads-in-sqlite.md:722`).
6. **The load-compare at start** (`aa5a77820f`, new file
   `server/registry-load-compare.ts`, 219 lines).
   - It runs once, before the first rebuild, on the text that the server
     loaded (`server/registry-rows.ts:531-552`,
     `server/registry-load-compare.ts:88-219`). Its result is `clean`,
     `behind`, `wrong` or `skipped`. `behind` is given only when no file
     matched its stored identity (`:110-111`).
   - A file that is `wrong` is not trusted, and its owners are written
     again (`server/registry-rows.ts:558`).
   - It yields once for each owner (`server/registry-load-compare.ts:199`),
     not each 5 ms as the rest of the rows do (`server/registry-rows.ts:198`).
     It also gives each task to `JSON.parse` (`:42`). So one bot with ten
     thousand threads is one step that the event loop cannot break.
   - It compares the list order with the JSON as it was read
     (`server/registry-load-compare.ts:187-197`), not with memory as the
     design says. It skips a thread id that two owners hold
     (`:122-130`, `:181`, `:189`).
   - The loop of a non-damaged failure is still there: the failure path
     calls `onSettled`, which queues the next flush
     (`server/registry-rows.ts:708-724`, the call at `:723`). The stop with
     the retry backoff starts at `:733`, and its delay is at `:750`.
7. **`registry-history.json` holds what the flip needs** (`aa5a77820f`,
   new file `server/registry-history.ts`, 277 lines). This corrects point 7
   of the section "the thread rows": `flip_blocked` is no longer written to
   `registry_meta`. The verifier now records its pass in the history file
   (`server/registry-verify.ts`).
   - The limits (`server/registry-history.ts:11-15`): 30 starts, 14 days of
     verifier passes, 3 clean starts and 7 days before a block ends.
   - `recordRegistryStart` adds the start and its load-compare counts. A
     `wrong` result sets `flipBlocked` and sets the clean count to 0. A
     `clean` result adds 1 and ends the block after 3 clean starts and 7
     days (`server/registry-history.ts:157-196`). A `behind` or `skipped`
     start does not set the count to 0. So the 3 clean starts need not be
     "in a row", as the design says (`docs/design/threads-in-sqlite.md:973`).
   - `recordRegistryVerifyPass` reads, changes and writes the file for each
     pass (`server/registry-history.ts:199-225`). `markRegistryCleanStop`
     marks a clean stop (`:228-233`, called at close from
     `server/registry-dual.ts:168`). `summarizeRegistryHistory` gives the
     counts to the health report (`:244-277`).
   - **A backup marks a clean stop while the server runs** (on a folder
     that is not flipped only, see "Changes up to `3597bf62b6`"). The
     maintenance flush of a workspace backup calls `closeThreadRows()`
     (`server/index.ts:11873`). That calls `close()` of the registry, and
     `close()` calls `markRegistryCleanStop` when `started` is true
     (`server/registry-dual.ts:161-169`, `:322-324`). `close()` does not set
     `started` to false. The next save opens the rows again, but the
     load-compare and its start record run only once for each registry
     object (`loadCompareRan`, `server/registry-rows.ts:531-532`,
     `recordRegistryStart` from `server/registry-dual.ts:74-75`). So
     `lastCleanStop` stays true. If the server crashes later in the same
     run, the next start records `cleanStop: true`
     (`server/registry-history.ts:163-170`). This is an inference from the
     code: no test covers it. The C-server reader of batch 25 found it
     (proposal P1744 in [`composition-root`](../../plan/composition-root.md)).
   - The write is atomic, mode 0600, not durable, and a failure is ignored
     (`server/registry-history.ts:135-141`).
   - **A history file that cannot be read is written over.**
     `readRegistryHistory` gives an empty history (`flipBlocked` false) when
     the file is not valid JSON, cannot be read, or has a `v` that is not 1.
     It writes no log line (`server/registry-history.ts:112-133`). The next
     start or verifier pass writes that empty history over the file. So a
     damaged file loses the block that a `wrong` result set, and the 7-day
     wait. The flip (stage d) is not built, so no flip can follow yet.
   - The workspace backup leaves the file out
     (`server/workspace-backup-policy.ts:56`).
   - The health report gets the layout and a summary of the history
     (`server/registry-dual.ts:340`).
8. **The raw text of `bots.json` stays in memory for the whole run.**
   `DualRegistry` keeps `initialLoadedRaw` and `initialLoadedTexts`
   (`server/registry-dual.ts:47-48`). The raw text is set at `:86` and
   `:98`, and the split text at `:249`, for the load-compare. Nothing
   clears them after the compare. `JsonRegistry` lets go of its own
   `loaded` text after the first write
   (`server/registry-store.ts:169`), and the design says that the text is
   let go of (`docs/design/threads-in-sqlite.md:675-677`).
9. **The readers of a flipped folder materialize the threads from the
   rows** (`c4ec7ec5c6`, `server/registry-folder.ts`, 187 lines; only this
   part was read).
   - `readRegistryFolder` fills the threads of a record from `registry.db`
     only when a record has `threadsIn` or the database is flipped, and it
     removes `threadsIn` from the result. `loadRowsByOwner` opens the
     database read-only with a timeout of 5,000 ms and reads
     `ORDER BY owner_id, seq` (changed in v0.1.200: see point 5 of the section "Changes up to `3597bf62b6`"). `dbIsFlipped` gives false when it cannot
     read the file.
   - The fast path of `text()` opens `registry.db` again for each part
     that is not cached.
   - New: `materialized()` and `materializedRegistryRecords`. The
     workspace backup writes the threads inline through `inlineRegistry`.
   - The rest of `c4ec7ec5c6` (the Cloud backup stage,
     `server/cloud-backup-stage.ts`) was not read.
10. **The design does not change in the range.** Its release table still
    gives (c1) as "next" at 2/2 and A3 and A4 as "not built"
    (`docs/design/threads-in-sqlite.md:104-112`). A3 shipped in
    `1796a926ac` (point 2 of the section "Changes up to `741b0e8684`").
11. **The lines of `server/index.ts` moved.** `2501e7f04d` moved about 300
    lines of routes to `server/routes/`, and `897e11112c`, `bfefcb28e6`
    and others changed the file. A cite labelled at `741b0e8684` maps as
    follows: lines 477 to 12,342 move up 1; lines 12,343 to about 14,184
    move down 53; after that, map by the text. A cite labelled at an older
    commit was checked by its text. The anchors at `551b3a887f`:

    | Text | At `741b0e8684` | At `551b3a887f` |
    |---|---|---|
    | `dataFormatAtStart("check", ...)` | `:659` | `:658` |
    | the data-folder lease | `:661` | `:660` |
    | `dataFormatAtStart("stamp", ...)`, `doctorAtStart` | `:671` | `:670` |
    | `const cfg = loadConfig()` | `:777` | `:776` |
    | `await registry.load(providerConfigs(), ...)` | `:1396` | `:1395` |
    | `function threadBusy` | `:2178` | `:2177` |
    | `function botAtThreadCapacity` | `:2187` | `:2186` |
    | `function canAdmitDirectTurn` | `:2197` | `:2196` |
    | the data tools of a turn (`dataEngine.installed()`) | `:2370` | `:2369` |
    | `async function refreshUnsetModelSelections` | `:2482` | `:2481` |
    | `const testedAi = createTestedAi` | `:2727` | `:2726` |
    | `const store = new Store(` | `:2732` | `:2731` |
    | `testedAi.seed(` | `:2811` | `:2810` |
    | `const handedLines` | `:3844` | `:3843` |
    | `function startTurn` (`batchSaves`) | `:7387` | `:7386` |
    | `... is unavailable — pick another model` | `:7489` | `:7488` |
    | "The backup AI is unavailable." | `:8424` | `:8423` |
    | `` `${bot.name}'s model is unavailable` `` | `:9500` | `:9499` |
    | `persistProviderInstance` (`replaceInstances: true` at `:11739` at `551b3a887f`) | `:11738-11750` | `:11737-11749` (`:11739`) |
    | `changedInstanceIds` in the reload of instances | `:11772` | `:11771` |
    | the maintenance flush: `closeMessageDb(); closeThreadRows()` | `:11874` | `:11873` |
    | the attachment-name wait (`attachmentNamesReady()`) | `:12507` | `:12560` |
    | the data tools list (`isDataToolsList`) | `:12914` | `:12967` |
    | `GET /api/internal/session-search` | `:13284` | `:13337` |
    | `startThreadRows()` at the listen line | `:15017` | `:14782` |
    | the stop: `flushLaterSaves(); closeMessageDb(); closeThreadRows()` | `:15133` | `:14898` |

    `replaceInstances: true` is now at one place only (`:11739`). Each cite
    of this file that names `replaceInstances` at `server/index.ts:11799`
    or `:11738-11750` points there.
12. Section 5 of `changelog.md`:
    - "A file written over after a failed read": point 7. A damaged
      `registry-history.json` reads as empty and the next write puts the
      empty history over it.
    - "One slow or stuck part blocks all the others": the full parse of
      point 4 at each health report and flag refresh, and the steps of one
      owner of point 6.
    - "Memory and the number of processes": the raw text of point 8, and
      the copies of point 3 that are never pruned.
    - "State lost at a restart or a crash": point 2. The first start of
      0.1.199 writes all rows again. The JSON is still the truth, so no
      thread is lost.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

Batch 26 reads the commits of `551b3a887f..3597bf62b6` (upstream main,
2026-12-10) that change this file: `fc7eb31a5b` (stage (c2) of Threads in
SQLite: the reader of a flipped folder, the stop of a start and its
recovery choices, and `reads` 3), `eaf93fb281` (the server part of the
recovery page of the desktop), and the two release commits `8d0fccd921`
(v0.1.200) and `cc4c43608d` (v0.1.201). The tag v0.1.200 is `a475ee0999`.
It holds `fc7eb31a5b` and `eaf93fb281` (`git merge-base --is-ancestor`).
All lines in this section are at `3597bf62b6`, unless a line names another
commit. A mark "(changed in v0.1.200)" in the older text points here. The
command-line program of the reference is written `<cli>`, and its product
name in a message is written `<product>`.

1. **The data format is now `writes` 2 and `reads` 3** (`fc7eb31a5b`).
   - `DATA_FORMAT = { writes: 2, reads: 3 }`
     (`server/data-format.ts:15`). This is the first step of the
     two-release rule for format 3 (section 3.4): the release that can
     read the new format.
   - **The record of v0.1.200 is behind its code.** The release commit
     `8d0fccd921` came before `fc7eb31a5b`. So the tag v0.1.200 reads 3,
     but its `server/data-format-released.json` says `{"version":
     "0.1.200", "writes": 2, "reads": 2, "published": {"version":
     "0.1.199", "writes": 2, "reads": 2}}` (at `a475ee0999`). The record
     of v0.1.201 (`cc4c43608d`) is correct: `{"version": "0.1.201",
     "writes": 2, "reads": 3, "published": {"version": "0.1.200",
     "writes": 2, "reads": 3}}` (`server/data-format-released.json:1-10`).
     The step rule accepts both records: `reads` goes up by one
     (`server/data-format.ts:129`).
   - So v0.1.200 is the first release that can read format 3. No release
     writes format 3 yet.
   - **But the marker can already say 3.** At the stamp, a folder that is
     flipped and has a marker below 3 gets the marker 3 again
     (`server/data-format.ts:146-153`). Only a flipped folder gets it
     (point 3).
   - Going back: v0.1.199 (`reads` 2) refuses a folder with marker 3, with
     the line of section 3.2 point 5. A folder that is not flipped keeps
     marker 2, so a person can still go back from 0.1.201 to 0.1.199.
2. **No release flips a folder yet, so the flipped code is not live.**
   - "This release flips nothing and finishes no flip"
     (`server/registry-flipping.ts:2`). The flipped registry never makes
     `registry.db` (`server/registry-flipped-open.ts:1-2`, `:62-64`).
     Nothing makes the saved copies in `registry-backups/` before the flip
     release (`server/registry-recovery.ts:51-53`).
   - A flipped folder comes only from a later release (the flip, stage d)
     after a person goes back to 0.1.200 or 0.1.201, or by hand, as the
     tests do (`server/testing/flipped-folder.ts`).
   - So points 3 to 9 describe code that waits for the flip. The problems
     in them do not yet occur on a real install.
3. **The stamp settles a flip that did not finish**
   (`server/data-format.ts:138-161`, new file
   `server/registry-flipping.ts`, 87 lines).
   - After `stampDataFormat`, `dataFormatAtStart` reads the marker again.
     When it is below 3, `settleFlippingAtStart` can give the folder back
     to the JSON (`server/data-format.ts:146-148`).
   - All these conditions must be true for that hand-back
     (`server/registry-flipping.ts:25-48`): the marker file is below 3;
     `layout` is `"flipping"`; both files parse, every record has its
     threads inline and none has `threadsIn`; the `flip` row has hashes
     and no `marker`; and the hash of one file is not the hash in the
     `flip` row (an older release saved the file).
   - Then one transaction deletes the meta keys `flip`, `undo`,
     `history.*`, `identity.*` and `backfill`, sets `layout` to `json` and
     `user_version` to 2 (`server/registry-flipping.ts:49-58`). The marker
     stays 2. Any doubt or error leaves the folder flipped (`:61-63`).
   - Else, when `folderState` says that the folder is flipped, the marker
     is stamped 3 when it is below 3 (`server/data-format.ts:149-152`),
     and `commitFlipMarker` writes `marker: true` into the `flip` row
     (`server/registry-flipping.ts:71-87`). This corrects the note of
     batch 25 that no code writes the flip marker.
   - **One more full parse at each start.** `folderState` now also runs
     in the stamp (`server/data-format.ts:148`), for each folder that is
     not given back, flipped or not. It parses `bots.json` and
     `groups.json` in full (point 4 of the section "Changes up to
     `551b3a887f`"). The call in `createRegistry` was there before; it is
     now at `server/registry-dual.ts:292` (was `:287`). The other calls
     are at `:322` (the flag refresh) and `:350` (the health report).
4. **`folderState` changed** (`server/registry-state.ts:92-95`,
   `:107-120`). This corrects point 4 of the section "Changes up to
   `551b3a887f`".
   - A record counts as flipped only when `threadsIn` is an object with a
     number `generation` (`:94-95`). `null` or `{}` do not count.
     `server/cloud-backup-stage.ts:141-143` reads the field in the same
     way now.
   - The test of `user_version` is now `=== 3`, and it comes last
     (`:116-118`). It was `>= 3`, first. A database of version 4 is not
     flipped by its version alone. The flipped open refuses it as
     `db_newer_version` (`server/registry-flipped-open.ts:77-79`).
5. **The registry of a flipped folder** (new class `FlippedRegistry`,
   `server/registry-flipped.ts`, 604 lines, with
   `server/registry-flipped-io.ts`, `-load.ts`, `-open.ts` and `-plan.ts`).
   - **The choice.** `createRegistry` gives a flipped folder a
     `FlippedRegistry`. It does not read `OMB_THREAD_ROWS` or the remote
     flag for it (`server/registry-dual.ts:286-299`). The health report
     gives `mode: "flipped"` with the counts of
     `server/registry-flipped-io.ts:66-79` (`server/registry-dual.ts:352-353`).
   - **The open.** It never makes the file: a missing file stops the start
     as `db_missing` (`server/registry-flipped-open.ts:62-64`). Each open
     runs `PRAGMA quick_check(1)` (`:47-58`, `server/registry-db.ts:126-129`).
     A lock is tried 12 times, with a pause of 250 ms by `Atomics.wait`
     between the tries (`server/registry-flipped-open.ts:27-29`, `:66-74`).
     A version above 3 stops as `db_newer_version`, and a layout that is
     not `rows` or `flipping` stops as `db_not_flipped` (`:76-83`).
   - **The pragmas** (`server/registry-flipped-io.ts:15-25`):
     `busy_timeout` 250 ms, WAL, `synchronous = FULL`, `fullfsync`,
     `checkpoint_fullfsync`, `journal_size_limit` 16 MiB and
     `wal_autocheckpoint = 0`. A PASSIVE checkpoint runs each 30 s when
     the log is above 1 MB and no commit came in the last second. It runs
     at once when the log reaches 16 MB, checked each 64 commits
     (`server/registry-flipped.ts:30-32`, `:361`, `:556-561`).
   - **The load.** Before either load writes, both files are checked
     (`server/registry-flipped-load.ts:109-133`,
     `server/registry-flipped.ts:139`). The records come from the file, and
     the threads from the rows that are not deleted
     (`server/registry-flipped-load.ts:156-198`). Threads that an older
     release wrote inline and that have no row are added in one
     transaction (`:72-101`). A file whose hash is not in the history is
     copied to `<file>.unaccepted-<ms>`, one copy for each content
     (`server/registry-aside.ts:59-77`,
     `server/registry-flipped-load.ts:200-209`).
   - **The save** (`server/registry-flipped.ts:310-362`): `BEGIN
     IMMEDIATE`; the generation goes up by one inside the transaction
     (`server/registry-flipped-open.ts:98-103`); the rows, the pending hash
     of each changed file and the `undo` record; `COMMIT`. Then
     `registry.generation` is written. Then each changed file is renamed
     into place and its folder is synced
     (`server/registry-flipped-io.ts:196-203`). Then a second commit
     accepts the hashes (`server/registry-flipped.ts:479-494`). A failed
     rename is put back by a compensating commit (`:427-460`,
     `server/registry-flipped-open.ts:107-134`). An `undo` that a crash
     left is settled at the next open (`:146-169`).
   - **A thread change writes rows only.** A bot record leaves out
     `resumeCursors`, `rewound`, `pinnedMessageId` and `unread`, so a turn
     does not write `bots.json` again
     (`server/registry-flipped-io.ts:32`, `:182-186`).
   - **Delete.** A deleted thread keeps its row with `deletedAt`
     (`server/registry-flipped.ts:371`, `:391`). Only an owner that a
     person deleted loses its rows, under a tombstone (`:396-406`). An
     owner that leaves the list in another way keeps its rows, and they
     are counted as `orphanOwners` (`:397-400`,
     `server/registry-flipped-load.ts:214-218`).
   - **`registry.generation`**: one line of 192 bytes, written in place,
     mode 0600, with a SHA-256 sum (`server/registry-generation.ts:11-12`,
     `:27-33`, `:49-67`). It is synced only when a permission field
     changed (`server/registry-flipped.ts:350`). A file with a higher
     generation than the database stops the start as `newer_generation`
     (`:103-109`).
   - `loadRowsByOwner` of the materialized reader now skips rows with
     `deletedAt` (`server/registry-folder.ts:55`). This corrects point 9 of
     the section "Changes up to `551b3a887f`". A thread page reads a kept,
     deleted row as deleted after a restart
     (`server/host/thread-pages-host.ts:31-32`,
     `server/registry-flipped.ts:565-572`).
   - A batched save that fails keeps the change in memory only. The next
     save of the file writes it (`server/registry-flipped.ts:241-247`). A
     crash before that save loses it, as in the JSON layout.
6. **A start that cannot load a flipped folder stops** (new files
   `server/registry-stop.ts`, 196 lines, `server/registry-start.ts`, 64
   lines, `server/registry-recovery.ts`, 313 lines,
   `server/registry-aside.ts`, 89 lines).
   - The main store opens through `openStoreOrStop`
     (`server/index.ts:2739`, `server/registry-start.ts:43-64`). The Store
     lets a `RegistryLoadError` through, and any other load error still
     gives an empty list (`server/registry-stop.ts:62-70`,
     `server/store.ts:291-294`).
   - Two kinds of stop (`server/registry-stop.ts:19-41`): exit 74, "try
     again" (busy, read only, no space, unexpected), and exit 78, "a
     person must choose" (`records_unreadable`, `db_missing`,
     `db_damaged`, `db_newer_version`, `db_not_flipped`,
     `missing_active_thread`, `newer_record`, `newer_generation`). An
     unexpected error on three starts in a row exits 78.
   - Each stop writes `registry-stop.json`, atomic, mode 0600
     (`server/registry-stop.ts:120-122`). The same stop keeps its record
     and id, so a loop of restarts writes nothing new (`:127-151`).
   - The five choices are `put-back`, `restore-copy`, `before-rows`,
     `take-inline` and `keep-rows` (`server/registry-stop.ts:23`). A
     choice is applied only against the stop id that offers it, is marked
     as started first, and is cleared last
     (`server/registry-recovery.ts:250-278`). A choice moves files aside
     as `<name>.aside-<ms>` and never deletes them
     (`server/registry-aside.ts:17-50`). Nothing prunes these copies.
   - **A stop record that cannot be read is written over.**
     `readRegistryStop` gives `null` for a file that does not parse or has
     an unknown reason (`server/registry-stop.ts:94-117`). The next stop
     then writes a new record over it (`:127-151`). If the damaged record
     held a started choice, the next start does not finish it
     (`server/registry-recovery.ts:292-294`).
7. **The desktop sends one choice in the environment** (`eaf93fb281`, new
   file `server/registry-recovery-env.ts`, 53 lines).
   - `OMB_REGISTRY_RECOVERY=<choice>:<stop id>` is read and removed from
     `process.env` when the module loads (`:13-19`), so no child process
     gets it. It is applied once, before the store opens
     (`:49-53`, `server/registry-start.ts:46`), and only when the id is the
     id of the stop on disk and the stop offers the choice (`:29-32`).
   - A choice that fails is written into the record as `failed`, for the
     page (`server/registry-recovery-env.ts:40-43`,
     `server/registry-stop.ts:88-89`).
8. **The doctor has a choice of a person** (`fc7eb31a5b`).
   - `<cli> doctor --data --recover registry-<choice>` applies only that
     choice, under the lease of the folder (`server/doctor/command.ts`,
     `server/doctor/checks/registry-stop.ts:57-65`). With `--recover`, no
     safe fix runs.
   - The doctor has 11 checks now: `registryStopCheck` comes after
     `registryDbCheck` (`server/doctor/run.ts:27`). Section 3.5 lists
     the older checks.
9. **Service units do not restart a stop that needs a person.**
   - The systemd units have `RestartPreventExitStatus=78`
     (`server/service-unit.ts:55`, `server/fleet.ts:166`,
     `deploy/podman/install.sh:506`,
     `electron/server-install-plan.mjs:447`).
   - **The macOS unit has no such rule.** On `darwin`, the service is a
     launchd plist (`server/service-cli.ts:90`) with `KeepAlive` true
     (`server/service-unit.ts:100-101`). So launchd starts a stopped
     server again and again. Each start finds the same record and writes
     nothing new, but the loop continues.
   - The workspace backup leaves out `registry-stop.json`
     (`server/workspace-backup-policy.ts:56`) and the files `*.aside-*`
     and `*.placing-*` (`:62`).
10. **The lines of `server/index.ts` moved.** The anchors of point 11 of
    the section "Changes up to `551b3a887f`", at `3597bf62b6`:

    | Text | At `551b3a887f` | At `3597bf62b6` |
    |---|---|---|
    | `dataFormatAtStart("check", ...)` | `:658` | `:663` |
    | the data-folder lease | `:660` | `:665` |
    | `dataFormatAtStart("stamp", ...)`, `doctorAtStart` | `:670` | `:675` |
    | `const cfg = loadConfig()` | `:776` | `:780` |
    | `await registry.load(providerConfigs(), ...)` | `:1395` | `:1399` |
    | `function threadBusy` | `:2177` | `:2184` |
    | `function botAtThreadCapacity` | `:2186` | `:2193` |
    | `function canAdmitDirectTurn` | `:2196` | `:2203` |
    | the data tools of a turn (`dataEngine.installed()`) | `:2369` | `:2377` |
    | `async function refreshUnsetModelSelections` | `:2481` | `:2489` |
    | `const testedAi = createTestedAi` | `:2726` | `:2734` |
    | `const store = new Store(` | `:2731` | `:2739`, now `openStoreOrStop(DATA_DIR, () => new Store(` |
    | `testedAi.seed(` (the line with `store.needsSeed()`) | `:2810` | `:2821` |
    | `const handedLines` | `:3843` | `:3854` |
    | `function startTurn` (`batchSaves`) | `:7386` | `:7376` |
    | `... is unavailable — pick another model` | `:7488` | `:7478` |
    | "The backup AI is unavailable." | `:8423` | `:8412` |
    | `` `${bot.name}'s model is unavailable` `` | `:9499` | `:9495` |
    | `persistProviderInstance` | `:11737-11749` | `:11717-11729` (`replaceInstances: true` at `:11719`) |
    | `changedInstanceIds` in the reload of instances | `:11771` | `:11751` |
    | the maintenance flush: `closeMessageDb(); closeThreadRows()` | `:11873` | `:11853` |
    | the attachment-name wait (`attachmentNamesReady()`) | `:12560` | `:12546` |
    | the data tools list (`isDataToolsList`) | `:12967` | `:12924` |
    | `GET /api/internal/session-search` | `:13337` | `:13294` |
    | `startThreadRows()` at the listen line | `:14782` | `:14755` |
    | the stop: `flushLaterSaves(); closeMessageDb(); closeThreadRows()` | `:14898` | `:14871` |

    The file-size ratchet of the two releases: `server/index.ts` goes from
    14,915 to 14,888 lines, and `server/store.ts` from 2,246 to 2,240
    (`scripts/testing/file-size-ratchet.test.ts:19`, `:22`).
11. **Files of other commits in the data folder** (notes of batch 26,
    checked at `3597bf62b6`).
    - `cloud-limits.json`: `{ v: 1, turnCap? }`, atomic, mode 0600
      (`server/host/cloud-turn-cap.ts:288`). It is read only when `v` is
      1, else the default applies (`:235-242`). The workspace backup leaves
      it out (`server/workspace-backup.ts:43`).
    - `prepared-threads.json`: the blank conversations made ahead
      (`server/index.ts:1659`). Mode 0600, not durable, and a failed write
      is ignored (`server/prepared-threads.ts:28-31`). A thread that is
      being removed counts as "unlisted" (`:32`, `:41-44`, `:59-62`).
    - The runtime store keeps one prepared statement for each shape of the
      `all` query (`server/runtime/store.ts:249-252`, used at `:346`).
12. Section 5 of `changelog.md`:
    - "State lost at a restart or a crash": a batched save that fails
      (point 5). The rows commit with `synchronous = FULL`, so a commit
      that returned is kept.
    - "A file written over after a failed read": `registry-stop.json`
      (point 6).
    - "One slow or stuck part blocks all the others": the one more full
      parse at each start (point 3). The open of a flipped database waits
      on the event loop: up to 12 tries of 250 ms each with a pause of
      250 ms between them (point 5). This is not only at the first start.
      The maintenance flush closes the database (`server/index.ts:11853`,
      `server/registry-dual.ts:331-334`), and `close()` first runs the
      whole pass in the same call (`server/registry-flipped.ts:593`). The
      next save opens the database again through the same path, with the
      `quick_check` and the waits (`server/registry-flipped.ts:91-94`).
      The first open also counts the transcripts with no row by `SELECT
      DISTINCT thread_id FROM messages` (`server/registry-flipped-io.ts:238-255`,
      called at `server/registry-flipped.ts:113`).
    - "Process control on Windows": the folder sync after a rename is not
      done on Windows (`server/registry-flipped-io.ts:196-203`,
      `server/registry-generation.ts:64-67`). The hash history covers a
      rename that a power cut undid. The launchd loop of point 9 is on
      macOS.
    - "A secret or an access right in the wrong place": no secret is in
      the new files. The stop record holds no data of a person
      (`server/registry-stop.ts:8-10`). Only three fields of a permission
      (`approvalMode`, `autoApprove`, `alwaysAllow`) make the write of
      `registry.generation` synced (`server/registry-flipped-io.ts:29`,
      `:206-219`). The other safety fields of a bot or a thread
      (`server/bot-safety-digest.ts:7-15`), for example the `private` or
      `shared` field of a thread, get a write that is not synced. The
      deletion of an owner also makes it synced
      (`server/registry-flipped.ts:405`). The rows themselves are synced. A
      record change also renames `bots.json` with a folder sync, and the
      record carries its generation. Evidence 3 still stops a restored
      copy whose generation is below the last write of
      `registry.generation` that reached the disk. So the gap is small: a
      thread-only change, a power cut that loses the unsynced writes, and
      then a restored copy of `registry.db` from inside that window of
      lost writes. A new fact for P1534 of the plan.

### From other readers of this group (batch 26)

The lead checked each of these facts at `3597bf62b6`.

- **The table `thread_purges` is in `messages.db`** (`2a11ff3dfe`). It
  has the columns `thread_id`, `requested_at` and `attempts`
  (`server/thread-purges.ts:14-21`). The message database makes it at
  each open (`server/message-db.ts:104`) and does not change
  `user_version`. Nothing writes or reads a row yet, and a delete still
  removes the whole transcript in one transaction
  (`server/thread-purges.ts:4-7`). An older release that opens the file
  ignores the table. `threads.md` gives the list rule of that commit.
- **The schema of the notification log moved** to
  `server/message-db-notification-schema.ts:5` (`ensureNotificationLog`).
  `server/message-db.ts:103` calls it. The table is the same.
- **The change `thread.deleted` can name its bot** with the optional
  field `botId` (`server/store.ts:132`). The field is absent for a room
  thread and when the whole bot went.
- **A flipped registry marks no clean stop at its close.**
  `FlippedRegistry.close()` runs the owed whole pass, makes a passive
  checkpoint and closes the database (`server/registry-flipped.ts:590-603`).
  It does not call `markRegistryCleanStop`. The dual registry does
  (`server/registry-dual.ts:162-169`). So the clean-stop count of
  `registry-history.json` grows only on a folder that is not flipped.
  The point "A backup marks a clean stop while the server runs" (section
  "Changes up to `551b3a887f`") is true only for the dual registry.

### Notes of the team worktree (catch-up after batch 26)

The store worktree checked each of these facts at `3597bf62b6`.

- **`threadSafetyPart` is a third hand copy of the seven thread fields**
  (`fc7eb31a5b`).
  - The function gives the safety part of one thread. It gives `undefined`
    when the thread has none of the seven fields
    (`server/bot-safety-digest.ts:80-97`).
  - Its check names the seven fields by hand (`:81-89`). Its loop then
    reads the list `THREAD_SAFETY_FIELDS` (`:91-95`).
  - Only the flipped registry uses it, for bots
    (`server/registry-flipped.ts:39`, `:266`,
    `server/registry-flipped-load.ts:196`). A narrowed save also writes a
    thread that it did not name when the safety part of that thread moved
    (`server/registry-flipped-plan.ts:47-49`, `:87`, `:130`).
  - No test names `threadSafetyPart`. A search of the tests
    `server/registry-c2-*.test.ts` finds no "safety".
  - Inferred, not run: a field added to `THREAD_SAFETY_FIELDS` and not to
    the check of `:81-89` gives `undefined` for a thread that has only that
    field. A narrowed save then does not see a change of that field in
    place. No release flips a folder yet (point 2), so this is not live.
- **The first hand copy has a test.** This corrects point 3 of the section
  "Changes up to `26a102f16`". The test "names every listed field" sets
  each field of `THREAD_SAFETY_FIELDS` on a thread with no other safety
  field. It checks that `botSafetyDigest` moves
  (`server/bot-safety-digest.test.ts:22`, `:129-141`). The test came in
  `e61074dabe` (2026-12-03), before the tag v0.1.195. So a field added
  only to the list fails this test.
- **The field `outside` of a thread now has no reader** (`fc917b752e`,
  #9223, in v0.1.201, not in v0.1.200).
  - The type of the reference project says: "Read by nothing: a
    conversation keeps no mark of the outside work it held, and a saved one
    stays only so a record still loads."
    (`packages/phone-protocol/src/wire.ts:133`). The field stays in the
    type, so an older record still loads. The data format does not change.
  - The Bot API still sets it on a thread that a key opens when the key
    does not act for the owner (`server/bot-api-host.ts:239`).
  - A fork copies it (`server/store-forks.ts:60`). The Cloud chat merge
    carries it and sets it in place (`server/cloud-chat-merge.ts:144`,
    `:251`). The team backup copies it (`server/team-backup.ts:65`,
    `:213`).
  - A search of `server/` finds no code that decides on the field. The set
    `outside` in `server/cloud-home-settle.ts:52-66` holds routine ids,
    not this field.
  - `fc917b752e` removed the settle at start of
    `server/host/outside-lineage.ts`. It marked threads in one batched
    save, and a failed save kept the marks in memory
    (`server/host/outside-lineage.ts:148-152` at `2bd09a761d`). At
    `3597bf62b6` the file has 161 lines, no `batchSaves` and no write of
    `outside`.

## 2. Files read completely

Seven subagents read the files. Each one read its files completely, and the
lead checked the key claims against the code (section 2.3).

### 2.1 Read completely

| Group | File | Lines |
|---|---|---|
| Data format and doctor | `server/data-format.ts` | 137 |
| | `server/data-format.test.ts` | 293 |
| | `server/data-format-released.json` | 5 |
| | `server/doctor/start.ts`, `run.ts`, `types.ts`, `backup.ts`, `files.ts`, `command.ts`, `start.test.ts` | 78, 172, 73, 147, 56, 34, 95 |
| | `server/doctor/checks/data-format.ts`, `data-format.test.ts`, `lease.ts`, `folders.ts`, `registry.ts`, `temp-files.ts`, `engine-runs.ts`, `messages-db.ts`, `secret-modes.ts`, `settings-file.ts` | 29, 50, 33, 44, 91, 28, 62, 99, 44, 32 |
| | `scripts/record-data-format.mjs`, `scripts/testing/record-data-format.test.ts` | 38, 31 |
| | `CONTRIBUTING.md`, `docs/releasing.md`, `docs/feature-flags.md` | 419, 225, 123 |
| | `server/vault/value-limits.ts` | 8 |
| Main store | `server/store.ts` | 2256 |
| | `server/store-forks.ts`, `registry-store.ts`, `registry-save.ts`, `legacy-work-threads.ts`, `always-allow.ts`, `save-batch.ts`, `bots-text.ts` | 71, 190, 76, 41, 90, 108, 58 |
| | `shared/registry-save-failure.ts` | 10 |
| Tests of the main store | `server/store.test.ts` | 2916 |
| | `server/store-create-settle.test.ts`, `store-deferred-saves.test.ts`, `store-owners.test.ts`, `store-rename-instances.test.ts`, `store-reorder-groups.test.ts`, `store-retired-bot-fields.test.ts` | 98, 132, 76, 37, 27, 79 |
| | `server/testing/registry.ts` | 49 |
| Message database | `server/message-db.ts` | 1000 |
| | `server/message-db-attention.ts`, `message-db-bot-text-indexes.ts`, `message-db-memory-index.ts` | 7, 6, 17 |
| | `server/message-db.test.ts` | 653 |
| | `docs/verification/persistence-performance.md` | 144 |
| Runtime store | `server/runtime/store.ts`, `store.test.ts`, `types.ts`, `invariants.ts`, `tree.ts`, `index.ts` | 384, 275, 402, 126, 162, 8 |
| | `server/runtime/import-legacy.ts`, `import-legacy.test.ts` | 285, 240 |
| | `server/runtime/testing/fake-clock.ts`, `fake-runner.ts` | 28, 343 |
| Runtime restart | `server/runtime/runtime.ts`, `runtime.test.ts`, `scenarios.test.ts` | 936, 1677, 2215 |
| | `server/memory-freeze-restart.ts` | 55 |
| Settings | `server/config.ts` | 1227 |
| | `server/config-backup.ts`, `data-dir.ts`, `settled-file.ts`, `unreadable-aside.ts`, `legacy-feature-flags.ts`, `config-cli.ts` | 195, 56, 31, 22, 27, 117 |
| | `server/config-backup.test.ts`, `config-backup-clock.test.ts`, `server/doctor/checks/settings-file.test.ts` | 203, 61, 32 |

### 2.2 Read in ranges

- `server/index.ts`: 500-780, 2690-2810, 3844-3845, 4445-4475, 7423,
  8805-8830, 11790-11802, 11920-11940, 15215-15276.
- `server/atomic.ts`: 1-82, 110-142.
- `server/workspace-backup.ts`: 30-125, 612-640, 676-760, 810-835, 876-988.
- `server/workspace-backup.test.ts`: 60-75, 178-222.
- `server/runtime-coordinator.ts`: 51-52, 120-240, 560-590.
- `server/config.test.ts`: 615-624, 700-760, 905-925, 1518-1590, 1880-1925,
  2230-2500.
- `server/cjk-search.ts`: 60-97. `server/testing/setup.ts`: 1-45.
  `vite.config.ts`: 15-75. `server/thread-cache.ts`: 1-30.
  `server/tested-ai.ts`: 310-330. `server/default-bot.ts`: 98-139.
  `server/cli.ts`: 430-470. `server/routes/instances.ts`: 150-170.
  `server/provider-icon.ts`: 14-22. `server/routes/status.ts`: 50-70.
  `server/cloud-health.ts`: 265-290. `.github/workflows/prepare-release.yml`:
  90-135. `docs/self-hosting.md`: 228-240, 1992-2040. `package.json`: 15-25.
- The update to `68e42e6e61` (v0.1.198), the start reads less of
  `messages.db`. Read completely at `68e42e6e61`:
  `server/doctor/checks/messages-db.ts` (125),
  `server/doctor/start.ts` (127),
  `server/doctor/quick-check-thread.ts` (38),
  `server/message-db-attachment-names.ts` (169). Read in ranges:
  `server/message-db.ts` 60-90, 670-690; `server/data/engine.ts` 75-112,
  795-870; `server/doctor/run.ts` 20-65, 150-160; `server/index.ts` 2371,
  12500-12510, 12914; `server/bot-visibility.ts` 355-395. The diffs of
  `c84d30bc90` and `8520873f20` were read for these files.

Batch 26 (at `3597bf62b6`) read these files completely:
`server/registry-flipped.ts` (604), `server/registry-flipped-io.ts` (255),
`server/registry-flipped-load.ts` (218), `server/registry-flipped-open.ts`
(169), `server/registry-flipped-plan.ts` (207),
`server/registry-flipping.ts` (87), `server/registry-generation.ts` (68),
`server/registry-recovery.ts` (313), `server/registry-aside.ts` (89),
`server/registry-start.ts` (64), `server/registry-stop.ts` (196),
`server/registry-recovery-env.ts` (53), `server/registry-state.ts` (136),
`server/data-format.ts` (161), `server/bot-safety-digest.ts` (97) and
`server/doctor/checks/registry-stop.ts` (67). It read only the diff of the
other files of `fc7eb31a5b` and `eaf93fb281`, and of
`docs/design/threads-in-sqlite.md`. It read only the names of the tests
`server/registry-c2-*.test.ts`.

### 2.3 Claims that the lead checked against the code

| Claim | Where | Result |
|---|---|---|
| `DATA_FORMAT = { writes: 2, reads: 2 }`, and the released record is 0.1.178 with 2 and 2 | `server/data-format.ts:13`, `server/data-format-released.json:1-5` | Correct |
| An unreadable marker stops the start while `writes` is 2. A failed marker write stops it too | `server/data-format.ts:55-59`, `:95-96` | Correct |
| A corrupt `bots.json` loads as no bots. The seed at start then writes over the file | `server/store.ts:296-301`, `:2249-2254`, `server/registry-store.ts:111-112`, `server/atomic.ts:136-141`, `server/index.ts:2808` | Correct |
| The grant recovery runs with an empty bot list and writes its marker | `server/store.ts:427`, `server/always-allow.ts:62-64`, `:82-85` | Correct |
| A deferred save is written only at exit codes 0 and 75 | `server/save-batch.ts:75-85` | Correct |
| `messages.db` opens again, empty, when its file is deleted | `server/message-db.ts:144-158` | Correct |
| A command receipt and its work commit in one transaction | `server/message-db.ts:254-272` | Correct |
| Follow-up writes use `synchronous = FULL` | `server/message-db.ts:229-238` | Correct |
| `runtime.db`: mode 0700 and 0600, WAL, `NORMAL`, `BEGIN IMMEDIATE`, savepoints, a bad row refused at read | `server/runtime/store.ts:224-240`, `:261-287`, `:184-190` | Correct |
| No production code calls `checkInvariants` | grep of `server`, `src`, `electron`, `scripts` | Correct |
| The restart block is at `runtime.ts:125-155` and has a fifth branch | `server/runtime/runtime.ts:109-158`, `server/memory-freeze-restart.ts:40-55` | Correct |
| `report()` calls the runner before it writes `reportedAt` | `server/runtime/runtime.ts:790-803` | Correct |
| A schema-invalid `config.json` loads as defaults, and a `replaceInstances` save writes the default fleet | `server/config.ts:698-713`, `:884-885`, `:958-961`, `:1135-1137`, `server/index.ts:11799` | Correct at `ed8cb7278`. Since `ae6bcd3537` the load drops only the bad values, and the save deletes only the dropped instances (changed after v0.1.198, point 3) |
| `CONTRIBUTING.md:168` says "all of it format 1" | `CONTRIBUTING.md:168` | Correct. The text is out of date |

For the update to `2bd09a761d` (v0.1.197), the readers read these files
completely: `docs/design/threads-in-sqlite.md` (1,037 lines),
`server/registry-threads.ts` (40), `server/registry-folder.ts` (48),
`server/registry-save.ts` (114), `server/workspace-backup-thread-rows.test.ts`
(75), `server/data-format.ts` (143), `scripts/record-data-format.mjs` (46),
`server/data-format-released.json` (5) and `server/sentinel/sources.ts`
(218). The lead checked these claims at `2bd09a761d`:

| Claim | Where | Result |
|---|---|---|
| The only code hits of `registry.db` are the backup rule and its test | grep of `server`, `shared`, `scripts`, `electron`, `packages` | Correct |
| The restore accepts and drops `registry.db*`, and sets the old copy aside | `server/workspace-backup.ts:110-119`, `:729` | Correct |
| The design plans stage (b) for 0.1.197, and the design does not name the v0.1.194 store | `docs/design/threads-in-sqlite.md:77-82`, `:784-790`, grep | Correct |
| `folderDataFormat` gives 1, a number or `null`, and the health report sends it with `v: 1` | `server/data-format.ts:45-49`, `server/cloud-health.ts:361`, `:369` | Correct |

### 2.4 Changes since the commits of the earlier research

Earlier research files read `3aec210` and `d6660e2d7`. The subagents ran
`git diff <old commit> ed8cb7278` on each file that they cite:

| File | Change | Behaviour |
|---|---|---|
| `server/store.ts` | None since `d6660e2d7`. +12/-21 since `3aec210` (fork leaf, `closedByChanged`, avatar colour) | No change to load, save or repair |
| `server/message-db.ts` | None since `d6660e2d7`. +2/-1 since `3aec210`: one new import at line 11 and one new partial index | One more index at open. Each line after 10 moved down by one, so a citation from `3aec210` such as `:42-46` is now `:43-47` |
| `server/config.ts` | +3/-4: the `vps` section merges with the stored one (`:905`) | No change to load or repair |
| `server/runtime/store.ts`, `server/runtime/types.ts` | None | None |
| `server/runtime/runtime.ts` | +9, commit `01bcd69ed` (#7228) | The fifth branch of the restart rule (section 3.10) |
| `server/data-format.ts` | +1/-1, commit `310e731ed`: `writes` from 1 to 2 | An unreadable marker now stops the start (section 3.2) |

## 3. How it works

### 3.1 The order at start

`server/index.ts` does these steps in this order:

1. `dataFormatAtStart("check", DATA_DIR, version)`, then `ensureDirs()`
   (`server/index.ts:654`). `ensureDirs` renames a legacy data folder if one
   exists, makes the data folder, `events/` and `native/` with no mode, and
   renames a legacy feature flag in `config.json`
   (`server/config.ts:684-693`).
2. The data folder lease, then the engine records (`server/index.ts:656`).
3. A pending workspace restore, if one exists (`server/index.ts:662-665`).
4. `dataFormatAtStart("stamp", ...)`, then `doctorAtStart(DATA_DIR, version)`
   (`server/index.ts:666`).
5. Workspace upkeep and the environment identifier (`server/index.ts:667-669`).
6. `const cfg = loadConfig()` (`server/index.ts:771`).
7. The main store: `new Store(...)` (`server/index.ts:2731-2737`). (changed
   in v0.1.200: `openStoreOrStop(DATA_DIR, () => new Store(...))` at
   `server/index.ts:2739`, which can stop the start; point 6 of the
   section "Changes up to `3597bf62b6`".)
8. The runtime: `createCoordinator({ dataDir: DATA_DIR, ... })`
   (`server/index.ts:3844`). This opens `runtime.db`.
9. The seed: if the store has no bots, `testedAi.seed` makes a default bot
   (`server/index.ts:2792-2808`).

`messages.db` opens lazily, at the first call that needs it
(`server/message-db.ts:144-158`). The main store calls it during its own
open (section 3.6).

Edge cases:

- The check runs before the rename of the legacy folder. A marker in a
  legacy folder is not seen. Such folders are older than the marker.
- The comment at `server/index.ts:655` says that the lease comes "before any
  ... config ... is loaded". But step 1 can already write `config.json` (the
  legacy flag rename, `server/legacy-feature-flags.ts:11-27`).
- `mkdirSync` in `ensureDirs` has no `try`. A data folder that cannot be
  written stops the start with an uncaught error (not run, read only).
- A failed rename of the legacy folder is ignored
  (`server/config.ts:686-689`). The server then starts on a new empty folder.

### 3.2 The data format check

`dataFormatAtStart("check")` calls `checkDataFormat`
(`server/data-format.ts:63-66`, `:128-137`):

1. It reads `<data folder>/data-format.json` (`server/data-format.ts:33-43`).
   It removes a UTF-8 byte-order mark first (`:35`).
2. No file: the folder is format 1, and the start continues (`:40`).
3. A marker is valid only when `format` is an integer of 1 or more (`:36`).
   An empty file, NUL bytes, `{}`, `null`, `"2"`, `0`, `1.5` and a file that
   this user cannot read are all "unreadable" (`:39-42`).
4. An unreadable marker:
   - While `writes` is 1, the server writes one warning and takes the data
     as format 1 (`:55-57`).
   - While `writes` is 2 or more, the server stops: "<product> startup
     failed: <file> cannot be read, so this version cannot tell whether it
     understands the data in <dir>. Nothing was changed. ..." (`:59`).
5. If `marker.format` is more than `reads`, the server stops: "... the data
   in <dir> was written by a newer <product> (<writtenBy>), in a format
   this version (<version>) cannot read. Nothing was changed. Install
   <product> <writtenBy> or newer, or put back the copy of the data taken
   before that update." (`:65`, `:68-73`).
6. `dataFormatAtStart` catches only `DataFormatError`. It writes the message
   with `console.error` and calls `process.exit(1)` (`:132-136`). Other
   errors go up.

Since release 0.1.178, `writes` is 2 (commit `310e731ed`). So an empty or
NUL marker after a power loss now stops the start. `CONTRIBUTING.md:200-205`
says this.

### 3.3 The stamp

`stampDataFormat` (`server/data-format.ts:80-100`) runs after the lease and
after a restore. (changed in v0.1.200: after the stamp, a flipped folder can be
given back to the JSON, or stamped with format 3; point 3 of the section
"Changes up to `3597bf62b6`".)

1. It reads the marker again, with the same rule for an unreadable marker
   (`:86`).
2. A newer format stops the start, as in the check (`:87`).
3. If `marker.format` is equal to or more than `writes`, it writes nothing
   (`:88`). The marker never goes down. An older version that can read the
   data leaves the marker as it is.
4. Else it writes `{ format: writes, writtenBy: version, writtenAt: <ISO
   time> }` with `writeFileAtomic` (`:89-92`).
5. A failed write:
   - While `writes` is 2 or more, the server stops: "could not write data
     format N to <file> (...). Fix the marker write error, then restart."
     (`:95-96`). No store is open yet.
   - While `writes` is 1, the server writes a warning and continues (`:98`).

### 3.4 The two-release rule and the release record

The rule is "what version N writes, version N-1 can read"
(`CONTRIBUTING.md:114`). The reason: the updater keeps a copy of the data
and puts the old version back when the new one fails. A person can also go
back by hand. So the old version must work on data that the new version
touched (`CONTRIBUTING.md:114-120`).

1. Some changes need no new format (`CONTRIBUTING.md:129-135`):
   - a new file, table, index, nullable column or optional JSON field
   - a one-time fill that a marker file or an absent field guards.
2. A change needs a new format when the release before it would fail on the
   new data, lose data or undo the change (`CONTRIBUTING.md:137-143`).
   Examples:
   - a moved file
   - a field that changes meaning
   - a value that older code deletes
   - a higher `version` in a JSON store
   - a table change that breaks an older query.
3. Such a change takes two releases. Release 1 adds the code that reads the
   new format and raises `reads`. Release 2 writes the new format and raises
   `writes` (`CONTRIBUTING.md:145-150`).
4. `server/data-format.test.ts` compares `DATA_FORMAT` with
   `server/data-format-released.json`, the numbers of the last release. Any
   other step fails the build (`CONTRIBUTING.md:161-166`).
5. The workflow "Prepare next release" runs
   `scripts/record-data-format.mjs`. The script reads `DATA_FORMAT` from the
   source with a regular expression and writes
   `{ version, writes, reads }` (`scripts/record-data-format.mjs:8-19`,
   `:28-37`). It can also raise `writes` from 1 to 2 by itself, but only
   when the published tag before it already reads 2 (`:21-26`,
   `.github/workflows/prepare-release.yml:102-114`). The pull request text
   warns when `server/data-format.ts` changed (`prepare-release.yml:125-130`).
   Since `1796a926ac` the workflow also checks the new numbers against the
   last published release, and the script refuses a bump that breaks the
   step rule (changed after v0.1.198, point 2).
6. Since v0.1.196 the same script also prints the numbers as image labels
   (`--labels`), and the Cloud health report sends the marker and the
   numbers (`server/cloud-health.ts:369`, `server/data-format.ts:45-49` at
   `2bd09a761d`). See point 6 of the section "Changes up to `2bd09a761d`"
   (changed in v0.1.196).

The first format change: Vault values up to 64 KiB. (changed in v0.1.200:
the second change began, `reads` 3 for a flipped folder; point 1 of the
section "Changes up to `3597bf62b6`".) The
limit depends on `DATA_FORMAT.writes >= 2`
(`server/vault/value-limits.ts:4-8`). Commit `e3ea7e666` raised `reads` to
2, and the release bot raised `writes` to 2 in 0.1.178.

The marker does not protect everything. `CONTRIBUTING.md:181-205` says so:

- Many JSON stores accept only `"version": 1` and throw or start empty on
  other values. A release that raises one of these versions and does not
  raise `writes` passes all checks.
- The SQLite databases have no `PRAGMA user_version`. A schema change that
  breaks an older query is not seen.
- Nothing ties a store version or a schema to `DATA_FORMAT`. Review is the
  only check.
- A workspace backup does not carry the marker.

`CONTRIBUTING.md:207-218` lists four changes that would make the rule hold
by itself. None of the four is in the code:

1. a test of all store versions and schemas against `DATA_FORMAT`
2. stores that refuse a higher `version`
3. `user_version` on each database
4. backups that record their format.

### 3.5 The doctor

`doctorAtStart` (`server/doctor/start.ts:54-78`):

1. It reads `doctor-state.json`. An error or a wrong shape counts as "no
   state" (`:35-42`).
2. If the state has this version, the doctor does not run (`:58-61`).
3. Else it calls `runDoctor({ mode: "start", fix: true })`, writes one log
   line for each check that is not OK and one summary line (`:62-65`).
4. It writes `doctor-state.json` with mode 0600. If the write fails, it
   writes a log line, and the doctor runs again at the next start (`:68-72`).
5. It never throws. An outer `catch` writes `[doctor] did not run: ...`
   (`:74-77`). The doctor never stops the server. (changed in v0.1.200:
   `openStoreOrStop` also ends a start, with exit 74 or 78, when a flipped
   folder cannot load; point 6 of the section "Changes up to
   `3597bf62b6`".) Only `data-format.ts` does
   (`server/doctor/start.ts:1-5`).
6. (changed in v0.1.198) At `68e42e6e61` the function is at `start.ts:93-127`.
   When the server gives a `listening` hook, the `messages.db` check is
   left until 10 s after the listener, and the state is written only after
   it. See "Changes up to `68e42e6e61` (v0.1.198): the start reads less of
   `messages.db`", item 1.

`runDoctor` (`server/doctor/run.ts:78-163`):

1. (changed in v0.1.200: an 11th check, `registry-stop`, comes after the
   check of `registry.db`; point 8 of the section "Changes up to
   `3597bf62b6`".) The checks, in order: data format, lease, folders, registry, temporary
   files, engine runs, `messages.db`, private file modes, settings file
   (`:23-25`). The registry check comes before the temporary files on
   purpose: a temporary file can be the only whole copy.
2. It looks at all checks first. A check that throws becomes a problem, with
   the error text cut to 300 characters (`:42-50`, `:83`).
3. A blocking finding stops all repairs (`:90-95`).
4. For each check that can be fixed: it looks again, fixes, and looks a
   third time. A repair counts only if the third look finds nothing to fix
   (`:118-140`).
5. Before it changes a thing, it copies it into
   `doctor-backups/<time>/` with a `manifest.json`
   (`server/doctor/backup.ts:42-49`, `:109-113`). It keeps the 10 newest
   runs, all runs under 2 GiB, and a run with a copy of `bots.json` or
   `groups.json` for 30 days (`:9-14`).

The checks that repair stored data:

| Check | What it repairs | Reference |
|---|---|---|
| Folders | Makes missing `events/` and `native/` | `server/doctor/checks/folders.ts:31-41` |
| Registry | Puts back a damaged `bots.json` or `groups.json` from the newest whole `.tmp` file of a save that was cut short. With no such copy, it keeps a copy of the damaged file only. A file that this user cannot read is "not checked" | `server/doctor/checks/registry.ts:19-24`, `:72-86`, `server/doctor/files.ts:34-47` |
| Temporary files | Moves `.tmp` files of dead processes into the backup | `server/doctor/checks/temp-files.ts:15-26` |
| Engine runs | Moves run folders with no server and no process into the backup | `server/doctor/checks/engine-runs.ts:35-59` |
| `messages.db` | Runs `PRAGMA quick_check(20)` (only up to 256 MiB at start). Folds a WAL over 64 MiB into the database after a copy. Never rewrites a damaged database. (changed in v0.1.198) At a start with a WAL of 64 MiB or less, the check runs on a worker thread after the listener, and a held file is tried 4 times | `server/doctor/checks/messages-db.ts:15-17`, `:61-96`; at `68e42e6e61`: `:30-47`, `:99-104`, `server/doctor/start.ts:84-91` |
| Private files | Sets mode 0600 on thirteen files (`server/doctor/checks/secret-modes.ts:10-18`). It was eight files at `ed8cb7278`. `9439adb87` (after v0.1.187) added the three Vault files and `mcp-oauth.json`, and `2576853d6` added `boat-sign-in.json` (changed in v0.1.190) | see `file-modes-atomic-writes-redaction.md` 3.4 |
| Data format, lease, settings file | Report only | `server/doctor/checks/data-format.ts:12-25`, `settings-file.ts:20-22` |

The CLI command `doctor --data [--fix] [--json]` runs the same
checks. It exits with 8 while a problem is left (`server/doctor/command.ts:28`).
With `--fix`, it refuses when another user owns the data folder or when a
live server holds the lease (`server/doctor/run.ts:97-114`).

### 3.6 The main store opens and repairs

The `Store` constructor (`server/store.ts:280-550`):

1. It makes the data folder (`:295`).
2. It reads `bots.json` with `JSON.parse` (`server/registry-store.ts:107-114`).
   A missing, empty or corrupt file throws. The store catches it, sets
   `bots = []` and keeps `botsLoaded = false` (`server/store.ts:296-301`).
   (changed in v0.1.200: the two catches are now `rosterOrEmpty` at
   `server/store.ts:291-294`, and in a flipped folder the load error is
   thrown and stops the start; point 6 of the section "Changes up to
   `3597bf62b6`".)
   Valid JSON that is not an array also gives `botsLoaded = false` (`:299`).
3. It reads `groups.json` the same way, but with no "loaded" flag
   (`:303-307`).
4. It repairs each bot (`:314-405`). It clears `busy` and `activity`. It
   drops retired apps, repairs a bad soul and writes a missing `SOUL.md`. It
   deletes bad fields. It revokes a pending approval grant to "Ask"
   (`:355-374`). It
   demotes a second Chief in one scope (`:406-420`) and deletes retired
   fields (`:421-426`).
5. `recoverThreadGrantsOnce` (`:427`). It runs once for each data folder and
   then writes the marker `always-allow-recovered`
   (`server/always-allow.ts:56-85`). It is not guarded by `botsLoaded`.
6. It repairs each room (`:429-472`). It removes members that are not in
   `bots.json`, but only when `botsLoaded` is true (`:432`). Then it saves
   `groups.json` if a room changed (`:473`).
7. Two one-time fills run only when their marker file is absent and
   `bots.json` loaded or does not exist (`:474-475`):
   `thread-model-copies-cleared` and `asked-at-filled`.
8. It fixes each task (`:476-532`), then saves `bots.json` if a bot changed
   (`:533`). It writes the markers after the save (`:534-535`).
9. It imports each legacy transcript `messages-<threadId>.json` into
   `messages.db` (`:536-543`, `server/message-db.ts:406-437`).
10. It repairs thread time stamps from `messages.db`, fills `askedAt`
    (`:563-597`), and closes duplicate "pair" conversations (`:606-634`).

The failure case that matters most: a corrupt `bots.json` is written over.

1. The parse fails, so `bots = []`. `OwnedFile.loaded` is not called
   (`server/registry-store.ts:111-112`). So the next write is not skipped as
   "unchanged" (`server/atomic.ts:136-141`).
2. `needsSeed()` is true (`server/store.ts:2249`).
3. At start, `testedAi.seed` calls `seedIfEmpty`, which makes a default bot
   and saves it (`server/index.ts:2808`, `server/tested-ai.ts:316-319`,
   `server/store.ts:2252-2254`).
4. The atomic save replaces the corrupt file with a list of one bot.
5. At the next start, `botsLoaded` is true. The room repair at `:432` now
   removes all old members from the rooms and saves `groups.json`.

The `botsLoaded` guard protects only the first start. The doctor can put
back a `.tmp` copy, but it runs only on the first start of a new version
(section 3.5). The test "tolerates a corrupt bots.json by starting empty"
(`server/store.test.ts:1831-1838`) does not check the file on disk after
the start.

Other failure cases:

- A corrupt `groups.json` loads as no rooms. The next `createGroup` writes
  `[group]` (`server/store.ts:821`). `deleteSection` always saves the room
  list (`:747`), so it can write `[]`.
- After a failed load of `bots.json`, the grant recovery runs on an empty
  list and writes its marker (`server/always-allow.ts:82-85`). The one-time
  recovery is then lost for the real bots.
- `null` or `{}` in `bots.json` makes the constructor throw a `TypeError` at
  `server/store.ts:308`, and the start fails (read, not run).

### 3.7 The main store saves

A save of `bots.json` or `groups.json` writes the whole file with
`writeFileAtomic` and mode 0600. It skips the write when the text is the
same as the last text written or read (`server/registry-store.ts:96-97`,
`:120-121` at `68e42e6e61`,
`server/atomic.ts:132-141`). Since v0.1.198 a write that throws makes
`OwnedFile` forget its last text, so the next save is not skipped
(`server/atomic.ts:136-148` at `68e42e6e61`). After each write, the
rows of stage (b) follow in a later turn (section "Changes up to
`68e42e6e61` (v0.1.198): the thread rows", point 3) (changed in v0.1.198). There are three kinds of
save (`server/registry-store.ts:20-30`, `server/save-batch.ts`). The lines
of `server/save-batch.ts` and `server/registry-save.ts` at `741b0e8684` are
in point 5 of the section "Changes up to `741b0e8684`":

1. **Now.** A synchronous write. `commitRegistryChange` keeps a snapshot,
   applies the change, saves, and puts the snapshot back if the save fails.
   It throws `RegistrySaveError` (`server/registry-save.ts:16-25`). Since
   v0.1.196 each call names the threads that it changes, and the snapshot
   copies only the named tasks (`server/registry-save.ts:18-57`,
   `server/store.ts:629-635` at `2bd09a761d`) (changed in v0.1.196).
2. **Pass.** Written once when the batch of a turn ends
   (`server/save-batch.ts:10-24`, `server/index.ts:7423`). A failed batch
   write only writes a log line (`server/save-batch.ts:26-37`). The resume
   cursor and the dispatch mark use it (`server/store.ts:1784`, `:1792`).
3. **Later.** A debounce of `min(1000, max(50, 10 × last write time))` ms
   (`server/save-batch.ts:44-56`). Usage, `lastContextModel` and the unread
   mark at the end of a turn use it (`server/store.ts:1838`, `:2025`). A
   failed write is tried again each 1000 ms, up to 5 times (`:87-108`).

Facts about the order and the loss:

- A deferred save is written at exit code 0 and at the restart code 75 only
  (`server/save-batch.ts:82-84`). A crash, exit code 1 or 70, or a kill
  writes nothing. Up to 1 s of deferred changes is lost. The comment says
  that the desktop application on Windows stops its server with a kill
  (`:79-80`).
- A narrowed save writes only the bots that changed. After it, a whole save
  waits as a "later" save. An in-place change to another bot is lost if the
  process stops in that second (`server/bots-text.ts:4-6`).
- Some methods save before they change memory: `createGroup`, `deleteGroup`,
  `deleteBot`, `patchBotProfile`, `switchTaskModel` and others
  (`server/store.ts:821`, `:882`, `:1431`, `:1526`, `:2064`).
- Some change memory first and do not roll back: `patchBot` (`:1485`,
  `:1500`), the project methods (`:1910-1962`), `reorderBots` (`:1942`).
- Message writes: `appendMessage` and `patchMessage` write `messages.db`
  first (`:1133-1151`, `:1235-1249`). `insertMessageAfter` and
  `branchMessage` change memory before the database (`:1159-1160`,
  `:1215-1217`).
- `deleteTasks` deletes the rows in `messages.db` and saves the JSON in one
  database transaction (`:2226-2246`, `server/message-db.ts:653-666`).
- At a graceful stop, the server flushes the deferred saves and closes
  `messages.db` (`server/index.ts:15259`).

### 3.8 The message database

`messages.db` uses the SQLite of Node (`node:sqlite`, `server/message-db.ts:4`).
It opens lazily through `db()` (`:145-159`) (lines at `54a74441f`):

1. If the handle is less than 1 s old, `db()` returns it (`:38`, `:147`).
2. If the file still exists, it returns the handle (`:148-151`).
3. If the file is gone, it closes the old handle and opens again (`:152-158`).
   The comment says that SQLite keeps writing to a deleted file with no
   error (`:37`). So a file deleted while the server runs becomes a new
   empty database, with no message to the person.

`open()` (`:42-117`) (lines at `54a74441f`):

1. It makes the folder with 0700 and the file with 0600 (`:43-49`).
2. It sets five pragmas in one call (`:51`): `busy_timeout = 5000`,
   `journal_mode = WAL`, `synchronous = NORMAL`, `journal_size_limit =
   67108864` (64 MiB) and `temp_store = MEMORY`. At `ed8cb7278` it set only
   WAL and `NORMAL` (changed in v0.1.190). (changed in v0.1.192) The same
   line now sets six pragmas: `cache_size = -16384` (16 MiB) is new.
3. It runs `CREATE ... IF NOT EXISTS` for all tables and indexes (`:52-111`).
4. It adds missing columns, found with `PRAGMA table_info` (`:112-113`,
   `server/cjk-search.ts:62`).
5. It builds the full-text index again when its shape changed
   (`server/cjk-search.ts:63-96`).

The error paths:

- A corrupt file: `open()` has no `try`. The error goes to the caller, and
  the next call tries again. Nothing renames or deletes the file.
- A locked file: a second writer waits up to 5 s, then fails with
  `SQLITE_BUSY` (`busy_timeout = 5000`, `:51`). At `ed8cb7278` no
  `busy_timeout` was set, and a second writer failed at once (changed in
  v0.1.190).
- A newer schema: nothing checks it. There is no `user_version` (a search
  of `server/` at `54a74441f` finds none).

Writes (lines at `54a74441f`):

- A message is an upsert on `(thread_id, id)`. The comment says why it is
  not `INSERT OR REPLACE`: that form skips the delete trigger of the
  full-text index (`:136-140`).
- `transaction()` uses `BEGIN IMMEDIATE`. A nested call is a savepoint
  (`:170-199`).
- `withCommandReceipt` returns the stored result if the key exists. Else it
  runs the work and stores the receipt in the same transaction (`:255-273`).
- Follow-ups and thread deletes use `synchronous = FULL` for their
  transaction. The comment: "A 202/cancel/dispatch claim must reach disk
  (FULL sync) before its result is published." (`:230-239`).
- The notification log keeps the newest 500 rows (`:275`, `:295-304`).
- (new in v0.1.192, lines at `b73c43d5e`) Most statements come from a
  cache: one prepared statement for each SQL text, for the life of the
  open handle (`server/message-db.ts:36`, `:162-170`). The cache is
  emptied when the handle changes (`:155`, `:983`). A connection that is
  no longer the open handle prepares its own statement (`:165`).
- (changed in v0.1.198, lines at `68e42e6e61`) The live pages read the app
  rows through `INDEXED BY messages_app` (`server/message-db.ts:679-684`),
  and the name index of attachments is built in slices of 128 rows that
  yield (`server/message-db-attachment-names.ts:31`, `:155-160`). See
  "Changes up to `68e42e6e61` (v0.1.198): the start reads less of
  `messages.db`", items 2 and 3.

`docs/verification/persistence-performance.md` measured 50 threads of 1,000
messages. A search on the main thread blocked it for 70 to 90 ms. The
project moved only the search to a worker (`:44-51`, `:86-92`). The worker
has a read-only connection. It kept the rule "commits still happen before
acknowledgement" (`:97`).

### 3.9 The runtime store (`runtime.db`)

(changed in v0.1.200: the store keeps one prepared statement for each
shape of the `all` query, `server/runtime/store.ts:249-252`; point 11 of
the section "Changes up to `3597bf62b6`".)

`openRuntimeStore` (`server/runtime/store.ts:224-243`) opens
`<data folder>/runtime.db` (`server/runtime-coordinator.ts:174`) (lines at
`54a74441f`):

1. It makes the folder with 0700 and the file with 0600 (`:226-233`).
2. For a file, not for `:memory:` (`:235`), it sets `busy_timeout = 5000`,
   WAL, `NORMAL`, `journal_size_limit = 67108864` and `temp_store = MEMORY`
   (`:236-240`). At `ed8cb7278` it set only WAL and `NORMAL` (changed in
   v0.1.190).
3. It runs the schema with `CREATE ... IF NOT EXISTS` (`:242`, `:115-162`).

Each state change writes the row and its event in one transaction:

1. `transaction(fn)` starts `BEGIN IMMEDIATE`. A nested call is a savepoint
   `runtime_<depth>` (`:264-290`).
2. `insert(a, event)` and `update(a, event)` write the row and call
   `writeEvent` inside one transaction (`:333-345`).
3. `update` of a missing row throws (`:342`).

Each row is the whole record as JSON, with copies of some fields in indexed
columns (`:292-295`). The store checks the JSON with a `zod` schema when it
reads a row, not when it writes it (`:21-87`, `:184-190`). A row with bad
JSON or a bad shape throws. One bad row makes all of `all()` throw, and
`Runtime.open` uses `all()` (`server/runtime/runtime.ts:114`).

There is no schema version and no migration. A partial index for live rows
was added with `IF NOT EXISTS`. The comment says that a change to the
terminal states needs a new index name, because `IF NOT EXISTS` keeps the
old definition (`:136-140`).

The store prunes whole trees older than 30 days, at most one time each day
(`server/runtime-coordinator.ts:51-52`, `:568-578`).

The legacy import runs at each start, before `runtime.open()`
(`server/runtime-coordinator.ts:185-206`):

1. It reads `room-handoffs.json` and the delegation files
   (`server/runtime/import-legacy.ts:38-89`, `:162-285`).
2. It skips each row that already exists (`:51`, `:201`, `:223`, `:241`).
3. It writes all rows in one transaction, then renames the file to
   `.migrated` (`:87`). The comment: "a crash between the writes and the
   rename is harmless" (`:37`, `:161`).
4. A `room-handoffs.json` that does not parse stays in place, and the next
   start tries again (`server/runtime-coordinator.ts:189-194`). An unreadable
   delegation file is logged and renamed (`import-legacy.ts:151-158`).

`checkInvariants` (`server/runtime/invariants.ts:37-126`) checks ten rules.
Examples:

- The status agrees with the live state.
- Each terminal row has one report.
- No brief is a duplicate.
- The replay of the events gives the stored status.
 Only tests call it. No production code calls it.

### 3.10 The restart rule of the runtime

`Runtime.open()` runs one time (`server/runtime/runtime.ts:109-158`). It
works only from stored rows:

1. It reads all rows that are not terminal and sorts them deepest first, so
   that the fate of a child marks its parent first (`:113-114`).
2. A row in `needs_input`: it writes `restart_reconciled` and asks the host
   to show the question again (`:119-124`).
3. Rows in `queued`, `waiting` and `resume` stay as they are (`:125`).
4. For a `running` row, the first branch that matches wins:
   1. It gave out work in this turn (found with event identifiers, not
      times, `server/runtime/tree.ts:123-126`): the row waits, with
      `restart = "cut"` (`:130-133`).
   2. It did an outward action, as the host port `outward` reports: the row
      fails with `interrupted` (`:134-136`).
   3. It ran again one time already: the row fails, "cut twice"
      (`:137-139`).
   4. The host hook `restartCut` gives a line: the row fails with that line
      (`:140-142`). This branch is new in commit `01bcd69ed` (#7228).
   5. Else the row runs again one time, as `queued` or `resume`
      (`:143-148`).
5. A parent that is not terminal gets `restart = "teammates"` (`:150-155`).
6. Each terminal row with no `reportedAt` goes into `reportDue` (`:157`).
   (changed in v0.1.194, batch 23) At `68e42e6e61` one indexed query gives
   these rows, `unreportedTerminalIds()`, and `open()` no longer reads every
   row for them (`server/runtime/runtime.ts:160`,
   `server/runtime/store.ts:250-251`).

The hook of 01bcd69ed is in the host, not in the runtime
(`server/memory-freeze-restart.ts:40-55`). A cut turn fails with
`FROZE_BROWSING` only when these two things are true:

1. A record of a freeze for want of memory falls between the start of the
   turn and the start of this process.
2. The thread called a browser tool after the start of the turn.

A turn with no known start runs again.

After the open, the runtime starts the first 4 reruns at once and then one
each 500 ms on the monotonic clock (`:32-33`, `:400`, `:424`). A cut turn
whose conversation has newer work from after the boot fails as "superseded"
(`:393`, `:429-431`).

Where the runtime acts before it writes, or uses more than one transaction:

- `report()` calls `runner.report` before it writes `reportedAt`
  (`:795-799`). A crash between the two gives a second report at the next
  start (`:157`). (batch 23) The same order holds at `68e42e6e61`
  (`server/runtime/runtime.ts:846-850`, the restart fill at `:160`).
- `needs_input`: the `parked` write and the inbox item are two transactions
  (`:568`, `:572`).
- In `open()`, the `restart_reconciled` event and the settle are two
  transactions (`:135-136`, `:138-139`, `:141-142`).
- `poll()` marks items as delivered before the caller has them (`:733`).

`dispatch` writes `admitted`, `started` and the delivered mark in one
transaction, and calls `runner.run` only after the commit (`:479-497`). A
failed write starts nothing (`server/runtime/runtime.test.ts:134`).

### 3.11 Settings: what this file adds

The load and the save of `config.json` are in
[`newer-config-unavailable.md`](newer-config-unavailable.md) 3.1 and 3.6.
At `ed8cb7278` they did not change, except one merge of the `vps` section
(`server/config.ts:905`). This file confirms:

1. A missing file gives `{}` with no warning. Any other failure gives `{}`
   and the warning `config: ignoring <path> and using defaults: <reason>`
   (`server/config.ts:698-713`).
2. A save reads the file first. Bad JSON or a file that it cannot read
   refuses the save with status 503 and keeps a copy aside
   (`server/config.ts:884-885`, `server/config-backup.ts:43-79`).
3. A file that is valid JSON but fails the schema loads as `{}`, and a save
   still goes ahead. `persistProviderInstance` saves with
   `replaceInstances: true` (`server/index.ts:11799`). The list comes from
   `instanceConfigs`, which gives the default fleet when `cfg.instances` is
   empty (`server/config.ts:1135-1137`). So the saved instances of the
   person become the default fleet. A dated copy is made first
   (`server/config.ts:989`).
   Since `ae6bcd3537` this is narrower. The load drops only the bad values
   and keeps the valid instances. A `replaceInstances` save still deletes
   each instance that the load dropped, and writes the default fleet only
   when the load dropped all of them (`server/config.ts:925-935`,
   `:1100-1102`, `server/index.ts:11738-11750` at `741b0e8684`,
   `:11737-11749` at `551b3a887f`) (changed after v0.1.198, point 3).

New in this file: two writers change `config.json` with no dated copy.
`migrateLegacyFeatureFlags` at each start (`server/legacy-feature-flags.ts:22`)
and the CLI command `access` (`server/cli.ts:438-458`). Both skip a file
that does not parse. The CLI `access` and `config restore` take no lease,
so they can race a running server.

### 3.12 Backup, restore and the marker

- A workspace backup leaves out `data-format.json`, `doctor-backups` and
  `doctor-state.json` (`server/workspace-backup.ts:58-63`). The destination
  keeps its own copies (`:115-119`).
- The restore compares the application version, not the format. It refuses
  a backup from a newer version: "This backup was made by a newer
  <product> version." (`server/workspace-backup.ts:624-630`).
- A restore uses a journal with the phases `applying`, `committed` and
  `rolled-back`. A crash during `applying` is rolled back at the next start
  (`server/workspace-backup.ts:910-970`).

## 4. The data

### 4.1 The marker files

| File | Shape | Written by |
|---|---|---|
| `data-format.json` | `{ "format": 2, "writtenBy": "0.1.178", "writtenAt": "<ISO time>" }`, with two spaces of indent and a new line (`server/data-format.ts:17-23`, `:92`) | `stampDataFormat`, atomic, **with no mode**, so the umask applies (`:84`, `:92`) |
| `server/data-format-released.json` (in the source, not in the data folder) | `{ "version": "0.1.197", "writes": 2, "reads": 2 }` at `2bd09a761d` (changed in v0.1.197). It was `0.1.178` at `ed8cb7278`. Each release since then changed only the version. (changed in v0.1.200: v0.1.201 records `reads` 3, and v0.1.200 has `reads` 3 in its code but 2 in its record; point 1 of the section "Changes up to `3597bf62b6`") | `scripts/record-data-format.mjs` |
| `doctor-state.json` | `{ version, summary: { at, version, checked, fixed[], problems[] } }` (`server/doctor/start.ts:13-27`) | the doctor, mode 0600 |
| `doctor-backups/<time>[-n]/manifest.json` | a list of `{ check, action, path, savedAs?, mode? }` (`server/doctor/backup.ts:18`, `:109-113`) | the doctor, folders 0700, files 0600 |
| `thread-model-copies-cleared`, `asked-at-filled` | presence only (`server/store.ts:178-179`) | the main store, 0600 |
| `always-allow-recovered` | `{ "recoveredAt": <ms> }` (`server/always-allow.ts:56`, `:83`) | the main store |
| `legacy-work-threads-follow-bot` | presence only (`server/legacy-work-threads.ts:14`) | the main store |
| `*.imported`, `*.migrated` | the old file, renamed | `messages.db` import, runtime import |

### 4.2 The stores in the data folder

| Store | Kind | Version | Repair on open |
|---|---|---|---|
| `config.json` | JSON object, strict sections | none | flag rename at start |
| `bots.json`, `groups.json` | JSON arrays | none | many field repairs, section 3.6 |
| `messages.db` | SQLite, WAL | none (no `user_version`) | `ADD COLUMN`, `IF NOT EXISTS`, full-text rebuild, legacy JSON import |
| `runtime.db` | SQLite, WAL | `version: 1` inside each row (`server/runtime/store.ts:86`) | `IF NOT EXISTS`, legacy JSON import |
| `registry.db` (new in v0.1.198) | SQLite, WAL, a copy of the threads of `bots.json` and `groups.json` | `user_version = 1`. A higher one turns the rows off for the run (`server/registry-db.ts:14`, `:72` at `68e42e6e61`) | a damaged file is removed and made again from the JSON (`server/registry-rows.ts:470-480`). Since 0.1.199: `user_version = 2`, a v1 file is upgraded by a drop of all rows, and a damaged file is moved aside to `registry.db.damaged-<ms>` (changed in v0.1.199, points 2 and 3 of the section "Changes up to `551b3a887f`"). In a flipped folder (none yet): `user_version = 3`, the rows are the truth, nothing makes or removes the file, and a start that cannot load it stops (changed in v0.1.200, points 2, 5 and 6 of the section "Changes up to `3597bf62b6`") |
| `events/<threadId>.ndjson` | one JSON event on each line | none | see `event-bus-fold.md` |
| `registry-stop.json`, `registry.generation`, `*.aside-<ms>`, `*.unaccepted-<ms>` (new in v0.1.200, flipped folders only) | JSON, mode 0600; one padded line with a sum, mode 0600; renamed or copied files | none (`registry-stop.json` keeps only known reasons, `server/registry-stop.ts:99`) | none; nothing prunes the copies (points 5 and 6 of the section "Changes up to `3597bf62b6`") |
| `cloud-limits.json`, `prepared-threads.json` (batch 26) | JSON, mode 0600 | `v: 1` for `cloud-limits.json` (`server/host/cloud-turn-cap.ts:235-242`) | an unreadable `cloud-limits.json` reads as none; a failed write of `prepared-threads.json` is ignored (point 11 of the section "Changes up to `3597bf62b6`") |
| Other JSON stores | `server/command-allowlist.ts`, `server/fleet.ts` and others | `"version": 1`, and a higher one throws or loads empty (`CONTRIBUTING.md:183-188`) | not read |
| `bot-link-commands.json`, `skills-library/usage.json`, `routines.json` (batch 23, lines at `68e42e6e61`) | JSON, mode 0600 | `v: 1` or `version: 1` (`server/bot-link/link-grants.ts:16`, `server/skill-usage.ts:17-20`) | a damaged `bot-link-commands.json` reads as no grants, and the next change writes over it. `usage.json` and `routines.json` refuse to write while they cannot be read (`server/skill-usage.ts:51`, `server/routines.ts:1493-1495`) |

### 4.3 The schema of `messages.db`

From `server/message-db.ts:51-112`, `server/message-db-memory-index.ts:7-14`
and `server/cjk-search.ts:60-96`:

```sql
messages(thread_id TEXT NOT NULL, id TEXT NOT NULL, at INTEGER NOT NULL,
  role TEXT NOT NULL, kind TEXT NOT NULL, text TEXT, json TEXT NOT NULL,
  search_text TEXT, PRIMARY KEY (thread_id, id))
thread_state(thread_id TEXT PRIMARY KEY, active_leaf_id TEXT)
chat_followups(id TEXT PRIMARY KEY, kind, owner_id, thread_id TEXT NOT NULL,
  send_id TEXT, status TEXT NOT NULL, payload TEXT NOT NULL)
command_receipts(kind, key, at INTEGER, result TEXT, PRIMARY KEY (kind, key))
notification_log(id TEXT PRIMARY KEY, at, kind, bot_id, bot_name, thread_id,
  group_id, title, body, avatar_url, read INTEGER NOT NULL DEFAULT 0,
  for_person TEXT, read_by TEXT)
memory_files(bot_id, path, text, mtime_ms INTEGER, bytes INTEGER,
  search_text TEXT, PRIMARY KEY (bot_id, path))
-- and for messages and memory_files: a view, an FTS5 table with
-- content='<view>' and tokenize='unicode61', and three triggers
```

The whole message is in the `json` column. Most queries read fields with
`json_extract`. There are no foreign keys. About 12 indexes exist, many of
them partial (`server/message-db.ts:62-74`). Since v0.1.193 one more
partial index, `messages_routine_asks`, covers the question at the end of
the report of a routine (`server/message-db.ts:28`, `:77` at `eb9059671`)
(new in v0.1.193).

### 4.4 The schema of `runtime.db`

From `server/runtime/store.ts:115-162`:

```sql
assignments(id TEXT PRIMARY KEY, root_id TEXT NOT NULL, parent_id TEXT,
  status TEXT NOT NULL, requester_thread_id TEXT, requester_run_id TEXT,
  assignee_bot_id TEXT NOT NULL, assignee_thread_id TEXT NOT NULL,
  created_at INTEGER NOT NULL, finished_at INTEGER, json TEXT NOT NULL)
assignment_events(id INTEGER PRIMARY KEY AUTOINCREMENT,
  assignment_id TEXT NOT NULL, at INTEGER NOT NULL, kind TEXT NOT NULL,
  detail TEXT)
inbox(id TEXT PRIMARY KEY, owner_bot_id TEXT, owner_thread_id TEXT,
  owner_run_id TEXT, assignment_id TEXT NOT NULL, kind TEXT NOT NULL,
  created_at INTEGER NOT NULL, delivered_at INTEGER)
```

- The event identifier is `AUTOINCREMENT`, so all events have one global
  order. `server/runtime/tree.ts:1` says why: "a clock can step back".
- Row and inbox identifiers are `randomUUID()`, or an identifier that the
  caller gives (`server/runtime/runtime.ts:164`, `:255`, `:809`).
- The statuses are `queued`, `running`, `needs_input`, `waiting`, `resume`,
  `completed`, `failed` and `cancelled`. The last three are terminal
  (`server/runtime/types.ts:51-61`).
- The event kinds are listed at `server/runtime/types.ts:197-200` (lines at
  `54a74441f`). The store does not check an event kind when it reads it
  (`server/runtime/store.ts:207`).

### 4.5 The pragmas

The table is at `54a74441f` (changed in v0.1.190). At `ed8cb7278` the
`busy_timeout`, `journal_size_limit` and `temp_store` columns were "not set"
for both databases. Commit `b9bc3f6b4` added them. (changed in v0.1.192)
`messages.db` also sets `cache_size = -16384`, 16 MiB
(`server/message-db.ts:51` at `b73c43d5e`, commit `173f6235e`). The other
two databases set no `cache_size`.

| Database | `journal_mode` | `synchronous` | `busy_timeout` | `journal_size_limit` | `temp_store` | `foreign_keys` | `user_version` |
|---|---|---|---|---|---|---|---|
| `messages.db` | WAL (`server/message-db.ts:51`) | `NORMAL`, `FULL` for follow-ups and deletes (`:51`, `:230-239`) | 5000 ms (`:51`) | 64 MiB (`:51`) | `MEMORY` (`:51`) | not set | not set |
| `runtime.db` | WAL (`server/runtime/store.ts:237`) | `NORMAL` (`:238`) | 5000 ms (`:236`) | 64 MiB (`:239`) | `MEMORY` (`:240`) | not set | not set |
| `bursts.db` | WAL (`server/burst/store.ts:81`) | `NORMAL` (`:82`), new in v0.1.190 | 5000 ms (`:80`) | 64 MiB (`:83`) | `MEMORY` (`:84`) | not read | not read |
| `registry.db` (new in v0.1.198, lines at `68e42e6e61`) | WAL (`server/registry-db.ts:20`) | `NORMAL`, with `fullfsync` and `checkpoint_fullfsync` (`:21-23`) | 100 ms (`:19`). The design says 5000 ms after the flip | 16 MiB (`:24`) | not set | not set | 1 (`:14`, `:77`). 2 since 0.1.199 (`server/registry-db.ts:20` at `551b3a887f`) |

`registry.db` also sets `wal_autocheckpoint = 0` (`server/registry-db.ts:25`
at `68e42e6e61`). A timer of the row writer runs PASSIVE checkpoints
(`server/registry-rows.ts:689-702`) (changed in v0.1.198).

### 4.6 The Clock

`Clock { now(): number; monotonic(): number }`
(`server/runtime/types.ts:352-358`, lines at `54a74441f`). `now` is
wall-clock milliseconds for time stamps. `monotonic` is for stall windows.
The default is `Date.now` and `performance.now`
(`server/runtime/runtime.ts:62`). The runtime store gets no Clock. Its only
time is `event.at ?? Date.now()` (`server/runtime/store.ts:297`), and the
runtime always gives `at`.

## 5. The UI

The feature has no component in the window. A search of `src/` for "doctor",
"data format" and the save error found nothing outside tests. What a person
sees:

- **At start:** one English line on standard error and exit code 1, for a
  newer format, an unreadable marker or a failed marker write
  (`server/data-format.ts:59`, `:68-73`, `:96`). The text is in the code, not
  in `src/locales/en.json`.
- **In the log:** `[doctor] first start of V (last: P): N checks, F fixed, P
  need a person` (`server/doctor/start.ts:62-65`), `config: ignoring ... and
  using defaults: ...` (`server/config.ts:708-710`).
- **In `/api/health`:** a `doctor` summary with the identifiers of the checks
  that were fixed and that need a person, never a path
  (`server/routes/status.ts:55-61`, `docs/self-hosting.md:1994-2000`).
- **On a failed registry save:** "Couldn't save <action>: another program is
  holding <product>'s bots.json, or its folder is read-only."
  (`shared/registry-save-failure.ts:5-9`).
- **On a refused settings save:** status 503 and a text that names
  the CLI command `config restore` and the copy that was kept
  (`server/config-backup.ts:62-79`).
- **The command line:** the CLI command `doctor --data` prints `ok`, `fixed`,
  `PROBLEM` or `FAILED` for each check (`server/doctor/command.ts:12-27`).

No window state says "the settings file was ignored" or "running on
defaults".

## 6. The tests

### 6.1 The data format and the doctor

- `server/data-format.test.ts`:
  - The N-1 rule holds for this source (`:31`). A step that skips the
    two-release rule fails (`:40`).
  - The marker is written at the first start and not changed after (`:57`).
    A newer version raises it. An older reader leaves it (`:68`).
  - Newer data is refused with the exact text, and nothing changes (`:78`).
  - A bad marker is format 1 while `writes` is 1 (`:93`). It is refused
    while `writes` is 2 and not changed (`:112`).
  - Real server starts: exit 1 with one line and no files (`:226`). A NUL
    or empty marker after a power loss (`:239`, runs only while `writes`
    is 1). A large Vault value with an unreadable marker exits 1 (`:252`,
    runs only while `writes` is 2).
- `server/doctor/checks/data-format.test.ts:32`: a newer format blocks all
  repairs. A stray temporary file stays, and no backup folder is made.
- `server/doctor/start.test.ts`: the first start fixes and records the
  version (`:20`). The same version does not run again (`:36`). The doctor
  never throws (`:49`).

### 6.2 The main store

- Load and repair: a corrupt `bots.json` starts empty (`server/store.test.ts:1831-1838`).
  A corrupt `bots.json` does not empty the rooms on that start (`:190-201`).
  An unreadable `section-contexts.json` is not written over (`:663-704`).
  Approval grants are revoked at restart (`:1088-1146`). Marker files make
  each one-time fill run once (`:1246-1294`, `:2472-2492`).
- Save failure: a failed save rolls back memory for most changes
  (`:83-119`, `:276-349`, `:551-585`, `:1524-1534`, `:2666-2693`).
- Receipts: a replay with the same key gives the same message and no
  duplicate (`:515-549`).
- Deferred saves (`server/store-deferred-saves.test.ts`, with fake timers):
  many turn ends give one write after 1000 ms (`:33-53`). A durable change
  writes at once and takes the waiting changes with it (`:55-89`). Exit codes
  1 and 70 write nothing (`:104-117`).
- Not tested:
  - a crash in the middle of a write
  - an empty file
  - a corrupt `groups.json` alone
  - valid JSON of the wrong shape
  - what the save after a corrupt `bots.json` writes.

### 6.3 The message database

`server/message-db.test.ts`:

- Rows and the active leaf stay after a reopen (`:60`).
- A legacy JSON thread is imported one time and renamed (`:95`).
- A deleted database file is made again, with a check at most one time each
  second. The test mocks `Date.now` (`:130-143`).
- The file mode is 0600 (`:145`).
- A batch delete is one transaction, and a failure rolls back all of it
  (`:161-190`).
- An index that was dropped is added again on reopen (`:484-509`).

### 6.4 The runtime store and the restart

- `server/runtime/store.test.ts`: a nested transaction is a savepoint, and an
  outer failure rolls back the rows and their events (`:81`). A row that
  fails the schema throws on read, and the other rows still read (`:139`).
  The live index is added to an older file (`:148`).
- `server/runtime/import-legacy.test.ts`: a second import gives 0 rows
  (`:30`). Files that come back after a crash before the rename leave the
  rows as they are (`:160`).
- `server/runtime/runtime.test.ts` and `scenarios.test.ts`: a rerun at most
  one time, a cut after work was given out, "cut twice" fails (`:423`). An
  outward action is not run again (`:1169`, `:1206`). Reruns are paced
  (`:1600`). A rerun that newer work replaced fails (`:1630`). The memory
  freeze hook (`:1652`). Write before act (`:134`, scenarios S23 to S23d at
  `:1058-1134`). Downtime is not counted (S26 at `:1238`).

### 6.5 Time in the tests

- The runtime tests use a fake clock with separate `now` and `monotonic`
  (`server/runtime/testing/fake-clock.ts:3-28`). `sleep` moves only `now`.
- No store or runtime test calls `Date.now`, `Math.random` or a sleep.
- Candidates that can fail by chance:
  - Two tests wait one `setImmediate` tick for a grant
    (`server/store.test.ts:1377`, `:1396`).
  - Some tests find a write by the inode number
    (`server/store.test.ts:466-478`). A file system that uses an inode
    number again can make a "no write" check pass in error.
  - The real-server tests of the marker wait for a server start of up to 60
    to 120 s (`server/data-format.test.ts:205-224`).
  - `server/memory-freeze-restart.ts:47` reads `Date.now()` and
    `process.uptime()` when the caller gives no start time.
- In `runtime.test.ts`, each restart uses a new clock at the same start
  time. So `bootAt` is equal to `createdAt` of the old rows, and the `>=` of
  the "superseded" check (`server/runtime/runtime.ts:430`) can match. The
  tests use separate threads, so they do not meet this case.

## 7. Ours compared

Our crate `bot-core` has only `crates/bot-core/src/lib.rs` today. The
modules below are the ones that step 6 plans, and "no module yet" for step 8.

| Reference | Our crate and module | What we plan | Difference |
|---|---|---|---|
| `server/data-dir.ts`, `ensureDirs` in `server/config.ts:684-693` | `bot-core`, `data_dir.rs` (PR 6.1) | `DataDir` from a path that the shell gives | Same idea. P18 adds mode 0700 and one private write path |
| `server/config.ts`, `server/config-backup.ts` | `bot-core`, `settings.rs` (PR 6.2, 6.3) | `Settings` with `serde`, a missing field gets its default | The reference has no format number in the file. P22 keeps unknown fields. The file format (TOML or JSON) is open |
| `server/atomic.ts` | `bot-core`, `atomic.rs` (PR 6.3) | temporary file, then rename | See `file-modes-atomic-writes-redaction.md` |
| `server/data-format.ts`, `CONTRIBUTING.md:112-218` | no module | nothing | **Not in our plan.** P23 is an optional number in the settings file, not a folder marker |
| `server/doctor/` | no module | nothing | Not in our plan |
| `server/store.ts`, `server/registry-store.ts` (JSON registry) | `bot-core`, step 8, no module yet | SQLite from the first store (D14) | D14 says SQLite from the first store, with no JSON stage. Step 8 names threads and messages. The plan does not say where the bot records go |
| The SQLite registry of `947bc286c6`, dropped in `c986ae827f` (changed in v0.1.195) | `bot-core`, step 8 | One SQLite store, with no second store beside a JSON file | The reference tried rows in SQLite beside `bots.json`, with an import when the file changed, and dropped it for five reasons (section "Changes up to `26a102f16`", point 2). Our step 8 has no JSON file to import, so four of the five reasons cannot happen. The fifth, a backup that copies private threads, is P1533 |
| `server/message-db.ts` | `bot-core`, step 8, no module yet | threads and messages in SQLite with `rusqlite` | The reference has no `user_version`. Since v0.1.190 it sets `busy_timeout = 5000` (`server/message-db.ts:51`) (changed in v0.1.190) |
| `events/<threadId>.ndjson` (`server/harness/bus.ts`) | `bot-core`, step 8 | the event log of each thread | See `event-bus-fold.md`. The plan does not say if the log is a file or a table |
| `server/runtime/store.ts` (`runtime.db`) | `bot-core`, step 13 | assignments, events and inbox in SQLite (D8, `docs/comparison.md:60-63`) | Not step 8. Its transaction rule is in `AGENTS.md` from the start |
| `server/runtime/runtime.ts:109-158` (restart) | `bot-core`, steps 8 and 13 | `changelog.md` section 7 follows the reference | The row cites `:124-138`, which moved to `:125-155`, and it has no fifth branch |
| `server/runtime/types.ts:340-346` (Clock) | all crates | one `Clock` trait | Follows the reference |

## 8. Where we can be better

Each point has a reason of one of these kinds:

- a wrong state that the compiler or the start refuses
- less code
- a known problem of the reference that we do not copy.

1. **A folder format marker, checked before any store opens.** The reference
   has one (`server/data-format.ts:13-100`). P23 calls a format number "a
   proposal, not a fact of the reference", and puts it in the settings file
   with a read-only open. That is out of date. Reason: the marker is the only
   thing that stops an older version at the door (`CONTRIBUTING.md:172-174`).
   We can copy the rule and the test of the two-release step.
2. **`PRAGMA user_version` on our SQLite database, checked at open.** The
   reference names this as its own gap (`CONTRIBUTING.md:189-193`, `:207-218`
   items 1 and 3). Reason: a schema change that breaks an older query is then
   seen at open, not as a failed query later. Our store is new, so the cost is
   one line now.
3. **A failed load can never lead to a save.** `changelog.md` section 7
   already says: "`save` takes a value that only a successful `load` can
   make." The reference breaks this rule in three new places:
   - the seed writes over a corrupt `bots.json` (section 3.6),
   - `groups.json` has no "loaded" guard (`server/store.ts:303-307`),
   - a one-time marker is written after a failed load
     (`server/always-allow.ts:82-85`).

   Reason: a known problem of the reference ("A file written over after a
   failed read"). In Rust, a `Loaded<T>` value that only `load` returns, and
   a `seed` that needs a "the store is empty" proof, make these cases fail
   to compile.
4. **An unreadable store stops the start with one line, the same as the
   marker.** The reference stops for the marker, but starts empty for a
   corrupt `bots.json` and uses defaults for a schema-invalid `config.json`.
   Since `ae6bcd3537` it drops only the bad values of `config.json` (changed
   after v0.1.198, point 3).
   Reason: one rule is less code and the person sees the problem at once.
   The boundary with P22: this point is for a file that is not JSON or that
   the program cannot read. P22 is for one section that fails the schema in
   a file that is valid JSON. P22 keeps that section as raw JSON.
5. **A database file deleted while the program runs is an error.** The
   reference opens a new empty database with no message
   (`server/message-db.ts:35`, `:144-158`). Reason: silent data loss.
6. **Set `busy_timeout`.** At `ed8cb7278` the reference set none. Since
   v0.1.190 it sets 5000 ms on `messages.db`, `runtime.db` and `bursts.db`
   (`server/message-db.ts:51`, `server/runtime/store.ts:236`,
   `server/burst/store.ts:80`). So this point now follows the reference
   (changed in v0.1.190). Reason: without it, a second connection, for
   example a read-only search worker or a backup, fails at once with
   `SQLITE_BUSY`.
7. **Keep the pragmas of the reference:** WAL, `synchronous = NORMAL`, and
   `FULL` for a commit whose result goes out at once
   (`server/message-db.ts:51`, `:230-239`). Since v0.1.190 they also include
   `journal_size_limit = 67108864` and `temp_store = MEMORY` (`:51`) (changed
   in v0.1.190). Reason: the reference uses these settings. Its performance
   record measures the search, not the pragmas.
8. **Identifiers and order for D17.** The reference makes random UUIDs or
   takes the identifier of the caller, and orders events by `AUTOINCREMENT`,
   never by time (`server/runtime/store.ts:142`, `server/runtime/tree.ts:1`).
   Reason: D17 left "the form of a new identifier" open until step 8. Order
   by event identifier removes the clock from the order.
9. **One transaction for each restart decision.** The reference writes
   `restart_reconciled` and the settle in two transactions
   (`server/runtime/runtime.ts:135-142`). Reason: `AGENTS.md` says that a
   state change writes the row and its event in one transaction.
10. **Say the delivery rule of each output.** The reference reports at least
    once (`:795-799`) and polls at most once (`:733`). Reason: "The same work
    done or delivered two times, or lost" is in 6 of 6 periods of the
    changelog. A type for each rule makes the choice explicit.
11. **Run the invariant checks in production too, as a log line.** The
    reference runs them only in tests. Reason: a broken invariant at a
    restart is found sooner (this is a proposal, not a fact of the
    reference).
12. **No deferred save in step 8.** Our store is SQLite, so a small commit is
    cheap. The reference loses up to 1 s of deferred changes at a crash or a
    kill. On Windows, its desktop application stops its server with a kill
    (`server/save-batch.ts:75-84`). Reason: less code, and no loss
    window.
13. **One store back-end, and no switch to a second one** (changed in
    v0.1.195). The reference put a SQLite registry behind an environment
    switch, beside `bots.json`, and dropped it on the same day
    (`c986ae827f`). Reason: a known problem of the reference. Two stores of
    one record disagree, and turning one off loses the changes since. See
    P1532 in the plan.
14. **An index for each lookup that grows with history** (changed in
    v0.1.195). The reference found by a scan a thread by its id, a thread by
    its creation key, and the unreported ended work. Two releases fixed two
    of them (v0.1.194, v0.1.195). Reason: a known problem of the reference
    ("One slow or stuck part blocks all the others"). See P1536.

### 8.1 The problems of `changelog.md` section 5 in this code

| Problem | What the reference does here | Our answer |
|---|---|---|
| State lost at a restart or a crash | `runtime.db` decides from stored rows (section 3.10). WAL with `NORMAL` can lose the last commits at a power loss. Deferred saves lose up to 1 s. A deleted `messages.db` becomes empty. A failed rename of the legacy folder starts an empty folder (`server/config.ts:686-689`). Since v0.1.198 a save that fails after its rename is written over by the next save, but not when the server stops first (`server/atomic.ts:136-148` at `68e42e6e61`) | Points 5, 7, 12. The row of `changelog.md` section 7 must cite `runtime.ts:125-155` and say if we take the fifth branch |
| The same work done or delivered two times, or lost | Message upsert on `(thread_id, id)`. Command receipts in one transaction. Enqueue dedupe (`server/runtime/runtime.ts:236-239`). A rerun can repeat an outward action that the port does not see. A report is at least once, a poll at most once. Parked and woken are two transactions | Points 8, 9, 10 |
| A file written over after a failed read | The marker refuses (writes 2). `messages.db` is never rewritten. The doctor never deletes. But `bots.json` is written over by the seed, `groups.json` has no guard, a marker is written after a failed load, and a schema-invalid `config.json` loses its instances (P22). Since `ae6bcd3537` it loses only the instances that the load dropped (changed after v0.1.198, point 3). (batch 23) Of the new files of v0.1.198, `usage.json` refuses to write, and `bot-link-commands.json` writes over a damaged file (`server/bot-link/link-grants.ts:20-22`, `:34-39` at `68e42e6e61`). Since v0.1.199 a damaged `registry-history.json` reads as empty and is written over, which drops the flip block (section "Changes up to `551b3a887f`", point 7) | Points 3, 4 |
| One slow or stuck part blocks all the others (changed in v0.1.195) | A thread lookup scanned the whole list of a bot with 10,000+ threads, at each routine tick and webhook call (fixed in `26a102f16a`). The restart read every row of `runtime.db` (fixed in `5ffaf742b3`). The keyed create still scans (`server/routes/tasks.ts:228`). Since v0.1.198 the thread rows run their start and repairs in slices of 5 ms, but a lasting failure of a row commit can make a new try in each turn of the event loop (section "Changes up to `68e42e6e61` (v0.1.198): the thread rows", point 11). Since v0.1.199 the folder state parses both JSON files in full at each Cloud health report and flag refresh, and the load-compare yields only between owners (section "Changes up to `551b3a887f`", points 4 and 6) | Point 14, P1536 |
| Tests that fail by chance | The runtime has a fake Clock with `now` and `monotonic`. The store tests use fake timers. Candidates: `setImmediate` waits, inode checks, real-server starts | The `Clock` trait of `changelog.md` section 7. A test of our store opens an in-memory database |

## 9. Not verified

- (batch 26) The bodies of the tests `server/registry-c2-*.test.ts` were
  not read, only their names. The design document was read only in the
  diff of `fc7eb31a5b` and `eaf93fb281`. Nobody ran a flipped folder, the
  launchd loop of point 9 or the wait of the open of point 12 of the
  section "Changes up to `3597bf62b6`".
- The default `busy_timeout` of `node:sqlite`, and the SQLite version in the
  Node of the reference. Since v0.1.190 each of the three databases sets its
  own `busy_timeout`, so the default no longer applies to them.
- What happens upstream when `openRuntimeStore` throws on a corrupt
  `runtime.db` in the constructor of `RuntimeCoordinator`.
- What `open()` of `messages.db` leaves in `handle` when it throws during a
  reopen (`server/message-db.ts:152-155`).
- How `deleteThreads` and the JSON save behave if `COMMIT` fails after the
  JSON save worked.
- That `null` or `{}` in `bots.json` stops the start. This comes from
  reading `server/store.ts:308`, not from a run.
- That a data folder that cannot be written stops the start with an
  uncaught error. This comes from reading `server/config.ts:691`.
- Whether `performance.now()` stops while the computer sleeps on each
  operating system, as `server/runtime/types.ts:343` says.
- Whether the window shows the 503 text of a refused settings save or the
  registry save error.
- `server/doctor/run.test.ts`, `server/doctor.e2e.test.ts` and the tests of
  the other doctor checks: only their test names were read.
- `server/workspace-backup.ts` lines 126-611 and 761-875.
- `server/message-search.worker.ts`, `server/burst/store.ts` (`bursts.db`)
  and `server/cloud-sync-store.ts`. The update to v0.1.190 read only the
  pragmas of `bursts.db` (`server/burst/store.ts:74-85`).
- The internals of `dropRetiredApps`, `grantScopedApps`, the section context
  file, `botSafetyDigest` and `runCommand`.
- The full list of files in the data folder. The search found about 40 JSON
  files and 15 folders by literal names only.
- `docs/files.md` and `docs/plans/2026-09-14-phase-0-foundation.md` have no
  text about the marker or the repairs (search only).
- No test of the reference was run.
- For the update to v0.1.193: whether the release before keeps
  `creationKey` in `bots.json` and `usageLimit` in `runtime.db` when it
  writes the record again. For `runtime.db` the plain `zod` object
  suggests that it drops the field (inferred, not run). Also whether a
  retry after a delete of the thread makes a new thread (inferred).
- For the update to v0.1.195: `server/registry-sqlite.ts` was read in
  ranges at `60b2dfbb04` (1-40, 51-115, 165-215, 300-390), and its test was
  not read. Whether a test covers the hand-written fields of the digest
  (`server/bot-safety-digest.ts:47-62`) was not searched (searched in the
  catch-up after batch 26: a test covers it). The cost of
  `unreportedTerminalIds()` on a large `runtime.db` was not measured. The
  growth of `bots.json` with routine threads comes from a commit message,
  not from a run.
- The citations of the older sections (lines at `ed8cb7278`, `54a74441f` and
  `b73c43d5e`) were not mapped to `26a102f16`. In this range only these
  cited files move: `server/index.ts` (151 hunks, shifts from -8 to +2), `server/config.ts`
  (+1 to +3 lines up to line 714), `server/runtime/store.ts` (+2 after line
  98, +6 after 247, +12 after 333), `server/runtime/runtime.ts` (+3 after
  403, -2 after 442), `server/runtime-coordinator.ts` (+5 after 448, +10
  after 822), `server/steer-queue.ts` (+1 after 121) and
  `server/registry-save.ts` (+2 after 15, +9 after 29). A cite of an older
  commit moves by the same amount only if it was still correct at
  `eb9059671`.
- For the update to v0.1.198: the loop of a failed row commit (section
  "Changes up to `68e42e6e61` (v0.1.198): the thread rows", point 11) comes from the code, not from a
  run. Whether some caller of `commitRegistryChange` queues a save in its
  `onRollback` was not searched. The tests of the rows were read only to
  confirm behaviour: `server/registry-rows-faults.test.ts`,
  `server/registry-rows-review.test.ts` (test names and two cases) and
  `server/owned-file.test.ts`. `server/registry-rows.test.ts`,
  `server/registry-rows.diff.test.ts`, the `plan()` tests and
  `scripts/bench-registry.ts` were not read. `server/bots-text.ts` was read
  in the range 1-200 only.
- For the update to v0.1.198 (section "Changes up to `68e42e6e61`
  (v0.1.198): the start reads less of `messages.db`"): the times (2.8 s
  cold for the live pages, 2.5-6.9 s and 0.1-0.2 s for the name index) come
  from the commit text, not from a run. That SQLite 3.53 and 3.54 read the
  whole table without `INDEXED BY` comes from the code comment
  (`server/message-db.ts:679-680`). The SQLite version of the Node that the
  reference ships was not checked.
- For batch 23: whether a workspace backup carries `bot-link-commands.json`
  and `skills-library/usage.json` was not checked. That a row written
  before v0.1.198 keeps its old mask comes from the code of `appendMessage`
  (the mask runs only at write), not from a run. `redactBotAuthored`
  (`server/message-redaction.ts`) was not read beyond its call.
- For batch 24: the commit `1796a926ac` was read in the code and its test,
  not in a run of the workflow. Whether the GitHub list of releases is in
  order of tag, and whether the merge of its pages can change a tag name,
  was not checked. The test files `server/bots-text.test.ts` and
  `server/bot-safety-digest.test.ts` were not read. The `design:NN` cites
  of this file are at version 4 of `docs/design/threads-in-sqlite.md`
  (`2bd09a761d`) and are not mapped to version 5 (`2987e6967c`). Version 5
  was read only at `:11-16`, `:111-112`, `:241-288`, `:1078-1082`,
  `:1182-1184`, `:1345` and `:1481`. That a thread added to a second owner
  is missed by the owner index comes from the code of `visit`
  (`server/thread-lookup.ts:78-104`), not from a test.
- For batch 25 (section "Changes up to `551b3a887f`"): the cost of
  `folderState` on a large `bots.json`, and the length of one load-compare
  step for a bot with ten thousand threads, come from the code, not from a
  run. `aa5a77820f` and `13808e49bb` were read in their code. Of their
  tests, `server/registry-c1-fences.test.ts`,
  `server/registry-c1-history.test.ts` and
  `server/registry-c1-backups.test.ts` were read only for test names and
  for the duplicate creation key. Of `c4ec7ec5c6`, only
  `server/registry-folder.ts` was read; `server/cloud-backup-stage.ts` and
  the Cloud backup stage were not. That 0.1.198 keeps a version-2
  `registry.db` comes from its code at the tag `v0.1.198`, not from a run.
  Whether some writer deletes `registry-history.json` (other than a
  restore of a workspace backup, which leaves it out) was not searched.
  The cites of `server/index.ts` in this file that are labelled at a
  commit older than `741b0e8684` were mapped by the text for the anchors of
  the table in point 11 of that section only; the other old cites were not
  mapped.
