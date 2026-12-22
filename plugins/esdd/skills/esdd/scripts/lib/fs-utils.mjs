import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "fs";
import { basename, dirname, relative, resolve } from "path";
import { fileURLToPath } from "url";
import { dump, load } from "../vendor/js-yaml.mjs";
import { CliError } from "./errors.mjs";

// Where an artifact is written: a file, or a folder when it has one file per domain.
export function artifactPath(changeName, output) {
  return resolve(
    changePath(changeName),
    isMultiFileOutput(output) ? output.slice(0, output.indexOf("{")) : output
  );
}

// The files an artifact has so far. For multi-file artifacts, `name` is the value of the placeholder.
export function artifactFiles(changeName, output) {
  const path = artifactPath(changeName, output);

  if (!isMultiFileOutput(output)) {
    return exists(path) ? [{ name: basename(path), path }] : [];
  }

  const suffix = output.slice(output.indexOf("}") + 1);

  return listEntries(path)
    .filter(entry => entry.isFile() && entry.name.endsWith(suffix))
    .map(entry => ({
      name: entry.name.slice(0, entry.name.length - suffix.length),
      path: resolve(path, entry.name)
    }));
}

export function assetsPath() {
  return resolve(dirname(fileURLToPath(import.meta.url)), "../../assets");
}

export function changePath(name) {
  if (!/^[a-z0-9][a-z0-9_-]*$/i.test(name)) {
    throw new CliError(
      `Invalid change name '${name}' (use alphanumeric characters, hyphens, underscores)`
    );
  }

  return resolve(esddPath(), "changes", name);
}

export function domainPath(name) {
  return resolve(domainsPath(), `${name}.md`);
}

export function domainsPath() {
  return resolve(esddPath(), "domains");
}

export function ensureDir(dirPath) {
  mkdirSync(dirPath, { recursive: true });
}

export function esddPath() {
  return resolve(process.env.ESDD_PATH || ".ai/esdd");
}

export function exists(filePath) {
  return existsSync(filePath);
}

export function fromCwd(filePath) {
  return relative(process.cwd(), filePath);
}

export function isMultiFileOutput(output) {
  return output.includes("{");
}

export function listDirs(dirPath) {
  return listEntries(dirPath)
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name);
}

export function output(data) {
  console.log(JSON.stringify(data, null, 2));
}

export function readFrontmatter(filePath) {
  const match = readText(filePath).match(/^---\r?\n([\s\S]*?)\r?\n---/);

  return match ? parseYaml(match[1], filePath) : null;
}

export function readText(filePath) {
  return readFileSync(filePath, "utf8");
}

export function readYaml(filePath) {
  return parseYaml(readText(filePath), filePath);
}

export function writeYaml(filePath, data) {
  ensureDir(dirname(filePath));
  writeFileSync(filePath, dump(data, { lineWidth: -1, noRefs: true }));
}

function listEntries(dirPath) {
  return exists(dirPath) ? readdirSync(dirPath, { withFileTypes: true }) : [];
}

function parseYaml(text, filePath) {
  if (!text.trim()) return null;

  try {
    return load(text);
  } catch (err) {
    throw new CliError(`Cannot read ${fromCwd(filePath)}: ${err.message}`);
  }
}
