# Spark: what changed December 5–6, 2026

For Gemini, our concept designer. This catches you up on two days of changes since the project moved from Cursor to Claude Code. Spark is a local, on-device dating app demo (Expo, React Native) for Troy's portfolio case study. The repo is `troyzirbes/mobile-app-prototype`. For the full product rules, see `docs/product-states.md`.

## The big picture

- **The whole app wears Troy's portfolio look** (digitaltroyzirbes.com, "Celestial Systems Workshop"): parchment surfaces, sapphire ink, gilded gold details, square corners, constellations and four-point sparkles.
- **Fonts:** Lora for display, Archivo for body text, IBM Plex Mono for labels.
- **There are four search styles now, not five.** Commonalities and Activities merged into **Common Ground** (more below).
- **Home shows the four search styles as plain cards** (Dec 8, 2026). One tap opens a style. The astrolabe dial and the disc wheel before it are archived.
- **Likes & Connections was rebuilt** to match wireframe 10, with games in the Exploring stage.
- **Comfort and safety come first.** Display size, Reduce motion, and a Color setting (Standard, High contrast, Dark) apply live across the app.

## Design system, as built

Use these values, not approximations. (Your last brief listed `#FAF7F2`, `#13294B`, `#C59B27` and `#E5DEC9`; those aren't the app's tokens.)

| Token | Standard | Use |
| --- | --- | --- |
| `sky` | `#F4F9FD` | App background (with a sky-to-parchment wash, faint grid, scattered stars) |
| `parchment` | `#FEFAF0` | Cards and panels |
| `parchmentStrong` | `#F6EEDD` | Selected chips, stronger fills |
| `ink` | `#1B2E49` | Text |
| `inkSoft` | `#556173` | Secondary text |
| `sapphire` / `sapphireDeep` | `#215DA5` / `#18457D` | Actions, headline accents, constellations |
| `gold` | `#8F6B27` | Rules, borders, mono labels |
| `goldLight` / `goldCore` | `#FBC959` / `#ECAA0B` | Sparkles, glows, highlights |
| `border` | `#CBBC9F` | Hairlines |
| `inverse` / `onInverse` | `#1B2E49` / `#FEFAF0` | Panels that stay dark in every mode |
| `ember` / `verdant` | `#E6424C` / `#015F43` | Nope (red) and Yeah (green) |

- **High contrast** keeps the look with darker text, stronger lines, and deeper gold.
- **Dark** is a night sky: navy surfaces, starlight text, gold stays gold.
- **Every design needs to work in all three color modes**, at Larger and Largest display sizes (the whole app scales up 1.15× and 1.3×), and with Reduce motion on (motion becomes an instant change).
- **Corners are square** (2px), except the rounded Enter pill on Home.
- **Icons:** each search style has a constellation (gem, two linked rings, compass rose, map pin) drawn in sapphire with one gold sparkle star. In the small bottom nav they become solid emblems.
- **Mockups are 375×812** (phone).

## Names to use (and avoid)

| Use | Not | Why |
| --- | --- | --- |
| **Charisma** | energy | The resource for finding people. Liking costs 1, an intro note costs 3. Reciprocating, games, connecting, and chat are free. You hold up to 10 and get one back every 30 minutes. |
| **Common Ground** | Commonalities, Activities | Merged Dec 6 |
| **Adventure** | Random | Kept on Dec 6 |
| **Location** | Exploration | Kept on Dec 6. "Exploration" would clash with the Exploring relationship stage. |
| **Limited-Timers** (people in town for a **Limited Time**) | Explorers, Travelers | "Explorers" is another company's term |
| **Exploring** (a relationship stage) | Learning Stage | |
| **Invisible** / **Invisibility Potion** | Incognito | |
| **Speed Running** (photos hidden until a voice note or co-op) | Blind audition | |
| **Pacing** (opt-in cap on likes you *receive* per day) | Like fatigue | |

## Screen by screen

### Intro (wireframe 01)
- Asks for your name. It's required, and the app uses it everywhere.
- Headline: "A dating app where attention is scarce". Premise: "A like costs something here, so each one means something. What you get back matches what you put in."
- Display size and Color come first ("comfort and safety first"), then **How it works** in three steps: Find, Explore, Connect.
- It says plainly that the demo is staged: everyone is made up, people like you back right away, and activities play themselves out.

### Home (wireframe 02, now redesigned)
- **Headline:** "Where should we look *tonight*, Troy?", with "tonight" in sapphire italic.
- **What's buzzing** sits right under it: three tappable lines (Interested, Exploring, Connections), then **Tell us who you hope to meet** (find your guild), then "Or browse by search style" (Dec 8, 2026: describing comes first, browsing is the manual way).
- **Style cards:** the four search styles as cards, two across. Each has its constellation, name, a one-line description, and "Open →". One tap opens the style.
- **Remembers your style:** the style you used last has a gold border and reads "Last used".
- **Dropped Dec 8, 2026:** the focus card and half astrolabe dial. Troy's reason: picking a style took two steps, and the dial was decoration more than a control. The Locals / Limited-Timers option on Home went with it; Location's drawer is one tap away on the map.
- **Find your guild:** above the style cards, headed "Tell us who you hope to meet". Type who you hope to meet and get the five best-fitting locals, ranked, with reasons ("Into live music", "Athletic style").
- **What was tried and dropped:** a flat disc carousel (archived), a star chart, a galaxy map, a spinning card drum, an editorial list of rows, and the astrolabe dial. Troy's reasons: the top half felt flat or "arcade machine", and overlapping graphics were confusing.

### Search styles (wireframes 03–07)
- **Make a Scene** (replaced Aesthetic, Dec 6, 2026): people connect over a dream date moment, not looks. The screen has two tabs (Dec 7, 2026): **Your matches** (a callout naming one scene to make, then the people) and **Your scenes** (scenes you could make, then yours, with Edit, Delete, and update prompts). A scene is a mood and an optional line; you can have several. You see other people's as large Scene Cards, but only for settings you've made yourself (make a scene, see a scene), grouped under each of your scenes. Limited-time settings (Holiday Chalet, New Year's Sparkle, Summer Solstice Picnic) show only during their dates, with a gold badge. Speed Running shows a scene-themed crest. Style words are retired (Dec 6, 2026). The Aesthetic look-book (and its brief, `docs/briefs/aesthetic.md`) is archived. Decision record: `docs/briefs/make-a-scene.md`.
- **Common Ground:** your concept is built: colored toggle chips (up to three, starting from your interests) and a ranked feed of locals with gold plan callouts. A plan is called a **date plan** everywhere a visitor sees it (it was "date bounty" until Dec 7, 2026; the brief still uses the old name). The hobby colors are theme tokens `slot1`–`slot3`. Brief: `docs/briefs/common-ground.md`.
- **Adventure:** an opt-in wildcard round. Read the rules, watch a staged round of three quick questions play out, see how in sync you are ("80% in sync", with each answer side by side), then go another round, part ways, or save someone into Exploring.
- **Location:** an illustrated neighborhood map you can drag and zoom. People appear as soft approximate-area circles, never exact spots, and tapping one opens a quick view. You can add a status, use filters, and open the Limited-Timers drawer. Limited-Timers never appear on the map.
- **Remembered picks:** each style remembers its picked tags and typed text.

### Profile view (wireframe 08)
- A full-height photo card with page dots and a dark details panel that slides in from the right.
- Actions with their costs: Home, Like 1, Intro 3, Skip 0, Report & Block. If they already liked you, the actions are **Nope / Yeah** instead.
- Profiles open as a layer over the screen you came from, so closing returns you exactly where you were.

### My Profile (wireframe 09)
- Sections, in order: Profile, Safety & Security, Accessibility, and Account (always last).
- Every setting is a labeled choice with one plain sentence explaining the current pick.

### Likes & Connections (wireframe 10, rebuilt Dec 5)
- **Hub:** "Here's what's buzzing" shows what's new since your last visit. Nav icons glow when something is waiting.
- **Interested:** people who liked you, with filters and Nope / Yeah.
- **Exploring:** "Your turn with" and "Start something with". You pick an activity from a list, play it, see how your answers compared, then decide: another round, part ways, connect with an intent (Chat, Dates, IRL Friends), challenge whether they're a bot, or Report & Block.
- **Staged rounds:** in the demo each activity plays itself out as a short, clearly labeled script ("Staged demo"), then shows the results. Visitors watch how it works instead of playing both sides.
- **Activities:** Speed Question Rounds (both must be online, 10-second timer), Read the Room, Never Have I Ever, Voice Q&A, Co-op Board (add a few words on a timer, then pull away what you're not comfortable with on one shared board; the first to lock in sets the boundary).
- **Connections:** each connection shows its intent and has chat, call, a private note, and **Line**: a Spark+ private line (Dec 8, 2026). You text from your own phone through a relay number, so neither person sees the other's real number; both opt in, either can end it, and the texts stay in the Spark chat. Safety stays free (chat in Spark never shows your number); the paid part is the convenience of texting from your phone.

## Removed on purpose

- **Chat cap:** added by Cursor, never part of Troy's design.
- **Discovery pause:** replaced by the Invisibility Potion.
- **Your own "vibe" status:** no screen used it.
- **Older experiments** (the swipe deck, discovery deck, energy card, disc wheel) are in `archive/` for the case-study story.

## Not updated yet

- `design/wireframes/` still shows five search styles (04 Commonalities and 05 Activities are now one page) and the old Home.
