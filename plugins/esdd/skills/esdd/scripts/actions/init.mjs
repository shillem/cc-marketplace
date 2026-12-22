import { resolve } from "path";
import { parse } from "../lib/args.mjs";
import { Config, configPath } from "../lib/config.mjs";
import { CliError } from "../lib/errors.mjs";
import { ensureDir, esddPath, exists, fromCwd, output, writeYaml } from "../lib/fs-utils.mjs";

export function run(args) {
  const { values } = parse(args, {
    status: { type: "boolean" },
    survey: { type: "boolean" },
    create: { type: "boolean" },
    workflow: { type: "string" }
  });

  if (values.status) {
    output({ initialized: exists(configPath()) });
  } else if (values.survey) {
    const { defaultWorkflow, workflows } = new Config();
    output({ defaultWorkflow, workflows });
  } else if (values.create) {
    create(values.workflow);
  } else {
    throw new CliError("Usage: cli.mjs init --status | --survey | --create [--workflow <name>]");
  }
}

function create(requestedWorkflow) {
  const config = new Config();

  if (config.initialized) {
    throw new CliError("ESDD is already initialized");
  }

  const workflow = requestedWorkflow ?? config.defaultWorkflow;
  config.requireWorkflow(workflow);

  writeYaml(configPath(), { workflow });

  for (const dir of ["archive", "changes", "templates"]) {
    ensureDir(resolve(esddPath(), dir));
  }

  output({ path: fromCwd(esddPath()), workflow });
}
