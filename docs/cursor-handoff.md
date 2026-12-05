# Cursor handoff (December 5, 2026)

Written by Cursor when the project moved to Claude Code. Kept as a record. Lightly reformatted; facts unchanged.

**Path note:** Cursor wrote this inside a separate export copy, where the app lived in `spark/` and the September experiment in `origin-slice/`. In this repo the app is at the root, and the September experiment is in `archive/2026-09-energy-card/`.

**Status since this was written:** draft PR #8 was merged, and PR #9 moved Spark onto `main`. The wireframes and sketch source are now in `design/`.

## 1. Product vision

- No vision document, persona, or audience statement was found outside the code. The repo is described as "Dating app prototype to accompany case study." Where the case study lives: unknown.
- The name "scarcity dating" appears as Cursor's namespace (`scarcity-dating-demo`). No written decision behind it.
- **Two energy models exist:**
  - September 23, 2026 experiment: Like = 1, Peer Challenge = 2, Intro Note = 3, on a single profile card.
  - Spark (October): like = 10, like with a note = 30. Why the costs changed, and which model is final: unknown.
- Spark's five search styles and their lines: Aesthetic ("Who attracts you"), Commonalities ("Who intrigues you"), Activities ("What fulfills you"), Adventure ("Low-stakes excitement"), Location ("Now or later"). See `src/navigation/tracks.ts`.
- Market, business model, launch plan: unknown.

## 2. Decisions

| Decision | Stated reason |
| --- | --- |
| Everything stays on the device: no login, server, or database. | Case-study demo; registration, login, SMS out of scope (README, product-states). |
| Sending a like costs energy; reciprocating costs 0 and opens Exploring. | PR #4 stated the behavior. Why reciprocating became free: unknown (earlier demo charged). |
| Avatars generated with DiceBear (PR #4), then replaced by illustrated JPG portraits (PR #5), incl. Noa Kealoha. | PR #5: follows "the illustrated set." Origin of the drawings: unknown. |
| Screens rebuilt to match the wireframe (PRs #4, #6), then a sketch (PR #7). | PRs say they follow the wireframe and sketch notes. |
| Residents and visitors never share a track. | product-states.md. |
| Exploring before chat; Allow opens chat; Disallow returns both to strangers. | Intro screen and product-states.md. |
| Chat cap of 2; a full cap turns Incognito on. | product-states.md. Why 2: unknown. Removed Dec 5, 2026: not Troy's idea. |
| Blind audition hides photos until a voice note or co-op is done. | product-states.md. |
| Voice notes are synthesized tones (`src/audio/localTone.ts`). | Why not recordings: unknown. |
| Stack: Expo SDK 57, React Native, TypeScript, Zustand, AsyncStorage. | Unknown. |
| GitHub `main` stayed on the October 11 demo; later work stacked on `cursor/dating-app-prototype-2fbc`. | Unknown. (Resolved Dec 5 by PR #9.) |

## 3. Memories and preferences

No Cursor memories were found. Account-level preferences Cursor had for Troy:

- Verify UI work in the browser end to end (click, type, navigate), check every screen sharing the changed state, hunt for regressions, check empty/error/edge states and both desktop and mobile sizes; fix and re-verify. If no browser is available, use the closest substitute and say what couldn't be verified.
- State points directly in affirmative language; avoid unnecessary "X, not Y" contrasts.
- Troy is a product manager and prefers working directly in code to create, debug, and iterate.

The September experiment had an Expo-starter `AGENTS.md` (not customized).

## 4. Cloud agents

- Export session: `bc-5fdf8e7e-f77d-4022-a4c4-7e90d0dbb0da` (copied Spark and the September screen into Cursor's export repo, wrote its own HANDOFF.md/README; did not run tests).
- Spark PRs link to agent `bc-689a3874-8d1f-4657-b955-e6e4b3b72fbc`. Transcript not read.
- PRs #1–#7 merged onto the `cursor/dating-app-prototype-2fbc` stack; #8 was an open draft.

## 5. Branches (at export time)

GitHub `troyzirbes/mobile-app-prototype`: `main` (Oct 11 tab demo), `cursor/dating-app-prototype-2fbc` (PRs #1–#7), `cursor/text-padding-arrows-2fbc` (PR #8), plus the per-PR head branches `cursor/local-client-demo-2fbc`, `first-download-states-2fbc`, `wireframe-flow-2fbc`, `illustrated-portraits-2fbc`, `wireframe-layout-2fbc`, `sketch-feedback-2fbc`.

The September experiment (`scarcity-dating-demo/dating-app-demo` on Cursor's servers) had only `main` at `078d54d`.

## 6. Not built, open questions, known problems

- No written backlog. Scoped out (product-states.md): registration, login, SMS, payments, photo upload, live map.
- Open: where the case study, wireframe and sketch sources live (wireframes now in `design/`); which energy model to keep.
- Known problems:
  - README says energy returns once a minute; code and product-states say 30 minutes.
  - Unmounted components still say "Learning Stage"; `LikesView` charges 10 to reciprocate (live screen charges 0); store field still `learningStageQueue`; `simulateIncomingLike` status text says "Learning Stage".
  - `.cursorrules` described the unused swipe deck and Unsplash discovery cards.
  - DiceBear still a dependency; live portraits are JPGs in `assets/portraits/`.
  - First swipe deck, Unsplash discovery deck, and photos in `assets/profiles/` are unused.
  - Resolved Dec 5, 2026: Learning Stage leftovers renamed, `LikesView` deleted, and both decks moved to `archive/`.
  - 33 tests reported passing on PRs #7 and #8 (re-run by Claude on Dec 5: pass).

## 7. Continuing

Continue from the PR #8 tree (now `main`). Run with `npm install` and `npm run web`; check with `npm test` and `npm run typecheck`. Product rules: `docs/product-states.md` and `src/store/demoState.ts`. No issue tracker found.
