import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { hubNews } from '../store/demoState';
import { useAppStore } from '../store/useAppStore';
import { spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { BuzzLines } from './BuzzLines';
import { ScreenHeading } from './ScreenHeading';

// Wireframe 10a: "Welcome back, [name]. Here's what's buzzing:" A plain summary of what happened
// since your last visit. Each line opens the place it's about; glowing icons below say the same thing.
export function BuzzView() {
  const styles = useStyles();
  const userName = useAppStore((state) => state.userName);
  const markHubSeen = useAppStore((state) => state.markHubSeen);
  // Read once on arrival, so the summary doesn't change under you while you read it.
  const [news] = useState(() => hubNews(useAppStore.getState()));

  useEffect(() => {
    markHubSeen();
  }, [markHubSeen]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeading
        title={`Welcome back, ${userName}. Here's what's buzzing:`}
        detail="A summary of what happened since your last visit. Tap a line to go there."
      />
      <BuzzLines news={news} footnote />
    </ScrollView>
  );
}

const useStyles = makeStyles(() =>
  StyleSheet.create({
    screen: {
      flex: 1,
    },
    content: {
      padding: spacing.lg,
      gap: spacing.lg,
      paddingBottom: spacing.xxl,
    },
  }),
);
