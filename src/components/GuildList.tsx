import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { MatchResult } from '../store/matchmaker';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { Avatar } from './Avatar';

type Props = {
  request: string;
  result: MatchResult;
  isHidden: (profileId: string) => boolean;
  onOpen: (profileId: string) => void;
  onClear: () => void;
};

// "Find your guild": the five people who best fit what you typed, each with the reasons why.
export function GuildList({ request, result, isHidden, onOpen, onClear }: Props) {
  const { colors, type } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[type.label, styles.gold]}>Your guild · {result.matches.length}</Text>
          <Text style={styles.request} numberOfLines={2}>
            “{request}”
          </Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Clear your guild" hitSlop={8} onPress={onClear}>
          <Text style={styles.clear}>Clear</Text>
        </Pressable>
      </View>
      <Text style={styles.understood}>
        {result.understood.length > 0
          ? `Picked up: ${result.understood.join(' · ')}`
          : 'Nothing specific to go on, so these share the most with you.'}
      </Text>

      {result.matches.length === 0 ? (
        <Text style={type.bodySoft}>Everyone nearby is already in your likes, chats, or skipped. Check back later.</Text>
      ) : (
        result.matches.map((match, index) => (
          <Pressable
            key={match.profile.id}
            accessibilityRole="button"
            accessibilityLabel={`${index + 1}. ${match.profile.name}, ${match.profile.age}. ${match.reasons.join('. ')}`}
            onPress={() => onOpen(match.profile.id)}
            style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
          >
            <Text style={styles.rank}>{index + 1}</Text>
            <Avatar
              name={match.profile.name}
              profileId={match.profile.id}
              color={match.profile.photos[0] ?? colors.pass}
              hidden={isHidden(match.profile.id)}
              size={48}
            />
            <View style={styles.body}>
              <Text style={styles.name}>
                {match.profile.name.split(' ')[0]}, {match.profile.age}
              </Text>
              <View style={styles.reasons}>
                {match.reasons.map((reason) => (
                  <Text key={reason} style={styles.reason} numberOfLines={1}>
                    ✦ {reason}
                  </Text>
                ))}
              </View>
            </View>
          </Pressable>
        ))
      )}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
  wrap: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  gold: {
    color: colors.gold,
  },
  request: {
    fontFamily: fonts.displayItalic,
    fontSize: 17,
    lineHeight: 23,
    color: colors.ink,
  },
  clear: {
    fontFamily: fonts.bodyBold,
    color: colors.sapphire,
    fontSize: 14,
  },
  understood: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.inkSoft,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.parchment,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 3,
    borderLeftColor: colors.gold,
    borderRadius: 2,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  pressed: {
    backgroundColor: colors.parchmentStrong,
  },
  rank: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.gold,
    width: 18,
    textAlign: 'center',
  },
  body: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.ink,
  },
  reasons: {
    gap: 1,
  },
  reason: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.inkSoft,
  },
  }),
);
