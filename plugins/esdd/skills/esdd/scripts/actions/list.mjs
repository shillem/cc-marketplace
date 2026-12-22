import { resolve } from "path";
import { PHASE_OPTIONS, lastPhase, parse } from "../lib/args.mjs";
import { Config } from "../lib/config.mjs";
import { esddPath, listDirs, output } from "../lib/fs-utils.mjs";
import { summarizeChange } from "../lib/status.mjs";

export function run(args) {
  const phase = lastPhase(parse(args, PHASE_OPTIONS).values);
  const config = new Config();
  config.schema(); // fails when the project config is missing or invalid

  output({
    changes: listDirs(resolve(esddPath(), "changes")).map(
      name => summarizeChange(config, name, phase).entry
    )
  });
}
