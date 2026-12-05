import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { avenues, landmarks, park, river, streets, WORLD, yourSpot, type Landmark } from '../data/cityMap';
import type { MockProfile } from '../types/demo';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { Avatar } from './Avatar';

export type MapPerson = {
  profile: MockProfile;
  x: number;
  y: number;
  radius: number;
  hidden: boolean;
  status: string | null;
};

type Props = {
  people: MapPerson[];
  selectedId: string | null;
  onSelect: (profileId: string) => void;
  yourStatus: string | null;
  yourLandmark: Landmark | null;
  showYou: boolean;
};

type View2D = { tx: number; ty: number; s: number };
type Size = { width: number; height: number };

const MIN_ZOOM = 0.4;
const START_ZOOM = 0.6;
// Status tags appear once you zoom in, like street names on a map.
const TAG_ZOOM = 0.9;
const MAX_ZOOM = 3;
const MARGIN = 140;
const PIN = 36;

function clampAxis(offset: number, viewport: number, world: number): number {
  const min = viewport - world - MARGIN;
  const max = MARGIN;
  if (min > max) {
    return (viewport - world) / 2;
  }
  return Math.min(max, Math.max(min, offset));
}

function clampView(view: View2D, size: Size): View2D {
  const s = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, view.s));
  return {
    s,
    tx: clampAxis(view.tx, size.width, WORLD * s),
    ty: clampAxis(view.ty, size.height, WORLD * s),
  };
}

// Zoom toward a point on screen, so whatever is under your fingers (or cursor) stays put.
function zoomAbout(view: View2D, nextScale: number, fx: number, fy: number): View2D {
  const s = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextScale));
  const k = s / view.s;
  return { s, tx: fx - (fx - view.tx) * k, ty: fy - (fy - view.ty) * k };
}

function centeredOn(x: number, y: number, s: number, size: Size): View2D {
  return clampView({ s, tx: size.width / 2 - x * s, ty: size.height / 2 - y * s }, size);
}

// An illustrated neighborhood you can drag and zoom. People appear as soft circles (their
// approximate area), with their portrait pinned in the middle.
export function SketchMap({ people, selectedId, onSelect, yourStatus, yourLandmark, showYou }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  const [view, setView] = useState<View2D>({ tx: 0, ty: 0, s: 1 });
  const sizeRef = useRef<Size>(size);
  const placed = useRef(false);
  const surface = useRef<View>(null);

  const onLayout = (event: LayoutChangeEvent) => {
    const next = { width: Math.round(event.nativeEvent.layout.width), height: Math.round(event.nativeEvent.layout.height) };
    sizeRef.current = next;
    setSize(next);
    if (!placed.current && next.width > 0) {
      placed.current = true;
      setView(centeredOn(yourSpot.x, yourSpot.y, START_ZOOM, next));
    } else {
      setView((current) => clampView(current, next));
    }
  };

  const gesture = useMemo(() => {
    const pan = Gesture.Pan()
      .runOnJS(true)
      .minDistance(4)
      .averageTouches(true)
      .onChange((event) => {
        setView((current) => clampView({ ...current, tx: current.tx + event.changeX, ty: current.ty + event.changeY }, sizeRef.current));
      });
    const pinch = Gesture.Pinch()
      .runOnJS(true)
      .onChange((event) => {
        setView((current) => clampView(zoomAbout(current, current.s * event.scaleChange, event.focalX, event.focalY), sizeRef.current));
      });
    return Gesture.Simultaneous(pan, pinch);
  }, []);

  // In a browser: scroll wheel and trackpad pinch zoom the map instead of the page.
  useEffect(() => {
    if (Platform.OS !== 'web') {
      return undefined;
    }
    const node = surface.current as unknown as HTMLElement | null;
    if (!node || typeof node.addEventListener !== 'function') {
      return undefined;
    }
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const box = node.getBoundingClientRect();
      const factor = Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0018));
      setView((current) =>
        clampView(zoomAbout(current, current.s * factor, event.clientX - box.left, event.clientY - box.top), sizeRef.current),
      );
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, []);

  const zoomBy = (factor: number) => {
    setView((current) => clampView(zoomAbout(current, current.s * factor, size.width / 2, size.height / 2), size));
  };

  const toScreen = (x: number, y: number) => ({ left: x * view.s + view.tx, top: y * view.s + view.ty });
  const you = toScreen(yourSpot.x, yourSpot.y);
  const statusAnchor = yourLandmark ? toScreen(yourLandmark.x, yourLandmark.y) : you;
  const viewBox = `${-view.tx / view.s} ${-view.ty / view.s} ${size.width / view.s} ${size.height / view.s}`;

  return (
    <GestureDetector gesture={gesture}>
      <View ref={surface} style={styles.surface} onLayout={onLayout} collapsable={false}>
        {size.width > 0 ? (
          <>
            <Svg width={size.width} height={size.height} viewBox={viewBox} style={StyleSheet.absoluteFill}>
              <Rect x={-WORLD} y={-WORLD} width={WORLD * 3} height={WORLD * 3} fill={colors.parchmentStrong} />
              <Rect x={0} y={0} width={WORLD} height={WORLD} fill={colors.parchment} />
              <Path d={park} fill={colors.verdant} fillOpacity={0.1} stroke={colors.verdant} strokeOpacity={0.3} strokeWidth={2} />
              <Path d={river} fill={colors.twilight} stroke={colors.twilightInk} strokeOpacity={0.3} strokeWidth={2} />
              {streets.map((d) => (
                <Path key={d} d={d} stroke={colors.border} strokeOpacity={0.55} strokeWidth={4} fill="none" />
              ))}
              {avenues.map((d) => (
                <Path key={d} d={d} stroke={colors.border} strokeWidth={15} fill="none" strokeLinecap="round" />
              ))}
              {avenues.map((d) => (
                <Path key={`${d}-fill`} d={d} stroke={colors.parchment} strokeWidth={10} fill="none" strokeLinecap="round" />
              ))}
              {people.map((person) => {
                const tone = person.status ? colors.goldCore : colors.sapphire;
                const on = person.profile.id === selectedId;
                return (
                  <Circle
                    key={person.profile.id}
                    cx={person.x}
                    cy={person.y}
                    r={person.radius}
                    fill={tone}
                    fillOpacity={on ? 0.26 : 0.14}
                    stroke={tone}
                    strokeOpacity={on ? 0.9 : 0.55}
                    strokeWidth={on ? 3 : 2}
                    strokeDasharray={on ? undefined : '7 5'}
                  />
                );
              })}
              {showYou ? (
                <>
                  <Circle cx={yourSpot.x} cy={yourSpot.y} r={26} fill={colors.sapphire} fillOpacity={0.14} />
                  <Circle cx={yourSpot.x} cy={yourSpot.y} r={9} fill={colors.parchment} stroke={colors.sapphire} strokeWidth={4} />
                </>
              ) : null}
            </Svg>

            {landmarks.map((landmark) => {
              const spot = toScreen(landmark.x, landmark.y);
              return (
                <View key={landmark.id} pointerEvents="none" style={[styles.landmark, { left: spot.left - 6, top: spot.top - 8 }]}>
                  <Text style={styles.landmarkStar}>✦</Text>
                  <Text style={styles.landmarkName}>{landmark.name}</Text>
                </View>
              );
            })}

            {people.map((person) => {
              const spot = toScreen(person.x, person.y);
              const on = person.profile.id === selectedId;
              const first = person.profile.name.split(' ')[0] ?? person.profile.name;
              return (
                <Pressable
                  key={person.profile.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${first}, ${person.profile.age}${person.status ? `. Status: ${person.status}` : ''}. Quick view`}
                  accessibilityState={{ selected: on }}
                  onPress={() => onSelect(person.profile.id)}
                  hitSlop={6}
                  style={[styles.pin, { left: spot.left - PIN / 2, top: spot.top - PIN / 2 }]}
                >
                  <View style={[styles.pinFrame, on ? styles.pinOn : null, person.status ? styles.pinStatus : null]}>
                    <Avatar
                      name={person.profile.name}
                      profileId={person.profile.id}
                      color={person.profile.photos[0] ?? colors.pass}
                      hidden={person.hidden}
                      size={PIN}
                    />
                  </View>
                  <Text style={styles.pinName} numberOfLines={1}>
                    {first}
                  </Text>
                  {person.status && (on || view.s >= TAG_ZOOM) ? (
                    <View style={styles.statusTag}>
                      <Text style={styles.statusText} numberOfLines={1}>
                        {person.status}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}

            {showYou && yourStatus ? (
              <View pointerEvents="none" style={[styles.yourStatus, { left: statusAnchor.left + 14, top: statusAnchor.top - 14 }]}>
                <Text style={styles.yourStatusText} numberOfLines={1}>
                  You · {yourStatus}
                </Text>
              </View>
            ) : null}

            <View style={styles.controls}>
              <Pressable accessibilityRole="button" accessibilityLabel="Zoom in" onPress={() => zoomBy(1.4)} style={styles.control}>
                <Text style={styles.controlText}>+</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Zoom out" onPress={() => zoomBy(1 / 1.4)} style={styles.control}>
                <Text style={styles.controlText}>−</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Center on you"
                onPress={() => setView(centeredOn(yourSpot.x, yourSpot.y, START_ZOOM, size))}
                style={styles.control}
              >
                <View style={styles.centerDot} />
              </Pressable>
            </View>
          </>
        ) : null}
      </View>
    </GestureDetector>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
  surface: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: colors.parchmentStrong,
  },
  landmark: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  landmarkStar: {
    color: colors.gold,
    fontSize: 11,
  },
  landmarkName: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.gold,
    textTransform: 'uppercase',
  },
  pin: {
    position: 'absolute',
    alignItems: 'center',
    width: PIN,
    overflow: 'visible',
  },
  pinFrame: {
    borderWidth: 2,
    borderColor: colors.parchment,
    borderRadius: 3,
  },
  pinOn: {
    borderColor: colors.sapphire,
    transform: [{ scale: 1.15 }],
  },
  pinStatus: {
    borderColor: colors.goldCore,
  },
  pinName: {
    marginTop: 2,
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: colors.ink,
    width: 80,
    textAlign: 'center',
    textShadowColor: colors.parchment,
    textShadowRadius: 3,
  },
  statusTag: {
    position: 'absolute',
    left: PIN + 6,
    top: 6,
    maxWidth: 130,
    backgroundColor: colors.parchment,
    borderWidth: 1,
    borderColor: colors.goldCore,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 2,
  },
  statusText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 10,
    color: colors.ink,
  },
  yourStatus: {
    position: 'absolute',
    maxWidth: 170,
    backgroundColor: colors.sapphire,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 2,
  },
  yourStatusText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.onAccent,
  },
  controls: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    gap: spacing.xs,
  },
  control: {
    width: 36,
    height: 36,
    backgroundColor: colors.parchment,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlText: {
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    lineHeight: 20,
    color: colors.ink,
  },
  centerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 3,
    borderColor: colors.sapphire,
    backgroundColor: colors.parchment,
  },
  }),
);
