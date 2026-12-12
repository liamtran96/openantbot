# Plan: Memory

The proposals from the research file
[`../research/features/memory.md`](../research/features/memory.md)
(batch 6, reference commit `eee23ebbe`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours, and so is `NOTICE`
where a line says "ours". All other paths are in the reference project.

- **Steps:** 15, and D8.
- **State:** all open. P923 and P924 come from the update to `fa1a92378`
  (after v0.1.187) and wait for their P-numbers. P1170 and P1171 come from the
  update to `54a74441f` (v0.1.190) and wait for their P-numbers. P1564 to
  P1569 come from the update to `26a102f16` (v0.1.195) and wait for their
  P-numbers.
- Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The
  update read only the range `eb9059671..26a102f16`.
- **The main finding:** memory is plain Markdown files with dated entries,
  a load budget and an Undo for each change. The typed entries and the
  memory proposals of the plans of 2026-08-31 were never built for the
  memory of a bot (`server/memory-capture.ts:127-128`; no code has
  `propose_memory`).

## Proposals

- **P204 (plan, step 15). Split step 15 into memory and routines, with a
  sequence of pull requests.** Memory comes first, as the name of the step
  says. The pull requests, each 200 lines or fewer: the entry type and its
  parser; the path type and the store (read, write with a hash, the 409,
  the size limit); the load budget and the memory parts of the prompt;
  `updateMemory` with the archive; the journal table and Undo; the search
  index and recall; the tools `memory_update`, `memory_log` and
  `session_search` (in step 12 or after it); capture, organize and the
  tidy-up, one pull request each; the window. Memory needs steps 8, 11 and
  12. The first six pull requests need step 8 only. The routines half is in
  P176.
  - Why: follows the order of the reference
    (`docs/plans/2026-09-25-memory-layer.md:158-169`) and our size rule.
  - Source: `server/memory-store.ts:46-111`, `:235-277`;
    `server/workspace.ts:159-182` (at `68e42e6e61`), `:405-457`, `:598-644`.
- **P205 (decision, extends the D8 item "Memory"). What the reference really
  built.** The files: `MEMORY.md` (loaded, 200 lines and 24,000 bytes),
  topic files with a header (not loaded; an index of 40 topics and 2,000
  characters), an archive, daily logs, thread notes (100 lines and 12,000
  bytes). The entry grammar with until-dates and the superseded mark. A
  write applies at once, and each one has an Undo in the journal: no
  approval step for the memory of a bot. No typed entries and no memory
  proposals.
  - Why: follows the reference. It first put About me behind an approval,
    then removed it after one day: "In use that asked people to curate by
    hand, which they will not do."
    (`docs/plans/2026-09-25-memory-layer.md:34-41`).
  - Source: `server/workspace.ts:30-34`; `server/thread-notes.ts:18-19`;
    `server/memory-topics.ts:7-8`.
- **P206 (step 15). The journal is a table, written before the file.** A
  `memory_changes` table in the store of step 8. The order of a change: the
  row as "pending", the atomic file write, then the row as "done". At start
  a "pending" row is checked against the hash of the file.
  - **Problem in the reference:** The journal row of a memory change waits
    in a queue in memory after the file write, and a failed append is only
    logged. So a crash can lose the row, and then the change cannot be
    undone. Only the last 8 MiB and 500 rows are read, so an older change
    cannot be undone (`server/memory-journal.ts:164-178`, `:220`, `:237`).
    The release problem: "State lost at a restart or a crash" (v0.1.24,
    v0.1.165).
  - Why: better than the reference. It queues the journal row in memory
    after the file write, so a crash loses it
    (`server/memory-journal.ts:162-178`). The journal file has no limit, and
    only its last 8 MiB and 500 rows are read, so older rows cannot be undone
    (`:220`, `:237`). At `fa1a92378` the file has a limit: past 32 MiB it is
    cut to its last 8 MiB (`server/memory-journal.ts:49`, `:163-197`)
    (changed after v0.1.187). P923 asks how long our table keeps rows.
- **P207 (step 15). Every write path refuses after a failed read, and every
  save has a hash.** The memory module uses the type of step 6: a save takes
  a value that only a successful load can make. The window always sends the
  hash, and so do Undo and delete.
  - Why: the problem "a file written over after a failed read". The daily
    log writes over the day file after any read error
    (`server/workspace.ts:482-487`). `expectedHash` is optional
    (`server/memory-store.ts:256`), and Undo has no check and writes over
    later changes (`server/memory-journal.ts:363-370`).
- **P208 (step 15). Waiting captures are rows in the store.** Each turn that
  waits for capture is a row, deleted when its capture is written or
  refused.
  - Why: the problem "state lost at a restart". The reference saves the ids
    only in `stop()`, so a crash loses them all
    (`server/memory-upkeep.ts:952-964`), and a call in progress is lost even
    at a clean stop (`server/memory-capture-calls.test.ts:385-425`).
- **P209 (decision). Background model calls are a capability of the driver,
  with typed outcomes and limits.** The driver states whether it has a
  quick text call; `bot-core` gets the call as a trait object, and `bot-cli`
  connects it. A call returns a typed outcome: answer, timeout, refused,
  spend limit, no engine. A short-lived error keeps the batch for one more
  try. The timer starts after the wait for a slot, and each bot has its own
  upkeep task.
  - Why: the reference chooses the path by the kind of driver
    (`server/side-jobs.ts:95-102`). Each error becomes "The capture call did
    not answer in time." and the batch is dropped
    (`server/memory-upkeep.ts:221-243`). The 60 s timer starts before the
    wait for one of 3 slots (`server/job-slots.ts:92-94`). One worker serves
    all bots (`server/memory-upkeep.ts:865-889`).
- **P210 (step 15). Who sees what in a room.** A room turn recalls only notes
  from rooms with the same or a wider audience, and each read of a private
  source from a room is disclosed. Off a Team Cloud, About me in a room
  prompt is a choice of the person.
  - Why: a secret or an access right in the wrong place. A room turn
    recalls topic files that can hold facts from a private chat, with no
    notice (`server/index.ts:10157-10158`). `session_search` with the scope
    `threads` from a room returns before the disclosure code (`:13331`).
- **P211 (step 15). Redaction when memory loads, and of the forgotten
  words.** The prompt builder redacts the memory text that it loads, so a
  secret that an engine wrote with its own file tools never reaches a
  prompt. The words of a forget are kept as a hash or redacted.
  - Why: `loadMemory` has no redaction (`server/workspace.ts:159-182` at
    `68e42e6e61`), and
    the forgotten words are kept with no redaction
    (`server/profile-learned.ts:110-117`).
- **P212 (step 15). Capture writes only items with evidence.** A decision or
  an outcome needs a quote from the person or a verified tool result, as a
  preference or a fact does.
  - Why: the reference checks a quote only for preferences and facts
    (`server/memory-capture.ts:225-226`), and `MEMORY.md` goes into every
    prompt.
- **P213 (step 15). One memory switch with one meaning.** Memory off removes
  every memory part of the prompt and every memory tool, or the setting text
  lists what stays.
  - Why: with memory off, the reference keeps the brief of recent work
    (`server/index.ts:8277`), About me and `session_search`
    (`server/drivers/agents-catalog.ts:860`), against its own help text.
  - v0.1.190: the reference added a fourth switch for one bot, "Learn
    facts into About me" (P1170). It stops only the writes of capture and the
    dream to About me. A bot with the switch off still reads About me in
    each prompt, and the commit says that the read side "is not part of
    this change" (`d132b09a6`; `server/memory-upkeep.ts:51-53`, `:498`,
    `:830` at `54a74441f`). So the reference now has four switches with
    parts that overlap: memory, upkeep, "Learn from group chats" (for all
    bots) and "Learn facts into About me". If we want a bot that does not
    read About me, it belongs in this proposal, not in P1170.
- **P214 (step 15). Small rules of the entry type.** One function cuts the
  text for the prompt and for the gauge. The tidy-up removes a whole entry
  with its continuation lines. `memory_log` has a length limit. Memory hits
  of `session_search` apply `since` and `until`.
  - Why: `memoryCapacity` says it cuts "exactly as loadMemory() does" and
    does not (`server/memory-store.ts:145-150`); `applyTidy` drops only the
    first line of a duplicate (`server/memory-tidy.ts:80-83`); `memory_log`
    has no maximum (`server/drivers/agents-catalog.ts:566-568`); memory hits
    ignore the dates (`server/index.ts:13349`).
- **P215 (step 15, window). Keep what the person typed on each conflict.**
  The panel keeps a draft on a 409, as the settings section does. A new
  topic opens only after a successful read.
  - Why: the panel drops the text with no message
    (`src/components/bot-panel/MemoryText.tsx:60-66`).
- **P216 (`NOTICE`, ours). Credit Hermes Agent when the capture prompt is
  ported.** Add a line to "Adapted components" for
  `server/memory-capture.ts`, with the credit to Hermes Agent (Nous
  Research, MIT).
  - Why: `AGENTS.md`, "Reference code and licensing". The room rules of
    capture follow "the background review Hermes Agent runs in group
    threads, MIT" (`server/memory-capture.ts:1-3`). The reference `NOTICE`
    credits Hermes Agent for another file only (`NOTICE:103-106`).
- **P217 (`../comparison.md`, section 5). Correct and extend the memory
  rows.** Add the until-dates, the topic index, thread notes and the
  journal to the row "Memory files" (`docs/comparison.md:122`), and rows for
  capture and the tidy-up, and for the journal as a table.

## Notes for the changelog

- Section 6 of `../research/changelog.md` can get a row for memory: About me
  behind an approval (2026-09-25), replaced by apply, Undo and Remove
  (2026-09-26); and the stop at the size limit, replaced by the archive
  (`ea361ac39`, 2026-10-03).

## Proposals of the update after v0.1.187

The update to `fa1a92378` (2026-11-30, after v0.1.187, with no tag and no
release) gives these proposals. The research file has the facts in its
section "Changes up to `fa1a92378` (after v0.1.187)". Each line of the
reference here is at `fa1a92378`. The main session gives the P-numbers.
Each proposal names the step that it changes.

- **P923 (choice, step 15, changes P206). How long does the
  `memory_changes` table keep rows?**
  - The reference: since `5671f2734`, the journal file of each bot has a
    cap of 32 MiB. Past the cap, the server keeps only the last 8 MiB, the
    read window. It cuts the file after each write, after an adoption and
    after a move (`server/memory-journal.ts:48-49`, `:163-197`, `:207`,
    `:248`; `server/memory-move.ts:60-63`). Undo finds only the newest 500
    rows (`server/memory-journal.ts:396`). So the cut drops no row that
    Undo can find. The reference first gave the cap a setting, then made it
    a constant (`19ba44862`). P206 gives no limit to the table.
  - Options:
    - a. Follow the reference: keep the newest 500 rows of each bot, the
      window of Undo. The insert transaction deletes the older rows. P206
      then removes "older rows cannot be undone" from its problem, because
      we keep the same window.
    - b. Keep each row, and clear the earlier text (`before`) of the rows
      past a limit that the author picks, in the insert transaction. Those
      rows cannot be undone, but the history stays. A judgment call: no
      release names the size of the journal.
    - c. No limit: the table grows with each change. A judgment call: say
      why that is acceptable for a local app.
  - For each option: the limit is a constant, not a setting. It applies
    after an import and after a move too. A failed delete rolls back with
    the row, so a failed cut never stays hidden. In the reference, a failed
    cut returns `false`, and nothing logs it
    (`server/memory-journal.ts:191-195`). Test it with the in-memory store.
- **P924 (plan, step 15, with P212). The evidence check looks at each place
  of the quote.** A quote of a preference or a fact counts when one place
  of it is in a sentence that is not a question and has no hypothetical
  word. A quote with a question mark in it, or a quote of fewer than 3
  characters, is refused. Tests: a question and then a statement pass, two
  questions fail, two hypothetical sentences fail, and the words of the bot
  fail. The dream fact check uses the same function.
  - Why: follows the reference. Before `e07bb9c21` it checked only the
    first place, and a person who asked and then stated a fact gave no
    capture (`server/memory-capture.ts:205-223`; callers
    `server/memory-upkeep.ts:476-477`, `server/memory-fact-checks.ts:14-15`;
    tests `server/memory-capture-calls.test.ts:261-289`,
    `server/memory-fact-checks.test.ts:38-46`,
    `server/memory-evidence-repeat.e2e.test.ts:10-60`).
  - Not verified: the list of hypothetical words is English only
    (`server/memory-capture.ts:207`). A comma does not end a sentence
    (`:205`), so "Imagine X, and X." fails. This comes from the code, and
    no test checks it.

A note for step 15, not a proposal: `4ce12fe88` makes the search of
department memory filter, sort and cut the stored notes before it copies
them (`server/team-memory.ts:316-331`). Team memory is out of scope (D10).
Our search of memory can do the same: cut the list before it builds the
result values, and test the cap and the order of equal times
(`server/team-memory-search-cost.test.ts:31-55`).

## Proposals of the update to v0.1.190

The update to `54a74441f` (the tag v0.1.190, 2026-12-01) gives these
proposals. The research file has the facts in its section "Changes up to
`54a74441f` (v0.1.190)". Each line of the reference here is at
`54a74441f`. The main session gives the P-numbers. Each proposal names the
step that it changes.

- **P1170 (plan, step 15). A switch for each bot: "Learn facts into About
  me".** The bot has a field `learn_about_me: bool`, on by default. One
  function of the memory module writes the learned facts of capture and of
  the dream to About me. It reads the switch from the store when it writes,
  after the model call, and returns a typed refusal when the switch is off.
  With the switch off, capture and the dream still write the notes and the
  journal rows. The explicit "prefer" request of the person and forget
  still change About me. Tests with the fake driver and the in-memory
  store: with the switch off, the notes are written and About me does not
  change; the switch goes off while the model call waits, and About me
  does not change.
  - Follows the reference. The field is on unless it is `false`
    (`packages/phone-protocol/src/wire.ts:380-381`;
    `server/memory-upkeep.ts:51-53`). A value that is not a boolean is
    refused (`server/routes/bot-patch.ts:410-413`). Only capture and the
    dream check it (`server/memory-upkeep.ts:498`, `:830`), and the prefer
    path does not (`server/host/person-preference.ts:33`, `:35`). The
    check after the model call sees a change made during the call, because
    the record is the live object of the store and a PATCH changes it in
    place (`server/store.ts:1242-1243`, `:1476`). The field is part of the
    bot record, so it moves with the bot (`server/store.ts:154`; a move to
    a Cloud, `electron/cloud-send-parts.mjs:15`).
  - Why: the reference added the switch because upkeep was one switch for
    four steps, so the only way to stop one bot adding to the profile that
    every bot reads was to stop all of its upkeep (commit `d132b09a6`).
    Our step 15 has the same shared About me. It narrows the problem "A
    secret or an access right in the wrong place" of `changelog.md`
    section 5. The read side is in P213.
  - Choice for the author: the reference lets a bot turn the switch off
    for itself, with an Undo card (`server/app-settings/registry-bots.ts:48`).
    a. Follow the reference. b. Only the person changes it. Option b is a
    judgment call: no release names it.
- **P1171 (window, step 15, with P513). The state of the switch shows in
  each view.** The bot settings show "Learn facts into About me" and its
  state wherever they show the memory upkeep card. If a view hides the
  control, it shows the state as text.
  - **Problem in the reference:** the row shows only in Advanced mode
    (`src/components/bot-settings/MemorySection.tsx:117`, `:362`,
    `:535-543`). A bot can turn the switch off for itself
    (`server/app-settings/registry-bots.ts:48`). So in Simple mode the
    person sees no sign that the bot no longer adds to About me. The
    release problem: "A feature added, then removed or reversed", section
    6 row "The UI mode" (v0.1.94, v0.1.151, v0.1.152). If the author
    accepts P513 (one UI mode, no switch), this proposal is not needed.

## New proposals from the update to `eb9059671` (v0.1.193)

The update to `eb9059671` (the tag v0.1.193, 2026-12-03) gives these
proposals. The research file has the facts in its section "Changes up to
`eb9059671` (v0.1.193)". That section covers only the range
`b73c43d5e..eb9059671`. Each line of the reference here is at `eb9059671`.
The proposals of this update have the numbers P1309 to P1312. The main
session gives the P-numbers. Each proposal names the step that it changes.

- **P1309 (choice, step 15, with P212). The title and the description of a
  topic file.** The topic index of each prompt shows one line for each topic
  file, with its title and its description. In our port, capture may give
  a title and a description only for a topic file that has none. The memory
  module redacts them, makes them one line of at most 160 characters, and
  writes them in the same journal row as the facts. The topic index shows
  them as data in its block, like the facts.
  - Judgment call. The reference does this, with one gap. Since
    `fae1b3d895`, capture asks the model for `topicTitle` and
    `topicDescription` (`server/memory-capture.ts:121`, `:132-133`). The
    parser makes them one line and cuts them, but checks no evidence
    (`:192-195`, `:203-204`). The evidence rule is for the fact only. The
    write fills a missing key once (`server/memory-topics.ts:155-173`),
    and the text is redacted at the write (`server/workspace.ts:554`).
    Then the description is in the topic index of each prompt
    (`server/memory-topics.ts:104-108`) and in the recall words of the
    topic (`:68-70`). The aliases were already model text in that line, at
    most 12 of 40 characters. The description adds one free sentence of
    160 characters. No release text names this. It is not the problem "A
    secret or an access right in the wrong place", because the redaction
    runs.
  - Options:
    - (a) Follow the reference, with the redaction and the cut. This is
      the proposal above.
    - (b) The title is the file name, and only the person writes a
      description. Capture writes no header text.
    - (c) As (a), and the description must share words with the facts of
      the same capture item. This is a check of our own. No release names
      it.
  - Tests with the fake driver and the in-memory store: a description with
    a key in it is stored redacted; a second capture does not replace a
    description that is present; a description with a new line and
    `---` stays on one line in the header.
- **P1310 (plan, step 15, with P210). Recall keeps the layers apart.** When
  a turn reads more than one memory (for example a layer of one person and
  a shared layer, if step 15 gets layers), each recalled passage has the id
  of its memory. With one memory, nothing changes.
  The choice of passages matches a file by the pair (memory id, path). The
  label of a passage names its memory when there is more than one.
  - Follows the reference for the key. The reference fixed a lost passage
    on a Team Cloud: two layers with a topic file of the same name had one
    label, and a hit of one layer took the place of the named topic of the
    other (`fae1b3d895`; `server/recall.ts:45`, `:198-203`;
    `server/recall-memory-layers.e2e.test.ts:8-101`). The release problem:
    "The same work done or delivered two times, or lost" (section 5). No
    release text names this case.
  - Better than the reference, a judgment call: the label in the reference
    is still `memory/<name>` for each layer (`server/recall.ts:104`,
    `:149`). The bot cannot tell whose note a passage is. Our label names
    the memory.
  - In Rust the key is a type, `(MemoryId, MemoryPath)`, not a JSON
    string.
  - Test: two memories with `memory/project.md` each, a message that names
    the topic, and recall gives both passages with two labels.
- **P1311 (plan, step 15, with P214). A remove that leaves only a bullet
  removes the line.** The remove action of `memory_update` and of the notes
  of one conversation removes the whole line when only a bullet (`-`, `*`,
  `•`, `1.`, `1)`) and spaces stay. This is one rule of the entry type,
  next to the rule for a dated entry that keeps only its date and source.
  - Follows the reference (`8ab99080cd`; `server/workspace.ts:294`,
    `:379-386`; test `server/workspace.test.ts:520-526`). The commit says
    that bare bullet lines "piled up in MEMORY.md". No release text and no
    problem of section 5.
  - Test: remove the text of `- buy milk` leaves no line; remove a part of
    `- buy milk and bread` keeps the line.
- **P1312 (plan, step 15, with P216). The rules of the capture prompt, and
  the topic header as escaped YAML.** Our capture prompt has the new rules
  of the reference: never a one-off task status or a hand-off summary,
  never a copy of a standing rule or an identity rule ("those belong in
  SOUL.md"), and topics grouped strictly by subject. The topic header is
  written by one function that escapes each value, and the reader reads
  the same escapes back.
  - Follows the reference (`server/memory-capture.ts:103-104`, `:120`;
    `server/memory-topics.ts:16-29`, `:127-132`;
    tests `server/memory-upkeep.test.ts:292-350`). In Rust, a YAML crate
    writes and reads the header, so no escape code of our own is needed.
    Check its license first.
  - The rules about hand-offs and status lines are text for the model
    only. No code skips a hand-off conversation in the reference. A code
    rule would be a judgment call.
  - P216 credits the source of the capture prompt. The new lines are the
    work of the reference, so `NOTICE` stays as P216 says.

## New facts at `eb9059671` for proposals that exist

- **P212.** Capture now asks the model for a topic title and a topic
  description, with no evidence check (P1309;
  `server/memory-capture.ts:192-195` at `eb9059671`). If P212 asks for
  evidence for each item, it should say if the header text of a topic is
  an item.
- **P214.** P1311 adds one rule to the list of small rules of the entry type.
- **P210.** The reference reads several memory layers for one turn on a
  Team Cloud (`server/host/cloud-team-host.ts:113-116`;
  `server/index.ts:1163`). P1310 keeps them apart in recall.
- **P213.** No change. The memory parts of the range add no switch.
- The RAM gate (`server/engine-memory.ts`, `52e796a492`) changed in this
  range. It is not this feature (research file, section 1).

## New proposals from the update to `26a102f16` (v0.1.195)

The update to `26a102f16` (the tag v0.1.195, 2026-12-05) gives these
proposals. The research file has the facts in its section "Changes up to
`26a102f16` (v0.1.195)". That section covers only the range
`eb9059671..26a102f16`. Each line of the reference here is at `26a102f16`.
The proposals of this update have the numbers P1564 to P1569. The main session
gives the P-numbers. Each proposal names the step that it changes. No
proposal of this file is overtaken by v0.1.195.

- **P1564 (plan, step 15, with P211). The result of a memory write is built
  from the redacted text, the moved lines too.** The memory module builds
  each line of the `memory_update` result (the entry, the moved lines and
  the undated lines) from the text that it saves, after the redaction. A
  test writes a dated entry with a key in it by hand, makes the file full,
  and checks that the result has no key.
  - **Problem in the reference:** a key that a person wrote by hand into a
    dated entry of `MEMORY.md` comes back to the model in the tool result
    when the entry moves to the archive. `updateMemory` returns the moved
    lines from the raw file (`server/workspace.ts:417`, `:427`), and the
    result shows the first line of each
    (`server/drivers/memory-search-text.ts:66`). `63512f1dd4` (v0.1.194)
    redacted only the undated lines of the same result
    (`server/workspace.ts:426`). The release problem: "A secret or an
    access right in the wrong place" (section 5, v0.1.154 "masked only
    once the message is saved", v0.1.193).
- **P1565 (choice, step 15, with P214). An undated line in `MEMORY.md`.**
  - The reference: the size rule moves only dated entries, so an undated
    line never moves and the newest dated fact can go first
    (`server/workspace.ts:430-452`). Since v0.1.194 the result of a write
    that moved entries lists up to 5 undated lines, from the redacted text,
    with the advice "remove it and append it again (that dates it), or just
    remove it" (`server/workspace.ts:426-427`;
    `server/drivers/memory-search-text.ts:53-71`). When the undated lines
    alone fill the budget, nothing moves and the list is empty
    (`server/workspace.ts:441`). The bot then gets only a general text
    (`server/drivers/memory-search-text.ts:47-48`).
  - Options:
    - a. Follow the reference: list the undated lines when a write moves
      entries, with the same advice.
    - b. As a, and also list them when the budget is full and nothing
      moves. This answers the case where the list helps most.
    - c. The entry type gives an undated line the date of the journal row
      that first saw it, so the size rule can move it like the rest. No
      advice of two writes is needed, and no fact gets a false new date.
  - Options b and c are a judgment call: no release problem of section 5
    names the undated lines. Test for each option: a full file of undated
    lines and one new entry.
- **P1566 (plan, step 15, new facts for P206). A forget writes all its
  journal rows before it changes any file.** A forget can change several
  files: `MEMORY.md`, topic files, the archive and About me. It follows the
  order of P206 for all of them: first a "pending" row for each file, then
  the atomic write of each file, then each row as "done". When a row cannot
  be written, no file changes, and the bot gets a typed refusal. No path
  removes first and puts back after a failed receipt. Team memory stays out
  of scope (D10). This is for our own memory.
  - **Problem in the reference:** a team-memory forget saves the removal
    to disk (`server/team-memory.ts:290`) before it appends the card that
    holds the only Undo (`server/team-memory-requests.ts:118-133`). A crash
    between the two leaves the entry removed with no card and no Undo. A
    failed card starts a put-back, and a failed put-back is only a log line
    with the entry id (`:134-143`). The person and the bot get no message,
    and no decision row is written (`:144`). The save path has no put-back
    at all (`:69-92`). `0a7198ef65` and `33a5ec71cc` (v0.1.194) added the
    put-back and its log after the forget came in `d8b0e70322` (v0.1.194).
    The release problem: "State lost at a restart or a crash" (section 5,
    v0.1.24, v0.1.165) and "The same work done or delivered two times, or
    lost" (v0.1.186 "a result the store couldn't save is kept and
    retried").
  - Test with the in-memory store: a forget that matches lines in two
    files, with the second row insert made to fail. Neither file changes.
- **P1567 (plan, step 15, with P212). Capture and the dream leave a task rule
  out of memory.** Our capture prompt and our dream prompt say that a
  lasting rule for one kind of task goes into that task's skill, never into
  memory. The routing text and the remember rule of the prompt say the
  same, and fall back to a topic file when the bot cannot write skills.
  `memory::upkeep` takes the texts of the skills that hold the person's
  rules as a constructor argument, and drops a preference that one of them
  holds. Each dropped item writes one line to the run record of upkeep.
  - Follows the reference for the rules and the filter
    (`server/memory-capture.ts:101`, `:253-259`;
    `server/memory-dream.ts:130`; `server/memory-upkeep.ts:78`, `:488`,
    `:811`; `server/workspace.ts:572-576`, `:588`). The filter needs 7 in
    10 words of the quote, and 3 or more, in one skill.
  - Better than the reference, a judgment call: the reference drops the
    item with no log line, so a general preference that shares words with
    a skill is lost with no sign. No release problem names it.
  - Depends on the skills feature (P428). Until a bot can write skills,
    the fallback to a topic file is the only path.
  - Tests with the fake driver: a recap rule is not captured, a language
    preference is captured, and a dropped item has a line in the run
    record.
- **P1568 (plan, step 15, the prompt builder). The reply habits of
  v0.1.195.** Our reply habits text has the two new rules: a learned
  skill's format for a task wins over "Stop when done", and "Ask only when
  a missing decision of theirs would materially change the result".
  - Follows the reference (`server/reply-habits.ts:6-7`, commits
    `c9de4d9379` in v0.1.194 and `6d3cc08439` in v0.1.195). The first rule
    needs the skill index of P428. Without it, the rule has no effect.
  - The commit message of `c9de4d9379` says that the reply habits grew by
    137 bytes and the memory rules by 290 bytes on purpose. Our prompt test
    pins the bytes of each part, as the reference does for the reply habits
    and the memory rules (`server/turn-prompt-budget.test.ts:48`, `:53`).
- **P1569 (plan, step 15, with P213). The brief of recent work carries the
  ids of each line.** Each line of the brief ends with the thread id and
  the message id from the store, and the intro says to pass them to
  `session_search`. The cut of a line keeps whole graphemes.
  - Follows the reference (`server/recent-work.ts:9`, `:55-65`,
    `:106-110`, `:117`, commit `c2145a5773`). The ids come from stored data,
    as `AGENTS.md` asks for text that opens a turn.
  - In Rust the cut uses a grapheme crate. Check its license first.
  - Test: a line with an emoji at the cut, and a line whose ids open the
    right message with `session_search`.

## New facts at `26a102f16` for proposals that exist

- **P206.** P1566 applies the order of P206 to a forget that changes several
  files. The team-memory forget of the reference shows
  what goes wrong without it (research file, section "Changes up to
  `26a102f16`", item 5).
- **P211.** P1564 adds the result of a write to the places that are built
  from redacted text.
- **P212.** P1567 adds a filter after the evidence check: a preference that a
  skill with the person's rules holds is dropped.
- **P213.** The brief of recent work now carries ids (P1569). It still does
  not check the memory switch.
- **P214.** P1565 asks how the entry type treats an undated line.
- **P1309.** The cites at `eb9059671` moved: `server/memory-capture.ts:121`
  is now `:122`, `:132-133` is `:133-134`, `:192-195` is `:193-196`,
  `:203-204` is `:204-205`, and `server/workspace.ts:554` is `:555`. The
  facts did not change.
- **P1310.** `server/index.ts:1163` is now `:1164`. `server/recall.ts` and
  `server/host/cloud-team-host.ts:113-116` did not move.
- **P1311.** The test `server/workspace.test.ts:520-526` is now `:530-536`.
  `server/workspace.ts:294`, `:379-386` did not move.
- **P1312.** `server/memory-capture.ts:103-104` is now `:104-105`, and
  `:120` is `:121`. The capture prompt has one more rule (P1567).

## Update to `68e42e6e61` (v0.1.198)

The research file has the changes in its section "Changes up to
`68e42e6e61` (v0.1.198)". Each line of the reference below is at
`68e42e6e61`. This update has no new proposal for memory. P1620 (in
[`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md))
covers the backup.

### New facts for the proposals that exist

- **P211** (redaction when memory loads) is stronger now:
  - The reference masks memory only on write, with the access of the bot
    at that time (`server/workspace.ts:201`, `:355`, `:482`). The read
    into the prompt does not mask (`loadMemory`, `server/workspace.ts:159-182`,
    was `:161-184`).
  - Since v0.1.198, a value of a login that the bot may not use stays as
    written in its memory. When the person later gives that bot the
    login, the value goes into each prompt of a bot that may now use it.
    This is derived from the code.
  - So a mask on load, with the access of the bot at that moment, also
    covers a change of access after the write.
  - Problem in the reference for the backup: memory "travels in backups"
    (`server/workspace.ts:200`). Release problem: v0.1.193 ("a full
    workspace backup no longer carries the mailbox passwords"), section 5
    of `changelog.md`.

### Lines that moved

- `server/workspace.ts`: from line 19, -2. So `:161-184` is `:159-182`.

### Batch 23

- The -2 in `server/workspace.ts` comes from `43859390f0` (#8657, before
  tag v0.1.196), not from the vault commit. It moved
  `supportsWorkspaceFiles` to `shared/recovery-compatibility.ts:2-4`.
  `server/workspace.ts:102-119` is now `:100-117`. Each line is at
  `68e42e6e61`. The research file has the section "Changes up to
  `68e42e6e61` (v0.1.198), batch 23". No proposal changes.

## Update to `741b0e8684` (after v0.1.198)

The research file has the section "Changes up to `741b0e8684` (after
v0.1.198)". Each line of the reference here is at `741b0e8684`. The
commits are `609d0572b8` and `3c4f348ba8`. No tag holds them yet. The
WX numbers go on from `docs/plan/skills.md` (P1689 to P1694).

### New proposals

- **P1695 (plan, P206, step 15, `bot-core`). The journal diff takes out the
  same lines at the start and at the end before it compares.** The diff of
  a memory change first takes out the common first lines and the common
  last lines. Only the middle goes through the line compare and its work
  limit. Each row also keeps the number of the first changed line, so the
  window can show the change even when the diff text is cut.
  - **Problem in the reference:** until `609d0572b8` the work limit came
    before any trim, so a small change in a file of more than about 2,000
    lines gave "remove all, add all", and the cut at 8,000 characters hid
    the change (`server/memory-journal.ts:51`, `:157`). The fix takes out
    only the common first lines (`:61-70`). Inference from the code: an
    edit near the start of a long file still gives "remove all, add all".
    The release problem: none of section 5 of `changelog.md` fits well.
    The nearest is "The same work done two times or lost": the change is
    saved, but the person cannot see it in the journal. A judgment call.
  - Options: (a) follow the reference: trim the start only. (b) This
    proposal.
  - Tests: an edit at line 10 of a file of 3,000 lines shows "+" and "-"
    for that line only. An append at the end shows one "+" line.
- **P1696 (plan, step 15, `bot-protocol`, `bot-desktop`). The capacity of
  memory is its own small type.** A `MemoryCapacity` wire type has the
  lines, the bytes, the two limits, the loaded lines and bytes, and
  `truncated`. It has no text, no hash and no path. The desktop and a
  phone read it through its own call, and the full overview stays for the
  memory page only.
  - Why: follows the reference. Its new route gives only the counters
    (`server/routes/bot-memory.ts:145-154`; test
    `server/memory-routes.test.ts:74-83`). The companion may read it, but
    not the overview or the files, because they "carry memory contents"
    (`companion/src/routes.ts:138-139`). A type with no content field
    makes that rule a fact of the type, not of a list of paths.
  - Tests: the serialized type has no field with text. A fake store with a
    long `MEMORY.md` gives `truncated: true`.

### New facts for the proposals that exist

- **P206 and P923.** The read window, the file cap and the rows are
  unchanged: 8 MiB, 32 MiB and 500 rows (`server/memory-journal.ts:47`,
  `:49`, `:50`). Undo still looks only in the 500 rows (`:396`).
- **The index of memory search.** The reference keeps the date of the
  last full index of each bot in a map of at most 512 bots
  (`server/workspace.ts:231`, `:255`). A bot that drops out is indexed in
  full again at its next sync (`:241`). If our runtime keeps that date in
  the store of step 8, it needs no cap. No proposal changes.

## Update to `551b3a887f` (v0.1.199 and after)

The research file has the section "Changes up to `551b3a887f` (v0.1.199
and after)". No commit of the range `741b0e8684..551b3a887f` changes the
behaviour of memory, so this update has no new proposal.

### New facts for the proposals that exist

- **P206, P923, P1695, P1696.** `server/memory-journal.ts`,
  `server/memory-store.ts`, `server/routes/bot-memory.ts` and
  `companion/src/routes.ts` have no commit in the range. Their cites do
  not move.
- **The cites of `server/index.ts`.** The research file gives the new
  lines in its table "Cited lines that move" of the section for
  `551b3a887f`. For example, `ownersAsk` is at `:12900` and `readCrossed`
  at `:13402`. No proposal changes.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the section "Changes up to `3597bf62b6` (v0.1.200
and v0.1.201)". One commit of the range changes memory: `40a8fdb3ae`
(#9012). Recall now reads the archive, and `supersede` now strikes an
entry in the archive.

### New proposals

- **P1888 (plan, step 15, with P206, `bot-core`). A supersede into the
  archive is one recorded change.** When `supersede` finds the old entry
  in the archive, the store row of P206 names both files: the new entry
  for `MEMORY.md` and the strike in the archive. The row is "pending"
  before the first write and "done" after the strike. At start, a
  "pending" row of this kind is finished: the strike is made when the
  archived entry still reads as the row says, else the row is marked
  "old value still live" and the next turn of the bot is told. One Undo
  of this row reverts both files together, so an Undo never leaves
  neither value live.
  - Problem in the reference: `updateMemory` writes `MEMORY.md` and then
    strikes the archived entry, with nothing recorded between the two
    writes (`server/workspace.ts:438-442`). A crash or a restart there
    leaves the new and the old value live. No result reaches the bot, and
    recall can bring the old value back
    (`server/recall-notes.ts:171-182` hides it only when the new entry
    opens with the same three words). The release problem: "State lost at
    a restart or a crash" (`docs/research/changelog.md` section 5, 6 of 6
    releases). The journal of the reference also splits the change: a bot
    turn gets one row for each file (`server/memory-journal.ts:458-479`),
    and Undo reverts one row (`:395-414`), so an Undo of the `MEMORY.md`
    row alone leaves the old value struck and the new one gone. A strike
    by the dream is not recorded and is booked to the person at the next
    turn (`server/memory-upkeep.ts:822-824`, `server/memory-journal.ts:489`).
    That is "The same work done or delivered two times, or lost".
  - Follows the reference for the order: the new value first, then the
    strike, so a failed write never loses both
    (`server/workspace.ts:441`).
  - Test, with the fake driver and the in-memory store: stop the process
    model after the `MEMORY.md` write; at start the strike is made once,
    and a second start changes nothing. An Undo of the change restores the
    archived entry and removes the new one.
- **P1889 (plan, step 15, `bot-core`). Every caller of a memory write gets
  the same typed result, and an old value that stays live is never
  dropped.** The result of a write is an enum. One variant is "saved, but
  the old value is still live", with the old line. The tool turn, the
  outside-write card and upkeep each must handle it (`#[must_use]`). The
  card of an outside write shows it to the person who approved it.
  - Problem in the reference: only the tool `memory_update` shows
    `unstruck` (`server/drivers/agents-call.ts:722`,
    `server/drivers/memory-search-text.ts:70-73`). The writes of outside
    work keep only `null` or the error (`server/index.ts:9037`), so an
    approved correction can leave the old archived value live and no one
    is told. The release problem: "The same work done or delivered two
    times, or lost" (section 5). No release text names this case, so it
    is a judgment call.
  - Test: a fake archive changes between the two writes of an outside
    write; the card result names the old line.
- **P1890 (choice, step 15, with P214). A strike keeps the marks of the old
  line.** The reference writes a struck archived line as
  `<prefix>~~<body>~~ · superseded <date>` and drops its `moved` and
  `until` marks (`server/workspace.ts:510`; test
  `server/workspace.test.ts:274-288`). Choice for the author: keep the
  marks before ` · superseded <date>` (the history of the line stays), or
  follow the reference (a shorter line).
  - Problem in the reference: after the strike, the archive no longer says
    when the entry left `MEMORY.md` or until when it held. A judgment
    call; no release problem of section 5 names it.
- **P1891 (choice, step 15, with P1310). Archived entries in recall.** The
  reference recalls at most 2 archived entries for each message, after
  the named topics and the search hits, in the same limit of 4 notes
  (`server/recall.ts:33`, `:207`, `:211-216`). An entry answers only when
  it holds a rare message word and half the word weight
  (`server/recall-notes.ts:153-186`). Choice for the author: port this
  rule as it is (follows the reference), or give archived entries their
  own small limit outside the 4 notes.
  - Problem in the reference: when 4 named topics match, an archived
    fact never comes back, even the only current value of that fact
    (test `server/recall.test.ts:413-419`). The reference chose this on
    purpose ("so they never push one out"). A judgment call; no release
    problem names it.

### New facts for the proposals that exist

- **P206.** The journal rows of the reference did not change in this
  range (`server/memory-journal.ts` has no commit). P1888 adds one kind of
  row.
- **P1310.** Archive recall uses the memory id for each passage
  (`memoryId: id`, `server/recall.ts:167`). Each archive is checked
  against the `MEMORY.md` of every layer of the turn, and the turn's own
  layer wins a tie on the same date (`server/recall.ts:158`, `:162-163`).
  The label is still `memory/archive.md` for each layer (`:167`), so the
  point "the bot cannot tell whose note a passage is" holds for archived
  passages too.
- **P214.** Two new small rules of the entry type: `isRetired`
  (`server/memory-entries.ts:80-83`) and `lastChanged` (`:86-89`). An
  entry's date for "newest" is its last `updated` or `confirmed` mark.
- **P210.** A room turn reads the archive like the other memory files:
  `archivePassages` has no rule of its own for rooms. The rule of P210
  (the room recalls only notes that every reader may see) must cover the
  archive too.
