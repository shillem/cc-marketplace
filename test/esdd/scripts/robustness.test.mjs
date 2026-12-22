import { describe, test, expect } from "bun:test";
import { existsSync, readFileSync, rmSync } from "fs";
import { resolve } from "path";
import { load } from "../../../plugins/esdd/skills/esdd/scripts/vendor/js-yaml.mjs";
import { createTmpDir, initFixture, run, writeFixture, writeYamlFixture } from "./helpers.mjs";

function setup(options) {
  const esddPath = createTmpDir();
  initFixture(esddPath, options);
  return esddPath;
}

const SPEC = "---\ndescription: Authentication\n---\n# Auth";

describe("unreadable configuration", () => {
  test.each([
    ["malformed YAML", "workflow: [spec-global"],
    ["no workflow", "{}\n"],
    ["empty file", ""]
  ])("a change with a broken change.yaml never uses another workflow: %s", async (_, content) => {
    const esddPath = setup({ workflow: "spec-local" });
    writeFixture(esddPath, "changes/add-auth/change.yaml", content);

    const { json, exitCode } = await run("status", ["add-auth", "--archive"], { esddPath });

    expect(exitCode).toBe(1);
    expect(json.error).toContain("add-auth/change.yaml");
  });

  test("a malformed project config is reported instead of suggesting init", async () => {
    const esddPath = createTmpDir();
    writeFixture(esddPath, "config.yaml", "workflow: [contract");

    const { json, exitCode } = await run("list", [], { esddPath });

    expect(exitCode).toBe(1);
    expect(json.error).toContain("config.yaml");
    expect(json.error).not.toContain("not initialized");
  });

  test.each(["list", "view"])("%s shows a broken change next to working ones", async action => {
    const esddPath = setup();
    writeFixture(esddPath, "changes/good/proposal.md", "# Proposal");
    writeYamlFixture(esddPath, "changes/old/change.yaml", { workflow: "gone" });

    const { json, exitCode } = await run(action, [], { esddPath });
    const changes = json.changes ?? json.activeChanges;

    expect(exitCode).toBe(0);
    expect(changes.find(c => c.name === "good").plan.artifacts["s-proposal"]).toBe("ready");
    expect(changes.find(c => c.name === "old").error).toContain("gone");
  });

  test("a configured template that does not exist is reported", async () => {
    const esddPath = setup();
    writeYamlFixture(esddPath, "config.yaml", {
      workflow: "spec-global",
      artifacts: { "s-proposal": { plan: { template: "typo.md" } } }
    });

    const { json, exitCode } = await run("new", ["add-auth"], { esddPath });

    expect(exitCode).toBe(1);
    expect(json.error).toContain("typo.md");
    expect(existsSync(resolve(esddPath, "changes/add-auth"))).toBe(false);
  });

  test("an instruction addendum without a base instruction is reported", async () => {
    const esddPath = setup();
    writeYamlFixture(esddPath, "config.yaml", {
      workflow: "custom",
      artifacts: { notes: { output: "notes.md", plan: { instruction_addendum: "Be brief" } } },
      workflows: { custom: { plan: ["notes", "g-tasks"], apply: ["g-tasks"] } }
    });

    const { json, exitCode } = await run("new", ["add-auth"], { esddPath });

    expect(exitCode).toBe(1);
    expect(json.error).toContain("'notes' has no plan.instruction");
  });
});

describe("task lists", () => {
  async function taskStatus(tasks) {
    const esddPath = setup({ workflow: "contract" });
    writeFixture(esddPath, "changes/add-auth/plan.md", "plan");
    writeFixture(esddPath, "changes/add-auth/contracts.md", "contracts");
    writeFixture(esddPath, "changes/add-auth/tasks.md", tasks);
    const { json } = await run("status", ["add-auth", "--apply"], { esddPath });
    return {
      plan: json.plan.artifacts["g-tasks"].status,
      apply: json.apply.artifacts["g-tasks"].status,
      groups: json.apply.artifacts["g-tasks"].groups.map(g => g.status)
    };
  }

  test("an unchecked task without a description keeps its group pending", async () => {
    expect(await taskStatus("## 1. A\n- [x] 1.1 Done\n- [ ] 1.2\n")).toEqual({
      plan: "ready",
      apply: "pending",
      groups: ["pending"]
    });
  });

  test("a group without tasks makes the list invalid and is never done", async () => {
    expect(await taskStatus("## 1. A\n- [x] 1.1 Done\n## 2. B\n")).toEqual({
      plan: "invalid",
      apply: "pending",
      groups: ["done", "pending"]
    });
  });

  test("a task outside a group makes the list invalid and not done", async () => {
    expect(await taskStatus("- [ ] 0.1 Stray\n## 1. A\n- [x] 1.1 Done\n")).toEqual({
      plan: "invalid",
      apply: "pending",
      groups: ["done"]
    });
  });

  test.each([
    ["uppercase X", "## 1. A\n- [X] 1.1 Done\n"],
    ["Windows line endings", "## 1. A\r\n- [x] 1.1 Done\r\n"]
  ])("completed tasks are recognized: %s", async (_, tasks) => {
    expect(await taskStatus(tasks)).toEqual({ plan: "ready", apply: "done", groups: ["done"] });
  });
});

describe("archiving", () => {
  test("creates the archive folder when it is missing", async () => {
    const esddPath = setup();
    writeFixture(esddPath, "changes/add-auth/proposal.md", "# Proposal");
    rmSync(resolve(esddPath, "archive"), { recursive: true });

    const { json, exitCode } = await run("archive", ["add-auth"], { esddPath });

    expect(exitCode).toBe(0);
    expect(existsSync(resolve(json.archived.to, "proposal.md"))).toBe(true);
  });

  test("registers domains from specs with Windows line endings", async () => {
    const esddPath = setup();
    writeFixture(esddPath, "changes/add-auth/specs/auth.md", SPEC.replaceAll("\n", "\r\n"));

    await run("archive", ["add-auth"], { esddPath });

    const config = load(readFileSync(resolve(esddPath, "config.yaml"), "utf8"));
    expect(config.domains).toEqual([{ name: "auth", description: "Authentication" }]);
  });

  test("leaves the change active when its domains cannot be registered", async () => {
    const esddPath = setup();
    writeYamlFixture(esddPath, "config.yaml", { workflow: "spec-global", domains: { auth: {} } });
    writeFixture(esddPath, "changes/add-auth/specs/auth.md", SPEC);

    const { json, exitCode } = await run("archive", ["add-auth"], { esddPath });

    expect(exitCode).toBe(1);
    expect(json.error).toContain("domains");
    expect(existsSync(resolve(esddPath, "changes/add-auth/specs/auth.md"))).toBe(true);
  });

  test("reports a spec whose frontmatter cannot be read and leaves the change active", async () => {
    const esddPath = setup();
    writeFixture(esddPath, "changes/add-auth/specs/auth.md", "---\ndescription: [Auth\n---\n");

    const { json, exitCode } = await run("archive", ["add-auth"], { esddPath });

    expect(exitCode).toBe(1);
    expect(json.error).toContain("auth.md");
    expect(existsSync(resolve(esddPath, "changes/add-auth"))).toBe(true);
  });
});

describe("names and arguments", () => {
  test("a change can be named after a built-in object property", async () => {
    const esddPath = setup();
    await run("new", ["constructor"], { esddPath });

    const status = await run("status", ["constructor"], { esddPath });
    const list = await run("list", [], { esddPath });

    expect(status.exitCode).toBe(0);
    expect(list.json.changes[0].plan.artifacts["s-proposal"]).toBe("pending");
  });

  test.each([
    ["status", ["..", "--plan"]],
    ["instructions", ["..", "--plan", "--artifact", "s-proposal"]]
  ])("%s rejects a path as the change name", async (action, args) => {
    const { json, exitCode } = await run(action, args, { esddPath: setup() });

    expect(exitCode).toBe(1);
    expect(json.error).toContain("Invalid change name");
  });

  test("a change can have the same name as its workflow", async () => {
    const esddPath = setup();

    const { json } = await run("new", ["contract", "--workflow", "contract"], { esddPath });

    expect(json.name).toBe("contract");
    expect(json.plan.workflow).toEqual(["c-plan", "c-contracts", "g-tasks"]);
  });

  test("--workflow without a value does not create a change", async () => {
    const esddPath = setup();

    const { exitCode } = await run("new", ["add-auth", "--workflow"], { esddPath });

    expect(exitCode).toBe(1);
    expect(existsSync(resolve(esddPath, "changes/add-auth"))).toBe(false);
  });

  test.each([
    ["plan", ["--plan", "--artifact", "nope"]],
    ["apply", ["--apply", "--artifact", "g-tasks", "--group", "5"]],
    ["archive", ["--archive", "--artifact", "s-proposal"]]
  ])("instructions that cannot be built exit with an error: %s", async (_, args) => {
    const esddPath = setup();
    writeFixture(esddPath, "changes/add-auth/tasks.md", "## 1. A\n- [ ] 1.1 Task");

    const { json, exitCode } = await run("instructions", ["add-auth", ...args], { esddPath });

    expect(exitCode).toBe(1);
    expect(json.error).toBeString();
  });

  test("text inserted into instructions is kept as written", async () => {
    const esddPath = setup({ domains: [{ name: "auth", description: "Costs $& more" }] });
    writeFixture(esddPath, "changes/add-auth/.keep", "");

    const { json } = await run("instructions", ["add-auth", "--plan", "--artifact", "s-proposal"], {
      esddPath
    });

    expect(json.instruction).toContain("Costs $& more");
  });
});
