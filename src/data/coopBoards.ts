// Co-op Board (Exploring): one prompt and a board of options. You both add a few words,
// then pull away anything you're not comfortable with. The first to lock in sets the boundary.
// Boards rotate by round, so playing again with someone brings a new board.

export const COOP_ADD_SECONDS = 20;
export const COOP_MAX_ADDS = 2;
export const COOP_WORD_MAX = 24;

export type CoopBoardPrompt = {
  prompt: string;
  options: string[];
  // Words the other person might add during the timed round (simulated on this device).
  theirAdds: string[];
};

export const coopBoards: CoopBoardPrompt[] = [
  {
    prompt: 'A first night out',
    options: ['A walk', 'Tacos', 'Live music', 'Karaoke', 'A bookstore', 'Cocktails', 'Mini golf', 'A museum'],
    theirAdds: ['Dumplings', 'A rooftop', 'Street art'],
  },
  {
    prompt: 'Getting to know you',
    options: [
      'Big questions',
      'Silly questions',
      'Music we love',
      'Childhood stories',
      'Travel plans',
      'Work talk',
      'Family',
      'Food opinions',
    ],
    theirAdds: ['Pets', 'Favorite books', 'Weekend rituals'],
  },
  {
    prompt: 'A lazy Sunday',
    options: [
      'Farmers market',
      'Brunch',
      'A long run',
      'A matinee',
      'Board games',
      'A nap',
      'Cooking together',
      'A bike ride',
    ],
    theirAdds: ['Crosswords', 'A thrift store', 'Picnic'],
  },
];
