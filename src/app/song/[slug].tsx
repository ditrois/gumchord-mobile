import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import {
  Alert,
  AppState,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useKeepAwake } from "expo-keep-awake";
import { SafeAreaView } from "react-native-safe-area-context";
import { APIError, song as getSong, SongDetail } from "../../lib/api";
import { useSaved } from "../../lib/saved";
import { transposeChord } from "../../lib/chords";
import { ChordSheet } from "../../components/ChordSheet";
import {
  Button,
  Empty,
  Loading,
  palette,
  s,
  WebsiteLink,
} from "../../components/ui";
function KeepAwake() {
  useKeepAwake();
  return null;
}
export default function SongReader() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { ready } = useSaved();
  return ready ? (
    <Reader key={slug} slug={slug} />
  ) : (
    <View style={s.screen}>
      <Loading />
    </View>
  );
}
function Reader({ slug }: { slug: string }) {
  const saved = useSaved();
  const cached = saved.items.find((x) => x.slug === slug);
  const [data, setData] = useState<SongDetail | undefined>(cached);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [offline, setOffline] = useState(!!cached);
  const [steps, setSteps] = useState(0);
  const [fontSize, setFontSize] = useState(17);
  const [auto, setAuto] = useState(false);
  const [speed, setSpeed] = useState(22);
  const [focused, setFocused] = useState(false);
  const [saving, setSaving] = useState(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const sizes = useRef({ content: 0, viewport: 0 });
  const fetchCurrent = useEffectEvent((controller: AbortController) => {
    const cached = saved.items.find((x) => x.slug === slug);
    getSong(slug, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setData(result);
          setOffline(false);
        }
      })
      .catch((e) => {
        if (controller.signal.aborted) return;
        if (e instanceof APIError && e.status === 404) {
          setData(undefined);
          setError(e.message);
          if (cached) saved.remove(slug).catch(() => {});
        } else if (cached) {
          setData(cached);
          setOffline(true);
        } else {
          setError(e.message);
        }
      });
  });
  useEffect(() => {
    const c = new AbortController();
    fetchCurrent(c);
    return () => c.abort();
  }, [slug, attempt]);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => {
        setFocused(false);
        setAuto(false);
      };
    }, []),
  );
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") setAuto(false);
    });
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (!auto || !focused) return;
    const timer = setInterval(() => {
      const max = Math.max(0, sizes.current.content - sizes.current.viewport);
      const y = Math.min(max, offset.current + speed * 0.05);
      offset.current = y;
      scroll.current?.scrollTo({ y, animated: false });
      if (y >= max) setAuto(false);
    }, 50);
    return () => clearInterval(timer);
  }, [auto, speed, focused]);
  if (error)
    return (
      <View style={s.screen}>
        <Empty
          title="Chord belum bisa dibuka"
          detail={error}
          action="Coba lagi"
          onPress={() => {
            setError("");
            setAttempt((x) => x + 1);
          }}
        />
      </View>
    );
  if (!data)
    return (
      <View style={s.screen}>
        <Loading />
      </View>
    );
  const isSaved = saved.items.some((x) => x.slug === data.slug);
  const save = async () => {
    setSaving(true);
    try {
      await saved.toggle(data);
    } catch (e) {
      Alert.alert(
        "Belum tersimpan",
        e instanceof Error ? e.message : "Coba lagi.",
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <SafeAreaView style={s.screen} edges={["bottom"]}>
      <Stack.Screen options={{ title: data.title }} />
      {focused ? <KeepAwake /> : null}
      <ScrollView
        ref={scroll}
        contentContainerStyle={s.content}
        onLayout={(e) => {
          sizes.current.viewport = e.nativeEvent.layout.height;
        }}
        onContentSizeChange={(_, height) => {
          sizes.current.content = height;
        }}
        onScroll={(e) => {
          offset.current = e.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
        onScrollBeginDrag={() => setAuto(false)}
      >
        <Text style={s.eyebrow}>
          {data.genre.toUpperCase()} / {data.difficulty.toUpperCase()}
        </Text>
        <Text style={s.heading}>{data.title}</Text>
        <Text
          style={[
            s.description,
            { marginTop: 10, fontSize: 18, color: palette.green },
          ]}
        >
          {data.artist.name}
        </Text>
        {offline ? (
          <View style={r.notice}>
            <Text style={s.caption}>
              Versi tersimpan · mungkin belum terbaru. Sambungkan internet untuk
              pembaruan.
            </Text>
          </View>
        ) : null}
        {data.summary ? (
          <Text style={[s.description, { marginTop: 16 }]}>{data.summary}</Text>
        ) : null}
        <View
          style={{
            flexDirection: "row",
            gap: 10,
            marginTop: 22,
            marginBottom: 22,
          }}
        >
          <View style={{ flex: 1 }}>
            <Button
              title={
                saving ? "Menyimpan…" : isSaved ? "✓ Tersimpan" : "♡ Simpan"
              }
              secondary
              onPress={save}
              disabled={!saved.ready || saving || !!saved.error}
            />
          </View>
          <Button
            title="Bagikan ↗"
            secondary
            onPress={() => {
              Share.share({
                message: `${data.title} — ${data.artist.name}\n${data.url}`,
              }).catch(() => {});
            }}
          />
        </View>
        {saved.error ? (
          <Text style={[s.caption, { marginBottom: 12 }]}>{saved.error}</Text>
        ) : null}
        <View style={r.toolbar}>
          <Text style={s.eyebrow}>TRANSPOSE</Text>
          <View style={r.controls}>
            <Button
              title="−"
              secondary
              disabled={steps <= -11}
              onPress={() => setSteps((x) => x - 1)}
            />
            <Text
              accessibilityLabel={`Nada ${transposeChord(data.musical_key, steps)}`}
              style={r.currentKey}
            >
              {transposeChord(data.musical_key, steps)}
            </Text>
            <Button
              title="+"
              secondary
              disabled={steps >= 11}
              onPress={() => setSteps((x) => x + 1)}
            />
            <Button title="Reset" secondary onPress={() => setSteps(0)} />
          </View>
          <View
            style={[
              r.controls,
              { marginTop: 14, justifyContent: "space-between" },
            ]}
          >
            <Text style={s.caption}>Ukuran teks</Text>
            <Button
              title="A−"
              secondary
              disabled={fontSize <= 14}
              onPress={() => setFontSize((x) => x - 1)}
            />
            <Text style={s.caption}>{fontSize}</Text>
            <Button
              title="A+"
              secondary
              disabled={fontSize >= 24}
              onPress={() => setFontSize((x) => x + 1)}
            />
          </View>
        </View>
        <ChordSheet lines={data.lines} steps={steps} fontSize={fontSize} />
        <View style={{ paddingVertical: 26, gap: 10 }}>
          <Text style={s.sectionTitle}>Catatan lagu</Text>
          <Text style={s.description}>
            Nada asli {data.musical_key}
            {data.capo ? ` · Capo fret ${data.capo}` : ""}
            {data.bpm ? ` · ${data.bpm} BPM` : ""}
            {data.release_year ? ` · ${data.release_year}` : ""}
          </Text>
          {data.rights_note ? (
            <Text style={s.caption}>{data.rights_note}</Text>
          ) : null}
        </View>
        {[
          ["Cerita di balik lagu", data.background],
          ["Catatan bermain", data.playing_notes],
          ["Kredit", data.credits],
        ]
          .filter((x) => x[1])
          .map(([title, text]) => (
            <View key={title} style={{ marginBottom: 25 }}>
              <Text style={s.sectionTitle}>{title}</Text>
              <Text style={s.description}>{text}</Text>
            </View>
          ))}
        <WebsiteLink url={data.source_url} title="Referensi lagu" />
        <WebsiteLink url={data.demo_url} title="Lihat demonstrasi" />
        {data.reviewer ? (
          <Text style={s.caption}>
            Ditinjau oleh {data.reviewer} · {data.reviewed_on}
          </Text>
        ) : null}
        <WebsiteLink
          url={`https://gumchord.com/kontak?lagu=${encodeURIComponent(slug)}`}
          title="Laporkan koreksi atau hak cipta"
        />
      </ScrollView>
      <View style={r.bottom}>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {[12, 22, 34].map((v) => (
            <Pressable
              key={v}
              accessibilityRole="button"
              accessibilityLabel={`Kecepatan ${v === 12 ? "pelan" : v === 22 ? "sedang" : "cepat"}`}
              accessibilityState={{ selected: speed === v }}
              onPress={() => setSpeed(v)}
              style={[
                r.speed,
                speed === v && { backgroundColor: palette.lime },
              ]}
            >
              <Text style={s.chipText}>
                {v === 12 ? "1×" : v === 22 ? "2×" : "3×"}
              </Text>
            </Pressable>
          ))}
        </View>
        <Button
          title={auto ? "Ⅱ Jeda" : "▶ Autoscroll"}
          onPress={() => setAuto((x) => !x)}
        />
      </View>
    </SafeAreaView>
  );
}
const r = StyleSheet.create({
  notice: {
    backgroundColor: "#E5E8D4",
    padding: 14,
    borderRadius: 12,
    marginTop: 18,
  },
  toolbar: {
    padding: 18,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 16,
    marginBottom: 16,
  },
  controls: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 10,
  },
  currentKey: {
    fontSize: 27,
    fontWeight: "700",
    color: palette.green,
    minWidth: 46,
    textAlign: "center",
  },
  bottom: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.card,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "space-between",
    alignItems: "center",
  },
  speed: { paddingHorizontal: 12, paddingVertical: 13, borderRadius: 12 },
});
