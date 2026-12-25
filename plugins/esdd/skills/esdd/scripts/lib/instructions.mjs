import {
  artifactFiles,
  artifactPath,
  domainPath,
  domainsPath,
  exists,
  fromCwd,
  isMultiFileOutput,
  readText
} from "./fs-utils.mjs";
import { CliError } from "./errors.mjs";
import { parseTasks } from "./tasks.mjs";

export function buildPlanInstructions(config, changeName, artifactId) {
  const { phases, artifacts } = config.changeSchema(changeName);

  if (!phases.plan.includes(artifactId)) {
    throw new CliError(`Artifact '${artifactId}' not found in plan phase`);
  }

  const { output, plan } = artifacts[artifactId];

  return {
    review: plan.review,
    templatePath: plan.templatePath,
    instruction: fill(plan.instruction, "DOMAINS", formatDomains(config.domains)),
    outputPath: fromCwd(artifactPath(changeName, output)),
    dependencies: formatDependencies(
      changeName,
      artifacts,
      phases.plan.slice(0, phases.plan.indexOf(artifactId))
    )
  };
}

export function buildApplyInstructions(config, changeName, artifactId, groupId) {
  const { phases, artifacts } = config.changeSchema(changeName);

  if (!phases.apply.includes(artifactId)) {
    throw new CliError(`Artifact '${artifactId}' is not in the apply phase`);
  }

  const { output, apply } = artifacts[artifactId];
  const path = artifactPath(changeName, output);

  if (!exists(path)) {
    throw new CliError(`${output} not found`);
  }

  const { groups } = parseTasks(readText(path));
  const group = groups[groupId - 1];

  if (!group) {
    throw new CliError(`Group id ${groupId} out of range (1-${groups.length})`);
  }

  return {
    instruction: fill(apply.instruction, "TASK_GROUP", group.name),
    outputPath: fromCwd(path),
    dependencies: formatDependencies(
      changeName,
      artifacts,
      phases.plan.filter(id => !phases.apply.includes(id))
    )
  };
}

export function buildArchiveInstructions(config, changeName, artifactId) {
  const { phases, artifacts } = config.changeSchema(changeName);

  if (!phases.archive.includes(artifactId)) {
    throw new CliError(`Artifact '${artifactId}' is not in the archive phase`);
  }

  const { output, archive } = artifacts[artifactId];

  if (!isMultiFileOutput(output)) {
    const deltas = `- ${fromCwd(artifactPath(changeName, output))}`;
    const domains = `- ${fromCwd(domainsPath())}`;

    return { instruction: fill(fill(archive.instruction, "DELTAS", deltas), "DOMAINS", domains) };
  }

  const files = artifactFiles(changeName, output);

  if (files.length === 0) return { instruction: null };

  const deltas = files.map(f => `- [${f.name}](${fromCwd(f.path)})`).join("\n");
  const domains = formatDomains(
    files.map(f => config.domains.find(d => d.name === f.name) ?? { name: f.name })
  );

  return { instruction: fill(fill(archive.instruction, "DELTAS", deltas), "DOMAINS", domains) };
}

function formatDependencies(changeName, artifacts, ids) {
  return ids
    .map(id => ({
      description: artifacts[id].description,
      paths: artifactFiles(changeName, artifacts[id].output).map(file => fromCwd(file.path))
    }))
    .filter(({ paths }) => paths.length > 0);
}

function fill(instruction, placeholder, text) {
  // A function, because `$` sequences in a replacement string have a special meaning.
  return instruction.replace(`{{${placeholder}}}`, () => text);
}

// Links to where each domain's spec is or, for a new domain, will be.
function formatDomains(domains) {
  if (domains.length === 0) return "No domains defined yet.";

  return domains
    .map(({ name, description }) => {
      const link = `- [${name}](${fromCwd(domainPath(name))})`;
      return description ? `${link}: ${description}` : link;
    })
    .join("\n");
}
