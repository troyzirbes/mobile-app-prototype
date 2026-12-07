import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { MockProfile } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { VoiceNotes } from './VoiceNotes';

type Props = {
  profile: MockProfile;
  onFinish: () => void;
};

type Recording = 'idle' | 'recording' | 'sent';

// Voice Q&A: listen to their voice notes, then answer one out loud.
// Recording is simulated: nothing is captured or sent.
export function VoiceQA({ profile, onFinish }: Props) {
  const styles = useStyles();
  const firstName = profile.name.split(' ')[0] ?? profile.name;
  const [heard, setHeard] = useState(false);
  const [recording, setRecording] = useState<Recording>('idle');
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (recording !== 'recording') {
      return undefined;
    }
    setSeconds(0);
    const timer = setInterval(() => setSeconds((value) => Math.min(value + 1, 60)), 1000);
    return () => clearInterval(timer);
  }, [recording]);

  return (
    <View style={styles.card}>
      <Text style={styles.step}>1 · Listen</Text>
      <Text style={styles.body}>{firstName} left these for you.</Text>
      <VoiceNotes prompts={profile.audioPrompts} onHeard={() => setHeard(true)} />

      <Text style={styles.step}>2 · Answer back</Text>
      <Text style={styles.body}>
        {recording === 'sent'
          ? `Sent to ${firstName}. In this demo, nothing was recorded.`
          : `Answer one of ${firstName}'s prompts out loud.`}
      </Text>
      {recording !== 'sent' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={recording === 'recording' ? 'Stop and send' : 'Record an answer'}
          disabled={!heard}
          onPress={() => setRecording(recording === 'recording' ? 'sent' : 'recording')}
          style={[styles.record, recording === 'recording' ? styles.recording : null, !heard ? styles.disabled : null]}
        >
          <Text style={styles.recordText}>
            {recording === 'recording' ? `● Recording ${seconds}s · tap to send` : 'Record an answer'}
          </Text>
        </Pressable>
      ) : null}
      {!heard ? <Text style={styles.hint}>Play one of {firstName}'s notes first.</Text> : null}

      <Pressable
        accessibilityRole="button"
        disabled={recording !== 'sent'}
        onPress={onFinish}
        style={[styles.primary, recording !== 'sent' ? styles.disabled : null]}
      >
        <Text style={styles.primaryText}>What do you think? →</Text>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    card: {
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.card,
      borderRadius: radii.card,
      padding: spacing.lg,
      gap: spacing.md,
    },
    step: {
      fontFamily: fonts.mono,
      fontSize: 11,
      color: colors.muted,
      textTransform: 'uppercase',
    },
    body: {
      fontFamily: fonts.body,
      fontSize: 15,
      lineHeight: 22,
      color: colors.ink,
    },
    hint: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.muted,
    },
    record: {
      alignSelf: 'flex-start',
      borderWidth: 1,
      borderColor: colors.sapphire,
      borderRadius: radii.button,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
    },
    recording: {
      borderColor: colors.ember,
    },
    recordText: {
      fontFamily: fonts.bodyBold,
      color: colors.ink,
    },
    disabled: {
      opacity: 0.45,
    },
    primary: {
      alignSelf: 'flex-start',
      backgroundColor: colors.verdant,
      borderRadius: radii.button,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
    },
    primaryText: {
      fontFamily: fonts.bodyBold,
      color: colors.onAccent,
    },
  }),
);
