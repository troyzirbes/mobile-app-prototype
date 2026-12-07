# Interactive Exploring games (retired Dec 7, 2026)

Before this, every Exploring activity was played by hand: you answered each question (with a 10-second
clock in Speed Question Rounds), guessed the other person's answers in Read the Room, recorded a pretend
voice note in Voice Q&A, and worked the Co-op Board's add-words timer and shared board yourself, while
the other side was simulated.

Why it changed (Troy's call): in a demo there is no second person, so the visitor ended up playing both
sides of a staged game. Now each round is **staged**: a short script plays out line by line under a clear
"Staged demo" label, and "What do you think?" shows the results. Much simpler, and honest about what's
real. The script lives in `src/store/stagedRound.ts`; the player is `src/components/StagedPlayer.tsx`.

Files: `QuestionGame.tsx` (Speed Question Rounds, Read the Room, Never Have I Ever), `VoiceQA.tsx`,
`CoOpBoard.tsx`.
