import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { stagePrivateLine } from '../store/privateLine';
import { fonts, radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { StagedPlayer } from './StagedPlayer';

type Props = {
  theirName: string;
  // The relay number this line would get.
  number: string;
  onTurnOn: () => void;
  onClose: () => void;
};

const points = [
  'Text and call from your own phone through a number made just for the two of you. Neither of you sees the other’s real number.',
  'Every text is kept on both phones and in your Spark chat, so nobody can quietly rewrite the conversation.',
  'It opens only when you both turn it on. Either of you can end it, and blocking ends it too: the number stops working.',
];

// Spark+ private line (number masking). The demo sends no texts, so turning it on plays a short staged script.
export function PrivateLineSheet({ theirName, number, onTurnOn, onClose }: Props) {
  const { type } = useTheme();
  const styles = useStyles();
  const [playing, setPlaying] = useState(false);
  const beats = useMemo(() => stagePrivateLine(theirName, number), [theirName, number]);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet} accessibilityViewIsModal>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.kickerRow}>
              <Text style={[type.label, styles.kicker]}>Private line</Text>
              <Text style={styles.plus}>Spark+ · unlocked in this demo</Text>
            </View>
            <Text style={type.heading} accessibilityRole="header">
              Text {theirName} without sharing your number
            </Text>
            {playing ? (
              <StagedPlayer
                beats={beats}
                theirName={theirName}
                intro="This plays itself so you can see how it works. No real texts are sent in this demo."
                doneLabel="Keep the line on"
                onDone={onTurnOn}
              />
            ) : (
              <>
                <View style={styles.points}>
                  {points.map((point) => (
                    <Text key={point} style={styles.point}>
                      ✦ {point}
                    </Text>
                  ))}
                </View>
                <Text style={type.bodySoft}>Chatting in Spark is always free and never shows your number either.</Text>
                <Pressable accessibilityRole="button" onPress={() => setPlaying(true)} style={styles.primary}>
                  <Text style={styles.primaryText}>Turn on the line</Text>
                </Pressable>
              </>
            )}
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.quiet}>
              <Text style={styles.quietText}>Not now</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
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
      width: '100%',
      maxWidth: 440,
      maxHeight: '90%',
      alignSelf: 'center',
    },
    content: {
      padding: spacing.lg,
      gap: spacing.md,
    },
    kickerRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    kicker: {
      color: colors.gold,
    },
    plus: {
      fontFamily: fonts.mono,
      fontSize: 10,
      textTransform: 'uppercase',
      color: colors.sapphire,
    },
    points: {
      gap: spacing.sm,
    },
    point: {
      fontFamily: fonts.body,
      fontSize: 15,
      lineHeight: 21,
      color: colors.ink,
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
    quiet: {
      alignSelf: 'flex-start',
      paddingVertical: spacing.xs,
    },
    quietText: {
      fontFamily: fonts.bodyBold,
      color: colors.sapphire,
    },
  }),
);
