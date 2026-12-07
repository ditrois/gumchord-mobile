import { SongDetail } from "../src/lib/api";
export const fixture: SongDetail = {
  id: 1,
  slug: "original-practice",
  title: "Original Practice",
  artist: { name: "GumChord Test", slug: "gumchord-test" },
  musical_key: "C",
  genre: "Pop",
  difficulty: "Pemula",
  featured: false,
  url: "https://gumchord.com/chord/original-practice",
  lines: [
    { label: "Reff", instrumental: false, segments: [] },
    {
      label: "",
      instrumental: false,
      segments: [
        { chord: "C", text: "Langkah kecil " },
        { chord: "G/B", text: "pulang" },
      ],
    },
  ],
  summary: "Original test composition.",
  background: "",
  playing_notes: "",
  credits: "",
  rights_note: "Original test composition.",
  source_url: "",
  demo_url: "",
  reviewer: "",
  reviewed_on: "",
  release_year: 0,
  bpm: 0,
  capo: 0,
};
export const page = (items = [fixture], number = 1, more = false) => ({
  data: items,
  meta: {
    page: number,
    per_page: 24 as const,
    total: more ? 26 : items.length,
    last_page: more ? 2 : 1,
    has_more: more,
  },
});
