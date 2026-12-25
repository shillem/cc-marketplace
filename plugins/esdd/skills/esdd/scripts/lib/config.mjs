import { resolve } from "path";
import {
  assetsPath,
  changePath,
  esddPath,
  exists,
  fromCwd,
  isMultiFileOutput,
  readYaml,
  writeYaml
} from "./fs-utils.mjs";
import { CliError } from "./errors.mjs";

export class Config {
  #baseSchema = readYaml(resolve(assetsPath(), "schema.yaml"));
  #userConfig = this.initialized ? (readYaml(configPath()) ?? {}) : {};

  get initialized() {
    return exists(configPath());
  }

  get defaultWorkflow() {
    return this.#baseSchema.workflow;
  }

  get domains() {
    const domains = this.#userConfig.domains ?? [];

    if (!Array.isArray(domains)) {
      throw new CliError(`'domains' must be a list in ${fromCwd(configPath())}`);
    }

    return domains;
  }

  get workflows() {
    const workflows = { ...this.#baseSchema.workflows, ...this.#userConfig.workflows };

    return Object.entries(workflows).map(([name, { description }]) => ({ name, description }));
  }

  requireWorkflow(name) {
    const names = this.workflows.map(w => w.name);

    if (!names.includes(name)) {
      throw new CliError(`Unknown workflow '${name}'. Available: ${names.join(", ")}`);
    }
  }

  // Resolves the given workflow, or the project's default.
  schema(workflowName) {
    if (!this.initialized) {
      throw new CliError("ESDD not initialized. Run /esdd init first.");
    }

    return resolveSchema(
      this.#baseSchema,
      this.#userConfig,
      workflowName ?? this.#userConfig.workflow ?? this.defaultWorkflow
    );
  }

  changeSchema(changeName) {
    const path = changePath(changeName);

    if (this.initialized && !exists(path)) {
      throw new CliError(`Change '${changeName}' not found`);
    }

    const changeConfigPath = resolve(path, "change.yaml");

    if (!exists(changeConfigPath)) return this.schema();

    const workflow = readYaml(changeConfigPath)?.workflow;

    if (!workflow) {
      throw new CliError(`No workflow set in ${fromCwd(changeConfigPath)}`);
    }

    return this.schema(workflow);
  }

  registerDomains(registered) {
    const domains = new Map(this.domains.map(d => [d.name, d]));

    for (const { name, description } of registered) {
      domains.set(name, { ...domains.get(name), name, description });
    }

    writeYaml(configPath(), { ...this.#userConfig, domains: [...domains.values()] });
  }
}

export function configPath() {
  return resolve(esddPath(), "config.yaml");
}

function resolveSchema(schema, config, workflowName) {
  const workflow = config.workflows?.[workflowName] ?? schema.workflows[workflowName];

  if (!workflow) {
    throw new CliError(`Workflow '${workflowName}' not found`);
  }

  const available = mergeArtifacts(schema.artifacts, config.artifacts);
  const phases = {
    plan: workflow.plan ?? [],
    apply: workflow.apply ?? [],
    archive: workflow.archive ?? []
  };
  const artifacts = {};
  const errors = [];

  if (phases.plan.length === 0) errors.push("Plan phase is empty");
  if (phases.apply.length === 0) errors.push("Apply phase is empty");

  for (const [phase, ids] of Object.entries(phases)) {
    for (const id of new Set(ids)) {
      if (ids.indexOf(id) !== ids.lastIndexOf(id)) {
        errors.push(`Duplicate artifact ID in ${phase} phase: ${id}`);
      }

      const artifact = available[id];

      if (!artifact) {
        errors.push(`Artifact '${id}' not found in artifacts`);
        continue;
      }

      if (!artifact.output) {
        errors.push(`Artifact '${id}' has no output`);
      } else if (phase === "apply" && isMultiFileOutput(artifact.output)) {
        errors.push(`Artifact '${id}' must be a single file to be used in the apply phase`);
      }

      const { instruction, instruction_addendum: addendum, ...settings } = artifact[phase] ?? {};

      if (!instruction) {
        errors.push(`Artifact '${id}' has no ${phase}.instruction`);
      }

      artifacts[id] ??= { description: artifact.description, output: artifact.output };
      artifacts[id][phase] = {
        instruction: addendum ? `${instruction}\n${addendum}` : instruction
      };

      if (phase === "plan") {
        const templatePath = settings.template ? findTemplate(settings.template) : null;

        if (settings.template && !templatePath) {
          errors.push(`Template '${settings.template}' of artifact '${id}' not found`);
        }

        artifacts[id].plan.templatePath = templatePath;
        artifacts[id].plan.review = settings.review === true;
      }

      if (phase === "archive") {
        artifacts[id].archive.registersDomains = settings.registers_domains === true;
      }
    }
  }

  if (errors.length > 0) throw new CliError(errors.join("; "));

  return { workflow: workflowName, phases, artifacts };
}

// Project artifacts override built-in ones key by key, and phase settings within each phase.
function mergeArtifacts(base, overrides) {
  const merged = { ...base };

  for (const [id, override] of Object.entries(overrides ?? {})) {
    merged[id] = { ...base[id] };

    for (const [key, value] of Object.entries(override)) {
      const current = merged[id][key];
      merged[id][key] =
        isPlainObject(current) && isPlainObject(value) ? { ...current, ...value } : value;
    }
  }

  return merged;
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function findTemplate(template) {
  return (
    [esddPath(), assetsPath()].map(dir => resolve(dir, "templates", template)).find(exists) ?? null
  );
}
