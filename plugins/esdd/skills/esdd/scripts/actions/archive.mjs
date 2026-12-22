import { renameSync } from "fs";
import { resolve } from "path";
import { parse } from "../lib/args.mjs";
import { Config } from "../lib/config.mjs";
import { CliError } from "../lib/errors.mjs";
import {
  artifactFiles,
  changePath,
  ensureDir,
  esddPath,
  exists,
  fromCwd,
  isMultiFileOutput,
  output,
  readFrontmatter
} from "../lib/fs-utils.mjs";

export function run(args) {
  const [changeName] = parse(args).positionals;

  if (!changeName) {
    throw new CliError("Usage: cli.mjs archive <name>");
  }

  const config = new Config();
  const schema = config.changeSchema(changeName);
  const from = changePath(changeName);
  const archiveDir = resolve(esddPath(), "archive");
  const to = resolve(archiveDir, `${new Date().toISOString().slice(0, 10)}-${changeName}`);

  if (exists(to)) {
    throw new CliError(`Archive target already exists: ${fromCwd(to)}`);
  }

  const domains = describedDomains(changeName, schema);

  // Before the move, so that a failure leaves the change active and archiving can be retried.
  if (domains.length > 0) config.registerDomains(domains);

  ensureDir(archiveDir);
  renameSync(from, to);

  const response = { archived: { from: fromCwd(from), to: fromCwd(to) } };

  if (domains.length > 0) response.domains = domains.map(d => d.name);

  output(response);
}

function describedDomains(changeName, { phases, artifacts }) {
  return phases.archive
    .map(id => artifacts[id])
    .filter(artifact => artifact.archive.registersDomains && isMultiFileOutput(artifact.output))
    .flatMap(artifact => artifactFiles(changeName, artifact.output))
    .map(file => ({ name: file.name, description: readFrontmatter(file.path)?.description }))
    .filter(domain => domain.description);
}
