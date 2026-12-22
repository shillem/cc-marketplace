import { statSync } from "fs";
import { relative } from "path";
import { artifactFiles, artifactPath, changePath, exists, readText } from "./fs-utils.mjs";
import { CliError } from "./errors.mjs";
import { parseTasks } from "./tasks.mjs";

export function computeChange(changeName, schema, lastPhase = "archive") {
  const { plan, apply, archive } = schema.phases;
  const tasks = new Map();

  for (const id of apply) {
    const path = artifactPath(changeName, schema.artifacts[id].output);
    if (exists(path)) tasks.set(id, parseTasks(readText(path)));
  }

  const entry = { name: changeName };

  if (lastPhase === "archive") {
    entry.archive = { workflow: archive };
  }

  if (lastPhase !== "plan") {
    entry.apply = { workflow: apply, artifacts: applyStatus(apply, tasks) };
  }

  entry.plan = { workflow: plan, artifacts: planStatus(changeName, schema, tasks) };

  return entry;
}

// Status for overviews of several changes. A change that cannot be read is reported in its own entry.
export function summarizeChange(config, changeName, lastPhase) {
  try {
    const schema = config.changeSchema(changeName);
    const entry = computeChange(changeName, schema, lastPhase);

    for (const [id, { status }] of Object.entries(entry.plan.artifacts)) {
      entry.plan.artifacts[id] = status;
    }

    for (const phase of [entry.plan, entry.apply]) {
      if (phase) phase.lastModified = lastModified(changeName, schema, phase.workflow);
    }

    return { entry, workflow: schema.workflow };
  } catch (err) {
    if (!(err instanceof CliError)) throw err;
    return { entry: { name: changeName, error: err.message } };
  }
}

function applyStatus(ids, tasks) {
  const artifacts = {};

  for (const id of ids) {
    const { groups, errors } = tasks.get(id) ?? { groups: [], errors: [] };
    const done = groups.length > 0 && errors.length === 0 && groups.every(g => g.done);

    artifacts[id] = {
      status: done ? "done" : "pending",
      groups: groups.map((g, i) => ({
        id: i + 1,
        name: g.name,
        status: g.done ? "done" : "pending"
      }))
    };
  }

  return artifacts;
}

function planStatus(changeName, schema, tasks) {
  const artifacts = {};
  let dependenciesExist = true;

  for (const id of schema.phases.plan) {
    const files = artifactFiles(changeName, schema.artifacts[id].output);

    if (files.length === 0) {
      artifacts[id] = { status: dependenciesExist ? "pending" : "blocked" };
      dependenciesExist = false;
      continue;
    }

    const errors = tasks.get(id)?.errors ?? [];

    artifacts[id] = {
      status: errors.length > 0 ? "invalid" : "ready",
      details: files.map(f => ({ path: relative(changePath(changeName), f.path), errors }))
    };
  }

  return artifacts;
}

function lastModified(changeName, schema, ids) {
  const times = ids
    .flatMap(id => artifactFiles(changeName, schema.artifacts[id].output))
    .map(file => statSync(file.path).mtimeMs);

  return new Date(Math.max(0, ...times)).toISOString();
}
