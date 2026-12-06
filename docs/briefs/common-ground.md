# Design brief: the Common Ground page

> **Status (Dec 6, 2026): built.** Troy picked Gemini's "Colored Toggle Chips + Ranked Guild Feed" concept, now live in `src/components/CommonGroundScreen.tsx`. The brief below is kept as written for the case study.

For Gemini (concept design). Claude Code builds whatever concept Troy picks. Read `docs/gemini-handoff.md` first for the design system and naming.

## What Common Ground is for

Common Ground is one of Spark's four search styles: **find people you have something real in common with, and see who already has a plan you could join.**

It was created on December 6, 2026 by merging two styles that started the same way:

- **Commonalities:** people who share your hobbies.
- **Activities:** people with a **date bounty**, an outing they're already willing to do ("Gallery late, then a quiet bar").

The page should answer two questions at a glance:

1. **Who do I have common ground with?**
2. **Who has a plan I'd say yes to?**

## How it works today

You reach it from Home (Enter Common Ground) or the bottom nav. From top to bottom:

1. **Headline:** "Who intrigues you, Troy?" with the constellation icon (two linked rings) and an info button that hides the style's description.
2. **Filters:** five hobby chips in two rows: climbing, live music, museums, cooking, night markets. You can pick up to three. Each pick gets a color: sapphire, gold, or twilight.
3. **"Or type it out":** a text field that narrows the results by name, bio, interests, or bounty.
4. **Results:** an overlap diagram. One circle per picked hobby, in that hobby's color. People appear as portrait cards in the region that matches which hobbies they fit, and you drag and pinch to move around. Tapping a person opens their profile.

## Problems to solve

In priority order. 1 and 2 matter most.

1. **Plans are invisible.**
   - The bounty is the most human, date-ready thing on a profile, but the page never shows it.
   - Each bounty is now tagged with the hobbies it relates to (done Dec 6: "Gallery late, then a quiet bar" counts as museums), so plans match by meaning. Before that, only 2 of 24 matched at all. 17 of 24 plans carry at least one tag; hikes, walks, and open-ended plans ("Three stops, no plan") carry none.
2. **It starts blank.**
   - Nothing shows until you pick a hobby, even though your profile already lists four interests (night markets, climbing, cooking, live music).
   - The first screen should already show your common ground.
3. **Typing has no clear place.** The behavior is fixed (Dec 6): typing alone now searches names, bios, interests, and plans, and the field can always be reopened. But it still sits in a fold-away row under the chips, as "Or type it out". The design should give typing a clear place.
4. **The hobby chips don't work well.**
   - Five fixed hobbies, the same for everyone.
   - The row runs off the right edge.
   - A fourth pick silently does nothing.
5. **The results are hard to act on.**
   - The overlap circles are clever with two or three hobbies, but there's no ranking, no reason why each person is there, and portraits pile up.
   - With one hobby, the diagram is just one big circle.
   - Home's "Find your guild" already shows ranked people with reasons ("Into live music"), and this page should feel at least that helpful.
6. **Weak wayfinding.**
   - The words "Common Ground" never appear on the page.
   - The description hides behind an info button.
7. **Unclear costs.** Browsing is free, while a like costs 1 charisma and an intro note costs 3. Nothing here says so.

## What you can design with

### Each person has
- Name and age
- Portrait: a square character card with a gold edge (some are original pixel-art sprites). With Speed Running on, it's a faceless silhouette until a voice note or co-op scene.
- **Interests** (hobbies)
- **Bounty:** a one-line plan
- Bio
- Style category (Athletic, Alternative, Minimalist, High-Fashion, Outdoorsy)
- Response rate
- An optional live status, if they're online now (for example "Free after 8, near the river" or "Two tickets for tonight")

### You (the demo user)
- Interests: night markets, climbing, cooking, live music
- Charisma: up to 10. A like costs 1, an intro note costs 3, and you get one back every 30 minutes.

### Real bounty examples

| Bounty |
| --- |
| Gallery late, then a quiet bar |
| A band neither of you has seen |
| Climbing, then a quiet room |
| Live music after the kitchen |
| A market crawl and something grilled |
| A tasting menu you split |
| Dawn hike, then breakfast |
| A record shop, then a matinee |
| Lanterns and a long walk |

### Scale
- 24 sample people: 17 locals and 7 Limited-Timers.
- Common Ground shows locals only.
- Expect about 10–12 results for a popular hobby like cooking or climbing, and a handful for a narrow combination.

## Must keep

- **The look.** Tokens, fonts, square corners, constellation icon, and the parchment-and-gold Celestial style. See the handoff doc.
- **Top and bottom chrome.** The status strip (name, charisma), the bottom nav (Home, Aesthetic, Adventure, Location), and the Demo Controls strip stay as they are.
- **Return to where you were.** Opening a profile lays it over this page. When you close it (or like, skip, or block), you land back here with the same hobbies picked, the same text typed, and the same scroll position.
- **Hobby picks are remembered** when you leave the page and come back.
- **Everything stays on the device.** No network, maps, or uploads.
- **Locals only.** Limited-Timers never appear here.

## Must work in

- **Color modes:** Standard, High contrast, and Dark.
- **Display sizes:** Default, Larger (1.15×), and Largest (1.3×) on a 375×812 phone. Nothing may run off the edge, overlap, or get cut off.
- **Reduce motion:** every animation needs an instant alternative.
- **Screen readers:** every person and control needs a clear label, and visuals that carry meaning (circles, colors) need a text equivalent.

## States to show

1. **First open:** results based on your own interests, before you touch anything.
2. **One hobby picked.**
3. **Three hobbies picked**, including people who fit all three.
4. **Typing with no hobby picked.**
5. **No results**, with a clear way out.
6. **Someone with a plan that matches** vs. someone who only shares a hobby.
7. **Largest display size** for states 1 and 3.
8. **Dark mode** for state 3.

## Out of scope

- **Renaming the style or the other search styles.** The names are settled (see the handoff doc).
- **New back-end features:** messaging, real locations, scheduling.
- **The profile view itself.** It opens over this page as it does today.
- **Home and the astrolabe dial.**

## Deliverables

- **Two or three distinct concepts**, each with:
  - States 1, 3 and 6 at 375×812.
  - A short note on the idea, how it answers the two questions, and how it handles problems 1–7.
- **For the concept Troy picks:** all eight states, plus notes on interaction and motion (with the Reduce motion version).

## Open questions for the concepts to explore

- **Overlap circles:** keep them as the main view, a secondary view, or a compact summary above a ranked list?
- **Chip choice:** should the hobby chips come from your own profile, a broader list, or both?
- **Showing a plan:** how should a matching plan appear: a line under the person, a badge, a separate "plans tonight" group?
- **Acting from the page:** should you be able to like or send an intro from here, or always open the profile first?
