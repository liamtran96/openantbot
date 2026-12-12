# Plan: Bot API

The proposals from the research file
[`../research/features/bot-api.md`](../research/features/bot-api.md)
(batch 19, wave 2, reference commit `eb9059671`, the tag v0.1.193).
Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.
The cited lines of the proposals moved, P1375 is overtaken, and P1486 and P1487 are new.
Updated on 2026-12-07 (batch 23) to commit `68e42e6e61`, the tag v0.1.198.
The range does not change the bot API. Only the cited lines of the
proposals moved. No proposal is new or overtaken.
Updated on 2026-12-08 (batch 24) to commit `741b0e8684`, upstream main
after v0.1.198. The range `68e42e6e61..741b0e8684` does not change the
bot API files. No proposal is new or overtaken. The section "Changes up to
`741b0e8684` (after v0.1.198)" at the end of this file lists the new facts
and the lines that moved.
Updated on 2026-12-09 (batch 25) to commit `551b3a887f`, after v0.1.199.
The range `741b0e8684..551b3a887f` does not change the bot API files. No
proposal is new or overtaken. The section "Changes up to `551b3a887f`
(v0.1.199 and after)" lists one new fact and the lines that moved.
Updated on 2026-12-12 (batch 26) to commit `3597bf62b6`, the tag v0.1.201.
The range `551b3a887f..3597bf62b6` does not change the code of the bot
API. No proposal is new or overtaken. The section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)" lists one new fact for P1372 and the
lines that moved.
The sections "Where the proposals of both features go" and "Facts for other
research files" stay at `eb9059671`.
The steps, the pull requests and the order are in [`README.md`](README.md).
The author decides each proposal. Then it becomes a decision, a pull request
or a choice, and its text leaves this file. A path that starts with
`crates/`, `docs/plan/`, `docs/research/`, `docs/decisions.md` or
`docs/comparison.md` is ours. All other paths are in the reference project.

- **Steps:** none yet. The row is in the group "no". P1371 decides the
  scope, and the other proposals go to the step that it gives. P1377 is
  P673 of [`remote-bots.md`](remote-bots.md) for every caller. The MCP
  server for other tools is in [`mcp-server.md`](mcp-server.md).
- **State:** all open. Decide P1371 (the scope) first.
- **The main finding:** the fence of an API thread depends on a mark that a
  separate write adds after the thread is made
  (`server/bot-api-host.ts:235-241`), and 19 places in `server/index.ts`
  check that mark one by one. A request has no idempotency key, so a resend
  starts a second turn (`server/bot-api-host.ts:38-47`).

## Proposals

### P1371. A decision: the scope of the bot API (`docs/decisions.md`)

- **Problem in the reference:** the bot API needs a public door that other
  programs reach over the network. The reference serves it on its webhook
  receiver, bound to `127.0.0.1`, with a proxy or a public URL in front
  (`server/webhook-ingress.ts:209`, `server/index.ts:9331-9334`,
  `server/bot-api-host.ts:315-425`). Our D10 binds each listener to
  `127.0.0.1` and plans no server on a remote machine. Our D14 says "No HTTP
  server in the plan" (`docs/decisions.md:415`). This is a scope decision,
  not a release problem.
- **Step:** none. Decide it with P669 (`docs/plan/remote-bots.md:32`),
  because the receiving side of a remote teammate is the bot API.
- **Options:**
  - (a) Not planned. Record it under D10 and D14. Recommended: we have no
    HTTP server and no public door.
  - (b) A later step after step 13, with an HTTP layer in `bot-cli` (the only
    composition root), the keys and the fence in `bot-core`, the wire types in
    `bot-protocol` and the flag "can run confined" on the `Driver` in
    `bot-engine`.
- **References:** `docs/bot-api.md:3-14`, `server/bot-api-host.ts:1-9`,
  `server/bot-api-fence.ts:1-11`.

### P1372. Make an API thread in one transaction (step 8, or the step of P1371)

- **Problem in the reference:** a new API thread is three separate writes:
  `createTask`, then `patchTask({botApi: true, outside: true})`, then
  `appendMessage` (`server/bot-api-host.ts:235-241`, `server/store.ts:2014`,
  `:2129`). The predicate `botApiThread` fences a thread only when the task
  has `botApi` (`server/index.ts:2749`). If the process stops between the
  first two writes, the saved thread is at Ask with no `botApi` mark, and the
  fence does not hold for it. This is an inference: no test covers a failed
  save between the writes. Theme: "A secret or an access right in the wrong
  place".
- **Step:** step 8 (the store) gives the transaction. The use is in the step
  of P1371.
- **Options:**
  - (a) The kind of the thread (`Confined` or `Owner`) is a field of the
    create, with the first user line, in one transaction. Recommended:
    `AGENTS.md` asks for the row and its event in one transaction.
  - (b) Follow the reference: three writes.
- **References:** `server/bot-api-host.ts:232-241`, `server/registry-save.ts:84-104`.

### P1373. One scope value for each turn, made one time (step 13, or the step of P1371)

- **Problem in the reference:** 19 places in `server/index.ts` call
  `botApiThread` beside the other fences (`cloudGuestDriven`,
  `proactive.fence`): the private folder `:1007-1010`, recall `:1139-1153`,
  `:3695`, `:12990`, the level `:3016-3019`, approvals `:6421-6431`, Chief
  notices `:6855-6856`, the title `:7379-7381`, the engine check
  `:7497-7499`, skills `:7695`, the phone `:7752`, custom MCP `:7766`, the
  folder `:7782-7785`, the team computer `:7790`, `:5926`, the tool fence
  `:8207`, the prompt parts `:8241`, `:8257`, `:8260`, recall `:8263-8266`,
  attachments `:8278`, the driver input `:8292`, waits `:10951` and the
  internal routes `:12697`. A new tool or prompt part must remember each
  check. Theme: "A secret or an access right in the wrong place".
- **Step:** step 13 (the runtime owns the work state).
- **Options:**
  - (a) The runtime makes one `TurnScope` value at the start of the turn.
    The tool set, the prompt parts and the routes come from it, and a
    `match` makes the compiler find each place that must handle a new
    scope. The allow lists stay allow-only. Recommended: less code, and a
    forgotten check does not compile.
  - (b) Follow the reference: a predicate that each place calls.
- **References:** `server/bot-api-fence.ts:12-18`, `server/index.ts:2749`.

### P1374. An idempotency key on each POST (the step of P1371)

- **Problem in the reference:** the request has no request id
  (`server/bot-api-host.ts:38-47`). A caller that loses the answer and sends
  again starts a second thread and a second turn. The only guard is a wait of
  50 s, under the idle limit of a proxy, so that the thread id comes back
  (`:23-25`). Theme: "The same work done or delivered two times, or lost"
  (v0.1.74, v0.1.150). P674 of `docs/plan/remote-bots.md` asks the same for
  the sending side.
- **Step:** the step of P1371.
- **Options:**
  - (a) An optional `requestId` made by the caller. A second POST with the
    same id returns the first answer (decision D17). Recommended.
  - (b) A required `requestId`. Safer, but the reference contract would
    change for each app.
  - (c) Follow the reference.
- **References:** `server/bot-api-host.ts:38-47`, `:210`.

### P1375. A GET checks the owner mark as a POST does (the step of P1371)

**Overtaken by v0.1.195.** Commit `a4f3367465` (v0.1.194) adds this check:
a GET on an owner thread with a key that lost its mark gets 403 with the text
`NO_LONGER_OWNER` (`server/bot-api-host.ts:357`). This is option (a). If
P1371 plans the feature, it follows the reference here. No test of
`server/bot-api-host.test.ts` covers the GET. The text below is the state at
`eb9059671`.

- **Problem in the reference:** a POST to an owner thread with a key that
  lost its mark gets 403 (`server/bot-api-host.ts:166-167`). A GET does not
  check the mark (`:286-292`). So that key can still read the replies of an
  owner thread, which can hold the owner's work, if it knows the id. No test
  covers it. Theme: "A secret or an access right in the wrong place".
- **Step:** the step of P1371.
- **Options:**
  - (a) The GET gives 403 `NO_LONGER_OWNER` as the POST does. Recommended.
  - (b) Follow the reference.
- **References:** `server/bot-api-host.ts:144-155`, `:160-167`, `:286-292`.

### P1376. Never let a loopback caller make an owner key (the step of P1371, with D10)

- **Problem in the reference:** the refusal of the "acts as me" mark accepts
  a loopback caller that is not `service` trust, has the `admin` scope and is
  not on a Cloud (`server/index.ts:9317`). On a headless server with owner
  trust, each loopback caller gets the `admin` scope
  (`server/request-auth.ts:125-126`, `:817-822`). A bot's shell in an unfenced
  turn is such a caller. It could make a new key (the answer has the key,
  `server/bot-api-host.ts:469`) and mark it as the owner. This is an
  inference: `mutatingPublicRoute` was not read, and the packaged desktop
  needs its own token (`server/request-auth.ts:794-796`). Theme: "A secret or
  an access right in the wrong place" (v0.1.113: "Web pages no longer get
  owner access").
- **Step:** the step of P1371. D10 already gives the rule.
- **Options:**
  - (a) Only a signed-in owner session sets the mark. Recommended: D10 says
    "A request is never trusted because of its network address alone."
  - (b) Follow the reference.
- **References:** `server/index.ts:2749`, `:9318`, `server/request-auth.ts:87-127`.

### P1377. A failed turn is a failure on a GET (later)

- **Problem in the reference:** `threadState` has no failure state. A failed
  or refused turn reads as 200 `{reply: ""}` or the text that is there
  (`server/bot-api-host.ts:192-197`, test `server/bot-api-host.test.ts:778`).
  Theme: "A turn or a wait that does not end" (the caller cannot tell that the
  work ended badly).
- **Step:** this is P673 of `docs/plan/remote-bots.md`. Do not give a new
  number. Add to P673 that it holds for each app, not only for a remote
  teammate.
- **Options:** as in P673.
- **References:** `server/bot-api-host.ts:184-197`, `:275-277`.

### P1378. An end for an approval in an API thread (the step of P1371). A judgment call

- **Problem in the reference:** nothing ends the wait of a card in an API
  thread. The caller gets 202 `needs_approval` until a person acts
  (`docs/bot-api.md:52-54`, `server/bot-api-host.ts:271`, `:275`, test
  `server/bot-api-host.test.ts:334-355`). Theme: "A turn or a wait that does
  not end" (v0.1.153: work waiting on you "closes after three"). A judgment
  call: the reference chose to wait for the person.
- **Step:** the step of P1371.
- **Options:**
  - (a) Follow the reference: the card waits.
  - (b) The card of an API thread expires after a time (for example the
    three days of v0.1.153), and the call reads as a failure.
- **References:** `docs/bot-api.md:52-54`, `:95-98`.

### P1379. Save the call log with the call (step 8). A judgment call

- **Problem in the reference:** the log waits 1 s before it saves, and the
  refused rows (401 and 403) stay in memory "until the next real change"
  (`server/bot-api.ts:22`, `:227-252`). A crash loses the newest rows. Theme:
  "State lost at a restart or a crash".
- **Step:** step 8 (one SQLite store: a row is a small insert, not a whole
  JSON file).
- **Options:**
  - (a) Insert each row with the call. Refused bursts update one row.
  - (b) Follow the reference.
- **References:** `server/bot-api.ts:211-252`, test `server/bot-api.test.ts:96-108`.

### P1380. Count only the calls that started a turn (the step of P1371). A judgment call

- **Problem in the reference:** the 409 for a busy thread is a return value,
  so the door logs it as "accepted" with "Still working" and raises the call
  count (`server/bot-api-host.ts:210`, `:409-413`, `server/bot-api.ts:219-221`).
  The other 409 answers are errors and are not counted (`:170`, `:199-200`).
  Theme: "Usage and cost numbers corrected", in a small form.
- **Step:** the step of P1371.
- **Options:**
  - (a) A typed result `Started | Busy | Refused`, and only `Started` counts.
  - (b) Follow the reference.
- **References:** `server/bot-api-host.ts:199-212`, `:409-420`.

### P1381. The Retry obeys the switch and writes a row (the step of P1371). A judgment call

- **Problem in the reference:** the comment of `retry` says "framed, fenced
  and counted as the call was" (`server/bot-api-host.ts:280-281`), but the
  code writes no row in the call log and does not raise the count. It also
  does not check the switch, the plan, `canConfine`, the rate limit or the
  cap of 50 (`:283-313`). So a Retry runs after the API is off. The turn is
  still fenced, so the risk is small. Theme: none.
- **Step:** the step of P1371.
- **Options:**
  - (a) The Retry is refused when the API is off, and writes a row.
  - (b) Follow the reference.
- **References:** `server/bot-api-host.ts:280-313`,
  `server/routes/bot-messages.ts:591-598`, `:615-617`.

### P1382. Take the Cloud claim after the key check (no step). A judgment call

- **Problem in the reference:** the door takes the claim (it wakes a Cloud
  and holds off maintenance) before it checks the key
  (`server/bot-api-host.ts:320-326`, `:335`). Each stranger who reaches the
  path wakes the Cloud. Theme: none. We plan no Cloud.
- **Step:** none.
- **Options:** (a) the claim after the key check; (b) follow the reference.
- **References:** `server/bot-api-host.ts:315-329`, `server/index.ts:9317`.

### P1383. The rest of the bot API follows the reference

If P1371 plans the feature, these parts follow the reference with no change:

- the key: `bak_` plus 32 random bytes, only the SHA-256 on disk, a compare
  in constant time (`server/bot-api.ts:76-82`, `:182-189`);
- the order of the checks, with the same answer for a missing bot and an
  API that is off (`server/bot-api-host.ts:315-408`);
- the allow lists of tools, prompt parts and routes
  (`server/bot-api-fence.ts:12-18`), read live with the owner mark;
- "a thread keeps what it was opened as" (`server/bot-api-host.ts:202-209`);
- the prompt with the provenance note and the untrusted block, and the
  defused attachment tags (`server/bot-api.ts:275-297`);
- no write over a damaged `bot-api.json` (`server/bot-api.ts:97-107`,
  `:261-266`), which is our step 6 rule "save takes a value that only a
  successful load can make";
- one known open risk by design: the memory of the bot is in a confined
  turn, so a key holder can read it through replies (`docs/bot-api.md:78-79`,
  `server/bot-api-fence.ts:13`).

### P1486. Read the large body only after the rate limit (the step of P1371). A judgment call

- **Problem in the reference:** since v0.1.194 the public door reads and
  parses up to about 6.8 MB on each call with a good key, before the rate
  limit (`server/bot-api-host.ts:386-391`, `:399`). Before, the limit was
  256 KB (`server/webhook-ingress.ts:9`). A caller with a copied key can make
  the server read many large bodies that it then refuses. Theme: "Memory and
  the number of processes" (v0.1.192: "its caches are now bounded").
- **Step:** the step of P1371.
- **Options:**
  - (a) Check the rate limit and the cap of 50 before the body is read, and
    read the image as a stream with its limit.
  - (b) Follow the reference: the key check first, then the read.
- **References:** `server/bot-api-host.ts:34`, `:40-43`, `:220-246`.

### P1487. Count and log the downloads of reply files (the step of P1371). A judgment call

- **Problem in the reference:** since v0.1.194 a caller can download the
  files of a reply, up to 500 MB each, with a GET
  (`server/bot-api-host.ts:358-379`, `server/message-file.ts:19`). A GET is
  not rate limited, not counted and not logged (`server/bot-api-host.ts:353`).
  The call log does not show that a key holder took a file. Theme: "A secret
  or an access right in the wrong place" (v0.1.192, v0.1.194), in a small form. The download is
  for the newest reply only, and only from the uploads folder, so the risk
  is small.
- **Step:** the step of P1371.
- **Options:**
  - (a) A download writes a row in the call log and counts against the rate
    limit.
  - (b) Follow the reference.
- **References:** `server/bot-api-host.ts:134-139`, `:358-379`.

### The rest of the image and file change follows the reference

If P1371 plans the feature, these parts of v0.1.194 follow the reference:
- The image comes only as bytes with a sniffed type. It is saved, and a
  refusal deletes it again (`server/bot-api-host.ts:220-246`).
- A Retry takes the image only from the record of the line, inside the
  uploads folder (`:143-148`, `:290-299`).
- A download gives only a listed file of the newest reply. The server checks
  the real path (`:358-369`, `server/message-file.ts:443-480`).

## Changes up to `741b0e8684` (after v0.1.198)

The research of this update is the section "Changes up to `741b0e8684`
(after v0.1.198)" of [`bot-api.md`](../research/features/bot-api.md). Line
numbers on the right are at `741b0e8684`.

- **P1383 and "The rest of the image and file change follows the
  reference":** two new facts, no change to the proposals.
  - A full attachment store during the image save gives the caller 507
    with "The bot could not answer. Open this thread in the app to see
    why.", because the store error has no `forCaller` mark
    (`server/bot-api-host.ts:225`, `:415-419`, `:101-105`;
    `server/attachments.ts:648-649`, `:337-339`). The new place
    text of the store error goes only to the call log (`:112-115`).
  - A reply can now carry a code file that the store keeps as plain text.
    The GET of a reply file sends it as `application/octet-stream` with no
    name (`server/bot-api-host.ts:371`). The rule of the app that a script
    downloads as `.txt` (`server/message-file.ts:690`) is not used here.
- **Lines that moved** in the proposals of this file:
  - `server/index.ts:2749` is `:2748`, and `:7103-7131` is `:7102-7130`.
  - The list of the fence in P1373 is at `26a102f16`: `:7497-7499`,
    `:7695`, `:7752`, `:7766` are now `:7495-7497`, `:7693`, `:7750`,
    `:7764`. `:9318` (P1376) is now `:9317`. The research file maps the
    other cites of that list.
  - `server/routes/bot-messages.ts:591-598` is `:636-643`, and `:615-617`
    is `:660-662`.
  - `server/message-file.ts:19` is `:20`, and `:443-480` is `:444-481`.
  - The cites of `server/request-auth.ts` in the two sections that stay at
    `eb9059671` were not mapped.

## Changes up to `551b3a887f` (v0.1.199 and after)

The research of this update is the section "Changes up to `551b3a887f`
(v0.1.199 and after)" of [`bot-api.md`](../research/features/bot-api.md).
Line numbers on the right are at `551b3a887f`.

- **P1373 (the fence):** one new line of the fence. At Full access on an
  unboxed self-hosted install, `attach_file` can now open any readable
  file, and the gate of that reach is false for a Bot API thread
  (`server/index.ts:13054`; commit `00ad8bb789`, in v0.1.199). Our fence
  type covers it: a Bot API turn never gets a file reach outside its
  private folder.
- **Lines that moved** in the proposals of this file:
  - `server/index.ts:2748` is `:2747`, and `:7102-7130` is `:7101-7129`.
  - The list of the fence in P1373: `:7495-7497`, `:7693`, `:7750`,
    `:7764` are now `:7494-7496`, `:7692`, `:7749`, `:7763`. `:9317`
    (P1376) is now `:9316`.
  - `server/routes/bot-messages.ts`, `server/message-file.ts` and
    `server/bot-api-host.ts` have no diff, so their cites hold.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

The research of this update is the section "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)" of [`bot-api.md`](../research/features/bot-api.md).
Line numbers on the right are at `3597bf62b6`.

- **P1372 (one transaction), new fact:** the second write of a new API
  thread now sets one field that has no meaning. The door still writes
  `{ botApi: true, outside: true }` (`server/bot-api-host.ts:239`), but
  `outside` is "Read by nothing"
  (`packages/phone-protocol/src/wire.ts:133`, `fc917b752e`). Only `botApi`
  fences the thread (`server/index.ts:2756`, `:7484`). So option (a) of
  P1372 needs only one kind of thread (`Confined` or `Owner`) and no
  second mark. The proposal does not change.
- **P1373 (the fence):** no change. The turn of an API thread can call
  only `hooks` and the routes `tool-result` and `hook`
  (`server/bot-api-fence.ts:12`, `:14-18`). So the places that read the
  old mark (a wait, a hand-off, a routine) are out of its reach.
- **Lines that moved** in the proposals of this file:
  - `server/index.ts:2747` is `:2756`, and `:7101-7129` is `:7091-7119`
    (the dedupe of a send in `sendSequencer.run`, which starts at `:7084`).
  - The list of the fence in P1373: `:7494-7496`, `:7692`, `:7749`,
    `:7763` are now `:7484-7486`, `:7681`, `:7738`, `:7752`. `:9316`
    (P1376) is now `:9311`. The research file maps the other cites of
    that list.
  - `server/routes/bot-messages.ts:636-643` is `:649-656`, and
    `:660-662` is `:673-675`.
  - `server/bot-api-host.ts`, `server/bot-api.ts`,
    `server/bot-api-fence.ts`, `server/message-file.ts` and
    `server/webhook-ingress.ts` have no diff, so their cites hold.

## Where the proposals of both features go when the author decides


In order of importance:

1. `docs/decisions.md`: one new decision for part 33, from P1371 and P1384,
   decided with P669 (`docs/plan/remote-bots.md:32`).
2. `docs/decisions.md` D10: mark the rule "A request is never trusted because
   of its network address alone" as "Better than the reference", from P1376 and
   P1385 (`server/request-auth.ts:121-122`, `:767-769`, `:788`,
   `server/index.ts:9325`).
3. `docs/plan/README.md`, the table of plan files (about `:74-77`): rows for
   `docs/plan/bot-api.md` (P1372 to P1382) and `docs/plan/mcp-server.md` (P1385 to
   P1393), with the next free P-numbers. P1377 is P673 and gets no new number.
4. `docs/plan/README.md`, the table "The problems of the reference, and the
   proposals" (`:427` on):
   - "A secret in the wrong place": P1372, P1373, P1375, P1376, P1385, P1386;
   - "The same work done two times, or lost": P1374, P1379, P1380, P1387, P1388, P1389;
   - "A turn or a wait that does not end": P1378 (and P673 for P1377);
   - "Memory and the number of processes": P1390, if the table has that row;
   - "One slow or stuck part blocks the others": P1391, if the table has that
     row.
5. `docs/plan/README.md`, "Gaps that have no step" (`:415`): one sentence
   that the bot API and the MCP server for other tools have no step, with the
   two plan files and P1371 or P1384 to decide first.
6. `docs/plan/README.md`, the row of step 12 (`:397`): a note that our MCP
   server for engines is not the MCP server for outside apps of the reference
   (`docs/research/features/agent-tools.md` section 3.1,
   `scripts/mcp-server.ts:1267-1277`).
7. `docs/decisions.md` D17, its references: the durable dedupe of the
   reference (`server/send-idempotency.ts:6-82`, `server/index.ts:7103-7131`)
   and the bot API with no request id (`server/bot-api-host.ts:31-36`).

## Facts for other research files

The worktree did not change these files. Each fact is at `eb9059671`. The
facts come from both research files: `bot-api.md` and `mcp-server.md`.


I did not change these files.

### `docs/research/features/remote-bots.md`

- Correction, section 2: `server/bot-api.test.ts` is 212 lines (it has 188)
  and `server/bot-api.ts` is 297 (it has 296). `git diff --stat fa1a92378
  eb9059671` shows no change to these files, so the counts were already
  wrong. The commits `a7d80a56c3` and `c6e6a5b1a` came before `fa1a92378`.
- Correction, line numbers of `server/index.ts` at `eb9059671`: the webhook
  receiver with the door is `:9339-9342` (it has `:9365-9368`), and
  `canConfine` is in `:9325` (it has `:9353`).
- Confirmation: `server/bot-api*.ts`, `shared/bot-api.ts`, `docs/bot-api.md`
  and `server/webhook-ingress.ts` have no diff from `54a74441f` to
  `eb9059671`.
- Correction: the test split is `server/bot-api-host.test.ts:206-227` for
  `needs_approval` and `:229-246` for "working" and the busy 409 (it cites
  `:206-246` as one).
- New fact: when a turn cannot start in an existing remote thread (409 busy
  or 429 cap), the receiver keeps the sender's line
  (`server/bot-api-host.ts:183`, `:194-201`). The sender retries a send on
  `busy` and `rate_limited` (`server/host/remote-teammate-handoff.ts:212`,
  `:236-239`). So the remote thread can hold the same brief two or more
  times. No turn runs twice.
- New fact: `checkRemote` tests a key with `GET ?thread=omb-check-<uuid>`
  and counts only 404 as success. On the receiver that 404 comes after the
  switch, key, plan and `canConfine` checks, and a GET is not rate limited and
  not logged (`server/remote-teammates.ts:238-246`,
  `server/bot-api-host.ts:263-289`).
- New fact: the bot API takes the key also in the header `x-openmaus-secret`
  (`server/webhook-ingress.ts:77-81`).

### `docs/research/features/agent-tools.md`

- Correction: `scripts/mcp-server.ts` is 1,396 lines at `eb9059671` (it has
  1,411 and 1,403). The server name and version are at `:1267-1277` (it has
  `:1279-1282`), the protocol versions at `:1263-1266` (it has `:1270-1273`).
- The tool list is still `:153-472`, with 20 tools.

### `docs/research/features/headless-server.md`

- Correction: `scripts/mcp-server.ts` is 1,396 lines (it has 1,403).
  `handleToolCall` is `:782-1183`. The cite `scripts/mcp-server.ts:764-789`
  (`:1376` of that file) now points into `waitForJob` (`:755-780`) and the
  start of `handleToolCall`. Check it.
- Confirmation: the time limit is still `scripts/mcp-server.ts:45-50`, and
  `validateBaseUrl` is still `:9-30`.
- Its open point 21 ("`handleToolCall` in `scripts/mcp-server.ts` in full")
  is now done in `mcp-server.md` section 3.5.

### `docs/research/features/security-model.md`

- `SERVICE_ALLOW` has no `GET /api/threads/:id/job`, `GET /api/search`,
  `GET /api/instances`, `POST /api/bots/:id/messages` or `/api/groups/...`
  route (`server/request-auth.ts:46-64`). So on a shared server most MCP
  tools need a token.
- `CLIENT_ALLOW` lists `GET|POST /api/bots/:id/bot-api` and `POST
  .../new-key`, not `.../acts-as-owner`, so the mark needs the `admin` scope
  at the router (`server/request-auth.ts:524-529`).
- A bearer that does not start with `omb_sess_` is ignored, and the request
  is judged as loopback (`:714-716`).
- The open risk of P1376: a loopback caller with owner trust and the `admin`
  scope may make a bot API key and mark it as the owner
  (`server/index.ts:9325`, `server/request-auth.ts:788`). An inference.

### `docs/research/features/harness-upgrades.md`

- The bot API Retry does not check the switch, the plan, `canConfine`, the
  rate limit or the cap of 50, and writes no call-log row, although its
  comment says "counted as the call was" (`server/bot-api-host.ts:216-246`).
- A refused Retry puts back the active leaf and `rewound`, but the branched
  line stays, so a GET reads `{reply: ""}` (`:237-244`, test
  `server/bot-api-host.test.ts:619-632`).

### `docs/research/features/bot-settings-ui.md`

- The server view of the card has `included`, `canTakeCalls` (owner mark or
  confinable engine), `actsAsOwner` (mark and permission now), `url`,
  `canManage`, `mayActAsOwner` and `calls` (the last 10, only for managers)
  (`server/bot-api-host.ts:337-344`).
- Each caller with the `client` scope may read the view. Only the POST
  routes check `manageRefusal` (`:352-355`).

### `docs/research/features/threads.md`

- A fork of an API thread keeps `botApi`, `outside` and `botApiAsOwner`, so it
  stays fenced (`server/store-forks.ts:60-62`).

### `docs/research/features/approval-levels.md`

- The repair of old work threads skips a task with `botApi`, so an API thread
  keeps Ask (`server/legacy-work-threads.ts:20`).
- An API thread is at Ask first in `approvalModeForTurn`, before any other
  rule (`server/index.ts:3018-3021`), and no saved command rule answers its
  approvals (`:6428-6438`).

### `docs/research/features/usage-and-budgets.md`

- `assertWithinBudget` throws `{status: 409, code: "spend_cap", resetsAt}`
  with the comment "a Bot API caller is told it as Retry-After"
  (`server/spend.ts:54-58`). The bot API turns it into 429 with `Retry-After`
  up to the next UTC month (`server/bot-api-host.ts:197-198`, `:327-328`).

### `docs/research/features/automations.md`

- The webhook receiver answers `GET /health`, then the bot API door, then the
  `wh_` paths (`server/webhook-ingress.ts:104-117`). The body limit is 256 KB
  (`:9`). It listens on `127.0.0.1` by default (`:209`). The key or secret
  comes from `Authorization: Bearer` or `x-openmaus-secret` (`:77-81`).

### `docs/research/features/custom-mcp-servers.md` or `connected-apps.md`

- `server/mcp-server-app.ts` (52 lines) maps an outside MCP server that a bot
  uses to a curated connected app (Gmail, Google Calendar, Drive, Sheets,
  Docs), by its host, a hosted path on `api.cursor.com` or its exact name,
  "never from the network" (`server/mcp-server-app.ts:1-52`). The servers on
  `api.cursor.com/rest-mcp/...` "sign in only from that editor"
  (`:16-17`, `:44-47`). The tests are `server/mcp-server-app.test.ts:7-59`.

### `docs/research/features/assignment-runtime.md` or `bot-coordination.md`

- `GET /api/threads/:id/job` holds a request for up to 25 s
  (`server/routes/jobs.ts:14-16`, `:120-150`) and re-checks the session and
  the visibility after the hold (`:154-161`).
- The job view has six states, a version from a SHA-256 of the state, at most
  500 nodes and results cut to 280 characters
  (`server/job-view.ts:6-7`, `:73-74`, `:152-155`).
- `POST /api/threads/:id/job/:id/stop` stops one hand-off
  (`server/routes/jobs.ts:79-91`).

### `docs/research/features/queue-and-steer.md` or `chat-turns.md`

- Send dedupe: the in-memory `SendSequencer`, the durable search of the stored
  messages by `sendId`, the queued steer receipt and the 409 for a cancelled
  queued follow-up (`server/send-idempotency.ts:31-82`,
  `server/index.ts:7103-7131`). The same `send_id` in another task of the same
  bot is a new message.
- The edit route dedupes by `sendId` before the bot API Retry
  (`server/routes/bot-messages.ts:591-598`).

### `docs/research/reference-features.md`, `docs/research/progress.md`, `docs/research/README.md`

- Rows 380 (`bot-api.md`) and 389 (`mcp-server.md`) of
  `reference-features.md`: set "Research" to done, with the two files.
- The batch 19 record in `progress.md` and the parts table of `README.md`
  (part 33): not done yet (`MEMORY.md`, "Record a batch before you report it
  done").

### `docs/comparison.md`

- Section 11.1, the row "Bot API", is correct at `eb9059671`. It has no row
  for the MCP server for other tools. A row could say: stdio JSON-RPC, 20
  tools, a paired session token, three discovery ports, a long poll of 25 s
  (`scripts/mcp-server.ts`, `server/routes/jobs.ts`).
