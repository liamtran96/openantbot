# Image generation

The research of the feature "Image generation". It records how a bot of
the reference project makes a new picture with the tool `generate_image`,
changes a picture with the tool `edit_image`, and attaches the result to
its reply. Row `image-generation.md` of
[`reference-features.md`](../reference-features.md), part 59, group "no",
step "not planned". The reference project is the clone at commit
`eb9059671` (the tag v0.1.193). Four readers read four groups of files. The
lead checked the key findings against the code. This file covers the
backend only (`MEMORY.md`, 2026-12-02). Nobody read `src/`, `electron/`,
the locales or the styles for this file.

**Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.** Four
readers read the range `eb9059671..26a102f16` (batch 20, worktree
`update-images-195`). The lead checked 17 key claims against the code, and
all agree. Each line number in this file is now at `26a102f16`. A script
moved the citations into code that did not change. The lead corrected by
hand each citation into code that changed. The files of section 2 were read
at `eb9059671`. The files of this update are in section 2.5.

**Updated on 2026-12-06 to commit `2bd09a761d`, the tag v0.1.197.** No
image generation file changes in `26a102f16..2bd09a761d`. Section 3.26
records the new image input route of a bot (`f655fd89e6`), which is not
image generation.

**Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198.** This
update read only the commits of the range `2bd09a761d..68e42e6e61` that
worktree `update-link-apps-198` owns. One of them changes this file:
`b376a3cea9`, which sends a turn with a picture to the bot's image route.
It is not image generation. Section 3.27 records it. No image generation
file changes in the range. The commit the file read is now `68e42e6e61`
for section 3.27 only. The other sections keep their commits.

**Updated on 2026-12-08 to commit `741b0e8684`** (upstream `main` of
2026-12-07, after the tag v0.1.198, no release yet). One commit of the
range `68e42e6e61..741b0e8684` changes this feature: `46c0940a3c` raises
the daily cap from 50 to 100 images. The section "Changes up to
`741b0e8684` (after v0.1.198)" records it. The other sections keep their
commits.

**Updated on 2026-12-12 to commit `3597bf62b6`, the tag v0.1.201** (batch
26). No commit of `551b3a887f..3597bf62b6` changes image generation, clips,
voiceovers or the image route. The section "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)" records the line moves and one new fact: a paired
phone of the owner may set some fields of a bot, but not the image route.

Updated on 2026-12-06 to commit `26a102f16`, the tag v0.1.195, with facts
from other worktrees of batch 20. They are in
section 3.25.

What the range changes, all in v0.1.194 (commit `a4f3367465`, "Train IMG",
and commit `1e6e057382`). The note of v0.1.195 has no line about images:

- The image tools are always in the tool list. A call with no key tells
  the bot to ask the person for a key on a secure card (section 3.1).
- A provider can use the key that the person saved for a chat engine or for
  voices (section 3.17). ModelGo is a new provider.
- A **media router** chooses the model of each image when the person chose
  no provider in Settings (section 3.18).
- `generate_image` takes reference images, and both tools take `save_as`
  (section 3.19).
- A tool image shows at once on a **media card**. It is not parked for the
  reply (section 3.20).
- The pictures that an engine makes itself pass the same checks as the
  image tools (section 3.11).
- New tools: `generate_video` makes paid video clips (sections 3.21 to
  3.23), and `generate_speech` makes a voiceover file (section 3.24).

Voice and calls are "not planned" for us. Section 3.24 records only what the
media tools need from the voiceover code.

What this file adds to the research files that are complete:

- [`avatars.md`](avatars.md) records the **provider layer** that avatars
  and this feature share: the providers, the error table of one request,
  the backup rule, the custom URL check, the `imageGen` fields and where
  the keys are kept. It used the commit `e1cc6a290` and the update to
  `54a74441f`. No file of the provider layer changed after `54a74441f`
  (`git log 54a74441f..eb9059671` on those files is empty). This file does
  not repeat that work. It gives the current line numbers where a flow
  needs them, and it adds the parts that avatars do not use: the custom
  retry with `size: "auto"`, GIF output, edits, the detail level and
  Higgsfield.
- [`agent-tools.md`](agent-tools.md) has one row for the two tools in the
  catalog filter. This file adds how the flag is made, the size of the two
  tools in the tool list, and the bridged list.
- [`write-only-secrets.md`](write-only-secrets.md) names the image keys in
  the list of write-only secrets. This file adds how a bot can ask for the
  image key on a secret card, and how the `ai.images` setting can change
  where the custom key goes.
- New in this file:
  - the tool flows, the limit for each reply and the daily cap
  - the rule that only a person's turn can make an image
  - the parked images, and what a restart does to them
  - the images that the Codex engine makes itself
  - the Settings test route, and the tests of all of these

## 1. In short

Each bot that runs on the agents tool server has two image tools:
`generate_image` makes one new picture from a text, and `edit_image`
changes a picture. The tools are listed with or without a key
(`server/index.ts:1805`). The tool calls a route of the server. The server
checks who started the turn and counts the images. Then it chooses a
provider and a model: the person's choice in Settings, or else the media
router. It calls the provider over HTTPS, checks the bytes, and saves the
picture. A media card in the chat shows the picture at once
(`server/routes/image-tools.ts:190-213`). With no key, the route tells the
bot to ask the person for one on a secure card
(`server/routes/image-tools.ts:23`).

Since v0.1.194 the same tool server can also have `generate_video` (a paid
video clip) and `generate_speech` (a voiceover file). Sections 3.21 to 3.24
record them.

Special terms, each one explained one time:

- **Provider**: an outside service that makes pictures: OpenAI, xAI,
  Gemini, OpenRouter, ModelGo, Higgsfield, or a **custom gateway** (any
  server that speaks the OpenAI Images API at an address that the person
  gives) (`shared/image-generation.ts:2`). ModelGo is new in v0.1.194.
- **Connection**: the key that the person saved for one AI provider in
  Settings, for chat or for voices. Since v0.1.194 the image and clip tools
  can use it (`server/media-connections.ts:17-23`). Section 3.17.
- **Base and backup** (the two **slots**): the provider that the server
  tries first, and an optional second provider (`server/image-generation.ts:311-331`).
- **Automatic**: the person chose no base in Settings
  (`server/image-generation.ts:333`). Then the media router chooses the
  model of each image (section 3.18).
- **"Never started"**: a flag on an error. It says that the provider did no
  work, so no money was spent. Only such an error lets the server try the
  backup or the next routed model (`server/image-generation.ts:294-300`).
- **Limit for each reply** (`maxPerTurn`): the most images that one turn
  can make, 1 to 10, default 4 (`shared/image-generation.ts:5`,
  `server/image-generation-config.ts:15`).
- **Daily cap**: at most 100 images in one local day for all bots of one
  installation, counted in a file (`server/image-daily-cap.ts:9-10`). The
  cap was 50 up to v0.1.198. See "Changes up to `741b0e8684` (after
  v0.1.198)".
- **Person's turn** (`personTurn`): a turn that a person's own message
  started, or a room run that a person's request line started and that a
  guest does not drive (`server/index.ts:12745`). Only such a turn can make
  an image.
- **Media card**: a bot message with a `media` field. The server writes it
  when an image or clip call starts, in the state `making`. It changes one
  time, to `done` or `failed` (`server/host/media-cards.ts:26-40`,
  `packages/phone-protocol/src/media-card.ts:38-60`). Section 3.20.
- **Parked image**: a picture that is saved on disk but is not in a message
  yet. The server keeps the list of parked files in a map in memory, with
  the key `<thread>:<turn>` (`server/index.ts:2271-2272`). Since v0.1.194
  only the pictures that an engine makes itself are parked. A tool image
  goes on a media card.
- **Internal capability**: the bearer token that the tool process of one
  turn uses to call the server. It ends when the turn ends
  (`server/index.ts:12740-12744`).
- **Tool group**: a set of tools that a person can switch off for one bot.
  `images` is a group with the two image tools
  (`server/drivers/agents-tool-groups.ts:16`).
- **GPT-Image-2.6**: the OpenAI models whose ID starts with
  `gpt-image-2.6-` (Sunburst and Flare). Only they take the **detail
  level** (`complexity`), GIF output and edits
  (`shared/image-generation.ts:10-12`).
- **Markup**: a transparent PNG with marks (circles, arrows) at the exact
  size of the picture. It shows the model where to change the picture
  (`server/image-generation.ts:61-70`).
- **Higgsfield**: a provider that the server reaches through Higgsfield's
  own remote MCP server, with an OAuth sign-in and no API key
  (`server/higgsfield-mcp.ts:8-9`, `:61-81`).
- **Codex native image**: a picture that the Codex engine makes with its
  own built-in tool. It does not go through the image tools of the
  reference project (`server/drivers/codex.ts:1014-1026`). Since v0.1.194
  it passes the same checks before it lands (section 3.11).

## 2. Files read completely

Group A, providers and the generate path:

| File | Lines |
|---|---|
| `shared/image-generation.ts` | 167 |
| `server/image-generation.ts` | 385 |
| `server/image-generation-config.ts` | 74 |
| `server/generated-image.ts` | 45 |
| `server/higgsfield-mcp.ts` | 303 |
| `docs/image-generation.md` | 112 |
| `shared/image-generation.test.ts` | 26 |
| `server/image-generation.test.ts` | 345 |
| `server/generated-image.test.ts` | 22 |
| `server/higgsfield-mcp.test.ts` | 250 |

Group B, the tools, the routes and the limits:

| File | Lines |
|---|---|
| `server/routes/image-tools.ts` | 191 |
| `server/drivers/agents-image-tools.ts` | 49 |
| `server/image-daily-cap.ts` | 59 |
| `server/routes/image-settings.ts` | 86 |
| `server/avatar-image.ts` | 82 |
| `server/provider-key-check.ts` | 135 |
| `server/routes/image-tools.test.ts` | 270 |
| `server/image-daily-cap.test.ts` | 52 |
| `server/image-daily-cap-persistence.test.ts` | 75 |
| `server/routes/image-settings.test.ts` | 142 |
| `server/image-generation.e2e.test.ts` | 160 |
| `server/drivers/agents-tool-groups.test.ts` | 87 |
| `server/tool-groups.e2e.test.ts` | 71 |

Group C, the wiring:

| File | Lines |
|---|---|
| `server/agents-turn.ts` | 138 |
| `server/drivers/agents-catalog-profile.ts` | 75 |
| `server/app-settings/registry-config.ts` | 233 |
| `server/agents-turn.test.ts` | 228 |

Group D, the catalog, the engines and the usage:

| File | Lines |
|---|---|
| `shared/usage-trace.ts` | 185 |
| `server/turn-images.ts` | 283 |
| `server/image-engines.ts` | 103 |

Read in ranges (partial):

| File | Lines | Ranges |
|---|---|---|
| `server/index.ts` | 15152 | 66-80, 210-220, 1790-1815, 2262-2300, 2755-2770, 6264-6300, 6325-6420, 6596-6626, 8985-8996, 11505-11558, 11917-11920, the image part of 12001, 12740-12750 |
| `server/config.ts` | 1191 | 1-20, 320-440, 640-781, 830-962 |
| `server/config.test.ts` | 2666 | 228-262, 885-932, 1718-1790, 1880-1900, 2210-2228 |
| `server/index.test.ts` | 15362 | 6575-6680, 6985-7035, 7060-7140, 13415-13480, 14720-14760 |
| `server/drivers/agents-catalog.ts` | 917 | 15-25, 520-540, 846, 855-917 |
| `server/drivers/agents-catalog-goldens/full.tools-list.json` | 2664 | 1460-1560 |
| `server/drivers/agents-catalog-goldens/bridged.tools-list.json` | 616 | 560-580 |
| `server/drivers/agents-catalog-goldens/profiles.json` | 2198 | 1287-1290, 1337-1338, 1729-1732, 1772-1773, 1795-1798, 1845-1846 |
| `server/drivers/agents-catalog-wire.test.ts` | - | 57, 66-68, 95-135, 308-318, 518-523 |
| `server/drivers/codex.ts` | 1573 | 160-205, 965-1040 |
| `server/drivers/codex.test.ts` | - | 105-125, 1320-1360 |
| `server/activity.ts` | 364 | 40-58, 60-115, 170-250 |
| `server/app-settings/registry.ts` | - | 25-66, 107-155, 248-262 (lead) |
| `server/credential-env.ts` | - | 1-12, 32-34 (lead) |
| `server/engine-install.ts` | 272 | 13, 45-55, 185-193 |
| `server/engine-updates.ts` | 421 | 18, 80-100, 270-280 |
| `server/image-engines.test.ts` | 220 | the names of the tests only |
| `server/attachments.ts` | - | 21, 23 |

`server/image-engines.ts` is not part of this feature. Its "image" is the
Docker image of a Cloud machine. The file chooses between the engine CLIs
in that image and the copies in the data folder, with the switch
`OMB_IMAGE_ENGINES` (`server/image-engines.ts:1-7`, `:16`). It has no
reference to the image tools.

### 2.5 The changes of the update to `26a102f16`

The tables above give the files at `eb9059671`. For this update the readers
read the change of each commit in full (`git show <commit> -- <path>`), and
each new file in full at `26a102f16`. Nobody read the tests, except where a
fact names one.

Commit `a4f3367465` ("Train IMG", v0.1.194), the backend files that this
feature uses:

| Group | File | Changed lines |
|---|---|---|
| Images | `server/image-generation.ts` | 245 |
| Images | `server/image-generation-config.ts` | 21 |
| Images | `server/routes/image-tools.ts` | 202 |
| Images | `server/routes/image-settings.ts` | 34 |
| Images | `server/media-router.ts` (new) | 165 |
| Images | `server/media-connections.ts` (new) | 42 |
| Images | `server/routes/media-models.ts` (new) | 64 |
| Images | `server/modelgo-media.ts` (new) | 229 |
| Images | `server/drivers/modelgo.ts` | 16 |
| Images | `server/drivers/agents-image-tools.ts` | 14 |
| Images | `server/drivers/agents-media-tools.ts` (new) | 13 |
| Images | `server/avatar-image.ts` | 6 |
| Images | `server/turn-images.ts` | 9 |
| Images | `server/bot-file-save.ts` (new) | 103 |
| Images | `server/bot-api-host.ts` | 134 |
| Images | `shared/image-generation.ts`, `shared/media-models.ts` (new), `shared/media-connections.ts` (new), `shared/bot-api.ts` | 16, 21, 3, 4 |
| Clips | `server/video-generation.ts` (new) | 785 |
| Clips | `server/video-generation-config.ts` (new), `shared/video-generation.ts` (new) | 11, 39 |
| Clips | `server/routes/video-tools.ts` (new), `server/routes/video-settings.ts` (new) | 243, 77 |
| Clips | `server/video-daily-cap.ts` (new) | 56 |
| Clips | `server/drivers/agents-video-tools.ts` (new), `server/drivers/agents-speech-tools.ts` (new), `server/drivers/agents-media-short-descriptions.ts` (new) | 42, 29, 20 |
| Clips | `server/routes/speech-tools.ts` (new) | 150 |
| Clips | `server/tts/index.ts`, `server/tts/audio-length.ts` (new) | 18, 68 |
| Clips | `server/host/clip-cost-notice.ts` (new), `server/host/media-cards.ts` (new), `shared/media-card.ts` (new) | 51, 45, 1 |
| Wiring | `server/drivers/agents-catalog.ts`, `agents-catalog-profile.ts`, `agents-tool-groups.ts`, `agents-call.ts`, `agents-mcp-env.ts` | 13, 6, 2, 4, 4 |
| Wiring | `server/tool-schema-profile.ts` | 34 |
| Wiring | `server/agents-bridge-names.ts`, `server/agents-turn.ts`, `server/bot-box/env.ts`, `server/harness-capabilities.ts` | 2, 4, 4, 1 |
| Wiring | `server/config.ts`, `server/decider/accounts.ts` | 20, 5 |
| Wiring | `server/index.ts` | 24 (long lines) |
| Wiring | `server/webhook-ingress.ts`, `server/store.ts`, `server/activity.ts` | 8, 2, 2 |
| Wiring | `shared/usage-trace.ts`, `shared/settings-places.ts`, `shared/app-frame/app-host.html` | 2, 1, 6 |
| Wiring | the four catalog goldens | the media tool lines and the media profiles only |

Commits of other worktrees, only the change to the files that this file
cites:

| Commit | File | Changed lines |
|---|---|---|
| `1e6e057382` (v0.1.194) | `server/image-daily-cap.ts`, `server/routes/image-tools.ts` | 3, 1 |
| `6d3cc08439` | `server/activity.ts` | 1 |
| `03369a9ec0`, `08555d2757`, `29c1044b86`, `430f49b319`, `e70ac38a43` | `server/config.ts` | 18, 2, 4, 8, 2 |
| `03369a9ec0`, `29c1044b86` | `server/credential-env.ts` | 1, 10 |
| `6d3cc08439`, `d860cd7ece`, `dfd5e0fe70`, `b13a408317`, `29c1044b86`, `8c372723c1` | `server/drivers/codex.ts` | no image line changes |
| `d8b0e70322`, `0bac0138e6`, `e90d32d896`, `b4ea309a70`, `c9de4d9379`, `ff7d63f23e`, `9e01df713d`, `b13a408317` | `server/drivers/agents-catalog.ts` | 3, 5, 3, 4, 13, 5, 2, 3 |

Read in ranges only, to follow a call: `server/engine-images.ts:55-84`,
`server/message-db.ts:680-688`,
`packages/phone-protocol/src/credential-request.ts:1-60`, `:185-272`,
`packages/phone-protocol/src/media-card.ts` (60 lines, read in full),
`server/host/secret-cards.ts:550-565`, `server/index.ts:871-878`.

### 2.6 The files of the update to `68e42e6e61`

Read at `68e42e6e61` for section 3.27:

| File | Lines |
|---|---|
| `server/image-route.ts` (new) | 49 |
| `server/image-route-turn.ts` (new) | 33 |
| `server/image-route.test.ts` (new, test names) | 65 |
| `server/image-route.e2e.test.ts` (new, test names) | 95 |

Read in ranges: `server/index.ts` 2666-2672, 7120-7135, 7455-7560,
7676-7700, 7790-7820, 8325-8345, 8350-8440, 9441-9490, 9575-9600;
`server/harness/registry.ts` 365-440, 720-735;
`server/automatic-recovery.ts` 10-19; `server/chat-notices.ts` 9-15.

## 3. How it works

### 3.1 The tools in the tool list of a turn

1. For each turn, `agentsIntegration` builds the host flags. Since
   v0.1.194 the flag `imageGeneration` is `true` for each turn, and the flag
   `videoGeneration` too (`server/index.ts:1805`). Before, it was
   `imageGenerationReady(cfg)`. A comment says: "Only advertises the tools;
   the routes behind them refuse regardless." (`:1803`). The commit says
   that the tools "are now always listed".
2. The route checks the provider at each call (section 3.3, step 5).
   `imageGenerationReady` still exists. It is true when the base is set
   up, or when a backup exists and is set up
   (`server/image-generation.ts:345-348`). "Set up" means (`:339-343`):
   - custom: a valid URL and a model. The key is optional.
   - Higgsfield: signed in, and a model.
   - the others: a key and a model. The key can be a connection key
     (section 3.17).
   The engine pictures of section 3.11 still use it
   (`appReady: () => imageGenerationReady(cfg)`, `server/index.ts:2764`).
3. `agentsServerEnv` puts the flag in the environment of the tool process
   as `OMB_IMAGE_GENERATION` `"1"` or `"0"` (`server/agents-turn.ts:57`).
   The flag is the same for each kind of turn and in rooms. Meetings are
   off in rooms (`:59`), and computer selection is off in a conversation
   that bots drive (`:61`), but the image flag has no such rule.
4. The tool process reads the flag. Its default is off
   (`server/drivers/agents-catalog-profile.ts:75`).
5. The catalog keeps `generate_image` and `edit_image` only when the flag
   is `true`, and `generate_video` only when `videoGeneration` is `true`
   (`server/drivers/agents-catalog.ts:895`). It keeps `generate_speech`
   only when the flag `speech` is `true` (`:905`). Then it removes the
   groups that the person switched off for the bot (`:867`). The media
   tools are not in the list of tools that a room refuses (`:855`).
6. The window always gets the `images` group as a switch (`images: true`,
   `server/index.ts:11530`). Before v0.1.194 it came only when generation
   was ready.
7. On a **bridged** engine (an engine that gets only a short list and
   finds other tools with `find_tool`), the media tools are not listed.
   The description of `find_tool` names `edit_image`, `generate_image`,
   `generate_video` and `generate_speech`
   (`server/drivers/agents-catalog-goldens/bridged.tools-list.json:687`).
8. One dispatcher in the tool process sends the image, clip and speech
   calls: `if (MEDIA_TOOL_NAMES.has(name)) return callMediaTool(...)`
   (`server/drivers/agents-call.ts:216`,
   `server/drivers/agents-media-tools.ts:8-13`).
9. The list of an engine can still be over its byte budget with each
   schema at its smallest. Then the four media tools take short
   descriptions, one tool at a time (`server/tool-schema-profile.ts:439-447`,
   `server/drivers/agents-media-short-descriptions.ts:8-13`). Then the
   server drops the top-level `additionalProperties: true` of each schema
   (`server/tool-schema-profile.ts:448-458`). The Gemini profile has a
   budget of 56,000 bytes (`:32`). The commit says that the fullest Team
   Cloud list came to 55,988 and then 55,991 bytes. At `551b3a887f` the
   two steps are `:449-457` and `:458-468` (see "Changes up to
   `551b3a887f`").

Edge cases:

- The header of `server/agents-turn.ts:1-4` says that the tool list must
  depend only on the conversation, because a change of the list makes the
  provider bill the whole conversation again with no cache. The image and
  clip flags are now always on, so a saved key does not change the list.
  The flag `speech` is still read for each turn:
  `speech: tts.speechReady(cfg, speaking?.voice)` (`server/index.ts:1805`).
  A voice that the person sets up during a conversation adds
  `generate_speech` at the next turn.
- `generate_video` and `generate_speech` are in `CORE_TOOLS`
  (`server/drivers/agents-tool-groups.ts:36`). The `images` group has only
  the two image tools (`:16`). So the `images` switch of a bot does not
  remove the paid clip tool. Only the missing key and the daily dollar cap
  stop a clip.
- The fullest list must stay under 56,000 bytes. Three commits of the
  range cut the words of other tools by hand for it: `a4f3367465`, `ff7d63f23e` ("came
  to 56064 bytes, over the 56000 budget") and `9e01df713d`.
- `CATALOG_TOOL_NAMES` builds the catalog with `speech: true` but with no
  `imageGeneration` and no `videoGeneration`
  (`server/agents-bridge-names.ts:9-11`). So a bridged call of an image or
  clip tool is probably not read as its tool name. Not verified.

### 3.2 A tool call reaches the server

1. The model calls `generate_image` or `edit_image`. `callImageTool` sends
   a POST to `/api/internal/images/generate` or `/api/internal/images/edit`
   with the internal capability (`server/drivers/agents-image-tools.ts:8-14`).
2. The body is `{ fromBotId, fromThreadId, ...args }` (`:11`). The model's
   arguments come last, so they can replace the two `from` fields. The
   route does not use them: it takes the thread from the capability
   (`server/index.ts:12745`).
3. The server finds the route in the chain of internal routes
   (`server/index.ts:12746`). It gives the image, clip and speech routes one
   object, `mediaToolTurn` (`:12745`):
   - `threadId` from the capability.
   - `requireActive`, which throws 401 with `TURN_ENDED_REFUSAL` when the
     turn of the capability ended (`:12740-12744`).
   - `folders`: the file roots of the bot for that thread, without the
     attachment store, and the folder of its VM.
   - `personTurn`: `turnOrigin(capability).kind === "user"`, or a room run
     with a request message that a guest does not drive. No change in the
     range.
   - the `speaker` in a room, and `show`, which copies a clip to where the
     chat can play it.
4. The route answers only POST on the two paths. Any other request goes on
   to the next route (`server/routes/image-tools.ts:279-280`).
5. It finds the live turn of the thread before it reads the body (`:281`, `:285`).
6. It links an `AbortController` to the HTTP response. When the tool call
   goes away before the answer, the provider request stops (`:283-284`).
7. The client turns the answer into a tool result: `body.text`, or
   `body.error` with `isError: true`. With no error text it says "The
   image was not generated. Try again shortly."
   (`server/drivers/agents-image-tools.ts:13`).

### 3.3 The checks before an image is made

`generateImageForTurn` (`server/routes/image-tools.ts:138-227`), in this
order. The order changed in v0.1.194.

1. Parse the body. A bad body gives 400. The text names the prompt, the
   aspect, the provider, the references and `save_as`, but not the GIF
   fields (`:139-142`).
2. Not a person's turn: 403 with the text "Images are made only for a
   person's own message in a chat. This turn was started another way (a
   routine, a webhook, an app, a guest or a room goal's coordinator), so
   no image was made. Tell the person they can ask for the image in a
   chat." (`:26`, `:144`).
3. No live turn: 409 "This turn has not started yet or already ended, so
   the image could not be shown." (`:24`, `:146`).
4. The limit for each reply: `maxPerTurn` or 4. When the images that the
   turn already has plus the images in progress reach it: 429 "This turn
   already has N images, the most the person allows per reply. Send what
   you have." (`:147-151`). "Already has" is the images on the done media
   cards of the turn plus the parked images
   (`server/routes/image-tools.ts:246-247`, `server/index.ts:2764`). The
   images in progress count, so parallel calls cannot pass the limit. An
   image with `save_as` skips this check: "only the day's cap counts it"
   (`:148-149`).
5. The provider and the model (`:153-177`). Section 3.18 has the router.
   - When the person chose a base in Settings, the provider that the bot
     names is ignored: `named = chosen ? undefined : provider` (`:156-157`).
     The comment says "The person's Settings pick makes every image."
   - In Automatic, the router gives a ranked list of models. A provider
     that the bot names only filters that list (`:158-160`).
   - A named provider with no key: 409 "<Name> is not connected on this
     computer, so no image was made. Leave provider out to use what is
     connected." (`:162`).
   - A named provider with a key but no routed model (a GIF, a markup
     edit): its default model is tried, so that its refusal says why
     (`:163-164`).
   - The check "not one of the person's image providers" (400) runs only
     when no router is wired (`:167-174`). The production server always
     wires the router (`server/index.ts:2764`), so this branch runs only in
     tests.
   - Nothing routed and nothing ready: 409 `notSetUp` (`:175-176`). The
     text tells the bot: "No image key is connected, so nothing was made.
     If your instructions give you your own image tool, make the picture
     with it instead: it needs no key. Otherwise ask the person for one
     with request_credential (a secure card, never in chat)". It names the
     credentials `geminiTtsKey` and `openrouterApiKey`, and says that
     `openaiApiKey`, `xaiApiKey` or `modelgoApiKey` also work (`:23`).
     Before v0.1.194 the text sent the person to Settings.
6. `save_as`: check the path before any request (`:179-180`). Section 3.19.
7. Read each reference image (`:181-186`). Section 3.19.
8. The daily cap: `reserve()` false gives 429 "Bots on this computer have
   made <cap> images today, the most allowed in one day, so no image was
   made. Tell the person it starts again after midnight." (`:27`, `:187`).
   The text takes the number from the cap, so it says 100 since
   `46c0940a3c` (see "Changes up to `741b0e8684` (after v0.1.198)").
9. Count one image in progress for the turn, when there is no `save_as`
   (`:189`).
10. Open the media card in the state `making` (`:190`). Section 3.20.
11. Call the router list (at most 3 models) or `generateImage` (section
    3.4) (`:193-195`). When it gives bytes, `made` is true (`:196`).
12. `keep` saves the bytes in the attachment store at once (`:197`). When
    the turn changed or ended and there is no `save_as`: the card fails
    and the answer is 409 `noTurn` (`:198-201`).
13. With `save_as`: `placeFile` writes the file in the bot's folder. The
    card is done, and the answer is "Saved <path>, made by ... It is a
    working file: the person sees a small picture of it in the chat. Show
    it at full size with attach_file when it is the result they asked
    for." (`:207-210`).
14. Else the card is done, and the answer is "Image made by <Provider>
    (<model>)[, the person's backup image provider[, because the base
    failed: <reason>]]. The person sees it in the chat now, so do not
    attach, link or describe it again." (`:212-213`).
15. An error with a number status gives that status and its message. Any
    other error gives 500 "The image could not be saved on this computer.
    Try again shortly." The card fails with a short reason (`:214-219`).
16. Always: settle the daily cap with `made`, and remove the image in
    progress (`:220-226`).

Edge cases:

- An image that the provider made, but that the turn could not take, still
  counts in the daily cap. The provider was paid, and the picture is not
  shown (`:196-201`, `:221`).
- With `save_as`, `keep` already stored a copy in the attachment store
  (`:197`). When `placeFile` then fails, the card says "The image could not
  be saved on this computer.", the answer is 500, and the day counts the
  image. The stored copy is on no card. Checked by the lead at
  `26a102f16`.
- `save_as` makes the missing folders before the provider call
  (`server/bot-file-save.ts:53-57`). A failed call leaves them.
- On the edit path, the server reads the two files from disk before the
  check of step 2 (`:288-297`).

### 3.4 The base and the backup

`generateImage` (`server/image-generation.ts:519-548`):

1. `slot: "fallback"` (the model named only the backup): no backup gives
   409 "No backup image provider is set". Else only the backup runs
   (`:530-533`).
2. Else the base runs (`:535`).
3. On an error, the server tries the backup only when a backup exists, the
   slot is not fixed to the base, and the error is "never started"
   (`:537`).
4. A backup success returns `usedFallback: true` and the base's reason as
   `baseError` (`:540`). The model sees that reason in the tool result.
5. When both fail, the error is "<backup reason>; the base first failed:
   <base reason>", with the backup's status (`:543-545`).

An error is "never started" in these cases:

- the slot is not set up (409, `:406`)
- the request has reference images and the provider cannot take them
  (Higgsfield, Custom): 409 "<Name> cannot make an image from reference
  images; ... can" (`:412-413`). New in v0.1.194.
- Higgsfield gets an edit or a GIF (`:416`)
- a GIF or an edit on a model that is not GPT-Image-2.6 (`:422`, `:428`)
- ModelGo refuses before any request: the model is not offered on an
  image API, or a body over 10 MiB (`:88`, `:128-130`, `:253-262`)
- no connection: `ECONNREFUSED`, `ENOTFOUND`, `EAI_AGAIN`, `EHOSTUNREACH`,
  `ENETUNREACH` (`:278`, `:456`)
- a provider answer that `refusedForModel` accepts (`:289-292`, called at
  `:479-480`). Since v0.1.194 the server reads the body of a failed answer
  only for this test:
  1. A body that matches `PROMPT_REFUSED` (safety, policy, moderation,
     content filter, blocked, violat, prohibited, inappropriate, harmful)
     is never "never started", whatever the status (`:284`, `:290`). The
     comment says: "a provider's safety decision is never routed around by
     asking another".
  2. Else these answers are "never started" (`:291`):
     - a refusal that the provider documents (ModelGo)
     - HTTP 401, 402, 403, 429 or 404
     - a 400 or 422 whose body names a missing or unsupported model
       (`MODEL_MISSING`, `:282`)

A time-out, a 5xx, another 400 and bad image data stay on the base. The
page of the reference says why: the image "may already be made and billed"
(`docs/image-generation.md:75-78`). Before v0.1.194 only 401, 402, 403 and
429 moved to the backup, and a 404 stayed on the base.

Edge case: a 403 or 429 whose body has the word "blocked" or "policy" now
stays on the base. A rate-limit text can have such a word. The router of
section 3.18 uses the same test, so one image can go to up to 3 models
(`server/media-router.ts:145`).

### 3.5 One request to a provider

`generateImageWith` (`server/image-generation.ts:398-517`). The full error
table is in [`avatars.md`](avatars.md), section 3.5. The steps:

1. Not set up: the "missing" text of the provider, 409, never started
   (`:406`). The texts are in `PROVIDERS` (`:158-221`). The OpenAI text is
   now "Add an OpenAI API key first" (`:161`).
2. Choose the wire (`:407-411`):
   - ModelGo: `modelgoImages` reads the API of the model from ModelGo's
     catalog (section 3.17).
   - A Gemini image model (`gemini-*`) always goes to Google's native
     `generateContent`, with the key in the header `x-goog-api-key`
     (`:187`, `:227-228`, `:408`). Other Gemini models (Imagen) stay on
     Google's OpenAI-compatible route (`:183-185`).
   - With reference images: the `references` wire of the provider
     (section 3.19).
3. Higgsfield goes to `generateHiggsfieldImage` (section 3.9) (`:415-417`).
4. Headers: JSON, except multipart for an edit or a multipart wire. The key
   goes as `authorization: Bearer <key>`, or in the header of the wire
   (`:438-439`). The key is the image key of the provider, else its
   connection key (`:420`, section 3.17).
5. The body has the model, the prompt and the fields of the provider
   (`:429-437`):
   - OpenAI: size from the aspect (1024x1024, 1536x1024, 1024x1536),
     quality `low` for an avatar draft, else `auto`, output WebP (`:83`,
     `:166`).
   - xAI: `response_format: "b64_json"` and `aspect_ratio` (`:174`).
   - Gemini, through Google's OpenAI-compatible route: `response_format`,
     `size` and `n: 1` (`:185`).
   - OpenRouter: `aspect_ratio` (`:194`).
   - ModelGo: `response_format`, `size` and `n: 1` on its unified image
     API (`:204-205`).
   - Custom: `response_format`, `size` and `n: 1` (`:220`).
   - The detail level goes only to GPT-Image-2.6 (`:421-423`, `:433`).
6. Send with `redirect: "error"` and one signal: a time-out of 120 s, and
   the cancel of the tool call (`:441`, `:449-450`). The 120 s cover the
   first send, the custom retry and the read of the body. The backup gets
   a new 120 s.
7. Errors of the send (`:452-457`): cancelled gives 409 "Image generation
   was cancelled". A time-out gives 502 "Image generation timed out". Else
   502 "Could not reach <Name> image generation".
8. Custom only: the retry of section 3.6 (`:461-471`).
9. Not OK (`:473-481`): the server reads the body, at most 15 MiB, to
   classify it. A ModelGo refusal that ModelGo documents becomes a short
   sentence (`server/modelgo-media.ts:194-208`). Else the text is "<Name>
   image generation failed (HTTP <n>, model <m>)". The status is 401 for
   an upstream 401, else 502. The body itself never reaches the bot,
   because it "can repeat authorization headers or signed URLs" (`:474`).
10. Read the body, at most 15 MiB by the header and by the stream
    (`:11`, `:351-385`).
11. Parse JSON. The Images API shape must have `data[0].b64_json`. The
    native Gemini wire takes the last `inlineData` part that is not a
    `thought` (`:125`, `:501`). A URL in the answer is never fetched
    (`:503-506`).
12. Decode with `decodeGeneratedImage` (section 3.11). A GIF that nobody
    asked for, or any decode failure, gives 502 "<Name> returned invalid or
    oversized image data; expected PNG, JPEG, or WebP" (`:510-515`).

Edge case: after a failed custom retry, the server reads the first answer
again (`:476`), but `:463` already dropped that body. The read gives "", so
a custom gateway refusal is classified by its status only. Low effect.

### 3.6 The custom retry with `size: "auto"`

1. A custom gateway answers "not OK" with a status that is not 401, 402,
   403 or 429. This includes a 400 and a 5xx (`server/image-generation.ts:462`).
2. The server drops the body and sends the same request one more time with
   `size: "auto"`. The comment says: "Some Custom gateways accept only size
   "auto" and reject every exact size" (`:461`, `:464-467`).
3. When the retry cannot connect, the first error stays. A cancel or a
   time-out ends the call (`:465-467`).
4. A retry that is OK replaces the first answer (`:469`).

Tests: `server/image-generation.test.ts:471-513`. OpenAI never gets the
retry (`:508-512`). The page of the reference does not name the retry.

### 3.7 `edit_image`

1. Parse `{ prompt (1 to 4000), image (1 to 1000), markup? (1 to 1000),
   save_as? (1 to 1000) }`. A bad body gives 400 "edit_image takes a
   prompt, the path of the image to change and, optionally, the path of a
   transparent PNG of marks drawn over it and a ..." (the text now also
   names `save_as`) (`server/routes/image-tools.ts:54-59`, `:289-290`).
2. Read each file with `readEditImage` (`:69-93`):
   1. `botFileSource` finds the path in the bot's folders. Not found:
      "Nothing was found at <path>." (`:72-77`).
   2. Outside the folders (a 403), since v0.1.194 the server tries an image
      that was attached in this conversation (`:78-81`, section 3.19). Else:
      "Only files in your working folder, or images attached in this
      conversation, can be read." (`:79`).
   3. The type comes from the extension only: `.png`, `.jpg`, `.jpeg`,
      `.webp` (`:62`, `:83-84`).
   4. A folder is refused (`:85-86`).
   5. More than 10 MiB is refused, on the size of the file and again on
      the bytes that were read (`:87-88`, `:92`).
   6. The bytes come from `readContained(target, root)`: "read only the
      file opened inside its folder, so a link swapped in after the check
      cannot hand over another" (`:89-91`). A moved file gives "moved
      while it was being read. Try again." New in v0.1.194.
   7. The paths in the error texts are cut to 200 characters.
3. `markupProblem` checks the markup before any request
   (`server/image-generation.ts:61-70`):
   - It must be a PNG.
   - It must have transparency: colour type 4 or 6, or a `tRNS` chunk.
   - It must have the size of the picture, when the picture is a PNG.
4. The route calls `generateImageForTurn` with only `{ prompt, save_as }`
   and the two files (`server/routes/image-tools.ts:291`). An edit has no
   aspect, no provider choice, no references and no GIF.
5. A model that is not GPT-Image-2.6 on OpenAI: 409, never started, "Editing
   an image needs a GPT-Image-2.6 model (Sunburst or Flare) on OpenAI"
   (`server/image-generation.ts:428`). So the backup can do the edit when
   it has such a model. In Automatic, the router gives only the two
   GPT-Image-2.6 models for an edit (section 3.18).
6. The request goes as multipart form data to
   `https://api.openai.com/v1/images/edits` (`OPENAI_EDITS_URL`), with the
   file `image` and the file `markup.png`, and with no size
   (`server/image-generation.ts:84`, `:165`, `:436`).

### 3.8 Animated GIF

1. The tool takes `format: "gif"`, `frames` (2 to 16) and
   `frameDurationMs` (20 to 2000) (`server/routes/image-tools.ts:47-49`).
2. Only GPT-Image-2.6 can make a GIF. Another model gives 409, never
   started (`server/image-generation.ts:422`).
3. The body gets `output_format: "gif"`, `frame_count` and
   `frame_duration_ms` (`:425-427`). The defaults "9" and "200" are only in
   the tool description (`server/drivers/agents-image-tools.ts:18-55`).
   The server sends no value when the model gives none.

### 3.9 Higgsfield

`generateHiggsfieldImage` (`server/higgsfield-mcp.ts:215-303`):

1. Ready only for an enabled HTTP server row at exactly
   `https://mcp.higgsfield.ai/mcp` with no query, hash or credentials, and
   with the OAuth state "signed-in" (`:61-81`). The backend is a variable
   of the module, set by `configureHiggsfield` (`:96-100`).
2. A deadline of 5 minutes for the whole job, and 120 s for each MCP call
   (`:13-14`, `:220-221`, `:250`). The 120 s of section 3.5 do not apply.
3. Open the MCP client. On HTTP 401 it asks one time if the token was
   refreshed, and tries again (`:227-243`). The client starts with the
   product name of the reference project (`:232`).
4. Call `generate_image` with `{ model, prompt, count: 1, use_unlim:
   false, aspect_ratio }` (`:266-268`). An answer that offers the
   "unlimited" mode counts as a failure (`:260`).
5. Poll `job_status` (`:273-294`). The wait is `poll_after_seconds`, kept
   between 1 and 15 s, default 3 s. A failed poll is tried again after 3 s.
   The third failure in a row ends the job (`:279-283`).
6. The end state (`:207-213`):
   - completed: the URL of the file. No URL: 502.
   - `nsfw` or `ip_detected`: 422 "Higgsfield's checks stopped this
     image".
   - `canceled` or `failed`: `failure(reason)`.
7. `failure` (`:114-124`): a text about credits gives 402 "out of credits",
   and a text about a plan gives 403. Both are "never started", so the
   backup can run. Else 502 with the reason. The reason has its links
   replaced by "[link]" and is cut to 300 characters (`:108-112`).
8. Download (`:142-192`): at most 3 redirects, each one checked by hand.
   Only HTTPS hosts `higgsfield.ai`, `*.higgsfield.ai` or one CDN host. At
   most 10 MiB. The bytes must be a known picture type.

Edge cases:

- A poll that fails with a sign-in 401 or with a credits or plan answer
  keeps "never started" after three tries (`:106`, `:116-121`, `:253-261`,
  `:279-283`). A job that ended as `failed` with a credits text does the
  same (`:211`). In these cases the backup can run after Higgsfield took
  the job. No test covers this. The only poll failure test uses a plain
  RPC error (`server/higgsfield-mcp.test.ts:88-93`).
- The job ID is only in memory. A restart during the poll loses the job.

### 3.10 The park and the landing of an image

Since v0.1.194 a tool image does not park. It goes on a media card at once
(section 3.20). The commit says: "The image is no longer parked for the
turn's reply". The park is still used for the pictures that an engine makes
itself (section 3.11) and for the images that an MCP tool returns.

1. `createImageToolRoutes` gets these from the composition root
   (`server/index.ts:2764`):
   - `liveTurn`: the current turn of the thread.
   - `images`: the images that the done media cards of the turn show
     (`mediaCards.shownImages`), plus the images parked for the turn.
   - `card`: it opens a media card (section 3.20).
   - `keep`: it saves the bytes in the attachment store at once.
   - `conversationImage`: a stored upload that this thread references
     (section 3.19).
2. `imageTurn` (`server/routes/image-tools.ts:252-266`) calls
   `requireActive` and finds the live turn. `keep` calls `requireActive`
   again, and gives null when the live turn of the thread is not the turn
   of the start (`:261-264`). So an image never goes to the card of a
   later turn.
3. On `turn.completed` (`server/index.ts:6616`) and on `runtime.error`
   (`:6597`), `landParkedFiles` (`:6335`) lands the parked files:
   1. takes the parked files of the turn, and logs the files under other
      keys.
   2. runs `settleParkedFiles` with the secret redactor and the flag of a
      goal coordinator.
   3. deletes the files to discard.
   4. calls `landTurnFiles`, which adds the files as messages of that turn.
4. Parked files are also deleted when a provider turn is retired (a stall,
   a failed dispatch) and when a bot is deleted (`:2274-2301`, `:8986`).

Edge cases:

- The map is only in memory (`:2271`). After a restart in the middle of a
  turn, a parked engine picture is on disk, but no message shows it.
- The sweep of leftover files keeps the files that are in the map
  (`:11917`). After a restart the map is empty. Whether the sweep then
  deletes the file is not verified.
- `attach_file` skips a file that a done media card of the turn already
  shows, and deletes its stored copy (`mediaCards.shows`, near
  `server/index.ts:13005`). So a clip is not shown two times.

### 3.11 Images that an engine makes itself

1. The Codex app server sends an `item/completed` with an item of type
   `imageGeneration`. When its status is not `failed` and its `result` is
   a string, the driver sends the event `assistant_image` with the base64
   data and the revised prompt as the alt text
   (`server/drivers/codex.ts:1014-1026`). No image line of `codex.ts`
   changed in the range.
2. The driver does not use the `savedPath` of the item. The comment says to
   use "the bytes, never the provider-owned path" (`:1015-1016`).
3. The native log replaces the base64 with `[generated image omitted · N
   base64 chars]` and removes `savedPath` (`:180-191`).
4. A failed native generation sends nothing (`:1014`). It has no tool row,
   because its title is null (`:979-988`).
5. Since v0.1.194 (`1e6e057382`) the engine's own picture tool is off for
   a turn when the turn is not a person's, when the bot has the `images`
   group off, or when the daily cap is full (`engineImages.turn`,
   `server/engine-images.ts:70-75`). The Codex switch is
   `features.image_generation=false` (`server/drivers/codex-guest.ts:48`).
6. Before a picture lands, `engineImages.land` checks it
   (`server/engine-images.ts:78-84`, called at `server/index.ts:6369`):
   1. a person's turn, else "image not attached: images are made only for
      a person's own message" (`:41`, `:79`).
   2. the limit for each reply, `maxPerTurn` or 4 (`:80-81`).
   3. a place in the daily cap. The image then counts at once with
      `settle(true)` (`:82-83`).
   The comment says: "They are held to the same limits as generate_image"
   (`:3-4`). The engine side of this commit is in the research of the
   engines.
7. The server decodes the data with `decodeGeneratedImage`, saves it and
   parks it under the turn (`server/index.ts:6366-6372`):
   - The decoder accepts raw base64 or a data URL. It refuses more than
     `ceil(10 MiB / 3) * 4 + 8` characters, 0 bytes, more than 10 MiB, and
     bytes that are not PNG, JPEG, GIF or WebP. It never trusts the
     claimed type (`server/generated-image.ts:8-45`).
   - On a refusal or an error it adds an activity row "generated image
     could not be attached — <reason>", cut to 160 characters. The reason
     can now be the text of `EngineImageRefused`
     (`server/index.ts:6373-6382`).
8. The images of a goal coordinator are dropped (`:6264-6269`). An
   `assistant_image` event is never sent live to the window (`:6291`).

Edge cases:

- A refused picture was made already. The comment says that it "is dropped
  with the line saying why" (`server/engine-images.ts:76-77`). It costs the
  person's engine plan, not an image key.
- `part()` builds the "Pictures" part of the system prompt from
  `appReady()`, which reads `imageGenerationReady(cfg)` at each turn
  (`server/engine-images.ts:65-68`, `server/index.ts:2764`). Whether a key
  that the person saves then changes the prompt during a conversation is
  not verified.

### 3.12 The daily cap

`createImageDailyCap` (`server/image-daily-cap.ts:26-62`). The routes make
one cap for the whole server (`server/routes/image-tools.ts:275`). Since
v0.1.194 the engine pictures of section 3.11 use the same cap
(`createEngineImages({ daily: imageTools.daily, ... })`,
`server/index.ts:2764`).

1. `madeToday()` (`:33-42`):
   1. Find the local day `YYYY-MM-DD` from the time zone of the process
      (`:12-14`). A new day sets the count in memory to 0.
   2. Read `<data>/image-generation-day.json` each time. When its day is
      today and its count is larger, take it. Ignore any read or parse
      error (`:36-40`).
2. `full()`: `madeToday() + held >= cap` (`:45`). New in v0.1.194, for the
   engine pictures. The cap is `IMAGE_DAILY_CAP`, 100 since `46c0940a3c`
   (50 before; see "Changes up to `741b0e8684` (after v0.1.198)").
3. `reserve()`: refuse when `madeToday() + held >= cap`. Else hold one place
   (`:46-50`).
4. `settle(made)` (`:51-60`): free the place. When the image was made,
   count it and write `{"day":"...","count":N}` with `writeFileAtomic`,
   mode `0600`. A failed write logs a warning with the path, and the count
   stays in memory only.

Edge cases:

- A damaged file reads as 0 images. The next image writes over it. So the
  cap opens (test `server/image-daily-cap.test.ts:48-52`).
- Removing the file does not lower the count in the same run of the server
  (test `server/image-daily-cap-persistence.test.ts:44-54`).
- An image held before midnight and made after it counts in the new day.
- Two server processes on one data folder have no lock between them.
- Avatars that a person makes in Settings do not count (`:3`).
- An image with `save_as` counts here, but not in the limit for each reply
  (section 3.3, step 4). So one person's message can make up to 100 saved
  images (50 before `46c0940a3c`).

### 3.13 The Settings routes

`createImageSettingsRoutes` (`server/routes/image-settings.ts:84-116`):

1. `POST /api/images/test` (`:110-114`): body at most 8192 bytes, `{
   provider }`. A bad provider gives 400. Else 200 with a verdict and
   `cache-control: no-store`. `testImageProvider` (`:41-72`):
   1. Higgsfield: signed in or `not_connected` (`:42`).
   2. Custom with no valid URL: `no_url`, with no request. So the custom key
      never goes to the default address of OpenRouter (`:18-25`, `:44`).
   3. No key: `no_key` (`:46`). The key can be a connection key
      (section 3.17).
   4. `checkProviderKey` (`server/provider-key-check.ts:89-135`): HTTPS or
      loopback HTTP only, `redirect: "manual"`, 10 s. It lists models, or
      calls `/api/v1/key` for OpenRouter. 401 or 403 gives `rejected`.
   5. OpenRouter only: check that the model of each OpenRouter slot exists,
      with no key, 10 s, `redirect: "error"`. 404 gives `model_missing`. An
      error gives `unreachable` (`:28-38`, `:49-57`).
   6. ModelGo only (new in v0.1.194, `:59-70`): the key must list the model
      of each ModelGo slot, else `model_missing`. ModelGo must offer it on
      an image API, else `protocol_missing`. No answer gives
      `unreachable`. Nothing is made.
   7. The verdict never has the key or the body of the provider (`:1`).
2. `GET /api/images/openrouter-models` (`:99-102`): the live catalog of
   OpenRouter image models, with the curated list first. When OpenRouter
   cannot be reached, the curated list only.
3. `GET /api/images/modelgo-models` (`:103-109`, new): the image models of
   the ModelGo key that ModelGo offers on an image API, with `gpt-image-2`
   in the group "recommended". When ModelGo cannot be asked, `{ source:
   "builtin", models: [] }`. `cache-control: no-store`.
4. `GET /api/media/models` (`server/routes/media-models.ts:55-64`, new):
   every image model and every clip model of every connected key, for the
   window. A clip that cannot be priced is left out (`:42-48`). No key
   leaves the server.
5. `POST /api/bot-defaults/avatar` (`:87-98`): the avatar preview. See
   [`avatars.md`](avatars.md). It has no daily cap and no limit for each
   reply.

The route does not read the auth of the request. The test calls it as an
admin (`server/routes/image-settings.test.ts:25`). [`avatars.md`](avatars.md)
section 3.5 records that a route not in `CLIENT_ALLOW` needs the admin
scope.

### 3.14 Save the settings and the keys

1. `PUT /api/config` with `imageGen` uses `imageGenPatchSchema`
   (`server/config.ts:388`, `:850`):
   - `maxPerTurn` 1 to 10. 11 is refused (`server/config.test.ts:247`).
   - A model ID with the shape of a key (`sk-`, `sk_`, `xai-`, `gsk_`,
     `AIza` and 12 or more characters) is refused: "This looks like an API
     key, not a model ID" (`server/image-generation-config.ts:10`,
     `shared/image-generation.ts:88`, `:152-154`).
   - A model ID with CR, LF or NUL is refused (`server/image-generation-config.ts:4-7`).
   - A custom URL goes through `normalizeImageGenerationUrl`
     (`shared/image-generation.ts:156-173`). The URL rules and the refused
     metadata addresses are in [`avatars.md`](avatars.md), section 3.8.
   - `fallback: null` removes the backup (`server/config.ts:863`).
   - Since v0.1.194, `primary: null` and `provider: null` clear the base.
     Then Settings show "Automatic" (`server/image-generation-config.ts:31-41`).
     The stored `imageGen.provider` still takes only `openai`, `xai` or
     `custom` (`:17`).
   - `videoGen` is a new section beside `imageGen` (`server/config.ts:338-339`,
     `:388`). Section 3.23.
2. `keepKeysOutOfImageModels` (`server/image-generation-config.ts:59-80`)
   compares each model field with each saved key. Since v0.1.194 the list
   also has the Gemini voice key and the keys of the `xai`, `openrouter`,
   `openai` and `modelgo` sections (`storedImageKeys`, `:49-55`). A match
   in the patch gives 400. A match on disk is removed.
3. The server writes `config.json` atomically, mode `0600`, after a backup
   (`server/config.ts:953-954`).
4. Environment variables win over the file: `OMB_OPENAI_IMAGE_KEY`,
   `OMB_CUSTOM_IMAGE_KEY`, `OMB_GEMINI_IMAGE_KEY`. `loadConfig` calls
   `imageGenWithEnv` (`server/config.ts:718`,
   `server/image-generation-config.ts:83-89`). The commit moved this code
   out of `config.ts` with no change of behaviour. `syncCredentialEnv`
   keeps them in step with a save, and `""` deletes the variable
   (`server/config.ts:759-768`). `videoGen` has no key, so it is not in
   this list (`:737`).
5. With `?secretStorage=external` (the desktop store), the keys on disk are
   `""` (`server/index.test.ts:13456-13461`).
6. The three variables are removed from the environment of each engine
   process (`server/credential-env.ts:33-35`). Since v0.1.194 the strip
   removes each letter case of a name: "a copied Windows environment keeps
   a variable's own casing (`openai_api_key`), which an exact-name delete
   misses and the child still reads" (`:59`, `:69-75`, commit
   `29c1044b86`).

### 3.15 A bot changes the image settings

The setting `ai.images` of the app settings tools
(`server/app-settings/registry-config.ts:61-68`). At `551b3a887f` the
entry is `:74-81`, the strict object `:77` and the card line `:80` (see
"Changes up to `551b3a887f`"). The rules:

1. A bot can write `primary`, `fallback` (or `null`), `maxPerTurn` (1 to
   10), `complexity` and `customUrl` (at most 2048 characters). The object
   is strict, and `withoutKeys` removes the key fields (`:64`).
2. The write goes through `PUT /api/config`, so the checks of section 3.14
   run (`:1-2`, `:29-34`).
3. The tier is "safe" (`server/app-settings/registry.ts:153`). The change is
   applied at once, with a card and Undo. The card says "Image prompts go
   to the chosen provider, off this computer" (`:67`).
4. When a bot reads the setting, each field whose name has key, token,
   secret or password is removed (`:16-19`).

Edge case: the same files keep a key address for the person in two other
places:

- `ai.routing` leaves out `customBaseUrl` because "a custom endpoint's
  address is where its key goes, so only the person sets it" (`:55-56`).
- A provider address cannot be moved by a bot once a key is saved
  (`server/app-settings/registry.ts:256-257`).

`ai.images` has no such rule for `customUrl`. The saved custom key goes as
a bearer token to `<customUrl>/images/generations`
(`server/image-generation.ts:219`, `:439`). So a bot can move the custom
key to another HTTPS host, and the next image of a person's turn sends it
there. The URL check still refuses the metadata addresses, and plain HTTP
to a public host.

### 3.16 A bot asks for the image key

1. A bot calls `POST /api/internal/request-credential` with
   `credentialId: "openaiImageApiKey"`. The answer is 201, and the window
   shows a secret card. Its text says that the bot "can use it but never
   read it back" (`server/index.test.ts:6606-6631`).
2. A second request for the same key replaces the first card. A dismiss of
   the old card gives 409 (`:6988-7034`).
3. The phone saves the key as `PUT /api/config?secretStorage=external`
   with `{ imageGen: { key } }` (`:7129-7138`).
4. Since v0.1.194 the tool answers tell the bot which keys to ask for:
   `geminiTtsKey` or `openrouterApiKey`, also `openaiApiKey`, `xaiApiKey` or
   `modelgoApiKey` (`server/routes/image-tools.ts:23`,
   `server/routes/video-tools.ts:25`). The card of each id saves the key
   with `PUT /api/config` at the place that the connection reads
   (`packages/phone-protocol/src/credential-request.ts:188-227`):
   - `geminiTtsKey` to `tts.geminiKey` (`:202-203`). Its label is still
     "Gemini speech API key" (`:33`), but the key now also makes images and
     clips.
   - `openaiApiKey` to `openai.key` (`:210`), `openrouterApiKey` to
     `openrouter.key` (`:215`), `xaiApiKey` to `xai.key` (`:194`),
     `modelgoApiKey` to `modelgo.key` (`:227`).
   - `openaiImageApiKey` to `imageGen.key` still exists (`:206`).
   The route reads the config at each call (`deps.config()`,
   `server/routes/image-tools.ts:298`). So the next call after the person
   saves the key works, with no new conversation.

### 3.17 Connection keys and ModelGo

New in v0.1.194 (`server/media-connections.ts`, 42 lines):

1. A **connection** is one of `openai`, `gemini`, `openrouter`, `xai`,
   `modelgo` (`shared/media-connections.ts:2`). Its key is the first saved
   one of (`server/media-connections.ts:17-23`):
   - openai: `openai.key`
   - gemini: `tts.geminiKey`, then `imageGen.geminiKey`
   - openrouter: `openrouter.key`
   - xai: `xai.key`
   - modelgo: `modelgo.key`
2. `mediaKey(cfg, source)`: the key that the person saved for this feature
   wins, else the connection key (`:35-37`). For images, OpenAI's own key
   is `imageGen.key`, Gemini's is `imageGen.geminiKey`, and Custom's is
   `imageGen.customApiKey`. xAI, OpenRouter and ModelGo have no own image
   key (`server/image-generation.ts:158-221`).
3. So the OpenAI chat key, the ModelGo chat key and the Gemini voice key
   now also pay for images, avatars and clips. The commit says that nothing
   is migrated. The comment above `imageGen` in `config.ts` still says
   "Image provider credentials stay separate; choosing a router never
   reuses a cloud key." (`server/config.ts:337`).
4. `connectionStatus(cfg)` gives one boolean for each connection, never a
   key (`server/media-connections.ts:40-42`). The decider and the voices
   read the Gemini key through the same function
   (`server/decider/accounts.ts:67`, `server/tts/index.ts:33`).
5. In Automatic, the base is the first provider with a key in the order
   openai, gemini, openrouter, xai, modelgo (`IMAGE_AUTO_ORDER`,
   `server/image-generation.ts:276`, `:324`). `imageChosenInSettings(cfg)`
   is `imageGen.primary || imageGen.provider` (`:333`).

ModelGo (`server/modelgo-media.ts`, 229 lines, and
`server/image-generation.ts:200-262`):

1. The API host is `https://api.modelgo.ai/v1`. A comment says "Security: a
   ModelGo key goes to this host only." (`server/modelgo-media.ts:6-8`).
2. The API of each model comes from a public catalog,
   `https://modelgo-web-api.modelgo.ai/api/v1/catalog/models`. The comment
   says that it "is not in ModelGo's API docs". The server reads it with no
   key: at most 10 pages of 50, kept 1 hour, or 1 minute after a failure,
   with a timeout of 10 s and `redirect: "error"` (`:9-16`, `:127-169`).
3. The image API of a model is the first one it offers of the unified
   image API, the OpenAI Images API and Gemini `generateContent` on
   ModelGo's host (`:66-68`, `server/image-generation.ts:253-262`). A model
   on none is refused before any request. When the catalog cannot be read
   or does not list the model, the server uses the OpenAI Images API,
   which "refuses a model it does not take before charging".
4. A request body over 10 MiB is refused before it is sent
   (`server/image-generation.ts:86-88`, `:128-130`).
5. A refusal that ModelGo documents becomes a sentence: 402
   `billing_insufficient`, 403 `first_recharge_required`, 400
   `model_protocol_not_offered`, or at most 6 field problems of at most 200
   characters each (`server/modelgo-media.ts:194-208`). Only these fields
   reach the bot (`:171-176`).
6. `modelgoOffers` reads `/v1/models/{model}/endpoints`. The answer is not
   documented, so the code searches its JSON text for the name of the
   protocol (`:212-229`).
7. The ModelGo chat list now keeps only models whose outputs are all text
   (`server/drivers/modelgo.ts:43-44`). Before, an image model was offered
   for chat, and each message failed.

### 3.18 The media router

New in v0.1.194 (`server/media-router.ts`, 165 lines). It chooses the
model of each image, and of each clip, when the person chose nothing in
Settings (`:1-6`).

1. List each image model of each connected key
   (`server/routes/media-models.ts:21-31`): the live catalog for
   OpenRouter, the models of the key for ModelGo, else the curated list of
   the provider. Higgsfield and Custom are not connections, so the router
   never chooses them.
2. Find the intent of the prompt (`server/media-router.ts:62-72`):
   - "text": a quoted phrase of 1 to 120 characters, or a word such as
     text, logo, poster, ui, screen or slides.
   - "likeness": reference images, or words such as product, person or
     character.
   - "general": the rest. The word lists are English only.
3. Rank the models by the table of the intent (`IMAGE_TEXT`,
   `IMAGE_LIKENESS`, `IMAGE_GENERAL`, 12 entries each), then the key of
   the maker before a reseller, then the list order (`:31-42`, `:84-92`).
   A model that is not in the table comes after each one that is. The rank
   uses no price for images. The tables say "as judged on 2026-12-02 from
   the providers' model pages and the prices their catalogs list" (`:4`).
4. An edit or a GIF goes only to `gpt-image-2-6-sunburst` or
   `gpt-image-2-6-flare` on OpenAI (`IMAGE_EDIT`).
5. A provider that the bot names only filters the list (`:84-92`).
6. The route tries at most `ROUTE_TRIES = 3` models (`:145`). It moves on
   only after a "never started" error (`server/routes/image-tools.ts:126-136`).
7. The ModelGo image list of each key is kept 10 minutes, a failed read 1
   minute (`server/media-router.ts:153-155`).

The avatar generator does not use the router. It uses the base and the
backup of `generateImage` (`server/avatar-image.ts:77-86`). So in Automatic
an avatar goes to the first provider with a key (point 5 of section 3.17).

### 3.19 Reference images and `save_as`

1. `generate_image` takes 1 to 4 `references` (`IMAGE_MAX_REFERENCES`,
   `server/drivers/agents-image-tools.ts:5`, `:49`). Each one is a PNG,
   JPEG or WebP read by `readEditImage` (section 3.7).
2. A reference can be a file of the bot's folders, or an image that was
   attached in this conversation. `conversationImage` accepts only a
   stored upload with an app name: a UUID with `.png`, `.jpg`, `.gif` or
   `.webp`, not a link, 1 byte to 10 MiB, with its real path in the store.
   This thread must also reference it (`server/turn-images.ts:31-32`, `:95-125`).
   The composition root wires the check as
   `threadsReferencing(name).includes(threadId)` (`server/index.ts:2764`),
   which uses the attachment name index (`server/message-db.ts:685-687`).
3. Each provider row has a `references` wire (`server/image-generation.ts:158-208`):
   - OpenAI: multipart to `/v1/images/edits`, one `image[]` part for each
     reference.
   - xAI: JSON to `/v1/images/edits` with data URLs. A comment says "up to
     five source images" (`:175-176`).
   - Gemini: native `generateContent` (`:186-187`).
   - OpenRouter and ModelGo: `input_references` as data URLs (`:195-197`,
     `:206`).
   - Higgsfield and Custom: none. The request is refused with 409, never
     started, so the backup can take it (`:412-413`).
4. Both tools take `save_as`, a path of 1 to 1000 characters
   (`server/routes/image-tools.ts:42`, `:51`, `:58`). The tool text says: "A
   new path in your working folder (.png, .jpg, .webp): saved there with
   its real type as a working file, shown small in the chat."
   (`server/drivers/agents-image-tools.ts:16`).
5. `saveTarget` checks the path before the provider call
   (`server/bot-file-save.ts:27-62`). The security comment says that a tool
   writes only inside the bot's own folders, by real path, never over a
   file (`:1-2`):
   1. The name must match `^[A-Za-z0-9_][A-Za-z0-9._ ()+@-]{0,99}$` and
      have an allowed extension (`:12`).
   2. A relative path starts at the working folder. A Local VM path maps
      to the workspace on the host.
   3. The nearest folder that exists, by real path, must be inside an
      allowed root and not in the secret folder (`:42-52`).
   4. The server makes the folders, then checks the real path again
      (`:53-59`).
   5. A name that exists is refused: "... already exists, choose another
      name." (`:60`).
6. `placeFile` writes the bytes after the call (`:66-103`). It checks that
   the real path of the folder did not change. It tries the name, then
   "-2" up to `MAX_NUMBERED = 50` (`:14`). It opens with `wx` and checks
   again for a link. On an error it removes the file.
7. The file gets the extension of the real type. `logo.png` becomes
   `logo.webp` when the provider gives WebP
   (`server/routes/image-tools.ts:61`, `:208`).
8. A saved image is a working file. It counts in the daily cap, but not in
   the limit for each reply (section 3.3, step 4).

### 3.20 Media cards

New in v0.1.194 (`server/host/media-cards.ts`, 45 lines, and
`packages/phone-protocol/src/media-card.ts`, 60 lines, which
`shared/media-card.ts` exports again).

1. A card is for `generate_image`, `edit_image` or `generate_video`.
   `generate_speech` has no card (`packages/phone-protocol/src/media-card.ts:1`).
2. The ask on the card: the tool, the start of the prompt (at most 400
   characters), the aspect, the seconds and `savedAs` (`:4-14`, `:50`).
3. Three states: `making`, `done` with the model, the size, the seconds,
   the resolution, `usd` and `usdEstimated`, or `failed` with a reason of
   one sentence (`:21-43`).
4. `reduceMediaCard`: `started` makes a card only when there is none.
   `finished` or `failed` change only a `making` card. Each other event
   leaves the card as it is (`:52-60`). So a card starts one time and ends
   one time.
5. `open` appends a bot message with empty text, the card, `sentInTurn` and
   the speaker (`server/host/media-cards.ts:26-28`). The comment says that
   it is never the reply of the turn (`:14`).
6. `settle` runs the reducer and patches the message when the card
   changed. A made file goes into the `attachments` of the message. With
   `savedAs`, the file goes inside `media.attachments` only, so a client
   that does not know cards shows nothing (`:29-40`).
7. `shownImages(thread, turn)` counts the images on the done cards of the
   turn, without the working files (`:23-24`, `:42`).
8. The reasons of a failed image card: "The reply ended before the image
   was ready.", "It was stopped before the image was ready.", "The image
   could not be saved on this computer.", or the error text cut to 240
   characters on one line (`server/routes/image-tools.ts:30-39`).

Edge case: no server code ends a card that stays `making` after a crash.
A search of `server/`, `shared/` and `packages/phone-protocol/src/` finds
`making` only in the reducer (checked by the lead at `26a102f16`). The
window was not read. It may show such a card as stopped.

### 3.21 Video clips: the tool and the checks

New in v0.1.194. The note says: "Bots make images, edit them, and make
short video clips and voiceovers with any API key you've connected
(OpenAI, Gemini, OpenRouter, xAI or ModelGo)".

1. The tool `generate_video` (`server/drivers/agents-video-tools.ts:4-41`):
   - `prompt`: 1 to 4000 characters, "in English". The only required
     field.
   - `seconds`: 1 to 30. The model takes its nearest length at or above it.
   - `aspect`: `9:16`, `16:9` or `1:1`, 16:9 when absent. `resolution`:
     `480p`, `720p` or `1080p`, 720p when absent. `audio`: the model's
     default when absent.
   - `first_frame`, `last_frame`, and at most 4 `references`: paths.
   - `save_as`: a new path, default `videos/clip-<date>-<time>.mp4`.
   - `model`: "Only when the person named a model." `quote`: "nothing is
     made or spent".
   - The text says: "each clip costs real money and takes one to several
     minutes. ... Pass quote true first to learn the price without making
     anything. Never call it again for a clip that failed or timed out
     without asking the person, since it may already be paid for." (`:22`).
   - With no error text, the result is "The clip was not made. Do not try
     again without asking the person: a paid job may have started." (`:13`).
2. The route `POST /api/internal/videos/generate`
   (`server/routes/video-tools.ts:229-232`) checks, in this order
   (`:113-208`):
   1. the body (400, `:114-117`).
   2. a person's turn (403, with "no clip was made and nothing was spent",
      `:27`, `:119`).
   3. the clips to try (`:90-111`). A provider or model that the person
      chose in Settings wins over the model that the bot names. Else the
      router gives at most 3 models, with the named model first. Else: no
      key gives 409 `notSetUp`, no catalog gives 502, an unknown model or
      a plan that fails gives 400. The `notSetUp` text asks for a key with
      `request_credential` (`:25`).
   4. a live turn (409, `:123`).
   5. `quote: true`: 200 "This clip would cost about $X (<model>,
      <settings>). Nothing was made." It holds, counts and sends nothing
      (`:126`).
   6. the clips per reply: `videoGen.maxPerTurn` or 12. At the limit: 429
      "This turn already has N clips, the most the person allows per reply.
      Work with what you have." The count goes up before the first await,
      so parallel calls cannot pass it (`:128-134`).
   7. the frames and the references, read with `readEditImage` (`:137-142`).
   8. the save path, with `.mp4` or `.webm` (`:32`, `:79-82`, `:143-144`).
   9. the daily dollar cap (section 3.23, `:146-147`).
3. The clip is made in `<data>/video-tmp/<uuid>.part`, in a folder of mode
   `0700` (`:148-149`, `:237`). The media card opens (`:152`), then the
   first-clip notice (section 3.23), then `makeVideo` (`:159-161`).
4. A `refused` clip with `elsewhere` (another model may make it) tries the
   next routed model. It settles the hold at $0 and holds the next
   estimate first (`:162-172`).
5. A made clip moves into the bot's folder with `placeFile` and its real
   extension (`:184`). With no `save_as`, `show` also copies it to where
   the chat plays it, and the answer says "do not attach it again"
   (`:197-199`). A failed move gives 500 "made the clip for $X, but it
   could not be saved ... Do not make it again without asking the person."
   (`:185-188`).
6. The answer names the path, the settings, the model, the provider and
   the cost, "about $X" when the provider gave no charge (`:189-192`).
7. The clip count of each thread is a map in memory, with the turn ID
   (`:225`).

### 3.22 Video clips: the providers and the outcome

`server/video-generation.ts` (785 lines, new in v0.1.194).

1. Four providers in the order of the automatic choice: `openrouter`,
   `gemini`, `xai`, `modelgo` (`shared/video-generation.ts:2`). Each one
   uses the key of its connection (`server/video-generation.ts:710-715`).
   With no choice, the provider is the first one with a key (`:717-722`).
   The model is the chosen one, else the default, else the first one that
   the server can price (`:728-733`).
2. Each provider has `catalog`, `submit`, `poll` and `download`
   (`VideoProviderEntry`, `:230-240`, `:702-708`):
   - OpenRouter: the catalog `GET https://openrouter.ai/api/v1/videos/models`
     with no key, kept 1 hour. Submit `POST /videos`, poll the
     `polling_url`, download with the key on openrouter.ai. The charge is
     `usage.cost` (`:374-438`).
   - Gemini: a fixed list "read from Google's pages on 2026-12-01", one
     model, 3 to 15 s (`:442-448`). Submit `POST /v1beta/interactions` with
     a timeout of 14 minutes, because the answer waits for the clip
     (`:462-464`, `:483`). Gemini gives no charge (`:505`).
   - xAI: a fixed list of three models, 1 to 15 s (`:527-536`). No charge
     in the answer (`:579`).
   - ModelGo: the model list of the key and the public catalog. The
     unified API sends a new `Idempotency-Key` `omb-<uuid>`. After a
     `may-bill`, one lookup by that key (`:645-666`). A charge counts only
     when `billing.status` is `settled` in USD (`:682-683`). A failed task
     with `not_charged` costs $0 (`:691`).
3. Security of the keys (`:242-274`, `:352-364`):
   - each keyed request goes only by HTTPS to the domain of the provider,
     with no user or password in the URL and `redirect: "manual"`.
   - a signed download link is fetched with no key and
     `redirect: "error"`, and it is never put in a message.
   - the key is replaced with `[key]` in a provider error, and the error
     is cut to 300 characters.
4. The outcome of a clip has four kinds (`VideoOutcome`, `:209-219`):
   `made`, `refused` (no job ran), `failed` (a job ran, no clip) and
   `may-bill` (nobody knows). The comment says "Only `refused` is certain
   to have cost nothing".
5. `sendOrder` (`:283-308`): a 4xx other than 408 and 409 is `refused`. A
   throw, a 408, a 409, a 5xx or a body that does not parse is `may-bill`.
6. `makeVideo` (`:758-785`) sends one time and never again. It polls after
   the Retry-After, else every 10 s in the first minute, then every 20 s.
   A stop or the deadline of 14 minutes gives `may-bill` with "It may still
   finish and be charged. Do not make it again without asking the person"
   (`:12`, `:763-773`). The download has 3 tries, 5 s apart, within 15.5
   minutes in all (`:13-14`, `:776-783`). A clip is at most 250 MB (`:15`).
7. `saveClip` writes with `wx` and mode `0600`. It takes the type
   (`video/webm` or `video/mp4`) from the `content-type` header, not from
   the bytes (`:320-340`).

### 3.23 Video clips: the money

1. The price of a shot (`estimateVideoUsd`, `server/video-generation.ts:143-168`):
   1. A provider with its own rate: rate × seconds (`:144-147`). Gemini
      `gemini-omni-1.2-flash`: $0.023, $0.07, $0.104 and $0.209 a second
      at 360p, 720p, 1080p and 4k (`:447`). The three xAI models: $0.08,
      $0.02 and $0.05 a second (`:532-536`).
   2. Else the first per-second price of the OpenRouter catalog
      (`pricing_skus`), with the most specific resolution and sound
      (`:124-138`, `:155-158`).
   3. Else `video_tokens` × width × height × 24 × seconds / 1024
      (`:139-140`, `:159-164`).
   4. Plus the price of each input image and reference, and at least the
      minimum price of one clip (`:165-167`).
   5. No price: the clip is refused, "so nothing was made" (`:189-190`). A
      blank price string is not 0, so a clip is never free (`:68-69`).
   The note of v0.1.194 says: "The new Video Studio skill prices each shot
   in a storyboard before anything is made."
2. The daily dollar cap (`server/video-daily-cap.ts`, 56 lines):
   - The default is $20, the most is $1000 (`shared/video-generation.ts:8-9`).
     The person sets it in Settings → AI → Video generation (Advanced).
   - The file is `<data>/video-generation-day.json` with
     `{"day":"YYYY-MM-DD","usd":N}`, mode `0600`, written atomically
     (`server/video-daily-cap.ts:8`, `:50`). The day is local.
   - `reserve(usd, capUsd)` refuses when spent + held + the estimate is
     more than the cap + 0.005. Else it holds the estimate (`:39-44`).
     Refused: 429 "Bots on this computer have spent $X on clips today and
     the person allows $Y a day, so this $Z clip was not made."
     (`server/routes/video-tools.ts:29`).
   - The spend of a clip starts as its estimate: "Until the provider's own
     charge is known, the clip counts as its estimate: only a refusal
     before any job frees it." (`server/routes/video-tools.ts:150-151`). A
     charge from the provider replaces it. A `may-bill` keeps the estimate
     (`:173-182`).
   - A read or parse error of the file is ignored, so a damaged file reads
     as $0, and the next paid clip writes over it
     (`server/video-daily-cap.ts:27-36`, `:48-50`). A failed write keeps
     the spend in memory only (`:51-53`).
3. The clips per reply: default 12, at most 30 (`shared/video-generation.ts:6-7`).
4. The notice before the first paid clip (`server/host/clip-cost-notice.ts`,
   51 lines):
   - One activity line for each person and each provider, kept in
     `<data>/video-clip-notices.json`, mode `0600` (`:1-3`, `:12`, `:38-49`).
     The person is the owner of the request, else the person of the last
     message, else the starter of the thread (`server/index.ts:871-878`).
   - The English line: "Clips cost money on your {provider} key: each one
     is charged there. Bots spend at most {cap} a day on clips."
   - The route calls it after the cap passed and just before the clip is
     sent (`server/routes/video-tools.ts:159-161`). So the line is a notice,
     not a gate: the clip goes at the same time. A `quote` call never shows
     it. Images and voiceovers get no such line.
   - The commit records why the money rule matters: "a bot asked for no
     questions rendered four clips and then showed the storyboard." The
     server does not need a quote before a paid clip. Only the tool text
     and the skill ask for one.
5. The settings `videoGen` in `config.json`: `provider`, `model`,
   `maxPerTurn` (1 to 30) and `dailyUsd` (1 to 1000). No key: each provider
   uses its connection key (`shared/video-generation.ts:11-19`,
   `server/video-generation-config.ts:7-11`). `provider: null` and
   `model: null` clear the choice.
6. Settings routes: `GET /api/videos/models` and `POST /api/videos/test`
   (`server/routes/video-settings.ts:30-75`). The verdict never has the key
   or the body of the provider (`:1`).

### 3.24 Voiceovers (only what the media tools need)

Voice and calls are "not planned" for us. This section records only the
tool contract, the provider call and the audio length.

1. The tool `generate_speech` (`server/drivers/agents-speech-tools.ts:4-27`):
   `text` (1 to 5000 characters, required) and `save_as` (`.mp3` or
   `.wav`, default `audio/speech-<date>-<time>`). "Speak text in your voice
   into a working audio file, not attached. Answers its path and length in
   seconds."
2. It is listed when `speechReady`: the voice of the bot or the app is
   ready, or this computer has system voices (`server/tts/index.ts:107-111`,
   `server/index.ts:1805`). The route says "Voice notes being off does not
   stop speech." (`server/routes/speech-tools.ts:138`). So the commit text
   "only while ... its Voice notes switch is on" does not agree with the
   code.
3. The route `POST /api/internal/speech/generate` (`:134-135`) checks a
   person's turn (403), a voice (409), a live turn (409) and at most 20
   files in a turn (`SPEECH_MAX_PER_TURN`, 429, `:18-19`, `:77-82`). Then
   it checks the path, calls `speak(cfg, text, bot.voice, undefined,
   signal)`, or the system voice of the computer, and saves the file with
   `placeFile` (`:85-98`, `:136-141`).
4. The length comes from `ffprobe` with the demuxer named and
   `-protocol_whitelist file`, 10 s timeout. Else the server reads the WAV
   header or counts the MP3 frames (`server/tts/audio-length.ts:57-68`).
   With no length, the file is deleted and the answer is 502
   (`server/routes/speech-tools.ts:99-104`).
5. Voiceovers have no media card, no daily cap and no cost notice. The
   count of each thread is a map in memory (`:129`).

### 3.25 Changes up to `26a102f16` (v0.1.195): facts from other worktrees

**Facts from other worktrees of batch 20.** Each line in this list is at
`26a102f16`.

- **A branch for an engine that came back.** `engineImageTool` gives the
  picture tools `image_gen` and `image_edit` to the driver kind `<engine>Agent`
  (`shared/engine-images.ts:40`). Commit `08555d2757` (v0.1.194) removed
  that engine, so at `26a102f16` the branch never ran. Correction for
  `68e42e6e61`: commit `9364a21d41` (v0.1.196) brought the engine back, so
  the branch runs again (section 3.28).

### 3.26 Changes up to `2bd09a761d` (v0.1.197): an image input route, not image generation

This section reads the owned commit `f655fd89e6` (#8668, first in v0.1.196)
of batch 21. Each line is at `2bd09a761d`. No file of image generation
changes in `26a102f16..2bd09a761d`: `git log` on
`server/image-generation*.ts`, `server/routes/image-tools.ts`,
`shared/image-generation.ts`, `server/media-connections.ts`,
`server/image-daily-cap.ts`, `server/host/media-cards.ts` and
`server/higgsfield-mcp.ts` is empty. So no statement of this file becomes
wrong.

**The field is about pictures that a bot reads, not pictures that it
makes.** A bot gets an optional field `imageModelSelection`. Its comment
says: "Image-bearing turns use this model; absent follows modelSelection."
(`packages/phone-protocol/src/wire.ts:303`). It names the engine that reads
a turn with a picture in it. It has nothing to do with `generate_image` or
`edit_image`.

1. **Where it is.** The field is saved in `bots.json` with the bot
   (`server/store.ts:154`). It is absent by default.
2. **Who checks it.** Only `PATCH /api/bots/:id`
   (`server/routes/bot-patch.ts:247-268`):
   - `null` clears it (`:248`).
   - The engine must exist (`:252-253`).
   - The engine needs the capability flags `images` and
     `nativeImageInput`, else "This AI cannot receive images." (`:254-256`).
     The check uses flags, not a driver name.
   - The engine must keep the main engine's workspace and tools, with the
     rule of a backup engine (`:257-263`,
     `server/automatic-recovery.ts:34-38`).
   - The engine must support the bot's approval level, when the bot exists
     (`:264-266`).
   - A value equal to the main model is stored as absent (`:267`).
3. **No turn reads it yet** (changed in v0.1.198: a turn with a picture
   reads it, section 3.27). The only code that reads the field is the
   route, the retire of an engine, the wire type and the client. The
   commit message: "No turn uses the field yet; the routing change follows
   separately."
4. **Gaps, from a read of the code, not tested:**
   - A retired engine clears the field (`server/store.ts:1700`). A renamed
     engine does not move it. `renameInstances` moves `modelSelection` and
     `newThreadModel`, but not this field (`server/store.ts:1653-1683`).
     So after a rename it names an id that does not exist.
   - A later change of the main model (`server/routes/bot-patch.ts:246`)
     or of the approval level (`:632-639`) does not check the stored route
     again.
   - A new `fallback` counts as a "loosened" trust change and a plain local
     caller cannot add it while a bot works (`:701-702`, `:720-727`). A new
     image route is not in that list (`:691-718`), but it also moves turns
     to another engine.
   - The import of a team backup builds each bot from a fixed list of
     fields without this field, so the import drops it
     (`server/team-backup.ts:185-193`). At `551b3a887f` it is `:186-194`,
     still without the field.
5. Section 5 of `changelog.md`: no release names these gaps. The field is
   not used by a turn yet, so the gaps are latent.

The lead checked these claims at `2bd09a761d`:

| Claim | Where | Result |
|---|---|---|
| The route checks the engine, the two flags, the backup rule and the approval level | `server/routes/bot-patch.ts:247-268` | Correct |
| `renameInstances` does not move the field, and `retireInstances` clears it | `server/store.ts:1653-1683`, `:1700` | Correct |
| A team import builds a bot without the field | `server/team-backup.ts:185-193` (`:186-194` at `551b3a887f`) | Correct |
| No image generation file changes in the range | `git log 26a102f16..2bd09a761d` on the seven files | Correct |

Facts for other research files: the rename gap is for
[`engines-and-accounts.md`](engines-and-accounts.md). The flag
`nativeImageInput` now also gates a setting of the bot, for
[`bot-attachments.md`](bot-attachments.md).

### 3.27 Changes up to `68e42e6e61` (v0.1.198): a turn with a picture goes to the image route

This section reads the owned commit `b376a3cea9` (#8669, "route
image-bearing turns to the bot's image model") for the update to v0.1.198. Each line is
at `68e42e6e61`, the tag v0.1.198. As in section 3.26, this is about
pictures that a bot reads, not pictures that it makes. No file of image
generation changes in `2bd09a761d..68e42e6e61`: `git log` on the seven
files of section 3.26 is empty. So no statement about `generate_image` or
`edit_image` becomes wrong.

**A turn now reads `imageModelSelection`** (changed in v0.1.198: section
3.26, point 3, said "No turn reads it yet").

1. **Where.** `beginTurn` counts the pictures of the turn first
   (`extractTurnImages`), then calls `chooseImageRoute`
   (`server/index.ts:7486`). Before, the count came later in the function.
   The chosen selection then sets the engine, the policy and tier checks,
   the guest and link checks, the native picture input and the quick
   route (`:7487-7526`).
2. **The choice** (`imageRouteChoice`, `server/image-route.ts:31-49`):
   1. No picture, or the thread has its own model: no route (`:34`). "A
      thread's own model always wins" (`:31`).
   2. No route, or a route equal to the main model: no route (`:35-36`).
   3. The route is tried in this order. The first check that fails gives
      the reason (`:42-47`):
      - the engine is missing or unavailable;
      - the engine lacks the capability flag `images` or
        `nativeImageInput`;
      - the model is no longer in the engine's list;
      - the engine cannot keep the bot's approval level;
      - the engine cannot keep the bot's project folder and tools
        (`recoveryCapabilityError`, the rule of a backup engine,
        `server/image-route-turn.ts:23`).
   4. When a check fails and the main model can take pictures (it is not
      unavailable and has both flags), the turn runs on the main model
      (`:38-40`). Else the turn is refused (`:41`).
   - The checks use capability flags, not a driver name.
3. **The result** (`chooseImageRoute`, `server/image-route-turn.ts:13-33`):
   - A refusal is a 409 with `code: "image_route"` and the text "The image
     model cannot take this turn (<reason>), and the main model cannot
     receive images." (`:25`; `server/image-route.ts:41`).
   - A route to an engine whose account is being changed is a 409 with
     `code: "settling"` (`server/image-route-turn.ts:27-29`).
   - A route or a main model that the hosted model list refuses is a 409
     (`:30-31`). This check was in `beginTurn` before, for the main model
     only.
   - A fallback adds one activity row "The image model is unavailable, so
     this turn used the main model." (`server/index.ts:7551`, `:7549` at
     `551b3a887f`;
     `server/chat-notices.ts:12`). The reason of the fallback is not in
     the row.
   - The route is not written to the thread. The commit text: "The route
     is not written back to the conversation."
4. **The status read** (the second part of the commit). Before the turn,
   `acceptDirectSend` waits for the start-up probe of the thread's own
   engine, the main engine and the image engine, when that probe has not
   run yet (`server/index.ts:7128-7129`;
   `server/harness/registry.ts:416-423`). The host of the route trusts only a
   status of this run: `registry.lastSnapshot(id)?.state !==
   "unavailable"` (`:2670`). `knownSnapshot`, which also gives the status
   of the last run, is "for reports, never for choosing where a turn
   runs" (`server/harness/registry.ts:430-433`). An engine with no status
   yet counts as available (`server/index.ts:2670`).
5. `describe` of the registry now also gives `nativeImageInput`
   (`server/harness/registry.ts:731`), so a client can see it.
6. **What does not read the route** (derived from the code, not run):
   - A room turn. `runClaimedGroupMemberTurn` starts from
     `bot.modelSelection` (`server/index.ts:9486`, `:9489`) and reads the
     pictures of the turn (`:9587-9595`) with no route.
   - The backup after an engine that did not start. This applies only to
     a bot with backups: its own list (`fallback`), or the one backup of
     Automatic recovery when that is on
     (`server/automatic-recovery.ts:10-13`). With no backup, the turn
     fails with one row, and the thread keeps no model. The backups come
     from the bot's main model (`current.modelSelection`), not from the
     image route (`server/index.ts:8408-8409`). The check of a backup is
     the folder and tools rule (`:8426-8428`), not the picture flags. A
     backup that runs switches the thread's own model with `rewound:
     true` (`:8432-8434`). So after a failed image engine, the thread
     keeps a model of its own, and later picture turns do not use the
     route, because "a thread's own model always wins".
7. **The gaps of section 3.26, point 4, are now live.** The cited lines
   do not move (`server/store.ts` changes only in place in the range, and
   `server/routes/bot-patch.ts` and `server/team-backup.ts` do not change).
   - A renamed engine leaves the route on an id that does not exist
     (`server/store.ts:1653-1683`). Now each picture turn of that bot
     falls back with the activity row, or is refused when the main model
     cannot take pictures (`server/image-route.ts:43`).
   - A later change of the main model or of the approval level is now
     checked at each turn (`:46-47`), so a route that no longer passes
     falls back. It is not cleared.
8. **The engine changes for each picture turn.** `markTaskDispatched`
   stores the engine of the route as `lastInstanceId`
   (`server/index.ts:8335-8336`). The next text turn on the main engine
   is then "fresh" and replays the history
   (`server/turn-context.ts:29`). The facts are in
   [`harness-upgrades.md`](harness-upgrades.md), section "Changes up to
   `68e42e6e61` (v0.1.198)".
9. Section 5 of `changelog.md`:
   - "A turn or a wait that does not end": not on the paths that were
     read. A failed route falls back, or gives a 409 before the turn
     starts. A direct send gets the 409. A queued send that gets it adds
     the row "queued message could not start" and drains the queue
     (`server/index.ts:7019-7032`). The other callers of `startTurn`
     (automations, hand-offs) were not checked (section 9).
   - "Sign-in to an engine, and engine CLIs that change": the route
     reads the status of this run only, so an image engine that was
     signed out in the last run is not skipped for good (point 4).
   - "A secret or an access right in the wrong place": the route keeps
     the bot's approval level and the hosted model list (points 2 and
     3). P1583 of the plan is still open: a new route is not a "loosened"
     trust change.

The lead checks these claims:

| Claim | Where |
|---|---|
| A thread's own model wins, and the route is only for a turn with pictures | `server/image-route.ts:34` |
| A fallback needs a main model with both picture flags, else 409 `image_route` | `server/image-route.ts:38-41`; `server/image-route-turn.ts:25` |
| Room turns do not read the route | `server/index.ts:9486`, `:9489` |
| The backup after a failed start comes from the main model and sets a thread model | `server/index.ts:8409`, `:8432-8434` |

Tests (new in v0.1.198): `server/image-route.test.ts:23-65` (the choice:
route, equal to main, fallback, refuse) and
`server/image-route.e2e.test.ts:66-95` (a picture turn goes to the image
model and a text turn to the main model, and the main model takes
pictures again after the route is cleared). No test covers a room turn,
the backup after a failed start, or a renamed engine.

Facts for other research files: room turns and the backup path are for
[`engines-and-accounts.md`](engines-and-accounts.md) and
[`bot-attachments.md`](bot-attachments.md). The `lastInstanceId` change
is for [`harness-upgrades.md`](harness-upgrades.md).

### 3.28 Changes up to `68e42e6e61` (v0.1.198), batch 23

This section applies the notes of batches 20 to 22 that name this file.
Each line is at `68e42e6e61`. The image files of sections 3.1 to 3.24
did not change since `26a102f16`: `server/image-generation.ts`,
`shared/image-generation.ts`, `server/image-generation-config.ts`,
`server/media-connections.ts`, `server/image-daily-cap.ts`,
`server/routes/image-tools.ts`, `server/engine-images.ts` and
`shared/engine-images.ts`.

**1. A second engine makes pictures itself.** Commit `9364a21d41` (#8746,
first in v0.1.196) brought back the subscription CLI engine (driver kind
`<engine>Agent`, `server/drivers/acp/grok.ts`). Its own tools `image_gen` and
`image_edit` make pictures under the person's engine plan. So the branch
for `<engine>Agent` in `shared/engine-images.ts:40` runs again (point 1 of
section 3.25 is corrected).

1. The engine saves a JPEG under its session folder and ends the tool
   call with a `rawOutput` of type `ImageGen` or `ImageEdit` and a `path`.
   It sends no image block (comment of the engine CLI 1.0.45,
   `server/drivers/acp/grok-media.ts:1-7`).
2. The ACP adapter contract has a hook `toolMedia`: "Images (base64) a
   finished call of the engine's own media tool made"
   (`server/drivers/acp/core.ts:206`). The engine sets it to
   `<engine>ToolImages` with one root, the `sessions` folder of the engine's home
   (`server/drivers/acp/grok.ts:636`).
3. `<engine>ToolImages` acts only when `rawOutput.type` is `ImageGen` or
   `ImageEdit`. It returns nothing for a video tool or any other tool
   (`grok-media.ts:91-100`). It takes the images in the content first,
   then the file at `rawOutput.path`.
4. `contentImages` takes an image block, an embedded resource with an
   image MIME type, or a `resource_link` to a local file. It never fetches
   an http link (`grok-media.ts:72-89`).
5. `readEngineImage` reads a file only when all of these are true
   (`grok-media.ts:38-61`):
   - the path is absolute and ends in `.jpg`, `.jpeg`, `.png` or `.webp`;
   - `lstat` says the path is a regular file, not a link;
   - its real path has a parent folder named `images`;
   - its real path is inside the real path of a root (`:20-31`);
   - the open file is a regular file of 1 byte to `IMAGE_MAX_BYTES`.

   The comment says: "a path in a tool's output is the engine's word, not
   a permission" (`:33-36`). The file is opened by its real path with
   `openSync(real, "r")` (`:50`). The open follows a link, so a link put
   in place after `realpathSync` is not refused.
6. `acpToolEndEvents` turns each image into an `assistant_image` event
   with the alt text "Generated image" and no `fromTool`. A failed tool
   call gives no image (`server/drivers/acp/tool-items.ts:16-34`, called
   at `core.ts:705`).
7. The server sends each event without `fromTool` to
   `engineImages.land` (`server/index.ts:6369`). So a picture of this
   engine has the checks of point 6 of section 3.11: a person's turn, the
   limit for each reply and a place in the daily cap. Then
   `decodeGeneratedImage` checks the bytes (point 7 of section 3.11).

**2. The off switch for the engine's own picture tools.** The turn field
`noEngineImages` is on the driver contract (`server/contracts.ts:141-143`):
"The engine's own picture tools are off for this turn: no person's message
started it, or today's image cap is reached." `engineImages.turn` sets it
(`server/engine-images.ts:72-74`). Three drivers read it:

| Driver | Where | The switch |
|---|---|---|
| Codex | `server/drivers/codex-guest.ts:48`, `:54` | `-c features.image_generation=false` |
| ACP core, to each adapter | `server/drivers/acp/core.ts:228`, `:892` | `applyTurnEnv(env, { noEngineImages })` |
| The CLI engine | `server/drivers/acp/grok.ts:277`, `:642-644` | `<ENGINE>_IMAGE_GEN`, `_IMAGE_EDIT`, `_VIDEO_GEN` set to `"false"` |

A background text call of an ACP engine always sets `noEngineImages`
(`server/drivers/acp/background-text.ts:44`). The comment of the switch
says that an environment switch "outranks config.toml and the account's
remote defaults" in the engine CLI 1.0.45 (`server/drivers/acp/grok.ts:275-276`). The switch also
turns off the engine's video tool, but the server never reads an engine
video (point 1.3).

**3. Tests.** `server/drivers/acp/grok-media.test.ts` (169 lines, test
names read) covers: the path in the typed result, no read from the
working folder or from a folder other than `images`, no read through a
link, of another type, empty or too large, nothing for a video, the image
block shapes, nothing for another tool, one image only once, and the
switch at turn start (`:46-158`). No test swaps the file for a link
between the check and the open.

**4. Notes checked with no change to this file.** The env image keys
(section 3.14 point 4, table 4.6), the daily cap (section 3.12), the
activity keys (section 5, item 6), the ModelGo route of the settings
(section 3.13) and the image input route `f655fd89e6` (section 3.26) are
already in this file. Their lines hold at `68e42e6e61`.

Problems of `changelog.md` section 5 in this range: "A secret or an
access right in the wrong place". The engine names a file path, and the
server must read only its own folder (point 1.5). The reference guards the
path well, with one gap at the open.

## Changes up to `741b0e8684` (after v0.1.198)

This section reads the range `68e42e6e61..741b0e8684` (batch 24). It is
backend only. Each line number in this section is at `741b0e8684`. No
release has these commits yet: the version in `package.json` is still
0.1.198.

**1. The daily cap is 100 images, not 50.** Commit `46c0940a3c` (#8831,
"Image generation: allow 100 images a day instead of 50").

1. `IMAGE_DAILY_CAP` is `100` (`server/image-daily-cap.ts:9`). Before, it
   was `50`. The commit changes only this constant, its test and the page
   of the reference.
2. The cap stays fixed. No setting changes it. The page says: "bots make
   at most 100 images a day on one installation, counted on disk so a
   restart does not reset it, starting again at local midnight. There is
   no setting for it." (`docs/image-generation.md:32-35`).
3. The rest of the cap does not change: a hold for each image in work
   (`server/image-daily-cap.ts:30`, `:46-50`), the count on disk in
   `image-generation-day.json`, mode `0600` (`:10`, `:56`), the larger of
   the disk count and the memory count (`:33-42`), and a new day at local
   midnight (`:12-14`, `:35`). A failed write still only logs (`:57-59`).
4. The test is now "allows 100 images a day by default"
   (`server/image-daily-cap.test.ts:11-20`). The other tests use their own
   small caps (`:22-52`).
5. The callers do not change. The routes make one cap for the server
   (`server/routes/image-tools.ts:275`). The engine pictures use the same
   cap (`server/index.ts:2763`, `:2762` at `551b3a887f`,
   `createEngineImages({ daily:
   imageTools.daily, ... })`). The refusal of a tool call takes the
   number from the cap (`server/routes/image-tools.ts:27`, `:187`). So does
   the line for a dropped engine picture (`server/engine-images.ts:43`,
   `:82`).
6. Effects on this file: the cap of section 1, section 3.3 step 8,
   section 3.12 items 2 and 3, the last edge case of section 3.12 and the
   test table of section 6 now say 100. One person's message can now make
   up to 100 saved images (`save_as` skips the limit for each reply,
   `server/routes/image-tools.ts:148-149` at `26a102f16`, not moved).

**2. Other files of this feature.** No other commit of the range changes
an image file. Checked with `git log --full-history
68e42e6e61..741b0e8684` on `server/*image*`, `server/routes/image*`,
`server/media*`, `server/engine-images*`, `server/avatar*`,
`server/routes/video*` and `docs/image-generation.md`.

**3. Lines that moved.** Other commits of the range change some files
that this file cites. The lines checked here:

- `server/drivers/agents-catalog.ts`: the image and clip filter is still
  `:895`, and the speech filter `:905`. The range changes only `:185`,
  `:270` and `:330`, in place.
- `server/routes/bot-patch.ts`: one import line at `:48` and 21 lines at
  `:655-675` are new (`93a473ee5d`, a bot on This computer whose engine
  needs Full access). The image route check of section 3.26 is now
  `:248-270` (it was `:247-269` at `68e42e6e61`). The text cites it as
  `:247-268` at `2bd09a761d`.

**4. Problems of `changelog.md` sections 5 to 7.** None new. The commit
changes a limit. It is not a reversal. The count on disk still holds over
a restart (`server/image-daily-cap.test.ts:29-35`). The cap is the guard against "a bot left looping"
that runs "up the image key's bill" (`server/image-daily-cap.ts:1`), so a
higher cap doubles the most that such a loop can cost in one day.

Read for this section: the diff of `46c0940a3c` (3 files), and at
`741b0e8684` `server/image-daily-cap.ts` (62 lines) and
`server/image-daily-cap.test.ts` (52 lines) completely. Read in ranges:
`server/routes/image-tools.ts:170-215`, `:265-300`;
`server/engine-images.ts:1-20`, `:43`, `:61-84`; `server/index.ts:2763`;
`docs/image-generation.md:20-40`.

### Notes from other groups and worktrees (checked at `741b0e8684`)

- The save of an image model refuses with the text of
  `recoveryCapabilityError` (`server/routes/bot-patch.ts:260-264`). Commit
  `a73a522d85` changed those texts. The workspace case now has two texts,
  chosen by whether the target engine keeps workspace files
  (`server/automatic-recovery.ts:36-40`). The tools case says "This backup
  can't continue work: it lacks this AI's tools or attachments."
  (`:41`).

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads the range `741b0e8684..551b3a887f` (batch 25). It is
backend only. Each line number in this section is at `551b3a887f`. The
range has the tag v0.1.199 (`e096d48b4c`).

**1. No commit changes image generation, clips or voiceovers.** This
command gives no commit:

```
git log --no-merges --full-history 741b0e8684..551b3a887f -- \
  'server/*image*' 'server/routes/image*' 'server/media*' \
  'server/engine-images*' 'server/routes/video*' 'server/video*' \
  'server/routes/speech*' server/host/media-cards.ts \
  server/host/clip-cost-notice.ts server/turn-images.ts \
  server/bot-file-save.ts server/higgsfield-mcp.ts server/modelgo-media.ts \
  shared/image-generation.ts shared/video-generation.ts 'shared/media*' \
  shared/engine-images.ts packages/phone-protocol/src/media-card.ts \
  'server/drivers/agents-image*' 'server/drivers/agents-video*' \
  'server/drivers/agents-speech*' 'server/drivers/acp/grok*' \
  server/drivers/acp/core.ts server/drivers/acp/tool-items.ts \
  server/drivers/codex.ts server/drivers/codex-guest.ts 'server/tts/*' \
  server/image-route.ts server/image-route-turn.ts \
  server/automatic-recovery.ts server/routes/bot-patch.ts server/store.ts \
  docs/image-generation.md
```

So each statement of sections 3.1 to 3.28 about the tools, the routes, the
providers, the caps, the cards and the image route stays true. Only line
numbers in other files move.

**2. Commits of the range that change a cited file.** None changes a
fact of this file.

- `db1507639c` (#8991) adds `dropNonStringEnums` to the Gemini fit
  (`server/tool-schema-profile.ts:347-351`, called at `:362`). The media
  tool schemas have only string enums
  (`server/drivers/agents-image-tools.ts:44-48`,
  `server/drivers/agents-video-tools.ts:29-30`), so they do not change.
  The fit of item 9 of section 3.1 is now `:449-457` (short descriptions)
  and `:458-468` (the drop of `additionalProperties`). The Gemini budget
  stays at `:32`.
- `d7ece5d3b3` (#8787) adds `timeouts` to the setting `ai.routing`. The
  setting `ai.images` does not change, but its lines move. It is now
  `server/app-settings/registry-config.ts:74-81`. The strict object with
  `customUrl` is `:77`, and the card line "Image prompts go to the chosen
  provider, off this computer" is `:80`. The person-only comment of
  `ai.routing` is `:62`. `server/app-settings/registry.ts:153` (tier
  "safe") and `:256-257` (a saved key moves only by the person) do not
  move. So point 1 of section 8 is still true at `551b3a887f`. The
  `config.ts` change of the same commit is in place (`server/config.ts:389`).
  The cites `:337`, `:388`, `:718-768` and `:953-954` do not move.
- `379ab3015c` (#8941) adds one comment line to `server/team-backup.ts`.
  The import of a bot is now `:186-194`. It still has no
  `imageModelSelection`, so a team import still drops the image route
  (section 3.26, point 4).
- `bfefcb28e6` (#8996) adds `OMB_MCP_CLOCK_DIR` to the bot box list in
  place (`server/bot-box/env.ts:32`). The four media flags stay at
  `:30-31`.
- `2501e7f04d` moves routes out of `server/index.ts`. No image, clip or
  speech route moves. `createImageToolRoutes` stays in `server/index.ts`.

**3. Lines that moved in `server/index.ts`.** Each line below 12342 moves
by -1 from `741b0e8684`. Each line after it moves by +53. The table gives
the place at `551b3a887f` of the anchors that this file cites. The cites
of the older sections stay at their stated commit.

| What | At `26a102f16` or `68e42e6e61` | At `741b0e8684` | At `551b3a887f` |
|---|---|---|---|
| `threadPersonKey`, the person of a clip notice | `:871-878` | `:869-876` | `:868-875` |
| `turnOrigin` | `:881` | `:879` | `:878` |
| The host flags of a turn: `speech`, images and clips always on | `:1805` | `:1802` | `:1801` |
| `turnAttachmentsByTurn` | `:2271` | `:2268` | `:2267` |
| `imageRouteTurnHost`, `lastSnapshot` | `:2670` | `:2669` | `:2668` |
| `mediaCards`, `clipNotice`, `createEngineImages`, `threadsReferencing` | `:2764` | `:2763` | `:2762` |
| `engineImages.land` | `:6369` | `:6368` | `:6367` |
| The queued send that cannot start | `:7019-7032` | | `:7017-7030` |
| `acceptDirectSend` waits for the probe | `:7128-7129` | | `:7126-7127` |
| `chooseImageRoute` in `beginTurn` | `:7486` | `:7485` | `:7484` |
| The activity row of an image route fallback | `:7551` | `:7550` | `:7549` |
| `markTaskDispatched` | `:8335-8336` | | `:8334-8335` |
| The backup after a failed start, from the main model | `:8408-8409` | | `:8407-8408` |
| The backup check `recoveryCapabilityError` | `:8426-8428` | | `:8425-8427` |
| `switchTaskModel` with `rewound: true` | `:8432-8434` | | `:8431-8433` |
| A room turn starts from `bot.modelSelection` | `:9486`, `:9489` | | `:9485`, `:9488` |
| A room turn reads its pictures | `:9587-9595` | | `:9586-9594` |
| `toolGroups` with `images` | `:11530` | `:11529` | `:11528` |
| `configStatus` with `imageGen` and `videoGen` | `:11549` | `:11548` | `:11547` |
| The kept set of the leftover sweep | `:11917` | `:11916` | `:11915` |
| `requireActive` of the internal capability | `:12740-12744` | | `:12792-12796` |
| `mediaToolTurn` with `personTurn`, and the route chain | `:12745-12746` | `:12744-12745` | `:12797-12798` |
| `mediaCards.shows`, so a clip is not shown two times | `:13005` | `:13006` | `:13059` |

The text of each anchor is the same at `741b0e8684` and `551b3a887f`
(compared line by line). Only `beginTurn` calls `chooseImageRoute`
(`server/index.ts:7484`). So a room turn still ignores the image route
(section 3.27, point 6).

**4. Problems of `changelog.md` section 5.** None new in this range. The
open points of section 8 stay. Point 1 (a bot moves the custom image key)
was checked again at the new lines of item 2.

Read for this section: `git log` and `git diff --stat` of the range on
the cited paths, the diffs of `db1507639c`, `d7ece5d3b3`, `379ab3015c`
and `bfefcb28e6` on the cited files, and at `551b3a887f`
`server/app-settings/registry-config.ts:1-81`,
`server/tool-schema-profile.ts:447-470`, `server/team-backup.ts:184-195`,
`server/bot-box/env.ts:28-33` and the anchors of the table.

### Notes from other groups and worktrees (checked at `551b3a887f`)

- The batch-24 note about the texts of `recoveryCapabilityError` is
  already above, in "Notes from other groups and worktrees (checked at
  `741b0e8684`)". `server/automatic-recovery.ts` and
  `server/routes/bot-patch.ts` do not change in this range, so its lines
  hold.
- The fallback row of an image route moves from `server/index.ts:7551` to
  `:7549` (note of the settings group of batch 25). It is in the table of
  item 3.
- The Gemini enum rule of `db1507639c` (note of the tools group of batch
  25) does not touch the media tools (item 2).

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads the range `551b3a887f..3597bf62b6` (batch 26). It is
backend only. Each line number in this section is at `3597bf62b6`. The
range has the tags v0.1.200 (`a475ee0999`) and v0.1.201. No commit of the
range was given to this file.

**1. No commit changes image generation, clips, voiceovers or the image
route.** The command of item 1 of "Changes up to `551b3a887f`", run on
`551b3a887f..3597bf62b6`, gives one commit, `fc917b752e`. It matches only
because the glob `server/*image*` also matches
`server/email/inline-images.test.ts`, a test of e-mail that changes 2
lines. So each statement of sections 3.1 to 3.28 about the tools, the
routes, the providers, the caps, the cards and the image route stays true.
`IMAGE_DAILY_CAP` is still `100` (`server/image-daily-cap.ts:9`).

**2. Commits of the range that change a cited file.** None changes a fact
of this file.

- `372ee8c9fb` (#9126, in v0.1.201; the security worktree owns it). The
  owner's paired phone may now set a bot's `hidden`, `approvalMode`,
  `acknowledgeLocalAuto`, `fallback` and `mcpServers`
  (`server/request-auth.ts:678-687`, `server/routes/bot-patch.ts:135`).
  `imageModelSelection` is not in that list, so a phone gets 403 "Set on
  the computer: a bot's "imageModelSelection"." (`:140`). The check of an
  image route moves by +1 and is now `server/routes/bot-patch.ts:249-271`.
  It does not change.
- `fc7eb31a5b` and `3e5879251c` change `server/store.ts` in other places.
  `renameInstances` is now `:1647`, and it still does not move
  `imageModelSelection`. The retire of an engine still clears it
  (`:1694`). So the gap of section 3.26, point 4, holds.
- `01b5742ee3` adds `script` to the export of a routine in
  `server/team-backup.ts` (`:139-140`). The import of a bot is now
  `:189-197`. It still has no `imageModelSelection`, so a team import
  still drops the image route.
- `a02dbd270e` (#9125) adds `steerImages` to the instance list of the
  registry (`server/harness/registry.ts:738`). It is about a queued
  message with a picture, not about image generation. It is in
  [`queue-and-steer.md`](queue-and-steer.md). `nativeImageInput` of the
  same list is now `:734`. `knownSnapshot` and `lastSnapshot` do not move
  (`:431-432`, `:439`).
- `c241ac559c` adds `QODER_` to the prefixes of the bot box and keeps
  `QODER_PERSONAL_ACCESS_TOKEN` for its own engine
  (`server/bot-box/env.ts:52`, `:65-67`). The four media flags stay at
  `:30-31`.
- `server/drivers/acp/core.ts` changes the signature of
  `clientReadRoots`. The hook `toolMedia` stays on the same line (`:206`).
  `noEngineImages` stays at `:892`.
- `server/drivers/agents-catalog.ts` (`33b48293fd` and others): the image
  and clip filter is now `:928`, and the speech filter `:938`.

**3. Lines that moved in `server/index.ts`.** The table gives the place at
`3597bf62b6` of the anchors of the table of "Changes up to `551b3a887f`".
Each new line was found by its text. The cites of the older sections stay
at their stated commit.

| What | At `551b3a887f` | At `3597bf62b6` |
|---|---|---|
| `threadPersonKey`, the person of a clip notice | `:868-875` | `:872-879` |
| `turnOrigin` | `:878` | `:882` |
| The host flags of a turn: `speech`, images and clips always on | `:1801` | `:1805` |
| `turnAttachmentsByTurn` | `:2267` | `:2274` |
| `imageRouteTurnHost`, `lastSnapshot` | `:2668` | `:2676` |
| `mediaCards`, `clipNotice`, `createEngineImages`, `threadsReferencing` | `:2762` | `:2771` |
| `engineImages.land` | `:6367` | `:6357` |
| The queued send that cannot start | `:7017-7030` | `:7007-7020` |
| `acceptDirectSend` waits for the probe | `:7126-7127` | `:7116-7117` |
| `chooseImageRoute` in `beginTurn` | `:7484` | `:7474` |
| The activity row of an image route fallback | `:7549` | `:7539` |
| `markTaskDispatched` | `:8334-8335` | `:8323-8324` |
| The backup after a failed start, from the main model | `:8407-8408` | `:8396-8397` |
| The backup check `recoveryCapabilityError` | `:8425-8427` | `:8414-8416` |
| `switchTaskModel` with `rewound: true` | `:8431-8433` | `:8420-8422` |
| A room turn starts from `bot.modelSelection` | `:9485`, `:9488` | `:9481`, `:9484` |
| A room turn reads its pictures | `:9586-9594` | `:9582-9590` |
| `toolGroups` with `images` | `:11528` | `:11508` |
| `configStatus` with `imageGen` and `videoGen` | `:11547` | `:11527` |
| The kept set of the leftover sweep | `:11915` | `:11895` |
| `requireActiveInternalCapability` | `:12792-12796` | `:12749-12753` |
| The two lines after it (`botFolders`, the route chain) | `:12797-12798` | `:12754-12755` |
| `mediaCards.shows`, so a clip is not shown two times | `:13059` | `:13016` |

Only `beginTurn` calls `chooseImageRoute` (`server/index.ts:7474`). So a
room turn still ignores the image route (section 3.27, point 6).

The row "The two lines after it" had the label "`mediaToolTurn` with
`personTurn`, and the route chain" in the table of `551b3a887f`. No line
of `server/index.ts` has the name `mediaToolTurn` at `551b3a887f` or at
`3597bf62b6`, so this table names the two lines by their text.

**4. Problems of `changelog.md` section 5.** None new in this range. The
open points of section 8 stay. Point 1 (a bot moves the custom image key)
was checked again: `server/app-settings/registry-config.ts` and
`server/app-settings/registry.ts` have no diff in the range.

**5. The big test files were split.** Commit `181d94661c` (#9205) splits
`server/index.test.ts` into `server/index-2.test.ts` to
`server/index-16.test.ts`, and `server/drivers/codex.test.ts` into more
files. The test cites of sections 3.13, 5 and 6 stay at their own commits.
At `3597bf62b6` the same tests are here, found by their names:

| Test | At `26a102f16` | At `3597bf62b6` |
|---|---|---|
| A bot asks for the OpenAI image key on a secret card | `server/index.test.ts:6604-6629` | `server/index-6.test.ts:709`, the request at `:737` |
| A second request replaces the first card | `server/index.test.ts:6986-7032` | `server/index-7.test.ts:201` |
| The phone saves the key with `secretStorage=external` | `server/index.test.ts:7127-7136` | `server/index-7.test.ts:305` |
| The image status with no key, and the avatar providers | `server/index.test.ts:13427-13473` | `server/index-14.test.ts:391` |
| The download of a generated picture | `server/index.test.ts:14727-14747` | `server/index-16.test.ts:235` |
| A Codex native image, with no base64 and no provider path in the log | `server/drivers/codex.test.ts:1320-1345` | `server/drivers/codex-turns-2.test.ts:297`, `:301` |

Only the names and the first lines of these tests were read.

**6. How a bot moves the custom image key** (added in the batch 26
catch-up). It comes from finding 1 of the batch 26 store worktree. Section 3.15 and point 1 of section 8 have the fact. This item
gives the current lines and the guards of the write. No file below has a
commit in the range.

1. The setting `ai.images` is at
   `server/app-settings/registry-config.ts:75-81`. Its strict object takes
   `customUrl` (at most 2048 characters) and a `primary` or `fallback`
   slot with any provider of `IMAGE_PROVIDERS`, `custom` too (`:26`,
   `:77`). The field came with `2d5a53925f` (2026-11-13), first in
   v0.1.158.
2. Each writable setting gets the tier "safe" (`server/app-settings/registry.ts:153`).
   `ai.routing` leaves out its custom address (`registry-config.ts:62`),
   and a provider address with a saved key moves only by the person
   (`registry.ts:257`). `ai.images` has no such rule.
3. A bot writes it with the `set` action of the `app_settings` tool, on
   the route `/api/internal/app-settings` (`server/routes/app-settings.ts:5`,
   `server/app-settings/host.ts:162-193`). The guards:
   - a setting with the tier "owner-only" is refused (`:167`). `ai.images`
     does not have that tier.
   - the turn must be the owner's own. A guest turn, a Team Cloud and a
     hosted workspace are refused (`:69-70`, `:101`, `:168-171`).
   - at most 10 writes in one turn (`:19`).
   - the change applies at once. The card is marked as auto-applied and
     has Undo (`:151`, `:193`).
4. The custom key `imageGen.customApiKey` goes to
   `<customUrl>/images/generations` (`server/image-generation.ts:218-219`,
   `customImageUrl` `:302-304`) as `authorization: Bearer <key>` (`:439`).
5. So in the owner's own conversation, a bot can set `customUrl` and a
   custom slot. The next image of a person's turn then sends the saved
   custom key to that host. The URL check still refuses the metadata
   addresses and plain HTTP to a public host (section 3.14). Derived from
   the code, not tested.

The app settings plan has the same finding as P1856
([`../../plan/app-settings.md`](../../plan/app-settings.md), on `main`).
Point 1 of section 8 and P1338 of this feature's plan stay open.

Read for this section: `git log` and `git diff --stat` of the range on the
cited paths, the diffs of `372ee8c9fb` (`server/request-auth.ts`,
`server/routes/bot-patch.ts`), `01b5742ee3` (`server/team-backup.ts`),
`a02dbd270e` (`server/harness/registry.ts`) and `c241ac559c`
(`server/bot-box/env.ts`), and at `3597bf62b6` the anchors of the table.

### Notes from other groups and worktrees (checked at `3597bf62b6`)

- Batch 26 (engines `process.md:26`): engine prestart does not read
  `imageModelSelection` (`server/index.ts:1661` at `3597bf62b6`, the shape
  of a prestart). Not applied here. It is about pictures that a bot reads,
  and the engines worktree recorded it in its own plan. It agrees with
  section 3.27: only `beginTurn` reads the route.
- Batch 26 (engines `acp.md:25`, `turn-lifecycle.md:111`,
  `cross-turn.md:3`): `steerImages` (`server/harness/registry.ts:738`).
  Not image generation. Item 2 names it only for its line.
- Batch 25 (team `E-bot-look.md:71`): `server/index.ts:7551` → `:7549`.
  Already applied in batch 25. The line is now `:7539` (item 3).

## 4. The data

### 4.1 The settings (`imageGen` in `config.json`)

The fields are in [`avatars.md`](avatars.md), section 4.3. At `26a102f16`
they are at `shared/image-generation.ts:70-83` and
`server/image-generation-config.ts:12-41`. The default models are at
`shared/image-generation.ts:14-16`. The default for ModelGo is
`gpt-image-2` (`:15`). The curated model lists are at `:31-63`. Since
v0.1.194 the Gemini list adds `gemini-3.1-flash-image` and
`gemini-3-pro-image` (`:42-43`), and ModelGo offers `gpt-image-2` (`:55`).
`primary` and `fallback` take the 7 providers (`:2`).

### 4.2 The tool definitions

From `server/drivers/agents-image-tools.ts:18-55`:

| Tool | Field | Rule |
|---|---|---|
| `generate_image` | `prompt` | required, 1 to 4000 characters |
| | `aspect` | `1:1`, `16:9` or `9:16`. Square when absent |
| | `format` | only `gif` |
| | `frames` | integer 2 to 16 |
| | `frameDurationMs` | integer 20 to 2000 |
| | `provider` | `openai`, `xai`, `gemini`, `openrouter`, `higgsfield`, `custom` |
| | `references` | 1 to 4 paths, "in your working folder, or attached in this chat" (new) |
| | `save_as` | a path, 1 to 1000 characters (new) |
| `edit_image` | `prompt` | required, 1 to 4000 characters |
| | `image` | required, a path, 1 to 1000 characters |
| | `markup` | a path, 1 to 1000 characters |
| | `save_as` | a path, 1 to 1000 characters (new) |

Both tools have `additionalProperties: false`. The provider list is typed
out in the tool (`:48`), and it is not the constant `IMAGE_PROVIDERS`.
Since v0.1.194 the two lists differ: `IMAGE_PROVIDERS` and the route have
`modelgo` (`shared/image-generation.ts:2`,
`server/routes/image-tools.ts:46`), but the tool does not. The tool text
also still says "it must be their base or backup", but the route ignores
the name when the person chose a base (section 3.3, step 5). The
descriptions now say "The person sees it in the chat once made; do not
attach, describe or link it again."

`generate_video` and `generate_speech` are in section 3.21 and section
3.24. Their goldens are at
`server/drivers/agents-catalog-goldens/full.tools-list.json:1564-1634` and
`:1636-1656`.

Size in the tool list:

- In the golden lists, the profile `default` has 58 tools and 64,085
  bytes. `default+images` has 60 tools and 66,403 bytes, so the two image
  tools add 2,318 bytes (`server/drivers/agents-catalog-goldens/profiles.json:1743`).
  At `eb9059671` they added 1,947 bytes.
- The new profile `default+video` has 59 tools and 66,010 bytes, so
  `generate_video` adds 1,925 bytes (`:2032`).
- The fullest profile, `skills+shared+voice+x+team+images+hosting+video`,
  has 73 tools and 81,133 bytes (`:1953`). Each `voice` profile now has
  `generate_speech`.
- No media tool is in a bridged profile
  (`server/drivers/agents-catalog-goldens/bridged.profiles.json`).
- A test keeps each profile within 2 % of its recorded size
  (`server/drivers/agents-catalog-wire.test.ts:101`, `:532-537`).

### 4.3 The day files

`<data>/image-generation-day.json`, mode `0600`, written atomically
(`server/image-daily-cap.ts:10`, `:56`):

```json
{"day":"2026-11-05","count":2}
```

`<data>/video-generation-day.json`, the dollars of the day for clips
(`server/video-daily-cap.ts:8`, `:50`):

```json
{"day":"2026-12-02","usd":1.4}
```

`<data>/video-clip-notices.json`, the persons and providers that saw the
notice before a first paid clip (`server/host/clip-cost-notice.ts:12`,
`:43`):

```json
{"told":["<person>\n<provider name>"]}
```

### 4.4 A parked image

In memory only, in `turnAttachmentsByTurn` with the key
`<threadId>:<turnId>` (`server/index.ts:2271-2272`). Since v0.1.194 only
engine pictures and MCP tool images park:

| Field | Value |
|---|---|
| `kind` | `"image"` |
| `path` | the file in `<data>/attachments/`, from `saveImage` |
| `mime` | `image/png`, `image/jpeg`, `image/webp` or `image/gif` |
| `fromTool` | `true` for an image that an MCP tool returned. Absent for Codex |

### 4.5 The verdict of the key test

`ImageProviderTest` (`shared/image-generation.ts:19-23`):

- `{ ok: true, check: "authentication" | "models", freeTier? }`
- `{ ok: false, reason: "no_key" | "no_url" | "not_connected" | "rejected" | "unreachable" | "unexpected", status? }`
- `{ ok: false, reason: "model_missing" | "protocol_missing", model }`.
  `protocol_missing` is new: the ModelGo model exists but not on an image
  API.

`VideoProviderTest` has the same kinds: ok with `freeTier`, or `no_key`,
`rejected`, `unreachable`, `unexpected`, `model_missing`,
`protocol_missing` (`shared/video-generation.ts:34-39`).

### 4.6 Environment variables

| Variable | Use | Source |
|---|---|---|
| `OMB_OPENAI_IMAGE_KEY`, `OMB_CUSTOM_IMAGE_KEY`, `OMB_GEMINI_IMAGE_KEY` | the keys, which win over the file | `server/image-generation-config.ts:83-89`, called at `server/config.ts:718` |
| `OMB_IMAGE_GENERATION` | `"1"` lists the image tools. Always `"1"` since v0.1.194 | `server/agents-turn.ts:57` |
| `OMB_VIDEO_GENERATION` | `"1"` lists `generate_video`. Always `"1"` | `server/agents-turn.ts:58` |
| `OMB_SPEECH` | `"1"` lists `generate_speech` when a voice can speak | `server/agents-turn.ts:52` |
| `OMB_TOOLS_OFF` | the groups that the person switched off | `server/agents-turn.ts:63` |
| `OMB_FAKE_IMAGE_API_URL` | tests only: sets a custom provider | `server/image-generation.e2e.test.ts:45-46` |

The four flags may cross HTTP to the agents tool server
(`server/drivers/agents-mcp-env.ts:8-9`) and enter a bot box
(`server/bot-box/env.ts:30-31`). They are flags, not keys. The image keys
do not enter a bot box by this list (`:72`).

### 4.7 The media card of a message

`media` on a stored message (`packages/phone-protocol/src/media-card.ts:1-50`):

| Field | Value |
|---|---|
| `tool` | `generate_image`, `edit_image` or `generate_video` |
| `prompt` | the first 400 characters |
| `aspect`, `seconds`, `savedAs` | from the ask |
| `status` | `making`, `done` or `failed` |
| `model`, `width`, `height`, `seconds`, `resolution` | when done |
| `usd`, `usdEstimated` | when done. `usdEstimated` says that the price list gave the cost, not the provider |
| `attachments` | at most one, only for a `save_as` file |
| `reason` | when failed, one sentence |

### 4.8 The media models of a connection

`MediaModelChoice { provider, providerName, model, label }`, and
`ClipModelChoice` adds `seconds` and `usd` (`shared/media-models.ts:2-16`).
`GET /api/media/models` answers `{ images, videos }`
(`server/routes/media-models.ts:58-62`).

### 4.9 Bot API attachments

New in v0.1.194 (`server/bot-api-host.ts`, `shared/bot-api.ts:23-26`):

- A Bot API call can send one JPEG or PNG image of at most 5 MiB. The
  bytes must match the stated type (`server/bot-api-host.ts:34`, `:222`).
- A reply lists at most 8 attachments `{ message, index, kind, mime, name? }`
  (`:134-138`). A `generate_image` picture is one of them, because it is
  on the `attachments` of its card message. A `save_as` picture is not.
- A caller downloads one with `message_id` and `attachment_index`, only
  for the latest API reply, only when the thread is not busy
  (`:358-380`).

## 5. The UI

Nobody read the UI (`src/`) for this file. This section has only what the
server sends to the window.

1. **The status of the settings.** `configStatus` sends `imageGen:
   avatarImageStatus(cfg)` and, since v0.1.194, `videoGen:
   videoGenStatus(cfg, videoProviders)` (`server/index.ts:11549`). It goes
   in `GET /api/config` and in the `config` event (`:11628`, `:11996`). The
   comment says "Keys stay write-only" (`:11517`). The image shape, from
   `server/index.test.ts:13449-13452` (at `eb9059671`) and
   `server/avatar-image.ts:22-44`:
   `provider`, `configured`, `model`, `primary` and `fallback` (each with
   `configured`), `ready`, `maxPerTurn` (4 by default), `complexity`,
   `customUrl`, `customModel`, the booleans `openaiConfigured`,
   `xaiConfigured`, `customKeyConfigured`, `geminiConfigured`,
   `openrouterConfigured`, and now `auto` and `connections` (`:33`,
   `:43`). The clip shape: provider, model, `ready`, `auto`, connections,
   `maxPerTurn` and `dailyUsd` (`server/routes/video-settings.ts:17-28`).
2. **The switch for the tool group.** `toolGroups` always has `images`
   (`server/index.ts:11530`). No group has the clip tool.
3. **The routes** of sections 3.13 and 3.23, with their verdicts and the
   model lists.
4. **The tool results.** The texts of section 3.3 go to the model, not to
   the window.
5. **The picture.** A media card message shows it at once (section 3.20).
   An engine picture still arrives as an attachment of a message of the
   turn, after the turn ends (section 3.10). A test downloads an attachment
   with `POST /api/threads/:threadId/messages/:messageId/file`
   (`server/index.test.ts:14730-14747`).
6. **The activity feed.** `generate_image`, `edit_image`,
   `generate_video` and `generate_speech` show under the app "Team"
   (`server/activity.ts:103-106`, `:236`). The notice of a first paid clip
   is an activity line (section 3.23). An engine picture that cannot be
   attached adds an activity row (section 3.11).
7. **The usage trace.** The trace gives the icon `image` to the names
   `generate_image`, `edit_image`, `generate_video`, `image_generation`,
   `imagegen` and `create_image` (`shared/usage-trace.ts:168`).
   `generate_speech` gets no media icon. The trace has no cost or count
   for images. Cost is only for a turn and a step, from tokens (`:62`,
   `:98-99`). The cost of a clip is only on its card.
8. **Settings places.** A new place "Settings → AI → Video generation",
   Advanced only (`shared/settings-places.ts`).

## 6. The tests

| Test file | What it proves |
|---|---|
| `server/routes/image-tools.test.ts` | Base and backup, the GIF, a named provider, a provider not in the slots, not set up, the limit for each reply with parallel calls, a freed place after a 500, the person's-turn refusal, the daily cap after a restart, no turn, bad bodies, no key in an error (`:44-181`). The route: a replaced turn, an expired capability, the person's-turn refusal, another path, a cancelled call (`:183-270`) |
| `server/image-daily-cap.test.ts` | The cap of 100 (50 before `46c0940a3c`), places in progress, the file after a restart, midnight, a damaged file reads as 0 (`:11-52`) |
| `server/image-daily-cap-persistence.test.ts` | A missing data folder: the cap holds in memory, the next write saves it, a deleted file does not lower the count, midnight, a larger count from another writer (`:22-75`) |
| `server/routes/image-settings.test.ts` | The OpenRouter catalog and its fallback, the avatar preview, the key test of each provider, no custom key with no URL (`:36-142`) |
| `server/image-generation.e2e.test.ts` | A real server: the backup makes the image and it lands on the reply (`:83-113`), no tools with no provider (`:115-121`), a room line of a person (`:133-142`), a room goal is refused (`:144-160`) |
| `server/drivers/agents-tool-groups.test.ts` | Each tool in one group, the switch of a group, `generate_image` off with all groups off, the token estimate of each group within 0.8 to 1.25 times bytes / 4 (`:32-87`) |
| `server/tool-groups.e2e.test.ts` | `toolGroups` has `images`, and the tools are listed (`:36-43`) |
| `server/image-generation.test.ts` | The slots, the detail level, the GIF, the edits and the markup, the body of each provider, the backup rules, the error texts, the custom retry (`:20-345`) |
| `shared/image-generation.test.ts` | The custom URL rules and the refused addresses (`:5-25`) |
| `server/generated-image.test.ts` | Raw base64 from Codex, a wrong claimed type, bad bytes (`:8-21`) |
| `server/higgsfield-mcp.test.ts` | The job, the poll waits, the end states, three failed polls, credits and plan, links removed from reasons, the download hosts, the size limit, the cancel, the exact address (`:58-250`) |
| `server/agents-turn.test.ts` | The same tool list for each kind of turn (`:50-54`). `generate_image` stays when other groups are off (`:89-104`) |
| `server/drivers/agents-catalog-wire.test.ts` | The two tools only with the flag, and nothing else changes (`:313-319`). The byte budget (`:97`) |
| `server/drivers/codex.test.ts` | A native image becomes `assistant_image` with no provider path (`:1326-1345`). The log has no base64 (`:1320-1324`) |
| `server/config.test.ts` | Key-shaped models refused, user and password in the URL refused, `maxPerTurn` 11 refused, `fallback: null`, environment variables win, the variables are removed from a child (`:236-259`, `:887-932`, `:1760-1784`, `:2213-2224`) |
| `server/index.test.ts` | The secret card for the image key (`:6604-6629`, `:6986-7032`), the status with no key (`:13427-13473`), the download of the picture (`:14727-14744`) |

Commit `a4f3367465` added these test files. Nobody read them for this
update, except where a fact names one: `server/routes/video-tools.test.ts`,
`video-tools-direct.test.ts`, `video-tools-modelgo.test.ts`,
`server/video-generation.test.ts`, `video-generation.e2e.test.ts`,
`server/video-daily-cap.test.ts`, `server/host/media-cards.test.ts`,
`server/host/clip-cost-notice.test.ts`, `server/media-router.test.ts`,
`media-router.e2e.test.ts`, `server/modelgo-media.test.ts`,
`server/media-connections.test.ts`, `server/routes/media-models.test.ts`,
`server/routes/speech-tools.test.ts`, `server/speech-generation.e2e.test.ts`,
`server/tts/audio-length.test.ts`, `server/tool-schema-profile.test.ts`,
`server/bot-file-save.test.ts`, `server/skill-video-studio.test.ts` and
`shared/media-card.test.ts`. The line numbers of the older tests in the
table above may have moved in this range.

No test covers these:

- the Higgsfield backup after a job that ran (section 3.9)
- the tools with the flag off in `server/agents-turn.test.ts`
- `edit_image` in the two end-to-end tests
- the response size limits and bad base64 in `server/image-generation.ts`
- the parked images after a restart.

New in v0.1.198 (the image route of a turn, not image generation):
`68e42e6e61:server/image-route.test.ts:23-65` and
`68e42e6e61:server/image-route.e2e.test.ts:66-95`. No test covers a room
turn with a picture, the backup after a failed image engine, or a
renamed engine (section 3.27).

## 7. Ours compared

We have no image generation, no clips and no voiceovers. The feature is
"not planned" in [`docs/plan/README.md`](../../plan/README.md). Voice and
calls are "not planned" too. Two plan files already touch it:

- [`docs/plan/avatars.md`](../../plan/avatars.md) P720 proposes an
  `ImageProvider` trait in `bot-core`, with a `reqwest` implementation in
  `bot-desktop` or in a module that `bot-cli` connects. P712 and P713 add
  a cancel token. Since v0.1.194 the trait also needs reference images as
  input, a key resolver (the feature's own key, else the connection key)
  and a list of models for each connection.
- [`docs/comparison.md`](../../comparison.md) line 230 maps "HTTP calls to
  a provider, with a daily count on disk" to `reqwest`.

| Part | The reference project | Ours, if we build it |
|---|---|---|
| Providers and backup | `server/image-generation.ts`, `shared/image-generation.ts`, `server/higgsfield-mcp.ts`, `server/modelgo-media.ts` | `bot-core`: the `ImageProvider` trait and the backup rule as a pure function on a typed error. `bot-desktop` or `bot-cli`: the `reqwest` clients |
| Connection keys | `server/media-connections.ts` | `bot-core`, step 6: one resolver of keys, with the person's choice of which key pays |
| The router | `server/media-router.ts` | `bot-core`: a pure function of (models, ask) with dated tables. The catalog reads are I/O in `bot-desktop` or `bot-cli` |
| Settings and keys | `server/image-generation-config.ts`, `server/config.ts:718-768` | `bot-core`, step 6 (settings, atomic writes, redaction) |
| The tools | `server/drivers/agents-image-tools.ts`, `agents-video-tools.ts`, `agents-speech-tools.ts`, `server/drivers/agents-catalog.ts:895`, `:905` | Step 12: our own tools for engines as an MCP server. Three host flags |
| The route checks | `server/routes/image-tools.ts`, `server/routes/video-tools.ts` | `bot-core`: a command with typed refusals for each check of sections 3.3 and 3.21 |
| `save_as` | `server/bot-file-save.ts` | the bot folders of the store (no step yet) |
| The daily caps | `server/image-daily-cap.ts`, `server/video-daily-cap.ts` | `bot-core`: rows of the store (step 8), not separate files |
| Media cards | `server/host/media-cards.ts`, `packages/phone-protocol/src/media-card.ts` | `bot-protocol`: the card enum and its pure change function. `bot-core`: the card row and its event in one transaction |
| The clip outcome | `server/video-generation.ts:209-219` | `bot-core`: an enum with four variants. Only `Refused` frees the money |
| Parked images | `server/index.ts:2271`, `:2764`, `:6335` | `bot-core`: rows of the store with the turn, written in the transaction of the image |
| Engine pictures | `server/drivers/codex.ts:1014-1026`, `server/engine-images.ts:61-86`, `server/index.ts:6366-6382` | `bot-engine`: an item event of the driver, behind a capability flag. `bot-core`: one check for each image of a turn |
| The tool group switch | `server/drivers/agents-tool-groups.ts:16`, `:36` | Step 12, with tool selection (`tool-selection.md`) |

## 8. Where we can be better

Each point names its problem in the reference, and the theme of section 5
of [`changelog.md`](../changelog.md) where one applies.

1. **A bot can move where the custom image key goes.** Theme "A secret or
   an access right in the wrong place" (also v0.1.190, "Image endpoints
   refuse cloud metadata addresses"). `ai.images` lets a bot write
   `customUrl` with a "safe" tier (`server/app-settings/registry-config.ts:64`,
   `:77` at `551b3a887f`,
   `server/app-settings/registry.ts:153`). The key then goes to that host
   (`server/image-generation.ts:219`). No line of this rule changed in
   v0.1.194. The same files make this
   person-only for the routing endpoint and for the provider addresses
   (`registry-config.ts:55-56`, `:62` at `551b3a887f`, `registry.ts:256-257`).
   The rule is still the same at `551b3a887f` and at `3597bf62b6`. At
   `3597bf62b6` a bot can write it only in the owner's own conversation
   (batch 26 catch-up: see "Changes up to `3597bf62b6`", item 6). Better: a bot
   cannot change the address of a slot that has a saved key. The type of
   the setting leaves out the field.
2. **The parked images are only in memory.** Theme "State lost at a
   restart or a crash". Since v0.1.194 this is true only for engine
   pictures: a tool image goes on a stored card at once. The provider is
   paid and the daily cap counts the image, but after a restart no message
   shows it (`server/index.ts:2271`, `:6366-6372`). Better: one transaction writes the
   attachment row with its turn and the count of the day. At start, the
   recovery of the turn lands or removes these rows.
3. **The daily cap opens on a damaged file.** Themes "A file written over
   after a failed read" and "Usage and cost numbers corrected". A damaged
   file reads as 0, and the next image writes over it
   (`server/image-daily-cap.ts:36-40`, `:54-56`, test
   `server/image-daily-cap.test.ts:48-52`). With the count in the store
   (point 2), a read error is a typed error, and no write can follow it.
4. **A custom gateway can bill one image two times.** Theme "The same work
   done or delivered two times, or lost". The retry with `size: "auto"`
   runs after a 400 and after a 5xx (`server/image-generation.ts:461-471`).
   The page of the reference says that a 5xx "may already be made and
   billed" (`docs/image-generation.md:75`). Better: retry only on the
   answer that says the size is wrong, or let the person mark a gateway as
   "auto size only". This is a judgment call: the reference made this
   choice on purpose.
5. **Higgsfield can start the backup after its job ran.** Theme "The same
   work done or delivered two times, or lost". A credits or sign-in answer
   during the poll keeps "never started" (`server/higgsfield-mcp.ts:211`,
   `:279-283`). Better: an error after the job was sent is never "never
   started". The type of the error says the phase. Inferred from the code.
   No test shows it.
6. **The tool list changes when a key is saved.** Overtaken by v0.1.194:
   the image and clip flags are always on (`server/index.ts:1805`). The
   same problem stays for `generate_speech`, whose flag is read for each
   turn (section 3.1).
7. **Codex native images go around the checks.** Overtaken by v0.1.194
   (`1e6e057382`): an engine picture passes the person's-turn rule, the
   limit for each reply and the daily cap before it lands
   (`server/engine-images.ts:70-84`, section 3.11).
8. **The provider list of the tool is typed two times.** No release
   theme. `server/drivers/agents-image-tools.ts:48` types the list, and
   `shared/image-generation.ts:2` has the constant. In v0.1.194 the two
   lists became different: the tool has no `modelgo` (section 4.2).
   Better: one enum in `bot-protocol` makes the schema. This is a judgment
   call.
9. **The image is counted when the turn cannot take it.** Theme "Usage and
   cost numbers corrected". This is correct for the bill
   (`server/routes/image-tools.ts:196-201`), but the bot gets 409 and the
   picture is lost. Better: keep the bytes as a parked row and land them
   on the next reply. This is a judgment call.
10. **The class "never started" comes from words in the error body.**
    Theme "The same work done or delivered two times, or lost". Since
    v0.1.194 the server reads the body of a failed answer and matches it
    with regular expressions (`server/image-generation.ts:282-292`). A 403
    or 429 with the word "blocked" or "policy" stays on the base, and a
    "model missing" 400 in other words does not move on. The router tries
    up to 3 models (`server/media-router.ts:145`), so a wrong class can
    send one image to more providers. Better: each provider client maps
    its own documented codes to a typed error (plan P1509).
11. **A paid image can be lost after the call.** Theme "The same work done
    or delivered two times, or lost". With `save_as`, a failed
    `placeFile` gives 500, and the stored copy is on no card. The day
    counts the image (`server/routes/image-tools.ts:197`, `:207-219`).
    Better: the attachment row, its turn and the count of the day in one
    transaction as soon as the bytes are checked (plan P1510).
12. **A media card can stay `making`.** Themes "A turn or a wait that does
    not end" and "State lost at a restart or a crash". The card is stored
    before the call (`server/host/media-cards.ts:26-28`), and no start-up
    code ends it (section 3.20). Better: the recovery of a turn at start
    fails each card of that turn (plan P1511).
13. **A chat key or a voice key now pays for images and clips.** Theme "A
    secret or an access right in the wrong place", as an access right.
    Since v0.1.194 the OpenAI and ModelGo chat keys and the Gemini voice
    key pay for images, avatars and clips, with no question to the person
    (`server/media-connections.ts:17-23`). The comment at
    `server/config.ts:337` still says the opposite. A judgment call: the
    reference chose one key for each provider on purpose (plan P1512).
14. **The "images" switch does not stop paid clips.** Theme "A secret or
    an access right in the wrong place", as an access right.
    `generate_video` is a core tool (`server/drivers/agents-tool-groups.ts:36`).
    Only a missing key and the dollar cap stop it (plan P1517).
15. **The tool list is fitted to a byte budget by hand.** Theme "The size
    of the tool list of one turn" (v0.1.101, v0.1.120, v0.1.182,
    v0.1.184, and again in v0.1.194). Three commits of the range cut the
    words of other tools to stay under 56,000 bytes (section 3.1). Better:
    a test fails when the fullest list of an engine profile is over its
    budget (plan P1518).
16. **The dollar cap opens on a damaged file.** Themes "A file written over
    after a failed read" and "Usage and cost numbers corrected". The fault
    of point 3, again in a new file of v0.1.194
    (`server/video-daily-cap.ts:27-36`, `:48-50`) (plan P1521).
17. **"Quote first" is only words.** No exact theme. The nearest is "The
    approval model changed". The server sends a paid clip with no quote,
    and the notice before the first clip does not wait for the person
    (`server/routes/video-tools.ts:126-161`). The commit records "a bot
    asked for no questions rendered four clips and then showed the
    storyboard." (plan P1522).
18. **The clips and audio files of a turn are counted in memory.** Theme
    "State lost at a restart or a crash". The maps start at 0 after a
    restart in the middle of a turn (`server/routes/video-tools.ts:225`,
    `server/routes/speech-tools.ts:129`) (plan P1523).
19. **The tool allows lengths that no model makes.** No release theme.
    `seconds` goes to 30, but each listed model stops at 15 s
    (`server/drivers/agents-video-tools.ts:28`,
    `server/video-generation.ts:446`, `:531`). The tool says ".mp4", but
    the route takes `.webm` (`server/routes/video-tools.ts:32`) (plan P1525).
20. **The type of a clip comes from a header.** No release theme.
    `saveClip` trusts `content-type` (`server/video-generation.ts:339`),
    while the image path checks the bytes (plan P1526).

The problems of section 5 of `changelog.md` that the reference has here:

| Theme | Here | Where |
|---|---|---|
| A secret or an access right in the wrong place | Yes: points 1, 13 and 14. Point 7 is overtaken. The rest is careful: one key for each host, no body in errors, no URL fetched, no redirect, key-shaped models refused, keys removed from engine processes, the person's-turn rule | sections 3.3, 3.5, 3.14, 3.15 |
| State lost at a restart or a crash | Yes: parked engine pictures, the Higgsfield job, a card that stays `making`, the clip counts of a turn. The daily counts are on disk | sections 3.9, 3.10, 3.12 |
| Usage and cost numbers corrected | Partly: no cost record for images. A clip has its cost only on its card, and an estimate counts when the provider gives no charge. Codex images have no tool row | sections 3.11, 3.23, 5 |
| The size of the tool list of one turn | Yes: two image tools (2,318 bytes) and the clip tool (1,925 bytes) always listed, a switch for images only, a list behind `find_tool` on bridged engines, and words cut by hand to fit 56,000 bytes (point 15). The speech flag can change during a conversation | sections 3.1, 4.2 |
| The same work done or delivered two times, or lost | Yes: points 4, 5, 9, 10 and 11. The clip code is careful: a clip is never sent two times, and only a refusal frees the money | sections 3.6, 3.9, 3.3 |
| A file written over after a failed read | Yes: the two day files | sections 3.12, 3.23 |

## 9. Not verified

- How `turnOrigin` treats work handed on from a person's turn. The page of
  the reference says that such work can make an image
  (`docs/image-generation.md:27-28`). The code at `server/index.ts:12745` (`:12797` at `551b3a887f`)
  was read, but `server/peer-provenance.ts` was not.
- Whether the leftover sweep deletes a parked image file after a restart
  (`server/index.ts:11917`, `attachmentReferences` not read).
- What `settleParkedFiles` and `landTurnFiles` do in detail
  (`server/host/turn-attachments.ts` not read), and the shape of the
  attachment in the message.
- Whether `find_tool` on a bridged engine leaves out the two tools when the
  flag is off. Only the fullest bridged list was read.
- The Higgsfield backup after a job that ran: inferred from the code, with
  no test.
- Whether a terminal `failed` state of Higgsfield with a credits text
  occurs in practice.
- Whether a DNS name that points to a metadata address is refused when the
  request is sent. The URL check reads only the text.
- `withoutKeys` in `server/app-settings/registry.ts` was not read line by
  line. The strict object at `registry-config.ts:64` (`:77` at `551b3a887f`)
  has no key fields.
- What `advertisedSchema` changes in the two tool schemas. The sizes come
  from the golden output.
- What `botFileSource` (`server/pages/bundle.ts`) allows for `edit_image`.
- The value of `TOOL_GROUP_TOKENS.images` (`shared/tool-groups.ts` not read).
- Whether the cost that an engine reports includes the Codex native image.
- `CATALOG_TOOL_NAMES` has no image or clip tools
  (`server/agents-bridge-names.ts:9-11`). Whether a bridged call of them
  shows its tool name in the activity rows.
- What the window shows for a card that stays `making` after a restart.
- Whether the "Pictures" part of the system prompt changes when a key is
  saved during a conversation (`server/engine-images.ts:65-68`).
- The real shape of the ModelGo endpoints answer, and whether its public
  catalog is a stable API (`server/modelgo-media.ts:9-12`, `:212-229`).
- Whether the xAI edits endpoint takes up to five images. Only a comment
  says so (`server/image-generation.ts:175`). The route allows 4.
- The real prices of the OpenRouter clip models. They come from the live
  catalog. The test catalog `server/testing/openrouter-video-catalog.json`
  was not read.
- Whether the ModelGo price tiers give the same price as the SKU path.
- Whether `generate_video` and `generate_speech` are refused in rooms.
- Whether the system voice stops when the call stops. `synthesizeSystem`
  gets no abort signal (`server/routes/speech-tools.ts:141`).
- The text of the secure card for the Gemini key
  (`server/host/secret-cards.ts:557-560`). The locales were not read.
- Batch 26 catch-up: whether a routine or webhook turn of the owner's own
  bot passes the owner check of the `app_settings` tool
  (`server/app-settings/host.ts:101`, `turnOwner`). Only the refusal path
  was read, not `phones.turnOwner`.

**Not verified in the update to v0.1.198:**

- The tests of `b376a3cea9` were not run. Only their names were read.
- That a room turn with a picture ignores the image route. Derived from
  `68e42e6e61:server/index.ts:9486-9489`. The whole room function was not
  read.
- That the backup after a failed image engine sets a model on the thread,
  so later picture turns skip the route. Derived from
  `68e42e6e61:server/index.ts:8409-8434`. Nobody ran it.
- Whether a steered message with a picture during a turn reaches the
  engine of the route. Only `68e42e6e61:server/index.ts:7148-7151` was
  seen.
- What the callers of `startTurn` other than a direct send and a queued
  send (automations, hand-offs, coordination) do with the 409
  `image_route`. There are 16 calls of `startTurn` in
  `68e42e6e61:server/index.ts`.
- Whether the person's message is kept when the 409 comes before the
  user row is written (`68e42e6e61:server/index.ts:7486`, before `:7528`).
- Whether the usage and the spending of a picture turn are booked to the
  engine of the route. The commit text says "usage attribution". The
  booking code was not read.
