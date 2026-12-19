// Read-only preflight. A green check is not a certificate, IPA, or App Store approval.
import { readFile } from "node:fs/promises";
import { songs } from "../src/lib/api";
import { publicationGate, projectBindingIssues } from "../src/lib/release";

async function main() {
  const args = process.argv.slice(2);
  if (args.some((x) => x !== "--strict-publication"))
    throw new Error("Only --strict-publication is supported");
  const config = JSON.parse(
    await readFile(new URL("../app.json", import.meta.url), "utf8"),
  ).expo;
  const first = await songs({ page: 1 });
  const publication = publicationGate(first.meta.total);
  const blockers = projectBindingIssues(config);
  console.log(
    JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        mode: "read-only",
        publication,
        projectBindingIssues: blockers,
        uploadReadiness:
          "NOT VERIFIED: requires actual EAS/Apple account ownership, signed production IPA, device/TestFlight evidence, reviewed metadata/screenshots and privacy/content-rights responses",
        publicationPolicy:
          "Preparing builds/testing is allowed; public store release remains held below 1000 distinct published songs. This command never builds, uploads, publishes or changes accounts.",
      },
      null,
      2,
    ),
  );
  if (
    args.includes("--strict-publication") &&
    (!publication.eligible || blockers.length)
  )
    process.exitCode = 2;
}
main().catch((error) => {
  console.error(
    error instanceof Error ? error.message : "Readiness check failed",
  );
  process.exitCode = 1;
});
