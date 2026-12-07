import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { fonts, radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';

export function AppInfoScreen() {
  const styles = useStyles();
  const goTo = useAppStore((state) => state.goTo);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>App info</Text>
      <Text style={styles.body}>
        This demo has four search styles (Make a Scene, Common Ground, Adventure, Location), charisma for the likes you send, and Exploring before any chat: a short staged activity, then you connect with an intent or part ways.
      </Text>
      <Text style={styles.body}>
        Everyone here is made up. People like you back right away so you can see each step.
      </Text>
      <Text style={styles.body}>
        Conduct: block and skip stay on this device. There is no report sent to a trust-and-safety team, because there is no server.
      </Text>
      <Text style={styles.body}>
        Support is this screen. Registration, login, SMS, payments, photo upload, and a live map are not part of the case study.
      </Text>
      <Pressable accessibilityRole="button" onPress={() => goTo('Intro')} style={styles.button}>
        <Text style={styles.buttonText}>Revisit the intro</Text>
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
    gap: spacing.md,
  },
  title: {
    fontFamily: fonts.display,
    color: colors.ink,
    fontSize: 28,
  },
  body: {
    fontFamily: fonts.body,
    color: colors.ink,
    lineHeight: 22,
  },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: colors.inverse,
    borderRadius: radii.button,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  buttonText: {
    fontFamily: fonts.bodyBold,
    color: colors.onInverse,
  },
  }),
);
