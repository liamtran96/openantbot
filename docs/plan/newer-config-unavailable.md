# Plan: A config from a newer version is "unavailable"

The proposals from the research file
[`../research/features/newer-config-unavailable.md`](../research/features/newer-config-unavailable.md).
The steps, the pull requests and the order are in
[`README.md`](README.md). The author decides each proposal. Then it
becomes a decision, a pull request or a choice, and its text leaves this
file.

- **Steps:** 4, 6.
Updated on 2026-12-08 to commit `551b3a887f` (upstream main after v0.1.199) by batch 25: the section "Batch 25: changes up to `551b3a887f` (v0.1.199 and after)" has new facts for P22, P1182 and P1669, with lines at `551b3a887f`. No new proposal.
Updated on 2026-12-07 to commit `741b0e8684` (upstream main after v0.1.198) by batch 24: the section "Batch 24: changes up to `741b0e8684` (after v0.1.198)" adds P1669 and P1670 and new facts for P10, P22, P1182 and P1562, with lines at `741b0e8684`.
Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195: the section "Update to `26a102f16` (v0.1.195)" adds P1562 and new facts for P22, with lines at `26a102f16`.

- **State:** open. No proposal is decided.

## Proposals

- **P10 (step 4). An entry is raw JSON until the driver reads it.** `DriverEntry` is
  `{ id, kind: String, settings: serde_json::Value }`. The kind is not a
  closed `serde` enum. The registry decodes the settings of a known kind.
  - Why: an unknown kind or field cannot fail the file.
  - Source: `newer-config-unavailable.md` 8.1.
  - Changes: PR 4.1.

- **P11 (step 4). A typed reason for "unavailable".** An enum: `UnknownKind { kind }`,
  `BadSettings { field }`, `StartFailed`, and later `NotInstalled`. Its
  `Display` names a field and never a value. The text goes through the
  redaction of step 6.
  - Why: the compiler refuses a missing case. The reference shows an install
    card for a bad config, and sends `e.message` unchanged.
  - Source: `newer-config-unavailable.md` 8.5, 8.6. `registry.ts:216`,
    `:522`.
  - Changes: PR 4.2, PR 4.3.

- **P12 (step 4). The registry build cannot fail.** `Registry::build` returns
  `Registry`, not `Result`.
  - Why: the reference can reject the whole load when an old driver fails to
    stop.
  - Source: `newer-config-unavailable.md` 8.7.
  - Changes: PR 4.2.

- **P22 (step 6). Keep what this version does not know.** Settings types have
  `#[serde(flatten)] extra: Map<String, Value>`, and a save writes it back. A
  section that fails to parse stays as raw JSON with a warning, and does not
  fail the file. No `deny_unknown_fields` on stored data. A test loads a
  fixed file from a "future" version and saves it with no loss.
  - Why: in the reference, one unknown key in 1 of 16 strict sections makes
    it ignore all settings. A later save can then replace the fleet.
  - Source: `newer-config-unavailable.md` 8.2, 8.3, 8.4, 8.10.
  - Changes: PR 6.2, and a new test PR.

- **P23 (step 6). A format number in the file (optional).** A newer version raises it
  only when an older version cannot read the file safely. The older version
  then opens it read-only.
  - Source: `newer-config-unavailable.md` 8.11. Batch 4 found that the
    reference has a format number, on the whole data folder and not in the
    settings file. It stops the start on a newer format. See
    [P74](store-and-data-format.md), which replaces P23 if it is accepted.

## Update to `54a74441f` (v0.1.190)

The research file has the changes in its section "Changes up to
`54a74441f` (v0.1.190)". Each line number below is at `54a74441f`
(2026-12-01, the tag v0.1.190), unless it names another commit. The
research file was read at `3aec210`, and the commits from `3aec210` to
`fa1a92378` are not read yet: they belong to the catch-up batch. No older
proposal of this file became wrong or not needed. The main session gives the
P-number of P1182.

### Proposals

- **P1182 (step 6, refines P22). A stored value that is out of range, or
  a bad entry of a list, does not fail its section.** A bounded number of
  the settings is a type whose read never fails: it holds a known value or
  the raw value. Code that uses it gets the default for a raw value, or a
  value clamped to the limit of the active provider. A save writes the raw
  value back unchanged. A list keeps each bad entry as raw JSON, with a
  warning, and uses the good entries. P22 keeps a section that fails as raw
  JSON. This proposal keeps the other fields of that section usable.
  - Kind: better than the reference. This is a judgment call: no release of
    `changelog.md` section 5 names a settings file that is ignored. The
    nearest theme is "A file written over after a failed read" (v0.1.103,
    v0.1.107, v0.1.151), which is about a write, not a load.
  - **Problem in the reference:** one value out of range in a known key
    makes the server ignore all of `config.json` and start with defaults
    (research section 3.1 step 7, read at `3aec210`). The range adds four
    such cases:
    - `live.standbyIdleSeconds` is 5 to 60, and the three `history*` keys
      have bounds (`server/live-config.ts:33-36`). A newer release that makes
      a range wider can write a value that this release refuses.
    - `browserEngine.idleTimeoutMinutes` may now be 0
      (`server/browser/config.ts:49`). A release at or before `fa1a92378`
      has a minimum of 1 (`server/browser/config.ts:25` at `fa1a92378`), so
      it ignores a file with 0.
    - One typo in a hand-edited `browserProfiles[].cdpUrl` fails the whole
      stored parse (`server/browser/config.ts:35-38`; test
      `server/config.test.ts:600-610`). The docs tell people to add the key
      by hand (`docs/browser-packaging.md:100-102`).
    - A release at or before `fa1a92378` reads the profile with a strict
      schema that has no `cdpUrl` (`server/config.ts:82-87` at
      `fa1a92378`), so it ignores a file with one.
  - The reference already does a part of this at use: it stores the
    history limits at the widest range of all services and clamps them to
    the active service (`packages/phone-protocol/src/live-call.ts:260-268`,
    `:275-291`). Follow that part.
  - Our design: a `serde` wrapper `Bounded<T>` with a custom `Deserialize`
    that never returns an error for a number, and a test that loads a file
    with each bounded field set out of range and saves it with no change.

### New facts for open proposals

- **P22.** Three new examples of the main finding: a wider range of a value
  (`server/browser/config.ts:49`, `13e5d88af`), a new key in a strict
  section that an older release reads (`cdpUrl`,
  `server/browser/config.ts:35-38`, `c11c91bac`), and bounded numbers in
  `live` (`server/live-config.ts:33-36`). `liveConfigSchema` is not strict
  (`server/live-config.ts:13-37`), so an unknown key there is dropped and
  only a bad value fails the file.
- **P22, a counter-example.** For a new Live service the reference adds a
  boolean `live.useCodex` beside the enum `provider`, which does not change
  (`server/live-config.ts:16-17`). The comment says: "Older releases still
  read the saved service and its key" (`:43`). So the reference avoids its
  own trap by design here. With P10 and P22 we do not need this trick, but
  an old field must stay usable for a downgrade.
- **P10.** The reference stores a Gemini model id as an open string with a
  format check, not as a closed list (`server/live-config.ts:29`). This is
  the same rule as P10 for a driver kind.

## Update to `b73c43d5e` (v0.1.192)

The research file has the changes in its section "Changes up to
`b73c43d5e` (v0.1.192)". Each line number below is at `b73c43d5e`
(2026-12-02, the tag v0.1.192). This update has no new proposal for this
file.

### New facts for open proposals

- **P1182.** The reference now does what P1182 proposes, for two keys
  only. `teammateSkills` and `maxTurnToolCalls` are stored as any value
  (`server/config-switches.ts:20`). A reader gives the default for a value
  it does not know, and clamps a number to 10 to 1000, with one log line
  (`:37-54`). A save stays strict (`:22-25`). The comment gives the reason:
  "a typo here never sets the whole file aside" (`:4-5`). Each other key
  still fails the whole file (`server/config.ts:662-678`). So the
  reference itself now uses the design of P1182 for new keys.
- **P22.** The new reload of the settings file (`cf7237a2c`) uses the same
  strict schema (`server/config-reload.ts:127-131`). A file from a newer
  release gives 422 and the running settings stay. It writes nothing, so
  it cannot drop an unknown key from the file (`:1-2`). An unknown
  top-level key is dropped from what it applies
  (`server/config.ts:272`, `:374`). P22 keeps such a key as raw JSON.

## Update to `26a102f16` (v0.1.195)

The facts are in the research file, section "Changes up to `26a102f16`
(v0.1.195)". Each line number here is at `26a102f16`.

### Proposals

- **P1562 (step 6, refines P22). A privacy setting that cannot be read
  means "send nothing".**
  - **Problem in the reference:** the new section `privacy` is strict
    (`server/config.ts:366`), and its defaults send data: an absent
    `usageData` or `dailyCheckin` means on (`shared/privacy.ts:28`,
    `:62-63`). A later release that adds one key under `privacy` makes
    v0.1.195 ignore the whole file and use the defaults
    (`server/config.ts:675`). So a person who goes back to v0.1.195 after
    an update sends usage data and the daily check-in again, with no
    word. This is the problem of P22 (one unknown key in a strict section
    ignores all settings), and here it also breaks a privacy choice. It
    came in v0.1.195. No release of section 5 names the privacy part, so
    that part is a judgment call.
  - Proposal: P22 keeps the unknown key. In addition, when the privacy
    part of the settings fails to parse, each privacy switch is in force
    as off (send nothing), and the window says why. The type has no
    default that sends.

### New facts for open proposals

- **P22.** Two more hazards of the same kind: the enum `videoGen.provider`
  (`server/video-generation-config.ts:8`, v0.1.194), where a new provider
  of a later release makes the whole file ignored, and the non-strict
  `live` schema, which drops the new key `live.freeTalk` in v0.1.193
  (`server/live-config.ts:31`). The second is more evidence for the point
  of `:113-118` of this file.

## Batch 23: the notes up to `68e42e6e61` (v0.1.198)

The facts are in the research file, section "Changes up to `68e42e6e61`
(v0.1.198), batch 23". Each line number here is at `68e42e6e61`. This
update adds no proposal.

### New facts for open proposals

- **P22.** v0.1.198 adds data that an older release must keep:
  - The section `composio` gets `personal` (`server/config.ts:327-328`).
    The section is not strict, so an older release drops it at load and
    its save keeps it on disk. An older release then reads a personal key
    as a project key. Its effect is not verified.
  - The new feature keys `allPlaces`, `placesWorkTogether` and
    `moveBetweenPlaces` are in a schema that is not strict
    (`server/config.ts:184`, `:214`). They follow the rule.
  - The doctor leaves a `registry.db` of a later schema alone and keeps
    the rows off (`server/doctor/checks/registry-db.ts:48`). This is the
    behaviour that P22 asks for, in a data file that is not the settings.

## Batch 24: changes up to `741b0e8684` (after v0.1.198)

The facts are in the research file, section "Changes up to `741b0e8684`
(after v0.1.198)". Each line number here is at `741b0e8684`. The commit
`ae6bcd3537` makes the load of `config.json` drop each bad value and keep
the rest. The save does not change, and v0.1.198 and older still ignore the
whole file.

### Proposals

- **P1669 (step 6, refines P22 and P76). A save never removes an entry that
  the load could not read.**
  - **Problem in the reference:** the load drops a bad value in memory only
    (`server/stored-config.ts:68-113`). An instance save uses
    `replaceInstances`, which starts from an empty map and takes each known
    field from memory (`server/config.ts:925-935`,
    `server/index.ts:11738-11750`). An instance whose `driver` is not a
    string is dropped whole (`server/stored-config.ts:52-54`), so the next
    instance save deletes it from the file. A known field with a value of
    a later release, for example `access` (`server/config.ts:234`), is
    written back without that field. When the load drops every instance,
    the save writes the default fleet (`:1100-1102`). Sections that a save
    replaces whole lose a dropped value too (`:868-921`). No test saves
    after a recovered load. The release problem: "A file written over after
    a failed read" (v0.1.103, v0.1.107, v0.1.151, v0.1.190).
  - Proposal: the load keeps each entry that fails to parse as raw JSON,
    with its key. A save of a list writes the raw entries back unchanged,
    next to the entries that it changed. A save that replaces a section
    whole keeps the raw values of that section. A test loads a file with
    one bad instance, saves another instance, and reads the file again.
  - Kind: better than the reference.
  - Source: research file, section "Changes up to `741b0e8684`", item 5.
- **P1670 (step 6, judgment call). Every reader of the settings file uses
  one parse.**
  - **Problem in the reference:** the start drops the bad values and runs.
    Four other readers still call the strict `parseStoredConfig`
    (`server/config.ts:511-512`, `server/stored-config.ts:62-66`). The
    reload gives 422 `schema` (`server/config-reload.ts:129-132`), and its
    comment says that the load "falls back to defaults on a bad one"
    (`:134`), which is out of date. The setup refuses
    (`server/cli-setup.ts:67-75`). `config restore` refuses a dated copy
    that the start would read (`server/config-cli.ts:39-48`). A workspace
    backup reads the file with no `catch`
    (`server/workspace-backup-policy.ts:14`,
    `server/workspace-backup.ts:417`), so it fails (read in the code, not
    run). No release of `changelog.md` section 5 names a reader that
    disagrees with the start, so this is a judgment call.
  - Proposal: the start, the reload, the setup, the restore of a dated copy
    and the backup all call one function that returns the settings and the
    list of values that it kept raw. None of them refuses a file that
    another reads.
  - Kind: better than the reference.
  - Option b: the other readers stay strict, and the window says which
    value they refuse.

### New facts for open proposals

- **P22.** The reference now does part of P22 at load: it drops a bad
  value and keeps the rest of the file
  (`server/stored-config.ts:130-144`). It still drops the value, and it
  does not keep it as raw JSON. The downgrade case is not fixed: the same
  commit adds `s3-pro-free` to `FISH_TTS_MODELS`
  (`shared/fish-voice.ts:3`). v0.1.198 has no recovery, so a file with
  that value makes it ignore the whole file. Only releases after v0.1.198
  recover.
- **P1182.** The new load removes the value, the bad list item or the
  section with a missing required field, and logs the paths
  (`server/stored-config.ts:47-55`, `:122-128`). It never logs a value or
  the name of an unknown key (`:94`). A bad `cdpUrl` removes the whole
  browser profile, for a security reason (`:50-51`). P1182 keeps the raw
  value. The reference keeps nothing, so a save loses it (P1669).
- **P1562.** Narrower now. An unknown key under `privacy` drops only that
  key. But a switch whose value is not a boolean is dropped, and an absent
  `usageData` or `dailyCheckin` means on (`shared/privacy.ts:62-63`). So
  one bad value of a switch still turns sending on, with only a log line.
- **P10.** An instance whose `driver` is not a string is dropped whole,
  because the removal of `driver` leaves a required field that is missing
  (`server/stored-config.ts:52-54`). With P10 the entry stays as raw JSON
  and shows as "unavailable".

## Batch 25: changes up to `551b3a887f` (v0.1.199 and after)

The facts are in the research file, section "Changes up to `551b3a887f`
(v0.1.199 and after)". Each line of the reference here is at `551b3a887f`.
No new proposal.

- **P22.** The recovery of `ae6bcd3537` is now in a release, v0.1.199.
  The downgrade case is unchanged for v0.1.198 and older: v0.1.199 can
  save `tts.fishModel: "s3-pro-free"`, and v0.1.198 then ignores the
  whole file. The data format stays 2/2 (`server/data-format.ts:13`), so
  the marker does not stop that start. A counter-example for P22: the new
  `decider.timeouts` (`server/decider/config.ts:71`) survives a downgrade.
  The section is not strict (`:29-72`), so v0.1.198 strips the key at load
  with no warning, and its save merges over the raw section on disk
  (`server/config.ts:861` at `v0.1.198`), so the key stays in the file. P22
  asks for the same result for every section, not only for a section that
  happens to be a plain object.
- **P1182.** `decider.timeouts` is a bounded number of the kind that
  P1182 names: a whole number from 50 to 30,000 ms
  (`shared/decider-timeouts.ts:1-2`, `server/decider/config.ts:13`). A
  value out of that range is dropped alone at load
  (`server/stored-config.ts:47-55`), and the decider uses its default
  (`server/decider/index.ts:99`). The next decider save that carries
  `timeouts` writes the object from memory and the patch, so the dropped
  value goes from the file (`server/decider/index.ts:165`,
  `server/config.ts:861`). P1182 keeps the raw value and writes it back.
- **P1669.** The cite `server/index.ts:11738-11750` of P1669 is
  `:11737-11749` at `551b3a887f`, and `replaceInstances: true` is at
  `:11739`. `server/config.ts` changes by two lines only in the range (the
  `decider` patch at `:34` and `:389`), so its cites in P1669 do not move.
  The facts of P1669 do not change.

## Batch 26: changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

The facts are in the research file, section "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)". Each line of the reference here is at
`3597bf62b6`.

### Proposals

- **P1867 (step 6, refines P1669). A side file with a newer version is kept,
  not written over.**
  - **Problem in the reference:** `cloud-limits.json` is read only when
    `v` is 1, and any other value gives the default
    (`server/host/cloud-turn-cap.ts:235-242`). The next limit that the
    Admin sends writes `{ v: 1, ... }` over the whole file (`:284-290`).
    So a file of a later release loses its newer fields after a person
    goes back. The loss is small here, because the Admin sends the limit
    again, but each small file that follows this pattern has the same
    problem. The release problem: "A file written over after a failed
    read" (v0.1.103, v0.1.107, v0.1.151, v0.1.190).
  - Proposal: each small JSON file of the data folder has a version field.
    A reader that finds a higher version uses its default for the run and
    does not write the file. It writes one log line that names the file
    and the version. A test writes a file of version 2, runs a change that
    would save the file, and checks that the file did not change.
  - Kind: better than the reference.
  - Source: research file, section "Changes up to `3597bf62b6`", item 4.

### New facts for open proposals

- **P22.** A newer data folder now stops the whole start: `reads` is 3
  since v0.1.200 (`server/data-format.ts:15`), so v0.1.199 or older stops
  with exit 1 on a folder with marker 3. A newer flipped `registry.db`
  stops as `db_newer_version` with exit 78
  (`server/registry-flipped-open.ts:77-79`). For data that is the truth,
  a stop is right; P22 still asks for "unavailable" only for a part that
  the rest of the program can run without.
- **P1669.** No commit of the range changes `server/config.ts` or
  `server/stored-config.ts`. The cite `server/index.ts:11737-11749` of
  P1669 is `:11717-11729` at `3597bf62b6`, and `replaceInstances: true`
  is at `:11719`. The facts of P1669 do not change.
