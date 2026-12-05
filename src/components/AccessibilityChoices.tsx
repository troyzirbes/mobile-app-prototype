import { useAppStore } from '../store/useAppStore';
import type { ColorChoice, DisplaySize } from '../store/demoState';
import { SettingChoice } from './SettingChoice';

const sizeLine: Record<DisplaySize, string> = {
  default: 'Standard size.',
  larger: 'Everything is 15% bigger: text, icons, and buttons.',
  largest: 'Everything is 30% bigger: text, icons, and buttons.',
};

const colorLine: Record<ColorChoice, string> = {
  standard: 'The usual parchment and sapphire.',
  contrast: 'Darker text, stronger lines, and deeper gold, so everything is easier to read.',
  dark: 'A night sky: dark surfaces with starlight text. Easier on the eyes in low light.',
};

// Display size, Color, and Reduce motion. Shown first on the intro and on My Profile.
// The intro shows only display size and color; My Profile shows everything.
export function AccessibilityChoices({ showMotion = true }: { showMotion?: boolean }) {
  const displaySize = useAppStore((state) => state.displaySize);
  const reduceMotion = useAppStore((state) => state.reduceMotion);
  const colorMode = useAppStore((state) => state.colorMode);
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
        label="Color"
        options={[
          { label: 'Standard', value: 'standard' as ColorChoice },
          { label: 'High contrast', value: 'contrast' as ColorChoice },
          { label: 'Dark', value: 'dark' as ColorChoice },
        ]}
        value={colorMode}
        onChange={(next) => setAccessibility({ colorMode: next })}
        description={colorLine[colorMode]}
      />
      {showMotion ? (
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
      ) : null}
    </>
  );
}
