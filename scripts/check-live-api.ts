import assert from "node:assert/strict";
import { artists, artist, songs, song, apiBase } from "../src/lib/api";
async function main() {
  const started = Date.now();
  let total = 0;
  const seen = new Set<string>();
  let first = "";
  let firstTitle = "";
  for (let page = 1; page <= 100; page++) {
    const result = await songs({ page });
    total = result.meta.total;
    for (const item of result.data) {
      assert(!seen.has(item.slug));
      seen.add(item.slug);
      first ||= item.slug;
      firstTitle ||= item.title;
      assert.equal(item.url, `https://gumchord.com/chord/${item.slug}`);
    }
    if (!result.meta.has_more) break;
    if (page === 100) throw Error("Pagination safety limit reached");
  }
  assert.equal(seen.size, total);
  assert(total > 0);
  let checked = 0;
  for (const slug of [...seen].slice(0, 20)) {
    const detail = await song(slug);
    assert.equal(detail.slug, slug);
    assert(Array.isArray(detail.lines));
    assert(
      detail.lines.some((line) =>
        line.segments.some((segment) => segment.chord),
      ),
    );
    checked++;
  }
  const profiles = await artists();
  for (const item of profiles.data.slice(0, 3)) {
    const detail = await artist(item.slug);
    assert.equal(detail.slug, item.slug);
    assert(detail.song_count > 0);
    const scoped = await songs({ artist: item.slug });
    assert.equal(scoped.meta.total, detail.song_count);
    assert(scoped.data.every((s) => s.artist.slug === item.slug));
  }
  const empty = await songs({ q: "GumChordNoSuchSong7x9" });
  assert.equal(empty.meta.total, 0);
  const filtered = await songs({ q: firstTitle.slice(0, 120) });
  assert(filtered.data.some((s) => s.slug === first));
  console.log(
    JSON.stringify(
      {
        base: apiBase(),
        songs: total,
        detailPagesChecked: checked,
        artistProfilesChecked: Math.min(3, profiles.data.length),
        elapsed_ms: Date.now() - started,
      },
      null,
      2,
    ),
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
