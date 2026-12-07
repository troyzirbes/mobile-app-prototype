// Co-op Board (Exploring): one prompt and a board of options. You both add a few words,
// then pull away anything you're not comfortable with. The first to lock in sets the boundary.
// Boards rotate by round, so playing again with someone brings a new board. The demo stages each round.

export type CoopBoardPrompt = {
  prompt: string;
  options: string[];
  // The word you add in the staged round.
  yourAdd: string;
  // Words the other person might add (simulated on this device).
  theirAdds: string[];
};

export const coopBoards: CoopBoardPrompt[] = [
  {
    prompt: 'A first night out',
    options: ['A walk', 'Tacos', 'Live music', 'Karaoke', 'A bookstore', 'Cocktails', 'Mini golf', 'A museum'],
    yourAdd: 'Night swim',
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
    yourAdd: 'Hot takes',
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
    yourAdd: 'Pancakes',
    theirAdds: ['Crosswords', 'A thrift store', 'Picnic'],
  },
];
