import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { useAppStore } from '../store/useAppStore';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { AccessibilityChoices } from './AccessibilityChoices';
import { SettingChoice } from './SettingChoice';
import { SketchButton } from './SketchButton';
import { SketchFrame } from './SketchFrame';

const included = [
  'Five ways to look: Aesthetic, Commonalities, Activities, Adventure, and Location.',
  'You hold up to 10 charisma, and 1 comes back every 30 minutes. A like costs 1, an intro note costs 3, and liking someone back is free.',
  'Exploring comes before a chat: speed questions, a mini game, voice notes, and a co-op scene.',
  'Allow opens a conversation. Disallow sets you both back to strangers.',
  'Speed Running, an Invisibility Potion, and a once-a-day authenticity check.',
];

const leftOut = [
  'Registration, login, and SMS.',
  'Real people, and anything sent off this device.',
  'Payments, photo upload, and a live map.',
];

// A small constellation: the five search styles as stars on one path.
const stars: Array<[number, number, number]> = [
  [18, 58, 3],
  [74, 22, 4.5],
  [140, 46, 3],
  [196, 14, 3.5],
  [262, 52, 5],
];

function Constellation() {
  const { colors } = useTheme();
  return (
    <Svg width="100%" height={72} viewBox="0 0 280 72" preserveAspectRatio="xMidYMid meet">
      {stars.slice(1).map(([x, y], index) => {
        const from = stars[index];
        return from ? (
          <Line key={index} x1={from[0]} y1={from[1]} x2={x} y2={y} stroke={colors.gold} strokeOpacity={0.55} strokeWidth={1} />
        ) : null;
      })}
      {stars.map(([x, y, r], index) => (
        <Circle key={index} cx={x} cy={y} r={r + 3} fill={colors.goldLight} fillOpacity={0.25} />
      ))}
      {stars.map(([x, y, r], index) => (
        <Circle key={`c${index}`} cx={x} cy={y} r={r} fill={colors.goldCore} />
      ))}
    </Svg>
  );
}

function Item({ text }: { text: string }) {
  const { type } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.item}>
      <Text style={styles.bullet}>✦</Text>
      <Text style={[type.body, styles.itemText]}>{text}</Text>
    </View>
  );
}

export function IntroScreen() {
  const { colors, type } = useTheme();
  const styles = useStyles();
  const goTo = useAppStore((state) => state.goTo);
  const savedName = useAppStore((state) => state.userName);
  const setUserName = useAppStore((state) => state.setUserName);
  const locationEnabled = useAppStore((state) => state.locationEnabled);
  const setSafety = useAppStore((state) => state.setSafety);
  const [name, setName] = useState(savedName);
  const [showError, setShowError] = useState(false);
  const missing = name.trim().length === 0;

  const start = () => {
    if (missing) {
      setShowError(true);
      return;
    }
    setUserName(name);
    goTo('Home');
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={[type.label, styles.gold]}>Case study companion</Text>
      <Text style={styles.title}>A demo dating app to complement the case study</Text>
      <Text style={type.bodySoft}>Paid features are unlocked. There is no account to create, just tell us what to call you.</Text>
      <Constellation />
      <View style={styles.comfort}>
        <Text style={[type.label, styles.gold]}>Comfort & safety first</Text>
        <Text style={type.bodySoft}>Set these before anything else. You can change them any time on My Profile.</Text>
        <AccessibilityChoices />
        <SettingChoice
          label="Location"
          options={[
            { label: 'Off', value: false },
            { label: 'On', value: true },
          ]}
          value={locationEnabled}
          onChange={(next) => setSafety({ locationEnabled: next })}
          description={
            locationEnabled
              ? 'You show on the map as an approximate area, never an exact spot.'
              : 'Nobody sees you on the map, and the map stays hidden for you too.'
          }
        />
        <Text style={type.bodySoft}>Speed Running, the Invisibility Potion, and Pacing are on My Profile too.</Text>
      </View>
      <SketchFrame fill={colors.card} gilded style={styles.stretch}>
        <Text style={[type.label, styles.listLabel]}>What it supports</Text>
        <View style={styles.stack}>
          {included.map((item) => (
            <Item key={item} text={item} />
          ))}
        </View>
      </SketchFrame>
      <View style={styles.leftOut}>
        <Text style={[type.label, styles.listLabel]}>Left out of this demo</Text>
        {leftOut.map((item) => (
          <Text key={item} style={type.bodySoft}>
            {item}
          </Text>
        ))}
      </View>
      <View style={styles.field}>
        <Text nativeID="name-label" style={[type.label, styles.gold]}>
          Your name <Text style={styles.required}>(required)</Text>
        </Text>
        <TextInput
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (text.trim()) {
              setShowError(false);
            }
          }}
          onSubmitEditing={start}
          placeholder="What should people call you?"
          placeholderTextColor={colors.inkSoft}
          autoCapitalize="words"
          autoComplete="given-name"
          maxLength={24}
          returnKeyType="go"
          accessibilityLabel="Your name, required"
          accessibilityLabelledBy="name-label"
          aria-invalid={showError && missing}
          style={[styles.input, showError && missing ? styles.inputError : null]}
        />
        {showError && missing ? (
          <Text accessibilityRole="alert" style={styles.error}>
            Enter your name to start the demo.
          </Text>
        ) : null}
      </View>
      <SketchButton label="Let's go!" block onPress={start} />
    </ScrollView>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
  comfort: {
    alignSelf: 'stretch',
    gap: spacing.md,
  },
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  gold: {
    color: colors.gold,
  },
  title: {
    ...type.title,
    fontSize: 32,
    lineHeight: 38,
  },
  stretch: {
    alignSelf: 'stretch',
  },
  listLabel: {
    marginBottom: spacing.md,
  },
  stack: {
    gap: spacing.md,
  },
  item: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  bullet: {
    color: colors.gold,
    fontSize: 12,
    lineHeight: 22,
  },
  itemText: {
    flex: 1,
  },
  field: {
    gap: spacing.sm,
  },
  required: {
    color: colors.inkSoft,
  },
  input: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.parchment,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  inputError: {
    borderColor: colors.ember,
    borderWidth: 1.5,
  },
  error: {
    fontFamily: fonts.bodyMedium,
    color: colors.emberDeep,
    fontSize: 13,
  },
  leftOut: {
    gap: spacing.xs,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderLeftWidth: 1,
    borderLeftColor: colors.hairline,
    marginBottom: spacing.sm,
  },
  }),
);
