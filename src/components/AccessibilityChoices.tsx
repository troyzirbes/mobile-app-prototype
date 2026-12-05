import { useAppStore } from '../store/useAppStore';
import type { DisplaySize } from '../store/demoState';
import { SettingChoice } from './SettingChoice';

const sizeLine: Record<DisplaySize, string> = {
  default: 'Standard size.',
  larger: 'Everything is 15% bigger: text, icons, and buttons.',
  largest: 'Everything is 30% bigger: text, icons, and buttons.',
};

// Display size and Reduce motion. Shown first on the intro and on My Profile.
export function AccessibilityChoices() {
  const displaySize = useAppStore((state) => state.displaySize);
  const reduceMotion = useAppStore((state) => state.reduceMotion);
  const setAccessibility = useAppStore((state) => state.setAccessibility);
  return (
    <>
      <SettingChoice
        label="Display size"
        options={[
          { label: 'Standard', value: 'default' as DisplaySize },
          { label: 'Larger', value: 'larger' as DisplaySize },
          { label: 'Largest', value: 'largest' as DisplaySize },
        ]}
        value={displaySize}
        onChange={(next) => setAccessibility({ displaySize: next })}
        description={sizeLine[displaySize]}
      />
      <SettingChoice
        label="Reduce motion"
        options={[
          { label: 'Off', value: false },
          { label: 'On', value: true },
        ]}
        value={reduceMotion}
        onChange={(next) => setAccessibility({ reduceMotion: next })}
        description={
          reduceMotion
            ? 'The explore wheel and profile panels snap into place instead of spinning or sliding.'
            : 'The explore wheel spins and profile panels slide.'
        }
      />
    </>
  );
}
