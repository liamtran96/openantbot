# Plan: File modes, atomic writes and redaction

The proposals from the research file
[`../research/features/file-modes-atomic-writes-redaction.md`](../research/features/file-modes-atomic-writes-redaction.md).
The steps, the pull requests and the order are in
[`README.md`](README.md). The author decides each proposal. Then it
becomes a decision, a pull request or a choice, and its text leaves this
file.

- **Steps:** 2, 6, 7.
- **State:** open. No proposal is decided.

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
    `server/drivers/openai-chat.ts:526`.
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
v0.1.187) to `fa1a92378` (2026-11-30, after v0.1.187). `fa1a92378` has no
tag and no release. The reader read only the commits that the main session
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
    that is too open, and the fix `9439adb87` is in no release yet. So this
    proposal is a judgment call, and the author can keep the reference.
  - Option a: a walk at each start (the recommendation). Our data folder
    has the settings, the SQLite files and the secret stores, so the walk is
    short.
  - Option b: a list of names, as the reference. A new store must add its
    name to the list, and a missed name is a silent gap.
  - Option c: the walk of option a, but only on the first start of each
    version, as the reference does.
  - Reference: `server/doctor/checks/secret-modes.ts:10-16`, `:26-37`,
    `:42-43`; test `server/doctor/checks/secret-modes.test.ts:27-35`.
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
