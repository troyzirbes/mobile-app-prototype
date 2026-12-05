import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AppScreen, ConnectIntent, DateRange, ExploreActivity, LikesTab, SearchTrack, StyleCategory, VibeStatus } from '../types/demo';
import {
  adjustEnergy,
  allowDM,
  appendMessage,
  beginChallenge,
  blockProfile,
  closeChat,
  connectFromExploring,
  connectWithIntent,
  createInitialDemo,
  disallowDM,
  finishRound,
  grantVerified,
  markCoOpComplete,
  markHubSeen,
  markVoiceHeard,
  passIncoming,
  reciprocateLike,
  saveConnectionNote,
  sendLike,
  setPaidMember,
  simulateIncomingLike,
  skipProfile,
  spendEnergy,
  withRegen,
  type DemoData,
  type StatusPlace,
  type TrackPicks,
} from './demoState';

const STORAGE_KEY = 'spark-local-demo-v4';

const searchTracks = new Set<AppScreen>(['Aesthetic', 'Commonalities', 'Activities', 'Adventure', 'Location']);

type Actions = {
  refreshEnergy: () => void;
  spendEnergy: (amount: number) => boolean;
  reciprocateLike: (profileId: string) => void;
  allowDM: (profileId: string) => void;
  disallowDM: (profileId: string) => void;
  issueChallenge: (profileId: string) => Promise<boolean>;
  toggleIncognito: () => void;
  sendLike: (profileId: string, note: string | null) => boolean;
  grantVerified: (profileId: string) => void;
  markVoiceHeard: (profileId: string) => void;
  markCoOpComplete: (profileId: string) => void;
  toggleBlindAudition: () => void;
  setTrack: (track: SearchTrack) => void;
  setAestheticStyle: (style: StyleCategory | 'All') => void;
  setExplorerDateRange: (range: DateRange | null) => void;
  reshuffleRandom: () => void;
  setPaidMember: (isPaidMember: boolean) => void;
  setVibe: (text: string, hours: number, audience: VibeStatus['audience']) => void;
  clearVibe: () => void;
  clearStatus: () => void;
  sendChat: (chatId: string, text: string) => void;
  receiveNpcReply: (chatId: string) => void;
  closeChat: (chatId: string) => void;
  addEnergy: (delta: number) => void;
  simulateIncomingLike: () => void;
  resetDemo: () => void;
  setAccessibility: (patch: Partial<Pick<DemoData, 'displaySize' | 'reduceMotion' | 'colorMode'>>) => void;
  goTo: (screen: AppScreen, likesTab?: LikesTab) => void;
  openPerson: (profileId: string) => void;
  closePerson: () => void;
  passIncoming: (profileId: string) => void;
  skipProfile: (profileId: string) => void;
  blockProfile: (profileId: string) => void;
  connectWithIntent: (profileId: string, intent: ConnectIntent) => void;
  setSafety: (patch: Partial<Pick<DemoData, 'adventureEnabled' | 'locationEnabled' | 'likePlusExploration' | 'pacingEnabled' | 'maxDailyLikes' | 'blindAudition' | 'isIncognito'>>) => void;
  setProfileBio: (profileBio: string) => void;
  saveVoiceIntro: () => void;
  setLocationStatus: (locationStatus: string) => void;
  setLocationLocalOnly: (locationLocalOnly: boolean) => void;
  setUserName: (userName: string) => void;
  setTrackPicks: (track: SearchTrack, patch: Partial<TrackPicks>) => void;
  setGuildRequest: (request: string) => void;
  setStatusPlace: (statusPlace: StatusPlace, statusLandmark: string | null) => void;
  finishRound: (profileId: string, activity: ExploreActivity) => void;
  connectFromExploring: (profileId: string, intent: ConnectIntent) => void;
  saveConnectionNote: (profileId: string, note: string) => void;
  markHubSeen: () => void;
  notify: (message: string) => void;
};

export type AppState = DemoData & Actions;

function apply(step: { data: DemoData; message: string | null }): DemoData {
  return { ...step.data, statusMessage: step.message };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...createInitialDemo(),
      refreshEnergy: () => set(withRegen(get(), Date.now())),
      spendEnergy: (amount) => {
        const step = spendEnergy(get(), amount, Date.now());
        set(step.ok ? step.data : apply(step));
        return step.ok;
      },
      reciprocateLike: (profileId) => set(apply(reciprocateLike(get(), profileId, Date.now()))),
      allowDM: (profileId) => set(apply(allowDM(get(), profileId, Date.now()))),
      disallowDM: (profileId) => set(apply(disallowDM(get(), profileId))),
      issueChallenge: async (profileId) => {
        const step = beginChallenge(get(), profileId, Date.now());
        set(apply(step));
        return step.ok;
      },
      toggleIncognito: () => set({ isIncognito: !get().isIncognito }),
      sendLike: (profileId, note) => {
        const step = sendLike(get(), profileId, note, Date.now());
        set(apply(step));
        return step.ok;
      },
      grantVerified: (profileId) => set(grantVerified(get(), profileId, Date.now())),
      markVoiceHeard: (profileId) => set(markVoiceHeard(get(), profileId)),
      markCoOpComplete: (profileId) => set(markCoOpComplete(get(), profileId)),
      toggleBlindAudition: () => set({ blindAudition: !get().blindAudition }),
      setTrack: (activeTrack) => set({ activeTrack }),
      setAestheticStyle: (aestheticStyle) => set({ aestheticStyle }),
      setExplorerDateRange: (explorerDateRange) => set({ explorerDateRange }),
      reshuffleRandom: () => set({ randomSalt: get().randomSalt + 1 }),
      setPaidMember: (isPaidMember) => set(setPaidMember(get(), isPaidMember, Date.now())),
      setVibe: (text, hours, audience) =>
        set({
          vibe: {
            text: text.trim(),
            expiresAt: Date.now() + hours * 60 * 60 * 1000,
            audience,
          },
          statusMessage: audience === 'off' ? 'Vibe saved, and the map is off.' : 'Vibe is visible to people in Exploring.',
        }),
      clearVibe: () => set({ vibe: null, statusMessage: 'Vibe cleared.' }),
      clearStatus: () => set({ statusMessage: null }),
      sendChat: (chatId, text) => {
        const trimmed = text.trim();
        if (!trimmed) {
          return;
        }
        set(appendMessage(get(), chatId, 'you', trimmed, Date.now()));
      },
      receiveNpcReply: (chatId) => {
        const chat = get().activeChats.find((item) => item.id === chatId);
        if (!chat) {
          return;
        }
        set(
          appendMessage(
            get(),
            chatId,
            'them',
            'I am still here. Want to pick a night that does not need a reservation?',
            Date.now(),
          ),
        );
      },
      closeChat: (chatId) => set(closeChat(get(), chatId)),
      addEnergy: (delta) => set(adjustEnergy(get(), delta, Date.now())),
      simulateIncomingLike: () => set(apply(simulateIncomingLike(get(), Date.now()))),
      goTo: (screen, likesTab) =>
        set({
          activeScreen: screen,
          viewingProfileId: null,
          ...(likesTab ? { activeLikesTab: likesTab } : {}),
          ...(searchTracks.has(screen) ? { activeTrack: screen as SearchTrack } : {}),
        }),
      openPerson: (viewingProfileId) => set({ viewingProfileId }),
      closePerson: () => set({ viewingProfileId: null }),
      passIncoming: (profileId) => set(apply(passIncoming(get(), profileId))),
      skipProfile: (profileId) => set(apply(skipProfile(get(), profileId, Date.now()))),
      blockProfile: (profileId) => set(apply(blockProfile(get(), profileId))),
      connectWithIntent: (profileId, intent) => set(apply(connectWithIntent(get(), profileId, intent))),
      setSafety: (patch) => set(patch),
      setProfileBio: (profileBio) => set({ profileBio }),
      saveVoiceIntro: () => set({ voiceIntroSaved: true, statusMessage: 'Voice intro saved on this device.' }),
      setLocationStatus: (locationStatus) => set({ locationStatus, statusMessage: locationStatus ? 'Status saved on this device.' : 'Status cleared.' }),
      setLocationLocalOnly: (locationLocalOnly) => set({ locationLocalOnly }),
      setUserName: (userName) => set({ userName: userName.trim() }),
      setStatusPlace: (statusPlace, statusLandmark) => set({ statusPlace, statusLandmark }),
      setGuildRequest: (guildRequest) => set({ guildRequest: guildRequest.trim() }),
      setTrackPicks: (track, patch) => {
        const current = get().trackPicks[track] ?? { selected: [], typed: '' };
        set({ trackPicks: { ...get().trackPicks, [track]: { ...current, ...patch } } });
      },
      // Reset keeps accessibility choices: they're about the person, not the demo.
      resetDemo: () => {
        const { displaySize, reduceMotion, colorMode } = get();
        void useAppStore.persist.clearStorage();
        set({ ...createInitialDemo(), displaySize, reduceMotion, colorMode, statusMessage: 'Demo state restored.' });
      },
      setAccessibility: (patch) => set(patch),
      finishRound: (profileId, activity) => set(finishRound(get(), profileId, activity)),
      connectFromExploring: (profileId, intent) => set(apply(connectFromExploring(get(), profileId, intent, Date.now()))),
      saveConnectionNote: (profileId, note) => set(saveConnectionNote(get(), profileId, note)),
      markHubSeen: () => set(markHubSeen(get())),
      notify: (statusMessage) => set({ statusMessage }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      // Version 1 (Dec 5, 2026): "learningStageQueue" became "exploringQueue". Older saved demos carry over.
      version: 1,
      migrate: (persisted, version) => {
        const saved: Record<string, unknown> = typeof persisted === 'object' && persisted !== null ? { ...persisted } : {};
        if (version < 1 && 'learningStageQueue' in saved) {
          saved.exploringQueue = saved.learningStageQueue;
          delete saved.learningStageQueue;
        }
        return saved as Partial<AppState> as AppState;
      },
      partialize: (state) => ({
        energyTokens: state.energyTokens,
        lastRegenTimestamp: state.lastRegenTimestamp,
        isPaidMember: state.isPaidMember,
        isIncognito: state.isIncognito,
        activeTrack: state.activeTrack,
        aestheticStyle: state.aestheticStyle,
        explorerDateRange: state.explorerDateRange,
        randomSalt: state.randomSalt,
        lastChallengeIssuedTimestamp: state.lastChallengeIssuedTimestamp,
        incomingLikes: state.incomingLikes,
        exploringQueue: state.exploringQueue,
        activeChats: state.activeChats,
        verifiedUntil: state.verifiedUntil,
        revealedIds: state.revealedIds,
        blindAudition: state.blindAudition,
        voiceHeardIds: state.voiceHeardIds,
        coOpCompletedIds: state.coOpCompletedIds,
        vibe: state.vibe,
        activeScreen: state.activeScreen,
        activeLikesTab: state.activeLikesTab,
        viewingProfileId: state.viewingProfileId,
        blockedIds: state.blockedIds,
        skippedUntil: state.skippedUntil,
        explorations: state.explorations,
        connectionNotes: state.connectionNotes,
        hubSeen: state.hubSeen,
        pacingEnabled: state.pacingEnabled,
        likesReceivedDay: state.likesReceivedDay,
        likesReceivedCount: state.likesReceivedCount,
        maxDailyLikes: state.maxDailyLikes,
        adventureEnabled: state.adventureEnabled,
        locationEnabled: state.locationEnabled,
        likePlusExploration: state.likePlusExploration,
        profileBio: state.profileBio,
        voiceIntroSaved: state.voiceIntroSaved,
        locationStatus: state.locationStatus,
        locationLocalOnly: state.locationLocalOnly,
        connectionIntents: state.connectionIntents,
        userName: state.userName,
        trackPicks: state.trackPicks,
        guildRequest: state.guildRequest,
        displaySize: state.displaySize,
        reduceMotion: state.reduceMotion,
        colorMode: state.colorMode,
        statusPlace: state.statusPlace,
        statusLandmark: state.statusLandmark,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.refreshEnergy();
        }
      },
    },
  ),
);
