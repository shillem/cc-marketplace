import { describe, test, expect } from "bun:test";
import {
  CUSTOM_WORKFLOWS,
  createTmpDir,
  initFixture,
  run,
  writeFixture,
  writeYamlFixture
} from "./helpers.mjs";

describe("list", () => {
  test("returns empty list when no changes exist", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);

    const { json, exitCode } = await run("list", [], { esddPath });

    expect(exitCode).toBe(0);
    expect(json.changes).toEqual([]);
  });

  test("lists active changes with artifact statuses", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);
    writeFixture(esddPath, "changes/add-auth/proposal.md", "# Proposal");
    writeFixture(esddPath, "changes/add-billing/.keep", "");

    const { json, exitCode } = await run("list", [], { esddPath });

    expect(exitCode).toBe(0);
    expect(json.changes).toHaveLength(2);

    const names = json.changes.map(c => c.name);
    expect(names).toContain("add-auth");
    expect(names).toContain("add-billing");
  });

  test("shows artifact statuses as flat values", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);
    writeFixture(esddPath, "changes/add-auth/proposal.md", "# Proposal");

    const { json } = await run("list", [], { esddPath });

    const change = json.changes.find(c => c.name === "add-auth");
    expect(change.plan.artifacts["s-proposal"]).toBe("ready");
    expect(change.plan.artifacts["s-specs"]).toBe("pending");
  });

  test("--plan filters to plan phase only", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);
    writeFixture(esddPath, "changes/add-auth/.keep", "");

    const { json } = await run("list", ["--plan"], { esddPath });

    const change = json.changes[0];
    expect(change.plan).toBeDefined();
    expect(change.apply).toBeUndefined();
  });

  test("--apply filters to apply phase only", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);
    writeFixture(esddPath, "changes/add-auth/.keep", "");

    const { json } = await run("list", ["--apply"], { esddPath });

    const change = json.changes[0];
    expect(change.apply).toBeDefined();
    expect(change.plan).toBeDefined();
  });

  test("handles changes with different workflows", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath, { workflows: CUSTOM_WORKFLOWS });
    writeFixture(esddPath, "changes/big-feature/.keep", "");
    writeYamlFixture(esddPath, "changes/big-feature/change.yaml", { workflow: "spec-global" });
    writeFixture(esddPath, "changes/quick-fix/.keep", "");
    writeYamlFixture(esddPath, "changes/quick-fix/change.yaml", { workflow: "light" });

    const { json, exitCode } = await run("list", ["--plan"], { esddPath });

    expect(exitCode).toBe(0);
    const big = json.changes.find(c => c.name === "big-feature");
    const quick = json.changes.find(c => c.name === "quick-fix");
    expect(big.plan.workflow).toEqual(["s-proposal", "s-specs", "s-design", "g-tasks"]);
    expect(quick.plan.workflow).toEqual(["s-proposal", "g-tasks"]);
  });

  test("fails if not initialized", async () => {
    const esddPath = createTmpDir();

    const { json, exitCode } = await run("list", [], { esddPath });

    expect(exitCode).toBe(1);
    expect(json.error).toBeDefined();
  });
});
