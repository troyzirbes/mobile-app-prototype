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

// Wireframe 10bd: rules of engagement, then pick an activity and watch a staged round play out.
export function ExploreStart({ profile, onBack, onPlay }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const data = useAppStore();
  const exploration = explorationFor(data, profile.id);
  const firstName = profile.name.split(' ')[0] ?? profile.name;
  const online = Boolean(profile.vibe);
  const theirPick = exploration.proposedBy === 'them' ? exploration.activity : null;
  const [choice, setChoice] = useState<ExploreActivity>(theirPick ?? (online ? 'speed' : 'guess'));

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
        <Text style={styles.sectionLabel}>Rules of engagement</Text>
        {rulesOfEngagement.map((rule) => (
          <Text key={rule} style={styles.rule}>
            · {rule}
          </Text>
        ))}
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

      <View accessibilityRole="radiogroup" accessibilityLabel="Pick an activity">
        <Text style={styles.sectionLabel}>Pick an activity</Text>
        <Text style={[styles.hint, styles.listLabel]}>In this demo, rounds are staged: pick one and watch how it plays out.</Text>
        {activities.map((item) => {
          const blocked = item.needsOnline && !online;
          const on = item.id === choice;
          const blurb = blocked ? `Needs you both online. ${firstName} isn't right now.` : item.blurb;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on, disabled: blocked }}
              accessibilityLabel={`${item.label}. ${blurb}`}
              disabled={blocked}
              onPress={() => setChoice(item.id)}
              style={[styles.action, blocked ? styles.actionBlocked : null]}
            >
              <View style={[styles.radio, on ? styles.radioOn : null]}>{on ? <View style={styles.radioDot} /> : null}</View>
              <View style={styles.actionText}>
                <View style={styles.actionHead}>
                  <Text style={styles.actionTitle}>{item.label}</Text>
                  {item.id === theirPick ? <Text style={styles.badge}>Their pick</Text> : null}
                </View>
                <Text style={styles.actionBlurb}>{blurb}</Text>
                {on ? <Text style={styles.actionRule}>{item.rule}</Text> : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      <Pressable accessibilityRole="button" onPress={() => onPlay(choice)} style={styles.go}>
        <Text style={styles.goText}>Watch it play</Text>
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
      gap: spacing.xs,
    },
    sectionLabel: {
      fontFamily: fonts.bodyBold,
      fontSize: 15,
      color: colors.ink,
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
    hint: {
      fontFamily: fonts.body,
      fontSize: 13,
      lineHeight: 18,
      color: colors.muted,
    },
    listLabel: {
      marginBottom: spacing.xs,
    },
    action: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.md,
      paddingVertical: spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.hairline,
    },
    actionBlocked: {
      opacity: 0.5,
    },
    radio: {
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 2,
      borderColor: colors.line,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 1,
    },
    radioOn: {
      borderColor: colors.sapphire,
    },
    radioDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.sapphire,
    },
    actionText: {
      flex: 1,
      gap: 2,
    },
    actionHead: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: spacing.sm,
    },
    actionTitle: {
      fontFamily: fonts.bodyBold,
      fontSize: 15,
      color: colors.ink,
    },
    actionBlurb: {
      fontFamily: fonts.body,
      fontSize: 13,
      lineHeight: 18,
      color: colors.muted,
    },
    actionRule: {
      fontFamily: fonts.body,
      fontSize: 13,
      lineHeight: 18,
      color: colors.ink,
      marginTop: spacing.xs,
    },
    badge: {
      fontFamily: fonts.mono,
      fontSize: 10,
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
