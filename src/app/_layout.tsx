import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SavedProvider } from "../lib/saved";
import { palette } from "../components/ui";
export default function Layout() {
  return (
    <SavedProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: palette.paper },
          headerTintColor: palette.ink,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: palette.paper },
          headerBackTitle: "Kembali",
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="song/[slug]" options={{ title: "Chord reader" }} />
        <Stack.Screen name="artist/[slug]" options={{ title: "Artis" }} />
      </Stack>
    </SavedProvider>
  );
}
