// Adventure's quick questions. Each one has three answers on a scale (low key → all in),
// so two answers can be the same, close, or far apart. On-device sample content.

export type AdventureQuestion = {
  prompt: string;
  // Exactly three, in scale order.
  options: [string, string, string];
};

export const adventureQuestions: AdventureQuestion[] = [
  { prompt: 'A plan that stays easy to leave?', options: ['Coffee walk', 'Drinks at a bar', 'Dinner reservation'] },
  { prompt: 'An extra hour tonight goes to…', options: ['Staying in', 'A quick walk out', "Whatever's happening"] },
  { prompt: 'How late is too late?', options: ['10 PM', 'Midnight', 'Sunrise'] },
  { prompt: 'Texting before you meet?', options: ['Just the plan', 'A little banter', 'All day'] },
  { prompt: 'The pace of a first hour?', options: ['Slow and quiet', 'Easygoing', 'Lively'] },
  { prompt: 'Plans change at the last minute. You…', options: ["Would rather they didn't", 'Go with it', 'Love it'] },
];

export const ADVENTURE_ROUND_SIZE = 3;
