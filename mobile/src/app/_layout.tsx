import { BarlowCondensed_700Bold } from "@expo-google-fonts/barlow-condensed/700Bold";
import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { GeistMono_500Medium } from "@expo-google-fonts/geist-mono/500Medium";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { LaunchScreen } from "@/components/launch-screen";
import { DemoProvider, useDemoStore } from "@/state/demo-store";
import { colors } from "@/theme";

// Links that open a screen directly keep the tabs underneath, so Back always has somewhere to go.
export const unstable_settings = { anchor: "(tabs)" };

// Hold the native splash until the brand fonts and saved demo data are ready.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <DemoProvider>
      <App />
    </DemoProvider>
  );
}

function App() {
  const { hydrated } = useDemoStore();
  const [fontsLoaded, fontError] = useFonts({
    BarlowCondensed_700Bold,
    Geist_400Regular,
    Geist_600SemiBold,
    GeistMono_500Medium,
  });
  const [launching, setLaunching] = useState(true);
  const finishLaunch = useCallback(() => setLaunching(false), []);
  // If fonts fail to load, continue with system fonts instead of blocking the app.
  const ready = hydrated && (fontsLoaded || fontError !== null);

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.ink } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="menu" options={{ animation: "fade" }} />
      </Stack>
      {launching ? <LaunchScreen onDone={finishLaunch} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
});
