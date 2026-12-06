import { useEffect, useMemo, useRef } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { searchTrackMeta } from '../navigation/tracks';
import type { LocationStartView } from '../store/demoState';
import { useAppStore } from '../store/useAppStore';
import type { SearchTrack } from '../types/demo';
import { radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { WheelIcon } from './WheelIcon';

const NUMERALS = ['I', 'II', 'III', 'IV', 'V'];
const VIEWS: Array<{ id: LocationStartView; label: string }> = [
  { id: 'locals', label: 'Locals' },
  { id: 'limitedTimers', label: 'Limited-Timers' },
];

type Props = {
  track: SearchTrack;
  onPick: (track: SearchTrack) => void;
  onEnter: (track: SearchTrack) => void;
};

// The picked search style, large, with the way in. Swipe sideways to move along the dial.
export function StyleFocusCard({ track, onPick, onEnter }: Props) {
  const styles = useStyles();
  const reduceMotion = useAppStore((state) => state.reduceMotion);
  const startView = useAppStore((state) => state.locationStartView);
  const setStartView = useAppStore((state) => state.setLocationStartView);
  const index = Math.max(0, searchTrackMeta.findIndex((item) => item.id === track));
  const meta = searchTrackMeta[index];
  const fade = useRef(new Animated.Value(1)).current;
  const indexRef = useRef(index);
  indexRef.current = index;
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  useEffect(() => {
    if (reduceMotion) {
      fade.setValue(1);
      return;
    }
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: false }).start();
  }, [track, reduceMotion, fade]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gesture) =>
          Math.abs(gesture.dx) > 12 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5,
        onPanResponderRelease: (_event, gesture) => {
          const count = searchTrackMeta.length;
          const step = gesture.dx < -40 ? 1 : gesture.dx > 40 ? -1 : 0;
          const next = searchTrackMeta[(indexRef.current + step + count) % count];
          if (step !== 0 && next) {
            pickRef.current(next.id);
          }
        },
      }),
    [],
  );

  if (!meta) {
    return null;
  }

  return (
    <View style={styles.card} {...pan.panHandlers}>
      <View style={styles.inner}>
        <Animated.View style={[styles.row, { opacity: fade }]}>
          <View style={styles.icon}>
            <WheelIcon track={meta.id} size={68} />
          </View>
          <View style={styles.body}>
            <Text style={styles.counter}>{`${NUMERALS[index] ?? ''} / ${NUMERALS[searchTrackMeta.length - 1] ?? ''}`}</Text>
            <Text style={styles.title} accessibilityRole="header">
              {meta.id}
            </Text>
            <Text style={styles.blurb}>{meta.blurb}</Text>
            {meta.id === 'Location' ? (
              <View style={styles.views} accessibilityRole="radiogroup">
                {VIEWS.map((view) => {
                  const on = view.id === startView;
                  return (
                    <Pressable
                      key={view.id}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: on }}
                      onPress={() => setStartView(view.id)}
                      style={[styles.view, on ? styles.viewOn : null]}
                    >
                      <Text style={[styles.viewText, on ? styles.viewTextOn : null]}>{view.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Enter ${meta.id}`}
              onPress={() => onEnter(meta.id)}
              style={styles.enter}
            >
              <Text style={styles.enterText}>
                Enter <Text style={styles.enterTrack}>{meta.id}</Text> →
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, type, shadow }) =>
  StyleSheet.create({
    card: {
      ...shadow,
      backgroundColor: colors.parchment,
      borderWidth: 1.5,
      borderColor: colors.gold,
      borderRadius: radii.card,
      padding: 4,
    },
    inner: {
      borderWidth: 0.75,
      borderColor: colors.gold,
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.md,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    icon: {
      width: 72,
      alignItems: 'center',
    },
    body: {
      flex: 1,
      gap: spacing.xs,
    },
    counter: {
      ...type.label,
      color: colors.gold,
    },
    title: {
      ...type.title,
      color: colors.sapphireDeep,
    },
    blurb: {
      ...type.body,
      fontSize: 14,
      lineHeight: 20,
      minHeight: 40,
    },
    views: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.xs,
      marginTop: spacing.xs,
    },
    view: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 999,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
    },
    viewOn: {
      borderColor: colors.gold,
      backgroundColor: colors.parchmentStrong,
    },
    viewText: {
      ...type.label,
    },
    viewTextOn: {
      color: colors.ink,
    },
    enter: {
      marginTop: spacing.sm,
      alignSelf: 'flex-start',
      maxWidth: '100%',
      backgroundColor: colors.inverse,
      borderWidth: 1,
      borderColor: colors.goldCore,
      borderRadius: 999,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm + 2,
    },
    enterText: {
      ...type.button,
      color: colors.onInverse,
      textAlign: 'center',
    },
    enterTrack: {
      color: colors.goldLight,
    },
  }),
);
