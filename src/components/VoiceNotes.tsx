import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { AudioPrompt } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

type Props = {
  prompts: AudioPrompt[];
  // Whose voice notes these are, for the pop-up.
  name: string;
  onHeard: () => void;
};

// Voice notes on a profile. The demo records and plays nothing, so tapping one opens a short
// pop-up saying what would play there. It still counts as heard (Speed Running reveals photos).
export function VoiceNotes({ prompts, name, onHeard }: Props) {
  const { type } = useTheme();
  const styles = useStyles();
  const [open, setOpen] = useState<AudioPrompt | null>(null);
  return (
    <View style={styles.list}>
      {prompts.map((prompt) => (
        <Pressable
          key={prompt.promptText}
          accessibilityRole="button"
          accessibilityLabel={`Voice note: ${prompt.promptText}`}
          onPress={() => {
            setOpen(prompt);
            onHeard();
          }}
          style={styles.row}
        >
          <Text style={styles.play}>Play</Text>
          <Text style={styles.prompt}>{prompt.promptText}</Text>
        </Pressable>
      ))}
      {open ? (
        <Modal visible transparent animationType="fade" onRequestClose={() => setOpen(null)}>
          <View style={styles.backdrop}>
            <View style={styles.sheet} accessibilityRole="alert">
              <Text style={[type.label, styles.kicker]}>Voice note</Text>
              <Text style={type.heading}>“{open.promptText}”</Text>
              <Text style={type.bodySoft}>
                This is where {name}'s recorded answer would play, in their own voice. Nothing is recorded in this
                demo, so there's nothing to hear.
              </Text>
              <Pressable accessibilityRole="button" onPress={() => setOpen(null)} style={styles.primary}>
                <Text style={styles.primaryText}>Got it</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    list: {
      gap: spacing.sm,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: colors.chip,
      borderRadius: radii.stamp,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    play: {
      fontFamily: fonts.bodyBold,
      color: colors.coralDeep,
      fontSize: 13,
    },
    prompt: {
      fontFamily: fonts.body,
      flex: 1,
      color: colors.ink,
      fontSize: 14,
    },
    backdrop: {
      flex: 1,
      backgroundColor: colors.scrim,
      justifyContent: 'center',
      padding: spacing.lg,
    },
    sheet: {
      backgroundColor: colors.parchment,
      borderTopWidth: 2,
      borderTopColor: colors.gold,
      borderRadius: radii.card,
      padding: spacing.lg,
      gap: spacing.md,
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
    },
    kicker: {
      color: colors.gold,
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
