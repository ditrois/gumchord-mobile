import React, { useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { artists, songs, Filters, Artist } from "../lib/api";
import { useCatalogue, useDebounce } from "../hooks/useCatalogue";
import { Button, Empty, Loading, palette, s, Search, SongRow } from "./ui";
export function SongCatalogue({
  artist,
  header,
}: {
  artist?: string;
  header?: React.ReactNode;
}) {
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const q = useDebounce(search);
  const filter = { q, genre, artist };
  return (
    <View style={s.screen}>
      <SongResults
        filters={filter}
        header={
          <>
            {header ?? (
              <>
                <Text style={s.eyebrow}>GUMCHORD / TEMAN LATIHAN</Text>
                <Text style={s.heading}>
                  Cari lagunya.{"\n"}Mainkan ceritamu.
                </Text>
                <Text style={[s.description, { marginTop: 12 }]}>
                  Chord Bali dan lagu pilihan, menemani setiap petikan.
                </Text>
              </>
            )}
            <Search value={search} onChangeText={setSearch} />
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 8,
                marginTop: 16,
              }}
            >
              {["", "Pop", "Akustik", "Folk"].map((g) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: genre === g }}
                  key={g}
                  onPress={() => setGenre(g)}
                  style={[
                    s.chip,
                    genre === g && {
                      backgroundColor: palette.green,
                      borderColor: palette.green,
                    },
                  ]}
                >
                  <Text
                    style={[s.chipText, genre === g && { color: palette.card }]}
                  >
                    {g || "Semua"}
                  </Text>
                </Pressable>
              ))}
            </View>
          </>
        }
      />
    </View>
  );
}
function SongResults({
  filters,
  header,
}: {
  filters: Filters;
  header: React.ReactNode;
}) {
  const list = useCatalogue(
    (page, signal) => songs({ ...filters, page }, signal),
    JSON.stringify(filters),
  );
  return (
    <FlatList
      keyboardShouldPersistTaps="handled"
      data={list.data}
      keyExtractor={(item) => item.slug}
      renderItem={({ item }) => <SongRow song={item} />}
      contentContainerStyle={s.content}
      ListHeaderComponent={
        <View style={{ marginBottom: 8 }}>
          {header}
          <Text style={[s.eyebrow, { marginTop: 28 }]}>
            {list.loading && !list.data.length
              ? "KOLEKSI CHORD"
              : `${list.total} CHORD DITEMUKAN`}
          </Text>
        </View>
      }
      ListEmptyComponent={
        list.loading ? (
          <Loading />
        ) : list.error ? (
          <Empty
            title="Belum bisa memuat"
            detail={list.error}
            action="Coba lagi"
            onPress={list.retry}
          />
        ) : (
          <Empty
            title="Belum ketemu lagunya"
            detail="Coba judul lain, nama artis, atau hapus filter."
          />
        )
      }
      ListFooterComponent={
        list.data.length ? (
          <View style={{ gap: 14, marginTop: 20 }}>
            {list.loading ? (
              <Loading />
            ) : list.error ? (
              <Empty
                title="Gagal memuat lanjutan"
                detail={list.error}
                action="Coba lagi"
                onPress={list.retry}
              />
            ) : list.more ? (
              <Button
                title="Lihat lagu berikutnya"
                secondary
                onPress={list.next}
              />
            ) : (
              <Text style={[s.caption, { textAlign: "center" }]}>
                Sudah sampai akhir. Waktunya main gitar.
              </Text>
            )}
          </View>
        ) : undefined
      }
      refreshing={list.loading && list.data.length > 0}
      onRefresh={list.refresh}
    />
  );
}
export function ArtistCatalogue() {
  const [search, setSearch] = useState("");
  const q = useDebounce(search);
  return (
    <ArtistResults
      q={q}
      header={
        <>
          <Text style={s.eyebrow}>DI BALIK SETIAP LAGU</Text>
          <Text style={s.heading}>Temukan artis{"\n"}favoritmu.</Text>
          <Search
            placeholder="Cari nama artis…"
            value={search}
            onChangeText={setSearch}
          />
        </>
      }
    />
  );
}
function ArtistResults({ q, header }: { q: string; header: React.ReactNode }) {
  const list = useCatalogue<Artist>(
    (page, signal) => artists({ q, page }, signal),
    q,
  );
  return (
    <FlatList
      style={s.screen}
      contentContainerStyle={s.content}
      data={list.data}
      keyExtractor={(x) => x.slug}
      ListHeaderComponent={<View style={{ marginBottom: 22 }}>{header}</View>}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.push({
              pathname: "/artist/[slug]",
              params: { slug: item.slug },
            })
          }
          style={[s.song, { gap: 16 }]}
        >
          <View
            style={[s.songMark, { borderRadius: 50, width: 56, height: 56 }]}
          >
            <Text style={[s.key, { fontSize: 23 }]}>{item.name[0]}</Text>
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={s.songTitle}>{item.name}</Text>
            <Text style={s.caption}>
              {item.song_count} chord untuk dimainkan
            </Text>
          </View>
          <Text style={{ color: palette.green }}>↗</Text>
        </Pressable>
      )}
      ListEmptyComponent={
        list.loading ? (
          <Loading />
        ) : list.error ? (
          <Empty
            title="Belum bisa memuat"
            detail={list.error}
            action="Coba lagi"
            onPress={list.retry}
          />
        ) : (
          <Empty title="Artis belum ditemukan" detail="Coba nama yang lain." />
        )
      }
      ListFooterComponent={
        <View style={{ marginTop: 20 }}>
          {list.loading && list.data.length ? (
            <Loading />
          ) : list.error && list.data.length ? (
            <Button title="Coba lagi" onPress={list.retry} />
          ) : list.more ? (
            <Button
              title="Lihat artis berikutnya"
              secondary
              onPress={list.next}
            />
          ) : null}
        </View>
      }
      refreshing={list.loading && list.data.length > 0}
      onRefresh={list.refresh}
    />
  );
}
