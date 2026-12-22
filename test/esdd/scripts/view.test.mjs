import { describe, test, expect } from "bun:test";
import {
  CUSTOM_WORKFLOWS,
  createTmpDir,
  initFixture,
  run,
  writeFixture,
  writeYamlFixture
} from "./helpers.mjs";

describe("view", () => {
  test("returns project overview with no changes", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);

    const { json, exitCode } = await run("view", [], { esddPath });

    expect(exitCode).toBe(0);
    expect(json.path).toBeDefined();
    expect(json.workflows).toContain("spec-global");
    expect(json.defaultWorkflow).toContain("spec-global");
    expect(json.activeChanges).toEqual([]);
    expect(json.archivedChangesCount).toBe(0);
  });

  test("lists active changes with status summaries", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);
    writeFixture(esddPath, "changes/add-auth/proposal.md", "# Proposal");

    const { json } = await run("view", [], { esddPath });

    expect(json.activeChanges).toHaveLength(1);
    expect(json.activeChanges[0].name).toBe("add-auth");
    expect(json.activeChanges[0].plan.artifacts["s-proposal"]).toBe("ready");
  });

  test("counts archived changes", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);
    writeFixture(esddPath, "archive/2026-01-01-old-change/.keep", "");
    writeFixture(esddPath, "archive/2026-02-01-another/.keep", "");

    const { json } = await run("view", [], { esddPath });

    expect(json.archivedChangesCount).toBe(2);
  });

  test("shows domains from config", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath, {
      domains: [
        { name: "auth", description: "Auth" },
        { name: "billing", description: "Pay" }
      ]
    });

    const { json } = await run("view", [], { esddPath });

    expect(json.domains).toBe("auth, billing");
  });

  test("includes per-change workflow in active changes", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath, { workflows: CUSTOM_WORKFLOWS });
    writeFixture(esddPath, "changes/quick-fix/proposal.md", "# Proposal");
    writeYamlFixture(esddPath, "changes/quick-fix/change.yaml", { workflow: "light" });

    const { json } = await run("view", [], { esddPath });

    const change = json.activeChanges.find(c => c.name === "quick-fix");
    expect(change.workflow).toBe("light");
    expect(change.plan.artifacts["s-proposal"]).toBe("ready");
    expect(change.plan.artifacts["s-design"]).toBeUndefined();
  });

  test("fails if not initialized", async () => {
    const esddPath = createTmpDir();

    const { json, exitCode } = await run("view", [], { esddPath });

    expect(exitCode).toBe(1);
    expect(json.error).toBeDefined();
  });
});
