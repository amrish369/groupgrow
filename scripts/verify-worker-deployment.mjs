import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function verifyWorkerDeployment(deployment, expectedSha) {
  if (!deployment || typeof deployment !== "object") {
    throw new Error("Wrangler deployment status is missing.");
  }

  const expectedMessage = `github:${expectedSha}`;
  const message = deployment.annotations?.["workers/message"];

  if (message !== expectedMessage) {
    throw new Error(
      `Active deployment message "${message ?? "none"}" does not match expected commit "${expectedSha}".`,
    );
  }

  const versions = deployment.versions;

  if (
    !Array.isArray(versions) ||
    versions.length !== 1 ||
    versions[0]?.percentage !== 100 ||
    typeof versions[0]?.version_id !== "string" ||
    versions[0].version_id.length === 0
  ) {
    throw new Error(
      "Expected exactly one version serving 100% of production traffic.",
    );
  }

  return {
    deploymentId: deployment.id,
    versionId: versions[0].version_id,
    createdOn: deployment.created_on,
  };
}

function main() {
  const expectedSha = process.env.GITHUB_SHA;

  if (!expectedSha) {
    throw new Error("GITHUB_SHA is required to verify the deployment.");
  }

  let deployment;

  try {
    deployment = JSON.parse(readFileSync(0, "utf8"));
  } catch {
    throw new Error("Wrangler deployment status was not valid JSON.");
  }

  const result = verifyWorkerDeployment(deployment, expectedSha);

  console.log(
    `Verified production deployment ${result.deploymentId} ` +
      `(version ${result.versionId}, created ${result.createdOn}).`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
