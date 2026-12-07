import { router } from "expo-router";
import { View } from "react-native";
import { Empty, s } from "../components/ui";
export default function NotFound() {
  return (
    <View style={s.screen}>
      <Empty
        title="Halaman tidak ditemukan"
        action="Kembali ke katalog"
        onPress={() => router.replace("/")}
      />
    </View>
  );
}
