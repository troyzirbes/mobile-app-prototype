import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { explorationFor } from '../store/demoState';
import { useAppStore } from '../store/useAppStore';
import type { ExploreActivity } from '../types/demo';
import { makeStyles } from '../useTheme';
import { BuzzView } from './BuzzView';
import { ChatThread } from './ChatThread';
import { ConnectionsView } from './ConnectionsView';
import { ExploreDecide } from './ExploreDecide';
import { ExploreGame } from './ExploreGame';
import { ExploreStart } from './ExploreStart';
import { ExploringList } from './ExploringList';
import { InterestedView } from './InterestedView';

type Explore =
  | { id: string; stage: 'start' }
  | { id: string; stage: 'play'; activity: ExploreActivity }
  | { id: string; stage: 'decide' };

// Wireframe 10: Likes & Connections. The hub (10a), Interested (10ba), Exploring (10bc → 10bd → game → 10be),
// and Connections (10c). Where you are inside Exploring and Connections is kept here,
// so switching tabs and coming back lands you in the same place.
export function LikesHubScreen() {
  const styles = useStyles();
  const tab = useAppStore((state) => state.activeLikesTab);
  const queue = useAppStore((state) => state.learningStageQueue);
  const chats = useAppStore((state) => state.activeChats);
  const [explore, setExplore] = useState<Explore | null>(null);
  const [chatId, setChatId] = useState<string | null>(null);

  const exploringWith = explore ? queue.find((person) => person.id === explore.id) : undefined;
  const openChat = chatId && chats.some((chat) => chat.id === chatId) ? chatId : null;

  const openExplore = (profileId: string) => {
    const exploration = explorationFor(useAppStore.getState(), profileId);
    setExplore(exploration.decide ? { id: profileId, stage: 'decide' } : { id: profileId, stage: 'start' });
  };

  const body = (() => {
    if (tab === 'Buzz') {
      return <BuzzView />;
    }
    if (tab === 'Interested') {
      return <InterestedView />;
    }
    if (tab === 'Connections') {
      return openChat ? (
        <ChatThread chatId={openChat} onBack={() => setChatId(null)} />
      ) : (
        <ConnectionsView onOpenChat={setChatId} />
      );
    }
    if (!explore || !exploringWith) {
      return <ExploringList onOpen={openExplore} />;
    }
    const back = () => setExplore(null);
    if (explore.stage === 'play') {
      return (
        <ExploreGame
          key={`${explore.id}-${explore.activity}`}
          profile={exploringWith}
          activity={explore.activity}
          onBack={back}
          onDone={() => setExplore({ id: explore.id, stage: 'decide' })}
        />
      );
    }
    if (explore.stage === 'decide') {
      return (
        <ExploreDecide
          profile={exploringWith}
          onBack={back}
          onAnotherRound={() => setExplore({ id: explore.id, stage: 'start' })}
        />
      );
    }
    return (
      <ExploreStart
        key={explore.id}
        profile={exploringWith}
        onBack={back}
        onPlay={(activity) => setExplore({ id: explore.id, stage: 'play', activity })}
      />
    );
  })();

  return <View style={styles.frame}>{body}</View>;
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    frame: {
      flex: 1,
      minHeight: 0,
    },
  }),
);
