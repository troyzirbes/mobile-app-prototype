import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const MAX_ENERGY = 5;
const INITIAL_ENERGY = 3;
const ENERGY_COLOR = '#E5484D';

const ACTIONS = [
  { id: 'like', label: 'Send a Like', sent: 'Like sent', cost: 1 },
  { id: 'challenge', label: 'Send a Peer Challenge', sent: 'Peer Challenge sent', cost: 2 },
  { id: 'intro', label: 'Send an Intro Note', sent: 'Intro Note sent', cost: 3 },
] as const;

const PROFILE = {
  name: 'Maya Chen',
  age: 29,
  location: 'Brooklyn, NY',
  bio: 'Product designer who spends weekends on the trail and weeknights trying new coffee shops.',
  tags: ['Hiking', 'Design', 'Coffee'],
};

export default function HomeScreen() {
  const theme = useTheme();
  const [energy, setEnergy] = useState(INITIAL_ENERGY);
  const [notice, setNotice] = useState<string | null>(null);

  function sendAction(sent: string, cost: number) {
    if (energy < cost) {
      return;
    }

    setEnergy((current) => current - cost);
    setNotice(sent);
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            Platform.OS === 'web' && styles.scrollContentWeb,
          ]}
          showsVerticalScrollIndicator={false}>
          <ThemedView type="backgroundElement" style={styles.meter} testID="energy-meter">
            <View style={styles.meterHeader}>
              <ThemedText type="smallBold">Energy Meter</ThemedText>
              <ThemedText
                type="small"
                themeColor="textSecondary"
                testID="energy-count"
                accessibilityLiveRegion="polite">
                {energy} out of {MAX_ENERGY}
              </ThemedText>
            </View>
            <View
              style={styles.units}
              accessibilityRole="image"
              accessibilityLabel={`${energy} out of ${MAX_ENERGY} energy units`}>
              {Array.from({ length: MAX_ENERGY }, (_, index) => {
                const filled = index < energy;
                return (
                  <View
                    key={index}
                    testID={`energy-unit-${index}`}
                    style={[
                      styles.unit,
                      { backgroundColor: filled ? ENERGY_COLOR : theme.backgroundSelected },
                    ]}
                  />
                );
              })}
            </View>
            {notice ? (
              <ThemedText type="small" themeColor="textSecondary" testID="action-notice">
                {notice}
              </ThemedText>
            ) : (
              <ThemedText type="small" themeColor="textSecondary">
                Spending energy sends a like, a challenge, or a note.
              </ThemedText>
            )}
          </ThemedView>

          <ThemedView type="backgroundElement" style={styles.card} testID="profile-card">
            <View style={styles.identity}>
              <View style={[styles.avatar, { backgroundColor: theme.backgroundSelected }]}>
                <ThemedText style={styles.initials}>MC</ThemedText>
              </View>
              <View style={styles.identityText}>
                <ThemedText style={styles.name}>
                  {PROFILE.name}, {PROFILE.age}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {PROFILE.location}
                </ThemedText>
              </View>
            </View>

            <ThemedText>{PROFILE.bio}</ThemedText>

            <View style={styles.tags}>
              {PROFILE.tags.map((tag) => (
                <View key={tag} style={[styles.tag, { backgroundColor: theme.backgroundSelected }]}>
                  <ThemedText type="small">{tag}</ThemedText>
                </View>
              ))}
            </View>

            <View style={styles.actions}>
              {ACTIONS.map((action) => {
                const disabled = energy < action.cost;
                return (
                  <Pressable
                    key={action.id}
                    testID={`action-${action.id}`}
                    accessibilityRole="button"
                    accessibilityLabel={`${action.label}, costs ${action.cost} Energy`}
                    accessibilityState={{ disabled }}
                    disabled={disabled}
                    onPress={() => sendAction(action.sent, action.cost)}
                    style={({ pressed }) => [
                      styles.action,
                      {
                        backgroundColor: theme.background,
                        opacity: disabled ? 0.4 : pressed ? 0.82 : 1,
                      },
                    ]}>
                    <ThemedText type="smallBold">{action.label}</ThemedText>
                    <ThemedText type="small" style={{ color: ENERGY_COLOR }}>
                      {action.cost} Energy
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </ThemedView>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    alignItems: 'center',
  },
  scroll: {
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.four,
    gap: Spacing.three,
  },
  scrollContentWeb: {
    paddingTop: Spacing.six + Spacing.four,
    paddingBottom: Spacing.five,
  },
  meter: {
    borderRadius: Spacing.four,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.two,
  },
  meterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  units: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  unit: {
    flex: 1,
    height: 12,
    borderRadius: 999,
  },
  card: {
    borderRadius: Spacing.four,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: 24,
    lineHeight: 28,
    fontWeight: 700,
  },
  identityText: {
    flex: 1,
    gap: Spacing.half,
  },
  name: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: 700,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  tag: {
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  actions: {
    gap: Spacing.two,
  },
  action: {
    minHeight: 52,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
});
