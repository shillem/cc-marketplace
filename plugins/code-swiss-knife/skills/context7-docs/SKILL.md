---
name: context7-docs
description: Fetches current, version-specific documentation, upgrade guides, and source code for external libraries, frameworks, SDKs, CLIs, and cloud products via Context7. Use when an answer or change depends on a library's exact API, configuration, or behavior and you are not certain your knowledge matches the version in use, when upgrading or migrating between versions, or when the user asks for official documentation.
compatibility: Requires ctx7 CLI
---

## Flow

Pick the command that matches the question:

| Need                                          | Command                                                                 |
| --------------------------------------------- | ----------------------------------------------------------------------- |
| Documentation for a question, any version     | `ctx7 search "<query>" --library <name>`                                |
| Several queries against the same library      | `ctx7 library <name> "<query>"`, then `ctx7 docs <libraryId> "<query>"` |
| Changes between two versions                  | `ctx7 get-upgrade-guide <libraryId> <from> [to]`                        |
| How the library actually implements something | `ctx7 code <libraryId> <pattern>`                                       |

`--library` accepts a name or a library ID and can be repeated for up to four libraries. Omit it only when the question does not name a library.

```bash
ctx7 search "How to clean up useEffect with async operations" --library React
```

## Budget

Do not run more than 3 lookups per question. Reading further pages of the same upgrade guide does not count. If the answer is still missing, use the best result you have.

## Resolve a Library

Use `ctx7 library` when you need a library ID: for `docs`, `get-upgrade-guide`, or `code`, or to choose between libraries with similar names. Use the official name with its punctuation (`Next.js`, not `nextjs`) and always pass a query; it affects ranking.

```bash
ctx7 library "Next.js" "How to set up app router with a proxy"
```

Choose by name and description first, then prefer more code snippets, higher source reputation, and higher benchmark score. If several plausible libraries remain, ask rather than guess. Library IDs start with `/`, such as `/vercel/next.js`. Results marked "Source code: searchable with ctx7 code" support `ctx7 code`.

## Versions

When the answer depends on a version, check the project's manifest or lockfile for it. Resolve the library first and pick an ID whose `Versions` list covers it; searching by name alone can select a library without versioned docs and silently serve current documentation. Pass the version as written in the project, even if it is not listed exactly; Context7 serves the closest indexed version.

```bash
ctx7 search "How to set up app router" --library /vercel/next.js --library-version 15.4.3
ctx7 docs /vercel/next.js "How to set up app router" --tag ^15.4.3
```

If the output carries a version note saying the version is not indexed, tell the user the answer reflects current documentation.

## Write Queries

Describe what to look up in the documentation, in the library's own terms: its APIs, options, concepts, and error names. Do not paste project code, configuration, or error output; restate the problem generically, because queries go to a third-party service. Keep each query to one topic; run a separate query per concept unless the question is about how they interact.

| Quality         | Example                                                 |
| --------------- | ------------------------------------------------------- |
| Good            | `"How to set up authentication with JWT in Express.js"` |
| Bad (too vague) | `"auth"`                                                |
| Bad (too broad) | `"routing and auth and caching in Next.js"`             |

Add `--language <name>` to `search` or `docs` when the library has examples in several languages, so examples in the project's language rank first.

## Upgrade Between Versions

`get-upgrade-guide` lists codemods, breaking changes, deprecations, and API changes between two versions. Pass the exact installed version as `fromVersion`; a bare major such as `14` means the newest release of that line. Long guides are paginated with `--page`; read every page the guide says the migration needs before changing code.

```bash
ctx7 get-upgrade-guide /vercel/next.js 14.2.35 15
```

## Read Library Source

Use `ctx7 code` when documentation does not settle how the library behaves, such as defaults, edge cases, or undocumented options. It searches the library's source at the indexed docs commit, or at `--tag <git tag or commit>`.

```bash
ctx7 code /colinhacks/zod safeParse --op definition
ctx7 code /colinhacks/zod --op read --path packages/zod/src/v4/core/parse.ts#L80-L100
```

`--op` accepts `grep` (default, regex pattern), `definition`, `references`, `outline`, `read`, and `list`. Narrow searches with `--glob` and `--path`.

## Using the Output

Cite the library ID and version you used so the user can verify. Documentation describes official behavior, not common practice.

If the documentation you need is unavailable or ambiguous, state the limitation and use the closest authoritative result rather than guessing.
