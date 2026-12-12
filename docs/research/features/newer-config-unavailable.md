# Rule: a config from a newer version loads in an older version as "unavailable"

Read on 2026-11-23 for part 2 of [`../README.md`](../README.md), and for steps
4 (the registry) and 6 (settings) of [`../../plan/README.md`](../../plan/README.md). All
paths are in the reference project, under `server/` unless a path starts with
another folder (`src/`, `shared/`). Nobody opened the `enterprise/` directory.

The reference commit of that read is `3aec210` ([`../progress.md`](../progress.md):
"Batches 1 and 2 read `3aec210`").

Updated on 2026-12-02 to commit `54a74441f` (2026-12-01, the tag v0.1.190).
The section "Changes up to `54a74441f` (v0.1.190)" lists the changes, and
each statement marked "(changed in v0.1.190)" is at `54a74441f`. One reader
for each group of commits read the diffs completely, and `server/index.ts`
in ranges. The commits from `3aec210` to `fa1a92378` are not read yet.
Updated on 2026-12-03 to commit `b73c43d5e` (2026-12-02, the tag
v0.1.192): the section "Changes up to `b73c43d5e` (v0.1.192)", with lines
at `b73c43d5e`.

Updated on 2026-12-12 to commit `3597bf62b6` (upstream main after the tag v0.1.201) by batch 26: the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" says that a newer data folder or a newer `registry.db` stops the whole start, says what an older release does with the new control files, and maps the lines that moved. A mark "(changed in v0.1.200)" points to it.

Updated on 2026-12-08 to commit `551b3a887f` (upstream main after the tag v0.1.199) by batch 25: the section "Changes up to `551b3a887f` (v0.1.199 and after)" says that v0.1.199 ships the recovery of `ae6bcd3537`, reads the new field `decider.timeouts` (`d7ece5d3b3`), and maps the lines of `server/index.ts` that moved. A mark "(changed in v0.1.199)" points to it.

Updated on 2026-12-07 to commit `741b0e8684` (upstream main, after v0.1.198, no release yet) by batch 24: the section "Changes up to `741b0e8684` (after v0.1.198)" reads `ae6bcd3537`, the load that keeps the rest of an invalid file. A mark "(changed after v0.1.198)" points to it.

Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198, for the notes of batches 20 to 22 only: the section "Changes up to `68e42e6e61` (v0.1.198), batch 23", with lines at `68e42e6e61`. The commits from `26a102f16` to `68e42e6e61` are not read one by one for this file.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195: the section "Changes up to `26a102f16` (v0.1.195)", with lines at `26a102f16`. Only the commits from `eb9059671` to `26a102f16` are read for it. The commits from `b73c43d5e` to `eb9059671` are not read for this file, and its older citations are not mapped.

This file adds to [`driver-contract.md`](driver-contract.md). It does
not repeat that file. It closes two open points of that file: the six wrappers
around each instance, and the lines of `config.ts` that were not read.

## 1. In short

A person can run two versions of the application on the same data folder. For
example, they update on one computer and then open an old copy, or they go
back to an older version after a bad update. The newer version can write
things into the settings file that the older version does not know. The
reference project has a rule for this case: the older version must still
start, and each engine that it cannot build shows as "unavailable". It must
not crash, and it must not delete what it does not understand.

Terms used in this file:

- **The config**: the file `config.json` in the data folder. It holds all
  settings, and each configured engine.
- **An instance**: one configured engine, for example "Claude (work)" or "my
  Ollama server". It is one entry under the key `instances` of the config. Its
  `driver` field names the kind of engine.
- **A driver**: the code for one kind of engine. The reference has 31 drivers
  (`drivers/builtIn.ts:34-66`).
- **The registry**: the object that makes one live engine from each instance
  (`harness/registry.ts`).
- **A shadow**: what the registry keeps for an instance that it cannot build.
  It has the name, the driver kind and a reason. It has no engine. The UI
  shows it as "unavailable".
- **Round trip**: the older version reads the file and then saves it. The
  data that only the newer version understands must still be in the file
  after the save.

The rule is in the plan of the reference
(`docs/superpowers/plans/2026-08-31-00-control-plane-roadmap.md:42-44`):

> **Unknown config round-trips.** A config written by a newer build must load
> in an older one and degrade to "unavailable" rather than throwing.
> `InstanceConfig.driver` is deliberately unvalidated for this reason.

**The main finding: the rule holds only for a part of the config.** It holds
for an unknown driver kind, an unknown instance, an unknown field in an
instance, an unknown top-level key and an unknown feature switch. It does not
hold for an unknown key in one of about 16 "strict" sections, or for a new
value of a closed list (an enum). In those cases the older version ignores
the whole file and starts with default settings (section 3.1).

(changed after v0.1.198) At `741b0e8684` the load drops only the bad values
and keeps the rest of the file (`server/stored-config.ts:130-144`). That
helps only a release that has this code. v0.1.198 and each older release
still ignore the whole file, so the main finding still holds for a person
who goes back to one of them. See the section "Changes up to `741b0e8684`
(after v0.1.198)". (changed in v0.1.199) The tag v0.1.199 has this code,
so a person who goes back to v0.1.199 or later gets the recovery (item 1 of
the section "Changes up to `551b3a887f`").

## Changes up to `54a74441f` (v0.1.190)

This update reads the commits from `fa1a92378` to `54a74441f`
(2026-12-01). `fa1a92378` and the commits after it are first in the tag
v0.1.190, because v0.1.188 and v0.1.189 have no tag. This file was read at
`3aec210`. So the commits from `3aec210` to `fa1a92378` are not read yet.
They belong to the catch-up batch. Each line number in this section is at
`54a74441f`, unless a line names another commit. The whole-file rule of
section 3.1 step 7 was read at `3aec210` and not again. So each statement
below that an older release "ignores the whole file" is an inference from
the schemas and that rule. No code was run.

The range adds new evidence for the main finding. It adds no fix of it: one
bad value of a known key, or one new key in a strict section, still makes a
release ignore all of `config.json`. No release of `changelog.md` section 5
names a settings file that is ignored. The nearest theme is "A file written
over after a failed read" (v0.1.103, v0.1.107, v0.1.151), which is about a
write, not a load. So each item is a judgment call.

1. **A new Live service is a new boolean, not a new enum value**
   (`33d0706c9`). The service "Codex (ChatGPT sign-in)" is stored as
   `live.useCodex` (`server/live-config.ts:17`, `:44`). The enum `provider`
   does not change (`:16`). `liveProvider()` gives "codex" when `useCodex`
   is set (`:66-67`). The save sets `useCodex: true` and keeps `provider`
   and the key (`server/live-settings.ts:62-64`). The comment says: "Older
   releases still read the saved service and its key" (`:43`). The
   variable `OMB_LIVE_PROVIDER=codex` also sets it
   (`server/live-config.ts:112-116`). The reference here works around its
   own rule of section 3.1 step 4: a new enum value would make an older
   release ignore the file. An older release drops `useCodex` and uses the
   saved `provider`. This is an example for point 2 of section 8.
2. **`liveConfigSchema` is not strict, but its numbers have bounds.** It
   ends with `});` and no `.strict()` (`server/live-config.ts:13-37`), and
   the app schema reads it as `live: liveConfigSchema.optional()`
   (`server/config.ts:335`). So an unknown key in `live` is dropped at
   load. A value of a known key that is out of range fails the whole file.
   The range adds these bounded keys:
   - `standby` and `standbyIdleSeconds`, 5 to 60 (`server/live-config.ts:9-10`,
     `:32-33`; `2c4d7c9bf`). The read side gives 15 when the stored value
     is out of range (`server/live-settings.ts:110-113`), but the load
     already refuses such a value.
   - `historyMessages` 0 to 200, `historyMessageChars` 100 to 12,000 and
     `historyTotalChars` 500 to 60,000 (`server/live-config.ts:34-36`;
     `f4e861e18`).
   - A newer release that makes a range wider (for example 90 s of
     standby) can write a value that this release refuses. Then this
     release ignores the whole file. The test checks only the patch parser
     (`server/config.test.ts:2329`). No test loads such a file.
3. **The history limits are stored wide and cut at use** (`f4e861e18`).
   The stored bounds are the widest of all services. The limit of the
   chosen service is applied by a clamp, not by a refusal
   (`resolveLiveHistoryLimits`, `packages/phone-protocol/src/live-call.ts:275-291`;
   the limits of each service `:260-268`). So a value that is too high for
   a service that the person chooses later fails nothing. A save is checked
   against the limit of its service and answers 400
   (`server/live-config.ts:94`, `server/routes/live.ts:155-156`). This is
   the form "load wide, clamp at use". It limits the whole-file failure to a
   value outside the widest range.
4. **A model id is an open string** (`977b5fd20`). `live.geminiModel` is a
   string of up to 80 characters with a format check, not a closed list
   (`server/live-config.ts:29`; `packages/phone-protocol/src/live-call.ts:197-204`).
   So a model that a newer release adds loads in this release. This is the
   open value that point 1 of section 8 asks for.
5. **A wider range breaks a downgrade** (`13e5d88af`).
   `browserEngine.idleTimeoutMinutes` may now be 0, "never close"
   (`server/browser/config.ts:49`). At `fa1a92378` the minimum was 1
   (`server/browser/config.ts:25` at `fa1a92378`). `browserEngineConfigSchema`
   is not strict (it ends at `:60`), so the hazard is the value, not a key.
   A `config.json` saved with `idleTimeoutMinutes: 0` fails the schema of a
   release at or before `fa1a92378`, and that release ignores the whole
   file. The app schema reads the section at `server/config.ts:368`.
6. **A new key in a strict section** (`c11c91bac`). A My Chrome profile can
   name its own running Chrome with `browserProfiles[].cdpUrl`, set only by
   a hand edit of `config.json`.
   - The profile schemas moved to `server/browser/config.ts`.
     `browserProfileSchema` is strict (`:23-29`). `legacyBrowserProfileSchema`
     is `browserProfileSchema.extend({...})` with a `.refine` (`:31-39`).
     The stored config reads profiles through the second one
     (`server/config.ts:165-168`, `:376`). Whether `.extend` of a strict
     object stays strict in zod 4 was not run.
   - `cdpUrl` must be a port from 1 to 65535 or an http(s) or ws(s) URL, and
     only on a profile with `browser: "chrome"` (`server/browser/config.ts:35-38`).
     A bad value fails the whole stored parse (test
     `server/config.test.ts:600-610`). So one typo in a hand-edited address
     makes the server ignore all of `config.json` and start with defaults.
   - At `fa1a92378` the stored profile schema is strict and has no `cdpUrl`
     (`server/config.ts:82-87` at `fa1a92378`). So a file with a `cdpUrl`
     that `54a74441f` reads makes each older release ignore the whole file.
     The docs tell people to add the key by hand
     (`docs/browser-packaging.md:100-102`).
   - A save keeps `cdpUrl` when the client sends the profile again as
     "chrome", and drops it when the profile becomes Built-in
     (`server/config.ts:902-906`; test `server/config.test.ts:2002-2009`).
     Section 3.6 step 6 stays true: `browserProfiles` is replaced whole,
     and the server merges back two fields from disk (`partitionId`,
     `cdpUrl`).
7. **The client keeps a newer field for one setting only** (`0897f8978`).
   The rule of the config frame is "A setting left out here is wiped from
   state.config whenever a config frame lands"
   (`src/lib/config-status-frame.ts:3`). `threadTitles` is the first field
   that keeps the held value when a frame leaves it out (`:40`). This is a
   form of the same rule in the window.
8. **Fields of an instance's `config` round-trip.** The custom request
   headers of an OpenAI-compatible server (`62f14341f`, `3192c1128`) and its
   flag `local: true` (`b14f59343`) are in the `config` of the instance,
   which the load keeps whole as raw JSON (section 3.1 step 4). So an older
   release keeps them.

Lines that moved. The old line is at `3aec210`. Part of a move can be
before `fa1a92378`, and the reader did not split it.

1. Section 3.1 step 4, "the browser profile (81, 87)" of `config.ts`: the
   strict profile schemas are now `server/browser/config.ts:23-29` and
   `:31-39`.
2. Section 5, `src/lib/engine-rail.ts:7-11` is `:12-17`. It also lets
   through a GLM instance that is signed in and has no models (`:15-16`).
3. Section 5, `src/components/ProviderIcons.tsx:223-228` is `:224-228`
   (the letter or "?" at `:226`).
4. Section 5, `src/components/ModelPicker.tsx:571` ("Setup required") is
   `:554`. The `EngineSetup` box (`:724-730`) is at `:739`. The cite
   `:770-772` was not matched.
5. Section 5, `src/lib/simple-model-menu.ts:149` ("Unavailable") is `:147`.
6. Section 3.6 steps 7 and 10, `config.ts:991` (the write) is `:954`. Step
   9, `:990` (the backup) is `:953`.

Not verified:

- The commits from `3aec210` to `fa1a92378` (the catch-up batch).
- That an older release ignores the whole file for `cdpUrl`,
  `idleTimeoutMinutes: 0`, or an out-of-range `standbyIdleSeconds` or
  `history*`. This is an inference from the schemas and section 3.1 step
  7.
- Whether `.extend()` of a strict zod 4 object stays strict
  (`server/browser/config.ts:31`).
- Cited files that the range changes and that no reader read for this
  file, except the lines above: `server/index.ts`, `server/config.ts`,
  `server/config.test.ts`, `server/routes/config.ts`,
  `server/routes/instances.ts`, `server/routes/instances.test.ts`,
  `server/contracts.ts`, `server/drivers/claude.ts`,
  `server/drivers/codex.ts`, `server/drivers/openai-compat.ts`,
  `server/drivers/local-inject.ts`, `server/local-vm-settings.ts`,
  `server/provider-icon.ts`, `server/routes/bot-messages.ts`,
  `server/side-jobs.ts`, `server/workspace-backup-policy.ts`,
  `src/App.tsx`, `src/components/ChatView.tsx`,
  `src/components/Composer.tsx`, `src/components/keys/KeyRow.tsx`,
  `src/components/onboarding/MeetScreen.tsx`,
  `src/components/bot-settings/ModelSection.tsx`,
  `src/state/config-status.ts`, `src/state/store.tsx` and `DESIGN.md`.
  `server/harness/registry.ts` has no diff in the range.
- `package.json` changes in the range, but zod stays `4.6.7`.

## Changes up to `b73c43d5e` (v0.1.192)

This section reads the backend commits from `54a74441f` to `b73c43d5e`
(2026-12-02, the tag v0.1.192) that change the load or the save of
`config.json`. The clone has no tag v0.1.191. Each line number in this
section is at `b73c43d5e`.

1. **Two keys that a newer value cannot break** (`801c1ff7f`). The stored
   schema takes any value for `teammateSkills` and `maxTurnToolCalls`
   (`z.unknown()`, `server/config-switches.ts:20`). A reader turns a value
   it does not know into the default, and clamps a number out of range to
   10 to 1000, with one log line (`:37-54`). The comment says: "Stored
   values are read leniently, so a typo here never sets the whole file
   aside" (`:4-5`). So a newer release that makes the range wider, or adds
   a mode, does not make this release ignore the file. A save stays strict
   (`:22-25`). This is the first part of the reference that does what P1182
   proposes. Each other key still fails the whole file
   (`server/config.ts:662-678`).
2. **A `null` deletes the key** (`801c1ff7f`). `saveConfig` now deletes the
   key from the file when the patch has `null` for `language`,
   `computerName`, `everyBotRules`, `vpsServers`, `teammateSkills` or
   `maxTurnToolCalls` (`server/config.ts:870`). Before, it copied only a
   value that was not `undefined`. Whether the patch schema of the first
   four lets a `null` through is not verified.
3. **Reload of the settings file** (`cf7237a2c`, new). The desktop menu can
   tell the server to read `config.json` again
   ([`environments-and-flags.md`](environments-and-flags.md) has the
   steps). For this feature:
   - The reload checks the text with the same strict stored schema
     (`server/config-reload.ts:127-128`). A file with a value that this
     release refuses gives 422 `schema` and keeps the running settings
     (`:129-131`). So a file that a newer release wrote is refused, and the
     server keeps the settings it started with. At the next start the same
     file is still ignored (`server/config.ts:662-678`).
   - The stored schema is a plain `z.object` (`server/config.ts:272`,
     `:374`), so an unknown top-level key is dropped from what the reload
     applies and is not named in the reply.
   - The reload writes nothing, so it cannot drop an unknown key from the
     file (`server/config-reload.ts:1-2`).
   - Broken JSON gives a line and a column in words that never quote the
     file (`:28-30`, `:87-98`). The start-up load says only "invalid JSON"
     for the same file (`server/config.ts:669-672`).

`server/config.ts` has no line move in the range, so no citation of this
file moves. Lines 40, 364, 389 and 870 changed in place.

## Changes up to `26a102f16` (v0.1.195)

This update read the backend commits from `eb9059671` (v0.1.193) to
`26a102f16` (the tag v0.1.195, 2026-12-05) that add or change a section of
`config.json`. Each line number in this section is at `26a102f16`.

1. **A new strict section, `privacy`** (`430f49b319`, `e70ac38a43`, both in
   v0.1.195). It holds `offTheGrid`, `usageData` and `dailyCheckin`, and it
   ends with `.strict()` (`server/config.ts:366`).
   - So the rule of 3.1 applies: a later release that adds one key under
     `privacy` makes v0.1.195 ignore the whole file and use the defaults
     (`server/config.ts:675`, "config: ignoring ... and using defaults").
   - The defaults of this section send data. An absent `usageData` or
     `dailyCheckin` means on, and an absent `offTheGrid` means off
     (`shared/privacy.ts:28`, `:62-63`). So an older copy that ignores the
     file sends usage data and the daily check-in, although the person
     chose off. Only an environment override still holds them off
     (`shared/privacy.ts:44-58`).
   - Both commits are in the same release, so no release shipped
     `privacy` without `offTheGrid`.
   - A release before v0.1.195 drops the whole top-level key `privacy`
     (a plain `z.object`, table of 3.1). It has no server switch for usage
     data, so nothing changes there.
2. **Two more sections.**
   - `minimax: { key }` (`server/config.ts:289`, `03369a9ec0`, v0.1.194).
     It is not strict.
   - `videoGen` (`server/config.ts:339`, `a4f3367465`, v0.1.194). Its
     `provider` is a `z.enum` (`server/video-generation-config.ts:8`). So a
     new video provider of a later release makes v0.1.194 or v0.1.195
     ignore the whole file, as for a new value of `access` (table of 3.1).
3. **One more key in the live settings: `live.freeTalk`** (`b589990a92`,
   v0.1.194, `server/live-config.ts:31`). `liveConfigSchema` is still not
   strict, so v0.1.193 drops this key at load. Absent means a Gemini call
   reads the bot's replies aloud word for word
   (`server/live-settings.ts:78`).
4. **The default instances.** `instanceConfigs` also treats a configured
   instance of the coding engine of one hosted provider as a reason not to add the default instances
   (`08555d2757`, v0.1.194). The SDK coding engine replaces two ACP
   engines, and v0.1.194 did not move their old setups.
5. **No change** to the load of 3.1, the registry build of 3.2, the save of
   3.6 or the export of 3.7. The export blanks `minimax.key`
   (`server/routes/config.ts:639`).

## Changes up to `68e42e6e61` (v0.1.198), batch 23

Batch 23 applies the notes that the readers of batches 20, 21 and 22 left
for this file, and checks the sections of `config.json` that the same notes
name. Each line number in this section is at `68e42e6e61` (the tag
v0.1.198).

1. **Three new feature keys keep the rule.** `allPlaces` (v0.1.196),
   `placesWorkTogether` and `moveBetweenPlaces` (v0.1.198) are in the
   `features` schema, which is not strict: "a stale client's unknown flag
   must be dropped, not fail the whole config" (`server/config.ts:184`,
   `:214`). So an older release drops these keys at load, and its save
   keeps them on disk (step 5 of 3.6).
2. **A new sub-object in a section that is not strict.** The section
   `composio` gets `personal: { orgId, orgName, projectId }` for a
   personal key `uak_` (`server/config.ts:327-328`, `:427`; `4dd22cbbb6`,
   v0.1.198). `composio` is a plain `z.object`, so a release before
   v0.1.198 drops `personal` at load and reads `apiKey` alone. A save of
   that release merges over the raw section, so `personal` stays on disk
   (step 5 of 3.6). What an older release does with a `uak_` key in
   `apiKey` is not verified here. See [`connected-apps.md`](connected-apps.md).
3. **A newer `registry.db` is left alone.** The doctor check of the thread
   rows (v0.1.198) answers "ok" for a file of a later schema: "Written by
   a later release (schema N); this release leaves it alone and keeps rows
   off" (`server/doctor/checks/registry-db.ts:48`). This is the rule of
   this file for a data file that is not `config.json`. The rows are in
   [`store-and-data-format.md`](store-and-data-format.md).
4. **Notes that were already in this file.** `live.freeTalk`
   (`b589990a92`) is item 3 of the section "Changes up to `26a102f16`
   (v0.1.195)".
5. **Not in this file (the desktop app).** The no-downgrade rule of the
   install of an own server is in `electron/server-install.mjs`, which a
   batch does not read (`MEMORY.md`, 2026-12-02).

## Changes up to `741b0e8684` (after v0.1.198)

Batch 24 reads the commit `ae6bcd3537` (#8587, 2026-12-07, "Fish Audio:
accept s3-pro-free, and keep the rest of an invalid config"). It is in
`68e42e6e61..741b0e8684`, after the tag v0.1.198, and no release has it
yet. (changed in v0.1.199: the tag v0.1.199 has it, item 1 of the section
"Changes up to `551b3a887f`".) Each line number in this section is at `741b0e8684`. A mark "(changed
after v0.1.198)" in sections 1 to 8 points to this section.

**The main finding changes in one direction only.** A release after
v0.1.198 that reads a file with one bad value now drops that value and keeps
the rest of the file. v0.1.198 and each older release still ignore the whole
file. So the rule of this file ("a config written by a newer build must load
in an older one") still breaks when a person goes back to v0.1.198 or older.
The commit itself gives an example (item 6).

1. **The load keeps the rest of a file that fails the schema.** The cache of
   `config.json` now calls `readStoredConfig` (`server/config.ts:662`,
   `server/stored-config.ts:130-144`):
   1. It reads the text and parses the JSON (`stored-config.ts:131-132`).
   2. If the schema accepts the value, it returns it (`:133-137`).
   3. Else `recoverStoredConfig` works on a copy of the value
      (`:68-113`). In each round it parses the copy again and removes one
      value: the first value of the error list that it can remove
      (`:76-109`). Each round removes at least one value, so the number of
      values in the file limits the rounds (`:74-75`).
   4. When the copy passes the schema, the load uses it and writes one
      warning (`:78-80`, `:139-141`).
   5. When the value is not a JSON object, or no error names a value that it
      can remove, the load throws as before (`:69`, `:110`, `:143`). Then
      `loadConfig` uses `{}` and the old warning "ignoring ... and using
      defaults" (`server/config.ts:668-679`).
2. **What one round removes** (`server/stored-config.ts:47-55`, `:83-86`):
   - A value that is present and bad: that value only. For example, a bad
     `tts.fishModel` goes, and the rest of `tts` stays.
   - A required field that is missing: its parent. For example, a `threads`
     section with no `maxConcurrentPerBot` goes whole. An instance whose
     `driver` is not a string goes whole, because the removal of `driver`
     leaves a required field that is missing.
   - An unknown key in a strict section: that key only.
   - A bad `cdpUrl` of a browser profile: the whole profile. The comment
     gives a security reason: a "chrome" profile with no working `cdpUrl`
     would attach the bot to the person's own Chrome (`:50-51`).
   - A bad item of a list: that item. The warning counts the items
     (`:90-92`, `:79`).
3. **The warning.** The text is "config: ignoring invalid values in <file>
   and using their defaults: ...", with at most 8 names and then "and N
   more" (`server/stored-config.ts:122-128`). A name is a path, for example
   `tts.fishModel`, `threads (unknown key)` or
   `threads (needed for threads.maxConcurrentPerBot)`. It never has a
   value or the name of an unknown key, because "either can quote the
   file's text" (`:94`). The warning comes one time for each text of the
   file (`:115`, `:123`). A good read and a failed load reset it
   (`:135`, `server/config.ts:670`). Only the log gets it. The module keeps
   no state that a route can read.
4. **What a read that fails does: no change.** `readConfigFile` gives
   `missing`, `unreadable` (the read throws), `invalid` (not JSON, or not an
   object) or `ok` (`server/config-backup.ts:43-59`). A save refuses
   `unreadable` and `invalid` with status 503, and keeps a copy of an
   `invalid` file aside (`server/config.ts:847-848`,
   `server/config-backup.ts:61-70`). A file that is a JSON object and fails
   the schema is `ok` for the save, as before.
5. **What the next save does with a value that the load dropped.** The drop
   is in memory only. The save reads the raw file again
   (`server/config.ts:847-849`). So the result depends on the key. This is
   read in the code, and nobody ran it:
   - **Merged sections keep the bad value on disk.** A save merges each
     section of the patch over the raw section on disk (`:855-866`). A key
     that the patch does not name stays as it is in the file. So the next
     start drops it again and writes the warning again.
   - **Instances lose it.** An instance save uses `replaceInstances`
     (`server/index.ts:11740`, and `persistableInstanceConfigs` at
     `server/routes/instances.ts:143`, `:227`, `:246`, `:431`, `:583`,
     `:676`). Then the save starts from an empty map, and the known fields
     of each instance come from memory (`server/config.ts:925-935`). So:
     - An instance that the load dropped, for example for a bad `driver`,
       is deleted from the file at the next instance save.
     - A known field whose value the load dropped, for example a new value
       of `access` (`:234`) or of the icon (`:227-233`), is written back
       without that field.
     - When the load drops every instance, `instanceConfigs` gives the
       default fleet (`:1100-1102`), and the save writes it. This is the
       hole of section 3.6, now only for this case.
   - **Sections that a save replaces whole lose it when the patch names
     them.** `signIn` (`:872`), `automaticRecovery` (`:874`), `usageCaps`
     and `cacheKeepWarm` (`:875`), `newBotDefaults` (`:886-893`),
     `cliStartup` (`:894`), `mcpServers` (`:895-897`) and `browserProfiles`
     (`:898-921`) come from the patch. A window that sends the section that
     it read from memory sends it with no dropped value.
   - **Browser profiles can also lose their partition.** The save reads the
     stored profiles with `storedBrowserProfilesSchema` as one list
     (`:853`). One bad profile fails the whole list, so no profile gives
     back its `partitionId` or `cdpUrl` (`:899-905`). Whether a lost
     `partitionId` detaches the saved browser data of a profile was not
     read.
   - **A save can throw on a raw section.** A save of
     `defaultModelSelection` or of `browserProfiles` parses the raw
     `newBotDefaults` with its strict schema (`:878-879`, `:914`). A bad
     value there makes the save throw. This was there before, but a server
     now runs on such a file.
   - Each save first writes a dated copy (`:953`), as before.
6. **The commit adds a new value that v0.1.198 refuses.** `s3-pro-free` is
   a new value of the list `FISH_TTS_MODELS` (`shared/fish-voice.ts:3`). A
   release after v0.1.198 can save `tts.fishModel: "s3-pro-free"`. v0.1.198
   has no recovery, so it ignores the whole file on that one value, starts
   with the defaults, and its next instance save can write the default fleet
   (section 3.6). This is the downgrade case of section 3.1, made by the
   same commit that fixes the upgrade case.
7. **Four readers still refuse the whole file.** They call
   `parseStoredConfig`, which still throws on the first error
   (`server/config.ts:511-512`, `server/stored-config.ts:62-66`):
   - The reload of the settings file gives 422 `schema`
     (`server/config-reload.ts:129-132`). So the reload refuses a file that
     the start reads. Its comment "load() ... falls back to defaults on a bad
     one" is out of date (`:134`). The commit `4632e41b01` (a reload on
     `SIGHUP`, not read for this file) uses the same reload.
   - The terminal setup refuses: "Existing config.json could not be read or
     validated" (`server/cli-setup.ts:67-75`).
   - The CLI command `config restore` refuses a dated copy that the start would
     read (`server/config-cli.ts:39-48`).
   - A workspace backup reads `config.json` through
     `portableWorkspaceConfig` (`server/workspace-backup-policy.ts:14`,
     `server/workspace-backup.ts:417`). The walk has no `catch` there, so
     the backup fails (read in the code, not run).
8. **Tests.** Twelve cases in `server/config.test.ts:2442-2563`: one bad
   section, one bad value, a nested value, an unknown key that is not
   named in the log, a bad browser profile, list items, a bad instance,
   several values in one warning, one warning for each text, a new warning
   after the file comes back, and defaults for a file that is not an
   object. No test saves after a recovered load and reads the file again.
9. Section 5 of `changelog.md`:
   - "A file written over after a failed read" (v0.1.103, v0.1.107,
     v0.1.151, v0.1.190): the start no longer puts the default fleet in
     memory for one bad value, so an instance save no longer writes it over
     the person's instances. A dropped instance, or a dropped field of an
     instance, is still written away (item 5).
   - "State lost at a restart or a crash": a person who goes back to
     v0.1.198 or older after a release with this commit still loses all
     settings for that run (item 6).
   - The privacy case of P1562 changes. An unknown key under `privacy` now
     drops only that key, so `offTheGrid` and the two switches stay. A
     switch whose value is not a boolean is dropped, and an absent
     `usageData` or `dailyCheckin` means on (`shared/privacy.ts:62-63`). So
     one bad value of a switch still turns sending on.

## Changes up to `551b3a887f` (v0.1.199 and after)

Batch 25 reads `741b0e8684..551b3a887f` (upstream main, 2026-12-08) for
this file. The tag v0.1.199 (`e096d48b4c`) is in the range. Each line
number in this section is at `551b3a887f`, unless a line names another
commit. A mark "(changed in v0.1.199)" in sections 1 to 8 points to this
section.

1. **v0.1.199 ships the recovery of `ae6bcd3537`.** The tag v0.1.199
   holds `ae6bcd3537` (`git tag --contains`). So the section "Changes up
   to `741b0e8684`" now describes a release, not only upstream main. The
   main finding of that section changes in this way:
   - A person who goes back from a later release to v0.1.199 gets the
     recovery: one bad value is dropped and the rest of the file is kept
     (`server/stored-config.ts:68-113`).
   - A person who goes back to v0.1.198 or older still loses the whole file
     for that run. Item 6 of that section still holds: v0.1.199 can save
     `tts.fishModel: "s3-pro-free"`, and v0.1.198 refuses that value.
   - The data format stays at `writes` 2 and `reads` 2
     (`server/data-format.ts:13`; changed in v0.1.200: `reads` is 3, item 1
     of the section "Changes up to `3597bf62b6`"), and the record of v0.1.199 names
     v0.1.198 as the last published release
     (`server/data-format-released.json`). So the marker does not stop a
     start of v0.1.198 on a folder of v0.1.199. The facts are in point 1 of
     the section "Changes up to `551b3a887f`" of
     [`store-and-data-format.md`](store-and-data-format.md).
2. **A new nested field: `decider.timeouts`** (`d7ece5d3b3`, in v0.1.199).
   - `decider.timeouts` has `roomRoutingMs` and `turnEffortMs`. Each is a
     whole number from 50 to 30,000 ms
     (`shared/decider-timeouts.ts:1-2`, `server/decider/config.ts:13`,
     `:71`). With no value, the decider uses its default timeout, or the
     Workers AI timeout (`server/decider/index.ts:99`).
   - A save merges the patch into the timeouts in memory, unless the patch
     has `replaceTimeouts` (`server/decider/index.ts:155`, `:165`;
     `deciderPatchSchema` at `server/decider/config.ts:74`, used in the
     patch schema at `server/config.ts:389`).
   - **`deciderConfigSchema` is not strict.** It is a plain `z.object`
     (`server/decider/config.ts:29-72`), and it was one at v0.1.198 too
     (`:27-69` at `v0.1.198`). The stored schema uses it as it is
     (`server/config.ts:336`). This closes one item of section 9.
   - **Going back to v0.1.198 keeps the timeouts in the file.** v0.1.198
     strips the unknown key `timeouts` at load, with no warning, because the
     section is not strict. Its save merges each section of the patch over
     the raw section on disk (`Object.assign(merged, section)`,
     `server/config.ts:861` at `v0.1.198`, `:855-865` at `551b3a887f`). A
     decider patch of v0.1.198 cannot name `timeouts`, so the field stays on
     disk and works again on v0.1.199. Read in the code, and nobody ran it.
   - **A value out of range is dropped alone.** If a later release widens
     the range and saves, for example, 60,000 ms, v0.1.199 drops only that
     value at load, because "a value that is present is dropped alone"
     (`server/stored-config.ts:47-55`). The warning names
     `decider.timeouts.roomRoutingMs`, and the decider uses its default. The
     next decider save that carries `timeouts` writes the whole
     `timeouts` object from memory and the patch, so the dropped value goes
     from the file (`server/decider/index.ts:165`,
     `server/config.ts:861`). A save that does not carry `timeouts` keeps
     it on disk.
3. **The lines of `server/index.ts` moved.** `2501e7f04d` moved about 300
   lines of routes to `server/routes/`, and other commits changed the file.
   The cites of this file map as follows. The full table is in point 11 of
   the section "Changes up to `551b3a887f`" of
   [`store-and-data-format.md`](store-and-data-format.md).

   | Text | Cite in this file | At `551b3a887f` |
   |---|---|---|
   | `const cfg = loadConfig()` | `index.ts:771` | `:776` |
   | `await registry.load(providerConfigs(), ...)` | `index.ts:1393` | `:1395` |
   | `async function refreshUnsetModelSelections` | `index.ts:2491-2493` | `:2481` |
   | `healThreadModel` and `followBotModel` | `index.ts:2680-2684` | `:2676-2684` |
   | `... is unavailable — pick another model` in `beginTurn` | `index.ts:7519-7523` | `:7488` |
   | "The backup AI is unavailable." | `index.ts:8455`, `:8469` | `:8423` |
   | `` `${bot.name}'s model is unavailable` `` | `index.ts:9551-9552` | `:9499` |
   | `persistProviderInstance` | `index.ts:11797-11810`, `:11738-11750` at `741b0e8684` | `:11737-11749` |
   | `replaceInstances: true` | `index.ts:11799`, `:11740` at `741b0e8684` | `:11739` |
   | `reloadProviders` with `changedInstanceIds` | `index.ts:11830-11896` | starts at `:11769` |

   So item 5 of the section "Changes up to `741b0e8684`" cites
   `server/index.ts:11740`; that line is `:11739` at `551b3a887f`.
4. **Thread rows and the newer-config rule.** `registry.db` has schema
   version 2 since v0.1.199 (`server/registry-db.ts:20`). v0.1.198 sees
   the higher version, keeps the file, and runs with the rows off
   (`server/registry-db.ts:72` and `server/registry-rows.ts:257`, both at
   `v0.1.198`). So for this file, the rows follow the rule "a newer
   format must not break an older build". The facts are in point 5 of the
   section "Changes up to `551b3a887f`" of
   [`store-and-data-format.md`](store-and-data-format.md).
5. Section 5 of `changelog.md`:
   - "A file written over after a failed read" (v0.1.103, v0.1.107,
     v0.1.151, v0.1.190): the recovery is now in a release (item 1). A
     dropped instance is still deleted at the next instance save
     (`server/index.ts:11739`).
   - "State lost at a restart or a crash": going back to v0.1.198 or older
     still ignores the whole file for a value that only a later release
     accepts (item 1). `decider.timeouts` is not such a value (item 2).

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

Batch 26 reads `551b3a887f..3597bf62b6` (upstream main, 2026-12-10) for
this file. The tags v0.1.200 (`a475ee0999`) and v0.1.201 are in the range.
The commits for this file are `fc7eb31a5b` and `eaf93fb281` (stage (c2) of
Threads in SQLite) and the release commits `8d0fccd921` and `cc4c43608d`.
Each line number in this section is at `3597bf62b6`, unless a line names
another commit. A mark "(changed in v0.1.200)" in the older text points to
this section. The full facts are in the section "Changes up to
`3597bf62b6`" of [`store-and-data-format.md`](store-and-data-format.md).

1. **A newer data folder now stops the whole start, not one item.**
   - `DATA_FORMAT` is `{ writes: 2, reads: 3 }` since v0.1.200
     (`server/data-format.ts:15`). The record of v0.1.200 still says
     `reads` 2, and the record of v0.1.201 says 3
     (`server/data-format-released.json:1-10`; point 1 of that section).
   - So a person who goes back from the flip release (which will write
     format 3) to v0.1.200 or v0.1.201 can start. A person who goes back to
     v0.1.199 or older gets the stop of the marker and exit 1: the whole
     start stops. Nothing loads as "unavailable".
   - A folder that is not flipped keeps marker 2
     (`server/data-format.ts:146-153`), so going back from v0.1.201 to
     v0.1.199 still works there.
2. **A newer `registry.db` stops the start too.** A flipped database with
   a version above 3 stops as `db_newer_version`
   (`server/registry-flipped-open.ts:77-79`), with exit 78 and no choice.
   The line says to install the newer version
   (`server/registry-stop.ts:189`). This is the opposite of the rule of
   this file: the rows are the truth in a flipped folder, so a part that
   cannot be read cannot be shown as "unavailable". No release flips a
   folder yet (`server/registry-flipping.ts:2`).
3. **What an older release does with the new control files.**
   - `registry-stop.json`: `readRegistryStop` gives `null` for a reason
     that it does not know, and it drops a choice that it does not know
     (`server/registry-stop.ts:99`, `:109`). A good start clears the record
     only when it can read it (`server/registry-start.ts:60-62`). So a
     record of a later release with a new reason stays on disk, and the
     older release ignores it.
   - `registry.generation`: the sum covers only the fields `database`,
     `generation`, `accepted` and `for`, and a field that the reader does
     not know is dropped (`server/registry-generation.ts:27-28`,
     `:39-42`). A file that does not match its sum counts as missing,
     which is never evidence on its own (`:1-6`). So a later change of the
     sum makes the file "no evidence", not a stop.
4. **A side file of a newer version is written over** (note of batch 26,
   checked at `3597bf62b6`). `cloud-limits.json` is read only when `v` is
   1; any other value gives the default (`server/host/cloud-turn-cap.ts:235-242`).
   The next limit that the Admin sends writes `{ v: 1, ... }` over the
   whole file (`:284-290`). The file holds only what the Admin sends
   again, so the loss is small. Proposal P1867 of the plan.
5. **The cites of this file moved.** No commit of the range changes
   `server/config.ts` or `server/stored-config.ts`. `372ee8c9fb` (the
   refusals for a paired phone) adds lines to `server/routes/instances.ts`,
   and `57feef2329` and `a02dbd270e` add lines to
   `server/harness/registry.ts` after line 609. Other worktrees read these
   commits. They change no cited line, but they move some. The other cites
   of `routes/instances.ts` (`:164`, `:183`, `:201`, `:564-567`) are at an
   older commit and are not mapped here.

   | Text | At `551b3a887f` | At `3597bf62b6` |
   |---|---|---|
   | the uses of `persistableInstanceConfigs` (`routes/instances.ts`, cited as `:143`, `:227`, `:246`, `:431`, `:583`, `:676` at an older commit) | `:140`, `:224`, `:243`, `:428`, `:582`, `:675` | `:155`, `:240`, `:263`, `:454`, `:611`, `:704` |
   | `GET /api/instances` (`routes/instances.ts`, cited as `:119-126` at an older commit) | `:161` | `:176` |
   | `harness/registry.ts:261` (the six wrappers) | `:261` | `:261` |
   | `const cfg = loadConfig()` (`index.ts`) | `:776` | `:780` |
   | `await registry.load(providerConfigs(), ...)` | `:1395` | `:1399` |
   | `async function refreshUnsetModelSelections` | `:2481` | `:2489` |
   | `function healThreadModel` | `:2676` | `:2684` |
   | `... is unavailable — pick another model` in `beginTurn` | `:7488` | `:7478` |
   | "The backup AI is unavailable." | `:8423` | `:8412` |
   | `` `${bot.name}'s model is unavailable` `` | `:9499` | `:9495` |
   | `persistProviderInstance` | `:11737-11749` | `:11717-11729` |
   | `replaceInstances: true` | `:11739` | `:11719` |
   | `reloadProviders` with `changedInstanceIds` | starts at `:11769` | starts at `:11749` |

6. Section 5 of `changelog.md`:
   - "A file written over after a failed read": `cloud-limits.json` of a
     newer version (item 4). A dropped instance is still deleted at the
     next instance save (`server/index.ts:11719`).
   - "State lost at a restart or a crash": going back to v0.1.199 or older
     from a folder with marker 3 stops the start (item 1). No data is
     changed.

## 2. Files read completely

Five subagents read the files. I checked their key findings against the code
(the lines that this file cites for the schema, the load, the save, the
registry, the delete route, the turn refusal and the UI box).

Config and its storage: `config.ts` (1228), `config.test.ts` (2500),
`atomic.ts` (142), `config-backup.ts` (195), `config-backup.test.ts` (203),
`config-backup-clock.test.ts` (61), `config-cli.ts` (117),
`instance-fleets.ts` (87), `schema.ts` (17), `local-vm-settings.ts` (66),
`vps-config.ts` (43), `settled-file.ts` (31), `legacy-feature-flags.ts` (27),
`unreadable-aside.ts` (22), `computer-engine-removal.ts` (75),
`workspace-backup-policy.ts` (82), `decider/config-errors.ts` (13).

Registry and contract: `harness/registry.ts` (595), `harness/registry.test.ts`
(789), `harness/registry-start-read.test.ts` (248),
`harness/engine-status-file.ts` (127) and its test (44),
`harness/wsl-launch.ts` (27), `contracts.ts` (663), `drivers/builtIn.ts` (66),
`default-model-selection.ts` (99) and its test (374), `engine-entry.ts` (15),
`testing/fake-driver.ts` (100), `cli-setup.ts` (332).

The six wrappers: `crash-guard.ts` (128) and its test (148),
`engine-memory.ts` (929) and its test (1120), `bot-memory-cap.ts` (460) and
its test (355), `engine-homes/engine-homes.ts` (127) and its test (120),
`harness/unasked-stop.ts` (46) and its test (80), `drivers/local-inject.ts`
(475), `drivers/ollama-context.ts` (142) and its test (299).

API and wiring: `routes/instances.ts` (597) and its test (360),
`routes/config.ts` (718), `routes/config-engine-effect.ts` (30) and its test
(138), `routes/config-browser-proxy.test.ts` (25), `provider-icon.ts` (76),
`hosted-models.ts` (136), `host/no-ai-notice.ts` (112),
`first-engine-read.ts` (14), `thread-model.ts` (32),
`headless/engine.test.ts` (150).

UI: `src/components/EnginesSettings.tsx` (602), `EngineSetup.tsx` (737),
`EngineAccounts.tsx` (360), `EngineLibrary.tsx` (134), `keys/KeyRow.tsx`
(503), `bot-settings/ModelSection.tsx` (163), `AutomaticRecoverySettings.tsx`
(93), `CompanyModels.tsx` (70), `onboarding/MeetScreen.tsx` (156),
`NoEngines.tsx` (113); `src/lib/company-models.ts` (47), `engine-rail.ts`
(67), `onboarding.ts` (258), `failed-turn.ts` (51), `simple-model-menu.ts`
(235), `engine-name.ts` (13); `src/state/config-status.ts` (254),
`engine-install.ts` (68), `use-show-instances.ts` (13); and the tests of
`EnginesSettings`, `EngineSetup`, `EngineLibrary`, `KeyRow`, `ModelSection`,
`AutomaticRecoverySettings`, `CompanyModels`, `company-models`,
`engine-rail` and `onboarding`.

Read in ranges only:

- `index.ts` (15,276 lines): 765-780, 1385-1400, 1505-1530, 2455-2685,
  5095-5115, 7424-7432, 7485-7530, 8390-8520, 8850-8865, 11578-11600,
  11686-11760, 11790-11910, and short ranges around each search match.
- `src/state/store.tsx` (3285): 380-480, 2855-2904, 3030-3059, 3175-3275.
- `src/components/ChatView.tsx`: 120-277, 675-700. `src/App.tsx`: 180-229,
  425-469. `src/components/ModelPicker.tsx`: 286-321, 366-413, 500-589,
  640-829. `src/components/ProviderIcons.tsx`: 150-296.
- The drivers `openai-compat.ts`, `codex.ts`, `claude.ts`: their
  `decodeConfig`, `defaultConfig` and the start of `create`.
- `DESIGN.md`: by search only.

## 3. How it works

### 3.1 The load

1. At start, `index.ts:771` calls `loadConfig()`.
2. `loadConfig` (`config.ts:699-758`) reads `DATA_DIR/config.json` through a
   cache (`config.ts:697`). It removes a leading BOM, parses the JSON
   (`schema.ts:8-10`), then checks it with `storedAppConfigSchema`
   (`parseStoredConfig`, `config.ts:544-548`).
3. The schema library is zod 4 (`package.json:154`, `"zod": "4.6.7"`). In zod
   4, a plain `z.object` removes unknown keys without an error, and
   `.strict()` refuses them.
4. What the schema does with each kind of unknown data:

   | Unknown data | Schema | Result at load |
   |---|---|---|
   | A driver kind | `driver: z.string().min(1)` (`config.ts:238`) | Accepted |
   | An instance id | `z.record(z.string(), instanceConfigSchema)` (`:251`) | Accepted |
   | Any content in an instance's `config` | `config: z.json().optional()` (`:249`) | Accepted, kept whole |
   | A key beside `driver` in an instance | plain `z.object` (`:237`) | Removed from memory |
   | A top-level key | plain `z.object` (`:288-401`) | Removed from memory |
   | A feature switch | plain `z.object`, comment `:199` | Removed from memory |
   | A key in a strict section | `.strict()` | **The whole file is ignored** |
   | A new value of `access` or `icon.kind` in an instance | `z.enum`, strict union (`:242-248`) | **The whole file is ignored** |
   | A value of a wrong type (for example `enabled: "yes"`) | | **The whole file is ignored** |

   (changed after v0.1.198) At `741b0e8684` the three rows "The whole file
   is ignored" are true only for v0.1.198 and older. A later release drops
   the unknown key or the bad value, or the parent of a missing required
   field, and keeps the rest (`server/stored-config.ts:47-55`).

   The strict sections in `config.ts` are `mcp` (73), the browser profile
   (81, 87), `onboarding` (236), the instance `icon` (242-243),
   `automaticRecovery` (262), `cacheKeepWarm` (268), `threads` (275),
   `newBots` (279), `memory` (387), `burst` (388), `decisions` (390) and
   `safetyFloor` (392). Other files add `loopGuard`
   (`host/loop-guard.ts:34`), `usageCaps` (`usage-caps-config.ts:11`),
   `newBotDefaults` (`new-bot-defaults.ts:112`) and the image slots
   (`image-generation-config.ts:8`). At `54a74441f` the two browser
   profile schemas are in `server/browser/config.ts:23-29`, `:31-39`, and
   the profile has a new key `cdpUrl` (changed in v0.1.190).

5. Some parts are loose on purpose. One bad entry is dropped, not the file:
   `vpsServers` (`vps-config.ts:36-43`), `mcpServers` (`config.ts:399-400`),
   `opencodeGo.providerKeys` (`:406-411`), and `helper`, which becomes
   `undefined` on a bad value (`side-jobs.ts:15-20`).
6. When the file is absent, the config is `{}` and no warning is printed
   (`config.ts:712-714`).
7. When the JSON is bad or the schema fails (`config.ts:705-711`):
   1. The whole file is ignored. The config in memory is `{}`.
   2. The server prints one warning:
      `config: ignoring <path> and using defaults: <reason>`. For bad JSON
      the reason is only "invalid JSON", because the parser text can quote a
      key (comment at `:706`). For a schema failure the reason is the path
      and the message of the first problem (`schema.ts:12-17`).
   3. The same warning is not printed again (`:710`).
   4. The file is not changed, renamed or copied.
   5. No part is saved. Test `config.test.ts:2256-2268`: a bad `threads`
      section also loses the Claude instance.
   6. (changed after v0.1.198) At `741b0e8684` items 1 to 5 apply only to a
      file that is not JSON, not an object, or that has no value that the
      recovery can remove. For a schema failure the load drops the bad
      values, keeps the rest, and writes the warning "config: ignoring
      invalid values in <file> and using their defaults: ...". The same
      test now expects the Claude instance to stay
      (`server/config.test.ts:2442-2455`).
8. There is no version field and no format marker in the config. There is no
   migration step in `loadConfig`. `ensureDirs()` renames one old feature
   switch in the raw file (`legacy-feature-flags.ts:11-27`).
9. `instanceConfigs(cfg)` (`config.ts:1136-1198`) makes the map that the
   registry gets:
   1. No instances or an empty map gives the default fleet
      (`instance-fleets.ts:27-57`, `config.ts:1137`).
   2. It drops each entry with the removed driver `boxAgent` (`:1138`). This
      is the only entry that it drops.
   3. An unknown driver stays. It gets no injected key (`:1109-1134`). Test
      `config.test.ts:1230-1233`: `{ ghost: { driver: "not-a-real-driver" } }`
      gives only `["ghost"]`.
10. `registry.load(...)` (`index.ts:1393`) builds each instance (section
    3.2). The server start continues for each result.

### 3.2 The registry builds each instance

1. `load()` (`registry.ts:153-171`) starts all instances at the same time
   with `Promise.all`. Each entry goes into the map when its own build ends.
2. `createEntry()` (`registry.ts:173-220`) does these steps for one instance:
   1. It disposes the old instance with the same id (`:178`).
   2. It finds the driver by `entry.driver` (`:179`).
   3. **Cause 1, no driver** (`:180-192`): it returns a shadow with the reason
      `unknown driver "<kind>" — kept as configured, unavailable here`.
   4. It decodes the config: `driver.decodeConfig(entry.config)`, or
      `driver.defaultConfig()` when `config` is absent (`:194`).
   5. It calls `await driver.create({...})` and puts the six wrappers around
      the result (`:198-204`, section 3.3).
   6. It shares the status read (`:205`) and applies the `decorate` callback
      (`:206`).
   7. **Causes 2 and 3** (`:207-219`): when step 4, 5 or 6 throws or
      rejects, it returns a shadow with the error message as the reason
      (`:216`).
3. The shadow (`registry.ts:29-36`) has `instanceId`, `driverKind` (the raw
   string), `displayName`, `cli`, `shadow: true` and `reason`. It does not
   keep `enabled`, `environment` or the config.
4. The reason is plain text. It has no code, and it does not say which of the
   three causes occurred. Nobody redacts it (no import of a redaction
   function in `registry.ts:2-27`).
5. The contract tells the driver what to do (`contracts.ts:651-656`):
   `decodeConfig` throws on an invalid config ("→ shadow"), and `create`
   "must reject, never throw synchronously".
6. After `Promise.all`, `load()` puts the entries in config order
   (`registry.ts:163-170`). An instance that was there before keeps its
   place. A new one goes to the end.
7. `load()` adds and replaces. It never removes an entry. Only `dispose(id)`
   and `disposeAll()` remove one.

Edge cases of the registry, from the code (no test covers them):

- `createEntry` can still reject in two places that are outside the `try`:
  when the old instance rejects in `dispose()` (`:178`, `:593`), and when a
  map value is `null` (`:179`). Then `Promise.all` rejects, `load()` rejects
  for the caller, and the order step does not run. The other instances still
  go into the map.
- When `create` succeeds and a wrapper or `decorate` then throws, the new
  instance becomes a shadow and is never disposed. Its processes can stay.
- `cliByInstance` is set before `create` (`:197`). It stays set when
  `create` fails.

### 3.3 The six wrappers around each live instance

`registry.ts:198`:
`withLocalContext(withUnaskedStops(withEngineHomes(withBotMemoryCap(withEngineMemory(withTurnScope(await driver.create(...)))))))`

Each wrapper keeps the old `adapter`, makes a new object `{ ...adapter,
<changes> }`, puts it into `instance.adapter` and returns the same instance.
No wrapper changes `snapshot`, `dispose` or `models`.

| Wrapper (inner to outer) | What it is for | Decides by | Can throw when applied |
|---|---|---|---|
| `withTurnScope` (`crash-guard.ts:34-43`) | An uncaught error stops only the turn that caused it, not the server | nothing | No |
| `withEngineMemory` (`engine-memory.ts:846-929`) | On a Cloud or a small Linux server, a turn waits until memory has room | the host (`:834-835`), **driver names** (`:847`, `:907`), the flag `engineAdmission` (`:898`) | Yes, when active: it calls `adapter.onEvent` (`:855`) |
| `withBotMemoryCap` (`bot-memory-cap.ts:383-419`) | A turn whose engine the per-bot memory watchdog stopped fails with that reason | nothing | Yes: it always calls `adapter.onEvent` (`:406`) |
| `withEngineHomes` (`engine-homes/engine-homes.ts:110-125`) | On a Team Cloud, an engine runs with the home folder of its conversation | `homes.active()` at wrap time (`:111`) | No |
| `withUnaskedStops` (`harness/unasked-stop.ts:19-45`) | "Request was aborted." without a Stop is shown as a failure | event type and text | No |
| `withLocalContext` (`drivers/local-inject.ts:92-103`) | Before an Ollama turn, make a model name with a larger context window | the host id in the model id | No |

Facts for this feature:

- A wrapper that throws when it is applied makes the instance a shadow,
  because the wrappers run inside the `try`.
- (changed after v0.1.198, a note of batch 23) The table has six wrappers,
  as read at `3aec210`. At `741b0e8684` the chain has eight. `withEngineGate`
  is next to `withTurnScope`, and `withOwnSignIns` is between
  `withEngineHomes` and `withUnaskedStops`
  (`server/harness/registry.ts:261`, imports at `:10` and `:20`). What the
  two new wrappers do, and whether they can throw when they are applied,
  was not read for this file.
- The order matters. `withTurnScope` must be the innermost (comment
  `crash-guard.ts:8-9`). `withEngineMemory` sets `prestart: undefined`
  (`engine-memory.ts:877`), so the outer wrappers see no `prestart` on those
  engine kinds. The error texts are changed in the order memory, bot cap,
  unasked stop.
- `withEngineMemory` decides by a list of driver names. This breaks the rule
  that a capability flag gates behaviour.
- Two wrappers keep module-level state that `dispose` does not clean:
  `runningTurns` (`bot-memory-cap.ts:133`) and the `engineMemory` object
  (`engine-memory.ts:835`).

The full notes on each wrapper (numbers, limits, tests) are in the subagent
report of this session. They belong to parts 65 and 38 of the research
table, not to this feature.

### 3.4 What a shadow does in the server

1. **Start.** Nothing is logged for a shadow. `readAtStart` reads only live
   instances (`registry.ts:255`, `:335-337`), but its result list has the
   shadow (`:284`).
2. **Methods.** `get` gives `null` (`:306-308`). `instances()` leaves it out.
   `entries()` and `describe()` have it. `refreshModels` and the sign-in
   methods give `false` or `null`. `installRuntime` can run when the driver
   is known (`:351-373`), but it does not build the instance again.
3. **A shadow becomes live** only when `registry.load` runs again for its id:
   at a restart, or after a save that changes that instance (section 3.6).
4. **A turn.** `beginTurn` (`index.ts:7519-7523`) finds no instance and
   throws status 409 with
   `provider instance "<id>" is unavailable — pick another model in settings`.
   The same check is in the edit and re-run route (`routes/bot-messages.ts:558-565`)
   and in a room turn (`index.ts:9551-9552`, the line
   `<bot name>'s model is unavailable`). `noAiNotice` does nothing here,
   because it acts only for a bot with no instance at all
   (`host/no-ai-notice.ts:93`).
5. **A bot keeps its choice.** No code changes a bot whose
   `modelSelection.instanceId` names a shadow. When the newer version runs
   again, the bot works again. `refreshUnsetModelSelections` changes only a
   bot with an empty choice (`index.ts:2491-2493`).
6. **The default model.** A saved default on an unavailable instance gives an
   empty choice in memory. The saved value stays. Comment
   `default-model-selection.ts:53-54`: "an unavailable provider sends new bots
   to setup, never silently to another provider."
7. **A backup engine** that is a shadow is skipped (`index.ts:8455`), or
   refused with "The backup AI is unavailable." (`:8469`).
8. **A thread with its own model** on a shadow follows the bot's model, with
   one notice in the thread (`thread-model.ts:19-32`, `index.ts:2680-2684`).

### 3.5 The API

- `GET /api/instances` (`routes/instances.ts:119-126`) lists each instance.
  A shadow has (`registry.ts:517-530`):

  ```json
  {
    "instanceId": "mystery",
    "driverKind": "from-the-future",
    "displayName": "Tomorrow",
    "snapshot": { "state": "unavailable", "reason": "unknown driver \"from-the-future\" — kept as configured, unavailable here" },
    "models": { "default": "", "options": [] },
    "capabilities": { "computerMcp": false, "agentsMcp": false, "localComputerMcp": false },
    "access": "subscription",
    "cliCandidates": []
  }
  ```

  `install`, `authentication`, `cli` and `cliDefault` are absent, because
  their values are `undefined`. `cli` is present when the raw config has a
  `cli` string. `displayName` falls back to the
  driver kind. A live instance has 15 capability keys; a shadow has 3.
- `ProviderSnapshot.state` has only two values, `available` and
  `unavailable` (`contracts.ts:391`). A not-installed CLI on a live instance
  is also `unavailable`. The client cannot tell a shadow from a missing CLI.
- `GET /api/health/engines` counts only `available` (`:136-140`).
- **No route can create an instance with an unknown driver.** Each create
  route sets the driver in server code (`routes/instances.ts:183`, `:201`,
  `:218`, `:268`, `:313`). The config patch schema omits `instances`
  (`config.ts:413`).
- **A shadow with an unknown driver cannot be removed.** `DELETE
  /api/instances/:id` allows only added accounts and endpoints, which it
  recognises by driver name (`routes/instances.ts:564-567`), and returns 400
  "Only added accounts and custom endpoints can be removed here." The person
  can hide it (`PATCH { hidden: true }`) or edit the file.
- **A shadow can be edited in part.** `PATCH /api/instances/:id` works on the
  config, not the registry (`:490-491`). `cli`, `hidden` and the icon are
  allowed. Other fields return 400 with a text that names the drivers that
  have them.
- `POST /:id/check`, `/refresh-models`, `/auth/start` and `/auth/sign-out`
  return 404 `unknown instance` for a shadow.

### 3.6 The save keeps the unknown data

1. `saveConfig(patch, options)` (`config.ts:876-1000`) reads the raw JSON from
   disk again (`:885`). It does not use the schema for the file.
2. A file that is not JSON or not an object: the save refuses with 503, and a
   bad file is first copied to `config.json.unreadable-<hex>` (at most 5)
   (`:886`, `config-backup.ts:62-70`).
3. A file that is valid JSON but fails the schema counts as "ok". The save
   continues on the raw object (`:887`).
4. The patch is checked and its unknown keys are removed (`:888`).
5. Each named section of the patch is merged over the raw section on disk.
   Unknown keys in that section stay (`:893-904`). `null` deletes a key.
6. Fifteen keys are replaced whole, for example `newBotDefaults`,
   `usageCaps`, `mcpServers` (`:906-958`).
7. Top-level unknown keys stay, because the save writes the raw object back
   (`:991`). Test `config.test.ts:1753-1776` (`futureSetting`).
8. Instances (`:959-974`):
   1. Without `replaceInstances`: each instance of the patch is merged over
      its raw entry. Instances that are not in the patch stay.
   2. With `replaceInstances` (all API saves of instances:
      `index.ts:11799`, `routes/instances.ts:164`): the map is built again
      from the patch. For each instance of the patch, the known fields come
      from the patch, and the unknown fields come from disk:
      ```ts
      // Shadow entries keep fields only a newer app or driver understands.
      if (options.replaceInstances) {
        for (const key of Object.keys(instanceConfigSchema.shape)) delete merged[key];
      }
      Object.assign(merged, entry);
      ```
      An instance that is not in the patch is removed with its unknown
      fields. This is how a delete works.
   3. The `config` field of an instance survives whole, because memory keeps
      it as raw JSON (`z.json()`) and `persistableInstanceConfigs` writes it
      back (`config.ts:1035-1036`).
9. Before the write, the old text goes to `config.json.bak.YYYYMMDD-HHMMSS`
   (10 kept, mode 0600). If the copy fails, the save stops with 503 (`:990`,
   `config-backup.ts:16`, `:88-152`).
10. The write is atomic: a temp file with mode 0600, `fsync`, then rename,
    with retries on Windows (`:991`, `atomic.ts:28-67`).
11. The listeners get the raw objects before and after (`:993-999`). The
    server finds the changed instances with a deep compare
    (`changedInstanceIds`, `:675-678`) and loads only those again
    (`index.ts:11830-11896`, already in
    [`driver-contract.md`](driver-contract.md)).
12. After a save of one instance, `persistProviderInstance`
    (`index.ts:11797-11810`) loads it again. A shadow is always built again,
    because `registry.get` is null for it.

Two holes, from the code (no test covers them):

- **A save after an ignored file can replace the fleet.** When the load
  ignored the file (section 3.1, step 7), memory has the default fleet. An
  API save of an instance sends `persistableInstanceConfigs(cfg)`, which is
  the default fleet, with `replaceInstances`. The instances of the file that
  are not in the default fleet are then removed. The dated backup is the only
  protection. This is an inference; we did not run it.
  (changed after v0.1.198) At `741b0e8684` the load keeps the good
  instances, so this hole stays only when the load drops every instance.
  A save still deletes each instance that the load dropped, and writes back
  each instance without a known field whose value the load dropped
  (`server/config.ts:925-935`). See item 5 of the section "Changes up to
  `741b0e8684` (after v0.1.198)".
- **`boxAgent` entries** are removed at the first API save of any instance
  (`config.ts:1138`). This is on purpose, for one removed driver.

### 3.7 Export and backup

- The workspace backup carries only nine config keys
  (`workspace-backup-policy.ts:7-10`). `instances` is not one of them. A
  restore keeps the destination's instances, shadows and unknown keys
  (`:21-35`).
- An export calls `parseStoredConfig` (`:14`). A config with an unknown key in
  a strict section cannot be exported.
- `cli-setup.ts` refuses a file that fails the schema: "Existing config.json
  could not be read or validated. Setup has not changed it; repair it before
  continuing." (`cli-setup.ts:68-75`).

## 4. The data

- **The file:** `DATA_DIR/config.json`, mode 0600, written atomically. Dated
  copies `config.json.bak.*` (10). Copies of an unreadable file
  `config.json.unreadable-*` (5).
- **One instance** (`contracts.ts:103-117`, schema `config.ts:237-250`):

  ```json
  {
    "driver": "any-non-empty-string",
    "displayName": "optional text",
    "accentColor": "optional text",
    "icon": { "kind": "preset", "preset": "..." },
    "environment": { "NAME": "value" },
    "enabled": true,
    "hidden": false,
    "access": "subscription | custom | api",
    "config": "any JSON value, decoded by the driver"
  }
  ```

  The comment above the type (`contracts.ts:103`): "`driver` is any slug: an
  unknown driver round-trips as an unavailable shadow snapshot."
- **The shadow** lives only in memory, in the registry. It is not written to
  the engine status file, which holds live instances only
  (`registry.ts:496`).
- **Secrets** are in the same file: each instance `environment`, and about 25
  `key` fields of the provider sections (`config.ts:304-316` and others).
  `GET /api/config` returns only "configured" flags
  (`routes/config.ts:135-138`).

## 5. The UI

The UI has no code for an unknown driver. It reads `snapshot.state`,
`snapshot.reason` and `install`. Two kinds of shadow look different only
because `install` is different:

| Shadow | `install` | What the settings card shows |
|---|---|---|
| Unknown driver | absent (`registry.ts:45`, `:526`) | A box "{name} isn’t ready" with the reason in grey text below it (`src/components/EngineSetup.tsx:631-641`). Without a reason: "This model provider is not available on this machine." |
| Known driver, refused config or failed create | the driver's install data | The normal install card "Set up {name}", the reason as a red alert, and an install button or command (`EngineSetup.tsx:649-670`) |

The second row is a problem: a refused config looks like a CLI that is not
installed, and the person is told to install something that is installed.

**The engines settings page** (`src/components/EnginesSettings.tsx`,
`EngineLibrary.tsx`):

- The list filter lets each unavailable instance through
  (`EnginesSettings.tsx:564`).
- A shadow with an unknown driver shows:
  - its name, or the driver kind;
  - the raw driver kind as the subtitle (`EngineLibrary.tsx:26-28`);
  - an icon with one letter of the driver kind, or "?"
    (`src/components/ProviderIcons.tsx:223-228`; `:224-228` at
    `54a74441f`);
  - the chip "Needs setup" and the action "Set up", in the "Needs setup"
    section;
  - in the simple view, the row is under "More providers" and has no status
    line (`EnginesSettings.tsx:462`, `:504-505`).
- Actions on it: "Hide", "Set CLI…" and "Reset". No install, no sign in, no
  remove.
- If the file gives it `access: "api"`, the card says "{name} needs an API
  key" (`EngineSetup.tsx:433-446`). That text is wrong for this case.

**The model pickers:**

- The chat header and bot settings list only available instances with
  models, plus the one that the bot uses (`src/lib/engine-rail.ts:7-11`;
  `:12-17` at `54a74441f`, which also lets through a signed-in GLM
  instance with no models, changed in v0.1.190).
- When the bot's instance is unavailable: a warning dot and "Setup required"
  on the trigger, and the `EngineSetup` box in the full view
  (`ModelPicker.tsx:571`, `:724-730`, `:770-772`; at `54a74441f`
  "Setup required" is `:554` and the box is `:739`).
- When the bot's instance is absent from the list: a grey circle and the raw
  model id, or "Unavailable" in the simple menu
  (`src/lib/simple-model-menu.ts:149`; `:147` at `54a74441f`).
- Automatic recovery shows a saved backup that is not available as a disabled
  option "{instanceId} (unavailable)" (`AutomaticRecoverySettings.tsx:78`).

**The chat:** no check before a send. The server refuses the turn, and the
chat shows a red error row with the server text and a "Retry" button
(`ChatView.tsx:163-205`). When the server marks the failure as a setup
problem, the `EngineSetup` box is in the row.

**Onboarding:** a shadow without `install` is never offered
(`onboarding/MeetScreen.tsx:80-81`, `NoEngines.tsx:44-45`).

**Saves from the UI** send only the changed fields: `PATCH
/api/instances/:id` with `{ cli }`, `{ hidden }` or `{ displayName }`, and
`PUT /api/config` with one section. The UI never sends a full instance back.

## 6. The tests

What the reference guarantees with a test:

- `harness/registry.test.ts:1`, the file comment: "A config written by a
  newer or differently built app must load as an unavailable shadow, never
  crash the fleet."
- `:77-88` an unknown driver is a shadow: `get` is null, the state is
  `unavailable`, the reason names the driver, the name is kept, no models.
- `:90-98` a `decodeConfig` error is a shadow with the error as the reason.
- `:100-114` a `create` rejection is a shadow, and the other instance is
  live.
- `:116-159` all instances build at the same time; the list keeps config
  order; the broken one is a shadow.
- `:161-191` the order after a dispose and after a second load.
- `config.test.ts:1802-1829` the main round trip: an instance with driver
  `fixture-future-driver` and a field `futureSetting` keeps the field after a
  save with `replaceInstances`; a removed instance goes with its fields.
- `config.test.ts:1753-1776` a top-level `futureSetting` stays after a save.
- `config.test.ts:231-242` an unknown top-level key is dropped at load.
- `config.test.ts:244-258`, `:702-706` removed keys and switches still load.
- `config.test.ts:1230-1233` an unknown driver is not expanded into a fleet.
- `config.test.ts:1872-1880` a repair of URLs does not touch an instance with
  a future driver.
- `config.test.ts:2251-2300` an unusable file: no warning without a file, the
  whole file is dropped on one error, one warning, no secret in the log.
- `config.test.ts:911-923` a save adds a field so that an older version can
  still read the file. This is the rule in the other direction.
- `default-model-selection.test.ts:82-91` a saved choice on an unavailable or
  missing instance gives an empty choice, without a switch to another
  instance.

What has no test:

- An unknown key in a strict section, or a new enum value, from a newer
  version. The whole-file failure is tested only with a missing field.
  At `54a74441f` a test also expects a bad `cdpUrl` to fail the stored
  parse (`server/config.test.ts:600-610`), but no test reads a newer file
  with an older release: a `cdpUrl`, `idleTimeoutMinutes: 0`, or a value
  of `standbyIdleSeconds` or `history*` outside this release's range
  (changed in v0.1.190). (changed after v0.1.198) At `741b0e8684` twelve
  tests cover the load of a file with bad values
  (`server/config.test.ts:2442-2563`). No test reads a newer file with an
  older release, and no test saves after such a load.
- The exact reason text of an unknown driver (the test checks only that it
  contains the name).
- A `create` that throws synchronously, a `defaultConfig` that throws, a
  wrapper or `decorate` that throws, a `dispose` that rejects during a load.
- A shadow that becomes live after a second load.
- The API routes on a shadow (`routes/instances.test.ts` loads only one live
  fake instance).
- The UI for an unknown driver. No UI fixture has `unavailable` with a reason
  and no `install`.
- A secret in a reason text.

## 7. Ours compared

What we have: nothing for this feature. `bot-engine` has only its crate
comment (`crates/bot-engine/src/lib.rs`), and `bot-core` has the echo
function. Steps 4 and 6 are not started.

What we plan:

- Step 4 ([`../../plan/README.md`](../../plan/README.md)):
  `DriverEntry` with an identifier, a kind and the settings of that kind
  (4.1); a registry slot that is a driver or "unavailable" with a reason
  (4.2); tests for an unknown kind and bad settings (4.3). The choices say
  that one bad entry must not stop the others, and that the reason must not
  contain a secret.
- Step 5.6: an entry of kind `chat` with no key is "unavailable".
- Step 6 ([`../../plan/README.md`](../../plan/README.md)):
  the `Settings` type with `serde`, "a missing field gets its default", and
  an atomic write.
- [`../../comparison.md`](../../comparison.md) lists "`serde` with
  `deny_unknown_fields`" for request validation, and says "An unknown driver
  or a bad config becomes 'unavailable'."

Where we differ, or where the plan is silent:

| Point | Reference | Our plan |
|---|---|---|
| Unknown driver kind | A shadow with a reason | Same (4.3) |
| Bad settings of a known kind | A shadow with the error text | Same (4.3) |
| A driver kind as a closed Rust enum | No: `driver` is a string | 4.1 says "a kind (`fake`, later `chat` and `acp`)". If this is a `serde` enum, an unknown kind fails the whole file. Not decided |
| Unknown fields in an entry, round trip | Kept at save by a merge with the raw file | Not in the plan |
| Unknown top-level keys | Kept at save | Not in the plan |
| A strict section with an unknown key | The whole file is ignored. (changed after v0.1.198) At `741b0e8684` only that key is dropped, in memory, and the next save keeps it on disk for a merged section | `deny_unknown_fields` is in the comparison for requests. If it is used for the settings file, we copy the problem |
| A version marker in the file | None | None |
| The reason of an unavailable entry | Plain text, not redacted | Must contain no secret (step 4 choice) |
| Remove an unavailable entry | Not possible from the UI or the API | Not in the plan |
| Unavailable versus not installed | One state `unavailable` for both | Not in the plan |

## 8. Where we can be better

1. **Keep each entry as raw JSON until the driver decodes it.** Read the
   settings file as a list of entries where each entry is a `kind: String`
   and a `serde_json::Value` (or `Box<RawValue>`) for the rest. The registry
   decodes the settings of a known kind. *Reason:* an unknown kind or an
   unknown field cannot fail the file, because the type that reads the file
   has no closed list. The reference needs a schema rule, a merge with the
   raw file at save and a comment to get the same result.
2. **Never fail the whole file for one section.** Parse each top-level
   section on its own, and keep a section that fails as raw JSON with a
   warning. *Reason:* the reference's main gap: one unknown key in one of 16
   strict sections, or one new enum value, makes it ignore all settings and
   start with defaults (section 3.1). Then a later save can replace the fleet
   (section 3.6). (changed after v0.1.198) At `741b0e8684` the reference
   drops only the bad values at load. The reason still holds for each
   release up to v0.1.198, and a value dropped in memory is still lost at the
   next save of an instance or of a section that is replaced whole.
3. **Keep unknown fields with `#[serde(flatten)] extra: Map<String, Value>`**
   on the settings types, and write them back at save. *Reason:* the round
   trip is a property of the type, and a test can check it with a fixed
   file. The reference gets it from a merge with the file on disk at each
   save, which has the "replace the fleet" hole above.
4. **Do not use `deny_unknown_fields` on stored data.** Use it only for a
   request body, where a refusal is the correct answer. *Reason:* the two
   rules are opposite, and the comparison file lists only one of them.
5. **A typed reason.** Make the unavailable reason an enum: `UnknownKind {
   kind }`, `BadSettings { message }`, `StartFailed { message }`, and later
   `NotInstalled`. *Reason:* the reference has one text and one state for all
   causes, and its UI then shows an install card for a refused config
   (section 5). With an enum, the window can choose the correct action, and
   the compiler refuses a missing case. This agrees with D20, where an error
   code tells the window what the person can do.
6. **Make the reason safe by construction.** Build the text of
   `UnknownKind` from the kind only. For the other causes, the driver returns
   a typed error whose `Display` names the field and never the value, and the
   registry passes the text through the redaction of step 6.4. *Reason:* the
   reference stores and sends `e.message` unchanged (`registry.ts:216`,
   `:522`), and no test checks it for a secret.
7. **Building an entry cannot fail the registry.** In Rust, `create` returns
   a `Result`, so there is no "throw versus reject" difference to document
   (`contracts.ts:655`). Make the registry build return
   `Registry`, not `Result<Registry, _>`, and dispose an old driver with a
   method that cannot fail. *Reason:* the reference can still reject the
   whole load when an old instance fails to dispose (section 3.2).
8. **Let the person remove an unavailable entry.** *Reason:* in the
   reference, an entry from a newer version can only be hidden or removed by
   a hand edit of the file, because the delete route decides by driver name.
9. **Gate by capability, never by driver name.** The reference's memory
   wrapper uses a list of driver names (`engine-memory.ts:847`) and its delete
   route too (`routes/instances.ts:564-567`). Our rule in `AGENTS.md` already
   forbids this.
10. **Test the round trip and the UI.** Add a fixed settings file from a
    "future" version as a test input: it loads, each unknown part becomes
    unavailable or is kept, and a save writes the unknown parts back
    unchanged. *Reason:* the reference has no test for an unknown key in a
    strict section, and none for the UI of an unknown driver.
11. **Consider a format number in the file.** A number that a newer version
    raises only when an older one cannot read the file safely. The older
    version then opens it read-only and says so. *Reason:* the reference has
    no marker. Each break in its rule is silent. This is a proposal, not a
    fact of the reference.

- At `26a102f16` (v0.1.195): the new strict section `privacy` has defaults
  that send data. An ignored file turns sending back on
  (`server/config.ts:366`, `:675`, `shared/privacy.ts:62-63`). P1562 in the
  plan.

## 9. Not verified

- I ran no code and no test. All statements about tests come from the test
  source.
- The "save after an ignored file replaces the fleet" path (section 3.6) is
  an inference from `config.ts:959-974` and `:1137`. No test covers it.
- `index.ts`: the long lines 2772, 3508 and 14554 (calls of
  `registry.describe`), `configStatus()` lines 11601-11685, and the SSE code
  after the `hello` frame were not read. That `GET /api/config` and the
  `config` event carry no instance list is not fully proved.
- Whether the person's message is stored before the 409 refusal of a turn
  (`index.ts:7433-7482` not read).
- `provider-auth-sessions.ts`: the result of `auth/status`, `auth/complete`
  and `auth/cancel` for a shadow.
- The `create` texts of the 31 drivers. Only parts of three drivers were
  read, so "no reason contains a secret" is not proved.
  `claude.ts:615` puts a config value (the permission mode) in an error.
- The ends of `liveConfigSchema`, `deciderConfigSchema` and
  `imageGenConfigSchema`: whether they are strict. Resolved at `54a74441f`
  for `liveConfigSchema`: it is not strict (`server/live-config.ts:13-37`).
  `browserEngineConfigSchema` is not strict either
  (`server/browser/config.ts:46-60`). Resolved at `551b3a887f` for
  `deciderConfigSchema`: it is not strict
  (`server/decider/config.ts:29-72`, item 2 of the section "Changes up to
  `551b3a887f`"). `imageGenConfigSchema` is still not verified.
- Where `engineHomes.start()` is called relative to `registry.load`. If it
  runs later, the instances of the first load are not wrapped by
  `withEngineHomes`.
- The UI files `ConnectAi.tsx`, `HiddenProviders.tsx`, `CloudEngineSignIn.tsx`,
  all of `Composer.tsx`, and the suffixed test files (for example
  the `EngineSetup.*.test.ts` file of one provider). A send guard in a part that was not read is
  possible.
- Where the chat gets the `engine` value for a failed-turn row, and when the
  server sets `tool.setup`.

- At `26a102f16`: the citations of this file from before `eb9059671` are
  not mapped. Only the section "Changes up to `26a102f16`" is at the tag.
- At `26a102f16`: whether `.extend` of the strict stored schema keeps
  `privacy` strict in zod 4 was not run. The section itself has its own
  `.strict()` (`server/config.ts:366`).

- At `741b0e8684` (batch 24): the effects of a save after a recovered load
  (item 5 of the section "Changes up to `741b0e8684`") come from the code,
  not from a run. The backup failure on a partly bad `config.json` (item 7)
  is read from the walk of `server/workspace-backup.ts:397-425`, not run.
  What a lost `partitionId` does to the saved data of a browser profile was
  not read. The wrappers `withOwnSignIns` and `withEngineGate` were not
  read. The commit `4632e41b01` (the reload on `SIGHUP`) was not read. Read
  completely for this update: `server/stored-config.ts` (144 lines). Read
  in ranges: `server/config.ts` (1,191 lines) 370-395, 505-515, 655-700,
  838-1007, 1100-1104, `server/config-backup.ts` 43-70,
  `server/config-reload.ts` 115-145, `server/cli-setup.ts` 60-80,
  `server/config-cli.ts` 30-60, `server/workspace-backup-policy.ts` 1-45,
  `server/workspace-backup.ts` 405-425, 605-615, `server/index.ts`
  11738-11750, `server/config.test.ts` 2400-2563, `shared/privacy.ts`
  60-63, the whole diff of `ae6bcd3537`.
- For batch 25: the downgrade of `decider.timeouts` to v0.1.198 and the
  drop of a value out of range are read in the code, and nobody ran them.
  The other changes of `d7ece5d3b3` (the room routing and the turn effort
  that use the timeouts) were not read. The `index.ts` cites of this file
  that are not in the table of the section "Changes up to `551b3a887f`"
  (for example `:7433-7482` of section 9) were not mapped.
