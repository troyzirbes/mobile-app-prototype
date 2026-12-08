import {
  demoUser,
  getProfileById,
  mockProfiles,
  seededConnections,
  seededExploring,
  seededIncomingIds,
  seededScenes,
} from '../data/mockData';
import type {
  ActiveChat,
  AppScreen,
  ConnectIntent,
  DateRange,
  Exploration,
  RoundRecord,
  ExploreActivity,
  LikesTab,
  MockProfile,
  Scene,
  SearchTrack,
} from '../types/demo';
import { applyRegen, DAY_MS, ENERGY_LIKE, ENERGY_NOTE, maxEnergy } from './energy';
import { filterProfilesForTrack, hashString, isMutualMatch } from './matching';

// Accessibility: Display size zooms the whole app; Reduce motion turns off sliding and gliding.
export type DisplaySize = 'default' | 'larger' | 'largest';
export type ColorChoice = 'standard' | 'contrast' | 'dark';
export const displayScale: Record<DisplaySize, number> = { default: 1, larger: 1.15, largest: 1.3 };

export type DemoData = {
  energyTokens: number;
  lastRegenTimestamp: number;
  isPaidMember: boolean;
  isIncognito: boolean;
  activeTrack: SearchTrack;
  // Your dream date moments (Make a Scene), one per setting, in the order you made them.
  myScenes: Scene[];
  explorerDateRange: DateRange | null;
  randomSalt: number;
  lastChallengeIssuedTimestamp: number | null;
  incomingLikes: MockProfile[];
  exploringQueue: MockProfile[];
  activeChats: ActiveChat[];
  verifiedUntil: Record<string, number>;
  revealedIds: string[];
  blindAudition: boolean;
  voiceHeardIds: string[];
  coOpCompletedIds: string[];
  statusMessage: string | null;
  // Where the status banner's link goes (a Likes & Connections tab), when the message points somewhere.
  statusLink: LikesTab | null;
  activeScreen: AppScreen;
  activeLikesTab: LikesTab;
  viewingProfileId: string | null;
  blockedIds: string[];
  skippedUntil: Record<string, number>;
  // Pacing (opt-in): how many people can like you in one day. Likes you send are limited only by charisma.
  pacingEnabled: boolean;
  likesReceivedDay: string;
  likesReceivedCount: number;
  maxDailyLikes: number;
  adventureEnabled: boolean;
  locationEnabled: boolean;
  // One choice: true = Exploring first (Allow opens a chat), false = Direct contact (a like opens a chat).
  likePlusExploration: boolean;
  profileBio: string;
  voiceIntroSaved: boolean;
  locationStatus: string;
  locationLocalOnly: boolean;
  // Which part of Location opens first from Home: the map of locals, or the Limited-Timers drawer.
  locationStartView: LocationStartView;
  connectionIntents: Record<string, ConnectIntent>;
  userName: string;
  trackPicks: Partial<Record<SearchTrack, TrackPicks>>;
  guildRequest: string;
  displaySize: DisplaySize;
  reduceMotion: boolean;
  colorMode: ColorChoice;
  statusPlace: StatusPlace;
  statusLandmark: string | null;
  // Exploring: what each person and you are playing, and whose turn it is.
  explorations: Record<string, Exploration>;
  // Private notes you keep about a connection. Only you see them.
  connectionNotes: Record<string, string>;
  // Private lines (Spark+): a relay number per connection so neither of you sees the other's real number.
  privateLines: Record<string, PrivateLine>;
  // What the hub had already told you about, so "Here's what's buzzing" shows only what's new.
  hubSeen: HubSeen | null;
};

export type PrivateLine = {
  on: boolean;
  // The relay number for this pair. Ending the line retires it; turning it on again gets a new one.
  number: string;
  // How many times the line has been turned on, so each new line gets a new number.
  opened: number;
};

export type HubSeen = { likes: string[]; turns: string[]; messages: string[] };

export type StatusPlace = 'none' | 'approx' | 'landmark';

export type LocationStartView = 'locals' | 'limitedTimers';

export type TrackPicks = {
  selected: string[];
  typed: string;
};

export type Step = {
  data: DemoData;
  message: string | null;
  ok: boolean;
  // A Likes & Connections tab the banner should link to.
  link?: LikesTab;
};

function profilesByIds(ids: string[]): MockProfile[] {
  return ids.flatMap((id) => {
    const profile = getProfileById(id);
    return profile ? [profile] : [];
  });
}

export function createInitialDemo(now = Date.now()): DemoData {
  return {
    energyTokens: 8,
    lastRegenTimestamp: now,
    isPaidMember: true,
    isIncognito: false,
    activeTrack: 'Common Ground',
    myScenes: seededScenes.map((scene) => ({ ...scene })),
    explorerDateRange: null,
    randomSalt: 1,
    lastChallengeIssuedTimestamp: null,
    incomingLikes: profilesByIds(seededIncomingIds),
    exploringQueue: profilesByIds(seededExploring.map((item) => item.id)),
    activeChats: seededConnections.flatMap((item) => {
      const profile = getProfileById(item.id);
      return profile
        ? [
            {
              id: `chat-${profile.id}`,
              profile,
              messages: [{ id: `m-${profile.id}-seed`, from: 'them' as const, text: item.message, at: now }],
            },
          ]
        : [];
    }),
    verifiedUntil: {},
    revealedIds: [],
    blindAudition: false,
    voiceHeardIds: [],
    coOpCompletedIds: [],
    statusMessage: null,
    statusLink: null,
    activeScreen: 'Intro',
    activeLikesTab: 'Interested',
    viewingProfileId: null,
    blockedIds: [],
    skippedUntil: {},
    pacingEnabled: false,
    likesReceivedDay: '',
    likesReceivedCount: 0,
    maxDailyLikes: 10,
    adventureEnabled: true,
    locationEnabled: true,
    likePlusExploration: true,
    profileBio: 'Keeps weeknights open and would rather walk somewhere than book a room.',
    voiceIntroSaved: false,
    locationStatus: '',
    locationLocalOnly: false,
    locationStartView: 'locals',
    connectionIntents: Object.fromEntries(seededConnections.map((item) => [item.id, item.intent])),
    userName: '',
    trackPicks: {},
    guildRequest: '',
    displaySize: 'default',
    reduceMotion: false,
    colorMode: 'standard',
    statusPlace: 'approx',
    statusLandmark: null,
    explorations: Object.fromEntries(
      seededExploring.map((item) => [
        item.id,
        { activity: item.activity, proposedBy: item.activity ? 'them' : null, rounds: 0, decide: false },
      ]),
    ),
    connectionNotes: {},
    privateLines: {},
    hubSeen: null,
  };
}

export function withRegen(data: DemoData, now: number): DemoData {
  const next = applyRegen(
    data.energyTokens,
    data.lastRegenTimestamp,
    now,
    data.isPaidMember,
  );
  return { ...data, ...next };
}

export function spendEnergy(data: DemoData, amount: number, now: number): Step {
  const refreshed = withRegen(data, now);
  if (refreshed.energyTokens < amount) {
    return {
      data: refreshed,
      ok: false,
      message: `You need ${amount} charisma. You have ${refreshed.energyTokens}.`,
    };
  }
  return {
    data: { ...refreshed, energyTokens: refreshed.energyTokens - amount },
    ok: true,
    message: null,
  };
}

export function adjustEnergy(data: DemoData, delta: number, now: number): DemoData {
  const refreshed = withRegen(data, now);
  const cap = maxEnergy(refreshed.isPaidMember);
  return {
    ...refreshed,
    energyTokens: Math.max(0, Math.min(cap, refreshed.energyTokens + delta)),
  };
}

const freshExploration: Exploration = { activity: null, proposedBy: null, rounds: 0, decide: false };

function withoutExploration(data: DemoData, profileId: string): Record<string, Exploration> {
  return Object.fromEntries(Object.entries(data.explorations).filter(([id]) => id !== profileId));
}

function withoutProfile(data: DemoData, profileId: string): Pick<
  DemoData,
  'incomingLikes' | 'exploringQueue'
> {
  return {
    incomingLikes: data.incomingLikes.filter((profile) => profile.id !== profileId),
    exploringQueue: data.exploringQueue.filter((profile) => profile.id !== profileId),
  };
}

function dayKey(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

export function likesReceivedOnDay(data: DemoData, now: number): number {
  return data.likesReceivedDay === dayKey(now) ? data.likesReceivedCount : 0;
}

// Where a new mutual interest lands: Exploring first, or straight into a chat with Direct contact.
const theirOpeners: ExploreActivity[] = ['guess', 'never', 'voice'];

// theyAsked: they liked you first, so when Exploring opens they've already proposed something.
function connect(
  data: DemoData,
  profile: MockProfile,
  now: number,
  theyAsked = false,
): { data: DemoData; place: 'chat' | 'exploring' } {
  if (!data.likePlusExploration) {
    return { data: { ...data, activeChats: [...data.activeChats, openChat(profile, data.userName, now)] }, place: 'chat' };
  }
  const activity = theirOpeners[hashString(profile.id) % theirOpeners.length] ?? 'guess';
  return {
    data: {
      ...data,
      exploringQueue: [...data.exploringQueue, profile],
      explorations: {
        ...data.explorations,
        [profile.id]: theyAsked ? { ...freshExploration, activity, proposedBy: 'them' } : freshExploration,
      },
    },
    place: 'exploring',
  };
}

export function sendLike(data: DemoData, profileId: string, note: string | null, now: number): Step {
  if (data.isIncognito) {
    return { data, ok: false, message: "You're invisible, so finding and liking are off. Become visible on My Profile." };
  }
  const spent = spendEnergy(data, note ? ENERGY_NOTE : ENERGY_LIKE, now);
  if (!spent.ok) {
    return spent;
  }
  const profile = getProfileById(profileId);
  if (!profile) {
    return { data: spent.data, ok: false, message: 'That profile is not in the local deck.' };
  }
  const cleared = withoutProfile(spent.data, profileId);
  const joined = connect({ ...spent.data, ...cleared }, profile, now);
  const first = profile.name.split(' ')[0] ?? profile.name;
  // In the demo a like is always returned right away, so you can see the next step.
  if (joined.place === 'chat') {
    return { data: joined.data, ok: true, link: 'Connections', message: `${first} liked you back (in this demo, everyone does). Direct contact: your chat is open.` };
  }
  return {
    data: joined.data,
    ok: true,
    link: 'Exploring',
    message: note
      ? `Note sent. ${first} liked you back (in this demo, everyone does), so you're both in Exploring: a short activity before any chat.`
      : `${first} liked you back (in this demo, everyone does), so you're both in Exploring: a short activity before any chat.`,
  };
}

export function reciprocateLike(data: DemoData, profileId: string, now: number): Step {
  const profile = data.incomingLikes.find((item) => item.id === profileId);
  if (!profile) {
    return { data, ok: false, message: 'That like is no longer waiting.' };
  }
  const refreshed = withRegen(data, now);
  const joined = connect(
    { ...refreshed, incomingLikes: refreshed.incomingLikes.filter((item) => item.id !== profileId) },
    profile,
    now,
    true,
  );
  return {
    data: joined.data,
    ok: true,
    message:
      joined.place === 'chat'
        ? `Direct contact: your chat with ${profile.name} is open. This cost 0 charisma.`
        : `${profile.name} is in Exploring. Direct messaging is still closed, and this cost 0 charisma.`,
  };
}

export function passIncoming(data: DemoData, profileId: string): Step {
  const profile = data.incomingLikes.find((item) => item.id === profileId);
  if (!profile) {
    return { data, ok: false, message: 'That like is no longer waiting.' };
  }
  return {
    data: {
      ...data,
      incomingLikes: data.incomingLikes.filter((item) => item.id !== profileId),
    },
    ok: true,
    message: `${profile.name} is off the Interested list.`,
  };
}

export function disallowDM(data: DemoData, profileId: string): Step {
  const profile = data.exploringQueue.find((item) => item.id === profileId);
  if (!profile) {
    return { data, ok: false, message: 'They are not in Exploring.' };
  }
  return {
    data: {
      ...data,
      exploringQueue: data.exploringQueue.filter((item) => item.id !== profileId),
      connectionIntents: Object.fromEntries(
        Object.entries(data.connectionIntents).filter(([id]) => id !== profileId),
      ),
      explorations: withoutExploration(data, profileId),
    },
    ok: true,
    message: `You and ${profile.name} are strangers again.`,
  };
}

function openChat(profile: MockProfile, userName: string, now: number): ActiveChat {
  const greeting = userName ? `Glad you allowed this, ${userName}.` : 'Glad you allowed this.';
  return {
    id: `chat-${profile.id}`,
    profile,
    messages: [
      {
        id: `m-${profile.id}-open`,
        from: 'them',
        text: `${greeting} I'm ${profile.name.split(' ')[0]}.`,
        at: now,
      },
    ],
  };
}

export function allowDM(data: DemoData, profileId: string, now: number): Step {
  const profile = data.exploringQueue.find((item) => item.id === profileId);
  if (!profile) {
    return { data, ok: false, message: 'They are not in Exploring.' };
  }
  return {
    data: {
      ...data,
      exploringQueue: data.exploringQueue.filter((item) => item.id !== profileId),
      activeChats: [...data.activeChats, openChat(profile, data.userName, now)],
      explorations: withoutExploration(data, profileId),
    },
    ok: true,
    message: `Chat with ${profile.name} is open.`,
  };
}

export function closeChat(data: DemoData, chatId: string): DemoData {
  const closing = data.activeChats.find((chat) => chat.id === chatId);
  return {
    ...data,
    activeChats: data.activeChats.filter((chat) => chat.id !== chatId),
    // Ending the chat ends its private line too.
    privateLines: Object.fromEntries(
      Object.entries(data.privateLines).filter(([id]) => id !== closing?.profile.id),
    ),
  };
}

export function appendMessage(
  data: DemoData,
  chatId: string,
  from: 'you' | 'them',
  text: string,
  now: number,
): DemoData {
  return {
    ...data,
    activeChats: data.activeChats.map((chat) =>
      chat.id === chatId
        ? {
            ...chat,
            messages: [
              ...chat.messages,
              { id: `m-${chatId}-${now}-${from}`, from, text, at: now },
            ],
          }
        : chat,
    ),
  };
}

export function beginChallenge(data: DemoData, profileId: string, now: number): Step {
  const last = data.lastChallengeIssuedTimestamp;
  if (last !== null && now - last < DAY_MS) {
    const hours = Math.max(1, Math.ceil((DAY_MS - (now - last)) / (60 * 60 * 1000)));
    return {
      data,
      ok: false,
      message: `One challenge every 24 hours. Next one is in about ${hours}h.`,
    };
  }
  const profile = getProfileById(profileId);
  return {
    data: { ...data, lastChallengeIssuedTimestamp: now },
    ok: true,
    message: `Challenge started for ${profile?.name ?? 'this profile'}.`,
  };
}

export function grantVerified(data: DemoData, profileId: string, now: number): DemoData {
  return {
    ...data,
    verifiedUntil: { ...data.verifiedUntil, [profileId]: now + DAY_MS },
    statusMessage: 'Recently Verified for 24 hours.',
    statusLink: null,
  };
}

function rememberReveal(data: DemoData, profileId: string): DemoData {
  if (data.revealedIds.includes(profileId)) {
    return data;
  }
  return { ...data, revealedIds: [...data.revealedIds, profileId] };
}

export function markVoiceHeard(data: DemoData, profileId: string): DemoData {
  const voiceHeardIds = data.voiceHeardIds.includes(profileId)
    ? data.voiceHeardIds
    : [...data.voiceHeardIds, profileId];
  return rememberReveal({ ...data, voiceHeardIds }, profileId);
}

export function markCoOpComplete(data: DemoData, profileId: string): DemoData {
  const coOpCompletedIds = data.coOpCompletedIds.includes(profileId)
    ? data.coOpCompletedIds
    : [...data.coOpCompletedIds, profileId];
  return rememberReveal({ ...data, coOpCompletedIds }, profileId);
}

export function photosRevealed(data: DemoData, profileId: string): boolean {
  if (!data.blindAudition) {
    return true;
  }
  return (
    data.revealedIds.includes(profileId) ||
    data.voiceHeardIds.includes(profileId) ||
    data.coOpCompletedIds.includes(profileId)
  );
}

export function discoverProfiles(data: DemoData, now = Date.now()): MockProfile[] {
  const busy = [
    ...data.incomingLikes.map((profile) => profile.id),
    ...data.exploringQueue.map((profile) => profile.id),
    ...data.activeChats.map((chat) => chat.profile.id),
    ...data.blockedIds,
  ];
  return filterProfilesForTrack(
    mockProfiles,
    demoUser,
    data.activeTrack,
    data.explorerDateRange,
    data.randomSalt,
    busy,
  ).filter((profile) => (data.skippedUntil[profile.id] ?? 0) <= now);
}

export function skipProfile(data: DemoData, profileId: string, now: number): Step {
  const profile = getProfileById(profileId);
  return {
    data: {
      ...data,
      skippedUntil: { ...data.skippedUntil, [profileId]: now + 30 * DAY_MS },
      viewingProfileId: null,
    },
    ok: true,
    message: `${profile?.name ?? 'This profile'} is skipped for 30 days.`,
  };
}

export function blockProfile(data: DemoData, profileId: string): Step {
  const profile = getProfileById(profileId);
  return {
    data: {
      ...data,
      blockedIds: data.blockedIds.includes(profileId) ? data.blockedIds : [...data.blockedIds, profileId],
      incomingLikes: data.incomingLikes.filter((item) => item.id !== profileId),
      exploringQueue: data.exploringQueue.filter((item) => item.id !== profileId),
      activeChats: data.activeChats.filter((chat) => chat.profile.id !== profileId),
      explorations: withoutExploration(data, profileId),
      // Blocking ends a private line too: the relay number stops working.
      privateLines: Object.fromEntries(Object.entries(data.privateLines).filter(([id]) => id !== profileId)),
      viewingProfileId: null,
    },
    ok: true,
    message: `${profile?.name ?? 'This profile'} is blocked on this device.`,
  };
}

export function connectWithIntent(data: DemoData, profileId: string, intent: ConnectIntent): Step {
  const profile = getProfileById(profileId);
  if (!profile) {
    return { data, ok: false, message: 'That profile is not in the local deck.' };
  }
  const already = data.exploringQueue.some((item) => item.id === profileId);
  return {
    data: {
      ...data,
      ...withoutProfile(data, profileId),
      exploringQueue: already
        ? data.exploringQueue
        : [...data.exploringQueue.filter((item) => item.id !== profileId), profile],
      connectionIntents: { ...data.connectionIntents, [profileId]: intent },
      explorations: { ...data.explorations, [profileId]: data.explorations[profileId] ?? freshExploration },
      activeScreen: 'LikesHub',
      activeLikesTab: 'Exploring',
      viewingProfileId: null,
    },
    ok: true,
    message: `${profile.name} is in Exploring as ${intent}. Allow DMs when you want a chat.`,
  };
}

export function simulateIncomingLike(data: DemoData, now: number): Step {
  if (data.pacingEnabled && likesReceivedOnDay(data, now) >= data.maxDailyLikes) {
    return {
      data,
      ok: false,
      message: `Pacing: you've had ${data.maxDailyLikes} likes today, so new ones wait until tomorrow.`,
    };
  }
  const busy = new Set([
    ...data.incomingLikes.map((profile) => profile.id),
    ...data.exploringQueue.map((profile) => profile.id),
    ...data.activeChats.map((chat) => chat.profile.id),
  ]);
  const profile = mockProfiles.find(
    (item) => isMutualMatch(demoUser, item) && !item.isExplorer && !busy.has(item.id),
  );
  if (!profile) {
    return { data, ok: false, message: 'No local profiles are left to like you.' };
  }
  return {
    data: {
      ...data,
      incomingLikes: [...data.incomingLikes, profile],
      likesReceivedDay: dayKey(now),
      likesReceivedCount: likesReceivedOnDay(data, now) + 1,
    },
    ok: true,
    message: data.likePlusExploration
      ? `${profile.name} liked you. Liking them back opens Exploring, not a chat.`
      : `${profile.name} liked you. With Direct contact, liking them back opens a chat.`,
  };
}

export function setPaidMember(data: DemoData, isPaidMember: boolean, now: number): DemoData {
  const refreshed = withRegen({ ...data, isPaidMember }, now);
  return {
    ...refreshed,
    isPaidMember,
    energyTokens: Math.min(refreshed.energyTokens, maxEnergy(isPaidMember)),
  };
}


// ---- Exploring (wireframes 10bc–10be) ----

export function explorationFor(data: DemoData, profileId: string): Exploration {
  return data.explorations[profileId] ?? freshExploration;
}

// It's your turn when they proposed something, or a round ended and you haven't said what you think.
export function isYourTurn(data: DemoData, profileId: string): boolean {
  const exploration = explorationFor(data, profileId);
  return exploration.proposedBy === 'them' || exploration.decide;
}

export function yourTurnIds(data: DemoData): string[] {
  return data.exploringQueue.filter((profile) => isYourTurn(data, profile.id)).map((profile) => profile.id);
}

export function finishRound(
  data: DemoData,
  profileId: string,
  activity: ExploreActivity,
  round: RoundRecord = {},
): DemoData {
  if (!data.exploringQueue.some((item) => item.id === profileId)) {
    return data;
  }
  const exploration = explorationFor(data, profileId);
  const next: DemoData = {
    ...data,
    explorations: {
      ...data.explorations,
      [profileId]: { activity, proposedBy: null, rounds: exploration.rounds + 1, decide: true, ...round },
    },
  };
  if (activity === 'voice') {
    return markVoiceHeard(next, profileId);
  }
  if (activity === 'coop') {
    return markCoOpComplete(next, profileId);
  }
  return next;
}

// "Let's make a connection with intent": opens the chat and remembers why you're both there.
export function connectFromExploring(data: DemoData, profileId: string, intent: ConnectIntent, now: number): Step {
  const opened = allowDM(data, profileId, now);
  if (!opened.ok) {
    return opened;
  }
  const profile = data.exploringQueue.find((item) => item.id === profileId);
  const first = profile?.name.split(' ')[0] ?? 'them';
  return {
    data: { ...opened.data, connectionIntents: { ...opened.data.connectionIntents, [profileId]: intent } },
    ok: true,
    message: `You and ${first} are connected for ${intent}. Your chat is in Connections.`,
  };
}

export function saveConnectionNote(data: DemoData, profileId: string, note: string): DemoData {
  const trimmed = note.trim();
  const rest = Object.fromEntries(Object.entries(data.connectionNotes).filter(([id]) => id !== profileId));
  return { ...data, connectionNotes: trimmed ? { ...rest, [profileId]: trimmed } : rest };
}

// ---- The hub (wireframe 10a) ----

// A chat is waiting on you when the last message is theirs.
export function chatNeedsReply(chat: ActiveChat): boolean {
  return chat.messages[chat.messages.length - 1]?.from === 'them';
}

function hubNow(data: DemoData): HubSeen {
  return {
    likes: data.incomingLikes.map((profile) => profile.id),
    turns: yourTurnIds(data),
    messages: data.activeChats.flatMap((chat) => {
      const last = chat.messages[chat.messages.length - 1];
      return last && last.from === 'them' ? [last.id] : [];
    }),
  };
}

export type HubNews = {
  newLikes: MockProfile[];
  waitingLikes: number;
  turns: MockProfile[];
  newTurns: number;
  replies: ActiveChat[];
  newReplies: number;
};

// What's buzzing: everything waiting on you, and how much of it is new since your last visit.
export function hubNews(data: DemoData): HubNews {
  const seen = data.hubSeen;
  const current = hubNow(data);
  const turnSet = new Set(current.turns);
  const replies = data.activeChats.filter(chatNeedsReply);
  return {
    newLikes: data.incomingLikes.filter((profile) => !seen || !seen.likes.includes(profile.id)),
    waitingLikes: data.incomingLikes.length,
    turns: data.exploringQueue.filter((profile) => turnSet.has(profile.id)),
    newTurns: current.turns.filter((id) => !seen || !seen.turns.includes(id)).length,
    replies,
    newReplies: current.messages.filter((id) => !seen || !seen.messages.includes(id)).length,
  };
}

export function markHubSeen(data: DemoData): DemoData {
  return { ...data, hubSeen: hubNow(data) };
}
