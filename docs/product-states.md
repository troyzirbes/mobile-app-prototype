# Spark states and actions

Case-study demo. Everything stays on the device. Registration, login, SMS, payments, photo upload, and a live map are out of scope.

## Where a first open lands

Launch, and **Reset State**, open **Demo Intro**. The intro asks for a name, which is required: **Let's go!** shows an error until one is entered, then continues to Home. The name replaces "Alex" everywhere, and paid features are unlocked.

| | |
| --- | --- |
| Charisma | 8 of 10. One token returns every 30 minutes. |
| Incoming likes | Jordan Hale and Andre Brooks, on Interested. Reciprocate costs 0. |
| Exploring | Empty. |
| Connections | Empty. |
| Pacing | Off (opt-in). When on, up to 10 people can like you a day; more wait until tomorrow. Likes you send are limited only by charisma. |

## Navigation

The bottom bar changes with the screen. The section you are already in is left off the discovery bar.

| Screen | Bar |
| --- | --- |
| Intro | No contextual bar. The demo controls stay. |
| Home, App Info | Profile, Likes & Connections, App Info |
| Aesthetic, Commonalities, Activities, Adventure, Location | Home and the other four tracks |
| My Profile, Likes & Connections | Home, Interested, Exploring, Connections |

Demo controls on every screen: +3 Charisma, −3 Charisma, Simulate Like, Reset State.

## Relationship states

| State | Meaning | How it starts | How it ends |
| --- | --- | --- | --- |
| Stranger | On a search track when age and identity match both ways. | Default. Also Disallow, Pass, or Skip. | Like, Like + intro, or an incoming like. |
| Interested | They liked you. | First open seeds two. Simulate Like adds another local match. | Reciprocate moves them to Exploring and spends 0 charisma. Pass removes them. |
| Exploring | Both people opted in. Messaging is closed. | A like or a like back while "After a like" is Exploring first, or an Adventure intent. | Allow opens a chat. Disallow returns to strangers. |
| Connection | Messages are open. | Allow. | Close removes the chat. |

A like from a search track costs 1. An intro note costs 3. Those are the only charisma spends for a relationship. Skip hides someone for 30 days. Block removes them on this device.

## Search tracks

| Track | What you do | Result |
| --- | --- | --- |
| Home | Spin the five styles, press the front one, or type a style and Update. | Opens that track. |
| Aesthetic | Pick style tags, Update. | Avatar grid. A person opens their profile. |
| Commonalities | Pick hobbies, Update. | Overlap scores, or overlapping circles when two or more tags are on. |
| Activities | Pick hobbies, Update. | Date bounties, drawn as overlapping circles when two or more tags are on. |
| Adventure | Read the rules, Let's go, answer a prompt. | Another round, stop, or save Chat / Dates / IRL Friends into Exploring. |
| Location | Optional status and a date window. | Residents on the sketch map. Limited-Timers only in their drawer, and only when their dates overlap. |

Age and identity have to fit both people. Residents and Limited-Timers never share a track.

## Profile actions

On someone else's profile: Like · 1, Intro · 3, Skip 30 days, Block, voice notes, co-op, and Challenge authenticity. A challenge can start once every 24 hours. Passing adds Recently Verified for 24 hours. Starting the challenge uses that day even if time runs out.

"After a like" is one choice, not two switches: **Exploring first** (default) puts both people in Exploring and chat waits for Allow; **Direct contact** opens a chat right away. Code: `likePlusExploration` (true = Exploring first).

My Profile starts with **Profile** (photos, interests, details, voice intro), then **Safety & Security**, then **Account**, with **Accessibility** at the bottom (display size: Standard / Larger / Largest, which zooms the whole app 15% or 30%; color: Standard / High contrast / Dark, applied live; reduce motion). Safety & Security is in groups (Mode opt-in: Adventure, Location · Pacing (was "Liked Fatigue Mode" in the wireframe): opt-in, then likes you can receive a day · Comfort: after a like · Privacy: Speed Running, Invisibility Potion), then **Account** (Delete asks you to tap twice). The intro asks for display size, color, reduce motion, and location under "Comfort & safety first" before your name. Reset State keeps accessibility choices. There is no separate pause: the Invisibility Potion covers it. Each setting shows its options side by side and one line explaining the current choice.

On My Profile: bio, a voice intro saved locally, Adventure, Location, Pacing (an opt-in cap on likes you receive), the after-a-like choice (Exploring first or Direct contact), Speed Running, and the Invisibility Potion. Delete clears the device and returns to the intro.

Speed Running (called blind audition until Dec 5, 2026; `blindAudition` in the code) keeps photos as a placeholder until a voice note or co-op for that person is finished.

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

Add a status takes a short line and where to show it: no location, your approximate area, or a landmark. Filters (remembered): local only or local and Limited-Timers, commonalities, activities (matched to date bounties), statuses relating to a word, and Limited Time dates. Limited-Timers never appear on the map; they sit in their own drawer for the dates they're here.

## Find your guild (Home)

The text box under the mode wheel ("Or find your guild") turns a plain-language request into the five local people who fit it best, ranked, each with the reasons why ("Into live music", "Athletic style", "32, in their 30s").

- Runs on the device with simple word matching (`src/store/matchmaker.ts`): interests and their synonyms, style words, age phrases ("30s", "under 35", "older"), "tonight/now" (favors people with a live status), and other words found in bios, date bounties, and statuses.
- When nothing in the request matches, the guild fills with the people who share the most interests with you, labeled that way.
- Locals only. Liked, skipped, blocked, busy people drop out, and the guild refills.
- The request is saved (`guildRequest`), so after opening, liking, or closing a profile you land back on the same guild. Clear empties it; Reset State clears it too.

## Invisibility Potion

The Invisibility Potion (the setting; while it's on you're **Invisible**; called Incognito until Dec 5, 2026; `isIncognito` in the code) works both ways: nobody can find you, and you can't find anyone. Home and all five search styles show "You're invisible" with **Become visible** and a link to Likes & Connections. Sending a like or intro note is refused. Reciprocating, Exploring, Allow, and existing chats still work.

## Removed: chat cap

The chat cap ("attention gate": at most 2 open chats, and a full cap turned you invisible) was removed on Dec 5, 2026. Cursor added it; it wasn't in Troy's wireframes or case studies.
