import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { demoUser } from '../data/mockData';
import { useAppStore } from '../store/useAppStore';
import { colors, fonts, radii, spacing } from '../theme';
import { Avatar } from './Avatar';
import { ChoiceSquares } from './ChoiceSquares';
import { SettingChoice } from './SettingChoice';
import { SettingGroup } from './SettingGroup';
import { SettingSection } from './SettingSection';

const onOff = [
  { label: 'Off', value: false },
  { label: 'On', value: true },
];

// Wireframe 9: your profile up top, then Safety & Security in the wireframe's groups.
// Every setting is a labeled choice with one line that says what the current pick means.
export function MyProfileScreen() {
  const data = useAppStore();
  const [interests, setInterests] = useState<string[]>([...demoUser.interests]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const cap = data.attentionGate.enabled ? data.attentionGate.maxActiveChats : 0;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>My Profile</Text>
      <Text style={styles.lead}>
        {data.userName}, {demoUser.age}. Everything here stays on this device.
      </Text>

      <SettingSection title="Profile">
        <View style={styles.block}>
          <Text style={styles.itemLabel}>Photos</Text>
          <View style={styles.photos}>
            <Avatar name={data.userName} color={colors.coralDeep} hidden={false} size={84} sprite="ranger" />
            <Avatar name={`${data.userName} 2`} color={colors.pass} hidden={false} size={84} sprite="stargazer" palette="twilight" />
            <View style={styles.emptyPhoto}>
              <Text style={styles.emptyPlus}>+</Text>
            </View>
          </View>
          <Text style={styles.description}>Two of three slots used. Uploading isn't part of this demo.</Text>
        </View>

        <View style={styles.block}>
          <Text style={styles.itemLabel}>Interests</Text>
          <ChoiceSquares
            options={[...demoUser.interests]}
            selected={interests}
            onToggle={(interest) =>
              setInterests((current) =>
                current.includes(interest) ? current.filter((item) => item !== interest) : [...current, interest],
              )
            }
          />
          <Text style={styles.description}>
            {interests.length > 0 ? `Commonalities matches you on ${interests.length} of these.` : 'Pick at least one so Commonalities has something to match.'}
          </Text>
        </View>

        <View style={styles.block}>
          <Text style={styles.itemLabel}>Profile details</Text>
          <TextInput
            value={data.profileBio}
            onChangeText={data.setProfileBio}
            multiline
            accessibilityLabel="Profile details"
            placeholder="A line or two about you"
            placeholderTextColor={colors.muted}
            style={styles.input}
          />
          <Text style={styles.description}>This is the headline people read on your profile.</Text>
        </View>

        <View style={styles.block}>
          <Text style={styles.itemLabel}>Voice intro</Text>
          <Pressable accessibilityRole="button" onPress={() => data.saveVoiceIntro()} style={styles.secondary}>
            <Text style={styles.secondaryText}>{data.voiceIntroSaved ? 'Record again' : 'Record'}</Text>
          </Pressable>
          <Text style={styles.description}>
            {data.voiceIntroSaved
              ? 'Saved on this device. With Speed Running on, people hear this before they see you.'
              : 'Not recorded yet. A voice intro lets people hear you before they see you.'}
          </Text>
        </View>
      </SettingSection>

      <SettingSection title="Safety & Security">
        <SettingGroup title="Mode opt-in">
          <SettingChoice
            label="Adventure"
            options={onOff}
            value={data.adventureEnabled}
            onChange={(adventureEnabled) => data.setSafety({ adventureEnabled })}
            description={
              data.adventureEnabled
                ? 'The wildcard search style is open: prompts and games with people you might not pick.'
                : 'The wildcard search style is closed. You can turn it on any time.'
            }
          />
          <SettingChoice
            label="Location"
            options={onOff}
            value={data.locationEnabled}
            onChange={(locationEnabled) => data.setSafety({ locationEnabled })}
            description={
              data.locationEnabled
                ? 'You show on the map as an approximate area, never an exact spot.'
                : 'Nobody sees you on the map, and the map stays hidden for you too.'
            }
          />
        </SettingGroup>

        <SettingGroup title="Like fatigue">
          <View style={styles.block}>
            <Text style={styles.itemLabel}>Max daily likes</Text>
            <View style={styles.stepper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fewer daily likes"
                onPress={() => data.setSafety({ maxDailyLikes: Math.max(1, data.maxDailyLikes - 1) })}
                style={styles.step}
              >
                <Text style={styles.stepText}>−</Text>
              </Pressable>
              <Text style={styles.count}>{data.maxDailyLikes}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="More daily likes"
                onPress={() => data.setSafety({ maxDailyLikes: Math.min(20, data.maxDailyLikes + 1) })}
                style={styles.step}
              >
                <Text style={styles.stepText}>+</Text>
              </Pressable>
            </View>
            <Text style={styles.description}>
              You can send up to {data.maxDailyLikes} {data.maxDailyLikes === 1 ? 'like' : 'likes'} a day, so each one means something.
            </Text>
          </View>
        </SettingGroup>

        <SettingGroup title="Comfort">
          <SettingChoice
            label="After a like"
            options={[
              { label: 'Exploring first', value: true },
              { label: 'Direct contact', value: false },
            ]}
            value={data.likePlusExploration}
            onChange={(likePlusExploration) => data.setSafety({ likePlusExploration })}
            description={
              data.likePlusExploration
                ? 'You both land in Exploring. Messaging opens only when you Allow.'
                : 'A like or a like back opens a chat right away, if your chat cap has room.'
            }
          />
          <SettingChoice
            label="Chat cap"
            options={[
              { label: 'Off', value: 0 },
              { label: '1 chat', value: 1 },
              { label: '2 chats', value: 2 },
            ]}
            value={cap}
            onChange={(next) => data.setAttentionGate(next === 0 ? { enabled: false } : { enabled: true, maxActiveChats: next })}
            description={
              cap === 0
                ? 'No limit on open chats.'
                : `At most ${cap} open ${cap === 1 ? 'chat' : 'chats'}. When it's full, you go invisible to focus on the chats you have.`
            }
          />
        </SettingGroup>

        <SettingGroup title="Privacy">
          <SettingChoice
            label="Speed Running"
            options={onOff}
            value={data.blindAudition}
            onChange={(blindAudition) => data.setSafety({ blindAudition })}
            description={
              data.blindAudition
                ? 'Photos stay hidden until you play a voice note or finish a co-op scene with that person.'
                : 'Photos show right away.'
            }
          />
          <SettingChoice
            label="Visibility"
            options={[
              { label: 'Visible', value: false },
              { label: 'Invisible', value: true },
            ]}
            value={data.isIncognito}
            onChange={(isIncognito) => {
              if (isIncognito !== data.isIncognito) {
                data.toggleIncognito();
              }
            }}
            description={
              data.isIncognito
                ? "Nobody can find you, and you can't search for anyone. Likes, Exploring, and chats you already have still work."
                : 'People can find you, and you can search for them.'
            }
          />
        </SettingGroup>
      </SettingSection>

      <SettingSection title="Account">
        <SettingChoice
          label="Discovery"
          options={[
            { label: 'Active', value: false },
            { label: 'Paused', value: true },
          ]}
          value={data.accountPaused}
          onChange={(accountPaused) => data.setSafety({ accountPaused })}
          description={
            data.accountPaused
              ? 'Paused: no new likes go out, and nobody new finds you. Chats stay open.'
              : 'Active: you can like people and be found.'
          }
        />
        <View style={styles.block}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (confirmDelete) {
                data.resetDemo();
              } else {
                setConfirmDelete(true);
              }
            }}
            style={styles.danger}
          >
            <Text style={styles.dangerText}>{confirmDelete ? 'Tap again to delete everything' : 'Delete account'}</Text>
          </Pressable>
          {confirmDelete ? (
            <Pressable accessibilityRole="button" onPress={() => setConfirmDelete(false)} style={styles.cancel}>
              <Text style={styles.secondaryText}>Keep my account</Text>
            </Pressable>
          ) : null}
          <Text style={styles.description}>Clears this device and returns to the intro. There is no account on a server.</Text>
        </View>
      </SettingSection>
    </ScrollView>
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
  block: {
    gap: spacing.xs,
  },
  itemLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    color: colors.ink,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
  photos: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: 2,
  },
  emptyPhoto: {
    width: 84,
    height: 84,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
    borderRadius: radii.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyPlus: {
    fontFamily: fonts.body,
    fontSize: 24,
    color: colors.muted,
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
    textAlignVertical: 'top',
    userSelect: 'text',
  },
  secondary: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    borderRadius: radii.button,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  secondaryText: {
    fontFamily: fonts.bodyBold,
    color: colors.ink,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.button,
    backgroundColor: colors.card,
    marginTop: 2,
  },
  step: {
    width: 48,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    color: colors.ink,
  },
  count: {
    fontFamily: fonts.display,
    fontSize: 20,
    color: colors.ink,
    minWidth: 40,
    textAlign: 'center',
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
  cancel: {
    alignItems: 'center',
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.button,
  },
});
