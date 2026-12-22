import { parseArgs } from "util";
import { CliError } from "./errors.mjs";

export const PHASE_OPTIONS = {
  plan: { type: "boolean" },
  apply: { type: "boolean" },
  archive: { type: "boolean" }
};

export function parse(args, options = {}) {
  try {
    return parseArgs({ args, options, allowPositionals: true });
  } catch (err) {
    throw new CliError(err.message);
  }
}

// Status for a phase includes the phases before it; without a flag, all are included.
export function lastPhase(values) {
  if (values.archive) return "archive";
  if (values.apply) return "apply";
  return values.plan ? "plan" : "archive";
}
