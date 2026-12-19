import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  TextInput,
  Platform,
  Linking,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import { Song, safeWebsiteURL } from "../lib/api";
export const palette = {
  ink: "#1B302B",
  muted: "#68756E",
  paper: "#F5F3EB",
  card: "#FFFEFA",
  line: "#DEDCCE",
  green: "#275C45",
  lime: "#D9E6A2",
  rust: "#B96D48",
};
export const mono = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});
export function Button({
  title,
  accessibilityLabel,
  onPress,
  secondary = false,
  disabled = false,
}: {
  title: string;
  accessibilityLabel?: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        secondary && s.secondary,
        (disabled || pressed) && { opacity: 0.55 },
      ]}
    >
      <Text style={[s.buttonText, secondary && { color: palette.ink }]}>
        {title}
      </Text>
    </Pressable>
  );
}
export function Empty({
  title,
  detail,
  action,
  onPress,
}: {
  title: string;
  detail?: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={s.empty}>
      <Ionicons name="musical-notes-outline" size={30} color={palette.green} />
      <Text style={s.emptyTitle}>{title}</Text>
      {detail ? <Text style={s.description}>{detail}</Text> : null}
      {action && onPress ? <Button title={action} onPress={onPress} /> : null}
    </View>
  );
}
export function Loading() {
  return (
    <View style={s.empty} accessibilityLabel="Sedang memuat">
      <ActivityIndicator color={palette.green} />
      <Text style={s.description}>Menyiapkan lagunya…</Text>
    </View>
  );
}
export function Search({
  value,
  onChangeText,
  placeholder = "Cari lagu atau artis…",
}: {
  value: string;
  onChangeText: (s: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={s.search}>
      <Ionicons name="search-outline" size={22} color={palette.green} />
      <TextInput
        accessibilityLabel={placeholder}
        placeholder={placeholder}
        placeholderTextColor={palette.muted}
        maxLength={120}
        value={value}
        onChangeText={onChangeText}
        returnKeyType="search"
        autoCorrect={false}
        style={s.searchInput}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hapus pencarian"
          hitSlop={10}
          onPress={() => onChangeText("")}
        >
          <Ionicons name="close-circle" size={20} color={palette.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}
export function SongRow({ song }: { song: Song }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${song.title}, ${song.artist.name}, nada ${song.musical_key}`}
      onPress={() =>
        router.push({ pathname: "/song/[slug]", params: { slug: song.slug } })
      }
      style={({ pressed }) => [s.song, pressed && { opacity: 0.65 }]}
    >
      <View style={s.songMark}>
        <Text style={s.key}>{song.musical_key}</Text>
      </View>
      <View style={{ flex: 1, gap: 5 }}>
        <Text style={s.songTitle}>{song.title}</Text>
        <Text style={s.caption}>
          {song.artist.name} · {song.difficulty}
        </Text>
      </View>
      <Ionicons name="arrow-up-right-box" size={21} color={palette.green} />
    </Pressable>
  );
}
export function WebsiteLink({ url, title }: { url: string; title: string }) {
  const safe = safeWebsiteURL(url);
  if (!safe) return null;
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => {
        Linking.openURL(safe).catch(() => {});
      }}
      style={{ paddingVertical: 12 }}
    >
      <Text style={{ fontSize: 15, color: palette.green, fontWeight: "600" }}>
        {title} ↗
      </Text>
    </Pressable>
  );
}
export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.paper },
  content: { padding: 22, paddingBottom: 40 },
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2,
    color: palette.green,
    marginBottom: 12,
  },
  heading: {
    fontSize: 36,
    lineHeight: 40,
    fontWeight: "700",
    letterSpacing: -1.5,
    color: palette.ink,
  },
  description: { fontSize: 15, lineHeight: 23, color: palette.muted },
  caption: { fontSize: 13, color: palette.muted, lineHeight: 20 },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 16,
    paddingHorizontal: 16,
    marginTop: 22,
    minHeight: 56,
  },
  searchInput: {
    flex: 1,
    color: palette.ink,
    fontSize: 16,
    paddingVertical: 15,
  },
  button: {
    backgroundColor: palette.green,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  buttonText: { fontSize: 14, fontWeight: "700", color: palette.card },
  secondary: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: palette.line,
  },
  empty: {
    paddingVertical: 36,
    paddingHorizontal: 22,
    alignItems: "center",
    gap: 12,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: "600",
    color: palette.ink,
    textAlign: "center",
  },
  song: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderColor: palette.line,
  },
  songMark: {
    width: 46,
    height: 52,
    borderRadius: 13,
    backgroundColor: "#E5E8D4",
    alignItems: "center",
    justifyContent: "center",
  },
  key: {
    fontFamily: mono,
    fontSize: 17,
    fontWeight: "700",
    color: palette.green,
  },
  songTitle: { fontSize: 17, fontWeight: "600", color: palette.ink },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "600",
    color: palette.ink,
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  chip: {
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 25,
    paddingHorizontal: 17,
    paddingVertical: 10,
  },
  chipText: { fontSize: 13, fontWeight: "600", color: palette.ink },
});
