import { Pressable, StyleSheet, Text, View } from 'react-native';
import { limitedUntil, offeredSettings } from '../store/scenes';
import { radii, spacing } from '../theme';
import { makeStyles } from '../useTheme';

type Props = {
  // Settings you already have a scene for; choosing one opens it for editing.
  created: string[];
  onChoose: (setting: string) => void;
  // Only when you already have scenes to go back to.
  onCancel?: () => void;
};

// Step 1 of making a scene: choose which scene to create.
// Limited-time scenes lead, each with its own question; everyday settings follow.
export function SceneChooser({ created, onChoose, onCancel }: Props) {
  const styles = useStyles();
  const settings = offeredSettings();
  const limited = settings.filter((option) => option.limited);
  const everyday = settings.filter((option) => !option.limited);

  return (
    <View style={styles.wrap}>
      <Text style={styles.step}>Step 1 of 2</Text>
      <Text style={styles.prompt} accessibilityRole="header">
        {created.length === 0 ? "What's your dream date moment?" : 'Make another scene'}
      </Text>
      <Text style={styles.help}>Choose a scene to create.</Text>

      {limited.map((option) => {
        const until = limitedUntil(option.name);
        const made = created.includes(option.name);
        return (
          <Pressable
            key={option.name}
            accessibilityRole="button"
            accessibilityLabel={`${option.name}, limited-time scene${until ? `, ${until.toLowerCase()}` : ''}. ${option.prompt ?? ''}${made ? ' Already created, opens it to edit.' : ''}`}
            onPress={() => onChoose(option.name)}
            style={({ pressed }) => [styles.limited, pressed ? styles.pressed : null]}
          >
            <View style={styles.limitedTop}>
              <Text style={styles.limitedKicker}>✦ Limited time</Text>
              {until ? <Text style={styles.limitedKicker}>{until}</Text> : null}
            </View>
            <Text style={styles.limitedName}>{option.name}</Text>
            {option.prompt ? <Text style={styles.limitedPrompt}>{option.prompt}</Text> : null}
            <Text style={styles.limitedAction}>{made ? '✓ Created · Edit →' : 'Create this scene →'}</Text>
          </Pressable>
        );
      })}

      <Text style={styles.groupTitle}>Everyday scenes</Text>
      <View style={styles.row}>
        {everyday.map((option) => {
          const made = created.includes(option.name);
          return (
            <Pressable
              key={option.name}
              accessibilityRole="button"
              accessibilityLabel={made ? `${option.name}, already created, opens it to edit` : option.name}
              onPress={() => onChoose(option.name)}
              style={({ pressed }) => [styles.chip, made ? styles.chipMade : null, pressed ? styles.pressed : null]}
            >
              <Text style={[styles.chipText, made ? styles.chipTextMade : null]}>{made ? `✓ ${option.name}` : option.name}</Text>
            </Pressable>
          );
        })}
      </View>

      {onCancel ? (
        <Pressable accessibilityRole="button" onPress={onCancel} style={styles.cancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
    wrap: {
      gap: spacing.md,
      borderWidth: 1.5,
      borderColor: colors.gold,
      backgroundColor: colors.parchment,
      padding: spacing.lg,
    },
    step: {
      ...type.label,
      color: colors.gold,
      textAlign: 'center',
    },
    prompt: {
      ...type.heading,
      textAlign: 'center',
    },
    help: {
      ...type.bodySoft,
      textAlign: 'center',
    },
    pressed: {
      opacity: 0.8,
    },
    limited: {
      backgroundColor: colors.inverse,
      borderWidth: 1.5,
      borderColor: colors.goldCore,
      padding: spacing.md,
      gap: spacing.xs,
    },
    limitedTop: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      columnGap: spacing.sm,
    },
    limitedKicker: {
      ...type.label,
      color: colors.goldLight,
    },
    limitedName: {
      ...type.heading,
      color: colors.onInverse,
    },
    limitedPrompt: {
      ...type.body,
      color: colors.onInverse,
    },
    limitedAction: {
      ...type.button,
      color: colors.goldLight,
      marginTop: spacing.xs,
    },
    groupTitle: {
      ...type.label,
      color: colors.gold,
      marginTop: spacing.xs,
    },
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    chip: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.parchment,
      borderRadius: radii.chip,
    },
    chipMade: {
      borderColor: colors.gold,
      backgroundColor: colors.parchmentStrong,
    },
    chipText: {
      ...type.body,
      fontSize: 15,
    },
    chipTextMade: {
      color: colors.gold,
    },
    cancel: {
      alignSelf: 'flex-start',
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: spacing.md,
      borderWidth: 1,
      borderColor: colors.sapphireDeep,
    },
    cancelText: {
      ...type.button,
      color: colors.sapphireDeep,
    },
  }),
);
