import { SafeAreaView } from "react-native-safe-area-context";
import { SongCatalogue } from "../../components/Catalogue";
import { s } from "../../components/ui";
export default function Home() {
  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <SongCatalogue />
    </SafeAreaView>
  );
}
