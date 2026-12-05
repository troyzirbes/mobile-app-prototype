import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { activities, activityMeta, rulesOfEngagement } from '../data/exploreGames';
import { explorationFor, photosRevealed } from '../store/demoState';
import { useAppStore } from '../store/useAppStore';
import type { ExploreActivity, MockProfile } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { Avatar } from './Avatar';
import { ScreenHeading } from './ScreenHeading';

type Props = {
  profile: MockProfile;
  onBack: () => void;
  onPlay: (activity: ExploreActivity) => void;
};

// Wireframe 10bd: rules of engagement, then pick an activity to propose and press Let's go!
export function ExploreStart({ profile, onBack, onPlay }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const data = useAppStore();
  const exploration = explorationFor(data, profile.id);
  const firstName = profile.name.split(' ')[0] ?? profile.name;
  const online = Boolean(profile.vibe);
  const theirPick = exploration.proposedBy === 'them' ? exploration.activity : null;
  const [choice, setChoice] = useState<ExploreActivity>(theirPick ?? (online ? 'speed' : 'guess'));
  const chosen = activityMeta(choice);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable accessibilityRole="button" onPress={onBack} hitSlop={8} style={styles.back}>
        <Text style={styles.link}>← Exploring</Text>
      </Pressable>
      <ScreenHeading
        title={`Let's explore, ${data.userName}!`}
        detail="Pick something to do together. It's free, it happens here, and either of you can stop at any time."
      />

      <View style={styles.rules}>
        <Text style={styles.rulesTitle}>Rules of engagement</Text>
        {rulesOfEngagement.map((rule) => (
          <Text key={rule} style={styles.rule}>
            · {rule}
          </Text>
        ))}
        <Text style={styles.rule}>· {chosen.rule}</Text>
      </View>

      <View style={styles.who}>
        <Avatar
          name={profile.name}
          profileId={profile.id}
          color={profile.photos[0] ?? colors.pass}
          hidden={!photosRevealed(data, profile.id)}
          size={56}
        />
        <View style={styles.whoText}>
          <Text style={styles.whoLine}>
            {theirPick
              ? `${firstName} proposed ${activityMeta(theirPick).label}. Play it, or suggest something else.`
              : `Propose an exploration activity to ${firstName}.`}
          </Text>
          <Text style={styles.status}>{online ? `Online now · ${profile.vibe}` : 'Not online right now'}</Text>
        </View>
      </View>

      <Text style={styles.actionsLabel}>Actions ↓</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.actions}>
        {activities.map((item) => {
          const blocked = item.needsOnline && !online;
          const on = item.id === choice;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on, disabled: blocked }}
              accessibilityLabel={`${item.label}. ${blocked ? `Needs you both online. ${firstName} isn't right now.` : item.blurb}`}
              disabled={blocked}
              onPress={() => setChoice(item.id)}
              style={[styles.action, on ? styles.actionOn : null, blocked ? styles.actionBlocked : null]}
            >
              <Text style={[styles.actionTitle, on ? styles.actionTitleOn : null]}>{item.label}</Text>
              <Text style={[styles.actionBlurb, on ? styles.actionBlurbOn : null]}>
                {blocked ? `Needs you both online. ${firstName} isn't right now.` : item.blurb}
              </Text>
              {item.id === theirPick ? <Text style={[styles.badge, on ? styles.actionBlurbOn : null]}>Their pick</Text> : null}
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable accessibilityRole="button" onPress={() => onPlay(choice)} style={styles.go}>
        <Text style={styles.goText}>Let's go!</Text>
      </Pressable>
    </ScrollView>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    screen: {
      flex: 1,
    },
    content: {
      padding: spacing.lg,
      gap: spacing.lg,
      paddingBottom: spacing.xxl,
    },
    back: {
      alignSelf: 'flex-start',
    },
    link: {
      fontFamily: fonts.bodyBold,
      color: colors.sapphire,
    },
    rules: {
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.card,
      borderRadius: radii.card,
      padding: spacing.lg,
      gap: spacing.xs,
    },
    rulesTitle: {
      fontFamily: fonts.display,
      fontSize: 18,
      color: colors.ink,
      marginBottom: spacing.xs,
    },
    rule: {
      fontFamily: fonts.body,
      fontSize: 14,
      lineHeight: 20,
      color: colors.ink,
    },
    who: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    whoText: {
      flex: 1,
      gap: 2,
    },
    whoLine: {
      fontFamily: fonts.bodyBold,
      fontSize: 15,
      lineHeight: 21,
      color: colors.ink,
    },
    status: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.muted,
    },
    actionsLabel: {
      fontFamily: fonts.bodyBold,
      fontSize: 15,
      color: colors.ink,
    },
    actions: {
      gap: spacing.sm,
      paddingRight: spacing.lg,
    },
    action: {
      width: 150,
      minHeight: 112,
      borderWidth: 1,
      borderColor: colors.sapphire,
      backgroundColor: colors.washSky,
      borderRadius: radii.card,
      padding: spacing.md,
      gap: spacing.xs,
    },
    actionOn: {
      backgroundColor: colors.sapphire,
    },
    actionBlocked: {
      opacity: 0.5,
      borderColor: colors.line,
    },
    actionTitle: {
      fontFamily: fonts.bodyBold,
      fontSize: 14,
      color: colors.ink,
    },
    actionTitleOn: {
      color: colors.onAccent,
    },
    actionBlurb: {
      fontFamily: fonts.body,
      fontSize: 12,
      lineHeight: 17,
      color: colors.muted,
    },
    actionBlurbOn: {
      color: colors.onAccent,
    },
    badge: {
      fontFamily: fonts.mono,
      fontSize: 9,
      textTransform: 'uppercase',
      color: colors.gold,
    },
    go: {
      alignSelf: 'center',
      backgroundColor: colors.verdant,
      borderRadius: radii.button,
      paddingHorizontal: spacing.xxl,
      paddingVertical: spacing.md,
    },
    goText: {
      fontFamily: fonts.bodyBold,
      fontSize: 17,
      color: colors.onAccent,
    },
  }),
);
