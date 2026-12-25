# Changelog

## 1.4.1 (2026-12-25)

### Changed

- Prove contracts with integration or component tests where users or callers rely on the behavior, and keep unit tests for cases that are impractical to cover there. Previously, contracts asked for the lowest realistic level, which favored unit tests
- Tell agents what each input artifact contains, using its `description`. In the output of `instructions`, `dependencies` now lists a `description` and `paths` per artifact instead of plain paths
- Remove the test-writing guidance from the built-in apply instruction, so implementation follows the workflow's artifacts and the project's own conventions

## 1.4.0 (2026-12-22)

### Breaking

- Rename the built-in artifacts and their templates: `proposal`, `specs`, `design` and `tasks` are now `s-proposal`, `s-specs`, `s-design` and `g-tasks`. Rename them in custom workflows, which otherwise fail, and in artifact overrides and `.ai/esdd/templates/`, where the old names no longer have any effect. Files inside a change keep their names
- Remove the `document` command and the `--domain` option of `init`. Domains are now registered only when a change is archived
- Require `archive.registers_domains: true` on custom multi-file artifacts whose files should be registered as domains
- Report configured templates that do not exist, and `change.yaml` files that are malformed or name no workflow, instead of ignoring them
- Report a task list as invalid when a task is outside a group or a group has no tasks, such as a `## Notes` heading

### Added

- Add the `contract` workflow (plan → contracts → tasks) and make it the default for new projects. Each contract states what must hold, why, and what tests must prove; after the change, the tests preserve the behavior. `spec-global` and `spec-local` remain available, and existing projects keep their configured workflow
- Have implementing agents report situations the plan does not cover, and ask the user before the groups they affect

### Changed

- Write tests from the required behavior and its reason, at the lowest realistic level, and confirm that each can fail
- Require evidence for each acceptance case during verification, normally a passing test that would fail if the behavior broke. Checks that need a person are listed under `To confirm` and wait for the user's results
- Pause planning only after artifacts marked for review; each review also covers the artifacts written since the last one, so specs are now reviewed with the design
- Ask about choices that affect behavior or scope as soon as they are found
- Suggest `contract` when a change in a spec workflow leaves every domain's requirements as they are
- Describe ESDD independently of the workflow in use
- Simplify the scripts and update the bundled `js-yaml` to 5.6.1

### Fixed

- Never fall back to another workflow when a change's configuration cannot be read, which could archive a change without merging its specs
- Show the YAML error for a malformed `config.yaml` instead of suggesting `/esdd init`
- Keep `list` and `view` working when one change is broken, and show its error
- Keep a group pending when an unchecked task has no description
- Create the `archive` folder when it is missing, and register domains before moving the change so that a failed archive can be retried
- Read task lists and spec frontmatter with Windows line endings
- Validate change names in every command, accept names such as `constructor`, and allow a change to share its workflow's name
- Exit with an error code when `instructions` fails

## 1.3.3 (2026-12-07)

### Changed

- Show the user the full verification report, unaltered, whether a subagent or an inline review produced it

## 1.3.2 (2026-11-13)

### Changed

- After applying verification fixes, verify and archive report the changes and ask whether to re-verify instead of re-verifying automatically; archive can also proceed without re-verifying
- Stop and report when an accepted verification fix cannot be applied
- Ask for the user's decision on verification issues in plain prose instead of appending a fixed `NEXT STEP` block

## 1.3.1 (2026-11-12)

### Changed

- End each verification issue with a recommendation to update artifacts, implementation or both, with the reason; verify and archive ask to accept the recommendations or name exceptions instead of offering one update choice for the whole report
- Limit specs to what actors can rely on; keep exact labels, layout, help-text wording and implementation mechanisms out of specs
- Flag artifact content that its instructions exclude during verification
- Route every artifact correction through revision, so edits load the current artifact instructions

## 1.3.0 (2026-11-03)

### Breaking

- Rename the built-in workflows: `spec-anchored` is now `spec-global` and `spec-first` is now `spec-local`. Update `workflow` in `config.yaml` and in the `change.yaml` of in-flight changes
- Remove the `brief` artifact and the `spec-anchored-quick` and `spec-first-quick` workflows. Finish in-flight brief changes before upgrading, or split each brief into a proposal and a design
- Rename verification severities to CRITICAL / MAJOR / MINOR

### Changed

- Plan every built-in workflow through proposal → specs → design → tasks, so specs are written before an approach is chosen
- Limit the proposal to why, scope, domains and external impact; design owns code-level investigation
- State guidance shared by all planning artifacts once in the plan loop, and define each artifact by its own sections and inputs
- Write and correct artifacts as first drafts, with no trace of earlier versions
- Have tasks reference requirement names instead of restating scenarios or cases
- Flag abandoned tests alongside abandoned mechanisms during verification
- Remove the robustness checklists from planning and verification; projects that want that guidance can add it through `instruction_addendum`
- Remove instruction lines that guarded against single past incidents

## 1.2.0 (2026-10-16)

### Changed

- Remove the availability-based delegation nudge for code corrections; keep subagent instructions for apply groups, verification, and archive unchanged

## 1.1.13 (2026-10-16)

### Changed

- Allow authorized post-apply code corrections in conversation without reopening task groups or running apply again
- Keep artifact revisions focused on the current target, not repair history; continue remains artifact-only, including after apply
- Share change selection across actions and use configured artifact instructions during revision and verification instead of assuming built-in artifact names and formats
- Let verification and archive update artifacts, implementation, or both, then recheck status and verification

### Fixed

- Complete authorized corrections outside surviving pending task groups before declaring apply complete
- Stop on conflicting planning inputs instead of assuming later artifacts supersede earlier ones

## 1.1.12 (2026-10-16)

### Changed

- Preserve complete worker prompts for apply, archive, and verification, with each apply worker handling one task group and each archive worker handling one artifact
- Require consecutive task numbering and checklist-only content, and limit implementation workers to changing checkbox states in the task list
- Repair invalid planning artifacts using their instructions and templates, then recheck status before continuing
- Require user approval for plan changes during implementation, preserve completed work, and recheck the revised plan before resuming

### Fixed

- Check task group status after each worker finishes and continue incomplete groups instead of advancing without a concrete blocker
- Stop archiving when verification fails or produces no usable report, recheck after user-directed updates, and confirm each artifact was processed before running the archive script

## 1.1.11 (2026-10-07)

### Changed

- Ground requirements in affected code and tests, describe outcomes and boundary constraints, and avoid unverified assumptions or invented performance targets
- Keep scenarios focused on distinct outcomes and contracts rather than an exhaustive list of triggers
- Resolve material behavior and scope choices before drafting dependent content, including under `--fast` when a safe decision is not possible
- Keep deferred questions in the artifact's configured format and identify which work depends on their answers
- Update specs when design investigation changes expected behavior, and reconcile planning artifacts with user approval when implementation reveals a design issue
- Clarified custom artifact support and the need to adapt inherited instructions when workflow steps or templates change

### Fixed

- Apply requirement renames before modifications during archive, using the new name when a requirement is both renamed and modified

## 1.1.10 (2026-08-25)

### Changed

- Added applicable robustness guidance for persisted state, background work, retries, time boundaries, external systems, and versioned configuration across proposals, specs, and designs
- Extended verification to flag material failure modes that are neither specified nor handled by the implementation

## 1.1.9 (2026-07-08)

### Changed

- Generalized tool-specific references for user prompts, progress tracking, isolated review, and subagent fallback behavior across ESDD workflows

## 1.1.8 (2026-07-06)

### Changed

- Added init gating before ESDD action dispatch while leaving help and explore flows available without initialization
- Tightened planning guidance to require code investigation, concise artifacts, open-question handling, task traceability, and clearer dependency ordering
- Updated workflow and configuration documentation to show the current custom workflow and domain list shapes

### Fixed

- Report missing changes through shared config validation during archive/status resolution
- Require a valid integer group id for apply instructions
- Route CLI errors through action-level handling so configuration and unexpected failures are reported consistently

## 1.1.7 (2026-07-01)

### Changed

- Moved ESDD action and documentation references into the skill-local `references` directory
- Updated skill entrypoint and nested reference links to resolve the relocated files

## 1.1.6 (2026-06-03)

### Changed

- Clarified verification discrepancy follow-up so reports name whether to update artifacts or implementation before asking the user how to proceed

## 1.1.5 (2026-05-28)

### Changed

- Tightened task artifact guidance so task groups use concise deliverable titles, avoid generic suffixes like “Slice”, and keep testing or regression work inside the relevant implementation slice

## 1.1.4 (2026-05-28)

### Changed

- Made `/esdd document --scan <glob>` required and shared across all requested domains
- Clarified that `/esdd document` explores the shared scan scope per domain using the domain name and resolved description
- Removed project map fallback guidance from document bootstrap instructions

## 1.1.3 (2026-05-27)

### Changed

- Simplified `/esdd verify` and `/esdd archive` discrepancy handling so commands always output the verification report, then ask how to proceed without prescriptive reconciliation choices
- Tightened task artifact guidance so tasks stay focused on implementation slices and avoid standalone verification, readiness review, archiving, or summary checklist items
- Clarified verification recommendations must reference existing files and must not suggest creating new artifact files

## 1.1.2 (2026-05-27)

### Changed

- Added explicit “Show verification report” choices to `/esdd verify` and `/esdd archive` discrepancy handling
- Kept shared verification instructions focused on producing priority-grouped issue reports while command flows decide when to display them

## 1.1.1 (2026-05-27)

### Changed

- Clarified verification reports so discrepancies must identify relevant artifact/code paths, line references when available, the mismatch, and an actionable recommendation
- Moved discrepancy reconciliation choices into `/esdd verify` and `/esdd archive`, including explicit options to reconcile artifacts, reconcile code, continue archiving, or stop as appropriate

## 1.1.0 (2026-05-25)

### Changed

- Removed the `CLAUDE.md` constitution check from `/esdd init --status`, `/esdd init --survey`, `/esdd view`, and related skill guidance
- Updated ESDD documentation to describe project context as existing project instructions plus accumulated domain specs instead of required `Project Map` and `Tech Stack` sections

## 1.0.9 (2026-05-18)

### Changed

- Added a compact `/esdd` help summary for empty or unknown actions, with inline usage and key flags across the README and commands reference
- Clarified `/esdd document` so domain descriptions can be omitted when `--scan` is provided, and updated the document/init guidance to explain how descriptions are resolved
- Tightened verification follow-up guidance when reconciling change artifacts after review

### Fixed

- Corrected `/esdd verify` to request archive-level status data before verification
- Corrected `/esdd view` phase rendering so multi-step workflows display as a readable comma-separated list

## 1.0.8 (2026-05-12)

### Changed

- Normalized wording and sentence punctuation across the README, skill docs, and schema guidance for cleaner, more consistent instructions

## 1.0.7 (2026-04-28)

### Changed

- Replaced relative `node scripts/cli.mjs ...` examples with `node <skill-dir>/scripts/cli.mjs ...` across the ESDD skill docs so commands resolve correctly from any working directory
- Simplified skill markdown headings by removing redundant `ESDD` prefixes and standardizing section titles

## 1.0.6 (2026-04-24)

### Changed

- Tightened the skill description so ESDD only triggers on explicit requests, ESDD-specific references, or existing ESDD changes
- Added explicit exclusions for ordinary coding, debugging, refactoring, and small code changes

## 1.0.5 (2026-04-23)

### Changed

- Clarified skill instructions to use generic ask, task, and subagent tool names instead of harness-specific labels
- Simplified `SKILL.md` action dispatch guidance and removed the outdated `allowed-tools` frontmatter entry

## 1.0.4 (2026-04-17)

### Changed

- Renamed `.docs/` to `docs/` so the plugin documentation directory is visible; README links updated accordingly
- Tightened skill step formatting: inlined Task-tool progress tracking into surrounding loop steps and removed redundant blank lines between step headings and bodies

## 1.0.3 (2026-04-09)

### Changed

- Consolidated standalone scripts into a single CLI entrypoint (`cli.mjs`) with action-based routing
- Replaced `CLAUDE_SKILL_DIR` with relative paths in all skill files
- Renamed `discussion` flag to `review` across schema, scripts, and plan-loop
- Adopted GIVEN/WHEN/THEN format (with AND chaining) for spec scenarios, replacing WHEN/THEN
- Streamlined design artifact by removing Open Questions and Migration Plan sections
- Clarified argument hints in SKILL.md and standardized command suggestion wording

## 1.0.2 (2026-04-08)

### Fixed

- Status script loop variable bug in plan status computation
- Archive phase missing from status output — `archive.workflow` was never produced

### Improved

- Status phases now cascade: `--archive` implies apply and plan, `--apply` implies plan
- Skill actions (`apply`, `verify`, `archive`) now request only the phases they need
- Minor wording fixes in document and verification instructions

## 1.0.1 (2026-04-07)

### Improved

- Replaced `TodoWrite` with Task tools (`TaskCreate`, `TaskGet`, `TaskList`, `TaskUpdate`) for progress tracking across apply, archive, document, and plan-loop actions
- Prefixed "Plan Loop" shared heading with "ESDD" for clarity

## 1.0.0

- Initial release
- Single `/esdd` skill with action dispatch (init, explore, new, continue, apply, verify, archive, view)
- Node.js scripts with vendored js-yaml for YAML processing
- Domain-based spec organization
- Customizable workflow via config.yaml
