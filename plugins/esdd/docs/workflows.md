# Workflows

A workflow defines which artifacts are produced during planning, implementation, and archiving. ESDD ships with three built-in workflows, and you can define custom ones in your project's `config.yaml`.

## Planning Chains

### Contract chain

The default `contract` workflow plans through:

```
plan → contracts → tasks
```

| Artifact  | Responsibility                                 | Reads           |
| --------- | ---------------------------------------------- | --------------- |
| plan      | Why, scope and approach                        | The request     |
| contracts | What must hold, why, and what tests must prove | plan            |
| tasks     | Implementation steps, including the tests      | plan, contracts |

The plan comes first because the right test level depends on the approach. The review after contracts covers both documents.

### Spec chain

`spec-global` and `spec-local` plan through:

```
proposal → specs → design → tasks
```

Each artifact has one responsibility and reads what comes before it:

| Artifact | Responsibility                       | Reads                    |
| -------- | ------------------------------------ | ------------------------ |
| proposal | Why, scope, domains, external impact | The request, domain list |
| specs    | What must be true, per domain        | proposal                 |
| design   | How, built on the specs              | proposal, specs          |
| tasks    | Implementation steps                 | All of the above         |

Scope comes first so specs know which domains to cover. Specs come before design so requirements are written without an approach in view, and design builds on settled requirements. For a small change, design stays short, and `--fast` skips the pauses between artifacts.

## Built-in Workflows

### contract (default)

```
Plan:    plan → contracts → tasks
Apply:   tasks (group by group)
Archive: (no merge)
```

Contracts guide the tests written for the change. After archiving, the tests preserve the behavior and the contracts remain only as a record of what was agreed and why.

**Choose contract when:**

- Tests are, or should become, the lasting record of how the system behaves
- You don't want to maintain a separate description of the system

### spec-global

```
Plan:    proposal → specs → design → tasks
Apply:   tasks (group by group)
Archive: specs (merge deltas into domain specs)
```

At archive, the change's delta specs merge into the domain specs at `.ai/esdd/domains/`. Over time, the domain specs become living documentation that gives agents persistent context about how your system works.

**Choose spec-global when:**

- Your project has distinct domains that evolve over multiple changes
- You want agents to understand accumulated requirements, not just current code
- Multiple people (or agents) work on the same codebase

### spec-local

```
Plan:    proposal → specs → design → tasks
Apply:   tasks (group by group)
Archive: (no spec merge)
```

Specs serve the current change only. At archive, they move with the change into the archive directory without merging into domain specs.

**Choose spec-local when:**

- Changes are independent and don't build on each other
- You want structured planning without maintaining specs over time
- You're working on a small project or prototype

## Custom Workflows

You can define custom workflows in your project's `.ai/esdd/config.yaml`. A workflow is a named combination of artifact sequences for each phase:

```yaml
workflows:
  my-workflow:
    plan:
      - s-proposal
      - g-tasks
    apply:
      - g-tasks
```

Custom workflows can use any combination of the built-in artifact types (`c-plan`, `c-contracts`, `s-proposal`, `s-specs`, `s-design`, `g-tasks`) and artifacts you define. A workflow that includes specs needs an artifact before them with a `Domains` section. To merge specs into domain knowledge, add an `archive` section:

```yaml
workflows:
  my-workflow:
    plan:
      - s-proposal
      - s-specs
      - g-tasks
    apply:
      - g-tasks
    archive:
      - s-specs
```

Without an `archive` section, specs stay with the archived change, as in `spec-local`.

## Choosing a Workflow

Use `contract` unless you need written specs, and for any change that leaves every domain's requirements as they are. Otherwise, use `spec-global` to merge them into maintained domain specs, or `spec-local` to keep them with the change.

You can set a project default during `init` and override per-change with `--workflow`:

```
/esdd new "add billing module" --workflow spec-local
```

## The Lifecycle

Regardless of workflow, every change follows the same lifecycle:

```
new → [continue] → apply → [verify] → archive
        ↑                      │
        └──────────────────────┘
             (if issues found)
```

1. **Plan** (`new` / `continue`) — Create or revise planning artifacts, with review pauses. `continue` also supports revisions after apply.
2. **Apply** — Implement task groups one at a time
3. **Verify** (optional but recommended) — Check implementation against intent
4. **Archive** — Preserve the change and, in `spec-global`, merge its specs into domain knowledge
