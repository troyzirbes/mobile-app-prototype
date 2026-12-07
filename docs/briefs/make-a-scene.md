# Make a Scene (replaces Aesthetic)

> **Status (Dec 6, 2026): built.** Live in `src/components/MakeASceneScreen.tsx`, with `SceneBuilder` and `SceneCard`. The catalog is in `src/data/scenes.ts`, and the ranking and line guard are in `src/store/scenes.ts`.

For Gemini (concept design) and the case study. Read `docs/gemini-handoff.md` first for the design system and naming.

## The decision

Troy retired **Aesthetic** and replaced it with **Make a Scene**, the "dream state" track.

**Why:** browsing by looks, even with self-chosen style words and strict guardrails, still felt transactional and judgmental. It reduced people to a photo or a label. Make a Scene moves from *what someone looks like* to *what it would feel like to be there with them*.

## How it works

1. **Two tabs** (Troy's call, Dec 7, 2026: the dark "Your scenes" block drew too much attention, and three jobs were competing on one page).
   - **Your matches:** a light callout at the top names one specific scene to make: limited-time first, and never one nobody has made ("Make New Year's Sparkle · Here until Jan 2. Make it to see who else did."; before your first scene, "Start with Ideal 1st date"). "Make it →" opens it; "See all scenes" switches tabs. Then the matches, grouped by your scenes.
   - **Your scenes:** **Make a new scene** lists every scene on offer you haven't made, limited-time first (with their dates). **No head counts** (Troy's call, Dec 7, 2026): "1 waiting" meant nothing without a sense of the city's size, small town or large. **Scenes you've made** follows as a plain list (no boxes, thin rules between scenes; Dec 7, 2026), with Edit and Delete as text links (Delete asks "Delete this scene?" in place). A scene that needs an update says so: a gold "✦ Add a line →" when it has none, or a note when its limited-time window has ended.
   - **Making or editing** a scene asks the scene's own question (Ideal 1st date: "Where would you take someone the first time?"), then one mood (Unhurried, Playful, Intimate, Electric, or Adventurous) and, optionally, a line of up to 80 characters, with an example as the placeholder. It replaces the tab for a moment; Save or Cancel returns you to the tab you came from. The old step 1 (a separate "Choose a scene" page) is gone: the Make a new scene list does its job.
   - Everyday scenes are occasions (changed Dec 6, 2026; they were places like Candlelit Booth): Ideal 1st date, Ideal 2nd date, Your birthday, A free Saturday, After work, On payday.
2. **Scene Cards: make a scene, see a scene** (Dec 6, 2026, from Spark's balance principle: what you get matches what you put in). You see someone's scene only for a setting you've made yourself, grouped under each of your scenes. Before you make one, the callout says how many people made the scene it suggests. Each card, from top to bottom:
   - A gold **Limited-Time Scene** badge, if their setting is one.
   - Their photo. With Speed Running on, a navy-and-gold crest shows their setting and mood instead.
   - A **setting · mood** pill, and "Same mood as yours" when your moods match too.
   - Their line, in italic serif.
   - Name and age, then "Open Profile →". Tapping anywhere on the card opens the profile.
3. **Order.** Groups follow the order of your scenes. Within a group, the same mood comes first, then A to Z. There is no popularity or looks ranking.

**Style words retired** (Dec 6, 2026): the self-chosen style pills from Aesthetic were dropped from cards, profiles, and Find your guild. Scenes carry the direction now.

## Limited-time scenes

The memo asked for "backend support" for regularly updated and limited-time scenes. Spark has no server (it's an on-device demo), so the catalog is a file with a date window on each limited-time setting:

| Setting | Offered |
| --- | --- |
| Holiday Chalet | Dec 1, 2026 to Jan 5, 2027 |
| New Year's Sparkle | Dec 1, 2026 to Jan 2, 2027 |
| Summer Solstice Picnic | Jun 14 to Jun 24, 2027 |

In a real product this file would come from a server, so the team could add scenes without an app update. A limited-time setting appears in the builder and on badges only inside its dates.

## Guardrails (carried over from Aesthetic)

- No race, ethnicity, nationality, skin tone, body, or "type" language anywhere.
- A scene line containing body or background words can't be saved. A gentle note suggests the place, the light, or what you'd order instead.
- Everyday scene words stay allowed ("hot coffee", "a short walk", "feet up by the fire").

## Open questions for Gemini

- **Scene imagery.** The memo pictures photos that match the scene (laughing in a café for a café scene). Today every card uses the person's one portrait. Should Scene Cards get scene illustrations, or should people pick a photo for their scene?
- **Crest themes.** The Speed Running crest is the same navy and gold for every scene. Should each setting or mood have its own art or palette?
- **Seasonal drops.** How should a new limited-time scene be announced (on Home, as a banner here, or not at all)?
- **The icon.** The constellation is now a clapperboard ("make a scene"). Is that the right symbol?
