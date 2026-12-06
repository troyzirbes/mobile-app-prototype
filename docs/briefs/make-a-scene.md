# Make a Scene (replaces Aesthetic)

> **Status (Dec 6, 2026): built.** Live in `src/components/MakeASceneScreen.tsx`, with `SceneBuilder` and `SceneCard`. The catalog is in `src/data/scenes.ts`, and the ranking and line guard are in `src/store/scenes.ts`.

For Gemini (concept design) and the case study. Read `docs/gemini-handoff.md` first for the design system and naming.

## The decision

Troy retired **Aesthetic** and replaced it with **Make a Scene**, the "dream state" track.

**Why:** browsing by looks, even with self-chosen style words and strict guardrails, still felt transactional and judgmental. It reduced people to a photo or a label. Make a Scene moves from *what someone looks like* to *what it would feel like to be there with them*.

## How it works

1. **Your scene.** The first time you open the track, it asks: "What's your dream date moment?"
   - Pick **one mood**: Unhurried, Playful, Intimate, Electric, or Adventurous.
   - Pick **one setting**: Candlelit Booth, Rooftop Dusk, Late-Night Diner, Mountain Morning, or Rainy Day Vinyl, plus any limited-time setting running now.
   - Optionally, write a line in your own words (up to 80 characters).
   - You can edit it any time from the "Your scene" panel.
2. **Scene Cards.** Every local appears as a large card. From top to bottom:
   - A gold **Limited-Time Scene** badge, if their setting is one.
   - Their photo. With Speed Running on, a navy-and-gold crest shows their setting and mood instead.
   - A **setting · mood** pill, and "Same scene as yours", "Your setting too", or "Your mood too" when it applies.
   - Their line, in italic serif.
   - Up to three of their style words, as small pills.
   - Name and age, then "Open Profile →". Tapping anywhere on the card opens the profile.
3. **Order.** People in your setting come first, then your mood, then A to Z. There is no popularity or looks ranking. Before you have a scene, the order is A to Z.

## Limited-time scenes

The memo asked for "backend support" for regularly updated and limited-time scenes. Spark has no server (it's an on-device demo), so the catalog is a file with a date window on each limited-time setting:

| Setting | Offered |
| --- | --- |
| Holiday Chalet | Dec 1, 2026 to Jan 5, 2027 |
| New Year's Sparkle | Dec 26, 2026 to Jan 2, 2027 |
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
