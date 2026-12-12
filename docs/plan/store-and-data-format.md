# Plan: The store and the data format

The proposals from the research file
[`../research/features/store-and-data-format.md`](../research/features/store-and-data-format.md)
(batch 4, reference commit `ed8cb7278`; updated on 2026-12-02 with the
commits from `fa1a92378` to `54a74441f`, the tag v0.1.190, and on
2026-12-03 with the commits from `54a74441f` to `b73c43d5e`, the tag
v0.1.192, and from `b73c43d5e` to `eb9059671`, the tag v0.1.193; updated
on 2026-12-05 to commit `26a102f16`, the tag v0.1.195; updated on
2026-12-06 to `2bd09a761d` (v0.1.197) and to `68e42e6e61` (v0.1.198), and
by batch 23 with the notes of batches 20 to 22, and on 2026-12-07 to
`741b0e8684` (after v0.1.198) by batch 24, and on 2026-12-08 to
`551b3a887f` (v0.1.199 and after) by batch 25. The commits from
`ed8cb7278` to `fa1a92378` are not read). The steps, the pull requests
and the order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file.

- **Steps:** 6, 8, 13.
- **State:** all open.
- **The main finding:** the reference keeps one format marker on the whole
  data folder and refuses to start on a newer format. Since v0.1.178 it
  writes format 2, so an unreadable marker also stops the start
  (`server/data-format.ts:13`, `:51-60`). But a corrupt store file loads as
  empty, and the next save can write over it.

## Proposals

- **P74 (step 6). A format marker for the data folder, read before any store
  opens.** The code has `writes` and `reads`. A marker above `reads` stops
  the start with one line and changes nothing. A format change takes two
  releases. A test compares the numbers with the last release.
  - Kind: follows the reference. If accepted, it replaces P23.
  - Source: `server/data-format.ts:13-100`, `:128-137`, `server/index.ts:654`,
    `:666`, `CONTRIBUTING.md:112-166`, `scripts/record-data-format.mjs:8-37`.
  - Changes: PR 6.1, and a decision.
- **P75 (step 8). `PRAGMA user_version` on the database, checked at open.**
  A database above the known version is refused with the same line as the
  marker.
  - Kind: better than the reference.
  - **Problem in the reference:** The databases have no schema version. An
    older release does not see a newer schema until a query fails, and a
    format change can lose data on a rollback (`CONTRIBUTING.md:189-201`,
    `:223-224`). The release problem: "The updater loops, sticks or breaks
    the window" (v0.1.144, v0.1.153).
  - Why: the reference finds its schema by its columns, so it does not see
    a change that breaks an older query. It names this as its own gap.
  - Source: `CONTRIBUTING.md:189-193`, `:207-218`, `server/message-db.ts:51-112`,
    `server/runtime/store.ts:115-162`.
- **P76 (steps 6 and 8). A failed load can never lead to a save.** A save
  takes a value that only a good load makes. A seed needs proof that the
  store is empty. Add a test for each case that the reference gets wrong:
  1. The seed writes a default bot over a corrupt `bots.json`.
  2. The next room change writes over a corrupt `groups.json`.
  3. A one-time marker is written after a failed load.
  - Kind: better than the reference.
  - **Problem in the reference:** A corrupt `bots.json` loads as no bots, so
    the start seeds a default bot and writes it over the file
    (`server/store.ts:299-302`, `:2248-2254`; `server/index.ts:2808`). A
    corrupt `groups.json` loads as no rooms, and the next room change writes
    over it (`server/store.ts:304-308`). The grant recovery writes its
    one-time marker after it ran on no bots (`server/store.ts:428`;
    `server/always-allow.ts:85`). The release problem: "A file written over
    after a failed read" (v0.1.103, v0.1.107).
  - Source: `server/store.ts:296-307`, `:427-432`, `:2249-2254`,
    `server/index.ts:2808`, `server/tested-ai.ts:316-319`,
    `server/always-allow.ts:62-85`.
  - Changes: PR 6.2, PR 6.3, step 8. Related: P22.
- **P77 (steps 6 and 8). A store file that is not JSON, or that cannot be
  read, stops the start with one line.** It does not load as empty. P22
  stays the rule for one bad section in a file that is valid JSON.
  - Kind: better than the reference.
  - **Problem in the reference:** A corrupt `bots.json` starts the app with
    no bots. An invalid `config.json` starts it with the defaults and only a
    log line. The person sees an empty or reset app, not the cause
    (`server/store.ts:299-302`; `server/config.ts:699-713`). The release
    problem: "A file written over after a failed read" (v0.1.103, v0.1.151).
  - Why: one rule, and the person sees the problem at once. The reference
    stops for the marker but starts empty on a corrupt store.
  - Source: `server/data-format.ts:55-59`, `server/store.ts:296-301`,
    `server/config.ts:698-713`, `:884-885`.
- **P78 (step 8). The pragmas:** `journal_mode = WAL`, `synchronous =
  NORMAL`, `FULL` for a commit whose result goes out at once, and a
  `busy_timeout`.
  - Kind: follows the reference, with one change: the reference sets no
    `busy_timeout`, so a second connection fails at once.
  - **Changed in v0.1.190:** the change is no longer needed. Since
    `b9bc3f6b4` the reference sets `busy_timeout = 5000` on `messages.db`,
    `runtime.db` and `bursts.db`. It also sets `journal_size_limit =
    67108864` (64 MiB) and `temp_store = MEMORY`. So P78 now follows the
    reference with no change, and it can take the two new pragmas too
    (`server/message-db.ts:51`, `server/runtime/store.ts:236-240`,
    `server/burst/store.ts:79-85`, lines at `54a74441f`). P1230 below is
    about the place where the pragmas are set.
  - Source: `server/message-db.ts:48-50`, `:228-238`,
    `server/runtime/store.ts:235-238` (at `ed8cb7278`).
- **P79 (step 8). A database file deleted while the program runs gives a
  typed error.** It never opens a new empty database.
  - Kind: better than the reference, which loses the data with no message.
  - **Problem in the reference:** When `messages.db` is deleted while the
    program runs, the next read opens a new empty database. The messages are
    gone and the person gets no message (`server/message-db.ts:35-36`,
    `:144-158`). The release problem: "The same work done or delivered two
    times, or lost" (v0.1.95).
  - Source: `server/message-db.ts:35`, `:144-158`, `server/message-db.test.ts:130-143`.
- **P80 (step 8). The form of an identifier, and one order of events.** The
  caller makes a random identifier for a thread, a turn and a message. Each
  event gets an `AUTOINCREMENT` identifier. "What happened after X" uses
  the event identifier, never a time.
  - Kind: follows the reference ("a clock can step back").
  - Source: `server/runtime/store.ts:142`, `server/runtime/tree.ts:1`,
    `:104-132`.
  - Changes: the open risk of D17. Related: P39.
- **P81 (step 8). A choice: the event log of a thread is an NDJSON file, as
  the reference, or a table.** A table gives one transaction with the
  message row.
  - Source: `server/harness/bus.ts:229-252`.
- **P82 (step 8). No deferred save.** Each change commits at once.
  - Kind: better than the reference, which loses up to 1 s of changes at a
    kill. Its desktop app stops the server with a kill on Windows.
  - **Problem in the reference:** A kill or a crash loses the changes of up
    to the last 1 s, because they wait in memory. On Windows the desktop app
    stops the server with a kill (`server/save-batch.ts:45`, `:74-83`). The
    release problem: "State lost at a restart or a crash" (v0.1.74,
    v0.1.165) and "Process control on Windows" (v0.1.140).
  - Source: `server/save-batch.ts:44-85`, `server/store-deferred-saves.test.ts:104-117`.
- **P83 (step 13). One transaction for each restart decision, and a stated
  delivery rule.** The `restart_reconciled` event and the settle are one
  transaction. The parked state and its inbox item are one transaction. A
  type states "at least once" or "at most once" for each output.
  - Kind: better than the reference, which uses two transactions here.
  - **Problem in the reference:** A crash between the `restart_reconciled`
    event and the settle leaves a "failed" event on a row that still runs
    (`server/runtime/runtime.ts:135-142`, `:766-768`). A poll marks items
    delivered before the host uses them, so a crash can lose an item
    (`:733`). A report goes out before its mark, so a crash can send it two
    times (`:794-799`). The release problem: "State lost at a restart or a
    crash" (v0.1.165) and "The same work done or delivered two times, or
    lost" (v0.1.108, v0.1.150).
  - Source: `server/runtime/runtime.ts:135-142`, `:157`, `:568-572`, `:733`,
    `:790-803`.
- **P84 (step 13). Do we take the fifth restart branch?** A cut turn fails
  when it used the browser during a freeze for want of memory. The hook is
  in the host, not in the runtime.
  - Kind: a choice. The reference added it in commit `01bcd69ed` (#7228),
    after v0.1.178.
  - Source: `server/runtime/runtime.ts:109-158`, `:140-142`,
    `server/memory-freeze-restart.ts:40-55`.
- **P85 (step 13). After a restart, run the invariant checks one time and
  log each broken rule.**
  - Kind: better than the reference, which runs them only in tests.
  - **Problem in the reference:** No code outside the tests calls the
    invariant checks. A rule that a restart breaks in a real data folder
    stays hidden (`server/runtime/invariants.ts:37`;
    `server/runtime/index.ts:7`). The release problem: none; this is a
    judgment call.
  - Source: `server/runtime/invariants.ts:37-126`.

## New facts for choices and proposals that exist

- **The settings format (a choice of step 6):** the reference uses JSON and
  removes a byte-order mark before the parse (`server/config.ts:696`,
  `server/data-format.ts:35`).
- **P23:** the reference has a format number. It is on the folder, not in
  the settings file (P74).

## New proposals from the update to `54a74441f` (v0.1.190)

The source is the section "Changes up to `54a74441f` (v0.1.190)" of
[`../research/features/store-and-data-format.md`](../research/features/store-and-data-format.md).
It covers the commits from `fa1a92378` to `54a74441f`. Each line of the
reference here is at `54a74441f`. The main session gives the P-numbers.

- **P1230 (step 8). One function opens each SQLite file of the data folder
  and sets its pragmas.** `bot-core` has one `open_database(path)` that sets
  WAL, `synchronous = NORMAL`, `busy_timeout`, `journal_size_limit` and
  `temp_store` on each file, and none on an in-memory database. One test
  opens each database of the store and reads the pragmas back.
  - Kind: better than the reference.
  - **Problem in the reference:** each store sets its pragmas by hand, in
    three forms: one `exec` with five pragmas (`server/message-db.ts:51`;
    six since v0.1.192, see below),
    five `exec` calls behind a check (`server/runtime/store.ts:235-240`),
    and five `exec` calls behind another check
    (`server/burst/store.ts:79-85`). Until v0.1.190 no store set
    `busy_timeout`, so a second writer failed at once with `SQLITE_BUSY`.
    `bursts.db` ran with the default `synchronous` until v0.1.190
    (`b9bc3f6b4`). No release note of section 5 of `changelog.md` names
    this, so it is a judgment call. The nearest problem is "One slow or
    stuck part blocks all the others": a locked file failed at once.
  - Why: one place for the pragmas means a new database cannot miss one.
    Less code.
  - Source: `server/message-db.ts:51`, `server/runtime/store.ts:224-243`,
    `server/burst/store.ts:74-85`.
  - Changes: step 8 (the store module). Related: P78, P75.

## New facts at `54a74441f` for proposals that exist

- **P74:** the data format did not change up to v0.1.190. The released
  record is `{ "version": "0.1.190", "writes": 2, "reads": 2 }`
  (`server/data-format-released.json:1-5`). Two new optional fields took no
  new format: `titleMode` on a task (`server/store.ts:115`, `0897f8978`) and
  the placement fields of a queued follow-up (`server/steer-queue.ts:62`,
  `c639a6fa2`). This follows rule 1 of `CONTRIBUTING.md:129-135`. Not
  verified: whether an older build keeps `titleMode` when it writes the
  task again after a rollback.
- **P75:** there is still no `user_version` in the reference. A search of
  `server/` at `54a74441f` finds none.
- **P76, P77:** the main claims hold at `54a74441f`. A corrupt `bots.json`
  loads as no bots (`server/store.ts:291-295`), the seed can then write over
  it (`:2244-2248`, `server/index.ts:2814`), and the grant recovery still
  runs on the empty list (`server/store.ts:420`). A schema-invalid
  `config.json` still loads with the warning "ignoring ... and using
  defaults" (`server/config.ts:672`). The lines of P76 and P77 are at
  `ed8cb7278`. The research file has a table of the moved anchors.
- **P79:** the behaviour is the same. The lines moved to
  `server/message-db.ts:37-38` and `:145-159`.
- **P80:** `c639a6fa2` and `ee822b57e` show one more case of an order that
  must be stored. The place of a message queued "first" was computed when
  it was queued and not stored, so a restart lost it. A row with no time
  got `Date.now()` again at each start. v0.1.190 stores two hints in the
  payload and gives such a row the time `0` (`server/steer-queue.ts:62`,
  `:67-71`, `:90`). It fixes one case of "State lost at a restart or a
  crash". This is a reason for P80: an order is a stored value, never a rule
  that runs again at a restart. The queue is in
  [`queue-and-steer.md`](queue-and-steer.md) (P34).
- **P83, P84:** the restart rule of the runtime is the same at
  `54a74441f`. `Runtime.open()` is at `server/runtime/runtime.ts:112-162`,
  with the five branches of a running row at `:133-151`.
- **The private files of the doctor:** the list has 13 names
  (`server/doctor/checks/secret-modes.ts:10-18`), and a new secret file
  needs a line in it by hand. The doctor is not in our plan. P871 of
  [`workspace-backup.md`](workspace-backup.md) and P18 answer the same
  problem for our data folder.

## New facts at `b73c43d5e` (v0.1.192) for proposals that exist

The source is the section "Changes up to `b73c43d5e` (v0.1.192)" of
[`../research/features/store-and-data-format.md`](../research/features/store-and-data-format.md).
Each line of the reference here is at `b73c43d5e` (2026-12-02, the tag
v0.1.192). This update has no new proposal for this file.

- **P74:** the data format did not change up to v0.1.192. The released
  record is `{ "version": "0.1.192", "writes": 2, "reads": 2 }`
  (`server/data-format-released.json:1-5`). The two release commits
  `49fea0d26` and `8017cc84d` change only the version.
- **P75:** there is still no `user_version` in the reference.
- **P78:** the reference now also sets `cache_size = -16384`, a page cache
  of 16 MiB, on `messages.db` only (`server/message-db.ts:51`, commit
  `173f6235e`). No commit message or comment gives a measured gain. To
  follow the reference, P78 takes the same pragma for the message store.
  Whether to set it on the other stores too is a judgment call.
- **P1230:** the problem text says "one `exec` with five pragmas". At
  `b73c43d5e` that line sets six, and only `messages.db` sets
  `cache_size`. So the three stores differ more now. This supports one
  place for the pragmas, with a value for each store where the reference
  has one.
- **P79 and a note for step 8 (prepared statements).** The reference keeps
  one prepared statement for each SQL text, for the life of the open
  handle (`server/message-db.ts:36`, `:162-170`). It empties the cache when
  the handle changes (`:155`, `:983`). It keeps SQL with one `?` for each
  input item out of the cache (`:574`, `:660-661`, `:814-815`, `:855-856`).
  Because it opens a new empty file when the old file is deleted, it
  needed a guard so that a statement never runs on the other connection
  (`:162-165`, commit `665f06f63`). The guard came in the same merge as
  the cache (`7f049de63`), so no release had the problem. With P79 our
  store does not open a new file in place of a deleted one, and a cache
  that belongs to one connection cannot run on another. Step 8 can cache
  the statements of each connection by SQL text, and keep SQL with a
  variable number of `?` out of the cache. Which Rust crate gives such a
  cache is not checked here.
- **Lines that moved:** `server/message-db.ts:145-159` (P79) is now
  `:145-160`. `server/index.ts:2814` (P76, P77) is `:2810` at
  `b73c43d5e`.

## New proposals from the update to `eb9059671` (v0.1.193)

The source is the section "Changes up to `eb9059671` (v0.1.193)" of
[`../research/features/store-and-data-format.md`](../research/features/store-and-data-format.md).
It covers the commits from `b73c43d5e` to `eb9059671` (2026-12-03, the
tag v0.1.193). Each line of the reference here is at `eb9059671`. The 

- **P1260.** The proposal for a keyed thread create is P1260 in
  [`threads.md`](threads.md), with its unique index and one transaction.
  The option of a receipt that stays after a delete is item 5 of P1260.

- **P1268 (step 8, with P74). A row of JSON keeps the fields that its
  reader does not know.** The record types of `bot-core` that the store
  keeps as JSON keep unknown fields: `#[serde(flatten)] extra:
  serde_json::Map`. A write keeps them in the row. A test reads a row with an
  unknown field, changes one known field, and writes the row. The unknown
  field is still there.
  - **Problem in the reference:** rule 1 of `CONTRIBUTING.md` allows "a
    new optional field in a JSON file whose older readers ignore fields
    they do not know" (`CONTRIBUTING.md:132-133`). The row schema of
    `runtime.db` is a plain `zod` object, which strips unknown keys
    (`server/runtime/store.ts:58`). So the release before drops
    `usageLimit` when it writes the row again (inferred, not run). The
    rule says "fine", but the field is lost. This is a judgment call. The
    nearest theme is "State lost at a restart or a crash".
  - Why: a rollback of one release then loses no field. It makes rule 1
    of the reference true for our store.

## New facts at `eb9059671` (v0.1.193) for proposals that exist

- **P74:** the data format did not change up to v0.1.193. The released
  record is `{ "version": "0.1.193", "writes": 2, "reads": 2 }`
  (`server/data-format-released.json:1-5`, commit `178c9c6475`). Three new
  optional fields took no new format: `creationKey` on a thread
  (`server/task-record.ts:15-19`), `usageLimit` in a row of `runtime.db`
  (`server/runtime/store.ts:58`), and a room's `defaultKind` and
  `crossDepartment`. One new partial index took none either
  (`server/message-db.ts:77`). Each follows rule 1 of
  `CONTRIBUTING.md:129-134`.
- **P75:** there is still no `user_version` in the reference.
- **P80:** `62f65afba0` keeps the order of the keys of a new thread in
  the JSON text: `threadId`, `title`, `createdAt`, `updatedAt`
  (`server/task-record.ts:14-19`). The comment says that the files "have
  always stored" that order. The behaviour does not change. For our
  store, the order of the columns is fixed by the schema, so this needs
  no rule.
- **P79:** a rollback in `messages.db` now also empties the name index
  of attachments in memory (`server/message-db.ts:187`, `:200`, `:244`,
  `:432`, commit `52e796a492`). So the reference has two caches in memory
  that must follow each rollback. With P79, a cache that belongs to one
  connection and to one transaction cannot keep a value of a write that
  rolled back.

## New proposals from the update to `26a102f16` (v0.1.195)

The source is the section "Changes up to `26a102f16` (v0.1.195)" of
[`../research/features/store-and-data-format.md`](../research/features/store-and-data-format.md).
It covers the commits from `eb9059671` to `26a102f16` (2026-12-05, the tag
v0.1.195). Each line of the reference here is at `26a102f16`, except the
lines of the dropped file `server/registry-sqlite.ts`, which are at
`60b2dfbb04` because the file is not at the tag. The new proposals are P1532
to P1536.

- **P1532 (step 8, with D14). One store back-end, and no switch to a second
  one.** Each kind of record has one store in `bot-core`. A new storage
  form comes as a migration with the two-release rule of P74, never as a
  second store that a setting turns on beside the first.
  - Kind: better than the reference.
  - **Problem in the reference:** `947bc286c6` put a SQLite registry behind
    `OMB_REGISTRY_STORAGE=sqlite`, beside `bots.json`, and imported the file
    again when it changed (`60b2dfbb04:server/registry-sqlite.ts:24-31`,
    `:308-312`). The same day `c986ae827f` dropped it: "a rewritten
    bots.json replaced newer rows on the next start, turning it off lost
    everything since, other readers of bots.json saw stale data". The
    JSON registry is back (`server/store.ts:269`). The release problem: "A
    feature added, then removed or reversed" (section 6). It never reached
    a release, so this is a judgment call that confirms D14.
  - Why: two stores of one record disagree, and each switch between them
    loses the changes of the other.
- **P1533 (step 8, with the backup of `workspace-backup.md`). A backup reads
  the store through the store.** A backup never copies a database file as
  it is. It reads the rows through `bot-core`, with the same filter of
  private threads and secrets as each other export, or it uses the SQLite
  backup API and then removes the private rows from the copy. A test puts a
  private thread in the store and checks that the backup does not have it.
  - Kind: better than the reference.
  - **Problem in the reference:** the dropped SQLite registry was not safe
    because "backups copied private threads raw" (`c986ae827f` message;
    `60b2dfbb04:server/registry-sqlite.ts:1-4`). The backup filtered the
    JSON file, and the new file went past the filter. The release problem:
    "A secret or an access right in the wrong place" (v0.1.193: "a full
    workspace backup no longer carries the mailbox passwords or the key
    that opens them").
  - Why: each new table is then in the backup with the filter, with no
    change to the backup.
- **P1534 (step 8). An access change is saved by the call that makes it.**
  Each change of an approval level, a grant, a tool scope, a folder or the
  audience of a bot or a thread commits its row in that call (P82). So the
  store needs no digest to find a change that a later save did not name. A
  test changes each access field and reads it from a new connection.
  - Kind: better than the reference.
  - **Problem in the reference:** a save of `bots.json` writes only the bots
    that it names, so a digest of the access fields of every other bot finds
    a change made in place (`server/bot-safety-digest.ts:1-4`,
    `server/bots-text.ts:43`). The faster digest of v0.1.195 writes the
    seven thread fields out by hand (`server/bot-safety-digest.ts:47-62`),
    apart from the list `THREAD_SAFETY_FIELDS` (`:13-15`). A field added to
    the list and not to the code is left out, and a revocation of it is not
    saved until its bot is named (inferred, not tested). The release
    problem: "A secret or an access right in the wrong place" (v0.1.178
    "Automations stay within the accounts each bot may use.", v0.1.181).
    The failure was not seen, so this is a risk. (A test covers the copy
    in `botSafetyDigest`. See "Notes of the team worktree" at the end of
    this file.)
  - Why: no second list to keep in step with the type.
- **P1535 (step 8, judgment call). Memory changes only from the committed
  row.** The store writes the row in a transaction, then puts the written
  value in its cache. A failed write leaves the cache as it was. There is
  no rollback of objects in memory.
  - Kind: better than the reference.
  - **Problem in the reference:** the reference changes the objects in
    memory first, then saves, and on a failed save restores a copy
    (`server/registry-save.ts:18-27`). Since v0.1.195 the copy can be of one
    thread only (`:29-38`), and the rule that the change touches only that
    thread is a comment (`:15-17`). A change that also edits a second
    thread would keep that edit in memory after a failed save, and the next
    save would write it. No call at the tag was seen to do this
    (`mirrorActiveTask` changes only bot fields, `server/store.ts:2116-2121`),
    so this is a risk for a later call (inferred). No release problem names this, so it is a judgment call.
    The nearest theme is "State lost at a restart or a crash".
- **P1536 (steps 8 and 13). An index for each lookup that grows with
  history.** Step 8: a unique index on `(bot_id, creation_key)` answers the
  keyed create of P1260, and the primary key answers a thread by its id.
  Step 13: `reported_at` is a column, with a partial index on the ended rows
  where it is `NULL`. A test runs `EXPLAIN QUERY PLAN` for each of these
  reads and checks that it uses an index and has no `SCAN` of the table. A
  test of the time would fail by chance (P17).
  - Kind: better than the reference.
  - **Problem in the reference:** a bot that routines or webhooks drive
    keeps a thread for each run, with no limit (`26a102f16a` message). The
    capacity check found each thread with a scan, "about 250 ms per check at
    10,000 threads", and froze the server (fixed with an index,
    `server/thread-lookup.ts:6-38`). The restart read every row of
    `runtime.db` (fixed with two new reads, `server/runtime/store.ts:250-253`).
    The keyed create still scans (`server/routes/tasks.ts:228`,
    `server/routes/channels.ts:205`), and `reportedAt` is only in the JSON
    (`server/runtime/store.ts:250-251`). The release problem: "One slow or
    stuck part blocks all the others" (v0.1.194 "Servers with a long history
    of bot hand-offs start faster.", v0.1.195 "Clouds with many routine or
    webhook runs no longer freeze."). The row "The runtime scans all ended
    work" of `changelog.md` section 7 gives the same answer for step 13.

## New facts at `26a102f16` (v0.1.195) for proposals that exist

- **P74:** the data format did not change up to v0.1.195. The released
  record is `{ "version": "0.1.195", "writes": 2, "reads": 2 }`
  (`server/data-format-released.json:1-5`, commit `fdc03aea58`).
- **P75:** there is still no `user_version` in the reference. The dropped
  SQLite registry had none either (`60b2dfbb04:server/registry-sqlite.ts:172-208`).
- **P78:** the dropped registry used `synchronous = NORMAL`
  (`60b2dfbb04:server/registry-sqlite.ts:172`), and its drop names "commits
  were not synced to disk" as the first reason (`c986ae827f`). The JSON
  registry that it replaced syncs `bots.json` to disk at each write (the
  header of the dropped file says "fsyncing ... bots.json",
  `60b2dfbb04:server/registry-sqlite.ts:1-4`). So P78 keeps `FULL`
  for each commit whose result goes out at once.
- **P76, P77:** the drop names "a rewritten bots.json replaced newer rows on
  the next start" (`c986ae827f`). A second copy of a record is one more
  way for an old file to win. Our step 8 has no JSON file of records, so
  this case cannot happen (P1532).
- **P83:** the restart of the reference reads only the rows that it needs
  since `5ffaf742b3` (`server/runtime/runtime.ts:160`, `:403-406`). The two
  transactions of P83 did not change.
- **P1260:** the keyed create of the reference still finds the key with a
  scan of all threads (`server/routes/tasks.ts:228`). P1536 adds the unique
  index that P1260 already names.

## Corrections to our documents

- Lines of the reference moved in the range: `server/message-db.ts:51`
  (P78, P1230 and the facts of v0.1.192) is `:53`, and `:36` is `:38`.
  `server/index.ts:2810` (P76, P77) is `:2811`. `server/store.ts:2244-2248`
  is `:2239-2246`.
- No statement of this plan file is wrong because of the range.
- Lines that moved from `eb9059671` to `26a102f16` (the research file has
  the table): `server/index.ts:2811` (P76, P77) is `:2812`.

## New proposals from the update to `2bd09a761d` (v0.1.197)

The update read the owned commits of batch 21 in `26a102f16..2bd09a761d`
(v0.1.196 and v0.1.197, both published on 2026-12-05). The research file
has the facts in its section "Changes up to `2bd09a761d` (v0.1.197)". Each
line of the reference here is at `2bd09a761d` (the tag v0.1.197), unless a
line names another commit. The agent numbered the proposals with the
prefix YB. The main session gives the P-numbers.

- **P1586 (step 6, with P74, small). The built program states its own data
  format.**
  - Kind: better than the reference.
  - **Problem in the reference:** the numbers of the format come from a
    regular expression over the source text
    (`scripts/record-data-format.mjs:8`, `:11-15`). The release record and,
    since v0.1.196, the image labels use it
    (`.github/workflows/docker.yml:647-655`). The health report uses `null`
    for a marker that cannot be read (`server/data-format.ts:45-49`), and an
    older home sends no value (`docs/cloud-pro.md:1835`). So one reader has
    "absent", `null` and a number. No release names this problem.
  - What: a command of `bot-cli` prints `{ reads, writes }` from the
    compiled constants and the marker of the folder. The marker is a typed
    state: none, a number, or "cannot be read". The release record takes
    the numbers from that command.
  - Option b: no command. Our product is a desktop app (D10), and only an
    updater would read it.

## New facts at `2bd09a761d` (v0.1.197) for proposals that exist

- **P1532 and D9 (one store back-end).** The reference tries a SQLite
  registry again, as a design of 1,037 lines in four stages
  (`docs/design/threads-in-sqlite.md`). Most of its parts (a history of
  file hashes, an `undo` record, `registry.generation`, tombstones, buttons
  for recovery) come from two files that must stay one truth: the JSON
  records and the rows (design:567-682). Its own list of later work ends
  with "Bot and room records in `registry.db`", which "Ends the two-file
  commit" (design:963). At v0.1.197 the reference still writes no
  `registry.db` (the research file, section "Changes up to `2bd09a761d`",
  point 2). This supports "SQLite from the first store".
- **P1535 (memory changes only from the committed row).** Since v0.1.196
  each change of the `Store` names its threads with a required
  `ThreadChange` (`server/store.ts:629-635`,
  `server/registry-threads.ts:9-32`). Only a check in test mode finds a
  change that edits a thread that it did not name
  (`server/registry-save.ts:59-75`). The design plans a compare each 60 s in
  production that writes such a change (design:1033-1037). With P1535 a
  thread changes only through a call that names it, so no check and no
  compare are needed. A second case: a failed batched save keeps the
  outside marks only in memory (`server/save-batch.ts:38-49`,
  `server/host/outside-lineage.ts:149-153`). (This second case is gone
  since v0.1.201. See "Notes of the team worktree" at the end of this
  file.)
- **P1536 (an index for each lookup).** The reference measures one thread
  change at 11,168 threads: 10.7 MB written, 72.7 ms for a create at the
  median (design:112-124). Its bench gates on bytes, syncs and CPU, never on
  the wall time (`scripts/bench-registry.ts`, the message of `eedc095d87`).
  A done-when for P1536: a test with 10,000 threads counts the bytes and
  the syncs of one change of each kind and checks that they do not grow
  from 100 threads.
- **P76 (a failed load never leads to a save).** The design plans a
  `RegistryLoadError` for stage (c), so that a load error no longer gives
  "zero bots" (design:686-690). At `2bd09a761d` the catch is still there
  (`server/store.ts:291-300`).
- **P75 and P78.** The planned `registry.db` has `user_version = 1`
  (design:203, :266-271), `synchronous = NORMAL` before the flip and `FULL`
  after, and `wal_autocheckpoint = 0` with a checkpoint when idle
  (design:176-183). None of it is built.
- **P74.** Its sources moved: `server/data-format.ts:13-100`, `:128-137`
  and `scripts/record-data-format.mjs:8-37` are now `:13-106`, `:134-143`
  and `:8-45`.

## New proposals from the update to `68e42e6e61` (v0.1.198)

The update read the owned commits of batch 22 in `2bd09a761d..68e42e6e61`
(v0.1.198). The research file has the facts in its sections "Changes up to `68e42e6e61` (v0.1.198): the thread rows" and "Changes up to `68e42e6e61` (v0.1.198): the start reads less of `messages.db`". Each
line of the reference here is at `68e42e6e61` (the tag v0.1.198), unless a
line names another commit. The agent numbered the proposals with the
prefix ZA. The main session gives the P-numbers.

- **P1628 (step 8). A background write that fails waits before it tries
  again.** A background writer of the store (for example an index that the
  store can make again) keeps what it owes after a failure. It tries again
  after a delay that grows to a limit, never in the next turn with no
  delay. It logs one line for each distinct error.
  - Kind: better than the reference. The loop is read in the code, and
    nobody ran it.
  - **Problem in the reference:** when a row commit fails and the file is
    not damaged, `failed()` calls `onSettled`
    (`server/registry-rows.ts:643-653`). `onSettled` marks both files as
    owed again and queues a new flush with `setImmediate`
    (`server/registry-dual.ts:65`, `:137-141`). The flush plans the same
    rows and fails again (`server/registry-rows.ts:297-303`). So a full
    disk, or a lock that another process holds, starts a new try in each
    turn of the event loop. With a held lock, each try can block the server
    for up to 100 ms (`server/registry-db.ts:19`). The same file has the
    correct pattern for a failed open: 1 minute, then two times as long, up
    to 6 hours (`server/registry-rows.ts:677-682`). The release problem:
    "One slow or stuck part blocks all the others" of section 5 (for
    example v0.1.177: "A stuck Docker no longer slows every check by 10
    seconds."). This case is new in v0.1.198 and no release names it.
  - Done when: a test holds the database lock for 2 s and counts the
    tries. The count is small and does not depend on the speed of the
    loop.
  - Why: a failure that lasts costs a few tries for each hour, not one try
    for each turn of the loop.

- **P1630 (step 8). The names of attachments are rows of an indexed table,
  written with the message.** The message store writes one row for each
  attachment name of a message into `attachment_refs (name, thread_id,
  message_id)`, in the transaction of the message. An index on `name`
  answers "which threads name this file". A delete of a message or a
  thread removes its rows in the same transaction. Nothing is built at
  start.
  - Kind: better than the reference.
  - **Problem in the reference:** the threads that name an upload come
    from a map in memory. Each start builds the map again from each row of
    `messages.db` (`server/message-db-attachment-names.ts:1-4`, `:13-17`).
    The comment says that the SQL search before the map held a server for
    79 s for each refused file (`:2-3`). v0.1.198 builds the map in slices,
    so the server can answer between them, but a query that comes before
    the end still builds the rest at once (`:151-153`). The release
    problem: "One slow or stuck part blocks all the others" of section 5
    (for example v0.1.184: "One saved key with a stray character can no
    longer take a Cloud down."). This case is from the commit `c84d30bc90`
    of v0.1.198, not from a release note.
  - Done when: a test writes, edits and deletes messages and compares the
    answer of the index with a full scan. The query plan uses the index.
  - Why: the answer costs one indexed read, at start and after it.

## New facts at `68e42e6e61` (v0.1.198) for proposals that exist

- **P1532 and D14 (one store back-end).** Stage (b) of the move of threads
  to SQLite is in v0.1.198 and is on by default
  (`server/thread-rows-switch.ts:13`). To keep a second copy of each
  thread, the reference adds a row store of 703 lines
  (`server/registry-rows.ts`). It also adds a verifier that runs each
  30 minutes, rewrites rows from memory and asks for a whole save of
  `bots.json` when it finds a difference (`server/registry-verify.ts:81`,
  `:259-284`). It also adds a switch in the environment
  (`server/thread-rows-switch.ts:17-25`) and a flag that the server
  downloads each hour from the main branch of the reference
  (`server/thread-rows/flag.ts:18-19`, `:75-95`). Stage (c) was planned
  for 0.1.198 and is not in it (`docs/design/threads-in-sqlite.md:80-82`,
  `server/data-format-released.json`: `writes` and `reads` stay at 2).
  With threads as rows from the first store, we need none of these parts.
- **P76 (a failed load never leads to a save).** The rows delete the rows
  of an owner that is not in the file only when both files were read
  (`server/registry-rows.ts:531-533`). A damaged `registry.db` is removed
  and made again from the JSON, because it is only a copy (`:470-480`).
  The doctor copies the file to its backup before it removes it
  (`server/doctor/checks/registry-db.ts:51-56`).
- **P75 and P78.** The planned values of the design are now built:
  `user_version = 1` (`server/registry-db.ts:14`, `:71`). A file with a
  higher version is left alone, and the rows stay off for that run
  (`:50-57`). The lock wait is 100 ms
  (`server/registry-db.ts:19`), and the close runs a PASSIVE checkpoint
  (`server/registry-rows.ts:344-346`).

## New facts at `68e42e6e61` (v0.1.198) for proposals that exist, batch 23

Batch 23 applied the notes that batches 20, 21 and 22 left for this
feature. The research file has them in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line of the reference here is at
`68e42e6e61`. This update has no new proposal.

- **P1532 (one store back-end): a statement of the problem is out of date.**
  The text "The JSON registry is back (`server/store.ts:269`)" was true at
  `26a102f16`. At `68e42e6e61` that line is `createRegistry(() => this)`,
  which gives the `DualRegistry` of stage (b) unless the switch says `off`
  (`server/registry-dual.ts:248-255`, `server/thread-rows-switch.ts:20-26`).
  The section "New facts at `68e42e6e61`" above has the cost of that
  second copy. The proposal does not change.
- **P76 (a failed load never leads to a save).** v0.1.198 adds two JSON
  stores with two different rules for a file that cannot be read:
  - `skills-library/usage.json` refuses to write
    (`server/skill-usage.ts:28-36`, `:51`), as `routines.json` does
    (`server/routines.ts:341`, `:1493-1495`).
  - `bot-link-commands.json` reads a damaged file as no grants, and the
    next change writes the file from that empty list
    (`server/bot-link/link-grants.ts:20-22`, `:34-39`). A lost grant turns
    a permission off, so the damage is safe, but the grants are lost.
  - So the reference still decides this rule store by store. P76 makes it
    one rule of the type: a save takes a value that only a good load makes.
- **P74 (the format marker).** The two new files take no new format: a new
  file needs none (`CONTRIBUTING.md:129-135`). `writes` and `reads` stay
  at 2 (`server/data-format-released.json:1-5`).
- **P83 (the restart decisions and the delivery rule): lines that moved.**
  `server/runtime/runtime.ts` has no diff from `26a102f16` to
  `68e42e6e61`. Found by their text at `68e42e6e61`:
  - the report-due fill (`:157` at `ed8cb7278`) is `:160`, now one indexed
    query, `unreportedTerminalIds()` (`server/runtime/store.ts:250-251`);
  - `report()` (`:790-803` at `ed8cb7278`) is `:841-854`. It still calls
    `runner.report` (`:846`) before it writes `reportedAt` (`:849-850`);
  - the `restart_reconciled` writes of a running row are `:135-149`, the
    `parked` write is `:607`, and the poll that marks items delivered is
    `:771-776`.
  The two-transaction claims of P83 were not read again in full (the
  research file, section 9).

## New facts at `741b0e8684` (after v0.1.198) for proposals that exist, batch 24

The research file has the facts in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line of the reference here is at
`741b0e8684`. This update has no new proposal for this file. The proposals
P1669 and P1670 of batch 24 are in
[`newer-config-unavailable.md`](newer-config-unavailable.md).

- **P74 (the format marker and the two-release rule).** `writes` and
  `reads` stay at 2 (`server/data-format-released.json:1-5`). The release
  workflow now checks the new numbers against the last published release,
  not only the last bump (`.github/workflows/prepare-release.yml:104-111`,
  `scripts/record-data-format.mjs:44-48`, `:54-73`). The reason: 0.1.188,
  0.1.189 and 0.1.191 were bumped and never published
  (`docs/design/threads-in-sqlite.md:1078-1082`). P74 must take this rule:
  the step of the format counts from the last release that people got. A
  bump by hand runs no such check (`record-data-format.mjs:45`), and the
  rule is now in two copies that a test keeps in step
  (`server/data-format.ts:120-129`, `record-data-format.mjs:26-41`,
  `scripts/testing/record-data-format.test.ts:56-68`).
- **P1586 (the program states its own format).** The script still reads
  `DATA_FORMAT` with a regular expression, now also from the source of the
  published tag (`prepare-release.yml:105-110`,
  `record-data-format.mjs:102-105`). A tag with no
  `server/data-format.ts` falls back to its release record. So the problem
  of P1586 now has a second reader of the source text.
- **P77 (a file that cannot be read stops the start).** The text "An
  invalid `config.json` starts it with the defaults" is now true only for
  a file that is not JSON or not an object
  (`server/config.ts:668-679`). A JSON object that fails the schema loses
  only its bad values (`server/stored-config.ts:130-144`). The boundary of
  P77 and P22 does not change.
- **P1536 (an index for each lookup).** `6d20303b69` adds an index from a
  thread id to its owner for each message write
  (`server/thread-lookup.ts:63-136`, `server/store.ts:546-553`). It is in
  memory only and checks each hit. A miss still reads every thread of
  every owner (`thread-lookup.ts:23-26`, `:106-122`), a thread with no
  owner is never remembered (`:131`), and the whole map clears at 50,000
  entries (`:54`, `:133`). The reference now has two owner caches with two
  rules (`server/thread-bot-index.ts:27-50`). This is more evidence for
  P1536: a key in the database answers each lookup with no cache to keep
  right.
- **P1532 (one store back-end).** The design of Threads in SQLite is at
  version 5 (`2987e6967c`). It splits the reader stage into (c1) at format
  2/2 and (c2) at `reads` 3, and makes `user_version` a ladder of 1, 2 and 3
  (`docs/design/threads-in-sqlite.md:11-16`). The second copy of the
  threads stays through (c1). The proposal does not change.

## New proposals from batch 25 at `551b3a887f` (v0.1.199 and after)

The facts are in the research file, section "Changes up to `551b3a887f`
(v0.1.199 and after)". Each line of the reference here is at `551b3a887f`,
upstream main on 2026-12-08. The tag v0.1.199 is `e096d48b4c`.

- **P1738 (step 8, with P76). A record that blocks a risky step fails closed
  when it cannot be read.** A record that says "do not do X yet" (for
  example "the copy was wrong, do not switch to it") is a row of the store,
  written in the same transaction as the result that set it. When the
  record cannot be read, the core treats the step as blocked, returns a
  typed refusal and does not write over the record. Only a good read can
  clear the block.
  - Kind: better than the reference.
  - **Problem in the reference:** the block of the flip of Threads in
    SQLite is in a side file, `registry-history.json`. A file that is not
    valid JSON, cannot be read, or has another `v` reads as an empty
    history with `flipBlocked` false, and with no log line
    (`server/registry-history.ts:112-133`). The next start or verifier pass
    writes that empty history over the file (`:157-196`, `:199-225`,
    `:135-141`). So a damaged file ends the block that a `wrong` compare
    set, and the 7-day wait (`:14-15`). The write is not durable and its
    failure is ignored (`:135-141`). The flip is not built yet, so this is
    not live. The release problem: "A file written over after a failed
    read" of `changelog.md` section 5 (v0.1.103, v0.1.107, v0.1.151,
    v0.1.190).
  - Done when: a test damages the record, starts the core and checks that
    the risky step is refused and that the damaged record is still there.
  - Source: `server/registry-history.ts:11-15`, `:112-141`, `:157-233`,
    `docs/design/threads-in-sqlite.md:342-353`, `:971-980`.

- **P1739 (steps 8 and 13). The layout of the data folder is one stored
  value, and a check reads it without a parse of a store file.** The store
  keeps its layout (for example "rows are the truth") in one row of its
  meta table. A health report, a flag refresh and a check before a delete
  read that row. No check parses a whole store file to learn the layout.
  - Kind: better than the reference.
  - **Problem in the reference:** `folderState` learns if a folder is
    flipped by a read of `registry.db` and a full `readFileSync` and
    `JSON.parse` of `bots.json` and `groups.json`, on the event loop
    (`server/registry-state.ts:66-115`). It runs at the start
    (`server/registry-dual.ts:287`), at each refresh of the hourly flag
    (`:313`), at each Cloud health report (`:340`,
    `server/cloud-health.ts:372`) and in a flush that deletes an owner
    (`server/registry-rows.ts:299`). On a bot folder with tens of thousands
    of threads, each of these blocks the server for one full parse, which
    stage (b) took care to avoid (`server/registry-dual.ts` slices the
    text). The release problem: "One slow or stuck part blocks all the
    others" of `changelog.md` section 5 (v0.1.195, v0.1.196, v0.1.197).
    The cost is read in the code, and nobody ran it.
  - Done when: a test counts the reads of the store files during 100
    health reports, and the count is 0.
  - Source: `server/registry-state.ts:36-133`,
    `server/registry-dual.ts:287`, `:313`, `:340`.

- **P1740 (step 8, judgment call). A damaged database that is set aside is
  kept with a limit, and the doctor names it.** When the store finds its
  database damaged and the data can be made again, it moves the file aside
  with a date, keeps at most a small number of such copies, and the doctor
  lists them with their size.
  - Kind: better than the reference.
  - **Problem in the reference:** since 0.1.199 a damaged `registry.db` is
    renamed to `registry.db.damaged-<ms>` and never deleted
    (`server/registry-db.ts:136-150`). Nothing prunes these copies, so each
    damage leaves one more full copy of the threads in the data folder. The
    workspace backup leaves them out
    (`server/workspace-backup-policy.ts:61`). Judgment call: no release
    names it. The move aside itself is the reference's answer to "A file
    written over after a failed read".
  - Source: `server/registry-db.ts:136-158`,
    `server/doctor/checks/registry-db.ts`.

## New facts at `551b3a887f` (v0.1.199 and after) for proposals that exist, batch 25

The research file has the facts in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f`.

- **P74 (the format marker and the two-release rule).** The record of
  v0.1.199 is the first with the field `published`: `{"version":
  "0.1.199", "writes": 2, "reads": 2, "published": {"version": "0.1.198",
  "writes": 2, "reads": 2}}` (`server/data-format-released.json`). The
  test checks the record against it (`server/data-format.test.ts:36-39`).
  Stage (c1) adds a schema version and two new files and needs no new
  format: the marker stays 2/2 (`server/data-format.ts:13`). So the marker
  does not stop a rollback to 0.1.198, and P75 must cover that case. The
  cites `server/index.ts:654`, `:666` of P74 are `:658`, `:670` at
  `551b3a887f`.
- **P75 (`user_version`, checked at open).** The reference now has the
  ladder that P75 asks for, on `registry.db` only: 1 for stage (b), 2 for
  (c1), 3 for a flipped folder (`server/registry-db.ts:19-20`). A higher
  version leaves the file alone and turns the rows off for the run
  (`:68-74`, `:90`). Two facts for P75:
  1. The upgrade from 1 to 2 drops the table and the identities, so the
     first start of 0.1.199 writes all rows again (`:102-116`). This is
     safe only because the JSON is still the truth. Our upgrade must keep
     the data when the database is the truth.
  2. A rollback works: 0.1.198 sees version 2, keeps the file and runs
     with the rows off (`server/registry-db.ts:72` at `v0.1.198`). Back on
     0.1.199, the files that 0.1.198 wrote have another identity, and their
     owners are written again. P75 needs the same test: a newer file, an
     older program, then the newer program again.
- **P76 (a failed load can never lead to a save).** Stage (c1) adds the
  fence that P76 asks for, on the rows: `mayDiscardRows` is false when
  `bots.json` or `groups.json` cannot be read or the folder is flipped
  (`server/registry-state.ts:121-133`), and nine paths that delete rows
  check it first (`server/registry-rows.ts:298-299`, `:486-493`,
  `:523-524`, `:554-555`, `:580`, `:611-612`, `:676-678`, `:694-702`,
  `:711-716`). The v1 upgrade refuses on files that cannot be read
  (`server/registry-db.ts:92-101`). The seed of P76 point 1 did not
  change: `server/index.ts:2808` of P76 is `:2810` at `551b3a887f`.
  P1738 is the same rule for a side file that the fence does not cover.
- **P78 (the pragmas).** The pragmas of `registry.db` do not change in
  (c1): `busy_timeout` 100 ms (`server/registry-db.ts:24-32`).
- **P1532 (one store back-end).** Stage (c1) adds two more files to the
  second copy of the threads: `registry-history.json` and the copies
  `registry.db.damaged-*`. `DualRegistry` keeps the raw text of
  `bots.json` and `groups.json` from the start for the whole run
  (`server/registry-dual.ts:47-48`, `:86`, `:98`), although the design says
  that it is let go of (`docs/design/threads-in-sqlite.md:675-677`) and
  `JsonRegistry` lets go of its own copy (`server/registry-store.ts:169`).
  The cost of two back-ends keeps growing. The proposal does not change.
- **P1533 (a backup reads one consistent copy).** A workspace backup now
  writes the threads inline from the rows when the folder is flipped
  (`server/registry-folder.ts`, `materializedRegistryRecords`, through
  `inlineRegistry`). It leaves out `registry-history.json`
  (`server/workspace-backup-policy.ts:56`) and sets aside
  `registry.db.damaged-*` (`:61`). The reader opens `registry.db` with
  its own read-only handle and a timeout of 5,000 ms, outside the
  transaction of the writer. The proposal does not change.
- **P1536 (an index for each lookup).** `registry.db` gets the indexes of
  a list query: `threads_list` on owner, `order_at DESC`, `seq` for the
  threads that are not deleted, archived or from a routine run, and
  `threads_creation_key` (`server/registry-db.ts:54-57`). The index of the
  creation key is not UNIQUE, so the rows do not stop two threads with one
  key. P1536 must make the key UNIQUE for each owner. The load-compare at
  start yields only between owners, so one owner with ten thousand
  threads is one step (`server/registry-load-compare.ts:199`).
- **P1628 (a background write that fails waits).** The loop is still
  there at `551b3a887f`: a failure that is not damage, outside a rebuild,
  calls `onSettled` (`server/registry-rows.ts:723`), which queues the next
  flush. The backoff of a stop starts at `:733`. The cites of P1628 map to
  `server/registry-rows.ts:708-724` (was `:643-653`) and `:750` (was
  `:677-682`).

## New proposals from batch 26 at `3597bf62b6` (v0.1.200 and v0.1.201)

The facts are in the research file, section "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)". Each line of the reference here is at
`3597bf62b6`, upstream main on 2026-12-10. The tag v0.1.201 holds it. No
release of the reference flips a folder yet
(`server/registry-flipping.ts:2`), so the problems of P1870 and P1871 do not
yet occur on a real install.

- **P1870 (steps 6 and 8). A start that needs a person is never restarted
  by a service manager, on each system.** The stop that needs a person has
  one exit code, defined once in the binary. Each service file that the
  program writes keeps that code from a restart: systemd with
  `RestartPreventExitStatus`, launchd with `KeepAlive` set to restart only
  after a crash, and the Windows service with its failure actions. The
  desktop reads the code from the same definition.
  - Kind: better than the reference.
  - **Problem in the reference:** the systemd units have
    `RestartPreventExitStatus=78` (`server/service-unit.ts:55`,
    `server/fleet.ts:166`, `deploy/podman/install.sh:506`), but the
    launchd plist of macOS has `KeepAlive` true
    (`server/service-unit.ts:100-101`, used at `server/service-cli.ts:90`).
    So launchd restarts the stopped server in a loop. The desktop keeps
    its own copy of the codes 78 and 74 and of the file name
    (`electron/registry-recovery.mjs:16-19`), apart from
    `server/registry-stop.ts:17-21`.
  - Done when: a test renders each service file and checks that the
    "needs a person" code is not restarted; one constant feeds the server
    and the desktop.
  - Source: `server/registry-stop.ts:17-41`, `docs/self-hosting.md`
    ("which the service unit does not restart").

- **P1871 (step 8). Opening the store again after a maintenance close does
  not block the server.** The integrity check runs at the first open of a
  run only. A wait for a lock runs off the async runtime, with one short
  limit, and returns a typed "busy" refusal to the save that asked.
  - Kind: better than the reference.
  - **Problem in the reference:** the maintenance flush of a backup closes
    the flipped database (`server/index.ts:11853`,
    `server/registry-dual.ts:331-334`), and `close()` first runs the whole
    pass in the same call (`server/registry-flipped.ts:593`). The next save
    opens it again (`:91-94`) with `PRAGMA quick_check(1)`
    (`server/registry-flipped-open.ts:47-58`) and up to 12 tries of a lock,
    with a pause of 250 ms by `Atomics.wait` between them (`:27-29`,
    `:66-74`). All of it runs on the event loop, so the whole server waits
    for some seconds while a reader holds the lock.
  - Done when: a test holds the lock of the database during a reopen and
    checks that other requests are answered and the save gets "busy".
  - Source: `server/registry-flipped.ts:91-127`, `:592-603`.

## New facts at `3597bf62b6` (v0.1.200 and v0.1.201) for proposals that exist, batch 26

- **P74 and P1586 (the format marker, the two-release rule, the program
  states its own format).** The reference started its second format
  change: `reads` 3 in v0.1.200 (`server/data-format.ts:15`). The record
  of v0.1.200 says `reads` 2, because its release commit came before the
  change; the record of v0.1.201 says 3
  (`server/data-format-released.json:1-10`). A rule that records the
  numbers from the tagged code, not from a commit before it (P1586),
  prevents this. The marker can say 3 already, on a flipped folder only
  (`server/data-format.ts:146-153`).
- **P76 (a failed load can never lead to a save).** A flipped folder that
  cannot load now stops the start with a typed reason and writes nothing
  (`server/registry-stop.ts:62-70`, `server/registry-start.ts:43-64`).
  Both files are checked before either load writes
  (`server/registry-flipped-load.ts:109-133`). Other load errors still give
  an empty list (`server/store.ts:291-294`).
- **P78 (the pragmas).** The flipped database uses `synchronous = FULL`,
  `fullfsync`, `busy_timeout` 250 ms and no automatic checkpoint
  (`server/registry-flipped-io.ts:15-25`).
- **P1739 (one stored layout value).** `folderState` now runs one more
  time at each start, with a full parse of both files, in the stamp of
  the marker (`server/data-format.ts:148`). The call in `createRegistry`
  was there before (`server/registry-dual.ts:292`, was `:287`).
- **P1740 (a damaged database that is set aside).** Stage (c2) adds more
  copies that nothing prunes: `<name>.aside-<ms>` of each recovery choice
  and `<file>.unaccepted-<ms>` of a foreign registry file
  (`server/registry-aside.ts:1-7`, `:59-77`). The doctor only counts them
  and gives their size (`server/registry-aside.ts:80-89`,
  `server/doctor/checks/registry-stop.ts:29-30`).
- **P1534 (an access change is saved by the call that makes it).** In a
  flipped folder the rows commit in the save with `synchronous = FULL`
  (`server/registry-flipped-io.ts:15-25`, `server/registry-flipped.ts:324-338`),
  but the evidence file `registry.generation`, which stops a start on an
  older copy of `registry.db`, is synced only when `approvalMode`,
  `autoApprove` or `alwaysAllow` changes or an owner is deleted
  (`server/registry-flipped-io.ts:29`, `:206-219`,
  `server/registry-flipped.ts:350`, `:405`). The safety digest has 25
  fields of a bot and 7 of a thread (`server/bot-safety-digest.ts:7-15`).
  So a change of only the `private`, `shared`, `sharedChat` or `cwd` field
  of a thread gets evidence that is not synced. The gap is small: it needs
  a power cut that loses those writes and then a restored copy of
  `registry.db` from inside that window. P1534 must name the evidence of
  a commit too, when our store has any outside the database: it follows
  the same list of access fields as the save.
- **P1738 (a record that blocks a risky step fails closed).** Stage (c2)
  adds a second such record: `registry-stop.json`. `readRegistryStop`
  gives `null` for a file that does not parse
  (`server/registry-stop.ts:94-117`), and the next stop writes a new
  record over it (`:127-151`). If the damaged record held a started
  recovery choice, the next start does not finish it
  (`server/registry-recovery.ts:292-294`). P1738 covers this record too.

### Notes of the team worktree (catch-up after batch 26)

The store worktree checked each of these facts at `3597bf62b6`. The
research file has them in its section "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)", part "Notes of the team worktree". This part has
no new proposal.

- **P1534 (an access change is saved by the call that makes it).** The
  flipped registry adds a third hand copy of the seven thread fields: the
  check of `threadSafetyPart` (`server/bot-safety-digest.ts:81-89`). No
  test names it. A narrowed save of a flipped folder uses it to find a
  thread whose access fields changed in place
  (`server/registry-flipped-plan.ts:87`, `:130`).
  - The copy in `botSafetyDigest` has a test for each listed field
    (`server/bot-safety-digest.test.ts:129-141`, since `e61074dabe`).
  - So the words "inferred, not tested" of P1534 hold now only for
    `threadSafetyPart`. The flipped code is not live yet.
  - This supports P1534: our store has no list of access fields to keep in
    step with the type.
- **P1535 (memory changes only from the committed row).** The second case
  of the facts at `2bd09a761d` is gone. `fc917b752e` (v0.1.201) removed
  the outside marks that a start wrote in one batched save. No code reads
  the field `outside` now (`packages/phone-protocol/src/wire.ts:133`). The
  general case stays: a failed batched save keeps a change in memory only
  (`server/registry-flipped.ts:241-247`).
- **P76 (a failed load can never lead to a save).** The function that
  gives an empty list after a failed load is now `rosterOrEmpty`
  (`server/registry-stop.ts:62-70`).
  - It throws again only a `RegistryLoadError`. Only the flipped registry
    throws one (`server/registry-flipped.ts`, `-open.ts`, `-load.ts`).
  - The Store keeps the "loaded" flag of `bots.json` and drops the flag of
    `groups.json` (`server/store.ts:291-294`).
  - So points 1 to 3 of P76 still hold in a folder that is not flipped.
    The seed is at `server/index.ts:2821`, and `needsSeed` at
    `server/store.ts:2233`.
