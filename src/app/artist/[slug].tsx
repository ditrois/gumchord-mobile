import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { artist, ArtistDetail } from "../../lib/api";
import { SongCatalogue } from "../../components/Catalogue";
import { Empty, Loading, s, WebsiteLink } from "../../components/ui";
export default function Artist() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <ArtistProfile key={slug} slug={slug} />;
}
function ArtistProfile({ slug }: { slug: string }) {
  const [data, setData] = useState<ArtistDetail>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    artist(slug, c.signal)
      .then((x) => {
        if (!c.signal.aborted) setData(x);
      })
      .catch((e) => {
        if (!c.signal.aborted) setError(e.message);
      });
    return () => c.abort();
  }, [slug, attempt]);
  if (error)
    return (
      <View style={s.screen}>
        <Empty
          title="Artis belum bisa dibuka"
          detail={error}
          action="Coba lagi"
          onPress={() => {
            setError("");
            setData(undefined);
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
  return (
    <>
      <Stack.Screen options={{ title: data.name }} />
      <SongCatalogue
        artist={slug}
        header={
          <>
            <Text style={s.eyebrow}>ARTIS / {data.song_count} CHORD</Text>
            <Text style={s.heading}>{data.name}</Text>
            {data.summary ? (
              <Text style={[s.description, { marginTop: 14 }]}>
                {data.summary}
              </Text>
            ) : null}
            {data.biography ? (
              <Text style={[s.description, { marginTop: 12 }]}>
                {data.biography}
              </Text>
            ) : null}
            {data.influences ? (
              <Text style={[s.description, { marginTop: 12 }]}>
                Warna musik: {data.influences}
              </Text>
            ) : null}
            {data.discography ? (
              <Text style={[s.description, { marginTop: 12 }]}>
                {data.discography}
              </Text>
            ) : null}
            <WebsiteLink url={data.official_url} title="Website resmi" />
          </>
        }
      />
    </>
  );
}
