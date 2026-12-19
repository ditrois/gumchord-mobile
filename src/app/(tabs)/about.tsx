import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { s, WebsiteLink } from "../../components/ui";

export default function About() {
  return (
    <SafeAreaView style={s.screen} edges={["top"]}>
      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.eyebrow}>GUMCHORD / TEMAN LATIHAN</Text>
        <Text style={s.heading}>Tentang aplikasi</Text>
        <View style={{ gap: 16, marginTop: 24 }}>
          <Text style={s.description}>
            Temukan chord, ubah bentuk akor, dan simpan lagu untuk latihan.
            Kunci bagan bukan klaim nada rekaman; perhatikan capo dan catatan
            bermain.
          </Text>
          <Text style={s.sectionTitle}>Privasi dan lagu tersimpan</Text>
          <Text style={s.description}>
            Tidak perlu akun. Aplikasi ini tidak memasang iklan atau analytics.
            Pencarian dan permintaan lagu dikirim ke gumchord.com; server dapat
            memproses alamat IP untuk keamanan dan log operasional.
          </Text>
          <Text style={s.description}>
            Lagu tersimpan berisi konten publik dan disimpan tanpa enkripsi di
            perangkat ini, maksimal 100 lagu, bukan backup akun. Hapus lewat
            tombol Tersimpan pada pembaca lagu. Salinan offline bisa lebih lama;
            saat online, lagu diminta ulang dari website.
          </Text>
          <Text style={s.description}>
            Tautan luar dibuka di browser dan mengikuti kebijakan website
            tujuan. Form kontak di website dapat meminta nama dan email;
            aplikasi tidak mengirimkannya otomatis.
          </Text>
          <WebsiteLink
            url="https://gumchord.com/privasi"
            title="Kebijakan privasi website"
          />
          <WebsiteLink
            url="https://gumchord.com/kontak"
            title="Bantuan, koreksi dan hak cipta"
          />
          <WebsiteLink
            url="https://gumchord.com/tentang"
            title="Tentang GumChord"
          />
          <Text style={s.caption}>
            Hak lagu dan lirik tetap milik pemegang hak masing-masing. Lihat
            sumber, kredit dan catatan hak pada halaman lagu.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
