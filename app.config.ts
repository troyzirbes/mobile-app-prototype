import type { ConfigContext, ExpoConfig } from 'expo/config';

// app.json holds the settings. This only adds a sub-path for the GitHub Pages build
// (EXPO_BASE_URL=/mobile-app-prototype), so the local dev server keeps running at the root.
export default ({ config }: ConfigContext): ExpoConfig => {
  const baseUrl = process.env.EXPO_BASE_URL;
  return {
    ...config,
    name: config.name ?? 'Spark',
    slug: config.slug ?? 'spark',
    ...(baseUrl ? { experiments: { ...config.experiments, baseUrl } } : {}),
  };
};
