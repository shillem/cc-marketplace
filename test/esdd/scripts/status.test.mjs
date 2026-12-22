import { describe, test, expect } from "bun:test";
import {
  CUSTOM_WORKFLOWS,
  createTmpDir,
  initFixture,
  run,
  writeFixture,
  writeYamlFixture
} from "./helpers.mjs";

describe("status", () => {
  test("fails without a change name", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);

    const { json, exitCode } = await run("status", [], { esddPath });

    expect(exitCode).toBe(1);
    expect(json.error).toContain("Usage");
  });

  test("returns plan and apply status for a new change", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);
    writeFixture(esddPath, "changes/add-auth/.keep", "");

    const { json, exitCode } = await run("status", ["add-auth"], { esddPath });

    expect(exitCode).toBe(0);
    expect(json.name).toBe("add-auth");
    expect(json.plan).toBeDefined();
    expect(json.plan.workflow).toEqual(["s-proposal", "s-specs", "s-design", "g-tasks"]);
    expect(json.apply).toBeDefined();
    expect(json.archive).toBeDefined();
    expect(json.archive.workflow).toEqual(["s-specs"]);
  });

  test("--plan returns only plan status", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);
    writeFixture(esddPath, "changes/add-auth/.keep", "");

    const { json, exitCode } = await run("status", ["add-auth", "--plan"], { esddPath });

    expect(exitCode).toBe(0);
    expect(json.plan).toBeDefined();
    expect(json.apply).toBeUndefined();
    expect(json.archive).toBeUndefined();
  });

  test("--apply cascades to include plan", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);
    writeFixture(esddPath, "changes/add-auth/.keep", "");

    const { json, exitCode } = await run("status", ["add-auth", "--apply"], { esddPath });

    expect(exitCode).toBe(0);
    expect(json.apply).toBeDefined();
    expect(json.plan).toBeDefined();
    expect(json.archive).toBeUndefined();
  });

  test("--archive cascades to include apply and plan", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);
    writeFixture(esddPath, "changes/add-auth/.keep", "");

    const { json, exitCode } = await run("status", ["add-auth", "--archive"], { esddPath });

    expect(exitCode).toBe(0);
    expect(json.archive).toBeDefined();
    expect(json.archive.workflow).toEqual(["s-specs"]);
    expect(json.apply).toBeDefined();
    expect(json.plan).toBeDefined();
  });

  test("shows ready status for existing artifacts", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);
    writeFixture(esddPath, "changes/add-auth/proposal.md", "# Proposal\n## Why\nNeed auth");

    const { json } = await run("status", ["add-auth", "--plan"], { esddPath });

    expect(json.plan.artifacts["s-proposal"].status).toBe("ready");
    expect(json.plan.artifacts["s-specs"].status).toBe("pending");
  });

  test("reports tasks artifact as invalid when no checkboxes", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);
    writeFixture(esddPath, "changes/add-auth/proposal.md", "# Proposal");
    writeFixture(esddPath, "changes/add-auth/specs/auth.md", "# Spec");
    writeFixture(esddPath, "changes/add-auth/design.md", "# Design");
    writeFixture(esddPath, "changes/add-auth/tasks.md", "No checkboxes here");

    const { json } = await run("status", ["add-auth", "--plan"], { esddPath });

    expect(json.plan.artifacts["g-tasks"].status).toBe("invalid");
  });

  test("reports tasks artifact as ready with valid checkboxes", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);
    writeFixture(esddPath, "changes/add-auth/proposal.md", "# Proposal");
    writeFixture(esddPath, "changes/add-auth/specs/auth.md", "# Spec");
    writeFixture(esddPath, "changes/add-auth/design.md", "# Design");
    writeFixture(esddPath, "changes/add-auth/tasks.md", "## Group 1\n- [ ] 1.1 Do something");

    const { json } = await run("status", ["add-auth", "--plan"], { esddPath });

    expect(json.plan.artifacts["g-tasks"].status).toBe("ready");
  });

  test("archive returns empty workflow for non-archive workflow", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);
    writeFixture(esddPath, "changes/quick-fix/.keep", "");
    writeYamlFixture(esddPath, "changes/quick-fix/change.yaml", { workflow: "spec-local" });

    const { json } = await run("status", ["quick-fix", "--archive"], { esddPath });

    expect(json.archive.workflow).toEqual([]);
  });

  test("uses per-change workflow from change.yaml", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath, { workflows: CUSTOM_WORKFLOWS });
    writeFixture(esddPath, "changes/quick-fix/.keep", "");
    writeYamlFixture(esddPath, "changes/quick-fix/change.yaml", { workflow: "light" });

    const { json, exitCode } = await run("status", ["quick-fix"], { esddPath });

    expect(exitCode).toBe(0);
    expect(json.plan.workflow).toEqual(["s-proposal", "g-tasks"]);
    expect(json.plan.artifacts["s-proposal"]).toBeDefined();
    expect(json.plan.artifacts["s-design"]).toBeUndefined();
  });

  test("falls back to project default without change.yaml", async () => {
    const esddPath = createTmpDir();
    initFixture(esddPath);
    writeFixture(esddPath, "changes/add-auth/.keep", "");

    const { json } = await run("status", ["add-auth"], { esddPath });

    expect(json.plan.workflow).toEqual(["s-proposal", "s-specs", "s-design", "g-tasks"]);
  });
});
