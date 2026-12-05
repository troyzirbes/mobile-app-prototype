import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts as useLora, Lora_500Medium, Lora_500Medium_Italic } from '@expo-google-fonts/lora';
import { useFonts as useArchivo, Archivo_400Regular, Archivo_500Medium, Archivo_600SemiBold } from '@expo-google-fonts/archivo';
import { useFonts as usePlexMono, IBMPlexMono_500Medium } from '@expo-google-fonts/ibm-plex-mono';
import { AppShell } from './src/components/AppShell';
import { CelestialBackdrop } from './src/components/CelestialBackdrop';
import { useTheme } from './src/useTheme';

export default function App() {
  const [loraReady] = useLora({ Lora_500Medium, Lora_500Medium_Italic });
  const [archivoReady] = useArchivo({ Archivo_400Regular, Archivo_500Medium, Archivo_600SemiBold });
  const [monoReady] = usePlexMono({ IBMPlexMono_500Medium });
  const ready = loraReady && archivoReady && monoReady;
  const { colors, mode } = useTheme();

  return (
    <GestureHandlerRootView style={[styles.screen, { backgroundColor: colors.background }]}>
      <SafeAreaProvider>
        <CelestialBackdrop />
        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
          {ready ? <AppShell /> : null}
          <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
        </SafeAreaView>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    height: '100%',
    minHeight: 0,
    overflow: 'hidden',
    userSelect: 'none',
  },
  safe: {
    flex: 1,
    minHeight: 0,
  },
});
