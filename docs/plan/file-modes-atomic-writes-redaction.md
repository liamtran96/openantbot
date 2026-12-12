# Plan: File modes, atomic writes and redaction

The proposals from the research file
[`../research/features/file-modes-atomic-writes-redaction.md`](../research/features/file-modes-atomic-writes-redaction.md).
The steps, the pull requests and the order are in
[`README.md`](README.md). The author decides each proposal. Then it
becomes a decision, a pull request or a choice, and its text leaves this
file.

- **Steps:** 2, 6, 7.
- **State:** open. No proposal is decided.
- **Updated on 2026-12-12 to commit `3597bf62b6`** (the release v0.1.201).
  The section "Update to `3597bf62b6` (v0.1.200 and v0.1.201)", at the
  end, adds P1864 (the aside copy is durable before the live write) and P1865
  (an id in a path is checked by its type), new facts for P18, P1180, P24,
  P1620 and P25, and maps the lines.
- **Updated on 2026-12-08 to commit `551b3a887f`** (upstream main, after
  the release v0.1.199). No new proposal: the section "Update to
  `551b3a887f` (v0.1.199 and after)", at the end, adds new facts for
  P1180, P18, P24, P1620 and P25, and maps the lines of `server/index.ts`.
- **Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.** No
  new proposal: the range adds new facts for P1180, P18 and P25, at the
  end. The lines of the parts at `eb9059671` are now at `26a102f16`.

## Proposals

- **P4 (step 2). Who sent a message.** A field `author` on `Message`: a person, a bot
  or the system. This is not a third role, so D18 stays.
  - Why: the reference decides redaction with `role !== "bot"`, so text from
    another bot that is stored as `user` is not redacted. The reference added
    "who sent it" in v0.1.140, on day 84.
  - Source: `file-modes-atomic-writes-redaction.md` 8.9. `changelog.md`
    section 7.
  - Option a: now, in a new PR 2.6. Option b: at step 14. Recommendation: b.
    Part 1 has one person and one bot, so `user` always means the person.
  - Decided on 2026-12-12: option b. The author adds the field at step 14.

- **P18 (step 6). One private write path.** `DataDir` is the only type that gives a
  path in the data folder. Its only write is `write_private(path, bytes)`:
  atomic, mode `0o600` on Unix, no mode parameter, and a sync of the parent
  folder after the rename. The folder is `0o700`, and each start sets the
  mode again. The process umask is `0o077`, so the SQLite `-wal` and `-shm`
  files are private.
  - Why: the reference forgets the mode in 18 of 209 calls and has more than
    40 copies of the atomic write.
  - Source: `file-modes-atomic-writes-redaction.md` 8.1 to 8.5.
    `electron/main.mjs:396-397`.
  - Changes: PR 6.1, PR 6.3.

- **P24 (step 6). The redaction rules.** Copy the high-precision key shapes and their
  positive and negative tests. One marker, `[redacted]`. No minimum length
  for a known value. The reference skips keys shorter than 8 characters.
  - Source: `file-modes-atomic-writes-redaction.md` 8.11, 8.12.
    `server/redact.test.ts:136-336`. `write-only-secrets.md` 8.9.
    `server/drivers/openai-chat.ts:526` (`:467` at `54a74441f`).
  - Changes: PR 6.4.

- **P25 (step 7). Where the redaction runs.** Three research files disagree.
  - Option a: in each driver, before the event leaves `bot-engine`
    (`chat-streaming.md` 8.10).
  - Option b: one time in `bot-core`, before the event gets to the window,
    for all drivers (`event-bus-fold.md` 8.9).
  - Option c: at the three boundaries of `bot-core`: the store, the log (a
    `tracing` layer) and the Tauri events
    (`file-modes-atomic-writes-redaction.md` 8.8).
  - The reference redacts in the driver and again in the window, and the
    server does not redact deltas (`chat.ts:643-657`,
    `public-reply.ts:1-3`, `live-reply.ts:182-186`).
  - The held tail (text that can be the start of a secret) stays in the same
    place as the redaction (`file-modes-atomic-writes-redaction.md` 8.13).
  - Recommendation: c. It includes b, and a driver that does not redact
    cannot leak a secret. Provider error text goes through the same function
    (`write-only-secrets.md` 8.9).
  - Changes: a new decision. PR 7.2, PR 7.4, and a log PR.

## Update to `fa1a92378` (after v0.1.187)

One reader read the research file again from `238f2c67e` (the tag
v0.1.187) to `fa1a92378` (2026-11-30, after v0.1.187). `fa1a92378` had no
tag and no release then; it is now in the tag v0.1.190. The reader read only the commits that the main session
gave to this file. The commits from
`3aec210` to `238f2c67e` are not read yet. Each line number below is at
`fa1a92378`. The main session gives the P-numbers.

- **P979 (step 6). Find the private files by a walk of the data folder, not
  by a list of names.** At each start, `DataDir` walks the data folder. It
  removes the group and other bits from each file and folder that has them
  (`mode & 0o700`), and keeps the bits of the owner. So a program file
  keeps its execute bit. It writes one log line for each repair: the path
  and the old mode, never the content. This rule needs a data folder with
  no file that other users must read. That is a choice of our plan, not a
  fact of the reference: the reference has such files, with mode `0o644`
  (research file, section 4, "Modes in use"). This is for a file that a person restores
  from an archive or copies by hand. The umask of P18 already makes each new
  file private.
  - Kind: better than the reference.
  - **Problem in the reference:** the doctor finds private files by a list
    of names (`server/doctor/checks/secret-modes.ts:10-16`). Until
    `9439adb87` (after v0.1.187), the list did not have the Vault key, the
    two sealed Vault files and `mcp-oauth.json`. A Vault key restored with
    mode `0644` beside its sealed file stayed `0644`. The check still said
    that all was private (commit text of `9439adb87`). The list still
    does not have `email-key`, `email.json.enc`
    (`server/email/store.ts:12-13`), `webhook-key`
    (`server/webhooks.ts:216`), `license.key`
    (`server/license-source.ts:13`), or the OAuth files of each team member
    in `mcp-oauth/<person>.json` (`server/team-connections.ts:346`). The
    check runs with its fix only on the first start of each version
    (`server/doctor/start.ts:1-2`, `:57-62`). The theme of the release
    problems: "A secret or an access right in the wrong place"
    (`changelog.md` section 5). Its examples there (v0.1.19, v0.1.101,
    v0.1.181) are not about file modes. No release note names a file mode
    that is too open, and the fix `9439adb87` was in no release yet (it is
    now in v0.1.190, with no release note read). So this
    proposal is a judgment call, and the author can keep the reference.
  - Option a: a walk at each start (the recommendation). Our data folder
    has the settings, the SQLite files and the secret stores, so the walk is
    short.
  - Option b: a list of names, as the reference. A new store must add its
    name to the list, and a missed name is a silent gap.
  - Option c: the walk of option a, but only on the first start of each
    version, as the reference does.
  - Reference: `server/doctor/checks/secret-modes.ts:10-16`, `:26-37`,
    `:42-43`; test `server/doctor/checks/secret-modes.test.ts:27-35`. At
    `54a74441f` these are `:10-18`, `:28-39`, `:44-45`.
  - Changes: PR 6.1 (`DataDir` creates the folder) of
    [`README.md`](README.md), with P18.

### New facts for proposals that exist

- **P18** (one private write path): P18 sets the folder mode again at each
  start. The reference repairs file modes only on the first start of each
  version (`server/doctor/start.ts:57-62`), and from a list of names
  (`server/doctor/checks/secret-modes.ts:10-16`). The commit text of
  `9439adb87` says "every start", but the code does not do that. So the
  repair at each start in P18 is better than the reference, and P979 adds
  the files to it.
- **P18:** the reference keeps the names of the Vault files in one module
  (`server/vault-store.ts:18-22`), but the doctor list repeats them as
  literal strings (`server/doctor/checks/secret-modes.ts:13`). Only the
  test imports the names (`server/doctor/checks/secret-modes.test.ts:6`).
  In our `DataDir`, each file name is a constant of one module, so a check
  and a store cannot disagree.

## Update to `54a74441f` (v0.1.190)

The research file has the changes in its section "Changes up to
`54a74441f` (v0.1.190)". Each line number below is at `54a74441f`
(2026-12-01, the tag v0.1.190). `fa1a92378` and the commits after it are
first in that tag, because v0.1.188 and v0.1.189 have no tag. The commits
from `3aec210` to `238f2c67e` are still not read: they belong to the
catch-up batch. The main session gives the P-numbers
of P1180 and P1192.

### Proposals

- **P1180 (step 6, with P18). A store that cannot read its file is in a
  typed state, never empty.** When a file of the data folder exists but
  cannot be read, decrypted or parsed, the store returns a typed error
  (`Unreadable { path, reason }`). It refuses each write while that state
  stands, and it does not make a new key. A key is made only when the key
  file is absent. A key file that exists but is bad is set aside under a new
  name, never replaced.
  - Kind: better than the reference.
  - **Problem in the reference:** three stores of the data folder take an
    unreadable file as "nothing", and the next write replaces it:
    - The webhook seal key. When `webhook-key` cannot be read, or does not
      hold 64 hex characters, `sealKey` makes a new key and writes it over
      the same path (`server/webhooks.ts:422-433`, the empty `catch` at
      `:427`, the write at `:431`). Each older sealed secret then cannot be
      unsealed, and each GitHub delivery fails until the person replaces
      each address and the secret on GitHub (`:630-631`, `:793`). This code
      did not change in the range. v0.1.190 adds only the message.
    - The cookie jar of a browser profile. A read that fails gives an empty
      list and no message (`server/browser/chrome/cookie-jar.ts:90-108`),
      and the next snapshot writes the live cookies over the file
      (`:144-146`). The person must sign in again to each site of a closed
      browser. The jar is new in v0.1.190.
    - `boat-sign-in.json`. A read error gives `null`
      (`server/boat-sign-in-store.ts:99`), a document that does not parse
      is "no connection" (`server/boat-sign-in.ts:198-210`), and the next
      sign-in writes over it. The file is new in v0.1.190.
    The release problem: "A file written over after a failed read"
    (`changelog.md` section 5; v0.1.103 "never overwrite a
    routines/webhooks file the server could not read", v0.1.107, v0.1.151
    "The old file is set aside, not deleted."). The reference fixed this for
    its Vault (`82cfc6526`, research section "Changes up to `fa1a92378`"),
    but each new store repeats the pattern.
  - Our design: one read function of `DataDir` for a sealed or JSON file
    that returns `Result<Option<T>, Unreadable>`. `None` means "absent". A
    store keeps `Unreadable` as its state, and its write method returns
    the refusal. A test makes each store's file bad, then checks that a
    write is refused and that the bytes on disk do not change.
- **P1192 (step 6, with P18). One function opens each SQLite file, with
  one set of settings and a test that reads them back.** The function sets
  WAL, `synchronous = NORMAL`, a busy wait, `journal_size_limit` and an
  explicit checkpoint rule (`wal_autocheckpoint`). A test opens a file store
  and an in-memory store and reads each setting back with `PRAGMA`.
  - Kind: better than the reference. This is a judgment call: no release of
    `changelog.md` section 5 names it.
  - **Problem in the reference:** each of three databases sets its own
    settings, and they drifted. Until v0.1.190 the burst store set only WAL,
    with no `synchronous` and no busy wait, and the two other stores had no
    busy wait. `b9bc3f6b4` adds the same five settings to each
    (`server/message-db.ts:51`, `server/runtime/store.ts:236-240`,
    `server/burst/store.ts:80-84`), by hand in three places. No code calls a
    checkpoint, and no code sets the mode of the `-wal` and `-shm` files.
  - Facts for the design: the SQLite documentation says that
    `journal_size_limit` cuts the `-wal` file only after a checkpoint, so
    it does not limit the file while a reader holds it. This fact is from
    that documentation, not from the reference. The umask of P18 covers the
    mode of the side files.

### New facts for proposals that exist

- **P979** (a walk, not a list of names): the doctor list has a 13th name,
  `boat-sign-in.json` (`server/doctor/checks/secret-modes.ts:16-17`). It
  does not have the new cookie jar `omb-cookies.enc`
  (`server/browser/chrome/cookie-jar.ts:12`), a sealed store whose key
  `browser-engine-key` is in the list (`secret-modes.ts:11`). So the list
  missed a new secret file again. The proposal stays a judgment call: no
  release note names a file mode that is too open.
- **P18** (one private write path): the new stores of the range use the
  helper with `0o600` (`server/boat-sign-in-store.ts:103`,
  `server/browser/chrome/cookie-jar.ts:126-127`, with a folder made with
  `0o700` when it is absent).
  The `-wal` and `-shm` files still get no mode.
- **P25** (where the redaction runs): a new live frame goes to the local app
  window with no redaction on the server (`server/sse-fanout.ts:43-48`,
  the status of a Codex Live call). Whether it can hold model text is not
  verified. Option c covers it at the boundary of the window events.
- **P25 and the held secrets:** the reference adds the OAuth tokens of a new
  connection to a held-secret scrubber when it loads them
  (`server/boat-sign-in.ts:184-191`). Our redaction of known values gets
  each secret that the settings hold in the same way.

### Lines that moved

- P979 and its new facts: `server/doctor/checks/secret-modes.ts:10-16`
  (at `fa1a92378`) is `:10-18`; `:26-37` is `:28-39`; `:42-43` is
  `:44-45`. `:13` does not move. The two cites of `:10-16` in the text of
  P979 and in "New facts for proposals that exist" stay at `fa1a92378`.
- P24: `server/drivers/openai-chat.ts:526` is `:467` (corrected in place).
  P25: `chat.ts:643-657` was not mapped to `54a74441f`.

## Update to `b73c43d5e` (v0.1.192)

The research file has the changes in its section "Changes up to
`b73c43d5e` (v0.1.192)". Each line number below is at `b73c43d5e`
(2026-12-02, the tag v0.1.192). No file mode, atomic write or redaction
rule changed, and this update has no new proposal for this file.

- **P24:** `server/drivers/openai-chat.ts:467` (at `54a74441f`) is now
  `:466`. The mask did not change.
- **The SQLite settings:** `messages.db` now also sets
  `cache_size = -16384` (`server/message-db.ts:51`). The plan of the
  pragmas is P78 and P1230 in [`store-and-data-format.md`](store-and-data-format.md).

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the changes in its section "Changes up to
`eb9059671` (v0.1.193)". Each line number below is at `eb9059671`
(2026-12-03, the tag v0.1.193) (moved to `26a102f16` in batch 20). No file mode and no atomic write changed.
The changes fix or repeat cases that P24, P25, P1180 and P18 already
cover, so this update has no new proposal for this file.

## New facts at `eb9059671` (v0.1.193) for proposals that exist

- **P24** (the redaction rules): the reference fixed its list of held
  secrets (`server/secret-vault.ts:285-290`; `c08ab31bbb`). Before, a list
  of more than 200 live values dropped the oldest one, live or not, and
  that value was no longer masked "in transcripts, events and logs" (the
  commit text). Now only expired values leave. While all values are live,
  the list has no limit (`:267`, `:285-290`). Follow the reference: a
  limit on the known values never drops a value that is still live. The
  release problem is "A secret or an access right in the wrong place"
  (`changelog.md` section 5).
- **P25** (where the redaction runs):
  - A new producer redacts at its own call site: the title of a handed
    work thread made from the brief
    (`server/host/handed-thread-title.ts:20`). This is one more of the
    about 110 call sites. Option c covers it at the store.
  - One route no longer sends the text of an exception: a bad table name
    gets fixed words (`server/data/routes.ts:23-26`, `:185`, `:194`). The
    top-level handler still sends `e.message` for each error that no
    route catches (`server/index.ts:14928-14933`; `:14692-14698` at
    `551b3a887f`). So an HTTP error body
    is still a boundary with no redaction in the reference. Our Tauri
    commands return a typed error, and option c redacts its text at the
    boundary of the window.
- **P1180** (a store that cannot read its file refuses writes): `sealKey`
  did not change at v0.1.193. It still makes a new key when `webhook-key`
  cannot be read, and writes it over the same path
  (`server/webhooks.ts:426-437`, the empty `catch` at `:431`, the write at
  `:435`). The new `signedIn` of the ChatGPT plan reads its store and
  never writes, so an unreadable store only reads as "not signed in"
  (`server/drivers/chatgpt-plan-auth.ts:346-349`). That read writes
  nothing over the file.
- **P18** (one private write path): the seccomp filter file of the bot box
  is still written with the helper at `0o600`
  (`server/bot-box/box.ts:269`, called at `:396`). `routines.json` is
  still an `OwnedFile` at `0o600` (`server/routines.ts:359`).

### Lines that moved

- P1180: `server/webhooks.ts:422-433` (at `54a74441f`) is `:426-437`,
  `:427` is `:431`, `:431` is `:435`, `:630-631` is `:649-650`, and
  `:793` is `:812`.
- P1192: `server/runtime/store.ts:236-240` is `:237-241`.
  `server/message-db.ts:51` is `:53` (moved by commits of other
  worktrees, not read). `server/burst/store.ts` does not move.
- P18: `server/bot-box/box.ts:239` (in the research file) is `:267`.

## New facts at `26a102f16` (v0.1.195) for proposals that exist

From the section "Changes up to `26a102f16` (v0.1.195)" of
[`../research/features/file-modes-atomic-writes-redaction.md`](../research/features/file-modes-atomic-writes-redaction.md).
Each line number here is at `26a102f16`. No proposal is added and none is
overtaken.

- **P1180** (a store that cannot read its file is in a typed state): one
  more store of the pattern, and this one is a security case. A damaged
  `network-connectors.json` gives an empty list with no log
  (`server/network-connectors.ts:72-74`). The next `create` writes over
  it (`:89-90`). While the list is empty, a site that an admin listed goes
  out on the public path of the box gate, which the reference itself says
  must not happen (`:6-7`). P1544 of `guarded-requests.md` is the proposal
  for that store. `tool-usage.json` has the same pattern with data of low
  value (`server/tool-usage.ts:56-74`).
- **P18** (one private write path): the new stores of the range use the
  helper at 0600 (`server/network-connectors.ts:77`,
  `server/tool-usage.ts:71`). The SDK coding engine writes its sign-in
  file by hand: a staged file at 0600, `chmod`, `rename`
  (`server/drivers/grok-build/bridge.ts:56-60`). The two writers of
  `config.toml` that file-modes 3.5 lists without a mode are deleted with
  the retired CLI engine (`08555d2757`). (Wrong at `68e42e6e61`: the
  engine came back in v0.1.196, `9364a21d41`, with both writers. See the
  batch 23 section below.) The permission socket with its
  `chmod` after `listen` is gone (`963b643762`, `8b015a5728`).
- **P25** (where the redaction runs): one more place. The undated memory
  lines that `updateMemory` returns are redacted first
  (`server/workspace.ts:426`, `63512f1dd4`).

### Lines that moved

From `eb9059671` to `26a102f16`, for the cites of this file outside the
parts at `eb9059671` (corrected in place). The map starts from the line at
`eb9059671`.

- `server/bot-box/box.ts`: `:239` is `:241`.
- `server/drivers/openai-chat.ts`: `:467` is `:473`, `:526` is `:532`.
- `server/runtime/store.ts`: `:236-240` is `:238-242`.
- `server/team-connections.ts`: `:346` is `:400`.

## New proposals from the update to `68e42e6e61` (v0.1.198)

The update read the owned commits of batch 22 in `2bd09a761d..68e42e6e61`
(v0.1.198). The research file has the facts in its section "Changes up to `68e42e6e61` (v0.1.198)". Each
line of the reference here is at `68e42e6e61` (the tag v0.1.198), unless a
line names another commit. The agent numbered the proposals with the
prefix ZA. The main session gives the P-numbers.

- **P1627 (step 6, `atomic.rs`). A write with an unknown result makes the
  file equal to memory before the call returns.** When the atomic write of
  a file that the program owns fails, the store reads the file back. If the
  file is not equal to memory, the store writes memory again at once. If
  that write also fails, the store returns a typed error that says "the
  disk and memory differ", and it refuses each change of that file until a
  write succeeds. Each error path clears the cache that skips an equal
  write.
  - Kind: better than the reference.
  - **Problem in the reference:** a write of `bots.json` can throw after
    its rename took effect. `commitRegistryChange` then puts memory back,
    and the disk keeps the change (`server/registry-save.ts:33-37`). Before
    v0.1.198 the next save was skipped, and a restart loaded the change
    that memory had undone (the message of `b2881446e3`). v0.1.198 clears
    the cache (`server/atomic.ts:136-148`), but the disk stays ahead of
    memory until the next save. A stop before that save loads the undone
    change. The release problem: "State lost at a restart or a crash" of
    section 5 (for example v0.1.165: "a crash restarts cleanly"). This case
    is from the commit `b2881446e3` of v0.1.198, not from a release note.
  - Done when: a test injects a fault after the rename, then stops the
    store before any other save. At the next start the file holds the old
    text.
  - Why: the disk never holds a change that the program reported as
    failed.
## Update to `68e42e6e61` (v0.1.198)

The research file has the changes in its section "Changes up to
`68e42e6e61` (v0.1.198)". Each line of the reference below is at
`68e42e6e61` (the tag v0.1.198). The agent numbered the proposals of this
update P1620 to P1625. The main session gives the P-numbers. P1621 to P1625 are in
[`vault-bitwarden.md`](vault-bitwarden.md).

### New proposals

- **P1620 (step 6, with P24 and P25). The log, a notification and a backup
  mask every saved value. The scope of one bot applies only to the text of
  that bot.**
  - Kind: better than the reference. It answers the release problem "A
    secret or an access right in the wrong place" of section 5 of
    `changelog.md` (v0.1.154, v0.1.193).
  - **Problem in the reference:** since v0.1.198 the mask of a held value
    takes the bot whose text it is, with one optional `botId`
    (`shared/redact.ts:151-159`). The server also uses that scope for text
    that is not the text of a bot: two server log lines
    (`server/index.ts:8168`, `:9789`) and the "turn-failed" notification
    (`:7910`, `:8465`). Memory files take it too, and they "travel in
    backups" (`server/workspace.ts:200-201`). So the password of a login
    that bot A may not use goes as written into the log, to a phone and
    into a backup when bot A writes it. Before v0.1.198 it was masked. The
    same theme came in v0.1.154 (streamed text masked only "once the
    message is saved") and v0.1.193 (a backup that carried the mailbox
    passwords).
  - The reason of the reference for the scope stays valid for the text of
    a bot: "another bot that wrote the same word had it replaced in its
    reply, digest and tool output" (commit `6a5d8a1370`). So P1620 keeps the
    scope for the reply, the digest, the tool output and the transcript
    that the bot replays. A log line, a notification and a backup are not
    text that a bot reads, so an ordinary word masked there costs little.
  - What:
    - Two functions in `bot-core`, with no optional argument:
      `mask_all(text)` and `mask_for(text, BotId)`. `BotId` is a type, so a
      caller cannot pass an empty string or forget the bot.
    - The `tracing` layer, each notification and each backup export use
      `mask_all`.
    - `mask_for` builds one set of values for the bot and its browser
      mates, and scans the text one time. The reference runs each scrubber
      once for each viewer (`shared/redact.ts:155`). This part is a
      judgment call.
  - A memory file that goes into a backup is masked with `mask_all` when
    the backup is written. The read into the prompt is P211.

### New facts for the proposals that exist

- **P24** (the redaction rules): the shapes of keys and tokens are still
  masked in every text (`shared/redact.ts:165-173`). Only the held values
  depend on the bot. The mailbox passwords and the "Sign in with Boat"
  tokens are still masked for every bot (`server/index.ts:735`,
  `server/boat-sign-in.ts:185`).
- **P25** (where the redaction runs): the reference now masks the stored
  transcript (`server/store.ts:1122`, `:1144`), the tool input and output
  (`server/index.ts:6391`, `:6408`), the live reply (`:6294`), memory
  (`server/workspace.ts:201`), digests (`server/digest.ts:87-88`), routine
  runs (`server/routines.ts:1287`) and saved tool results
  (`server/tool-results.ts:38`) for one bot. The event log of the bus
  still masks every value (`server/redact.ts:17`). Option c of P25 (the
  store, the log and the events) needs to say which scope each boundary
  uses. P1620 gives an answer.

### Lines that moved

- `shared/redact.ts`: `redactSecretsInText` is now at `:159-175` (was
  `:147-163`). The held scrubbers are at `:125-157`.
- `server/message-redaction.ts`: `redactBotAuthored` is now at `:8-149`.
- `server/store.ts:1133` (the database write of 3.8) is `:1122` and
  `:1144`.

## Batch 23: the notes up to `68e42e6e61` (v0.1.198)

The research file has the facts in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line number here is at
`68e42e6e61`. This update adds no proposal: each new case fits a
proposal that exists.

### New facts for proposals that exist

- **P18** (one private write path): the CLI engine came back in v0.1.196
  (`9364a21d41`), and with it the write of `config.toml` with an API key
  and no mode (`server/drivers/acp/grok.ts:248`, `:252`). The other writer
  of the same file is private from its first byte (`:410-414`). This is
  the problem of P18 again, in removed code that came back. The release
  theme is "A feature added, then removed or reversed" of section 6 (the
  retired engines of v0.1.194). The new stores of v0.1.194 and v0.1.198
  use the helper at 0600: `video-generation-day.json`
  (`server/video-daily-cap.ts:50`), `video-clip-notices.json`
  (`server/host/clip-cost-notice.ts:43`), `grok-connector-key`
  (`server/grok-link.ts:263`), `skills-library/usage.json`
  (`server/skill-usage.ts:40`) and the paused script runs
  (`server/skill-burger/script/state.ts:50`, `:75`).
- **P1180** (a store that cannot read its file is in a typed state): one
  store of v0.1.198 does it. `skills-library/usage.json` returns an error
  for a file that it cannot read, and then writes nothing
  (`server/skill-usage.ts:28-36`, `:50-51`). One store of the same
  release does not: the seal key of the paused script runs is made again
  when it cannot be read (`server/skill-burger/script/state.ts:43-51`),
  as the webhook key does. The plan of [`chat-ui.md`](chat-ui.md) has
  that case.
- **P24** (the redaction rules): still no shape for the Composio keys
  `ak_` and `uak_` (`shared/redact.ts:16-39`). The key is in `config.json`,
  not in the Vault (`server/config.ts:328`), so no held value covers it.
  P1639 of [`connected-apps.md`](connected-apps.md) is the proposal.
- **P25** (where the redaction runs): two more places. The paused script
  runs mask their errors and the input of a step with no bot id
  (`server/skill-burger/script/burger.ts:45`, `:91`, `:109`, `:132`), but
  the sealed run file holds the arguments and the journal as they are
  (`server/skill-burger/script/state.ts:75`). The outcome of a login fill
  is masked for the filling bot (`server/login-fill.ts:77`, `:584`).
- **P1620** (the log, a notification and a backup mask every value): the
  "turn-failed" notification is still masked for one bot
  (`server/index.ts:7910`, `:8465`; `:7908`, `:8464` at `551b3a887f`).


## Update to `741b0e8684` (after v0.1.198)

The research file has the facts in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line number here is at `741b0e8684`.
This update adds no proposal. The facts go to proposals that exist.

- **P979** (a walk, not a list of names): the reference adds `email-key`
  and `email.json.enc` to the doctor list (`acc5b71bd6`,
  `server/doctor/checks/secret-modes.ts:15-16`). The list now has 16
  names (`:11-21`). It still does not have `webhook-key`
  (`server/webhooks.ts:220`), `license.key`
  (`server/license-source.ts:13`), the cookie jar `omb-cookies.enc`
  (`server/browser/chrome/cookie-jar.ts:12`) or the files under
  `mcp-oauth/`. Each new store still needs a new commit to the list. This
  is the gap that option b of P979 names. P979 named the two mailbox
  files as missing at `fa1a92378`, and the list got them only at
  `741b0e8684`.
- **P18** (one private write path, file names as constants of one
  module): the doctor now imports the two mailbox names from their store
  (`secret-modes.ts:8`), but the three Vault names stay literals (`:14`),
  and `WEBHOOK_KEY_FILE` is exported (`server/webhooks.ts:220`) but not
  used by the doctor. The reference moves toward our rule one store at a
  time.
- **P1180** (a store that cannot read its file is in a typed state): the
  mailbox store is one more store that does not. A failed read keeps an
  empty store (`server/email/store.ts:80-97`). The next save makes a new
  key over an unreadable `email-key` (`:68-78`) and writes the sealed file
  over the old one (`:99-105`). No commit of the range changes it. Its
  warning tells the person to connect the mailboxes again (`:91`), so the
  loss is by design in the reference. P1180 keeps the old file and
  returns a typed error.

## Update to `551b3a887f` (v0.1.199 and after)

The research file has the facts in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line number here is at
`551b3a887f` (upstream main on 2026-12-08, after the release v0.1.199).
This update adds no proposal. Each new case fits a proposal that exists.

### New facts for proposals that exist

- **P1180** (a store that cannot read its file is in a typed state):
  - One case is fixed. A config restore no longer prunes the copy that the
    person chose before it writes `config.json`
    (`server/config-backup.ts:141-153`, `:186`, `:194`, `a0a5de52d4`). Our
    restore keeps its source until the new file is in place, in the same
    way.
  - One new case: `registry-history.json`. A file that does not parse, or
    that has another version, reads as the empty history
    (`server/registry-history.ts:114`, `:117`, `:130`). The next start
    writes the empty history and one new start over it (`:137`). So a past
    block of the switch to SQLite rows is forgotten, and the count of
    clean starts begins again at 0. The reference calls the flag
    "authoritative" (`server/registry-verify.ts:291`), but no code reads it
    yet (the switch is stage d). For P1180, a gate flag is the strongest
    case: `Unreadable` must keep the gate closed, never open.
  - One more store of another program: the Hermes `config.yaml`. A failed
    read of any kind gives empty text, and the next write puts a new file
    with only the `providers:` block over it
    (`server/drivers/acp/hermes.ts:77-81`, `:86`). Derived from the code.
  - A cache with low value: the launch cache `engine-launches.json` reads
    as empty after any error, and the next save writes over it
    (`server/engine-prestart-saved.ts:87`, `:99`). P1180 can allow this for
    a file that is only a cache, if the type says so.
- **P18** (one private write path):
  - The new files use the helper at `0o600`: `registry-history.json`
    (`server/registry-history.ts:137`, `durable: false`) and
    `engine-launches.json` (`server/engine-prestart-saved.ts:85`, `:99`).
    The dated config copies too (`server/config-backup.ts:103`). The Cloud
    backup stage makes its folder at `0o700`
    (`server/cloud-backup-stage.ts:287`) and gives each copy the mode of
    its source (`:203`, `:212-213`).
  - Two engine config files got `0o600` and a `chmod` in `9d238a0a2b`
    (before `68e42e6e61`. The research file said "no mode" until this
    update): `server/drivers/acp/droid.ts:52`, `:54` and
    `server/drivers/acp/hermes.ts:86`, `:88`. They are plain
    `writeFileSync` calls, not atomic. The `config.toml` writer still has
    no mode (`server/drivers/acp/grok.ts:252`). Our one write path covers
    the files of other programs too.
  - The reference has two strengths of atomic write: `durable: true` and
    `durable: false`. Our `write_private` syncs the folder each time. A
    file that is written every 30 minutes, such as the history of the
    verifier, can take that cost.
- **P24 and P1620** (the redaction rules, and a mask for every value in a
  file): a new file shows the limit of a mask by shape. The launch cache
  replaced each bearer with a placeholder and refused anything shaped like
  a secret (`server/engine-prestart-saved.ts:1-4`, `:21-24`). It still
  wrote the person's keys of their own MCP servers, which have "names and
  shapes no pattern can know (NOTION_KEY, a database URL with its
  password, an x-api-key header)" (`:27-29`). `d29f7bbd14` never keeps such
  a launch (`:30`) and cleans an old file at load (`:77-85`). Both commits
  are in v0.1.199, so no release wrote the keys. Our rule: a file that
  holds a launch keeps only the fields of an allow-list. It does not rely
  on a mask to find the secrets in it. The release theme is "A secret or
  an access right in the wrong place" (`changelog.md` section 5).
- **P25** (where the redaction runs): the cited lines of `server/index.ts`
  moved. The held scrubbers are registered at `:733-735`. The tool output
  and input are masked at `:6389` and `:6406`, the live reply at `:6292`,
  and the "turn-failed" notification at `:7908` and `:8464`. The browser
  log lines are at `:8167` and `:9788`. The top-level handler still sends
  `e.message` (`:14697`). The workspace backup still removes the webhook
  secrets (`server/workspace-backup.ts:422`), and it now leaves out three
  files of this machine (`:50`).

### Lines that moved

- P1620: `server/index.ts:8168`, `:9789` are `:8167`, `:9788`; `:7910`,
  `:8465` are `:7908`, `:8464`.
- P24: `server/index.ts:735` (the mailbox service) is `:733`.
- P25: `server/index.ts:6391`, `:6408`, `:6294` are `:6389`, `:6406`,
  `:6292`. `:14928-14933` is `:14692-14698`.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the facts in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line number here is at
`3597bf62b6` (the release v0.1.201, 2026-12-10). This update adds two
proposals, P1864 and P1865.

### New proposals

- **P1864 (step 6, with P18 and P1180). A copy that keeps the old state is
  written and synced through `write_private` before the live file
  changes.** A store that puts an old file aside, before it writes over
  the live file, writes the aside copy with the one private write path:
  atomic, `0o600`, the file synced, the folder synced. Only then does it
  write the live file. If the copy fails, the live write does not start,
  and the store returns a typed refusal.
  - Kind: better than the reference.
  - **Problem in the reference:** the recovery choice "take the
    conversations inside the files" copies each live registry file aside
    with `copyFileSync`, with no `chmod` and no `fsync`, and then writes the
    live file with the atomic helper, which syncs the new file
    (`server/registry-recovery.ts:239-240`). After a power loss, the live
    file can hold the new text while the aside copy, the only old state, is
    empty or short. With no `chmod`, the aside copy keeps the mode that
    `copyFileSync` gives it (Node gives the mode of the source; not
    tested here). A second copy path makes the copy private but ignores a failed
    `chmod` (`server/registry-aside.ts:71-72`). Derived from the code, not
    tested. The release theme is "State lost at a restart or a crash"
    (`changelog.md` section 5).
  - Why: the old copy is the way back. It must reach the disk before the
    step that it protects.
  - Changes: P18 names the aside copy as one more caller of
    `write_private`. P1180 gets the rule "the old state is durable before
    the new state is written".
- **P1865 (step 2 and step 6, with P18). An id that goes into a path is
  checked when it is made, and only the checked type builds the path.**
  `ThreadId`, `BotId` and the other ids that name a file get a
  constructor that refuses a value that is not 1 to 128 ASCII letters,
  digits, `_` or `-`. `DataDir` builds a file path from the checked type
  only, never from a `&str`.
  - Kind: better than the reference.
  - **Problem in the reference:** the retention sweep now checks a thread
    id before it joins it into `<folder>/<id>.ndjson`
    (`server/thread-retention.ts:17`, `:32`, `b590827622`). The writers of
    the same files still join the id with no check: the event log
    (`server/harness/bus.ts:307`), the engine protocol log
    (`server/drivers/native.ts:92`) and the delete of a thread
    (`server/store.ts:855-856`). So the check is in one place of four. The
    server makes the ids. Whether each source of an id is checked before
    these calls was not traced. The release theme is "A secret or an access
    right in the wrong place".
  - Our state: `ThreadId::new` takes any string
    (`crates/bot-protocol/src/ids.rs:33-35`). `bot-protocol` does no I/O,
    so the check is a pure function there, and serde reads an id through
    the same check.
  - Why: one check at the type is in every place that uses the type. A
    check at each caller is missed at the next caller.

### New facts for proposals that exist

- **P18** (one private write path, with a sync of the parent folder):
  the reference now syncs the parent folder in one writer.
  `writeRecordsFile` calls the atomic helper at `0o600` and then
  `fsyncSync` on the folder, but not on Windows
  (`server/registry-flipped-io.ts:194-203`). It writes `bots.json` and
  `groups.json` (`server/registry-flipped.ts:434`,
  `server/registry-flipped-open.ts:166`). The helper itself still does not
  sync the folder (`server/atomic.ts`, no change). So the reference agrees
  with the folder sync of P18, for two files. The new file
  `registry-stop.json` uses the helper at `0o600`
  (`server/registry-stop.ts:121`). The doctor check "Private files" does
  not name the new registry files or their aside copies.
- **P1180:** the set-aside copies (`.aside-`, `.unaccepted-`, `.damaged-`,
  `.placing-`) are never deleted. The doctor counts them
  (`server/doctor/checks/registry-stop.ts:29-30`). A damaged `registry.db`
  is still moved aside and never pruned (`server/registry-db.ts:136-150`).
  `registry-history.json` is written with `durable: false`, and an error
  is ignored (`server/registry-history.ts:135-141`).
- **P24 and P1620** (the redaction rules, a mask for every value):
  - `SecretVault.scrub` now masks all held forms in one pass, longest
    first, on the original text (`server/secret-vault.ts:277-291`). Before,
    a short value could eat the front of a long value and leave its tail.
    The chain of scrubbers still runs one after the other on the changed
    text (`shared/redact.ts:151-157`), so the case stays across two
    scrubbers. Our mask of P1620 collects the values of all scrubbers
    first, and masks in one pass, longest first.
  - Sub-agent events and rows are now masked
    (`server/harness/public-reply.ts:14`, `server/message-redaction.ts:20`).
    `runtime.error`, `runtime.notice` and `request.opened` still go out
    unchanged (`public-reply.ts:17`).
- **P25** (where the redaction runs): a team backup masks memory files
  (`server/team-backup.ts:18-25`) but writes the code and the arguments of
  a script routine as they are (`:140`).

### Lines that moved

- P25: the held scrubbers `server/index.ts:733-735` are `:737-739`. The
  tool output and input `:6389`, `:6406` are `:6379`, `:6396`. The live
  reply `:6292` is `:6284`. The top-level handler `:14697` is `:14670`.
- P1620: `server/index.ts:8167`, `:9788` are `:8156`, `:9784`; `:7908`,
  `:8464` are `:7897`, `:8453`.
- `server/workspace.ts` (`40a8fdb3ae`): the memory writes that mask are at
  `:211`, `:368`, `:443`, `:573`, `:592` and `:655`.
