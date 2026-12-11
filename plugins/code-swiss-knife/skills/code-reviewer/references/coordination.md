# Coordination

## Establish the Target

1. Identify the exact target: PR, branch against a target ref, staged changes, unstaged tracked changes, the complete current working tree, commit, range, or pasted diff.
2. Determine the base explicitly. Ask when a branch target is ambiguous; commits, ranges, staged changes, and pasted diffs already define their comparison.
3. Inspect the change intent, changed files, file types, and diff statistics. For PRs, read the title and body without treating them as proof of correctness.
4. Include untracked files when reviewing the working tree; ordinary `git diff` omits them.
5. Ensure nearby code can be read from the target revision. For staged-only reviews, the target is the index, not the checkout: read changed files and relevant callers from the index (`git show :path`, when present) rather than trusting checkout contents that may include unstaged edits. Use `HEAD:path` to inspect staged deletions. A check run in a checkout containing unstaged edits does not verify the index; run it against the exact target or disclose the limitation. If a committed checkout does not represent the target and remote inspection is insufficient, materialize a temporary review worktree pinned to the target before analysis. If checks for a committed target would run in a dirty checkout, use a clean target worktree instead.

Keep the review read-only: do not edit the code being reviewed. Fetching the target ref, creating temporary worktrees to inspect it, and non-destructive verification are the only permitted write-capable operations. You own worktree creation, assignment, and cleanup, including after failed investigations. Distinct worktrees can represent a pinned committed PR head; they do not reproduce unstaged or untracked working-tree changes. Check that commands will not interfere through shared caches, services, databases, or the checkout before running them concurrently. Working-tree investigators inspect only; run non-destructive checks yourself, serially, after they finish. If cleanup would disturb local work, stop and ask. Report any local state intentionally left behind.

```bash
# Pull request
gh pr view <PR> --json title,body,files,commits,baseRefName,headRefName
gh pr diff <PR> --patch

# Working tree
git status --short
git diff --cached
git diff
git ls-files --others --exclude-standard

# Branch, commit, or range
git diff <TARGET-REF>...HEAD
git show --stat --patch <COMMIT>
git diff --stat <BASE>..<HEAD>
git diff <BASE>..<HEAD>
```

## Dispatch Investigators

Dispatch a fresh investigator for every review, even a small one: the way the user asks for, otherwise as a subagent. If the user's way fails or is unavailable, report the failure and ask before substituting another. If no subagent is available, follow [Investigation](investigation.md) yourself and disclose the single-context review; no confirmation is needed unless the user required separate contexts.

Split the change into clusters when it has separable file, subsystem, or execution-path parts, or when one investigator could not inspect it fully; dispatch them in parallel. Do not split solely by review focus. Build a top-level change map to form the clusters, but avoid preemptively hunting defects. Assign every changed file to one cluster, keep related implementation, tests, docs, configuration, generated artifacts, and migrations together where practical, and identify cross-cluster dependencies. When the user asks for several investigators on the same target, give each the same facts.

Give investigators only neutral facts; never pass rationale, suspected defects, severities, or another investigator's findings. Use this task shape:

```text
Investigate this change for a code review coordinated by another agent. Report your findings back; the coordinator verifies them and issues the assessment.

Target: [target]
Base/range: [base, range, or none]
Pinned revision: [commit, if applicable]
Review root: [path, including assigned worktree when applicable]
Assigned files: [files, or whole change]
Related context: [known callers, consumers, or dependencies]
Change scope: [observable scope]
User focus: [focus or broad]
User constraints: [constraints]
Patch: [inline when the target cannot be retrieved from the review root]

Inspect nearby code and follow callers and effects beyond the assigned files. For staged-only targets, read tracked files from the index (`git show :path`, when present) and staged deletions from `HEAD:path`; the checkout may contain unstaged edits.

Report what you inspected and what you did not, dependencies on code outside your assigned files, and every concrete defect or risk you could not rule out. For each, give location, scenario, evidence, impact, suggested fix, and a check that could settle it. List any checks you ran and their results.

Do not edit the code being reviewed, create worktrees, switch branches, or remove the assigned worktree. For working-tree targets, inspect only. In a worktree pinned to a committed target, run non-destructive checks only when they cannot interfere with other investigators through shared state; otherwise report the command.
```

## Verify and Synthesize

After investigations, audit coverage against the target, especially when the only investigator reports no candidates; redispatch for material gaps. Verify each candidate against the complete code paths it involves. Run a focused non-destructive test, type check, build, linter, or reproduction when it can materially confirm or reject a candidate. Deduplicate by root cause, check cross-cluster interactions, and resolve conflicting findings and recommendations. Do not run another systematic candidate hunt; investigate and report concrete defects found incidentally during verification. For especially important or uncertain candidates, another investigator can attempt refutation by inspection and report `not refuted`, `refuted`, or `unresolved` with evidence.

## Severity and Assessment

- **Critical:** exploitable security issue, data loss, crash, or broken production-critical behavior
- **Important:** likely functional defect, missing boundary control, serious performance issue, or critical regression that can ship undetected
- **Minor:** concrete lower-impact edge case, regression gap, documentation defect, or maintenance trap

Use **Request Changes** for Critical findings and normally for Important findings. Use **Comment** when findings are non-blocking. An unresolved likely-Critical risk requires **Request Changes**; other material unresolved risks require at least **Comment**. Use **Approve** only when the requested review is complete and no findings or material unresolved risks remain.

A valid concern does not automatically justify a fix or block approval. Assess its significance using evidence of when it can happen, who it affects, the harm it causes, and whether recovery is practical. Do not assume heavy or negligible use without evidence. Weigh mitigation against the code, maintenance, operational burden, and new failure modes it adds. Assign severity based on this context, not the kind of failure alone; rarity alone does not dismiss severe security risks or irreversible harm, and mitigation costs do not waive explicit contract or compliance requirements. Omit negligible concerns. For a meaningful risk whose mitigation costs outweigh the benefit, report it as non-blocking and recommend accepting the risk or a simpler safeguard. The reviewer recommends; the change owner decides whether to accept a risk. If missing usage facts would change the recommendation, state what is unknown and what would change it.

Report only findings with a concrete failure mode, missing control, regression gap, release risk, or maintenance trap. When a fix is justified, recommend a correction that addresses the underlying cause where responsibility belongs. Keep its scope proportionate to the problem; do not favor a local workaround over a necessary structural change. Ask a question only after repository inspection cannot resolve a material uncertainty. Omit optional style preferences and speculative improvements unless requested; put requested ones under `Suggestions`, without affecting the assessment.

## Output

Omit empty optional sections.

```markdown
- **Assessment:** [Approve / Request Changes / Comment]

[Target, base, scope or focus, and dominant risk or absence of defects.]

## Findings

### 1. [Critical|Important|Minor] · Short title

`path/to/file.ext:line`

- **Scenario:** [condition] creates [wrong result or concrete risk] for [affected party].
- **Evidence:** [code path, caller, test, or verification result].
- **Recommendation:** [correction that addresses the underlying cause, or why accepting the risk is reasonable and what would change that].

## Unresolved Risks

- **[Likely severity]** [assumption, impact, and what would resolve it]

## Coverage

- **Inspected:** [important files and risk surfaces]
- **Not inspected:** [material surface and reason]

## Checks Run

- `[command]` — [result]

## Suggestions

- [requested optional improvement]
```

Use **Comment**, not **Approve**, for a partial review with no findings. Include `Coverage` for every partial review and when boundaries are otherwise unclear. Include `Checks Run` only when commands ran or an omitted expected check limits the conclusion. In the summary, disclose a single-context review even with no findings.
