import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { useAppStore } from '../store/useAppStore';
import { fonts, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { AccessibilityChoices } from './AccessibilityChoices';
import { SketchButton } from './SketchButton';
import { SketchFrame } from './SketchFrame';

// The whole app in three steps, in the order a visitor meets them.
const steps: Array<{ name: string; text: string }> = [
  {
    name: 'Find',
    text: 'Four ways to look: Make a Scene, Common Ground, Adventure, and Location. Browsing is free. A like costs 1 charisma; you start with 8 of 10, and 1 comes back every 30 minutes.',
  },
  {
    name: 'Explore',
    text: 'When the interest is mutual, you do a short activity together before any chat: quick questions, voice notes, or a co-op board.',
  },
  {
    name: 'Connect',
    text: 'If it feels right, say what you want (Chat, Dates, or IRL Friends) and a chat opens. If not, you part ways as strangers.',
  },
];

const leftOut = [
  'Registration, login, and SMS.',
  'Real people, and anything sent off this device.',
  'Payments, photo upload, and a live map.',
];

// A small constellation of stars on one path.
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

function Step({ index, name, text }: { index: number; name: string; text: string }) {
  const { type } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.item}>
      <Text style={styles.stepNumber}>{index + 1}</Text>
      <View style={styles.itemText}>
        <Text style={styles.stepName}>{name}</Text>
        <Text style={type.body}>{text}</Text>
      </View>
    </View>
  );
}

export function IntroScreen() {
  const { colors, type } = useTheme();
  const styles = useStyles();
  const goTo = useAppStore((state) => state.goTo);
  const savedName = useAppStore((state) => state.userName);
  const setUserName = useAppStore((state) => state.setUserName);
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
      <Text style={styles.title}>A dating app where attention is scarce</Text>
      <Text style={type.bodySoft}>
        A like costs something here, so each one means something. What you get back matches what you put in.
      </Text>
      <Constellation />
      <View style={styles.comfort}>
        <Text style={type.bodySoft}>Set these before anything else. You can change them any time on My Profile.</Text>
        <AccessibilityChoices showMotion={false} />
      </View>
      <SketchFrame fill={colors.card} gilded style={styles.stretch}>
        <Text style={[type.label, styles.listLabel]}>How it works</Text>
        <View style={styles.stack}>
          {steps.map((step, index) => (
            <Step key={step.name} index={index} name={step.name} text={step.text} />
          ))}
        </View>
      </SketchFrame>
      <Text style={type.bodySoft}>
        This is a demo. Everyone in it is made up, people like you back right away, and the activities play themselves
        out, so you can see every step. Nothing leaves this device.
      </Text>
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
      <View style={styles.leftOut}>
        <Text style={[type.label, styles.listLabel]}>Left out of this demo</Text>
        {leftOut.map((item) => (
          <Text key={item} style={type.bodySoft}>
            {item}
          </Text>
        ))}
      </View>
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
  stepNumber: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 26,
    color: colors.gold,
    width: 20,
  },
  stepName: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
  },
  itemText: {
    flex: 1,
    gap: 2,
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
    marginTop: spacing.md,
  },
  }),
);
