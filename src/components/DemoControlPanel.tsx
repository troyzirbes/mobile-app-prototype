import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { DrawerToggle } from './DrawerToggle';
import { SketchButton } from './SketchButton';

const controls = [
  { label: '+3 Charisma', run: (store: ReturnType<typeof useAppStore.getState>) => store.addEnergy(3) },
  { label: '−3 Charisma', run: (store: ReturnType<typeof useAppStore.getState>) => store.addEnergy(-3) },
  { label: 'Simulate Like', run: (store: ReturnType<typeof useAppStore.getState>) => store.simulateIncomingLike() },
  { label: 'Reset State', run: (store: ReturnType<typeof useAppStore.getState>) => store.resetDemo() },
] as const;

export function DemoControlPanel() {
  const { colors } = useTheme();
  const styles = useStyles();
  const energyTokens = useAppStore((state) => state.energyTokens);
  const screen = useAppStore((state) => state.activeScreen);
  const likesTab = useAppStore((state) => state.activeLikesTab);
  const viewingProfileId = useAppStore((state) => state.viewingProfileId);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [screen, likesTab, viewingProfileId]);

  return (
    <View style={styles.panel}>
      <DrawerToggle label="Demo Controls" open={open} onPress={() => setOpen((value) => !value)} />
      {open ? (
        <View style={styles.body}>
          <Text style={styles.energy}>{energyTokens} charisma</Text>
          <View style={styles.row}>
            {controls.map((control, index) => (
              <SketchButton
                key={control.label}
                label={control.label}
                seed={index + 2}
                fill={colors.card}
                textColor={colors.ink}
                onPress={() => control.run(useAppStore.getState())}
              />
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, type }) =>
  StyleSheet.create({
  panel: {
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
    backgroundColor: colors.parchmentStrong,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  body: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  energy: {
    ...type.label,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  }),
);
