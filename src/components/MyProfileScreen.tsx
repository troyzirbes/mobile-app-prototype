import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { demoUser } from '../data/mockData';
import { useAppStore } from '../store/useAppStore';
import { colors, fonts, radii, spacing, type } from '../theme';
import { Avatar } from './Avatar';
import { ChoiceSquares } from './ChoiceSquares';

export function MyProfileScreen() {
  const data = useAppStore();
  const [interests, setInterests] = useState<string[]>([...demoUser.interests]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>My Profile</Text>
      <Text style={styles.lead}>
        {data.userName}, {demoUser.age}. Edits stay on this device.
      </Text>
      <View style={styles.row}>
        <Avatar name={data.userName} color={colors.coralDeep} hidden={false} size={72} sprite="ranger" />
        <Avatar name={`${data.userName} 2`} color={colors.pass} hidden={false} size={72} sprite="stargazer" palette="twilight" />
      </View>
      <Text style={styles.label}>Interests</Text>
      <ChoiceSquares
        options={[...demoUser.interests]}
        selected={interests}
        onToggle={(interest) =>
          setInterests((current) =>
            current.includes(interest) ? current.filter((item) => item !== interest) : [...current, interest],
          )
        }
      />
      <Text style={styles.label}>Profile details</Text>
      <TextInput
        value={data.profileBio}
        onChangeText={data.setProfileBio}
        multiline
        style={styles.input}
      />
      <Text style={styles.label}>Voice intro</Text>
      <Pressable accessibilityRole="button" onPress={() => data.saveVoiceIntro()} style={styles.secondary}>
        <Text style={styles.secondaryText}>{data.voiceIntroSaved ? 'Voice intro saved on this device' : 'Record'}</Text>
      </Pressable>
      <Text style={styles.label}>Safety and comfort</Text>
      <Toggle label={data.adventureEnabled ? 'Adventure is on' : 'Adventure is off'} onPress={() => data.setSafety({ adventureEnabled: !data.adventureEnabled })} />
      <Toggle label={data.locationEnabled ? 'Location is on' : 'Location is off'} onPress={() => data.setSafety({ locationEnabled: !data.locationEnabled })} />
      <View style={styles.stepper}>
        <Text style={styles.secondaryText}>Max daily likes {data.maxDailyLikes}</Text>
        <Pressable accessibilityRole="button" onPress={() => data.setSafety({ maxDailyLikes: Math.max(1, data.maxDailyLikes - 1) })} style={styles.step}>
          <Text style={styles.secondaryText}>−</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => data.setSafety({ maxDailyLikes: Math.min(20, data.maxDailyLikes + 1) })} style={styles.step}>
          <Text style={styles.secondaryText}>+</Text>
        </Pressable>
      </View>
      <Text style={styles.label}>After a like</Text>
      <View accessibilityRole="radiogroup" style={styles.segment}>
        {(
          [
            { label: 'Exploring first', on: data.likePlusExploration },
            { label: 'Direct contact', on: !data.likePlusExploration },
          ] as const
        ).map((option, index) => (
          <Pressable
            key={option.label}
            accessibilityRole="radio"
            accessibilityState={{ checked: option.on }}
            onPress={() => data.setSafety({ likePlusExploration: index === 0 })}
            style={[styles.segmentItem, option.on ? styles.segmentOn : null]}
          >
            <Text style={[styles.secondaryText, option.on ? styles.segmentTextOn : null]}>{option.label}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.help}>
        {data.likePlusExploration
          ? 'You both land in Exploring. Messaging opens only when you Allow.'
          : 'A like or a like back opens a chat right away, if your chat cap has room.'}
      </Text>
      <Toggle label={data.blindAudition ? 'Speed Running is hiding photos' : 'Speed Running is off'} onPress={() => data.toggleBlindAudition()} />
      <Toggle label={data.isIncognito ? 'Incognito is on' : 'Incognito is off'} onPress={() => data.toggleIncognito()} />
      <Toggle
        label={data.attentionGate.enabled ? `Chat cap ${data.attentionGate.maxActiveChats} is on` : 'Chat cap is off'}
        onPress={() => data.setAttentionGate({ enabled: !data.attentionGate.enabled })}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => data.setAttentionGate({ maxActiveChats: data.attentionGate.maxActiveChats === 2 ? 1 : 2 })}
        style={styles.secondary}
      >
        <Text style={styles.secondaryText}>Cap {data.attentionGate.maxActiveChats === 2 ? 1 : 2}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => data.setSafety({ accountPaused: !data.accountPaused })} style={styles.danger}>
        <Text style={styles.dangerText}>{data.accountPaused ? 'Resume discovery' : 'Pause account'}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => data.resetDemo()} style={styles.danger}>
        <Text style={styles.dangerText}>Delete account</Text>
      </Pressable>
      <Text style={styles.help}>Delete clears this device and returns to the intro. There is no account on a server.</Text>
    </ScrollView>
  );
}

function Toggle({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.secondary}>
      <Text style={styles.secondaryText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  title: {
    fontFamily: fonts.display,
    color: colors.ink,
    fontSize: 28,
  },
  lead: {
    fontFamily: fonts.body,
    color: colors.muted,
    lineHeight: 20,
  },
  label: {
    ...type.label,
    color: colors.gold,
    marginTop: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  input: {
    fontFamily: fonts.body,
    minHeight: 96,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    borderRadius: radii.stamp,
    padding: spacing.lg,
    color: colors.ink,
    fontSize: 16,
    lineHeight: 22,
    userSelect: 'text',
  },
  secondary: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    borderRadius: radii.button,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  secondaryText: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
  },
  segment: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.button,
    overflow: 'hidden',
  },
  segmentItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    backgroundColor: colors.card,
  },
  segmentOn: {
    backgroundColor: colors.sapphire,
  },
  segmentTextOn: {
    color: colors.parchment,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  step: {
    width: 36,
    height: 36,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
  },
  danger: {
    backgroundColor: colors.passStamp,
    borderRadius: radii.button,
    alignItems: 'center',
    padding: spacing.md,
  },
  dangerText: {
    fontFamily: fonts.bodyBold,
    color: colors.white,
  },
  help: {
    fontFamily: fonts.body,
    color: colors.muted,
    lineHeight: 20,
  },
});
