import React from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Line } from "../lib/api";
import { transposeChord, wrapLyric } from "../lib/chords";
import { mono, palette } from "./ui";
export function ChordSheet({
  lines,
  steps = 0,
  fontSize = 17,
}: {
  lines: Line[];
  steps?: number;
  fontSize?: number;
}) {
  const { width, fontScale } = useWindowDimensions();
  const limit = Math.max(
    8,
    Math.min(48, Math.floor((width - 86) / (fontSize * 0.62 * fontScale))),
  );
  return (
    <View accessibilityLabel="Lembar chord" style={styles.sheet}>
      {lines.map((line, index) =>
        line.label ? (
          <Text accessibilityRole="header" key={index} style={styles.label}>
            {line.label}
          </Text>
        ) : line.segments.length ? (
          <View key={index} style={styles.line}>
            {line.segments.flatMap((segment, s) =>
              wrapLyric(segment.text, limit).map((text, p) => (
                <View key={`${s}-${p}`} style={styles.segment}>
                  <Text
                    style={[
                      styles.chord,
                      { fontSize, lineHeight: fontSize * 1.4 },
                    ]}
                  >
                    {p === 0 ? transposeChord(segment.chord, steps) : " "}
                  </Text>
                  {!line.instrumental ? (
                    <Text
                      style={[
                        styles.lyric,
                        { fontSize, lineHeight: fontSize * 1.5 },
                      ]}
                    >
                      {text || " "}
                    </Text>
                  ) : null}
                </View>
              )),
            )}
          </View>
        ) : (
          <View key={index} style={{ height: 18 }} />
        ),
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  sheet: {
    padding: 20,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: 20,
  },
  label: {
    color: palette.green,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginTop: 22,
    marginBottom: 14,
  },
  line: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-end",
    marginBottom: 8,
  },
  segment: { minWidth: 10, maxWidth: "100%" },
  chord: {
    fontFamily: mono,
    fontWeight: "700",
    color: palette.green,
    minHeight: 24,
    paddingRight: 8,
  },
  lyric: { fontFamily: mono, color: palette.ink },
});
