## Plan Loop

**Expects from calling action:** `<change-name>` and optional `--fast` flag.

Loop through the `plan.workflow` array.

a. **For each artifact with `pending` status**:

- Get instructions by running the CLI script: `node <skill-dir>/scripts/cli.mjs instructions "<change-name>" --plan --artifact <artifact>`
- The JSON output includes:
  - `review`: Whether to run a review phase after generating
  - `instruction`: Specific guidance for the artifact
  - `outputPath`: Where to write the artifact
  - `templatePath`: Where to source the template for the artifact
  - `dependencies`: Planning input files, with a description of what each artifact contains
- Read all dependencies for context
- Investigate the code relevant to this artifact's responsibility before drafting, and reference concrete files, modules or APIs rather than assumptions. Keep unverified external facts and unstated preferences out of the artifact.
- When an unresolved choice would change expected behavior or scope, ask the user as soon as you find it, before finishing the artifact. Do not save it for a later review. If the user defers it, record it as described under **Resolve open questions**. Under `--fast`, decide when safe and record the decision with its rationale. Stop and ask when uncertainty prevents a sound decision.
- Create the artifact using the `instruction` guidance and template provided
- When work on this artifact changes something an earlier artifact owns, rewrite that part of the earlier artifact
- After creating the artifact, run the CLI script: `node <skill-dir>/scripts/cli.mjs status "<change-name>" --plan`
- If the artifact has status `invalid`, fix the reported errors and rerun status before continuing. Ask the user only if a fix requires a decision. If the artifact remains invalid and no further fix can be made without user input, report the remaining errors and wait. Do not start a review or the next artifact until this one is `ready`.
- **If `review` is `true` AND `--fast` is absent**, run a review phase once the artifact is `ready`. It covers this artifact and any earlier ones written since the last review:
  1. **Surface**: present the key decisions, assumptions, and patterns you followed while creating the artifacts
  2. **Resolve open questions**: present each unresolved question the artifacts record and get the user's input. If the user defers one, keep it in its artifact using its configured format, or next to the related content if none is specified, and note what work depends on it. Resolve the question before writing content that depends on its answer; unrelated work can continue.
  3. **Revise**: if the user provides corrections, follow [revision](shared-revision.md) for the affected artifacts, then return to this loop
- **If `review` is `true` AND `--fast` is present**, skip the review pause.

b. **Continue with the next artifact, if any**

- After a review phase, confirm the user is ready before starting the next artifact. Otherwise, continue directly
- Repeat until all artifacts are in `ready` status, then end the loop
