import { coopBoards, type CoopBoardPrompt } from '../data/coopBoards';
import type { BoardResult } from '../types/demo';
import { partnerChoice } from './matching';

// The board for a round: boards rotate, so each new round with someone brings a new one.
export function boardForRound(round: number): CoopBoardPrompt {
  const board = coopBoards[((round % coopBoards.length) + coopBoards.length) % coopBoards.length];
  if (!board) {
    throw new Error('No Co-op boards defined');
  }
  return board;
}

// The one word they add (simulated): picked from the board's list, skipping anything already there.
export function theirAddition(profileId: string, round: number, existing: string[]): string | null {
  const { theirAdds } = boardForRound(round);
  const lower = existing.map((option) => option.toLowerCase());
  const open = theirAdds.filter((word) => !lower.includes(word.toLowerCase()));
  if (open.length === 0) {
    return null;
  }
  return open[partnerChoice(profileId, 40 + round, open.length)] ?? null;
}

// The options they'll pull away (simulated), in order: two or three, never the same one twice.
export function theirPulls(profileId: string, round: number, options: string[]): string[] {
  const count = Math.min(options.length, 2 + partnerChoice(profileId, 50 + round, 2));
  const left = [...options];
  const pulls: string[] = [];
  for (let step = 0; step < count; step += 1) {
    const index = partnerChoice(profileId, 60 + round * 10 + step, left.length);
    const [pulled] = left.splice(index, 1);
    if (pulled !== undefined) {
      pulls.push(pulled);
    }
  }
  return pulls;
}

// What the board looks like when someone locks in: everything not pulled stays.
export function lockBoard(
  prompt: string,
  options: string[],
  pulled: Record<string, 'you' | 'them'>,
  lockedBy: 'you' | 'them',
): BoardResult {
  return {
    prompt,
    kept: options.filter((option) => !pulled[option]),
    pulledByYou: options.filter((option) => pulled[option] === 'you'),
    pulledByThem: options.filter((option) => pulled[option] === 'them'),
    lockedBy,
  };
}
