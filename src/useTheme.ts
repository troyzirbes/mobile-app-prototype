import { useAppStore } from './store/useAppStore';
import { themes, type ColorMode, type Theme } from './theme';

// The current color theme (Standard, High contrast, or Dark), from the Color setting.
export function useTheme(): Theme {
  const mode = useAppStore((state) => state.colorMode);
  return themes[mode] ?? themes.standard;
}

// Styles that follow the theme: built once per color mode, then reused.
// Usage: const useStyles = makeStyles(({ colors }) => StyleSheet.create({ ... }));
//        and inside the component: const styles = useStyles();
export function makeStyles<T>(factory: (theme: Theme) => T): () => T {
  const cache: Partial<Record<ColorMode, T>> = {};
  return function useStyles(): T {
    const theme = useTheme();
    const cached = cache[theme.mode];
    if (cached) {
      return cached;
    }
    const built = factory(theme);
    cache[theme.mode] = built;
    return built;
  };
}
