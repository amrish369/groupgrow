import { describe, expect, it } from "vitest";
import { verifyWorkerDeployment } from "./verify-worker-deployment.mjs";

const deployment = {
  id: "deployment-123",
  created_on: "2026-12-11T12:00:00.000Z",
  annotations: { "workers/message": "github:abc123" },
  versions: [{ version_id: "version-456", percentage: 100 }],
};

describe("verifyWorkerDeployment", () => {
  it("returns deployment metadata for the expected SHA at 100% traffic", () => {
    expect(verifyWorkerDeployment(deployment, "abc123")).toEqual({
      deploymentId: "deployment-123",
      versionId: "version-456",
      createdOn: "2026-12-11T12:00:00.000Z",
    });
  });

  it("rejects a deployment for a different commit", () => {
    expect(() => verifyWorkerDeployment(deployment, "different"))
      .toThrow(/does not match expected commit/);
  });

  it("rejects a missing active version", () => {
    expect(() => verifyWorkerDeployment({
      ...deployment,
      versions: [],
    }, "abc123")).toThrow(/exactly one version serving 100%/);
  });

  it("rejects partial or split traffic", () => {
    expect(() => verifyWorkerDeployment({
      ...deployment,
      versions: [
        { version_id: "version-456", percentage: 80 },
        { version_id: "version-789", percentage: 20 },
      ],
    }, "abc123")).toThrow(/exactly one version serving 100%/);
  });
});
