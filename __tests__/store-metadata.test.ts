import metadata from "../store/ios/id-ID.json";
test("prepared Indonesian listing respects App Store field limits and verified public links", () => {
  for (const [value, max] of [
    [metadata.name, 30],
    [metadata.subtitle, 30],
    [metadata.keywords, 100],
    [metadata.promotionalText, 170],
    [metadata.description, 4000],
  ] as const) {
    expect([...value].length).toBeLessThanOrEqual(max);
    expect(value.trim()).not.toBe("");
  }
  for (const value of [
    metadata.supportURL,
    metadata.privacyPolicyURL,
    metadata.marketingURL,
  ]) {
    const url = new URL(value);
    expect(url.protocol).toBe("https:");
    expect(url.host).toBe("gumchord.com");
  }
  expect(metadata.description).not.toMatch(
    /1[,.]000|ribuan|offline tanpa batas/i,
  );
});
