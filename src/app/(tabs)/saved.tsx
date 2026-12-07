import { FlatList, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSaved } from "../../lib/saved";
import { Empty, Loading, s, SongRow } from "../../components/ui";
export default function Saved() {
  const { items, ready, error } = useSaved();
  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <FlatList
        data={items}
        keyExtractor={(x) => x.slug}
        contentContainerStyle={s.content}
        renderItem={({ item }) => <SongRow song={item} />}
        ListHeaderComponent={
          <View style={{ marginBottom: 24 }}>
            <Text style={s.eyebrow}>KOLEKSI PRIBADI / {items.length} LAGU</Text>
            <Text style={s.heading}>Satu lagu lagi?</Text>
            <Text style={[s.description, { marginTop: 12 }]}>
              Simpan chord untuk latihan tanpa internet. Koleksi ini hanya ada
              di perangkatmu.
            </Text>
          </View>
        }
        ListEmptyComponent={
          !ready ? (
            <Loading />
          ) : error ? (
            <Empty title="Penyimpanan belum tersedia" detail={error} />
          ) : (
            <Empty
              title="Belum ada chord tersimpan"
              detail="Buka sebuah lagu lalu tekan Simpan."
            />
          )
        }
      />
    </SafeAreaView>
  );
}
