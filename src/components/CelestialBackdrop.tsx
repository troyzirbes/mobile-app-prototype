import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { useTheme } from '../useTheme';

const GRID = 56;

function seeded(index: number): number {
  const raw = Math.sin(index * 91.7 + 13.1) * 43758.5453;
  return raw - Math.floor(raw);
}

// The portfolio's page wash: a sky-to-parchment gradient, a faint drafting grid, and scattered gold stars.
export function CelestialBackdrop() {
  const { colors } = useTheme();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((current) => (current.width === width && current.height === height ? current : { width, height }));
  };
  const { width, height } = size;
  const columns = Math.ceil(width / GRID);
  const rows = Math.ceil(height / GRID);
  const stars = Array.from({ length: 26 }, (_, index) => ({
    x: seeded(index) * width,
    y: seeded(index + 40) * height,
    r: 0.7 + seeded(index + 80) * 1.1,
  }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" onLayout={onLayout}>
      <LinearGradient
        colors={[colors.washSky, colors.washParchment, colors.washTwilight]}
        locations={[0, 0.55, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {width > 0 ? (
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          {Array.from({ length: columns }, (_, index) => (
            <Line key={`c${index}`} x1={index * GRID} y1={0} x2={index * GRID} y2={height} stroke={colors.gold} strokeOpacity={0.05} />
          ))}
          {Array.from({ length: rows }, (_, index) => (
            <Line key={`r${index}`} x1={0} y1={index * GRID} x2={width} y2={index * GRID} stroke={colors.gold} strokeOpacity={0.05} />
          ))}
          {stars.map((star, index) => (
            <Circle key={index} cx={star.x} cy={star.y} r={star.r} fill={colors.gold} fillOpacity={0.35} />
          ))}
          <Path
            d={`M ${width - 70} 40 l 6 14 l 14 6 l -14 6 l -6 14 l -6 -14 l -14 -6 l 14 -6 Z`}
            fill={colors.gold}
            fillOpacity={0.12}
          />
        </Svg>
      ) : null}
    </View>
  );
}
