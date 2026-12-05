import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { SketchArrow } from './SketchArrow';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  align?: 'center' | 'start';
  labelInset?: number;
  open?: boolean;
  onToggle?: () => void;
  label?: string;
  placeholder?: string;
  onSubmit?: () => void;
};

export function SketchField({
  value,
  onChangeText,
  align = 'center',
  labelInset = 0,
  open = true,
  onToggle,
  label: labelText = 'Or type it out',
  placeholder = 'Describe who you hope to meet',
  onSubmit,
}: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const label = (
    <>
      <Text style={styles.or}>{labelText}</Text>
      <SketchArrow direction={open ? 'down' : 'right'} size={20} />
    </>
  );
  return (
    <View style={styles.wrap}>
      {onToggle ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          onPress={onToggle}
          style={[
            styles.promptRow,
            align === 'start' ? styles.promptStart : null,
            align === 'start' ? { marginLeft: labelInset } : null,
          ]}
        >
          {label}
        </Pressable>
      ) : (
        <View
          style={[
            styles.promptRow,
            align === 'start' ? styles.promptStart : null,
            align === 'start' ? { marginLeft: labelInset } : null,
          ]}
        >
          {label}
        </View>
      )}
      {open ? (
        <View style={styles.field}>
          <View style={styles.fieldRow}>
            <TextInput
              value={value}
              onChangeText={onChangeText}
              placeholder={placeholder}
              placeholderTextColor={colors.muted}
              accessibilityLabel={placeholder}
              returnKeyType={onSubmit ? 'search' : 'done'}
              onSubmitEditing={onSubmit}
              style={styles.input}
            />
            {onSubmit ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Find your guild" onPress={onSubmit} style={styles.send}>
                <SketchArrow direction="right" size={16} color={colors.onAccent} />
              </Pressable>
            ) : (
              <View accessible={false} style={styles.send}>
                <SketchArrow direction="right" size={16} color={colors.onAccent} />
              </View>
            )}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type, shadow }) =>
  StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  promptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  promptStart: {
    alignSelf: 'stretch',
    justifyContent: 'flex-start',
  },
  or: {
    ...type.label,
  },
  field: {
    alignSelf: 'stretch',
    backgroundColor: colors.parchment,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    paddingVertical: spacing.xs,
    ...shadow,
  },
  fieldRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  input: {
    ...type.body,
    flex: 1,
    fontSize: 16,
    paddingVertical: spacing.sm,
    userSelect: 'text',
  },
  send: {
    width: 36,
    height: 36,
    borderRadius: radii.button,
    backgroundColor: colors.sapphire,
    alignItems: 'center',
    justifyContent: 'center',
  },
  }),
);
