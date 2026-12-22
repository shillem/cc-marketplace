import { PHASE_OPTIONS, lastPhase, parse } from "../lib/args.mjs";
import { Config } from "../lib/config.mjs";
import { CliError } from "../lib/errors.mjs";
import { changePath, fromCwd, output } from "../lib/fs-utils.mjs";
import { computeChange } from "../lib/status.mjs";

export function run(args) {
  const { positionals, values } = parse(args, PHASE_OPTIONS);
  const [changeName] = positionals;

  if (!changeName) {
    throw new CliError("Usage: cli.mjs status <name> [--plan|--apply|--archive]");
  }

  const schema = new Config().changeSchema(changeName);

  output({
    ...computeChange(changeName, schema, lastPhase(values)),
    path: fromCwd(changePath(changeName))
  });
}
