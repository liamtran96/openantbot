# Vault: the Bitwarden password manager and Secrets Manager

This file is for the feature row `bitwarden.md` of
[`../reference-features.md`](../reference-features.md) (line 319). It is
part 11 of [`../README.md`](../README.md). Its plan group is "later", and
it has no step of [`../../plan/README.md`](../../plan/README.md) yet. A port
goes to `bot-core` (the provider trait, the lookup rules and the stored
credentials) and to a crate that does I/O for the two providers (section 7).

- **Reference commit:** seven commits.
  - Updated on 2026-12-11 (batch 26) to commit `3597bf62b6`, the tag
    v0.1.201. The tag v0.1.200 = `a475ee0999` is in the range. The
    section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" at the
    end of this file reads `08143731d8`: a Bitwarden login now fills by
    the match mode of each saved URI. Two modes can now fill a password
    on another site. The statements that it makes wrong have the mark
    "(Changed by v0.1.200)". The catch-up after batch 26 adds one item
    to part 5 of that section: the mask of held values still runs one
    scrubber after the other, so a linked value can leave a part of a card
    value readable.
  - Updated on 2026-12-09 (batch 25) to commit `551b3a887f`, the `main`
    of the reference after the tag v0.1.199 = `e096d48b4c`. The section
    "Changes up to `551b3a887f` (v0.1.199 and after)" at the end of this
    file says that no commit of the range changes the Vault code. It adds
    one fact: for one day of `main`, values that the Vault filled went
    into a file of kept engine launches. It maps the cited lines.
  - Updated on 2026-12-07 (batch 24) to commit `741b0e8684`, the `main`
    of the reference after v0.1.198, with no tag. The section "Changes
    up to `741b0e8684` (after v0.1.198)" at the end of this file says
    that no commit of the range changes the Vault code. It adds the fix
    of the secret-card verbs (`3da2f0278f`) and maps the cited lines.
  - Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198. The
    section "Changes up to `68e42e6e61` (v0.1.198)" lists the changes,
    with lines at `68e42e6e61`. Three readers read the two commits that
    worktree `update-vault-198` owns: `6a5d8a1370` (the mask for each bot)
    and `ac9d63cf90` (sign-ins in an embedded frame). The range
    `26a102f16..2bd09a761d` (v0.1.196 and v0.1.197) is not read for this
    file. Outside the two owned commits, `server/config.ts`,
    `server/request-auth.ts` and `server/workspace-backup.ts` change, and
    their cited lines are not mapped again.
  - Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The
    section "Changes up to `26a102f16` (v0.1.195)" lists the changes. Only
    what the range from `eb9059671` to `26a102f16` changes was updated.
    The ranges from `54a74441f` to `eb9059671` and from `42f86aefd` to
    `238f2c67e` are still not read for this file.
  - Updated on 2026-12-02 to commit `54a74441f` (2026-12-01, the tag
    v0.1.190): the section "Changes up to `54a74441f` (v0.1.190)" lists
    the changes. One reader for each group of commits read the diffs
    completely, and `server/index.ts` in ranges. No commit of that range
    changes this feature. Only cited lines move.
  - `fa1a92378` (2026-11-30, 112 commits after the tag v0.1.187, with no
    tag and no release; it is now in the tag v0.1.190): the section "Changes up to `fa1a92378` (after
    v0.1.187)" and each statement marked "(changed after v0.1.187)". The
    commits from `42f86aefd` to `238f2c67e` (v0.1.187) are not read yet.
  - `42f86aefd` (2026-11-27): all the other parts. It includes the release
    v0.1.184. Each other line number is at that commit.
- **Method:** five readers read five groups of files, each completely or in
  recorded ranges. The lead then read the key code again (section 2.6).
- **Names:** "the reference project" is the other project. Paths are
  relative to its root. Quoted strings keep their text, but this file
  writes `<product>` where a string has the product name. "Bitwarden",
  "Vaultwarden" and "1Password" are the names of outside products.
- **Border with the files that are done:**
  - [`write-only-secrets.md`](write-only-secrets.md) has the key store
    (`config.json`, `credentials.bin`) and the `vault:<id>` pointer of an MCP
    server (its section 3.9). This file adds the linked id
    `vault:linked-<32 hex>` and how a linked value is read for that pointer
    (section 3.8). **Correction:** its section 3.9 cites
    `server/index.ts:742`. At this commit the line is `:744`.
  - [`security-model.md`](security-model.md) has the Vault store, its file
    encryption, `routes/vault.ts` and `mcp-keys.ts` in general. Its "new
    facts for P19 and P22" already say that an unreadable Vault reads as
    empty. This file adds the Bitwarden trap of that problem (section 3.10).
  - [`connected-apps.md`](connected-apps.md) and
    [`hosted-app-connections.md`](hosted-app-connections.md) have the app
    connections and the MCP token store. The password manager uses none of
    their code.
  - The streamed text that is masked only after the save (v0.1.154) is
    confirmed in [`chat-ui.md`](chat-ui.md) (line 1291) and
    [`approval-cards.md`](approval-cards.md) (line 1342). This file says
    only that each linked value is registered for masking before the
    hand-off (section 3.9).
  - **bot-box.md** (this batch) owns the credential broker: how a secret
    reaches the boxed process of a bot. This file stops where a value is
    given to `vault.mintRef`, `vault.mintFile` or the environment of an MCP
    server, and writes "→ bot-box.md".

## 1. In short

The **Vault** is the place where the reference project keeps logins and
secrets for bots. A **linked password manager** adds items from an outside
account to the Vault list. The list shows only names and sites. The value
is read from the manager at the moment a bot uses it.

The reference project has three linked managers:

- **1Password**, through its SDK. Other research covers it. This file
  names it only for comparison.
- **The Bitwarden password vault** (here "the vault provider"). A person
  connects a Bitwarden account. The server runs Bitwarden's own command
  line tool, **`bw`**, as a separate process.
- **Bitwarden Secrets Manager** (here "Secrets Manager"). A person connects
  a **machine account** with an **access token**. The server speaks the
  public HTTP API of Bitwarden and decrypts the answers itself.

Terms used in this file:

- **API key**: Bitwarden's personal key for a sign-in with no browser. It
  has a `client_id` (it starts with `user.`) and a `client_secret`.
- **Master password**: the password that unlocks a Bitwarden vault. The
  vault provider keeps it on the server, because `bw` needs it to unlock.
- **Session key**: the key that `bw unlock --raw` prints. The server keeps
  it in memory only and gives it to each later `bw` call.
- **Access token**: the secret of a machine account, in the form
  `0.<id>.<client secret>:<seed>`. The seed makes the key that opens the
  answers of the API.
- **EncString**: Bitwarden's text form of encrypted data,
  `2.<iv>|<data>|<mac>`.
- **Reference**: a text that names an item in a manager. The forms are
  `op://...` (1Password), `bw://<item>[/<field>]` (the vault provider) and
  `bws://<secret>` (Secrets Manager). A bot gives a reference as the label
  of the tool `request_credential`.
- **Linked id**: `linked-<32 hex>`, a stable id for one field of one linked
  item. It names a linked value in a file name and in an MCP pointer.
- **Masking**: the server replaces a known secret value in text that goes
  to a bot or a transcript.
- **Pinned download**: the server downloads `bw` from a fixed release and
  checks its size and its SHA-256 before it uses it.
- **Login, secure note, custom field**: Bitwarden item kinds. A login has a
  username, a password, website addresses (URIs) and maybe a TOTP key. A
  secure note has text. A custom field is a named value on an item. A
  hidden field is a custom field that Bitwarden masks.
- **TOTP**: a one-time code for a sign-in. The item keeps the key, and the
  code is made from the key and the time (`server/host/bitwarden-vault.ts:145-147`).
- **Login place**: one login for one site in the Vault list. A Bitwarden
  login with three sites gives three login places. (Changed by v0.1.200:
  a Bitwarden login is listed by its URIs, but it fills by a match of the
  page address. A login with only regular-expression URIs has no place
  and still fills. See the section "Changes up to `3597bf62b6`", item 2.)
- **`fill_login`**: the tool that types a saved password and code into the
  browser of a bot. The bot never sees them.
- **Collection** (the vault provider) and **project** (Secrets Manager):
  Bitwarden's groups of items. An account or a machine account sees only
  its own.
- **Team cloud**: a server that a team shares, with admins and members.
  **Reader**: who reads the Vault in a turn. `TEAM_READER` reads only the
  team's items, not the own secrets of a member.
- **Direct turn** and **room turn**: a turn in a chat with one bot, and a
  turn in a group chat.
- **Hold-down**: a period after a failure in which the server does not try
  again.

What the feature does, in five points:

1. An admin connects an account in Settings → Vault. The server checks the
   credentials against Bitwarden before it keeps them.
2. The server lists the items of the account. Logins with a website join
   the login list. Notes and custom fields join the secret list. A login
   with a password and no web address joins the secret list too (changed
   after v0.1.187).
3. The prompt of each bot lists the secret names it may use, and says that
   a `bw://` or `bws://` reference also works as a label.
4. A bot calls `request_credential` with a name or a reference. The server
   reads the value from Bitwarden now, registers it for masking and hands
   it over as a one-use reference or a file. The bot never sees the text.
5. A login fill types a Bitwarden password and one-time code into the
   browser of the bot. An MCP server can take a linked value as its key.

Two facts shape the design:

- **Licensing.** `bw` is GPL-3.0, so the reference project never imports or
  ships it. It downloads `bw` on first use and runs it only as a separate
  process (`server/host/bitwarden-cli.ts:1-5`). The Secrets Manager SDK and
  its `bws` tool are under the Bitwarden SDK License, so the reference
  project wrote its own HTTP client (`server/host/bitwarden-secrets-api.ts:1-2`).
  A test fails if a Bitwarden package enters the build
  (`scripts/testing/no-bitwarden-dependency.test.ts:13-23`).
- **Access.** Every Bitwarden item is for every bot (`bots: "all"`,
  `server/host/bitwarden-vault.ts:3-4`, `:335`, `:344`). The account's own
  collections are the only border. 1Password has grants for each vault and
  each item. Bitwarden has none.

## Changes up to `fa1a92378` (after v0.1.187)

This file was read at `42f86aefd` (2026-11-27), which is older than the tag
v0.1.187 (`238f2c67e`). The commits from `42f86aefd` to `238f2c67e` are not
read yet. In that range, `git log` finds commits only in these cited files:
`announcements/releases.json`, `scripts/ci-scope.mjs`, `server/index.ts`,
`server/request-auth.ts`, `server/system-prompt.ts`,
`server/workspace-backup.ts` and `src/locales/en.json`. No other cited file
has a commit in that range. So the lines of the other files are still
correct at `238f2c67e`.

From `238f2c67e` to `fa1a92378` (2026-11-30), four commits change this
feature. Each line number in this section is at `fa1a92378`. The release
v0.1.188 has no tag yet. The author dates of the four commits are from
2026-11-24 to 2026-11-29, but no commit is in v0.1.187 (`git merge-base
--is-ancestor <commit> 238f2c67e` fails). Two merges brought them to `main` on 2026-11-29:
`8eb147a79` (#7983) brought `b0862bccf` and `ea748dc1c`, and `839369a08`
(#7980) brought `82cfc6526` and `62da583f1`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A Bitwarden login with a password but no `http`/`https` address (no URI, or only an address such as `androidapp://`) makes no login place. It is now in the secret list, and its name reads its password. Before, such a login with no custom field was in no list. One with a custom field was already listed by its main field (test `:19-20`, `:46`). The item count of the status now counts it | `b0862bccf` (#7305) | after v0.1.187 | `server/host/bitwarden-vault.ts:176-177`, `:196`, `:230`, `:248`, `:254-260`, `:264`, `:359`, `:363-367`; tests `server/host/bitwarden-vault.test.ts:37`, `:45-46`, `:49-70` | 1, 3.5, 3.6, 3.8, 3.12, 4.2, 6, 8.1 |
| A bare name of such a login reads its password: `valueOf` with no field gives the login password when the item has no main custom field | `b0862bccf` | after v0.1.187 | `server/host/bitwarden-vault.ts:140-145`; test `server/host/bitwarden-vault.test.ts:66-68` | 3.6, 8.2 (P559) |
| Two such logins with one name: the name reads the password of the first, but `bw://Deploy/password` still reads nothing | `b0862bccf` | after v0.1.187 | test `server/host/bitwarden-vault.test.ts:99-102`; `server/host/bitwarden-vault.ts:377` | 3.6, 3.8, 6, 8.2 (P570) |
| The password fallback of the row above is only for an item with no main custom field. An item with a main field reads only that field, as at `238f2c67e`. When the field is gone or empty in Bitwarden since the listing, the read gives nothing. The bot gets "<name> is no longer in Bitwarden, or has no value there.", and the item is not marked used. `ea748dc1c` came 44 minutes after `b0862bccf` and keeps the old result. The net diff has the guard and a new test | `ea748dc1c` | after v0.1.187 | `server/host/bitwarden-vault.ts:142`; test `server/host/bitwarden-vault.test.ts:106-121` | 3.6 |
| The Vault store remembers a file that it could not open: `logins.json.enc`, or `member-secrets.json.enc` when only that file fails. While that stands, each write throws before it writes, and names the file. The bytes on disk stay | `82cfc6526`, `62da583f1` | after v0.1.187 | `server/vault-store.ts:195-196`, `:223`, `:233`, `:255`, `:262-267`; test `server/vault-store.test.ts:75-85` | 2.6, 3.10, 8.1, 8.3 |
| A read that fails is not cached. The next call reads the file again, so a key that is put back works with no restart. The warning text is now "nothing is written over it until it is repaired" | `62da583f1` (net with `82cfc6526`) | after v0.1.187 | `server/vault-store.ts:221-246`, `:234`, `:256`; test `server/vault-store.test.ts:88-91` | 3.10 |
| `markUsed` of the store returns with no write while a file cannot be opened, so a login fill or a hand-off does not fail | `62da583f1` | after v0.1.187 | `server/vault-store.ts:361-364`; test `server/vault-store.test.ts:86-87` | 3.10 |

No other commit of the range changes a file of this feature. A grep of the
net diff of the other cited files that changed (`docs/team-cloud.md`,
`server/request-auth.ts`, `server/zip-archive.ts`, `server/index.ts`,
`src/locales/en.json`, `announcements/releases.json`) finds no line with
"bitwarden", "vault", "logins" or "bw://".

**A login with no web address.** `load` puts each login with a password
and no site into the set `unplaced` (`server/host/bitwarden-vault.ts:254-260`).
`listedSecrets` keeps an entry that is a listed secret or in that set
(`:363-367`). The status count and `items()` use it (`:196`, `:359`). So:

1. The name of such a login is in the list of linked secrets. The bot
   prompt names it, because `secretNamesFor` reads the linked secrets
   (`server/bot-logins.ts:128-131`).
2. `request_credential` with that name hands the login password to the bot
   with no card. Every bot may use it (`bots: "all"`,
   `server/host/bitwarden-vault.ts:348`).
3. A login with no password (for example a passkey only) stays out of
   every list (`:252`, test `server/host/bitwarden-vault.test.ts:69`).
4. A login with a web address and no custom field is still only a login
   place. Its bare name finds nothing (test `:99-100`, "GitHub").

**The window of a stale field.** The entry of an item names its main field
at the listing. The read fetches the item again (`:396-397`). The list
loads again only after 10 minutes (`:16`, `:214`). `bw sync` runs each 60 s
(`:18`, `:328-332`), but it does not change the entries. So the window is up
to 10 minutes. The comment of the test says "once a minute"
(`server/host/bitwarden-vault.test.ts:107-108`).

**A failed read, then a write, now.** The store keeps the name of the file
that it could not open (`server/vault-store.ts:195-196`):

1. Each read with no cache clears the mark first (`:223`).
2. A logins file that fails sets the mark to `logins.json.enc` (`:233`).
   A missing key is a failure too (`:226-228`).
3. A members file that fails sets the mark only when no mark is set yet
   (`:255`).
4. With the mark set, the read returns the data but does not cache it, and
   `version` does not change (`:241-245`).
5. `write` throws "The saved logins file (<file>) exists but could not be
   opened, so nothing was written over it. Restore it, or move it aside,
   then try again." (`:265-267`). The throw comes before `key(true)`
   (`:272`), so a missing key no longer makes a new key.
6. `markUsed` returns at once (`:363-364`).
7. The warning is logged once for each process. `unreadableWarned` is never
   reset (`:194`, `:235`, `:257`).

What a person sees:

- A Bitwarden connect runs the full check first: sign-in, unlock, sync and
  list (`server/bot-logins.ts:224`,
  `server/host/bitwarden-vault.ts:241-244`). Then the save throws, and the
  route answers 400 with the text of the store
  (`server/bot-logins.ts:225`, `server/routes/logins.ts:181-182`). The tool
  stays signed in to the new account.
- A Secrets Manager connect reads the catalog, then `save` throws, and the
  catalog is not published (`server/host/bitwarden-secrets.ts:125-132`,
  `server/routes/logins.ts:84-85`).
- A Bitwarden disconnect clears the stored credentials first
  (`server/bot-logins.ts:230`). That throws, so the tool is not signed out.
  The route has no catch (`server/routes/logins.ts:177`), so the request
  handler answers 500 with the text (`server/index.ts:14977-14982`). The
  Secrets Manager disconnect is the same (`server/bot-logins.ts:245`,
  `server/routes/logins.ts:80`).
- A new login from Settings also gets 500 (`server/routes/logins.ts:230`).
- A failed reconnect leaves the memory of the vault provider filled from
  the new account: the item list, the account e-mail and `refreshedAt`
  (`server/host/bitwarden-vault.ts:262-265`, `:307`). Nothing shows while
  the file is unreadable, because `credentials()` is null (`:193`, `:352`).
  When the key is put back with no restart, `credentials()` gives the old
  account again. Then the status, the list and the bot prompt can show the
  names of the new account for up to 10 minutes (`:16`, `:214`). Before
  `62da583f1`, a repair needed a restart, which cleared this memory. This
  is read from the code, not from a test.
- The status of the vault provider still says "not connected" with no
  error, because `bitwardenCredentials()` reads the empty data
  (`server/host/bitwarden-vault.ts:191-193`). No route tells the person
  that the Vault file could not be opened.
- Masking reads the store on each scrub
  (`server/vault-store.ts:655-657`, `:589-590`). While the file stays
  unreadable, each scrub reads and decrypts the file again (`:241-242`).

**Lines that moved.** The older sections give lines at `42f86aefd`. In
`server/host/bitwarden-vault.ts`, `:142-147` is now `:147-152`, `:164` is
`:169`, `:184-186` is `:191-193`, `:207` is `:214`, `:252` is `:265`,
`:256` is `:269`, `:258-259` is `:271-272`, `:275-293` is `:288-306`,
`:335` and `:344` are `:348` and `:357`, `:358` is `:377`, `:360` is `:379`
and `:401` is `:420`. Lines `1-139` do not move. In `server/vault-store.ts`,
`:206-217` is now `:208-219`, `:219-240` is `:221-246`, `:228-233` is
`:231-237`, `:513-521` is `:527-535`, `:575-585` is `:589-599`, `:591-593`
is `:605-607` and `:629-639` is `:643-653`. Lines `1-194` do not move.

## Changes up to `54a74441f` (v0.1.190)

This section reads the commits from `fa1a92378` to `54a74441f` (2026-12-01,
the tag v0.1.190). `fa1a92378` and the commits after it are first in the
tag v0.1.190, because v0.1.188 and v0.1.189 have no tag. Each line number in
this section is at `54a74441f`. The commits from `42f86aefd` to `238f2c67e`
are still not read. They belong to the catch-up batch.

No commit of the range changes a file of this feature. The net diff from
`fa1a92378` to `54a74441f` has no change in `server/host/bitwarden-*.ts`,
`server/vault-store.ts`, `server/vault/`, `server/bot-logins.ts`,
`server/routes/logins.ts` or the UI files of section 5. A text search of
the net diff of the other cited files finds no changed line with
"bitwarden", "vault", "logins" or "bw://". Section 5 problems: none. The writer of this
update read the net diff of the files that the commits of this update
cover, and found these facts:

1. `server/zip-archive.ts`: `cfe0dc167` makes the synchronous readers
   `listZipSync` and `readZipMemberSync` read again after a short read
   (`server/zip-archive.ts:39-49`, `:151-176`, `:179-200`). The download of
   `bw` does not use them. It uses `readZipDirectory` and
   `extractZipMember` (`server/host/bitwarden-cli.ts:12`, `:81`, `:83`).
   So section 3.1 does not change.
2. `server/index.ts`: on the private port of the desktop, the message of
   the "Sign in with Boat" store is read before the hand-off of a login
   (`boatSignInHost.receive(message) || ... || botLogins.receiveHandoff(...)`,
   `server/index.ts:1480`). The hand-off itself does not change.

**Lines that moved.** The old line is at the commit of its section
(`42f86aefd`, or `fa1a92378` in the section "Changes up to `fa1a92378`").
The new line is at `54a74441f`. A move from `42f86aefd` can include the
unread commits of the gap.

1. `server/index.ts:14977-14982` (section "Changes up to `fa1a92378`", a
   disconnect that throws gets 500) is now `:14935-14940`.
2. `server/index.ts:744` (the header, sections 3.9 and 8.2) is now `:746`.
   `:7784` and `:9674` (sections 2.6, 3.14 and 8.2) are now `:7778` and
   `:9653`. `:8147` and `:9954` (section 3.12) are now `:8139` and `:9933`.
   `:11670` (section 3.13) is now `:11641`. `:1477` (section 9) is now
   `:1480`.
3. `src/locales/en.json` (section 5): `:2205` is now `:2261`,
   `:4105-4112` is now `:4173-4180`, `:4129-4130` is now `:4197-4198`, and
   `:11778-11808` is now `:11960-11990`. In that block each line moves by
   182: `:11781`, `:11784`, `:11785`, `:11788`, `:11789`, `:11794`,
   `:11795`, `:11798`, `:11801`, `:11802` and `:11803` are now `:11963`,
   `:11966`, `:11967`, `:11970`, `:11971`, `:11976`, `:11977`, `:11980`,
   `:11983`, `:11984` and `:11985`.
7. `announcements/releases.json:743`, `:395` and `:357` (section 3.15)
   are now `:912`, `:564` and `:526`.
8. `docs/cloud-pro.md:1120` does not move.

**Not verified in this range.**

- `server/zip-archive.ts` changed before `fa1a92378` too, and the file has
  a new shape. Its cites of section 3.1 (`:58-61`, `:84-89`, `:133-155` at
  `42f86aefd`) were not mapped line by line. At `54a74441f` the limit of
  entries is at `:133`, the check of a plain member at `:106-108`, and the
  write of a new file only (`wx`) at `:234` and `:240`. Whether the rules
  of section 3.1 are all the same was not checked.
- The other ranges of `server/index.ts` in section 2.5 were not mapped.
- `server/host/mcp-servers-host.ts`, `server/system-prompt.ts` and
  `server/request-auth.ts` were not read. The range changes them, and no
  commit in the lists of this update covers them. So their cites in this
  file (sections 2.6, 3.12, 3.14, 4.5, 7 and 8.2) are not checked at
  `54a74441f`.
- The commits from `42f86aefd` to `238f2c67e` (the catch-up batch).

## Changes up to `26a102f16` (v0.1.195)

This section reads the range from `eb9059671` (the tag v0.1.193) to
`26a102f16` (2026-12-05, the tag v0.1.195). Each line number in this
section is at `26a102f16`, unless it has another commit as a prefix. One
commit of the range touches the Vault: `eb04a1f6c` ("Calmer steps to
connect 1Password and Bitwarden", in v0.1.195). The reader read its
backend part completely. Its UI part (the dialogs of Settings → Vault) was
not read.

**No backend file of Bitwarden changes in the range.** The net diff from
`eb9059671` to `26a102f16` has no change in `server/host/bitwarden-vault.ts`,
`server/host/bitwarden-secrets-api.ts` or `server/vault-store.ts`. For
Bitwarden, the commit changes only the dialog. The release note says: "Each
dialog starts with three short promises and two numbered steps, with the
details behind How this works."

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A new route checks a pasted 1Password key before the save. It lists the vaults that the key reads, keeps nothing and reads no item | `eb04a1f6c` | v0.1.195 | `server/routes/logins.ts:167-180`; `server/onepassword.ts:312-319`; `server/bot-logins.ts:189` | none (1Password, point 1) |
| Each refusal of a 1Password key has a fixed `code`, so the window words it in the person's language | `eb04a1f6c` | v0.1.195 | `shared/logins.ts:73-83`; `server/onepassword.ts:199`, `:228-232` | none (point 1) |

1. **The 1Password key check** (`eb04a1f6c`). This file covers Bitwarden,
   but section 7 compares it with 1Password. 1Password now has a check
   before the save, as the Bitwarden vault provider has (section 3.3).
   - `POST /api/logins/1password/check` and the save route
     `POST /api/logins/1password` share one handler
     (`server/routes/logins.ts:167`).
   - First a shape check, with no call to 1Password
     (`onePasswordKeyShape`, `shared/logins.ts:78-83`):
     1. an empty key gives `empty`;
     2. a key that does not start with `ops_` gives `wrong-kind`;
     3. a key with white space, or longer than 8,192 characters, gives
        `incomplete`.
     The answer is 400 with the text and the `code`
     (`server/routes/logins.ts:170-171`).
   - The check route then calls `reach`. It connects with the key, lists
     the vault titles, sorts them and keeps nothing
     (`server/onepassword.ts:312-319`). An empty list gives 400 with
     `code: "no-vaults"` and the text "1Password accepted this token, but
     it cannot read any vault. A service account's vaults cannot be
     changed later: make a new service account in 1Password, give it one
     vault, and paste its token here." (`:199`;
     `server/routes/logins.ts:175`). Else the answer is `{vaults}` (`:176`).
   - Any other failure gives 400 with a code from `onePasswordKeyProblem`
     (`server/onepassword.ts:228-232`; `server/routes/logins.ts:177-180`).
     The codes are `empty`, `wrong-kind`, `incomplete`, `refused`,
     `no-vaults`, `rate-limited`, `cant-connect`, `unavailable` and
     `unreadable` (`shared/logins.ts:74`).
   - The save route gets the same shape check and codes. It does not call
     `reach`, so it still saves a key that reads no vault
     (`server/routes/logins.ts:173`, derived). The dialog calls the check
     first (the release note), but the reader did not read the dialog.
   - Problems of section 5: none. Bitwarden keeps its own check of section
     3.3.
2. **Other changes in cited files.** `server/request-auth.ts` adds client
   rules for other features, and `server/system-prompt.ts` changes lines
   from 322 to 339. Neither change names the Vault, `logins` or `bw://`.
   `server/cloud-team-admin.ts` changes only the type of an engine sign-in
   (`:55`).
3. **Lines that moved.** The citations of the section "Changes up to
   `fa1a92378`" in `server/bot-logins.ts` and `server/routes/logins.ts`
   are the same at `eb9059671`: no commit changes these files from
   `fa1a92378` to `eb9059671`. At `26a102f16`:

   | File | Old (at `fa1a92378`) | At `26a102f16` |
   |---|---|---|
   | `server/bot-logins.ts` | `:128-131`, `:218`, `:223-224`, `:224`, `:225`, `:230`, `:242`, `:245` | `:128-131`, `:219`, `:224-225`, `:225`, `:226`, `:231`, `:243`, `:246` |
   | `server/routes/logins.ts` | `:58`, `:80`, `:84-85`, `:177`, `:179`, `:181-182`, `:182`, `:230`, `:236-239` | `:61`, `:83`, `:87-88`, `:187`, `:189`, `:191-192`, `:192`, `:240`, `:246-249` |

   In the other files, a line at `eb9059671` moves so:
   - `shared/logins.ts`: from 73, 12 higher.
   - `server/onepassword.ts`: from 199 to 225, 2 higher; from 226 to 302,
     8 higher; from 303, 18 higher.
   - `server/system-prompt.ts`: from 340, 4 higher. A line from 1 to 321
     does not move.
   - `server/request-auth.ts`: from 25 to 282, 4 higher; from 442 to 787,
     23 higher.
   - `server/cloud-team-admin.ts` does not move.

   The citations at `42f86aefd` in sections 2 to 9 were not mapped,
   because the gap from `42f86aefd` to `238f2c67e` is not read.

## Changes up to `68e42e6e61` (v0.1.198)

This section reads two commits of the range from `2bd09a761d` (the tag
v0.1.197) to `68e42e6e61` (2026-12-06, the tag v0.1.198). Each line number
in this section is at `68e42e6e61`. Three readers read the diffs, and the
lead checked the key lines again in the code. `changelog.md` has no row
for v0.1.198 yet, so no release text is quoted.

| Change | Commit | File and line | Sections it changes |
|---|---|---|---|
| A held value carries the bots that may use it. The mask of a text uses only the values of the bot whose text it is | `6a5d8a1370` | `server/vault-store.ts:590-602`, `:639`, `:655-703`; `shared/redact.ts:151-157` | 3.9, the table of section 2.6, section 4 |
| A linked value (1Password, Bitwarden) is held for the bots of its item | `6a5d8a1370` | `server/index.ts:749`; `server/bot-logins.ts:146`, `:155`, `:162`; `server/vault/providers.ts:42` | 3.9 items 1 and 2 |
| A filled password, TOTP key and code are held for the bots of the login | `6a5d8a1370` | `server/login-fill.ts:839`, `:855-856` | 3.8 "A login fill" |
| A login can fill a sign-in form in an embedded frame, step by step | `ac9d63cf90` | `server/login-fill.ts:615-634`, `:551-553`, `:565-569`; `server/browser/login-frames.ts:53-75` | 3.8 |
| The hold of page scripts covers the whole tab while an embedded frame can keep a secret | `ac9d63cf90` | `server/browser-secret-hold.ts:9-10`, `:37-65` | 3.8 |
| `fill_login` for one turn (no research file cited this file before) | both | `server/host/fill-login-turn.ts:45-116` | 3.8 |

1. **The mask for each bot** (`6a5d8a1370`). The commit message gives the
   reason: "A login kept to some bots had its password masked in every
   bot's text, so another bot that wrote the same word had it replaced in
   its reply, digest and tool output even though it could not use that
   login."
   - **Who may use a value.** The mask reads the same field as the fill
     access: `bots` on each saved login and saved secret (`"all"` or a list
     of bot ids). There is no separate table for the mask. The test is
     `visibleTo(bots, botId)` = `!botId || loginUsableBy({ bots },
     baseBotId(botId))` (`server/vault-store.ts:639`,
     `shared/logins.ts:208-211`). `baseBotId` reads a room or member memory
     layer id as its base bot (`server/audience.ts:76-80`).
   - **The values of one bot.** `secretValuesFor(botId?)` replaces
     `secretValues()` (`server/vault-store.ts:590-602`). A login password,
     a TOTP key and a saved secret go into the list only when `visibleTo`
     is true (`:596`, `:600`). These values go into the list for every bot:
     each saved GitHub token, the 1Password token, the Bitwarden client
     secret and master password, and the Bitwarden Secrets access token
     (`:595`, `:597-599`). `secretValues()` stays, as `secretValuesFor()`
     with no bot id (`:604-607`).
   - **Held values.** `HeldSecrets.filled` is now a map from the value to
     its bots (`:643`). `remember(value, kind, bots = "all")` (`:655`): a
     caller that gives no bots holds the value for every bot. A value that
     is filled again gets the union of the old and the new bots (`widen`,
     `:640`, `:665-668`). A code keeps its old bots only while the old
     entry is still live (`:658-661`), so an expired code does not bring
     back its old bots (test `server/vault-store.test.ts:510-518`). The
     limits do not change: 4 characters at least, 500 filled values with
     the oldest out first, a code for 5 minutes (`:614-616`, `:670`).
   - **The bots of a held value do not follow the login.** A held value
     keeps the bots of the moment when it was held, for the life of the
     process (`:665-672`). A later change of `bots` does not change them.
     Only a new hold adds bots. For a saved local login this does no harm,
     because its stored password is also in `secretValuesFor` with the
     current `bots` (`:596`). For a value of a linked manager, and for an
     e-mailed code, the held copy is the only copy (item 2). So a bot that
     gets the item later sees that value as written until the next read.
     This is derived from the code.
   - **The cache.** There is one list of value forms for each viewer
     (`botId`, or `""` for no bot id), 32 viewers at most, first in first
     out (`FORMS_CACHE_LIMIT`, `:617`, `:679-687`). A list is built again
     when the store version or the version of the filled values changes
     (`:681`). The store version goes up at each read of the file and each
     write (`:245`, `:278`), so a change of `bots` applies at the next
     scrub.
   - **Browser mates.** Bots that use the same named browser profile mask
     the values of each other. The reason in the code: "Bots that share a
     bot's browser read the pages each other filled or typed on"
     (`shared/redact.ts:142-143`). `scrubHeldSecrets(text, botId)` runs
     each scrubber once for the bot and once for each mate (`:153-155`).
     The mates come from `browserMatesOf(store.bots, baseBotId(botId))`
     (`server/index.ts:2740`). The `guest` profile has no mates
     (`shared/browser-mates.ts:3-6`).
   - **What a bot that is not allowed sees.** It sees the value as it is
     written. The tests state this: `server/vault-store.test.ts:459-479`,
     `:494-508`, `:520-530`. With no bot id, every value is masked
     (`shared/redact.ts:153`).
   - The full list of the places that pass a bot id, and the risks of the
     new rule, are in `file-modes-atomic-writes-redaction.md`, section
     "Changes up to `68e42e6e61` (v0.1.198)".
2. **Linked values** (`6a5d8a1370`). `BotLogins` now gets `(value, bots) =>
   heldSecrets.remember(value, "password", bots)` (`server/index.ts:749`).
   Each read of a linked secret holds the value for `use.secret.bots`
   (`server/bot-logins.ts:146`, `:155`, `:162`). Each fill candidate of a
   linked login gets the bots of the login (`server/vault/providers.ts:42`)
   and the id of the bot that fills (`server/bot-logins.ts:112`, `:115`). A
   code that `bw://x/totp` reads is still held as a "password" for the life
   of the process (`server/bot-logins.ts:146`).
3. **A login fill holds its values for the bots of the login**
   (`6a5d8a1370`). The fill holds the code (`server/login-fill.ts:839`) and
   the password and the TOTP key (`:855-856`) with `this.login.bots`. A
   sign-in with no saved login (only an e-mail address) has no `bots`
   (`:486-487`), so its e-mailed code is held for every bot
   (`server/vault-store.ts:655`). The text of the outcome is scrubbed for
   the bot that fills and its browser mates (`server/login-fill.ts:584`).
4. **A sign-in in an embedded frame** (`ac9d63cf90`). The bot browser is
   "not planned" for us, so this records only the rules of the Vault. The
   CDP code in `server/browser/cdp/` was not read.
   - **When the fill looks in frames.** Only when the top document shows
     no user name box, no password box, no code box and no CAPTCHA, at
     step 0 or after the chosen frame went away (`server/login-fill.ts:648`).
     When the top page shows a visible `iframe` or `frame`, step 0 waits up
     to 10 s for it (`FRAME_WAIT_MS`, `:104`, `:652`).
   - **The rule that chooses the frame that gets a secret:**
     1. The top page must pass the origin check of the login first
        (`server/login-fill.ts:477-479`). The candidates come from the host
        of the top page (`:453`). So a page of another site that embeds the
        login's site gets no fill.
     2. `findFrame` reads the frames in the order of the driver
        (`:615-634`). It skips a frame unless its parent is the top
        (`parentId === null`) or a frame that passed, and unless the URL of
        the frame passes `loginOriginCheck` (`:620`, `:551-553`). So each
        ancestor frame must match the login too (test
        `server/login-fill.test.ts:360-367`).
     3. The match is `loginMatchesHost`: one of the sign-in hosts of the
        login, or any host of its registrable site when `exactHost` is
        false (`shared/logins.ts:176-179`, `:142-145`). The page must be
        https, or http on a loopback name (`:183-190`). So a frame on any
        subdomain of the site can get the password (test
        `server/login-fill.test.ts:155-166`: top `app.example.com`, frame
        `accounts.example.com`). A vault-provider login has `exactHost`
        false (section 3.8). (Changed by v0.1.200: a Bitwarden candidate
        has `exactHost` false only when a base-domain URI matched. Else a
        frame must be on the host of the top page, and `acceptsPage` also
        checks its address. See the section "Changes up to `3597bf62b6`",
        items 2 and 3.)
     4. Each script into a frame runs only when `globalThis.origin` and
        `location.origin` both equal the origin of the frame URL that was
        listed (`server/login-fill.ts:567-568`). A sandboxed frame (origin
        `"null"`) or a document whose origin changed gets nothing (tests
        `server/login-fill.test.ts:347-358`).
     5. The frame stays bound only while its document loader, its parent,
        the origin of the top document and the loader of each ancestor do
        not change (`server/browser/login-frames.ts:53-58`). When it is not
        bound, a script gives null and a click fails with "The login frame
        moved." (`:63-75`).
     6. Only frames whose owner element is visible and has a size are
        listed, 32 at most (`server/browser/login-frames.ts:12`, `:15-25`).
     7. A frame that replaces the chosen frame is checked again from rule 1
        (`server/login-fill.ts:643-650`, test
        `server/login-fill.test.ts:213-242`).
   - **How a secret goes into a frame.** In the top document, the field
     gets the focus by script and the value goes in as typed text
     (`server/login-fill.ts:823-830`). In a frame, the value is in the text
     of the script `WRITE_FRAME_FIELD`, which sets the field and fires
     `input` and `change` (`:283-294`, `:817-822`). The code comment gives
     the reason: "Chromium's Input.insertText follows focus without a DOM
     node ID. Keep embedded secrets bound to the marked field." (`:283`).
     The first line of the file changed from "in-page scripts carry no
     secret" to "Values go through private browser input" (`:1`). That the
     script runs in a world that page scripts cannot see is said only by a
     doc comment (`:39`). See "Not verified" below.
   - **The steps.** One run has a budget of 25 s, longer by the wait for an
     e-mailed code (`:105`, `:893-896`), and 3 submits at most (`:109`).
     The secrets are read only when a step shows a password or code box
     (`:852-857`). A step with only a user name reads no secret. New in this
     commit:
     - After a submit of the user name, a usable password box on the same
       document counts as the next step (`passwordReady`, `:331`, `:926`).
     - Text such as "Loading" or "please wait" is a wait, not an alert
       (`:127`, `:160`, `:165-166`).
     - When a field moved or was reset, the run clears what it typed and,
       one time for each step, finds the fields again for up to 1.5 s
       (`:718-733`).
     - A frame submit clicks the marked control, else presses Enter when
       the field has the focus (`:942-950`). One wait of 8 s follows. A
       frame with no change gives "unconfirmed" (`:965`).
   - **The secrets in memory.** One call reads the secrets one time and
     keeps them for all its steps (`:853`). The call sets them to null and
     closes the frame connection when it ends (`:679-682`). Nothing is kept
     between two `fill_login` calls.
   - **The clear.** For each frame that got a secret, the run runs
     `CLEAR_SECRETS` (`:588-602`). A frame whose clear did not answer stays
     in the list, unless the frame is gone (`:592`). A run now clears the
     frames also after a success (`:604-608`). The failure text says "The
     password was cleared from the page." only when the clear worked
     (`:610-613`).
5. **The hold of page scripts after a frame fill** (`ac9d63cf90`).
   - The hold of a frame fill has `wholeTab: true` and always a `clear`
     (`server/login-fill.ts:800-812`). Its URL is the URL of the top page.
   - A `wholeTab` hold refuses page scripts in its tab at every URL
     (`server/browser-secret-hold.ts:59-60`). The reason in the code: "An
     embedded document can survive a change in the tab's displayed URL."
     (`:9`).
   - After 60 s the clear runs in the lane of the browser. When it ran, the
     hold ends (`:42`). When it did not run, a `wholeTab` hold tries again
     each 1 s, 30 times at most (`:16-18`, `:43`). Then it logs one line and
     sets `wholeTab` to false (`:44-49`). From then, the hold refuses
     scripts only on the URL of the fill, and no clear runs again. A hold
     with a clear has no end in time (`:58`, `:63`).
   - The commit message gives the reason for the limit: "A whole-tab hold
     retried its clear every second without limit, reaching into the
     browser each time while the tab stayed refused."
   - **Open risk.** When the clear never runs, an embedded frame keeps the
     password in its field. After about 90 s the hold goes by the top URL
     only. When the top URL then changes and the frame stays, page scripts
     are allowed again (test `server/browser-secret-hold.test.ts:69-82`).
     A script runs in the main document (`server/browser/login-frames.ts:111`).
     So it can read the field only when the frame has the same origin as
     the top page. A frame on another subdomain is another origin. This is
     derived, not tested.
6. **`fill_login` for one turn** (`server/host/fill-login-turn.ts`, 119
   lines). Its first line: "fill_login for one turn: filled by the server
   as one browser action, answered with a status in words, never a value."
   (`:1`).
   1. The `email` argument is trimmed and cut to 320 characters (`:78`).
   2. When the place of the conversation is not the browser, `elsewhere`
      answers (`:79`, `:47-67`). The security comment: "on a screen the
      server cannot prove which site a focused box belongs to, so a secret
      is never typed there" (`:46`). All its answers have `ok: false`:
      - the browser is off or cannot be used (`:52-57`).
      - the bot has no saved logins and gave no e-mail address (`:58-61`).
      - the run cannot move to the browser (`:62-64`).
      - else the conversation moves to the browser of the bot, and the bot
        must end the turn and call `fill_login` there (`:65-66`).
   3. The browser is off: "The built-in browser is off for you here, so
      fill_login has nothing to fill. Call request_sign_in instead."
      (`:81-83`).
   4. No browser engine: "The browser is not available on this computer
      right now. Call request_sign_in instead." (`:84-85`).
   5. The turn claims the resource `browser:<session>`. When another
      conversation has it: "Another conversation is using this browser.
      Wait until it finishes, then call fill_login again." (`:87-89`).
   6. The user name is cut to 512 characters (`:90`).
   7. `withSecretInput` runs `fillLogin` with `botId: bot.id`, and with the
      candidates and sites of this bot only (`:92-105`).
   8. A success with a login id marks the login as used (`:106`). A run
      that wants a mailbox shows a Connect card for Gmail, or adds a line
      (`:69-73`, `:107`).
   9. The bot gets only `ok` and `text` (`:108`). The hold, the host, the
      filled fields and the login id stay on the server.
   10. Errors: when the person controls the browser, "The person is using
       this browser right now. Wait for them to hand it back, then call
       fill_login again." (`:110-111`). Else the message of the error,
       masked for this bot (`redactSecretsInText(reason, bot.id)`, `:114`).
   - All refusals of the fill are free text, not typed values
     (`server/login-fill.ts:692-767`).
7. **Problems of section 5 of `changelog.md`.** The theme is "A secret or
   an access right in the wrong place".
   - The mask now follows the access of each bot, as the accounts did in
     v0.1.178 and v0.1.181. But a value of a login that a bot may not use
     is now kept as written in that bot's text, and this text goes to disk
     and to the logs. Before, every saved value was masked in all text.
     `file-modes-atomic-writes-redaction.md` has the details.
   - The frame rule is a guard of this theme. It needs the top page, the
     frame and each ancestor to match the login, it refuses an opaque
     origin, and it checks that the document did not change. But it also
     lets a password go into a frame on any host of the site.
8. **Claims of this file that change.**

   | Section | Old claim | Now |
   |---|---|---|
   | 3.8 "A login fill" | the fill registers the password and the TOTP key as "password", and the code as "code" (`server/login-fill.ts:665`, `:679-682`) | `server/login-fill.ts:839` (code) and `:855-856` (password and TOTP key), each with the bots of the login |
   | 3.9 item 1 | `hold = (value) => heldSecrets.remember(value, "password")` (`server/index.ts:744`) | `(value, bots) => heldSecrets.remember(value, "password", bots)` (`server/index.ts:749`) |
   | 3.9 item 2 | `server/bot-logins.ts:145`, `:154`, `:161` | `:146`, `:155`, `:162`, with `use.secret.bots` |
   | 3.9 item 3 | a "password" goes into a set of at most 500 (`server/vault-store.ts:629-639`) | a map from the value to its bots, 500 at most (`server/vault-store.ts:655-673`) |
   | 3.9 item 4 | `secretValues()` masks the stored credentials (`:575-585`) | `secretValuesFor(botId?)` (`:590-602`). The stored credentials stay masked for every bot |
   | Section 2.6 table, "Masking" | `server/vault-store.ts:588-593`, `:630-639` | `:614-616`, `:655-673`, only for the bots that may use the value |
   | "Changes up to `fa1a92378`": masking reads the store on each scrub (`:655-657`, `:589-590`) | | still true, once for each viewer (the bot and each mate), at `:675-677`, `:592-593` |
   | Glossary `fill_login`: "types a saved password" | | in an embedded frame, a script sets the password (`server/login-fill.ts:817-822`) |

9. **Lines that moved** from `26a102f16` to `68e42e6e61`, for the cited
   files that the two commits change:
   - `server/vault-store.ts`: from line 14, +1. From 590, +3. From 600,
     +8. From 604, +9. From 608, +10. From 628, +14. From 647, +21. From
     664, +22. From 676, +23.
   - `server/bot-logins.ts`: from 68, +1. From 112, +1.
   - `server/index.ts`: from 717, +1. From 868, -1. From 921 to 2671, -2.
     From 2672, 0. From 7489, -1. From 7502, -2. From 7669, -1. These
     moves include the commits of v0.1.196 and v0.1.197.
   - `server/login-fill.ts` grows from 758 to 969 lines. The table above
     gives its new cited lines.
   - `server/host/secret-cards.ts` and `server/vault/providers.ts`: the
     lines do not move.
10. **Files read for this update.** Completely, at `68e42e6e61`:
    `server/login-fill.ts` (969 lines), `server/host/fill-login-turn.ts`
    (119), `server/browser-secret-hold.ts` (75), `server/redact.ts` (48),
    `shared/browser-mates.ts` (6). In ranges: `server/vault-store.ts`
    (704 lines: 11-16, 60-160, 190-290, 585-704),
    `server/browser/login-frames.ts` (142 lines: only the frame rule,
    12-125), `shared/logins.ts` (130-215), `shared/redact.ts` (100-180),
    `server/bot-logins.ts` (the diff), `server/index.ts` (the lines named),
    `server/login-fill.test.ts` (1-400, 520-543 of 744),
    `server/browser-secret-hold.test.ts` (41-82 of 114). The diffs of
    both commits were read completely.
11. **Not verified.**
    - That the frame script, which has the password in its text, runs in
      an isolated world that page scripts cannot see
      (`server/login-fill.ts:39`, `server/browser/login-frames.ts:66`).
      `server/browser/cdp/evaluate.ts` was not read.
    - Whether the CDP layer logs or records the text of a frame script.
    - Whether `agent_browser_eval` can read the field of a same-origin
      frame after the hold falls back to the URL.
    - Whether the `bots` of a linked secret include the grants of the
      1Password vault and item (`server/vault-store.ts:80-83`).
    - `gone` is also true when the parent of a frame changed
      (`server/browser/login-frames.ts:55`). Then `clear` drops the frame
      from its list with no clear (`server/login-fill.ts:592-594`). Whether
      the old document can still hold the value was not checked.

## 2. Files read completely

Each reader read its files at `42f86aefd`. A range means that only those
lines were read.

### 2.1 The download and the runner (reader cli-download)

| Path | Lines | Read |
|---|---|---|
| `server/host/bitwarden-cli.ts` | 132 | all |
| `server/host/bitwarden-cli.test.ts` | 90 | all |
| `server/testing/fake-bw.ts` | 68 | all |
| `server/testing/fake-bw-process.ts` | 23 | all |
| `scripts/testing/no-bitwarden-dependency.test.ts` | 24 | all |
| `server/perf/disk-categories.ts` | 324 | all |
| `server/perf/disk-categories.test.ts` | 113 | all |
| `docs/bitwarden.md` | 118 | all |
| `server/browser/chrome/install.ts` | 164 | 55-110 |
| `server/zip-archive.ts` | 202 | 28-160 |
| `server/workspace-backup.ts` | - | 30-37 |

### 2.2 The vault provider and the references (reader vault-references)

| Path | Lines | Read |
|---|---|---|
| `server/host/bitwarden-vault.ts` | 403 | all |
| `server/host/bitwarden-vault.test.ts` | 155 | all |
| `server/vault/providers.ts` | 87 | all |
| `server/bot-logins.ts` | 250 | all |
| `server/bot-logins.test.ts` | 149 | all |
| `server/routes/logins.ts` | 266 | all |
| `shared/logins.ts` | 211 | all |
| `server/vault-store.ts` | 667 | all |
| `server/vault/mcp-keys.ts` | 146 | all |
| `server/host/secret-cards.ts` | 692 | 229-238, 270-340, 610-692 |
| `server/host/mcp-servers-host.ts` | - | 100-152, 196-225 |
| `server/login-fill.ts` | - | 665, 679-682 |
| `shared/vault.ts` | - | 30-49 |

### 2.3 Secrets Manager (reader secrets-manager)

| Path | Lines | Read |
|---|---|---|
| `server/host/bitwarden-secrets-api.ts` | 195 | all |
| `server/host/bitwarden-secrets.ts` | 269 | all |
| `server/host/bitwarden-secrets.test.ts` | 415 | all |
| `server/testing/fake-bws.ts` | 79 | all |
| `server/vault/choices.ts` | 66 | all |
| `server/vault/mcp-keys.ts` | 146 | all |
| `server/routes/vault.ts` | 106 | all |
| `server/vault/providers.ts` | 87 | all |

### 2.4 The UI (reader ui)

| Path | Lines | Read |
|---|---|---|
| `src/components/BitwardenConnection.tsx` | 106 | all |
| `src/components/BitwardenSecretsConnection.tsx` | 96 | all |
| `src/components/VaultSettings.tsx` | 467 | all |
| `src/components/VaultSettings.test.ts` | 463 | all |
| `src/lib/logins.ts` | 109 | all |
| `src/lib/vault.ts` | 78 | all |
| `src/lib/server-error.ts` | 20 | all |
| `src/locales/en.json` | 12334 | 2205, 4105-4112, 4129-4130, 11778-11808 |
| `src/state/api.ts` | - | 1-90 |

### 2.5 The wiring, the team cloud and the history (reader team-callers-history)

| Path | Lines | Read |
|---|---|---|
| `server/cloud-team-bitwarden.e2e.test.ts` | 114 | all |
| `server/cloud-team-onepassword.e2e.test.ts` | 120 | all, for comparison |
| `server/host/team-vault-report.ts` | 35 | all |
| `server/host/team-vault-report.test.ts` | 44 | all |
| `server/cloud-team-admin.ts` | 109 | all |
| `scripts/testing/cloud-send-fixture.ts` | 634 | all |
| `server/system-prompt.ts` | 349 | all |
| `server/host/vault-readers.ts` | 27 | all |
| `server/index.ts` | 15217 | 440-460, 615-630, 725-760, 950, 1462-1492, 2917-2947, 7781-7787, 8132-8162, 9674, 9939-9969, 11360-11390, 11440-11495, 11655-11685, 12023-12053, 12142-12172, 12211-12241 |
| `docs/team-cloud.md` | 1143 | 75-115, 270-300 |
| `docs/cloud-pro.md` | 2786 | 1105-1135 |
| `announcements/releases.json` | 1277 | 284, 320-400, 733-750 |
| `scripts/ci-scope.mjs` | 567 | 1-115, 160-224 |

The reader also read `git log` of the feature files (25 commits).

### 2.6 Claims that the lead checked against the code

The lead read these lines again at `42f86aefd`:

| Claim | Lines |
|---|---|
| Every vault-provider item has `bots: "all"` | `server/host/bitwarden-vault.ts:1-4`, `:335`, `:344` |
| A `bw://` name that two items share resolves to nothing. With no field, a login gives its password | `server/host/bitwarden-vault.ts:350-365` |
| `bw://x/totp` gives the current code, `password` and `username` give the login fields | `server/host/bitwarden-vault.ts:139-150` |
| `load` keeps the message of an error that is not a `BitwardenProblem` | `server/host/bitwarden-vault.ts:255-260` |
| `refreshedAt` changes only on success. `fresh` refreshes when the list is older than 10 minutes | `server/host/bitwarden-vault.ts:205-208`, `:250-259` |
| A refresh at start is not awaited | `server/host/bitwarden-vault.ts:392-403` |
| The vault file keeps the server, the API key and the master password | `server/vault-store.ts:70-80` |
| An unreadable vault file reads as empty. The setter writes the whole file (changed after v0.1.187: the write now refuses, `server/vault-store.ts:262-267` at `fa1a92378`) | `server/vault-store.ts:219-240`, `:513-521` |
| Masking: 4 characters at least, 500 values at most, a code for 5 minutes | `server/vault-store.ts:588-593`, `:630-639` |
| The pinned version, five pins, the 10-minute download, the 60 s call, the 32 MiB output | `server/host/bitwarden-cli.ts:14-29` |
| A file at the install path counts as installed | `server/host/bitwarden-cli.ts:57-58` |
| The child environment and the result mapping | `server/host/bitwarden-cli.ts:94-127` |
| The user doc says the tool gets only `PATH` and `SystemRoot` | `docs/bitwarden.md:22-24` |
| HMAC before decrypt. The access-token form | `server/host/bitwarden-secrets-api.ts:44-80` |
| 20 s for each request, 100 ids for each batch, a 404 batch read in halves | `server/host/bitwarden-secrets-api.ts:35-38`, `:120-135` |
| A `bws://` reference also finds a login secret, and its `read` skips the site check | `server/host/bitwarden-secrets.ts:155-181`, `:233-256` |
| `fresh` waits for all managers. `linkedSecret` calls `hold` before it returns | `server/bot-logins.ts:100-103`, `:139-165` |
| Names before references. A reference only for a bot that may use it | `server/vault/providers.ts:66-87` |
| The MCP cache: 5 minutes fresh, 15 minutes kept | `server/vault/mcp-keys.ts:11-16`, `:49-62`, `:116-131` |
| A turn awaits `prepare`, and `prepare` awaits `warm` for each server in turn | `server/index.ts:7784`, `:9674`, `server/host/mcp-servers-host.ts:205-211` |
| A read error goes to the bot with its message | `server/host/secret-cards.ts:632-650` |
| The team doc says Bitwarden has "the same rules" as 1Password | `docs/team-cloud.md:92-104` |
| A route that no client rule names needs the admin scope | `server/request-auth.ts:539-546` |
| The form clears the secret fields after a success, a Cancel or a close, never after a failed connect | `src/components/BitwardenConnection.tsx:28-45` |
| An unknown linked provider gets the label of 1Password | `src/components/VaultSettings.tsx:24-34` |
| The client helpers set no time limit | `src/lib/logins.ts:28-40` |

`git diff --stat fcce0b6de 42f86aefd` shows no change in
`server/vault-store.ts`, `server/vault/mcp-keys.ts`,
`server/host/secret-cards.ts`, `server/routes/vault.ts`,
`server/vault/providers.ts`, `server/bot-logins.ts` and
`server/host/vault-readers.ts`. So the lines that the finished files cite in
these files are still correct.

## 3. How it works

### 3.1 Get the `bw` tool: the pinned download

`installBitwardenCli` (`server/host/bitwarden-cli.ts:53-65`) and `install`
(`:67-92`) put the tool on the computer.

1. Take the pin of this platform. The version is `2026.10.1` (`:14`). Five
   pins exist: macOS arm64 and x64, Linux x64 and arm64, Windows x64
   (`:19-25`). Each pin has the asset name, the byte count, the SHA-256 and
   the file name (`bw`, or `bw.exe` on Windows) (`:16`).
2. No pin (for example Windows on Arm): reject with the typed error
   `BitwardenCliUnavailable`, "Bitwarden publishes none for <platform>
   <arch>" (`:31-33`, `:56`).
3. The path is `<data>/tools/bitwarden/<version>/bw` (`:39-41`). If a file
   is at that path, use it at once (`:58`). The server does not check its
   hash again.
4. One install for each path at a time: a second caller gets the running
   promise (`:51`, `:59-64`). This holds in one process only.
5. Make the version folder with mode 0700. Delete `.part` files in it that
   are older than 10 minutes. A crashed install left them (`:68-73`).
6. Name the archive and the staged file with a random 6-byte tag
   (`:74-76`).
7. Download the zip from
   `https://github.com/bitwarden/clients/releases/download/cli-v<version>/<asset>-<version>.zip`
   (`:35-37`). The shared `downloadArchive` (`server/browser/chrome/install.ts`)
   does these checks:
   - a declared `content-length` that is not the pinned size fails before
     the first byte (`install.ts:77-78`).
   - more bytes than the pin fail at once, and fewer bytes fail at the end
     (`install.ts:84`, `:96`).
   - one 10-minute timer stops the whole fetch (`bitwarden-cli.ts:27`,
     `install.ts:68-70`, `:91`).
   - the part file has mode 0600 (`install.ts:79`).
8. A SHA-256 that is not the pinned one fails: "the download failed its
   SHA-256 check; nothing was installed" (`bitwarden-cli.ts:80`).
9. Read the zip with the project's own reader: at most 4 entries, no
   encrypted or zip64 member, a new file only (`:81`,
   `server/zip-archive.ts:58-61`, `:84-89`, `:133-155`). Take the member
   whose name is the file name. None: "the archive did not hold the tool"
   (`bitwarden-cli.ts:82`).
10. Write the member to the staged file with mode 0700, then rename it to
    the final path (`:83-84`). A half-written tool is never at the final
    path.
11. Wrap any error in `BitwardenCliUnavailable`. Its text is "Bitwarden's
    command line tool could not be set up on this computer (<reason>). Try
    again in a few minutes." (`:44-48`, `:86-87`). Always delete the archive
    and the staged file (`:88-91`).

Limits and edge cases:

- Two server processes on one data folder both download. The random tag
  keeps their part files apart (`:74-76`).
- Nothing deletes the folder of an old version. Each version change leaves
  about 40 MB (a grep finds no code that removes `tools/bitwarden/<old>`).
  The cloud doc gives 46 MB for `tools/bitwarden` (`docs/cloud-pro.md:1120`).
- The end-to-end fixture writes a fake `bw` at the install path. It works
  only because a file at the path counts as installed
  (`scripts/testing/cloud-send-fixture.ts:156-166`).

### 3.2 Run one `bw` call

`bitwardenRunner` (`server/host/bitwarden-cli.ts:103-121`) makes the `run`
function that the vault provider uses.

1. Wait for `executable()`, which is the install of section 3.1 (`:105`,
   `server/host/bitwarden-vault.ts:398`). The first call waits for the
   download (up to 10 minutes) before its own time limit starts. A failed
   install rejects here.
2. Make the tool's settings folder with mode 0700 (`:106`).
3. Start the tool with `execFile` and an argument array, with no shell
   (`:108`).
4. Build the child environment from nothing (`:109-112`):
   - `PATH` of the server.
   - `NODE_EXTRA_CA_CERTS`, `SSL_CERT_FILE` and `SSL_CERT_DIR` when they
     are set, so a self-hosted server behind a private certificate
     authority connects (`:98-100`, `:123-127`).
   - `SystemRoot` on Windows.
   - `HOME` and `BITWARDENCLI_APPDATA_DIR` set to the settings folder.
   - `BW_NOINTERACTION=true` and an empty `NODE_OPTIONS`;
   - last, the secrets of this call: `BW_CLIENTID`, `BW_CLIENTSECRET`,
     `BW_PASSWORD` or `BW_SESSION` (`:95-96`).
5. Limits: 60 s by default, 32 MiB of output, `windowsHide` (`:28-29`,
   `:113`). No caller gives another time limit.
6. Map the result (`:114-118`):
   - a missing tool (`ENOENT`) gives code 127.
   - an error with no numeric code gives code 1.
   - `timedOut` is true for any kill, so an output overflow also counts as
     a time-out (not verified, section 9).
7. The promise always resolves after the tool was found (`:107-119`).

The user doc says that the tool gets only `PATH` and `SystemRoot` of the
server environment (`docs/bitwarden.md:22-24`). That is out of date: the
code also passes the three trust variables (added in commit `35a67d447`,
v0.1.178) and sets four more (`bitwarden-cli.ts:110-111`).

### 3.3 Connect the vault provider: the check before save

1. The admin opens Settings → Vault and fills the form (section 5.1).
2. The client sends `POST /api/logins/bitwarden` with `serverUrl`,
   `clientId`, `clientSecret` and `password` (`src/lib/logins.ts:29-31`).
3. The route reads at most 16 384 bytes of JSON
   (`server/routes/logins.ts:179`). `parseBitwardenCredentials` checks each
   field and gives 400 with a fixed sentence for the first bad one
   (`:53-63`, `:180`):
   - `serverUrl`: an `https:` address with no user, password, query or
     fragment, at most 2048 characters. Trailing slashes go
     (`server/host/bitwarden-vault.ts:96-105`).
   - `clientId`: `user.` and 1-100 word characters or dashes. An
     `organization.` id is refused (`server/routes/logins.ts:58`,
     `server/host/bitwarden-vault.test.ts:89`).
   - `clientSecret`: 1-256 characters, no white space (`routes/logins.ts:59`).
   - `password`: not trimmed, 1-1024 characters (`:60-61`).
4. `connect` runs `bitwarden.refresh(credentials)`
   (`server/bot-logins.ts:223-224`). With a candidate, `load` drops the
   session and unlocks with a sign-out first, then syncs and lists
   (`server/host/bitwarden-vault.ts:229-237`).
5. Any problem throws to the route, and nothing is kept
   (`bitwarden-vault.ts:257`). The route answers 400 with the message
   (`routes/logins.ts:182`).
6. Only after all of that succeeds, `store.setBitwardenCredentials` writes
   the credentials (`server/bot-logins.ts:218`, `:225`).
7. The answer is the status: connected, server host, account e-mail, item
   count (`bitwarden-vault.ts:184-191`).

Error texts are fixed. `bitwardenProblem` maps the tool's output, in this
order (`bitwarden-vault.ts:72-85`):

1. time-out: "did not answer in time", class `cant-connect`;
2. code 127: the tool is missing, `unavailable`;
3. "invalid master password": `refused`;
4. "client_id or client_secret" or "invalid_client": `refused`;
5. "vault is locked", "not logged in", "unauthenticated": `unreadable`, and
   a new unlock may help (`relock`).
6. a line that is only "Not found": `unreadable`, the item is gone.
7. "too many requests", "rate limit", "429": `rate-limited`;
8. network words (ECONNREFUSED, ENOTFOUND, certificate): "could not reach
   <host>", `cant-connect`;
9. else "could not be read", `unreadable`.

The match is on the English text of `bw`. A new `bw` version with other
words falls to case 9.

Edge case: `load` wraps an error that is not a `BitwardenProblem` with that
error's own message (`bitwarden-vault.ts:256`). A `JSON.parse` error on the
output of `bw list items` (`:236`) can reach the route answer and the status
this way.

### 3.4 Unlock, and one call with the session

`unlock` and `unlockNow` (`server/host/bitwarden-vault.ts:263-296`):

1. Callers share one unlock that runs, unless the caller asks for a new
   sign-in (`:265-270`).
2. `bw status`. A failure or a time-out throws (`:274-275`).
3. The tool is "elsewhere" when its server is not the saved one, or when
   this process signed in another `client_id` (`:277-278`).
4. If it is signed in and (a new sign-in is asked, or elsewhere): `bw
   logout`. Its result is not checked (`:279-283`).
5. If it is signed out: `bw config server <url>`, then `bw login --apikey`
   with `BW_CLIENTID` and `BW_CLIENTSECRET` in the environment (`:285-286`).
6. `bw unlock --passwordenv BW_PASSWORD --raw` with the master password in
   the environment. The output is the session key. An empty key throws
   (`:289-290`).
7. Keep the session key with the server and `client_id` it belongs to
   (`:291`).
8. `bw status` with `BW_SESSION` gives the account e-mail (`:293-294`).

One unlock can make up to 6 `bw` calls in a row, each with 60 s.

`call` (`:303-313`) runs one command with `BW_SESSION`. A session of other
credentials causes an unlock first (`:306`). On a `relock` problem, it drops
the session and tries one more time (`:310-311`).

### 3.5 Refresh and the item list of the vault provider

1. `refresh()` with no candidate shares a refresh that runs (`:198-203`).
2. `fresh()` refreshes only when the list was never read or is older than
   10 minutes (`:16`, `:205-208`).
3. `load` (`:229-261`):
   1. No credentials: clear the cache and answer "not connected".
   2. Force `bw sync` (`:234`).
   3. `bw list items`, parse the JSON. Keep only logins (type 1) and secure
      notes (type 2) with a string id, at most 1000 (`:19-22`, `:236-237`).
      Cards and identities are dropped. Each value in this answer is
      dropped at once (`:235`).
   4. Each item gets an entry with no value: id, name, type, the names of
      custom fields, the main custom field and a flag for each built-in
      field (`:34-44`, `:120-134`). Custom fields of type 0 to 2 count, at
      most 20. A custom field with a built-in name is not listed (`:121-125`).
   5. The main field: none for a secure note with text, else the first
      hidden field, else the first custom field (`:127-129`).
   6. Each login with a password becomes one login place for each site of
      its URIs, with `exactHost: false` (`:243-248`). (Changed by
      v0.1.200: the place comes from the match mode of each URI, and
      `exactHost` is false only for a base-domain URI. See the section
      "Changes up to `3597bf62b6`", item 2.) A login with a
      password and no `http`/`https` URI makes no place. It goes into the
      set `unplaced` and is listed as a secret (changed after v0.1.187,
      `:254-260`, `:363-367` at `fa1a92378`).
   7. Sort, store, set `refreshedAt`, clear the error (`:250-253`).
4. On error: with a candidate, throw. Else keep the old list and store the
   error (`:255-260`). `refreshedAt` does not change, so the next `fresh()`
   tries a full refresh again. No hold-down exists.
5. At start, a server with saved credentials starts one refresh and does
   not wait for it (`:401`).

A secret is "listed" when it is a secure note with text, or an item with a
main field (`:136-137`). A login with no custom field is only a login place.
(Changed after v0.1.187: a login with a password, no site and no custom
field is listed too, and its name reads its password, `server/host/bitwarden-vault.ts:140-145`,
`:363-367` at `fa1a92378`.)

`bw sync` runs before a value read at most once each 60 s (`:17-18`,
`:315-319`). Two reads at the same moment can both run it, because no
promise is shared there.

### 3.6 A `bw://` reference becomes a value

1. Parse `bw://<item>[/<field>]` after a trim. Neither part may hold `/`,
   `?` or `#` (`server/host/bitwarden-vault.ts:87-93`). An item name with a
   `/` can be named only by its id.
2. `resolve` uses the cached list only. It does no I/O (`:350-365`):
   1. Not connected, or no parse: null.
   2. Match the item id first. If no id matches, match the name with no
      case and no outer spaces (`:356-357`).
   3. Not exactly one item: null (`:358`). Two items with one name resolve
      to nothing, with no reason.
   4. The field: the given one, else `password` for a login and `notes`
      for a note (`:360`).
   5. A built-in field (`password`, `username`, `totp`, `notes`) wins over
      a custom field of the same name. It resolves only if the item has it
      (`:24`, `:361-362`).
   6. Else a custom field by name, with no case (`:363-364`).
3. `read(itemId, field)` (`:367-380`) runs `bw get item <id>` after a sync
   (`:321-330`), then `valueOf` (`:139-150`):
   - no field: the note text, or the main custom field. For a login with no
     main field, the login password (changed after v0.1.187, `:140-145` at
     `fa1a92378`). Only a login with no web address reaches this case,
     because only it is listed with no main field. An item with a main
     field never falls back to the password (`:142` at `fa1a92378`).
   - `password`, `username`, `notes`: the built-in value.
   - `totp`: the current 6-digit code made from the key. The key itself is
     not returned on this path.
   - else the first custom field of that name.
4. A login place read (the login fill) returns the password and the TOTP
   **key** (`:368-373`).
5. An empty value gives an empty answer. A "Not found" gives null. Other
   problems throw (`:327-328`, `:371`, `:376`, `:379`).

Because `resolve` reads the cache, a new item in Bitwarden resolves only
after the next refresh.

**The reach of a reference.** A `bw://` reference reads the password, the
username and the current one-time code of a Login (`:142-147`). The team
test hands out `bw://GitHub/password` and `bw://i-github/username` with no
card (`server/cloud-team-bitwarden.e2e.test.ts:82`). For 1Password, a
reference never reaches a Login's fields
(`server/cloud-team-onepassword.e2e.test.ts:84-86`, `docs/team-cloud.md:97`).
The team doc still says that Bitwarden has "the same rules"
(`docs/team-cloud.md:100`). So a bot can get a website password as a
reference and use it outside `fill_login`.

### 3.7 Secrets Manager

**The access token** (`parseAccessToken`,
`server/host/bitwarden-secrets-api.ts:51-59`):

1. A string of at most 1024 characters, with exactly one `:`.
2. The head is `0.<uuid>.<client secret>`. The version must be `0`, and the
   secret must have no white space.
3. The seed is base64 of exactly 16 bytes.
4. HKDF-SHA256 with the salt `bitwarden-accesstoken` and the info
   `sm-access-token` makes 64 bytes. The first 32 are the AES key, the last
   32 the MAC key (`:44-48`).

**The server** (`secretsServer`, `:61-65`): an address in the fixed list
(`https://vault.bitwarden.com`, `https://vault.bitwarden.eu`,
`shared/logins.ts:111`) uses `https://identity.<host>` and
`https://api.<host>`. Any other address is self-hosted, with `/identity` and
`/api` under it.

**Decrypt** (`decryptEncString`, `:67-80`):

1. Only type 2: `2.<iv>|<data>|<mac>`.
2. Check the shape: iv 16 bytes, data a multiple of 16, mac 32 bytes.
3. Check HMAC-SHA256 over iv and data with `timingSafeEqual`.
4. Only then decrypt with AES-256-CBC. Each failure is `unreadable`.

**Sign-in** (`:152-176`):

1. Use a live session. Share a sign-in that runs.
2. `POST <identity>/connect/token` with `client_credentials`,
   `scope=api.secrets`, the id and the secret in the form body
   (`:161-162`).
3. 400 or 401: `refused` (`:163`).
4. Read the organization id from the `organization` claim of the JWT, with
   no signature check (`:84-91`).
5. Decrypt `encrypted_payload` with the token key. A failure is `refused`:
   a token with a changed seed signs in but opens nothing (`:167-170`).
6. The organization key must be 64 bytes (`:171-172`).
7. Keep the bearer, the end time minus 60 s, the organization id and the
   key, in memory only (`:38`, `:173-175`).

**One request** (`:141-150`, `:178-194`): a 20 s time limit (`:35`, `:180`),
no redirects (`:107`), one retry after a 401. 429 is `rate-limited`, 401 and
403 are `refused`, 5xx and any throw are `cant-connect`, other answers are
`unreadable`. An error carries only its kind, never the server answer
(`:21-29`).

**The list and the values** (`:111-139`):

- `GET <api>/organizations/<org>/secrets` gives ids and encrypted names. It
  has no paging and no size limit. One name that does not decrypt fails the
  whole list (`:82`, `:112-118`).
- `POST <api>/secrets/get-by-ids` in batches of 100, one after another. A
  batch with one gone id gives 404, and the client reads each half again
  (`:36`, `:120-135`).

**The catalog** (`server/host/bitwarden-secrets.ts:161-181`):

1. List all names.
2. Read the values of the first 1000 secrets only to read their notes, then
   drop the values (`:15-16`, `:165-166`).
3. A note line `url:` or `site:`, with optional `username:` and `totp:`,
   makes the secret a login (`:18-19`, `:51-68`). Its login id is
   `bitwarden-secrets:<id>:<site>:<url-encoded username>` (`:177`).
4. Each secret is an entry, logins too (`:171`).

**Connect** (`:120-134`): raise the generation, read the catalog of the
candidate, and throw on error with nothing saved. If a connect or a clear
came meanwhile, throw. Then call `save` (which is
`setBitwardenSecretsCredentials`, `server/bot-logins.ts:242`), then publish
the catalog.

**Refresh** (`:112-118`, `:190-203`): a shared refresh. A result is kept
only if the generation and the saved credentials did not change. A failed
refresh keeps the old list. `fresh()` refreshes after 10 minutes
(`:136-139`). At start, one refresh runs and is not awaited (`:264-269`).

**`bws://` references** (`:45-49`, `:233-241`): `bws://<id or name>`, with
no `/`, `?` or `#`. Match the id (only the reference is lower-cased), else
the name with no case. Exactly one match, else null. Two names that differ
only in case both fail.

**Read** (`:243-256`):

- A login id: read the secret, parse its note again, and give the password
  and the TOTP key only if the note still names the same username and a
  host of the same site (`:244-251`).
- A plain id: give the value of any known entry (`:252-255`).

`resolve` searches all entries, logins too (`:237`). `read` of the plain id
skips the site and username check. So **a `bws://` reference to a login's
secret reads its password with no site check**. No test covers this.

**Disconnect** (`clear`, `:141-150`): raise the generation, drop the client,
the bearer, the organization key and the lists.

### 3.8 A bot uses a linked secret

The provider interface (`server/vault/providers.ts:16-30`) has `id`,
`label`, `fresh()`, `items()` (never a value), `read(itemId, field?)`,
`markUsed` and an optional `resolve(reference)`.

**By name or reference: `request_credential`**
(`server/host/secret-cards.ts:629-655`):

1. Look for a saved Vault secret of that name first (`:636`). No wait.
2. Else call `botLogins.linkedSecret(label, botId)` (`:640`):
   1. `await this.fresh()`: every manager's `fresh()` together, with
      `Promise.all` (`server/bot-logins.ts:101-103`, `:141`).
   2. `findLinkedSecret` (`server/vault/providers.ts:66-80`):
      - make a key of the name: NFKC, lower case, each run of other
        characters one space (`shared/vault.ts:30-32`).
      - for each manager in the order 1Password, vault provider, Secrets
        Manager (`server/bot-logins.ts:78`), for each secret this bot may
        use, compare the key with each name and "<name> <field>". The
        first match wins, with no warning (`providers.ts:68-73`).
      - only if no name matches: ask each manager's `resolve`. Use the
        result only if this bot may use it (`:74-78`).
   3. `readLinkedSecret`: read now. No value throws "<name> is no longer in
      <label>, or has no value there." Then mark it used (`providers.ts:82-87`).
   4. `this.hold(value)`: register the value for masking (`bot-logins.ts:145`).
   5. Make the linked id: `linked-` and the first 32 hex of SHA-256 of
      `<secret id>\0<field>` (`:15`, `:146`).
   6. Keep the use in `referenced` under that id (`:147`). This map is in
      memory, has no limit and is lost at a restart (`:69`).
3. A read error gives 502 with "<label> is in a linked password manager,
   but it could not be read: <message>" (`secret-cards.ts:641-642`).
4. The value is handed over as a file (`vault.mintFile`) or a one-use
   reference (`vault.mintRef`), with the linked id (`:648`). No card shows.
   → bot-box.md.
5. No match in any manager: a card asks the person (status 201,
   `server/cloud-team-bitwarden.e2e.test.ts:88`).

**"Use a saved one" on a card** (`server/host/secret-cards.ts:274-321`): the
card offers linked secrets by name. `fittingChoices` keeps at most 5 names
that share a word with the asked label (`server/vault/choices.ts:7-29`). A
pick calls `linkedSecret` and then `handOver` (`secret-cards.ts:294`,
`:314`). → bot-box.md. The sign-in card offers only the local Vault logins
(`choices.ts:36`, `:50`).

**An MCP server key** (`server/vault/mcp-keys.ts`):

1. The pointer `vault:linked-<32 hex>` can be in an MCP server of
   `config.json` (`:11-14`). The server must have a grant for that id in
   the Vault file (`:55`, `:120`).
2. Before a turn, a Test or a start check, `warm` runs (`:116-131`):
   - return at once if each linked value was read less than 5 minutes ago
     (`:15`, `:121`).
   - else `await linked.fresh()` (that is `botLogins.fresh()`) and ignore
     its error (`:122`).
   - read each stale id one after another with `byId(id).read()`, and keep
     `{ value, at }` in a map in memory (`:123-127`). Not found or an error
     drops the entry (`:128-129`).
3. `linkedById` (`server/bot-logins.ts:152-165`) finds the id in
   `referenced`, else in the listed secrets. Its `read` calls `hold` before
   it returns.
4. `resolve` is synchronous. A linked id not granted or not found is
   "removed", a bot not allowed is "kept", a value kept less than 15
   minutes is used, else "unread" (`mcp-keys.ts:16`, `:54-62`).
5. The value goes into the environment or the headers of the MCP server.
   → bot-box.md.

So a linked value lives in memory for up to 15 minutes, though the provider
files say a value is "never kept" (`server/host/bitwarden-vault.ts:2`,
`server/host/bitwarden-secrets.ts:2-3`). A value removed in Bitwarden still
works for an MCP server for that time. After a restart, an id that only a
reference reached is not in `referenced`, and the MCP server reports "its
key is no longer in the Vault" (`mcp-keys.ts:45`, `:57-58`).

**A login fill** (`server/vault/providers.ts:40-49`): a candidate for the
page host calls `provider.read(login.id)` when the fill runs. The fill
registers the password and the TOTP key as "password", and the typed code
as "code" (`server/login-fill.ts:665`, `:679-682`). A vault-provider login
fills on any host of its site, because `exactHost` is false
(`server/host/bitwarden-vault.ts:246`, `shared/logins.ts:162-167`). The
URI match setting of Bitwarden is not read. (Changed by v0.1.200: a
Bitwarden login now fills only where one of its saved URIs matches the page
address, with the match mode of that URI. Only 1Password and Secrets
Manager still fill on any host of the site. See the section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)", items 1 to 3.)

### 3.9 Masking of a linked value

Changed in v0.1.198: each held value now carries the bots that may use
it. See the section "Changes up to `68e42e6e61` (v0.1.198)", items 1 to 3.

1. `BotLogins` gets `hold = (value) => heldSecrets.remember(value,
   "password")` (`server/index.ts:744`).
2. Each read path calls `hold` before it returns the value
   (`server/bot-logins.ts:145`, `:154`, `:161`). The test checks it
   (`server/bot-logins.test.ts:142`).
3. `remember` (`server/vault-store.ts:629-639`):
   - a "code" is kept 5 minutes (`:592`, `:631-633`).
   - a "password" of 4 characters or more goes into a set of at most 500.
     When the set is full, the oldest value goes (`:591`, `:593`,
     `:635-638`).
4. `secretValues()` also masks the stored credentials: the client secret,
   the master password and the access token (`:575-585`). The `client_id`
   and the session key are not in that list.

Gaps: a value of less than 4 characters is never masked. A busy server can
drop an old linked value from the set. A code read by `bw://x/totp` is held
as a "password" for the life of the process, not as a 5-minute code.

### 3.10 The stored credentials, and the write-only key store

**Where they are.** Both providers keep their credentials in the Vault
file `<data>/logins.json.enc`, with its key in `<data>/logins-key` beside it
(`server/vault-store.ts:18-19`, `:199-201`):

- `bitwarden`: `serverUrl`, `clientId`, `clientSecret`, `password` (the
  master password) and `connectedAt` (`:75-76`).
- `bitwardenSecrets`: `serverUrl`, `accessToken`, `connectedAt` (`:77-78`).

The values are plain text inside the encrypted JSON. Who reads both files
gets the whole Bitwarden account. The vault provider has no grant field.
1Password has `onePasswordGrants` and `onePasswordItemGrants` (`:79-82`).

**How this relates to the write-only key store.** The write-only key store
of [`write-only-secrets.md`](write-only-secrets.md) is `config.json` and the
desktop file `credentials.bin`. The password-manager credentials are not
there (a grep of `electron/` and `server/config.ts` for "bitwarden" finds
nothing). They follow the same write-only rule in another file:

- a route answers only a status with flags and counts
  (`shared/logins.ts:73-91`, `server/routes/logins.ts:1`).
- the UI never gets them back (`src/lib/vault.ts:6`).

The only link back to `config.json` is the MCP pointer
`vault:linked-<32 hex>` of section 3.8. The values of the managers are
never written to a file by this code. They are read at use
(`server/vault/providers.ts:1-2`).

**A failed read, then a write.** This is the problem "A file written over
after a failed read" (section 8.1). At `42f86aefd` the store wrote over the
file. After v0.1.187 it refuses the write. The lines of the changed steps
are at `fa1a92378`. The section "Changes up to `fa1a92378`" has the detail.

1. The store reads the file and keeps a cache only when the read succeeds.
   A read that fails is not cached, so the next call reads the file again
   (changed after v0.1.187, `server/vault-store.ts:221-246`).
2. A missing or bad key, a damaged file or a field that fails the schema
   gives empty data and the warning "the saved logins file could not be
   opened; nothing is written over it until it is repaired" (changed after
   v0.1.187, `:226-237`). The store keeps the name of the file that failed
   (`:195-196`, `:233`, `:255`).
3. While that stands, `setBitwardenCredentials` and each other write throw
   before they write. The bytes on disk stay (changed after v0.1.187,
   `:262-267`). At `42f86aefd` the setter wrote the whole file from the
   empty cache with only its own field (`:518-521` at `42f86aefd`). Then
   the old logins, saved secrets, the 1Password token, the grants, the MCP
   key grants and the GitHub tokens were gone.
4. The Bitwarden trap: after the failed read, `bitwardenCredentials()` is
   null (`:513-516` at `42f86aefd`), so the vault provider shows "not
   connected" with no error (`server/host/bitwarden-vault.ts:184-186` at
   `42f86aefd`). The admin connects again. That connect now runs the full
   check against Bitwarden and then fails at the save with 400 and the text
   of the store (changed after v0.1.187, `server/bot-logins.ts:224-225`,
   `server/routes/logins.ts:181-182`). At `42f86aefd` it was the write that
   erased the rest of the Vault.
5. A missing `logins-key` beside an existing file: the read fails, and the
   write refuses before `key(true)` can make a new key (changed after
   v0.1.187, `server/vault-store.ts:226-228`, `:265-272`). At `42f86aefd`
   the write made a new key (`:206-217` at `42f86aefd`).

The Secrets Manager provider writes no file itself. Its `save` goes
through the same store, so the same refusal applies to it (changed after
v0.1.187).

### 3.11 Disconnect

- Vault provider: the route clears the saved credentials first, then signs
  the tool out and deletes the settings folder
  `<data>/tools/bitwarden/account`, which holds the encrypted copy of the
  vault (`server/bot-logins.ts:229-233`,
  `server/host/bitwarden-vault.ts:210-227`, `bitwarden-cli.ts:129-132`).
  The logout error is ignored.
- Secrets Manager: clear the saved token first, then the cache
  (`server/bot-logins.ts:244-248`).
- A connect also runs `logout` first when another account was signed in
  (`server/host/bitwarden-vault.test.ts:147`).

### 3.12 The bot prompt

1. `secretNamesFor(botId, reader)` joins the Vault names for the turn's
   reader and each linked secret name the bot may use
   (`server/bot-logins.ts:128-131`). The linked names are filtered by bot
   only, not by reader.
2. `secretsPrompt` names each manager that has `resolve` and an item the
   bot may use (`:134-137`).
3. `savedSecretsPrompt` (`server/system-prompt.ts:162-183`):
   - control characters and white space become one space, and each name is
     cut to 80 characters (`:163`, `:173`).
   - one name for each name key, JSON-quoted, with " (ref only)" when so
     (`:174-175`).
   - at most 40 names, then "and N more" (`:162`, `:178-179`).
   - one clause for each reference form: "a Bitwarden reference
     (bw://item/field)", "a Bitwarden Secrets Manager reference
     (bws://secret)" (`:166-167`, `:180-181`).
   - the sentence: "Secrets in the Vault you may use: <names>. To use one,
     call request_credential with its name as the label: <product> hands it
     over at once with no card, and you never see the value." (`:182`).
4. With no names, the text is empty, and the reference clause is not given
   either (`:177`).

The prompt is built from stored data, not from model output. But a
Bitwarden item name is text from the outside account. It gets less
cleaning than the text of a person (`:18-28`) or a folder name (`:237`): no
removal of bidi marks, and no "names, not instructions" note.

The direct turn and the room turn use the reader of the thread
(`server/index.ts:8147`, `:9954`). The prompt preview uses `TEAM_READER`
(`:2932`). `secretsPrompt` reads the cache and does not wait.

### 3.13 The team cloud

- Only an admin connects, refreshes or disconnects. A route that no client
  rule names needs the admin scope (`server/request-auth.ts:539-546`), and
  a grep finds no client rule for `/api/logins`. The Secrets Manager test
  checks it (`server/host/bitwarden-secrets.test.ts:357-360`).
- In a member's private chat and in the shared chat, names and `bw://`
  references are handed over with no card
  (`server/cloud-team-bitwarden.e2e.test.ts:80-90`).
- A member gets `bitwarden: { connected: false }` and no items
  (`server/routes/vault.ts:54-57`), and 403 on connect, refresh, disconnect
  and the delete of a login (`cloud-team-bitwarden.e2e.test.ts:92-100`).
  The 1Password test also checks `GET /api/logins`
  (`cloud-team-onepassword.e2e.test.ts:98`). The Bitwarden test does not.
- The admin report (`server/host/team-vault-report.ts:14-35`) has a
  Bitwarden row with the server host as its label and a fixed failure
  class (`:30-33`). The row kinds are only `1password` and `bitwarden`
  (`server/cloud-team-admin.ts:37-40`). Secrets Manager has no row.
  `status()` and `failure()` are synchronous, so the report never waits
  (`server/index.ts:11670`).
- A member's own default bot: the lines above do not stop it from getting
  a Bitwarden item. No test covers it (section 9).

### 3.14 What waits for what

- **Start:** no wait. Both providers start one refresh with `void`
  (`server/host/bitwarden-vault.ts:401`,
  `server/host/bitwarden-secrets.ts:267`).
- **The prompt and the admin report:** no wait. They read the cache.
- **`request_credential` with a name that is not saved:** waits for
  `fresh()` of all managers together (`server/bot-logins.ts:101-103`,
  `:141`). A list older than 10 minutes makes a full refresh. So a slow
  Bitwarden delays a 1Password name, and even the card for a name that no
  manager has.
- **A login fill:** `candidates` also waits for `fresh()` first
  (`server/bot-logins.ts:106-107`), also for the person's own saved logins.
- **Turn start:** a direct turn and a room turn await
  `mcpServersHost.prepare(bot)` (`server/index.ts:7784`, `:9674`).
  `prepare` awaits `warm` for each enabled MCP server in turn
  (`server/host/mcp-servers-host.ts:205-211`). This waits only for a server
  with a linked pointer that was not read in the last 5 minutes
  (`server/vault/mcp-keys.ts:120-121`). Then it waits for `fresh()` of all
  managers, even when the pointer is a 1Password item.
- **Each `bw` call:** 60 s at most. One unlock: up to 6 calls. The first
  call: the download (10 minutes) plus 60 s.
- **Each Secrets Manager request:** 20 s. A refresh of more than 1000
  secrets is at least 12 requests in a row, more with a 401 retry or 404
  halves. No deadline covers the whole refresh.
- **After a failure:** no hold-down. Each `fresh()` tries again while
  Bitwarden is down (section 3.5).

### 3.15 How the feature grew

From `git log` of the feature files (25 commits):

1. `6c7bcb02e` (2026-11-09, v0.1.151): "linked password managers behind one
   provider interface", and secret names in the prompt.
2. `09805bb19` (2026-11-17, v0.1.167): "Bitwarden in the Vault: logins and
   secrets through the open-source CLI". 35 files, +1477/-52. The release
   note: "Bitwarden in the Vault: logins and secrets through Bitwarden,
   alongside 1Password." (`announcements/releases.json:743`).
3. `7fec80461` (2026-11-21, v0.1.177): Secrets Manager as a Vault source
   and a login fill source. The same day, three fixes: a login fills only
   for the username its note still names, a refresh after a reconnect
   reads the new connection, the login id names its username
   (`e5330c39c`, `fa5048ba5`, `7bc565f84`). The release note: "Bitwarden
   Secrets Manager can be a Vault and sign-in source."
   (`releases.json:395`).
4. `35a67d447` (2026-11-23, v0.1.178): pass the trust variables to `bw`.
   The release note: "Bitwarden: a self-hosted Vaultwarden with a private
   certificate authority connects." (`releases.json:357`).

No other entry of `announcements/releases.json` names Bitwarden or
Secrets Manager (a grep of the whole file).

## 4. The data

### 4.1 Credentials and status (`shared/logins.ts`)

| Type | Fields | Lines |
|---|---|---|
| `BitwardenCredentials` | `serverUrl`, `clientId`, `clientSecret`, `password`. "Sent once, kept sealed on the server, never sent back." | `:84-91` |
| `BitwardenStatus` | `connected`, `server` (host), `account` (e-mail), `items` (count), `error` (text) | `:73-82` |
| `BitwardenSecretsCredentials` | `serverUrl`, `accessToken` | `:105-108` |
| `BitwardenSecretsStatus` | `connected`, `server`, `items`, `error`. No account | `:93-101` |
| `BITWARDEN_SERVERS` | `https://vault.bitwarden.com`, `https://vault.bitwarden.eu`. Any other address is self-hosted | `:110-111` |
| `LoginSource` | `card`, `settings`, `1password`, `bitwarden`, `bitwarden-secrets`. The last three are read-only | `:12-14` |
| `LoginBots` | `"all"` or a list of bot ids | `:16-17` |

### 4.2 Items in memory

| Shape | Fields | Lines |
|---|---|---|
| `LinkedItem` | a login summary (`kind: "login"`) or a linked secret (`kind: "secret"`) | `server/vault/providers.ts:8` |
| `LinkedValue` | optional `password`, `totp` (key), `value` | `server/vault/providers.ts:10-14` |
| `LinkedSecret` | `id`, `name`, `fields` (other field names), `source: "linked"`, `provider`, `bots`, `readOnly: true`, `lastUsedAt` | `shared/vault.ts:36-49` |
| `ItemEntry` (vault provider) | item id, name, type, custom field names, main field, a flag for each built-in field. No value | `server/host/bitwarden-vault.ts:34-44` |
| `LoginEntry` (vault provider) | id, item id, site, hosts, username, `hasTotp` | `server/host/bitwarden-vault.ts:46` |
| Secrets Manager entry | secret id, name, `login` flag | `server/host/bitwarden-secrets.ts:171` |
| Secrets Manager session | bearer, end time, organization id, organization key | `server/host/bitwarden-secrets-api.ts:95`, `:173-175` |

The session key, the item lists, the last-used times and the map
`referenced` are in memory only. A restart loses them.

### 4.3 Identifiers

| Id | Form | Lines |
|---|---|---|
| Vault-provider secret | `bitwarden:<item id>` | `server/host/bitwarden-vault.ts:15`, `:334` |
| Vault-provider login | `bitwarden:<item id>:<site>` | `server/host/bitwarden-vault.ts:246` |
| Secrets Manager secret | `bitwarden-secrets:<secret id>` | `server/host/bitwarden-secrets.ts:13`, `:217` |
| Secrets Manager login | `bitwarden-secrets:<secret id>:<site>:<url-encoded username>` | `server/host/bitwarden-secrets.ts:177` |
| Linked id | `linked-` + 32 hex of SHA-256 of `<secret id>\0<field>` | `server/bot-logins.ts:15`, `:146` |
| MCP pointer | `vault:linked-<32 hex>` | `server/vault/mcp-keys.ts:11-14` |

`PATCH` or `DELETE` of `/api/logins/<id>` for a `bitwarden:` or
`bitwarden-secrets:` id gives 409 "This login is in Bitwarden. Change or
remove it there." (`server/routes/logins.ts:236-239`, `:108`).

### 4.4 On disk

| Path | What | Class in the storage report |
|---|---|---|
| `<data>/logins.json.enc` | the Vault file with both credential sets | `settings`, precious (`server/perf/disk-categories.ts:156-165`) |
| `<data>/logins-key` | its key, 64 hex, mode 0600 | first-level file |
| `<data>/tools/bitwarden/<version>/bw` | the tool | `engine_clis`, rebuildable (`:28`, `:187`) |
| `<data>/tools/bitwarden/account` | the tool's settings and the encrypted copy of the vault | `settings`, precious (`:13-14`, `:187`) |

No backup or move carries `tools/` (`server/workspace-backup.ts:34-35`,
`docs/bitwarden.md:30-31`). The `account` folder is really a cache: a
sign-in with the stored credentials makes it again. But the storage report
calls it precious.

### 4.5 Limits

| Limit | Value | Lines |
|---|---|---|
| `bw` version | `2026.10.1` | `server/host/bitwarden-cli.ts:14` |
| Download time | 10 minutes | `:27` |
| One `bw` call | 60 s | `:28` |
| `bw` output | 32 MiB | `:29` |
| Zip entries | 4 | `:81` |
| Vault-provider items | 1000, logins and secure notes only | `server/host/bitwarden-vault.ts:19-22` |
| Custom fields of one item | 20 | `:20` |
| List age before a refresh | 10 minutes | `:16`, `server/host/bitwarden-secrets.ts:14` |
| `bw sync` before a read | once each 60 s | `server/host/bitwarden-vault.ts:17-18` |
| Server address | 2048 characters, `https:` | `:96-105` |
| `clientSecret` / master password | 256 / 1024 characters | `server/routes/logins.ts:59-61` |
| Connect body | 16 384 bytes | `:179` |
| Access token | 1024 characters, version 0 | `server/host/bitwarden-secrets-api.ts:52-56` |
| One Secrets Manager request | 20 s | `:35` |
| Ids in one value batch | 100 | `:36` |
| Secrets read for notes | 1000 | `server/host/bitwarden-secrets.ts:16` |
| Hosts of one login | 20 | `:17` |
| MCP linked value | fresh 5 minutes, kept 15 minutes | `server/vault/mcp-keys.ts:15-16` |
| Masking | 4 characters at least, 500 values, a code for 5 minutes | `server/vault-store.ts:591-593` |
| Names in the prompt | 40, each 80 characters | `server/system-prompt.ts:162-163` |
| Admin report | 500 secrets, 200 bot names for each | `server/host/team-vault-report.ts:9-10` |

## 5. The UI

### 5.1 The vault-provider row (`src/components/BitwardenConnection.tsx`)

- Not connected: "Let bots use logins and secrets from a Bitwarden
  account." and a button "Connect Bitwarden" (`:48`, `:60`,
  `src/locales/en.json:11784`).
- The dialog (`:65-100`):

  | Field | Input | Limit | Line |
  |---|---|---|---|
  | Server | a select: bitwarden.com, bitwarden.eu, "Self-hosted or Vaultwarden" | - | `:75-81` |
  | Server address (self-hosted only) | `type="url"` | 2048 | `:82-87` |
  | client_id | text | 200 | `:88-91` |
  | client_secret | password | 256 | `:92-95` |
  | Master password | password, with a hint | 1024 | `:96-99` |

  All inputs have `autoComplete="off"` and `spellCheck={false}`. The labels
  "client_id" and "client_secret" are literal, not translated (`:88`, `:92`).
- The guide text: use a dedicated account that can see one collection, find
  the API key under Account settings → Security → Keys, and "Bitwarden's
  own command line tool is downloaded from Bitwarden the first time."
  (`en.json:11789`).
- The note: "Kept encrypted on the computer this runs on and never shown
  again. ..." (`en.json:11794`).

The connect flow:

1. Connect is on only when the address, the trimmed id, the trimmed secret
   and the password are not empty. The password is not trimmed (`:40-41`).
2. Submit sends the four fields (`:42-45`). A spinner shows, and the
   inputs are off while busy (`:70`, `:76`, `:85`). No text says that a
   download runs.
3. Success: set the status, clear the id, the secret and the password,
   close the dialog (`:31`, `:36`).
4. Failure: show the server text, or "Bitwarden could not be connected.
   Try again." (`:37`, `en.json:11795`). The typed values stay in the form.
5. Cancel and close also clear the three fields (`:66`, `:68`). Cancel is
   not off while busy, so a connect can go on after the dialog closes. Its
   error then shows under the row (`:64`).
6. A second action while one runs does nothing (`:33`).

The client helpers set no time limit (`src/lib/logins.ts:29-51`,
`src/state/api.ts:46-50`). The server text reaches the form as is, because
no Bitwarden route sends an `errorKey` (`src/lib/server-error.ts:15-19`).

Connected: "Connected as {account} · {count} logins and secrets". The
account falls back to the server, then to "Bitwarden" (`:46-48`,
`en.json:11785`). The buttons "Refresh" and "Disconnect" use the keys of
1Password (`:57`, `:59`, `en.json:4129-4130`). Disconnect acts on one click
(`:58-59`). A later server error shows under the row (`:63`). On a team
cloud a line says: "For the whole team: its bots use it in shared and
private chats. Use a dedicated Bitwarden account that can only see one
collection." (`:62`, `en.json:11788`).

### 5.2 The Secrets Manager row (`src/components/BitwardenSecretsConnection.tsx`)

The same row and dialog, with one secret field: "Access token", password,
1024 characters (`:86-89`, `en.json:11803`). It uses the same server select
(`:73-85`). The token is cleared on success, on Cancel and on close (`:29`,
`:34`, `:64`, `:66`). Connected: "Connected to {server} · {count} logins
and secrets" (`:44-46`, `en.json:11798`). The guide explains the note lines:
a `url:` line, with optional `username:` and `totp:` lines, makes the secret
a login (`en.json:11802`). The team line: "Give the machine account only the
projects bots need." (`en.json:11801`).

### 5.3 The Vault page (`src/components/VaultSettings.tsx`)

- The rows are in the "elsewhere" group in this order: the link to AI and
  app keys, 1Password, Bitwarden, Secrets Manager (`:288-300`).
- A row shows only when the server sends its status (`:295`, `:297`,
  `src/lib/vault.ts:12-14`). A team-cloud member does not see the group
  (`:288`).
- After connect, refresh or disconnect, the page takes the status from the
  answer and loads the whole Vault again (`:296`, `:298`).
- Source labels: "From Bitwarden", "From Bitwarden Secrets Manager"
  (`:24-34`, `en.json:11781-11782`). A linked secret of any other provider
  gets "From 1Password" (`:30`).
- A Bitwarden login or secret has no Change, no Delete and no bot choice
  (`:179-180`, `:218-221`). Only 1Password has an editor of bots for each
  vault and each item (`:355-397`, `:440-444`).
- The page never shows a value, and never a `bw://` or `bws://` reference.
  No file under `src/` has those strings (a grep). They are only in the
  bot prompt.

## 6. The tests

| Test | What it fixes | Lines |
|---|---|---|
| `server/host/bitwarden-cli.test.ts` | the version and the URL, four platforms, no pin for Windows on Arm, the install path and mode, no second download, a flipped byte and a zip with no tool fail and leave nothing, the trust variables pass and a server variable does not, the password only in the environment, code 127 | `:20-89` |
| `server/host/bitwarden-vault.test.ts` | the command order of a connect, no secret in an argument, no value in `items()`, a look-alike host gets no login, reads by name and by `bw://`, the built-in field wins, null for a shared `bw://` name (changed after v0.1.187: a bare name that two logins with no web address share reads the first, `:99-102` at `fa1a92378`), a re-unlock after the session ends, one sync in a minute, the error texts, a lost server keeps the list, logout before a switch, disconnect | `:35-154` |
| `server/bot-logins.test.ts` | linked names after the Vault names, a secret of another bot reads nothing, punctuation folds to spaces, the linked id form, `hold` gets the value, the reference clause only with an item for the bot | `:114-148` |
| `server/host/bitwarden-secrets.test.ts` | token parse (ten bad forms), HKDF, a changed byte or key fails, cloud and self-hosted addresses, connect, login fill, reads by name and `bws://`, a revoked token or changed seed saves nothing, one new sign-in after a bearer ends, 429 keeps the list, stale reads dropped, 404 halves, 1001 secrets, a failed save keeps the old connection, admin scope, a member sees nothing | `:50-414` |
| `src/components/VaultSettings.test.ts` | the connect form, the address field only for self-hosted, two password inputs, the POST body, the master password gone after save, "From Bitwarden · All bots", no buttons on a Bitwarden login, Disconnect sends DELETE, no row when the server has no status | `:269-318` |
| `server/cloud-team-bitwarden.e2e.test.ts` | a wrong master password keeps nothing, names and `bw://` with no card in a private and a shared chat, an unknown item gives a card, no value in answers or logs, member 403, the signed report, disconnect | `:68-114` |
| `server/perf/disk-categories.test.ts` | the class of each `tools/bitwarden` path | `:40-41` |
| `scripts/testing/no-bitwarden-dependency.test.ts` | no `@bitwarden/` package in a manifest, a lock file or an import | `:13-23` |

The fakes: an in-memory `bw` with the real English error texts
(`server/testing/fake-bw.ts:28-65`), the same fake as a process
(`server/testing/fake-bw-process.ts`), and an in-memory Secrets Manager
server (`server/testing/fake-bws.ts`). No test uses the network.

Not tested:

- a real hang of `bw`: the fake's `slow` answers at once
  (`fake-bw.ts:26`).
- the call time limit, the output cap, a size mismatch, an early end of
  the download, the sweep of `.part` files, two installs at once.
- the runner on Windows (`bitwarden-cli.test.ts:56`, `:74`).
- the 1000-item and 20-field limits, a card or identity item.
- a `bws://` reference to a login secret.
- provider order in a name collision, and the wait of `fresh()`;
- Secrets Manager in the UI and on a team cloud.
- a failed connect in the UI, and `client_secret` gone from the page.
- a Bitwarden row in the unit test of the admin report
  (`server/host/team-vault-report.test.ts:14-43`).
- `GET /api/logins` for a member in the Bitwarden e2e test.

## 7. Ours compared

We have no Vault and no password manager yet. `crates/bot-core/src` has
only `lib.rs`. The plan has the parts that this feature stands on:

| The reference | Ours now | Where it goes |
|---|---|---|
| The Vault file and its credentials (`server/vault-store.ts`) | nothing | `bot-core`, a `vault` module after step 6 (settings, redaction, the `Secret` type of P20). The failed-read rule of P22 and P232 |
| The provider interface (`server/vault/providers.ts`) | nothing | `bot-core::vault`, a `VaultProvider` trait with a typed refusal. `bot-core` does no I/O beyond its store (`AGENTS.md`), so the trait is there and the providers are not |
| The `bw` download and runner (`server/host/bitwarden-cli.ts`) | nothing | a crate that does I/O. `bot-engine` has the child-process code of step 9. The choice is P573 |
| The vault provider (`server/host/bitwarden-vault.ts`) | nothing | the same crate, behind the trait |
| The Secrets Manager client (`server/host/bitwarden-secrets-api.ts`, `bitwarden-secrets.ts`) | nothing | the same crate, with `reqwest` of step 5 and permissive crypto crates (HKDF, AES-CBC, HMAC). License check before each crate |
| `BotLogins` and the lookup (`server/bot-logins.ts`) | nothing | `bot-core::vault`, a pure lookup over the trait |
| The prompt text (`server/system-prompt.ts:162-183`) | nothing | `bot-core`, built from stored data only (`AGENTS.md`) |
| The hand-off of a value | nothing | → bot-box.md |
| The UI rows (`src/components/Bitwarden*.tsx`, `VaultSettings.tsx`) | nothing | `bot-desktop`, Settings → Vault |
| Redaction (`server/vault-store.ts:588-667`) | step 6.4 `redact.rs` | `bot-core`, step 6 |

`docs/comparison.md:183` says "Password managers | 1Password SDK; Bitwarden
CLI as a child | `@1password/sdk` | No crate checked; a CLI as a child
works". That row is out of date. The reference project now also has
Secrets Manager through its own HTTP client, and it has a rule that no
Bitwarden package enters the build.

What we can take as it is:

- the check before save (section 3.3).
- secrets only in the environment of the child, never in its arguments,
  and a test with a fake that records any secret in an argument.
- a child environment built from nothing.
- the pinned download with a size check, a SHA-256 check, a part file and
  a rename.
- HMAC before decrypt, no redirect, an error that carries only a kind.
- a generation check so that a stale read is never kept.
- fixed error texts for the person and fixed failure classes for the
  admin report.

## 8. Where we can be better

The main session gives the P-numbers. Each T has a reason. A T that is
better than the reference starts with "Problem in the reference:" and the
problem of section 5 of [`../changelog.md`](../changelog.md), or says that
it is a judgment call.

### 8.1 The problems of `changelog.md` section 5 in this code

| Problem | In this feature | Evidence |
|---|---|---|
| A secret or an access right in the wrong place: credentials in process arguments (v0.1.19) | **No.** Each secret goes in the environment of `bw`, never in its arguments. A test checks it | `server/host/bitwarden-cli.ts:95`, `:111`; `server/host/bitwarden-vault.ts:286`, `:289`, `:307`; `bitwarden-vault.test.ts:40`, `:105` |
| The same, secrets "over a pipe, not the environment" (v0.1.92) | **Partly.** `bw` reads its secrets from its environment by design. The server keeps its own environment out | `bitwarden-cli.ts:109-112` |
| The same, streamed text masked only after the save (v0.1.154) | **Border.** Each linked value is registered before the hand-off. The stream itself is in `chat-ui.md` and `approval-cards.md` | `server/bot-logins.ts:145`, `:154`, `:161` |
| The same, access rights | **Yes.** Every item is for every bot. A reference reaches a Login's password and code. A `bws://` reference skips the site check. After v0.1.187, the bare name of a login with no web address also gives its password | sections 3.6, 3.7, 3.13, and the section "Changes up to `fa1a92378`" |
| A file written over after a failed read (v0.1.103, v0.1.151) | **No longer** (changed after v0.1.187). At `42f86aefd`, yes: the reconnect wrote over the Vault. At `fa1a92378`, each write refuses while a file cannot be opened. The provider still shows "not connected" with no reason | `server/vault-store.ts:228-233`, `:518-521` at `42f86aefd`; `server/vault-store.ts:262-267`, `server/host/bitwarden-vault.ts:191-193` at `fa1a92378` |
| One slow or stuck part blocks all the others (v0.1.114, v0.1.153, v0.1.177, v0.1.178) | **Yes**, on a tool call, a login fill and turn start. Not at start or in the prompt | section 3.14 |
| A turn or a wait that does not end (v0.1.123) | **Partly.** The client has no time limit. The server has 60 s for each call but no deadline for the whole operation | `src/lib/logins.ts:29-51`; `bitwarden-cli.ts:105` |
| Sign-in to an engine, and engine CLIs that change (v0.1.101, v0.1.182) | **Partly.** The version is pinned and checked. The error mapping reads English text, and nothing tests against the real tool | `bitwarden-cli.ts:14`, `:80`; `bitwarden-vault.ts:72-85` |
| State lost at a restart or a crash (v0.1.24, v0.1.165) | **Partly.** An id that only a reference reached is lost, and its MCP server reports the key as removed | `server/bot-logins.ts:69`; `server/vault/mcp-keys.ts:57-58` |

### 8.2 Proposals

**P559. One rule for the reach of a reference, the same for each manager.**
A reference reaches only a secret field. A Login's password, username and
one-time code go only to `fill_login`, never to a bot by reference. A
`bws://` reference to a login secret is refused. One test runs over each
provider.

- Problem in the reference: a bot gets a website password and its current
  one-time code as a value with `bw://GitHub/password` or
  `bw://GitHub/totp` (`server/host/bitwarden-vault.ts:142-147`, `:360`,
  `server/cloud-team-bitwarden.e2e.test.ts:82`,
  `server/host/bitwarden-vault.test.ts:67`, `:70`). It can then use them
  outside the login fill. The same reference for 1Password is refused
  (`server/cloud-team-onepassword.e2e.test.ts:84-86`), and the team doc
  says "the same rules" (`docs/team-cloud.md:97`, `:100`). A `bws://`
  reference reads a login secret's password with no site or username check
  (`server/host/bitwarden-secrets.ts:237-240`, `:252-255`, against `:249`).
  The release problem: "A secret or an access right in the wrong place"
  ("Automations stay within the accounts each bot may use", v0.1.178.
  "each bot reaches only its own AI account's sign-in", v0.1.181).
- Where: `bot-core::vault`, the lookup.

**P560. Bot grants for the items of each manager.** An item of a linked
manager has bots like each Vault item. The default for a new connection is
a choice for the author: all bots (the reference) or none. A member's own
bot is never in a team grant by default.

- Problem in the reference: every Bitwarden and Secrets Manager item is for
  every bot, and the UI has no bot choice for them
  (`server/host/bitwarden-vault.ts:3-4`, `:335`, `:344`;
  `server/host/bitwarden-secrets.ts:3-4`, `:217`, `:227`;
  `src/components/VaultSettings.tsx:218-221`). 1Password has grants for
  each vault and item (`server/bot-logins.ts:195-210`). The release
  problem: "A secret or an access right in the wrong place" (v0.1.178,
  v0.1.181).
- Where: `bot-core::vault` and `bot-desktop`.

**P561. Ask only the manager that holds the secret, with its own deadline and
a hold-down. Turn start never waits for a manager.** A lookup by name uses
the cached lists and refreshes only the manager that matched. A manager that
failed is held down for a period. Turn start uses the last value and
refreshes in the background, or mounts the MCP server as "key not ready".

- Problem in the reference: `fresh()` waits for all managers with
  `Promise.all` (`server/bot-logins.ts:101-103`). A tool call, a login fill
  and turn start wait for it (`:107`, `:141`; `server/index.ts:7784`,
  `:9674`; `server/host/mcp-servers-host.ts:205-211`;
  `server/vault/mcp-keys.ts:122-127`). So a slow Bitwarden holds a
  1Password secret and a turn for minutes. A failed refresh has no
  hold-down, so each call tries again (`server/host/bitwarden-vault.ts:207`,
  `:252`, `:258-259`). The release problem: "One slow or stuck part blocks
  all the others" (v0.1.114, v0.1.153, v0.1.177, v0.1.178).
- Where: `bot-core::vault`.

**P562. A CLI runner with one deadline and a typed result.** One deadline for
install, unlock and read together. A call to a tool that is still in
download fails at once with a typed "not ready" refusal. A time-out kills
the process group, with a hard kill after a short grace. The result tells a
time-out, an output overflow and an outside kill apart. Calls on one
settings folder run one at a time. Secrets are a separate typed field, so
they cannot go into the argument list.

- Problem in the reference: the first call waits for the download (10
  minutes) before its 60 s starts (`server/host/bitwarden-cli.ts:27`,
  `:105`). One unlock can make 6 calls of 60 s in a row
  (`server/host/bitwarden-vault.ts:275-293`). Each kill counts as a
  time-out (`bitwarden-cli.ts:117`). The release problems: "One slow or
  stuck part blocks all the others" (v0.1.114) and "A turn or a wait that
  does not end" ("A stuck engine stops in minutes, not 15.", v0.1.132).
- Where: the I/O crate of P573, with the process code of step 9 (P41,
  P68).

**P563. Read the answers of `bw` by exit code and JSON, and keep recorded
answers for each pinned version.** A test plays the recorded answers of the
pinned version. A change of the pin needs new recordings.

- Problem in the reference: the error mapping reads the English text of
  `bw` (`server/host/bitwarden-vault.ts:72-85`), and the fake copies those
  texts (`server/testing/fake-bw.ts:28-65`). A new wording falls to "could
  not be read" with no error in a test. The release problem: "Sign-in to an
  engine, and engine CLIs that change" ("failed on Codex 0.160", v0.1.101).
- Where: the I/O crate of P573.

**P564. One rule for the life of a read value.** A read value has a type
that says its kind (password, code, other) and its time to live. The
masking takes the kind. The MCP cache keeps a value for a stated time, and
the provider documentation says so.

- Problem in the reference: a one-time code read by `bw://x/totp` is held
  as a "password" for the life of the process (`server/index.ts:744`). A
  value of less than 4 characters is never masked, and the set of 500 drops
  the oldest value (`server/vault-store.ts:591-593`, `:635-636`). The MCP
  cache keeps a value 15 minutes, while the providers say a value is
  "never kept" (`server/vault/mcp-keys.ts:16`, `:51`, `:61`;
  `server/host/bitwarden-vault.ts:2`). The release problem: "A secret or an
  access right in the wrong place" (masking, v0.1.154).
- Where: `bot-core`, with the redaction of step 6.

**P565. A linked id that a reference reached survives a restart.** The
stored MCP pointer row keeps the provider and the item id, not only a hash.

- Problem in the reference: the map `referenced` is in memory only and has
  no limit (`server/bot-logins.ts:69`, `:147`). After a restart, an MCP
  server with such a pointer reports "its key is no longer in the Vault"
  though the item is still in Bitwarden (`server/vault/mcp-keys.ts:45`,
  `:57-58`). The release problem: "State lost at a restart or a crash"
  (v0.1.24, v0.1.165).
- Where: `bot-core::vault`, with the store of step 8.

**P566. A bounded Secrets Manager list.** Cap the size of the answer, skip
and count an entry that does not decrypt, and give the whole refresh one
deadline. Read a value only on use, and do not decrypt 1000 values to read
their notes.

- Problem in the reference: the list has no paging and no size limit, and
  one bad name fails the whole list
  (`server/host/bitwarden-secrets-api.ts:82`, `:112-118`). A refresh of
  more than 1000 secrets is 12 or more requests in a row with no total
  deadline (`:123`, `:130-134`). The release problem: "One slow or stuck
  part blocks all the others" (an address "left out of turns and named
  once, instead of slowing every turn", v0.1.178). The part about notes is
  a judgment call (`server/host/bitwarden-secrets.ts:165-166`).
- Where: the I/O crate of P573.

**P567. The connect form has a time limit and stage text.** "Downloading the
tool", then "Checking the account". A connect that passes the limit shows a
fixed error and can be tried again.

- Problem in the reference: the client sets no time limit, and only a
  spinner shows while the server downloads 40 MB and checks the account
  (`src/lib/logins.ts:29-51`; `src/components/BitwardenConnection.tsx:70`).
  The release problem: "A turn or a wait that does not end" ("waits
  forever on 'Reserving your machine'", v0.1.123).
- Where: `bot-desktop`.

**P568. Only fixed text leaves the server.** An error that goes to a bot or
to the window is a fixed text for its class, never the message of a
wrapped error. Judgment call: no release problem is proven here. Whether
the message can hold tool output is not verified.

- Reason: `load` keeps the message of any other error
  (`server/host/bitwarden-vault.ts:256`). The route and the tool answer
  pass it on (`server/routes/logins.ts:182`;
  `server/host/secret-cards.ts:642`). The admin report already uses fixed
  classes only (`server/cloud-team-admin.ts:34-36`).

**P569. Item names from a manager are untrusted text.** Remove bidi marks,
keep the 80 and 40 caps, and say in the prompt that they are names, not
instructions. Judgment call.

- Reason: a Bitwarden item name is text of the outside account. It goes
  into the prompt with less cleaning than a person's own text
  (`server/system-prompt.ts:18-28`, `:173`, `:237`).

**P570. A name collision is a typed "ambiguous" refusal.** The same for
names and references, with the ids of the candidates. Judgment call.

- Reason: two items that share a `bw://` name read nothing, with no reason
  (`server/host/bitwarden-vault.ts:358`). Two listed secrets that share a
  name key read the first one, by provider order, with no warning
  (`server/vault/providers.ts:68-71`, `server/bot-logins.ts:78`).

**P571. One list of provider kinds for the admin report and for the
member-denied test.** Judgment call.

- Reason: Secrets Manager has no row in the admin report
  (`server/host/team-vault-report.ts:26-33`,
  `server/cloud-team-admin.ts:37-40`). The member test of Bitwarden misses
  `GET /api/logins`, which the 1Password test checks
  (`server/cloud-team-bitwarden.e2e.test.ts:95-98`,
  `server/cloud-team-onepassword.e2e.test.ts:98`). A list makes a new
  provider fail the test until it is added.

**P572. Check the installed tool, and remove old versions.** Keep the
SHA-256 beside the tool and check it before the first start of a run.
Delete the folders of older versions after an install. Class the settings
folder of the tool as a cache. Judgment call.

- Reason: any file at the install path runs (`server/host/bitwarden-cli.ts:58`).
  Old versions stay (about 40 MB each). The storage report calls the
  folder that a sign-in makes again "precious"
  (`server/perf/disk-categories.ts:187`).

**P573. Choice: where the provider code goes.** The `VaultProvider` trait,
the lookup, the grants and the prompt text go in `bot-core::vault`. The
`bw` runner, the download and the Secrets Manager client do I/O, so they go
in another crate: `bot-engine` (it has the child-process code of step 9 and
the HTTP code of step 5) or a new crate when the boundary is proven (D4).
`bot-cli` connects them. This follows the reference: the providers are
separate modules behind one interface (`server/vault/providers.ts:16-30`).

**P574. Decision: the license border of Bitwarden.** Follow the reference.
We never link a Bitwarden SDK or crate. We run `bw` (GPL-3.0) only as a
separate process from a pinned download. We speak the public HTTP API of
Secrets Manager with our own client, because its SDK and `bws` are under
the Bitwarden SDK License. A `cargo deny` rule and a test over `Cargo.lock`
keep it so. Source: `server/host/bitwarden-cli.ts:1-5`,
`server/host/bitwarden-secrets-api.ts:1-2`,
`scripts/testing/no-bitwarden-dependency.test.ts:1-23`. This answers the
license rule of `AGENTS.md`, and it corrects `docs/comparison.md:183`.

**P575. Small UI changes.** Judgment calls.

- Clear the typed secrets after any answer, and keep the server and the id.
  The reference keeps them after a failure
  (`src/components/BitwardenConnection.tsx:36-37`).
- One map from provider to label, with a neutral fallback. The reference
  labels an unknown provider "From 1Password" (`VaultSettings.tsx:30`).
- Ask before Disconnect, as Delete does (`BitwardenConnection.tsx:58-59`,
  `VaultSettings.tsx:118-119`).
- One connect component driven by a description of the provider. The
  reference has two near copies plus the 1Password form.
- Refuse a non-`https` self-hosted address in the form, with the reason.
  The form has only `type="url"` (`BitwardenConnection.tsx:84`).

### 8.3 New facts for proposals that exist

- **P19 (the keychain):** the reference keeps the Bitwarden master password
  and the API key in the Vault file, with its key in a file beside it
  (`server/vault-store.ts:19`, `:76`, `:206-217`). Who reads both files gets
  the whole account. An option for us: offer the machine-account token
  first, which Bitwarden limits to chosen projects, and keep a master
  password only in the keychain.
- **P22, P232 and P367 (no write after a failed read):** at `42f86aefd`
  the Vault store had the same problem (`server/vault-store.ts:228-233`,
  `:518-521`). The reconnect erased the rest of the Vault (section 3.10).
  After v0.1.187 the store refuses each write while a file cannot be
  opened (changed after v0.1.187, `server/vault-store.ts:262-267` at
  `fa1a92378`). What stays: the refusal is an untyped `Error`, the provider
  shows "not connected" with no reason, and a disconnect gets 500 (the
  section "Changes up to `fa1a92378`").
- **P20 and P480 (the `Secret` type):** the access token, the seed, the
  bearer, the organization key, the master password and the session key
  need it (`server/host/bitwarden-secrets-api.ts:11`, `:93`;
  `server/host/bitwarden-vault.ts:164`).
- **P40 (a key only in the child's environment):** the `bw` runner is a
  model for it. It builds the environment from nothing, and a fake records
  any secret in an argument (`server/host/bitwarden-cli.ts:109-112`,
  `server/testing/fake-bw.ts:25`).

## 9. Not verified

- What Node.js does when the output of `bw` passes `maxBuffer`: if it sets
  `killed`, an overflow shows as "did not answer in time"
  (`server/host/bitwarden-cli.ts:117`).
- What happens when `bw` ignores SIGTERM, or when a child of `bw` keeps its
  output open. No hard kill is set.
- Whether the real `bw` accepts two calls at once on one settings folder.
- Whether another process of the same user can read the environment of a
  running `bw`. This depends on the operating system.
- Whether a `JSON.parse` error message holds a piece of the `bw` output in
  the Node.js version of the reference (`server/host/bitwarden-vault.ts:236`,
  `:256`).
- The meaning of the Bitwarden field types 0 to 3. The code keeps types 0
  to 2 (`server/host/bitwarden-vault.ts:121`).
- Whether zod drops unknown fields of the Vault file on a write
  (`server/vault-store.ts:70`).
- Whether a member's own default bot on a team cloud can get a Bitwarden
  item through `request_credential`. The code does not stop it. No test
  covers it.
- Whether Secrets Manager works on a team cloud. No test or doc covers it.
- The Bitwarden part of `botLogins.receiveHandoff` (`server/index.ts:1477`).
- Whether the real list endpoint of Secrets Manager pages its answer, and
  whether Bitwarden sends ids in lower case
  (`server/host/bitwarden-secrets.ts:238`).
- Whether the time-out signal also bounds the body read of a Secrets
  Manager request (`server/host/bitwarden-secrets-api.ts:179-184`).
- Whether a changed item list changes the stable half of the prompt and so
  restarts a warm engine process (`server/system-prompt.ts:40-50`).
- Whether the end-to-end fixture runs on Windows: its fake `bw.exe` is a
  script with a shebang (`scripts/testing/cloud-send-fixture.ts:158-165`).
- After v0.1.187: the cost of a read and decrypt of the Vault file on
  each scrub while the file is unreadable was not measured
  (`server/vault-store.ts:241-242`, `:655-657` at `fa1a92378`).
- After v0.1.187: the other callers of a Vault write (the sign-in card,
  the saved-secret card, the 1Password and GitHub setters) were not traced.
  Each one now gets the throw of `server/vault-store.ts:265-267` while a
  file cannot be opened. How each one answers was not read.
- The pinned digests were not checked against the release on GitHub. The
  doc says only the macOS arm64 one was checked against a download
  (`docs/bitwarden.md:110`).
- Whether the browser check of `type="url"` runs when the footer button
  submits the form.
- Whether `/api/logins` is in no client rule of `server/request-auth.ts`:
  a grep finds no rule that names it, and the default is the admin scope
  (`:539-546`). The regular expressions of the rules were not read one by
  one.
- From the update to v0.1.195:
  - The dialogs of `eb04a1f6c` (`src/`) were not read. So whether the
    window always calls the check route before the save is not known.
  - The tests of `server/routes/logins.test.ts` were not run.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

The `secrets` reader of batch 23 found that the notes of batches 20 to 22
for this file are already in it (see the section "Changes up to
`68e42e6e61` (v0.1.198)"). The `automations` reader found one new fact.

1. **The error line of a routine run gets one of two masks.** `fittedLine`
   masks the line for the bot of the run (`server/routine-lines.ts:104-105`,
   called with `run.botId` at `server/routine-recovery.ts:224`). A held
   value that is kept to other bots, and not to a bot that shares the
   browser of this bot, stays in the line (`shared/redact.ts:149-150`).
   `codedLine` passes no bot id, so it masks every held value
   (`server/routine-lines.ts:118-121`). It makes the lines
   `failedAfterRetry` (`server/routine-recovery.ts:224`) and `signedOut`
   (`:266`). So one failure can show a held value in the first line of a run
   and hide it in the line after a retry. How often the two texts differ
   for a person was not checked.

## Changes up to `741b0e8684` (after v0.1.198)

Each line number in this section is at `741b0e8684` (2026-12-07, the
`main` of the reference after the tag v0.1.198 = `68e42e6e61`, with no
tag). Batch 24 found no commit of the range `68e42e6e61..741b0e8684` that
changes the Vault code, the two Bitwarden providers or the masks. One
commit changes the card that a Vault pick answers.

1. **The card of "Use a saved one"** (`3da2f0278f`). The pick of a saved
   secret already checked the thread and the person of the conversation
   (`server/routes/secret-cards.ts:60-62`). It then resumes the card by
   itself (`server/host/secret-cards.ts:303`, `:319`). The fix adds the
   same two checks to the verbs `provided`, `resume` and `dismiss` of the
   same card (`server/routes/secret-cards.ts:121-123`). So another member
   can no longer dismiss a card that waits for a Vault pick of its
   person. Details: [`security-model.md`](security-model.md), section
   "Changes up to `741b0e8684`", part 2.
2. **A note that this file has already.** The two masks of the error line
   of a routine run (batch 23 note of the `automations` reader) are in the
   batch 23 section. `server/routine-lines.ts`, `server/routine-recovery.ts`
   and `shared/redact.ts` have no diff in the range, so its lines stay.
3. **Problems of `changelog.md` section 5.** "A secret or an access right
   in the wrong place": item 1. No other theme of section 5 is in the
   range for this feature.

### Lines that moved

From `68e42e6e61` to `741b0e8684`, for each file that this file cites and
that changed. Other groups own the commits. This batch did not read their
behaviour.

| File (lines at `741b0e8684`) | Rule | Commits |
|---|---|---|
| `scripts/ci-scope.mjs` (714) | from 174: +1, from 212: +2 | `8b86feb987`, `c39e2af3fd` |
| `scripts/testing/cloud-send-fixture.ts` (657) | from 90: +5, from 430: +6, from 438: +7, from 477: +11, from 600: +15 | `8b86feb987` |
| `server/config.ts` (1191) | from 33: +1, from 514: -1, from 671: +0 | `ae6bcd3537` |
| `server/index.ts` (15150) | from 453: -1, from 5301: -2, from 5311: -1, from 8079: +0 | `3541e318b8`, `2c91b4e170`, `933a6414a6`, `3f823c0fb7`, `2d13d4193d`, `93a473ee5d`, `482be8c488`, `4632e41b01`, `e0c9e88c80`, `cfb53c5be4`, `7b94f66a10`, `7724310fa8`, `a45456b805`, `941cbffb64`, `bb49abefd7`, `442707e6ad`, `6cd9fd92ae` |
| `server/request-auth.ts` (843) | from 338: +5, from 414: +6, from 579: +9 | `258bb4dfda`, `482be8c488` |
| `server/system-prompt.ts` (362) | edits in place, no shift | `442707e6ad` |

- The cites at `68e42e6e61` of `server/index.ts` move by -1:
  `:749` is `:748`, `:2740` is `:2739`, `:3922` is `:3921`.
- `server/vault-store.ts`, `server/secret-vault.ts`,
  `server/bot-logins.ts`, `server/login-fill.ts`,
  `server/browser-secret-hold.ts`, `server/browser/login-frames.ts`,
  `server/vault/providers.ts` and `server/host/secret-cards.ts` have no
  diff in the range.
- The complete read of this file (pass 2) found no other statement that
  the range makes wrong. `server/request-auth.ts` still has no client row
  that names `/api/logins` or `/api/vault` (a grep at `741b0e8684`).
  The two script files above change only for the moves of a bot between
  places (`8b86feb987`, `c39e2af3fd`). The fake `bw` of the fixture
  (`:156-166` at `42f86aefd`) is now `:162-172`.

## Changes up to `551b3a887f` (v0.1.199 and after)

Each line number in this section is at `551b3a887f` (2026-12-08, the
`main` of the reference after the tag v0.1.199 = `e096d48b4c`). Batch 25
found no backend commit of the range `741b0e8684..551b3a887f` that
changes the Vault code, the two Bitwarden providers or the masks.
`server/vault-store.ts`, `server/secret-vault.ts`, `server/bot-logins.ts`,
`server/login-fill.ts`, `server/browser-secret-hold.ts`,
`server/browser/login-frames.ts`, `server/vault/providers.ts`,
`server/host/secret-cards.ts` and `server/routes/secret-cards.ts` have no
diff in the range. The commit `b2425ca601` ("Vault: a section in each
bot's settings for the logins and secrets it may use") changes only files
of the window, which this project does not read.

1. **Values from the Vault in the file of kept engine launches**
   (`bfefcb28e6` and `d29f7bbd14`, both in v0.1.199, another group owns
   them).
   - `bfefcb28e6` keeps the last launch of each bot in
     `engine-launches.json`, so that the first conversation after a
     restart can start its engine early. It replaces the bearers of the
     server with placeholders and drops a launch that still matches a
     secret pattern (`server/engine-prestart-saved.ts:1-4`, `:19-23`,
     `:43-55`).
   - The launch of the bot's own MCP servers carries "the person's own
     keys after the Vault lookup", in names and shapes that no pattern
     knows (`:27-29`). So between the two commits these values went into
     the file, with the mode `0600`.
   - `d29f7bbd14` never keeps a launch that mounts a `custom` server
     (`:30-41`, `:45`). At load it drops such a launch from an older file
     and writes the file again (`:77-86`). The workspace backup leaves out
     `engine-launches.json` (`server/workspace-backup.ts:50`).
   - Both commits are after `741b0e8684` and before the tag v0.1.199. No
     tagged release wrote the values. Details:
     [`write-only-secrets.md`](write-only-secrets.md), section "Changes
     up to `551b3a887f`", item 2.
2. **What this changes here.** The table of section 8.1 says that each
   secret goes in the environment of `bw`, never in its arguments. That
   stays true: `server/host/bitwarden-cli.ts` and
   `server/host/bitwarden-vault.ts` have no diff in the range. Item
   1 is a path after the lookup: the resolved value travels with the
   launch of an engine, and the code that keeps launches did not know
   that it held one. P562 of the plan keeps the secret in a typed field.
   The plan has the fact.
3. **Problems of `changelog.md` section 5.** "A secret or an access right
   in the wrong place": item 1, opened and closed inside one release. No
   other theme of section 5 is in the range for this feature.

### Lines that moved

From `741b0e8684` to `551b3a887f`, for each file that this file cites and
that changed. Other groups own the commits. This batch did not read their
behaviour, except as item 1 says.

| File (lines at `551b3a887f`) | Rule | Commits |
|---|---|---|
| `server/config.ts` (1191) | edits in place (`:34`, `:389`), no shift | `d7ece5d3b3` |
| `server/index.ts` (14915) | many hunks. The cites below were checked by the line text | many |
| `server/request-auth.ts` (845) | from 713: +2 | `016ad5873d`, `74723688cc` |
| `server/routine-recovery.ts` (297) | edits in place (`:41-44`, `:143-144`), no shift | `9ad7c8677e` |
| `server/system-prompt.ts` (362) | edits in place (`:188`, `:190`: `computerPrompt` can leave out the sign-in text), no shift. `savedSecretsPrompt` (`:185-186`) does not change | `37e62952ef` |
| `server/workspace-backup.ts` | edits in place (`:20`, `:41`, `:49-50`, `:92`, `:415-419`, `:421`), no shift | `d29f7bbd14`, `a9229c37c4`, `13808e49bb`, `c4ec7ec5c6` |

- `server/index.ts` at `741b0e8684` to `551b3a887f`: `:748` (the hold of a
  linked value) is `:747`, `:2739` is `:2738`, `:3921` is `:3920`, the
  two waits for `fresh()` (`:7765`, `:9638`) are `:7764` and `:9637`, and
  `:14928-14933` (P975) is `:14693-14698`.
- `server/workspace-backup.ts:34-35` (no backup carries `tools/`) holds.
- `server/routine-recovery.ts:224` holds.
- `server/system-prompt.ts:18-28`, `:40-50`, `:162-183` hold.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This update reads the range from `551b3a887f` to `3597bf62b6` (2026-12-10,
the tag v0.1.201). The tag v0.1.200 = `a475ee0999` is in the range. Each
line number in this section is at `3597bf62b6`. One commit of the range
changes this feature: `08143731d8` ("respect Bitwarden URI match modes for
autofill", v0.1.200). The release note of v0.1.200 says: "Bitwarden
autofill follows each login's own match rule"
(`announcements/releases.json:36`).

| Change | File and line | Sections it changes |
|---|---|---|
| Each saved URI of a login has a match mode, and the fill reads it | `server/host/bitwarden-uri-match.ts` (new, 254 lines) | 3.5 item 6, 3.8, glossary "Login place" |
| A Bitwarden login is found from the page address, not from the host | `server/host/bitwarden-vault.ts:367-387`, `server/vault/providers.ts:44-55` | 3.8 |
| The fill checks the page address again before it types and in each frame | `server/login-fill.ts:20-21`, `:479`, `:553-555` | 3.5 (the frame list) |

### 1. The six match modes

Bitwarden keeps a number `match` on each saved URI of a login. The new
file reads it (`server/host/bitwarden-uri-match.ts:1-3`, `:8-15`). The
page address is the `href` of the browser.

| Mode | Number | What matches now | Lines |
|---|---|---|---|
| Base domain | 0 | the registrable site of the saved URI equals the site of the page. The port is not compared. `localhost`, an IP address and a public suffix compare as the whole host | `:171-177` |
| Host | 1 | the host name and the port are equal. A default port counts as no port | `:178-181`, `:137-144` |
| Starts with | 2 | the page address starts with the saved text, as a raw string | `:182-183` |
| Exact | 3 | the page address equals the saved text, as a raw string | `:184-185` |
| Regular expression | 4 | the pattern matches the page address, with no case and no anchor | `:186-187`, `:91-135` |
| Never | 5 | nothing | `:188-189` |
| No number | null | the default of the account. The tool `bw` does not give that default, so the code uses base domain | `:1-3`, `:17-18` |
| Another value | | nothing. A value that is not an integer becomes -1 | `:146-153`, `:190-191` |

- A regular expression runs in a separate `vm` context with a time limit
  of 200 ms. The pattern has a limit of 1000 characters and the page
  address a limit of 4096. A pattern that does not compile, is too long or
  runs out of time matches nothing. A pattern that ran out of time is
  kept in a set of up to 256 and does not run again (`:91-135`).
- A login with more than one URI fills when one URI matches. A URI marked
  "never" does not stop another URI of the same item
  (`bitwardenItemMatches`, `:196-198`).
- Production code never passes another default. Only the tests do
  (`server/host/bitwarden-uri-match.test.ts:74-79`).

### 2. Which logins are listed, and which are found

- Each login gets a disposition (`:228-232`):
  - `login` when one rule can match a web page (`qualifies`, `:211-218`).
  - `unplaced` when no rule names a web page. The login is listed as a
    secret, as before (`:220-226`).
  - `skip` for all other logins. A login with only "never" rules, or with
    a match value that is not a number, is not listed and is not a secret
    (test `server/host/bitwarden-vault.test.ts:273-282`, `:293-297`).
- The list of sites ("login places") has one row for each site of a
  base-domain, host, starts-with or exact rule (`:235-253`). A
  regular-expression rule makes no row. A login with only such rules gets
  the id `bitwarden:<item>:uri` and `listed: false`. It fills, but the
  Settings list does not show it (`server/host/bitwarden-vault.ts:253-256`,
  `:353-357`).
- `exactHost` of a row is now false only when the row has a base-domain
  rule (`server/host/bitwarden-uri-match.ts:250`). The old text in
  section 3.5 item 6 and section 3.8 said "always false".
- The fill does not use the rows. It asks the provider for candidates of
  the page address (`candidatesForPage`,
  `server/host/bitwarden-vault.ts:367-387`). `linkedCandidates` gives no
  Bitwarden candidate when it has no page address
  (`server/vault/providers.ts:44-49`). 1Password and Secrets Manager still
  match by host (`:50-58`).
- Each candidate has a place made from the page:
  `hosts: [pageHost]`, `exactHost` true unless a base-domain rule matched
  (`server/host/bitwarden-uri-match.ts:201-209`). It also has
  `acceptsPage`, which runs the rules of the item again
  (`server/host/bitwarden-vault.ts:378`).
- `fillLogin` refuses the login when `loginOriginCheck` fails or when
  `acceptsPage` is false (`server/login-fill.ts:479`). `stillHere` checks
  both for each frame and before it types (`:553-555`, used at `:622`,
  `:625` and `:827`).

### 3. Can a wrong match fill a secret into the wrong site?

Yes, for two modes. Base domain, host and exact cannot.

1. **Starts with, and a saved URI with no path.** The test is a raw
   string test (`:182-183`). A saved `https://example.com` is a prefix of
   `https://example.com.evil.net/login` and of
   `https://example.com:8443/`. A copy of the logic, run with Node, gave
   true for both. The place of the candidate is made from the page host
   (`:201-209`), so `loginOriginCheck` (`shared/logins.ts:194-198`) cannot
   refuse it. `acceptsPage` is then the only check, and it gives the same
   answer. So the password goes to the other site. Before `08143731d8`,
   this rule acted as base domain, and the other site did not match. The
   test of starts-with uses a saved URI with a slash at the end
   (`server/host/bitwarden-uri-match.test.ts:93-100`). No test uses a
   saved URI with no path.
2. **Regular expression with no anchor.** The pattern `github.com` matches
   `https://evil.test/?github.com`, because the test searches the whole
   address (`:186-187`). Before `08143731d8`, a regular-expression URI
   never filled. A person who wrote a loose pattern in Bitwarden now gets
   a fill on any page whose address holds that text.
3. **Frames.** `exactHost` is true for these two modes, so a frame must
   be on the host of the top page (`server/login-fill.ts:553-555`). The
   wrong site is only the top page. For base domain a frame on any host of
   the site can still get the password, as before (section 3.5).
4. **The default of the account.** A URI with no `match` uses base domain
   (`server/host/bitwarden-uri-match.ts:1-3`). An account whose default is
   host or exact gets a wider fill here than in Bitwarden.
5. **Exact and a saved URI with no path.** A browser address always has a
   path (`https://example.com/`), so a saved `https://example.com` with
   exact mode never fills. This is a missed fill, not a wrong one.

Not verified: whether the clients of Bitwarden also use a raw prefix for
"starts with" and an unanchored search for a regular expression.

### 4. Added and removed inside one pull request

The commit is a squash of three commits. The second bound each write to
the document address that passed the match check. The third removed that
change: "Back out the password-typing change in login-fill.ts ... typing
stays as on main" (commit message of `08143731d8`). So the type of the
fill did not change. Only the choice of the login and the check of the
page changed.

### 5. Problems of `changelog.md` section 5

- "A secret or an access right in the wrong place": yes. The fix closes
  wrong matches of host, exact and never rules. It opens item 3.1 and 3.2
  above.
- "A feature added then removed": the binding of the write to the
  document address (item 4), inside one pull request.
- No other theme of section 5 is in the range for this feature.
- Catch-up after batch 26 (note of `batch-26/store/D-settings.md:181`),
  "A secret or an access right in the wrong place": the one-pass mask of
  `2493e50be8` works only inside the card vault. A linked Bitwarden value
  is held in the Vault store (`server/index.ts:751`). The scrubber of the
  Vault store is registered before the card vault (`server/index.ts:739`,
  `server/host/secret-cards.ts:175`). `scrubHeldSecrets` runs the
  scrubbers one after the other, each on the text that the one before
  changed (`shared/redact.ts:151-157`). So a short linked value can still
  leave the tail of a longer card value readable. The cases are in
  [`write-only-secrets.md`](write-only-secrets.md), section "Changes up to
  `3597bf62b6`", item 3. P1854 of its plan proposes one pass for all
  sources.

### 6. The tests

- `server/host/bitwarden-uri-match.test.ts` (195 lines, new): each mode,
  the limits of a regular expression, the dispositions.
- `server/host/bitwarden-vault.test.ts:196-322` (new cases): a regular
  expression only on its address, the default as base domain, localhost
  and IP addresses as before, host with its port, starts with, exact,
  never, an invalid pattern, a match that is not a number, no page
  address, and no login after the credentials are gone.

### Lines that moved

From `551b3a887f` to `3597bf62b6`:

- `server/host/bitwarden-vault.ts` (rules from `551b3a887f`):
  - lines 1-6 and 10-13 hold. Line 9 is `:8`.
  - from 14 to 110, +1. Lines 111-119 (a helper of the credentials key)
    are removed.
  - from 120 to 252, -8. So `:121` is `:113`, `:139-150` is `:131-142`,
    `:145-147` is `:137-139`, `:164` is `:156`, `:184-191` is
    `:176-183`, `:196` is `:188`, `:207` is `:199`, `:236` is `:228`.
  - `:253-258` (the places of a login) is replaced by `:245-258`. So
    `:243-248` (one place for each site) is `:235-258`, and `:246` (the
    old `exactHost: false`) is gone.
  - from 261 to 361, -1. So `:262-265` is `:261-264`, `:275-293` is
    `:274-292`, `:348` is `:347`, `:358` is `:357`.
  - `:362-388` is new (`hasAutofillLogins`, `candidatesForPage`). From
    363, +26. So `:377` is `:403`.
- `server/login-fill.ts`: +2 from line 20. So `:551-553` is `:553-555`,
  `:567-568` is `:569-570`, `:620` is `:622`, `:665` is `:667`, and
  `:679-682` is `:681-684`.
- `server/vault/providers.ts`: lines up to 29 hold. From 30 to 39, +4.
  `:40-49` (`linkedCandidates`) is `:44-58`. From 41, +9, so `:68-71` is
  `:77-80` and `:82-87` is `:91-96`.
- `server/bot-logins.ts`: lines up to 99 hold. From 100, +6.
- `server/host/fill-login-turn.ts`: lines up to 58 hold. From 59, +1.
  So `:82-114` is `:83-115`.
- `shared/logins.ts`, `server/vault-store.ts` and
  `server/host/secret-cards.ts` have no diff in the range.
  `server/secret-vault.ts` changes. See
  [`write-only-secrets.md`](write-only-secrets.md), section "Changes up to
  `3597bf62b6`".
- `server/index.ts:747` (the hold of a linked value, at `551b3a887f`) is
  `:751` (catch-up after batch 26).

### Not verified in this update

- What the clients of Bitwarden do for "starts with" and for a regular
  expression (section 3).
- The window part of the commit, if any. This batch reads the server only.
