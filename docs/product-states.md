# Spark states and actions

Case-study demo. Everything stays on the device. Registration, login, SMS, payments, photo upload, and a live map are out of scope.

## Where a first open lands

Launch, and **Reset State**, open **Demo Intro**. The intro asks for a name, which is required: **Let's go!** shows an error until one is entered, then continues to Home. The name replaces "Alex" everywhere, and paid features are unlocked.

| | |
| --- | --- |
| Charisma | 8 of 10. One token returns every 30 minutes. |
| Incoming likes | Jordan, Andre, Adrian, and Nico, on Interested. Yeah costs 0. |
| Exploring | Theo and Miles (each proposed an activity, so it's your turn) and Jonah (start something). |
| Connections | Sam, connected for Dates, with an unanswered message. |

The seed is kept small on purpose: anyone liking you, in Exploring, or connected is out of the search styles, so each search style still needs people left in it.
| Pacing | Off (opt-in). When on, up to 10 people can like you a day; more wait until tomorrow. Likes you send are limited only by charisma. |

## Navigation

The bottom bar changes with the screen. The section you are already in is left off the discovery bar.

| Screen | Bar |
| --- | --- |
| Intro | No contextual bar. The demo controls stay. |
| Home, App Info | Profile, Likes & Connections (opens the hub), App Info |
| Make a Scene, Common Ground, Adventure, Location | Home, the other three tracks, and Likes (opens the hub; added Dec 7, 2026 so a like's next step is one tap away) |

**First five minutes** (Dec 7, 2026): the intro states the premise ("A dating app where attention is scarce") and the path in three steps, Find → Explore → Connect, and says plainly that the demo is staged: everyone is made up, likes are returned right away, activities play themselves out. After a like, the banner says so and links to Exploring (or Connections with Direct contact); banners with a link stay 9 seconds.
| My Profile, Likes & Connections | Home, Interested, Exploring, Connections, Profile |

An icon glows gold when something is waiting there: likes on Interested, your turn on Exploring, an unanswered message on Connections. Likes & Connections on the Home bar glows if any of those do.

Demo controls on every screen: +3 Charisma, −3 Charisma, Simulate Like, Reset State.

## Relationship states

| State | Meaning | How it starts | How it ends |
| --- | --- | --- | --- |
| Stranger | On a search track when age and identity match both ways. | Default. Also Disallow, Pass, or Skip. | Like, Like + intro, or an incoming like. |
| Interested | They liked you. | First open seeds four. Simulate Like adds another local match. | Yeah (reciprocate) moves them to Exploring and spends 0 charisma; they arrive having proposed an activity. Nope removes them. |
| Exploring | Both people opted in. Messaging is closed. | A like or a like back while "After a like" is Exploring first, or an Adventure intent. | Connecting with an intent (Chat, Dates, IRL Friends) opens a chat. "Part ways" returns to strangers. |
| Connection | Messages are open. | Connecting from Exploring. | End chat (tap twice) removes it. |

A like from a search track costs 1. An intro note costs 3. Those are the only charisma spends for a relationship. Skip hides someone for 30 days. Block removes them on this device.

## Likes & Connections (wireframe 10)

| Screen | Wire | What it does |
| --- | --- | --- |
| Hub | 10a | "Welcome back, [name]. Here's what's buzzing:" One line each for Interested, Exploring, and Connections, saying what's new since your last visit. Each line opens that tab. |
| Interested | 10ba | A grid of people who liked you, with Filters (Newest, Most in common, Free now). Tap a portrait to pick them, then Nope or Yeah. "See profile" opens them over the grid. |
| Their profile | 10bb | The full profile, with Nope and Yeah in place of the usual actions. You return to the grid. |
| Exploring | 10bc | "Your turn with" (they proposed something, or a round ended and you haven't decided) and "Start something with". Filters: Everyone, Online now. If After a like is Direct contact, a note says new likes skip Exploring. |
| Let's explore | 10bd | Rules of engagement, then all five activities in one list (the picked one shows its own rule) and Watch it play. A line says rounds are staged in this demo. |
| What do you think? | 10be | Opens on the round's results (each answer side by side, Same / Different). Connect with an intent is the main action; Propose another round and Part ways sit under "Not sure yet?". Something happen? holds Issue bot challenge (one a day) and Report & Block. |
| Connections | 10c | Each connection with their intent, and chat, call, note, and line icons. Filters by intent. Call isn't in the demo and says so. The note is private and stays on the device. **Line** opens a private line (below). |

Activities (all free, all on the device). **In the demo every round is staged** (Troy's call, Dec 7, 2026): there's no second person, so instead of playing both sides, a short script plays out line by line under a "Staged demo" label (`src/store/stagedRound.ts`, `StagedPlayer`), then "What do you think?" shows the results. Reduce motion shows the whole round at once. The table describes how each activity works with a real match; the interactive versions are in `archive/2026-12-interactive-exploring/`.

| Activity | How it plays |
| --- | --- |
| Speed Question Rounds | Only when they're online (they have a vibe set). Three questions, ten seconds each; running out counts as a pass. |
| Read the Room | Four this-or-that rounds: pick yours, then guess theirs. Scores matches and right guesses. |
| Never Have I Ever | Four statements: I have, or I haven't. |
| Voice Q&A | Play one of their voice notes, then "record" an answer back (nothing is recorded). |
| Co-op Board | A prompt with eight options. Step 1: 20 seconds to add up to two words each (blocked-words check applies). Step 2: one shared board; either person taps to pull an option away for both. The first to lock in sets the boundary and the board freezes. Results show what you both kept and who pulled what. Exploring only (the profile-screen Co-op button was retired Dec 7, 2026). |

### Private line (Spark+, added Dec 8, 2026)

Number masking for a connection: you text and call from your own phone through a relay number made for the two of you, and neither person sees the other's real number. A paid feature (Spark+), shown as unlocked in the demo. The principle (Troy's call, Dec 8, 2026): **safety stays free, convenience is paid**. Chatting in Spark already hides your number and is always free; Spark+ adds texting from your own phone.

- **Both opt in, either can end it** (balance): the line opens only when both people turn it on. Either can tap **End line**; ending the chat or blocking ends it too. An ended number never works again, and turning the line on again gets a new one.
- **History on both sides:** every text is kept on both phones and in the Spark chat, so nobody can quietly rewrite the conversation.
- **In the demo:** Line opens a pop-up explaining the three points, then **Turn on the line** plays a staged script under "Staged demo" (both turn it on, the shared number appears, three texts go through it). **Keep the line on** turns it on and adds those texts to the Spark chat. The row then shows "Private line on · (555) 555-01NN · End line"; after ending, "Private line ended. … no longer works." Relay numbers are in the 555-0100 to 555-0199 range, which is set aside for fiction. No texts are sent. Logic is in `src/store/privateLine.ts`, saved as `privateLines`.

## Search tracks

| Track | What you do | Result |
| --- | --- | --- |
| Home | Tap one of the four style cards. | Opens that track in one tap. |
| Make a Scene | The demo starts with two scenes already made: Ideal 1st date (Intimate) and After work (Playful), with the example lines. Two tabs (Dec 7, 2026). **Your matches** opens with one callout naming one specific scene to make: limited-time first, never one nobody has made ("Make New Year's Sparkle · Here until Jan 2. Make it to see who else did. · Make it →", or "Start with …" before you have any; no head counts), plus "See all scenes". **Your scenes** lists **Make a new scene** first (every scene on offer you haven't made, limited-time ones first with their dates; no head counts), then **Scenes you've made** (status, setting and mood, your line, Edit and Delete; Delete confirms in place). A scene that needs an update says so: "Add a line" when it has none, or a note when a limited-time scene has ended. Making or editing a scene (the scene's own question, one mood, an optional line of up to 80 characters; body or background words can't be saved) replaces the tab for a moment, and Save or Cancel returns you to the same tab. | Make a scene, see a scene: only locals whose setting matches one you've made, grouped under each of your scenes ("Ideal 1st date · 2 others", or "no one else yet"). Within a group, the same mood first ("Same mood as yours"), then A to Z. Scene Cards: limited-time badge, photo, setting and mood, their line, then name and age. Tapping a card opens the profile. |
| Common Ground | Opens on your first three interests. Toggle up to three hobby chips (a fourth tap explains the limit; + More reveals the rest), or search names, hobbies, and plans. | A ranked feed of locals: most picked hobbies shared, then a date plan tagged with a picked hobby, then A to Z. Live statuses don't show or count here (they belong to Location; Dec 7, 2026). A matching plan shows as a gold callout; otherwise a line of shared hobbies. Colored dots match the chip colors. No results offers Clear search text and Reset to my interests. Merged Commonalities and Activities on Dec 6, 2026; feed design by Gemini. |
| Adventure | Read the rules, then Watch it play: a staged round (Dec 7, 2026) plays three quick questions out line by line under a "Staged demo" label (three answers each on a scale). With a real match, each person would answer live with 20 seconds per question. | A result first (Dec 7, 2026): "You and Kai are 80% in sync" with a bar and each question's answers side by side (Same, Close, Apart, or Skipped; same counts 100, one step apart 40, opposite 0, over the ones you answered). Their answers are simulated: the same as yours on two questions and one step off on the third, so the demo shows 80%. Then "Do you want to continue?": Propose Another Round, Part ways, or save Chat / Dates / IRL Friends into Exploring. |
| Location | Optional status and a date window. | Residents on the sketch map. Limited-Timers only in their drawer, and only when their dates overlap. |

Age and identity have to fit both people. Residents and Limited-Timers never share a track.

## Profile actions

On someone else's profile: Like · 1, Intro · 3, Skip 30 days, Block, voice notes, and Challenge authenticity. Tapping a voice note plays no sound (Dec 7, 2026): a pop-up says this is where their recorded answer would play instead. A challenge can start once every 24 hours. Passing adds Recently Verified for 24 hours. Starting the challenge uses that day even if time runs out.

"After a like" is one choice, not two switches: **Exploring first** (default) puts both people in Exploring and chat waits for Allow; **Direct contact** opens a chat right away. Code: `likePlusExploration` (true = Exploring first).

My Profile starts with **Profile** (photos, interests, details, voice intro), then **Safety & Security**, then **Accessibility**, with **Account** always last (display size: Standard / Larger / Largest, which zooms the whole app 15% or 30%; color: Standard / High contrast / Dark, applied live; reduce motion). Safety & Security is in groups (Mode opt-in: Adventure, Location · Pacing (was "Liked Fatigue Mode" in the wireframe): opt-in, then likes you can receive a day · Comfort: after a like · Privacy: Invisibility Potion), then **Account** (Delete asks you to tap twice). The intro asks only for display size and color, near the top before your name. Reset State keeps accessibility choices. There is no separate pause: the Invisibility Potion covers it. Each setting shows its options side by side and one line explaining the current choice.

On My Profile: bio, a voice intro saved locally, Adventure, Location, Pacing (an opt-in cap on likes you receive), the after-a-like choice (Exploring first or Direct contact), and the Invisibility Potion. Delete clears the device and returns to the intro.

Photos always show (Dec 8, 2026, Troy's call): Speed Running, an opt-in setting that hid photos behind a faceless silhouette until you'd heard a voice note or finished a Co-op Board (called blind audition until Dec 5), was removed along with its setting. Hidden or blurred photos aren't part of the experience. It's in git history if the story needs it.

## When an action waits

| Action | It waits when |
| --- | --- |
| Like or intro | Charisma is below the cost, or you're invisible. (There is no cap on likes you send; Pacing caps likes you receive.) |
| Allow | They are not in Exploring. |
| Challenge | One was started in the last 24 hours. |
| Location Limited-Timers | No date window overlaps their trip. |

## Returning from a profile

A profile opens on top of the screen it was found on. Like, intro, skip, report and block, and the close button all return to that screen exactly as it was left, with the same traits picked and the same panels open. Only the Home action goes to Home.

Each search style remembers its own picked traits and typed text, even after switching to another style and back, or reloading. Reset State clears them.

## Location map

An illustrated, invented neighborhood (no live map, nothing leaves the device). Drag to pan; pinch, scroll, or use + and − to zoom; the ring button centers on you. People appear as soft circles around an approximate area, never an exact spot. Gold circles mean they've posted a status; status tags appear once you zoom in. Tapping someone opens a quick view (distance, things in common, status, Like · 1, Full profile). The full profile opens over the map, so closing it returns to the same zoom, position, and quick view.

Add a status takes a short line and where to show it: no location, your approximate area, or a landmark. Filters (remembered): local only or local and Limited-Timers, commonalities, activities (matched to date plans), statuses relating to a word, and Limited Time dates. Limited-Timers never appear on the map; they sit in their own drawer for the dates they're here. Their visits are counted from today (`src/data/limitedTime.ts`), so the demo never goes stale: with no dates picked the drawer shows everyone visiting in the next two months ("Limited-Timers · 7 in town soon"), and Filters narrows to This week, Next week, or Later.

## Home: four style cards

Home asks "Where should we look tonight?" and opens with **What's buzzing** (the hub's three lines: Interested, Exploring, Connections; added Dec 7, 2026), then **Tell us who you hope to meet** (the guild text box, below), then "Or browse by search style" with the four search styles as cards, two across (`SearchStyleGrid`). Describing who you want comes first and browsing is the manual way (Dec 8, 2026, Troy's call). Tapping the charisma count in the top strip explains charisma in one line.

- Each card shows the style's constellation, name, one-line description, and "Open →". One tap opens that style: no picking first (Dec 8, 2026, Troy's call: the half astrolabe dial was two steps and more decoration than control).
- The style you used last (`activeTrack`) has a gold border and reads "Last used · Open →".
- Location always opens on the map with the Limited-Timers drawer closed; the drawer is one tap away. The old Locals / Limited-Timers choice on Home went with the dial (`locationStartView` is still saved, but nothing sets it now).
- With a large display size the cards stack to one column.
- Earlier pickers are archived: the flat disc wheel in `archive/2026-12-mode-wheel/`, the astrolabe dial and focus card in `archive/2026-12-astrolabe-dial/`.

## Find your guild (Home)

The text box above the style cards ("Tell us who you hope to meet") turns a plain-language request into the five local people who fit it best, ranked, each with the reasons why ("Into live music", "Athletic style", "32, in their 30s").

- Runs on the device with simple word matching (`src/store/matchmaker.ts`): interests and their synonyms, age phrases ("30s", "under 35", "older"), "tonight/now" (favors people with a live status), and other words found in bios, date plans, and statuses.
- When nothing in the request matches, the guild fills with the people who share the most interests with you, labeled that way.
- Locals only. Liked, skipped, blocked, busy people drop out, and the guild refills.
- The request is saved (`guildRequest`), so after opening, liking, or closing a profile you land back on the same guild. Clear empties it; Reset State clears it too.

## Invisibility Potion

The Invisibility Potion (the setting; while it's on you're **Invisible**; called Incognito until Dec 5, 2026; `isIncognito` in the code) works both ways: nobody can find you, and you can't find anyone. Home and all four search styles show "You're invisible" with **Become visible** and a link to Likes & Connections. Sending a like or intro note is refused. Reciprocating, Exploring, Allow, and existing chats still work.

## Removed: chat cap

The chat cap ("attention gate": at most 2 open chats, and a full cap turned you invisible) was removed on Dec 5, 2026. Cursor added it; it wasn't in Troy's wireframes or case studies.
