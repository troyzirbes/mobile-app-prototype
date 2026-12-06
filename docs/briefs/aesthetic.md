# Design brief: the Aesthetic page

> **Status (Dec 6, 2026): built, then retired the same day.** Gemini's "Single-Spotlight Look-Book Card + Minimal Grid Toggle" concept was built, then replaced by Make a Scene (see `docs/briefs/make-a-scene.md`). The look-book code is in `archive/2026-12-aesthetic-lookbook/`. The guardrails below still apply. The style words were retired too (Dec 6, 2026). The brief is kept as written for the case study.

For Gemini (concept design). Claude Code builds whatever concept Troy picks. Read `docs/gemini-handoff.md` first for the design system and naming.

## What Aesthetic is for

Aesthetic is one of Spark's four search styles: **find people whose look catches your eye.** Plenty of people start with looks, and Spark shouldn't pretend otherwise.

The redesign should make looking feel good on both sides of the screen:

1. **For the person browsing:** it's easy to find people whose look you like.
2. **For the person being looked at:** they're seen the way they chose to present themselves, never sorted by their body or background.

So the page should answer one question: **whose style speaks to me, and why?**

## The guardrails (non-negotiable)

These come from Troy and apply to every concept, every state, and every word of copy.

**Look means style and presentation, things a person chooses:** how they dress, groom, and carry themselves, the settings they're photographed in, the mood of their photos.

**Never:**
- **No race, ethnicity, nationality, or skin tone**, anywhere: filters, tags, search, copy, sample data, or examples.
- **No body filters or tags:** no height, weight, body size or shape, body parts, or physical features.
- **No "type" machinery:** no "lookalike" search, no face or body analysis, no "more like this face", no saved "my type".
- **No attractiveness ranking:** no hotness scores, "most liked", or popularity sorting.
- **No fetish language** or tags that reduce a person to a trait.
- **Only you describe your own look.** Nobody can tag someone else.

**How the design enforces it:**
- **Style words come from a fixed, curated list**, not free-form tags. Each person picks their own (up to three).
- **Search:** typing a body or background word gets no results and a gentle line, such as "Aesthetic searches style, not bodies. Try a style word like Minimalist." (Exact copy is open; the tone is kind, not scolding.)
- **Ranking and reasons use only style words** a person chose ("Both of you: Minimalist, Outdoorsy").

## How it works today

You reach it from Home (Enter Aesthetic) or the bottom nav. From top to bottom:

1. **Headline:** "Who attracts you, Troy?" with the constellation icon. The style's description hides behind an info button.
2. **"Aesthetics" drawer:** five style tags. You can pick up to three, and each pick gets a color: sapphire, gold, or twilight. The tags are:
   - Athletic
   - Alternative
   - Minimalist
   - High-Fashion
   - Outdoorsy
3. **"Or type it out":** a text field that narrows the results by name, bio, interests, or plan. Typing alone works too.
4. **Results:** the overlap diagram, the same one Common Ground just retired. There's one circle per tag, and people appear as small portrait cards in the region that matches. You drag and pinch to move around, and tapping a person opens their profile.

## Problems to solve

In priority order. 1 and 2 matter most.

1. **A looks page that barely shows looks.**
   - Portraits are small cards packed into circles.
   - Each person has one photo, and the page has no room for how they actually present themselves.
2. **People don't describe their own look.**
   - The demo assigns style tags; the person never chose them. Five tags is also a thin vocabulary.
   - There's no way to say what a photo shows (a weekend outfit, the place they're happiest).
3. **It starts blank.** Nothing shows until you pick a tag.
4. **No ranking, no reasons.** Nobody is told why someone appears, and there's no order.
5. **Search has no guard.** Today the text field matches any word in a bio; nothing stops someone from searching body or background words.
6. **The framing judges people.** "Who attracts you" puts a rating in your head. The page should invite appreciation of style.
7. **Speed Running on a looks page.** People with Speed Running on hide their photos until a voice note or co-op scene. Today they show as silhouettes in the circles. They should be treated with respect, not as broken cards.
8. **Weak wayfinding and unclear costs.** The style's name only shows as a drawer label ("Aesthetics"), the description is hidden, and nothing says browsing is free while a like costs 1 charisma and an intro note 3.

## What you can design with

### Each person has
- Name and age
- **Portrait:** a square character card with a gold edge. Every sample person has a portrait, but there are only 9 different images, so some people share one. With Speed Running on, it's a faceless silhouette until a voice note or co-op scene.
- **Style words:** one to three from the curated list (today the five above). Concepts may propose a broader list of style words, about 10–15. Every word must pass the guardrails.
- Bio, interests, a one-line plan (bounty), and an optional live status

### New things concepts may add (the build fills sample data)
- **Photo prompts:** a short caption the person writes for a photo, from a set of prompts like "My usual Saturday", "Dressed up", "Where I'm happiest".
- **More than one photo** per person, if a concept needs it.
- **A style line** in the person's own words, like "Thrifted coats and clean sneakers".

### Scale
- Aesthetic shows locals only: 17 people.
- Each of the five style tags fits 4–6 of them; several people carry two or three.

## Must keep

- **The look.** Tokens, fonts, square corners, constellation icon, and the parchment-and-gold Celestial style. See the handoff doc.
- **Top and bottom chrome.** The status strip (name, charisma), the bottom nav, and the Demo Controls strip stay as they are.
- **Return to where you were.** Opening a profile lays it over this page. When you close it (or like, skip, or block), you land back here with the same picks, text, and scroll.
- **Picks are remembered** when you leave the page and come back.
- **Speed Running is honored.** A hidden photo stays hidden on this page too.
- **Everything stays on the device.** No network, uploads, or image analysis.
- **Locals only.** Limited-Timers never appear here.

## Must work in

- **Color modes:** Standard, High contrast, and Dark.
- **Display sizes:** Default, Larger (1.15×), and Largest (1.3×) on a 375×812 phone. Nothing may run off the edge, overlap, or get cut off.
- **Reduce motion:** every animation needs an instant alternative.
- **Screen readers:** every person and control needs a clear label. Each photo's description is the person's own caption and style words, never a description of their body.

## States to show

1. **First open:** something useful before you touch anything.
2. **One style picked.**
3. **Three styles picked**, including people who fit all three.
4. **Typing a style word** with nothing picked.
5. **Typing a blocked word** (a body or background term), with the gentle line.
6. **No results**, with a clear way out.
7. **A Speed Running person** next to someone whose photo shows.
8. **Largest display size** for states 1 and 3.
9. **Dark mode** for state 3.

## Out of scope

- **Renaming the style or the other search styles.** The names are settled (see the handoff doc).
- **Real photo upload, image analysis, or moderation tools.** The demo uses sample portraits.
- **The profile view itself.** It opens over this page as it does today.
- **Home, the astrolabe dial, and Common Ground.**

## Deliverables

- **Two or three distinct concepts**, each with:
  - States 1, 3 and 7 at 375×812.
  - A short note on the idea, how it answers the question, how it handles problems 1–8, and how it keeps the guardrails.
- **For the concept Troy picks:** all nine states, the full list of style words, and notes on interaction and motion (with the Reduce motion version).

## Open questions for the concepts to explore

- **Main view:** a large-photo feed, a look-book grid, or one person at a time? Should the overlap circles survive at all?
- **Style vocabulary:** which 10–15 style words, and how are they grouped (for example clothing, grooming, setting, mood)?
- **First open:** what fills the page before you pick anything: your own style words, everyone in a calm order, or a prompt?
- **Two-way taste:** should someone's own style words shape who sees them, so being looked at is something they opt into?
- **Acting from the page:** like or intro from here, or always open the profile first?
