// The curated style words people pick for themselves (Aesthetic). Style and presentation only:
// never bodies, features, or backgrounds. See docs/briefs/aesthetic.md for the guardrails.
export const styleWordGroups = [
  { title: 'Wardrobe', words: ['Minimalist', 'Tailored', 'Streetwear', 'Vintage', 'Eclectic', 'Workwear'] },
  { title: 'Grooming & Palette', words: ['Alt & Inked', 'Polished', 'Monochrome', 'Bold Color'] },
  { title: 'Setting & Mood', words: ['Outdoorsy', 'Athletic', 'Cozy Homebody', 'Night-Out Ready'] },
] as const;

export type StyleWord = (typeof styleWordGroups)[number]['words'][number];

export type Identity = 'woman' | 'man' | 'nonbinary';

export type SearchTrack =
  | 'Aesthetic'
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
};

export type ConnectIntent = 'Chat' | 'Dates' | 'IRL Friends';

export type AudioPrompt = {
  promptText: string;
  audioUrl: string;
};

export type CoOpPrompt = {
  question: string;
  options: string[];
};

export type MockProfile = {
  id: string;
  name: string;
  age: number;
  identity: Identity;
  seeking: Identity[];
  ageRange: { min: number; max: number };
  // One to three style words the person chose for themselves.
  styleWords: StyleWord[];
  // Their look in their own words. Locals only.
  styleQuote?: string;
  // The caption they wrote for their photo, from a set of prompts. Locals only.
  photoPrompt?: string;
  responseRate: string;
  interests: string[];
  bounty: string;
  // The hobbies a bounty relates to (the Common Ground chips), so plans match by meaning, not exact words.
  bountyTags: string[];
  isExplorer: boolean;
  explorerDates?: string;
  explorerWindow?: { startDate: string; endDate: string };
  bio: string;
  audioPrompts: AudioPrompt[];
  coOpScenario: {
    scenarioTitle: string;
    prompts: CoOpPrompt[];
  };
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
