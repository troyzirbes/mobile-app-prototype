export type StyleCategory =
  | 'Athletic'
  | 'Alternative'
  | 'Minimalist'
  | 'High-Fashion'
  | 'Outdoorsy';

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
  styleCategory: StyleCategory;
  styleCategories?: StyleCategory[];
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
