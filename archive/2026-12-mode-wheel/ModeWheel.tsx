import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { searchTrackMeta } from '../navigation/tracks';
import type { SearchTrack } from '../types/demo';
import { spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { useAppStore } from '../store/useAppStore';
import { SketchFrame } from './SketchFrame';
import { WheelIcon } from './WheelIcon';

const STAGE_W = 340;
const STAGE_H = 304;
const DISC = 136;
const RADIUS_X = 108;
const RADIUS_Y = 60;
const CENTER_X = STAGE_W / 2;
const CENTER_Y = 150;
const STEP = (Math.PI * 2) / searchTrackMeta.length;

type Props = {
  index: number;
  onChange: (index: number) => void;
  onOpen: (track: SearchTrack) => void;
};

export function ModeWheel({ index, onChange, onOpen }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const count = searchTrackMeta.length;
  const current = searchTrackMeta[index] ?? searchTrackMeta[0];
  const angleRef = useRef(0);
  const [angle, setAngle] = useState(0);
  const [drag, setDrag] = useState(0);
  const reduceMotion = useAppStore((state) => state.reduceMotion);
  // Shrink to fit a narrow screen (or a larger display size), never grow past full size.
  const [fit, setFit] = useState(1);

  useEffect(() => {
    const from = angleRef.current;
    let to = -index * STEP;
    while (to - from > Math.PI) {
      to -= Math.PI * 2;
    }
    while (from - to > Math.PI) {
      to += Math.PI * 2;
    }
    if (reduceMotion) {
      angleRef.current = to;
      setAngle(to);
      return undefined;
    }
    const start = globalThis.performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 420);
      const eased = 1 - (1 - progress) ** 3;
      const next = from + (to - from) * eased;
      angleRef.current = next;
      setAngle(next);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [index, reduceMotion]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_event, gesture) =>
          Math.abs(gesture.dx) > 12 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
        onPanResponderMove: (_event, gesture) => {
          setDrag(Math.max(-80, Math.min(80, gesture.dx)));
        },
        onPanResponderRelease: (_event, gesture) => {
          setDrag(0);
          if (gesture.dx > 28) {
            onChange((index + count - 1) % count);
          } else if (gesture.dx < -28) {
            onChange((index + 1) % count);
          }
        },
        onPanResponderTerminate: () => setDrag(0),
      }),
    [count, index, onChange],
  );

  if (!current) {
    return null;
  }

  const spin = angle + (drag / 80) * STEP;

  const placed = searchTrackMeta
    .map((item, itemIndex) => {
      const theta = spin + itemIndex * STEP;
      const depth = Math.cos(theta);
      return {
        item,
        itemIndex,
        depth,
        x: CENTER_X + Math.sin(theta) * RADIUS_X,
        y: CENTER_Y + depth * RADIUS_Y,
        scale: 0.84 + ((depth + 1) / 2) * 0.16,
      };
    })
    .sort((left, right) => left.depth - right.depth);

  return (
    <View
      style={[styles.fitBox, { height: STAGE_H * fit + spacing.xxl }]}
      onLayout={(event) => {
        const next = Math.min(1, event.nativeEvent.layout.width / STAGE_W);
        setFit((value) => (Math.abs(value - next) < 0.01 ? value : next));
      }}
    >
      <View
        style={[styles.stage, fit < 1 ? { transform: [{ scale: fit }], transformOrigin: 'top center' } : null]}
        {...pan.panHandlers}
      >
        <View style={styles.nameSlot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open ${current.id}`}
            onPress={() => onOpen(current.id)}
            style={styles.namePress}
          >
            <SketchFrame fill={colors.card} gilded style={styles.nameFrame} contentStyle={styles.namePad}>
              <Text style={styles.name}>{current.id}</Text>
            </SketchFrame>
          </Pressable>
        </View>
        {placed.map(({ item, itemIndex, depth, x, y, scale }) => {
          const selected = itemIndex === index;
          const front = selected && drag === 0 && depth > 0.9;
          const pad = front ? 8 : 0;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={front ? `Open ${item.id}` : item.id}
              accessibilityState={{ selected }}
              onPress={() => {
                if (selected) {
                  onOpen(item.id);
                  return;
                }
                onChange(itemIndex);
              }}
              style={[
                styles.disc,
                {
                  left: x - DISC / 2,
                  top: y - DISC / 2,
                  zIndex: Math.round((depth + 1) * 20) + 1,
                  transform: [{ scale }],
                },
              ]}
            >
              <Svg
                width={DISC + pad * 2}
                height={DISC + pad * 2}
                viewBox={`${-pad} ${-pad} ${DISC + pad * 2} ${DISC + pad * 2}`}
                pointerEvents="none"
                style={{ position: 'absolute', left: -pad, top: -pad }}
              >
                {front ? (
                  <Circle cx={DISC / 2} cy={DISC / 2} r={DISC / 2 + 2} fill={colors.goldLight} fillOpacity={0.35} />
                ) : null}
                <Circle
                  cx={DISC / 2}
                  cy={DISC / 2}
                  r={DISC / 2 - 3}
                  fill={front ? colors.parchment : colors.parchmentStrong}
                  stroke={front ? colors.sapphire : colors.gold}
                  strokeWidth={front ? 3 : 1.25}
                />
                <Circle cx={DISC / 2} cy={DISC / 2} r={DISC / 2 - 9} fill="none" stroke={colors.gold} strokeOpacity={0.35} strokeWidth={1} strokeDasharray="2 5" />
              </Svg>
              <View style={styles.iconSlot} pointerEvents="none">
                <WheelIcon track={item.id} />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ type }) =>
  StyleSheet.create({
  fitBox: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  stage: {
    width: STAGE_W,
    height: STAGE_H,
    alignSelf: 'center',
    marginTop: spacing.xxl,
  },
  nameSlot: {
    position: 'absolute',
    top: 0,
    left: 10,
    right: 10,
    zIndex: 30,
  },
  namePress: {
    alignSelf: 'stretch',
  },
  nameFrame: {
    alignSelf: 'stretch',
  },
  namePad: {
    paddingLeft: spacing.xl,
    paddingRight: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  name: {
    ...type.title,
    fontSize: 24,
    textAlign: 'center',
  },
  disc: {
    position: 'absolute',
    width: DISC,
    height: DISC,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSlot: {
    zIndex: 2,
  },
  }),
);
