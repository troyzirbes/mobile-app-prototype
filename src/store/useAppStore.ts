import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AppScreen, ConnectIntent, DateRange, ExploreActivity, LikesTab, RoundRecord, Scene, SearchTrack } from '../types/demo';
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
  type LocationStartView,
  type StatusPlace,
  type TrackPicks,
} from './demoState';
import { SAVE_VERSION, migrateSave } from './migrateSave';
import { endPrivateLine, openPrivateLine } from './privateLine';

const STORAGE_KEY = 'spark-local-demo-v4';

const searchTracks = new Set<AppScreen>(['Make a Scene', 'Common Ground', 'Adventure', 'Location']);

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
  // Adds a scene, or replaces the one you already have in that setting.
  saveScene: (scene: Scene) => void;
  removeScene: (setting: string) => void;
  setExplorerDateRange: (range: DateRange | null) => void;
  reshuffleRandom: () => void;
  setPaidMember: (isPaidMember: boolean) => void;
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
  setLocationStartView: (locationStartView: LocationStartView) => void;
  setUserName: (userName: string) => void;
  setTrackPicks: (track: SearchTrack, patch: Partial<TrackPicks>) => void;
  setGuildRequest: (request: string) => void;
  setStatusPlace: (statusPlace: StatusPlace, statusLandmark: string | null) => void;
  finishRound: (profileId: string, activity: ExploreActivity, round?: RoundRecord) => void;
  connectFromExploring: (profileId: string, intent: ConnectIntent) => void;
  saveConnectionNote: (profileId: string, note: string) => void;
  openPrivateLine: (profileId: string) => void;
  endPrivateLine: (profileId: string) => void;
  markHubSeen: () => void;
  notify: (message: string) => void;
};

export type AppState = DemoData & Actions;

function apply(step: { data: DemoData; message: string | null; link?: LikesTab }): DemoData {
  return { ...step.data, statusMessage: step.message, statusLink: step.link ?? null };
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
      saveScene: (scene) => {
        const mine = get().myScenes;
        const exists = mine.some((item) => item.setting === scene.setting);
        set({ myScenes: exists ? mine.map((item) => (item.setting === scene.setting ? scene : item)) : [...mine, scene] });
      },
      removeScene: (setting) => set({ myScenes: get().myScenes.filter((item) => item.setting !== setting) }),
      setExplorerDateRange: (explorerDateRange) => set({ explorerDateRange }),
      reshuffleRandom: () => set({ randomSalt: get().randomSalt + 1 }),
      setPaidMember: (isPaidMember) => set(setPaidMember(get(), isPaidMember, Date.now())),
      clearStatus: () => set({ statusMessage: null, statusLink: null }),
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
      saveVoiceIntro: () => set({ voiceIntroSaved: true, statusMessage: 'Voice intro saved on this device.', statusLink: null }),
      setLocationStatus: (locationStatus) => set({ locationStatus, statusMessage: locationStatus ? 'Status saved on this device.' : 'Status cleared.', statusLink: null }),
      setLocationLocalOnly: (locationLocalOnly) => set({ locationLocalOnly }),
      setLocationStartView: (locationStartView) => set({ locationStartView }),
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
        set({ ...createInitialDemo(), displaySize, reduceMotion, colorMode, statusMessage: 'Demo state restored.', statusLink: null });
      },
      setAccessibility: (patch) => set(patch),
      finishRound: (profileId, activity, round) => set(finishRound(get(), profileId, activity, round)),
      connectFromExploring: (profileId, intent) => set(apply(connectFromExploring(get(), profileId, intent, Date.now()))),
      saveConnectionNote: (profileId, note) => set(saveConnectionNote(get(), profileId, note)),
      openPrivateLine: (profileId) => set(apply(openPrivateLine(get(), profileId, Date.now()))),
      endPrivateLine: (profileId) => set(apply(endPrivateLine(get(), profileId))),
      markHubSeen: () => set(markHubSeen(get())),
      notify: (statusMessage) => set({ statusMessage, statusLink: null }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      version: SAVE_VERSION,
      migrate: (persisted, version) => migrateSave(persisted, version) as Partial<AppState> as AppState,
      partialize: (state) => ({
        energyTokens: state.energyTokens,
        lastRegenTimestamp: state.lastRegenTimestamp,
        isPaidMember: state.isPaidMember,
        isIncognito: state.isIncognito,
        activeTrack: state.activeTrack,
        myScenes: state.myScenes,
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
        activeScreen: state.activeScreen,
        activeLikesTab: state.activeLikesTab,
        viewingProfileId: state.viewingProfileId,
        blockedIds: state.blockedIds,
        skippedUntil: state.skippedUntil,
        explorations: state.explorations,
        connectionNotes: state.connectionNotes,
        privateLines: state.privateLines,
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
        locationStartView: state.locationStartView,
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
