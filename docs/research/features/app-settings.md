# App settings: the `app_settings` bot tool

Updated on 2026-12-12 to commit `3597bf62b6` (the release v0.1.201): the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)". No commit of the range changes the tool. It applies an old note of batch 25 (the custom image address), the paired phone of `372ee8c9fb` and the moved lines.

Updated on 2026-12-08 to commit `551b3a887f` (upstream main, after the release v0.1.199): the section "Changes up to `551b3a887f` (v0.1.199 and after)". It reads `d7ece5d3b3`, `a0a5de52d4`, `74723688cc` and `e096d48b4c`, applies the notes of batch 24, and maps the cited lines of `server/index.ts`. Its line numbers are at `551b3a887f`.

Updated on 2026-12-07 to commit `741b0e8684` (upstream main after v0.1.198): the section "Changes up to `741b0e8684` (after v0.1.198)". It reads the commits `c678d30066`, `73f80c29d0` and `adbf675dcf`. Its line numbers are at `741b0e8684`.

Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198, for the notes of batches 20 to 22 only: the section "Changes up to `68e42e6e61` (v0.1.198), batch 23". Its line numbers are at `68e42e6e61`. `server/app-settings/`, `server/drivers/agents-call.ts`, `server/direct-apply.ts`, `server/routes/app-settings.ts`, `shared/settings-places.ts` and `packages/phone-protocol/src/app-settings.ts` do not change from `2bd09a761d` to `68e42e6e61` (`git diff --stat`).

Updated on 2026-12-06 to commit `2bd09a761d`, the tag v0.1.197. The section "Changes up to `2bd09a761d` (v0.1.197)" reads the commits `195b34604c` and `f04486c6e3` of the range `26a102f16..2bd09a761d`. Its line numbers are at `2bd09a761d`.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The section "Changes up to `26a102f16` (v0.1.195)" reads the commits from `eb9059671` to `26a102f16` that change an entry, a rule, a route or a cited line of this feature. Its line numbers are at `26a102f16`.

Feature row `app-settings.md` of [`../reference-features.md`](../reference-features.md),
group 3, parts 13 and 61 of [`../README.md`](../README.md). Step 12 of
[`../../plan/README.md`](../../plan/README.md). Crates: `bot-engine` (the
tool), `bot-core` (the settings and the Undo record) and `bot-desktop` (the
window preferences and the cards).

- **Reference commit:** five commits.
  - `eb9059671` (2026-12-03, the release merge #8451 and the tag v0.1.193):
    the changes of the section "Changes up to `eb9059671` (v0.1.193)" and
    each statement marked "(changed in v0.1.193)".
  - `b73c43d5e` (2026-12-02, the tag v0.1.192): the changes of the section
    "Changes up to `b73c43d5e` (v0.1.192)". Three readers read the
    commits from `54a74441f` to `b73c43d5e`.
  - `54a74441f` (2026-12-01, the tag v0.1.190): the changes of the section
    "Changes up to `54a74441f` (v0.1.190)" and each statement that is
    marked "(changed in v0.1.190)" or "at `54a74441f`". Two readers read
    the commits from `fa1a92378` to `54a74441f`. From `238f2c67e` to
    `fa1a92378` no commit changes the behaviour of this feature. Some
    commits of that span move lines, and this update corrects them.
  - `238f2c67e` (2026-11-29): the changes of the section "Changes up to
    `238f2c67e` (v0.1.187)" and each statement that a change corrects.
    This commit is the version commit of v0.1.187, which has no tag and no
    release. The newest release is v0.1.186 (tag `70eb44c1a`). One reader
    read the changes from `96ff84455` to `238f2c67e` with `git show`.
  - `96ff84455` (2026-11-26): all the other parts. Each other line number
    is at this commit.

Read on 2026-11-26 at commit `96ff84455` of the reference project. HEAD of
the clone was that commit, so the readers read the working tree. All paths
are in the reference project unless a line says "ours". The `enterprise/`
directory was not opened. Six subagents read six groups of files. The main
session checked 16 key claims against the code (section 9 lists what is not
checked).

In quoted text from the reference, `<product>` replaces the product name of
the reference.

## What this file adds to earlier research

- [`agent-tools.md`](agent-tools.md) has the tool bridge, the catalog, the
  profiles and the 128-tool limit. This file does not repeat them. It adds
  only how `app_settings` is registered: a core tool in every profile, and
  its size (section 3.10).
- [`write-only-secrets.md`](write-only-secrets.md) has the secure card and
  the store of keys. Its section 9 left "the tool that lets a bot change
  settings" open for part 61. This file adds how a `set` on a key opens that
  card. It also adds one path where the server copies a saved key into a
  new engine that a bot asks for (section 3.6).
- [`approval-levels.md`](approval-levels.md) and
  [`approval-cards.md`](approval-cards.md) have the levels, the cards and
  the decision log. This file adds that `app_settings` does not use the
  approval level at all. Each change applies at once with a card that is
  already answered, and the gate is "the owner's own turn" (section 3.4).
- [`newer-config-unavailable.md`](newer-config-unavailable.md) has how the
  config file is saved. This file adds what that save means for a settings
  change after a config that did not load (section 8, problem P2).

## 1. In short

A bot of the reference project can find, read and change the settings of
the application from the chat. The person says "make it dark" or "use
another model for Clive", and the bot calls one tool, `app_settings`. The
change applies at once. A one-line card in the chat says what changed and
has an Undo button. Keys never pass through the bot: a `set` on a key opens
the secure card, and the person types the key there. Settings that can lock
the person out or that delete data are "owner-only": the bot only tells the
person where they are in Settings.

The special terms of this file:

- **Setting entry**: one row of the registry. It has an id (for example
  `rooms.turnTimeoutMinutes`), a label, a help text, a place in Settings,
  synonyms for search, a tier and functions to read and write the value
  (`server/app-settings/registry.ts:28-68`).
- **Registry**: the list of all setting entries that the tool can reach
  (`createSettingsRegistry`, `registry.ts:149-347`).
- **Tier**: the policy of one entry. There are three tiers
  (`packages/phone-protocol/src/app-settings.ts:5`, at `54a74441f`
  `packages/phone-protocol/src/app-settings-ids.ts:4`). The file calls the
  tier "the whole policy" (`app-settings.ts:1`).
  - `safe`: a `set` applies at once, with Undo.
  - `secret`: a key. A `set` never takes a value. It opens the secure card.
  - `owner-only`: the bot can read it. A `set` is refused with one line that
    names where in Settings the person changes it.
- **Place**: a named page or row of the Settings window, for example
  "Settings → AI → Providers". The tool names only places that exist in the
  index of the Settings window (`server/app-settings/places.ts:1-5`).
- **Applied card**: the chat message that a change makes. It is an approval
  card that is already answered "allow" and marked `autoApplied`. The window
  draws it as one line with an Undo button
  (`packages/phone-protocol/src/wire.ts:683-686`).
- **Undo record**: what the server keeps to undo one change: the entry, the
  value before and a tag of the value after (`server/app-settings/host.ts:52-56`).
- **Owner's own turn**: a turn that started from a message of the owner of
  the server (or from a routine that the owner wrote). Only such a turn can
  change a setting (`host.ts:96-97`, `:163-164`).
- **Turn generation**: the id of one turn of a thread. The write budget
  counts per generation (`host.ts:99-104`).
- **Settings card**: a different card. It puts the real control of the
  Settings window in the chat, for example the switch "Your other
  computers". The person works it. The bot never sees what it shows
  (`packages/phone-protocol/src/app-settings.ts:25-29`, at `54a74441f`
  `packages/phone-protocol/src/app-settings-ids.ts:26-30`).
- **Window preference**: a setting that lives in the window (its
  localStorage) or in the desktop shell, not in the config file of the
  server. Examples: the skin, the font, "open at login". The server reaches
  it through an event to the window (`app-settings.ts:54-55`, `:89-93`, at
  `54a74441f` `:35-36`, `:72-76`).
- **Way in**: a route from another device to this computer: Wi-Fi, the
  relay or Tailscale (`server/app-settings/registry-window.ts:11-14`,
  `:15-18` at `54a74441f`).

History: the release v0.1.158 (2026-11-14) added "Bots change settings, with
Undo" ([`../changelog.md`](../changelog.md), row v0.1.158). The design spec
is dated 2026-11-12. A rework on 2026-11-13 removed the planned `confirm`
tier and its Change and Cancel card. The reason in the spec: "on the
owner's rule of no new asks, cards or confirm steps at Full access"
(`docs/superpowers/specs/2026-11-12-app-settings-tool-design.md:5-12`).

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads the range `551b3a887f..3597bf62b6`. The releases
v0.1.200 (bump `8d0fccd921`, 2026-12-09) and v0.1.201 (bump
`cc4c43608d`, 2026-12-10) are in the range. Each line number in this
section is at `3597bf62b6`. No commit of the range changes a file of
`server/app-settings/`, `server/drivers/agents-app-settings-tool.ts`,
`server/self-help.ts`, `server/self-doctor.ts`, `server/stored-config.ts`,
`server/config-reload.ts`, `server/config.ts`, `server/config-backup.ts`,
`server/decider/`, `shared/decider-timeouts.ts`, `server/routes/config.ts`,
`server/routes/app-settings.ts`, `server/routes/undo.ts` or
`server/busy-providers.ts` (`git log --no-merges --full-history
551b3a887f..3597bf62b6` for each cited path). So the tool, its tiers,
its entries and its Undo do not change.

| Change | Commit | Where |
|---|---|---|
| A paired phone of the owner may add and change engines, with limits | `372ee8c9fb` (#9126) | `server/routes/instances.ts:104-116`, `:191`, `:256-259`, `:596-598` |
| A skill that an MCP server serves always waits for the person | `abb4627265` | `server/direct-apply.ts:30-34`, `server/index.ts:13391` |
| The place of the MCP link moves to "Import & export" | `959987995d` | `shared/settings-places.ts:78` |

1. **A bot can still send the custom image key to an address that it
   sets** (an old note of batch 25, checked again here).
   1. The entry `ai.images` accepts `customUrl` in its schema
      (`server/app-settings/registry-config.ts:77`). The entry has no own
      tier, so `writable` gives it the tier "safe"
      (`server/app-settings/registry.ts:153`). So a bot sets it in the
      owner's turn with no card, as for each safe entry.
   2. The custom image provider sends its request to
      `${customImageUrl(cfg)}/images/generations` with the saved key
      `imageGen.customApiKey` (`server/image-generation.ts:218-219`). The
      key goes in `authorization: Bearer` (`:439`).
   3. So a bot can move the custom image key to an address that it gives.
      This is the case of a provider address of P290 and P899, for images.
      The entry `ai.routing` keeps its custom address out of reach of a
      bot (comment at `registry-config.ts:62`, the `omit` at `:63`), but
      `ai.images` does not. The schema field came on 2026-11-13
      (`2d5a53925f`). Derived from the code, not tested.
2. **A paired phone may set engines** (`372ee8c9fb`, v0.1.200). This is
   not the bot tool, but the same settings.
   1. A paired device may add an engine with its key only at an `https`
      address, or at a plain `http` address of this computer
      (`phoneMayName`, `server/routes/instances.ts:116`, from
      `keySafeUrl` of `server/provider-key-check.ts`). Custom headers, a
      Claude configuration folder and an Ollama search on another host are
      refused with fixed English text (`:106-112`, `:191`, `:256-259`,
      `:387`).
   2. On an engine that exists, a paired device may change only
      `displayName` and `hidden` (`:596-598`).
   3. The refusals are English only, with no `serverError.*` key.
3. **The refusal that an account is in use.** The lines move again
   (`372ee8c9fb`): `providerInUse` is at `server/routes/instances.ts:128-130`,
   `inUseRefusal` at `:133-145`, the busy list at `:146`, the hide route
   at `:618` and the remove route at `:712`. `inUseRefusal` still does
   not read the busy turns (`:136-141`). So P1678 of the plan stays open.
4. **An own learned skill.** `ownSkillWriteApplies` is no longer called at
   the skill route. The route calls `skillImportApplies`
   (`server/index.ts:13391`). That function returns "wait" for a skill
   that an MCP server serves, at every level, Full access included, and
   else gives the result of `ownSkillWriteApplies`
   (`server/direct-apply.ts:30-34`). The rule of P1560 for a turn that the
   owner did not drive does not change: an own learned skill still
   applies in such a turn (`:24-28`).
5. **Old notes checked again.** The note "the decider time limits are
   auto-approved" (batch 25) is already in item 1 of the section "Changes
   up to `551b3a887f`" (the tier safe). The time limit defaults (1,500 ms,
   and 5,000 ms for Workers AI) belong to the decision model file. The
   entry `bots.teammateSkills` is at `registry-config.ts:117-124`, with no
   change.
6. **Lines that moved in `server/index.ts`** (14,888 lines at
   `3597bf62b6`). The table of item 7 of the section "Changes up to
   `551b3a887f`" maps to these lines now:

   | At `551b3a887f` | At `3597bf62b6` |
   |---|---|
   | `:9287` (the Undo call), `:9249` (`undoAppliedChange`) | `:9282`, `:9244` |
   | `:12188` (`createAppSettings`), `:12169` (opened) | `:12169`, `:12150` |
   | `:11583` (`allPlaces`, `moveBetweenPlaces`) | `:11563` |
   | `:13435` (`ownSkillWriteApplies`) | `:13391` (`skillImportApplies`) |
   | `:1401` (`placesWorkTogether`) | `:1405` |
   | `:12138` (card refusal of the Undo route), `:1049` (`cardAnswerRefusal`) | `:12119`, `:1053` |
   | internal gate `:12740`, `:12744`, `:12775`, `:12786`, `:12794`, `:14114` | `:12697`, `:12701`, `:12732`, `:12743`, `:12751`, `:14080` |

7. **Problems of section 5 of `changelog.md`.** Item 1 is a case of "A
   secret or an access right in the wrong place": a bot moves a saved key
   to an address that it gives. It is not new in the range.

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads the range `741b0e8684..551b3a887f` (upstream main on
2026-12-08). The release v0.1.199 (`e096d48b4c`) is in this range. Each
line number in this section is at `551b3a887f`. In `server/app-settings/`,
only `registry-config.ts` (and its test `host.test.ts`) changes in the
range. `host.ts`, `registry.ts`, `registry-bots.ts`, `places.ts`,
`server/drivers/agents-app-settings-tool.ts`,
`server/drivers/agents-tool-cues.ts`, `server/self-help.ts`,
`server/self-doctor.ts`, `server/stored-config.ts`,
`server/config-reload.ts` and `shared/settings-places.ts` do not change
(`git diff --stat 741b0e8684 551b3a887f`). So their lines at `741b0e8684`
are the same at `551b3a887f`.

| Change | Commit | Where |
|---|---|---|
| `ai.routing` takes the two decider time limits | `d7ece5d3b3` (#8787) | `server/app-settings/registry-config.ts:60-73` |
| The config restore keeps the copy that the person chose | `a0a5de52d4` (#8897) | `server/config-backup.ts:86`, `:107`, `:141-153`, `:186`, `:194` |
| The in-use refusal reads the busy list from a new module | `74723688cc` (#8985) | `server/routes/instances.ts:31`, `:113-115`, `:118-130`, `:131` |
| Release v0.1.199 | `e096d48b4c` (#9094) | `package.json:4` |

1. **`ai.routing` takes the decider time limits** (`d7ece5d3b3`, another
   owner: the decider).
   1. The entry now checks its value with `deciderConfigSchema`
      (`server/app-settings/registry-config.ts:60-73`). The value can hold
      `timeouts.roomRoutingMs` and `timeouts.turnEffortMs`. Each limit is
      from 50 ms to 30,000 ms (`shared/decider-timeouts.ts:1-2`,
      `server/decider/config.ts:71`).
   2. The patch schema adds `replaceTimeouts` (`server/decider/config.ts:74`).
      For a change of the time limits only, `current(change)` gives
      `{ timeouts: <old>, replaceTimeouts: true }` (`registry-config.ts:66-70`).
      So Undo puts back the old limits whole.
   3. A save merges the time limits with the saved ones, unless
      `replaceTimeouts` is set (`server/decider/index.ts:155`, `:165`).
      Test: `server/app-settings/host.test.ts:667-676`.
   4. The `allowed` text still names only the jobs `roomRouting` and
      `inboxTriage` (`registry-config.ts:64`). It does not name
      `jobs.turnEffort` or the time limits.
   5. The commit removes the inputs for the time limits from Settings (the
      commit message). So only `config.json` or a bot through `ai.routing`
      sets them. This is a new case for P901 of the plan: a bot can set a
      value that no Settings row shows.
2. **The config restore keeps the chosen copy** (`a0a5de52d4`). This item
   is about the dated copies `config.json.bak.*` of the save path
   (`file-modes-atomic-writes-redaction.md` has their mode).
   1. `pruneConfigBackups(dir, justWritten, restoring?)` now keeps the copy
      that a restore reads (`server/config-backup.ts:141-153`, the filter
      at `:146`). `writeConfigBackup` passes its `skip` to the prune
      (`:107`). `skip` is "a copy that must not be written over or pruned"
      (`:86`).
   2. Only `restoreConfigBackup` passes `skip` (`:186`). The save path
      passes no `skip` (`server/config.ts:953`). The save writes the file
      with `writeFileAtomic` and mode `0o600` (`server/config.ts:954`).
   3. The bug before the fix: with 10 copies (`CONFIG_BACKUP_KEEP`,
      `server/config-backup.ts:16`), the
      copy that the person chose could be the oldest one. The prune of the
      new rollback copy deleted it before the write of `config.json`
      (`:194`). When that write failed, the chosen copy was lost. Test:
      `server/config-restore-retention.test.ts:32-63`.
   4. The write at `:194` is not in a `try`, so a failed restore throws.
      The command `config restore` tells the person to stop the server
      first (`server/config-cli.ts:8-23`, `runConfigCli` at `:79-117`).
   5. A bot cannot start a restore. `app_settings` has no entry for it.
3. **The start reads the valid part of a bad `config.json`** (`ae6bcd3537`,
   before `741b0e8684`, from the notes of batch 24. The code does not
   change in this range.)
   1. The load calls `readStoredConfig(storedAppConfigSchema, file)`
      (`server/config.ts:662`). A file that fails the schema is not
      ignored whole. `recoverStoredConfig` removes one bad value in each
      round, at most as many rounds as the file has values
      (`server/stored-config.ts:68-113`). A missing required field removes
      its parent. A `browserProfiles[n].cdpUrl` that fails removes the
      whole profile: "chrome without a working cdpUrl would attach the bot
      to the person's local Chrome" (`:48-51`).
   2. The warning names only paths, never values or unknown key names
      (`:94-103`, `:122-128`). It is written one time for each text of the
      file.
   3. A plain save does not lose a value that the recovery dropped.
      `saveConfig` reads the raw file again and merges the patch into it
      (`server/config.ts:847-849`). So a key that memory does not have
      stays on disk, until a patch writes that key. Bad JSON, or a file
      that is not an object, is still `invalid`, and the save refuses it
      (`server/config-backup.ts:51-57`, `server/config.ts:848`).
   4. **Risk.** A patch that is built from memory can still write a
      default over a dropped value. The provider entries of `app_settings`
      spread the section from memory: `{ ...cfg().anthropic, url }`
      (`server/app-settings/registry.ts:262-266`, and
      `{ ...cfg().openaiCompat, model }` at `:270`). After the recovery,
      memory holds the default of a bad field of that section. The save
      then merges that default over the raw value on disk. This is the P2
      risk of section 8, and since `ae6bcd3537` it can happen for each
      file that fails the schema, not only for a file that memory and
      disk disagree on. Derived from the code, not tested.
   5. This answers two items of section 9. `cfg()` after a schema failure
      holds the valid values and the defaults for the dropped ones. A
      `features.allPlaces` that is not a boolean is dropped, and its
      default applies.
4. **The actions `about` and `doctor`** (`2c91b4e170`, before
   `741b0e8684`, from the notes of batch 24. Item 4 of the next section
   only listed them.)
   1. The tool has 12 actions: `find`, `get`, `set`, `show_card`,
      `places`, `about`, `doctor` and the five theme actions
      (`server/drivers/agents-app-settings-tool.ts:15`). The description
      starts with "Use for how <product> works, what it can do or where
      something is" (`:10`). A "Use for" line goes into the tool cues of a
      turn. The cues have a limit of 640 bytes
      (`TOOL_CUES_MAX_BYTES`, `server/drivers/agents-tool-cues.ts:1`).
   2. `about` reads the docs of this version and the built-in guide. With
      a topic, it adds the help of at most 4 matching settings and at most
      3 matching places (`ABOUT_SETTINGS`, `ABOUT_PLACES`,
      `server/app-settings/host.ts:22-23`, `:254-257`, `:281-285`). It
      passes on at most 6,000 characters of a page
      (`ABOUT_PAGE_CHARS`, `server/self-help.ts:7`). From the guide it
      passes on only the table of where a question goes, because "the rest
      of the guide sends a bot to the data folder's files, and config.json
      there holds saved keys" (`server/self-help.ts:9-10`).
   3. `doctor` runs a setup check that only looks: "Nothing here writes a
      file, changes a setting, starts a sign-in or reads a secret's value"
      (`server/self-doctor.ts:5-7`). A turn that is not the owner's sees
      only its own bot, engine and lent computers. The check list follows
      the doctor of Hermes Agent (MIT, `server/self-doctor.ts:1-3`). If we
      port that list, `NOTICE` needs that credit.
   4. When the host has no self-help, both actions give 404 "<action> is
      not available on this server." (`host.ts:281-282`).
   5. **Gap.** The 400 text for an unknown action still lists only `find,
      get, set, show_card, places` and the theme actions (`host.ts:288`).
      It does not name `about` and `doctor`.
5. **Other facts from the notes of batch 24** (the code does not change in
   this range):
   1. A second server user of the Settings index: the 507 text of a full
      attachment store says "Clear old attachments in <place>." with
      `placePath("storage")` (`server/attachments.ts:338`,
      `server/app-settings/places.ts:21`). The place is "Settings → Data →
      Storage", shown in Advanced mode (`shared/settings-places.ts:86`).
   2. `bots.settings` has four look fields: `mascotBody`,
      `mascotFaceColor`, `mascotBodyColor` and `mascotMaterial`
      (`server/app-settings/registry-bots.ts:60-63`). The channel takes
      `botId` or `botIds` (1 to 200 ids, or `"all"`), not both (`:15-19`).
      So one call changes the look of a group of bots. Each bot gets one
      `PATCH /api/bots/:id`, and the Undo of the group is one record in
      memory (`host.ts:92`, `:153`). P291 of the plan now covers a group
      Undo too.
   3. `skills.library` takes `departments` (at most 200 names of at most
      60 characters). The value must hold exactly one of `enabled`,
      `everyBot` or `departments` (`registry-config.ts:44-46`, help and
      `allowed` text at `:227-230`).
6. **The in-use refusal moved** (`74723688cc`, another owner). The busy
   list now comes from `busyProviderSelections` of
   `server/busy-providers.ts` (`server/routes/instances.ts:31`).
   `providerInUse` is at `:113-115`, `inUseRefusal` at `:118-130`, and the
   busy list at `:131`. The hide route is at `:589`, and the remove route
   at `:683`. The gap of item 3.4 of the next section stays:
   `inUseRefusal` does not read the busy turns. (These lines move at
   `3597bf62b6`: see item 3 of the section "Changes up to `3597bf62b6`".)
7. **Lines that moved.** The live cites of this file are corrected to
   these lines where the text says "now". The dated sections keep their
   lines, and this table maps them.

   | Cite | At `551b3a887f` |
   |---|---|
   | `server/app-settings/host.ts:88` (the Undo map), `:148` (`undoable.set`), `:149` (`appendDecision`), `:266-267` (the refusal of a lost record) (at `54a74441f` and before) | `:92`, `:153`, `:154`, `:297-298` |
   | `server/app-settings/registry-config.ts:51-59` and later `:52-60` (`ai.routing`) | `:60-73` |
   | `server/app-settings/registry-config.ts` departments `:40-44`, help `:219-222` (at `741b0e8684`) | `:44-46`, `:227-230` |
   | `server/routes/instances.ts:110-113`, `:114-128`, `:129-134`, `:589-590`, `:683-684` | `:113-115`, `:118-130`, `:131`, `:589`, `:683` |
   | `server/index.ts:9288` (the Undo call) | `:9287`; `undoAppliedChange` starts at `:9249` |
   | `server/index.ts:12189` (theme person, `createAppSettings`) | `:12188` |
   | `server/index.ts:12170` (opened) | `:12169` |
   | `server/index.ts:11584` (`allPlaces`, `moveBetweenPlaces`) | `:11583` |
   | `server/index.ts:13383` (`ownSkillWriteApplies`) | `:13435` (at `3597bf62b6` the route calls `skillImportApplies` at `:13391`: see item 4 of the section "Changes up to `3597bf62b6`") |
   | `server/index.ts:1403` (`placesWorkTogether`) | `:1401` |
   | `server/index.ts:12181`, `:12147` (`cardAnswerRefusal`, section 9) | the card refusal of the Undo route is at `:12138`. `cardAnswerRefusal` is defined at `:1049` |
   | `server/index.ts` internal gate | 401 at `:12740`, `:12744`; "different bot" at `:12775`; `TURN_ENDED` at `:12786`, `:12794`; dispatch at `:14114` |

   `server/index.ts` has 14,915 lines at `551b3a887f`: about 300 lines
   moved to `server/routes/` (`2501e7f04d`). `server/config.ts` has only
   changes in place in the range, so its cited lines hold.
8. **Problems of section 5 of `changelog.md`.** Item 2 fixes a case of "A
   file written over after a failed read": a failed restore lost the copy
   that the person chose. Item 1 is a case of "A secret or an access right
   in the wrong place" only in the weak sense of P901: a bot can set a
   value that the person cannot see in Settings.

## Changes up to `741b0e8684` (after v0.1.198)

This section reads the range `68e42e6e61..741b0e8684` (upstream main on
2026-12-07, after the tag v0.1.198). Each line number in this section is at
`741b0e8684`. Three commits of the range change the refusals of this tool
or of a route that it calls. None of these three commits changes the
tiers, the write budget or the Undo record. Item 4 lists the commits of
other owners, which this update does not read.

| Change | Commit | Where |
|---|---|---|
| On a shared server, the refusal of `set` and `show_card` says that it covers every chat | `c678d30066` (#8634) | `server/app-settings/host.ts:168-172`, `:240-244`, `:321-323` |
| A theme refusal in the owner's own chat gives the reason | `73f80c29d0` (#8514) | `server/app-settings/host.ts:207-214`, `:223` |
| The refusal to remove or hide an account names the conversations that use it | `adbf675dcf` (#8516) | `server/routes/instances.ts:114-128`, `:589-590`, `:683-684` |

1. **The shared-server refusal names every chat** (`c678d30066`).
   1. `set` now opens its refusal by the reason. For `shared` the first
      sentence is "Bots can't change settings on this server." For each
      other reason it stays "Settings change only in the owner's own
      conversation." Then come "Nothing changed; you may still read
      settings." and the text of `whyNotOwners` (`host.ts:168-172`).
   2. `show_card` does the same. For `shared`: "Bots can't show settings
      cards on this server." For the other reasons: "A settings card shows
      only in the owner's own conversation, when they asked." Then
      "Nothing was shown." (`host.ts:240-244`).
   3. The `shared` text of `whyNotOwners` is now "Several people share
      this server, so bots never change its settings in any chat on it.
      Asking again in another chat won't help." For a per-bot setting it
      is "... never change settings in any chat on it, a room or a 1:1
      chat, not even a bot's own. Asking again in another chat won't
      help." (`host.ts:321-323`). The sentence "It is set for each bot on
      its own ..." stays, in `themselves` (`:318`).
   4. The commit message says "No behaviour change": only the words
      change. Tests: `server/app-settings/host.test.ts:154-198`,
      `server/app-settings/cards.test.ts:127-136`.
   5. Why it matters: the old words "Settings change only in the owner's
      own conversation" told the bot that another chat could work. On a
      shared server no chat works. The new words stop a retry in another
      chat.
2. **A theme refusal gives its reason** (`73f80c29d0`).
   1. `themeRefusal` is new (`host.ts:207-214`). The theme actions use it
      when no person owns the turn (`:222-223`).
   2. When `notOwners` gives no reason, or gives `shared`, `service` or
      `unknown`, the text stays "A theme changes only for the person who
      asked, in their own conversation. This turn was not started by them
      here, so nothing changed." (`:211`). The code comment gives the
      reason: a Team Cloud answers `shared` for every turn, and each
      person there wears their own theme (`:207-208`).
   3. For the other reasons (`guest`, `someone-else`, `not-owner`,
      `memory-changed`, `memory-changed-here`, `unproven`) the text is
      "A theme changes only for the person who asked, in their own
      conversation. Nothing changed." and the text of
      `whyNotOwners(why, placePath("theme"))` (`:212`). The place `theme`
      is "Settings → Appearance → Theme" (`shared/settings-places.ts:110`).
   4. The server wires the person of a theme turn at
      `server/index.ts:12189`: on a Team Cloud it is the requester of the
      turn, else `"owner"` when `phones.turnOwner(turn)` passes, else
      `null`. The same line gives `ownerRefusal: phones.turnOwnerRefusal`
      to `createAppSettings`.
   5. The reasons come from `TurnOwnerRefusal`
      (`server/host/phones.ts:28`, `server/host/cloud-lending.ts:64`) and
      from `turnOwnerRefusal` (`server/host/phones.ts:92-106`). No cited
      line of `phones.ts` moves in the range.
   6. Test: `server/themes/tool.test.ts:87-96`.
3. **The engine Undo can show a new refusal** (`adbf675dcf`).
   1. The person presses Undo on an applied card. The route calls
      `appSettings.undo` (`server/index.ts:9288`), and `undo` writes the
      value from before the change (`server/app-settings/host.ts:292-309`).
      For an engine add, that value is `{kind:"keep"}`. That write calls
      `deps.removeEngine` for each engine that is not in the kept list
      (`server/app-settings/registry.ts:311-319`). `removeEngine` calls
      `DELETE /api/instances/<id>` (`:410`) and returns its refusal text.
      `undo` gives that text to the window as a 409 error (`host.ts:301-304`).
   2. That route refuses while `providerInUse` is true
      (`server/routes/instances.ts:110-113`, no change). The text now comes
      from `inUseRefusal` (`:114-128`, used at `:683-684`). The hide route
      uses it at `:589-590`.
   3. When no bot, backup or default model uses the account, but one or
      more conversations have it as their own model, the text names them:
      "These conversations are set to this account: "title" (bot name),
      ... and N more. Pick another model in them first, then try removing
      it again." It names five at most (`:124-127`). Else the old text
      stays: "Choose another account for the bots and default model using
      this account before removing it." (`:120-123`).
   4. **Gap.** `providerInUse` is also true when only a busy turn holds the
      account (`busyProviderSelections`, `:129-134`). `inUseRefusal` does
      not read the busy turns. So in that case the text blames "the bots
      and default model", and the person finds no bot to change. A retry
      after the turn ends works. Test of the new text:
      `server/routes/instances.test.ts:564-589`. No test covers the busy
      case.
   5. The text is English only, with no `serverError.*` key, and it holds
      conversation titles. After an Undo, the person who pressed the
      button reads it, not the bot.
   6. A bot cannot ask for a removal: `describe` and `write` refuse the
      change `remove` as person-only (`registry.ts:298`, `:320`).
4. **Commits of other owners in `server/app-settings/`** (listed, not read
   for this file): `2c91b4e170` adds the actions `about` and `doctor`
   (`host.ts:86-87`, `:281-286`, `server/app-settings/self-help.test.ts`).
   `2d13d4193d` changes `registry-config.ts` (skills given to
   departments). `8da3d5f4e1` changes `registry-bots.ts` (the mascot
   look). This update does not read `about` and `doctor`.
5. **The batch 23 note on a restore** (from the threads reader, checked
   at `741b0e8684`). A backup restore replaces `features` whole, and only
   `sharedComputers` stays as the destination had it
   (`server/workspace-backup-policy.ts:22`, `:32-40`). So `allPlaces` and
   `moveBetweenPlaces`, which `docs/feature-flags.md:63-64` calls "Read
   from this computer's own `config.json` only", go to the destination
   with the backup. `app_settings` has no entry for either flag (item 1 of
   the batch 23 section). The rule is P1651 of
   [`../../plan/environments-and-flags.md`](../../plan/environments-and-flags.md).
6. **Corrections of older text.** Section 2 ("The refusal on a shared
   server") and section 3.4 item 4 quote the old `shared` text and the old
   first sentence. Section 3.9 says each theme refusal is the same 403.
   Items 1 and 2 above give the text at `741b0e8684`. The line numbers
   `host.ts:163-164`, `:165`, `:205-206`, `:284-298` and `:286-292` of
   those sections are now `:168-172`, `:171`, `:222-223`, `:317-333` and
   `:318-323`.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

Batch 23 applies the notes that the readers of batches 20, 21 and 22 left
for this file. Each fact was checked again at `68e42e6e61` (the tag
v0.1.198), and each line number in this section is at that commit.

1. **Two more flags with no `app_settings` entry.** `placesWorkTogether`
   and `moveBetweenPlaces` (both v0.1.198) are in the config schema
   (`server/config.ts:214`). A search of `server/app-settings/` and
   `packages/phone-protocol/src/app-settings*.ts` finds neither name, nor
   `allPlaces`. So a bot cannot change them with `app_settings`. The flags
   are in [`environments-and-flags.md`](environments-and-flags.md),
   section "Changes up to `68e42e6e61` (v0.1.198), batch 23".
2. **The card `other-computers` has a new label** (`5b4ddefcad`, first in
   v0.1.195). The label is now "Let my other computers connect", not "Your
   other computers" (`server/app-settings/cards.ts:22`). Its text starts
   with the same words (`:25`). Its guide now says "Add a device →
   Computer", not "Add a computer" (`:26`). The commit message: the
   strings now "name what the Devices page shows". The "No card shown"
   answer of 3.8 item 3 uses the label (`cards.ts:51-53`), so its text
   changes too.
3. **A read of the settings is "the app is open" for the daily
   check-in.** `GET /api/config` calls `deps.opened?.()` before it answers
   (`server/routes/config.ts:115-116`, `:159-162`). The server wires
   `opened` to the daily check-in (`server/index.ts:12170`). The writes of
   `app_settings` go through `PUT /api/config` (`server/app-settings/registry.ts:395`),
   which does not call `opened`. The check-in itself is in
   [`environments-and-flags.md`](environments-and-flags.md), item 4 of the
   section "Changes up to `26a102f16` (v0.1.195)".
4. **No window preference for the chat text size.** The place
   `tool-calls` (Settings → Appearance → Chat) has the words "text size",
   "font size" and "larger text" (`shared/settings-places.ts:112`). But
   `WINDOW_PREFS` has no key for the text size
   (`packages/phone-protocol/src/app-settings.ts:37-66`). So `app_settings`
   can point the person to the place, but a bot cannot change the size.
   It can change the font and the chat width (`:40-41`).
5. **Notes that were already in this file.** The key `minimaxApiKey`
   (item 2 of the v0.1.195 section) is still at
   `server/app-settings/registry.ts:125`. `f04486c6e3` is the twin of
   `6201bc8d27` (item 2 of the v0.1.197 section). `server/host/phones.ts`
   changes lines 41 and 100 in place (item 4 of the v0.1.197 section).
   `ownerWrote` now reads one routine with `routineHeld` when the manager
   has it (`server/host/phones.ts:99-102`). No cited line of
   `phones.ts` moves.
6. **Lines that moved.** `docs/feature-flags.md:62` (the row of
   `allPlaces`, cited at `2bd09a761d` in item 1.5 of the v0.1.197 section)
   is now `:63`: the row of `placesWorkTogether` is at `:62`.
   `server/index.ts:11586` (`allPlaces` in `GET /api/config`) is now
   `:11584`. `server/routes/config.ts:158` (the call for the daily
   check-in) is now `:161`.

## Changes up to `2bd09a761d` (v0.1.197)

Each line number in this section is at `2bd09a761d` (the tag v0.1.197).
This update read the commits `195b34604c` and `f04486c6e3` (first tag
v0.1.196 for both).

1. **A new flag `features.allPlaces`** (`195b34604c`, PR #8649, "Places:
   main lists every place that is the person's own (behind a flag)").
   1. The config schema takes it as an optional boolean: "allPlaces: the
      desktop app lists every place that is the person's own in one list"
      (`server/config.ts:214`, in place).
   2. The patch schema comes from the same schema
      (`server/config.ts:368`, `:387-388`), so `PUT` and `PATCH
      /api/config` can set it under the gate of that route
      (`server/routes/config.ts:161-168`). A paired phone may not
      (`:163-165`).
   3. `GET /api/config` reports `allPlaces: cfg.features?.allPlaces ===
      true` (`server/index.ts:11586`). It is off by default.
   4. No server code reads it except that line. It has no `app_settings`
      entry and no place in `shared/settings-places.ts`. So a bot cannot
      turn it on with `app_settings`.
   5. The desktop reads it from the `config.json` of this computer only.
      While it and "together" are on, the desktop asks each own server for
      its bots one time a minute (`docs/feature-flags.md:62`;
      `electron/own-places.mjs:26-27`, `:160-168`).
   6. Plan P1600.
2. **No net change for the office network** (`f04486c6e3`, "Fix main:
   Office network is a place in Settings' index"). It adds the place
   `office-network` (`shared/settings-places.ts:39`). The same change is
   already in v0.1.195 as `6201bc8d27`, so `git diff 26a102f16
   2bd09a761d -- shared/settings-places.ts` is empty. Item 5 of the section
   "Changes up to `26a102f16`" stays true.
3. **Problems of section 5 of `changelog.md`.** None. The flag adds no
   route and no data. A stored value that is not a boolean fails the
   schema, as each other flag does.
4. **Lines that moved.** `server/config.ts`: only line 214 changes. 
   `server/index.ts`: lines 717 to 916 and lines from 7669 move by +1, so
   the cited lines of the internal gate and of `undoAppliedChange` move by
   +1. `server/drivers/agents-call.ts`: lines 83 to 103 move by -2, lines
   from 105 by -1, so the `app_settings` branch `:828-832` is now
   `:827-831`. `server/host/phones.ts` changes lines 41 and 100 in place.

## Changes up to `26a102f16` (v0.1.195)

This update read the commits from `eb9059671` (v0.1.193) to `26a102f16`
(the tag v0.1.195, 2026-12-05) that change `server/app-settings/`,
`server/direct-apply.ts`, the tool proxy, the settings places or a cited
line. Each line number in this section is at `26a102f16`.

1. **"Usage analytics" becomes a privacy choice that only the person turns
   on** (`430f49b319`, v0.1.195).
   - `general.analytics` is now a window preference with the label "Share
     usage data and fetch website icons". It was a plain flag before
     (`server/app-settings/registry-window.ts:46-49`).
   - A bot can turn it off. The card says "Stop sharing usage data:
     @devs feedback and website icons turn off too".
   - A bot that asks to turn it on gets the `personOnly` refusal. This is
     the reverse of a way in (`:15-18`): there a bot may turn on but not
     off.
   - No entry names `privacy.offTheGrid` or `privacy.dailyCheckin` (a
     search of `server/app-settings/` at the tag finds no `privacy`). So a
     bot cannot turn on Off the grid or turn off the daily check-in, even
     when the person asks.
   - The new places `page:privacy`, `analytics`, `off-the-grid` and
     `daily-checkin` are in all modes (`shared/settings-places.ts:37`,
     `:106-108`). So `app_settings` can point the person to them.
2. **A new key for the secure card.** `minimaxApiKey` maps to the config
   section `minimax` (`server/app-settings/registry.ts:125`,
   `server/config.ts:289`, `03369a9ec0`, v0.1.194). A hosted-models
   server refuses a `minimax` patch with 403 (`server/routes/config.ts:167`).
3. **A bot's own learned skill write applies at once in every turn**
   (`c9de4d9379`, v0.1.194). `ownSkillWriteApplies` returns `"level"` when
   the turn's rule says that the owner must confirm, unless the skill is
   imported (`server/direct-apply.ts:23-27`, called at
   `server/index.ts:13383`).
   - So on a Cloud home, a guest's turn or a turn that a webhook started can
     change the bot's own learned skill with no owner card. Before, every
     change from such a turn waited for the owner (`:1-6`).
   - The skill then reaches the owner's later turns. The file comment
     names the exception (`:4-5`).
   - `UNDO_STALE` moves to `:16`.
4. **No change to the tool itself.** The proxy branch of `app_settings`
   does not change. It moves to `server/drivers/agents-call.ts:828-832`
   because other code left the file. `CORE_TOOLS` adds `generate_video`
   and `generate_speech` on the line of `app_settings`
   (`server/drivers/agents-tool-groups.ts:36`).
5. **More places.** `videos` (Advanced, `shared/settings-places.ts:61`),
   `office-network` (`:39`), `mausbot-mcp` (desktop only, `:78`), two child
   places of `notifications` (`:102-104`) and the words "text size" for
   `tool-calls` (`:112`).
6. **Problems of section 5:** "A secret or an access right in the wrong
   place" for item 3. Plan P1560.
7. **Lines that moved.** From `eb9059671` to `26a102f16`:

   | Cite at `eb9059671` | Line at `26a102f16` |
   |---|---|
   | `shared/settings-places.ts:56`, `:81`, `:92`, `:104`, `:109` | `:58`, `:85`, `:96`, `:112`, `:117` |
   | `server/routes/config.ts:130-137`, `:161-162`, `:233`, `:692-693` | `:132-139`, `:164-165`, `:236`, `:696-697` |
   | `server/index.ts:12685-12746`, `:12688-12691`, `:12732-12741` (internal gate) | `:12683-12744`, `:12686-12689`, `:12730-12739` |
   | `server/index.ts:12192`, `:12142`, `:12139-12145` | `:12190`, `:12140`, `:12137-12143` |
   | `server/index.ts:9258-9307` (`undoAppliedChange`), `:9277-9324` | `:9251-9300`, `:9270-9317` |
   | `server/index.ts:9281`, `:9296`, `:9297`, `:9299`, `:9304` | `:9274`, `:9289`, `:9290`, `:9292`, `:9297` |
   | `server/index.ts:14061-14063` | `:14060-14062` |
   | `server/config.ts:213` | `:214` |
   | `server/drivers/agents-call.ts:967-971` (the `app_settings` branch) | `:828-832` |
   | `server/direct-apply.ts:15` (`UNDO_STALE`), `:1-5` | `:16`, `:1-6` |

   `server/app-settings/registry-config.ts`, `registry-bots.ts`, `host.ts`
   and `routes/app-settings.ts` do not change in this range.

## Changes up to `eb9059671` (v0.1.193)

This update read the commits from `b73c43d5e` to `eb9059671` (2026-12-03,
the release merge #8451 and the tag v0.1.193) that this group owns, and
the change of `shared/settings-places.ts`. `server/app-settings/` has no
change in this range. Each line number in this section is at `eb9059671`.
`git tag --contains c08ab31bb` gives v0.1.193.

1. **A new place, and more words for one place** (`c08ab31bb`, Train Y1).
   - The place `continue-after-limit` has the path "Settings → AI → When a
     usage limit is reached → Continue by itself when the limit resets",
     the words "usage limit", "limit reset", "continue", "resume" and
     "quota", and `advanced: true` (`shared/settings-places.ts:56`).
   - No entry of `server/app-settings/` names this place or the setting
     `continueAfterLimit` (a search of `server/app-settings` at
     `eb9059671` finds none). The setting is a field of the config schema
     (`server/config.ts:213`). So, as for "Suggested replies", a bot can
     name the place but cannot change the switch with `app_settings`.
   - The place `updates` gets the words "automatic updates", "auto
     update", "turn off updates" and "stop updates" (`:92`). It stays
     `only: "the desktop app"`.
   - The file has 117 lines (it had 116 at `b73c43d5e`).
   - Problems of section 5: none.
2. **No change to the tool.** The commits `1df9e98ef`, `564862dfa`,
   `c2bd439ca` and the assigned parts of `fae1b3d89` change no entry, no
   rule and no route of this feature. `564862dfa` and `c2bd439ca` let a
   paired phone change the profile photo through `PATCH /api/config`
   (`server/routes/config.ts:130-137`, `:161-162`).
   [`environments-and-flags.md`](environments-and-flags.md) owns that
   guard.
3. **Corrections of older lines.** Section 5 of this file said that
   `shared/settings-places.ts` has 112 lines. It had 116 at `b73c43d5e`
   and has 117 now. Section 5 now gives 117. The citation `server/routes/config.ts:208` (the
   decider save, at `238f2c67e`) was at `:222` at `b73c43d5e`. The update
   to v0.1.192 did not correct it.
4. **Lines that moved.** At `eb9059671`:

   | Cite at `b73c43d5e` | Line at `eb9059671` |
   |---|---|
   | `shared/settings-places.ts:80`, `:103`, `:108` | `:81`, `:104`, `:109` (`:13` does not move) |
   | `server/routes/config.ts:208` (at `238f2c67e`), `:222` | `:233` |
   | `server/routes/config.ts:677-678` | `:692-693` |
   | `server/index.ts:12686-12747`, `:12689-12692`, `:12733-12742` (internal gate) | `:12685-12746`, `:12688-12691`, `:12732-12741` |
   | `server/index.ts:12193`, `:12143`, `:12140-12146` | `:12192`, `:12142`, `:12139-12145` |
   | `server/index.ts:9260-9309` (`undoAppliedChange`), `:9279-9328` | `:9258-9307`, `:9277-9324` |
   | `server/index.ts:9283`, `:9298`, `:9299`, `:9301`, `:9306` | `:9281`, `:9296`, `:9297`, `:9299`, `:9304` |
   | `server/index.ts:14062-14064` | `:14061-14063` |

   `server/app-settings/registry-config.ts`, `server/app-settings/host.test.ts`
   and `server/config.ts:870` do not move.

## Changes up to `b73c43d5e` (v0.1.192)

This update read the commits from `54a74441f` to `b73c43d5e` (the tag
v0.1.192, 2026-12-02) that touch the server part of this feature. The
clone has no tag v0.1.191. Each line number in this section is at
`b73c43d5e`. The entry `bots.teammateSkills` of the same commit belongs to
another worktree and is not described here.

1. **A new entry, `bots.maxTurnToolCalls`** (`801c1ff7f`). It sets the
   limit of tool calls in one turn of an OpenAI-compatible chat engine
   ([`turn-limits.md`](turn-limits.md)).
   - The value is an integer from 10 to 1000, or `null` for the default
     200 (`server/app-settings/registry-config.ts:116`). The `allowed` text
     comes from the same constants as the schema, so the two cannot
     differ (`:116`).
   - The help text says: "It has no row in Settings; config.json holds it
     as maxTurnToolCalls." (`:114`). Its place is `limits`, the Limits
     page (`:115`). So a bot or a hand edit can change it, and the window
     shows no control for it.
   - A `get` reads 200 when the file has no value. `current` gives `null`
     when the file has no value (`:117`).
   - The owner's own conversation sets it at once, with an applied card
     and Undo. Undo saves `null`, the default
     (`server/app-settings/host.test.ts:999-1004`).
   - A turn that is not the owner's gets 403, "owner's own conversation",
     and nothing is saved (`:1007-1015`).
   - 5, 1001, 60.5 and "lots" get 400 with "10 to 1000" (`:1017-1026`).
2. **A `null` removes the key** (`801c1ff7f`). For `maxTurnToolCalls` and
   `teammateSkills`, a `null` in the patch now deletes the key from
   `config.json` and from the running config (`server/config.ts:870`,
   `server/routes/config.ts:677-678`). Before, `Object.assign` could not
   take a key out of the running config. So the Undo of a first change
   puts the file back to no value, not to the value 200.
3. **Reload of the settings file** (`cf7237a2c`). The desktop menu can
   tell the server to read `config.json` again. A value that a bot set
   and that a person then changed by hand applies at once when its
   section needs no restart. [`environments-and-flags.md`](environments-and-flags.md)
   has the details.

Lines that moved: `server/app-settings/registry-config.ts` has one more
line after `54a74441f:12` and 16 more after `54a74441f:102`.
`shared/settings-places.ts` has one more line after `54a74441f:64`.
`server/index.ts` has 4 fewer lines from `54a74441f:1402` (commit
`0e546223d`, another worktree).

| Cite at `54a74441f` | Line at `b73c43d5e` |
|---|---|
| `server/app-settings/registry-config.ts:55`, `:56`, `:55-56`, `:51-59` (`ai.routing`) | `:56`, `:57`, `:56-57`, `:52-60` |
| `server/app-settings/registry-config.ts:146-151`, `:147`, `:148`, `:150` | `:163-168`, `:164`, `:165`, `:167` |
| `server/app-settings/registry-config.ts:160-162`, `:208`, `:214` | `:177-179`, `:225`, `:231` |
| `server/app-settings/registry-config.ts:45-208`, `:45-214` (section 4) | `:46-225`, `:46-231` |
| `shared/settings-places.ts:79`, `:102`, `:107` | `:80`, `:103`, `:108` |
| `server/index.ts:12690-12751` (internal gate) | `:12686-12747` |
| `server/index.ts:12693-12696`, `:12737-12746` | `:12689-12692`, `:12733-12742` |
| `server/index.ts:12197` (composition root), `:12147` (Undo route), `:12144-12150` | `:12193`, `:12143`, `:12140-12146` |
| `server/index.ts:9264-9313`, `:9283-9332` (`undoAppliedChange`) | `:9260-9309`, `:9279-9328` |
| `server/index.ts:9287`, `:9302`, `:9303`, `:9305`, `:9310` | `:9283`, `:9298`, `:9299`, `:9301`, `:9306` |
| `server/index.ts:14066-14068` (dispatch of the internal routes) | `:14062-14064` |

`server/app-settings/host.test.ts:496-506` and `:523-537` do not move: the
new tests are at the end of the file.

Section 5 problems of the range: none new. The entry follows the rules of
the other owner-only entries.

## Changes up to `54a74441f` (v0.1.190)

This update read the commits from `fa1a92378` to `54a74441f`. `54a74441f`
is the tag v0.1.190, and the release came on 2026-12-01. The update ran on
2026-12-01. Two readers read the commits of the range that touch this
feature, and the main session checked the key lines against the code. Each
line number in this section is at `54a74441f`. The section gives the net
change of the range. A change and its revert inside the range are not
recorded. From `238f2c67e` to `fa1a92378` no commit changes the behaviour
of this feature. That span moves lines in `electron/desktop-prefs.mjs`,
`electron/preload.cjs` (`3ed8c1b0c`) and `server/index.ts`. Item 9 gives
the corrected lines.

1. **Simple mode no longer refuses four window preferences** (`04eeb54b6`).
   The release note says: "**Ask a bot to change a layout setting** from
   either mode. It changes just that setting, and Simple mode stays
   Simple."
   - The helper `inAdvanced` replaces the refusal. While the window reports
     `appearance.advanced === false`, it adds " (shows in Advanced mode)"
     to the line of the card (`server/app-settings/registry-window.ts:10-12`).
   - `appearance.showThreads` is saved with no added text. Its help now says
     that Simple mode lists the threads under each bot row (`:22-23`).
   - `appearance.toolsLayout` and `appearance.pinnedCircles` are saved, and
     the card line ends with " (shows in Advanced mode)" (`:24-27`).
   - `appearance.pinnedPages` is saved. The added text is left out while
     `appearance.windowFrame` is true, because the bar of the frame shows
     the pages (`:30-33`).
   - Each of these changes is a normal `set`: status 200, one write of the
     budget, an applied card and Undo. The `refusal` hook of `windowPref`
     stays (`server/app-settings/registry.ts:160`). Only the way-in helper
     uses it now (`registry-window.ts:15-18`).
   - Tests: `server/app-settings/host.test.ts:496-506`, `:523-537`,
     `:539-545`.
   - Section 5 problem: "A feature added, then removed or reversed". The
     refusal came in v0.1.186 (`9ec9245ac`, `c7117aa78`) and leaves in
     v0.1.190.
2. **In Simple mode the window reports `appearance.showThreads` as the
   person's own choice** (`04eeb54b6`). The read is
   `readAdvancedMode() ? showThreads() : threadsChosenOn()`
   (`src/lib/window-prefs.ts:48`). `threadsChosenOn` is true only for a
   saved "1" (`src/lib/thread-preferences.ts:27-35`). So the Undo of a
   bot's change puts Simple mode back as it was (`host.test.ts:496-506`).
   While that choice is on, Simple mode unfolds the threads of every bot row
   (`src/lib/thread-fold-preferences.ts:58-67`). The chevron of a bot row
   then becomes New thread (`src/components/SidebarThreadLabels.tsx:34-42`).
   No new key is stored.
3. **Two new window preferences** (`556b87855`, `7bb9e0552`). The release
   note says: "**Plan usage as bars or one ring** (Settings › Appearance in
   Advanced mode, or ask a bot)." and "**Ask a bot to reorder the message
   box's buttons.**"
   - `appearance.usageIndicator` is `"bars"` or `"ring"`
     (`packages/phone-protocol/src/app-settings.ts:50`). Its entry is
     `server/app-settings/registry.ts:171-172`. Settings has a row for it in
     Appearance, in Advanced mode only
     (`src/components/settings/pages/AppPages.tsx:179`).
   - `appearance.composerOrder` is a list of the buttons `stop`, `context`,
     `mic`, `call` and `send`, each once
     (`packages/phone-protocol/src/app-settings.ts:51`,
     `packages/phone-protocol/src/app-settings-ids.ts:54`). Its entry is
     `registry.ts:173-175`. The help says: "There is no row for it in
     Settings: only a bot changes it, when the person asks." A list that
     names a button two times, or a button that does not exist, gets 400
     (`host.test.ts:517-521`).
   - Both entries have the place `tool-calls`, "Settings → Appearance →
     Chat" (`shared/settings-places.ts:102`). That place has no `advanced`
     mark, so `find` and `get` give them no `inSimple` hint. Both change in
     Simple mode with status 200 (`host.test.ts:508-515`).
   - `DESIGN.md:64-67` adds a second exception to the rule "No new
     settings": "A second, by the owner's call: two looks a bot changes when
     the person asks (`app_settings`), in either mode."
   - The window reads and writes them through `src/lib/composer-layout.ts`
     (`src/lib/window-prefs.ts:51-52`). That file was not read.
   - So the window keeps 28 preferences now
     (`packages/phone-protocol/src/app-settings.ts:37-66`). 8 entries are
     in `registry.ts` and 20 are in `registry-window.ts`.
4. **The ids and the wire types move to a new file** (`2f8dffd9b`).
   `packages/phone-protocol/src/app-settings-ids.ts` (55 lines) has the
   tier type (`:4`), `AppSettingRequest` (`:6-13`), the card ids (`:21`) and
   the security rule of the settings card (`:26-30`), with no zod.
   `app-settings.ts` imports and exports them again (`:4-31`). Nothing else
   changes.
5. **A new setting: `desktops.browserIdleTimeout`** (`13e5d88af`,
   `58fc2e23e`). The release note says, under Advanced mode: "browser idle
   time from 3 to 60 minutes, or Never on a desktop".
   - The value is an integer from 0 to 60, or null. 0 keeps unused browsers
     open, and null puts the default back. The place is `browser` and the
     tier is safe (`server/app-settings/registry-config.ts:146-151`).
   - The help says "a Cloud home keeps its own default" (`:147`). On a Cloud
     home the server reads a saved 0 as 3 minutes
     (`server/browser-lifecycle-cleanup.ts:386`), and Settings offers no
     Never (`src/components/BrowserSettingsRows.tsx:104`). The card of a
     bot's 0 still says "Keep unused built-in browsers open"
     (`registry-config.ts:150`).
   - Test: -1 and 61 get 400, 0 gets 200, and Undo writes
     `idleTimeoutMinutes: null` (`host.test.ts:728`).
   - Section 5 problem: "Memory and the number of processes". Never keeps
     each used bot browser open until the app quits
     (`src/locales/en.json:11817`), and a bot can choose it.
6. **`bots.settings` has one more field, `memoryLearnAboutMe`**
   (`d132b09a6`). Its label is "learning facts into About me"
   (`server/app-settings/registry-bots.ts:48`). So a bot can turn off this
   learning for a bot. The new bot fields `localVm`, `voicePlaybackRate`
   and `liveOverride` are not in the strict field list
   (`registry-bots.ts:14-16`, `:36-58`). A bot cannot set them with this
   tool. No entry reads the new `tts.playbackRate` either.
7. **`ai.routing` accepts the new job `turnEffort`** (`7344b99cd`). The
   release note says: "\"Reasoning effort per message\" (off by default)
   lets your decision model pick how hard the AI thinks on bots set to Auto
   effort."
   - The schema of the entry is the decider config with no key fields
     (`server/app-settings/registry-config.ts:55`). That config now has
     `jobs.turnEffort` (`server/decider/config.ts:68`). So a bot can write
     it.
   - The `allowed` text names only `"jobs"?:{"roomRouting"?,"inboxTriage"?}`
     (`registry-config.ts:56`). The bot is not told about the new job. This
     is read from the code, and no test covers it.
   - The line that lifts `provider: "off"` moves from
     `server/decider/index.ts:163` to `:165`.
8. **A new place, `promotions`** ("Settings → Features → Promotional
   messages", `shared/settings-places.ts:107`). It comes from `6638665dc`.
   No setting entry reads it.
9. **Lines that moved.** These citations of the older sections are
   corrected in place, with "at `54a74441f`":
   - `server/app-settings/registry.ts`: each line after 170 moves by 5. For
     example, `:247-261` is now `:252-266`, `:267` is `:272`, `:300-302` is
     `:305-307`, `:318-320` is `:323-325` and `:351` is `:356`.
   - `server/app-settings/registry-window.ts`: the way-in helper `:17-20`
     (at `238f2c67e`) is now `:15-18`.
   - `server/app-settings/registry-config.ts`: the list ends at `:214`, not
     `:208`. `computer.sharing` (`:154-156`) is now `:160-162`.
   - `server/app-settings/host.test.ts`: the Simple-mode block is
     `:469-546`, the provider address block is `:548-574`, the test of
     `voice.baseUrl` is `:603-618`, the way-in test (`:379-390` at
     `96ff84455`) is `:396-407` and the batch test of the budget
     (`:599-627` at `96ff84455`) is `:751-779`.
   - `packages/phone-protocol/src/app-settings.ts` and its new ids file: see
     item 4. The window preferences are `app-settings.ts:37-66`, and the
     limits of a pinned page are `:33`, `:49`.
   - `src/lib/window-prefs.ts`: the setters are at `:41-102`,
     `applyWindowPref` is at `:103-107` (was `:100-104`) and the report is
     at `:109-126` (was `:106-123`).
   - `electron/desktop-prefs.mjs`: `createDesktopPrefs` is at `:98`. The
     cited block `:88-99` is now `:96-107`, and `:92-98` is now `:100-106`.
   - `electron/preload.cjs`: the gated setters are at `:180-183` (the place
     colour), `:231-232` (`rail.setHidden`), `:258-262` (`windowFrame`) and
     `:469-472` (`openAtLogin`).
   - `server/index.ts`: the internal gate is at `:12690-12751`, the
     composition root at `:12197`, the Undo route at `:12147`,
     `undoAppliedChange` at `:9264-9313` and the dispatch of the internal
     routes at `:14066-14068`.

Section 5 problems of the range, in short: "A feature added, then removed
or reversed" (item 1) and "Memory and the number of processes" (item 5).

The readers checked these commits and found no change to a claim of this
file: `9cafdaa69` (tests), `7cc6ec66c` (Enter during text input in the
rename of a pinned panel), `8938a95b1` (an open room thread stays open
when the window gets focus), `310b28c47` (one line height),
`b0dc175c1`, `0897f8978`, `32c7393b3`, `4ac7fd738` (the Features page),
`1f3eaef82`, `32a789012` (desktop notices), `580ed23e2` (new threads),
`f2aae4a25` (the browser egress), `bf5351f81`, `133797902`, `7c2b58ca9`,
`269228826` (bot fields that the tool cannot set), `0cf1372a5` and
`2bfb07681` (`tts.baseUrl` is still read only by Chatterbox,
`server/tts/index.ts:58`, `:78`, `:99`, `:117`, `:164-165`, `:231-240`).

## Changes up to `238f2c67e` (v0.1.187)

From `96ff84455` to `238f2c67e`, the commits of the table change this
feature. Each line number in this section is at `238f2c67e`. "Tag" says if
the commit is in the release v0.1.186
(`git merge-base --is-ancestor <commit> 70eb44c1a`). No commit after
`e1cc6a290` is in a release yet. Item 9 of the section "Changes up to
`54a74441f` (v0.1.190)" gives where the moved lines are at `54a74441f`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| In Simple mode a bot changes a setting and does not switch the app to Advanced mode. `find` and `get` add `inSimple: "set it as usual; never switch modes for it"` to a setting that a bot can set and that only Advanced mode shows. The help of `appearance.advanced` says to change it only when the person asks for Simple or Advanced mode by name | `9ec9245ac`, `c7117aa78`, `652d994f2` | in v0.1.186 | `server/app-settings/host.ts:94-95`; `server/app-settings/places.ts:10`, `:17-18`; `server/app-settings/registry.ts:168`; test `server/app-settings/host.test.ts:472-494` | 3.3 |
| Four window preferences that Simple mode does not draw are refused while the window reports Simple mode: threads in the sidebar, the sidebar tools layout, pinned bots as circles, and pinned pages (unless the window frame is on). The refusal is a 409 before the write budget. (Changed in v0.1.190: the four preferences are saved, and the card says "(shows in Advanced mode)". See the section "Changes up to `54a74441f`", item 1.) | `9ec9245ac`, `c7117aa78` | in v0.1.186 | `server/app-settings/registry-window.ts:12-14`, `:24-35`; `server/app-settings/registry.ts:160`, `:351`; test `server/app-settings/host.test.ts:496-516` | 3.4, 3.12 |
| A place can carry a note that the path text says. The place "Move to My Cloud" says that it is the switch "Keep this computer's bots on this computer", that it shows only with a My Cloud, and that a bot never suggests Import backup on a team's Cloud | `20f37a581`, `58e849bcb` | in v0.1.186 | `server/app-settings/places.ts:12`; `shared/settings-places.ts:13`, `:79` | 5 |
| The place "Room feed" is removed and the place "Suggested replies" is added. No setting entry reads either switch | `ea5500065`, `cc9130bad` | in v0.1.186 | `shared/settings-places.ts:106` | none |
| `voice.baseUrl` writes only `{ tts: { baseUrl } }`. Settings shows and clears the voice server address in AI → Other services | `cc0bf24d8` | in v0.1.186 | `server/app-settings/registry.ts:267`; test `server/app-settings/host.test.ts:574-589` | 4 |
| A bot cannot move a provider address to a new address while a key of that provider is saved. It can still clear the address | `2c0fccb6b` | after v0.1.186 | `server/app-settings/registry.ts:247-261`; test `server/app-settings/host.test.ts:519-545` | 3.6, 4, 8 (point 2), the problems table of section 8 |
| On a server that several people share, the refusal of a setting that is kept for each bot says "not even a bot's own" and that the person changes it on each bot | `a023cb81d`, `2488c9b9f` | after v0.1.186 | `server/app-settings/host.ts:165`, `:286-301`; test `server/app-settings/host.test.ts:179-193` | 3.4 |
| A save that ends with the decision models switched on lifts `provider: "off"`. Only an `app_settings` write of `ai.routing` can set `"off"`, because Settings has no control for it | `24879c660` | after v0.1.186 | `server/decider/index.ts:163`; `server/app-settings/registry-config.ts:51-59`; `server/routes/config.ts:208` | none (see the text below) |
| The full tool list has two more core tools, `set_main_thread` and `chat_folders`, and `coordinate_bots` names its brief limits. `app_settings` is now the fourth largest tool, not the second | `c7cee3fc0` (in v0.1.186), `b01e838f0`, `49bf2560c` (after v0.1.186) | as named | `server/drivers/agents-tool-groups.ts:28-36`; `server/drivers/agents-catalog-goldens/full.tools-list.json:2566-2634` | 3.10, the problems table of section 8 |

`869a1023c` added the setting `desktops.vpsIdle`, and `ac3889709` (both in
v0.1.186) removed it again. The registry has no net change from them.

The reader checked these commits and found no change to this feature:

- Tool definitions and their goldens: `718d02334`, `893932678`,
  `378cc5d8f`, `3529752e9`, `fe523aca3`, `8e4286fec`, `befe659b7`,
  `8083472e1`, `f1b3664bb`, `67a32f672`, `ddf029569`, `b69cab10e`,
  `8b2194805`, `5e1507f0e`, `d23997fc9`, `ba5a437fd`. The applied-card
  lines of `src/components/ApprovalCard.tsx` moved by one
  (`appliedChange` is at `:163-165`).
- The bot patch route: `248379166`, `8f812a76f`, `f4bb2a7f1`, `a04eb5224`.
  Its refusals reach the bot as before.
- `server/config.ts`, `src/state/store.tsx` and `wire.ts` outside the
  settings that the registry reads: `88a285945`, `4a62e5856`, `cb1d803f3`,
  `cff193448`, `551141570`, `13a7a61be`, `d60905781`, `186505629`,
  `835319212`, `f69dd4b78`, `625740715`, `9894cccea`, `7ed5130fd`,
  `a63ca89f1`, `aa155b8c1`, `a6ef46949`, `33aa78d58`.
- `c92fe0490` (after v0.1.186): `PUT /api/config` refuses a sign-in list
  that adds people past the seats of a licence (`server/routes/config.ts`).
  `people.signIn` is owner-only in `app_settings`, so a bot does not reach
  this path.
- Other features, after v0.1.186: `4a6da7d49` (a Chief changes shared
  bots in its departments), `d04ff348b`, `fd927a612`, `e7d2fa536` (the
  width of the thread panel), `ad1765ff2`, `3d4aa2d60` (the idle notice of
  the browser), `999227133` (a test), `41d5e8626`, `d781994b3`,
  `e13241a68`, `e975031fd`, `35f3b0755`, `e910fe3eb`, `16eabc3ac`,
  `1eeba78a5`, `2cf09aa76`, `70b62c8c4`, `ed020447b`, `ef128bc16`,
  `c0e06e60e`, `197d6e589`.
- 54 commits that change only locale text, and the 90 commits that change
  `server/index.ts`. A search of their `server/index.ts` changes for
  `appSettings`, `routeBackedRegistry`, `createAppSettings`,
  `undoAppliedChange` and `window-pref` finds none.

**Simple mode** (`9ec9245ac`, `c7117aa78`). Before, the place text of a
page that only Advanced mode shows said "app_settings set
appearance.advanced true turns it on". So a bot could switch a person from
Simple mode to Advanced mode to reach one setting. Now:

1. The place text says "shown in Advanced mode; the switch is at the bottom
   of Settings" (`server/app-settings/places.ts:10`).
2. `find` and `get` add `inSimple` to a setting that is not owner-only and
   whose place shows only in Advanced mode
   (`server/app-settings/host.ts:94-95`). The bot sets it in either mode.
3. A window preference that Simple mode does not draw is refused while the
   window reports `appearance.advanced === false`
   (`server/app-settings/registry-window.ts:12-14`). The text is "<label>
   shows only in Advanced mode and this app is on Simple, so nothing
   changed. Don't switch modes for it: tell the person in one line that it
   shows in Advanced mode, which they turn on with the switch at the bottom
   of Settings, then ask again." The refusal comes from `describe`, so the
   write budget is not spent (`server/app-settings/registry.ts:160`,
   `server/app-settings/host.ts:180-181`). (Changed in v0.1.190: this
   refusal and its text are gone. The preference is saved, and the card
   says "(shows in Advanced mode)", `registry-window.ts:10-12` at
   `54a74441f`.)
4. Pinned pages are allowed in Simple mode when the window frame is on,
   because the frame's bar shows them (`registry-window.ts:35`). (Changed
   in v0.1.190: pinned pages are always saved. The frame only leaves out
   the added text, `registry-window.ts:30-33` at `54a74441f`.)

**The guard of a provider address** (`2c0fccb6b`). The entries
`providers.anthropic.url`, `providers.xai.url`, `providers.groq.url`,
`providers.meta.url` and `providers.openaiCompat.url` get a `keySaved`
check (`server/app-settings/registry.ts:257-261`). The write refuses a
value when all three are true (`:250-253`):

1. the value is not empty,
2. the value is not the current address,
3. `cfg().<section>.key` is set.

The refusal is `personOnly("<label> (it decides where the saved key is
sent)", "keys")`. It comes from `write`, so it is a 409 after the write
budget is spent, and the single-write path does not give the write back
(`server/app-settings/host.ts:134-135`). A key from an environment variable
counts, because `loadConfig` copies those keys into `cfg`
(`server/config.ts:716-747`).

What the guard does not cover:

- A bot can set a new address while no key is saved. The guard reads the
  key only at the time of the write. For Anthropic, a key that the person
  then types into the secure card goes to that address, because the key is
  sent with `ANTHROPIC_BASE_URL` set to the saved address
  (`server/anthropic-key-env.ts:5-7`). For the other four providers this
  is not verified.
- The Undo of a bot's clear writes the old address back through the same
  `write` (`server/app-settings/host.ts:270`). With a key saved, the old
  address is a new value that is not empty, so the Undo is refused. This is
  read from the code. No test covers it.
- An `engines` add of kind `openai-compat` still sends a saved key to the
  `url` that the bot gives (`server/app-settings/registry.ts:300-302`,
  `:318-320`).
- `voice.baseUrl` gets no `keySaved` (`:267`). A search of `server/tts/`
  finds `tts.baseUrl` read only by the Chatterbox provider.

**The refusal on a shared server** (`a023cb81d`, `2488c9b9f`).
`whyNotOwners` takes a third argument, `perBot`
(`server/app-settings/host.ts:286-292`). `set` passes `entry.where ===
"bot-settings"` (`:165`). That place covers `bots.approvalModes`,
`bots.name`, `bots.color`, `bots.model`, `bots.tools`, `bots.settings`,
`bots.picture` and `bots.skills`. For these entries the reason `shared` is
"Several people share this server, so bots never change settings here, not
even a bot's own." (Changed at `741b0e8684`: see item 1 of the section "Changes up to `741b0e8684` (after v0.1.198)".) It adds "It is set for each bot on its own, so they
change it on every bot they want it for." Other entries keep "Several
people share this server, so bots never change its settings." `show_card`
passes no `perBot` (`:225`).

**The decision models set to "off"** (`24879c660`). The entry `ai.routing`
accepts `"provider":"off"` (`server/app-settings/registry-config.ts:56`).
Settings has no control for that value (commit message). Before this
commit, the Settings switch and a new Workers AI key both left `"off"` in
place, so the helper models stayed off. Now `deciderSavePatch` clears
`provider` when the save ends with `enabled === true` and the save names
no provider (`server/decider/index.ts:163`). A write of `ai.routing` goes
through the same route (`server/routes/config.ts:208`), so a bot that
sends `{"enabled": true}` also clears `"off"`.

## 2. Files read completely

The six reports are in `.research/` of this worktree (not in git). Line
counts are from `wc -l`.

**Group A, the tool core:**
`server/app-settings/host.ts` (298), `server/app-settings/registry.ts`
(402), `server/app-settings/cards.ts` (53), `server/app-settings/places.ts`
(35), `shared/app-settings.ts` (1, a re-export),
`packages/phone-protocol/src/app-settings.ts` (96), `server/direct-apply.ts`
(32).

**Group B, the registries:**
`server/app-settings/registry-bots.ts` (307),
`server/app-settings/registry-config.ts` (210),
`server/app-settings/registry-pictures.ts` (65),
`server/app-settings/registry-window.ts` (60),
`server/app-settings/picture-file.ts` (73), `server/themes/tool.ts` (265).

**Group C, the wiring, the routes, the approval and the secrets:**
complete: `server/drivers/agents-app-settings-tool.ts` (27),
`server/routes/app-settings.ts` (51), `server/host/setting-nudges.ts` (76),
`server/host/engine-hints.ts` (120), `server/drivers/agents-tool-groups.ts`
(53). Ranges: `server/drivers/agents-call.ts` (996) 1-222, 940-996.
`server/drivers/agents-catalog.ts` (886) 1-60, 790-886.
`server/index.ts` (15258) 594-596, 601, 608, 639, 2765, 8312, 9073,
9257-9332, 12180-12183, 12231, 12690-12800, 14040-14110.
`server/host/secret-cards.ts` (692) 101-108, 172-190, 241-246, 391-424,
480-578. `server/surface.ts` (363) 200-240. `server/activity.ts` (361)
70-100. `server/decision-log.ts` (275) 20-75. `server/replies.ts` (210)
1-60. `server/user-errors.ts` (269) 140-155.
`server/bot-link/far-side.test.ts` (230) 155-200. the `app_settings` rows of
`server/drivers/agents-catalog-goldens/profiles.json` (2039) and
`full.tools-list.json` (2549) 2470-2549, both parsed whole as JSON. Extra
ranges for the call path: `server/drivers/agents-client.ts` 8-56,
`server/host/outside-fence.ts` 1-100, `server/bot-link/far-side.ts` 70-78,
`server/host/phones.ts` 60-125, `server/routes/undo.ts` (23) complete.

**Group D, the UI, the wire and the desktop:**
complete: `src/components/SettingsCard.tsx` (29),
`src/components/RichMessageRow.tsx` (74), `src/lib/window-prefs.ts` (125),
`src/lib/window-pref-changes.ts` (17), `src/components/ApprovalCard.tsx`
(598), `electron/desktop-prefs.mjs` (237). Ranges:
`packages/phone-protocol/src/wire.ts` (1000) 15-30, 455-485, 600-700, 993.
`electron/preload.cjs` (820) 68-130, 166-260, 348-365, 455-470, 760-820.
`src/state/store.tsx` (3260) 55, 75-125, 3120-3175.
`src/components/SecretRequestCard.tsx` (311) 50-60, 140-200.
`src/components/AppSettingsRows.tsx` (423) 1-40 and a search for shared
setters. `src/locales/en.json` (12062) the keys of the cards. small ranges
of `electron/talk-main.mjs`, `open-at-login.mjs`, `place-look.mjs`,
`chrome-rail.mjs`, `updates-consent.mjs`, `src/lib/place-look.ts` and
`src/lib/approval-summary.ts`.

**Group E, the server tests:**
`server/app-settings/host.test.ts` (831), `cards.test.ts` (142),
`picture-file.test.ts` (99), `places.test.ts` (93),
`server/routes/app-settings.test.ts` (43),
`server/app-settings.e2e.test.ts` (371), `server/direct-apply.test.ts`
(30), and the `app_settings` block of `server/drivers/agents-call.test.ts`
(780) 1-22, 248-265.

**Group F, the documents and the other tests:**
`docs/superpowers/specs/2026-11-12-app-settings-tool-design.md` (253),
`docs/verification/app-settings.md` (68), `server/themes/tool.test.ts`
(275), `server/themes.tool.e2e.test.ts` (123),
`server/host/setting-nudges.test.ts` (120),
`src/components/SettingsCard.dom.test.ts` (98),
`src/lib/window-prefs.test.ts` (57). The screenshot
`docs/screenshots/app-settings.png` is named only.

**The update to `54a74441f`** (line counts at `54a74441f`):

- Read completely: `server/app-settings/registry-window.ts` (65, was 60),
  `packages/phone-protocol/src/app-settings.ts` (79, was 96),
  `server/app-settings/places.ts` (39), `shared/settings-places.ts` (115).
- Read in part: `packages/phone-protocol/src/app-settings-ids.ts` (55, new)
  1-31, 54-55. `server/app-settings/registry.ts` (412, was 402) 1-5,
  150-180, 245-360. `server/app-settings/registry-config.ts` (216, was 210)
  45-62, 140-163. `server/app-settings/registry-bots.ts` (308, was 307)
  12-17, 34-60. `server/app-settings/host.test.ts` (983, was 831) 396-407,
  469-574, 603-618, 728-779. `src/lib/window-prefs.ts` (128, was 125)
  1-60, 100-128. `src/lib/window-prefs.test.ts` (68, was 57) by its diff.
  `src/lib/thread-preferences.ts` (81) 26-36, 70-81.
  `src/lib/thread-fold-preferences.ts` (68) 55-68.
  `src/components/SidebarThreadLabels.tsx` (219) 34-46.
  `src/components/settings/pages/AppPages.tsx` 175-180.
  `server/decider/index.ts` (415) 74-90, 115-170.
  `server/decider/config.ts` 65-70, 89-93.
  `server/browser-lifecycle-cleanup.ts` 378-388.
  `src/components/BrowserSettingsRows.tsx` (192) 74-107. `DESIGN.md` (452)
  56-71.
- The batch-16 leftover: `electron/desktop-prefs.mjs` (275, was 237)
  10-20, 96-108. `electron/preload.cjs` (872, was 820) 176-183, 224-232,
  253-262, 459-472. `server/index.ts` (15157, was 15258) at the lines of
  item 9 of the section "Changes up to `54a74441f`". The preload ranges
  of group D are at `96ff84455` and are not mapped one by one.

**Checked by the main session:** `host.ts:18-21`, `:86-104`, `:116-149`,
`:160-172`, `:259-277`. `registry.ts:114-122`, `:130-161`, `:247-263`,
`:311-346`, `:365-386`. `registry-bots.ts:10-17`, `:84-100`, `:196-212`.
`registry-window.ts:9-14`. `agents-tool-groups.ts:26-37`.
`routes/app-settings.ts:28-49`. `electron/desktop-prefs.mjs:88-99`
(`:96-107` at `54a74441f`).
`src/lib/window-prefs.ts:100-104`. `ApprovalCard.tsx:162-165`.
`server/config.ts:884-904`. `server/index.ts:9280-9332`, `:12178-12184`
(`:9261-9313`, `:12144-12150` at `54a74441f`).
The spec `:5-12`. From the tests: `host.test.ts:452-456`, `:479-487`,
`app-settings.e2e.test.ts:141-148`. `shared/settings-places.ts:1-12`.

**The update to `2bd09a761d`:** read completely `shared/settings-places.ts`
(125 lines). Read in part: `server/config.ts:214`, `:360-388`,
`server/routes/config.ts:155-175`, `server/index.ts:11586` and
`docs/feature-flags.md:62`.

## 3. How it works

### 3.1 The parts

| Part | File | Job |
|---|---|---|
| Tool schema | `server/drivers/agents-app-settings-tool.ts` | The schema that a model sees. "The tiers and every guard live in server/app-settings/" (`:1-2`) |
| Proxy branch | `server/drivers/agents-call.ts:963-967` | Sends the arguments to the server, returns the text |
| Internal route | `server/routes/app-settings.ts:9-18` | `POST /api/internal/app-settings`, inside the internal capability gate |
| Host | `server/app-settings/host.ts` | The actions, the guards, the write budget, the applied card, the Undo records |
| Registry | `registry.ts`, `registry-bots.ts`, `registry-config.ts`, `registry-pictures.ts`, `registry-window.ts` | The setting entries |
| Pictures | `server/app-settings/picture-file.ts` | Copies a picture file of the bot into the attachment store |
| Themes | `server/themes/tool.ts` | Five theme actions of the same tool |
| Places | `server/app-settings/places.ts` | Search in the index of the Settings window |
| Settings cards | `server/app-settings/cards.ts`, `src/components/SettingsCard.tsx` | `show_card` |
| Window preferences | `server/routes/app-settings.ts:23-51`, `src/lib/window-prefs.ts` | The server side and the window side |
| Undo | `server/routes/undo.ts`, `server/index.ts:9283-9332` (`:9264-9313` at `54a74441f`), `host.ts:259-277` | The Undo button |
| Applied card UI | `src/components/ApprovalCard.tsx:162-164`, `:270-341` | The one-line card with Undo |

All parts are made in one long line of the composition root
(`server/index.ts:12231`, `:12197` at `54a74441f`). The registry is `routeBackedRegistry` with the
route handlers that the Settings window uses: config, bot order, bot patch,
sidebar sections, instances, starter awake and skills. The host gets
`turnOwner` and `ownerRefusal` from `phones`, `guestDriven`, `automated`,
`requestCredential` from the secret cards, and `pictures`.

### 3.2 A call, from the engine to the host

1. The engine calls the MCP tool `app_settings` of the `agents` server (see
   [`agent-tools.md`](agent-tools.md)).
2. The proxy checks the arguments against the full schema, with its
   `maxLength` limits (`agents-call.ts:216-222`).
3. The proxy sends `POST /api/internal/app-settings` with the raw
   arguments only, and the bearer token of the turn
   (`agents-call.ts:964`, `agents-client.ts:42`). The body has no bot id
   and no thread id.
4. The internal gate finds the capability of the token. No capability:
   401 `unauthorized` (`server/index.ts:12726-12729`, `:12693-12696` at
   `54a74441f`). The capability holds
   the bot, the thread, the generation (the turn), the depth and the grants.
5. The gate applies the fences (`index.ts:12737-12738`, `:12704-12705` at
   `54a74441f`):
   - A turn that "came in from outside" (guest-driven): the route is not on
     the allow list of `server/host/outside-fence.ts`. The gate refuses it
     with "This work came in from outside, so it can't do that here.
     ..." (`outside-fence.ts:75`).
   - A bot-API thread, a read-and-draft turn and a linked bot are also
     refused.
6. The gate refuses a query or body that names another bot or thread:
   "the internal capability belongs to a different bot"
   (`index.ts:12759-12769`, `:12726-12736` at `54a74441f`).
7. After the body is read, a turn that ended gets `TURN_ENDED_REFUSAL`
   (`index.ts:12770-12779`, `:12737-12746` at `54a74441f`).
8. The route calls `appSettings.handle(body, internalCapability)`
   (`index.ts:14098-14100`, `:14066-14068` at `54a74441f`). The whole
   capability is the `turn` of the host.
   So the bot, the thread and the turn come from the token, never from the
   arguments.
9. The proxy returns `{ text }` on success, or `{ text: error, isError:
   true }` (`agents-call.ts:965-966`). All words come from the host.

### 3.3 The actions

The action list is in the schema (`agents-app-settings-tool.ts:14`):
`find`, `get`, `set`, `show_card`, `places`, `theme`, `set_theme`,
`add_theme_asset`, `theme_history`, `undo_theme`. There is no `list` action
and no `undo` action. Undo is the button on the card (section 3.7).
(Out of date at `551b3a887f`: the schema has 12 actions, with `about`
and `doctor`, at `agents-app-settings-tool.ts:15`. See item 4 of the
section "Changes up to `551b3a887f` (v0.1.199 and after)".)

1. **`find`** (`host.ts:235-241`): a search by words over the id, the
   label, the synonyms and the help (`registry.ts:349-362`). It returns up
   to 8 entries (`FIND_LIMIT`, `host.ts:21`) as JSON: `id`, `label`,
   `tier`, `value`, `where`. A setting that is not owner-only, and whose
   place shows only in Advanced mode, also gets `inSimple: "set it as usual;
   never switch modes for it"` (`host.ts:94-95` at `238f2c67e`, changed in
   v0.1.187). The two window preferences of v0.1.190,
   `appearance.usageIndicator` and `appearance.composerOrder`, have the
   place `tool-calls`, which Simple mode lists. So they get no `inSimple`
   (`registry.ts:171-175`, `shared/settings-places.ts:102` at
   `54a74441f`). With no match, it searches the places and says
   `No setting you can change matches "<words>". Where the person finds it
   in the app: <places>` (`host.test.ts:135`).
2. **`places`** (`host.ts:242-246`): up to 6 places for the words
   (`places.ts:20-30`), or the full list. "name a menu only as find or
   places gives it, never a guessed one" (the tool description).
3. **`get`** (`host.ts:247-252`): one entry with its help, its allowed
   values and a `change` line by tier: "set applies at once, with Undo on
   the card", "set with no value opens a secure card", or "only the person,
   in <place>". Unknown id: 404 "No setting with id X. Use action find
   first."
4. **`set`**: section 3.4.
5. **`show_card`**: section 3.8.
6. **The theme actions**: section 3.9.
7. Any other action: 400 with the list of actions (`host.ts:256`).

`find`, `places` and `get` work in any turn that the internal gate admits.
They do not check the owner (`host.ts:235-252`). The refusal of a `set`
says "you may still read settings" (`host.ts:164`).

### 3.4 `set`: the guards, in order

`host.ts:157-188`:

1. Find the entry. None: 404 "No setting with id ... Use action find
   first."
2. The bot must exist: 404 "This bot no longer exists."
3. Tier `owner-only`: 403 `<label> is changed only by the person, in
   <place>. Tell them where in one line; do not try another way.`
   (`registry.ts:114`). This refusal comes before the owner check, so it
   holds in every turn.
4. Not the owner's own turn: 403 "Settings change only in the owner's own
   conversation. Nothing changed; you may still read settings." and a
   reason (`host.ts:163-164`). The reason comes from `whyNotOwners`
   (`host.ts:284-298`):
   - `shared`: "Several people share this server, so bots never change its
     settings." For a setting in the place `bot-settings` (approval mode,
     name, colour, model, tools, other bot settings, picture, skills), the
     text is "Several people share this server, so bots never change
     settings here, not even a bot's own." It adds "It is set for each bot
     on its own, so they change it on every bot they want it for."
     (`host.ts:165`, `:286-292` at `238f2c67e`, changed in v0.1.187).
     At `741b0e8684` the words and the first sentence change: see item 1
     of the section "Changes up to `741b0e8684` (after v0.1.198)".
   - `service`: the server is set up as a shared or hosted server.
   - `guest`: "A guest writes in this conversation".
   - `someone-else`: asking again here does not work. The person must start
     a new conversation that only they write in.
   - `not-owner`: the turn was started by a routine, webhook or app that the
     owner did not write.
   - `memory-changed`: the memory of the bot changed in a conversation that
     the owner did not write: "tap Mark reviewed and ask again".
   - `unproven` and `unknown`: the turn "can't be tied to a message the
     owner sent here".
5. Tier `secret`: section 3.6.
6. Parse the value (`host.ts:33-43`, `:174-175`). The schema of the entry
   (zod) reads the value. If that fails and the value is text, the host
   reads it as JSON and tries again. So `"45"` becomes 45. Failure: 400
   `<label> takes <allowed>. <issues>`.
7. A routine or automation turn may not set `bots.settings` with
   `computer: "local"`: 403 "A routine or automation can't keep a bot on
   this computer. Nothing changed ..." (`host.ts:176-178`). Other changes
   in such a turn are not refused by this step. The owner check of step 4
   refuses a routine that the owner did not write.
8. The `describe` function of the entry can refuse: 409 (`host.ts:179-180`).
   This refusal spends no write of the budget. At `54a74441f` only a way in
   that a bot turns off is refused here (`registry-window.ts:15-18`). From
   v0.1.186 to v0.1.189, a window preference that Simple mode does not draw
   was refused here too. (Changed in v0.1.190: that refusal is gone, see
   section 3.12.)
9. Spend one write of the budget: 429 "This turn has already changed 10
   settings. Ask the user to send a new message before changing more."
   (`host.ts:99-104`, `:181-182`). The budget is 10 writes for each turn
   generation (`WRITE_BUDGET`, `host.ts:19`). The map keeps 200
   generations, and it removes the oldest (`host.ts:103`).
10. An entry that takes a file (a picture): copy the file first
    (section 3.11). Refusal: 400.
11. Apply (section 3.5). If the apply fails after a picture was copied, the
    copy is removed (`host.ts:186`).

The approval level of the bot is not read in this flow. The tests and the
spec say so:

- "every other setting applies at once with Undo, Full access or not"
  (`host.test.ts:452`).
- "No card waits on an answer, at every approval level" (spec `:71`).

`server/direct-apply.ts` states the same rule for the other tools that
change a bot: a change "applies at once at every level, with an Undo
notice" (`direct-apply.ts:1-5`). `app_settings` does not call its
functions. It imports only the text `UNDO_STALE` (`host.ts:8`).

### 3.5 Apply: the change, the card and the log

`host.ts:116-155`:

1. **Many bots in one call** (`writeBatch` and a value with `botIds`,
   `host.ts:121-129`): the entry writes each bot, skips a bot that refuses,
   and returns the change text, the values before and the skipped bots.
   If all bots refuse, the host gives back the write of the budget
   (`releaseWrite`, `:124`) and returns 409.
2. **One value** (`host.ts:130-135`):
   1. `before = await entry.current(value)`: the value that Undo writes
      back.
   2. `was = entry.read()`: the text for the card.
   3. `refusal = await entry.write(value)`. A refusal returns 409. This
      path does **not** give back the write of the budget (`:134`). The
      batch path does (`:124`). The spec says a refused set "does not spend
      it" (spec `:129-130`). The code differs.
3. `after` is `entry.undoTag(before)` when the entry has one, or else
   `entry.read()` (`host.ts:136-137`). Undo compares the value at that time
   with this tag.
4. A new `requestId` (a random UUID) (`host.ts:139`).
5. The host appends a bot message of kind `options` to the thread
   (`host.ts:143-147`):
   - `card.title` "Changed {label}", `card.subtitle` `<before> → <after>`
     (or "not set"), `options: []`, `requestId`, `tool: "app_settings"`,
     `fixedOptions: true`,
   - `appSettingRequest: { settingId, label, before?, after, tier }`,
   - `answered: "allow"`, `dismissed: true`, `autoApplied: true`.
   - In a group thread, the card has `from` (the id, name and colour of the
     bot) (`host.ts:98`).
6. `undoable.set(requestId, { entry, before, after })` (`host.ts:148`;
   `:153` at `551b3a887f`).
   This map is in memory (`host.ts:88`; `:92` at `551b3a887f`).
7. `appendDecision` writes a decision row: `summary "<id>: <before> →
   <after>"`, `decision: "auto-approved"`, `source: "app-settings"`
   (`host.ts:149`; `:154` at `551b3a887f`).
8. The reply is 200 "Changed X from A to B." or "Done: <change>. X now:
   Y.", a note of skipped bots, and "The user can undo it from the card in
   the conversation." (`host.ts:150-154`).

The value in the card is display text only, "never a key"
(`app-settings.ts:7`, `app-settings-ids.ts:6` at `54a74441f`). A test checks that a key is in no reply, message or
decision row (`host.test.ts:335`, `:361-362`).

### 3.6 A secret: the secure card

`host.ts:165-172`:

1. A `set` on a secret entry with a value: 400 "Never send a key or token
   as a value. Call set on <id> with no value: a secure card asks the user
   for it, and you never see it."
2. Spend one write of the budget (429 if none is left).
3. Call `deps.requestCredential(bot, threadId, { credentialId, reason })`.
   This is the same function as the tool `request_credential`
   (`server/index.ts:12231`, `:12197` at `54a74441f`,
   `server/host/secret-cards.ts:531-576`). See
   [`write-only-secrets.md`](write-only-secrets.md). For this path:
   - The secret entries are made from `CREDENTIAL_TARGETS`, with the id
     `keys.<credentialId>` (`registry.ts:265-272`). The spec counts 19
     (spec `:122`).
   - `reason` is cut to 240 characters (`secret-cards.ts:546`). The schema
     has the same limit.
   - The card is a `kind: "secret"` message with a named target, not the
     custom secret card (`src/components/SecretRequestCard.tsx:52`). The
     window saves the key in the desktop store or through the config route
     (`SecretRequestCard.tsx:147-181`).
4. The key is already set: 200 `<label> is already set. To replace it, the
   user changes it in <place>.`
5. The card could not be posted: the status and the error, or "The secure
   card could not be shown."
6. Else 200: `A secure card for <label> is ready in <product>. End this
   turn now and say in one line that you are waiting for it; <product>
   resumes you when the user saves it or declines. You never see the key.`
7. The person saves or declines. The secret cards resume the turn
   (`secret-cards.ts:409-423`).

Other guards for keys:

- `withoutKeys` refuses any value with a field name that matches
  `/key|token|secret|password/i` (`registry.ts:116-122`): "Never put a key
  or token in the value. Save it first with set on keys.<id> (a secure card
  asks the user), then name that id in keyFrom."
- The read of a secret entry is "set" or empty (`registry.ts:270`).
- The read of a config section removes the fields with such names, at all
  depths (`registry-config.ts:15-18`).

**A saved key goes to an address that the bot gives.** To add an
OpenAI-compatible engine, the bot sends a `url` (free text, 1 to 512
characters) and `keyFrom`, the name of a saved provider key
(`registry.ts:133`, `:138`). The server reads the saved key and gives it to
the new engine (`registry.ts:313-315`). The bot never sees the key
(`host.test.ts:331-335`). But the engine sends that key to the address of
the bot. The e2e test shows the key in the config of the new instance
(`server/app-settings.e2e.test.ts:143-145`). The comment at
`registry.ts:134-135` still says the server reads the key "at the moment
the owner taps Change". That tap was removed on 2026-11-13 (spec `:5-6`).
At `238f2c67e` this path is the same (`registry.ts:300-302`, `:318-320`).

**A provider address with a saved key.** A bot cannot move the address of
Anthropic, xAI, Groq, Meta or the OpenAI-compatible provider to a new
address while a key of that provider is saved. It can clear the address
(`registry.ts:247-261` at `238f2c67e`, changed in v0.1.187). The section
"Changes up to `238f2c67e` (v0.1.187)" lists what this guard does not
cover.

### 3.7 Undo

The button calls `POST /api/threads/:id/undo` with `{ requestId }`
(`ApprovalCard.tsx:274`, `server/routes/undo.ts:13-21`).

1. No `requestId`: 400 "requestId is required".
2. The route checks the right to tap the button with
   `cardAnswerRefusal(auth, threadId, requestId, "allow")`: the same check
   as an answer to that card (`index.ts:12181`, `:12147` at `54a74441f`).
   Refusal: 403.
3. `undoAppliedChange` finds the message with that `requestId`. None: 404
   "this change is no longer in the conversation"
   (`index.ts:9286`, `:9267` at `54a74441f`). The bot comes from the conversation, "never from the
   card payload" (`:9287`).
4. A card with `appSettingRequest` goes to `appSettings.undo`
   (`index.ts:9321`, `:9302` at `54a74441f`), which does these steps (`host.ts:259-277`):
   1. The card is already undone: `already_undone`.
   2. No Undo record in memory, or the card is not "allow": 409 "This
      change can't be undone here." (`:265-266`).
   3. The value now differs from the stored `after` tag: 409 `UNDO_STALE`,
      "Changed since, so it can't be undone here."
      (`:267-268`, `direct-apply.ts:15`).
   4. `before` is undefined: "The earlier value is not one that can be set
      back."
   5. Write `before`. A refusal: the host updates the stored `after` to the
      value now, so that a retry compares with the new value, and returns
      409 (`:270-273`).
   6. Success: remove the record, and patch the card with `undone: true`
      (`:274-275`).
5. Not claimed: 409 "Only a change that applied on its own can be undone
   here." (`index.ts:9322`, `:9303` at `54a74441f`).
6. Stale: the reply has the code `changed-since` (`index.ts:9324`, `:9305`
   at `54a74441f`).
7. Success: a decision row `decision: "user-undone", source: "user"`
   (`index.ts:9329`, `:9310` at `54a74441f`), and 200 `{ ok: true, undone: true }`.

Edge cases:

- **A restart.** The Undo records are in a `Map` in memory (`host.ts:88`;
  `:92` at `551b3a887f`).
  The card stays in the stored thread, and the window still draws its Undo
  button (`ApprovalCard.tsx:164`). After a restart, a tap gets "Couldn't
  undo: This change can't be undone here." The spec knows this: "After a
  server restart an older applied card's Undo answers 'This change can't be
  undone here.'" (spec `:116-118`). No test covers it.
- **Many bots.** The Undo of a batch writes each bot back. A bot that
  refuses stays in the list, and the list is changed in place, so a retry
  writes only the rest (`registry-bots.ts:174-188`). The reply is
  `invalid` with the refusal of that bot (`host.test.ts:789-803`).
- **Stale per field.** For `bots.settings`, the tag holds only the fields
  that the change touched, so a change of another field does not block
  Undo (`registry-bots.ts:286-303`, `host.test.ts:769-787`).
- **Archive.** Archiving a Chief of Staff also clears `chiefOfStaff`
  (`registry-bots.ts:253`). The Undo restores only `archived`
  (`:252`), so the bot is no longer Chief of Staff after the Undo.
- **Approval mode.** The Undo of a bot that put itself on Ask puts it back
  on Full access with no question (`app-settings.e2e.test.ts:207-215`).
  That is the tap of a person, so it is correct.
- **First change.** A setting that was never saved reads as the default,
  so the Undo of its first change writes the default
  (`host.test.ts:225-237`).

### 3.8 `show_card`: a real control in the chat

`host.ts:216-231`, `server/app-settings/cards.ts`:

1. Only two cards exist: `other-computers` and `ai-sign-in`
   (`app-settings.ts:22`, `app-settings-ids.ts:21` at `54a74441f`). Another id: 404 "No settings card X. Cards:
   other-computers, ai-sign-in." The test tries `__proto__` and
   `constructor` too (`cards.test.ts:49-57`).
2. The bot must exist, and the turn must be the owner's own: 403 "A
   settings card shows only in the owner's own conversation, when they
   asked. Nothing was shown."
3. The card is not on this computer (a Cloud, a server with no desktop
   app): 200 `No card shown: <label> is set in the <product> desktop app on
   the computer itself, in <where>.` (`cards.ts:51-53`).
4. In a room: 200 "No card shown: a settings control is not drawn in a
   room." (`cards.ts:47-49`).
5. Spend one write of the budget (`host.ts:227`).
6. Append a `kind: "text"` message with the fixed text of the card and
   `settingsCard: { id }` (`host.ts:229`).
7. Reply with a fixed status (`cards.ts:41-44`): "Card shown: <label>.",
   then "on" or "not known", never "off", and "Only the user can change it;
   you cannot, and you never see what the card shows."

The security rule: "what the control shows (code, link, address) is read
by the window and never stored or sent to a bot" (`app-settings.ts:25-26`,
`app-settings-ids.ts:26-27` at `54a74441f`).
A test checks that the reply, the row and the transcript of the engine have
no address, link or pairing code (`cards.test.ts:91-98`). The replay of the
row to the engine is a fixed block of records of the app
(`server/replies.ts:34-38`, `cards.test.ts:102-105`).

### 3.9 The theme actions

`server/themes/tool.ts`. A theme belongs to the person who started the
turn, not to the bot (`:1-3`, `:25-26`). With no such person, the actions
are refused with 403 (`host.ts:205-206`). At `741b0e8684` the text of that 403 depends on
the reason (`host.ts:207-214`): see item 2 of the section "Changes up to
`741b0e8684` (after v0.1.198)".

1. `theme`: the current theme, the built-in skins, the saved themes and a
   guide to write a theme (`tool.ts:90-103`). No write.
2. `set_theme`: save a theme from JSON and wear it, or wear a built-in skin,
   or `none` to go back to the default (`tool.ts:106-131`). The CSS may not
   load anything from the internet (`tool.test.ts:103-106`). It goes
   through `apply`, so it has the applied card and Undo, and it spends the
   budget (`host.ts:211-213`).
3. `add_theme_asset`: copy a picture from the bot's folders or from an
   attachment of this conversation into a theme (`tool.ts:216-260`). It has
   no card and no Undo. A HEIC photo is refused with a hint to convert it.
   The limit is 10 MB (`tool.test.ts:272-273`).
4. `theme_history`: the look changes, newest first (`tool.ts:133-139`).
5. `undo_theme`: go back by `steps` or to an `index` of the history
   (`tool.ts:142-157`). It writes a new change with an applied card.

The theme store is on disk (`createThemeStore({ dataDir })`,
`tool.test.ts:47`). So `undo_theme` works after a restart, but the Undo
button of a theme card does not (it uses the same memory map).

### 3.10 How the tool is registered, and its size

- `APP_SETTINGS_TOOL_DEFINITION` is the last entry of `TOOL_DEFINITIONS`
  (`agents-catalog.ts:12`, `:804`).
- It is in `CORE_TOOLS`: "What every bot keeps" (`agents-tool-groups.ts:27-36`).
  No tool group that a person can turn off removes it.
- No filter of the catalog removes it: not the room filter, not the Chief
  filter (`agents-catalog.ts:814-886`). It is in all 33 golden profiles
  (`profiles.json`).
- Its size in the golden file: 2,387 characters as compact JSON (the
  description is 1,074, the schema 1,258). That is about 3.2% of the full
  list of 68 tools (74,752 characters). Only `trigger` (5,609) is larger,
  and `coordinate_bots` has the same size (`full.tools-list.json:2479-2547`).
  At `238f2c67e` the size of `app_settings` is the same, but the full list
  has 70 tools and 76,703 characters, so it is about 3.1%. `trigger`
  (5,609), `show_html` (2,455) and `coordinate_bots` (2,402) are larger
  (`full.tools-list.json:2566-2634`, changed in v0.1.186 and v0.1.187). The update
  counted with `json.dumps` and no spaces. That count gives 74,683 at
  `96ff84455`, not 74,752, so the two methods differ by 69 characters.
- The advertised schema drops the `maxLength` of `query` (200), `value`
  (4,000), `reason` (240), `theme` (120,000) and `path` (1,024). Only `id`
  keeps `maxLength: 80`. The proxy still checks all limits on a call
  (`agents-call.ts:219`, `agents-catalog.ts:850-855`).
- The schema has no bot id and no thread id. A per-bot setting names its
  bot inside `value`.
- The spec planned "one tool with a short schema" with three actions
  (spec `:32`, `:79-86`). It grew to 10 actions.

Two hints of the server tell a bot to use the tool:

- After two failed turns of the AI in a conversation, the turn gets a note:
  "offer to switch you to another model; if they agree, choose one with
  list_models and change it with app_settings set bots.model." Only in the
  owner's turn. Else the note says the owner can switch it
  (`server/host/setting-nudges.ts:34-38`). Its state is a file in the data
  folder, written atomically (`:41-51`).
- When a person keeps a bot on "This computer", the bot is told to set
  `bots.settings` `computer: "local"` for itself (`server/surface.ts:224-226`).

### 3.11 Pictures

`bots.picture` (`{ botId, path }`) and `profile.photo` (`{ path }`) take a
file (`registry-pictures.ts:28-62`). `picture-file.ts:46-67`:

1. Open the file with `openMessageFile` in the bot's working folder, its
   workspace or the attachment store, with "no link at the end" and a size
   limit (`:43-49`).
2. Refusals: not found (404 text), outside the folders ("is outside your
   workspace, your working folder and this conversation's files"), more
   than 5 MB ("That file is over 5 MB. Use a smaller picture.") (`:33-39`).
3. A file in the attachment store must belong to this conversation
   (`:54-55`).
4. The type comes from the bytes, never from the name. Only PNG, JPEG, GIF
   and WebP (`:56-58`). An SVG with a script is refused
   (`picture-file.test.ts:58`).
5. The file is copied into the attachment store, and the value becomes an
   `avatarUrl` (`:59-63`).
6. An empty path takes the picture off (the mascot face) (`registry-pictures.ts:20`, `:48`).

The old picture file is not deleted on a replace or an Undo.

The spec makes `profile.photo` owner-only (spec `:10`). The code makes it
`safe` (`registry-pictures.ts:55`), and the tests set it
(`host.test.ts:421`, verification `:36-43`).

### 3.12 Window preferences

26 preferences live in the window or in the desktop shell, not in the
config file (`app-settings.ts:56-83`): the skin, the font, the chat width,
the send key, the sounds, bubbles, threads, the tools layout, pinned
circles and pages, the computers rail, the window frame, the sidebar
colour, follow-up, notifications, analytics, "open at login", the talk
shortcut, product emails, and the ways in (Wi-Fi, relay, Tailscale, keep
awake). (Changed in v0.1.190: there are 28. The two new ones are usage
beside the model and the order of the message box buttons,
`app-settings.ts:37-66` at `54a74441f`.)

1. The window reports the values that it can read with `PUT
   /api/window-prefs` `{ values }`, 200 ms after a change
   (`src/lib/window-prefs.ts:106-123`, `:117-126` at `54a74441f`). Only the owner or an admin may
   report: else 403 "Only the owner's window reports its preferences."
   (`server/routes/app-settings.ts:32`). Unknown ids and bad values are
   dropped (`:35-37`).
2. The server keeps the reported values in a map in memory (`:29`). A
   `read` of the entry is that map.
3. A `set` calls `write(id, value)` (`:43-49`):
   1. No window of the owner holds the event stream: "Open <product> on
      this computer first; this setting lives in the app window."
   2. The window never reported that id (for example, a browser with no
      desktop bridge): "The open <product> window can't change this here.
      It is changed in <product>'s desktop app on this computer."
   3. Else the server **first stores the new value**, then sends the event
      `{ kind: "window-pref", id, value }` to admin windows, and returns
      success.
4. The window checks the value against the same schema and calls the
   setter of that preference (`window-prefs.ts:100-104`, `:103-107` at
   `54a74441f`). A bad value, a
   refused bridge call or an error is ignored with no message. Then the
   window reports again.

So the bot can be told "Changed" while the window did not change. The spec
names this gap: a bridge that refuses "leaves the old value in the next
report while the bot was told it changed" (spec `:250-252`). After a server
restart the map is empty, and a `set` is refused until the window reports
again.

On the desktop, the preload gates some setters with "a local page or a
click of the person" (`electron/preload.cjs:178-181`, `:226-227`,
`:253-257`, `:459-462`, at `54a74441f` `:180-183`, `:231-232`, `:258-262`,
`:469-472`). The event of a bot has no click. On the app's own
page the gate passes, so the bot can change the window frame, the rail, the
place colour and "open at login". On a page of another server it fails.

A **way in** can be turned on by a bot, but only the person can turn it
off: "turning it off can cut off the device the person is using now"
(`registry-window.ts:11-14`, `host.test.ts:379-390`). At `238f2c67e` the
lines are `registry-window.ts:17-20`. At `54a74441f` they are
`registry-window.ts:15-18` and `host.test.ts:396-407`.

**Simple mode** (changed in v0.1.186, and again in v0.1.190). From
v0.1.186 to v0.1.189, while the window reported
`appearance.advanced === false`, four preferences were refused, because
Simple mode did not draw them (`registry-window.ts:12-14`, `:24-35` at
`238f2c67e`). At `54a74441f` a bot sets each of them in either mode, and
the mode does not change:

1. `appearance.showThreads` is saved with no added text. Simple mode now
   lists the threads under each bot row while the person's saved choice is
   on (`registry-window.ts:22-23`, `src/lib/thread-fold-preferences.ts:58-67`).
   In Simple mode the window reports this preference as that saved choice
   (`src/lib/window-prefs.ts:48`, `src/lib/thread-preferences.ts:27-35`).
   So Undo puts Simple mode back as it was.
2. `appearance.toolsLayout`, `appearance.pinnedCircles` and
   `appearance.pinnedPages` are saved, and the card line ends with
   " (shows in Advanced mode)" (`registry-window.ts:10-12`, `:24-33`).
   Pinned pages get no added text while the window frame is on (`:32`).
3. A window that never reported `appearance.advanced` gets no added text,
   because the check is `read("appearance.advanced") === false` (`:12`).

### 3.13 Limits

| Limit | Value | Source |
|---|---|---|
| Writes for each turn | 10 (a `set`, a secret card, a `show_card`, a theme write. A batch counts as 1) | `host.ts:19`, `host.test.ts:599-627` (`:751-779` at `54a74441f`) |
| Turns kept in the budget map | 200 | `host.ts:103` |
| `find` results | 8 | `host.ts:21` |
| `places` results | 6 | `places.ts:20` |
| `query`, `id`, `value`, `reason` | 200, 80, 4,000, 240 characters | `agents-app-settings-tool.ts:15-23` |
| `theme`, `path` | 120,000, 1,024 characters | same |
| Bots in one batch | 1 to 200, or `"all"` | `registry-bots.ts:13` |
| Bot instructions (`soul`) | 4,000 characters | `registry-bots.ts:39` |
| Picture file | 5 MB, PNG, JPEG, GIF, WebP | `picture-file.ts:11-12` |
| Theme file | 10 MB | `tool.test.ts:272-273` |
| Pinned web pages | 6, http(s) only, 2,048 characters | `app-settings.ts:52`, `:68` (`:33`, `:49` at `54a74441f`) |
| Message box buttons in `appearance.composerOrder` | 5, each once (changed in v0.1.190) | `app-settings.ts:51` at `54a74441f` |
| `desktops.browserIdleTimeout` | 0 (never) to 60 minutes, or null (changed in v0.1.190) | `registry-config.ts:148` at `54a74441f` |
| Engine models | 64 | `registry.ts:138` |
| Provider address | http(s), 2,048 characters, or empty | `registry.ts:101` |

## 4. The data

**The tier and the entry** (`registry.ts:28-68`):

```ts
type SettingTier = "safe" | "secret" | "owner-only";
Base     = { id, label, help, where: SettingsPlaceId, synonyms, read(): string };
Writable = { tier: "safe", value: zod, allowed, fromFile?, current(value), write(value) -> refusal | null,
             writeBatch?, describe?, undoTag? };
Secret   = { tier: "secret", credentialId };
OwnerOnly = { tier: "owner-only" };
SettingEntry = Base & (Writable | Secret | OwnerOnly);
```

The spec says: "The tier is the whole policy. Handlers branch on the tier,
never on the id." (spec `:56`). One exception exists in the host: the guard
for `bots.settings` with `computer: "local"` (`host.ts:176-178`).

**The settings.** The registry joins nine lists in this order
(`registry.ts:346`): safe, providers, engines, bots, pictures, config,
window, secret, owner. `writable()` gives every entry of the first seven
lists the tier `safe` (`registry.ts:153`).

| Group | Ids (examples) | Tier | Written through |
|---|---|---|---|
| App (`registry.ts:166-245`, `:166-250` at `54a74441f`) | `appearance.skin`, `appearance.usageIndicator` and `appearance.composerOrder` (both new in v0.1.190), `general.language`, `bots.order`, `bots.pinned`, `bots.groups`, `threads.maxConcurrentPerBot`, `threads.eventLogRetentionDays`, `rooms.turnTimeoutMinutes`, `mcp.callTimeoutMinutes`, `bots.defaultModel` | safe | config, bot order, sidebar routes, window |
| Providers (`:247-263`) | `providers.anthropic.url`, `providers.xai.url`, `providers.groq.url`, `providers.meta.url`, `providers.openaiCompat.url`, `providers.openaiCompat.model`, `voice.baseUrl`. At `238f2c67e` (`:247-268`): a new address for one of the first five is refused while its key is saved, and `voice.baseUrl` writes only `{ tts: { baseUrl } }` (changed in v0.1.186 and v0.1.187) | safe | `PUT /api/config` |
| Engines (`:282-320`) | `engines`: add `ollama`, `lmstudio`, `openai-compat` (with `keyFrom`), `bedrock`. `remove` is refused as owner-only text | safe | instances routes |
| Bots (`registry-bots.ts:196-305`) | `bots.approvalModes`, `bots.name`, `bots.color`, `bots.model`, `bots.archived`, `sidebar.showHelper`, `bots.tools`, `bots.settings` (about 20 fields: title, description, instructions, computer, memory, voice, browser, connected apps and more) | safe | `PATCH /api/bots/:id` |
| Pictures (`registry-pictures.ts`) | `bots.picture`, `profile.photo` | safe | bot patch, config |
| Config (`registry-config.ts:45-208`, `:45-214` at `54a74441f`) | `desktops.browserIdleTimeout` (new in v0.1.190), `ai.backupModel`, `ai.routing`, `ai.images`, `profile.name`, `profile.email`, `profile.aboutMe`, `bots.everyBotRules`, `bots.newBotTemplate`, `bots.keepWarm`, `bots.skillAuthoring`, `threads.eventLogMaxBytes`, `desktops.browserProxy`, `desktops.privateDesktop`, `computer.sharing`, `desktops.browserProfiles`, `bots.awake`, `skills.library`, `bots.skills` (about 25) | safe | `PUT /api/config` and other routes |
| Window (`registry-window.ts`) | 20 preferences, with `remote.wifi`, `remote.relay`, `remote.tailscale` (on only). Still 20 at `54a74441f`: the two new window preferences are in the App group | safe | window event |
| Secret (`registry.ts:265-272`) | `keys.<credentialId>` | secret | secure card |
| Owner (`registry.ts:322-344`) | `cloud.account`, `vault.logins`, `data.backups`, `phone.pairing`, `computer.lending`, `data.keepHere`, `appearance.sidebarPicture`, `account.organization`, `people.signIn`, `remote.domain`, `remote.httpsAddress` | owner-only | none |

Before the rework the spec counted 104 settings: 15 safe, 62 confirm, 19
secret and 8 owner-only (spec `:154`). Now the 62 are safe.

**How a per-bot setting names its bot** (`registry-bots.ts:12-17`):
`botId` (`/^[\w-]{1,120}$/`) or `botIds` (1 to 200 ids, or `"all"`), one of
the two. The file does not compare the target with the bot that calls
(`:85-100`). The host does not either (`host.ts:112-129`). So a bot can
change any bot, or all bots at once. The tests show a bot that renames
another bot and sets another bot to Full access (`host.test.ts:455-487`).

**The applied card on the wire** (`app-settings.ts:7-18`, `app-settings-ids.ts:6-17` at `54a74441f`, `wire.ts:635-688`):

```ts
AppSettingRequest = { settingId, label, before?, after, tier };   // display values only, never a key
OptionCardData += { appSettingRequest?, autoApplied?, undone? };
WireMessage += { settingsCard?: { id: "other-computers" | "ai-sign-in" } };
WindowPrefFrame = { kind: "window-pref", id, value: unknown };
```

**The Undo record** (`host.ts:52-56`), in memory only:

```ts
Undoable = { entry, before /* what Undo writes */, after /* the tag of the value once applied */ };
```

**What is stored, and where:**

| Data | Where | After a restart |
|---|---|---|
| The applied card | the thread messages | kept |
| The Undo record | `Map` in `host.ts:88` (`:92` at `551b3a887f`) | lost |
| The write budget | `Map` in `host.ts:89` | lost (a new turn starts at 0 anyway) |
| The decision rows | `appendDecision(dataDir, ...)` | kept |
| The window preference values that the server knows | `Map` in `routes/app-settings.ts:29` | lost until the window reports |
| The window preferences | the window's localStorage, or `desktop-prefs.json` of the shell | kept |
| The themes and their history | the theme store in the data folder | kept |
| The nudge state | `setting-nudges.json` | kept |

## 5. The UI

**The applied card** (`src/components/ApprovalCard.tsx`):

1. A card with `autoApplied`, `answered: "allow"` and not `held` is drawn
   as one line (`:462-465`).
2. The text is `"{name} changed {title}"`, with the title `<label>:
   <before> → <after>`, for example "Bob changed Font: inter → serif"
   (`:163-164`, `en.json:1135`). With no bot name: "Someone".
3. The icon is a green check, or an Undo icon when undone (`:288`). An
   undone card adds " · Undone" (`:294`).
4. The Undo button shows when the card is not undone and has a thread
   (`:296-305`). Its states are "Undo" and "Undoing…". The window always
   allows Undo for a settings card (`canUndo: true`, `:164`). It does not
   know if the server still has the record.
5. "Details" and "Hide details" show the subtitle in a block with the label
   "What changed" (`:316-340`).
6. An error shows in a line with `role="alert"` (`:331`): "Changed since, so
   it can't be undone here." for the code `changed-since`, else "Couldn't
   undo: {error}" (`:278-281`).
7. After a successful Undo the window changes nothing itself. The line
   changes when the patched message comes from the server.

**The secure card** for a key is the card of
[`write-only-secrets.md`](write-only-secrets.md). For a named key it shows
"Stored securely by {app} and never added to chat."
(`SecretRequestCard.tsx:293`). On a desktop that is paired to another
computer, a key that the other computer keeps "can only be typed there"
(`:53-55`).

**The settings card** (`src/components/SettingsCard.tsx`):

1. A message with `settingsCard` is drawn as a widget (`RichMessageRow.tsx:16`, `:26-27`).
2. An unknown id: the English text of the row (`SettingsCard.tsx:20-29`).
3. Not on this computer: one line, "This is set on the computer itself: open
   <product> there, then Settings → Devices → Private network → Your other
   computers." (`en.json:8120`).
4. Else the real control of the Settings window, in its "simple" look. Its
   state is read live each time (`SettingsCard.dom.test.ts:77-82`).

**The window preferences** have no UI of their own. The Settings window and
the tool call the same setters (`src/components/AppSettingsRows.tsx:219-328`,
`src/lib/window-prefs.ts:41-50`). The tool and the Settings window share
two more things:

- On the server side, the tool calls the route handlers of the Settings
  window (section 3.1).
- The places come from `shared/settings-places.ts` (117 lines at
  `eb9059671`, changed in v0.1.193). A script
  makes that file "from Settings' own index and the English catalog"
  (`shared/settings-places.ts:1`, `scripts/gen-settings-places.ts`). So a
  place that the tool names is a page of the window. Only the first 12
  lines of the file were read. At `238f2c67e` the file has 114 lines, and
  the update read all of them. A place can carry a `note` that the path
  text says (`shared/settings-places.ts:13`, `:79`, changed in v0.1.186).

The screenshot of the feature is `docs/screenshots/app-settings.png`.

## 6. The tests

| File | What it proves |
|---|---|
| `server/app-settings/host.test.ts` | Reads in any turn. A non-owner and a guest are refused, with each reason text (`:144-178`). A value as text is parsed (`:192`). Apply, card, decision row (`:201-209`). Stale Undo, then Undo, then `already_undone` (`:212-222`). Undo of a first change writes the default (`:225`). The budget per generation (`:276-283`). Engines: add, a duplicate, `keyFrom`, a missing key, remove refused (`:287-345`). The secret tier (`:348-363`). Owner-only (`:367`). A way in: on with Undo, off refused (`:379-390`). Pictures (`:396-450`). Every setting applies at once "Full access or not", with approval mode of another bot (`:452-487`). Key fields refused (`:501`). Browser profiles, proxy, skills (`:527-597`). Batches over 12 bots, partial failure, per-field staleness, partial Undo (`:599-803`) |
| `server/app-settings/cards.test.ts` | Only two cards. No secret text in the reply, the row or the transcript. Never "off". Not in a room. Not off the desktop. Owner only. The budget. The schema enum matches the card ids |
| `server/app-settings/picture-file.test.ts` | Type by bytes. HTML and SVG refused. Outside, `..` and a symlink refused. An attachment of another conversation refused. 5 MB |
| `server/app-settings/places.test.ts` | The paths of places. A lint test over all source folders: a text "Settings → ..." must name a real place (`:75-91`) |
| `server/routes/app-settings.test.ts` | A phone may not report (403). Bad values dropped. No window: refused. A preference never reported: refused |
| `server/app-settings.e2e.test.ts` | A real server and the real proxy, a scripted engine, a bot on Full access. Safe, provider, engine add with `keyFrom`, secret, owner-only, rename, approval mode to Ask with Undo to Full, pictures, pins, window preferences with the stream open and closed, theme actions, a webhook run refused (`:356-369`) |
| `server/direct-apply.test.ts` | The rule of the other tools: a change applies at every level, and waits for the owner only in a Cloud turn the owner did not drive |
| `server/drivers/agents-call.test.ts:248-265` | The proxy sends the arguments unchanged and maps an error to `isError` |
| `server/themes/tool.test.ts`, `server/themes.tool.e2e.test.ts` | Themes per person, CSS with no internet, path and symlink checks, history and `undo_theme`, HEIC refused, a forged attachment tag cannot open `config.json` |
| `server/host/setting-nudges.test.ts` | The model nudge after 2 failures, once, owner only, state kept across a restart |
| `src/components/SettingsCard.dom.test.ts` | The person works the switch. Live state. The line when not on this computer |
| `src/lib/window-prefs.test.ts` | A frame calls the setter. A bad value is ignored. The report is debounced. A preference with no bridge is left out. A frame can turn on a way in (`:47-56`) |

Gaps: no test does Undo after a restart. No test sets a setting after a
config that did not load. The branch "the provider refused it" of the fake
`saveConfig` is not used (`host.test.ts:57`). No test checks who may tap
Undo. No test limits a bot to its own settings, because the code does not.
`far-side.test.ts:174-179` checks `PATCH /api/internal/app-settings`, but
the route takes `POST`. `POST` is refused too, by the outside fence.

## 7. Ours compared

Our crates have no settings code yet. `bot-core/src/lib.rs`,
`bot-engine/src/lib.rs` and the `bot-protocol` types of step 2 exist. The
settings file comes in step 6 (`settings.rs`, `atomic.rs`, a `Secret`
type), the Tauri commands for settings in step 7.6, the store in step 8,
the approval box in step 10 and our own MCP tools in step 12. The window
has a settings dialog with no tool behind it
(`crates/bot-desktop/ui/src/features/settings/`, ours). D10 says that the
core runs in the desktop process and that we have no HTTP server.

| Reference | What it does | Ours (crate, module) |
|---|---|---|
| `agents-app-settings-tool.ts`, `agents-call.ts:963-967` | The schema and the proxy branch | `bot-engine`, the tool module of step 12 (`tools/app_settings.rs`) |
| `index.ts:12723-12784`, `:14098-14100` (`:12690-12751`, `:14066-14068` at `54a74441f`) | Bot, thread and turn from the token | `bot-core`, the turn record of P194 |
| `host.ts` | Guards, budget, apply, card, Undo | `bot-core`, `settings/tool.rs` (new). The runtime owns the Undo record |
| `registry*.ts` | The entries and the tiers | `bot-core`, `settings/registry.rs` (new), over `settings.rs` of step 6 |
| `registry.ts:365-402` | Writes through the HTTP routes of the window, as admin | `bot-core`: the same functions that the Tauri commands of step 7.6 call |
| `secret-cards.ts:531-576` | The secure card | `bot-core` and `bot-desktop`, step 7.6 and [`../../plan/write-only-secrets.md`](../../plan/write-only-secrets.md) |
| `routes/undo.ts`, `index.ts:9283-9332` (`:9264-9313` at `54a74441f`) | Undo | `bot-core`, the card answer path of step 10 |
| `routes/app-settings.ts:23-51`, `window-prefs.ts` | Window preferences | `bot-desktop`: a Tauri event to the window and an answer back |
| `ApprovalCard.tsx:270-341` | The applied line | `bot-desktop/ui/src/features/chat` |
| `SettingsCard.tsx` | The settings card | `bot-desktop/ui/src/features/chat`, later |
| `themes/tool.ts` | Themes | not planned (`docs/backgrounds.md` of ours has backgrounds only) |
| `places.ts`, `places.test.ts` | Real places only, with a lint test | `bot-core` and a test over the UI text |

## 8. Where we can be better

1. **Keep the Undo record in the store, in the transaction of the card.**
   The reference keeps it in memory (`host.ts:88`, `:92` at `551b3a887f`), and the window still
   shows Undo after a restart (`ApprovalCard.tsx:164`). Reason: a known
   problem ("state lost at a restart", 6 of 6 periods), and the rule of
   `AGENTS.md` that a state change writes the row and its event in one
   transaction. The `before` value is display-safe for most settings. For
   a key or an address, store a reference, not the value.
2. **Make a provider address and an engine with `keyFrom` owner-only.**
   A safe `providers.*.url` (`registry.ts:252-262`) sends the requests,
   with their key, to a new address. `keyFrom` gives a saved key to an
   address that the bot chooses (`registry.ts:133-138`, `:313-315`). The
   spec names this threat: a hijacked bot must not "point a provider at an
   attacker's URL" (spec `:33`). Reason: a known problem (a secret in the
   wrong place, 6 of 6 periods). The code does not do what the spec says.
   At `238f2c67e` the reference refuses a new provider address while the
   key of that provider is saved (`registry.ts:247-261`). An address set
   before the key, and `keyFrom`, are still open (changed in v0.1.187).
3. **A bot changes only its own bot settings, and never an approval
   level.** The reference lets a bot change any bot, or all bots, with the
   approval mode to Full access (`registry-bots.ts:12-17`, `:85-100`,
   `:196-212`, `host.test.ts:479-487`). The spec names "raise its own
   permissions" as a threat (spec `:33`). Reason: a known problem (an
   access right in the wrong place) and the approval model that changed
   about 10 times. In our design the turn record knows the caller (P194),
   so a check "target is the caller" is one line.
4. **Opening a way in is owner-only too.** The reference lets a bot turn on
   Wi-Fi, the relay and Tailscale, and `computer.sharing` (a lent folder
   "can be used to reach a shell") (`registry-window.ts:11-14`,
   `registry-config.ts:154-156`, at `54a74441f` `registry-window.ts:15-18`
   and `registry-config.ts:160-162`). The spec says a hijacked bot must not
   "open the computer to the network" (spec `:33`). Reason: a known
   problem, and the code does not do what the spec says.
5. **One write path with a typed caller, not admin HTTP.** The reference
   calls its own routes with `{ kind: "loopback", scopes: ["admin",
   "client"] }` (`registry.ts:374`), so the routes do not know that a bot
   is the caller. Reason: less code (D10, no HTTP server) and a wrong state
   that the compiler refuses: an `Actor::Bot(id)` cannot pass where
   `Actor::Owner` is needed.
6. **A tier enum that holds its data.** `Tier::Safe { write, current }`,
   `Tier::Secret { credential }`, `Tier::OwnerOnly`. Reason: a wrong state
   that the compiler refuses: a secret entry with a value, or an owner-only
   entry with a write function.
7. **The window answers a preference change.** The reference stores the
   new value before the window applies it, and the window ignores errors
   (`routes/app-settings.ts:46`, `window-prefs.ts:100-104`). Reason: a
   known gap of the reference (spec `:250-252`). Our Tauri command can
   return the result of the setter.
8. **Redaction by type, not by field name.** The reference removes fields
   that match `/key|token|secret|password/i` (`registry-config.ts:15-18`).
   `decider.customBaseUrl` is refused on write as sensitive but shown on
   read (`:54-57`). Reason: the answer of `changelog.md` section 7: a key
   has its own type, and one redaction function runs at each exit.
9. **The budget is in the turn record, and a refusal gives back its
   write.** The reference has two rules: a refused batch gives the write
   back (`host.ts:124`), a refused single write does not (`:134`). Reason:
   one rule is less code, and the spec says a refusal does not spend
   (spec `:129-130`).
10. **Store all fields that a change touches, for Undo.** Archive clears
    `chiefOfStaff`, and Undo does not restore it (`registry-bots.ts:252-253`).
    Reason: a bug that we do not copy.
11. **A smaller tool first.** The reference tool has 10 actions and 2,387
    characters in every profile (section 3.10). The spec planned three
    actions. Reason: the size of the tool list (5 of 6 periods). Themes
    and settings cards can be separate tools later, in their own groups.

**The problems of `changelog.md` section 5 in this feature:**

| Problem | In the reference here | Where |
|---|---|---|
| A secret or an access right in the wrong place | Yes. A bot can change any bot, with approval mode to Full access. A saved key goes to an address that the bot gives. A provider address and a way in are safe. Writes run as admin. Keys themselves never pass through the bot. At `238f2c67e` a provider address with a saved key is the person's to move, but an engine with `keyFrom` is not (changed in v0.1.187) | `registry-bots.ts:12-17`, `:196-212`, `registry.ts:133-138`, `:252-262`, `:313-315`, `:374`, `registry-window.ts:11-14` |
| A file written over after a failed read | Guarded for the config. The save reads the file again and refuses an unreadable or invalid file (`config.ts:884-886`). A risk stays: a provider patch spreads the section from memory (`{ ...cfg().anthropic, url }`, `registry.ts:252-262`), and the save merges it over the file (`config.ts:892-902`). If memory and file differ, the fields of memory win. On the desktop, `desktop-prefs.json` that does not read becomes the defaults, and the next save writes the defaults over it (`electron/desktop-prefs.mjs:92-98`, `:100-106` at `54a74441f`). A bot can start that save (window frame, rail) | as named |
| The approval model changed | Yes. The rework of 2026-11-13 removed the planned card (spec `:5-12`). Every change applies at once at every level (`host.ts:146-149`, `host.test.ts:452`). This follows v0.1.99 and v0.1.115 ("Changes of a bot to itself stop asking", `changelog.md` section 6), and goes further: a bot changes other bots too | `host.ts:143-149`, `direct-apply.ts:1-5` |
| State lost at a restart | Yes. The Undo records and the window values the server knows | `host.ts:88` (`:92` at `551b3a887f`), `routes/app-settings.ts:29` |
| The size of the tool list of one turn | Yes. A core tool in all 33 profiles, 2,387 characters, 10 actions. At `238f2c67e` the list has 70 tools (changed in v0.1.186 and v0.1.187) | `agents-tool-groups.ts:36`, `full.tools-list.json:2479-2547` (`:2566-2634` at `238f2c67e`) |
| A feature added, then removed or reversed | Yes (changed in v0.1.190). The refusal of four window preferences in Simple mode came in v0.1.186 and left in v0.1.190. Now a bot saves them, and the card says "(shows in Advanced mode)" | `registry-window.ts:10-33` at `54a74441f` |
| Memory and the number of processes | Yes (changed in v0.1.190). A bot can set `desktops.browserIdleTimeout` to 0. On a desktop that keeps each used bot browser open until the app quits | `registry-config.ts:146-151` at `54a74441f`, `src/locales/en.json:11817` |

- At `26a102f16` (v0.1.195): a bot's own learned skill write from a turn
  that the owner did not drive applies with no card
  (`server/direct-apply.ts:23-27`). P1560 in the plan.
- At `26a102f16`: a bot can turn usage data off but cannot turn on Off the
  grid or turn off the check-in (`registry-window.ts:46-49`). P1559.

## 9. Not verified

- How `cardAnswerRefusal` decides who may tap Undo (`index.ts:12181`,
  `:12147` at `54a74441f`). The
  function body was not read.
- What the bot patch route (`PATCH /api/bots/:id`) checks, and if it
  refuses some fields from a loopback caller while a bot works (the spec
  says so, spec `:246-248`).
- What `cfg()` holds after a config that is valid JSON but fails the
  schema, and so if the P2 risk of the provider patch can happen.
  (Answered at `551b3a887f`: the start keeps the valid values and uses
  the defaults for the dropped ones. A plain save merges into the raw
  file, but a provider patch of `app_settings` spreads the section from
  memory, so the P2 risk can happen: it writes the default over the
  dropped value. Derived, not tested. Item 3 of the section "Changes up
  to `551b3a887f`".)
  [`newer-config-unavailable.md`](newer-config-unavailable.md) section 3.6
  says such a file "counts as ok" for the save. `config.ts:885` refuses a
  state named `invalid`. The meaning of `invalid` was not read.
- If the server sends the `window-pref` event to one window or to all admin
  windows, and if a phone applies it.
- Where the window keeps each preference (the localStorage keys).
- The format of the decision log file.
- If the internal gate refuses `app_settings` for a bot-API thread and a
  read-and-draft turn in all cases (the fence lists were read, not run).
- `isReadOnlyAgentTool("app_settings")` is false: inferred from a search,
  the function was not read.
- The values of `BOT_PROFILE_LIMITS`, `TOOL_GROUPS`, `THEME_LIMITS` and the
  rules of `themeCssProblem`.
- `openMessageFile`: how it treats a link in a folder of the path.
- If a settings card can carry `held`.
- `scripts/gen-settings-places.ts` and the rest of
  `shared/settings-places.ts` (lines 13-112) were not read. The update read
  `shared/settings-places.ts` completely at `238f2c67e`.
  `scripts/gen-settings-places.ts` is still not read.
- No test was run. All test facts come from reading the test files.
- The update to `238f2c67e`: whether a provider key that is kept outside
  `config.json` (the desktop secure store or the vault) shows in
  `cfg().<section>.key`. If it does not, the guard of a provider address
  does not see that key. A key from an environment variable is in `cfg`
  (`server/config.ts:716-747`).
- The update to `238f2c67e`: the refused Undo of a cleared provider
  address is read from the code (`host.ts:270`, `registry.ts:252`). No test
  covers it, and it was not run.
- The update to `238f2c67e`: whether xAI, Groq, Meta and the
  OpenAI-compatible provider send their saved key to the address in
  `cfg().<section>.url`. For Anthropic it is read in
  `server/anthropic-key-env.ts:5-7`.
- The update to `238f2c67e`: whether the Chatterbox requests carry a key.
  A search found `tts.baseUrl` only in `server/tts/chatterbox.ts` and
  `server/tts/index.ts`.
- The update to `54a74441f`: `src/lib/composer-layout.ts` was not read. So
  where the window keeps `appearance.usageIndicator` and
  `appearance.composerOrder`, and how it draws them, is not known.
- The update to `54a74441f`: whether a bot can switch on `jobs.turnEffort`
  through `ai.routing`, and what the card then says. The schema allows it
  (`registry-config.ts:55`, `server/decider/config.ts:68`). No test covers
  it, and it was not run.
- The update to `54a74441f`: whether a save of a new decider key keeps
  `turnEffort` off. The merge `{ ...current?.jobs, roomRouting: true,
  ...patch.jobs }` looks like it does (`server/decider/index.ts:159`). No
  test was read.
- The update to `54a74441f`: the ranges of `electron/preload.cjs` in group
  D were read at `96ff84455`. Only the four gated setters of section 3.12
  are mapped to `54a74441f`.
- The update to `54a74441f`: a person in Simple mode does not find the row
  of usage beside the model or of the message box order at the place that
  the tool names ("Settings → Appearance → Chat"). Usage has a row there
  only in Advanced mode (`src/components/settings/pages/AppPages.tsx:179`),
  and the order has no row. This is read from the code. The window was not
  run.

- At `26a102f16`: whether the window also writes `privacy.usageData` to
  `config.json` when a bot turns off `general.analytics`. The server side
  only sends the window event (UI, not read).
- At `2bd09a761d`: how the server loads a `config.json` whose
  `features.allPlaces` is not a boolean. The load path was not read. (Answered at `551b3a887f`:
  the recovery drops the value and its default applies,
  `server/stored-config.ts:68-113`.)
- At `551b3a887f`: whether the window shows the decider time limits
  anywhere after `d7ece5d3b3` removed their inputs. Only the commit
  message was read for the UI side.
- At `551b3a887f`: the `about` and `doctor` actions were read in
  `host.ts`, the tool schema and the first lines of `self-help.ts` and
  `self-doctor.ts`. The full check list of `self-doctor.ts` (282 lines)
  and `server/host/self-help-host.ts` were not read.
- At `551b3a887f`: whether a reload of `config.json` (the settings route
  or `SIGHUP`) also keeps the valid part. The notes of batch 24 say that
  the reload still parses strictly (`server/config-reload.ts:126-133`).
  Not read for this file.
