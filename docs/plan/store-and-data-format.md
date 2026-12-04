# Plan: The store and the data format

The proposals from the research file
[`../research/features/store-and-data-format.md`](../research/features/store-and-data-format.md)
(batch 4, reference commit `ed8cb7278`; updated on 2026-12-02 with the
commits from `fa1a92378` to `54a74441f`, the tag v0.1.190, and on
2026-12-03 with the commits from `54a74441f` to `b73c43d5e`, the tag
v0.1.192, and from `b73c43d5e` to `eb9059671`, the tag v0.1.193. The
commits from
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

## Corrections to our documents

- Lines of the reference moved in the range: `server/message-db.ts:51`
  (P78, P1230 and the facts of v0.1.192) is `:53`, and `:36` is `:38`.
  `server/index.ts:2810` (P76, P77) is `:2811`. `server/store.ts:2244-2248`
  is `:2239-2246`.
- No statement of this plan file is wrong because of the range.
