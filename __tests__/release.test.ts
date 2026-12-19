import { publicationGate, projectBindingIssues } from "../src/lib/release";
test("only actual distinct published catalogue counts meet the retained publication gate", () => {
  expect(publicationGate(325)).toEqual({
    publishedSongs: 325,
    requiredSongs: 1000,
    remainingSongs: 675,
    eligible: false,
  });
  expect(publicationGate(999).eligible).toBe(false);
  expect(publicationGate(1000).eligible).toBe(true);
  expect(publicationGate(1001).remainingSongs).toBe(0);
  for (const invalid of [-1, NaN, Infinity, 1000.5])
    expect(() => publicationGate(invalid)).toThrow();
});
test("missing and placeholder project identifiers cannot be treated as upload-ready", () => {
  expect(projectBindingIssues({})).toHaveLength(3);
  expect(
    projectBindingIssues({
      owner: " ",
      extra: { eas: { projectId: "TODO" } },
      ios: { bundleIdentifier: "com.gumchord.app" },
    }),
  ).toHaveLength(2);
  expect(
    projectBindingIssues({
      owner: "test-owner",
      extra: { eas: { projectId: "12345678-1234-1234-1234-123456789abc" } },
      ios: { bundleIdentifier: "com.gumchord.app" },
    }),
  ).toEqual([]);
});
