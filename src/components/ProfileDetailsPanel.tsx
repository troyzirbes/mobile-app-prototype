import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { MockProfile } from '../types/demo';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { VoiceNotes } from './VoiceNotes';

type Props = {
  profile: MockProfile;
  width: number;
  height: number;
  tab: number;
  open: boolean;
  shared: string[];
  overlap: number;
  verified: boolean;
  hidden: boolean;
  onToggle: () => void;
  onHeard: () => void;
  onCoOp: () => void;
  onChallenge: () => void;
};

// The dark panel that peeks from the right edge and slides over the photo (wireframe 8aa).
export function ProfileDetailsPanel({
  profile,
  width,
  height,
  tab,
  open,
  shared,
  overlap,
  verified,
  hidden,
  onToggle,
  onHeard,
  onCoOp,
  onChallenge,
}: Props) {
  const { type } = useTheme();
  const styles = useStyles();
  const first = profile.name.split(' ')[0] ?? profile.name;
  const facts = [
    profile.responseRate,
    profile.scene ? `Scene · ${profile.scene.setting}, ${profile.scene.mood}${profile.scene.line ? ` · “${profile.scene.line}”` : ''}` : null,
    `Style · ${profile.styleWords.join(', ')}`,
    profile.styleQuote ? `In their words · “${profile.styleQuote}”` : null,
    profile.vibe ? `Vibe · ${profile.vibe}` : null,
    profile.bounty ? `Date bounty · ${profile.bounty}` : null,
    profile.isExplorer ? `Limited Time · ${profile.explorerDates ?? 'soon'}. Not a local resident.` : null,
  ].filter((fact): fact is string => fact !== null);

  return (
    <View style={[styles.panel, { width, height }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={open ? 'Hide profile details' : 'Show profile details'}
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        style={[styles.tab, { width: tab }]}
      >
        <View style={styles.grip} />
        <View style={styles.grip} />
      </Pressable>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} nestedScrollEnabled showsVerticalScrollIndicator={false}>
        <Text style={[type.label, styles.gold]}>In common</Text>
        <View style={styles.chips}>
          {shared.length > 0 ? (
            shared.map((item) => (
              <View key={item} style={styles.chip}>
                <Text style={styles.chipText}>✦ {item}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.soft}>No shared interests yet. Different can be good.</Text>
          )}
        </View>
        <Text style={styles.soft}>{overlap}% lifestyle overlap</Text>

        <View style={styles.rule} />
        <Text style={styles.name}>
          {profile.name}, {profile.age}
        </Text>
        {verified ? <Text style={[type.label, styles.gold]}>✦ Recently verified</Text> : null}
        <Text style={styles.headline}>{profile.bio}</Text>

        <View style={styles.rule} />
        <Text style={[type.label, styles.gold]}>More about {first}</Text>
        {facts.map((fact) => (
          <View key={fact} style={styles.fact}>
            <Text style={styles.bullet}>✦</Text>
            <Text style={styles.factText}>{fact}</Text>
          </View>
        ))}

        <View style={styles.rule} />
        <Text style={[type.label, styles.gold]}>Voice notes</Text>
        <VoiceNotes prompts={profile.audioPrompts} onHeard={onHeard} />
        {hidden ? <Text style={styles.soft}>Playing one reveals {first}'s photos.</Text> : null}

        <View style={styles.rule} />
        <Text style={[type.label, styles.gold]}>Build trust</Text>
        <Pressable accessibilityRole="button" onPress={onCoOp} style={styles.button}>
          <Text style={styles.buttonText}>Co-op scenario</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onChallenge} style={styles.button}>
          <Text style={styles.buttonText}>Challenge authenticity</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
  panel: {
    flexDirection: 'row',
    backgroundColor: colors.inverse,
    borderTopLeftRadius: 2,
    borderBottomLeftRadius: 2,
    borderLeftWidth: 1,
    borderLeftColor: colors.gold,
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 3,
  },
  grip: {
    width: 2,
    height: 36,
    borderRadius: 1,
    backgroundColor: colors.goldLight,
    opacity: 0.8,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingVertical: spacing.xl,
    paddingRight: spacing.lg,
    paddingLeft: spacing.xs,
    gap: spacing.sm,
  },
  gold: {
    color: colors.goldLight,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.goldLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 2,
  },
  chipText: {
    fontFamily: fonts.bodyMedium,
    color: colors.onInverse,
    fontSize: 13,
  },
  soft: {
    fontFamily: fonts.body,
    color: colors.onInverseSoft,
    fontSize: 13,
    lineHeight: 19,
  },
  rule: {
    height: 1,
    backgroundColor: 'rgba(251, 201, 89, 0.25)',
    marginVertical: spacing.sm,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 30,
    color: colors.onInverse,
  },
  headline: {
    fontFamily: fonts.displayItalic,
    fontSize: 17,
    lineHeight: 25,
    color: colors.onInverse,
  },
  fact: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  bullet: {
    color: colors.goldLight,
    fontSize: 11,
    lineHeight: 20,
  },
  factText: {
    flex: 1,
    fontFamily: fonts.body,
    color: colors.onInverse,
    fontSize: 14,
    lineHeight: 20,
  },
  button: {
    borderWidth: 1,
    borderColor: 'rgba(254, 250, 240, 0.5)',
    borderRadius: 2,
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  buttonText: {
    fontFamily: fonts.bodyBold,
    color: colors.onInverse,
  },
  }),
);
