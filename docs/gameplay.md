# Gameplay guide

## Lobby and invitations

Custom tables offer **Upright Eevo** when its server key is configured and external
inference is enabled. Like TypeSafe Jev, it supports Easy, Medium and Hard difficulty
rather than LLM playstyles. Eevo uses the same base poker questions, legal candidates and
sanitized decision-context boundaries and confidence-qualified opponent advice as Jev. Provider failures pause the turn for explicit
retry; Eevo credit failures do not automatically fold or remove the seat.
Quick Play excludes Eevo by default; the server can opt in with
`EEVO_QUICK_PLAY_ENABLED=true`. External inference disabled always means rules-only
Quick Play.


Play and the table share a preferred player name. Play edits save immediately;
seat claims remember the submitted name, and successful renames remember the new
name. Existing seated names remain authoritative until you edit them. Preference
updates in another tab never rename your seat or replace a draft you are editing.
Removing the saved preference clears the preferred name.

Name, Actions and Settings persistence is best-effort. If browser storage is
unavailable or full, controls still work and changes remain in memory for the
current page. There is no storage warning. Actions opens on desktop by default
unless saved as collapsed; its mobile overlay starts closed.

While a game is waiting, the lobby shows one contextual next step based on the
authoritative seat state, host permissions, and the host's current settings.
Hosts can start with any two occupied seats, including bots, and may stand up
before starting to watch as a spectator. Guests can take any open seat or wait
for the host as a spectator. The waiting room’s **Share** button opens the same
**Share table** dialog as the game header; see [Share a live table](#share-a-live-table).

Tables are private by default. Hosts can publish waiting tables to the public
directory; listings expire when the host is hidden or disconnected and return
when the host comes back. Anyone with a table URL can view it.

Bots advance while an eligible host or seated human has the table open. Other
spectators watch passively. Starting another hand requires explicit interaction.

Betting action and the dealer button move clockwise around the desktop table,
with your seat anchored at the bottom. The compact mobile grid lists seats in
turn order from left to right, then top to bottom, starting with your seat.

### Share a live table

Select **Share** in the game header, before Help, or in the waiting room to open
**Share table**. Copy link copies the localized table URL without credentials,
queries or fragments. The visible read-only URL can also be selected and copied
manually if clipboard access fails. After a successful copy, the button shows
**Copied** for two seconds, then returns to **Copy link** without changing size.
Anyone with the link can view the table;
private cards remain protected by the usual ownership rules. Waiting tables with
an open human seat invite visitors to choose a seat; full, playing and completed
tables offer watching without guaranteeing a seat. Sharing does not publish a
private table, reserve a seat, create a token, or mutate the game.

The dialog focuses Copy link, restores focus to its opener when dismissed, and
clears copy feedback on close or table changes. Gameplay shortcuts are suppressed
while it is open, but bots, refreshes and timers continue. Your turn and its
countdown appear when applicable. Completed-hand sharing is separate and unchanged.


## Lobby navigation and departure

The game header offers **Leave table** when you own a non-departing human seat
and another human has a claimed seat, including folded, eliminated or departing
players. When no other human has a claimed seat, you see **Lobby**, which returns
to the localized **Play** page without confirmation, folding or changing seats.
Spectators, unseated hosts and already-departing players also see **Lobby**.
The application title links home.

Every page includes a localized **Send feedback** footer link to the hosted Tally
form. It opens in a new tab without leaving your seat or submitting a game action.
The game tab remains open; normal timers and bot advancement behavior still apply
when it is in the background.

Unexpected errors can offer **Copy error details** alongside the existing message
and recovery controls in game recovery, bot pauses, replay/sharing, Play collections
and enhanced creation flows. Copying saves a small diagnostic report locally for
you to paste into the feedback form yourself. It includes the operation, UTC time,
failure kind, HTTP status when available, build identifier and optional server
reference. Network, timeout and invalid-response failures say **Server reference
unavailable**. A failed action followed by failed recovery can include two labelled
failures. The report excludes game details, names, cards, messages, links, cookies
and tokens. Clipboard success is announced; when clipboard access fails, select
and copy the displayed plain text. Retry and Refresh keep working without a
reference. Expected outcomes such as full tables, expired links and usage limits
do not offer this action. Nothing is sent automatically, and Send feedback is
unchanged.

Leave table opens an application dialog explaining the current hand’s consequences.
Cancel receives focus; Escape and clicking outside dismiss before submission.
Bots, timers, refreshes and notifications continue while the dialog is open.
The explanation follows the current hand; if leaving is no longer applicable,
the dialog offers an explicit Lobby link and does not navigate automatically.
Cancellation before submission changes nothing. Navigation
happens only after server acknowledgement; a stale version refreshes the table
and requires another click. Waiting or completed hands release the seat immediately.
During an active hand, departure is irreversible: the engine folds you now if
it is your actionable turn, or on your next legal turn. Already-folded players
need no extra action; all-ins retain their pots and showdown eligibility.
Completing the hand releases departing human assignments atomically while keeping
results, Actions, your private cards and voluntary reveals available for that hand.
**Stand up** uses the same service without a confirmation dialog and stays at the game as a watcher.

Submission disables confirmation and dismissal and announces progress. Failures
and recovery controls appear in the dialog. Uncertain outcomes reconcile once
without replaying the request; a registered departure offers Lobby explicitly.
Closing the dialog after a request does not undo that request.

The durable host retains the table and its usage attribution; there is no host
transfer. Released non-hosts disappear from Your tables. Remaining eligible browsers
can continue without the departing browser. If every eligible browser closes,
the table stays persisted and resumes when one returns. Closing a tab without
Leave table or Stand up does not register departure; there are no disconnect timeouts.

Above waiting and active tables, connection feedback appears only when the browser
is offline, reconnecting, or an authoritative table read fails. The last loaded
table stays visible. Returning online shows “Connection restored. Updating the
table…” until a successful read, even when its version is unchanged. Failed reads
keep their notice during retries; **Refresh table** is disabled offline or while
reading. Healthy polling and routine updates remain silent. If an action’s outcome
is unknown, its specific explanation and one Refresh table button take precedence.
Connection recovery never resubmits an action or dismisses a paused bot’s retry.

## Equity Rules opening policy

Medium Equity Rules uses a confirmed narrow opening adjustment: if its baseline
would fold pocket kings in an unopened six-seat UTG pot, with complete empty
history and all six players starting at exactly 100 big blinds, it raises to
three big blinds. All five opponents must still be active; posted blinds count
toward their starting stacks. Existing calls/raises and all other situations keep
the baseline policy. Hard-difficulty pocket queens received no adjustment. The
[study report](../benchmarks/preflop-candidate/report-2026-10-16.md) describes the
conditional evidence and its limits; this is not a general opening chart.

## About this bot

Select a bot’s name on the game table to see its bot type and supported seat settings. Human names remain plain text. Close, Escape or the backdrop
returns to the table; the localized About link opens in a new tab. The compact dialog
shares the single overlay with Help, Settings, Join and mobile Actions. Gameplay
shortcuts are disabled while it is open, but bots, turn timers, refreshes and turn
notifications continue. It remains available during pending requests and recovery.
Missing legacy metadata stays generic; opening the dialog makes no requests.

## Stats

**Stats**, beside Actions, privately summarizes this browser player's entire
table history, including hands played before standing up or changing seats. Only
completed hands dealt to the immutable original human owner count. Hosts and
watchers receive no other player's results. The active hand and unresolved all-ins
are excluded. Net gain/loss means settled ending stack minus pre-blind starting
stack, including blinds and refunds; pot awards are not profit.

In Big blinds display, totals sum each hand's net divided by that hand's original
big blind. Biggest win/loss use chip change with earliest-hand ties, independent
of display units. Break-even hands count but are neither highlight. Missing or
inconsistent history is unavailable, never a zero result. Incomplete summaries
label available results, show excluded-hand counts, and separately warn when
historical ownership is unknown.

Opening loads a snapshot of completed hands. The refresh icon beside Close reloads
results; its accessible label is **Refresh results**. New completed
hands offer **Refresh results**; they never replace a summary while you read.
Highlight Review opens the hand-specific replay even beyond Actions' latest 50
hands. **Close**, Escape or the backdrop returns to Stats, retaining the
summary and restoring the highlight button's focus. Unavailable replays leave the summary intact. Loading, retryable
failures, empty participation and unavailable history have distinct messages.
Bots, timers, refreshes and turn warnings continue; gameplay shortcuts are disabled
inside the modal. Results stay within this table and anonymous browser identity.

## In-game Help

The header Help button opens optional reference material for players and spectators
in waiting and active tables. It covers hand rankings with five-card examples,
betting terminology and current keyboard shortcuts in the table’s language.
Help never opens automatically. Its title and close button remain visible while
the document scrolls; reopening starts at the top. Gameplay shortcuts are disabled
while it is open. Bots, refreshes, turn notifications and multiplayer turn timers
continue, so a human turn can expire while reading. Help remains available during
pending requests and recovery without submitting or cancelling a game action.

## Betting controls

Each new decision (game ID, authoritative version, or viewer change) starts at
its engine-provided minimum bet or raise. Same-version polling preserves edits.
The numeric input and slider select a total street target. The compact “+amount”
below the numeric input shows additional chips paid, subtracting chips already
committed on this street. Empty, fractional, unsafe, and out-of-range
input disables only bet/raise submission. Buttons and keyboard shortcuts use the
same validated amount; action shortcuts are ignored while typing. Q/E and left/right
arrows adjust sizing by one big blind. Hold Shift with either shortcut to adjust
by five big blinds. Adjustments stay within the engine’s legal range, including
when the slider has keyboard focus.

50%, 75%, and Pot presets select amounts without submitting. For displayed pot P,
street commitment C, legal call cost K, and fraction f, bets target round(f × P),
and raises target C + K + round(f × (P + K)). The displayed pot includes side pots and unmatched chips already paid into the active hand.
Presets are clamped to the engine’s legal range; All-in selects its maximum.
The server and engine still validate every action and expected game version.

## End of table and fresh Quick Play

An owned seat is out of chips only once its zero stack is settled at hand completion
or it is no longer in the hand. An unresolved all-in can still win chips. Eliminated
players can start **New Quick Play**, or manually **Watch next hand** when eligible.
Ongoing hands show “You’re watching” and retain a disabled **Watch next hand**
button for eliminated players. A table with one remaining funded player
announces the winner and offers New Quick Play without Next Hand. Buttons, S,
Enter, Space, and the next-hand handler share eligibility; seated humans and hosts
of bot-only tables retain their existing controls and expected-version checks.
The final hand result and Actions remain available, including eligible card reveals.

## Completed hands and Actions

Completed hands show your personal net chip result first, when you participated
and the hand has a recorded starting stack. Gain, loss, and break-even messages
show the change from your stack before blinds to your settled stack. This includes blinds,
side pots, split awards, and returned uncalled bets. It is a current-hand result,
not session statistics or history. Spectators and older hands without a baseline
keep the existing display; refreshes and Actions-feed failures do not affect it.
The summary clears when the next hand starts, and never appears during unresolved all-ins.

Each winner’s awarded chips appear centered in the sizing area,
with an explanation for opponents folding or the public showdown hand category.
At completed showdowns, each pot recipient with publicly revealed hole cards also
shows “Winning five”: the engine-selected five cards, with gold underlines on hole
cards and accessible descriptions identifying each card's source. Board-only hands
show the five community cards in board order and “Plays the board”. The community
board stays in its existing position. Fold-ended wins and incomplete legacy hands
keep the existing result without this row. Only the translated hand category is
shown; detailed hand descriptions are not included.
Pot awards are the chips paid from pots, distinct from your net chip change. Multiple winners are listed as “Pot awards”
since separate side pots do not necessarily constitute a split pot. Results use
current authoritative public game state, survive refresh and feed failures, and
clear when the next hand begins. The hidden sizing controls preserve the tray’s
height, keeping action buttons in place between hands on desktop and mobile.

Your own actions and blinds use bold text; spectators see a neutral feed. Win lines
use slightly larger green text and a thin separator to distinguish outcomes from
moves. Street headings show only the board cards already supplied by public feed
events. The panel follows updates within 24 pixels of the bottom; scrolling up
pauses following, and Latest action resumes it. Reopening starts at the latest
event.

**Review hand** opens a read-only review from a completed hand in Actions, within
the same 50-hand window. It opens paused at the first frame after blinds.
**Play / Pause**, between Previous and Next, advances already-loaded frames every
1.2 seconds, allowing 2 seconds for the initial frame and any frame revealing
community cards. Playback stops at Result; **Replay** returns to the first frame
and starts playback. Manual navigation pauses before moving. A hidden tab, an
inactive viewer or another dialog above it pauses playback; returning requires
explicit Play, which starts a fresh delay for the current frame. Amount and
card-colour preference changes preserve position, playback and pending timing.
The same controls and timing apply to shared-hand replays. Playback never advances
the live game or requests bot decisions.

Previous/Next and left/right arrows move manually while review is open, including
when a navigation button becomes disabled or no button is focused. Street buttons select
the first frame of each street, including automatic all-in runouts. Result shows
each recipient’s total authoritative pot awards in a floating pill below their
seat, with the game’s winner border. Totals include split and side pots; hover
the pill for its per-pot breakdown. Immutable
participant names and dealer/blind positions stay attached to the historical hand.
Positive street contributions appear in floating Bet badges above seats; the
stack line shows only the remaining stack. Settled Result frames hide these bet
badges. The selected action’s player is highlighted. The action counter and description
share one compact line (for example, “1/13: Alex folds”).

The replay uses the live table layout and highlights the next player to act.
Private review places your historical seat at the bottom and respects your
current-hand category setting. Open the **Pot** breakdown on Result to see each
pot’s awards. Public links use neutral seat ordering.

Your historical ownership cookie reveals your own cards throughout. Other cards
appear only at Result under the existing showdown/authorized-reveal rules. Reused
seats and duplicate names never grant historical ownership. Incomplete or
inconsistent old records are unavailable; there is no backfill. Replay loads on
request, with one selected hand in memory, independent loading/retry feedback and
no autoplay, coaching, export or game actions.

Review shares the single overlay; opening from mobile Actions replaces it, and
Back to Actions restores the reading position. Closing a replay opened from
Stats returns to its summary and highlight button; other replay closes
restore focus and the latest live table. The selected historical frame survives
live updates. Bots,
refreshes and human timers continue; gameplay shortcuts are suppressed. A live
**Your turn** notice beside **Close** includes the current countdown when
timed. Close the review and, if shown, Stats to return to the live table.
A timed turn may expire and fold while you review.

### Share a completed hand

Inside Review hand, a historical human participant can choose **Share hand** beside
**Close** in the header, then **Create share link** in the sharing dialog. Closing
sharing returns to the same replay frame and restores focus to Share hand.
Sharing opens above the still-visible replay; only the top dialog receives focus
and Escape. Replay arrow navigation is suspended while sharing is open.
Folded participants are dimmed in both replay viewers.
The notice explains that their own cards (even folded) and every participating
bot's cards are visible from the first frame. Other humans appear only under
existing public showdown rules or explicit Show records; folded humans do not
become public just because the hand reached showdown. Names remain visible.
Anyone can forward the link. The standalone viewer starts at the first frame,
uses the same card palette and keyboard controls, and never joins the source table.
Its gameplay-style header has a compact title and a site-name link to the localized
landing page. Left/right arrows work as soon as the replay loads; no click is
needed to activate them.

Links expire 30 days after creation. Copy link shows feedback and offers a
selectable URL if clipboard access fails. Revoke link requires confirmation;
it cannot erase downloaded copies. Each participant has at most one active link
per hand. Repeated creation returns that link with its original expiry. Later
Show actions do not change a frozen snapshot: revoke and create another link to
capture updated visibility. Deleting the table invalidates all its links.
Losing the anonymous ownership cookie prevents managing a share, but expiry and
source deletion still invalidate it. A viewing link grants no management rights.


## Provider pauses and retry

TypeSafe, Eevo and LLM requests have a 60-second deadline, including reading the response.
A timeout, connection failure, rate limit, invalid response, or provider error
pauses play and leaves the bot seated without changing the game. The error banner
explains the failure in the selected language. Use **Retry bot** to refresh the
latest game and try again; polling does not retry the failed turn. A rate limit
may need time to clear. Only an eligible host or seated human can retry, and
repeated clicks cannot start parallel requests. Confirmed LLM credit failures
retain their existing legal fold and departure behavior.

## Returning and finding tables

Choose **Play** from the landing page to return to this browser’s tables, find open
public tables, **Quick Play vs AI**, or **Create table**. **Your tables** shows up to five recently active
tables where this browser owns a claimed human seat or is the durable host, including
unseated hosts and completed hands. Spectator visits do not add tables. Activity is
game activity, not visit history; returning does not promise another hand can start.
Rows show human/bot composition from live assignments, including departing or eliminated
humans until their claimed assignments release. “You” means this browser owns a claimed
human seat; these snapshots never indicate who is online. Custom public titles are
preserved. Unnamed tables show “Table with bots” when all other occupied seats are bots,
otherwise “Poker table”, with a short table ID to distinguish them. The label does not
identify how a table was created. The update time reflects game activity, with an exact
localized UTC timestamp in its tooltip and accessible label. It starts as absolute UTC
text, then becomes relative on mount, summary changes, or return to the visible tab;
future clock skew shows “Updated just now”. No timer refreshes these labels.
Play has three bookmarkable link tabs: **Your tables** (`/play`), **Open public tables**
(`/play?tab=public`) and **Shared hands** (`/play?tab=shared`), with localized prefixes.
The landing hero’s **Play** link opens this page; Quick Play and Create table retain their separate actions. Collection headings stay visible during loading. All three tabs place their lists directly below the heading without a separate ownership notice. Three placeholder cards reserve the list area initially; manual refresh keeps existing content visible. Public tables and Shared hands have matching refresh icons; Your tables offers retry only when needed. Only the selected collection loads. Invalid or repeated tab parameters select Your tables.
An empty personal list directs you to the creation buttons or public tab. Each collection reports its own failures
and offers retry; the refresh icons beside **Open public tables** and **Shared hands** refresh their collections. There is no
automatic refresh on Play. Public joining retains optional player names and pagination.
Quick Play still starts a separate private six-seat game in one click.

With JavaScript initialized, landing Quick Play, Play creation, and New Quick Play
capture one creation attempt and disable competing buttons. Landing Quick Play and
both Play creation buttons show a spinner inside the selected button while creating,
keeping the layout steady without a separate visible creation message. The selected button
changes to **Retry creation** after an unconfirmed request, without extra recovery text
or a second button. **Retry creation**
recovers the same table after a 15-second timeout, network failure, or invalid
response; it never automatically starts another attempt. Reloading offers recovery
without submitting. Session storage holds the chosen inputs and a one-way identity
fingerprint, never your ownership token. If storage is unavailable, recovery remains
in memory and a notice explains that reloading loses it. Cookies are required for
enhanced creation. Changing your anonymous identity prevents resuming an old attempt.
Acknowledged creation clears the record; a later intentional creation gets a fresh ID.
Native POST forms remain usable without JavaScript but cannot guarantee duplicate-safe
retries. A deleted table cannot be recreated by retrying its original attempt.

The optional name field at the top of Play applies to Quick Play, custom table
creation, and public joins. The submitted name is used immediately for your seat
and hand identities. Names are remembered when browser storage is available.
Pressing Enter in the name field starts Quick Play. Landing-page Quick Play
remains anonymous, even if this browser has a remembered name.
Select a personal row to return, or a public row to join. Rows support keyboard
activation; the refresh icon has a localized accessible label.

**Help** and **Settings** sit in the public header on Play and the landing page,
using the table’s button style. Help opens the same guide. Sound, shortcuts,
current-hand labels and card colours use the same browser preferences as games
and configure future games. Language changes preserve the selected Play tab.
The player name and creation buttons stay above the tabs. Share remains on
individual tables, including the waiting room. The header brand returns home,
replacing the separate Play Back and About home links. The landing hero links
here with the localized **Play** label.

**Shared hands** lists this browser owner's active, unexpired links, 20 at a time,
newest first. A title, when present, is the main label; the hand number remains
secondary context. Otherwise the existing hand/link label appears. Titles also
head the standalone replay. **Edit title** is available here and in the in-game
share dialog. Save an empty title to clear it. Titles are plain text, at most 80
characters, and visible to anyone with the link. Failed saves preserve drafts;
if another tab changed the title, explicitly refresh and edit again.

Optional AI titles use only the frozen shared replay, in the creator's selected
interface language. They are attempted once when a new link is created. Failure
leaves the ordinary fallback label; visits and refreshes never generate titles.
Later language changes do not translate the stored title. Manual titles work
when generation is disabled. Hand number, short link ID, creation date and expiry distinguish rows.
Use **View** to open a standalone replay in a new tab without a referrer, **Copy link**
(with a selectable URL when clipboard access fails), or confirm **Revoke link** for
that exact link. Revoking an old link never revokes a replacement for the same hand.
Shares remain listed independently of seats and the last 50 hands in Actions.
The list belongs to this browser's anonymous cookie: another browser or clearing the
cookie loses management access. Refresh and Load more are manual; there is no archive.
Locally expired rows disappear without a countdown; database time enforces expiry.
An uncertain revocation refreshes once without repeating the mutation. If recovery
fails, use Refresh list before managing more links. An acknowledged revocation stays
successful even if refreshing the list fails.

## Removing tables from Play

Your tables has separate return links and removal buttons. Hosts can confirm
**Delete table** only after every other human assignment has been released;
folded, eliminated and departing humans still block deletion. Bots do not.
Deletion permanently removes the shared URL and all game history, without
refunding fair-use allowances.

Hosts with other claimed humans can use **Remove from my tables** to hide the
table privately while preserving its shared URL and history. If the host owns a
human seat, this also registers departure; unseated hosts only hide the row.
Host authority remains, and visiting the URL does not restore the row. A
successful new seat claim restores it.

Joined players can confirm **Leave and remove**. It registers the same irreversible
departure as Leave table and privately hides the row only after acknowledgement.
Older tables refill the five-row list. Visiting the URL does not restore a hidden
row; successfully claiming a new seat does. Conflicts refresh the list and require
explicit retry. Each operation has its own confirmation title, explanation and
button. A changed permitted operation requires closing and reopening from the
updated list. An uncertain response refreshes the list once without replay;
a missing row means only that it is no longer listed, not proof of deletion.
If reconciliation fails, Refresh list must succeed before another submission.
An acknowledged removal remains successful if refilling the list later fails.
Cancel restores focus to the original button; if that row disappeared, focus
returns to the Play heading. No background worker advances pending departures.

## Human turn timers

New custom tables default to 60 seconds; hosts can select Off, 30, 60 or 90 seconds
in the waiting lobby. Quick Play and existing tables remain Off. Timers apply only
to hands starting with at least two dealt humans, with that eligibility frozen for
the hand. At expiry the server checks if legal, otherwise folds; departing humans
always fold. Seats remain claimed and all-ins retain pot eligibility. Bots are
untimed, and starting the next hand remains an explicit action.

Lobby settings are applied when the host starts the table. The current actor’s seat
shows a small numeric countdown only below ten seconds, with a single screen-reader
warning and no additional border change. After expiry
controls stop accepting that decision. A host or seated human browser processes
expiry; if all eligible browsers close, processing resumes when one returns.

## Turn notifications

An actionable owned human turn sets the browser tab to “🟢 Your turn · AI Hold’em”
(localized). Pending mutations, unresolved recovery, offline state, departure, and
turn expiry clear the indicator. Opening a dialog leaves the turn indicator active.

The **Turn sound** switch in **Settings** is off by default. A check with the thumb on
the right means On; a cross with the thumb on the left means Off. It shares the
versioned `ai-holdem-settings` local-storage entry with **Gameplay shortcuts**, which defaults to On. Changes apply immediately and synchronize between
tabs; removed, malformed, or unsupported entries reset to defaults. Legacy sound
entries are ignored. Storage failures leave the controls usable in memory. Enabling it
previews a quiet two-note cue. Browser audio requires a user gesture, including
after loading a stored preference; missed cues are never replayed. Initial loads
and returns from hidden tabs update the title without a catch-up cue. Background
notifications are best effort: browsers may suspend tabs or block audio. Separate
open game tabs can each sound. No permissions, push service, or background worker
is used, and polling behavior is unchanged.

## In-game Settings

Live game dialogs, including Share, Help and Settings, show the same **Your turn**
badge as Stats, with the current countdown when a turn timer is enabled. The badge
disappears when your turn ends and is absent for spectators and outside a table.

The header offers Share, Help, Settings, and Leave table/Lobby. Settings uses the shared
Modal with initial focus on Close, Escape/backdrop dismissal, focus restoration,
and independently scrolling content. It remains available during pending requests
and recovery. The game, timers, bots, refreshes, and turn notifications continue
while it is open; gameplay shortcuts are suppressed by the overlay.

**Amount display** offers **Chips** (default) or **Big blinds** in Settings on Play
and at the table. This is a local presentation preference for live stacks, pots,
actions, button amounts, awards, net results and replay. Each historical Actions
hand and replay uses its own original big blind. Older history and frozen shares
without blind metadata display explicitly labelled chips; replay explains that
blind size is unavailable. Shared links use the viewer’s preference.

BB values have at most two decimal places without trailing zeros. The ≈ marker
means the value was rounded; a nonzero magnitude below 0.01 BB displays <0.01 BB,
retaining its gain/loss direction. Screen readers hear localized “big blinds.”
Bet entry remains exact integer chips, labelled **Bet amount (chips)** in BB mode,
with the selected total’s BB equivalent beside it and additional payment shown
separately. Percentage presets, slider bounds, keyboard increments, validation
and submitted actions use identical chip amounts in both modes. Switching display
preserves the draft and replay position and does not announce a new turn.
Creation, blind configuration, Play summaries and allowance/error diagnostics
remain in chips. The version-1 preference defaults missing `amountDisplay` to
`chips` without changing other saved choices; storage synchronization and
unavailable-storage behavior match the other settings.

**Show current hand** defaults to On. From the flop through the river, your owned, participating human seat shows a subdued made-hand category beneath its hole cards, above its status. It uses only your two cards and the revealed board, including board-only hands; it describes the current hand, not its chance of winning. All-ins remain eligible; folded or departing players have no label. Every seat reserves the same category slot, including preflop and with the preference disabled. Status/action text floats on the bottom border without affecting seat layout. Bet and Raise use only the top action badge, hiding their duplicate bottom pill; turn, leaving, elimination, waiting, folded and all-in statuses retain precedence, as do winner amounts. Standard occupied and open seats keep equal, fixed dimensions on desktop and mobile; completed showdown categories use the same slot and winning amounts share the border badge. Your active human status reads **Your turn** in a gold border badge; other players retain **Thinking**, and leaving, elimination, waiting, folded and all-in statuses keep precedence. Completion hides the live label and retains the usual showdown categories, winning five and net results. The version-1 Settings entry defaults a missing `showCurrentHand` to true, preserving other preferences. Changes apply immediately, persist, and synchronize across tabs; unavailable storage preserves the current tab’s choice.

**Card colours** uses a labelled native selector: **Classic** (default) or
**Four-colour**. Classic keeps dark spades/clubs and red hearts/diamonds;
Four-colour uses dark spades, red hearts, blue diamonds and green clubs.
Changes apply immediately to table cards, winning-five results, desktop/mobile
Actions and compact Help examples. Symbols and accessible card names stay the
same, as do card backs, placeholders, dimensions and winning-card underlines.
The version-1 `ai-holdem-settings` entry stores `cardColours`; older entries default
this field to `classic` while preserving sound and shortcuts. Server rendering
starts with Classic and the saved palette loads after hydration. Storage removal
resets defaults; unavailable storage still allows changes in the current tab.

Turning off Gameplay shortcuts removes action badges, Q/E/Shift hints and custom
`aria-keyshortcuts`, and restores native slider keyboard behavior. Tab navigation,
Enter/Space on focused buttons, numeric editing and dialog keys remain available.
Shortcut listeners attach only after saved settings have been read after hydration.

Language uses the supported locales’ native names and the current route locale.
Switching navigates to the same game with its query string and fragment, retaining
seat identity; English uses the unprefixed URL. The selector is disabled during
game mutations, bot advancement, replay creation, unresolved recovery and language
navigation. The handler rechecks this guard. Language and player identity are never
stored in settings. Cross-tab sound changes never preview or unlock audio.


## Jev and Eevo opponent observations

TypeSafe Jev and Upright Eevo use private, table-local observations of opponents' recorded folds
when enough relevant opportunities exist. They separate heads-up/multiway history,
street and opening-size evidence, and account for uncertainty rather than treating
a small sample as a reliable tendency. Against frequent folds they may consider more
pressure with ordinary sizing; against frequent continuation they may reduce
speculative bluffs and seek value from worse hands. Fold observations alone do not
justify all-ins or larger bets. These are advisory observations, not known ranges
or guaranteed improvements. The engine remains authoritative and no extra
background inference, cross-table tracking or automatic retry is added.

### Appearance and table layout

Appearance follows the device by default. The header and footer icons toggle
directly between Light and Dark, saving an explicit preference. Choose System in
Settings to follow the device again; the choice is saved on this device independently of game
preferences. Changing appearance preserves the current hand, bet draft and replay.
The public header groups language selection with the appearance icon. Its
localized accessible label and tooltip identify Appearance and the mode it will
switch to.
The ivory and ink themes share emerald actions, visible focus rings and card suit
symbols. Card colour preferences remain separate.

The live table and hand review use clockwise perimeter seating. Your owned seat
anchors the bottom of the live table; spectators and replays use physical seat
order. Below 640px the table becomes portrait. Actions opens as an overlay below
1100px. The betting dock keeps the same legal actions, total-target input, slider,
presets and additional-chip amounts. Short screens can scroll. Overlays continue
to leave the live game and turn timers running.

## Folding when checking is free

When authoritative legal actions include both Check and Fold, the Fold button and
A shortcut open **Check instead?**. **Check** is focused initially and checks
without adding chips; **Fold anyway** folds. Escape, Close and backdrop dismissal
cancel without acting. Folding when Check is unavailable remains immediate.
This safeguard is always enabled and does not intercept timeout or departure actions.

The dialog shows the existing turn countdown. Timers, bots and authoritative
refreshes continue; gameplay shortcuts are suppressed. The decision is bound to
the game, hand, version and actor. A changed decision, expired turn, lost ownership
or blocked recovery closes it without acting; a refresh of the same decision
keeps it open. Both choices revalidate and share a submission lock, then close
into the normal pending, conflict and unknown-outcome recovery flow. Failed
actions are never replayed automatically. Dismissal restores the invoking control
when available, otherwise the table receives focus.
