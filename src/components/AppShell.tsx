import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { displayScale } from '../store/demoState';
import { useAppStore } from '../store/useAppStore';
import { fonts, spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { AdventureScreen } from './AdventureScreen';
import { AppInfoScreen } from './AppInfoScreen';
import { CommonGroundScreen } from './CommonGroundScreen';
import { CelestialBackdrop } from './CelestialBackdrop';
import { ContextualNav } from './ContextualNav';
import { DemoControlPanel } from './DemoControlPanel';
import { HomeScreen } from './HomeScreen';
import { IntroScreen } from './IntroScreen';
import { InvisibleNotice } from './InvisibleNotice';
import { LikesHubScreen } from './LikesHubScreen';
import { LocationScreen } from './LocationScreen';
import { MyProfileScreen } from './MyProfileScreen';
import { PersonScreen } from './PersonScreen';
import { StatusStrip } from './StatusStrip';
import { MakeASceneScreen } from './MakeASceneScreen';

export function AppShell() {
  const styles = useStyles();
  const screen = useAppStore((state) => state.activeScreen);
  const viewingProfileId = useAppStore((state) => state.viewingProfileId);
  const statusMessage = useAppStore((state) => state.statusMessage);
  const statusLink = useAppStore((state) => state.statusLink);
  const userName = useAppStore((state) => state.userName);
  const invisible = useAppStore((state) => state.isIncognito);
  // An unknown saved size falls back to normal rather than collapsing the layout.
  const scale = useAppStore((state) => displayScale[state.displaySize] ?? 1);
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);

  // The demo needs a name first: without one, always go back to the intro.
  useEffect(() => {
    if (!userName && screen !== 'Intro') {
      useAppStore.getState().goTo('Intro');
    }
  }, [userName, screen]);

  useEffect(() => {
    useAppStore.getState().refreshEnergy();
    const timer = setInterval(() => useAppStore.getState().refreshEnergy(), 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    return useAppStore.subscribe((state, previous) => {
      if (!state.statusMessage || state.statusMessage === previous.statusMessage) {
        return;
      }
      const message = state.statusMessage;
      // A banner with a link stays longer, so there's time to read it and tap.
      setTimeout(() => {
        if (useAppStore.getState().statusMessage === message) {
          useAppStore.getState().clearStatus();
        }
      }, state.statusLink ? 9000 : 2600);
    });
  }, []);

  // The screen you came from stays mounted under an open profile, so closing, liking,
  // or skipping returns you to it exactly as you left it (picked traits, scroll, panels).
  // Invisible (isIncognito in code) turns finding off: Home and every search style.
  const finding = screen !== 'Intro' && screen !== 'Profile' && screen !== 'LikesHub' && screen !== 'AppInfo';
  const body = screen === 'Intro' ? (
    <IntroScreen />
  ) : invisible && finding ? (
    <InvisibleNotice />
  ) : screen === 'Home' ? (
    <HomeScreen />
  ) : screen === 'Common Ground' ? (
    <CommonGroundScreen />
  ) : screen === 'Adventure' ? (
    <AdventureScreen />
  ) : screen === 'Location' ? (
    <LocationScreen />
  ) : screen === 'Profile' ? (
    <MyProfileScreen />
  ) : screen === 'LikesHub' ? (
    <LikesHubScreen />
  ) : screen === 'AppInfo' ? (
    <AppInfoScreen />
  ) : (
    <MakeASceneScreen />
  );

  const notice = (
    <View style={styles.notice}>
      <Text style={styles.noticeText}>{statusMessage}</Text>
      {statusLink ? (
        <Pressable
          accessibilityRole="link"
          hitSlop={8}
          onPress={() => {
            const store = useAppStore.getState();
            store.closePerson();
            store.goTo('LikesHub', statusLink);
            store.clearStatus();
          }}
        >
          <Text style={styles.noticeLink}>Go to {statusLink} →</Text>
        </Pressable>
      ) : null}
    </View>
  );

  // Display size: lay the app out on a smaller canvas and scale it up to fill the frame,
  // so text, icons, and touch targets all grow together and nothing is cut off.
  const zoomed =
    scale !== 1 && box
      ? { width: box.width / scale, height: box.height / scale, transform: [{ scale }], transformOrigin: 'top left' }
      : styles.fill;

  return (
    <View
      style={styles.frame}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setBox((current) => (current && current.width === width && current.height === height ? current : { width, height }));
      }}
    >
      <View style={zoomed}>
        <View style={styles.stage}>
          <View
            style={styles.stage}
            importantForAccessibility={viewingProfileId ? 'no-hide-descendants' : 'auto'}
            aria-hidden={viewingProfileId ? true : undefined}
            pointerEvents={viewingProfileId ? 'none' : 'auto'}
          >
            {screen !== 'Intro' ? <StatusStrip /> : null}
            {statusMessage && !viewingProfileId ? notice : null}
            <View style={styles.body}>{body}</View>
            <ContextualNav />
          </View>
          {viewingProfileId ? (
            <View style={styles.overlay}>
              <CelestialBackdrop />
              {statusMessage ? notice : null}
              <PersonScreen />
            </View>
          ) : null}
        </View>
        <DemoControlPanel />
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
  frame: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  stage: {
    flex: 1,
    minHeight: 0,
  },
  fill: {
    flex: 1,
    minHeight: 0,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.sky,
  },
  notice: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    backgroundColor: colors.inverse,
    borderLeftWidth: 3,
    borderLeftColor: colors.goldLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  noticeText: {
    ...type.body,
    color: colors.onInverse,
    fontSize: 13,
    lineHeight: 18,
  },
  noticeLink: {
    ...type.body,
    fontFamily: fonts.bodyBold,
    color: colors.goldLight,
    fontSize: 13,
    lineHeight: 18,
    marginTop: spacing.xs,
  },
  body: {
    flex: 1,
    minHeight: 0,
  },
  }),
);
