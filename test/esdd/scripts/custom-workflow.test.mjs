import { describe, test, expect } from "bun:test";
import { existsSync, readFileSync } from "fs";
import { resolve } from "path";
import { load } from "../../../plugins/esdd/skills/esdd/scripts/vendor/js-yaml.mjs";
import { createTmpDir, run, writeFixture, writeYamlFixture } from "./helpers.mjs";

const CONFIG = {
  workflow: "decide",
  workflows: {
    decide: { plan: ["brief", "decisions", "steps"], apply: ["steps"], archive: ["decisions"] }
  },
  artifacts: {
    brief: {
      description: "What we need to decide",
      output: "brief.md",
      plan: { instruction: "Write the brief" }
    },
    decisions: {
      output: "decisions/{id}.md",
      plan: { instruction: "Write the decisions", review: true },
      archive: { instruction: "Publish the decisions" }
    },
    steps: {
      output: "steps.md",
      plan: { instruction: "Write the steps" },
      apply: { instruction: "Do {{TASK_GROUP}}" }
    }
  }
};

describe("custom workflow with its own artifacts", () => {
  test("runs from creation to archive without built-in artifacts or domains", async () => {
    const esddPath = createTmpDir();
    writeYamlFixture(esddPath, "config.yaml", CONFIG);
    writeFixture(esddPath, "archive/.keep", "");

    await run("new", ["pick-queue"], { esddPath });
    writeFixture(esddPath, "changes/pick-queue/brief.md", "# Brief");
    writeFixture(
      esddPath,
      "changes/pick-queue/decisions/use-sqs.md",
      "---\ndescription: Use SQS\n---\n# Use SQS"
    );
    writeFixture(esddPath, "changes/pick-queue/steps.md", "## 1. Queue\n\n- [x] 1.1 Create it");

    const status = await run("status", ["pick-queue", "--archive"], { esddPath });
    const ready = Object.entries(status.json.plan.artifacts).map(([id, a]) => [id, a.status]);
    expect(ready).toEqual([
      ["brief", "ready"],
      ["decisions", "ready"],
      ["steps", "ready"]
    ]);
    expect(status.json.apply.artifacts.steps.status).toBe("done");

    const apply = await run(
      "instructions",
      ["pick-queue", "--apply", "--artifact", "steps", "--group", "1"],
      { esddPath }
    );
    expect(apply.json.instruction).toBe("Do 1. Queue");
    expect(apply.json.dependencies).toEqual([
      {
        description: "What we need to decide",
        paths: [expect.stringContaining("changes/pick-queue/brief.md")]
      },
      { paths: [expect.stringContaining("changes/pick-queue/decisions/use-sqs.md")] }
    ]);

    const publish = await run(
      "instructions",
      ["pick-queue", "--archive", "--artifact", "decisions"],
      { esddPath }
    );
    expect(publish.json.instruction).toBe("Publish the decisions");

    const archive = await run("archive", ["pick-queue"], { esddPath });
    expect(archive.exitCode).toBe(0);
    expect(archive.json.domains).toBeUndefined();
    expect(existsSync(resolve(esddPath, "changes/pick-queue"))).toBe(false);
    expect(load(readFileSync(resolve(esddPath, "config.yaml"), "utf8"))).toEqual(CONFIG);
  });
});
