const sharpNames = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];
const flatNames = [
  "C",
  "Db",
  "D",
  "Eb",
  "E",
  "F",
  "Gb",
  "G",
  "Ab",
  "A",
  "Bb",
  "B",
];
const naturals: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};
const pattern =
  /^([A-G])([#b]?)(m|maj|min|dim|aug|sus|add|M|Δ|ø|°|\+|[0-9]|\(|\)|#|b)*(?:\/([A-G])([#b]?))?$/;
export function transposeChord(chord: string, steps: number): string {
  if (!Number.isInteger(steps) || !pattern.test(chord) || steps % 12 === 0)
    return chord;
  const match = chord.match(/^([A-G])([#b]?)(.*)$/)!;
  const pitch = (note: string, accidental: string) =>
    (naturals[note] +
      (accidental === "#" ? 1 : accidental === "b" ? -1 : 0) +
      (steps % 12) +
      24) %
    12;
  const names =
    match[2] === "b" || /\/[A-G]b$/.test(chord) ? flatNames : sharpNames;
  const suffix = match[3].replace(
    /\/([A-G])([#b]?)$/,
    (_, note: string, accidental: string) =>
      "/" + names[pitch(note, accidental)],
  );
  return names[pitch(match[1], match[2])] + suffix;
}
export function wrapLyric(text: string, limit = 28): string[] {
  const out: string[] = [];
  let rest = text;
  while ([...rest].length > limit) {
    const chars = [...rest];
    let end = chars.slice(0, limit + 1).lastIndexOf(" ");
    if (end < 1) end = limit;
    out.push(chars.slice(0, end).join(""));
    rest = chars.slice(end + (chars[end] === " " ? 1 : 0)).join("");
  }
  out.push(rest);
  return out;
}
