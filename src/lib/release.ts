export const MIN_PUBLISHED_SONGS = 1000;
export function publicationGate(total: number) {
  if (!Number.isSafeInteger(total) || total < 0)
    throw new Error("Invalid published-song count");
  return {
    publishedSongs: total,
    requiredSongs: MIN_PUBLISHED_SONGS,
    remainingSongs: Math.max(0, MIN_PUBLISHED_SONGS - total),
    eligible: total >= MIN_PUBLISHED_SONGS,
  };
}
export function projectBindingIssues(config: {
  owner?: unknown;
  extra?: { eas?: { projectId?: unknown } };
  ios?: { bundleIdentifier?: unknown };
}) {
  const issues: string[] = [];
  if (typeof config.owner !== "string" || !config.owner.trim())
    issues.push("Expo project owner is not configured/verified");
  if (
    typeof config.extra?.eas?.projectId !== "string" ||
    !/^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i.test(
      config.extra.eas.projectId,
    )
  )
    issues.push("Expo project ID is missing or invalid");
  if (config.ios?.bundleIdentifier !== "com.gumchord.app")
    issues.push("Intended iOS bundle identifier differs from com.gumchord.app");
  return issues;
}
