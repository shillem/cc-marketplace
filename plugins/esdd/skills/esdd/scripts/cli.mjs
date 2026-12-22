#!/usr/bin/env node

import { output } from "./lib/fs-utils.mjs";
import { CliError } from "./lib/errors.mjs";

const ACTIONS = {
  archive: () => import("./actions/archive.mjs"),
  init: () => import("./actions/init.mjs"),
  instructions: () => import("./actions/instructions.mjs"),
  list: () => import("./actions/list.mjs"),
  new: () => import("./actions/new.mjs"),
  status: () => import("./actions/status.mjs"),
  view: () => import("./actions/view.mjs")
};

const [action, ...args] = process.argv.slice(2);

try {
  if (!Object.hasOwn(ACTIONS, action ?? "")) {
    throw new CliError(
      `Unknown action '${action ?? ""}'. Available: ${Object.keys(ACTIONS).join(", ")}`
    );
  }

  const { run } = await ACTIONS[action]();
  run(args);
} catch (err) {
  output({ error: err instanceof CliError ? err.message : err?.stack || String(err) });
  process.exitCode = 1;
}
