import { render, screen } from "@testing-library/react-native";
import { ChordSheet } from "../src/components/ChordSheet";
import { transposeChord, wrapLyric } from "../src/lib/chords";
import { fixture } from "./fixtures";
test("transposition handles roots, qualities, slash bass, flats and reset", () => {
  expect(transposeChord("G/B", 2)).toBe("A/C#");
  expect(transposeChord("Bbmaj7", -2)).toBe("Abmaj7");
  expect(transposeChord("F#m7", 12)).toBe("F#m7");
  expect(transposeChord("[Chorus]", 2)).toBe("[Chorus]");
  for (let offset = -11; offset <= 11; offset++)
    expect(transposeChord("C", offset)).toMatch(/^[A-G][#b]?$/);
});
test("the reader shows chords above unchanged lyrics and preserves labels", async () => {
  const result = await render(<ChordSheet lines={fixture.lines} steps={2} />);
  expect(screen.getByText("Reff")).toBeTruthy();
  expect(screen.getByText("D")).toBeTruthy();
  expect(screen.getByText("A/C#")).toBeTruthy();
  expect(screen.getByText("Langkah kecil ")).toBeTruthy();
  await result.rerender(<ChordSheet lines={fixture.lines} steps={0} />);
  expect(screen.getByText("G/B")).toBeTruthy();
});
test("long lyric tokens are bounded without dropping sung characters", () => {
  const text = "s".repeat(80);
  expect(wrapLyric(text).join("")).toBe(text);
  expect(wrapLyric(text).every((x) => x.length <= 28)).toBe(true);
  expect(wrapLyric("Bait pendek")).toEqual(["Bait pendek"]);
});
