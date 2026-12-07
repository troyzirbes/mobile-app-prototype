import { guessQuestions, neverOptions, neverStatements, speedQuestions, type GameQuestion } from '../data/exploreGames';
import type { ExploreActivity, MockProfile, RoundAnswer, RoundRecord } from '../types/demo';
import { boardForRound, lockBoard, theirAddition, theirPulls } from './coopBoard';
import { partnerChoice } from './matching';

// The demo stages every Exploring round: a short script that plays out on screen, so you can see
// how an activity works without playing both sides. Scripts are the same every time for the same
// person and round. With a real match, each person would play their own side live.

export type Beat = {
  // 'note' is the round talking (a question, a prompt); 'you' and 'them' are the two players.
  who: 'you' | 'them' | 'note';
  text: string;
  // A short outcome pinned to the right, like Same or Different.
  tag?: string;
};

export type StagedRound = {
  beats: Beat[];
  // What "What do you think?" shows afterwards.
  record: RoundRecord;
};

const questionDecks: Record<'speed' | 'guess' | 'never', { questions: GameQuestion[]; offset: number }> = {
  speed: { questions: speedQuestions, offset: 0 },
  guess: { questions: guessQuestions, offset: 10 },
  never: {
    questions: neverStatements.map((statement) => ({ prompt: `Never have I ever ${statement}.`, options: neverOptions })),
    offset: 20,
  },
};

// Question rounds: they answer their way; you agree on every other question, so results show a mix.
// In Read the Room you also guess theirs, right on all but the second.
function stageQuestions(mode: 'speed' | 'guess' | 'never', profileId: string): StagedRound {
  const { questions, offset } = questionDecks[mode];
  const beats: Beat[] = [];
  const answers: RoundAnswer[] = [];
  questions.forEach((question, index) => {
    const count = question.options.length;
    const theirs = partnerChoice(profileId, offset + index, count);
    const mine = index % 2 === 0 ? theirs : (theirs + 1) % count;
    const theirText = question.options[theirs] ?? '';
    const mineText = question.options[mine] ?? '';
    beats.push({ who: 'note', text: question.prompt });
    beats.push({ who: 'you', text: mineText });
    const row: RoundAnswer = { prompt: question.prompt, mine: mineText, theirs: theirText };
    if (mode === 'guess') {
      const guess = index === 1 ? (theirs + 1) % count : theirs;
      const guessText = question.options[guess] ?? '';
      beats.push({ who: 'you', text: `Guessed theirs: ${guessText}`, tag: guess === theirs ? 'Right' : 'Missed' });
      answers.push({ ...row, guess: guessText });
    } else {
      answers.push(row);
    }
    beats.push({ who: 'them', text: theirText, tag: mine === theirs ? 'Same' : 'Different' });
  });
  return { beats, record: { lastRound: answers } };
}

function stageVoice(profile: MockProfile): StagedRound {
  const first = profile.audioPrompts[0]?.promptText ?? 'A voice note';
  return {
    beats: [
      { who: 'them', text: `Sent a voice note: "${first}"` },
      { who: 'you', text: 'Listened to it twice.' },
      { who: 'you', text: 'Recorded one back: "The best meal I ever had"' },
      { who: 'them', text: 'Listened, and replied with a laugh.' },
    ],
    record: {},
  };
}

// Co-op Board: you both add a word, then pull away what you're not comfortable with.
// They lock in first, so their lock-in is the boundary.
function stageBoard(profileId: string, round: number): StagedRound {
  const board = boardForRound(round);
  const withYours = [...board.options, board.yourAdd];
  const theirAdd = theirAddition(profileId, round, withYours);
  const options = theirAdd ? [...withYours, theirAdd] : withYours;
  const theirs = theirPulls(profileId, round, options);
  // You pull one of the original options, never the word you just added.
  const rest = options.filter((option) => !theirs.includes(option) && option !== board.yourAdd);
  const yours = rest[partnerChoice(profileId, 70 + round, rest.length)];
  const pulled: Record<string, 'you' | 'them'> = {};
  const beats: Beat[] = [
    { who: 'note', text: `${board.prompt}: ${board.options.join(', ')}` },
    { who: 'you', text: `Added ${board.yourAdd}` },
  ];
  if (theirAdd) {
    beats.push({ who: 'them', text: `Added ${theirAdd}` });
  }
  theirs.forEach((option, index) => {
    pulled[option] = 'them';
    beats.push({ who: 'them', text: `Pulled away ${option}` });
    if (index === 0 && yours) {
      pulled[yours] = 'you';
      beats.push({ who: 'you', text: `Pulled away ${yours}` });
    }
  });
  beats.push({ who: 'them', text: 'Locked in. That sets the boundary, so the board stops here.', tag: 'Locked' });
  return { beats, record: { lastBoard: lockBoard(board.prompt, options, pulled, 'them') } };
}

export function stageRound(activity: ExploreActivity, profile: MockProfile, round: number): StagedRound {
  if (activity === 'voice') {
    return stageVoice(profile);
  }
  if (activity === 'coop') {
    return stageBoard(profile.id, round);
  }
  return stageQuestions(activity, profile.id);
}
