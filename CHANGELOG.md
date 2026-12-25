# Changelog

## [1.8.1] - 2026-12-25

### Updated

- **esdd** plugin bumped to 1.4.1 — contracts favor integration and component tests over unit tests, agents are told what each input artifact contains, and the built-in apply instruction is shorter and no longer includes test-writing guidance

## [1.8.0] - 2026-12-22

### Updated

- **esdd** plugin bumped to 1.4.0 — add `contract` as the default workflow (plan → contracts → tasks), where tests carry the agreed behavior forward and no specs need maintaining; rename built-in artifacts, remove the `document` command, tighten testing and verification guidance, and make the scripts simpler and stricter about broken files

## [1.7.1] - 2026-12-15

### Updated

- **code-swiss-knife** plugin bumped to 1.6.1 — `code-reviewer` sends the investigator task exactly as written, with only neutral facts in its fields, and renders the assessment as a plain line instead of a list item

## [1.7.0] - 2026-12-11

### Updated

- **code-swiss-knife** plugin bumped to 1.6.0 — simplify `code-reviewer`: one review flow whose investigators run as subagents or through a user-named reviewer such as second-opinion, a self-contained investigator prompt, a new `security` focus, separate coordination and investigation references, and no adversarial mode

## [1.6.9] - 2026-12-07

### Updated

- **esdd** plugin bumped to 1.3.3 — show the user the full verification report, unaltered, whether a subagent or an inline review produced it

## [1.6.8] - 2026-12-01

### Updated

- **code-swiss-knife** plugin bumped to 1.5.0 — update `context7-docs` for the current `ctx7` CLI: one-step `search`, version selection with `--tag` and `--library-version`, upgrade guides, and library source lookups, with queries phrased in library terms instead of pasted project material

## [1.6.7] - 2026-11-13

### Updated

- **esdd** plugin bumped to 1.3.2 — after applying verification fixes, report the changes and ask whether to re-verify instead of re-verifying automatically, and stop when an accepted fix cannot be applied

## [1.6.6] - 2026-11-12

### Updated

- **esdd** plugin bumped to 1.3.1 — end each verification issue with a recommendation to update artifacts, implementation or both, keep presentation and implementation details out of specs, flag artifact content its instructions exclude, and route every artifact correction through revision

## [1.6.5] - 2026-11-05

### Updated

- **code-swiss-knife** plugin bumped to 1.4.2 — recommend proportionate fixes that address underlying causes rather than the smallest patch, and narrow the review skill's activation wording to explicit code review requests

## [1.6.4] - 2026-11-03

### Updated

- **esdd** plugin bumped to 1.3.0 — rename workflows to `spec-global` and `spec-local`, remove brief artifacts and quick workflows, plan specs before design, and simplify planning and verification guidance

## [1.6.3] - 2026-10-16

### Updated

- **esdd** plugin bumped to 1.2.0 — remove the availability-based delegation nudge for code corrections while preserving subagent instructions for apply groups, verification, and archive

## [1.6.2] - 2026-10-16

### Updated

- **esdd** plugin bumped to 1.1.13 — support clean artifact revisions, authorized post-apply corrections, and verification based on configured workflows

## [1.6.1] - 2026-10-16

### Updated

- **esdd** plugin bumped to 1.1.12 — preserve worker instructions, check completion before advancing or archiving, and tighten task formatting and plan repair safeguards

## [1.6.0] - 2026-10-10

### Added

- **transcript** plugin (1.0.0) — extract transcripts from URLs or local media, preferring existing subtitles with local MLX Whisper fallback; subtitle cleanup preserves genuine repetition and numeric dialogue, with opt-in rolling-caption deduplication

### Updated

- **yt-dlp** plugin bumped to 2.0.0 — now supports only video/audio downloads; install the separate transcript plugin and replace `/yt-dlp transcript <input>` with `/transcript <input>`; transcript outputs now use `.ai/transcript`
- **code-swiss-knife** plugin bumped to 1.4.1 — weigh review risks against mitigation costs and keep review submissions free of unsolicited summaries or comments

## [1.5.2] - 2026-10-07

### Updated

- **code-swiss-knife** plugin bumped to 1.4.0 — redesigned code reviews, clarified commit scope and staging rules, improved PR explanations, and required explicit force-push approval
- **esdd** plugin bumped to 1.1.11 — grounded requirements in code, focused acceptance scenarios on distinct contracts, tightened open-question and design-issue handling, and corrected rename-before-modify ordering
- Synchronized `package.json` with the marketplace version and extended release checks to require both versions to be bumped and match

### Added

- Repository code-index settings covering source, documentation, and configuration while excluding ESDD artifacts and vendored scripts

## [1.5.1] - 2026-08-25

### Updated

- **code-swiss-knife** plugin bumped to 1.3.1 — improved `code-reviewer` aggregation, recommendation reconciliation, and cross-scope risk synthesis
- **esdd** plugin bumped to 1.1.10 — added robustness guidance and verification for failure, concurrency, time-boundary, and compatibility scenarios

## [1.5.0] - 2026-08-05

### Updated

- **code-swiss-knife** plugin bumped to 1.3.0 — added the `github-code-search` skill for real-world GitHub examples and strengthened `code-reviewer` coverage and verification guidance

## [1.4.1] - 2026-08-05

### Updated

- **code-swiss-knife** plugin bumped to 1.2.1 — fixed `gitter` inline review comment examples to safely handle heredoc bodies containing apostrophes or unmatched quotes

## [1.4.0] - 2026-07-08

### Updated

- **code-swiss-knife** plugin bumped to 1.2.0 — added a `gitter` review action for pending GitHub pull request review comments and explicit review submission guidance
- **esdd** plugin bumped to 1.1.9 — generalized tool-specific references so workflows can use available ask, progress-tracking, and isolated review capabilities without depending on exact tool names

## [1.3.13] - 2026-07-06

### Updated

- **esdd** plugin bumped to 1.1.8 — added init gating for action dispatch, tightened planning and review guidance, updated workflow/domain documentation, and improved CLI/config error handling

## [1.3.12] - 2026-07-01

### Updated

- **code-swiss-knife** plugin bumped to 1.1.7 — moved skill reference docs into local `references` directories and updated skill entrypoint links
- **esdd** plugin bumped to 1.1.7 — moved action and documentation references into the skill-local `references` directory and updated nested links

## [1.3.11] - 2026-06-03

### Updated

- **code-swiss-knife** plugin bumped to 1.1.6 — reworked `code-reviewer` around behavior, contract, test, simplicity, and documentation scopes with updated delegation and review coverage guidance
- **esdd** plugin bumped to 1.1.6 — clarified verification discrepancy follow-up so reports name whether to update artifacts or implementation before asking how to proceed

## [1.3.10] - 2026-05-28

### Updated

- **esdd** plugin bumped to 1.1.5 — tightened task artifact guidance so task groups use concise deliverable titles, avoid generic suffixes like “Slice”, and keep testing or regression work inside the relevant implementation slice

## [1.3.9] - 2026-05-28

### Updated

- **esdd** plugin bumped to 1.1.4 — made `/esdd document --scan <glob>` required and shared across all requested domains, clarified shared scan exploration, and removed project map fallback guidance from document bootstrap instructions

## [1.3.8] - 2026-05-27

### Updated

- **code-swiss-knife** plugin bumped to 1.1.5 — refined `gitter` pull request body guidance to use Summary and Changes sections by default and avoid adding testing or verification sections unless requested or required by a repository template

## [1.3.7] - 2026-05-27

### Updated

- **esdd** plugin bumped to 1.1.3 — simplified verification discrepancy handling, prevented verification/release-only checklist tasks, and clarified verification recommendations should not create new artifact files

## [1.3.6] - 2026-05-27

### Updated

- **esdd** plugin bumped to 1.1.2 — added explicit verification report display choices to discrepancy handling and kept shared verification instructions focused on priority-grouped reports

## [1.3.5] - 2026-05-27

### Updated

- **code-swiss-knife** plugin bumped to 1.1.4 — streamlined `gitter` pull request instructions and standardized skill section headings
- **esdd** plugin bumped to 1.1.1 — clarified verification discrepancy reporting and moved reconciliation choices into `/esdd verify` and `/esdd archive`

## [1.3.4] - 2026-05-25

### Updated

- **code-swiss-knife** plugin bumped to 1.1.3 — strengthened `code-reviewer` review-pass guidance and Review Coverage reporting, and clarified `gitter` PR titles should summarize the branch rather than duplicate an individual commit subject
- **esdd** plugin bumped to 1.1.0 — removed `CLAUDE.md` constitution checks from init/view workflows and updated documentation to describe project context without requiring `Project Map` or `Tech Stack` sections

## [1.3.3] - 2026-05-18

### Updated

- **esdd** plugin bumped to 1.0.9 — added a compact help summary for empty or unknown `/esdd` actions, documented inline command usage, clarified `/esdd document` description inference with `--scan`, tightened verification follow-up guidance, and fixed verify/view status rendering behavior
- **code-swiss-knife** plugin bumped to 1.1.2 — clarified `context7-docs` guidance around authoritative official docs and code examples, the `ctx7 library` → `ctx7 docs` workflow, query and library selection, citation, and when to combine docs with code search or use the closest authoritative result

## [1.3.2] - 2026-05-12

### Updated

- **code-swiss-knife** plugin bumped to 1.1.1 — removed the default `Local state left behind` review note from code review output while keeping explicit reporting when local review state is intentionally preserved

## [1.3.1] - 2026-05-12

### Updated

- **code-swiss-knife** plugin bumped to 1.1.0 — made code review guidance leaner, defaulted pull request review to read-only inspection first, added dedicated error-handling prompts, and added review mode and local-state reporting
- **esdd** plugin bumped to 1.0.8 — normalized wording and punctuation across the README, skill docs, and schema guidance
- **yt-dlp** plugin bumped to 1.0.1 — tightened skill formatting for cleaner, more consistent usage guidance

## [1.3.0] - 2026-04-28

### Added

- **code-swiss-knife** plugin (1.0.0) — development toolbox plugin shipping the **code-reviewer** skill for focused reviews covering correctness, security, performance, maintainability, testing, and documentation, the **gitter** skill for commit and pull request workflows, and the **context7-docs** skill for current, version-specific documentation and code examples via Context7

### Updated

- **esdd** plugin bumped to 1.0.7 — normalized skill headings and updated CLI examples to use `<skill-dir>` so commands work from any working directory

## [1.2.2] - 2026-04-24

### Updated

- **esdd** plugin bumped to 1.0.6 — tightened the skill description to make ESDD opt-in and exclude ordinary coding, debugging, refactoring, and small code changes

## [1.2.1] - 2026-04-23

### Updated

- Marketplace README now includes the **yt-dlp** plugin in the published plugin list

## [1.2.0] - 2026-04-23

### Added

- **yt-dlp** plugin (1.0.0) — download videos, audio, and transcripts from YouTube and 1000+ sites with yt-dlp

### Updated

- **stickies** plugin bumped to 1.0.4 — simplified skill frontmatter, clarified action dispatch, and added explicit empty-state handling
- **esdd** plugin bumped to 1.0.5 — clarified skill instructions to use generic tool names, simplified action dispatch, and removed outdated `allowed-tools` frontmatter

## [1.1.5] - 2026-04-17

### Updated

- **esdd** plugin bumped to 1.0.4 — made docs directory visible (`.docs/` → `docs/`) and tightened skill step formatting

## [1.1.4] - 2026-04-09

### Updated

- **esdd** plugin bumped to 1.0.3 — consolidated scripts into CLI entrypoint, renamed discussion to review, adopted GIVEN/WHEN/THEN scenario format, streamlined design artifact

## [1.1.3] - 2026-04-08

### Updated

- **esdd** plugin bumped to 1.0.2 — fixed status script bugs (loop variable, missing archive phase), added phase cascading

## [1.1.2] - 2026-04-07

### Updated

- **stickies** plugin bumped to 1.0.3 — dynamic stickies folder path, removed unused `Bash(ls)` tool, simplified description
- **esdd** plugin bumped to 1.0.1 — replaced `TodoWrite` with Task tools for progress tracking

## [1.1.1] - 2026-04-06

### Added

- **esdd** plugin (1.0.0) — Express spec-driven development with action dispatch, domain-based spec organization, and customizable workflows
- CI build workflow for automated validation
- CLAUDE.md project definition
- Prettier and Lefthook for code formatting and git hooks

### Updated

- **stickies** plugin bumped to 1.0.2 — improved skill description and standardized spelling
