import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { colors, fonts, radii, spacing, type } from '../theme';

// Shown in place of Home and every search style while you're Invisible:
// nobody can find you, and finding is off for you too.
export function InvisibleNotice() {
  const userName = useAppStore((state) => state.userName);
  const toggleIncognito = useAppStore((state) => state.toggleIncognito);
  const goTo = useAppStore((state) => state.goTo);
  const capFull = useAppStore(
    (state) => state.attentionGate.enabled && state.activeChats.length >= state.attentionGate.maxActiveChats,
  );

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>You're invisible, {userName}</Text>
      <Text style={type.body}>Nobody can find you, and finding is off for you too.</Text>
      <Text style={type.bodySoft}>Likes, Exploring, and the chats you already have still work.</Text>
      {capFull ? (
        <Text style={type.bodySoft}>Your chat cap is full, so you went invisible to focus on the chats you have.</Text>
      ) : null}
      <Pressable accessibilityRole="button" onPress={toggleIncognito} style={styles.primary}>
        <Text style={styles.primaryText}>Become visible</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => goTo('LikesHub')} style={styles.secondary}>
        <Text style={styles.secondaryText}>Go to Likes & Connections</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 36,
    color: colors.ink,
  },
  primary: {
    backgroundColor: colors.sapphire,
    borderRadius: radii.button,
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },
  primaryText: {
    fontFamily: fonts.bodyBold,
    color: colors.parchment,
  },
  secondary: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    borderRadius: radii.button,
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  secondaryText: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
  },
});
