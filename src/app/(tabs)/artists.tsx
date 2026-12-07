import { SafeAreaView } from "react-native-safe-area-context";
import { ArtistCatalogue } from "../../components/Catalogue";
import { s } from "../../components/ui";
export default function Artists() {
  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <ArtistCatalogue />
    </SafeAreaView>
  );
}
