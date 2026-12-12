# Plan: Session search

The proposals from the research file
[`../research/features/session-search.md`](../research/features/session-search.md)
(batch 10, reference commit `fcce0b6de`; the cites of P527 and P533 are at `68e42e6e61`, batch 23). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 8 (the index in the first schema), 15 (the memory index), and a
  new step for the search of past conversations. That step goes to `bot-core` (the scan, the worker, the CJK text and
  the index) and `bot-desktop` (one command).
- **State:** all open.
- **Update of 2026-12-07:** updated to commit `741b0e8684` (after
  v0.1.198) by batch 24. Only `6d20303b69` touches this feature: new facts
  for P1475. No search code changed.
- **Update of 2026-12-05:** updated to commit `26a102f16`, the tag v0.1.195.
  Only the changes of `eb9059671..26a102f16` are read. The research file has
  the section "Changes up to `26a102f16` (v0.1.195)". The new proposal is
  P1475. 
- **The main finding:** the reference has two search engines over one
  message table. The person gets a substring `LIKE` scan in one worker
  thread, newest first, with no rank (`server/message-search-query.ts:39-44`).
  The bot gets an FTS5 index ranked with `bm25`, which runs on the main
  thread (`server/message-db.ts:821-835`). So the same words can give
  different results. A timeout of one search ends the worker and fails every
  waiting search (`server/message-search-worker.ts:57`, `:64-73`).

## Proposals

- **P525 (decision, with P527 and P528). A deadline for each scan, and a
  timeout stops only that scan.** The deadline starts when the scan starts.
  An interrupt handle stops that statement. The thread and the queue stay.
  - **Problem in the reference:** the timer starts when the request is
    queued, and a timeout ends the worker and rejects all pending requests
    (`server/message-search-worker.ts:57`, `:64-73`). With 8 searches in the
    queue, one slow scan can give "busy" to all 8. The release problem: "One
    slow or stuck part blocks the others" (v0.1.114, v0.1.136, v0.1.153,
    v0.1.177, v0.1.178).
- **P526 (plan, step 8). The index is in the first schema, with a version,
  and a migration runs in one transaction.** Step 8 makes the column
  `search_text`, the view `coalesce(search_text, text)`, the FTS5 table and
  its three triggers. A message write uses an upsert, never
  `INSERT OR REPLACE` (`server/message-db.ts:135-139`). A change of the
  version of the index rules runs the drop, the fill of all rows, the
  create and the rebuild in one transaction.
  - **Problem in the reference:** a crash between the create of the FTS
    table and its rebuild leaves old messages out of search, with no error.
    The next start sees the table as current, because "current" is a text
    test of its SQL (`server/cjk-search.ts:64`, `:80-96`). A change of the
    CJK rules never updates old rows, because the fill reads only rows with
    `search_text IS NULL` (`:70`). The release problem: "State lost at a
    restart or a crash" (v0.1.24, v0.1.74, v0.1.107, v0.1.165, v0.1.180).
- **P527 (decision, with P525). Recall and the memory sync run on the
  search thread, not on the thread that serves the window.**
  - **Problem in the reference:** after a restart, the first memory search
    of each bot reads and indexes every memory file again on the main
    thread (`server/workspace.ts:231`, `:247`, `:259-262` at `68e42e6e61`). Recall runs on
    the main thread with no time limit (`server/message-db.ts:825`, `:966` at `68e42e6e61`).
    The `LIKE` scan on the main thread held the event loop for 70 to 107 ms
    (`docs/verification/persistence-performance.md:47-74`). The release
    problem: "One slow or stuck part blocks the others" (v0.1.114, v0.1.136,
    v0.1.153, v0.1.177, v0.1.178).
- **P528 (decision). Follow the reference: one search thread with a queue
  of 8.** The 9th search gets a typed "busy" refusal.
  - Not better than the reference. A warning: `docs/comparison.md:254`
    maps the search to `tokio::task::spawn_blocking`, which runs many
    searches at the same time and loses the bound of the reference
    (`server/message-search.worker.ts:6`,
    `server/message-search-worker.ts:27`). That row must name the bound.
    Without the bound, the release problem is "Memory and the number of
    processes" (v0.1.110, v0.1.118, v0.1.165, v0.1.176, v0.1.180).
- **P529 (plan, the search step). Tests with a fake clock and a barrier.**
  The deadline uses our `Clock` trait. A test holds the scan with a barrier,
  as `server/testing/hold-search-result.ts` does.
  - **Problem in the reference:** the worker test expects that a worker
    cannot start in 1 ms (`server/message-search-worker.test.ts:60-62`). The
    end-to-end test needs 8 scans to wait at the same time
    (`server/message-search.e2e.test.ts:52-62`). The release problem:
    "Tests that fail by chance" (v0.1.77, v0.1.99, v0.1.133).
- **P530 (plan, the search step). The SQL filters the threads that the
  viewer can see, before the limit.** The second access check after the
  scan stays, as in the reference (`server/routes/threads.ts:530-543`).
  - **Problem in the reference:** the route asks for the newest
    `limit * 10` matches of all threads, and filters them after the scan
    (`server/routes/threads.ts:529`, `:544-546`). A viewer with limited
    access can get no hits, and the sidebar then shows no "+"
    (`src/components/SearchResults.tsx:55`).
  - Judgment call: no release names this.
- **P531 (plan, the search step). Stop a search that nobody waits for.** The
  UI cancels the old request. The command cancels the queued scan, or
  stops it when it runs.
  - **Problem in the reference:** the palette and the find bar send a
    search after each pause of 150 or 180 ms, with no minimum length
    (`src/components/CommandPalette.tsx:80`,
    `src/components/ChatFindBar.tsx:29`, `:51`). No caller stops its
    request, and the route does not watch for a closed connection. So fast
    typing can fill the 8 places and give "busy" to another view.
  - Judgment call: the class is "One slow or stuck part blocks the
    others", but no release names it.
- **P532 (choice). One rule for the words of the person and of the bot, or
  a clear difference.**
  - **Problem in the reference:** the person searches a substring
    (`server/message-search-query.ts:33-44`). The bot searches words with
    FTS5 (`server/message-db.ts:821-835`, `server/index.ts:13313`,
    `:13343`). So "audi" finds "audit" for the person, but not for the bot.
    The plan of the reference says that the bot uses `/api/search`, and
    that is not true (`docs/superpowers/plans/2026-08-31-06-memory-review-loop.md:161-162`).
  - Options:
    - a. Two engines, as in the reference. Our docs say which caller uses
      which engine.
    - b. FTS5 for the person too, with the `trigram` tokenizer for
      substrings. Not verified: whether the `bundled` feature of `rusqlite`
      has `trigram`.
  - Judgment call: no release names this.
- **P533 (plan, step 15). A content check for the memory index.** Keep a
  hash of the indexed text of each memory file, and compare it in the sync.
  - **Problem in the reference:** an index error after a memory write is
    ignored (`server/workspace.ts:205-212` at `68e42e6e61`). A change with the same size and
    the same whole-number time is not seen until the date changes
    (`server/workspace.ts:247` at `68e42e6e61`). The bot then recalls old memory text.
  - Judgment call: the class is "State lost at a restart", but no release
    names it.
- **P534 (plan, the search step). Ship the search corrections of the
  reference from the first version.** Each one becomes a "Done when" test.
  - The faults that the reference corrected in later releases:
    - `INSERT OR REPLACE` skipped the delete trigger (`fc53f0524`).
    - Index rows stayed after the person deleted a bot (`2f3d74dbd`).
    - A Han or kana run was one token (`949cabedd`).
    - A katakana word with a long vowel mark gave no terms (`799b5cdba`,
      0.1.154).
    - SQLite `lower()` folds only ASCII (`ab24b7529`, 0.1.154).
    - The search dropped a one-character word (`33f06c6bc`, 0.1.180).
    - A scan held the event loop (`4c02bf748`).
  - Section 5 of `changelog.md` has no search row, so this answers no row
    directly. It follows the aim of `MEMORY.md`: avoid the mistakes of the
    releases.
  - v0.1.190: two more corrections of the window, for the step of the
    window that opens a hit (`bot-desktop`). Each one follows the
    reference:
    - Opening a hit loads older pages until it finds the message. The loop
      did not stop when the server gave the same page again. Now it stops
      when a page repeats (`05540c4eb`; `src/lib/focus-message.ts:34`,
      `:62` at `54a74441f`). Done when: a fake server that repeats a page
      ends the loop.
    - The jump to a hit used `Element.scrollIntoView`, which "also scrolls
      the page and every overflow-hidden frame", so the whole app slid up
      (`f0c8f71bc`). Now it centres the message in its own scroll area
      (`src/lib/focus-message.ts:130` at `54a74441f`). Done when: a jump to
      a hit leaves the window frame in place.

- **P1475 (plan, step 8, with P527). A thread is found by its key, and the
  busy threads of a bot are counted with one indexed query.** The store
  keeps threads in a SQLite table (step 8). `bot-core` finds a thread by
  its primary key. It counts the busy threads of a bot with one query on a
  partial index of the threads that are busy or claimed. No check of the
  turn path reads every thread of a bot. The thread of a routine run that
  ended is not in that index.
  - **Problem in the reference:** the thread-capacity check read every
    thread of the bot, and for each thread it scanned the whole list again
    (`server/index.ts:2190-2193`, `:2181-2183` at `26a102f16`, and the
    commit message of `26a102f16a`). A bot that routines or webhooks drive
    opens one thread for each run, so it can hold more than 10,000
    threads. Each routine tick and each webhook call held the main thread
    for about 250 ms, and a Cloud stopped responding, also after a restart
    (release note of v0.1.195). The fix keeps a map for hits, but the count
    still reads every thread once, and a miss still scans the list
    (`server/thread-lookup.ts:23-27`, `:34-38`). The release problem: "One
    slow or stuck part blocks the others" (v0.1.114, v0.1.136, v0.1.177,
    v0.1.178), again in v0.1.195. The same range has two more fixes of a
    scan of all records: the rollback copy of every thread
    (`server/registry-save.ts:29-44`, v0.1.194) and the start read of every
    assignment (`server/runtime/runtime.ts:160`, v0.1.194).
  - The row "The runtime scans all ended work" of section 7 of
    `changelog.md` already gives our answer for the runtime. P1475 gives the
    same answer for the threads of a bot.
  - Done when: a test with 10,000 ended threads and one busy thread shows
    that the capacity check reads only the index (the query plan), and a
    lookup of an unknown thread id is one key lookup.

## Notes of the update to v0.1.190

- v0.1.190 sets `busy_timeout = 5000`, `journal_size_limit = 67108864`
  and `temp_store = MEMORY` on the message database, with WAL and
  `synchronous = NORMAL`, in one statement (`b9bc3f6b4`;
  `server/message-db.ts:51` at `54a74441f`). Our pragmas are P78 of
  [`store-and-data-format.md`](store-and-data-format.md). P78 says that
  the reference sets no `busy_timeout`. That is no longer true at
  `54a74441f`, so the plan of that feature needs an update. The search
  index follows these pragmas, because its triggers run in the same write.
  No new proposal here.

## New facts at `2bd09a761d` (v0.1.197) for proposals that exist

The update read the owned commits of batch 21 in `26a102f16..2bd09a761d`.
No search code changed. Each line here is at `2bd09a761d`.

- **P1475 (a thread by its key).** The same stall came back one release
  later at the turn start (`5ccd26e9ad`, v0.1.196: "Bots with thousands of
  conversations no longer freeze the server at each turn."). The cause was
  a second scan, in the check of the owner of a thread (`26a102f16`
  `server/thread-bot-index.ts:7-8`). So the rule "no check of the turn path
  reads every thread of a bot" must also cover "which bot owns this
  thread". At `2bd09a761d` a lookup that is not remembered, or of a room
  thread, still scans every thread of every bot
  (`server/thread-bot-index.ts:40`, `server/thread-lookup.ts:23-26`). The
  done-when of P1475 already asks that a lookup of an unknown thread id is
  one key lookup.

## New facts at `68e42e6e61` (v0.1.198) for proposals that exist, batch 23

Batch 23 applies the notes of batches 20 to 22 for this feature. The search
code did not change from `2bd09a761d` to `68e42e6e61`. Each line here is at
`68e42e6e61`.

- **P527 (recall and the memory sync on the search thread).** The full
  read of the memory files comes after a restart and also after 512 other
  bots searched their memory. The date map keeps at most 512 bots, and a
  new bot drops the entry that was put in first (`server/workspace.ts:255`,
  `fed50f0254`, v0.1.192). A bot with no entry reads and indexes each of
  its memory files again (`:241`, `:247-250`). So the cost that P527 moves
  off the main thread can come back during a run, not only at a start.
  With P527 that cost stays on the search thread. The date of the last
  sync can also go in the index itself, so that no limit on a map drops it.
- **P533 (a content check for the memory index).** The cites moved by -2
  lines (`43859390f0`, v0.1.196). The facts did not change.

## New facts at `741b0e8684` (after v0.1.198) for proposals that exist, batch 24

The research file has the facts in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line here is at `741b0e8684`. The
search code did not change. No new proposal.

- **P1475 (a thread by its key).** `6d20303b69` (#8850) removes one more
  read of every thread from each message write. `noteThreadActivity` now
  asks an index of the owner of each thread (`server/store.ts:546-553`,
  `server/thread-lookup.ts:63-136`). The index is in memory only, and it
  checks each hit against the live list (`thread-lookup.ts:78-104`). What
  still reads every thread:
  - A miss, which asks every bot and every room (`:106-122`, `:23-26`), so
    the first lookup of each thread after a start.
  - Each lookup of a thread that no owner holds, because it is not
    remembered (`:131`).
  - Each lookup after a new bots or rooms array, a new length, or 50,000
    entries, which clear the whole map (`:71-77`, `:54`, `:133`).
  - The count of busy threads (`:34-38`) and `workThread`
    (`server/store.ts:1975-1978`).
  The reference now also has two owner caches with two rules: one for bots
  only that keeps the first owner (`server/thread-bot-index.ts:27-50`), and
  this one for bots and rooms. It is one more fix of the same stall
  (v0.1.195, v0.1.196). The proposal does not change:
  a key in the store answers each lookup, and a test checks the query plan.

## New facts at `551b3a887f` (v0.1.199 and after) for proposals that exist, batch 25

The research file has the facts in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". No search code changed. No new
proposal.

- **P532 (one rule for the words of the person and of the bot).** The
  lines of `server/index.ts` moved. The route `GET
  /api/internal/session-search` is at `server/index.ts:13337`, and its call
  of `recallMessages` is at `:13367` (the cites `:13313` and `:13343` of
  P532 are at an older commit). The facts do not change.
- **P1475 (a thread by its key).** The functions of the capacity check
  moved by one line: `threadBusy` at `server/index.ts:2177`,
  `botAtThreadCapacity` at `:2186` and `unattendedDispatchState` at
  `:2204`. The cites `:2190-2193` and `:2181-2183` of P1475 are at
  `26a102f16`. `server/thread-lookup.ts`, `server/thread-bot-index.ts` and
  `server/store.ts` have no diff in the range, so the facts of batch 24 do
  not change. Stage (c1) adds an index of the list order and of the
  creation key to `registry.db` (`server/registry-db.ts:54-57`), but
  nothing reads them before stage (c2), so no lookup of a thread uses them
  yet.

## New proposals and facts from batch 26 at `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the facts in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". No code of the message search
changed. Each line of the reference here is at `3597bf62b6`.

- **P1869 (step 11, with P1874 of `threads.md`). The title search of a thread
  list is apart from the message search.** Follow the reference of
  v0.1.200: `GET /api/bots/:id/threads?q=<text>` finds the threads of one
  bot whose title, as the viewer sees it, holds the text, with no case
  difference. `%` and `_` are plain characters. With no `state`, the
  search looks in the open, settled and archived lists at once. Run
  threads are in no list, so it never finds them. It never reads the
  message text and does not use the full-text index.
  - Kind: follows the reference.
  - Source: `server/thread-paging.ts:119`, `:123`, `:125`;
    `server/routes/thread-pages.ts:45`, `:72-79`; tests
    `server/thread-paging.test.ts:151`, `:156`.
  - What: in `bot-core`, the list query of the threads takes an optional
    title filter. In SQL, use `instr(lower(title), lower(?))`, or `LIKE`
    with an `ESCAPE` character, so that `%` and `_` stay plain. A test
    searches for `%` and `_`.
  - Why: the two searches answer two questions. The title search finds a
    thread in a long list. The message search (`messages_fts`) finds past
    words.
- **P532 (one rule for the words of the person and of the bot).** The
  route `GET /api/internal/session-search` is now at
  `server/index.ts:13294`, and its call of `recallMessages` at `:13324`.
  `recallTerms` is now built on `recallWords`, with the same limits of 16
  words and 24 bigrams (`server/message-db.ts:745`, `:762`; changed by
  `40a8fdb3ae`, memory recall). `recallMessages` is at `:810`. The facts
  do not change.
- **P1475 (a thread by its key).** `threadBusy` is at
  `server/index.ts:2184`, `botAtThreadCapacity` at `:2193` and
  `unattendedDispatchState` at `:2211`. `server/thread-lookup.ts` and
  `server/thread-bot-index.ts` have no commit in the range. The facts do
  not change.
