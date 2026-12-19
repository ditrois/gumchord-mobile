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
import {
  changeScrollSpeed,
  DEFAULT_SCROLL_SPEED,
  MIN_SCROLL_SPEED,
  MAX_SCROLL_SPEED,
  scrollSpeedLabel,
  scrollDistance,
} from "../../lib/autoscroll";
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
  const [speed, setSpeed] = useState(DEFAULT_SCROLL_SPEED);
  const [focused, setFocused] = useState(false);
  const [saving, setSaving] = useState(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const lastCommand = useRef<number | null>(null);
  const gesture = useRef({ dragging: false, momentum: false, resumeAt: 0 });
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
        lastCommand.current = null;
        gesture.current = { dragging: false, momentum: false, resumeAt: 0 };
      };
    }, []),
  );
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") {
        setAuto(false);
        lastCommand.current = null;
        gesture.current = { dragging: false, momentum: false, resumeAt: 0 };
      }
    });
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (!auto || !focused) return;
    const timer = setInterval(() => {
      const { dragging, momentum, resumeAt } = gesture.current;
      if (dragging || momentum || Date.now() < resumeAt) return;
      if (!sizes.current.content || !sizes.current.viewport) return;
      const max = Math.max(0, sizes.current.content - sizes.current.viewport);
      const y = Math.min(max, offset.current + scrollDistance(speed, 0.05));
      offset.current = y;
      // Keep fractional progress even if a platform rounds scroll positions.
      const target = Math.min(max, Math.round(y));
      if (target !== lastCommand.current) {
        lastCommand.current = target;
        scroll.current?.scrollTo({ y: target, animated: false });
      }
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
          const y = Math.max(0, e.nativeEvent.contentOffset.y);
          const { dragging, momentum } = gesture.current;
          if (
            auto &&
            !dragging &&
            !momentum &&
            lastCommand.current !== null &&
            Math.abs(y - lastCommand.current) <= 1
          )
            return;
          offset.current = y;
          lastCommand.current = null;
          gesture.current.resumeAt = Date.now() + 180;
        }}
        scrollEventThrottle={16}
        onScrollBeginDrag={() => {
          gesture.current.dragging = true;
          gesture.current.momentum = false;
          lastCommand.current = null;
        }}
        onScrollEndDrag={() => {
          gesture.current.dragging = false;
          gesture.current.resumeAt = Date.now() + 180;
        }}
        onMomentumScrollBegin={() => {
          gesture.current.momentum = true;
        }}
        onMomentumScrollEnd={() => {
          gesture.current.momentum = false;
          gesture.current.resumeAt = Date.now() + 180;
        }}
      >
        <Text style={s.eyebrow}>
          {[data.genre, data.difficulty]
            .filter(Boolean)
            .join(" / ")
            .toUpperCase()}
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
          <Text style={s.eyebrow}>BENTUK AKOR</Text>
          <View style={r.controls}>
            <Button
              title="−"
              accessibilityLabel="Turunkan bentuk akor satu semiton"
              secondary
              onPress={() => setSteps((x) => x - 1)}
            />
            <Text
              accessibilityLabel={`Bentuk akor ${transposeChord(data.musical_key, steps)}`}
              style={r.currentKey}
            >
              {transposeChord(data.musical_key, steps)}
            </Text>
            <Button
              title="+"
              accessibilityLabel="Naikkan bentuk akor satu semiton"
              secondary
              onPress={() => setSteps((x) => x + 1)}
            />
            <Button title="Reset bagan" secondary onPress={() => setSteps(0)} />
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
            Kunci bagan awal {data.musical_key}
            {data.capo ? ` · Capo fret ${data.capo}` : ""}
            {data.bpm ? ` · ${data.bpm} BPM` : ""}
            {data.release_year ? ` · ${data.release_year}` : ""}
          </Text>
          <Text style={s.caption}>
            Kunci bagan awal menunjukkan bentuk akor sebelum transpose, bukan
            nada rekaman yang sudah diverifikasi.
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
          <Button
            title="−"
            accessibilityLabel="Kurangi kecepatan autoscroll"
            secondary
            disabled={speed <= MIN_SCROLL_SPEED}
            onPress={() => setSpeed((v) => changeScrollSpeed(v, -1))}
          />
          <Text
            accessibilityLabel={`Kecepatan autoscroll ${scrollSpeedLabel(speed)}`}
            style={[
              s.caption,
              { alignSelf: "center", minWidth: 30, textAlign: "center" },
            ]}
          >
            {scrollSpeedLabel(speed)}
          </Text>
          <Button
            title="+"
            accessibilityLabel="Tambah kecepatan autoscroll"
            secondary
            disabled={speed >= MAX_SCROLL_SPEED}
            onPress={() => setSpeed((v) => changeScrollSpeed(v, 1))}
          />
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
