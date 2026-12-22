import { PHASE_OPTIONS, parse } from "../lib/args.mjs";
import { Config } from "../lib/config.mjs";
import { CliError } from "../lib/errors.mjs";
import { output } from "../lib/fs-utils.mjs";
import {
  buildApplyInstructions,
  buildArchiveInstructions,
  buildPlanInstructions
} from "../lib/instructions.mjs";

export function run(args) {
  const { positionals, values } = parse(args, {
    ...PHASE_OPTIONS,
    artifact: { type: "string" },
    group: { type: "string" }
  });
  const [changeName] = positionals;
  const { plan, apply, archive, artifact, group } = values;

  if (!changeName || !(plan || apply || archive)) {
    throw new CliError(
      "Usage: cli.mjs instructions <name> --plan --artifact <artifact> | --apply --artifact <artifact> --group <group-id> | --archive --artifact <artifact>"
    );
  }

  if (plan) {
    if (!artifact) throw new CliError("--plan requires --artifact <artifact>");
    output(buildPlanInstructions(new Config(), changeName, artifact));
  } else if (apply) {
    if (!artifact || !/^\d+$/.test(group ?? "")) {
      throw new CliError("--apply requires both --artifact <artifact> and --group <group-id>");
    }
    output(buildApplyInstructions(new Config(), changeName, artifact, Number(group)));
  } else {
    if (!artifact) throw new CliError("--archive requires --artifact <artifact>");
    output(buildArchiveInstructions(new Config(), changeName, artifact));
  }
}
