# Spark: dating app prototype

Troy's dating app prototype for a product case study in his portfolio. This repo is public on purpose: it shows the thinking (wireframes, sketches, decisions) next to the code.

Troy is a product manager learning to code. Follow the teaching rules in his global `~/.claude/CLAUDE.md`.

## What the app is

A local, on-device demo. No login, server, database, SMS, payments, photo upload, or live map: these are out of scope. The intro asks for your name (required), and the app uses it everywhere; paid features are unlocked.

- **Charisma**: liking costs charisma, so attention is scarce (the project's working name was "scarcity dating"). It was called energy until Dec 5, 2026; the code still names it `energy` (`energyTokens`, `ENERGY_LIKE`). Keep numbers low and easy to understand. Current: 8 of 10 to start, like = 1, intro note = 3, reciprocate and skip = 0, one token back every 30 minutes. **Pacing** is opt-in (off by default, `pacingEnabled`); when on it caps likes you *receive* at 10 a day (`maxDailyLikes`); likes you send have no daily cap, only charisma.
- **Four search styles** (tracks): Make a Scene, Common Ground, Adventure, Location. Common Ground merged Commonalities and Activities on Dec 6, 2026 (both started from your hobbies); it matches shared hobbies and **date plans** (an outing someone is already up for; called "date bounty" until Dec 7, 2026, and still `bounty` / `bountyTags` in the code). **Make a Scene** replaced Aesthetic on Dec 6, 2026 (Troy's call: looks-first browsing felt judgmental). You build a dream date moment (one mood, one setting, a line) and see other people's as Scene Cards, but only for settings you've made yourself (make a scene, see a scene; Dec 6, 2026). The demo starts with two scenes, Ideal 1st date and After work (`seededScenes` in `src/data/mockData.ts`); the catalog with limited-time settings is `src/data/scenes.ts` (on-device, no server). Style words were retired on Dec 6, 2026 (the look-book pills are in `archive/`). Never add race, ethnicity, skin tone, body, or "type" filters, tags, or sample data; `isBlockedText` in `src/store/scenes.ts` blocks them in scene lines. The design wireframes still show five.
- **Relationship states**: Stranger → Interested → Exploring → Connection. Exploring comes before chat: you pick an activity (Speed Question Rounds, Read the Room, Never Have I Ever, Voice Q&A, Co-op Board) and watch a staged round play out (the demo has no second person, so rounds are scripted and labeled "Staged demo"; Dec 7, 2026), see how it went, then connect with an intent (opens a chat) or part ways (back to strangers). Likes & Connections opens on a "what's buzzing" hub; see `docs/product-states.md`. No chat cap (removed Dec 5, 2026: Cursor added it, it wasn't in Troy's design).
- **Limited-Timers**: people in town for a **Limited Time** (the brand name for travel dates). They never appear on the map, only in the Limited-Timers drawer during their dates. Visit dates are counted from today (`visit()` in `src/data/limitedTime.ts`); never hard-code calendar dates in sample data. Don't call them "Explorers" (another company's term); the code still uses `isExplorer` / `explorerDates`. The **Exploring** relationship stage keeps its name (Troy's call, Dec 5, 2026): it describes a relationship, not a location, so it doesn't overlap with travelers.
- **Find your guild**: on Home, type who you hope to meet and get the five best-fitting locals with reasons (`src/store/matchmaker.ts`, on-device word matching).
- **Trust features**: challenge authenticity and the **Invisibility Potion** (makes you Invisible; was Incognito; still `isIncognito` in the code): nobody can find you and you can't use finding (Home, search styles, likes from discovery); Likes & Connections still work. Photos always show: Speed Running (hidden photos until a voice note) was removed Dec 8, 2026 (Troy's call); don't add hidden or blurred photos back.
- **Private line** (Spark+, Dec 8, 2026): number masking on Connections, so you can text from your phone without either person seeing the other's real number. Safety stays free (Spark chat never shows your number); convenience is paid. Both opt in, either can end it, history stays in the Spark chat. Staged in the demo; no texts are sent.

**Source of truth for product rules:** `docs/product-states.md` and `src/store/demoState.ts`. If README text or an unused component disagrees, those two win; flag the disagreement to Troy.

## Where things are

| Path | What |
| --- | --- |
| `App.tsx`, `src/components/AppShell.tsx` | App entry; AppShell decides which screen shows |
| `src/components/` | Screens and UI pieces |
| `src/store/` | App state (Zustand, saved with AsyncStorage) |
| `src/data/` | Sample profiles and portraits; all adults, 21+ |
| `src/navigation/` | Search tracks and the contextual bottom bar |
| `design/wireframes/` | The 10 wireframe screens (01 Intro … 10 Likes & Connections) |
| `design/dating-app.excalidraw` | Editable source of the wireframes (open at excalidraw.com) |
| `design/dummy-profiles/`, `design/reference/` | Profile art and reference images |
| `docs/cursor-handoff.md` | What Cursor knew when the project moved to Claude (Dec 5, 2026) |
| `docs/portfolio-embed.md`, `.github/workflows/pages.yml` | The live demo on GitHub Pages (https://troyzirbes.github.io/mobile-app-prototype/, republished on every push to `main`) and the directions for embedding it on the portfolio site |
| `docs/gemini-handoff.md`, `docs/briefs/` | Catch-up notes, design briefs, and decision records for Gemini, the concept designer |
| `archive/` | Earlier experiments (energy card, swipe deck, discovery deck, mode wheel, astrolabe dial, overlap map, Aesthetic look-book, Co-op Scene pop-up, interactive Exploring games), kept for the case-study story; not type-checked |

When building or changing a screen, look at the matching wireframe in `design/wireframes/` first.

## Open product decisions (Troy decides)

- Where the case study itself lives (not in this repo yet).

## Known cleanup

Nothing open. Cleared Dec 5, 2026: Learning Stage leftovers renamed to Exploring (the store field is now `exploringQueue`; saved demos migrate), superseded screens deleted, and the swipe and discovery decks (with the `assets/profiles/` photos) moved to `archive/`. Live portraits are JPGs in `assets/portraits/`; anyone without one gets an original pixel-art sprite from `PixelSprite`.

## Working rules

- Stack: Expo SDK 57, React Native, TypeScript (strict), Zustand, AsyncStorage. No Expo Router: screens switch inside `AppShell`.
- Expo changes every SDK release: check https://docs.expo.dev/versions/v57.0.0/ (or https://docs.expo.dev/llms.txt) before using an Expo or React Native API, rather than relying on memory.
- Add packages with `npx expo install <package>` so versions match the SDK.
- TypeScript: no `any`, no non-null assertions, no ts-ignore. Function components, one per file, named exports (`App.tsx` stays default).
- Styles follow the Color setting (Standard, High contrast, Dark): build them with `makeStyles(({ colors, type, shadow }) => StyleSheet.create({...}))` and call `const styles = useStyles()` in the component; read colors in JSX with `const { colors } = useTheme()` (`src/useTheme.ts`). Never import `colors`/`type`/`shadow` from `theme.ts` into a live screen (those are static Standard values, kept for unused legacy files and pixel art). Use `onAccent` for text on sapphire/red/gold fills and `inverse`/`onInverse` for panels that stay dark in every mode. Reuse existing spacing.
- **Settings pattern:** every setting is a labeled choice (`SettingChoice`: segmented options, never a button whose label flips) with one plain sentence under it saying what the current pick means. Settings that answer the same question are one choice, not two switches. Group them with `SettingSection` / `SettingGroup`, as on My Profile.
- **Balance is a guiding principle** (Troy's call, Dec 6, 2026): what you get from the app should match the effort and time you put in, on both sides. Examples: charisma makes likes cost something, Make a Scene shows others' scenes only for scenes you've made, Exploring comes before chat. When designing a feature, ask what each person puts in and what they get back, and keep it even.
- **Games are staged** (Troy's call, Dec 7, 2026): the demo has no second person, so any round played with someone (Exploring activities, Adventure) plays out as a short script in `StagedPlayer` under a "Staged demo" label, instead of asking the visitor to play both sides. Keep new games simple and staged the same way.
- **Comfort and safety are the first lens:** accessibility (`AccessibilityChoices`: display size, reduce motion) and safety come first on the intro, before anything else. On My Profile the order is Profile, Safety & Security, Accessibility, then Account. **Account is always the very last section** (Troy's call, Dec 5, 2026). New motion must respect `reduceMotion`; new fixed-width layouts must fit when display size zooms the app (`displayScale` in `AppShell`).
- **Search-style icons are constellations** (`WheelIcon`) at 32px and up; the nav bar keeps the solid emblems (`variant="emblem"`) because constellations get spidery when small.
- Keep everything on the device: no network calls for people, likes, voice notes, or chats.
- **Return people to where they were.** After an action (like, intro, skip, block, close, a modal), the user lands back on the screen they came from in the same state: same traits picked, same panels open, same scroll. Profiles open as a layer over the current screen (`AppShell`) so it stays mounted; keep that pattern, and don't reset screen state on actions. Each search style also remembers its picked traits and typed text (`trackPicks` in the store), so switching styles and coming back keeps them. Reset State clears them.

## Commands

```bash
npm install         # install packages
npm run web         # run in the browser
npm start           # Expo dev server for phone (Expo Go) or simulator
npm test            # 77 tests: charisma, matching, Common Ground, Make a Scene, Adventure, Co-op Board, private line, guild, demo state, exploring, save migration, navigation
npm run typecheck   # TypeScript check
```

Before calling any change done: run `npm test` and `npm run typecheck`, then open the app (`npm run web`) and click through the changed flow and the screens around it, including empty and edge states.
