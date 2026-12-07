// A dream date moment. Mood and setting are names from the scene catalog (src/data/scenes.ts),
// which can add seasonal and limited-time options, so they're plain strings.
export type Scene = {
  mood: string;
  setting: string;
  line: string;
};

export type Identity = 'woman' | 'man' | 'nonbinary';

export type SearchTrack =
  | 'Make a Scene'
  | 'Common Ground'
  | 'Adventure'
  | 'Location';

export type AppScreen = 'Intro' | 'Home' | SearchTrack | 'Profile' | 'LikesHub' | 'AppInfo';

export type LikesTab = 'Buzz' | 'Interested' | 'Exploring' | 'Connections';

// Exploring activities (wireframe 10bd). Speed rounds need you both online.
export type ExploreActivity = 'speed' | 'guess' | 'never' | 'voice' | 'coop';

export type Exploration = {
  // The activity on the table: proposed by them (your turn) or the last one played.
  activity: ExploreActivity | null;
  proposedBy: 'you' | 'them' | null;
  rounds: number;
  // A round finished and you haven't said what you think yet (wireframe 10be).
  decide: boolean;
  // The answers from the last question round, shown on "What do you think?". Saved with the demo.
  lastRound?: RoundAnswer[];
  // The board from the last Co-op Board round, shown the same way.
  lastBoard?: BoardResult;
};

// A locked Co-op Board: what stayed, who pulled what, and who locked in first (that's the boundary).
export type BoardResult = {
  prompt: string;
  kept: string[];
  pulledByYou: string[];
  pulledByThem: string[];
  lockedBy: 'you' | 'them';
};

// What a finished round leaves behind for "What do you think?".
export type RoundRecord = {
  lastRound?: RoundAnswer[];
  lastBoard?: BoardResult;
};

// One question from a finished round: your answer (null when time ran out), theirs,
// and in Read the Room, your guess at theirs.
export type RoundAnswer = {
  prompt: string;
  mine: string | null;
  theirs: string;
  guess?: string | null;
};

export type ConnectIntent = 'Chat' | 'Dates' | 'IRL Friends';

// A voice note's prompt. The demo plays no audio: tapping one explains what would play.
export type AudioPrompt = {
  promptText: string;
};

export type MockProfile = {
  id: string;
  name: string;
  age: number;
  identity: Identity;
  seeking: Identity[];
  ageRange: { min: number; max: number };
  // Their dream date moment (Make a Scene): one mood, one setting, and a line in their own words. Locals only.
  scene?: Scene;
  responseRate: string;
  interests: string[];
  // Their date plan: an outing they're already up for, in their own words. Was "date bounty" until Dec 7, 2026.
  bounty: string;
  // The hobbies a date plan relates to (the Common Ground chips), so plans match by meaning, not exact words.
  bountyTags: string[];
  isExplorer: boolean;
  explorerDates?: string;
  explorerWindow?: { startDate: string; endDate: string };
  bio: string;
  audioPrompts: AudioPrompt[];
  photos: string[];
  vibe?: string;
};

export type ChatMessage = {
  id: string;
  from: 'you' | 'them';
  text: string;
  at: number;
};

export type ActiveChat = {
  id: string;
  profile: MockProfile;
  messages: ChatMessage[];
};


export type DateRange = {
  startDate: string | null;
  endDate: string | null;
};

export type DemoUser = {
  id: string;
  name: string;
  age: number;
  identity: Identity;
  seeking: Identity[];
  ageRange: { min: number; max: number };
  interests: string[];
};
