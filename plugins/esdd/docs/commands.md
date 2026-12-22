# Commands Reference

All commands are invoked through the `/esdd` skill followed by the action name and optional arguments.

```text
/esdd <action> [change-name|description] [flags]
```

If you forget a command's shape in the middle of a session, run `/esdd` without an action to show a compact command summary with usage and key flags.

ESDD selects the named change, the one established in conversation, or the only relevant open change; it asks when unclear. Post-apply corrections need no command. Artifacts describe the clean target, not a repair log. Edit when the user asks for changes, including during discussion or review; the request covers the routine fixes and checks needed to finish it. Finishing a phase does not start the next one unless the user asked for it.

## init

Initialize ESDD for the current project.

```
/esdd init
```

Surveys the project and walks you through setup:

1. Presents available workflows, with `contract` marked as the default, and asks you to choose one for the project
2. Creates the `.ai/esdd/` directory structure

**What gets created:**

```
.ai/esdd/
  config.yaml         # Project workflow
  changes/            # Active changes
  archive/            # Completed changes
  templates/          # (Optional) Project-specific artifact templates
```

## explore

Open-ended thinking partner for exploring ideas before committing to a change.

```
/esdd explore [topic]
```

Explore is not a workflow step — it's a mode. Use it when you need to:

- Think through a problem before deciding on an approach
- Investigate the codebase to understand how something works
- Discuss trade-offs without generating any code
- Sketch ideas using ASCII diagrams or outlines

**Key characteristics:**

- Reads files and searches code, but **never writes code**
- No required sequence or mandatory outputs
- Can create ESDD artifacts if you ask (capturing thinking, not implementing)
- May naturally lead to `/esdd new` when you're ready to commit to a change

## new

Create and plan a new change.

```text
/esdd new [change-name] [--fast] [--workflow <name>]
```

If no change name is provided, ESDD derives one from the description you give when asked what you want to build (e.g., "Add user authentication" becomes `add-user-authentication`). The optional `change-name` only controls the change folder name — ESDD still asks for a description before planning.

Walks through the plan phase artifacts sequentially. For artifacts marked as review points (contracts, proposal, design), ESDD surfaces key decisions and asks for your input before moving on. Each review also covers the artifacts written since the last one, so the plan is reviewed with the contracts, and specs with the design.

**Flags:**

| Flag                | Effect                                                 |
| ------------------- | ------------------------------------------------------ |
| `--fast`            | Skip interactive reviews and pauses between artifacts  |
| `--workflow <name>` | Use a specific workflow instead of the project default |

**What happens:**

1. Creates a change directory under `.ai/esdd/changes/<change-name>/`
2. Generates each plan artifact in order (plan → contracts → tasks by default, varies by workflow)
3. For review artifacts: presents key decisions and asks for confirmation
4. Shows final status with artifact summaries

## continue

Plan or revise an existing change, including after apply. This command edits artifacts only; it never starts implementation.

```
/esdd continue [change-name] [--fast]
```

Resumes pending planning or revises existing artifacts as requested, even after apply. Fixes invalid artifacts before generating more, asking only for necessary decisions. When planning is complete, suggests `apply` for unchecked work or `verify` for completed implementation; it never runs either automatically.

**Flags:**

| Flag     | Effect                              |
| -------- | ----------------------------------- |
| `--fast` | Skip interactive reviews and pauses |

## apply

Implement the planned change by processing task groups.

```
/esdd apply [change-name] [--fast]
```

Requires all plan artifacts to be complete before starting.

Task groups (defined in the tasks artifact) are processed **sequentially**, each in a fresh agent context when isolation is available; otherwise, the parent agent processes it inline. Between groups, ESDD pauses for you to review what was implemented.

**Flags:**

| Flag     | Effect                                 |
| -------- | -------------------------------------- |
| `--fast` | Skip review pauses between task groups |

**How task groups work:**

The tasks artifact organizes work into numbered, deliverable-focused groups:

```markdown
## 1. User Registration

- [ ] 1.1 Create user storage needed for registration
- [ ] 1.2 Implement the registration endpoint with validation
- [ ] 1.3 Add tests for registration

## 2. User Login

- [ ] 2.1 Implement credential lookup and password verification
- [ ] 2.2 Return JWT tokens on successful login
- [ ] 2.3 Add tests for login
```

Each group becomes a discrete implementation step. The agent receives the group title, the `tasks.md` path, and all non-task plan artifacts for context; it reads `tasks.md` to work through only the assigned group. Dependencies are listed in planning order, but contradictions require a decision, not precedence by order. Subagent notes must agree with the artifacts. After a revised plan, apply also handles authorized corrections that no remaining task group owns.

## verify

Verify that the implementation matches the planned intent.

```
/esdd verify [change-name]
```

Runs after `apply` to check coherence and correctness:

- **Coherence** — Do the artifacts agree with each other and stay within what their instructions allow? Is leftover code or tests removed, and does new code follow project patterns?
- **Correctness** — Are requirements actually implemented? Does each acceptance case have a test that passes and would fail if the behavior broke, or the evidence its artifact calls for? Checks that need a person are listed for you to confirm.

Outputs issues by priority (**CRITICAL**, **MAJOR**, **MINOR**), or states that none were found. Each issue ends with a recommendation stating whether to update artifacts, implementation or both, with file/line references and, when another fix is plausible, why the recommended one is preferable. ESDD waits for you to accept the recommendations or name the issues to handle differently, revising artifacts first when both need changing. Approved code corrections are tested in the session without another `apply`; status and verification are checked again afterward.

## archive

Archive a completed change and, in `spec-global`, merge domain knowledge.

```
/esdd archive [change-name] [--skip-verify]
```

Runs verification unless skipped. Discrepancies follow the same recommendations and rechecks as `verify`, with the additional option to archive anyway. Then it:

1. Merges delta specs into accumulated domain specifications (`spec-global` only)
2. Moves the change from `changes/` to `archive/` with a date prefix (e.g., `archive/2026-04-02-add-user-auth/`)
3. Updates `config.yaml` with any new domains discovered from spec descriptions (`spec-global` only)

**Flags:**

| Flag            | Effect                                      |
| --------------- | ------------------------------------------- |
| `--skip-verify` | Skip the verification step before archiving |

**Note:** Only the `spec-global` workflow merges delta specs into domain specs. `spec-local` changes are moved to the archive with their specs as they are.

## view

Display a project status dashboard.

```
/esdd view
```

Shows:

- **Setup** — ESDD path, domains if any, default workflow
- **Active changes** — Table with change name, workflow, plan completion + last modified, apply completion + last modified
- **Archived changes** — Count of completed changes

No suggestions or next steps — just the current state.
