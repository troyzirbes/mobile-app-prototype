import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { searchTrackMeta } from '../navigation/tracks';
import type { SearchTrack } from '../types/demo';
import { fonts } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { WheelIcon, sparklePath } from './WheelIcon';

// A half astrolabe rising from the bottom of Home. The search styles sit on its middle ring.
const NODE = 52;
// Node angles, left to right, in degrees above the horizon, spread evenly between 150 and 30.
const COUNT = searchTrackMeta.length;
const ANGLES = searchTrackMeta.map((_, index) => (COUNT === 1 ? 90 : 150 - (index * 120) / (COUNT - 1)));
const MAX_WIDTH = 380;

type Props = {
  track: SearchTrack;
  onPick: (track: SearchTrack) => void;
};

function polar(cx: number, cy: number, r: number, degrees: number) {
  const rad = (degrees * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy - r * Math.sin(rad) };
}

function arc(cx: number, cy: number, r: number) {
  return `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
}

export function AstrolabeDial({ track, onPick }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [width, setWidth] = useState(0);

  const w = Math.min(width, MAX_WIDTH);
  const cx = w / 2;
  // The node ring; everything else is drawn from it.
  const r = w * 0.38;
  const outer = r + w * 0.1;
  const h = outer + 6;
  const cy = h;

  const ticks = Array.from({ length: 37 }, (_, i) => i * 5);
  const flourishes = [165, 135, 105, 75, 45, 15];

  return (
    <View style={styles.wrap} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {w > 0 ? (
        <View style={{ width: w, height: h }}>
          <Svg width={w} height={h} pointerEvents="none">
            <Path d={arc(cx, cy, outer)} fill="none" stroke={colors.gold} strokeWidth={1} strokeOpacity={0.7} />
            <Path d={arc(cx, cy, outer - 5)} fill="none" stroke={colors.sapphireDeep} strokeWidth={2} />
            {ticks.map((deg) => {
              const a = polar(cx, cy, outer - 5, deg);
              const b = polar(cx, cy, outer - (deg % 15 === 0 ? 14 : 10), deg);
              return <Line key={`t${deg}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={colors.gold} strokeWidth={0.75} strokeOpacity={0.7} />;
            })}
            <Path d={arc(cx, cy, r + 12)} fill="none" stroke={colors.gold} strokeWidth={0.75} strokeOpacity={0.8} />
            <Path d={arc(cx, cy, r)} fill="none" stroke={colors.sapphireDeep} strokeWidth={1.2} strokeOpacity={0.85} />
            <Path d={arc(cx, cy, r - 12)} fill="none" stroke={colors.gold} strokeWidth={0.75} strokeOpacity={0.8} />
            <Path d={arc(cx, cy, r * 0.62)} fill="none" stroke={colors.gold} strokeWidth={0.75} strokeOpacity={0.55} />
            <Path d={arc(cx, cy, r * 0.62 - 8)} fill="none" stroke={colors.gold} strokeWidth={0.75} strokeOpacity={0.35} strokeDasharray="2 5" />
            {[180, 150, 120, 90, 60, 30, 0].map((deg) => {
              const a = polar(cx, cy, r * 0.62 - 8, deg);
              const b = polar(cx, cy, r * 0.62 + 6, deg);
              return <Line key={`s${deg}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={colors.gold} strokeWidth={0.75} strokeOpacity={0.6} />;
            })}
            {flourishes.map((deg) => {
              const p = polar(cx, cy, r + (outer - 14 - r) / 2 + 4, deg);
              const q = polar(cx, cy, r + 20, deg + 7);
              return (
                <Path
                  key={`f${deg}`}
                  d={`${sparklePath(p.x, p.y, 5)} M ${p.x} ${p.y} L ${q.x} ${q.y}`}
                  fill={colors.sapphireDeep}
                  stroke={colors.sapphireDeep}
                  strokeWidth={0.6}
                  strokeOpacity={0.6}
                />
              );
            })}
          </Svg>
          {searchTrackMeta.map((item, index) => {
            const p = polar(cx, cy, r, ANGLES[index] ?? 90);
            const picked = item.id === track;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={item.id}
                accessibilityState={{ selected: picked }}
                onPress={() => onPick(item.id)}
                hitSlop={6}
                style={[styles.node, { left: p.x - NODE / 2, top: p.y - NODE / 2 }]}
              >
                <Svg width={NODE + 24} height={NODE + 24} style={styles.halo} pointerEvents="none">
                  {picked ? (
                    <>
                      <Circle cx={(NODE + 24) / 2} cy={(NODE + 24) / 2} r={NODE / 2 + 11} fill={colors.goldLight} fillOpacity={0.22} />
                      <Circle cx={(NODE + 24) / 2} cy={(NODE + 24) / 2} r={NODE / 2 + 5} fill={colors.goldLight} fillOpacity={0.4} />
                    </>
                  ) : null}
                  <Circle
                    cx={(NODE + 24) / 2}
                    cy={(NODE + 24) / 2}
                    r={NODE / 2 - 1}
                    fill={colors.parchment}
                    stroke={picked ? colors.goldCore : colors.gold}
                    strokeWidth={picked ? 2 : 1}
                  />
                </Svg>
                <View style={styles.icon} pointerEvents="none">
                  <WheelIcon track={item.id} size={36} />
                </View>
                <Text style={[styles.name, picked ? styles.namePicked : null]}>{item.id}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    wrap: {
      alignSelf: 'stretch',
      alignItems: 'center',
    },
    node: {
      position: 'absolute',
      width: NODE,
      height: NODE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    icon: {
      position: 'relative',
      zIndex: 1,
    },
    halo: {
      position: 'absolute',
      left: -12,
      top: -12,
    },
    // The style's name under its node, so nobody has to tap to learn what each one is.
    name: {
      fontFamily: fonts.bodyBold,
      fontSize: 11,
      lineHeight: 13,
      position: 'absolute',
      top: NODE + 5,
      left: -18,
      right: -18,
      textAlign: 'center',
      color: colors.ink,
    },
    namePicked: {
      color: colors.sapphireDeep,
    },
  }),
);
