import { resolve } from "path";
import { Config } from "../lib/config.mjs";
import { esddPath, fromCwd, listDirs, output } from "../lib/fs-utils.mjs";
import { summarizeChange } from "../lib/status.mjs";

export function run() {
  const config = new Config();
  const { workflow, phases } = config.schema();

  output({
    path: fromCwd(esddPath()),
    workflows: config.workflows.map(w => w.name).join(", "),
    defaultWorkflow: `${workflow} = ${outputPhases(phases)}`,
    domains: config.domains.map(d => d.name).join(", "),
    activeChanges: listDirs(resolve(esddPath(), "changes")).map(name => buildEntry(config, name)),
    archivedChangesCount: listDirs(resolve(esddPath(), "archive")).length
  });
}

function buildEntry(config, changeName) {
  const { entry, workflow } = summarizeChange(config, changeName);

  if (entry.error) return entry;

  for (const phase of [entry.plan, entry.apply]) {
    phase.lastModified = relativeTime(phase.lastModified);
  }

  return { ...entry, workflow };
}

function outputPhases(values) {
  return Object.keys(values)
    .map(p => `${p} (${values[p].join(" → ")})`)
    .join(", ");
}

function relativeTime(iso) {
  const epoch = new Date(iso);
  if (epoch.getTime() === 0) return null;
  const ms = Date.now() - epoch.getTime();
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
