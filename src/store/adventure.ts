import { ADVENTURE_ROUND_SIZE, adventureQuestions, type AdventureQuestion } from '../data/adventureQuestions';

// Adventure's quick-question rounds: three questions, then a result before you decide to continue.
// The other person's answers are simulated on the device.

// An answer is the option's place on the question's scale (0, 1, or 2), or null when the timer ran out.
export type Answer = number | null;

export type Comparison = 'same' | 'close' | 'apart' | 'skipped';

export type RoundResult = {
  // 0 to 100, over the questions you answered; null when you skipped them all.
  percent: number | null;
  items: Array<{ question: AdventureQuestion; mine: Answer; theirs: number; comparison: Comparison }>;
};

// Round 0 asks questions 1 to 3, round 1 asks 4 to 6, then they repeat.
export function roundQuestions(round: number): AdventureQuestion[] {
  const start = (round * ADVENTURE_ROUND_SIZE) % adventureQuestions.length;
  return Array.from(
    { length: ADVENTURE_ROUND_SIZE },
    (_, index) => adventureQuestions[(start + index) % adventureQuestions.length],
  ).filter((question): question is AdventureQuestion => question !== undefined);
}

// The demo's other person: same as you on every question but the last, where they're one step away.
// Three answered questions then come to 80% in sync (100 + 100 + 40, averaged), the demo default.
export function simulatedAnswers(mine: Answer[]): number[] {
  return mine.map((answer, index) => {
    if (answer === null) {
      return 1;
    }
    if (index < mine.length - 1) {
      return answer;
    }
    return answer === 0 ? 1 : answer - 1;
  });
}

const credit: Record<Exclude<Comparison, 'skipped'>, number> = { same: 100, close: 40, apart: 0 };

export function compare(mine: Answer, theirs: number): Comparison {
  if (mine === null) {
    return 'skipped';
  }
  const distance = Math.abs(mine - theirs);
  return distance === 0 ? 'same' : distance === 1 ? 'close' : 'apart';
}

export function scoreRound(questions: AdventureQuestion[], mine: Answer[], theirs: number[]): RoundResult {
  const items = questions.map((question, index) => {
    const answer = mine[index] ?? null;
    const other = theirs[index] ?? 1;
    return { question, mine: answer, theirs: other, comparison: compare(answer, other) };
  });
  const answered = items.flatMap((item) => (item.comparison === 'skipped' ? [] : [credit[item.comparison]]));
  const percent = answered.length === 0 ? null : Math.round(answered.reduce((sum, value) => sum + value, 0) / answered.length);
  return { percent, items };
}
