# Plan: A config from a newer version is "unavailable"

The proposals from the research file
[`../research/features/newer-config-unavailable.md`](../research/features/newer-config-unavailable.md).
The steps, the pull requests and the order are in
[`README.md`](README.md). The author decides each proposal. Then it
becomes a decision, a pull request or a choice, and its text leaves this
file.

- **Steps:** 4, 6.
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

