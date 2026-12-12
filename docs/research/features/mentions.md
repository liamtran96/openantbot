# Mentions: how a person or a bot names a bot with @

The feature is the row "Mentions: a picker in the composer, colours for each
bot, `@everyone` in a room" of
[`../reference-features.md`](../reference-features.md) (part 23, group 3). It
is for step 14 of [`../../plan/README.md`](../../plan/README.md). The port
goes to `bot-desktop` (the picker, the chips and the colours), `bot-core` (the
parse, who answers, the queue) and `bot-protocol` (the picks on a send).

The reference project is the local clone next to this repository, at commit
`96ff84455`. Its `HEAD` was `96ff84455` during this work, so each file was
read directly. Nobody opened its `enterprise/` directory. The product name is
replaced by `<product>` in strings and keys.

**Updated on 2026-11-30 to commit `fa1a92378`** for the range
`238f2c67e..fa1a92378`, and **on 2026-12-01 to commit `54a74441f`** (the
tag v0.1.190) for the range `fa1a92378..54a74441f`, and **on 2026-12-03
to commit `eb9059671`** (the tag v0.1.193) for the range
`b73c43d5e..eb9059671`, backend only. The sections "Changes up to …" and
each statement marked "(changed after v0.1.187)", "(changed in v0.1.190)"
or "(changed in v0.1.193)" are at those commits. The commits
`96ff84455..238f2c67e` and `54a74441f..b73c43d5e` are not read yet. They
belong to the catch-up batch.

**Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.** The
update covers only the range `eb9059671..26a102f16`, backend only. The
section "Changes up to `26a102f16` (v0.1.195)" and each statement marked
"(changed in v0.1.194)" are at that commit.

**Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198.** This
update read only the commits of the range `2bd09a761d..68e42e6e61` that
worktree `update-link-apps-198` owns, backend only: the named bot of a
room thread (`ff96b03457`), the restart hold of "Update all"
(`5cb1bf1b0d`), the loop guard (`7450bcd8f2`) and the waiting step
(`f8beda2f39`). The section "Changes up to `68e42e6e61` (v0.1.198)" and
each statement marked "(changed in v0.1.198)" are at that commit.

**Updated on 2026-12-07 at commit `68e42e6e61` (v0.1.198), batch 23.**
This update read the other commits of `26a102f16..68e42e6e61` that change
a cited file, backend only. The section "Changes up to `68e42e6e61`
(v0.1.198), batch 23" has the result. It also corrects one row of the
table of moved lines in the section "Changes up to `26a102f16`".

**Updated on 2026-12-08 to commit `741b0e8684`** (upstream `main` of
2026-12-07, after v0.1.198), batch 24, backend only. The section "Changes
up to `741b0e8684` (after v0.1.198)" has the result. It closes two items
of section 9.

**Updated on 2026-12-09 to commit `551b3a887f`** (upstream `main` of
2026-12-08, after the tag v0.1.199 `e096d48b4c`), batch 25, backend
only. The section "Changes up to `551b3a887f` (v0.1.199 and after)" has
the result. No commit of the range belongs to this feature. One commit
of another owner changes the time limit of the decision model of a room.

**Updated on 2026-12-12 to commit `3597bf62b6`** (the tag v0.1.201;
v0.1.200 is `a475ee0999`), batch 26, backend only. The section "Changes
up to `3597bf62b6` (v0.1.200 and v0.1.201)" has the result. No commit of
the range belongs to this feature. A new tag of a connected app with @
(`d60a95ba58`) and a new exception of the people-only check
(`72ec5f7865`) are in it.

Paths: a path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours, and so are `AGENTS.md`
and `NOTICE`. Every other path is in the reference project, relative to its
root. This includes `docs/verification/`, `docs/plans/` and `docs/specs/`.

What this file adds to the earlier research:

- [`bot-coordination.md`](bot-coordination.md) has rooms, the room post, the
  order of responders (its section 3.3), holds (3.6), the roster (3.18) and
  the send in a room (5.2). This file does not repeat them. It adds:
  - The exact grammar of a mention and of `@everyone` (section 3.2).
  - Bots with the same name, and the two refusal texts (3.3).
  - Person tags, `@you` and `@devs` (3.4).
  - The picker and the picks, from the click to the server (3.5, 3.6).
  - The rule that picks travel in the queue and are merged (3.11).
  - The repeat rule and the end of a chain of bot mentions (3.9).
  - A mention in a one-to-one chat (3.12) and in `post_to_room` (3.13).
  - The chips, the colours and the hints on the screen (section 5).
- **A correction to `bot-coordination.md` section 3.3, step 7.4.** That
  step says "a quoted reply (`replyToId`) to a bot's message goes to that
  bot". This is true only in a room whose responder is `auto`. The server
  sets `replyBot` only when `group.defaultResponder.kind === "auto"`
  (`server/index.ts:10616`), and `autoRoomDefault` passes every other kind
  through with no change (`server/room-routing-members.ts:17-25`). In a room
  with a lead, `everyone` or `mentions`, a quote does not choose the
  responder. The test of the quote rule uses an Auto room
  (`server/room-quoted-replies.e2e.test.ts:37-44`, `:100-107`).
  (Changed in v0.1.198.) In an Auto room there is now a second case: in a
  room thread (not the main thread), a line with no tag and no quote goes
  to the bot that the person last named alone (`server/index.ts:10577` at
  `68e42e6e61`; section "Changes up to `68e42e6e61`").
- [`chat-ui.md`](chat-ui.md) has the composer and the edit of a queued
  message. It says that an edit loses the mentions. This file adds all the
  other mention parts of the composer and the chat.
- [`queue-and-steer.md`](queue-and-steer.md) has the queue and the
  coalesce rule. This file adds what the queue does with the picks: they
  are kept in the durable row, and the merge joins them (section 3.11).

## 1. In short

When a person types `@` in the message box, a list of bots opens. The person
picks a bot, and the box gets `@Name ` with a space. The words go to the
server with the id of the picked bot. In a room (a chat with several bots),
the server reads the `@Name` tags and the ids, and starts a turn for each bot
that the line names. A line that names nobody goes to the room's default
responder. (Changed in v0.1.198.) In a room thread whose responder is
Auto, such a line goes to the bot that the person last named alone. `@everyone` in a room wakes every member. A bot can name another
bot in its reply, and that bot answers next, for at most three hops. On the
screen, each `@Name` is drawn as a chip in the colour of its bot.

The reference project keeps the words as plain text. It does not store which
bot a tag meant. It reads the text again each time: on the server to choose
who answers, and in the window to draw the chips.

Terms used in this file:

- **Mention** or **tag**: `@` followed by a name, at the start of a word.
- **Boundary**: the character before `@` that lets a tag start there: the
  start of the text, a space, or an opening mark such as `(` or `**`.
- **Continuation**: a letter, a number, a combining mark or `_` right after
  a name. It makes the tag a part of a longer word, so it is not a tag.
- **Pick**: the id of a bot that the person chose from the @ list. The
  composer keeps it apart from the text and sends it in the field
  `mentions`.
- **Ambiguous name**: a name that two or more bots of the room share, with no
  pick for it.
- **Responder**: a bot that the server starts a turn for, in answer to one
  line.
- **Default responder**: who answers a room line that names no bot. It is
  one of four kinds: a lead bot (`member`), every member (`everyone`), only
  the named bots (`mentions`), or a small model that chooses (`auto`).
- **Decision model** (decider): the small model of the `auto` kind.
- **Hop**: one step in a chain of bot mentions. The person's line is hop 0.
  A bot that a bot reply names runs at hop 1, and so on.
- **Round**: all the turns that one person's line starts in a room.
- **Hold**: a room member that the person stopped. It gets no turn until a
  mention or "resume" brings it back.
- **Person tag**: a tag that names a human: `@you`, the owner's profile
  name, or a teammate on a shared workspace (Team Cloud).
- **Chip**: the coloured span that the window draws over a tag.

## Changes up to `fa1a92378` (after v0.1.187)

Each line number in this section is at `fa1a92378` (2026-11-30). This file
was read before at `96ff84455`. The commits from `96ff84455` to `238f2c67e`
(v0.1.187) are not read yet. v0.1.188 has no tag and no release, so the
Tag of each row is "after v0.1.187". The rows give the net change of
`git diff 238f2c67e fa1a92378`. Four commits change this feature. The main
commit is `158da34ee` (#7861): a room line can tag a department.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| New shared file for the department tag. The unnamed department is "General". A department is taggable when it has a visible member. A department whose name is the name of a visible member (any case) has no tag. A department of only hidden bots has no tag | `158da34ee` | after v0.1.187 | `shared/department-mention.ts:1-2`, `:8`, `:12-25`; tests `shared/department-mention.test.ts:13-25`, `:30` | 3.1, 3.2 |
| `@<department>` reaches each member of the department, once each, in member order. The longest known name (a department or a bot) wins, so "@Design Lead" is the bot, not the Design department. "@Designers" is no tag. The boundary and the end rule are the shared ones | `158da34ee` | after v0.1.187 | `shared/department-mention.ts:27-45`; tests `shared/department-mention.test.ts:27-43` | 3.2 |
| Who answers a room line: `@everyone` (or `@all`) first, then the named bots with no ambiguous name, then the members of each tagged department. The list has no repeats, and the named bots come first. A department tag counts as a tag, so the lead and the decision model do not answer | `158da34ee` | after v0.1.187 | `server/store.ts:217-239`, `:224-228`; `server/index.ts:10667`, `:10686` (partial read); tests `server/comms.test.ts:79-91` | 3.7, 3.8 |
| The window's copy of the rule has the same change | `158da34ee` | after v0.1.187 | `src/lib/group-routing.ts:59-75`; test `src/lib/group-routing.test.ts:53-62` | 3.1, 5.5 |
| The @ list of a room has a row for each department, after `everyone` and before the members. The rows come only when the room has two or more departments. Kind label "Department", description "{count} bots in this department". A department row stores no pick | `158da34ee` | after v0.1.187 | `src/lib/mentions.ts:35-40`; `src/components/Composer.tsx:360`; `src/components/MentionMenu.tsx:47`, `:77`; `src/locales/en.json:3206-3208`; `src/lib/mention-picks.ts:12-13`; test `src/lib/mentions.test.ts:48-56` | 3.5, 5.1 |
| A department name is drawn as a chip with no colour, in the message box and in room messages, not in a one-to-one chat | `158da34ee` | after v0.1.187 | `src/components/Composer.tsx:830`; `src/components/RoomTextMessage.tsx:113`; `src/lib/mentions.ts:90` | 5.2, 5.3 |
| New shared file for `@everyone` and `@all`. `EVERYONE_TAGS = ["everyone", "all"]`. The case match is `toLowerCase`. A bot or department whose name is the tag, or a longer name that starts with it ("All Hands"), takes the tag | `24fe68460` | after v0.1.187 | `shared/everyone-mention.ts:1`, `:4`, `:6-15`, `:17-22`; tests `shared/everyone-mention.test.ts:5-31` | 3.2, 3.8, 3.17 |
| The server, the window copy and the chips read `@all` as `@everyone`. The server and the window copy give way to the names of visible members and departments | `24fe68460` | after v0.1.187 | `server/store.ts:224`; `src/lib/group-routing.ts:66`; `src/lib/mentions.ts:80`; tests `server/comms.test.ts:99-105`, `src/lib/group-routing.test.ts:82-88`, `src/lib/mentions.test.ts:62-65` | 3.2, 3.8, 5.3 |
| On the team map `@all` is a second `@everyone` tag. So it goes to the Chief alone. A bot named "All" takes it | `24fe68460` | after v0.1.187 | `src/lib/map-composer.ts:38`, `:62-76`; test `src/lib/map-composer.test.ts:34-39` | 3.8, 5.6 |
| A teammate's name that starts with "all" ("All Hands") keeps its person chip. Before, the chip check passed only bot names | `a6d353f66` | after v0.1.187 | `src/lib/mentions.ts:80`; test `src/lib/mentions.test.ts:124-129` | 5.3 |
| The viewer's own profile name that starts with "all" keeps its "you" chip | `44dcad9ed` | after v0.1.187 | `src/lib/mentions.ts:80`; test `src/lib/mentions.test.ts:130-134` | 5.3 |

The merge `b2016eced` (#7861) brings `158da34ee`. The merge `67ab5d09c`
changes no line of `src/components/Composer.tsx` that this section cites.
No commit of the range changes `docs/verification/mentions.md`.

**What did not change, and now differs from the new rule.**

1. **Holds read only bot names.** The intake gives holds the bots that the
   line names by name (`server/index.ts:4255`), not the members of a tagged
   department. So "stop @Research" holds nobody. Then `roomResponders`
   routes the line to each member of Research (`server/store.ts:227`), and
   each one starts a turn with the text "stop @Research". No check at the
   room intake drops a line that is only a stop
   (`server/routes/channels.ts:508`; `server/index.ts:10666-10671`). The
   typed stop of `server/host/person-stop.ts:69-71` runs only on the send
   to one bot (`server/index.ts:7094`, `:7149`). This is inferred from the
   code. No test covers it.
2. **A held member of a tagged department is skipped.** A department tag
   does not release it, and the round writes the held note
   (`server/index.ts:10668-10671`).
3. **Holds keep their own `@everyone` and `@all` check.** It uses
   `toLocaleLowerCase` and gives way to no name
   (`server/room-holds.ts:71-83`). For it, `holdAll` holds every member
   (`:116-119`). So "stop @All Hands" holds every member, but the routing
   reads the bot "All Hands" (`server/comms.test.ts:103-104`).
4. **The server does not give way to person names.** The chip check gives
   way to a teammate and to the viewer (`src/lib/mentions.ts:80`). The
   server check uses only the names of members and departments
   (`server/store.ts:224`). The room path does not remove person tags.
   Only the one-to-one path calls `withoutPersonTags`
   (`server/index.ts:8137`). So on a Team Cloud with a teammate "All
   Hands", "@All Hands please" shows a person chip, and every bot of the
   room answers. The window copy agrees with the server
   (`src/lib/group-routing.ts:66`). This is inferred from the code.
   This still holds in v0.1.193: the new people-only check also reads
   `@all` before it reads person names (`server/team-mentions.ts:37-41`
   at `eb9059671`).
5. **One department: no row and no chip, but a route.** `departmentChoices`
   gives nothing for a room with one department (`src/lib/mentions.ts:39`).
   `departmentMentions` has no such limit
   (`shared/department-mention.ts:29-31`). So in a room where each bot has
   no department, "@General" reaches each member, with no chip. This is
   inferred from the code. A test shows the route of "@General" in a room
   of three departments (`server/comms.test.ts:89`).
6. **"General" is English.** The tag of the unnamed department is always
   "General" (`shared/department-mention.ts:8`). The German window calls
   that department "Allgemein" (`src/locales/de.json:3306`; at `54a74441f`
   the key `teamSettings.general` is at `:3422`). "@Allgemein" reaches
   nobody.
7. **Hops.** A bot reply with `@all` or a department tag now wakes members
   (`server/index.ts:10370`). A member that spoke earlier in the round
   wakes again only for its own name (`:10368-10373`). So for it a
   department tag acts like `@everyone`.
8. **The goal lead.** In a goal, the first bot that the line tags is the
   lead (`server/index.ts:10673`, `:10666` at `54a74441f`). With `@all` or
   a department tag, that is the first member of the list. A bot named by
   its name comes first, also when the department tag comes first in the
   line (`server/store.ts:226-227`). See [`goals.md`](goals.md), section
   "Changes up to `54a74441f`".
9. **The @ list has no `all` row.** Only `everyone` (`src/components/Composer.tsx:360`).

## Changes up to `54a74441f` (v0.1.190)

This section covers `fa1a92378..54a74441f`. Each line number in this
section is at `54a74441f`. Each commit here is first in the tag v0.1.190.
The commits `96ff84455..238f2c67e` are still not read (see the header).
Each item gives the net change of `git diff fa1a92378 54a74441f`.

1. **A tagged teammate's answer shows under its own name.** In a person's
   one-to-one chat with bot A, the person tags bot B. A asks B with
   `coordinate_bots` in the mode `consult`. When B's work is done, the
   chat gets B's answer as a text row in B's name (`from: {botId, name,
   color}`), not as the folded teammate row
   (`server/tagged-answer.ts:11-22`; `server/index.ts:3915-3919`).
   1. This happens only when the request is not in a room and not nested,
      B is not A, the mode is `consult`, the work is `completed`, the host
      finds no problem, B is tagged in the text of the request among the
      peers that A can reach, and the redacted answer is not empty
      (`server/tagged-answer.ts:18-19`; `server/index.ts:3915-3917`). The
      host finds the tag again from the text at the time of the result
      (`taggedTeammates(parent.text, …)`, `server/index.ts:3917`).
   2. Each other case keeps the teammate row "{bot} replied", with the
      answer cut to 2,000 characters (`server/index.ts:3919-3932`). The
      tagged answer is not cut (`server/tagged-answer.ts:19`).
   3. The row carries the id of the person's request when the request
      owner of the thread is live, not stopped and owns this hand-off
      (`server/index.ts:3916-3918`). It also carries the files that came
      back with the consult (`handoffFiles.returnedWith`,
      `server/index.ts:3919`).
   4. The prompt part `mentions` gets one more sentence for a turn of depth
      0 that is not in a room: "When you ask a tagged teammate a question
      with consult, its answer shows in this chat under its own name: do
      not repeat it; add only what it left out, or nothing."
      (`server/tagged-answer.ts:25`; `server/index.ts:8270`).
   5. The window puts Regenerate on the last text reply of the chat's own
      bot. It skips a tagged teammate's answer, but never goes past the
      person's line. So, when only the teammate answered the latest
      request, the chat offers no Regenerate (`src/lib/turn-tail.ts:30-45`,
      used at `src/components/ChatView.tsx:783-786`).
   6. Tests: `server/tagged-answer.test.ts`;
      `server/direct-coordination.e2e.test.ts:163-180`;
      `server/comms.test.ts:479-481`, `:949-954`;
      `src/components/ChatView.team.test.ts:94`;
      `src/components/ChatView.automation.test.ts:157`. The reference
      document has the row "Tagged teammate answers"
      (`docs/verification/mentions.md:26`).

   Commits: `8f69903bb`, `b1dff201a`, `4a86e7375`, `28270a85c`,
   `e14d6b6f0`, `6d04e5f88`, `4c98d6944`. Sections: 3.12, 5.3, 6. Problems
   of `changelog.md` section 5: the prompt sentence works against "The
   same work done or delivered two times, or lost" (the asking bot does
   not repeat the answer). The answer is redacted before it is shown
   ("A secret or an access right in the wrong place").
2. **A busy member waits less in a room.** One bot can now run its turns
   in several room threads at once, up to its thread limit (1 on Starter).
   The wait of section 3.10 now starts only when the bot is busy in the
   same room thread, busy in a one-to-one thread, or when its other room
   threads fill its thread limit (`roomTurnBlocked`,
   `server/index.ts:4150-4153`). The claim is still one synchronous step,
   but it now protects the count of the limit, not one room thread for
   each bot (`claimGroupMemberBot`, `server/index.ts:4155-4160`;
   `server/room-member-lock.ts:18-22`). The last check uses the same rule
   (`server/index.ts:9524-9530`). The texts did not change. Commits:
   `8c0b3a33d`, `97b8a29b3`. Section: 3.10. Problem of section 5:
   "Busy" and races between bots.
3. **Line numbers that moved.** No rule changed.
   - The prompt part `mentions`: `server/index.ts:8270` (was `:8285` at
     `96ff84455`). The goal lead: `server/index.ts:10666`.
   - The bot name limit: `server/bot-profile.ts:44-49` (commit
     `133797902`).
   - The voice call: the spoken-name rule is
     `src/components/GroupCallView.tsx:308-314`, and the send is `:318`
     (commits `ef1152cc3`, `6a427a142`, `2b5e4c66d`).
   - The composer: the department chips are at
     `src/components/Composer.tsx:828` (was `:830` at `fa1a92378`; commits
     `ef1152cc3`, `e7d05507d`, `b59f722bc`). The keys of section 3.5 item 4
     start at `:844`, and the placeholder of section 5.5 is at `:924`.
     These two moved also in the commits that are not read yet.
   - `src/components/RoomTextMessage.tsx` has 247 lines. The colours of
     `src/styles.css` moved by 7 lines at the top (for example
     `:26-49` for the bot colours) (team UI commits).
   - The German word "Allgemein" for the unnamed department:
     `src/locales/de.json:3422` (`teamSettings.general`).

## Changes up to `eb9059671` (v0.1.193)

This section covers `b73c43d5e..eb9059671` only. Each line number in this
section is at `eb9059671`. Each commit here is first in the tag v0.1.193.
This file had its last update at `54a74441f` (v0.1.190), so the commits
`54a74441f..b73c43d5e` (v0.1.192) are not read for this file. The
commits `96ff84455..238f2c67e` are still not read (see the header). The
update reads the backend only (`MEMORY.md`, 2026-12-02): the window side
of these commits (the @ list, the chips, the thread owner menu) is not
read. Each item gives the net change of the range.

Terms of this section:

- **Team Cloud**: one server that several people of a team share. Most of
  the changes here run only there (`CLOUD_TEAM`).
- **People-only line**: a line of a person that tags one or more people
  (teammates), or a department that has people, and tags no bot and not
  `@everyone`.
- **Department people**: a list of people for each named department. An
  owner, an admin or a Lead of the department edits it. On a Team Cloud the
  list also gives access to the bots of the department (commits
  `a2a929da57`, `81bd2fee98`).

1. **A people-only line in a room starts no turn (Team Cloud).** Before,
   a line that tagged only a teammate went to the default responder of the
   room. Now `startGroupTurn` stores the line and returns with no turn and
   no line that says so (`server/index.ts:10671-10673`). (Changed in
   v0.1.194: the line now gets a reach note with the people it reached and
   no bots, `server/index.ts:10666` at `26a102f16`; see the section
   "Changes up to `26a102f16`", item 1.)
   1. The check runs only for a room that is not a bot-to-bot channel, in
      the mode chat, with no pointed page (`server/index.ts:10672`).
   2. The line is not people-only when any of these is true
      (`server/team-mentions.ts:26-52`):
      - it names a bot of the room, by name or by pick (`:36`; the count
        comes from `roomResponders` with the kind `mentions`,
        `server/index.ts:10671`, `:10672`);
      - it tags `@everyone` or `@all`. The check gives way to the names of
        room members and their departments only, not to person names
        (`server/team-mentions.ts:37-41`);
      - it tags any bot of the place that is not hidden, also a bot that is
        not in the room, after the person tags are removed, or it picks
        such a bot by id (`:42`, `:11-23`). So "@Ben @Scout", where Scout is
        not in the room, goes to the default responder.
   3. Then the line is people-only when it tags a teammate
      (`shared/person-only-mention.ts:6-24`), or a department whose
      people list is not empty (`server/team-mentions.ts:49-51`). So
      "@Legal" in a room with no Legal bot, where Legal has people, starts
      no turn (test `server/team-mentions.test.ts:75`).
   4. A queued group of lines is people-only only when each line is
      (`server/team-mentions.ts:54-79`; test
      `server/team-mentions.test.ts:53`). Else the merged turn runs with
      all the text (section 3.11).
   5. Away from a Team Cloud the check is always false: the list of people
      is empty (`server/host/team-owners.ts:29`;
      `shared/person-only-mention.ts:16`), and the departments are `{}`
      (`server/index.ts:10672`).
   6. The check comes after the held-member step. When the lead is held, a
      people-only line is kept for the lead (`server/index.ts:10656`,
      `noteHeldSkip` at `:4223-4241`). So the lead can get the line when it
      is released. The room line has no `peopleOnly` mark. This is inferred
      from the code. No test covers it.

   Commits: `6a6b2e588c` (the check), `1ac2220a4c` (any visible bot, the
   queued group). Sections: 3.7, 3.8. Tests:
   `server/team-mentions.test.ts:15`, `:26`, `:53`, `:75`.
2. **A people-only line in a shared bot chat starts no turn (Team
   Cloud).** The send route stores the line with `peopleOnly: true` and
   answers 202 with no turn (`server/routes/bot-messages.ts:345-357`).
   1. Not for a guarded send, a widget press, an app message or a pointed
      send (`:345`). The check comes after the access checks and after the
      inbox reply and the typed card answer (`:303-320`).
   2. A resend with the same `sendId` and text gives the first line. Other
      text gives 409 "sendId already belongs to another message"
      (`:346-350`; test `server/routes/bot-messages.test.ts:939`).
   3. The line does not go into the queue and does not steer, also when
      the bot is busy. This is read from the code (`:345-357`).
   4. The line is not people-only when the chat is the person's own
      default bot, or a private chat, or the line names this bot or any
      bot of the place that is not hidden
      (`server/team-mentions.ts:82-107`, the rules at `:92-97`).
   5. A private chat is one that `teamHost.privateTo` gives to a person
      and that has no share readers (`server/index.ts:11900`). In
      `6a6b2e588c` the test was the flag `private` of the task. The commit
      text of `6f31ee137f` says that a member's chat never sets that flag.
      So for one day a member's own chat did not wake its bot when the
      member tagged a teammate. No tag has that fault.
   6. A tracked request does not take a `peopleOnly` line as its source
      (`server/index.ts:4549`; the field
      `packages/phone-protocol/src/wire.ts:538`, "must not shadow an
      in-flight bot request"). Without this, a people-only line after a
      request stopped the request from settling. This is inferred from the
      code (`server/index.ts:4541-4557`). It came in `6a6b2e588c` and went
      in `1ac2220a4c`. No tag has it.

   Commits: `6a6b2e588c`, `6f31ee137f`, `1ac2220a4c`. Sections: 3.12, 4.1.
   Tests: `server/team-mentions.test.ts:86`;
   `server/cloud-team-inbox.e2e.test.ts:243-257` (the bot stays idle).
3. **`@<department>` reaches the department's people.** A person's line
   that tags a department puts one line into the inbox of each person of
   that department who has not left and who can see the conversation
   (`server/host/team-messages.ts:269-285`). The title is "{writer}
   mentioned @{department} in {place}" (`:282`). The text is the line, cut
   to 280 characters (`:271`). Test
   `server/host/team-messages-department.test.ts:15`.
   1. The department names here are the keys of the people lists
      (`server/index.ts:2762`, `departmentMembers`). They compete with the
      names of every bot of the place that is not hidden
      (`shared/department-mention.ts:29-51`; `server/host/team-messages.ts:272`).
      The room route uses another rule: the departments of the room's
      members, which compete with the room's member names
      (`shared/department-mention.ts:55-71`).
   2. The people route refuses the unnamed department ("Choose a named
      department", `server/routes/sidebar-sections.ts:107`). So "@General"
      reaches the bots of the room and no person. This is inferred from the
      code.
   3. A bot's reply that tags a department tells no person. The bot path
      reads only teammate tags, and department names do not compete there
      (`server/host/team-messages.ts:305`).
   4. One person gets one line for one person's line, also when the line
      tags the person and their department (`:254`, `:260-261`, `:277-278`).
      The writer gets no line (`:254`).

   Commits: `6a6b2e588c`, `d374e7956f`. Sections: 3.4, 3.15.
4. **Department names win over a shorter first name.** In a person's line,
   the names of the departments now compete with the teammate tags, as the
   bot names did (`server/host/team-messages.ts:255-258`). So "@Ben
   Operations" is the department "Ben Operations", not the teammate Ben.
   Before, Ben got the line, and when Ben could not see the conversation
   Ben got it as "Message from {writer}" with the excerpt (`:262-266`, not
   changed). Test `server/host/team-messages-department.test.ts:59`. The
   first-name match was in `b73c43d5e` (v0.1.192). Commit `d374e7956f`.
   Section 3.4. Problem of `changelog.md` section 5: "A secret or an access
   right in the wrong place".
5. **A confined conversation tags nobody's inbox.** `personWrote` now
   returns before any delivery when the conversation is confined
   (`server/host/team-messages.ts:250`), as the comment of the contract
   says (`:67`). The bot path had this check already (`:297`). A confined
   conversation is one that an outside guest drives (`cloudGuestDriven`,
   `server/index.ts:2762`). Whether such a conversation exists on a Team
   Cloud was not read. Test
   `server/host/team-messages-department.test.ts:47`. Commit `1ac2220a4c`.
   Section 3.4.
6. **A room thread has an owner.** `PATCH` of a room thread accepts
   `owner`, an object `{id, name, email}` or `null`
   (`server/routes/channels.ts:278`, `:287-311`, `:328`). The id is cut to
   128 characters, the name to 120 and the email to 254 (`:301-303`).
   1. On a Team Cloud the owner must be a person of the team who has not
      left, else 400 "unknown thread owner" (`:305-306`;
      `server/index.ts:12043`; `server/team-mentions.ts:110-124`). The name
      is the known name when it has no "@", then the sent name when it has
      no "@", then the part of the email before "@" (`:120-122`, commit
      `de085d4a4c`).
   2. Away from a Team Cloud, any id with a name is stored with no check
      (`server/routes/channels.ts:305`).
   3. A caller who cannot see the thread gets 404 for each change of the
      thread (`:281`, commit `1ac2220a4c`).
   4. The owner is stored on the thread (`server/store.ts:986`;
      `packages/phone-protocol/src/room-threads.ts:14`). No
      notice goes to the owner. This is read from the route only.

   Commits: `6a6b2e588c`, `de085d4a4c`, `1ac2220a4c`. It is not a mention
   rule. [`threads.md`](threads.md) owns the room threads.
7. **The bots that a one-to-one turn names can come from a linked
   department.** When an admin turns on the coordination between
   departments, `personalReach.listed` also lists each bot of a linked
   department (`server/host/personal-reach.ts:55-56`;
   `server/index.ts:3688`). A personal bot and a hidden bot are never in it
   (`packages/phone-protocol/src/departments.ts:181-193`). The "named
   teammates" part (`server/index.ts:8122`, `:8129`, `:8266`) and the tagged
   answer (`:3914`) use this list. Since `81bd2fee98` the reach rule
   compares audiences that include the department's people
   (`server/peer-roster.ts:138`, `:202`). Commits `a2a929da57`,
   `81bd2fee98`. Section 3.12. [`bot-coordination.md`](bot-coordination.md)
   owns the reach.
8. **Line numbers that moved.** No rule changed.
   - `server/send-idempotency.ts`: the fingerprint is `:80-82` and the
     send with no key is `:60` (commit `c08ab31bbb` added 12 lines at the
     top). The fingerprint still has no picks.
   - `server/routes/channels.ts`: the intake moved by 28 lines. For
     example, the 400 for bad picks is `:455` (it was `:427` at
     `b73c43d5e`), and the same-name refusal is `:533-534`. The lines of
     sections 3.3, 3.6 and 3.11 are at `96ff84455` and are older still.
   - `server/routes/groups.ts`: the check of a hidden member at room
     create is `:55-56`, and the folder of the room setup is `:131-141`
     (commit `a2a929da57` added the default and cross-department routes at
     `:62-116`).
   - `server/index.ts`: the prompt part `mentions` is `:8266`. The goal
     lead is `:10659`. The tagged answer is `:3914`. `taggedTeammates` is
     `:7397-7399`.

Checked, with no change of a fact of this file: `shared/room-mentions.ts`,
`shared/person-mention.ts`, `shared/everyone-mention.ts`,
`server/room-holds.ts` and `server/same-name-mentions.ts` have no commit
in the range. `shared/department-mention.ts` got
`mentionedDepartmentNames` (`:27-51`). `departmentMentions` and
`taggableDepartments` did not change (`:10-25`, `:53-71`).

Problems of `changelog.md` section 5 in this range:

- "A secret or an access right in the wrong place": fixed for the inbox
  of a confined conversation (item 5) and for the department name that a
  first name took (item 4). The first-name fault is in v0.1.190 and
  v0.1.192 (`158da34ee` added the room department tag). No release text
  was read.
- "A turn or a wait that does not end": a people-only line hid a tracked
  request (item 2.6). It came and went inside the range.
- Section 6: `81bd2fee98` removed the one-time copy of the department
  people onto each bot that `a2a929da57` added on the same day. The list
  now gives the access at each check (`server/department-access.ts:1-9`).

**What did not change, and now differs from the new rule.**

1. **Two readers of a department tag.** The room route reads the
   departments of the room's bots (`shared/department-mention.ts:55-71`).
   The inbox and the people-only check read the departments of the people
   lists (`:29-51`). A department name that is also the name of a bot
   elsewhere in the place reaches the room's bots, but not the people
   (`:34-36`). This is inferred from the code.
2. **A bot's reply and a person's line read a tag in two ways.** A person's
   "@Ben Operations" is the department (item 4). A bot's reply with the
   same words is Ben (`server/host/team-messages.ts:305`).
3. **Item 4 of the list after v0.1.187 still holds.** With a teammate named
   "All Hands", "@All Hands please" in a room is `@all` for the route
   (`server/store.ts:224`) and for the people-only check
   (`server/team-mentions.ts:37-41`). Every bot of the room answers.

## Changes up to `26a102f16` (v0.1.195)

This section covers `eb9059671..26a102f16` only, backend only (`MEMORY.md`,
2026-12-02). Each line number in this section is at `26a102f16` (the tag
v0.1.195, 2026-12-04). One reader read the commit `f14e7def1e` in full,
and the range diff of the other cited files. Each change below is first in
the tag v0.1.194. Most changes run only on a Team Cloud. The window side
(the reach note under a line, the answer box, the @ picker in three parts)
is not read.

The release note of v0.1.194 says: "Answering a mention from the Inbox
posts your answer in that thread. Under a line where you tagged people, a
quiet note says who it reached and who can't see the thread." And:
"Everyone means everyone. The team's Everyone group seats only bots the
whole team can see."

1. **A tagged line says whom it reached (Team Cloud).**
   1. A person's line that tags a teammate or a department now records
      whom it reached: the people whose inbox got it, and the tagged
      people or departments who cannot see the thread
      (`server/host/team-messages.ts:271-326`).
   2. A department counts as "cannot see" only when each listed person of
      it, other than the writer, cannot see the thread (`:308-320`). Before,
      such a person was left out with no sign.
   3. The record waits in a map in memory, at most 200 lines, until the
      room chooses who answers (`:267-268`, `:323-325`). Then `noteReach`
      adds the field `reach: { people, bots, unseen }` to the line
      (`:367-372`; `packages/phone-protocol/src/wire.ts:588`). `bots` are
      the bots that the room woke.
   4. `startGroupTurn` calls `noteReach` at four places: a people-only line
      (with no bots), a line with no responder, the responders of a direct
      round, and the round that the decision model chose
      (`server/index.ts:10666`, `:10685`, `:10711`, `:10744`).
   5. The store calls its listeners in the same tick as the write
      (`server/store.ts:760-765`), and the listener of a person's line is
      `personWrote` (`server/host/team-messages.ts:402-405`). So three of
      the four calls write the note in the tick of the line. The call after
      the decision model waits for that model (`server/index.ts:10735-10744`).
      A restart during that wait loses the note. In a queued group of lines
      only the last line gets `noteReach`. Each earlier line of the group
      gets no note, and its entry stays until 200 newer lines push it out
      (`server/index.ts:10590-10603`, `:10605`).
   6. The record is made only in a room, and only for a line of a known
      teammate (`server/host/team-messages.ts:323`).

2. **A room with no bot passes mentions on (Team Cloud).** The place of a
   line was the bot that owns the thread. A room that seats no bot has no
   such bot, so a mention there reached nobody. Now `spotOf` uses the room
   itself (`server/host/team-messages.ts:259-265`). The room "Everyone"
   can be such a room (item 4).

3. **An answer from the Inbox posts in the room thread (Team Cloud).**
   1. A person who answers a mention line in their inbox now also posts
      the answer as their own line in the room thread where the mention was
      (`server/host/person-inbox.ts:393-399`). The line quotes the message
      of the mention when that message is still in the thread. The room is
      marked unread.
   2. Only a person's typed answer does this. An answer that a bot or the
      person's assistant passed on never posts in the room
      (`server/host/person-inbox.ts:369`, `:393`;
      `server/host/team-messages.ts:427`).
   3. The person must be able to post in the thread: see it, and have at
      least "chat" on each bot of the room that they see
      (`server/host/team-messages.ts:114-119`;
      `server/host/person-inbox.ts:226-232`). A line for a bot needs only
      "see".
   4. The answer box says where the answer goes: `replyIn` (the thread
      title), or `replyPrivate` when the person cannot post there and only
      the sender gets the answer (`server/host/person-inbox.ts:417-422`,
      `:549`; `packages/phone-protocol/src/inbox.ts:65`, `:67`).
   5. The room line is written before the delivery to the asker's inbox.
      If that delivery fails, the route gives 409 and the line stays in the
      room (`server/host/person-inbox.ts:396`, `:400-404`). The person's
      own thread shows "not passed" (`server/host/team-messages.ts:428`).
      The inbox line is still not marked answered. A resend with the same
      send id returns the first line (`:422-423`), but an answer that the
      person writes again posts a second line in the room.
   6. The code writes the line with `store.appendMessage` only. It calls no
      `startGroupTurn`, so the line starts no bot turn (inferred, section
      9).

4. **"Everyone" seats only the bots that everyone sees (Team Cloud).**
   1. `ensureTeamDefaultGroup` now seats only bots whose audience is
      "everyone". With more than 8 such bots it seats the Chiefs of each
      department, else the first two (`server/default-groups.ts:111-120`).
      A room with no such bot is a room for people only, with the default
      responder `mentions`.
   2. A security invariant: a room "Everyone" that an older server narrowed
      (an audience floor, or a room of two departments with no bot that
      everyone sees) is never widened. The server renames it
      "<name> (earlier)", takes away its default mark, and opens a new
      "Everyone" (`server/default-groups.ts:122-126`, `:130-143`).
   3. A room "Everyone" with no member bot is visible to everyone
      (`server/bot-visibility.ts:290`).
   4. When a bot of "Everyone" gets a narrower audience, the server
      updates "Everyone", and that bot leaves it (`server/index.ts:4482`;
      `server/default-groups.ts:145-148`). At start the server syncs the
      default rooms once (`server/index.ts:14953`).
   5. A line in a room with no member bot does not get the line "no active
      member" (`server/index.ts:10673`).
   6. A department's own room now opens only for the owner, an admin or a
      person on the list of that department, and never for a person who
      only sees one bot of it (`server/department-access.ts:87-91`;
      `server/routes/groups.ts:73`).

5. **A line to a teammate in a working board thread (Team Cloud).** A
   person's line in a thread whose item a bot holds goes to that bot when
   it names the bot, or when it tags no teammate. A line that tags a
   teammate and not the bot does not go to the bot
   (`server/board/wiring.ts:56-59`; `server/team-mentions.ts:12-14`). See
   [`team-board.md`](team-board.md).

6. **A refused hand-off shows in the conversation (Team Cloud).** When
   `coordinate_bots` refuses a teammate that the bot may not reach, the
   conversation gets a row "refused" with the name of that bot
   (`server/host/refused-handoffs.ts:57-61`;
   `server/host/handoff-sent.ts:49-56`; `server/index.ts:2767`). Under
   department coordination a Chief now reaches a bot of its own
   department (`packages/phone-protocol/src/departments.ts:200-202`).

7. **Smaller changes.**
   - The transcript search of past mentions takes the answer of its worker
     when the worker exits, not when it posts. The worker closes
     `messages.db` after it posts (`server/host/transcript-mentions.ts:33-50`,
     commit `44a070fd18`).
   - A queued room line answers with its queue time `at`
     (`server/channel-queue.ts:94`; `server/routes/channels.ts:524`,
     `:566`, commit `8c372723c1`).

8. **The text of a delegated turn.** The posted answer is the person's own
   typed text, and the reach note holds names only. No change here builds
   the text of a turn for another bot from model output.

9. **Lines that moved** (from `eb9059671`). `server/index.ts` lost 2 lines
   before line 4000 and 7 before line 10650. `server/team-mentions.ts`
   gained 5 lines at its top.

   | Cite at `eb9059671` | Line at `26a102f16` |
   |---|---|
   | `server/index.ts:10656`, `:10659`, `:10671-10673` | `:10649`, `:10652`, `:10664-10666` |
   | `server/index.ts:4223-4241`, `:4541-4557`, `:4549` | `:4221-4239`, `:4539-4555`, `:4547` |
   | `server/index.ts:2762`, `:3688`, `:3914` | `:2763`, `:3686`, `:3912` |
   | `server/index.ts:7397-7399`, `:8122`, `:8129`, `:8266` | `:7390-7392`, `:8115`, `:8122`, `:8259` |
   | `server/index.ts:11900`, `:12043` | `:11898`, `:12041` |
   | `server/index.ts:10848-10851`, `:10861` (in other sections, "at `eb9059671`") | `:10841-10844`, `:10854` |
   | `server/team-mentions.ts:11-23`, `:26-52`, `:54-79`, `:82-107`, `:110-124` | `:16-28`, `:31-57`, `:59-84`, `:87-112`, `:115-129` |
   | `server/host/team-messages.ts:67`, `:250`, `:254`, `:255-258` | `:69`, `:274`, `:278`, `:281-284` |
   | `server/host/team-messages.ts:260-261`, `:269-285`, `:297`, `:305` | `:287-288`, `:298-321`, `:382`, `:390` |
   | `server/host/team-messages.ts:262-266` (the delivery to a tagged person) | `:289-296`, code changed: it now also records whom it reached |
   | `server/host/team-messages.ts:271`, `:272` | `:300`, `:301` |
   | `server/host/team-messages.ts:277-278`, `:282` (the department filter and its delivery) | `:308-312`, `:316`, code changed: it now counts the listed people who cannot see the thread |
   | `server/routes/channels.ts:278`, `:281`, `:287-311`, `:328` | `:289`, `:292`, `:298-324`, `:339` |
   | `server/routes/channels.ts:427`, `:455`, `:533-534` | `:440`, `:468`, `:546-547` |
   | `server/routes/groups.ts:55-56`, `:62-116`, `:131-141` | `:57-58`, `:64-118`, `:133-143` |
   | `packages/phone-protocol/src/departments.ts:181-193`; `packages/phone-protocol/src/wire.ts:538` | `:193-207`; `:540` |
   | `server/host/personal-reach.ts:55-56`; `server/peer-roster.ts:202`; `server/routes/sidebar-sections.ts:107` | `:65-66`; `:233`; `:109` |

**Lines that moved in the engine and settings files.** The reader of
the engine files mapped each line of these files that this file cites,
from `eb9059671` to `26a102f16`. It used `git diff` and checked each
line that did not change by its text. Use the new line only where the
citation was at `eb9059671`. A citation at an older commit stays
correct for that commit.

| File | At `eb9059671` | At `26a102f16` |
|---|---|---|
| `server/routes/sidebar-sections.ts` | `:107` | `:109` |
| `server/system-prompt.ts` | `:336-341` | `:336-345` (wrong, see below) |

Correction (batch 23): the cite `server/system-prompt.ts:336-341` was at
`96ff84455`, not at `eb9059671`. `mentionPrompt` is at `:353` at
`eb9059671` and at `:357` at `26a102f16` and `68e42e6e61`. The file did
not change from `26a102f16` to `68e42e6e61`. Only its test calls it
(`server/system-prompt.test.ts:19`, `:125`, `:344-346`).

## Changes up to `68e42e6e61` (v0.1.198)

This section covers only the owned commits of `2bd09a761d..68e42e6e61`,
backend only (`MEMORY.md`, 2026-12-02). Each line number in this section
is at `68e42e6e61` (the tag v0.1.198, 2026-12-06). Each change below is
first in v0.1.198. The parse files did not change from `26a102f16`:
`shared/room-mentions.ts`, `shared/everyone-mention.ts`,
`shared/department-mention.ts`, `shared/person-mention.ts`,
`server/team-mentions.ts`, `server/host/team-messages.ts`,
`server/room-holds.ts`, `server/same-name-mentions.ts` and
`server/channel-queue.ts` have no diff. `roomResponders` is still at
`server/store.ts:217`.

The release note text of v0.1.198 was not read. The commit text of
`ff96b03457` says: "On Auto, a room thread's follow-ups went to whichever
bot spoke last, so a teammate the named bot handed work to took the
thread over."

Terms of this section:

- **Room thread**: a thread of a room other than its main thread (a task
  of the room). `threadId !== group.threadId` in the code.
- **Routable member**: a member that is not hidden, not held in the room,
  not under a global hold, and not in a place that is gone
  (`server/room-routing-members.ts:3-15`).

1. **The bot that the person named alone keeps an Auto room thread.**
   1. `lastAddressedBot(history, routableMembers, named)` walks the thread
      from its newest line back (`server/room-routing-members.ts:27-42`).
      It skips each line that is not a person's text line (`role "user"`,
      `kind "text"`, not empty) (`:36`).
   2. A line that names exactly one bot gives that bot, if it is routable
      (`:37-38`). A line that names two or more bots gives nothing, and
      the walk stops (`:39`). With no such line, it gives nothing (`:41`).
   3. `startGroupTurn` calls it only when all of these are true: the room
      is not a one-to-one room, the mode is chat, the default responder is
      `auto`, the line has no reply target, and the thread is a room
      thread (`server/index.ts:10577`). The history is the thread before
      the new line is stored (`:10576`).
   4. `named` is `roomResponders(line, routableMembers, {kind: "mentions"})`
      with no picks (`:10577`). The stored lines have no picks (section
      4.1).
   5. When it gives a bot, that bot is `replyBot`. Then the decision model
      does not run (`autoCandidate` is false, `:10578`), and
      `autoRoomDefault` makes that bot the lead (`:10645`;
      `server/room-routing-members.ts:22-24`). A tag in the new line still
      wins, because `roomResponders` reads the tags first, and the
      decision model runs only for a line with no tag (`:10666`).
   6. Before, such a line went to the decision model when it was ready,
      else to the fallback bot, else to the first member
      (`server/room-routing-members.ts:23`).
   7. The main thread of a room did not change.
   8. Test: `server/room-routing-members.test.ts:26-40`.

   **Edge cases, inferred from the code. No test covers them.**

   - `named` reads only the routable members. So a line that names only a
     held, hidden or unreachable bot names nobody for this walk, and the
     walk goes on to an older line. Example: "@B …", then "@A …", then
     "stop @A …", then a line with no tag. A is held, so the last line goes
     to B, not to Auto. The unit test passes a `named` that sees every
     member (`server/room-routing-members.test.ts:28`), so its last case
     (`:39`) gives nothing, where the production path goes on walking.
   - A line where the person picked one of two bots with the same name
     names nobody for this walk, because the stored line has no pick and
     `roomResponders` drops an ambiguous name. The walk goes on.
   - `@everyone`, `@all` or a department with two or more members in the
     last tagged line gives nothing, so the thread stays Auto.
   - Each person's line counts: another person on a Team Cloud, and a line
     of a program that the server stamps `via: "api"`
     (`server/routes/channels.ts:497-498`; `server/index.ts:10617-10628`).
   - The walk reads the thread from the end until it finds a tagged line.
     In a room thread with no tagged line, each line with no tag reads the
     whole thread in one synchronous step.

   Commit `ff96b03457`. Sections 3.7, 6. Problem of `changelog.md`
   section 5: "Busy" and races between bots (a teammate took the thread
   over). The window part (at most six faces in the room header) is not
   read.

2. **While an update holds the restart, a room line and a new room thread
   are refused.** See [`headless-server.md`](headless-server.md) for the
   hold. These are the mention parts:
   1. `startGroupTurn` throws status 409 with the code `restarting` and the
      text "<product> is restarting to update. Send this again in a few
      minutes." (`server/index.ts:10557`; `server/restart-hold.ts:8`,
      `:79-81`). The line is not stored and not queued (test
      `server/room-restart-hold.e2e.test.ts:36-39`).
   2. A new room thread gets the same 409 before it is made
      (`server/routes/channels.ts:213-214`; test
      `server/room-restart-hold.e2e.test.ts:42-44`).
   3. A member turn of a round that starts during the hold returns with
      the same text as a dispatch error (`server/index.ts:9458-9461`).
   4. The intake applies the holds of the line before it calls
      `startGroupTurn` (`server/routes/channels.ts:553`, `:572`). So during
      the restart hold, "stop @A" holds A, and "@A" releases A, while the
      line itself gets 409 and is not stored. This is inferred from the
      order of the code. No test covers it.
   5. The board reply of the line is not resumed when `startGroupTurn`
      throws (`server/routes/channels.ts:554`, `:572-573`). The board item
      stays in the state "needs a person" until the person sends again
      (`server/board/wiring.ts:192-194`). This is inferred.

   Commit `5cb1bf1b0d`. Section 3.6.

3. **No change for this file:** `7450bcd8f2` (the loop guard, see
   [`turn-limits.md`](turn-limits.md)) and `f8beda2f39` (the waiting step
   of the window).

4. **Lines that moved** (from `26a102f16`). Near the cites below,
   `server/index.ts` moved by one line down in v0.1.196 or v0.1.197, then
   by two lines up in v0.1.198, so the net move is one line up.
   `server/routes/channels.ts` gained 4 lines at 61-62 and 213-214 (the
   restart check).

   | Cite at `26a102f16` | Line at `68e42e6e61` |
   |---|---|
   | `server/index.ts:10578` (`replyBot`), `:10579` (`autoCandidate`) | `:10577`, `:10578` |
   | `server/index.ts:10666`, `:10685`, `:10711`, `:10744` (the four `noteReach` calls) | `:10665`, `:10684`, `:10710`, `:10743` |
   | `server/index.ts:9376` (`MAX_GROUP_HOPS`) | `:9375` |
   | `server/index.ts:4221` (`noteHeldSkip`) | `:4221` (no change) |
   | `server/routes/channels.ts:440`, `:468`, `:546-547` | `:444`, `:472`, `:550-551` |
   | `server/routes/channels.ts:289`, `:292`, `:298-324`, `:339` (the thread owner) | `:293`, `:296`, `:302-328`, `:343` |
   | `server/room-routing-members.ts:17-25` (`autoRoomDefault`) | `:17-25` (no change); the file has 42 lines |

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section covers the commits of `26a102f16..2bd09a761d` (v0.1.196 and
v0.1.197) and `2bd09a761d..68e42e6e61` (v0.1.198) that change a file
that this file cites. It is backend only (`MEMORY.md`, 2026-12-02). Each
line number in this section is at `68e42e6e61`, unless a commit is
named.

What the update left out:

- `f9b3325ee9` and `fc4d15f3ee` are copies of `26a102f16a` and
  `43bbe29000` (same patch id). An earlier tag has them.
- `5cb1bf1b0d`, `ff96b03457` and `f8beda2f39` are in the section
  "Changes up to `68e42e6e61` (v0.1.198)". `84b22a70e8` is a copy.
- These commits change only the window or the locale files:
  `43859390f0`, `31a2ba8653`, `553b074059`, `e2453c0b6f`, `68e42e6e61`,
  `53ef772f5a`, `339aad71f2`, `29501fc6a8`, `46467d4799`, `ccd80cfe6c`.

The update used `git log -L` on each range of `server/index.ts` that
this file cites. Only these commits touched those ranges:

| Range at `68e42e6e61` | What it holds | Commits |
|---|---|---|
| `:10547-10880` | `startGroupTurn` and the drain | `5cb1bf1b0d`, `ff96b03457` only |
| `:10330-10420` | the hops | none |
| `:9375-9612` | the member turn | `5cb1bf1b0d`, `2bd1249da9`, `5f0a5df70d` |
| `:4146-4370` | the claim, the holds, `noteHeldSkip` (`:4221`), the wait | none |
| `:7390-7392` | `taggedTeammates` | none |
| `:8110-8310` | the one-to-one prompt (tags `:8258`, `mentionTurn` `:8302`) | `2bd1249da9`, `6a5d8a1370`, `5f0a5df70d`, `b1eed9b1cb`, none in the tag code |
| `:13705-13810` | `post_to_room` | none |
| `:3905-3925` | the tagged answer | `6a5d8a1370` |

1. **Each bot's secrets are masked by the bot that wrote the text**
   (`6a5d8a1370`, first in v0.1.198).
   - `redactSecretsInText(text, botId?)` now takes a bot id
     (`shared/redact.ts:159`). With no bot id, it masks every held value.
     With a bot id, it masks only the values of that bot and of the bots
     that share its browser (`scrubHeldSecrets`, `:150-157`).
   - The teammate row redacts the answer with the teammate's id:
     `redactSecretsInText(child.result.trim(), child.botId)`, then cuts it
     to 2,000 characters (`server/index.ts:3922`).
   - The tagged answer row still redacts with no bot id
     (`server/tagged-answer.ts:19`). So it masks the held values of every
     bot. The file did not change.
   - `store.appendMessage` redacts each bot line again with the id of the
     bot that wrote it (`server/store.ts:1122`,
     `server/message-redaction.ts:8-10`). It cleans `text` and the tool
     name and summary, but not `tool.output`. So the output of the
     teammate row is redacted only at `server/index.ts:3922`.
   - `emit` still calls the listeners in the same tick
     (`server/store.ts:760-767`). The base claim of P1451 still holds.
   - The release note of v0.1.198 says: "Vault masks a login only in the
     text of the bots allowed to use it" (see
     [`../changelog.md`](../changelog.md)).
   - The host writes one row for each answer: the tagged answer row or
     the teammate row, never both (`server/index.ts:3908`, `:3911-3914`).
     The two rows now use two rules. A tagged consult masks the values of
     every bot. Each other hand-off masks only the values of the teammate
     and its browser mates. So the same answer text is masked in two ways,
     by the way it came back. The far answer of
     a linked member also masks every value
     (`server/host/bot-link-rooms.ts:293`). This is a new fact for P1137
     of [`../../plan/mentions.md`](../../plan/mentions.md).

2. **A far member's answer starts the turns of the bots that it names**
   (`2bd1249da9`, first in v0.1.198). A far member is a bot of another
   place of the person, linked into the room.
   - `followRoomMentions` (`server/host/bot-link-rooms.ts:371-388`) reads
     the tags of the far answer with
     `roomResponders(text, members, { kind: "mentions" })`. The wiring is
     at `server/index.ts:3845`.
   - `begin` now takes the speaker. The host stores the speaker's place on
     the operation as `farSide` (`server/index.ts:3845`).
   - The member turn passes that place to
     `memberTurn(group, threadId, member, hop, from?)`
     (`server/index.ts:9477`, `server/host/bot-link-rooms.ts:205-208`).
     A linked member of another place than `from` gets
     `LINK_NOT_PASSED_ON` (`server/bot-link/owner-lineage.ts:23`, room
     text `:83`). The security comment is at
     `server/host/bot-link-rooms.ts:202-203`.
   - `deps.stays(threadId)`, the check of the owner lineage, can also
     refuse the turn (`server/host/bot-link-rooms.ts:90-92`, `:207`). In
     both cases the room gets the
     line `server.rooms.linkedNotSent`: "{bot}'s turn could not be passed
     to {place}. Mention {bot} again to try once more."
     (`src/locales/en.json:426`).
   - A far answer is followed only while `hop < (deps.maxHops ?? 3)`
     (`server/host/bot-link-rooms.ts:301-302`). The far answer is redacted
     with no bot id (`:293`).
   - Inferred from the code, and true before v0.1.196 (`a07712348f`,
     2026-11-16): the `spoken` set of the follower holds only the speaker
     (`:377`). So the repeat rule of the local hops
     (`server/index.ts:10347-10352`) does not skip a bot that spoke
     earlier in the thread. The local hop writes a line for each tag of
     a bot outside the room (`server/index.ts:10333-10346`). The follower
     writes no such line.

3. **No effect on mentions.**
   - `server/bot-access-gate.ts` gained one import line. `accessRefusal`
     is at `:67-91`. Its body check (`:79-88`) reads the member ids, the
     routine targets and the thread ids, but not `mentions`. The fact of
     P329 still holds.
   - `server/contracts.ts`: `mentionTurn` is at `:185`.
   - `packages/phone-protocol/src/wire.ts` changed only near line 303
     (`imageModelSelection`), with no line shift.
   - `server/store.ts`: the rest of its diff adds registry threads. It
     has no effect on mentions. `roomResponders` is still at `:217`.
   - `server/bot-visibility.ts` changed only the attachment and avatar
     code (`:361-385`). The cite `:290` still holds.
   - `server/message-db.ts` changed only the live app rows and the
     attachment index.
   - `9165ea9c54` (v0.1.196) adds the place kind "server" and a `peer`
     argument to `wanted`. `b560c267e2` changes speaker labels and the
     reactor. `216b1bfee8` takes the person's name from the pairing
     label.
   - The other backend commits do not touch a cited range:
     `2bd09a761d`, `9364a21d41`, `f655fd89e6`, `9dcbc4ac10`, `5f0a5df70d`,
     `eedc095d87`, `b1eed9b1cb`, `195b34604c`, `37ad3184ba`, `464a8dcacc`,
     `b376a3cea9`, `7acf9dcdef`, `00fe3defab`, `c84d30bc90`, `4dd22cbbb6`,
     `3d5fd40849`, `8dc33b5f14`.
   - These cited files did not change from `26a102f16`:
     `server/tagged-answer.ts`, `shared/room-mentions.ts`,
     `shared/everyone-mention.ts`, `shared/department-mention.ts`,
     `shared/person-mention.ts`, `server/room-holds.ts`,
     `server/system-prompt.ts`, `server/routes/sidebar-sections.ts`,
     `server/transcript-mentions.ts`, `server/host/person-inbox.ts`,
     `server/default-groups.ts`, `server/department-access.ts`,
     `server/send-idempotency.ts`, `server/runtime-coordinator.ts`,
     `server/room-member-lock.ts` and `server/team-mentions.ts`.

4. **Lines of `server/index.ts` that moved** from `26a102f16`. Lines 1-715
   and 2671-7485 did not move (for example `:3686`, `:3912`, `:4221`,
   `:4539-4555`, `:7390`). Lines 716-2670 moved by one or two lines.
   Lines 7486-7667 moved up by one or two. From line 7668 on, each line
   moved up by one: `:8115` → `:8114`, `:8259` → `:8258`, `:10590` →
   `:10589`, `:10735` → `:10734`, `:11343` → `:11342`, `:12041` →
   `:12040`, `:14953` → `:14952`.

5. **Notes of batch 20 for this file.**
   - `server/routes/sidebar-sections.ts:107` → `:109`: correct, and still
     `:109` at `68e42e6e61`. It was already in the table above.
   - `server/system-prompt.ts:336-341` → `:336-345`: wrong. See the
     correction under the table of the section "Changes up to
     `26a102f16`".
   - `server/transcript-mentions.ts:35-52`: the right lines are `:33-50`
     (the function `ask`). This file already has `:33-50`.

## Changes up to `741b0e8684` (after v0.1.198)

This section covers `68e42e6e61..741b0e8684` (upstream `main` on
2026-12-07, after the tag v0.1.198), backend only (`MEMORY.md`,
2026-12-02). Each line number in this section is at `741b0e8684`. No
release has these commits yet. The update read the backend part of
`3f823c0fb7` ("Select part of a file beside the chat and leave the bot a
comment") in full. For each other file that this file cites, it read the
diff of the range.

1. **A queued line keeps its pointed chips, and its picks still go only
   to the turn** (`3f823c0fb7`).
   - The one-to-one queue item has a new field `pointedRefs`, next to
     `mentions`: "What the person pointed at or commented on, as the
     transcript row shows it" (`server/steer-queue.ts:41-42`). The option
     is at `:131`. It is kept only when it is not empty (`:153`).
   - The durable follow-up payload has the field too
     (`server/message-db.ts:221`). The item is saved with
     `saveChatFollowup` (`server/steer-queue.ts:164`) and comes back after
     a restart with its whole payload (`:82-85`). So a restart keeps the
     chips, as it keeps the picks.
   - The three calls that queue a person's line pass `pointedRefs` next
     to `mentions` (`server/index.ts:7051`, `:7146`, `:7207`).
   - The drain writes `pointed` on each transcript row (`:248`). It still
     writes no picks on a row. It joins the picks of the group and gives
     them to the turn only (`server/steer-queue.ts:258`, `:269`). The
     steered row (`server/index.ts:7190`) and the restore of a held steer
     (`server/routes/bot-messages.ts:520`) also write `pointed` and no
     picks. Item 6 of section 3.11 still holds for the picks.
   - The merge identity did not change (`server/steer-queue.ts:280-286`).
     It has no picks and no chips.
2. **A line with only file comments needs no words** (`3f823c0fb7`). The
   send route accepts an empty text when `pointed` has a comment on a file
   (`server/routes/bot-messages.ts:268`; `carriesFileComment`,
   `server/pointed.ts:84-86`). Page picks alone still need words (test
   `server/routes/bot-messages-apps.test.ts:390-403`). A comment on a file
   is refused in each conversation but its own (`server/pointed.ts:95`).
   The file comments are for [`chat-ui.md`](chat-ui.md) and
   [`bot-attachments.md`](bot-attachments.md). They do not change a
   mention rule.
3. **The people-only check of a shared chat comes after a new check.**
   `482be8c488` adds `/refine` (a skill review). A `/refine` line that is
   not guarded, not a press, not from an app and not pointed is stored
   and starts a skill review, not a turn
   (`server/routes/bot-messages.ts:352-370`). The people-only check is now
   `:371-383`. Its rules did not change. The picks are parsed at
   `:250-251` and passed to the turn at `:427`.
4. **Two items of section 9 are now verified** (read at `741b0e8684`; the
   files did not change in the range).
   - A shared name gets a line in the local hop. `unreachedMentionLines`
     gives one line `server.rooms.mentionMissed` for each tagged bot
     outside the room, and one line `server.rooms.sameNameMissed` for each
     ambiguous name in the room (`server/same-name-mentions.ts:59-71`).
     The local hop writes each line as an activity row
     (`server/index.ts:10333-10346`). The follower of a far answer does
     not call it (`server/host/bot-link-rooms.ts:371-388`). So a far
     answer writes no line for either case.
   - `roomResponders` reads `@everyone` before the kind of the default
     responder (`server/store.ts:224`). So with `{ kind: "mentions" }`
     a far answer with `@everyone` or `@all` starts a turn for every other
     member that is not hidden (`server/index.ts:3844`, `mentioned`;
     `server/host/bot-link-rooms.ts:373`). The `spoken` set of the follower
     has only the speaker (`:377`), so a member that spoke earlier also
     runs.
5. **No change for this file.** These cited files did not change in the
   range: `shared/room-mentions.ts`, `shared/everyone-mention.ts`,
   `shared/department-mention.ts`, `shared/person-mention.ts`,
   `server/team-mentions.ts`, `server/host/team-messages.ts`,
   `server/room-holds.ts`, `server/same-name-mentions.ts`,
   `server/channel-queue.ts`, `server/routes/channels.ts`,
   `server/room-routing-members.ts`, `server/host/bot-link-rooms.ts` and
   `server/tagged-answer.ts`. `roomResponders` is still
   `server/store.ts:217`. `mentionPrompt` is still
   `server/system-prompt.ts:357`. `shared/skill-command.ts` only adds
   `refine` to the built-in commands (`:12`). Its code mask did not
   change. `packages/phone-protocol/src/wire.ts` moved no line that this
   file cites.
6. **Lines that moved** from `68e42e6e61`. `server/index.ts` lost one
   line near line 452 and got it back near line 8078. So the lines from
   453 to 8077 are one line up, and the other lines did not move.
   `server/contracts.ts` got one import line at line 11. Each new line below
   was checked by its text.

   | Cite at `68e42e6e61` | Line at `741b0e8684` |
   |---|---|
   | `server/index.ts:3845` (the follower wiring and `farSide`) | `:3844` |
   | `server/index.ts:3905-3925`, `:3908`, `:3911-3914`, `:3912`, `:3922` (the tagged answer and the teammate row) | `:3904-3924`, `:3907`, `:3910-3913`, `:3911`, `:3921` |
   | `server/index.ts:4221` (`noteHeldSkip`) | `:4220` |
   | `server/index.ts:4539-4555`, `:7390-7392` | `:4538-4554`, `:7389-7391` |
   | `server/index.ts:8114`, `:8258`, `:8302`, `:9375`, `:9477`, `:10333-10352`, `:10557`, `:10577`, `:10645`, `:10665` | no change |
   | `server/contracts.ts:185` (`mentionTurn`) | `:186` |
   | `server/routes/bot-messages.ts:243-244`, `:345-357`, `:401` (picks, people-only, pass-on) | `:250-251`, `:371-383`, `:427` |

   The cites of `server/steer-queue.ts` in sections 3.11 and 4.1 are at
   `96ff84455`. At `741b0e8684` the field `mentions` of the queue item is
   `:49`, and the group's picks are joined at `:258`.

Problems of `changelog.md` sections 5 and 6 in this range: none new for
mentions. "State lost at a restart or a crash": the queue keeps the chips
in the durable row (item 1). See
[`question-cards.md`](question-cards.md) for a line with chips that is
taken as the answer to a parked question.

## Changes up to `551b3a887f` (v0.1.199 and after)

This section covers `741b0e8684..551b3a887f` (37 backend commits; the
tag v0.1.199 is `e096d48b4c`, inside the range), backend only
(`MEMORY.md`, 2026-12-02). Each line number in this section is at
`551b3a887f`. No commit of the range was given to this file. The work
was a check of each citation and of the notes of other groups.

This command lists the commits that change a file that this file or its
plan cites:

```
git log --oneline --no-merges --full-history 741b0e8684..551b3a887f -- <the 102 cited paths>
```

It gives 13 commits. 11 of them change only `server/index.ts` among the
cited files. The other cited files that changed are in items 1 and 3.

1. **The decision model of an Auto room has a time limit that the
   person can set** (`d7ece5d3b3`, first in v0.1.199, owned by the
   engines worktree).
   - The fixed limit `ROOM_ROUTING_TIMEOUT_MS = 1_500` is gone from
     `server/decider/room-routing.ts`. `decideRoomResponder` now passes
     its options to the decider with no change (`:90`).
   - The decider finds the limit with `decisionTimeoutMs`
     (`server/decider/index.ts:97-102`):
     1. the value `decider.timeouts.roomRoutingMs` of `config.json`, if
        it is set;
     2. else 5,000 ms when the provider is Workers AI (`:28`);
     3. else 1,500 ms (`:26`).
   - A value must be a whole number from 50 to 30,000 ms
     (`shared/decider-timeouts.ts:1-2`; `server/decider/config.ts:71`).
     The Settings window has no field for it. The reference document says
     so (`docs/decision-model.md:138-145`).
   - `startGroupTurn` passes only the stop signal of the round
     (`server/index.ts:10705-10707`), so the config value applies. The
     round waits for the answer when the room's turn starts
     (`server/index.ts:10733`).
   - The other rules did not change: the threshold 0.6 is
     `server/decider/room-routing.ts:5`, the answer `__everyone__` is
     `:6`, and its return is `:94`.
   - Effect for a person: with a slow provider, an Auto room line with no
     tag can wait up to 30 s before the first reply, instead of at most
     1.5 s. A tag still skips the decision model, so a tagged line does
     not wait.
   - The test cites of section 6 (`server/decider-rooms.e2e.test.ts:216-290`,
     `server/decider/room-routing.test.ts:64-113`) hold. The commit
     changed one line for one line in each test file.
   - This fact corrects section 3.7 item 5 and the row "Decision model"
     of section 4.3.
2. **No change of a mention rule.** These cited files have no diff in
   the range: `shared/room-mentions.ts`, `shared/everyone-mention.ts`,
   `shared/department-mention.ts`, `shared/person-mention.ts`,
   `server/store.ts`, `server/team-mentions.ts`,
   `server/host/team-messages.ts`, `server/host/person-inbox.ts`,
   `server/room-holds.ts`, `server/same-name-mentions.ts`,
   `server/channel-queue.ts`, `server/steer-queue.ts`,
   `server/routes/channels.ts`, `server/routes/bot-messages.ts`,
   `server/room-routing-members.ts`, `server/host/bot-link-rooms.ts`,
   `server/tagged-answer.ts`, `server/pointed.ts` and
   `server/message-db.ts`. So `roomResponders` is still
   `server/store.ts:217`, and the people-only check of a shared chat is
   still `server/routes/bot-messages.ts:371-383`.
3. **Other cited files that changed, with no effect on mentions.**
   - `server/system-prompt.ts` (`37e62952ef`): only `computerPrompt`
     changed. `mentionPrompt` is still `:357`. Its test moved one line:
     `server/system-prompt.test.ts:345-347` (it was `:344-346`).
   - `server/bot-link/owner-lineage.ts` (`d4b921748a`): a new function
     `heldToOwner` at `:50-56`. `LINK_NOT_PASSED_ON` is still `:23`. Its
     room text moved from `:83` to `:91`.
   - `packages/phone-protocol/src/room-threads.ts` (`551b3a887f`): the
     feed summary of a room thread gets its last two replies. The thread
     owner type `RoomThreadOwner` is still `:14`.
   - `2501e7f04d` moves about 300 lines of routes out of
     `server/index.ts` into `server/routes/`. No line of that block is
     cited here.
4. **Lines of `server/index.ts` that moved** from `741b0e8684`. Lines 476
   to 12342 moved one line up. Lines 12343 to 14184 moved 53 lines down,
   because `2501e7f04d` added the setup of the new route files at
   `:12342-12395`. After the route blocks that `2501e7f04d` removed, the
   lines from 14722 on moved 235 lines up. Each new line below was checked by its text.

   | Cite at `741b0e8684` | Line at `551b3a887f` |
   |---|---|
   | `:3844` (the follower wiring and `farSide`) | `:3843` |
   | `:3904-3924`, `:3907`, `:3910-3913`, `:3911`, `:3921` (the tagged answer and the teammate row) | `:3903-3923`, `:3906`, `:3909-3912`, `:3910`, `:3920` |
   | `:4220` (`noteHeldSkip`) | `:4219` |
   | `:4538-4554`, `:7389-7391` | `:4537-4553`, `:7388-7390` |
   | `:7051`, `:7146`, `:7207` (the queue calls with `pointedRefs`), `:7190` (the steered row) | `:7050`, `:7145`, `:7206`, `:7189` |
   | `:8114`, `:8258` (the prompt part `mentions`), `:8302` (`mentionTurn`) | `:8113`, `:8257`, `:8301` |
   | `:9375` (`MAX_GROUP_HOPS`), `:9477` (the far member turn) | `:9374`, `:9476` |
   | `:10333-10352` (the hop) | `:10332-10351` |
   | `:10557` (the restart hold), `:10577` (`replyBot`), `:10645` (the route), `:10665` (people-only) | `:10556`, `:10576`, `:10644`, `:10664` |
   | `:10684`, `:10710`, `:10743` (`noteReach`) | `:10683`, `:10709`, `:10742` |
   | `:12040` (the thread owner), `:14952` (the sync of default rooms) | `:12039`, `:14717` |

   A cite in an older section stays correct for the commit of that
   section.

### Notes from other groups and worktrees

- Engines worktree, batch 25 (`approvals.md`): "mentions.md cites 1.5 s
  for room routing; now only the default (`d7ece5d3b3`)". Checked at
  `551b3a887f` and applied in item 1, with the correction in sections 3.7
  and 4.3. The engines worktree also raised a proposal for this setting
  (VE-appr1 in its report, for
  [`decision-model.md`](../../plan/decision-model.md)): a bot can raise
  the limit through `app_settings` with no card
  (`server/app-settings/registry-config.ts:59-73`).
- No note of batch 24 is still open for this file. The team lead of
  batch 24 applied or refused each one.

Problems of `changelog.md` sections 5 and 6 in this range: "A turn or a
wait that does not end" does not apply, because the wait has a limit of
at most 30 s. "One slow or stuck part blocks all the others": a slow
decision model can now hold the first reply of an Auto room for up to
30 s, but only for a line with no tag.


## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section covers `551b3a887f..3597bf62b6`, backend only (`MEMORY.md`,
2026-12-02). The tag v0.1.200 is `a475ee0999`, and v0.1.201 is
`3597bf62b6`. Each line number in this section is at `3597bf62b6`. No
commit of the range was given to this file. The work was a check of each
citation and of the notes of other groups.

This command lists the commits that change a file that this file or its
plan cites:

```
git log --oneline --no-merges --full-history 551b3a887f..3597bf62b6 -- <the 167 cited paths>
```

It gives 47 commits. 19 of them change only window files (`src/`), which
this update does not read. 10 change only `server/index.ts` among the
cited files. The other 18 are in items 1 to 5.

1. **A person can tag a connected app with @ in a bot's own chat**
   (`d60a95ba58`, first in v0.1.200). This is a new kind of tag. It is not
   a bot tag and it changes no route.
   - The send of a one-to-one chat can carry `apps`, a list of app slugs
     (`server/routes/bot-messages.ts:256-257`). The parse accepts at most 5
     slugs (`APP_MENTIONS_MAX`, `shared/app-mentions.ts:2`). Each slug must
     match `^[a-z0-9][a-z0-9_-]{0,63}$`, and repeats are removed
     (`shared/app-mentions.ts:5-10`). A bad list gets 400 "apps must be a
     list of up to 5 app slugs" (`server/routes/bot-messages.ts:257`).
   - The route passes the slugs on only for a typed line, not for a widget
     press or an app message (`server/routes/bot-messages.ts:439`). This is
     the same rule as the picks (`:438`).
   - The room send does not read `apps`. Only
     `server/routes/bot-messages.ts:256` calls `parseAppMentions` (`git
     grep` at `3597bf62b6`).
   - The turn gets a note before the person's line:
     `[The person tagged a connected app in this message. For this message, use its tools first, and other tools only for what it cannot do. <app>: …]`
     (`appMentionPrompt`, `server/system-prompt.ts:284-296`). The note is
     built from the slugs and a fixed table of tool names, not from the
     person's words (the comment at `:282-283`). The note goes into the
     queued prompt (`server/index.ts:7042`, `:7081`, `:7135`) and into the
     prompt of a turn that starts at once (`:7051`, `:7684`).
   - The server checks only the shape of a slug. It does not check that
     the bot may use the app. The commit text says that the window lists
     only the apps that the bot may use. The batch 26 security notes say
     that each call of an app tool is still checked, so a tag changes no
     access and no approval (security worktree, batch 26, notes
     `connected-apps.md:53`, `:121`). This update did not read the relay.
   - The slugs are not stored on the transcript row, and the queue item
     has no `apps` field (`server/steer-queue.ts:136`). A queued line keeps
     the tag only inside its stored prompt text (`server/index.ts:7042`).
   - The tests: `server/routes/bot-messages.test.ts`,
     `server/system-prompt.test.ts`, `server/index.test.ts` (changed by
     `d60a95ba58`; not read line by line).
2. **The people-only check of a shared chat has one more exception**
   (`72ec5f7865`, first in v0.1.201). A line that carries a page from the
   browser with `attached: true` always starts a turn. The check is now
   `server/routes/bot-messages.ts:382-394`, and its condition has
   `!pageAttached` (`:382`). The same flag also skips `/refine` (`:363`)
   and the answer to an inbox line (`:332`). The rules for a line with no
   attached page did not change. So on a Team Cloud, a line that tags only
   people and attaches a page wakes the bot of the chat. No test of that
   case was found: `server/routes/bot-messages.test.ts` has no test with
   `attached`, and the tests of `server/routes/bot-messages-apps.test.ts`
   (`:1119-1120`, `:1141`) check only the card answer. This corrects section 3.12, item 2.
3. **A pointed line now goes first in the queue as the person's own line**
   (`e6447a8aed`, first in v0.1.200). The queue call reads
   `personsOwn = personPresent && !app?.fromApp && …`
   (`server/index.ts:7135`). Before, any `app` (also the context of a page
   or a pointed part) made it false (`server/index.ts:7145` at
   `551b3a887f`). The picks still travel as before: the three queue calls
   pass `mentions` and `pointedRefs` (`server/index.ts:7040`, `:7135`,
   `:7196`). The drain writes `pointed` only when the list is not empty
   (`server/steer-queue.ts:253`), joins the picks of the group
   (`:263`) and gives them to the turn (`:274`). The merge identity did not
   change (`:285-291`). `pointed` can now also hold a part of a browser
   page (`server/pointed.ts`, `isBrowser`). This changes no mention rule.
4. **The prompt text and the room hand-off.**
   - `mentionPrompt` moved from `:357` to `server/system-prompt.ts:374`,
     because `8f23bf6eab` and `d60a95ba58` added text above it. Its text did
     not change. Its test is `server/system-prompt.test.ts:346-348`. Only
     the test calls it (`git grep` at `3597bf62b6`).
   - `116c494a4b` (first in v0.1.200): a room hand-off to a member now
     waits only for `roomTurnBlocked` or a working room thread
     (`server/index.ts:3868`; `roomTurnBlocked` is `:4155-4157`). Before, it
     waited while the bot was busy anywhere. This is the gate that room
     turns already use (section 3.10, item 1). The test is
     `server/room-queue.e2e.test.ts:174`. The room queue test of section
     3.10, item 6 still holds (`:82-86`). It is a coordination fact, so it
     goes to [`bot-coordination.md`](bot-coordination.md).
5. **No change of a mention rule.** These cited files have no diff in the
   range: `shared/room-mentions.ts`, `shared/everyone-mention.ts`,
   `shared/department-mention.ts`, `shared/person-mention.ts`,
   `server/team-mentions.ts`, `server/host/team-messages.ts`,
   `server/host/person-inbox.ts`, `server/room-holds.ts`,
   `server/same-name-mentions.ts`, `server/channel-queue.ts`,
   `server/routes/channels.ts`, `server/room-routing-members.ts`,
   `server/host/bot-link-rooms.ts`, `server/tagged-answer.ts`,
   `server/decider/index.ts`, `server/decider/room-routing.ts`,
   `server/decider/config.ts`, `shared/decider-timeouts.ts`,
   `server/bot-link/owner-lineage.ts` and
   `packages/phone-protocol/src/room-threads.ts`. So item 1 of the section
   "Changes up to `551b3a887f`" holds with the same lines. The other
   changed cited files change no mention rule:
   - `server/store.ts` (`fc7eb31a5b`, `3e5879251c`): one new import and a
     `botId` on the event `thread.deleted`. `roomResponders` is
     `server/store.ts:218` and the `@everyone` check is `:225`.
   - `server/host/bot-access-gate.ts` (`33b48293fd`): the gate also counts
     a skill batch card. It still does not read `mentions` or `apps`
     (`git grep` of the file). The row of section 2.3 holds (`:65-87`).
   - `server/host/handoff-sent.ts` (`6fb542700d`): `sentRow` takes a
     `turnId`. `refusedRow` is `:50-57`.
   - `server/runtime-coordinator.ts` (`fc917b752e`): the cited lines
     `:100-102` and `:380` did not move.
   - `server/message-db.ts`, `server/message-redaction.ts`,
     `server/bot-visibility.ts`, `packages/phone-protocol/src/wire.ts`,
     `server/direct-send.ts` and the test files of `181d94661c`: only
     lines moved (table below).
6. **Lines that moved.** Each new line was checked by its text.

   | Cite at `551b3a887f` | Line at `3597bf62b6` |
   |---|---|
   | `server/index.ts:3843` (the follower wiring) | `:3854` |
   | `:3903-3923`, `:3906`, `:3909-3912`, `:3910`, `:3920` (the tagged answer and the teammate row) | `:3914-3934`, `:3917`, `:3920-3923`, `:3921`, `:3931` |
   | `:4219` (`noteHeldSkip`) | `:4230` |
   | `:4537-4553`, `:7388-7390` | `:4557-4573`, `:7378-7380` |
   | `:7050`, `:7145`, `:7206` (the queue calls), `:7189` (the steered row) | `:7040`, `:7135` (changed, item 3), `:7196`, `:7179` |
   | `:8113`, `:8257` (the prompt part `mentions`), `:8301` (`mentionTurn`) | `:8102`, `:8246`, `:8290` |
   | `:9374` (`MAX_GROUP_HOPS`), `:9476` (the far member turn) | `:9370`, `:9472` |
   | `:10332-10351` (the hop) | `:10328-10347` |
   | `:10556`, `:10576` (`replyBot`), `:10644` (the route), `:10664` (people-only) | `:10552`, `:10572`, `:10640`, `:10660` |
   | `:10683`, `:10709`, `:10742` (`noteReach`) | `:10679`, `:10705`, `:10738` |
   | `:10705-10707`, `:10733` (the decision model) | `:10701-10703`, `:10729` |
   | `:12039` (the thread owner), `:14717` (the sync of default rooms) | `:12020`, `:14690` |
   | `server/routes/bot-messages.ts:250-251` (the picks), `:268`, `:371-383` (people-only), `:427`, `:520` | `:254-255`, `:274`, `:382-394`, `:438`, `:533` |
   | `server/steer-queue.ts:82-85`, `:131`, `:153`, `:164`, `:248`, `:258`, `:269`, `:280-286` | `:87-90`, `:136`, `:158`, `:169`, `:253` (changed, item 3), `:263`, `:274`, `:285-291` |
   | `server/pointed.ts:84-86`, `:95` | `:88-90`, `:99` |
   | `server/message-db.ts:221` | `:209` |
   | `server/system-prompt.ts:357`; `server/system-prompt.test.ts:345-347` | `:374`; `:346-348` |
   | `server/store.ts:217`, `:224` | `:218`, `:225` |

   These cites of older sections moved too: `server/comms.test.ts:479-481`
   is `:483-485`; `server/decider-rooms.e2e.test.ts:216-290` is
   `:217-291`; `server/room-holds.e2e.test.ts:223-243` is `:224-244`;
   `server/room-roots.e2e.test.ts:548-625` is one line down;
   `server/message-redaction.ts:8-10` is `:9-11`;
   `server/direct-send.ts:15-30` is `:26-43`;
   `packages/phone-protocol/src/wire.ts:71-74` is `:70-73`, `:588` is
   `:591`, `:794-803` is `:774-783`, and `:885-920` is `:865-900` (the
   holds are `:869`). A cite in an older section stays correct for the
   commit of that section.

### Notes from other groups (batch 26)

- Security worktree, batch 26 (`lead.md:74`, `connected-apps.md:96`):
  "mentions: the @ app tag route". Checked at `3597bf62b6` and applied in
  item 1. The note gave `server/routes/bot-messages.ts:256-257`, `:439`,
  `shared/app-mentions.ts:5-10` and `server/index.ts:7042`, `:7051`. Each
  holds.
- Security worktree, batch 26 (`connected-apps.md:98`): the offsets of
  `server/index.ts` (lines 13906 to 14384 moved 34 lines up, lines 11289
  to 11450 moved 20 lines up). Used only as a cross-check. The lines of
  item 6 come from the diff and from their text. `:14717` → `:14690` is
  27 lines up, because that line is after other changes.
- Engines worktree, batch 26 (`lead.md`, the turn life cycle): the change
  of `personsOwn` (`e6447a8aed`). Applied in item 3.

Problems of `changelog.md` sections 5 and 6 in this range: none of the
mention rules changed. Item 2 is a new path where a line that tags only
people starts a turn. It is a choice of the reference, not a fault: the
person attached a page for the bot.

## 2. Files read completely

Five readers read the files, one for each group. Each wrote its report to
`.research/` in this worktree.

### 2.1 Read completely

| Group | File | Lines |
|---|---|---|
| Parse | `packages/phone-protocol/src/mention-boundary.ts` | 16 |
| Parse | `shared/mention-boundary.ts` (only re-exports the file above) | 1 |
| Parse | `shared/room-mentions.ts`, `shared/room-mentions.test.ts` | 47, 74 |
| Parse | `shared/person-mention.ts`, `shared/person-mention.test.ts` | 146, 111 |
| Parse | `shared/devs-mention.ts`, `shared/devs-mention.test.ts` | 52, 42 |
| Parse | `src/lib/mentions.ts`, `src/lib/mentions.test.ts` | 126, 145 |
| Parse | `src/lib/mention-picks.ts` | 36 |
| Parse | `src/state/send-mentions.test.ts` | 84 |
| Parse | `src/state/team-people.ts` | 197 |
| Parse | `src/testing/mentions.tsx` | 33 |
| Parse | `server/decider/auto-room-compat.test.ts` | 145 |
| Intake | `server/same-name-mentions.ts`, `.test.ts`, `.e2e.test.ts` | 86, 90, 208 |
| Intake | `server/host/bot-name-clash.ts`, `.test.ts` | 47, 56 |
| Intake | `server/host/transcript-mentions.ts`, `.test.ts` (not about @; see 2.4) | 69, 56 |
| Intake | `server/routes/channels.ts` | 720 |
| Intake | `server/room-steer-addressee.ts`, `.test.ts` | 19, 35 |
| Intake | `server/room-pointed.ts`, `.test.ts` | 61, 39 |
| Intake | `server/channel-queue.ts` | 225 |
| Intake | `server/steer-queue.ts` | 325 |
| Intake | `server/host/bot-access-gate.ts` | 136 |
| Routing | `server/decider/room-routing.ts`, `.test.ts` | 104, 114 |
| Routing | `server/host/room-routing-input.ts` | 39 |
| Routing | `server/room-round-turns.ts`, `.test.ts` | 57, 60 |
| Routing | `server/room-routing-members.ts`, `.test.ts` | 25, 24 (42, 40 at `68e42e6e61`) |
| Hold (v0.1.198) | `server/restart-hold.ts`, `.test.ts`, `server/room-restart-hold.e2e.test.ts` (at `68e42e6e61`) | 87, 72, 50 |
| Routing | `server/room-holds.ts`, `.test.ts` | 168, 140 |
| Routing | `server/notify.ts` | 114 |
| Routing | `server/chief-of-staff.ts` | 107 |
| Routing | `server/routes/stop-line.ts`, `.test.ts` | 20, 47 |
| Routing | `server/routes/groups.ts` | 97 |
| UI | `src/components/MentionMenu.tsx`, `MentionText.tsx`, `MentionTextarea.tsx` | 83, 15, 59 |
| UI | `src/components/Composer.mentions.test.ts`, `MentionColors.test.ts`, `MentionText.test.ts`, `MentionTextarea.test.ts`, `MentionTextarea.dom.test.ts` | 122, 25, 30, 15, 52 |
| UI | `src/components/Composer.ime.test.ts` | 121 |
| UI | `src/components/MapComposer.tsx`, `src/lib/map-composer.ts`, `.test.ts` | 146, 86, 92 |
| UI | `src/lib/group-routing.ts`, `.test.ts` | 118, 153 |
| UI | `src/lib/room-addressees.ts`, `.test.ts` | 35, 41 |
| UI | `src/lib/room-responder.ts` | 38 |
| UI | `src/lib/group-call.ts`, `.test.ts` | 41, 49 |
| UI | `src/lib/user-bubble-tone.ts`, `.test.ts` | 235, 99 |
| UI | `src/components/ChatRows.tsx`, `room-panel/ResponderPage.tsx`, `bot-access/RoomComposer.tsx` | 51, 76, 12 |
| Documents | `docs/verification/mentions.md` | 196 |
| Documents | `scripts/verify-mentions.ts` | 38 |
| Documents | `docs/verification/evidence/mentions/*.json`: 13 files, not 10 | 1,735 |
| Documents | `docs/verification/room-coordination.md` | 506 |
| Documents | `server/room-coordination.e2e.test.ts` | 508 |

### 2.2 Read in ranges

| File | Ranges |
|---|---|
| `server/index.ts` (15,258) | 1604, 3844, 4076-4370, 6740-6830, 7000-7250, 7400-7460, 8120-8340, 9380-9612, 9640-9650, 9698-9712, 9782-9795, 9930-9988, 10168-10175, 10225-10242, 10350-10470, 10560-10880, 13740-13860 |
| `server/store.ts` (2,256) | 160-275, 430-442, 785-830, 850-860, 1263-1300, 1432-1442, 1519-1537 |
| `server/routes/bot-messages.ts` (875) | 1-60, 190-470 |
| `src/components/Composer.tsx` (983) | 38-92 (imports), 175-210, 240-245, 285-310, 335-400, 540-630, 718-730, 805-885, 911 |
| `src/components/ChatMarkdown.tsx` (989) | 484-492, 815-845, 888-989 |
| `src/components/GroupView.tsx` (989) | 112-125, 300-312, 330-390, 455-500, 700-710, 815-840, 880-900, 960-975 |
| `src/components/RoomHeader.tsx` (287) | 1-80, 265 |
| `src/components/RoomTextMessage.tsx` (245) | 85-100, 112, 180-192, 222-230 |
| `src/components/ThreadRefs.tsx` (143) | 1-8, 120-143 |
| `src/components/GroupCallView.tsx` | 295-320 |
| `src/state/store.tsx` (3,260) | 625-680, 2325-2350, 2550-2600 |
| `src/state/optimistic-send.ts` | 20-60 |
| `src/styles.css` | 15-80, 3720-3740 |
| `server/send-idempotency.ts` | 1-77 |
| `server/peer-roster.ts` (443) | 242-290, 380-443 |
| `server/system-prompt.ts` (341), `.test.ts` | 30-70, 315-341; test 335-345 |
| `server/room-roots.e2e.test.ts` (667) | 40-177, 546-626 |
| `server/room-quoted-replies.e2e.test.ts` (301) | 1-191, 255-286 |
| `server/decider-rooms.e2e.test.ts` (471) | 160-188, 216-290 |
| `server/room-queue.e2e.test.ts` (210) | 69-95 |
| `server/room-holds.e2e.test.ts` | 15, 223-244 |
| `server/comms.test.ts` (1,117) | 1-100 |
| `server/notify.test.ts` (196), `server/chief-of-staff.test.ts` (188) | 1-70; 170-188 |
| `packages/phone-protocol/src/wire.ts` | 65-90, 270-292, 340-347, 790-815, 885-925 |
| `docs/team-cloud.md` (1,136) | 22-30, 732-748, 913-1075 |
| `docs/decision-model.md` (358) | 110-140, 275-300 |
| `docs/plans/2026-09-09-thread-aware-bots.md` (171) | 30-45, 125-140 |
| `server/index.ts` at `68e42e6e61` (15,150) | 673, 7077, 7393-7435, 9441-9461, 10547-10666 |
| `server/routes/channels.ts` at `68e42e6e61` | 58-64, 205-216, 470-578 |
| Single lines or short ranges | `server/admission.ts:20-40`, `server/direct-send.ts:15-30`, `server/message-db.ts:205-225`, `server/server-lines.ts:22-25`, `server/bot-visibility.ts:375-387`, `server/contracts.ts:175-182`, `server/names.ts:1-30`, `server/bot-profile.ts:42-47`, `shared/skill-command.ts:70-82`, `src/lib/mascot.ts:45-80`, `src/lib/default-bot.ts:39-41`, `src/components/composer-simple.ts:60-80`, `packages/phone-protocol/src/bot-access.ts:1-30`, `server/runtime-coordinator.ts:100-102, 380`, the keys of `src/locales/en.json` that the code uses |

### 2.3 Claims that the lead checked against the code

The lead read these lines at `96ff84455`. Each claim holds.

| Claim | Lines | Result |
|---|---|---|
| The boundary set and the continuation rule | `packages/phone-protocol/src/mention-boundary.ts:4-16` | Holds |
| The longest name wins, the match ignores case, a hidden bot never matches, a pick only chooses among bots of a tagged name | `shared/room-mentions.ts:23-36` | Holds |
| At most 20 picks, each `^[\w-]{1,128}$`, one bad entry refuses the whole list | `shared/room-mentions.ts:4`, `:42-47` | Holds |
| `@everyone` is checked first and returns every member that is not hidden. An ambiguous name reaches nobody. A hidden lead gives no responder | `server/store.ts:217-248` | Holds |
| The 400 text for bad picks. A program on this machine gets the same-name text with ids. The refusal comes before the queue | `server/routes/channels.ts:396-397`, `:473-477`, `:481-496` | Holds |
| The idempotency fingerprint has no mentions | `server/send-idempotency.ts:68-70` (`:80-82` at `eb9059671`) | Holds |
| The merge identity has no mentions. The drained turn joins the texts, takes the sender of the first item and joins all picks | `server/channel-queue.ts:214-219`, `server/index.ts:10853-10861` | Holds |
| At most 3 hops. Mentions are followed only from a root turn that handed out no work. The repeat rule | `server/index.ts:9409`, `:10356-10412` | Holds |
| The hop brief copies the newest bot text of the thread | `server/index.ts:9454-9460`, `:9790` | Holds |
| A busy bot at the last check is skipped with a line, not queued | `server/index.ts:9544-9559` | Holds |
| The one-to-one "named teammates" part comes from stored records and only from reachable bots | `server/index.ts:8136-8148`, `:8285` | Holds |
| `mentionPrompt` is called only by its test | `server/system-prompt.ts:336`, `git grep` | Holds |
| The access gate does not read `mentions` | `server/host/bot-access-gate.ts:65-87` | Holds |
| The room @ list does not filter hidden members. The one-to-one list does | `src/components/Composer.tsx:345-356` | Holds |
| 12 colour names, not 10 | `packages/phone-protocol/src/wire.ts:71-74` | Holds |
| Holds read `@all` as well as `@everyone`. The file credits a design under the MIT license | `server/room-holds.ts:1-4`, `:71-84` | Holds |
| The map composer reaches only the first of two bots with the same name | `src/lib/map-composer.ts:44-47` | Holds |
| A room with a view-only member shows no composer | `src/components/bot-access/RoomComposer.tsx:6-11` | Holds |
| A quote chooses the responder only in an Auto room | `server/index.ts:10616`, `:10685`, `server/room-routing-members.ts:17-25` | Holds. It corrects `bot-coordination.md` |

### 2.4 Notes on the file list

- `server/host/transcript-mentions.ts` is not about @ tags. It finds the
  conversations whose stored text has a word, before a folder clean-up
  (`server/host/transcript-mentions.ts:1-3`).
- The evidence folder has 13 JSON files. Each `*-wait.json` repeats the
  messages of its `*-messages.json` and adds the wait status.
- `server/same-name-mentions.e2e.test.ts` and
  `server/room-coordination.e2e.test.ts` were read whole by two groups.
  The table lists each file one time.

## 3. How it works

### 3.1 The parts and who owns what

| Part | Owner in the reference | What it does |
|---|---|---|
| Grammar | `packages/phone-protocol/src/mention-boundary.ts` | Where a tag can start and where a name ends. The phone app, the window and the server use this one file (`:1`) |
| Bot parse | `shared/room-mentions.ts` | Text, bots and picks give the bots that the line reaches, and the ambiguous names |
| Person parse | `shared/person-mention.ts`, `shared/devs-mention.ts` | `@you`, the profile name, teammates, and the bug-report tag `@devs` |
| Who answers | `server/store.ts:217-248` (`roomResponders`) and `server/index.ts:10560-10830` (`startGroupTurn`) | The responders of one room line |
| Intake | `server/routes/channels.ts:374-503`, `server/routes/bot-messages.ts:199-374` | Checks the picks, refuses a shared name, queues or starts |
| Same name | `server/same-name-mentions.ts` | The refusal texts and the notes to bots |
| Queue | `server/channel-queue.ts`, `server/steer-queue.ts` | Keeps the picks of a queued line |
| Hops | `server/index.ts:10356-10412` | Follows the mentions in a bot's reply |
| Holds | `server/room-holds.ts` | "stop @Bot" holds a member, a mention releases it |
| Picker and chips | `src/components/Composer.tsx`, `MentionMenu.tsx`, `MentionTextarea.tsx`, `MentionText.tsx`, `src/lib/mentions.ts`, `src/lib/mention-picks.ts` | The @ list, the picks in memory, the chips |
| Prediction in the window | `src/lib/group-routing.ts:56-83` | The window's copy of the room rule. It is used only for the image check |

### 3.2 The grammar of a tag (`packages/phone-protocol/src/mention-boundary.ts`, `shared/room-mentions.ts`)

1. **The start.** `@` at offset 0 is a tag start. Else the one UTF-16 unit
   before `@` must be whitespace (`/\s/u`) or one of these opening marks:
   `( * _ ~ [ { < ' "`, the curly quotes `‘ “`, the CJK brackets `〈 《 「 『 【`
   and the full-width `（` (`mention-boundary.ts:4-11`). So `me@Bot.dev` (an
   email) and `/@Bot` (a URL path) are not tags. A closing mark, `-`, `.` or
   `:` before `@` is not a boundary.
2. **The candidates.** Only bots that are not hidden (archived) and have a
   name that is not blank (`room-mentions.ts:24`).
3. **The order.** The longest name first, by UTF-16 length
   (`room-mentions.ts:25`). So "Quill Jr" wins over "Quill".
4. **The match.** The slice of the raw text after `@`, with the length of
   the name, is compared with the name in lower case (`toLowerCase`, not the
   locale form) (`room-mentions.ts:30`). A name can have spaces. The code
   builds no regular expression from a name, so `A+B` and `<img>` match as
   text (`src/lib/mentions.test.ts:60-63`).
5. **The end.** The match is refused when the next code point is a Unicode
   letter, number, mark or `_` (`mention-boundary.ts:14-16`). So `@Quillo`
   and `@Quill2` are not "Quill". `@Quill-bot`, `@Quill's`, `@Quill.` and
   `@Quill。` are "Quill". This is inferred from the rule. The tests cover `!`,
   `、`, `。` and emoji (`src/lib/mentions.test.ts:52-59`).
6. **The scan** goes from each `@` to the next `@`. A line can name many
   bots. Each bot is in the result one time, in the order of the line
   (`room-mentions.ts:28`, `:36`).
7. **Code is not masked in routing.** `resolveMentions` and
   `roomResponders` read the raw text. A tag in a code block at a boundary
   still routes (`shared/room-mentions.ts:28-31` and `server/store.ts:224-235`
   read the raw text). The person parse and
   `@devs` mask fences and code spans (`shared/person-mention.ts:68-87`). The
   picker also treats an indented line as code (`shared/skill-command.ts:70-82`).
8. **Two lower-case functions.** The `@everyone` check of the routing now
   uses `toLowerCase`, as the bot match does (`shared/everyone-mention.ts:7`;
   `room-mentions.ts:30`). Only the holds keep `toLocaleLowerCase`
   (`server/room-holds.ts:78`) (changed after v0.1.187).

The server, the window copy of the room rule and the chips read
`@everyone` and `@all` with one shared file (`shared/everyone-mention.ts:1`;
`server/store.ts:224`; `src/lib/group-routing.ts:66`;
`src/lib/mentions.ts:80`). The rule: a boundary before `@`, "everyone" or
"all" in any case, and no continuation after it. A bot or department with
that name, or with a longer name that starts with it, takes the tag
(`shared/everyone-mention.ts:11-15`). The holds keep their own check
(`server/room-holds.ts:71-83`) (changed after v0.1.187).
`@everyone調査`, `user@everyone` and `/@everyone` are not `@everyone`
(`server/comms.test.ts:107-113`).

### 3.3 Bots with the same name

Two bots can have the same name. Names that differ only in case are the same
name (`room-mentions.ts:33`). Nothing makes a bot name unique (section 3.17).

1. **The parse** (`room-mentions.ts:33-36`):
   - One bot of the name: it is reached, with or without a pick.
   - Several bots, and the picks include one or more of them: only the
     picked bots are reached.
   - Several bots, and no pick: the name goes into `ambiguous`, and every
     bot of the name goes into `bots`. The caller decides.
   - A pick never adds a bot whose name the line does not tag
     (`room-mentions.ts:16-17`). So a forged pick can only choose among bots
     that the line already names.
2. **A person's room line** with an ambiguous name is refused with 409
   before it is queued or stored (`server/routes/channels.ts:473-477`;
   `server/same-name-mentions.e2e.test.ts:98-120`). Two texts:
   - A person in the window gets a translated line with no ids:
     `Two bots here are named "{name}": {first} and {second}. Pick the one you mean from the @ list.`
     or `{count} bots here are named "{name}": {choices}. Pick the one you mean from the @ list.`
     (`src/locales/en.json:410-414`). Each choice is the name (at most 80
     characters) and the title (at most 120), or "Chief of Staff" for an
     untitled Chief (`server/same-name-mentions.ts:18-20`). German, Italian,
     Brazilian Portuguese and two Chinese packs have the keys. Other
     languages get English (`server/server-lines.ts:23`).
   - A program on this machine (loopback, no browser origin) gets English
     text with each id: `{n} bots in the room "{room}" are named "{name}", so nothing was sent: {choices}. Send it again with the id of the one you mean in mentions.`
     (`server/same-name-mentions.ts:30-41`). The list shows at most 12 bots,
     then "and N more" (`server/peer-roster.ts:242-250`).
   - Only the first ambiguous name of the line is reported
     (`server/same-name-mentions.ts:15`).
3. **A bot's reply** that tags a shared name wakes none of them. The room
   gets the line `More than one bot here is named "{name}", so that mention reached none of them.`
   (`server/same-name-mentions.ts:59-71`; `server/same-name-mentions.e2e.test.ts:174-187`).
4. **Every room turn** gets a note when members share a name:
   `Some members here share a name, so an @mention of that name reaches none of them: "Quill" is <choices>.`
   With the coordination tools it adds `To bring one in, use coordinate_bots with its id.`
   (`server/same-name-mentions.ts:75-86`).
5. **A one-to-one chat never refuses** a shared name. With no pick, every
   bot of the name is in the "named teammates" part. A pick narrows it to
   one (`server/same-name-mentions.e2e.test.ts:135-154`).
6. **`roomResponders` drops an ambiguous name** with no message
   (`server/store.ts:235-236`). For a person's line the refusal came
   before. For a bot's reply the line in step 3 tells the person.

### 3.4 Person tags, `@you` and `@devs`

1. **`@you`** always names the owner of the application
   (`shared/person-mention.ts:3`). The owner's profile name also works,
   cleaned of `@` and extra spaces (`:7-11`).
2. **Teammates** on a shared workspace are tagged by the whole name, and by
   the first name when no other teammate has it (`:109-125`). Names equal to
   "you", "everyone" or "all" never become person tags (`:5`).
3. **A person wins a tie with a bot.** "@Bob" is the teammate Bob. Only a
   strictly longer bot name ("@Bob Bot") reaches the bot (`:18-24`). The
   one-to-one turn removes person tags before it reads bot tags
   (`server/index.ts:8144-8148`). The bot of the shared name is not told
   (`docs/team-cloud.md:1010-1011`).
4. **A bot named like a person** is not refused. Its own chat gets one
   notice: `{person} is also a person here, so "@{name}" reaches {person}, not this bot. Rename the bot to keep them apart.`
   The Chief's `create_bot` result gets the same warning
   (`server/host/bot-name-clash.ts:1-3`, `:31-44`; `src/locales/en.json:543`).
   A hidden bot gets no notice (`server/host/bot-name-clash.ts:42`).
5. **`@devs`** is a tag for a bug report to the vendor's team. It is the last
   row of each @ list (`src/components/MentionMenu.tsx:18-19`). A bot whose
   name starts the same way, with 4 or more characters, takes the tag
   (`shared/devs-mention.ts:18-24`). A CJK character right after "devs" ends
   the tag (`:10-16`). It is outside the scope of our plan.
6. **Department people** (changed in v0.1.193, Team Cloud only). A
   person's `@<department>` also puts a line into the inbox of each person
   of that department who can see the conversation. A department name
   wins over a shorter first name. A confined conversation tags nobody's
   inbox. See items 3 to 5 of the section "Changes up to `eb9059671`".

### 3.5 The picker and the picks in the composer

1. **Open.** `mentionQueryAt(text, caret)` takes the last `@` before the
   caret. The list stays closed when that `@` is not at a boundary, is in
   code, or the query has more than 24 characters, another `@` or a new line
   (`src/lib/mentions.ts:17-25`; `src/lib/mentions.test.ts:27-31`).
2. **The rows** (`src/components/Composer.tsx:345-356`):
   - In a room: `everyone` first, but not in a bot-to-bot channel. Then a
     row for each department, when the room has two or more departments
     (`src/components/Composer.tsx:360`; `src/lib/mentions.ts:35-40`)
     (changed after v0.1.187). Then each member in room order. Hidden
     members are not removed (`src/components/Composer.tsx:361`).
   - In a one-to-one chat: every other bot that is not hidden and not hidden
     from the sidebar (`:353`).
   - Then the teammates (people), then `@devs`.
3. **Filter.** A substring of the name, in any case, in the order of the
   rows. There is no ranking and no row limit. The list scrolls
   (`src/lib/mentions.ts:27-31`; `src/components/MentionMenu.tsx:43`). The
   list closes when the query ends with a space and equals a name.
4. **Keys** (`Composer.tsx:832-872`). During IME composition no key acts
   (`:832-833`). The arrow keys move and wrap. Enter or Tab picks. Escape
   closes the list until the text changes (`:826`, `:869`).
5. **Pick** (`Composer.tsx:386-397`). The text from `@` to the caret
   becomes `@Name ` with a space. The caret goes after the space. Only a bot
   row is kept as a pick: `everyone`, a person and `@devs` store no id
   (`src/lib/mention-picks.ts:12-13`).
6. **Where the picks live.** In two maps in the memory of the page, by draft
   (`src/lib/mention-picks.ts:5-6`). They are not saved with the draft. A
   reload loses them (inferred from the code).
7. **Send** (`Composer.tsx:581`, `:596`, `:600-619`). `picks.ids(body)`
   keeps the picks whose names the final text still tags, at most 20
   (`src/lib/mention-picks.ts:18-22`). The store posts them as `mentions`.
   An empty list is left out of the body (`src/state/store.tsx:2341`,
   `:2586`).
8. **After the send** the picks are cleared (`Composer.tsx:623`). A failed
   send gives back the words, the same `sendId` and the picks
   (`Composer.tsx:200-204`, `:589`; `src/lib/mention-picks.ts:29-36`).
9. **The body has no sender field.** The server takes the sender from the
   session (`src/state/store.tsx:2580-2587`).

### 3.6 A person's line in a room: the intake (`server/routes/channels.ts:374-503`)

`bot-coordination.md` section 3.3 has the order of the checks. These are the
mention parts:

1. `parseMentionPicks(body.mentions)`. Not a list, more than 20, or one id
   that is not `^[\w-]{1,128}$`: 400 "mentions must be a list of up to 20 bot ids"
   (`:396-397`). The ids are not checked against the room or against access.
2. **The source.** A loopback call with no browser origin, on a server that
   the desktop does not manage, is stamped `via: "api"` and logged
   (`:419-426`). The sender and the trigger come from the auth, never from
   the body (`:489-490`, `:497`).
3. **Idempotency.** The key is `group:<room>:<thread>:<sendId>`. The
   fingerprint is the text, the reply target and the mode, not the picks
   (`server/send-idempotency.ts:68-70`; `:80-82` at `eb9059671`). A resend with the same `sendId` and
   text but other picks returns the first receipt and is not an error.
   With no `sendId` there is no dedupe (`server/send-idempotency.ts:47`;
   `:60` at `eb9059671`).
4. **The same-name refusal**, 409, before the queue (`server/routes/channels.ts:473-477`, section 3.3).
   The check for the program text keys on `loopback` and no browser origin,
   but not on the desktop flag. So on a desktop-managed server a program gets
   the text with ids, and its line is not stamped `via: "api"` (`:422-423`
   compared with `:474`).
5. **Holds** from the text, in chat mode (`:478`, section 3.14).
   (Changed in v0.1.198.) During a restart hold, the holds of the line
   are applied, and then `startGroupTurn` refuses the line with 409
   (`server/routes/channels.ts:553`, `:572`; `server/index.ts:10557` at
   `68e42e6e61`). See item 2 of the section "Changes up to `68e42e6e61`".
6. **The board** (a team board feature) can add its own bot id to the picks
   (`:479-480`).
7. **Queue or start.** The picks go into the queue item, or into
   `startGroupTurn` (`:483-502`).

### 3.7 Who answers a room line (`server/index.ts:10684-10704`, `server/store.ts:217-248`)

1. **Pointed pages first.** When the person pointed at parts of a member's
   page, the page's bot answers, then the bots that the text names
   (`server/room-pointed.ts:43-47`).
2. **`@everyone`** or **`@all`** anywhere in the line: every member that is
   not hidden, in member order (`server/store.ts:224`) (changed after
   v0.1.187).
3. **Named bots**, after the picks resolve ties, in the order of the text.
   An ambiguous name is dropped (`server/store.ts:225-226`). Then the members of each
   tagged department, with no repeats (`server/store.ts:227`) (changed
   after v0.1.187).
4. **Auto room and a quote.** In an Auto room, a reply to a bot's message
   makes that bot the lead (`server/index.ts:10616`). In other rooms a
   quote does not choose (correction above).
   (Changed in v0.1.198.) In an Auto room thread, a line with no tag and
   no quote makes the bot that the person last named alone the lead. Then
   the decision model does not run (`server/index.ts:10577-10578`,
   `:10645` at `68e42e6e61`).
5. **The default responder** (`server/store.ts:238-247`):
   - `everyone`: every member that is not hidden.
   - `member`: the lead. A hidden lead gives nobody (`server/store.ts:239-241`). The room
     then posts the archived-lead line (`server/index.ts:10712-10714`).
   - `auto`: the decision model runs only when no tag resolved, the room has
     more than one member that can answer, it is not a goal and no page was
     pointed at (`server/index.ts:10703-10704`). It has 1,500 ms and needs a
     probability of 0.6 (`server/decider/room-routing.ts:4-6`). It can answer
     `__everyone__` (`:98`). Else the fallback bot, else the first member.
     (Changed in v0.1.199.) 1,500 ms is now only the default. The limit
     comes from `decider.timeouts.roomRoutingMs` of `config.json` (50 to
     30,000 ms), else 5,000 ms on Workers AI
     (`server/decider/index.ts:97-102` at `551b3a887f`). See item 1 of the
     section "Changes up to `551b3a887f`".
   - `mentions`: nobody.
6. **An archived bot named in the line** gets the line
   `{bot} is archived and can't respond — restore it or mention an active room member.`
   (`server/index.ts:10672-10683`; `src/locales/en.json:409`).
7. **Held members that the line does not name** are skipped, and the line
   is kept for them. A line that names a held member with no stop word
   released it at the intake, before this step (section 3.14).
8. **Nobody left:** `No active room members can respond — restore an archived bot or add an active member.`
   and no turn (`server/index.ts:10706-10723`).
   - **A people-only line** (changed in v0.1.193, Team Cloud only): a
     line that tags only people, or a department with people, and no bot
     and not `@everyone`, starts no turn and gets no line
     (`server/index.ts:10671-10673` at `eb9059671`). See item 1 of the
     section "Changes up to `eb9059671`".
9. **The round** runs the responders one after another, in one promise
   chain for each room thread (`server/index.ts:10757-10830`). It never
   runs two at the same time in one thread. A bot already in `spoken` is
   skipped (`:10798`).

This explains two orders that the evidence shows. With `@everyone` the turns
follow the member list. With named bots they follow the text
(`docs/verification/evidence/mentions/multi-bot-messages.json`;
`server/room-roots.e2e.test.ts:588-606`).

### 3.8 `@everyone` in each place

| Place | What `@everyone` does | Lines |
|---|---|---|
| A person's room line | Every member that is not hidden answers. It wins over tags and over an ambiguous name. `@all` does the same (changed after v0.1.187) | `server/store.ts:224`; `src/lib/group-routing.test.ts:111`; `server/comms.test.ts:99-105` |
| A bot's reply in a room | Wakes only the members that did not speak yet in the round | `server/index.ts:10384-10388`; `server/room-roots.e2e.test.ts:608-625` |
| A one-to-one chat | Not a tag. The picker has no `everyone` row. No chip | `src/components/Composer.tsx:349`; `docs/verification/mentions.md:25`, `:161-165` |
| A bot-to-bot channel | Not offered. The responder is always `mentions` | `server/store.ts:195` |
| The decision model | Its answer `__everyone__` at 0.6 or more makes every member answer | `server/decider/room-routing.ts:7`, `:98`; `server/index.ts:10779` |
| The team map | Goes to the Chief alone. The Chief decides who it concerns. A pure stop line goes to every tagged bot. `@all` does the same (changed after v0.1.187) | `src/lib/map-composer.ts:38`, `:62-76`; `server/chief-of-staff.ts:26-28` |
| Voice in a room call | "Everyone, …" becomes `@everyone …` | `src/lib/group-call.ts:24-28` |
| Holds | `@everyone` and `@all` hold or release every member | `server/room-holds.ts:71-84`, `:103-113` |

`@all` is a second form of `@everyone` in a person's room line, in a bot's
reply, on the team map and in the holds (`shared/everyone-mention.ts:4`;
`server/store.ts:224`; `server/index.ts:10370`;
`src/lib/map-composer.ts:38`; `server/room-holds.ts:71-83`). In a
bot-to-bot channel a typed `@all` also routes, because the channel reads
the line with `roomResponders` and the kind `mentions`. Voice does not
make `@all`, and the decision model does not answer it. The @ list has no
`all` row (`src/components/Composer.tsx:360`) (changed after v0.1.187).

### 3.9 Mentions in a bot's reply: hops (`server/index.ts:10356-10412`)

1. **The text** is the bot's last reply of the turn (`:10239`). A working
   note that is not the final reply wakes nobody
   (`server/room-holds.e2e.test.ts:223-243`).
2. **Follow only when all are true** (`server/index.ts:10359-10366`):
   - The turn follows mentions (`followMentions`, default true).
   - The turn's runtime node is a root.
   - The bot handed out no work with `coordinate_bots` in this turn.
   - The round is not cancelled.
   - The hop is less than `MAX_GROUP_HOPS = 3` (`server/index.ts:9409`).
   - The reply is not empty.

   So a mention in a hand-off turn wakes nobody
   (`server/room-coordination.e2e.test.ts:210-221`).
3. **Missed tags.** A tag of a bot outside the room adds the line
   `{name} isn't in this room, so that mention didn't reach them — add them to the room to bring them in.`
   A shared name adds the line of section 3.3 (`server/index.ts:10370-10383`;
   `server/same-name-mentions.ts:59-71`).
4. **Who is next:** `roomResponders(reply, other members, {kind: "mentions"})`
   (`server/index.ts:10386`). There are no picks for model text, so a shared name wakes
   nobody. A reply that names nobody ends the chain.
5. **The repeat rule** (`:10384-10388`). A bot that spoke before this reply
   answers again only when the reply names it by its own name (not by
   `@everyone`), and it took no turn since this reply. A bot that did not
   speak before this reply, but spoke since in this chain, is skipped. So
   one reply never runs one bot two times
   (`server/room-roots.e2e.test.ts:588-606`).
6. **Order.** The next bots run one after another, depth first: a bot's own
   mentions are followed before the loop goes on (`:10389-10411`).
7. **Each hop** is a new root in the runtime, not a child. Its requester is
   the person, and the server writes its brief as
   `Mentioned by <name> (hop N): <text>` (`server/index.ts:9454-9459`;
   `server/room-roots.e2e.test.ts:548-567`). The text after the colon is the
   newest bot text in the thread, so it is model output. The brief is
   stored on the assignment (`server/runtime-coordinator.ts:380`).
8. **The end.** Hop 3 is the last that runs. A tag in a hop-3 reply starts
   nothing, and no line says so (`server/room-roots.e2e.test.ts:569-586`).
9. **The number of turns** of one line is limited by the 3 hops and by the
   repeat rule. No fixed total was found.

### 3.10 A busy member

1. **Wait.** Before a member's turn, `waitForChatRoomMember` shows
   `{bot} is finishing another conversation — will reply here when free`
   and waits for the bot (`server/index.ts:4302-4351`;
   `src/locales/en.json:348`). Since v0.1.190 the wait starts only when the
   bot is busy in the same room thread, busy in a one-to-one thread, or at
   its thread limit with its other room threads (`roomTurnBlocked`,
   `server/index.ts:4150-4153` at `54a74441f`). The wait has a limit of 30 minutes by
   default, set by an environment variable, at least 1 second
   (`server/group-goal-run.ts:8`).
2. **Time out.** `{bot} stayed busy in another conversation for {count} minutes — skipped this round`
   (`src/locales/en.json:395`). Nobody answers for that bot.
3. **The last check.** When a one-to-one turn takes the bot after the wait,
   the room skips it with `{bot} is busy in another conversation — skipped this round`
   and does not queue it (`server/index.ts:9544-9559`). Since v0.1.190 this
   check also skips the bot when its room threads fill its thread limit
   (`server/index.ts:9524-9530` at `54a74441f`).
4. **One bot in two threads.** `claimGroupMemberBot` checks and claims the
   member lock in one synchronous step (`server/index.ts:4141-4146`). So two
   threads that wake on the same release cannot both run the bot. Since
   v0.1.190 this is wrong: two room threads can both run the bot when its
   thread limit allows. The synchronous claim now keeps the count under the
   limit. On Starter the limit is 1, so the old rule holds there
   (`server/index.ts:4155-4160`; `server/room-member-lock.ts:18-22`;
   `server/bot-thread-limits.ts:22` at `54a74441f`).
5. **A speaker that is still stopping.** When the round starts and a stopped
   speaker is not cleared yet, the round posts
   `{bot} is still stopping — this message was not dispatched` and ends
   (`server/index.ts:10760-10769`). The person's row stays. No code that
   sends it again was found.
6. **The queue on the wire.** The room shows each waiting member, its place
   and the bot it waits for: `[First,"running",1,2,null], [Second,"queued",2,2,First]`
   (`server/room-queue.e2e.test.ts:82-86`).

### 3.11 The queue: picks travel and merge

1. **Kept.** A room item has `mentions?: string[]`, "Bot ids picked from the
   @ list" (`server/channel-queue.ts:21-22`). The item is saved in the
   durable follow-up table before it goes into memory (`:86`, `:90-91`).
   After a restart, the `pending` rows come back with their picks (`:35-52`).
   The one-to-one queue does the same (`server/steer-queue.ts:46-47`,
   `:138-140`, `:61-79`).
2. **Merged.** Lines of the same sender merge into one turn. The identity
   has no picks (`server/channel-queue.ts:214-219`;
   `server/steer-queue.ts:259-266`). In a room the limits are 30 items and
   a gap of 120 s (`server/admission.ts:20-40`). The one-to-one drain has no
   item limit (`server/steer-queue.ts:206`).
3. **The merged turn** (`server/index.ts:10853-10861`):
   - It joins the texts with a blank line.
   - It takes the sender and the trigger of the first item.
   - It puts the picks of all items in one list, with repeats.
   - It takes the reply target of the last item.

   So the picks of line A also choose for the tags of line B. A line for the
   default responder that queues after a line with a tag goes to the tagged
   bot only, because routing reads the joined text. Each row in the
   transcript still has its own sender (`:10628-10654`).
4. **Lost.** When the room is gone at drain time, the runner returns and the
   rows are settled with no transcript row (`server/index.ts:10848-10851`;
   `server/channel-queue.ts:204`).
5. **Steer.** A queued room line can steer the running speaker only when it
   names that speaker. A line that names nobody steers the speaker, unless
   the speaker does handed work and is not the lead
   (`server/room-steer-addressee.ts:11-19`; `server/routes/channels.ts:556-564`).
   The names come from the text and the picks of the whole head group
   (`:556`).
6. **Not on the row.** A steered or drained line is written to the
   transcript with no picks (`server/routes/channels.ts:619-630`;
   `server/steer-queue.ts:217-231`; `server/index.ts:10626-10665`).
   (Changed after v0.1.198.) A one-to-one row now carries the pointed
   chips (`pointed`), but still no picks (section "Changes up to
   `741b0e8684`", item 1).

### 3.12 A mention in a one-to-one chat

1. The route checks the picks like a room (`server/routes/bot-messages.ts:217-218`).
   It passes them on only for a typed line, not for a widget press or an app
   message (`:358`). A goal ignores them (`:247-258`).
2. A mention starts no other bot. The bot of the chat answers
   (`docs/verification/evidence/mentions/direct-messages.json`).
   (Changed in v0.1.193.) On a Team Cloud, in a shared chat that is not
   the person's own, a line that tags only people starts no turn. The
   line is stored with `peopleOnly: true`
   (`server/routes/bot-messages.ts:345-357` at `eb9059671`). See item 2 of
   the section "Changes up to `eb9059671`".
   (Changed in v0.1.201.) A line that attaches a page from the browser
   skips the people-only check and starts a turn
   (`server/routes/bot-messages.ts:382` at `3597bf62b6`; section "Changes
   up to `3597bf62b6`", item 2).
3. The turn reads the tags from the text, with person tags removed, among
   the bots that this bot can reach, and with the picks
   (`server/index.ts:8136-8148`). The comment says: "a bot is never told
   about a peer that coordinate_bots would refuse".
4. The prompt part `mentions` is:
   `The user named these existing teammates: <name> (<id>), …. Use coordinate_bots when their contribution is needed; do not substitute native helper agents for these bots.`
   (`server/index.ts:8285`). It is built from stored records. The name goes
   through `peerName`, which removes `[` and `]` and cuts it to 80
   characters (`server/peer-roster.ts:282-284`).
5. The part is in the volatile half of the system prompt
   (`server/system-prompt.ts:49`). `mentionTurn: true` tells each driver to
   send that half again, even when it did not change
   (`server/index.ts:8329`; `server/contracts.ts:179-180`).
6. A turn of the bot API or a read-and-draft turn gets no `mentions` part
   (`server/index.ts:8286`).
7. `mentionPrompt` in `server/system-prompt.ts:336-341` has other text. Only
   its test calls it.
8. **The answer of a tagged teammate** (changed in v0.1.190). When the bot
   asks a tagged teammate with `consult`, the teammate's answer shows in
   this chat as a text row in the teammate's name, not as a teammate row.
   The `mentions` part then also says "do not repeat it"
   (`server/tagged-answer.ts:11-25`; `server/index.ts:3915-3919`, `:8270`
   at `54a74441f`). Item 2 stays true: the tag itself starts no other bot.
   The bot of the chat decides to ask. See the section "Changes up to
   `54a74441f`".

### 3.13 `post_to_room`: a bot posts in another room (`server/index.ts:13743-13845`)

1. The tool argument `mention_ids` becomes `mentionIds`. The same parser
   checks it: 400 "mention_ids must be a list of up to 20 bot ids"
   (`server/same-name-mentions.ts:44-55`).
2. A shared name with no id: 409 with the program text, ending
   `Post it again with the id of the one you mean in mention_ids.`
   (`server/same-name-mentions.e2e.test.ts:156-172`).
3. The post is a row with the role `bot` and starts no turn (`server/index.ts:13743`).
   So the ids only pass the same-name check. They are not stored, and the
   named bot does not wake.
4. Limits: 3 posts in one turn (`server/index.ts:1604`), 4,000 characters
   (`:9440`), and a budget for each room (`:13776-13798`). The route has no
   idempotency key.
5. The sender is the bot of the turn's capability, never the body
   (`:13746-13749`).

### 3.14 Holds by mention (`server/room-holds.ts`)

The design credit is in the file: "The design follows Hermes Agent's desktop
group chat (MIT), ported to this room model rather than copied"
(`server/room-holds.ts:1-4`). The reference's `NOTICE` does not list it.

1. **When.** At the intake, before the queue, so that a stop reaches a
   member that works now (`server/index.ts:4244-4256`). The tags come from
   `mentionedBots` with the picks.
2. **Hold.** A stop word (stop, halt, pause, and the Stop words of many
   languages) within 2 words of a tag holds that bot (`server/room-holds.ts:9-19`, `:54-69`).
   "stop this bridge" is a task, not a stop (`:58-62`).
3. **Release.** A tag with no stop word releases the bot (`:103-113`). So a
   plain mention of a held bot is a resume.
4. **Quotes and code.** Text in quotes or code counts only by the tags in it
   (`:28-52`).
5. **Everyone.** `@everyone`, `@all` or a bare "resume" works on all
   (`:71-92`).
6. **While held**, up to 20 lines for the bot are kept, one time each
   (`:151-159`). The bot gets them when it comes back
   (`server/index.ts:4270-4288`).
7. Only room members can be held (`server/room-holds.ts:135`).

### 3.15 Mention notifications (`server/notify.ts:95-114`)

These are for a bot that names the person, not for a person that names a
bot.

1. Not in a bot-to-bot channel (`:101`).
2. Only for a turn that ended well and was not stopped (`server/index.ts:6809`).
3. Only from the speaking bot's own text lines of that turn (`server/notify.ts:102-104`).
4. The first line with a person tag gives the text. The title is
   `{bot} in {room} mentioned you` (`src/locales/en.json:341`, `:344`).
5. A bot with `notifications: false` gives no notification (`server/notify.ts:59`).
6. On a shared workspace the profile name is not passed
   (`server/index.ts:6809`).

### 3.16 The prompt text about mentions

All of these come from stored records, not from model output. The hop brief
(section 3.9, item 7) is the one exception.

- Room turn: `To bring a teammate in, mention them like @Name — they'll see the conversation and respond.`
  and, not in a channel, `To get <user>'s attention or ask them something blocking, write @you.`
  (`server/index.ts:9955`).
- With the coordination tools: `Plain @mentions are only for conversational replies in this room.`
  (`server/index.ts:9958`).
- The bots outside the room: `An @mention only reaches the members of this room. The bots between the markers below are NOT in this room, so an @mention will not reach them, but you can reach any of them yourself with coordinate_bots`
  (`server/peer-roster.ts:431-443`). The list is fenced. Each name has its
  `[` and `]` removed, so a name cannot fake a fence (`:407-409`).
- The room roster lists every member record with no hidden filter
  (`server/index.ts:9937-9940`).
- The Chief: `When the person writes to @everyone on the Team map, it comes to you alone, so you decide who it concerns`
  (`server/chief-of-staff.ts:28`). The reason (`:26-27`): one line to 13
  bots cost about 13 model turns, and most of the bots had nothing to do.
- (Changed in v0.1.200.) A tag of a connected app in a one-to-one chat
  puts a note before the person's line: use the tools of that app first
  (`appMentionPrompt`, `server/system-prompt.ts:284-296` at `3597bf62b6`).
  It is built from the slugs and a fixed table. See the section "Changes
  up to `3597bf62b6`", item 1.

### 3.17 Bot names

1. `createBot` only trims the name, or picks a free default name
   (`server/store.ts:1279`; `server/names.ts:12-20`).
2. The profile patch needs a name that is not empty, has one line and has at
   most 100 characters (`server/bot-profile.ts:42-47`).
3. No rule makes a name unique, and no name is reserved. So:
   - A bot named "everyone" or "all" takes that tag in its room. Then
     `@everyone` (or `@all`) reaches only that bot, and no tag reaches every
     member (`shared/everyone-mention.ts:14`;
     `shared/everyone-mention.test.ts:18-23`) (changed after v0.1.187).
     A department with that name does the same.
   - A bot named "you" loses each tie to the owner
     (`shared/person-mention.ts:18-24`).
   - A bot named "devs" takes the bug-report tag (`shared/devs-mention.ts:18-24`).

## 4. The data

### 4.1 On the wire and in storage

| Data | Shape | Where | Lines |
|---|---|---|---|
| Picks on a send | `mentions?: string[]`, at most 20, each `^[\w-]{1,128}$`, repeats removed | `POST /api/groups/:id/messages`, `POST /api/bots/:id/messages` | `shared/room-mentions.ts:4`, `:42-47` |
| Picks of a bot's post | `mention_ids` in the tool, `mentionIds` on the internal route | `POST /api/internal/post-to-room` | `server/same-name-mentions.ts:44-55` |
| A queued room line | `ChannelQueueItem {id, text, replyToId?, sendId?, mode, via?, sender?, trigger?, reaction?, mentions?, pointed?, queuedAt}` | memory, and the payload of the durable follow-up row | `server/channel-queue.ts:11-26`, `:90` |
| A queued one-to-one line | the steer item, with `mentions?: string[]` | memory and the follow-up row | `server/steer-queue.ts:22-48`, `:140` |
| A stored person line | `{id, at, role: "user", kind: "text", text}`, and the server-side `sender`, `via`, `sendId`, `queueId` | the messages store. **No picks, no resolved ids** | `server/index.ts:10626-10665`; `docs/verification/evidence/mentions/channel-messages.json:34-40` |
| A stored bot line | `{role: "bot", from: {botId, name, color}, …}` | the messages store | `docs/verification/evidence/mentions/channel-messages.json:42-52` |
| A missed tag | an activity row, `tool: {name: <line>, ok: false}` | the room thread | `server/index.ts:10374-10383` |
| The default responder | `{kind: "member", botId} \| {kind: "everyone"} \| {kind: "mentions"} \| {kind: "auto", fallbackBotId?}`. A reader treats an unknown kind as the lead | the room record | `packages/phone-protocol/src/wire.ts:794-803` |
| Turns per member | an integer from 1 to 5, default 1 | the room record | `server/room-round-turns.ts:6`, `:21-35` |
| Holds | `holds?: Record<botId, {at, noted?}>`, `heldMessages?: Record<botId, {threadId, messageId}[]>` (at most 20 for each bot) | the room record | `packages/phone-protocol/src/wire.ts:885-920`; `server/room-holds.ts:19` |
| A routed reply | `routedBy {provider, probability}` (two decimals) | the bot reply | `server/index.ts:10783`, `:10802-10803` |
| The room queue | `[botId, state, position, of, waitingForBotId]` for each waiting member | the room event | `server/room-queue.e2e.test.ts:82-86` |
| The bot colour | `color`: one of 12 names (green, blue, red, orange, purple, cyan, pink, yellow, teal, coral, silver, chrome) | the bot record | `packages/phone-protocol/src/wire.ts:71-74`, `:284` |
| Whom a line reached (changed in v0.1.194, Team Cloud) | `reach?: { people: string[]; bots: string[]; unseen: string[] }`, names only | the person's room line | `packages/phone-protocol/src/wire.ts:588` at `26a102f16` |
| Where an inbox answer goes (changed in v0.1.194, Team Cloud) | `replyIn?: string` (the thread title), `replyPrivate?: true` | the inbox row | `packages/phone-protocol/src/inbox.ts:65`, `:67` at `26a102f16` |

The tag itself is only text. To know which bot a stored line meant, the
reference reads the text again with today's bots. A rename or a delete
changes the answer (`docs/verification/mentions.md:190-191`).

(Changed in v0.1.200.) A one-to-one send can also carry `apps?: string[]`,
at most 5 app slugs. They go only into the prompt of the turn, not onto
the row or the queue item (`shared/app-mentions.ts:2-10`;
`server/routes/bot-messages.ts:256-257` at `3597bf62b6`; section "Changes
up to `3597bf62b6`", item 1).

### 4.2 In the memory of the window

- `picksByDraft: Map<draftId, {id, name}[]>` and `pickedNames: Map<botId, name>`
  (`src/lib/mention-picks.ts:5-6`). `pickedNames` is for all drafts and is
  never cleared.
- A draft id is `group:<room>:<thread>` or `bot:<bot>:<thread>`
  (`src/components/Composer.tsx:175-176`).
- `MentionPeer {name, hidden?, color?, person?}` and
  `MentionRange {start, end, color?, you?, person?}` (`src/lib/mentions.ts:8-11`).
- `MentionChoice {id, name, bot?, person?, team?, all?, devs?}`. A person
  row has the id `person:<email>` (`src/components/MentionMenu.tsx:16`,
  `:22-24`). That id is never sent.

### 4.3 Limits

| Limit | Value | Lines |
|---|---|---|
| Picks on one send | 20 | `shared/room-mentions.ts:4` |
| App tags on one send (changed in v0.1.200) | 5, one-to-one chat only | `shared/app-mentions.ts:2` at `3597bf62b6` |
| Length of one pick id | 1 to 128 | `shared/room-mentions.ts:45` |
| Query of the picker | 24 characters | `src/lib/mentions.ts:23` |
| Hops of bot mentions | 3 | `server/index.ts:9409` |
| Turns per member in a round | 1 to 5 | `server/room-round-turns.ts:6` |
| Lines kept for a held bot | 20 | `server/room-holds.ts:19` |
| Words between a stop word and a tag | 2 | `server/room-holds.ts:9` |
| Wait for a busy member | 30 minutes, at least 1 second | `server/group-goal-run.ts:8` |
| Decision model | 1,500 ms, probability 0.6. (Changed in v0.1.199.) 1,500 ms is the default; `config.json` can set 50 to 30,000 ms, and Workers AI gets 5,000 ms (section "Changes up to `551b3a887f`", item 1) | `server/decider/room-routing.ts:4-6`; at `551b3a887f`: `server/decider/index.ts:26-28`, `:97-102`, `room-routing.ts:5` |
| Room posts by one bot turn | 3, and 4,000 characters each | `server/index.ts:1604`, `:9440` |
| Choices in a same-name text | 12, then "and N more" | `server/peer-roster.ts:242-250` |
| Merge of queued room lines | 30 items, 120 s between items | `server/admission.ts:20-40` |
| A bot name | 100 characters, one line | `server/bot-profile.ts:42-47` |
| A name in a prompt | 80 characters | `server/peer-roster.ts:260` |

## 5. The UI

### 5.1 The @ list (`src/components/MentionMenu.tsx`)

- A box of 18 rem width and at most 18 rem height, above the message box,
  at its start side, so it moves in right-to-left text (`:43`).
- Each row has an icon, the name, a kind label and a description
  (`:46-77`):

  | Row | Icon | Kind label | Description |
  |---|---|---|---|
  | Bot | its avatar, animated only when highlighted | "Agent" | its title, or "Chief of Staff" for an untitled Chief |
  | `everyone` | the people icon | "Group chat" | "1 bot in this chat", "{count} bots in this chat" (hidden members not counted) |
  | Person | the face of the person | "Person" | none |
  | Department (the map, and a room with two or more departments, changed after v0.1.187) | the people icon | "Department" | "{count} bots in this department" |
  | `everyone` on the team map | the people icon | "Group chat" | "The only bot here", "All {count} bots" |
  | `@devs` | a bug icon | "Developers" | "Report a bug to <product>" |

- **Two bots with the same name** differ only by the title in the list
  (`src/components/Composer.mentions.test.ts:85-92`).
- Mouse: hover moves the highlight, a click picks (`MentionMenu.tsx:56-57`). The keys are
  in section 3.5.
- Screen readers: the list is a `listbox` named "Tag a bot", each row an
  `option` with `aria-selected` (`MentionMenu.tsx:41-55`). The text box has no
  `aria-activedescendant` or `aria-controls`, so a screen reader does not
  hear the highlighted row while the focus stays in the box. A search of
  `Composer.tsx`, `MapComposer.tsx` and `MentionTextarea.tsx` finds none of
  these attributes.
- No empty state: with no match the list does not show.

### 5.2 Chips in the message box (`src/components/MentionTextarea.tsx`)

1. A real `textarea` is on top. Its text is transparent and its caret shows
   (`src/styles.css:54-58`). Behind it, a copy (the mirror) with
   `aria-hidden` draws the same text with chips (`MentionTextarea.tsx:50-52`).
2. The mirror copies 16 layout properties, the width and the scroll of the
   box, so each letter is under its caret place (`:6-7`, `:17-26`). The
   chip style changes no padding, border or weight, so the caret does not
   move (`src/styles.css:17-18`).
3. The box grows to at most 6 lines (`MentionTextarea.tsx:27-36`).
4. Right-to-left: the mirror gets the same `dir`, and `unicode-bidi: plaintext`,
   so each paragraph takes its own direction (`MentionTextarea.tsx:50`; `src/styles.css:47-53`).
   `docs/verification/mentions.md:33-55` records the bug before this fix.
5. During IME composition the mirror hides and the native text shows
   (`MentionTextarea.tsx:54-56`; `src/styles.css:59-64`).
6. In forced-colours mode (high contrast) the mirror hides, so there are no
   chips (`src/styles.css:75-78`).
7. The box draws no "you" chip, because it passes no person
   (`MentionTextarea.tsx:51`).

### 5.3 Chips in the chat

- A person's own line: plain text with chips, through `ThreadRefText`. No
  "you" chip (`src/components/ThreadRefs.tsx:128-142`).
- A bot's text: Markdown with a remark plugin that draws chips in text
  nodes and skips links and code (`src/lib/mentions.ts:100-126`;
  `src/components/ChatMarkdown.tsx:923-928`). A bot that writes the person's
  profile name gets the "you" chip (`src/components/RoomTextMessage.tsx:95`,
  `:227-229`).
- The cache key of a rendered block has the name, hidden state, person flag
  and colour of each peer. So a rename or a new colour draws the chips again
  (`ChatMarkdown.tsx:832-838`, `:924`).
- **The chip is found by name.** With two members of the same name, the chip
  takes the colour of the first one in the roster. A pick of the second bot
  does not change it (`src/lib/mentions.ts:60-70`).
- A renamed, deleted or hidden bot shows as plain text in old lines
  (`src/components/MentionText.test.ts:26-30`; `docs/verification/mentions.md:190-191`).
- `@everyone` and `@all` are drawn only in rooms (`src/lib/mentions.ts:80`).
  A department name is drawn too, with no colour (changed after v0.1.187).
- A tagged teammate's answer in a one-to-one chat is a row in the
  teammate's name. Regenerate skips it and stays on the last reply of the
  chat's own bot, but never goes past the person's line (changed in
  v0.1.190; `src/lib/turn-tail.ts:30-45` at `54a74441f`).

### 5.4 Colours (`src/styles.css:19-42`, `src/lib/mascot.ts:51-64`)

- A chip of a bot sets `--mention-color` to the hex of its colour name. Only
  a name that is a key of the palette map becomes CSS. This stops a crafted
  colour value from reaching CSS (`src/lib/mentions.ts:81-82`).
- `.mention-highlight`: text with 30% of the colour mixed into the ink,
  background with 24% into the inset, underline in the colour
  (`src/styles.css:19-30`).
- `@everyone` and a peer with no colour: grey (`--color-ink-secondary`).
- A person: a dotted underline (`:31-33`).
- "you": the accent colour, bold, with padding (`:34-42`).
- In the person's coloured bubble of a one-to-one chat, a chip mixes 22% of
  its colour into the bubble inset (`src/styles.css:3728-3732`). The test
  checks contrast of 4.5:1 or more for each skin and each colour
  (`src/lib/user-bubble-tone.test.ts:63-98`). The same 22% is also in
  TypeScript (`src/lib/user-bubble-tone.ts:15`), and only the test uses it.
- The record of the manual check gives a lowest text contrast of 6.24:1 over
  70 pairs of colour and skin (`docs/verification/mentions.md:98-103`).
- `mascotBodyColor` changes only the avatar body, not the chip
  (`packages/phone-protocol/src/wire.ts:288`).

### 5.5 Who will answer

- The placeholder of a room box: "Message {name} ({hint})" with "everyone
  responds", "@ to bring a bot in", "The decision model picks who responds"
  or "{name} responds" (`src/components/Composer.tsx:911`;
  `src/components/composer-simple.ts:73`).
- The empty room: "Everyone responds unless you @mention specific bots.",
  "Mention a bot with @ to bring them in.", "{name} responds by default.
  @mention someone else to choose them instead." (`src/lib/group-routing.ts:30-38`).
- The header select and the panel "Who responds": a member as the lead,
  "Let <product> choose", "Everyone", "Only who I @mention", and turns per
  member from 1 to 5 (`src/components/RoomHeader.tsx:31-64`;
  `src/components/room-panel/ResponderPage.tsx:11-76`). Two leads with the
  same name have the same text in the select (`RoomHeader.tsx:51-54`).
- Above a bot's room message: "<bot> → <names>". It lists the author of the
  quoted message, then each room bot that the text tags, live while the
  reply streams (`src/lib/room-addressees.ts:12-35`;
  `src/components/GroupView.tsx:118-122`).
- **There is no warning before the send.** `roomRouteForComposer` knows that
  a typed shared name will be refused (`src/lib/group-routing.ts:56-57`,
  `:77`). The composer uses it only for the image check
  (`Composer.tsx:297-303`). The person learns of the refusal only from the
  409.

### 5.6 The team map (`src/components/MapComposer.tsx`, `src/lib/map-composer.ts`)

- The rows: `everyone` (when there are 2 or more bots), the departments,
  then the bots. Hidden bots are not offered (`MapComposer.tsx:36`, `:47-51`).
- A pick stores no id. The targets come from the text by name, so only the
  first of two bots with the same name can be reached (`map-composer.ts:44-47`).
- A live hint: "Tag a bot with @ to send", "Goes to {count} tagged bots,
  each in its own chat", "Goes to {name}, who passes it on to the bots it
  concerns" (`MapComposer.tsx:96-97`, `:140-142`).
- Send: when the line goes through the Chief, the window first asks
  `POST /api/stop-line`. When that call fails, the line goes to each tagged
  bot (`MapComposer.tsx:83-86`). The window then makes one send for each
  bot, each with a new `sendId` (`:87`).

### 5.7 Access in the window

- A room with a member that the person can only view shows no message box,
  but a line that says so: "writing there makes every bot in it answer"
  (`src/components/bot-access/RoomComposer.tsx:6-11`).
- The one-to-one list hides hidden bots and bots hidden from the sidebar,
  but not bots that the person can only view (`Composer.tsx:353`).
- The room list shows hidden members. They get no chip and no turn
  (`Composer.tsx:350`; `src/lib/group-routing.ts:64`).

### 5.8 Voice in a room call (`src/lib/group-call.ts`)

- "Atlas, can you take this?" becomes `@Atlas can you take this?`.
  "Everyone, …" becomes `@everyone …` (`:24-38`). These rules use their own
  regular expressions, not the shared grammar.
- In a `mentions` room, speech that names nobody is not sent. The call says
  "Say a member's name — or say everyone." (`GroupCallView.tsx:303-309`).
- A spoken line has no picks and no `sendId` (`GroupCallView.tsx:312`).

## 6. The tests

| Area | What the tests fix | Lines |
|---|---|---|
| Grammar | Boundaries (`(`, `**`, `【`, full-width), no tag after a letter or `/`, no tag before a letter, number, mark, `_` or a supplementary letter, offsets right after `İ` and emoji | `shared/room-mentions.test.ts:47-51`; `src/lib/mentions.test.ts:8-59`; `server/comms.test.ts:31-62` |
| Same name | A pick chooses one. Both picked keep the line order. No pick gives `ambiguous`. A repeated tag is reported one time. A hidden twin does not make a name ambiguous. The longest name wins | `shared/room-mentions.test.ts:12-45` |
| Picks field | `undefined` and `null` are absent. A string, a number, a space, 129 characters or 21 ids are refused. 20 is accepted | `shared/room-mentions.test.ts:58-73` |
| Refusal texts | The exact person text and program text, with 2 and 3 bots | `server/same-name-mentions.test.ts:12-63` |
| End to end, same name | A pick wins over the lead. A refused line is not stored. A picked line queues and is answered one time. 400 for bad picks. A one-to-one chat lists both bots. `post_to_room` needs `mention_ids`. A bot reply wakes neither twin | `server/same-name-mentions.e2e.test.ts:88-207` |
| Who answers | Lead, a tag overrides the lead, `everyone`, `mentions`, `@everyone` in a `mentions` room, the auto fallback, a hidden fallback | `server/comms.test.ts:64-98`; `server/decider/auto-room-compat.test.ts:26-47` |
| Decision model | A tag skips the model. `__everyone__` makes each member answer. Below 0.6 the lead answers | `server/decider-rooms.e2e.test.ts:216-290`; `server/decider/room-routing.test.ts:64-113` |
| Quote | A tag wins over a quote. In an Auto room a quote picks the quoted bot. A tag of a paused bot is not sent to another bot | `server/room-quoted-replies.e2e.test.ts:100-190` |
| Hops | Each responder is a root. Hops 1 to 3 run, hop 4 does not. A nested tag runs a bot one time. A bot's `@everyone` skips bots that spoke | `server/room-roots.e2e.test.ts:152-177`, `:548-625` |
| Hand-off | A tag in a hand-off turn wakes nobody | `server/room-coordination.e2e.test.ts:210-221` |
| Tagged answer (changed in v0.1.190) | A consult to a tagged teammate leaves a text row in its name with the person's request id. An untagged teammate keeps the teammate row. No row while the consult runs | `server/tagged-answer.test.ts`; `server/direct-coordination.e2e.test.ts:163-180`; `server/comms.test.ts:479-481`, `:949-954` (at `54a74441f`) |
| Working notes | A tag in a note that is not the final reply wakes nobody | `server/room-holds.e2e.test.ts:223-243` |
| The last-named bot (changed in v0.1.198) | In an Auto room thread, the bot named alone keeps the thread. Naming another moves it. Naming two, or nobody yet, gives nothing. A bot that is not routable is not picked | `server/room-routing-members.test.ts:26-40` (at `68e42e6e61`) |
| The restart hold (changed in v0.1.198) | A room line and a new room thread get 409 while the hold is up, and nothing is stored. Both work after the release | `server/room-restart-hold.e2e.test.ts:28-50` (at `68e42e6e61`) |
| Holds | Stop near a tag holds. A plain tag releases. `@everyone`, `@all` and "resume". Quotes and code. At most 20 kept lines | `server/room-holds.test.ts:16-100` |
| Steer | A named line steers only the named speaker | `server/room-steer-addressee.test.ts:17-34` |
| Composer | A pick sends its id. A pick is forgotten after its send. A failed send gives back the pick. A pick in a one-to-one chat | `src/components/Composer.mentions.test.ts:85-121`; `src/state/send-mentions.test.ts:68-83` |
| IME | No key acts during composition. A Japanese name is picked | `src/components/Composer.ime.test.ts:75-112` |
| Chips and colours | Each colour by name, not by place in the roster. `@everyone` grey. Unknown names plain. Same result in plain text and Markdown | `src/components/MentionColors.test.ts:8-24`; `src/components/MentionText.test.ts:7-30` |
| Mirror | Same `dir` in three directions. It follows a class change. The composing mark | `src/components/MentionTextarea.test.ts:6-15`; `src/components/MentionTextarea.dom.test.ts:14-52` |
| Window prediction | The same rule as the server, with `ambiguous: true` for a typed shared name | `src/lib/group-routing.test.ts:30-94` |
| Team map | Tag order, the longest name, departments, `@everyone` to the Chief, a stop to each bot | `src/lib/map-composer.test.ts:15-91` |
| Manual record | Highlights, colours, right-to-left, the DM preview. It says it does not prove routing | `docs/verification/mentions.md:188-190`; `scripts/verify-mentions.ts:33` (no assertions) |

Gaps found: no test calls `buildMentionNotification` (`server/notify.test.ts`).
No test covers a person who types the name of a hidden bot in a room. No
test covers two queued lines with different picks. The test title "ten bot
colors" loops over 12 (`src/components/MentionColors.test.ts:8`).

## 7. Ours compared

Our crates have no mention code. A search of `crates/` for "mention" and
"everyone" finds nothing. `bot-protocol::Message` has only `id`, `role` and
`text` (`crates/bot-protocol/src/message.rs:13-19`). The desktop composer
copies only the layout of the reference composer (`NOTICE`, "Adapted
components").

Step 14 of the plan is `coordinate_bots` between bots. Rooms have no step
yet: P229 in [`../../plan/bot-coordination.md`](../../plan/bot-coordination.md)
is the gap "for the step of rooms". So most of this feature goes into that
gap. Only the one-to-one parts belong to step 14.

| Reference | What it does | Our crate and module | When |
|---|---|---|---|
| `packages/phone-protocol/src/mention-boundary.ts`, `shared/room-mentions.ts` | The grammar and the bot parse | `bot-core`, a pure module `mention` (no I/O) | Step 14, for the one-to-one part |
| `src/lib/mentions.ts` (ranges for chips, the picker query) | The parse in the window | `bot-desktop` UI, `features/chat/`, or a call to the `bot-core` parse (section 8, item 6) | With the picker |
| `src/lib/mention-picks.ts`, `src/components/Composer.tsx:345-397`, `MentionMenu.tsx` | The @ list and the picks | `bot-desktop` UI, `features/chat/Composer.tsx` | With the picker |
| `MentionTextarea.tsx`, `MentionText.tsx`, `src/styles.css:17-78` | Chips over the text box and in the chat | `bot-desktop` UI, `features/chat/` | With the picker |
| `mentions?: string[]` on a send | The picks | `bot-protocol`, a field on the send command | Step 14 |
| `server/index.ts:8136-8148`, `:8285` | "The user named these existing teammates" | `bot-core`, the prompt parts of a turn | Step 14 |
| `server/store.ts:217-248`, `server/index.ts:10560-10830` | Who answers in a room | `bot-core`, a pure function `responders(line, room) -> Vec<BotId>` | The rooms gap (P229) |
| `server/index.ts:10356-10412` | Hops of bot mentions | `bot-core`, the room round | The rooms gap |
| `server/same-name-mentions.ts` | Refusal texts and notes | `bot-core`, a typed refusal (`AGENTS.md`: typed refusals) | Step 14 for the code; the rooms gap for the room text |
| `server/channel-queue.ts`, `server/steer-queue.ts` | Picks in the queue | `bot-core`, the queue of step 7 and its store of step 8 | Steps 7 and 8, or the rooms gap |
| `server/room-holds.ts` | Holds by mention | `bot-core`, the room round | The rooms gap. Credit to carry (section 8, item 12) |
| `server/decider/room-routing.ts` | The decision model | `bot-engine` (the call), `bot-core` (the fallback) | Later. `docs/comparison.md:206` lists it |
| `server/notify.ts:95-114` | A bot names the person | `bot-core` events, `bot-desktop` notices | Later |
| `src/lib/map-composer.ts`, `server/chief-of-staff.ts:28` | `@everyone` on the team map | `bot-desktop` | Later (the team map is part 24) |
| `shared/devs-mention.ts` | Bug report to the vendor | none | Out of scope |

## 8. Where we can be better

Each point says what the reference does, what we can do, and why it is
better. The author decides each one (`MEMORY.md`: "Follow the reference, and
raise each improvement").

1. **Store which bot each tag meant.** The reference stores only the text
   (section 4.1). It reads the text again with today's bots. So the chip of a
   second bot with the same name has the first bot's colour
   (`src/lib/mentions.ts:60-70`), a renamed bot shows as plain text
   (`docs/verification/mentions.md:190-191`), and a line taken from the
   queue has lost its picks (`server/routes/channels.ts:619-630`). We can
   store the resolved tags on the message, for example
   `mentions: Vec<Mention { bot: BotId, start: u32, end: u32 }>`.
   **Reason:** one source of truth. Display, routing and a later read give
   the same bot, and a rename does not change history.
2. **Put the picks in the idempotency check, and keep them for each queued
   line.** The fingerprint has no picks (`server/send-idempotency.ts:68-70`;
   `:80-82` at `eb9059671`).
   A resend with other picks returns the first receipt with no error. The
   merge joins the picks of all lines (`server/index.ts:10861`), so the picks
   of one line choose for the tags of another. **Reason:** the problem "the
   same work done two times, or lost" of `changelog.md` section 5. A pick is
   a part of what the person sent.
3. **Check each pick against what the sender can reach.** The access gate
   does not read `mentions` (`server/host/bot-access-gate.ts:65-87`). The
   parse checks only the shape (`shared/room-mentions.ts:42-47`). In a
   one-to-one chat the turn filters by reach (`server/index.ts:8136-8148`), so
   the harm is small there. We can refuse a pick that is not a bot the sender
   can reach, with a typed refusal. **Reason:** the problem "an access right
   in the wrong place". The check is at one place, not in each caller.
4. **Refuse reserved bot names.** A bot named "everyone" or "all" takes
   that tag, so the room loses its tag for every member (changed after
   v0.1.187). "you" loses each tie, and "devs" takes the bug tag
   (section 3.17). We can refuse `everyone`, `all` and `you` as bot names at
   create and rename. **Reason:** a wrong state that the code then refuses,
   and less special code in the parse.
5. **Build the hop brief from stored ids only.** The brief of a hop is
   `Mentioned by <name> (hop N): <the newest bot text>`
   (`server/index.ts:9454-9459`). The text after the colon is model output.
   It is stored on the assignment (`server/runtime-coordinator.ts:380`). We
   did not find if a model reads it (section 9). `AGENTS.md` says: "Text that
   opens a delegated turn is built from stored data, never from model
   output." We can give the hop a reference to the stored reply (its message
   id) and the name from the bot record. **Reason:** a rule of this
   repository. The room context already shows the reply.
6. **One grammar for the Rust core and the TypeScript window.** The reference
   keeps one file for the phone, the window and the server
   (`packages/phone-protocol/src/mention-boundary.ts:1`). We have two
   languages. Choose one of these: (a) the window calls the `bot-core` parse
   through a Tauri command, or (b) a JSON file of test cases that the Rust
   tests and the TypeScript tests both run. **Reason:** without this, the
   chip and the route can disagree. That is the bug the reference wrote its
   shared file to stop.
7. **One rule for code and for case.** The bot parse reads tags in code. The
   person parse and the picker do not. The picker also treats indented lines
   as code (section 3.2, item 7). The holds' `@everyone` check uses
   `toLocaleLowerCase`, the rest uses `toLowerCase`
   (`server/room-holds.ts:78`, `shared/everyone-mention.ts:7`,
   `shared/room-mentions.ts:30`) (changed after v0.1.187).
   In Rust, `str::to_lowercase` does not depend on a locale. **Reason:**
   less code, and a tag in a code sample does not start a turn.
8. **Never skip a mentioned bot with no way back.** A bot that is busy at
   the last check is skipped (`server/index.ts:9544-9559`). A line sent while
   a stopped speaker clears is not sent, and nothing sends it again
   (`:10760-10769`). A tag in a hop-3 reply starts nothing and no line says so
   (section 3.9, item 8). We can queue the turn for the busy bot, keep the
   line in the queue until the speaker clears, and write one line when the
   hop limit stops a chain. **Reason:** the problem "busy and races between
   bots" (none answers) of `changelog.md` section 5.
9. **Keep the sender of each line in a merged turn.** The merged turn takes
   the sender and the trigger of the first item (`server/index.ts:10859-10860`),
   but the rows keep their own sender (`:10628-10654`). Our P218 gives each
   message a typed sender. The merge rule can join only lines of one sender,
   which is what `coalesceIdentity` already does for people
   (`server/channel-queue.ts:214-219`). **Reason:** the problem "who sent a
   message" of `changelog.md` section 7.
10. **Warn before the send.** The window already knows that a typed shared
    name will be refused (`src/lib/group-routing.ts:77`). The composer uses
    that only for images (`Composer.tsx:297-303`). We can show the hint
    under the box and open the @ list on that name. **Reason:** the person
    sees the problem before the 409, and the code is already there.
11. **The @ list follows the routing rule.** The room list shows hidden
    members, who never answer (`Composer.tsx:350`). The one-to-one list shows
    bots that the person can only view (`:353`). **Reason:** the list offers
    only what the server accepts. Same rule, less surprise.
12. **Carry the credit of the holds design.** `server/room-holds.ts:1-4`
    credits "Hermes Agent's desktop group chat (MIT)". The reference's
    `NOTICE` does not list it. When we port the holds, add a line to our
    `NOTICE`. **Reason:** `AGENTS.md`, "Reference code and licensing".
13. **One transaction for a held skip.** `noteHeldSkip` changes the room and
    appends the line in two calls (`server/index.ts:4219`, `:4224`).
    **Reason:** `AGENTS.md`: "Every state change in the runtime writes the row
    and its event in one transaction".
14. **Accessibility of the @ list.** Wire the text box as a combobox
    (`aria-controls`, `aria-activedescendant`, `aria-expanded`), so a screen
    reader hears the highlighted row (section 5.1). **Reason:** the reference
    lacks it. It costs a few attributes.
15. **Ids on the team map.** The map finds targets by name only, so the
    second of two bots with the same name is never reached
    (`src/lib/map-composer.ts:44-47`). It makes one send for each bot, with no
    shared id (`MapComposer.tsx:87`). **Reason:** the same rule as the
    composer, and one id for the whole send.

Keep these rules of the reference as they are: the grammar of section 3.2;
"a pick never adds a bot"; the refusal of a person's ambiguous line before
the queue; `@everyone` before tags; the 3-hop limit and the repeat rule;
names in prompts fenced and cleaned (`server/peer-roster.ts:407-409`); only a
palette name becomes CSS (`src/lib/mentions.ts:81-82`); the mirror with the
same `dir` and `unicode-bidi: plaintext`.

**The update to `26a102f16` (v0.1.195)**

16. **The reach note is stored with the line.** The reference keeps whom a
    line reached in a map in memory until the room picks its responders
    (`server/host/team-messages.ts:267-268`, `:323-325`, `:367-372`). A
    restart during the wait for the decision model loses it, and the
    earlier lines of a queued group get no note. We
    can write the parse result and the reach with the line, in one
    transaction. This is P1451 of [`../../plan/mentions.md`](../../plan/mentions.md).
17. **An answer from the inbox posts in the room once.** The reference
    writes the room line before the delivery to the asker. A failed
    delivery leaves the line in the room, and an answer that the person
    writes again posts a second line
    (`server/host/person-inbox.ts:396`, `:400-404`). We can check the
    delivery first and write both in one transaction, with a send id. This
    is P1452.

**The update to `68e42e6e61` (v0.1.198)**

18. **The thread keeps its named bot as a stored field.** The reference
    finds the bot that keeps an Auto room thread by a new read of the
    whole thread at each line with no tag, with the routable members of
    that moment and with no picks (`server/index.ts:10577`;
    `server/room-routing-members.ts:34-41`). So a held bot or a picked
    twin counts as no name, and an older bot can take the thread back
    (section "Changes up to `68e42e6e61`", item 1). We can store the bot
    on the room thread, in the transaction of the person's line, from the
    resolved tags of P326. This is P1643 of
    [`../../plan/mentions.md`](../../plan/mentions.md).

### 8.1 The problems of `changelog.md` section 5 in this code

| Problem | Does the reference have it here? | Lines |
|---|---|---|
| "Busy" and races between bots | **Two answer one mention: no.** One promise chain for each room thread runs one responder at a time. A synchronous claim stops one bot in two threads (since v0.1.190: in more threads than its thread limit, `server/index.ts:4150-4160` at `54a74441f`). The repeat rule stops a second turn from one reply. **None answers: yes, in four cases.** A busy bot at the last check is skipped. A wait of 30 minutes ends in a skip. A line sent while a speaker clears is not sent. A paused bot (not a room hold) that is named does not answer, by design | `server/index.ts:10757-10830`, `:4141-4146`, `:10384-10388`, `:9544-9559`, `:4335-4348`, `:10760-10769`; `server/room-quoted-replies.e2e.test.ts:179-190` |
| The same work done two times, or lost | **Yes.** A resend with other picks is taken as the same send. The merge joins picks across lines. Queued lines for a room that is gone are settled with no row. A held bot keeps only 20 lines. The map makes N sends with N ids. No `sendId` on a voice line | `server/send-idempotency.ts:68-70` (`:80-82` at `eb9059671`); `server/index.ts:10861`, `:10848-10851`; `server/room-holds.ts:151-159`; `src/components/MapComposer.tsx:87`; `src/components/GroupCallView.tsx:312` |
| Who sent a message | **Partly.** The sender comes from the auth, never the body. A program is stamped `via: "api"` and its lines never merge. But a merged turn takes the first sender. On a desktop-managed server a program gets the program text and no stamp. The hop brief puts a bot's words in a node whose requester is the person | `server/routes/channels.ts:419-426`, `:474`; `server/channel-queue.ts:215`; `server/index.ts:10859`, `:9454-9459`; `server/room-roots.e2e.test.ts:559-562` |
| A secret or an access right in the wrong place | **Access, yes.** The gate does not check picks. The room list shows hidden members, the one-to-one list shows view-only bots. A room with a view-only member hides the box, which helps. A one-to-one turn tells a bot only about bots it can reach. The decision model gets text with secrets removed | `server/host/bot-access-gate.ts:65-87`; `src/components/Composer.tsx:350`, `:353`; `src/components/bot-access/RoomComposer.tsx:6-11`; `server/index.ts:8136-8148`; `server/host/room-routing-input.ts:19` |
| State lost at a restart (v0.1.194) | **Yes, for the reach note only.** Whom a tagged line reached waits in memory until the room picks its responders. Only the path of the decision model waits across ticks | `server/host/team-messages.ts:267-268`, `:367-372` at `26a102f16` |
| The same work done two times (v0.1.194) | **Yes.** An inbox answer whose delivery fails stays in the room, and an answer that the person writes again posts a second line (a resend with the same send id is safe) | `server/host/person-inbox.ts:393-404` at `26a102f16` |
| "Busy" and races between bots (v0.1.198) | **Fixed in part.** In an Auto room thread, a teammate that the named bot handed work to no longer takes the thread over. But the walk reads only routable members and no picks, so after a hold of the named bot an older bot can take the thread back | `server/index.ts:10577` and `server/room-routing-members.ts:27-42` at `68e42e6e61` |
| One slow or stuck part blocks the others (v0.1.198) | **Possible, not measured.** Each line with no tag in an Auto room thread reads the thread back to its last tagged line, in one synchronous step | `server/room-routing-members.ts:34-40` at `68e42e6e61` |
| A turn or a wait that does not end (v0.1.198) | **No.** During a restart hold a room line is refused at once with a plain text, not kept waiting. The person must send it again | `server/index.ts:10557`; `server/restart-hold.ts:8` at `68e42e6e61` |

## 9. Not verified

Not verified in batch 25 (at `551b3a887f`):

- The whole diff of `d7ece5d3b3`. Only its parts in `server/decider/`,
  `shared/decider-timeouts.ts`, `server/config.ts` and
  `docs/decision-model.md` were read. Nobody ran an Auto room with a
  long limit.
- The diffs of the 11 commits that change only `server/index.ts` among
  the cited files. Only the cited lines were checked, by their text.

Not verified in batch 24 (at `741b0e8684`):

- That a far answer with `@everyone` runs a member that spoke earlier.
  It is read from `server/host/bot-link-rooms.ts:373-384`. Nothing was
  run.
- The window side of the pointed chips on a queued row. No file of
  `src/` was read.

Not verified in batch 23 (at `68e42e6e61`, v0.1.198):

- That the follower of a far answer runs a bot that spoke earlier in the
  thread, and writes no line for a tag of a bot outside the room. This
  is read from `server/host/bot-link-rooms.ts:371-388`. No test was read
  and nothing was run.
- (Closed at `741b0e8684`.) Whether a shared name gets a line in the
  local hop or in the follower: the local hop writes it, the follower
  does not. See item 4 of the section "Changes up to `741b0e8684`".
- (Closed at `741b0e8684`.) Whether `roomResponders` with
  `{ kind: "mentions" }` takes `@everyone` in a far answer: it does. See
  item 4 of the section "Changes up to `741b0e8684`".
- The window side of the line `server.rooms.linkedNotSent`. No file of
  `src/` was read.
- The commits that only `git log -L` and a keyword search cleared. Their
  diffs were not read line by line outside the cited ranges.

Not verified in the update to `68e42e6e61` (v0.1.198):

- (Closed in batch 23.) The range `26a102f16..2bd09a761d`. See the
  section "Changes up to `68e42e6e61` (v0.1.198), batch 23".
- The edge cases of item 1 of the section "Changes up to `68e42e6e61`":
  a held named bot, a picked twin, and the time of the walk in a long
  thread. Nobody ran them.
- What the window shows for a room line that gets 409 during a restart
  hold. No file of `src/` was read.
- The release note text of v0.1.198.

Not verified in the update to `26a102f16` (v0.1.195):

- That the posted inbox answer starts no bot turn. The code calls only
  `store.appendMessage` (`server/host/person-inbox.ts:396`). No store
  listener that starts a room turn was found, but not all were read.
- How the window draws the reach note, and the three parts of the @ picker.
- What the old room "Everyone (earlier)" shows to its people after the
  rename. Only the rename and the loss of the default mark were read
  (`server/default-groups.ts:140`).
- Other paths of a tagged line that never reach `noteReach`, besides the
  earlier lines of a queued group. Only the four call sites were read.

Not verified before:

- Whether a model reads the hop brief `Mentioned by … (hop N): …`. It is
  stored on the assignment (`server/runtime-coordinator.ts:380`) and shown
  as the node text (`:102`). The prompt path was not read.
- A bot under a global hold (not a room hold) that a line names: the code
  seems to skip it with no line (`server/index.ts:9503-9510`, `:4214-4215`).
- Whether anything sends again a line that "was not dispatched" while a
  speaker cleared (`server/index.ts:10760-10769`).
- (Closed in batch 23.) `followRoomMentions` for bots in another place
  of the person. See item 2 of the section "Changes up to `68e42e6e61`
  (v0.1.198), batch 23".
- Whether follow-up rows left at "dispatching" by a crash come back after a
  restart. The two queue files restore only `pending` rows.
- How the tool layer maps `mention_ids` to `mentionIds`, and whether it
  removes a repeated tool call.
- What `createChannel` does with a member id that does not exist
  (`server/routes/groups.ts:53` refuses only a bot the caller cannot see;
  `:55-56` at `eb9059671`).
- Whether hidden bots stay in `memberIds`. This decides if the room prompt
  lists them (`server/index.ts:9937-9940`).
- A person in a Team Cloud room who types the name of a bot they cannot see.
  No test and no read code cover it.
- The total number of turns that one line can start with `@everyone` at each
  hop. Only the hop limit and the repeat rule were read.
- That a reload loses the picks. The code keeps them only in memory
  (`src/lib/mention-picks.ts:5-6`). Nobody ran it.
- That the remark plugin never sees code text. The plugin skips the code
  nodes (`src/lib/mentions.ts:103`). The remark parse was not read.
- The effect of `toLocaleLowerCase` on `@everyone` under a Turkish locale.
  After v0.1.187 only the holds use it (`server/room-holds.ts:78`)
  (changed after v0.1.187).
- A bot name that has `@` in it: the scan goes on from the next character
  (`shared/room-mentions.ts:28`).
- Whether every way to make a bot goes through the name rules of the
  profile patch. `createBot` does not check (`server/store.ts:1279`).
- (v0.1.193) The window side of the people-only lines, the department
  inbox lines and the thread owner: no file of `src/` was read
  (`MEMORY.md`, 2026-12-02).
- (v0.1.193) Whether a confined conversation (`cloudGuestDriven`) can exist
  on a Team Cloud, where the inbox code runs.
- (v0.1.193) That a held lead gets a people-only room line when it is
  released (`server/index.ts:10656`, `:10673` at `eb9059671`). No test.
- (v0.1.193) Where `taskCreationKey` of `server/send-idempotency.ts:16-24`
  is used. Only the three files of `c08ab31bbb` named for this group were
  read.
- (Batch 26, at `3597bf62b6`.) The window side of the @ app tag
  (`d60a95ba58`): which apps the @ list offers, and how the chip of an
  app is drawn. No file of `src/` was read.
- (Batch 26.) What a bot does with a tag of an app that it may not use.
  The server checks only the shape of the slug
  (`shared/app-mentions.ts:5-10`). Nobody ran it.
- (Batch 26.) Whether the edit of a queued line or the restore of a held
  steer keeps the app note. The note is only in the stored prompt text
  (`server/index.ts:7135`). The edit path was not read.
- (Batch 26.) A line on a Team Cloud that tags only people and attaches a
  page (item 2 of the section "Changes up to `3597bf62b6`"). No test
  covers it.
