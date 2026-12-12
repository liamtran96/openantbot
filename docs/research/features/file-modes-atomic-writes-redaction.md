# Rule: files with mode 0600, atomic writes, redaction of text that an agent wrote

The feature is one row of [`../reference-features.md`](../reference-features.md). Its document in
the reference project is
`docs/superpowers/plans/2026-08-31-00-control-plane-roadmap.md`. It belongs to
parts 4 (the store and the data folder) and 11 (security) of
[`../README.md`](../README.md).

The reference project is the local clone at `../OpenMausBot`. This file is
read at two commits:

- `fa1a92378` (2026-11-30, after v0.1.187, with no tag and no release): the
  section "Changes up to `fa1a92378` (after v0.1.187)" and each statement
  marked "(changed after v0.1.187)". The commits from `3aec210` to
  `238f2c67e` (the tag v0.1.187) are not read yet. `fa1a92378` is now in
  the tag v0.1.190.
- Updated on 2026-12-02 to commit `54a74441f` (2026-12-01, the tag
  v0.1.190): the section "Changes up to `54a74441f` (v0.1.190)" lists the
  changes, and each statement marked "(changed in v0.1.190)" is at
  `54a74441f`. One reader for each group of commits read the diffs
  completely, and `server/index.ts` in ranges.
- Updated on 2026-12-03 to commit `b73c43d5e` (2026-12-02, the tag
  v0.1.192): the section "Changes up to `b73c43d5e` (v0.1.192)", with
  lines at `b73c43d5e`.
- Updated on 2026-12-03 to commit `eb9059671` (2026-12-03, the tag
  v0.1.193): the section "Changes up to `eb9059671` (v0.1.193)", with
  lines at `eb9059671`.
- Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195: the
  section "Changes up to `26a102f16` (v0.1.195)". Only the range
  `eb9059671..26a102f16` was read. The lines of the section "Changes up to
  `eb9059671`" are now at `26a102f16`.
- Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198: the
  section "Changes up to `68e42e6e61` (v0.1.198)". Only the owned commits
  of batch 22 in `2bd09a761d..68e42e6e61` were read.
  section "Changes up to `68e42e6e61` (v0.1.198)", with lines at
  `68e42e6e61`. Only the two commits that worktree `update-vault-198`
  owns were read: `6a5d8a1370` (the mask for each bot) and `ac9d63cf90`
  (sign-ins in an embedded frame). The range `26a102f16..2bd09a761d`
  (v0.1.196 and v0.1.197) is not read for this file. The cited files that
  change only in that range or in other commits of v0.1.198 are not
  mapped again. The section lists them.
- Batch 23 (2026-12-06), at `68e42e6e61`: the section "Changes up to
  `68e42e6e61` (v0.1.198), batch 23" applies the notes that batches 20, 21
  and 22 left for this file. It corrects the claim that the writers of
  the CLI engine's `config.toml` are gone. Its lines are at `68e42e6e61`.
- Updated on 2026-12-07 to commit `741b0e8684` (upstream main after
  v0.1.198): the section "Changes up to `741b0e8684` (after v0.1.198)"
  reads the commit `acc5b71bd6`. Its lines are at `741b0e8684`.
- Updated on 2026-12-08 to commit `551b3a887f` (upstream main, after the
  release v0.1.199): the section "Changes up to `551b3a887f` (v0.1.199 and
  after)" reads `a0a5de52d4`, `13808e49bb`, `c4ec7ec5c6`, `bfefcb28e6`
  and `d29f7bbd14`, applies the notes of batch 24, and maps the cited
  lines of `server/index.ts`. Its lines are at `551b3a887f`.
- Updated on 2026-12-12 to commit `3597bf62b6` (the release v0.1.201): the
  section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" reads the
  write parts of `fc7eb31a5b` and `eaf93fb281`, the masks of `2493e50be8`
  and `3ae5232968`, and `b590827622`, applies the notes of batches 25 and
  26, and maps the cited lines of `server/index.ts`. Its lines are at
  `3597bf62b6`.
- `3aec210054cdbafec0701100796335f0de1a5b8e`: all the other parts. Each
  other line number is at that commit.

All paths in this file are relative to the root of the reference, unless a
path starts with `crates/` or `docs/`, which are ours. Nobody opened its
`enterprise/` directory.

## 1. In short

The reference project keeps all its data in one folder on the computer of
the person: `~/.openmausbot`, or the folder that `OMB_DATA_DIR` names
(`server/data-dir.ts:45-56`). That folder holds API keys, transcripts and
memory. The project has one global rule for each file that it keeps there
(`docs/superpowers/plans/2026-08-31-00-control-plane-roadmap.md:35-37`):

> **Persisted files are `0600`**, written through `writeFileAtomic`
> (`server/atomic.ts`), and anything agent-authored passes `redactSecrets`
> (`server/redact.ts`) before it reaches disk.

The rule has three parts. Each part protects against a different problem.

- **Mode 0600.** On Linux and macOS, each file has permission bits. `0600`
  means: only the owner can read and write the file. Other user accounts on
  the same computer cannot read it. Windows has no such bits, and the project
  does nothing in their place (section 3.6).
- **Atomic write.** The program writes the new content to a temporary file
  next to the target, then renames the temporary file onto the target. A
  rename on one file system is atomic: a reader sees the whole old file or
  the whole new file, never half of each. A crash in the middle of a save
  cannot leave a torn settings file.
- **Redaction.** Redaction replaces a secret in a text with a marker such as
  `«redacted 51 chars»`. A model can copy an API key into its reply, or a
  tool can print a token. The server redacts such text before it stores the
  text, because the transcript goes back into each later prompt, and because
  people paste logs into bug reports (`server/harness/bus.ts:169`).

The rule is a convention, not one mechanism. The code has one shared helper
for atomic writes and one shared module for redaction, and about 180 and 110
files call them. Many writers do not obey the rule (section 3.5), and the
live stream of a reply to the window is not redacted on the server
(section 3.8).

Terms used in this file:

- **Mode:** the POSIX permission bits of a file, written in octal: `0o600`
  (owner read and write), `0o700` (owner read, write and run; used for
  folders), `0o644` (all can read).
- **umask:** a mask of the process that removes bits from the mode of each
  new file. A usual umask of `022` makes a requested `0o666` into `0o644`.
- **fsync:** a call that waits until the operating system has put the bytes
  on the disk. Without it, a power loss can lose data that a program already
  "wrote".
- **Held secret:** a secret that has no fixed shape, such as a saved website
  password. The server knows it by value and replaces it with `••••••`.
- **Event log:** the file `events/<threadId>.ndjson` that keeps each engine
  event of a thread, one JSON object on each line ([`driver-contract.md`](driver-contract.md), section 3).

## Changes up to `fa1a92378` (after v0.1.187)

This file was read before at `3aec210`. That commit is older than the tag
v0.1.187 (`238f2c67e`), and the commits from `3aec210` to `238f2c67e` are
not read yet. Only `server/doctor/checks/secret-modes.ts` was checked in
that range: it has no diff from `3aec210` to `238f2c67e`. This section
reads the commits from `238f2c67e` to `fa1a92378` (2026-11-30) that change
this feature. Each line number in this section is at `fa1a92378`. "Tag" is
"after v0.1.187" for each commit: no commit of the table is in the tag
`238f2c67e`, and v0.1.188 has no tag and no release. These commits are now
in the tag v0.1.190.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The doctor check "Private files" looks at 12 files, not 8. The four new names are the Vault key `logins-key`, the two sealed Vault files `logins.json.enc` and `member-secrets.json.enc`, and `mcp-oauth.json`. The commit text says that a `0644` key restored beside its sealed file was never made private | `9439adb87` | after v0.1.187 | `server/doctor/checks/secret-modes.ts:10-16`; `server/vault-store.ts:18-22`; `server/index.ts:1359` | 3.4, 5 |
| A new test makes the four files `0644`, and expects the state "problem", then "fixed", then mode `0600` for each file | `9439adb87` | after v0.1.187 | test `server/doctor/checks/secret-modes.test.ts:27-35` | 6 |
| The Vault store does not write over a sealed file that it could not open. Each write throws while that state stands, and the next read tries the file again. The email store still caches an empty read and replaces its file at the next write (`server/email/store.ts:80-105`). The feature is in `vault-bitwarden.md` | `82cfc6526`, `62da583f1` | after v0.1.187 | `server/vault-store.ts:217`, `:242`, `:265-267`, `:274-275`; test `server/vault-store.test.ts:75-93` | 4 |
| The seccomp filter file `<data folder>/box/seccomp.bpf` is written with `writeFileAtomic` at mode `0600`. Before, an old file kept a looser mode. It is the same kind of repair as the `chmodSync` of `messages.db`. The feature is in `bot-box.md` | `ae8c7cbde` | after v0.1.187 | `server/bot-box/box.ts:239`; `server/atomic.ts:57-67` | 3.4 |

`d666b3ba5` (2026-11-29) only indents the new test
(`server/doctor/checks/secret-modes.test.ts:27`). It changes no behaviour.

**The list of private files.** At `fa1a92378` the list `SECRET_FILES` has
these 12 names (`server/doctor/checks/secret-modes.ts:10-16`):

1. `config.json`, `sessions.json`, `bots.json`, `groups.json`,
   `messages.db`, `webhooks.json`, `tunnel-account.json`,
   `browser-engine-key` (as before).
2. `logins-key`, `logins.json.enc`, `member-secrets.json.enc`. The comment
   says: "its key unseals every saved login, secret and TOTP seed, and the
   two blobs are those secrets" (`:12`).
3. `mcp-oauth.json`. The comment says: "Plaintext OAuth tokens for the MCP
   servers a person signed in to" (`:14`). The server makes this file in the
   data folder (`server/index.ts:1359`) and writes it with `mode: 0o600`
   (`server/mcp-oauth-store.ts:118`).

The list holds literal strings. Only the test imports the names of the
three Vault files from `server/vault-store.ts`
(`server/doctor/checks/secret-modes.test.ts:6`, `:29`). The commit text
says that this import keeps the list in step with the Vault. The check
itself does not use the import, so a new name in the Vault changes only the
test.

**When the repair runs.** The commit text says that "the fix path already
runs at every start with fix:true". The code runs the doctor with
`fix: true` only on the first start of each version
(`server/doctor/start.ts:1-2`, `:57-62`). The doctor keeps the last version
in `doctor-state.json` (`:13`). So a file that a person makes `0644` after
the first start of a version stays `0644` until the next version starts.
The person can also run `openmausbot doctor --data --fix`, which repairs
"only while no server uses the folder" (`server/doctor/command.ts:1-2`).

**What the list still does not have.** The data folder has more key files
and sealed files that the list does not name: `email-key` and
`email.json.enc` (`server/email/store.ts:12-13`, in the data folder:
`server/index.ts:731`), `webhook-key`
(`server/webhooks.ts:216`, beside the webhook file, `:423`), and
`license.key` (`server/license-source.ts:13`). The OAuth tokens of each
member of a team are in `mcp-oauth/<person>.json`
(`server/team-connections.ts:346`), in a subfolder that the check does not
read. The check still does not look at folders, the SQLite side files or
the event logs.

**The line numbers of the check.** Four lines came in at `:12-15`, so each
later line moved by 4. At `fa1a92378`: "Not checked on Windows." is at
`:26`, the bit test `& 0o077` at `:32`, the text "Only the server's user
can read them." at `:35`, the problem and its text at `:36-37`, and the fix
at `:42-43`. The file has 48 lines (was 44).

## Changes up to `54a74441f` (v0.1.190)

This update reads the commits from `fa1a92378` to `54a74441f`
(2026-12-01). `fa1a92378` and the commits after it are first in the tag
v0.1.190, because v0.1.188 and v0.1.189 have no tag. Each line number in
this section is at `54a74441f`, unless a line names another commit. This
file was read at `3aec210` before, and the update to `fa1a92378` read the
commits from `238f2c67e`. So the commits from `3aec210` to `238f2c67e` are
still not read. They belong to the catch-up batch. This section gives the
net change of the range. A change and its revert are not recorded: the
deadlines of the meeting bot's speech install (`69a2b86cb`, `f5ab1083a`)
were reverted by `03baa8b1c`, and the net diff of `server/meetings/` is
empty.

1. **The doctor list has 13 names.** `boat-sign-in.json` is new: "A "Sign
   in with Boat" connection, where the app is run from source"
   (`server/doctor/checks/secret-modes.ts:16-17`, list `:10-18`;
   `2576853d6`). The file has 50 lines (was 48). The list is still literal
   strings. It does not have the new cookie jar `omb-cookies.enc` (item 5).
   Problem of `changelog.md` section 5: "A secret or an access right in the
   wrong place". The list grows by hand for each new token file.
2. **A new token file, `boat-sign-in.json`.** It holds the "Sign in with
   Boat" connection of an app that runs from source: the refresh token,
   the access token, the expiry, the scopes, the account and some flags, in
   plain text (`server/boat-sign-in.ts:38-49`). The store writes it with
   `writeFileAtomic(file, value, { mode: 0o600 })` and removes it with
   `rmSync(file, { force: true })` (`server/boat-sign-in-store.ts:101-104`).
   A packaged desktop app keeps the connection in its credential document,
   which the operating system encrypts (`electron/boat-sign-in-store.mjs:1-3`,
   `:31-47`). The commits are `2576853d6`, and `0ddade112`, `46c66c6ca`,
   `5aa411fd4` and `43fc7264c` for the net state.
   - A read error other than "no such file" gives `null` in `read()`
     (`server/boat-sign-in-store.ts:99`) and throws in `latest()` (`:100`).
     A document that does not parse is "no connection"
     (`server/boat-sign-in.ts:198-210`). The next sign-in writes over the
     file. Problem of section 5: "A file written over after a failed read"
     (v0.1.103, v0.1.107, v0.1.151). The loss is small: the person signs in
     again.
   - The workspace backup leaves out the file and its temporary files
     (`server/workspace-backup-policy.ts:47-48`).
3. **Redaction of the new secrets.** The server adds the access token and
   the refresh token to a held-secret scrubber for the life of the
   process. It masks a token of 12 or more characters
   (`server/boat-sign-in.ts:184-191`). So an OAuth token of a provider is
   now in a scrubber; section 3.7 said that none was (changed in
   v0.1.190). The desktop diagnostics report adds `OMB_BOAT_SIGN_IN`
   (`electron/diagnostics.mjs:23`) and `OMB_CARTESIA_API_KEY` (`:28`,
   `2bfb07681`) to its list of credential names. The list ends at `:52`.
   The comment "Kept in parity with server/redact.ts" is at `:54`. The
   file has 376 lines. Problem of section 5: "A secret or an access right in
   the wrong place". This prevents it: the new names do not show in a
   report.
4. **The SQLite settings** (`b9bc3f6b4`). Each of the three databases now
   sets `busy_timeout = 5000`, `journal_mode = WAL`, `synchronous = NORMAL`,
   `journal_size_limit = 67108864` (64 MiB) and `temp_store = MEMORY` when
   it opens: `server/message-db.ts:51` (one line),
   `server/runtime/store.ts:236-240` (not for `:memory:`, `:235`) and
   `server/burst/store.ts:80-84` (not for `:memory:`, `:79`). At
   `fa1a92378` the first two set only WAL and `synchronous = NORMAL`, and
   the burst store set only WAL.
   - No code calls `wal_checkpoint` or sets `wal_autocheckpoint`. No code
     sets the mode of the `-wal` and `-shm` files. Section 3.2 point 6 and
     point 5 of section 8 stay true.
   - The SQLite documentation says that `journal_size_limit` cuts the
     `-wal` file back to 64 MiB only after a checkpoint. It does not limit
     the file while a reader holds it. This fact is from that
     documentation, not from the reference.
   - Problems of section 5: "Memory and the number of processes", and in
     part "One slow or stuck part blocks all the others": a busy database
     now waits up to 5 s and does not throw at once.
5. **A new sealed store: the cookie jar of a browser profile**
   (`13e5d88af`, `e6338f81a`). The file `omb-cookies.enc` is in the folder
   of the profile (`server/browser/chrome/cookie-jar.ts:12`, `:40-42`).
   - The jar obeys the three parts of the rule. It is AES-256-GCM with a
     random 12-byte IV (`:117-125`). The key is the one that
     `browserEngineEncryptionKey` gives (`:36-38`), from the file
     `browser-engine-key` (`server/browser-engine.ts:27`, `:551`). The
     write is `writeFileAtomic(file, ..., { mode: 0o600 })`, and the folder
     is made with `0o700` when it is absent (`:126-127`). An empty set removes the file (`:113-115`).
   - The key file is in the doctor list. The jar is not
     (`server/doctor/checks/secret-modes.ts:10-18`).
   - The key is a plain file in the same data folder. This is the weakness
     of point 6 of section 8.
   - A read that fails (bad JSON, wrong key, bad tag) gives an empty list
     and no message (`:90-108`). The next snapshot writes the live cookies
     of the browser over the file (`:144-146`). Problem of section 5: "A
     file written over after a failed read" (v0.1.103, v0.1.107, v0.1.151).
     The loss is the saved cookies of a closed browser, so the person must
     sign in again. No test covers it.
6. **A live status frame of Codex Live calls** (`426649097`). The server
   sends it only to the streams of the local app window with admin scope,
   and not to a session or a phone push key (`server/sse-fanout.ts:40-49`,
   the filter at `:46`). The module sends `JSON.stringify(progress)` with no
   redaction. Whether the frame can hold model or tool text is not verified.
   This is one more live path of section 3.8. `af71d3169` shares one timer
   for each heartbeat interval (`:59-86`). The file has 120 lines. Problem
   of section 5: "Memory and the number of processes" (fewer timers).
7. **Signed GitHub webhook events** (`08f12726e`, `8d1ef0d69`). The
   signature must match `^sha256=[a-f0-9]{64}$`, and the server checks an
   HMAC-SHA256 of the raw body with `timingSafeEqual`
   (`server/webhooks.ts:625-634`). When the saved secret cannot be
   unsealed, the answer is `{ unavailable: true }` (`:630-631`). The record
   of the refusal tells the person to replace the address and update the
   secret on GitHub (`:790`, `:793`). The lines of `server/webhooks.ts`
   that this file cites do not move. Problem of section 5: none fixed or
   added.

**A fact that this update found in code that did not change.** The reader
of item 7 read `sealKey` because the new code depends on it. When
`webhook-key` cannot be read, or does not hold 64 hex characters, `sealKey`
makes a new key and writes it over the same path
(`server/webhooks.ts:422-433`, the empty `catch` at `:427`, the write at
`:431`). `seal` calls it with `create = true` (`:437`). So a damaged key is
replaced at the next new secret, and each older sealed secret can no longer
be unsealed. Item 7 adds only the message for that state. Problem of
section 5: "A file written over after a failed read". It is still there at
v0.1.190.

Lines that moved. The old line is at `3aec210`, unless it says
`fa1a92378`. Part of a move can be before `fa1a92378`. The line of this
file that each item corrects is in brackets.

1. `server/doctor/checks/secret-modes.ts` (lines 93, 102, 142-146, 554,
   970): the list `:10-16` (at `fa1a92378`) is `:10-18`; `looksAt` `:24`
   is `:26`; "Not checked on Windows." `:26` is `:28`; `& 0o077` `:32` is
   `:34`; "Only the server's user can read them." `:35` is `:37`; the
   problem `:36-37` is `:38-39`; the fix `:42-43` is `:44-45`; 50 lines.
2. `server/message-db.ts`: the file `:42-46` is `:46-48` (`openSync` `:46`,
   `chmodSync` `:48`; line 488); the folder `:40` is `:43` (lines 488,
   525); the `chmodSync` `:45` is `:48` (lines 542, 648); the WAL lines
   `:48-49` are `:51` (line 511). The file has 991 lines, not 999 (line
   378).
3. `server/config.ts`: the write of `config.json` `:991` is `:954` (lines
   484, 671, 904); the backup `:990` is `:953` (line 485); the
   `mkdirSync` `:989` is `:952` (lines 437, 525); the loop of
   `ensureDirs()` `:692` is `:655` (line 525); `EVENTS_DIR` and
   `NATIVE_DIR` `:680-683` are `:645-646` (line 893).
4. `electron/diagnostics.mjs`: the key shapes `:53-106` are `:54-107`, and
   the comment `:53` is `:54` (line 801); the `O_EXCL` open `:360` is
   `:361-362` (line 662).
5. `server/engine-records.ts:158`, `:240`, `:277` are `:157`, `:239`,
   `:276` (line 609; `81c25e30c`).
6. `electron/main.mjs`: the write of the server's `config.json` `:428-429`
   is `:429-430` (line 587); the save of a key `:2713-2720` is
   `:2707-2714` (line 671).
7. `server/drivers/openai-chat.ts`: the mask of keys of 8 or more
   characters `:526` is `:467` (line 796).
8. `server/cloud-home-start.ts`: `process.umask(0o077)` `:387` is `:423`
   (line 537). This writer found this move; no reader listed it.
9. `server/sse-fanout.ts` has 120 lines, not 69 (line 354).
10. Not moved: `server/runtime/store.ts:231`, `server/burst/store.ts:76`,
    `server/skills.ts:998`, and the cited lines of `server/webhooks.ts`
    (`:216`, `:423`, `:430`, `:431`, `:435-438`).

Not verified:

- No diff in the range (checked with `git diff --stat`), but their cited
  lines were not read again: `server/atomic.ts`, `shared/redact.ts`, `server/redact.ts`,
  `server/message-redaction.ts`, `server/harness/bus.ts`,
  `server/harness/public-reply.ts`, `src/state/live-reply.ts`,
  `server/vault-store.ts`, `server/email/store.ts`,
  `server/mcp-oauth-store.ts` and `server/doctor/start.ts`.
- Cited files that the range changes and that no reader read for this
  file: `server/index.ts` (for example `:728-730`, `:1359`, `:5431`,
  `:6313`, `:6352`, `:6412`, `:6432`), `server/store.ts` (`:294`,
  `:1133`, `:1155`, `:1244-1257`), `server/drivers/claude.ts`,
  `server/drivers/codex.ts`, `server/drivers/acp/core.ts`,
  `server/drivers/pi.ts`, `server/drivers/openai-chat.ts` (`:643-657`;
  only `:467` was found), `server/routines.ts:357`,
  `server/runtime/runtime.ts:639`, `server/team-backup.ts:15-25`,
  `:37-53`, `src/lib/spoken-reply-stream.ts:48-55`,
  `electron/computer-sharing.mjs:376`,
  `electron/workspace-credentials.mjs:66-67` and `CONTRIBUTING.md`.
- `server/cloud-home-start.ts:346`, `:367` (the refusal of a Cloud start
  file that is too open): not remapped.
- `server/redact.ts` and the held-secret module: whether a Cartesia key or
  a Boat token is masked by its shape. The Boat tokens are masked by value
  (item 3).
- `shared/wire.ts` (`LiveCodexProgressFrame`): whether the frame of item 6
  can hold model or tool text.
- `server/browser/chrome/profile.ts`: the mode of the folder of a profile.
- The SQLite facts about `journal_size_limit` and the default
  checkpoint come from the SQLite documentation.

## Changes up to `b73c43d5e` (v0.1.192)

This section reads the backend commits from `54a74441f` to `b73c43d5e`
(2026-12-02, the tag v0.1.192) that change a file that this file cites.
The clone has no tag v0.1.191. Each line number in this section is at
`b73c43d5e`. No file mode, no atomic write and no redaction rule changed.

1. **A sixth SQLite setting on `messages.db`** (`173f6235e`). The one line
   of settings now ends with `PRAGMA cache_size = -16384`, a page cache of
   16 MiB (`server/message-db.ts:51`). The five settings of item 4 of the
   section "Changes up to `54a74441f`" stay. `runtime.db` and `bursts.db`
   have no change. [`store-and-data-format.md`](store-and-data-format.md)
   has the details.
2. **Two server maps have a bound** (`fed50f025`, another worktree).
   `server/skills.ts:44`, `:1287` and `server/workspace.ts:257` keep at
   most 512 entries. The redaction lines of these files do not change.
3. **The reload of the settings file writes nothing** (`cf7237a2c`). So it
   adds no write path to `config.json`
   ([`environments-and-flags.md`](environments-and-flags.md)).
4. **Lines that moved.** `server/message-db.ts` lines up to 161 do not
   move. The file has 984 lines, not 991. `server/drivers/openai-chat.ts`
   has one fewer line from `54a74441f:144`. `server/workspace.ts` has one
   more line after `:256`. `server/config.ts` and `server/skills.ts` do
   not move.

| Cite at `54a74441f` | Line at `b73c43d5e` |
|---|---|
| `server/drivers/openai-chat.ts:467` (item 7 of the moved lines in "Changes up to `54a74441f`", the mask of keys of 8 or more characters) | `:466` |
| `server/message-db.ts:46-48`, `:43`, `:48`, `:51` (item 2 of the moved lines in "Changes up to `54a74441f`") | same lines |
| `server/config.ts:954`, `:953`, `:952`, `:655`, `:645-646` (item 3 of the moved lines in "Changes up to `54a74441f`") | same lines |
| `server/skills.ts:998` | same line |

## Changes up to `eb9059671` (v0.1.193)

This section reads the backend commits from `b73c43d5e` to `eb9059671`
(2026-12-03, the tag v0.1.193) that change a file that this file cites.
Each line number in this section is at `eb9059671` (moved to `26a102f16` in batch 20). The commits are
`c08ab31bbb` (train Y1), `3ef5c5b61e` (the bots' sandbox on a server of
your own), and for one file each `8b985987ad` and `ac1c8436d6`.
`178c9c6475` (the version number) and `62f65afba0` (the key order of a
new thread) change nothing here. No file mode and no atomic write changed.

1. **A held secret of a card stays masked when many are live**
   (`c08ab31bbb`). Section 3.7 lists the secret cards as the third
   held-secret scrubber.
   - Before: when the list had more than 200 entries
     (`server/secret-vault.ts:25`), `hold` removed the oldest entry, live
     or not. The commit text says that "the earliest stopped being masked
     in transcripts, events and logs".
   - Now: `hold` removes only the expired entries (`:285-290`). A test
     saves 201 live values and checks that the first one is still masked
     (`server/secret-vault.test.ts`, the last `describe`).
   - `sweep` also removes only the expired entries (`:267`). Each entry
     lives 24 hours (`:21`, `:107`, `:146-147`). So while all entries are
     live, nothing limits the length of the list. The commit text says
     that "the cap is left to sweep()", but `sweep` has no cap.
   - Section 3.7 is corrected in place.
   - Problem of `changelog.md` section 5: "A secret or an access right in
     the wrong place". This commit fixes one case of it. The release note
     of v0.1.193 was not read.
2. **A new place that redacts before a write** (`c08ab31bbb`). When no
   title model can run, a handed work thread whose title has the
   `@Sender · ` prefix gets the first line of the brief as its title. The
   brief goes through `redactSecretsInText` first
   (`server/host/handed-thread-title.ts:1`, `:19-23`). The store then
   keeps it as the thread title (`:22`).
3. **One HTTP error body no longer carries the text of an exception**
   (`c08ab31bbb`). A table name that is not valid percent-encoding now gets
   400 with fixed words: "That table name is not valid percent-encoding."
   (`server/data/routes.ts:23-26`, `:185`, `:194`). The commit text says
   that before, "the top-level handler answered as a 500 carrying the
   exception text". The top-level handler still sends `e.message` in the
   body of each error that no route catches (`server/index.ts:14928-14933`).
   So item 7 of the list "Text from an agent that reaches disk, a log or
   a client with no redaction" in section 3.8 stays true.
4. **Two more fields in `webhooks.json`, `routines.json` and
   `app-triggers.json`** (`c08ab31bbb`, `server/app-triggers.ts:229`).
   `preferredThreadId` and `lastReportedThreadId` are thread ids, not
   secrets
   (`server/webhooks.ts:557-563`, `server/routines.ts:88`, `:550-558`).
   They go through the same writers as before: `routines.json` through
   `OwnedFile` with mode `0o600` (`server/routines.ts:359`). The webhook
   seal key did not change: `sealKey` still makes a new key when
   `webhook-key` cannot be read, and writes it over the same path
   (`server/webhooks.ts:426-437`, the empty `catch` at `:431`, the write
   at `:435`). The fact of the section "Changes up to `54a74441f`" stays
   true at v0.1.193.
5. **The seccomp filter file of the bot box moved** (`3ef5c5b61e`). The
   write is the same: `writeFileAtomic(file, seccompBytes(), { mode:
   0o600 })` (`server/bot-box/box.ts:269`), called at `:396`. The
   sandbox changes are in [`bot-box.md`](bot-box.md).
6. **The ChatGPT plan credentials** (`8b985987ad`). The new `signedIn`
   reads the saved sign-in and never writes. An unreadable store counts as
   "not signed in" (`server/drivers/chatgpt-plan-auth.ts:346-349`). The
   cited lines `:45-47` (the folder `0o700`) and `:127` (the file
   `0o600`, not encrypted) do not move.
7. **The rename retry of the Antigravity runtime** (`ac1c8436d6`).
   Section 3.6, point 3, is corrected in place.

Lines that moved. A cite at `3aec210` that no earlier update mapped stays
as it is, because the commits from `3aec210` to `238f2c67e` are not read.

| Cite | Line at `eb9059671` |
|---|---|
| `server/webhooks.ts:216`, `:422-433`, `:423`, `:427`, `:430`, `:431`, `:435-438`, `:437` (at `54a74441f`, "not moved") | `:220`, `:426-437`, `:427`, `:431`, `:434`, `:435`, `:439-442`, `:441` |
| `server/webhooks.ts:625-634`, `:630-631`, `:790`, `:793` (at `54a74441f`) | `:644-653`, `:649-650`, `:809`, `:812` |
| `server/routines.ts:357` (`OwnedFile` of `routines.json`) | `:360` |
| `server/bot-box/box.ts:239`, `:299` (at `fa1a92378`) | `:267`, `:394` |
| `server/runtime/store.ts:231`, `:235`, `:236-240` (at `54a74441f`) | `:232`, `:236`, `:237-241` |
| `server/message-db.ts:43`, `:46-48`, `:48`, `:51` (at `b73c43d5e`) | `:45`, `:48-50`, `:50`, `:53`. The file has 992 lines |
| `server/drivers/antigravity-runtime.ts:32-50` (at `3aec210`) | `:35-63`, found by its content at `eb9059671` |
| `server/config.ts:952-954`, `:655`, `:645-646` | same lines |
| `server/secret-vault.ts:21`, `:25` | same lines |

Not verified in this range:

- `server/message-db.ts` moved by two lines through `52e796a492` and
  `19fe17442e` (other worktrees). Their diffs were not read.
- `server/workspace.ts` changes in `8ab99080cd` (another worktree). Its
  redaction lines were not read again.
- `server/drivers/antigravity-cli-install.ts`: how the CLI install uses
  the rename retry.
- Whether the release note of v0.1.193 names item 1.

## Changes up to `26a102f16` (v0.1.195)

This update reads the commits from `eb9059671` (the tag v0.1.193) to
`26a102f16` (the tag v0.1.195) that add a private file, change a file mode
or change where redaction runs. Each line number here is at `26a102f16`.
No commit of the range changes `server/atomic.ts` or `server/redact.ts`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A new store `network-connectors.json`, at 0600 | `1cd841ae0e` | v0.1.195 | `server/network-connectors.ts:24`, `:72-77`, `:89-90` | 3.2, 3.5 |
| A new store `tool-usage.json`, at 0600 | `dfd5e0fe70` | v0.1.195 | `server/tool-usage.ts:30`, `:56-74` | 3.2 |
| The sign-in file of the SDK coding engine: a staged file at 0600, `chmod`, `rename`; its folder at 0700 | `b9f47c2692` (owned by another group) | v0.1.194 | `server/drivers/grok-build/bridge.ts:56-60`; `server/drivers/grok-build/credentials.ts:32`, `:35` | 3.5 |
| The retired CLI engine and its two writers of `config.toml` are deleted | `08555d2757` | v0.1.194 | `server/drivers/acp/grok.ts` (deleted) | 3.5 |
| Claude on the Agent SDK: the permission socket and its `chmod` after `listen` are gone. The hook token, `settings.json` and the MCP config stay at 0600 | `963b643762`, `8b015a5728` | v0.1.195 | `server/drivers/claude.ts:828`, `:929`, `:933` | 3.5 |
| The undated memory lines that a write returns are redacted | `63512f1dd4` | v0.1.194 | `server/workspace.ts:426` | 3.8 |

### New stores

- **`network-connectors.json`** (`server/network-connectors.ts:24`). The
  store writes the whole file with `writeFileAtomic` at mode 0600 (`:77`).
  It keeps only SHA-256 hashes of the one-time codes and of the secrets of
  the connectors (`:46`, `:83-92`, `:104-113`). A read error or a schema
  error gives an empty list, with no log (`:72-74`). The next `create`
  writes the file again from that empty list (`:89-90`). So a damaged file
  is written over, and the old connectors are lost. `renew` and `remove`
  find nothing in the empty list and write nothing (`:96-97`, `:122-124`).
- **`tool-usage.json`** (`server/tool-usage.ts:30`). It keeps which MCP
  servers and tools each bot calls. It is written with `writeFileAtomic` at
  0600 (`:71`). A read error gives an empty map (`:56-68`). A write error
  is a warning (`:72-74`). The next flush writes over a damaged file. The
  data is small and can be learned again.
- **The sign-in of the SDK coding engine.** The login writes
  `pending.json` to a staged file with mode 0600, sets 0600 again with
  `chmod`, and renames it (`server/drivers/grok-build/bridge.ts:56-60`).
  The folder is made at 0700, and `chmod` 0700 runs again where the OS is
  not Windows (`server/drivers/grok-build/credentials.ts:32`, `:35`). The
  comment says that the key is never in the HOME of the engine, "so the bot
  box never sees it" (`:1-3`).
- **The temp `mcp.json` of Pi** keeps mode 0600 with its new `menu` field
  (`server/drivers/pi.ts:413`).

### Writers that are gone

- The two writers of the retired CLI engine's `config.toml`
  (`server/drivers/acp/grok.ts:250`, `:404-408` at `eb9059671`): the file
  is deleted. (Wrong at `68e42e6e61`: the engine came back in v0.1.196,
  with both writers, at `:252` and `:413-414`. See the section "Changes up
  to `68e42e6e61` (v0.1.198), batch 23", item 1.)
- The permission socket of Claude, with mode 0600 set after `listen`:
  removed with the permission proxy (`963b643762`) and `brokerSocketPath`
  (`8b015a5728`). The Claude driver still writes the hook token at 0600
  (`server/drivers/claude.ts:828`) and `settings.json` and the MCP config
  at 0600 (`:929`, `:933`).

### Redaction

`updateMemory` now returns the undated lines that stay when a write moves
dated entries. `63512f1dd4` passes the text through `redactSecretsInText`
before it picks those lines (`server/workspace.ts:426`). So a key that a
bot wrote in its memory does not come back in the answer of the tool.

### Problems of `changelog.md` section 5

- "A file written over after a failed read": `network-connectors.json`
  (`server/network-connectors.ts:72-74`, `:89-90`). Here the loss is also
  a security loss: with an empty list, a listed name goes out on the public
  path of the box gate (see [`guarded-requests.md`](guarded-requests.md)).
  `tool-usage.json` has the same pattern, with data of low value.
- No commit of the range reverses a change of section 6 for files.

### Lines that moved

From `eb9059671` to `26a102f16`, for the cites of this file outside the
section "Changes up to `eb9059671`". The map starts from the line at
`eb9059671`. A cite written at an older commit (most of this file is at
`3aec210`) can already point elsewhere at `eb9059671`.

- `server/bot-box/box.ts`: `:239` is `:241`.
- `server/config.ts`: `:692` is `:695`.
- `server/drivers/acp/core.ts`: `:826` is `:824`, `:827` is `:825`.
- `server/drivers/antigravity-runtime.ts`: `:32-50` is `:34-53`.
- `server/drivers/claude.ts`: `:1549` is `:1378`.
- `server/drivers/codex.ts`: `:997` is `:996`.
- `server/drivers/openai-chat.ts`: `:467` is `:473`, `:526-541` is `:532-547`, `:643-657` is `:664-678`.
- `server/index.ts`: `:728-730` is `:729-731`, `:731` is `:732`, `:1359` is `:1360`, `:5431` is `:5428`, `:6313` is `:6311`, `:6352` is `:6350`, `:6412` is `:6405`.
- `server/registry-save.ts`: `:5-25` is `:5-27`.
- `server/routines.ts`: `:357` is `:356`.
- `server/runtime/runtime.ts`: `:639` is `:637`.
- `server/runtime/store.ts`: `:231` is `:233`, `:236-240` is `:238-242`.
- `server/sessions.ts`: `:297` is `:326`.
- `server/skills.ts`: `:998` is `:997`.
- `server/tailscale.ts`: `:161` is `:226`.
- `server/team-connections.ts`: `:158-159` is `:212-213`, `:166` is `:220`, `:346` is `:400`.
- `server/usage-ledger.ts`: `:147` is `:153`.
- Removed at the tag: `server/drivers/acp/grok.ts:250`, `:404-408`. Not
  mapped: `server/skills.ts:44`, `server/drivers/claude.ts:1172`. By text:
  `server/config.ts:680-683` starts at `:683` at the tag.

## Changes up to `68e42e6e61` (v0.1.198)

This part reads two commits of batch 22: stage (b) of Threads in SQLite
(`37ad3184ba`, #8810) and the registry write after a failed rename
(`b2881446e3`, #8794). Each line is at `68e42e6e61`. The range
`26a102f16..2bd09a761d` (v0.1.196, v0.1.197) is not read for this file.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| `OwnedFile.write` forgets its last text when the write throws | `b2881446e3` | v0.1.198 | `server/atomic.ts:136-148` | 3.1, 6 |
| A new store `registry.db`, at 0600 | `37ad3184ba` | v0.1.198 | `server/registry-db.ts:63-67` | 3.2, 3.4 |
| `registry.db` is a private file for the doctor | `37ad3184ba` | v0.1.198 | `server/doctor/checks/secret-modes.ts:11` | 3.4 |

1. **`OwnedFile` after a failed write.**
   - Before: `write` set `last` only after a write that succeeded, and kept
     the old `last` when the write threw (`server/atomic.ts:136-141` at
     `2bd09a761d`). `writeFileAtomic` can throw after its rename took
     effect. Then the caller puts memory back
     (`server/registry-save.ts:33-37`), and the disk keeps the new text.
     The next save of memory had the old text, which was equal to `last`,
     so it was skipped. A restart loaded the change that memory had undone
     (the commit message).
   - Now: on a throw, `last` becomes `undefined`, and the error goes on.
     So the next save writes its text, also when it is the old text
     (`server/atomic.ts:138-145`). The comment says that "the disk may hold
     this text or the last" (`:141-142`).
   - The users of `OwnedFile` are the same: `bots.json` and `groups.json`
     (`server/registry-store.ts:120-121`) and `routines.json`.
   - Still open: until the next save of that file, the disk holds a change
     that memory does not have. `commitRegistryChange` queues no new save
     (`server/registry-save.ts:33-37`).
   - A test now covers `OwnedFile` (`server/owned-file.test.ts:21-48`).
     This corrects the line "No test covers `OwnedFile`" of section 6 for
     this release.
2. **`registry.db`**, the thread rows of stage (b), is a new SQLite file
   in the data folder. It is made with
   `closeSync(openSync(file, "a", 0o600))`, then `chmodSync(file, 0o600)`
   repairs the mode of an old file, as `messages.db` does
   (`server/registry-db.ts:65-67`). No code sets the mode of its `-wal`
   and `-shm` files. Its rows are the exact texts of the threads in
   `bots.json` and `groups.json`, so they hold what those files hold, with
   no other redaction (`server/registry-rows.ts:1-4`). The facts of the
   rows are in [`store-and-data-format.md`](store-and-data-format.md),
   section "Changes up to `68e42e6e61` (v0.1.198): the thread rows".
3. **The doctor check "Private files"** looks at `registry.db` too, after
   `messages.db` (`server/doctor/checks/secret-modes.ts:11`).
4. Section 5 of `changelog.md`:
   - "State lost at a restart or a crash": point 1 fixes a case in which a
     restart loaded a change that memory had undone. The case stays open
     when the server stops before the next save.
   - "A secret or an access right in the wrong place": `registry.db` holds
     the threads at 0600, and the workspace backup leaves it out (see
     [`workspace-backup.md`](workspace-backup.md)).
5. **Two more files of v0.1.198 that use `writeFileAtomic`** (from
   `c84d30bc90`, read by the reader of a Cloud's start):
   - `room-usage.json`, the cache of the room usage totals, is written
     with mode 0600 and `durable: false`. A failed write is ignored
     (`server/group-thread-usage.ts:125-128`). A file that cannot be read
     or has a wrong shape gives an empty map, and the next save writes over
     it (`:115-123`). That is safe, because the file is only a cache of the
     ledger.
   - `doctor-state.json` is written with mode 0600 when the doctor ends
     (`server/doctor/start.ts:72-82`). Since v0.1.198 this can occur after
     the check of `messages.db` that runs after the listener. A failed
     write is logged, and the doctor runs again at the next start (`:78-80`).

### The mask for each bot (worktree `update-vault-198`)

This section reads one commit of the range from `2bd09a761d` (the tag
v0.1.197) to `68e42e6e61` (2026-12-06, the tag v0.1.198): `6a5d8a1370`,
"Vault: mask a login only in the text of the bots allowed to use it".
Each line number in this section is at `68e42e6e61`. Two readers read its
diff (the rule, and the places that call it). The lead checked the key
lines again in the code.

Other commits of v0.1.198 change cited files of this feature. Other
worktrees own them, and this file does not record them: `b2881446e3`
(`server/atomic.ts`), `37ad3184ba` (`server/doctor/checks/secret-modes.ts`,
`server/registry-store.ts`, `server/workspace-backup.ts`,
`server/workspace-backup-policy.ts`) and `c84d30bc90`
(`server/message-db.ts`).

| Change | File and line | Sections it changes |
|---|---|---|
| Each redaction function takes the bot whose text it is. A held value that this bot may not use stays as written | `shared/redact.ts:132-180`; `server/message-redaction.ts:8-11` | 3.7 |
| The stored transcript, the tool input and output, two log lines and the "turn-failed" notification are masked only for one bot | `server/store.ts:1122`, `:1144`; `server/index.ts:6391`, `:6408`, `:7910`, `:8168`, `:8465`, `:9789` | 3.8 |
| Memory, digests, routine runs, saved tool results and the other writes of the server are masked only for their bot | section 3 below | 3.8 |

1. **The new rule.** The commit message: "Held values now carry the bots
   they are kept to, and redaction takes the bot whose text it is: values
   that bot may use are masked, and another bot's text is left as written.
   With no bot id, every saved value stays masked." The reason was that
   "another bot that wrote the same word had it replaced in its reply,
   digest and tool output even though it could not use that login." How a
   value gets its bots is in `vault-bitwarden.md`, section "Changes up to
   `68e42e6e61` (v0.1.198)".
2. **The functions** (corrects section 3.7):
   - `addHeldSecretScrubber(scrub: (text, botId?) => string)`
     (`shared/redact.ts:132-138`), `scrubHeldSecrets(text, botId?)`
     (`:151-157`), `redactSecretsInText(text, botId?)` (`:159-175`) and
     `redactParams(params, botId?)` (`:178-180`). Each new argument is
     optional. A caller that gives no bot id masks every held value
     (`:153`). An empty string counts as no bot id.
   - Only the held values depend on the bot. The shapes (private key
     blocks, key prefixes, JWTs, Bearer, Basic, key=value, secret flags,
     URL user info) are masked in every text (`:165-173`).
   - With a bot id, the viewers are the bot and its browser mates: the
     other bots with the same named browser profile (`:140-147`, `:153`,
     `server/index.ts:2740`, `shared/browser-mates.ts:3-6`). Each scrubber
     runs once for each viewer (`shared/redact.ts:155`). This applies to
     each call with a bot id, not only to the text of the browser.
   - There are four scrubbers (section 3.7 says three, and adds the fourth
     later):
     1. The e-mail service (`server/index.ts:735`). It ignores the bot id,
        so a mailbox password stays masked in every text.
     2. The Vault (`server/index.ts:737`). It masks only the values that
        the viewer may use, plus the provider credentials and GitHub
        tokens for every bot (`server/vault-store.ts:590-602`).
     3. The secret cards (`server/host/secret-cards.ts:175`). A card value
        is held only for the bot of the card (`server/secret-vault.ts:109`,
        `:149`, `:277-280`).
     4. The "Sign in with Boat" tokens (`server/boat-sign-in.ts:185`). It
        ignores the bot id.
   - `redactBotAuthored(message, botId?)` (`server/message-redaction.ts:8-11`)
     cleans each field with the bot id. Its comment: "`botId` names whose
     text it is, so a Vault value kept to other bots stays out of it."
     (`:7`). A message that is not from a bot is still returned as it is
     (`:9`). A command allowlist of a card is dropped only when the clean
     for this bot changes the command or the folder (`:52-55`).
   - `redactSecrets(input)` for objects takes no bot id
     (`server/redact.ts:17`, `:33`). Each of its callers, for example the
     event log of the bus, still masks every held value.
3. **The places that pass a bot id.** Each one masks only the held values
   of that bot and its mates.

   | Text | Which bot | When | File and line |
   |---|---|---|---|
   | A stored bot message, its card fields | `from.botId`, else the bot of the thread | before the database write | `server/store.ts:1122`, `:1144` |
   | The tool input and output of a stored message | the bot of the thread, else the speaker of the room | before the database write | `server/index.ts:6237`, `:6391`, `:6408` |
   | The finished reply as the windows get it, the coordinator text, parked files | the same | the live event | `server/index.ts:6287`, `:6294`, `:6338`; `server/harness/public-reply.ts:9-16` |
   | `MEMORY.md`, an entry, a log line, a named file, a topic | the bot of the workspace | on write | `server/workspace.ts:201`, `:355`, `:424`, `:482`, `:501`, `:553` |
   | A memory document of the API, the journal `before` and `diff` | the same | on write | `server/memory-store.ts:246`; `server/memory-journal.ts:332`, `:350` |
   | The digest of a turn | the bot of the turn | on write | `server/digest.ts:87-88` |
   | The output, error and goal detail of a routine run | `run.botId` | on write | `server/routines.ts:1287`, `:1289`, `:1346`, `:1387`; `server/routine-lines.ts:104-116` |
   | A saved long tool result | `owner.botId` | on save | `server/tool-results.ts:38` |
   | The result of a hand-off, in the thread of the parent | the child bot | on write | `server/index.ts:3922` |
   | The "turn-failed" notification | the bot | when it is sent | `server/index.ts:7910`, `:8465` |
   | A server log line with a browser error | the bot | when it is logged | `server/index.ts:8168`, `:9789` |
   | The error of `fill_login` | the bot | in the tool result | `server/host/fill-login-turn.ts:114` |

   Some routine lines still mask every value: `codedLine` gives no bot id
   (`server/routine-lines.ts:118-121`). It is used for "failedAfterRetry"
   and "signedOut" (`server/routine-recovery.ts:224`, `:266`). So the same
   failure is masked in two ways, by the branch. The output of the last
   run that goes into the next run is masked with no bot id
   (`server/routine-execution.ts:56`).
4. **What goes to disk now.** A value of a login that bot A may not use
   can be in a text that bot A writes. Before this commit, the server
   masked it before the disk. Now it stays as written in these places:
   - the transcript in the message database (`server/store.ts:1122`), and
     a backup of it.
   - the memory files of bot A, which "travel in backups"
     (`server/workspace.ts:200-201`).
   - the routine run records and the digests (`server/routines.ts:1287`,
     `server/digest.ts:87`).
   - the server log (`server/index.ts:8168`, `:9789`).
   - the notification to a phone (`server/index.ts:7910`, `:8465`).

   The comment of the card vault no longer says "logs": it now says
   "masks it in that bot's transcripts and events"
   (`server/secret-vault.ts:6`).
5. **Text that one bot writes and another bot reads.** The mask uses the
   scope of the writer in two places:
   - The result of a hand-off goes into the thread of the parent bot,
     masked for the child (`server/index.ts:3922`). The row has `from` set
     to the child (`:3917`), so the store masks it for the child too.
   - A managing bot that lists the triggers of another bot with
     `for_bot_id` gets the run output masked for the target bot
     (`server/app-trigger-host.ts:189-193`,
     `server/trigger-tools.ts:146-182`).

   So when the reader may use a login and the writer may not, the reader
   gets the value as written. The rule of the commit says that a bot sees
   the values that it may use only as `••••••`. The writer had the value
   already, so the writer learns nothing new. The other texts that cross
   between bots mask every value: team memory (`server/team-memory.ts:78`,
   `:211`), the input of the room router
   (`server/host/room-routing-input.ts:19`), a remote hand-off
   (`server/host/remote-teammate-handoff.ts:174`) and a context rebuild
   (`server/context-rebuild.ts:71`).
6. **Problems of section 5 of `changelog.md`.** The theme "A secret or an
   access right in the wrong place" comes again. Since v0.1.154 the
   reference masked streamed text "once the message is saved". In v0.1.193
   "a full workspace backup no longer carries the mailbox passwords". Now
   a saved login password that a bot with no access wrote is kept on disk,
   in the log and in backups, as written. A log line and a notification
   are not text of a bot, but they use the scope of a bot.
7. **Claims of this file that change.**

   | Section | Old claim | Now |
   |---|---|---|
   | 3.7 | `redactSecretsInText(text)` (`shared/redact.ts:147-163`), the held scrubbers at `:150` | `redactSecretsInText(text, botId?)` (`:159-175`), the held scrubbers at `:162` |
   | 3.7 | the held-secret scrubbers (`shared/redact.ts:125-145`), "The server registers three" (`server/index.ts:728-730`) | `shared/redact.ts:125-157`. Four scrubbers: `server/index.ts:735`, `:737`, `server/host/secret-cards.ts:175`, `server/boat-sign-in.ts:185`. The Vault and the cards mask only for the bots that may use a value |
   | 3.7 item 2 | the Vault masks each saved password, each filled value and each code (`server/vault-store.ts:558-621`) | for the bots that may use each one (`server/vault-store.ts:590-703`) |
   | 3.7 item 3 | values that a person gave on a card | only for the bot of the card |
   | 3.7 | `redactBotAuthored(message)` (`server/message-redaction.ts:7-146`) | `redactBotAuthored(message, botId?)` (`:8-149`). The role test is at `:9` |
   | 3.8 item 6 | `redactBotAuthored` before the write (`server/store.ts:1133`) | `:1122` and `:1144`, with the bot id of the author |
   | 3.8 item 7 | the held scrub of the tool input and result (`server/index.ts:6412`, `:6432`) | `:6408` and `:6391`, for `eventBotId` only |
   | 3.8, memory | `server/workspace.ts:203`, `:347`, `:459`, `:478`, `:530`; `server/memory-store.ts:235` | `server/workspace.ts:201`, `:355`, `:482`, `:501`, `:553`; `server/memory-store.ts:246`, each with the bot of the workspace |

8. **Lines that moved** from `26a102f16` to `68e42e6e61`, for the cited
   files that `6a5d8a1370` changes:
   - `shared/redact.ts`: from line 141, +11. From 142, +12.
   - `server/message-redaction.ts`: from 8, +1. From 9, +3.
   - `server/secret-vault.ts`: from 12, +2. From 271, +4. From 273, +5.
   - `server/vault-store.ts`: from 14, +1. From 590, +3. From 600, +8.
     From 604, +9. From 628, +14. From 647, +21. From 676, +23.
   - `server/workspace.ts`: from 19, -2.
   - `server/routines.ts`: from 322, -8. From 409, -4. From 428, -11.
     From 472, -9. These moves come from other commits.
   - `server/index.ts`: from 717, +1. From 868, -1. From 921 to 2671, -2.
     From 2672, 0. From 7489, -1. From 7502, -2. From 7669, -1. These
     moves include other commits.
   - The lines do not move in `server/store.ts`, `server/tool-results.ts`,
     `server/memory-store.ts`, `server/memory-journal.ts`,
     `server/harness/public-reply.ts`, `server/host/secret-cards.ts` and
     `server/redact.ts`. The old claims of item 7 that cite other numbers
     in these files came from older commits.
9. **Files read for this update.** Completely: `server/redact.ts` (48
   lines), `server/harness/public-reply.ts` (17), `shared/browser-mates.ts`
   (6). In ranges: `shared/redact.ts` (100-180 of 180),
   `server/message-redaction.ts` (1-15 and the diff, of 149),
   `server/vault-store.ts` (585-704 of 704), `server/secret-vault.ts`
   (1-60, 95-112, 260-304 of 304), `server/tool-results.ts` (25-71 of 71),
   and the lines named in the table of item 3. The diff of `6a5d8a1370`
   was read completely.
10. **Not verified.**
    - Whether a packaged server writes `console.warn` to a file on disk.
    - Whether the result of a hand-off reaches the prompt of the parent
      from the row of `server/index.ts:3914-3922` or from the record of
      the child.
    - Whether the OS notification of a wait uses a masked text
      (`server/wait-host.ts:148`).
    - Whether a card value that goes into a shared MCP server can come
      back in the tool output of another bot, where it is now not masked.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads the range `551b3a887f..3597bf62b6`. The releases
v0.1.200 (bump `8d0fccd921`) and v0.1.201 (bump `cc4c43608d`) are in the
range. Each line number in this section is at `3597bf62b6`. No commit of
the range changes `server/atomic.ts`, `shared/redact.ts`,
`server/redact.ts`, `server/config.ts`, `server/config-backup.ts`,
`server/doctor/checks/secret-modes.ts`, `server/vault-store.ts`,
`server/email/store.ts`, `server/webhooks.ts`, `server/registry-history.ts`,
`server/harness/bus.ts`, `server/drivers/native.ts` or
`server/thread-log-rotation.ts` (`git log --no-merges --full-history
551b3a887f..3597bf62b6` for each cited path). So the helper, the shapes of
the mask and the doctor list do not change. The commits that touch this
feature add new writers and change two masks.

| Change | Commit | Where | Section |
|---|---|---|---|
| A writer syncs the parent folder after the atomic write | `fc7eb31a5b` (#9178) | `server/registry-flipped-io.ts:194-203` | 3.1, 8.3 |
| New registry files and set-aside copies, all at 0600 | `fc7eb31a5b`, `eaf93fb281` (#9218) | `server/registry-stop.ts:121`; `server/registry-aside.ts:71-72`; `server/registry-recovery.ts:152-159`, `:239-240` | 3.2, 3.5 |
| The card values are masked in one pass, longest first | `2493e50be8` | `server/secret-vault.ts:277-291` | 3.7 |
| Sub-agent events and rows are masked | `3ae5232968` | `server/harness/public-reply.ts:14`; `server/message-redaction.ts:20` | 3.8 |
| The retention sweep checks a thread id before it joins it into a path | `b590827622` (#9038) | `server/thread-retention.ts:17`, `:32` | 3.2 |

1. **The first sync of a parent folder in the reference.**
   1. `writeRecordsFile` calls `writeFileAtomic` at `0o600`, then opens
      the parent folder and calls `fsyncSync` on it
      (`server/registry-flipped-io.ts:196-203`). Its comment: the rename
      then "survives a power cut where the system has a folder sync
      (Windows has none; the hash history covers it)" (`:194-195`). On
      Windows it returns before the sync (`:198`). An error of the sync is
      ignored (`:202`).
   2. The callers write `bots.json` and `groups.json` after the switch to
      the SQLite rows (`server/registry-flipped.ts:434`,
      `server/registry-flipped-open.ts:166`).
   3. The helper itself still does not sync the folder
      (`server/atomic.ts`, no change). So only these two files get the
      sync. This corrects 3.1 ("It does not fsync the parent folder") and
      point 3 of section 8 ("The reference does not") for these two
      files.
2. **New files of the registry recovery** (stage c2 of the switch to
   SQLite rows).
   1. `registry-stop.json` records why a start stopped. It is written
      with the helper at `0o600` (`server/registry-stop.ts:121`) and
      deleted when the stop is cleared (`:155`).
   2. A copy of a registry file that the start did not accept is made
      with `copyFileSync` and the flag `COPYFILE_EXCL`, and then
      `chmodSync(dest, 0o600)` (`server/registry-aside.ts:71-72`). An
      error of the `chmod` is ignored.
   3. A recovery choice puts a file in place with these steps: a copy
      beside the target, `chmod 0o600`, `fsync` of the copy, and
      `renameWithRetry` (`server/registry-recovery.ts:152-159`). The
      folder is not synced.
   4. The choice "take the conversations inside the files" copies each
      live file aside with `copyFileSync`, with no `chmod` and no `fsync`,
      and then writes the live file with the helper
      (`server/registry-recovery.ts:239-240`). The helper syncs the new
      file, but the aside copy is not synced. After a power loss, the
      live file can hold the new text while the aside copy is empty or
      short. Derived from the code, not tested. The theme is "State lost
      at a restart or a crash".
   5. Set-aside copies (`.aside-`, `.unaccepted-`, `.damaged-`,
      `.placing-`) are never deleted. The doctor now counts them and their
      size (`server/doctor/checks/registry-stop.ts:29-30`). The backup
      treats them as thread-row files
      (`server/workspace-backup-policy.ts:62`). A damaged `registry.db` is
      still moved aside and never pruned (`server/registry-db.ts:136-150`,
      an old note of batch 25).
   6. The doctor check "Private files" does not name these new files
      (`server/doctor/checks/secret-modes.ts`, no change). They hold the
      same bot and room records as `bots.json` and `registry.db`, which the
      list names.
3. **The card values are masked in one pass** (`2493e50be8`, v0.1.200).
   1. Before, `SecretVault.scrub` masked one held value after the other,
      each time on the text that the last mask had changed. When a short
      value was the start of a longer one, the short mask ate the front of
      the long value, and its tail stayed readable.
   2. Now `scrub` collects each live form that the original text holds,
      sorts the forms longest first, and replaces them with one regular
      expression of escaped forms (`server/secret-vault.ts:277-291`,
      `escaped` at `:30`).
   3. The fix is inside one scrubber only. `scrubHeldSecrets` still runs
      each scrubber for each viewer, one after the other, on the changed
      text (`shared/redact.ts:151-157`, no change). So a short value of
      one scrubber can still eat the front of a long value of another
      scrubber (an old note of batch 26, copied logic, not a test of the
      reference).
   4. Lines that move: the limit `HELD_LIMIT = 200` is at `:27`, and a
      full list drops only the expired values at `:299-302` (cited at
      `:285-290` at `eb9059671` in 3.7).
4. **Sub-agent events are masked** (`3ae5232968`). A live event whose type
   starts with `subagent.` goes to the window through `redactSecrets`
   (`server/harness/public-reply.ts:14`). A stored sub-agent row is masked
   too (`server/message-redaction.ts:20`, `out.subagent`). The skill batch
   card is scrubbed like the skill request card (`:103`). Item 3 of the
   list "Text from an agent that reaches disk, a log or a client with no
   redaction" (3.8) still holds for `runtime.error`, `runtime.notice` and
   `request.opened`: they go out unchanged (`public-reply.ts:17`).
5. **A thread id in a log path** (`b590827622`, v0.1.200).
   1. The daily sweep of old event logs now skips a thread id that is not
      1 to 128 letters, digits, `_` or `-`
      (`server/thread-retention.ts:17`, `:32`). Before, it joined each id
      into `<folder>/<id>.ndjson` and deleted that path.
   2. The writers of the same files still join the id with no check: the
      event log (`server/harness/bus.ts:307`), the engine protocol log
      (`server/drivers/native.ts:92`) and the delete of a thread
      (`server/store.ts:855-856`). The server makes the thread ids. Whether
      each source of an id is checked before these calls was not traced.
6. **Old notes checked again.**
   1. `registry-history.json` is written at `0o600` with `durable: false`,
      and an error of the write is ignored
      (`server/registry-history.ts:135-141`). The section "Changes up to
      `551b3a887f`" has the read side.
   2. A team backup redacts memory files (`server/team-backup.ts:18-25`),
      but it writes the code and the arguments of a script routine as they
      are (`:140`). The automations file owns the script routines.
      Notes of the team worktree (catch-up after batch 26), checked at
      `3597bf62b6`: the code and the arguments are at `:139-140`, and the
      memory mask is `memoryFor` (`:16-29`). A Team Cloud import leaves a
      script routine out (`:263-264`). The test is
      `server/team-backup.test.ts:228-244`. The commit is `01b5742ee3`
      (#9275, in v0.1.201). The workspace backup also copies the script
      in `routines.json` with no mask (`server/workspace-backup.ts:416`,
      `:784-791`). See item 7 of the same section of
      [`workspace-backup.md`](workspace-backup.md).
7. **Lines that moved.**
   - `server/workspace.ts` (`40a8fdb3ae`): the memory writes that redact
     are at `:211`, `:368`, `:443`, `:573`, `:592` and `:655`.
   - `server/index.ts` (14,888 lines): the held scrubbers are registered at
     `:737-739`. The tool output and input are masked at `:6379` and
     `:6396`, the live reply at `:6284`, the "turn-failed" notification at
     `:7897` and `:8453`, and the browser log lines at `:8156` and `:9784`.
     The top-level handler still sends `e.message` (`:14670`).
8. **Problems of section 5 of `changelog.md`.** Item 3 fixes a case of "A
   secret or an access right in the wrong place" inside one scrubber. Item
   2.4 is a possible case of "State lost at a restart or a crash". Item 5
   closes a path case in one of three places.

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads the range `741b0e8684..551b3a887f` (upstream main on
2026-12-08). The release v0.1.199 (`e096d48b4c`) is in the range, and each
commit below is in that release. Each line number in this section is at
`551b3a887f`. `server/atomic.ts`, `shared/redact.ts`, `server/redact.ts`,
`server/doctor/checks/secret-modes.ts`, `server/webhooks.ts` and
`server/email/store.ts` do not change in the range. So the rules of
sections 3.1, 3.4 and 3.7 do not change. Five commits add or change
writers of the data folder.

| Change | Commit | Where | Section |
|---|---|---|---|
| A config restore no longer prunes the copy that the person chose | `a0a5de52d4` (#8897) | `server/config-backup.ts:86`, `:103`, `:107`, `:141-153`, `:194` | 3.2 |
| New file `registry-history.json`: atomic, `0o600`, not durable | `13808e49bb` (#8945) | `server/registry-history.ts:4-5`, `:114-130`, `:137-139` | 3.2 |
| The Cloud backup stage copies the thread-row files as one matched set | `c4ec7ec5c6` (#8943) | `server/cloud-backup-stage.ts:203`, `:212-213`, `:260`, `:273`, `:287` | 3.3 |
| New file `engine-launches.json`: no bearer, `0o600`. A launch of the bot's own MCP servers is never kept | `bfefcb28e6` (#8996), `d29f7bbd14` (#9022) | `server/engine-prestart-saved.ts:1-4`, `:27-30`, `:77-87`, `:99` | 3.7, 3.8 |
| Three files of this machine leave the workspace backup | `d29f7bbd14` (#9022) | `server/workspace-backup.ts:50` | 3.8 |

1. **The config backups** (`a0a5de52d4`).
   1. A save first writes a dated copy `config.json.bak.<date>` with
      `writeFileAtomic` and mode `0o600` (`server/config-backup.ts:103`).
      The save calls it at `server/config.ts:953` and refuses the save
      when the copy fails. Then it writes `config.json` at `0o600`
      (`:954`). The copies keep the last 10 (`CONFIG_BACKUP_KEEP`,
      `server/config-backup.ts:16`). An error of the prune is ignored
      (`:150`).
   2. The fix: `pruneConfigBackups(dir, justWritten, restoring?)` keeps the
      copy that a restore reads (`:141-153`, the filter at `:146`).
      `writeConfigBackup` passes `skip`, "a copy that must not be written
      over or pruned" (`:86`, `:107`). Only `restoreConfigBackup` passes it
      (`:186`).
   3. Before the fix, a restore from the oldest of 10 copies wrote a new
      rollback copy, and its prune deleted the chosen copy before the write
      of `config.json` (`:194`). A failed write then lost the copy that
      the person chose. Test: `server/config-restore-retention.test.ts:32-63`.
   4. The write at `:194` has no `try`, so a failed restore throws to the
      command. The theme of `changelog.md` section 5 is "A file written
      over after a failed read": the fix keeps the source of a restore
      until the restore ends.
2. **`registry-history.json`** (`13808e49bb`, the thread rows in SQLite,
   stage c1).
   1. The file keeps the history of the load checks at start and of the
      verifier, and the flag `flipBlocked`. It is kept outside
      `registry.db` so that it "survives registry.db rebuilds, upgrades,
      and replacements" (`server/registry-history.ts:1-3`).
   2. The write: `writeFileAtomic` with mode `0o600` and `durable: false`
      (`:137`). An error of the write is dropped: "History persistence must
      never break normal server operation." (`:138-139`).
   3. The privacy rule: "only fixed codes, counts, UTC dates, timestamps,
      booleans, and version strings — never any bot name, thread title,
      file path, or error message text" (`:4-5`). So the file holds no
      secret. It is not in the doctor list of private files. The workspace
      backup leaves it out (`server/workspace-backup.ts:41`,
      `server/workspace-backup-policy.ts:56`).
   4. The read: a missing file gives the empty history (`:114`). A file
      that does not parse, or that has a version other than 1, also gives
      the empty history (`:117`, the `catch` at `:130`). The empty history
      has `flipBlocked: false`, `cleanStartsSinceWrong: 0` and no last
      failure (`:95-105`).
   5. The writers read, change and write again: each start
      (`recordRegistryStart`, called at `server/registry-dual.ts:75`), each
      verifier pass, every 30 minutes (`server/registry-verify.ts:84`,
      `:294`), and a clean stop (`server/registry-dual.ts:168`).
   6. So a damaged file is a case of "A file written over after a failed
      read". The next start reads it as empty and writes the empty history
      with one new start over it. A past block is forgotten, and the count
      of clean starts begins again at 0. The flag can come back only from a
      new failure. With `durable: false`, a power loss can leave a file
      that does not parse (inferred from the option, not tested). The
      comment calls the flag "authoritative" (`server/registry-verify.ts:291`).
      No code outside `registry-history.ts` reads `flipBlocked` at
      `551b3a887f`: the switch to the rows is stage d. So the loss has no
      effect yet.
3. **The Cloud backup stage** (`c4ec7ec5c6`).
   1. The stage folder is made with mode `0o700` (`server/cloud-backup-stage.ts:287`).
   2. On a folder whose threads are in `registry.db`, the stage copies
      `registry.db`, `bots.json`, `groups.json` and `registry.generation`
      as one matched set (`:290`, the comment at `:14-19`). Each copy goes
      to `<name>.partial`. The database snapshot gets the mode of the live
      file (`:203`). Each other file is copied with `copyFileSync` and gets
      the mode of its source (`:212-213`). The copies are renamed only when
      the stamps and the generations match (`:260`). After 5 tries, 1 s
      apart, the stage throws (`:273`). So a backup never packs a set that
      does not match. The stage does not call `fsync` on the copies
      (inferred from the code: no sync call in the function).
   3. The workspace backup now writes `bots.json` and `groups.json` from
      the records in memory or the rows (`server/workspace-backup.ts:415`).
      The webhook secrets are still removed (`:422`).
4. **The launch kept for a fast first message** (`bfefcb28e6`,
   `d29f7bbd14`).
   1. Each bot's last launch is kept in `engine-launches.json` so that the
      first conversation after a start can start its engine ahead. The
      rule: "no bearer is ever written". Each bearer becomes a placeholder,
      and a launch that still holds anything shaped like a secret is not
      kept (`server/engine-prestart-saved.ts:1-4`, the shapes at `:21-24`).
      The save is atomic at `0o600`, not durable, and ignores errors (`:99`).
   2. The shape check missed real keys. The launch of the bot's own MCP
      servers carries the person's keys after the Vault lookup, "in names
      and shapes no pattern can know (NOTION_KEY, a database URL with its
      password, an x-api-key header)" (`:27-29`). `d29f7bbd14` never keeps
      such a launch (`KEYED_SERVERS`, `:30`). On load, a file of an earlier
      build that holds one is written again at once without it, durable
      (`:77-85`).
   3. Both commits are in v0.1.199, so no release wrote those keys. Builds
      from main between them did (the commit message of `d29f7bbd14`).
   4. A load that fails gives an empty map (the empty `catch` at `:87`),
      and the next save writes over the file. The file is a cache,
      so the loss costs one slower first start.
   5. The workspace backup leaves out `engine-launches.json`,
      `prepared-threads.json` and `mcp-lists`: "This machine's own, made
      again as it is used" (`server/workspace-backup.ts:49-50`).
5. **Engine config files with a key** (from the notes of batch 24. This
   is not a change of this range.) `9d238a0a2b` (2026-11-28, before `68e42e6e61`)
   writes the config of two engines at `0o600` and then calls `chmod`:
   `config.yaml` of the Hermes engine (`server/drivers/acp/hermes.ts:86`,
   `:88`) and `~/.factory/settings.json` (`server/drivers/acp/droid.ts:52`,
   `:54`). Section 3.5 still said "with no mode" for both. The writer of
   `config.toml` with no mode stays (`server/drivers/acp/grok.ts:252`).
   1. The Hermes write is not atomic: a plain `writeFileSync`.
   2. A read of `config.yaml` that fails for any reason gives empty text
      (`hermes.ts:77-81`). The next write then puts only the
      `providers:` block in a new file over the old one. That is "A file
      written over after a failed read" for a file of another program that
      holds the person's own settings. Derived from the code, not tested.
   3. `33d60c78b6` (#8826) limits the change to the `providers:` section
      (`:39-62`). It finds that section only as a line that is exactly
      `providers:` (`:42`). A file that writes the section in another form
      gets a second `providers:` key at the end (`:43-45`). Derived from
      the code, not tested.
6. **Lines that moved.** The live cites of this file are corrected in
   place where the text says "now". The table maps the others from the
   commit where the cite was made to `551b3a887f` (by content).
   `server/index.ts` has 14,915 lines at `551b3a887f`: about 300 lines went
   to `server/routes/` (`2501e7f04d`), and `897e11112c` also changes it.

   | Cite (commit) | Content | At `551b3a887f` |
   |---|---|---|
   | `server/index.ts:728-730`, `:731` (`3aec210`, `fa1a92378`) | the mailbox service in the data folder, the held scrubbers | `:733-735` (`emailService` `:733`) |
   | `server/index.ts:735`, `:737` (`68e42e6e61`) | `emailService`, the Vault scrubber | `:733`, `:735` |
   | `server/index.ts:1359` | `mcp-oauth.json` in the data folder | `:1358` |
   | `server/index.ts:2740` | `setHeldSecretMates` | `:2738` |
   | `server/index.ts:3914-3922`, `:3922` | the hand-off result, masked for the child | `:3912-3920`, `:3920` |
   | `server/index.ts:5431` | the spilled full tool result | `:5425` |
   | `server/index.ts:6237` | `eventBotId` | `:6235` |
   | `server/index.ts:6287`, `:6294`, `:6338` | the coordinator text, the live reply, the parked files | `:6285`, `:6292`, `:6336` |
   | `server/index.ts:6313` | "the bus's persistence redactor does not scrub the live event" | `:6291` |
   | `server/index.ts:6391`, `:6408` (and `:6412`, `:6432` at `3aec210`) | the held scrub of the tool output and input | `:6389`, `:6406` |
   | `server/index.ts:6352`, `:6661`, `:6769` | the "done" notification chain | `:6350`, `:6659`, `:6767`; the notification at `:6732` |
   | `server/index.ts:7910`, `:8465` | the "turn-failed" notification | `:7908`, `:8464` |
   | `server/index.ts:8168`, `:9789` | the browser log lines | `:8167`, `:9788` |
   | `server/index.ts:14928-14933` (`eb9059671`) | the top-level handler that sends `e.message` | `:14692-14698`, `e.message` at `:14697` |
   | `server/config.ts:990` (section 3.2) | the call of `writeConfigBackup` | `:953` |
   | `server/drivers/acp/hermes.ts:84` (section 3.5) | the write of `config.yaml` | `:86` |
   | `server/drivers/acp/droid.ts:75`, `:84` (section 3.5) | the write of `settings.json` | `:52`, `:54` |

7. **Problems of `changelog.md` section 5.** Fixed: one case of "A file
   written over after a failed read" (item 1). New: the same theme in
   `registry-history.json` (item 2) and in the launch cache (item 4.4).
   New: one case of "A secret or an access right in the wrong place",
   found and fixed before the release (item 4.2).

## Changes up to `741b0e8684` (after v0.1.198)

This section reads the range `68e42e6e61..741b0e8684` (upstream main on
2026-12-07, after the tag v0.1.198). Each line number in this section is at
`741b0e8684`. One commit of the range changes this feature.

| Change | Commit | Where | Section |
|---|---|---|---|
| The doctor check "Private files" also looks at the mailbox key `email-key` and its sealed file `email.json.enc` | `acc5b71bd6` (#8953) | `server/doctor/checks/secret-modes.ts:8`, `:15-16` | 3.4 |

1. **The mailbox files are private files for the doctor.**
   1. `secret-modes.ts` imports `EMAIL_FILE` and `EMAIL_KEY_FILE` from the
      mailbox store (`:8`) and adds them to `SECRET_FILES` (`:15-16`). The
      store defines them as `"email.json.enc"` and `"email-key"`
      (`server/email/store.ts:12-13`).
   2. The list now has 16 names (`secret-modes.ts:11-21`): `config.json`,
      `sessions.json`, `bots.json`, `groups.json`, `messages.db`,
      `registry.db`, `webhooks.json`, `tunnel-account.json`,
      `browser-engine-key`, `logins-key`, `logins.json.enc`,
      `member-secrets.json.enc`, `email-key`, `email.json.enc`,
      `mcp-oauth.json` and `boat-sign-in.json`.
   3. The steps of the check do not change. At `741b0e8684` Windows answers "Not checked on Windows." (`:31`), `lstatSync` and
      `isFile()` skip a link (`:36-37`), the loose mask is `& 0o077`
      (`:37`), the "ok" text is at `:40`, the problem text at `:41-42`,
      and the fix at `:44-51`.
   4. Test: `server/doctor/checks/secret-modes.test.ts:28-36` makes the
      two files `0644` and expects "problem", then "fixed", then `0600`.
      The test imports the two names from the store (`:6-7`).
   5. The commit closes the gap that P979 of the plan named for these two
      files (plan [`file-modes-atomic-writes-redaction.md`](../../plan/file-modes-atomic-writes-redaction.md),
      P979, "The list still does not have `email-key`, `email.json.enc`").
2. **What the list still does not have.** `webhook-key`
   (`server/webhooks.ts:220`, now an exported constant
   `WEBHOOK_KEY_FILE`), `license.key` (`server/license-source.ts:13`,
   `LICENSE_FILE`), the cookie jar `omb-cookies.enc` of a browser profile
   (`server/browser/chrome/cookie-jar.ts:12`) and the OAuth files of each
   team member under `mcp-oauth/`. The three Vault names are still
   literal strings (`secret-modes.ts:14`), although the Vault store has
   constants for them. Only the mailbox names come from their store. So
   the list is half a list of constants and half a list of literals.
3. **The mailbox store still writes over its files after a failed read**
   (section 5 theme "A file written over after a failed read", no change
   in the range).
   1. `read()` catches every failure to open the sealed file, warns once
      ("Email: the saved mailboxes could not be opened; connect them
      again"), and keeps an empty store in memory
      (`server/email/store.ts:80-97`).
   2. The next save calls `key(true)` (`:101`). When `email-key` cannot be
      read or is not 64 hex characters, `key(true)` makes a new key and
      writes it over the old file at `0o600` (`:68-78`). Then the save
      writes the new sealed file over the old one (`:103`).
   3. So a key file that a person can fix (for example a wrong owner) is
      lost at the first save after the
      failed read, with every saved mailbox password. The warning tells
      the person to connect again, so the reference accepts the loss.
      The Vault and `skills-library/usage.json` refuse a write in that
      state (P1180 of the plan).
4. **No change in the range** for `server/atomic.ts`, `shared/redact.ts`,
   `server/webhooks.ts` or `server/doctor/start.ts`
   (`git log 68e42e6e61..741b0e8684`). The batch 22 notes in the batch 23
   folder (the routine run text, the fill outcome, the scrubbers with a
   bot id, `OwnedFile` after a failed write) are all in the batch 23
   section and in the update to `68e42e6e61`. Their lines hold at
   `741b0e8684`.
5. **Corrections of older text.** Section 3.4 counts 13 files and then
   `registry.db`, and gives the steps at `:22` to `:39`. Section 6 cites
   the test at `:27-35`. Item 1 above gives the list, the steps and the
   test at `741b0e8684`.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

Batch 23 applies the notes that the readers of batches 20, 21 and 22 left
for this file. Each fact was checked again at `68e42e6e61` (the tag
v0.1.198), and each line number in this section is at that commit. The
commits are not read one by one: only the notes and the lines that they
name.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The CLI engine and its two writers of `config.toml` are back. One writer still has no mode | `9364a21d41` | v0.1.196 | `server/drivers/acp/grok.ts:248`, `:252`, `:410-414` | 3.5, and the v0.1.195 section |
| Three stores of v0.1.194 at 0600 that the v0.1.195 section does not list | `a4f3367465`, `6a8becb46a` | v0.1.194 | `server/video-daily-cap.ts:50`; `server/host/clip-cost-notice.ts:43`; `server/grok-link.ts:263` | 3.2 |
| The use count of library skills, at 0600 | `00fe3defab` | v0.1.198 | `server/skill-usage.ts:38-41` | 3.2 |
| Paused script runs, sealed, at 0600 | `8dc33b5f14` | v0.1.198 | `server/skill-burger/script/state.ts:37-96`; `server/skill-burger/runs.ts:98` | 3.2, 3.8 |
| The outcome text of a login fill is scrubbed for the filling bot | `6a5d8a1370` | v0.1.198 | `server/login-fill.ts:77`, `:584` | 3.8 |

1. **The writers of `config.toml` are back** (corrects the v0.1.195
   section, "Writers that are gone", and 3.5). The CLI engine came back
   in v0.1.196 (`9364a21d41`, "bring back the Grok CLI engine next to Grok
   Build"). Its file is in the tree again with the same two writers:
   - `ensureGrokInjectSlug` (`server/drivers/acp/grok.ts:189`) adds a
     block with `api_key = ...` (`:248`) and writes the whole file with
     `writeFileSync(path, next)`, with no mode (`:252`).
   - The steering writer stages the file with mode `0o600` and flag `"wx"`,
     then renames it (`:413-414`). Its comment says that `config.toml`
     "can hold `api_key` values (ensureGrokInjectSlug writes them), so the
     staged copy is private from its first byte" (`:410`).
   - So the gap of 3.5 is open again: the same file is private from one
     writer and has the default mode from the other.
2. **Three stores of v0.1.194 at 0600** that the v0.1.195 section did not
   list:
   - `video-generation-day.json`, the spend of the day for videos
     (`server/video-daily-cap.ts:8`). It is written with `writeFileAtomic`
     at 0600 (`:50`). A failed write is a warning (`:51-53`). A read error
     is ignored (`:30-34`), so the spend in memory is used.
   - `video-clip-notices.json` (`server/host/clip-cost-notice.ts:12`),
     written with `writeFileAtomic` at 0600 (`:43`).
   - `grok-connector-key`, the secret of the link that the other bot
     product uses to move work in (`server/grok-link.ts:33`), written with
     `writeFileAtomic` at 0600 (`:263`). The comment says that it is
     "never in a" backup (`:5`).
3. **The use count of library skills** (v0.1.198). The file is
   `<data>/skills-library/usage.json`. It is written whole with
   `writeFileAtomic` at 0600, in a folder made at 0700
   (`server/skill-usage.ts:24-26`, `:38-41`). A file that cannot be read
   or fails the schema gives an error (`:28-36`), and the writer then
   returns with no write (`:50-51`). Only a missing file starts an empty
   count (`:33`). So this store does not write over a damaged file. It is
   the pattern that P1180 asks for. The flag is in
   [`environments-and-flags.md`](environments-and-flags.md).
4. **Paused script runs of Script Skill Burgers** (v0.1.198).
   - Folder: `<data>/skill-burger-scripts`
     (`server/skill-burger/runs.ts:98`), made at 0700
     (`server/skill-burger/script/state.ts:41`, `:74`).
   - Each paused run is one file `<id>.run`, written with
     `writeFileAtomic` at 0600 (`:53`, `:75`). The file is the whole run
     as JSON, with an HMAC-SHA256 of 32 bytes before it (`:19`, `:54`).
     The run holds the program, the arguments, the journal and the saved
     bytes (`:22-35`). No redaction runs on it.
   - The key of the seal is `seal.key`, 32 random bytes, in the same
     folder, at 0600 (`:18`, `:49-50`). When it cannot be read or has
     another length, a new key is made and written over it (`:43-51`).
     Then no paused run opens again. The plan of
     [`chat-ui.md`](../../plan/chat-ui.md) has this case.
   - A resume is taken one time: the file is renamed to
     `<id>.run.taken-<ms>`, read and deleted (`:85-95`). A run is too old
     after 24 hours (`:16`), and each save deletes the files that are
     older by their time of change (`:61-71`).
   - The error texts and the input that a step gets are masked with
     `redactSecretsInText`, with no bot id, so every held value is masked
     (`server/skill-burger/script/burger.ts:45`, `:91`, `:109`, `:132`).
5. **The key shapes have no Composio key.** The list of key prefixes has
   the bot API keys `bak_` (`shared/redact.ts:38`), but no shape for the
   Composio project key `ak_` or the personal key `uak_` (`:16-39`). The
   key is in `config.json`, section `composio` (`server/config.ts:328`),
   not in the Vault, so the held values of the Vault do not have it
   (`server/vault-store.ts:592-602`). P1639 of
   [`connected-apps.md`](../../plan/connected-apps.md) is the proposal.
6. **A login fill.** The outcome text is scrubbed for the bot whose turn
   fills the login: "the outcome text is scrubbed for that bot"
   (`server/login-fill.ts:77`, `:584`). The error text of the tool is
   masked with the bot id (`server/host/fill-login-turn.ts:114`, already
   in item 3 of "The mask for each bot"). A page address in a text has no
   query and no fragment, "where sign-in pages carry codes and tokens"
   (`server/login-fill.ts:391-394`). That function is not new: it was at
   `:339` at `26a102f16`.
7. **The sentinel.** The cite `server/sentinel/store.ts:127-129` of 4.4
   does not move: the file does not change after `26a102f16`. Only
   `server/sentinel/sources.ts` and `scan.ts` change. The scan now stats
   `registry.db` and `registry.db-wal` beside `bots.json`, but not
   `groups.json` (`server/sentinel/scan.ts:95`).
8. **Notes that were already in this file.** `room-usage.json` and
   `doctor-state.json` (item 5 of the v0.1.198 section). The bot id of the
   redaction of routine runs (`server/routines.ts:1287`, `:1289`, `:1346`,
   `:1387`), the scrubbers that ignore the bot id, and
   `redactSecretsInText` at `:159-175` ("The mask for each bot"). The
   "turn-failed" notification (`server/index.ts:7910`, `:8465`, the same
   section). P1627 of the plan (a write with an unknown result).

## 2. Files read completely

Five subagents read the code, one for each group of files. Their reports
were checked against the code at the points that this file uses: each quote
below was read again in the source.

Read completely:

| File | Lines |
|---|---|
| `server/atomic.ts` | 142 |
| `server/atomic.test.ts` | 252 |
| `server/host-file-modes.test.ts` | 45 |
| `server/host-file-tools.ts` | 187 |
| `server/registry-store.ts` | 190 |
| `server/registry-save.ts` | 76 |
| `server/thread-log-rotation.ts` | 77 |
| `server/bot-folder.ts` | 87 |
| `server/data-dir.ts` | 56 |
| `server/harness/bus.ts` | 312 |
| `server/harness/public-reply.ts` | 17 |
| `server/harness/live-steps.ts` | 225 |
| `server/sse-fanout.ts` | 69 |
| `server/recent-log.ts` | 27 |
| `server/drivers/native.ts` | 118 |
| `server/tool-results.ts` | 71 |
| `server/tool-summary.ts` | 73 |
| `server/doctor/checks/secret-modes.ts` | 44 |
| `shared/redact.ts` | 168 |
| `server/redact.ts` | 48 |
| `server/message-redaction.ts` | 146 |
| `server/redact.test.ts` | 337 |
| `shared/redact-linear.test.ts` | 84 |
| `server/server-text-redaction.test.ts` | 30 |
| `server/drivers/acp/exit-report.ts` | 144 |
| `server/drivers/acp/tool-log.ts` | 71 |
| `src/lib/spoken-reply-stream.ts` | 249 |
| `companion/src/wire.ts`, `companion/src/json-scrub.ts`, `companion/test/json-scrub.test.ts` | 98, 191, 95 |
| `connector/src/log.ts`, `connector/test/redaction.test.ts` | 95, 166 |
| `evals/golden/redact/` (4 files) | 576 |
| `server/testing/scrub-ambient-omb-env.ts`, `server/testing/omb-env.ts` | 7, 19 |
| `docs/superpowers/plans/2026-08-31-00-control-plane-roadmap.md` | 117 |
| `SECURITY.md`, `AGENTS.md` | 54, 29 |

Read in ranges (the ranges are in the subagent notes of section 9):
`server/store.ts` (2,265 lines), `server/config.ts` (1,228),
`server/message-db.ts` (999), `server/index.ts` (15,276), `server/config-backup.ts`,
`server/drivers/openai-chat.ts`, `server/vault-store.ts`,
`server/secret-vault.ts`, `server/team-backup.ts`, `server/workspace.ts`,
`server/decision-log.ts`, `server/usage-trace/detail.ts`,
`server/devs-report.ts`, `server/admin-activity.ts`, `electron/main.mjs`,
`electron/diagnostics.mjs`, `src/state/live-reply.ts`,
`src/lib/taskTimeline.ts`, `CONTRIBUTING.md`, and about 60 others.

For the update to `eb9059671` (v0.1.193): the diffs of the commits of
that section were read completely. These files were read in ranges at
`eb9059671`: `server/secret-vault.ts` (299 lines: 1-40, 80-150, 228-299),
`server/webhooks.ts` (216-220, 426-442, 644-653, 809-812),
`server/routines.ts` (7, 332, 360), `server/bot-box/box.ts` (the seccomp
lines), `server/runtime/store.ts` (226-241), `server/message-db.ts`
(45-53, 237-245), `server/drivers/antigravity-runtime.ts` (30-64, 295),
`server/drivers/chatgpt-plan-auth.ts` (43-53, 125-128, 344-350) and
`server/index.ts` (14922-14936).

For the about 180 callers of the helper and the about 110 callers of
redaction, the subagents read the function around each call, or only the
line of the call. Section 9 lists them.

## 3. How it works

### 3.1 The atomic write helper (`server/atomic.ts`)

`writeFileAtomic(path, data, options)` (`:53-81`) takes a string or bytes and
two options (`:20-24`):

| Option | Default | Effect |
|---|---|---|
| `mode` | none | The permission bits of the new file (`:62`) |
| `durable` | `true` | `false` skips the fsync (`:64`) |

The steps:

1. Make the temporary name `${path}.${process.pid}.${randomUUID()}.tmp`, in
   the same folder as the target (`:58`).
2. Open it with the flag `"w"` and the mode: `openSync(tmp, "w", options.mode)`
   (`:62`). The mode goes on the new file at creation, "so a
   broader-permission file is never visible before a chmod" (`:61`).
3. Write all the data (`:63`).
4. Unless `durable` is `false`, call `fsyncSync` (`:64`).
5. Close the file (`:65`).
6. Rename the temporary file onto the target with `renameWithRetry` (`:67`).
7. If a step fails: close the file, delete the temporary file, ignore an
   error of these two steps, and throw the original error again (`:68-80`).

The comment at `:1-3` gives the guarantee: "a reader sees the whole old or
the whole new file". With `durable: false`, "a crash still never tears the
file, only a power loss can leave it empty."

`renameWithRetry(tmp, path, rename = renameSync)` (`:36-51`):

1. Try the rename.
2. If it fails with `EPERM`, `EACCES` or `EBUSY` (`:29`), wait and try again.
   The waits are 5, 10, 20, 40 and 80 ms (`:28`): six attempts and about
   155 ms at most.
3. Any other error, or the sixth failure, throws at once (`:47`).

The wait is synchronous: `Atomics.wait` on a shared buffer blocks without a
busy loop (`:31-34`). The retry has no platform check, so it runs on each
platform. Its comment gives Windows as the reason: "Windows refuses a rename
onto a path while anything (a virus scanner, the indexer) holds a handle"
(`:26-27`).

What the helper does not do:

- It does not create the parent folder. Each caller calls `mkdirSync` first
  (for example `server/config.ts:989`, `server/bot-folder.ts:29`).
- It does not fsync the parent folder after the rename. On Linux, the rename
  itself can be lost after a power loss until the folder is synced. (At
  `3597bf62b6` one caller, `writeRecordsFile`, syncs the folder after the
  helper: see item 1 of the section "Changes up to `3597bf62b6`".)
- It does not keep the mode of the file that was there. The new file gets
  `options.mode` (test `server/atomic.test.ts:66-74`).
- It does not follow a symbolic link at the target. The rename replaces the
  link, and the file that the link pointed to does not change (test
  `server/atomic.test.ts:181-190`).
- It has no async form and no lock between two writers. The whole server
  calls it synchronously on its one thread. Each call is timed for the stall
  monitor (`timeBlocking("saves", ...)`, `:54`).
- When `mode` is not given, it passes `undefined` to `openSync` (`:62`). The
  reference does not state the result. Node.js documents a default mode of
  `0o666` for `openSync`, less the umask: so `0o644` on a usual system. This
  fact is from the Node.js documentation, not from the reference.

Two more exports build on it:

- `writeFileAtomicIfChanged(path, data, options)` (`:114-118`) writes only
  when the file on disk differs, and returns `true` when it wrote. The
  compare `holdsExactly` (`:84-112`) answers `true` only when all of these
  are true:
  1. The open succeeds. Not on Windows: with `O_NOFOLLOW` (a link fails) and
     `O_NONBLOCK` (a planted FIFO cannot hang the open) (`:93`). On Windows:
     `lstatSync(path).isFile()` first, because "No O_NOFOLLOW on Windows; a
     reparse point is replaced, not read" (`:88-90`).
  2. It is a regular file with the same byte length (`:96`). The size check
     comes before the read.
  3. The owner is this process user, where `getuid` exists (`:97-98`).
  4. Not on Windows, and only when a mode is given: the file has no bit
     outside that mode (`:100`). So a `0o644` file with the right bytes is
     written again as `0o600`. The comment: "Windows reports 0o666 for any
     writable file; its mode bits mean nothing" (`:99`).
  5. The bytes are equal (`:101`).

  Each error answers `false`, "so this check is never why a save fails"
  (`:83`).
- `OwnedFile` (`:120-142`) is for "a file only this process writes while it
  runs". It remembers the last text that it wrote or loaded, and skips a
  write of the same text without a read of the disk. Three stores use it:
  `bots.json` and `groups.json` (`server/registry-store.ts:96-97`, `:120-121` at
  `68e42e6e61`) and
  `routines.json` (`server/routines.ts:357`), all with `mode: 0o600`.
  Since v0.1.198 a write that throws makes it forget the last text, so the
  next write is not skipped (`server/atomic.ts:136-148` at `68e42e6e61`)
  (changed in v0.1.198).

### 3.2 The core stores

| File in the data folder | How it is written | Mode | Redaction before the write |
|---|---|---|---|
| `config.json` (keys, engines, settings) | `writeFileAtomic(p, JSON.stringify(disk, null, 2), { mode: 0o600 })` (`server/config.ts:991`) | `0o600` | None. It holds the keys in plain text (`SECURITY.md:35-42`) |
| `config.json.bak.<date>` | A copy before each save (`server/config-backup.ts:103`, called at `server/config.ts:990`, `:953` at `551b3a887f`). If the copy fails, the save is refused. The last 10 copies stay, and since `a0a5de52d4` a restore never prunes the copy it reads | `0o600` | None |
| `bots.json`, `groups.json` | `OwnedFile.write` (`server/registry-store.ts:129`, `:143`) | `0o600` | None |
| `bots/<id>/SOUL.md` | `writeSoulMirror` → `writeFileAtomic` (`server/bot-folder.ts:28-31`) | `0o600`, folder `0o700` | None |
| `messages.db` (transcripts, SQLite) | SQLite. The file is made first with `closeSync(openSync(file, "a", 0o600))`, then `chmodSync(file, 0o600)` repairs an old file (`server/message-db.ts:42-46`) | `0o600`, folder `0o700` (`:40`) | `redactBotAuthored` in the store, before the row (`server/store.ts:1133`, `:1155`) |
| `events/<threadId>.ndjson` | `appendFile(..., { mode: 0o600 })`, 64 lines for each batch (`server/harness/bus.ts:229-252`) | `0o600` | `redactSecrets(event)` on each line (`:170`) |
| `native/<threadId>.ndjson` (raw engine protocol) | `appendFileSync(file, ..., { mode: 0o600 })` (`server/drivers/native.ts:94`) | `0o600` | `redactSecrets(...)` on each line (`:72`) |

Facts about the order and the failures:

1. The registry save is "rewritten whole for any change: temp file, fsync,
   rename, owner-only, skipped when the text is unchanged"
   (`server/registry-store.ts:3-4`). A failed save puts the memory state back
   and throws `RegistrySaveError` (`server/registry-save.ts:5-25`).
2. When the registry loads, `tightenRegistryFile` sets the file to `0600`
   if a group or other bit is set. It does nothing on Windows
   (`server/registry-store.ts:57-64`).
3. A message row is redacted before the database write and before the
   change event goes to the window (`server/store.ts:1133-1146`).
   `patchMessage`, which changes an existing row, has no redaction
   (`server/store.ts:1244-1257`). See section 3.8.
4. A failed append to the event log does not stop live delivery. The bus
   writes a console line and delivers a `runtime.error` event
   (`server/harness/bus.ts:255-256`, `:277-283`).
5. After each append, `capThreadLog` cuts a log over 256 MiB to its newest
   half: it writes `<file>.trim` with `0o600` and renames it, with no fsync
   and no rename retry (`server/thread-log-rotation.ts:6`, `:25-76`).
6. SQLite runs in WAL mode (`server/message-db.ts:48-49`). No code sets the
   mode of the `-wal` and `-shm` side files. They hold the newest rows of the
   transcript. At `54a74441f` each of the three databases also sets a busy
   wait of 5 s, `synchronous = NORMAL`, `journal_size_limit` of 64 MiB and
   `temp_store = MEMORY` (`server/message-db.ts:51`,
   `server/runtime/store.ts:236-240`, `server/burst/store.ts:80-84`). It
   still sets no mode on the side files and calls no checkpoint (changed in
   v0.1.190).

### 3.3 Folder modes

The data folder is made in several places, and not all of them give a mode:

- No mode: `ensureDirs()` makes the data folder, `events/` and `native/`
  (`server/config.ts:692`). Also `server/config.ts:989`,
  `server/store.ts:294`, `server/server-update.ts:114` and others.
- Mode `0o700`: `server/message-db.ts:40`, `server/cli.ts:457`,
  `server/service-cli.ts:91`, `electron/data-dir-lease.mjs:579` and about 250
  other `mkdirSync` calls for subfolders.

`mkdirSync` applies the mode only to a folder that it creates. The companion
says so in a comment (`companion/src/state.ts:26`) and then calls `chmodSync`
(`:28`). The server does not. So the mode of the data folder depends on
which call runs first. The order at start-up was not traced.

The usual server start sets no umask. The only `process.umask(0o077)` is in
the Cloud start (`server/cloud-home-start.ts:387`).

### 3.4 Repair and check of modes

- At each open, `messages.db`, `runtime.db` and `bursts.db` get
  `chmodSync(file, 0o600)` (`server/message-db.ts:45`,
  `server/runtime/store.ts:231`, `server/burst/store.ts:76`).
- At `fa1a92378` the bot box writes its seccomp filter
  `<data folder>/box/seccomp.bpf` as a new file at `0600` when the box turns
  on (`server/bot-box/box.ts:239`, called at `:299`). The helper gives the temporary
  file its mode before the rename (`server/atomic.ts:62`), so an old file
  with a looser mode does not stay (changed after v0.1.187).
- The doctor check "Private files" (`server/doctor/checks/secret-modes.ts`)
  looks at eight files: `config.json`, `sessions.json`, `bots.json`,
  `groups.json`, `messages.db`, `webhooks.json`, `tunnel-account.json`,
  `browser-engine-key` (`:10-12`). At `fa1a92378` it looks at 12 files: also
  `logins-key`, `logins.json.enc`, `member-secrets.json.enc` and
  `mcp-oauth.json` (`server/doctor/checks/secret-modes.ts:10-16`; changed
  after v0.1.187). At `54a74441f` it looks at 13 files: also
  `boat-sign-in.json` (`server/doctor/checks/secret-modes.ts:10-18`). It
  does not look at the cookie jar `omb-cookies.enc` of a browser profile
  (changed in v0.1.190). The doctor runs it with the fix only on the first start
  of each version (`server/doctor/start.ts:57-62`). At `68e42e6e61` it
  also looks at `registry.db`, the thread rows
  (`server/doctor/checks/secret-modes.ts:11`), which gets 0600 at each
  open (`server/registry-db.ts:65-67`) (changed in v0.1.198). At `741b0e8684`
  it also looks at `email-key` and `email.json.enc`, 16 files in all: see
  item 1 of the section "Changes up to `741b0e8684` (after v0.1.198)".
  1. On Windows it answers "Not checked on Windows." (`:22`).
  2. It finds each file that has a group or other bit (`& 0o077`, `:28`).
  3. With none, it answers "Only the server's user can read them." (`:31`).
  4. Otherwise it reports "Others can read config.json (0644), ..." and
     marks the problem as fixable (`:32-33`).
  5. The fix writes the old mode into the doctor backup and calls
     `chmodSync(file, 0o600)` (`:38-39`). It does not copy the content into
     the backup: "a second copy of a secret is what this check is against"
     (`:1-3`).
- The check does not look at the data folder, the subfolders, the event
  logs or the SQLite side files.
- Other checks refuse a file that is too open: external runtime credentials
  ("use a private file (chmod 600)", `server/external-runtime.ts:23-25`) and
  Cloud start files (`server/cloud-home-start.ts:346`, `:367`).

### 3.5 Writers that do not use the helper

About 180 non-test files import the helper. About 265 files write a file in
another way. The subagent sorted the direct writes into groups.

**A second atomic write by hand (temporary file and rename).** There are
more than 40. Most of them have no fsync, no rename retry and a fixed
temporary name for each process. Examples:

- `electron/main.mjs:396-397`: `credentials.bin`, the encrypted store of all
  provider keys of the desktop application. `writeFileSync(temporary, ...,
  { mode: 0o600 })` then `renameSync`, with no fsync and no retry.
- `electron/main.mjs:428-429` and `electron/workspace-credentials.mjs:66-67`:
  the server's own `config.json`, written by the desktop process without the
  helper.
- `companion/src/state.ts:38-50`: a copy of the helper with `0o600` and
  fsync, and without the rename retry.
- `server/browser/chrome/profile.ts:20-25`: a local `writeAtomic` with a
  default mode of `0o600`.
- `server/host-file-tools.ts:109-167`: the bot tool `write_file`. It is
  async, writes with `flag: "wx"` and `flush: true`, keeps the mode of an
  existing file, and has its own `renameWithRetry` with waits of 0, 50, 150,
  400 and 1000 ms.
- A few use a hard link instead of a rename, so that the write never
  replaces a file: `server/environment.ts:61-69`, the lock files of
  `server/boat-create-idempotency.ts:219-225` and
  `electron/data-dir-lease.mjs:487-493`.
- Some have no mode at all, so the file gets the umask default:
  `electron/always-on-home.mjs:41-42`, `electron/companion.mjs:79-80`,
  `server/stall-watch.worker.ts:94-96`.

**State written in place with `writeFileSync`.** A crash in the middle
leaves a short or empty file. Examples with `0o600`: `usage/alerts.json`
(`server/spend.ts:87`), the Tailscale marker (`server/tailscale.ts:161`), the
engine run records (`server/engine-records.ts:158`, `:240`, `:277`). Without
a mode: `server/meetings/meetbot.ts:971`, `electron/open-at-login.mjs:32`.

**Append-only logs.** They cannot use the helper. Most give `{ mode: 0o600 }`
to `appendFile`: the decision log (`server/decision-log.ts:117`), the usage
ledger (`server/usage-ledger.ts:147`), the usage spans
(`server/usage-trace/spans.ts:96`), the memory journal
(`server/memory-journal.ts:169`). Without a mode: the meeting transcripts
(`server/meetings/manager.ts:214`, `server/meetings/meetbot.ts:51`, `:923`)
and the desktop `server.log` (`electron/main.mjs:498`).

**Config files of other programs.** Several engine drivers write an engine
config that holds an API key, with no mode:
`~/.factory/settings.json` (`server/drivers/acp/droid.ts:75`, `:84`), a
`config.toml` (`server/drivers/acp/grok.ts:250`, key at `:246`) and a
`config.yaml` (`server/drivers/acp/hermes.ts:84`). (Wrong at `551b3a887f` for two of them:
`9d238a0a2b`, before `68e42e6e61`, writes `settings.json` and
`config.yaml` at `0o600` with a `chmod`, `droid.ts:52`, `:54` and
`hermes.ts:86`, `:88`. Only the `config.toml` writer has no mode. See item
5 of the section "Changes up to `551b3a887f` (v0.1.199 and after)".) The same `config.toml`
is written in another function with `0o600` "from its first byte"
(`server/drivers/acp/grok.ts:404-408`). Both `grok.ts` writers are removed
at `26a102f16`: the file is deleted (`08555d2757`, v0.1.194). They are back
at `68e42e6e61` (`9364a21d41`, v0.1.196): the write with no mode at
`server/drivers/acp/grok.ts:252` (key at `:248`), the private write at
`:413-414`.

**Temporary and download files** mostly use `0o600` and the flag `"wx"`
(for example `server/browser-relay.ts:187`, `server/workspace-backup-http.ts:248`).

**`scripts/`** has 362 files. 134 of them write files (bench fixtures, build
output). None imports the helper.

### 3.6 Windows

1. **No ACL.** No code sets a Windows access list. A search for `icacls`,
   `cacls`, `Get-Acl`, `Set-Acl`, `keytar` and `CryptProtectData` finds
   nothing. The `DPAPI` hits read the key of another browser for a cookie
   import (`server/browser/cookies/sources.ts:40`, `:201`, `:210`).
2. **The mode is passed and ignored.** The code gives the mode to Node on
   each platform. It skips each `chmod` and each mode check on Windows. The
   comments say why: "Windows has no POSIX mode bits"
   (`server/registry-store.ts:57`), "Windows reports 0o666 for any writable
   file" (`server/atomic.ts:99`), "libuv reports every writable Windows file
   as uid 0 mode 0o666" (`server/local-computer.ts:369`). About 18 places
   have such a guard (for example `server/tunnel.ts:67`,
   `server/doctor/backup.ts:145`, `connector/src/state.ts:132`). Six `chmod`
   calls have no guard and rely on a `try`: `server/message-db.ts:45`,
   `server/runtime/store.ts:231`, `server/burst/store.ts:76`,
   `electron/computer-sharing.mjs:376`, `server/drivers/pi.ts:226`,
   `server/drivers/acp/qwen.ts:148`.
3. **The rename retry** in `server/atomic.ts` is the main Windows measure.
   Other copies: `electron/lent-staged.mjs:19-31` (the same codes and waits,
   with a comment that names `server/atomic.ts`),
   `server/host-file-tools.ts:157-166`, and
   `server/drivers/antigravity-runtime.ts:32-50` (also `ENOTEMPTY`, 8
   attempts). At `eb9059671` that copy is at `:35-63`, and no runtime
   folder is renamed with it any more (`ac1c8436d6`, changed in v0.1.193).
   The CLI install gets it (`:295`), and
   `server/drivers/antigravity-temp.ts:252-254` removes a folder with it,
   4 attempts. `server/engine-standalone.ts:668-683` moves a running program
   aside before it replaces it, because "Windows will not replace a program
   that is running but lets it be renamed".
4. **No `O_NOFOLLOW`.** On Windows the code checks `lstat` first
   (`server/atomic.ts:88-90`) or uses `O_EXCL`
   (`electron/diagnostics.mjs:360`).
5. **The OS key store.** The packaged desktop application keeps provider
   keys in `credentials.bin`, encrypted with Electron `safeStorage`
   (`electron/main.mjs:364-398`). On Windows `safeStorage` uses the user's
   DPAPI key (an Electron fact, not stated in the reference). There is no
   plain-text fallback in the packaged application: the save throws "The
   operating-system credential store is unavailable"
   (`electron/main.mjs:390-392`). An application that is not packaged sends
   the key to the server, which writes it into `config.json`
   (`electron/main.mjs:2713-2720`, `server/config.ts:991`). `SECURITY.md:35-42`
   lists the secrets that stay in plain text on each install: OpenCode
   provider keys, engine `environment` and `key` values, MCP environment and
   header values, and `mcp-oauth.json`.
6. **The doctor** does not check modes on Windows (section 3.4).

So on Windows, the files in the data folder have the access list that they
inherit from the user's profile folder. The reference does not check or
change it.

### 3.7 Redaction: the functions

Changed in v0.1.198: the held values are masked only for the bots that
may use them. See the section "Changes up to `68e42e6e61` (v0.1.198)".

The shared module is `shared/redact.ts`. The server adds `server/redact.ts`
for objects and `server/message-redaction.ts` for messages.

`redactSecretsInText(text)` (`shared/redact.ts:147-163`) does these steps in
order:

1. Return empty text as it is (`:148`).
2. Run the held-secret scrubbers (`:150`). "Held values first: a short
   one-time code is still a secret" (`:149`).
3. If the text is now shorter than 8 characters, return it (`:151`).
4. Mask private key blocks: keep the `BEGIN` and `END` lines, mask the body
   (`:79-92`, `:153`).
5. Mask each key prefix shape (`:16-39`, `:154`). There are 23 patterns:
   Anthropic and OpenAI `sk-`, Stripe `sk_live_`, xAI, Groq, Cerebras, Meta,
   Hugging Face, PyPI, GitHub classic and fine-grained, GitLab, Slack and
   Slack app, AWS `AKIA` and `ASIA`, Google `AIza`, npm, Notion, Perplexity,
   webhook secrets `whsec_`, SendGrid, the project's own bot API keys
   `bak_`, and its own device and model keys `om[dg]_`.
6. Mask each JWT: `eyJ` and three parts of 8 or more characters, with dots
   (`:43-72`, `:155`).
7. Mask the token after `Bearer ` (12 or more characters, `:99`, `:156`).
8. Mask the base64 after `Authorization: Basic` (`:100-102`, `:157`).
9. Mask the value of `key=value`, `key: value` and `key="value"` when the
   key is a secret word (`api_key`, `secret`, `token`, `password`, and
   others) and the value is one token of 8 or more characters
   (`:103-112`, `:158`).
10. Mask the value of an assignment to a name that ends in `_key` or `-key`,
    with no minimum length (`:113-117`, `:159`).
11. Mask the value after `--token`, `--password`, `--api-key` and similar
    flags (`:118-120`, `:160`).
12. Mask the password in `scheme://user:password@host` (`:121-123`, `:161`).

The marker is `«redacted N chars»`, where N is the length of the secret
(`:10`). `mask` does not mask its own marker again, so a second pass changes
nothing: "re-masking our own marker would change its reported length (and
any hash over the payload)" (`:5-8`).

The design choice is high precision: "a generic "long hex/base64" heuristic
would rewrite real code in the transcript, so only shapes that are
unmistakably credentials match" (`:12-14`). A 40-character git hash stays
(test `server/redact.test.ts:297`).

Each pattern does work in proportion to the text, not to its square. The
reason: redaction "runs on the server's only thread for every engine event,
protocol line and tool result", and an old pattern "held a Cloud home's
thread for minutes on one tool output of a few MB"
(`shared/redact-linear.test.ts:1-3`). The JWT and PEM search are hand-written
scans for this reason (`shared/redact.ts:43-46`, `:74-76`). There is no limit
on the input length.

`redactSecrets(input, depth = 0)` (`server/redact.ts:16-48`) walks a JSON
value:

1. A string gets `redactSecretsInText` (`:17`).
2. Past depth 12, a non-string value comes back as it is (`:18`). So a string
   deeper than 12 levels is not redacted.
3. In an array, an object with a string `name` and a string `value` is an
   environment entry. If the name is a secret name, the value is masked
   whole. If not, the value gets the text pass (`:20-34`).
4. In an object, a string under a secret key name is masked whole
   (`:41-43`). Other values recurse.

`isSecretName(name)` (`server/redact.ts:3-10`) is true when the lower-case
name contains `token`, `secret`, `password`, `passwd`, `apikey`, `api_key`,
`authorization` or `auth_token`, or ends in `key` or `keys` after `_`, `.`,
`-` or nothing. So `hotkey` and `keyboard` are not secret names (test
`server/redact.test.ts:114-121`).

The held-secret scrubbers (`shared/redact.ts:125-145`): "A saved website
password has no shape: it is known by value." The server registers three
(`server/index.ts:728-730`, `server/host/secret-cards.ts:175`):

1. The email service: each mailbox password and SMTP password.
2. The Vault: each saved login password and TOTP secret, the 1Password
   token, the Bitwarden secrets, each saved secret value, each password
   filled in this run (500 at most) and each one-time code for 5 minutes
   (`server/vault-store.ts:558-621`).
3. The secret cards: values that a person gave on a card, for 24 hours
   (`server/secret-vault.ts:21`, `:25`). At `3aec210` the list kept 200 at
   most, and a new value pushed out the oldest one, live or not. At
   `eb9059671` a full list drops only the expired values, so a live value
   stays masked and the list has no fixed limit
   (`server/secret-vault.ts:285-290`, changed in v0.1.193). At
   `3597bf62b6` the values are masked in one pass, longest first, and the
   drop is at `:299-302`: see item 3 of the section "Changes up to
   `3597bf62b6`".

Each value is matched in its raw, JSON, HTML, URL and form encodings, 4 or
more characters, longest first (`server/vault-store.ts:573-590`, `:628`). The
mask is `••••••` (`shared/redact.ts:130`). API keys from the server config
and MCP OAuth tokens are not in any scrubber. At `54a74441f` a fourth
scrubber holds the access and refresh tokens of the "Sign in with Boat"
connection, 12 or more characters (`server/boat-sign-in.ts:184-191`)
(changed in v0.1.190).

`redactBotAuthored(message)` (`server/message-redaction.ts:7-146`) is the
gate for the transcript:

- "Bot-authored text is scrubbed of secrets before it is stored (the
  transcript replays into every rebuild); what the user typed stays as
  typed" (`:6`). The code: `if (message.role !== "bot") return message;`
  (`:8`).
- For a bot message it redacts the text, the text parameters, the
  compaction summary, the tool name and summary, and the fields of each card
  type (`:10-144`).
- It does not touch `tool.input` or `tool.output`. Those are redacted in
  each driver before the event (section 3.8).
- A card that offers to allow a command is not masked: the offer is removed
  when redaction would change the command (`:49-52`).

`holdsCredential(text)` (`shared/redact.ts:94-98`) is a test, not a mask. It
is true for a key prefix, a JWT or a private key block. Two places refuse
such a file instead of a rewrite: a skill file
(`shared/skill-files.ts:69`) and an imported setup file
(`server/setup-import.ts:374`).

Other code has its own redaction, with other markers:

| Where | What | Marker |
|---|---|---|
| `server/drivers/openai-chat.ts:526-541`, `:643-657` | The chat driver masks the API key and MCP environment values (8 or more characters) by value, also when a value is split between two stream chunks | `[redacted]` |
| `server/devs-report.ts:78-106` | The bug report: environment secrets, URL queries, `Authorization`, `Cookie` | `«redacted URL parameters»` |
| `server/admin-activity.ts:80-160` | The admin activity log: its own `isSecretName` | `[hidden]` |
| `server/drivers/acp/exit-report.ts:31-52` | The stderr of an engine: Google token shapes, each run of 32 or more characters, lines of a private key | `«redacted N chars»` |
| `server/harness/live-steps.ts:45`, `server/step-summary.ts:16` | A shell assignment `NAME=value` in a status line | `NAME=…` |
| `electron/diagnostics.mjs:53-106` | The desktop diagnostics report. "Kept in parity with server/redact.ts" (`:53`), but it has 10 key shapes, not 23 | `«redacted N chars»` and others |
| `connector/src/log.ts` | The connector: known values only, raw, URL and JSON forms, 8 or more characters | `[secret]` |
| `companion/src/wire.ts:8` | The companion: removes four keys (`resumeCursors`, `sshAlias`, `vpsAlias`, `vpsAliases`) from data for a phone | the member is removed |

### 3.8 Redaction: where it is applied

Changed in v0.1.198: the held values are masked only for the bots that
may use them. See the section "Changes up to `68e42e6e61` (v0.1.198)".

The reply of a bot goes from the engine to the disk and to the window on
these paths:

1. The driver emits events. For a tool call it redacts the input and the
   result before the event, with `toolDetailPreview` and `commandSummary`
   (`server/tool-summary.ts:36`, `:57`). Each driver calls them:
   `server/drivers/claude.ts:1549`, `:1575`, `server/drivers/codex.ts:997`,
   `:1035`, `server/drivers/acp/core.ts:827`, and others.
2. The bus merges text deltas for 50 ms, then writes each event to the
   event log with `redactSecrets` (`server/harness/bus.ts:170`).
3. The bus gives each listener the raw event (`server/harness/bus.ts:285-295`).
4. The server listener sends the event to each window.
   `publicReplyEvent` redacts only the finished reply (`item.completed` with
   `assistant_text`). A `content.delta` goes out as the engine wrote it
   (`server/harness/public-reply.ts:1-3`, `:13-16`). The comment at
   `server/index.ts:6313` says: "the bus's persistence redactor does not
   scrub the live event".
5. The window masks the streamed text before it shows it. It holds back the
   last word until a space arrives, "so a secret is masked whole or not
   shown" (`src/state/live-reply.ts:181-185`). The speech output does the
   same (`src/lib/spoken-reply-stream.ts:48-55`). The window has no held
   secret scrubber, so a saved password with no shape is not masked there
   (`shared/redact.ts:127`).
6. The finished reply goes to `store.appendMessage`, which calls
   `redactBotAuthored` before the database write (`server/store.ts:1133`).
7. The tool input and the tool result go to the database with only the held
   secret scrub (`server/index.ts:6412`, `:6432`), through `pushMessage` and
   `patchMessage`. Their shape redaction depends on step 1.

Other places where the server redacts before disk:

- Memory that the server writes: `MEMORY.md`, each entry, each log line and
  each topic (`server/workspace.ts:203`, `:347`, `:459`, `:478`, `:530`), and
  the memory API (`server/memory-store.ts:235`). "Redacted where every
  server-side write funnels" (`server/workspace.ts:202`).
- Learned skills (`server/skills.ts:998`, `server/skill-share.ts:50`).
- The decision log (`server/decision-log.ts:130`) and its CSV export
  (`:259`).
- The usage trace: each detail line, cut to 80 or 120 characters
  (`server/usage-trace/detail.ts:9-13`).
- A spilled full tool result (`server/index.ts:5431`).
- Exports: the team backup redacts memory files on the way out, because
  "files the bot's own tools wrote never passed the server's scrub"
  (`server/team-backup.ts:15-25`). Packages redact each text part
  (`shared/package-format.ts:930-940`). (At `3597bf62b6` the team backup
  masks only the memory files. It writes the code of a script routine as
  it is: item 6.2 of the section "Changes up to `3597bf62b6`".)
- Crash lines (`server/crash-guard.ts:79`, `:95`) and the 200 warning lines
  kept for a bug report (`server/recent-log.ts:19`).

Text from an agent that reaches disk, a log or a client with no redaction.
Each item was read in the code:

1. The streamed reply (`content.delta`) to each window, as said in step 4.
2. The live title of a tool call: `server/drivers/acp/core.ts:826` and
   `server/drivers/claude.ts:1549` send the raw title. The stored name and
   the event log are redacted.
3. Live `runtime.error`, `runtime.notice` and `request.opened` events go out
   unchanged (`server/harness/public-reply.ts:16`). Some drivers redact the
   text first (`server/drivers/muse-code.ts:394`,
   `server/drivers/acp/rpc-error.ts:25`), others were not checked.
4. A message that one bot sends to another is stored with `role: "user"`
   (`server/host/question-routing.ts:147`, `server/host/relayed-turn.ts:30`),
   so `redactBotAuthored` returns it unchanged.
5. `store.patchMessage` has no redaction (`server/store.ts:1244-1257`).
6. The process log. `console.warn` and `console.error` print the raw
   arguments: `captureRecentLog` redacts only the copy that it keeps
   (`server/recent-log.ts:12-24`). Of 490 non-test `console` calls in
   `server/`, 4 redact on the same line. About 199 print an error object or
   a response body. There is no logger module.
7. HTTP error bodies: 44 places send `error.message` or `String(error)` in
   a JSON body with no redaction. The `json` helper does not redact
   (`server/harness/http.ts:29-36`).
8. Memory files that the bot writes with its own file tools, in the engine
   process (comment at `server/team-backup.ts:15`).

Possible, not traced to the end: the "done" notification body (the reply
before redaction, `server/index.ts:6352`, `:6661`, `:6769`), the chat history
in a team backup (`server/team-backup.ts:37-53`), and a runtime node answer
of `BRIEF_MAX` characters or less (`server/runtime/runtime.ts:639`). At
`54a74441f` the live status frame of a Codex Live call goes to the local
app window with no redaction in `server/sse-fanout.ts:43-48`. Whether it
can hold model or tool text is not verified (changed in v0.1.190).

## 4. The data

- **The data folder:** `~/.openmausbot`, or `OMB_DATA_DIR`
  (`server/data-dir.ts:45-56`). Subfolders `events/` and `native/`
  (`server/config.ts:680-683`).
- **`AtomicWriteOptions`:** `{ mode?: number; durable?: boolean }`
  (`server/atomic.ts:20-24`).
- **Temporary file name:** `<target>.<pid>.<uuid>.tmp`, next to the target
  (`server/atomic.ts:58`). A crash before the rename leaves this file. No
  code was found that removes old `.tmp` files of the helper at start-up.
- **Modes in use:** `0o600` (about 400 literals: files), `0o700` (about 250:
  folders and private programs), `0o755` (installed programs), `0o644`
  (service files and files that others must read), `0o400` and `0o500`
  (imported skill files, `server/imported-skills.ts:215`).
- **Helper call sites:** 209 write sites in 171 non-test files.
  - 187 pass `mode: 0o600` (for example `server/config.ts:991`).
  - 4 pass another mode: a launcher script with `0o700`
    (`server/browser/chrome/wrapper.ts:109`), and three that keep a mode from
    a caller or a source file (`server/fleet-cli.ts:222`,
    `server/moved-paths-repair.ts:117`, `server/workspace-backup.ts:744`).
  - 18 pass no mode. Most are caches and public catalogs (model lists,
    themes, an announcement feed). Three hold text about people or
    conversations: the answers of check-work (`server/host/check-work.ts:138`),
    the meeting records (`server/meetings/manager.ts:106`) and thread ids
    (`server/host/setting-nudges.ts:51`). The data format marker uses the
    helper as an injected default with no mode (`server/data-format.ts:84`).
  - 13 pass `durable: false`: caches, timings, a hook token
    (`server/drivers/claude.ts:1172`) and an engine MCP config
    (`server/drivers/acp/copilot.ts:263`). `writeSoulMirror` takes the value
    from its caller (`server/bot-folder.ts:26-30`).
- **No shared JSON wrapper.** Each store calls `writeFileAtomic` directly
  with `JSON.stringify`. The wrappers are local to one file, for example
  `VaultStore.write` (21 calls, `server/vault-store.ts:252`) and `writeJson`
  in the workspace backup (20 calls, `server/workspace-backup.ts:162`).
- **A sealed store after a failed read.** At `fa1a92378` the Vault store
  refuses each write while it cannot open its file, and keeps the bytes on
  disk (`server/vault-store.ts:265-267`). The email store still caches an
  empty read and replaces its file at the next write
  (`server/email/store.ts:80-105`) (changed after v0.1.187).
- **Stores with secrets.** All use `0o600`. Three are encrypted:
  `logins.json.enc` and `member-secrets.json.enc` of the Vault
  (`server/vault-store.ts:259-260`) and `email.json.enc`
  (`server/email/store.ts:103`). Their keys are plain hex files with `0o600`
  in the same data folder: `logins-key` (`server/vault-store.ts:212`, "a 0600
  file beside it", `:1`), `email-key` (`server/email/store.ts:76`). The
  webhook secrets are sealed with AES-256-GCM (`server/webhooks.ts:435-438`)
  under `webhook-key` (`:431`). These stores are not encrypted:
  `config.json`, the sessions (`server/sessions.ts:297`), the ChatGPT OAuth
  tokens (`server/drivers/chatgpt-plan-auth.ts:127`), the MCP OAuth tokens
  (`server/mcp-oauth-store.ts:118`), the members' app tokens
  (`server/team-connections.ts:166`), the tunnel account
  (`server/tunnel.ts:78`), the Composio broker token
  (`server/cloud-connected-apps.ts:168`) and the phone relay private key
  (`server/phone-relay.ts:116`). At `54a74441f` there is one more encrypted
  store, the cookie jar `omb-cookies.enc` of each browser profile, under the
  key of `browser-engine-key`
  (`server/browser/chrome/cookie-jar.ts:12`, `:36-42`, `:117-127`). There is
  one more plain store, `boat-sign-in.json`
  (`server/boat-sign-in-store.ts:101-104`) (changed in v0.1.190).
- **Folders of these stores.** 26 files make the parent folder with no mode
  next to the write, among them the Vault, the email store, the webhook
  key, the MCP OAuth store and `config.json` (for example
  `server/vault-store.ts:211`, `server/email/store.ts:75`,
  `server/webhooks.ts:430`). 51 files use `0o700`. Three also call
  `chmodSync(dir, 0o700)` for a folder that exists
  (`server/team-connections.ts:158-159`, `server/sentinel/store.ts:127-129`,
  `server/drivers/chatgpt-plan-auth.ts:45-47`).
- **The redaction marker:** `«redacted N chars»` (`shared/redact.ts:10`). The
  held-secret marker: `••••••` (`:130`).
- **The message fields that `redactBotAuthored` changes:** listed at
  `server/message-redaction.ts:10-144`.

## 5. The UI

The feature has little UI.

- **Doctor, "Private files":** the texts "Not checked on Windows.", "Only
  the server's user can read them." and "Others can read <file> (0<mode>)."
  with a fix that makes the file owner-only
  (`server/doctor/checks/secret-modes.ts:22`, `:31-33`). At `fa1a92378` the
  texts are the same, at `:26`, `:35-37`, and the line "looks at" names 12
  files (`:24`; changed after v0.1.187). At `54a74441f` the texts are at
  `:28`, `:37-39`, and the line "looks at" names 13 files (`:26`; changed
  in v0.1.190).
- **A redacted secret in the chat:** the window shows `«redacted N chars»`
  in place of the secret. While a reply streams, the last word is held back
  until a space arrives (`src/state/live-reply.ts:181-185`).
- **The run log of a task:** the window masks the tool name, the summary
  and the copied run log again, for older messages
  (`src/lib/taskTimeline.ts:47-48`, `:61-65`).
- **The key store of the desktop application:** a save fails with "The
  operating-system credential store is unavailable" or "The
  operating-system credential store could not be read this launch"
  (`electron/main.mjs:387-392`).
- **Settings:** a stored key never goes back to the window. The window sees
  only `configured: true` (roadmap `:32-34`). That rule is the subject of
  another row of `reference-features.md`.

## 6. The tests

`server/atomic.test.ts` (each line is one test):

- The file is written, a longer old file is replaced in full, no temporary
  file stays, Unicode survives (`:38-58`).
- A `0o644` file becomes `0o600` when the mode is given (`:66`, not on
  Windows).
- When the rename fails, the temporary file is deleted (`:76`).
- One fsync by default, none with `durable: false` (`:95`, `:100`).
- `writeFileAtomicIfChanged` leaves the file alone (same inode, same time,
  no fsync) when the bytes are equal (`:124`); writes when the bytes differ
  (`:140`); does not read the old file when the size differs (`:150`);
  writes a new file (`:159`); passes `durable` on (`:165`).
- It writes again when the bytes are equal and the mode is too open
  (`:173`), replaces a symbolic link instead of a write through it (`:181`),
  and does not hang on a FIFO (`:192`). These three are not run on Windows.
- `renameWithRetry` survives three `EPERM` failures (`:223`), retries
  `EACCES` and `EBUSY` (`:229`), stops after six attempts (`:237`), and does
  not retry `ENOENT`, `EXDEV` or `EISDIR` (`:243`).
- No test covers `OwnedFile`. Since v0.1.198 `server/owned-file.test.ts`
  checks that a write of the same text is skipped, and that after a write
  that throws even the old text is written (`:21-48` at `68e42e6e61`)
  (changed in v0.1.198).

`server/host-file-modes.test.ts` tests the bot tool `write_file`, not the
helper: with umask `022` and `077`, an overwrite keeps the modes `0664`,
`0775` and `0600`, and a new file gets `0o666` less the umask (`:10-42`).

`server/redact.test.ts`:

- Environment entries with a secret name are masked, their names and other
  values stay (`:10-104`).
- Normal protocol traffic comes back equal (`:106`).
- 25 known key shapes are masked (`:136-171`). Exact-length shapes
  (SendGrid, Notion, Perplexity) are masked only at their exact length
  (`:173-204`).
- JWT, PEM body, `Bearer`, `Authorization: Basic`, `key=value`, `_KEY=`,
  URL passwords and secret flags are masked (`:224-281`).
- Text that looks near a secret stays: `hotkey=`, a URL with a port,
  `the key: patience`, a git hash, `const token = await getToken();`,
  `password: (leave blank …)`, `Bearer tokens are sent …` (`:283-306`).
- A second pass changes nothing (`:217`, `:246-257`, `:314-322`).
- `holdsCredential` is true for real shapes and false for placeholders such
  as `API_KEY=your-key-here` and `glpat-your-token-here` (`:326-336`).

`shared/redact-linear.test.ts`: six inputs of 1 to 2 MB, each built to make
a naive pattern slow, finish in less than 10 seconds each (`:18-33`). Before
the fix, 2 MB of base64url took about 4 minutes (`:16-17`).

`server/server-text-redaction.test.ts`: a secret is absent from each stored
and each returned message for a limit error, a notice and message
parameters (`:17-29`).

`server/harness/bus.test.ts:94-110`: each event is scrubbed one time on its
way to the event log.

`connector/test/redaction.test.ts`: the connector masks known values in raw,
URL and JSON form, ignores values shorter than 8 characters, and drops the
`config` property of an HTTP error (`:24-165`).

No test checks that a streamed delta, a log line or an HTTP error body is
redacted. No test checks the mode of a file on Windows.

`server/doctor/checks/secret-modes.test.ts:27-35`: the doctor makes the
Vault key, the two sealed Vault files and `mcp-oauth.json` private again
when they are `0644` (changed after v0.1.187). At `741b0e8684` the test is at `:28-36`, and it
also checks `email-key` and `email.json.enc` (see the section "Changes up
to `741b0e8684` (after v0.1.198)").

## 7. Ours compared

**What we have:** nothing yet. Our crates have 153 lines
(`crates/bot-protocol/src/ids.rs` and four short `lib.rs` and `main.rs`
files). No code writes a file, sets a mode or redacts.

**What we plan:**

- [`../../plan/README.md`](../../plan/README.md):
  6.3 `atomic.rs` ("write to a temporary file in the same folder, then
  rename it", with a test that a failed write keeps the old file); 6.4
  `redact.rs` ("replaces the known secret values and the text that matches a
  key pattern"); 6.5 a `Secret` type whose `Debug` output is `[redacted]`.
- [`../../plan/README.md`](../../plan/README.md) row 6: "A test shows that a key does not
  reach a log."
- [`../../decisions.md`](../../decisions.md) D14: "Tests, atomic writes and
  redaction come with the part they protect." D14 also chooses SQLite from
  the first store, so the transcript is one database file, as in the
  reference.
- [`../../comparison.md`](../../comparison.md): the atomic write with
  `tempfile` (`persist`) or `atomic-write-file`, the redaction with `regex`
  and `secrecy`, the logs with `tracing`.
- `AGENTS.md`: "Never log or persist secrets. Redact tokens and keys before
  text reaches disk."

**Where we differ, or can differ:**

| Point | The reference | Our plan |
|---|---|---|
| Mode | Each caller passes `mode: 0o600`. 18 helper calls and many direct writes forget it | Not decided. Step 6.3 does not name a mode |
| Windows | Mode ignored, no ACL; keys in plain `config.json` unless the packaged Electron application uses `safeStorage` | Not decided. The step 6 choice "the keychain of the operating system" is open |
| Parent folder | Not synced after the rename | Not decided |
| Writers | One helper and more than 40 hand-written copies | Not decided |
| Redaction | Shape patterns plus held values; marker `«redacted N chars»` | Known values plus key patterns (step 6.4); marker `[redacted]` in 6.5 |
| User text | Never redacted | Not decided |
| Logs | No logger. `console` prints raw text | `tracing` (comparison.md). Where the redaction runs is not decided |
| Live stream | Not redacted on the server; the window masks it | Our window is the only client (D10). Not decided |

## 8. Where we can be better

1. **Make the mode part of the type, not an option.** The reference has an
   optional `mode`, and 18 of 209 helper calls forget it. A Rust
   `write_private(path, bytes)` that always creates the file with `0o600` on
   Unix, and has no mode parameter, removes this error. A public file needs
   a second, named function. Reason: a wrong state that the compiler
   refuses.
2. **One write path for the data folder.** The reference has more than 40
   hand-written copies of the atomic write, most without fsync or rename
   retry, among them the store of all desktop keys
   (`electron/main.mjs:396-397`). We have one process and one crate that
   owns the data folder (`bot-core`). If `DataDir` is the only type that can
   give a path in the folder, and its only write method is atomic, a direct
   write needs a deliberate bypass. Reason: a known problem that we do not
   copy.
3. **Sync the parent folder after the rename on Unix.** The reference does
   not (at `3597bf62b6` it does for `bots.json` and `groups.json` only, see
   item 1 of the section "Changes up to `3597bf62b6`"). `atomic-write-file` and `tempfile` with a manual `File::sync_all` on
   the folder both can do it. Reason: a known problem that we do not copy.
   The cost is one more sync for each save, so settings saves only, not
   each message (messages go to SQLite).
4. **Set the folder mode on each start, not only at creation.** The
   reference makes the data folder in several places, some without a mode,
   and `mkdir` does not change a folder that exists. We can create it one
   time in `DataDir` with `0o700` and repair it with a `chmod` at each start.
   Reason: less code and a known problem that we do not copy.
5. **Cover the SQLite side files.** The reference sets `0600` on
   `messages.db` but not on `-wal` and `-shm`, which hold the newest rows. A
   process umask of `0o077`, set one time at start, covers each file that
   SQLite or any library makes. Reason: a known problem that we do not copy.
6. **Do not keep a key file beside the file that it encrypts.** The Vault
   and the email store encrypt their data, but the key is a plain `0o600`
   file in the same folder (`server/vault-store.ts:1`, `:212`). Anyone who
   can read one file can read the other, so the encryption protects only
   against a copy of one file. A key in the operating system key store
   (point 7) is a real second barrier. Reason: a known problem that we do
   not copy.
7. **Decide Windows explicitly.** The reference passes a mode that Windows
   ignores and reports "Not checked on Windows." The default access list of
   a folder under the user profile already denies other standard users, but
   the reference does not check it. We can record this as a decision, and
   keep the API key in the Windows Credential Manager (the `keyring` crate)
   instead of a file. Reason: a known open risk made visible.
8. **Redact at the boundaries, not at 110 call sites.** The reference calls
   redaction in about 110 files, and still misses the live stream, logs,
   HTTP error bodies, `patchMessage` and bot text stored as a user message.
   We have three boundaries: the store (all messages and events), the log
   (`tracing`), and the Tauri events to the window. A redaction at each of
   the three covers each producer. A `tracing` layer that redacts each field
   covers each log line, which the reference does not do. Reason: less code,
   and known gaps that we do not copy.
9. **Redact by role, but with the author in the type.** The reference
   decides with `role !== "bot"`, and text from another bot stored as
   `role: "user"` escapes. If the stored message type says who wrote it (a
   person, a bot, the server), the rule "redact what a bot or a tool wrote"
   cannot miss a relayed message. Reason: a wrong state that the compiler
   refuses. D18 keeps two roles, so this is a separate field, not a third
   role.
10. **Keep the secret out of `Debug` and `Display`.** The reference has no
   type for a secret: a key is a string in `config.json` and in memory. Step
   6.5 already plans a `Secret` type. With `secrecy::SecretString`, a key
   cannot reach a log through `{:?}`. Reason: a wrong state that the
   compiler refuses.
11. **Copy the high-precision patterns and their tests.** The reference
    chose shapes that are "unmistakably credentials" and has a good test set
    of positives and negatives (`server/redact.test.ts:136-336`). Rust's
    `regex` crate has linear time by design, so the hand-written JWT and PEM
    scans of the reference are not necessary. Reason: less code.
12. **Keep the marker stable and idempotent.** The reference marker keeps
    the length and is not masked twice. Step 6.5 uses `[redacted]`, and the
    chat driver of the reference also uses `[redacted]`. One marker in all
    places makes a test and a search simpler. Reason: less code.
13. **Hold back a split secret in the stream.** If our core redacts the
    stream before the window, it must hold a suffix that can be the start
    of a known secret, as `server/drivers/openai-chat.ts:643-657` does for
    known values. Reason: a known problem that we do not copy.

## 9. Not verified

- The callers of the helper (about 180 files) and of redaction (about 110
  files) were read at the call site, often only the line of the call. The
  destination of a file in a row can be wrong where the path was not traced.
- `server/index.ts`, `server/store.ts`, `server/config.ts` and
  `server/message-db.ts` were read in ranges only.
- The default mode of a helper file with no `mode` (`0o666` less the
  umask) is from the Node.js documentation. No test of the reference shows
  it.
- The order of the `mkdirSync` calls at start-up, and so the real mode of
  the data folder.
- The permissions that SQLite gives `-wal` and `-shm`.
- What `phoneActivity`, `teamMessages.route` and the notification code send
  to a phone or a notification. The "done" notification item in section 3.8
  depends on them.
- Each `runtime.error` emit in `claude.ts`, `codex.ts`, `pi.ts`,
  `acp/core.ts` and `openai-chat.ts`, for redaction before the event.
- What each of the 44 HTTP error bodies can hold. Several are validation
  messages, not engine errors.
- The `content.delta` events of other stream kinds (reasoning text).
- The `scripts/` folder: only the first write of 14 files was seen.
- Whether `safeStorage` on Windows uses DPAPI is an Electron fact, not
  stated in the reference.
- No test of the reference was run. Each statement about a test comes from
  its source.
- At `26a102f16`: the whole of `server/drivers/grok-build/`. Only its file
  writes were read, for this file.
- At `551b3a887f`: what `writeFileAtomic` with `durable: false` leaves
  after a power loss (`registry-history.json`, the launch cache). The
  options of `server/atomic.ts` were read at `3aec210`, and the file does
  not change in the range. The effect on a real disk was not tested.
- At `551b3a887f`: the rest of `server/cloud-backup-stage.ts` (the part
  before the matched set) and the boot script that reads the stage were
  not read again for this update.
- At `551b3a887f`: the Hermes `config.yaml` cases (a failed read, a second
  `providers:` key) are derived from the code. No test covers them.
