import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { palette } from "../../components/ui";
export default function Layout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.green,
        tabBarInactiveTintColor: palette.muted,
        tabBarStyle: {
          backgroundColor: palette.card,
          borderTopColor: palette.line,
        },
        tabBarLabelStyle: { fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Jelajahi",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              accessible={false}
              importantForAccessibility="no"
              name="compass-outline"
              color={typeof color === "string" ? color : palette.green}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="artists"
        options={{
          title: "Artis",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              accessible={false}
              importantForAccessibility="no"
              name="people-outline"
              color={typeof color === "string" ? color : palette.green}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: "Tersimpan",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              accessible={false}
              importantForAccessibility="no"
              name="bookmark-outline"
              color={typeof color === "string" ? color : palette.green}
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="about"
        options={{
          title: "Info",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              accessible={false}
              importantForAccessibility="no"
              name="information-circle-outline"
              color={typeof color === "string" ? color : palette.green}
              size={size}
            />
          ),
        }}
      />
    </Tabs>
  );
}
