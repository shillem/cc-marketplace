import { resolve } from "path";
import { parse } from "../lib/args.mjs";
import { Config } from "../lib/config.mjs";
import { CliError } from "../lib/errors.mjs";
import { changePath, exists, output, writeYaml } from "../lib/fs-utils.mjs";
import { computeChange } from "../lib/status.mjs";

export function run(args) {
  const { positionals, values } = parse(args, { workflow: { type: "string" } });
  const [name] = positionals;

  if (!name) {
    throw new CliError("Usage: cli.mjs new <name> [--workflow <workflow>]");
  }

  const path = changePath(name);

  if (exists(path)) {
    throw new CliError(`Change '${name}' already exists`);
  }

  const config = new Config();
  if (values.workflow) config.requireWorkflow(values.workflow);

  const schema = config.schema(values.workflow);
  writeYaml(resolve(path, "change.yaml"), { workflow: schema.workflow });

  output(computeChange(name, schema));
}
