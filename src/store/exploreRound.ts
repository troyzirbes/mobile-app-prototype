import type { RoundAnswer } from '../types/demo';

export type RoundSummary = {
  // Questions you answered (time ran out on the rest).
  answered: number;
  // Of those, how many you and they answered the same way.
  same: number;
  // Same as a share of answered, or null when you answered none.
  percent: number | null;
  // Read the Room only: guesses made, and how many were right.
  guesses: number;
  rightGuesses: number;
};

// Tallies a finished question round for the "What do you think?" results card.
export function summarizeRound(answers: RoundAnswer[]): RoundSummary {
  const answeredRows = answers.filter((row) => row.mine !== null);
  const same = answeredRows.filter((row) => row.mine === row.theirs).length;
  const guessRows = answers.filter((row) => row.guess !== undefined && row.guess !== null);
  return {
    answered: answeredRows.length,
    same,
    percent: answeredRows.length === 0 ? null : Math.round((same / answeredRows.length) * 100),
    guesses: guessRows.length,
    rightGuesses: guessRows.filter((row) => row.guess === row.theirs).length,
  };
}
